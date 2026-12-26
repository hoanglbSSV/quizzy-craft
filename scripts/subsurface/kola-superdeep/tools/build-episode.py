"""Build Subsurface EP01 (Why Russia Sealed the Deepest Hole on Earth) episode.json from script.md, shot-plan.txt, and shared verified media."""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
DE_EP = ROOT / "scripts/tiefenblick-doku/kola-bohrung"
IMAGES = "images/documentary/kola-bohrung"
AUDIO = "audio/documentary/kola-superdeep"

CHAPTERS = {
    "ch1-mohole": ("01", "America’s Forgotten Race", "How a 1957 California dinner sparked the race to Earth’s mantle", "space-stars"),
    "ch2-below": ("02", "What They Found Below", "No basalt, trapped liquid water, and 356°F plastic granite", "granite-quarry"),
    "ch3-rival": ("03", "The Western Rival", "West Germany’s $300 million borehole that hit 509°F", "bavaria-hills"),
    "ch4-hoax": ("04", "The Hoax & the Reality", "A 1972 horror tape, a welded lid, and 0.2% of Earth’s radius", "storm-monochrome"),
}

SUB_THEME = {
    "accent": "#38BDF8",
    "ocean": "#060A10",
    "landContext": "#131F2E",
    "landFocus": "#1E3248",
    "ink": "#F5F9FD",
    "muted": "#94A3B8",
}

GEO_MAPS = {
    "kola-north": {
        "theme": "archival-dark",
        "themeOverrides": SUB_THEME,
        "kicker": "KOLA PENINSULA · ARCTIC RUSSIA",
        "title": "69°N Near the Norwegian Border",
        "subtitle": "69° 23′ N · 30° 36′ E · Remote Arctic tundra northwest of Murmansk",
        "bounds": [[14, 62], [44, 73]],
        "highlights": [
            {"iso": "RU", "fill": "#22384F"},
        ],
        "pins": [
            {"coords": [30.608, 69.396], "name": "Kola Borehole SG-3", "sub": "40,230 ft (7.6 mi)", "color": "#FB923C", "dir": "tr", "arm": 48, "shelf": 22},
            {"coords": [33.08, 68.97], "name": "Murmansk", "sub": "Arctic Circle", "color": "#94A3B8", "dir": "br", "arm": 48, "shelf": 22},
        ],
        "note": "Map data: Natural Earth 1:50m",
    },
    "mohole-global": {
        "theme": "archival-dark",
        "themeOverrides": SUB_THEME,
        "projection": "naturalEarth",
        "kicker": "COLD WAR · INNER-SPACE RACE",
        "title": "Project Mohole (USA) vs. Kola SG-3 (USSR)",
        "subtitle": "From the deep Pacific off Guadalupe Island to the Arctic Kola Peninsula",
        "bounds": [[-130, 15], [55, 74]],
        "highlights": [
            {"iso": "US", "fill": "#1C354E"},
            {"iso": "RU", "fill": "#2B2430"},
        ],
        "pins": [
            {"coords": [-118.28, 28.97], "name": "Project Mohole (1961–1966)", "sub": "Guadalupe Island · 11,700 ft ocean", "color": "#38BDF8", "dir": "br", "arm": 42, "shelf": 20},
            {"coords": [30.608, 69.396], "name": "Kola SG-3 (1970–1992)", "sub": "Continental granite crust", "color": "#FB923C", "dir": "tl", "arm": 42, "shelf": 20},
        ],
        "routes": [
            {"from": [-118.28, 28.97], "to": [30.608, 69.396], "label": "Race to the Mantle", "color": "#38BDF8"},
        ],
        "note": "Map data: Natural Earth 1:50m",
    },
    "kola-to-bayern": {
        "theme": "archival-dark",
        "themeOverrides": SUB_THEME,
        "kicker": "COLD WAR BORDER · WEST GERMANY",
        "title": "From the Arctic Circle to Bavaria",
        "subtitle": "1,550 miles south, West Germany built a $300 million deep-earth laboratory",
        "bounds": [[4, 46], [38, 71]],
        "highlights": [
            {"iso": "DE", "fill": "#233E57"},
            {"iso": "RU", "fill": "#1A2A3B"},
        ],
        "pins": [
            {"coords": [30.608, 69.396], "name": "Kola SG-3 (USSR)", "sub": "40,230 ft · 356°F", "color": "#94A3B8", "dir": "tl", "arm": 42, "shelf": 20},
            {"coords": [12.120, 49.816], "name": "KTB Bavaria (West Germany)", "sub": "29,859 ft · 509°F", "color": "#FB923C", "dir": "br", "arm": 44, "shelf": 20},
        ],
        "routes": [
            {"from": [30.608, 69.396], "to": [12.120, 49.816], "label": "≈ 1,550 miles", "color": "#38BDF8"},
        ],
        "note": "Map data: Natural Earth 1:50m",
    },
}

STATS = {
    "well-to-hell-1989": (
        "dark-storm",
        {
            "theme": "archival-dark",
            "kicker": "AMERICAN RADIO & TV RUMOR · 1989",
            "stats": [
                {"value": "“Well to Hell”", "label": "A viral Cold War urban legend", "detail": "Claimed Soviets recorded terrifying sounds miles underground", "highlight": True},
            ],
            "note": "Source: Snopes / Fact-check archive",
        },
        ["Snopes · Well to Hell Urban Legend Debunked"],
    ),
    "moon-238k": (
        "apollo-space",
        {
            "theme": "archival-dark",
            "kicker": "THE EXPLORATION PARADOX",
            "stats": [
                {"value": "238,000 mi", "label": "Apollo 11 Moon Landing · 1969", "detail": "Human beings walked across empty space"},
                {"value": "7.6 mi", "label": "Deepest Vertical Point on Earth", "detail": "Unbeaten for more than three decades", "highlight": True},
            ],
            "note": "Sources: NASA Apollo 11 / Geological Survey",
        },
        ["NASA · Apollo 11 & Earth–Moon Distance (238,000 miles)"],
    ),
    "mohole-11700": (
        "ocean-deep",
        {
            "theme": "archival-dark",
            "kicker": "PROJECT MOHOLE · GUADALUPE ISLAND (1961)",
            "stats": [
                {"value": "11,700 ft", "label": "Pitch-black Pacific water beneath CUSS I", "detail": "Held steady with four pioneering dynamic thrusters"},
                {"value": "601 ft", "label": "Drilled into the ocean floor", "detail": "First-ever core samples of oceanic basalt crust", "highlight": True},
            ],
            "note": "Source: National Academies / NSF Project Mohole",
        },
        ["National Academies / NSF · Project Mohole (1961–1966)"],
    ),
    "mohole-1966": (
        "dark-clouds",
        {
            "theme": "archival-dark",
            "kicker": "WASHINGTON PULLS THE PLUG",
            "stats": [
                {"value": "1966", "label": "U.S. Congress cancels Project Mohole", "detail": "Apollo absorbed billions—leaving Moscow an open lane", "highlight": True},
            ],
            "note": "Source: National Academies / NSF",
        },
        ["National Academies / NSF · Project Mohole (1961–1966)"],
    ),
    "kola-1970": (
        "arctic-tundra",
        {
            "theme": "archival-dark",
            "kicker": "ARCTIC CIRCLE · SOVIET UNION",
            "stats": [
                {"value": "May 24, 1970", "label": "Drilling begins on Borehole SG-3", "detail": "No budget battles, no deadline—drill as deep as physics allows", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "steel-weight": (
        "heavy-machinery",
        {
            "theme": "archival-dark",
            "kicker": "THE PHYSICS OF DEEP STEEL",
            "stats": [
                {"value": "7 miles", "label": "Hundreds of tons of suspended steel pipe", "detail": "Twists like wet spaghetti and snaps if spun from the surface", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "trip-18h": (
        "excavator-rock",
        {
            "theme": "archival-dark",
            "kicker": "BRUTAL WARFARE AGAINST GRANITE",
            "stats": [
                {"value": "18 Hours", "label": "Round trip to swap a single dull drill bit", "detail": "Hauling miles of steel pipe section by section for a few yards", "highlight": True},
            ],
            "note": "Source: Kola Superdeep Borehole · Geological Survey",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "seismic-45mi": (
        "quarry-lake",
        {
            "theme": "archival-dark",
            "kicker": "SEISMIC ANOMALY",
            "stats": [
                {"value": "4.5 miles", "label": "Sudden shift in seismic shockwave speed", "detail": "Every textbook assumed lighter granite ended and basalt began", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "trapped-water": (
        "geothermal-steam",
        {
            "theme": "archival-dark",
            "kicker": "IMPOSSIBLE DISCOVERY · 4 MILES DOWN",
            "stats": [
                {"value": "Liquid Water", "label": "Squeezed straight out of solid mineral crystals", "detail": "Sealed under unbroken granite like a colossal pressure cooker", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "fossils-2bn": (
        "microscope-2",
        {
            "theme": "archival-dark",
            "kicker": "TRACES OF ANCIENT LIFE · 4.2 MILES DOWN",
            "stats": [
                {"value": "> 2 Billion Yrs", "label": "Microscopic single-celled plankton fossils", "detail": "Preserved intact despite crushing pressure and extreme heat", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "deep-gases": (
        "lab-testing",
        {
            "theme": "archival-dark",
            "kicker": "A HYPERACTIVE DEEP CRUST",
            "stats": [
                {"value": "H₂ · He · N₂ · CO₂", "label": "Gases fizzing in returning drilling mud", "detail": "Not dead stone—a chemically active, pressurized engine", "highlight": True},
            ],
            "note": "Source: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "temp-356f": (
        "lava-fissure",
        {
            "theme": "archival-dark",
            "kicker": "THERMAL WALL · 1989",
            "stats": [
                {"value": "212°F", "label": "Predicted at 7.5 miles down", "detail": "Boiling point of water expected by Soviet models"},
                {"value": "356°F", "label": "Actual measured temperature", "detail": "Solid granite began oozing like thick, hot plastic", "highlight": True},
            ],
            "note": "Source: EarthDate / UT Austin Bureau of Economic Geology",
        },
        ["EarthDate · UT Austin Bureau of Economic Geology (Kola 356°F / 180°C)"],
    ),
    "record-40230": (
        "molten-crater",
        {
            "theme": "archival-dark",
            "kicker": "THE HARD LIMIT · 1989–1992",
            "stats": [
                {"value": "40,230 ft", "label": "Final record depth of Kola SG-3", "detail": "Granite squeezed the 9-inch shaft shut behind every pull", "highlight": True},
            ],
            "note": "Source: Geological Survey / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "ktb-300m": (
        "bavaria-fields",
        {
            "theme": "archival-dark",
            "kicker": "KTB DEEP-EARTH LAB · BAVARIA (1987)",
            "stats": [
                {"value": "$300 Million", "label": "West Germany’s deep-crust program", "detail": "272-foot automated tower near the Cold War border", "highlight": True},
            ],
            "note": "Source: GFZ Potsdam / GEO-Zentrum an der KTB",
        },
        ["GFZ Potsdam · German Continental Deep Drilling Program (KTB)"],
    ),
    "hoax-1972": (
        "dark-clouds-2",
        {
            "theme": "archival-dark",
            "kicker": "DEBUNKED · URBAN LEGEND",
            "stats": [
                {"value": "1972 Horror Film", "label": "Real origin of the viral “screams” audio", "detail": "Garbled Finnish newsletter → TBN broadcast → looped movie SFX", "highlight": True},
            ],
            "note": "Source: Snopes Fact Check",
        },
        ["Snopes · Well to Hell Urban Legend Debunked"],
    ),
    "radius-3959": (
        "earth-orbit",
        {
            "theme": "archival-dark",
            "kicker": "JOURNEY TO THE CENTER OF THE EARTH",
            "stats": [
                {"value": "3,959 mi", "label": "Distance from surface to Earth’s core", "detail": "Our 7.6-mile record is barely 0.2% of the way down", "bar": 0.02, "barLabel": "0.2% reached (7.6 mi of 3,959 mi)", "highlight": True},
            ],
            "note": "Source: USGS / NASA Earth Fact Sheet",
        },
        ["USGS · Earth Radius (3,959 miles) & Continental Crust"],
    ),
}

COMPARE_BARS = {
    "temp-compare": {
        "theme": "archival-dark",
        "kicker": "THERMAL SHOCK · ARCTIC RUSSIA VS. BAVARIA",
        "title": "Two Miles Shallower—Over 150°F Hotter",
        "subtitle": "Central Europe’s younger crust heats up far faster than Russia’s Arctic shield",
        "unit": "°F",
        "max": 560,
        "items": [
            {"label": "Kola Predicted (7.5 mi)", "sub": "Pre-1970 Soviet thermal estimate", "value": 212},
            {"label": "Kola SG-3 Actual (7.6 mi)", "sub": "Ancient Arctic shield · 40,230 ft", "value": 356},
            {"label": "KTB Bavaria Actual (5.65 mi)", "sub": "Younger crust · 29,859 ft · seals melted", "value": 509, "highlight": True},
        ],
        "note": "Sources: EarthDate / GFZ Potsdam / GEO-Zentrum an der KTB",
    },
}

CUSTOM_GFX = {
    "depth-cutaway": {"mode": "depth-cutaway", "sfx": "sub-drop", "sfxOffset": 0.12},
    "turbodrill": {"mode": "turbodrill", "sfx": "soft-whoosh", "sfxOffset": 0.15},
    "crust-surprise": {"mode": "crust-surprise", "sfx": "tick", "sfxOffset": 0.45},
    "vbs-compare": {"mode": "vbs-compare", "sfx": "soft-whoosh", "sfxOffset": 0.15},
    "earth-apple": {"mode": "earth-apple", "sfx": "sub-drop", "sfxOffset": 0.15},
}

# English display labels for reused verified Wikimedia Commons photos
PHOTO_LABELS_EN = {
    "kola-cap": "Welded 12-Bolt Steel Cap · Kola Borehole SG-3",
    "kola-ruin-2020": "Abandoned Kola SG-3 Station · Arctic Russia",
    "kola-site-01": "Kola SG-3 Wellhead · 40,230 ft (12,262 m)",
    "kola-site-02": "Derelict Ruins of the Kola Peninsula Station",
    "kola-site-03": "Collapsed Drilling Hall · Kola Peninsula",
    "kola-site-08": "Abandoned Concrete Shell · Kola SG-3",
    "kola-site-12": "Kola SG-3 Drilling Veteran · Murmansk Region",
    "kola-site-25": "Stripped Concrete Complex · Kola Borehole",
    "kola-tundra": "Arctic Tundra · Kola Peninsula, Russia",
    "apollo-lander": "Apollo 11 Lunar Module · July 1969 (NASA)",
    "apollo-bootprint": "Lunar Bootprint · 238,000 Miles from Earth",
    "drill-core-boxes": "Deep Granite Core Samples in Storage Trays",
    "drill-core-pull": "Retrieving Solid Rock Core Samples",
    "microfossils-dsdp": "Microscopic Plankton Fossils from Deep Cores",
    "microfossils-cyano": "2-Billion-Year-Old Single-Celled Microfossils",
    "ktb-bohrturm": "272-Foot KTB Automated Drilling Tower · Bavaria",
    "ktb-bohrkrone": "Original 6-Roller Deep-Earth Drill Bit · KTB",
    "ktb-blv-hb": "KTB Main Borehole Wellhead · 29,859 ft",
    "ktb-blv-vb": "KTB Pilot Borehole · 13,123 ft",
    "seismograph-weston": "Seismic Shockwave Recordings · Crust Mapping",
    "ktb-tower-wide-1": "KTB Deep-Earth Rig · Windischeschenbach, Germany",
    "ocean-drill-ship": "Deep-Ocean Scientific Drilling Vessel",
}

TOPICS = {
    "arctic-tundra": ("Arctic tundra and snowy fjords", "arctic tundra snow", [103103, 24099, 329286]),
    "arctic-highland": ("Snow-covered Arctic highland", "arctic tundra highland", [24099, 103103, 329286]),
    "arctic-glacier": ("Frozen Arctic glacial landscape", "arctic glacier ice", [329286, 103103, 24099]),
    "abandoned-factory": ("Abandoned concrete industrial plant aerial", "abandoned factory concrete", [53260, 125252, 44518]),
    "abandoned-ruin": ("Weathered concrete ruin", "abandoned concrete ruin", [125252, 44518, 53260]),
    "rusty-metal": ("Heavy rusted iron and steel", "rusty metal iron", [99385, 125252]),
    "drilling-rig": ("Industrial drilling rig tower", "drilling rig construction", [52895, 52890, 123941]),
    "drilling-rig-2": ("Deep foundation drilling rig", "drilling rig foundation", [52890, 52895, 149810]),
    "drilling-rig-3": ("Vertical industrial drilling rig", "vertical drilling rig", [52895, 52890, 48343]),
    "excavation-site": ("Deep excavation and heavy steel rig", "excavation foundation site", [52890, 149810, 52895]),
    "gears-closeup": ("Rotating heavy steel gears", "heavy machinery gears", [212001, 212000]),
    "gears-dark": ("Dark industrial gear train", "dark industrial gears", [212000, 212001]),
    "heavy-machinery": ("Heavy steel industrial machinery", "heavy steel machinery", [212001, 43629, 48343]),
    "machinery-dark": ("Mechanical drivetrain in shadow", "dark machinery rotation", [212000, 212001, 43629]),
    "industrial-pipes": ("High-pressure steel pipes", "industrial pipes refinery", [48343, 43629, 141582]),
    "factory-valve": ("High-pressure steel pipe valve", "industrial steel valve pipe", [43629, 48343, 123941]),
    "factory-valve-2": ("Pressurized industrial steel line", "steel pressure pipe", [43629, 123941, 48343]),
    "industrial-dusk": ("Industrial complex at dusk", "industrial plant dusk", [141582, 48343, 123941]),
    "steel-tower": ("Tall gray steel industrial tower", "industrial steel tower", [123941, 52895, 141582]),
    "granite-quarry": ("Massive granite rock quarry wall", "granite rock quarry", [289775, 289773, 149810]),
    "granite-wall": ("Solid carved granite cliff face", "granite cliff stone", [289775, 289773, 66547]),
    "granite-wall-2": ("Rugged granite bedrock", "granite rock face", [289773, 289775, 66547]),
    "granite-wall-3": ("Solid bedrock quarry wall", "solid rock quarry", [289775, 66547, 289773]),
    "granite-aerial": ("Aerial granite rock quarry", "granite quarry aerial", [289773, 289775, 89091]),
    "granite-aerial-2": ("Deep rock excavation aerial", "rock mining aerial", [289773, 89091, 289775]),
    "rock-quarry-2": ("Heavy rock excavation", "rock excavation mining", [149810, 289775, 289773]),
    "excavator-rock": ("Heavy equipment breaking granite", "excavator digging rock", [149810, 289775]),
    "excavator-rock-2": ("Heavy rock excavation machinery", "heavy rock digging", [149810, 289773]),
    "quarry-lake": ("Dark water against granite wall", "dark quarry rock lake", [89091, 66547]),
    "rock-gorge": ("Deep canyon rock and water", "rock gorge canyon water", [66547, 262340]),
    "rock-gorge-2": ("Water cutting through ancient rock", "water rock gorge", [66547, 89091]),
    "rock-tunnel": ("Dark natural basalt rock tunnel", "dark basalt rock tunnel", [262340, 66547]),
    "space-moon": ("Full moon in deep space", "full moon space night", [296296, 55990, 20763]),
    "apollo-space": ("Earth and deep space view", "earth moon space", [55990, 20763, 296296]),
    "earth-space": ("Earth horizon from orbit", "earth orbit horizon", [20763, 55990]),
    "earth-orbit": ("Planet Earth blue horizon", "planet earth from orbit", [20763, 55990]),
    "earth-orbit-2": ("Earth floating in outer space", "earth horizon space", [20763, 55990]),
    "earth-rotate": ("Rotating Earth in dark space", "rotating earth space", [55990, 20763]),
    "space-stars": ("Dark starry night sky", "moon dark space", [296296, 55990]),
    "ocean-deep": ("Deep dark Pacific ocean underwater", "deep ocean underwater", [134739]),
    "geothermal-steam": ("Steam rising from hot rock", "geothermal steam field", [266644, 62048, 104002]),
    "geothermal-steam-2": ("Geothermal steam plumes", "geothermal steam plumes", [266644, 104002, 62048]),
    "geothermal-pool": ("Boiling geothermal water pool", "boiling geothermal pool", [4434, 104002, 266644]),
    "geothermal-rock": ("Mineral-rich geothermal rock field", "geothermal sulfur rock", [62048, 266644, 4434]),
    "geothermal-fumarole": ("Gases escaping deep crust", "geothermal fumarole gas", [62048, 266644, 211700]),
    "geyser-plume": ("Pressurized geothermal geyser", "geyser eruption steam", [104002, 4434, 266644]),
    "lava-fissure": ("Glowing heat fissures in dark rock", "glowing lava rock fissure", [219833, 262905, 92285]),
    "lava-fissure-2": ("Glowing molten rock fissure", "molten rock fissure", [262905, 219833, 92288]),
    "lava-glow": ("Extreme subterranean rock heat", "lava glow dark rock", [219833, 92285, 211700]),
    "lava-crater": ("Steaming volcanic crater rock", "volcanic crater smoke", [211700, 92265, 219833]),
    "volcano-smoke": ("Rising subterranean gases and smoke", "volcanic gas smoke", [211700, 92265, 266644]),
    "lava-night": ("Dark subterranean heat inferno", "lava eruption night red", [92285, 92288, 219833]),
    "molten-flow": ("Thick glowing plastic-like flow", "molten lava flowing", [92265, 219833, 262905]),
    "molten-flow-2": ("Glowing heat deforming stone", "molten rock heat", [92265, 262905, 92285]),
    "lava-splash": ("Extreme heat under pressure", "incandescent lava heat", [92288, 262905, 92285]),
    "lava-splash-2": ("Deep subterranean heat glow", "molten magma glow", [92288, 92285, 219833]),
    "molten-crater": ("Glowing volcanic vent aerial", "lava crater aerial", [262905, 211700, 219833]),
    "volcano-erupt": ("Subterranean thermal inferno", "volcano heat night", [92288, 92265, 92285]),
    "bavaria-hills": ("Green hills and forests of Bavaria", "bavaria hills village", [379249, 361541, 240403]),
    "bavaria-fields": ("Quiet green Bavarian countryside", "bavaria green meadows", [361541, 379249, 240403]),
    "bavaria-forest": ("Dense Bavarian forest aerial", "bavaria conifer forest aerial", [240403, 278373, 379249]),
    "microscope-1": ("High-resolution laboratory microscope", "microscope laboratory closeup", [262189, 262188, 262187]),
    "microscope-2": ("Microscope specimen analysis", "microscope glass slide", [262187, 262188, 262189]),
    "microscope-lens": ("Precision optical sensor lens", "microscope lens dark", [74254, 262189, 262187]),
    "lab-testing": ("Chemical lab sample analysis", "chemistry laboratory analysis", [197486, 262188, 262189]),
    "mountain-peaks": ("High snow-capped mountain peaks", "high mountain snow peaks", [134865, 25213, 202369]),
    "misty-ridge": ("Misty dark mountain ridge", "misty dark mountain ridge", [112085, 198216, 222841]),
    "dark-clouds": ("Dark storm clouds over landscape", "dark storm clouds", [198216, 222841, 239130]),
    "dark-clouds-2": ("Heavy dark overcast clouds", "overcast dark clouds", [198216, 92597, 239130]),
    "dark-storm": ("Dramatic storm sky over horizon", "dramatic storm sky", [239130, 198216, 19136]),
    "dark-storm-2": ("Dark approaching storm wall", "dark sky clouds", [222841, 198216, 239130]),
    "storm-monochrome": ("Moody monochrome storm clouds", "monochrome storm clouds", [239130, 92597, 198216]),
    "storm-rays": ("Sunbeams breaking dark clouds", "dark clouds sunbeams", [19136, 92597, 112085]),
    "apple-rain": ("Single red apple in rain", "red apple rain steel", [56713]),
    "laser-cut": ("High-energy industrial laser beam", "industrial laser cutting steel", [18533, 96368]),
    "plasma-arc": ("High-energy electric plasma discharge", "plasma electric discharge", [11414, 96368]),
}

PHOTO_BG = {
    "kola-cap": "rusty-metal",
    "kola-ruin-2020": "abandoned-factory",
    "kola-site-01": "arctic-tundra",
    "kola-site-02": "abandoned-ruin",
    "kola-site-03": "arctic-highland",
    "kola-site-08": "storm-monochrome",
    "kola-site-12": "industrial-pipes",
    "kola-site-25": "arctic-glacier",
    "kola-tundra": "arctic-tundra",
    "apollo-lander": "space-moon",
    "apollo-bootprint": "earth-space",
    "drill-core-boxes": "granite-quarry",
    "drill-core-pull": "granite-wall",
    "microfossils-dsdp": "microscope-1",
    "microfossils-cyano": "microscope-2",
    "ktb-bohrturm": "bavaria-hills",
    "ktb-bohrkrone": "gears-closeup",
    "ktb-blv-hb": "bavaria-forest",
    "ktb-blv-vb": "bavaria-fields",
    "seismograph-weston": "dark-clouds",
    "ktb-tower-wide-1": "bavaria-hills",
    "ocean-drill-ship": "ocean-deep",
}


def read_utf8(path):
    return path.read_text(encoding="utf-8-sig")


def read_json(path):
    return json.loads(read_utf8(path))


def clean(text):
    text = unicodedata.normalize("NFD", text).lower()
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in text if not unicodedata.combining(c))).strip()


def boundaries(text, count):
    words = text.split()
    tokens = clean(text).split()
    cuts = [0]
    for index in range(1, count):
        word_index = round(len(words) * index / count)
        word_index = max(1, min(len(words) - 1, word_index))
        prefix_tokens = clean(" ".join(words[:word_index])).split()
        token_index = min(len(tokens) - 1, len(prefix_tokens))
        token = tokens[token_index]
        occurrence = tokens[:token_index + 1].count(token)
        cuts.append(f"@{token}" + (f"#{occurrence}" if occurrence > 1 else ""))
    return cuts + [1]


def shot_lengths(cuts, voice, timing, aligned):
    duration = timing.get(voice["id"], voice["estimatedSeconds"])
    if not aligned or aligned["text"] != voice["text"]:
        return [duration / (len(cuts) - 1)] * (len(cuts) - 1)
    words = [(token, word["s"]) for word in aligned["words"] for token in clean(word["w"]).split()]
    starts = [0.0]
    for anchor in cuts[1:-1]:
        token, _, occurrence = anchor[1:].partition("#")
        matches = [s for k, s in words if k == token]
        starts.append(matches[int(occurrence or "1") - 1])
    starts.append(duration)
    return [right - left for left, right in zip(starts, starts[1:])]


def main():
    script = read_utf8(EP / "script.md")
    entries = re.findall(r"^### (v\d{3})\r?\n([^\r\n]+)", script, re.M)
    board = {
        f"v{line.split()[0]}": line.split()[1:]
        for line in read_utf8(EP / "shot-plan.txt").splitlines()
        if line.strip() and not line.strip().startswith("#")
    }
    if set(board) != {k for k, _ in entries}:
        raise ValueError(f"Cue IDs differ: {set(board) ^ {k for k, _ in entries}}")

    pool = read_json(DE_EP / "broll-pool.json")
    commons_idx_path = ROOT / "source/documentary/kola-bohrung/commons-index.json"
    photos = read_json(commons_idx_path) if commons_idx_path.exists() else {}
    timing = read_json(EP / "voice-timing.json") if (EP / "voice-timing.json").exists() else {}
    aligned = read_json(EP / "words.json") if (EP / "words.json").exists() else {}
    sources = {
        title: {"title": title.split(" · ")[0], "url": url}
        for title, url in re.findall(
            r"\[([^\]\n]+)\]\((https?[^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)",
            read_utf8(EP / "sources.md"),
        )
    }

    assets, voice, shots, uses, notes, requests = {}, [], [], {}, {}, []

    def photo_asset(key):
        item = photos.get(key, {})
        aid = f"p-{key}"
        file = item.get("file", f"{IMAGES}/commons/{key}.jpg")
        photo = {"file": file, "kind": "photo", "status": "ready" if (ROOT / file).exists() else "planned"}
        if item:
            credit = item["credit"]
            if len(credit) > 46:
                credit = credit[:43] + "…"
            photo["credit"] = f"{credit} · {item['license']}"
        assets[aid] = photo
        label = PHOTO_LABELS_EN.get(key, item.get("label", key.replace("-", " ").title()))
        return aid, label

    def request_clip(shot, topic, reserve, field, backdrop=False):
        requests.append((shot, topic, reserve, field, backdrop))

    FALLBACK_CLIPS = [
        198216, 222841, 92597, 24099, 103103, 53260, 289775, 289773, 149810,
        141582, 62048, 104002, 266644, 92285, 379249, 361541, 240403, 25213, 64224,
        55990, 99385, 89091, 66547, 262189,
    ]

    def assign_clip(shot, topic, reserve, field, backdrop):
        description, query, candidates = TOPICS[topic]
        index = int(shot["id"][1:]) - 1
        cand_list = list(candidates) + [p for p in FALLBACK_CLIPS if p not in candidates]

        valid = []
        for pos, pid_int in enumerate(cand_list):
            pid = str(pid_int)
            if pid not in pool:
                continue
            used = uses.get(pid, [])
            if len(used) >= 4 or any(abs(index - prev) < 3 for prev, _ in used):
                continue
            start = used[-1][1] if used else 0.2
            for rate in (0.94, 0.84, 0.72, 0.60):
                if start + reserve * rate + 0.35 < pool[pid]["dur"]:
                    valid.append((pos >= len(candidates), -rate, len(used), pos, rate, pid, start))
                    break

        if not valid:
            raise RuntimeError(f"No available Pixabay clip for shot {shot['id']} topic={topic} reserve={reserve:.1f}s")

        _, _, _, _, rate, pid, start = min(valid)
        uses.setdefault(pid, []).append((index, round(start + reserve * rate + 1.25, 3)))
        asset_id, name = f"v-px{pid}", f"px{pid}"
        data = {
            "query": [query],
            "mustShow": description,
            "pixabay": int(pid),
            "match": "Illustrative B-roll",
        }
        shot.update(clipFrom=round(start, 2), rate=rate)
        notes[pid] = f"{description} · {pool[pid]['tags']}"
        file = f"{IMAGES}/broll/{name}.mp4"
        assets.setdefault(
            asset_id,
            {"file": file, "kind": "broll", "broll": data, "status": "ready" if (ROOT / file).exists() else "planned"},
        )
        shot[field] = asset_id

    chapter_end_cues = {"v005", "v014", "v023", "v028"}

    for cue_idx, (cue, text) in enumerate(entries):
        parts = board[cue]
        spoken = round(len(text.split()) * 60 / 150, 3)
        gap = 0.65 if cue in chapter_end_cues else 0.30
        audio = f"{AUDIO}/{cue}.wav"
        voice.append({
            "id": cue,
            "text": text,
            "file": audio,
            "gapAfter": gap,
            "estimatedSeconds": spoken,
            "status": "ready" if (ROOT / audio).exists() else "planned",
        })
        cuts = boundaries(text, len(parts))
        lengths = shot_lengths(cuts, voice[-1], timing, aligned.get(cue))

        for index, descriptor in enumerate(parts):
            category, key = descriptor.split(":", 1)
            shot = {"id": f"s{len(shots) + 1:03}", "cue": cue, "range": cuts[index:index + 2], "label": False}
            reserve = max(lengths[index], 0.2) + 0.15
            if index == len(parts) - 1:
                reserve += gap + (1.8 if cue == "v033" else 0)
            if cue_idx == 0 and index == 0:
                reserve += 0.34

            if category == "B":
                shot["kind"] = "clip"
                request_clip(shot, key, reserve, "asset")
                if cue == "v001" and index == 0:
                    shot.update(sfx="arctic-wind", sfxOffset=0.1, sfxGain=0.65)
                elif cue == "v004" and index == 0:
                    shot.update(sfx="sub-drop", sfxOffset=0.12, sfxGain=0.70)
            elif category == "P":
                aid, title = photo_asset(key)
                params_p = {"title": title, "side": "left" if len(shots) % 2 else "right", "creditPrefix": "Photo"}
                if key in {"ktb-bohrturm", "kola-cap", "apollo-lander"}:
                    params_p["focal"] = [0.50, 0.44]
                shot.update(
                    kind="graphic",
                    graphic="wk-photo-card",
                    bgDim=0.38,
                    media={"photo": aid},
                    params=params_p,
                )
                if key in {"kola-cap", "apollo-lander", "drill-core-boxes", "ktb-bohrturm", "ktb-blv-hb"}:
                    shot.update(sfx="paper", sfxOffset=0.20, sfxGain=0.52)
                bg_topic = PHOTO_BG.get(key, "arctic-tundra")
                request_clip(shot, bg_topic, reserve, "bg", backdrop=True)
            elif category == "C":
                num, title, subtitle, topic = CHAPTERS[key]
                shot.update(
                    kind="graphic",
                    graphic="wk-chapter",
                    bgDim=0.30,
                    chapterMark=title,
                    transition="dissolve-soft",
                    sfx="soft-whoosh",
                    sfxGain=0.58,
                    params={
                        "kicker": f"CHAPTER {num}",
                        "title": title,
                        "subtitle": subtitle,
                        "place": "SUBSURFACE",
                    },
                )
                request_clip(shot, topic, reserve, "bg")
            elif category == "M":
                cfg = dict(GEO_MAPS[key])
                shot.update(
                    kind="graphic",
                    graphic="geo-map",
                    params=cfg,
                    transition="atlas-dissolve",
                    sfx="soft-whoosh",
                    sfxGain=0.52,
                )
            elif category == "S":
                bg_topic, params_s, src_ids = STATS[key]
                shot.update(
                    kind="graphic",
                    graphic="stat-callout",
                    bgDim=0.32,
                    sourceIds=[s for s in src_ids if s in sources],
                    params={**params_s, "themeOverrides": SUB_THEME},
                    sfx="tick",
                    sfxOffset=0.35,
                    sfxGain=0.58,
                )
                request_clip(shot, bg_topic, reserve, "bg", backdrop=True)
            elif category == "K":
                shot.update(
                    kind="graphic",
                    graphic="compare-bars",
                    params={**COMPARE_BARS[key], "themeOverrides": SUB_THEME},
                    sfx="tick",
                    sfxOffset=0.40,
                    sfxGain=0.58,
                )
            elif category == "G":
                cfg = CUSTOM_GFX[key]
                shot.update(
                    kind="graphic",
                    graphic="sub-kola-gfx",
                    params={"mode": cfg["mode"]},
                    sfx=cfg["sfx"],
                    sfxOffset=cfg["sfxOffset"],
                    sfxGain=0.58,
                )
            else:
                raise ValueError(f"Unknown shot category: {descriptor}")

            shots.append(shot)

    for req in sorted(requests, key=lambda r: (r[4], len(TOPICS[r[1]][2]))):
        assign_clip(*req)

    manifest = {
        "schemaVersion": "v1",
        "episodeId": "kola-superdeep",
        "title": "Why Russia Sealed the Deepest Hole on Earth",
        "channelId": "weltkompass",
        "styleVersion": "v2",
        "language": "en-US",
        "format": "landscape",
        "fps": 30,
        "introMark": "Twelve Bolts in the Tundra",
        "style": {
            "palette": {
                "bg": "#060A10",
                "bgSoft": "#0D1522",
                "ink": "#F5F9FD",
                "muted": "#94A3B8",
                "accent": "#38BDF8",
                "paper": "#ECE7DC",
                "desk": "#04070C",
                "chipBg": "rgba(6,10,16,0.92)",
                "captionBg": "rgba(4,7,12,0.88)",
            },
            "sfx": {
                "arctic-wind": {
                    "gain": 1,
                    "steps": [
                        {"noise": {"d": 1.6, "gain": 0.11, "type": "bandpass", "f": 420, "to": 860, "q": 2.4, "rise": 0.45}},
                    ],
                },
                "sub-drop": {
                    "gain": 1,
                    "steps": [
                        {"tone": {"f": 88, "to": 42, "d": 0.58, "gain": 0.16}},
                    ],
                },
            },
        },
        "assets": assets,
        "sources": sources,
        "voice": voice,
        "shots": shots,
        "captions": {"mode": "none"},
        "music": {
            "status": "ready",
            "preset": "channel-default",
            "volume": 0.25,
            "name": "History Historical Music",
            "file": "audio/documentary/kola-bohrung/delosound-history-historical-music-442837.mp3",
            "rights": "DELOSound · Pixabay Content License (No Content ID)",
            "where": ["https://pixabay.com/music/main-title-history-historical-music-442837/"],
            "brief": "Calm, atmospheric documentary score (verified clean, no Content ID)",
        },
    }
    for filename, data in (("episode.json", manifest), ("broll-pool-notes.json", notes)):
        (EP / filename).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(voice)} cues, {len(shots)} shots, {len(assets)} assets ({len(uses)} unique Pixabay clips)")


if __name__ == "__main__":
    main()
