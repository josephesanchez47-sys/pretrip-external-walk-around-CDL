function normalizeText(input) {
    return (input || "")
        .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\bclearence\b/g, "clearance")
    .replace(/\bclearances\b/g, "clearance")
        .replace(/reservoir/g, "resevoir")
        .replace(/brakes/g, "brake")
        .replace(/tires/g, "tire")
        .replace(/lights/g, "light")
    .replace(/lenses/g, "lens")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function tokenize(input) {
    const text = normalizeText(input);
    return text ? text.split(" ") : [];
}

function keywordMatchScore(keyword, normalizedTranscript, transcriptTokenSet) {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) {
        return 0;
    }

    if (normalizedTranscript.includes(normalizedKeyword)) {
        return 1;
    }

    const keywordTokens = tokenize(normalizedKeyword).filter((token) => token.length > 2);
    if (keywordTokens.length === 0) {
        return transcriptTokenSet.has(normalizedKeyword) ? 1 : 0;
    }

    let hitCount = 0;
    keywordTokens.forEach((token) => {
        if (transcriptTokenSet.has(token)) {
            hitCount += 1;
        }
    });

    return hitCount / keywordTokens.length;
}

function getComponentLabelVariants(component) {
    const normalizedComponent = normalizeText(component);
    const tokens = tokenize(normalizedComponent);
    const meaningfulTokens = tokens.filter((token) => token !== "and");
    const variants = new Set([normalizedComponent, meaningfulTokens.join(" ")]);

    if (meaningfulTokens.includes("lens")) {
        variants.add(meaningfulTokens.filter((token) => token !== "lens").join(" "));
    }

    if (meaningfulTokens.includes("light")) {
        variants.add(meaningfulTokens.filter((token) => token !== "light").join(" "));
    }

    return Array.from(variants).filter(Boolean);
}

function componentLabelMatchScore(component, normalizedTranscript, transcriptTokenSet) {
    const variants = getComponentLabelVariants(component);
    let bestScore = 0;

    variants.forEach((variant) => {
        const score = keywordMatchScore(variant, normalizedTranscript, transcriptTokenSet);
        if (score > bestScore) {
            bestScore = score;
        }
    });

    return bestScore;
}

function isComponentCovered(component, keywords, normalizedTranscript, transcriptTokenSet) {
    const componentNameScore = componentLabelMatchScore(component, normalizedTranscript, transcriptTokenSet);
    const detailScores = keywords.map((keyword) =>
        keywordMatchScore(keyword, normalizedTranscript, transcriptTokenSet)
    );
    const detailCoverage = detailScores.length > 0
        ? detailScores.reduce((sum, value) => sum + value, 0) / detailScores.length
        : 0;

    return componentNameScore >= 0.55 || detailCoverage >= 0.45;
}

function getChecklistCoverage(sectionName, transcriptText) {
    const normalizedTranscript = normalizeText(transcriptText);
    const transcriptTokenSet = new Set(tokenize(normalizedTranscript));
    const targetGroup = FULL_CHECKLIST[sectionName]?.items || {};

    let covered = [];
    let missing = [];

    for (const [component, keywords] of Object.entries(targetGroup)) {
        if (isComponentCovered(component, keywords, normalizedTranscript, transcriptTokenSet)) {
            covered.push(component);
        } else {
            missing.push(component);
        }
    }

    return {
        covered,
        missing,
        allCovered: missing.length === 0
    };
}
