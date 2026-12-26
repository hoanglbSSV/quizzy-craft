"""Build Tiefenblick Doku EP01 (Kola-Bohrung & KTB Bayern) episode.json from script.md, shot-plan.txt, and verified media."""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
IMAGES = "images/documentary/kola-bohrung"
AUDIO = "audio/documentary/kola-bohrung"

CHAPTERS = {
    "wettlauf": ("01", "Wettlauf in die Tiefe", "Wie der Kalte Krieg unter die Erdkruste verlagert wurde", "arctic-highland"),
    "entdeckungen": ("02", "12 Kilometer unter der Erde", "Kein Basalt, uraltes Wasser und 180 Grad Hitze", "granite-quarry"),
    "bayern": ("03", "Das Megaprojekt in Bayern", "Der 83-Meter-Bohrturm mitten in der Oberpfalz", "bavaria-hills"),
    "preis": ("04", "Der Preis der Tiefe", "Mythen, 0,2 Prozent Erdradius und das echte Limit", "storm-monochrome"),
    "fazit": ("05", "Der Kontinent unter uns", "Zwei Denkmäler einer einzigartigen Epoche", "arctic-tundra"),
}

TB_THEME = {
    "accent": "#F0B840",
    "ocean": "#0C121B",
    "landContext": "#172230",
    "landFocus": "#223447",
    "ink": "#F8FAFD",
    "muted": "#9FB0C4",
}

# Editorial geo-map shots using Natural Earth 50m TopoJSON (documentary/graphics/geo-map.mjs)
GEO_MAPS = {
    "kola-north": {
        "theme": "archival-dark",
        "themeOverrides": TB_THEME,
        "kicker": "KOLA-HALBINSEL · RUSSLAND",
        "title": "Nahe der norwegischen Grenze",
        "subtitle": "69° 23′ Nord · 30° 36′ Ost · Nordwestlich von Murmansk",
        "bounds": [[14, 62], [44, 73]],
        "highlights": [
            {"iso": "RU", "fill": "#263B52"},
            {"iso": "NO", "fill": "#192636"},
            {"iso": "FI", "fill": "#192636"},
        ],
        "pins": [
            {"coords": [30.608, 69.396], "label": "Kola-Bohrung SG-3", "sub": "12.262 m Tiefe", "color": "#F0B840", "dir": "tr", "arm": 48, "shelf": 22},
            {"coords": [33.08, 68.97], "label": "Murmansk", "sub": "Polarkreis", "color": "#9FB0C4", "dir": "br", "arm": 48, "shelf": 22},
        ],
        "note": "Kartendaten: Natural Earth 1:50m",
    },
    "mohole-global": {
        "theme": "archival-dark",
        "themeOverrides": TB_THEME,
        "projection": "naturalEarth",
        "kicker": "KALTER KRIEG · ZWEI GROSSPROJEKTE",
        "title": "Projekt Mohole (USA) gegen Kola SG-3 (UdSSR)",
        "subtitle": "Vom Pazifik vor Mexiko bis zur arktischen Kola-Halbinsel",
        "bounds": [[-130, 15], [55, 74]],
        "highlights": [
            {"iso": "US", "fill": "#1F364C"},
            {"iso": "RU", "fill": "#2E2630"},
        ],
        "pins": [
            {"coords": [-118.28, 28.97], "label": "Projekt Mohole (1961–1966)", "sub": "Vor Mexiko · gestoppt", "color": "#4CC3D9", "dir": "br", "arm": 42, "shelf": 20},
            {"coords": [30.608, 69.396], "label": "Kola SG-3 (ab 1970)", "sub": "Kontinentale Kruste", "color": "#F0B840", "dir": "tl", "arm": 42, "shelf": 20},
        ],
        "routes": [
            {"from": [-118.28, 28.97], "to": [30.608, 69.396], "label": "Wettlauf zum Erdmantel", "color": "#F0B840"},
        ],
        "note": "Kartendaten: Natural Earth 1:50m",
    },
    "kola-to-bayern": {
        "theme": "archival-dark",
        "themeOverrides": TB_THEME,
        "kicker": "DEUTSCHLANDS GEGENENTWURF · OBERPFALZ",
        "title": "Von der Kola-Halbinsel nach Windischeschenbach",
        "subtitle": "Rund 2.500 Kilometer südlich entstand Europas modernstes Tiefenlabor",
        "bounds": [[4, 46], [38, 71]],
        "highlights": [
            {"iso": "DE", "fill": "#28415A"},
            {"iso": "RU", "fill": "#1E2D3E"},
        ],
        "pins": [
            {"coords": [30.608, 69.396], "label": "Kola SG-3", "sub": "12.262 m · 180 °C", "color": "#9FB0C4", "dir": "tl", "arm": 42, "shelf": 20},
            {"coords": [12.120, 49.816], "label": "KTB Windischeschenbach", "sub": "9.101 m · 265 °C", "color": "#F0B840", "dir": "br", "arm": 44, "shelf": 20},
        ],
        "routes": [
            {"from": [30.608, 69.396], "to": [12.120, 49.816], "label": "≈ 2.500 km", "color": "#F0B840"},
        ],
        "note": "Kartendaten: Natural Earth 1:50m",
    },
    "variscan-seam": {
        "theme": "archival-dark",
        "themeOverrides": TB_THEME,
        "kicker": "GEOLOGISCHE NAHTSTELLE · VOR > 300 MIO. JAHREN",
        "title": "Wo zwei urzeitliche Kontinentalplatten kollidierten",
        "subtitle": "Das KTB-Tiefenlabor steht exakt auf der variszischen Suturzone in Nordbayern",
        "bounds": [[5.5, 46.8], [16.5, 53.5]],
        "highlights": [
            {"iso": "DE", "fill": "#263D55"},
            {"iso": "CZ", "fill": "#182534"},
            {"iso": "AT", "fill": "#182534"},
        ],
        "pins": [
            {"coords": [12.120, 49.816], "label": "Windischeschenbach (KTB)", "sub": "Nahtstelle zweier Ur-Kontinente", "color": "#F0B840", "dir": "tr", "arm": 44, "shelf": 20},
            {"coords": [11.576, 48.137], "label": "München", "sub": "≈ 190 km südlich", "color": "#9FB0C4", "dir": "br", "arm": 44, "shelf": 20},
        ],
        "note": "Kartendaten: Natural Earth 1:50m",
    },
}

# Editorial stat-callout shots (documentary/graphics/stat-callout.mjs) overlaid over real video bg
STATS = {
    "moon-384k": (
        "apollo-space",
        {
            "theme": "archival-dark",
            "kicker": "DER PARADOXE VERGLEICH",
            "stats": [
                {"value": "384.000 km", "label": "Mondlandung · Juli 1969", "detail": "Apollo 11 erreicht die Mondoberfläche"},
                {"value": "12,3 km", "label": "Grenze unter unseren Füßen", "detail": "Seit über 50 Jahren unübertroffen", "highlight": True},
            ],
            "note": "Quellen: NASA Apollo 11 / Geological Survey",
        },
        ["NASA · Apollo 11 & Earth–Moon Distance (384.000 km)"],
    ),
    "kola-1970": (
        "arctic-tundra",
        {
            "theme": "archival-dark",
            "kicker": "START DES GROSSPROJEKTS",
            "stats": [
                {"value": "24. Mai 1970", "label": "Beginn der Kola-Tiefbohrung SG-3", "detail": "Ohne enges Zeitlimit – so tief wie technisch möglich", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "twenty-years": (
        "granite-wall",
        {
            "theme": "archival-dark",
            "kicker": "JAHRZEHNTELANGE MATERIALSCHLACHT",
            "stats": [
                {"value": "≈ 20 Jahre", "label": "Meter um Meter durch urzeitlichen Granit", "detail": "Ein einziger Meißelwechsel dauerte einen ganzen Arbeitstag", "highlight": True},
            ],
            "note": "Quelle: Kola Superdeep Borehole · Geological Survey",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "temp-180c": (
        "lava-fissure",
        {
            "theme": "archival-dark",
            "kicker": "THERMISCHES LIMIT · 1989",
            "stats": [
                {"value": "100 °C", "label": "Vorhersage für 12 km Tiefe", "detail": "Erwartung der geologischen Modelle"},
                {"value": "180 °C", "label": "Gemessene Realität im Schacht", "detail": "Massiver Fels beginnt sich wie zähes Plastik zu verhalten", "highlight": True},
            ],
            "note": "Quelle: EarthDate / UT Austin Bureau of Economic Geology",
        },
        ["EarthDate · UT Austin Bureau of Economic Geology (Kola 180 °C)"],
    ),
    "record-12262": (
        "molten-crater",
        {
            "theme": "archival-dark",
            "kicker": "WELTREKORD BIS HEUTE",
            "stats": [
                {"value": "12.262 m", "label": "Endtiefe der Kola-Bohrung SG-3", "detail": "Erreicht 1989 · kein Versuch bis 1992 kam tiefer", "highlight": True},
            ],
            "note": "Quelle: Geological Survey / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "cost-528m": (
        "bavaria-hills",
        {
            "theme": "archival-dark",
            "kicker": "KTB WINDISCHESCHENBACH · 1987–1994",
            "stats": [
                {"value": "528 Mio. DM", "label": "Investition des Bundes (≈ 270 Mio. €)", "detail": "Eines der größten deutschen Forschungsprojekte der Nachkriegszeit", "highlight": True},
            ],
            "note": "Quelle: GFZ Potsdam / GEO-Zentrum an der KTB",
        },
        ["GFZ Potsdam · Kontinentales Tiefbohrprogramm der BRD (KTB)"],
    ),
    "depth-9101": (
        "bavaria-forest",
        {
            "theme": "archival-dark",
            "kicker": "TIEFSTES BOHRLOCH DEUTSCHLANDS",
            "stats": [
                {"value": "4.000 m", "label": "Vorbohrung (1987–1989)", "detail": "Geologische Erkundung in der Oberpfalz"},
                {"value": "9.101 m", "label": "Hauptbohrung (1990–1994)", "detail": "Bis heute die tiefste Bohrung in Deutschland", "highlight": True},
            ],
            "note": "Quelle: GEO-Zentrum an der KTB Windischeschenbach",
        },
        ["GEO-Zentrum an der KTB · Windischeschenbach (83 m Bohrturm, 9.101 m, 265 °C)"],
    ),
    "radius-6371": (
        "earth-orbit",
        {
            "theme": "archival-dark",
            "kicker": "DIMENSIONEN DER ERDE",
            "stats": [
                {"value": "6.371 km", "label": "Erdradius bis zum Mittelpunkt", "detail": "Davon sind 12,3 km gerade einmal 0,2 Prozent", "bar": 0.02, "barLabel": "0,2 % erreicht (12,3 km von 6.371 km)", "highlight": True},
            ],
            "note": "Quelle: USGS / NASA Earth Fact Sheet",
        },
        ["USGS · Earth Radius (6.371 km) & Continental Crust"],
    ),
    "space-vs-rock": (
        "space-moon",
        {
            "theme": "archival-dark",
            "kicker": "VAKUUM GEGEN MASSIVEN FELS",
            "stats": [
                {"value": "Raum: leer", "label": "Teleskope blicken Millionen Kilometer weit", "detail": "Kein Druck, keine Reibung im All"},
                {"value": "Fels: dicht", "label": "Jeder Kilometer kostet exponentiell mehr", "detail": "Glühende Hitze verzeiht keinen Millimeter", "highlight": True},
            ],
            "note": "Tiefenblick Doku · Redaktionelle Einordnung",
        },
        [],
    ),
    "twelve-km-limit": (
        "lava-fissure",
        {
            "theme": "archival-dark",
            "kicker": "DAS UNGELÖSTE RÄTSEL",
            "stats": [
                {"value": "12,3 km", "label": "Endpunkt der Kola-Tiefbohrung", "detail": "Warum sämtliche Lehrbücher umgeschrieben wurden", "highlight": True},
            ],
            "note": "Quellen: Geological Survey / GFZ Potsdam",
        },
        [],
    ),
    "steel-weight": (
        "heavy-machinery",
        {
            "theme": "archival-dark",
            "kicker": "PHYSIKALISCHE GRENZE DES STAHLS",
            "stats": [
                {"value": "Hunderte t", "label": "Eigengewicht eines 12-km-Bohrstrangs", "detail": "Dreht sich wie weiche Spaghetti und reißt ab", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "full-workday": (
        "excavator-rock",
        {
            "theme": "archival-dark",
            "kicker": "ZERREISSPROBE IM GRANIT",
            "stats": [
                {"value": "1 Arbeitstag", "label": "Für einen einzigen Bohrkopfwechsel", "detail": "Kilometerlanges Gestänge Stück für Stück ziehen & einbauen", "highlight": True},
            ],
            "note": "Quelle: Kola Superdeep Borehole · Geological Survey",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "seismic-7km": (
        "quarry-lake",
        {
            "theme": "archival-dark",
            "kicker": "SEISMISCHES RÄTSEL",
            "stats": [
                {"value": "≈ 7 km", "label": "Plötzlicher Sprung der Erdbebenwellen", "detail": "Lehrbuch-Erklärung: Grenze zwischen Granit und Basalt", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "trapped-water": (
        "geothermal-steam",
        {
            "theme": "archival-dark",
            "kicker": "UNMÖGLICHER FUND IN 7 KM TIEFE",
            "stats": [
                {"value": "Freies Wasser", "label": "Aus Mineralkristallen herausgepresst", "detail": "Gefangen unter dichtem Urgestein wie im Schnellkochtopf", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "fossils-2bn": (
        "microscope-2",
        {
            "theme": "archival-dark",
            "kicker": "SPUREN DER FRÜHEN ERDE",
            "stats": [
                {"value": "> 2 Mrd. Jahre", "label": "Versteinerte einzellige Meeresorganismen", "detail": "Gefunden in knapp 6,7 Kilometern Tiefe", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "deep-gases": (
        "lab-testing",
        {
            "theme": "archival-dark",
            "kicker": "CHEMISCH HOCHAKTIVE ERDKRUSTE",
            "stats": [
                {"value": "H₂ · He · N₂ · CO₂", "label": "Brodelnde Gase im aufsteigenden Bohrschlamm", "detail": "Keine tote Steinmasse – ein aktives System unter Druck", "highlight": True},
            ],
            "note": "Quelle: Kozlovsky (1987) / Kola Superdeep Borehole",
        },
        ["Kola Superdeep Borehole · Kozlovsky (1987) / Geological Survey"],
    ),
    "tower-83m": (
        "bavaria-fields",
        {
            "theme": "archival-dark",
            "kicker": "WINDISCHESCHENBACH · OBERPFALZ",
            "stats": [
                {"value": "83 Meter", "label": "Einer der größten Landbohrtürme der Erde", "detail": "Mitten zwischen grünen Wiesen und Wäldern in Bayern", "highlight": True},
            ],
            "note": "Quelle: GEO-Zentrum an der KTB Windischeschenbach",
        },
        ["GEO-Zentrum an der KTB · Windischeschenbach (83 m Bohrturm, 9.101 m, 265 °C)"],
    ),
    "well-to-hell": (
        "dark-clouds-2",
        {
            "theme": "archival-dark",
            "kicker": "FAKTENCHECK · MYTHOS 1989",
            "stats": [
                {"value": "Zeitungsente", "label": "Der angebliche „Brunnen zur Hölle“", "detail": "Die berüchtigte Tonaufnahme war ein zusammengeschnittener Filmsound", "highlight": True},
            ],
            "note": "Quelle: Snopes / Skeptoid Faktencheck",
        },
        ["Snopes · Well to Hell Urban Legend Debunked"],
    ),
    "closer-than-supermarket": (
        "sparks-black",
        {
            "theme": "archival-dark",
            "kicker": "DAS LETZTE GRENZGEBIET",
            "stats": [
                {"value": "12,3 km", "label": "Näher als dein nächster Supermarkt", "detail": "Und doch bis heute unerreichbarer als der Mond", "highlight": True},
            ],
            "note": "Tiefenblick Doku",
        },
        [],
    ),
}

COMPARE_BARS = {
    "temp-compare": {
        "theme": "archival-dark",
        "kicker": "TEMPERATURSCHOCK · RUSSLAND VS. BAYERN",
        "title": "Drei Kilometer flacher – aber 85 Grad heißer",
        "subtitle": "Warum die jüngere mitteleuropäische Erdkruste in Bayern schneller glüht",
        "unit": " °C",
        "max": 300,
        "items": [
            {"label": "Kola-Vorhersage (12 km)", "sub": "Lehrbuch-Erwartung vor 1970", "value": 100},
            {"label": "Kola SG-3 real (12.262 m)", "sub": "Alter baltischer Schild · Polarregion", "value": 180},
            {"label": "KTB Bayern real (9.101 m)", "sub": "Jüngere Kruste in der Oberpfalz · +85 °C heißer", "value": 265, "highlight": True},
        ],
        "note": "Quellen: EarthDate / GFZ Potsdam / GEO-Zentrum an der KTB",
    },
}

TIMELINES = {
    "ktb-timeline": {
        "theme": "archival-dark",
        "kicker": "ZEITACHSE · ZWEI EPOCHEN-PROJEKTE",
        "title": "Vom Kalten Krieg ins bayerische Tiefenlabor",
        "subtitle": "Wie Deutschland in der Oberpfalz den technologischen Gegenentwurf baute",
        "items": [
            {"year": "1970", "title": "Start Kola SG-3", "detail": "Sowjetunion bohrt am Polarkreis"},
            {"year": "1987", "title": "Start KTB Bayern", "detail": "4.000 m Vorbohrung in Windischeschenbach", "highlight": True},
            {"year": "1989", "title": "Kola erreicht 12.262 m", "detail": "180 °C stoppen weiteren Fortschritt"},
            {"year": "1994", "title": "KTB erreicht 9.101 m", "detail": "265 °C · Planmäßiger Abschluss", "highlight": True},
        ],
        "note": "Quellen: GFZ Potsdam / Geological Survey",
    },
}

CUSTOM_GFX = {
    "depth-cutaway": {"mode": "depth-cutaway", "sfx": "sub-drop", "sfxOffset": 0.12},
    "turbodrill": {"mode": "turbodrill", "sfx": "soft-whoosh", "sfxOffset": 0.15},
    "crust-surprise": {"mode": "crust-surprise", "sfx": "tick", "sfxOffset": 0.45},
    "vbs-compare": {"mode": "vbs-compare", "sfx": "soft-whoosh", "sfxOffset": 0.15},
    "earth-apple": {"mode": "earth-apple", "sfx": "sub-drop", "sfxOffset": 0.15},
}

# Visually verified Pixabay 1080p+/4K clips from sheet-01, sheet-02, sheet-03 (0% AI, 0% watermark)
TOPICS = {
    "arctic-tundra": ("Arktische Tundra und verschneite Fjorde", "arctic tundra snow", [103103, 24099, 329286]),
    "arctic-highland": ("Schneebedecktes arktisches Hochland", "arctic tundra highland", [24099, 103103, 329286]),
    "arctic-glacier": ("Eisige arktische Gletscherlandschaft", "arctic glacier ice", [329286, 103103, 24099]),
    "abandoned-factory": ("Verfallene Industrieanlage aus der Luft", "abandoned factory concrete", [53260, 125252, 44518]),
    "abandoned-ruin": ("Verwitterte Betonruine im Verfall", "abandoned concrete ruin", [125252, 44518, 53260]),
    "rusty-metal": ("Verrostetes schweres Eisen", "rusty metal iron", [99385, 125252]),
    "drilling-rig": ("Industrieller Bohrturm auf Baustelle", "drilling rig construction", [52895, 52890, 123941]),
    "drilling-rig-2": ("Tiefbohrgerät im Einsatz", "drilling rig foundation", [52890, 52895, 149810]),
    "drilling-rig-3": ("Vertikales Bohrgerät im Betrieb", "vertical drilling rig", [52895, 52890, 48343]),
    "excavation-site": ("Große Tiefbaugrube und schwere Technik", "excavation foundation site", [52890, 149810, 52895]),
    "gears-closeup": ("Rotierende schwere Stahlzahnräder", "heavy machinery gears", [212001, 212000]),
    "gears-dark": ("Dunkles mechanisches Zahnradgetriebe", "dark industrial gears", [212000, 212001]),
    "heavy-machinery": ("Schwere Industriemaschine aus Metall", "heavy steel machinery", [212001, 43629, 48343]),
    "machinery-dark": ("Mechanisches Getriebe im Halbdunkel", "dark machinery rotation", [212000, 212001, 43629]),
    "industrial-pipes": ("Industrielle Rohrleitungen und Tanks", "industrial pipes refinery", [48343, 43629, 141582]),
    "industrial-refinery": ("Großanlage aus Stahlrohren von oben", "oil refinery pipes aerial", [48343, 141582, 123941]),
    "factory-valve": ("Hochdruck-Ventil an einer Stahlleitung", "industrial steel valve pipe", [43629, 48343, 123941]),
    "factory-valve-2": ("Industrielle Druckleitung aus Metall", "steel pressure pipe", [43629, 123941, 48343]),
    "industrial-dusk": ("Industrielandschaft in der Abenddämmerung", "industrial plant dusk", [141582, 48343, 123941]),
    "industrial-dusk-2": ("Beleuchtete Industrieanlage am Abend", "industrial skyline dusk", [141582, 123941, 48343]),
    "steel-tower": ("Hohe graue Stahl- und Betonkonstruktion", "industrial steel tower", [123941, 52895, 141582]),
    "granite-quarry": ("Massive Granitwand im Steinbruch", "granite rock quarry", [289775, 289773, 149810]),
    "granite-wall": ("Abgebaute Granitfelswand", "granite cliff stone", [289775, 289773, 66547]),
    "granite-wall-2": ("Schroffe Granitfelsen", "granite rock face", [289773, 289775, 66547]),
    "granite-wall-3": ("Massiver Fels im Tagebau", "solid rock quarry", [289775, 66547, 289773]),
    "granite-aerial": ("Steinbruch im Felsgebirge aus der Luft", "granite quarry aerial", [289773, 289775, 89091]),
    "granite-aerial-2": ("Blick über tiefen Gesteinsabbau", "rock mining aerial", [289773, 89091, 289775]),
    "rock-quarry-2": ("Abtragung von hartem Gestein", "rock excavation mining", [149810, 289775, 289773]),
    "excavator-rock": ("Bagger greift schweres Gestein", "excavator digging rock", [149810, 289775]),
    "excavator-rock-2": ("Schweres Gerät im felsigen Untergrund", "heavy rock digging", [149810, 289773]),
    "quarry-lake": ("Ruhiger See an einer dunklen Felswand", "dark quarry rock lake", [89091, 66547]),
    "rock-gorge": ("Tiefe Felsschlucht mit reißendem Wasser", "rock gorge canyon water", [66547, 262340]),
    "rock-gorge-2": ("Wasser schneidet durch Urgestein", "water rock gorge", [66547, 89091]),
    "rock-tunnel": ("Dunkler natürlicher Felstunnel im Basalt", "dark basalt rock tunnel", [262340, 66547]),
    "space-moon": ("Vollmond im tiefschwarzen All", "full moon space night", [296296, 55990, 20763]),
    "apollo-space": ("Blick auf Erde und Weltraum", "earth moon space", [55990, 20763, 296296]),
    "earth-space": ("Die Erde aus dem Orbit gesehen", "earth orbit horizon", [20763, 55990]),
    "earth-orbit": ("Blauer Horizont der Erde im All", "planet earth from orbit", [20763, 55990]),
    "earth-orbit-2": ("Erdkugel im Weltraum", "earth horizon space", [20763, 55990]),
    "earth-rotate": ("Rotierende Erde im dunklen Weltall", "rotating earth space", [55990, 20763]),
    "space-stars": ("Dunkler Sternenhimmel im Kalten Krieg", "moon dark space", [296296, 55990]),
    "ocean-deep": ("Tiefe blaue Unterwasserwelt", "deep ocean underwater", [134739]),
    "geothermal-steam": ("Aufsteigender Dampf aus heißem Gestein", "geothermal steam field", [266644, 62048, 104002]),
    "geothermal-steam-2": ("Dampfende geothermische Quelle", "geothermal steam plumes", [266644, 104002, 62048]),
    "geothermal-pool": ("Kochendes Wasser aus tiefer Kruste", "boiling geothermal pool", [4434, 104002, 266644]),
    "geothermal-rock": ("Mineralreiches heißes Gesteinsfeld", "geothermal sulfur rock", [62048, 266644, 4434]),
    "geothermal-fumarole": ("Austretende Gase aus dem Untergrund", "geothermal fumarole gas", [62048, 266644, 211700]),
    "geyser-plume": ("Heißes Wasser schießt unter Druck hervor", "geyser eruption steam", [104002, 4434, 266644]),
    "lava-fissure": ("Glühende Risse im dunklen Gestein", "glowing lava rock fissure", [219833, 262905, 92285]),
    "lava-fissure-2": ("Glühende Gesteinsschmelze in der Tiefe", "molten rock fissure", [262905, 219833, 92288]),
    "lava-glow": ("Extreme Hitze unter der Erdkruste", "lava glow dark rock", [219833, 92285, 211700]),
    "lava-crater": ("Dampfender Krater und dunkler Basalt", "volcanic crater smoke", [211700, 92265, 219833]),
    "volcano-smoke": ("Aufsteigende heiße Gase und Rauch", "volcanic gas smoke", [211700, 92265, 266644]),
    "lava-night": ("Feuriges Inferno in tiefster Dunkelheit", "lava eruption night red", [92285, 92288, 219833]),
    "lava-night-2": ("Glühend heiße Tiefe bei Nacht", "glowing lava night", [92285, 262905, 92288]),
    "molten-flow": ("Zähfließendes glühendes Gestein", "molten lava flowing", [92265, 219833, 262905]),
    "molten-flow-2": ("Glühende Hitze verformt das Gestein", "molten rock heat", [92265, 262905, 92285]),
    "lava-splash": ("Extreme Glut unter gewaltigem Druck", "incandescent lava heat", [92288, 262905, 92285]),
    "lava-splash-2": ("Glühende Hitze im Erdinneren", "molten magma glow", [92288, 92285, 219833]),
    "molten-crater": ("Offener glühender Schlot von oben", "lava crater aerial", [262905, 211700, 219833]),
    "volcano-erupt": ("Ausbruch extremer unterirdischer Hitze", "volcano heat night", [92288, 92265, 92285]),
    "bavaria-hills": ("Grüne Hügel, Wälder und Dörfer in Bayern", "bavaria hills village", [379249, 361541, 240403]),
    "bavaria-hills-2": ("Bayerische Kulturlandschaft aus der Luft", "bavaria countryside hills", [379249, 361541, 328173]),
    "bavaria-fields": ("Weite grüne Wiesen in Bayern", "bavaria green meadows", [361541, 379249, 240403]),
    "bavaria-forest": ("Dichter bayerischer Nadelwald von oben", "bavaria conifer forest aerial", [240403, 278373, 379249]),
    "bavaria-canopy": ("Blick über bayerische Wälder", "bavaria forest canopy", [278373, 240403, 361541]),
    "bavaria-valley": ("Ruhiges süddeutsches Tal in der Dämmerung", "bavaria alpine valley dusk", [328173, 379249, 361541]),
    "microscope-1": ("Hochauflösendes Forschungsmikroskop", "microscope laboratory closeup", [262189, 262188, 262187]),
    "microscope-2": ("Analyse einer Probe unter dem Mikroskop", "microscope glass slide", [262187, 262188, 262189]),
    "microscope-lens": ("Präzisionsoptik im Forschungslabor", "microscope lens dark", [74254, 262189, 262187]),
    "lab-testing": ("Chemische Analyse von Proben im Labor", "chemistry laboratory analysis", [197486, 262188, 262189]),
    "mountain-peaks": ("Schneebedeckte Hochgebirgsgipfel", "high mountain snow peaks", [134865, 25213, 202369]),
    "mountain-alps": ("Massive Alpenkette in Mitteleuropa", "alps mountain range", [25213, 134865, 64224]),
    "alpine-ridge": ("Aufeinandertreffende Gebirgszüge", "alpine rock ridge", [64224, 16200, 25213]),
    "mountain-lake": ("Hochgebirgssee vor steilen Felswänden", "alpine rock lake", [16200, 64224, 25213]),
    "alpine-autumn": ("Felsige Gebirgslandschaft", "rocky mountain terrain", [64224, 25213, 16200]),
    "misty-ridge": ("Nebelverhangener dunkler Gebirgskamm", "misty dark mountain ridge", [112085, 198216, 222841]),
    "dark-clouds": ("Düstere Wolken über weitem Land", "dark storm clouds", [198216, 222841, 239130]),
    "dark-clouds-2": ("Schwere graue Wolkenfront", "overcast dark clouds", [198216, 92597, 239130]),
    "dark-storm": ("Dramatische Sturmwolken am Horizont", "dramatic storm sky", [239130, 198216, 19136]),
    "dark-storm-2": ("Aufziehende dunkle Wolkenwand", "dark sky clouds", [222841, 198216, 239130]),
    "storm-monochrome": ("Schwere dunkle Wolken in Schwarz-Weiß", "monochrome storm clouds", [239130, 92597, 198216]),
    "storm-rays": ("Lichtstrahlen brechen durch dunkle Wolken", "dark clouds sunbeams", [19136, 92597, 112085]),
    "apple-rain": ("Einzelner roter Apfel im Regen", "red apple rain steel", [56713]),
    "laser-cut": ("Industrieller Hochleistungslaser im Einsatz", "industrial laser cutting steel", [18533, 96368]),
    "plasma-arc": ("Elektrische Plasma-Entladungen", "plasma electric discharge", [11414, 96368]),
    "sparks-black": ("Glühende Funken vor dunklem Hintergrund", "glowing metal sparks", [96368, 18533, 11414]),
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
    "zugspitze-eibsee": "mountain-peaks",
    "drill-core-boxes": "granite-quarry",
    "drill-core-pull": "granite-wall",
    "microfossils-dsdp": "microscope-1",
    "microfossils-cyano": "microscope-2",
    "ktb-bohrturm": "bavaria-hills",
    "ktb-bohrkrone": "gears-closeup",
    "ktb-blv-hb": "bavaria-forest",
    "ktb-blv-vb": "bavaria-fields",
    "seismograph-weston": "dark-clouds",
    "seismometer-czech": "bavaria-valley",
    "ktb-tower-wide-1": "bavaria-hills",
    "ktb-tower-wide-2": "bavaria-canopy",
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

    pool = read_json(EP / "broll-pool.json")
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
        return aid, item.get("label", key.replace("-", " ").title())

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
            "match": "Symbolbild",
        }
        shot.update(clipFrom=round(start, 2), rate=rate)
        notes[pid] = f"{description} · {pool[pid]['tags']}"
        file = f"{IMAGES}/broll/{name}.mp4"
        assets.setdefault(
            asset_id,
            {"file": file, "kind": "broll", "broll": data, "status": "ready" if (ROOT / file).exists() else "planned"},
        )
        shot[field] = asset_id

    chapter_end_cues = {"v004", "v011", "v019", "v026", "v031"}

    for cue_idx, (cue, text) in enumerate(entries):
        parts = board[cue]
        spoken = round(len(text.split()) * 60 / 138, 3)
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
                elif cue == "v002" and index == 0:
                    shot.update(sfx="sub-drop", sfxOffset=0.12, sfxGain=0.70)
            elif category == "P":
                aid, title = photo_asset(key)
                params_p = {"title": title, "side": "left" if len(shots) % 2 else "right"}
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
                        "kicker": f"KAPITEL {num}" if key != "fazit" else "FAZIT",
                        "title": title,
                        "subtitle": subtitle,
                        "place": "TIEFENBLICK DOKU",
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
                    params={**params_s, "themeOverrides": TB_THEME},
                    sfx="tick",
                    sfxOffset=0.35,
                    sfxGain=0.58,
                )
                request_clip(shot, bg_topic, reserve, "bg", backdrop=True)
            elif category == "K":
                shot.update(
                    kind="graphic",
                    graphic="compare-bars",
                    params={**COMPARE_BARS[key], "themeOverrides": TB_THEME},
                    sfx="tick",
                    sfxOffset=0.40,
                    sfxGain=0.58,
                )
            elif category == "T":
                shot.update(
                    kind="graphic",
                    graphic="timeline-band",
                    params={**TIMELINES[key], "themeOverrides": TB_THEME},
                    sfx="soft-whoosh",
                    sfxOffset=0.18,
                    sfxGain=0.52,
                )
            elif category == "G":
                cfg = CUSTOM_GFX[key]
                shot.update(
                    kind="graphic",
                    graphic="tb-kola-gfx",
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
        "episodeId": "kola-bohrung",
        "title": "Warum die Menschheit bei 12.262 Metern Tiefe aufgeben musste",
        "channelId": "weltkompass",
        "styleVersion": "v2",
        "language": "de-DE",
        "format": "landscape",
        "fps": 30,
        "introMark": "Der verrostete Deckel im Eis",
        "style": {
            "palette": {
                "bg": "#0C121B",
                "bgSoft": "#131D2B",
                "ink": "#F8FAFD",
                "muted": "#9FB0C4",
                "accent": "#F0B840",
                "paper": "#ECE7DC",
                "desk": "#080D14",
                "chipBg": "rgba(12,18,27,0.92)",
                "captionBg": "rgba(8,13,20,0.88)",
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
            "volume": 0.26,
            "name": "History Historical Music",
            "file": "audio/documentary/kola-bohrung/delosound-history-historical-music-442837.mp3",
            "rights": "DELOSound · Pixabay Content License (No Content ID)",
            "where": ["https://pixabay.com/music/main-title-history-historical-music-442837/"],
            "brief": "Ruhige, tiefgründige Geschichts- & Technik-Dokumentationsmusik im ARTE/Terra-X-Stil (ohne Content ID)",
        },
    }
    for filename, data in (("episode.json", manifest), ("broll-pool-notes.json", notes)):
        (EP / filename).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(voice)} cues, {len(shots)} shots, {len(assets)} assets ({len(uses)} unique Pixabay clips)")


if __name__ == "__main__":
    main()
