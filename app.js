// Local deterministic grading app (no AI services)
const sections = Object.keys(FULL_CHECKLIST);
let currentStep = 0;
let isRecording = false;
let isGrading = false;
let silenceTimeoutId = null;

const AUTO_STOP_SILENCE_MS = 3000;

const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let recordingSectionName = null;
let liveTranscript = "";

const pageIndicator = document.getElementById("page-indicator");
const sectionTitle = document.getElementById("section-title");
const videoLink = document.getElementById("video-link");
const targetsBox = document.getElementById("targets-box");
const targetsList = document.getElementById("targets-list");
const micButton = document.getElementById("mic-button");
const statusText = document.getElementById("status-text");
const resultsBox = document.getElementById("results-box");
const scoreText = document.getElementById("score-text");
const passedItems = document.getElementById("passed-items");
const missingItems = document.getElementById("missing-items");
const transcriptCurrent = document.getElementById("transcript-current");
const transcriptHistory = document.getElementById("transcript-history");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const STEP_STORAGE_KEY = "cdl_current_step";
const RESULTS_STORAGE_KEY = "cdl_section_results";

let sectionResults = {};
localStorage.removeItem(RESULTS_STORAGE_KEY);

const storedStep = Number.parseInt(localStorage.getItem(STEP_STORAGE_KEY), 10);
if (Number.isInteger(storedStep) && storedStep >= 0 && storedStep < sections.length) {
    currentStep = storedStep;
}

function updateStepStorage() {
    localStorage.setItem(STEP_STORAGE_KEY, String(currentStep));
}

function persistResults() {
    localStorage.removeItem(RESULTS_STORAGE_KEY);
}

function saveSectionResult(sectionName, result) {
    sectionResults[sectionName] = result;
    persistResults();
}

function renderResultForSection(sectionName) {
    const saved = sectionResults[sectionName];

    if (!saved) {
        resultsBox.style.display = "none";
        transcriptCurrent.innerText = "No transcript yet for this step.";
        transcriptHistory.innerText = "Only the current test is shown. Prior test words are cleared when you start again.";
        syncChecklistCoverage(sectionName, []);
        return;
    }

    scoreText.innerText = saved.allCovered ? "All listed items were covered" : "Some listed items were missed";
    passedItems.innerText = saved.covered.length > 0 ? saved.covered.join(", ") : "None";
    missingItems.innerText = saved.missing.length > 0 ? saved.missing.join(", ") : "None";
    resultsBox.style.display = "block";

    transcriptCurrent.innerText = saved.transcript || "No transcript text available.";
    transcriptHistory.innerText = saved.message;
    syncChecklistCoverage(sectionName, saved.covered);
}

function updateNavButtons() {
    prevBtn.disabled = isRecording || isGrading || currentStep === 0;
    nextBtn.disabled = isRecording || isGrading || currentStep === sections.length - 1;
}

function updateTestModeVisibility() {
    targetsBox.style.display = isRecording ? "none" : "block";
}

function clearSilenceTimeout() {
    if (silenceTimeoutId) {
        window.clearTimeout(silenceTimeoutId);
        silenceTimeoutId = null;
    }
}

function scheduleSilenceTimeout() {
    clearSilenceTimeout();
    silenceTimeoutId = window.setTimeout(() => {
        if (isRecording) {
            statusText.innerText = "Long pause detected. Stopping and checking your list...";
            stopRecordingAndGrade();
        }
    }, AUTO_STOP_SILENCE_MS);
}

function stopRecordingAndGrade() {
    if (!isRecording) {
        return;
    }

    isRecording = false;
    isGrading = true;
    clearSilenceTimeout();
    micButton.innerText = "🎙️ Start Inspection Voice Capture";
    micButton.classList.remove("recording");
    statusText.innerText = "Checking covered and missed items...";
    updateNavButtons();
    updateTestModeVisibility();

    try {
        ensureRecognition()?.stop();
    } catch (err) {
        finalizeGrading();
    }
}

function syncChecklistCoverage(sectionName, coveredItems) {
    const coveredSet = new Set(coveredItems);
    Array.from(targetsList.children).forEach((itemNode) => {
        const componentName = itemNode.dataset.component;
        if (coveredSet.has(componentName)) {
            itemNode.classList.add("covered");
        } else {
            itemNode.classList.remove("covered");
        }
    });
}

function updateLiveChecklist(sectionName, transcriptText) {
    const coverage = getChecklistCoverage(sectionName, transcriptText);
    syncChecklistCoverage(sectionName, coverage.covered);
}

function updateUi() {
    const sectionName = sections[currentStep];
    const data = FULL_CHECKLIST[sectionName];

    updateStepStorage();

    pageIndicator.innerText = `PAGE ${currentStep + 1} OF ${sections.length}`;
    sectionTitle.innerText = sectionName;
    videoLink.href = data.video;

    targetsList.innerHTML = "";
    Object.keys(data.items).forEach((item) => {
        const li = document.createElement("li");
        li.innerText = item;
        li.dataset.component = item;
        targetsList.appendChild(li);
    });

    updateNavButtons();
    updateTestModeVisibility();
    renderResultForSection(sectionName);

    if (!isRecording && !isGrading) {
        statusText.innerText = "Microphone ready. Press start and speak your inspection items.";
    }
}

function ensureRecognition() {
    if (!SpeechRecognitionClass) {
        return null;
    }

    if (recognition) {
        return recognition;
    }

    recognition = new SpeechRecognitionClass();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i++) {
            combined += `${event.results[i][0].transcript} `;
        }
        liveTranscript = combined.trim().toLowerCase();
        transcriptCurrent.innerText = liveTranscript || "Listening...";

        const activeSectionName = recordingSectionName || sections[currentStep];
        updateLiveChecklist(activeSectionName, liveTranscript);
        scheduleSilenceTimeout();

        const coverage = getChecklistCoverage(activeSectionName, liveTranscript);
        if (coverage.allCovered) {
            statusText.innerText = "All listed items were covered. Stopping automatically...";
            stopRecordingAndGrade();
        }
    };

    recognition.onerror = (event) => {
        isRecording = false;
        isGrading = false;
        clearSilenceTimeout();
        micButton.innerText = "🎙️ Start Inspection Voice Capture";
        micButton.classList.remove("recording");
        statusText.innerText = `Microphone error: ${event.error}`;
        updateNavButtons();
        updateTestModeVisibility();
    };

    recognition.onend = () => {
        if (isRecording) {
            try {
                recognition.start();
            } catch (err) {
                isRecording = false;
                clearSilenceTimeout();
                statusText.innerText = "Microphone stopped unexpectedly. Press start again.";
                micButton.classList.remove("recording");
                micButton.innerText = "🎙️ Start Inspection Voice Capture";
                updateNavButtons();
                updateTestModeVisibility();
            }
            return;
        }

        if (isGrading) {
            finalizeGrading();
        }
    };

    return recognition;
}

function finalizeGrading() {
    const sectionName = recordingSectionName || sections[currentStep];
    const transcriptText = (liveTranscript || "").trim();

    if (!transcriptText) {
        isGrading = false;
        clearSilenceTimeout();
        statusText.innerText = "No speech captured. Try again and speak clearly.";
        updateNavButtons();
        updateTestModeVisibility();
        return;
    }

    const coverage = getChecklistCoverage(sectionName, transcriptText);

    const result = {
        covered: coverage.covered,
        missing: coverage.missing,
        allCovered: coverage.allCovered,
        transcript: transcriptText,
        gradedAt: Date.now(),
        message: coverage.allCovered
            ? "You covered all listed items."
            : `You missed ${coverage.missing.length} item${coverage.missing.length === 1 ? "" : "s"}.`
    };

    saveSectionResult(sectionName, result);

    isGrading = false;
    clearSilenceTimeout();
    recordingSectionName = null;
    statusText.innerText = "Grading complete.";

    if (sections[currentStep] === sectionName) {
        renderResultForSection(sectionName);
    }

    updateNavButtons();
    updateTestModeVisibility();
}

prevBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (isRecording || isGrading) return;
    if (currentStep > 0) {
        currentStep--;
        updateUi();
    }
});

nextBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (isRecording || isGrading) return;
    if (currentStep < sections.length - 1) {
        currentStep++;
        updateUi();
    }
});

micButton.addEventListener("click", async (e) => {
    e.preventDefault();
    if (isGrading) return;

    const recognizer = ensureRecognition();
    if (!recognizer) {
        statusText.innerText = "Speech recognition is not supported in this browser. Use Chrome or Edge.";
        return;
    }

    if (!isRecording) {
        liveTranscript = "";
        recordingSectionName = sections[currentStep];
        delete sectionResults[recordingSectionName];
        persistResults();
        transcriptCurrent.innerText = "Listening...";
        transcriptHistory.innerText = "Current test in progress. Prior test words cleared.";
        resultsBox.style.display = "none";
        syncChecklistCoverage(recordingSectionName, []);

        isRecording = true;
        micButton.innerText = "⏹️ Stop and Grade Section";
        micButton.classList.add("recording");
        statusText.innerText = "Listening... speak your inspection items now.";
        updateNavButtons();
        updateTestModeVisibility();
        scheduleSilenceTimeout();

        try {
            recognizer.start();
        } catch (err) {
            isRecording = false;
            clearSilenceTimeout();
            micButton.innerText = "🎙️ Start Inspection Voice Capture";
            micButton.classList.remove("recording");
            statusText.innerText = "Could not start microphone recognition. Check browser mic permission.";
            updateNavButtons();
            updateTestModeVisibility();
        }
    } else {
        stopRecordingAndGrade();
    }
});

window.addEventListener("beforeunload", () => {
    updateStepStorage();
    persistResults();
});

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
        updateStepStorage();
        persistResults();
    }
});

updateUi();
