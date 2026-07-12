// Complete California CDL Pre-Trip Checklist (Pages 1-8 Combined)
const FULL_CHECKLIST = {
  "Front of Vehicle": {
    video: "https://youtu.be/LNKDUTdhHNA?is=Kw76ALG-BFvrXkwr",
    items: {
      "General Appearance": ["sitting level", "front to rear", "side to side", "leaning", "suspension problem"],
      "ID & Clearance Light Lenses": ["securely mounted", "clean", "not missing", "not broken", "amber"],
      "Left/Right Turn Signals & 4-Way Flashers": ["securely mounted", "clean", "not missing", "not broken", "amber"],
      "Headlight, Low & High Beam Lenses": ["securely mounted", "clean", "not missing", "not broken", "proper color"]
    }
  },
  "Engine Area": {
    video: "https://youtu.be/dYBrGLnxSoc?feature=shared",
    items: {
      "Coolant Reservoir": ["securely mounted", "not cracked", "not leaking", "sight glass", "proper level", "between add and full", "cap is not missing", "tight", "securely clamped", "not bubbled", "cut", "frayed"],
      "Power Steering Reservoir": ["securely mounted", "not cracked", "not leaking", "sight glass", "proper level", "between add and full", "cap is not missing", "tight", "securely clamped", "not bubbled", "cut", "frayed"],
      "Oil Dipstick Line": ["securely mounted", "not bent", "broken", "cracked", "bbc", "pulling out", "between the add and full marks", "cap is not missing", "tight", "engine lubrication"],
      "Fluid Leaks": ["underneath the vehicle", "puddles", "ground", "no fluid leaks", "around", "under the engine", "transmission"],
      "Air Hoses / Leaks": ["listen for air leaks", "securely connected", "not bubbled", "cut", "cracked", "frayed", "leaking", "fittings"]
    }
  },
  "Steering System": {
    video: "https://youtu.be/cBvLNmqqHFk?feature=sharedhttps://youtu.be/cBvLNmqqHFk?feature=shared",
    items: {
      "Steering Wheel Shaft": ["securely mounted", "not bent", "broken", "cracked", "bbc"],
      "U-Joints & Sockets": ["securely connected", "not worn", "not loose", "properly greased"],
      "Steering Gear Box": ["securely mounted", "not cracked", "not leaking", "no loose or missing nuts or bolts", "hoses", "securely connected", "clamped", "fittings"],
      "Pitman Arm, Drag Link, Steering Arm": ["securely mounted", "not worn", "not bent", "broken", "cracked", "bbc", "no loose or missing castle nuts", "cotter keys"]
    }
  },
  "Tire System": {
    video: "https://youtu.be/C5wBTdQK-aA?feature=shared",
    items: {
      "Inflation": ["manufacturer's specs", "air tire gauge", "air valve stems", "securely connected", "not bent", "broken", "cracked", "cap is not missing", "tight"],
      "Condition": ["sidewalls and treads", "not cracked", "cut", "bumps", "bulges", "damage that expose tire plies", "steer tires", "cannot be re-treaded", "re-capped", "re-grooved", "same radial size"],
      "Depth": ["tread depth", "steer axle", "no less than 4/32", "drive and trailer axles", "2/32", "tire tread depth gauge", "evenly worn"],
      "Rim": ["securely mounted", "sealed to the tire", "not bent", "broken", "cracked", "bbc", "no illegal welds", "rust trails", "looseness"],
      "Lug Nuts": ["securely mounted to the rim", "not loose", "not missing", "cracked", "no shiny threads", "rust trails", "looseness", "studs", "not broken", "bolt holes", "not out of round", "elongated"]
    }
  },
  "Suspension & Brakes": {
    video: "https://youtu.be/GlTGc90_4Z4?is=NL-xwss4gb6hG_xj",
    items: {
      "Spring Mounts (Front & Back)": ["securely mounted", "not cracked", "not missing any parts", "no loose or missing brackets", "bolts", "bushings"],
      "Leaf Springs": ["securely mounted", "not cracked", "not missing", "not shifted", "u-bolts", "not loose", "cracked"],
      "Shock Absorber": ["securely mounted", "not damaged", "not leaking"],
      "Brake Hoses / Leaks": ["listen for air leaks", "securely connected", "not bubbled", "cut", "cracked", "frayed", "leaking", "fittings"],
      "Brake Contaminates": ["no grease or oil contaminates", "brake drums", "linings", "braking capabilities"]
    }
  },
  "Side of Vehicle": {
    video: "https://youtu.be/dcun0oURLww?feature=shared",
    items: {
      "Side Lenses": ["securely mounted", "clean", "not missing", "not broken", "amber"],
      "Traffic Monitoring Devices": ["door and hood mirrors", "clean", "not cracked", "not broken", "no illegal stickers", "mirror brackets", "securely mounted", "not bent", "broken", "cracked", "bbc", "no missing parts"],
      "Batteries": ["battery cover is securely mounted", "batteries are secure", "movement", "not cracked", "connections are tight", "not worn", "free of corrosion", "electrical cables"],
      "Fuel Tanks": ["securely mounted", "not damaged", "not leaking fuel", "straps", "fuel lines", "caps not missing", "tight"],
      "DEF Tank": ["securely mounted", "not damaged", "not leaking def fluid", "def lines", "cap is not missing", "tight"],
      "Tractor & Trailer Frame(s)": ["cracks", "no holes", "no broken welds", "no damaged", "missing cross members", "trailer floorboard", "have no holes", "no breaks"]
    }
  },
  "Coupling System": {
    video: "https://youtu.be/o3ANjyrzFRs?feature=shared",
    items: {
      "Air Hoses & Electrical Lines": ["red hose", "emergency system", "blue hose", "service system", "green line", "electrical system", "listen for any air leaks", "lines are not cut", "cracked", "chafed", "spliced", "taped", "worn", "steel braid must not show through", "no steel braid showing through", "not tangled", "crimped", "pinched", "dragging against the vehicle or ground"],
      "Air & Electrical Connectors": ["air hose fittings", "securely connected", "not worn", "leaking on both ends", "glad hands", "sealed", "not bent", "broken", "cracked", "bbc", "electrical plug", "locked in place on both ends"],
      "Fifth Wheel Skid Plate": ["securely mounted to the platform", "not cracked", "bent", "worn", "properly greased to avoid friction", "no loose or missing nuts or bolts"],
      "King Pin": ["securely mounted", "not damaged", "not bent", "not worn", "locking jaws", "securely locked around the king pin shank", "not broken", "cracked", "bbc"],
      "Trailer Apron": ["welded to the trailer frame", "not bent", "broken", "cracked", "bbc", "trailer is flat on the skid plate", "no gap between the trailer apron and skid plate"],
      "Release Arm": ["fully engaged", "safety latch is in place"]
    }
  },
  "Trailer / Rear": {
    video: "https://youtu.be/WXqAtHCoyUk?is=hxPBfiKrVF7ioX6_",
    items: {
      "Landing Gear": ["securely mounted", "fully raised", "no missing parts", "crank handle is secure", "won't strike traffic", "support frame", "landing pads are not damaged", "fifth wheel is correctly positioned", "clear the landing gear on turns"],
      "Side & Back Trailer Reflective Tape": ["securely taped to the vehicle", "present", "red and white", "clean"],
      "Back of Trailer ID Lenses": ["securely mounted", "clean", "not missing", "not broken", "red"],
      "Back of Trailer Taillight Lenses": ["securely mounted", "clean", "not missing", "not broken", "red"]
    }
  }
};
