"""Build WeltKompass EP06 (Finnland) episode.json from script.md, shot-plan.txt, and verified media."""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
IMAGES = "images/documentary/finnland"
AUDIO = "audio/documentary/finnland"

CHAPTERS = {
    "granit": ("01", "Die zweite Stadt im Granit", "Wie Finnland den Winter austrickst", "helsinki-aerial"),
    "sauna": ("02", "Drei Millionen Saunen", "Hitze, Gleichheit und die Kunst des Schweigens", "finland-house-snow"),
    "vertrauen": ("03", "Vertrauen statt Dauergrinsen", "Das wahre Geheimnis hinter Platz eins", "finland-lake-sunrise"),
    "preis": ("04", "Der Preis des Nordens", "Fähren, Dunkelheit und eine neue Grenze", "baltic-grey-clouds"),
    "fazit": ("05", "Glück ohne Feuerwerk", "Was wir vom Norden lernen können", "finland-winter-sunrise"),
}

# Connected 3D terrain tour across Finland (NOAA ETOPO 2022)
MAPS = {
    "finnland-wide": ([25.50, 62.60], "Finnland", [22.20, 59.30], True, "Finnland", "Im hohen Norden Europas"),
    "helsinki": ([24.94, 60.17], "Helsinki", None, False, "Helsinki", "Hauptstadt auf uraltem Granit"),
    "lakeland": ([27.68, 62.89], "Finnische Seenplatte", None, False, None, None),
    "lapland": ([25.73, 66.50], "Lappland · Polarkreis", None, False, "Lappland", "Wochenlang ohne Sonne"),
    "ostgrenze": ([29.76, 62.60], "Ostgrenze · 1.340 km", None, False, None, None),
    "finnland-fazit": ([25.50, 63.10], "Finnland", None, True, None, None),
}

STATS = {
    "minus-15": ("−15 °C", "15 Uhr nachmittags in Helsinki · Himmel tiefschwarz", "Finnish Meteorological Institute · Polar Night & Winter Climate", "winter-city-night", {}),
    "tunnel-300km": ("> 300 km", "Tunnelnetz tief im massiven Granitfels unter Helsinki", "Stadt Helsinki · Underground Master Plan & Schutzräume", "tunnel-rock", {}),
    "shelter-900k": ("≈ 900.000", "Schutzraumplätze in Helsinki – deutlich mehr als Einwohner", "Stadt Helsinki · Underground Master Plan & Schutzräume", "helsinki-aerial", {"bar": 1.0, "barLabel": "Schutzplatz-Deckung > 130\u00a0% der Stadtbevölkerung"}),
    "daylight-6h": ("< 6 Std.", "Tageslicht im tiefsten Winter in Süd-Finnland", "Finnish Meteorological Institute · Polar Night & Winter Climate", "helsinki-twilight", {"bar": 0.25, "barLabel": "Weniger als ein Viertel des Tages hell"}),
    "bunker-50k": ("≈ 50.000", "Schutzräume landesweit · Platz für knapp 5 Mio. Menschen", "Sisäministeriö · Zivilschutz & Schutzräume in Finnland", "helsinki-suomenlinna", {"bar": 0.88, "barLabel": "Schutzplätze für rund 85–90\u00a0% der Bevölkerung"}),
    "sauna-90c": ("90 °C", "Holzbank statt Konferenztisch · Sauna-Diplomatie ohne Titel", "ThisisFINLAND · Sauna Culture & Sisu", "wood-fire-warm", {}),
    "babybox-1938": ("Seit 1938", "Staatlicher Pappkarton für jede werdende Mutter in Finnland", "Kela · Maternity Package (Äitiyspakkaus)", "mother-baby", {}),
    "school-lunch": ("0 €", "Kostenloses warmes Mittagessen für jedes Schulkind", "Finnish National Agency for Education · Education System", "nordic-library", {}),
    "coffee-world-1": ("Platz 1", "Höchster Kaffeekonsum pro Kopf weltweit · gelebtes Sisu", "International Coffee Organization · Coffee Consumption Statistics", "coffee-pour", {}),
    "nato-2023": ("2023", "Ende jahrzehntelanger Neutralität · Finnland tritt der NATO bei", "NATO · Finland Joins NATO (2023)", "finland-border-forest", {}),
}

# Visually verified Pixabay 1080p+ clip pools (0% AI, 0% watermark, checked via contact sheets)
TOPICS = {
    # Authentic Finland & Helsinki clips
    "helsinki-aerial": ("Helsinki aus der Luft", "helsinki aerial drone", [238427, 238420, 238421, 238419]),
    "helsinki-aerial-2": ("Blick über Helsinki", "helsinki skyline", [238420, 238421, 238427, 238419]),
    "helsinki-aerial-3": ("Stadtgebiet von Helsinki", "helsinki city aerial", [238421, 238427, 238420]),
    "helsinki-aerial-4": ("Helsinki am Meer", "helsinki finland drone", [238419, 238427, 238420]),
    "helsinki-harbor": ("Hafen von Helsinki", "helsinki harbor finland", [145754, 325051, 325052]),
    "helsinki-harbor-2": ("Hafenviertel in Helsinki", "helsinki port boats", [145754, 325052, 238427]),
    "helsinki-suomenlinna": ("Seefestung Suomenlinna vor Helsinki", "helsinki suomenlinna", [325051, 325052, 145754]),
    "helsinki-suomenlinna-2": ("Küste und Festung Suomenlinna", "suomenlinna finland aerial", [325052, 325051, 238427]),
    "helsinki-twilight": ("Dunkle Dämmerung bei Helsinki", "helsinki twilight dark lake", [238429, 238430, 385815]),
    "helsinki-dusk-sky": ("Abendhimmel über Helsinki", "helsinki dusk sky", [385815, 238429, 238430]),
    "finland-house-snow": ("Verschneites Holzhaus in Finnland", "finland winter house snow", [264308, 139644, 139642]),
    "finland-porvoo": ("Altstadt von Porvoo in Finnland", "porvoo finland aerial", [209973, 238420, 238427]),
    "finland-lake-aerial": ("Finnische Seenlandschaft aus der Luft", "finland lake forest aerial", [238431, 238432, 238435, 238433]),
    "finland-forest-aerial": ("Endlose Wälder und Seen in Finnland", "finland forest drone", [238433, 238435, 238431, 238426]),
    "finland-lake-winter": ("Zugefrorener Waldsee in Finnland", "finland frozen lake", [115796, 115798, 130603]),
    "finland-lake-dusk": ("Stiller Abendsee in Finnland", "finland sunset lake", [26107, 238429, 238430]),
    "finland-lake-calm": ("Ruhiger See in Finnland", "finland calm lake", [26107, 238432, 115796]),
    "finland-forest-sun": ("Nordischer Wald in Finnland", "finland pine forest", [238426, 238432, 238435]),
    "finland-border-forest": ("Dichter finnischer Grenzwald", "finland forest trees", [238435, 238433, 238426, 139642]),
    "finland-aerial-outro": ("Weite finnische Seen- und Waldlandschaft", "finland aerial landscape", [238432, 238431, 325051, 238427]),
    "granite-quarry": ("Granitabbau im finnischen Felsgestein", "finland granite rock quarry", [119926, 120640]),
    "lapland-reindeer": ("Rentiere im verschneiten Lappland", "lapland finland reindeer snow", [321568, 328171]),
    "finland-reindeer-snow": ("Schneeweiße Rentiere im Winter", "lapland white reindeer", [328171, 321568]),

    # Authentic Tallinn & Baltic Sea / Ferry clips
    "baltic-ice-sea": ("Zugefrorene Ostsee bei Tallinn", "baltic sea ice tallinn", [335741, 14966, 103926]),
    "tallinn-winter": ("Tallinn am verschneiten Finnischen Meerbusen", "tallinn winter snow", [335742, 335741, 216912]),
    "tallinn-oldtown": ("Tallinn und Ostseehafen aus der Luft", "tallinn estonia aerial", [216912, 216911, 216907, 216909]),
    "baltic-ferry-aerial": ("Großfähre auf der Ostsee aus der Luft", "nordic ferry aerial", [262409, 125324, 72201]),
    "baltic-ferry-side": ("Ostseefähre auf Überfahrt", "baltic passenger ferry", [138809, 118778, 159022]),
    "baltic-grey-clouds": ("Grauer Himmel über der Ostsee", "baltic sea grey clouds", [260200, 324295, 335741]),
    "nordic-lighthouse-dark": ("Nordischer Leuchtturm in der Dämmerung", "nordic lighthouse dusk", [141639, 324295, 260200]),

    # Winter city, darkness, snowstorms, trains, highways (Nordic & Germany contrast)
    "winter-city-night": ("Verschneite Stadtstraße in der Winternacht", "winter city night snowfall", [63970, 63963, 63976]),
    "winter-city-glow": ("Warme Lichter in verschneiter Winternacht", "winter night city lights", [63963, 63970, 63976]),
    "winter-street-lights": ("Beleuchtete Winterstraße am Abend", "winter street evening snow", [63976, 63970, 318570]),
    "winter-night-snow": ("Dunkle Schneenacht im Norden", "dark winter snow night", [318570, 63963, 7425]),
    "blizzard-dark": ("Schneegestöber in tiefer Dunkelheit", "night blizzard snowfall", [7425, 8943, 63970]),
    "winter-drive-night": ("Nachtfahrt durch dichtes Schneetreiben", "night driving snowfall", [8943, 7425, 192356]),
    "berlin-snow": ("Schneefall im deutschen Stadtverkehr", "berlin winter street snow", [198274, 268537]),
    "snow-train": ("Zug fährt planmäßig durch starken Schneefall", "train snowstorm winter", [268537, 252866, 269124]),
    "snow-forest-heavy": ("Tief verschneiter nordischer Nadelwald", "nordic snow pine forest", [139642, 139644, 139777, 65322]),
    "snow-forest-walk": ("Spaziergang durch tiefen Winterwald", "winter forest snow trees", [62496, 139644, 65322]),
    "snow-forest-dark": ("Stiller verschneiter Grenzwald", "dark winter forest snow", [65322, 29315, 326787]),
    "snow-trees-calm": ("Ruhiger Winterwald im Schneefall", "snowfall pine trees calm", [139777, 29315, 139642]),
    "winter-road-snow": ("Verschneite Landstraße durch den Wald", "winter snow road forest", [192356, 175481, 255094]),
    "snow-road-quiet": ("Einsame verschneite Waldstraße", "quiet snow road trees", [175481, 192356, 255094]),
    "snow-road-aerial": ("Schneebedeckte Straße aus der Luft", "snow forest road aerial", [148331, 61547, 255094]),
    "highway-winter-sun": ("Nordische Fernstraße in der Winterkälte", "cold winter highway sunrise", [144199, 61547, 148331]),
    "highway-forest-snow": ("Verkehrsstraße durch verschneite Wälder", "winter forest highway", [255094, 148331, 175481]),
    "finland-lake-sunrise": ("Sonnenaufgang über zugefrorenem See", "frozen lake winter sunrise", [154574, 154576, 247945]),
    "finland-winter-sunrise": ("Friedliche Wintermorgenstimmung am See", "winter snow sunrise lake", [154576, 154574, 247945]),
    "frozen-shore-ice": ("Eisschollen an zugefrorenem Seeufer", "frozen lake ice floes", [14966, 103926, 115798]),
    "arctic-dusk-town": ("Arktische Stadt im blauen Polarlicht-Dunkel", "arctic winter town dusk", [36085, 264490, 238429]),
    "polar-night-stars": ("Tiefe Polarnacht über verschneiter Landschaft", "polar night snow stars", [264490, 36085, 7425]),
    "lonely-frozen-lake": ("Einsame Person auf weitem zugefrorenem See", "lone walker frozen lake", [212133, 272240, 103926]),
    "ski-gondola-snow": ("Skilift-Gondel über verschneiter Landschaft", "ski lift gondola winter", [111342, 62496]),

    # Underground, warmth, everyday life, society, economy
    "tunnel-rock": ("Felsentunnel im dunklen Gestein", "rock cave tunnel", [242699, 14037]),
    "tunnel-rock-2": ("Tief im dunklen Felstunnel", "underground rock tunnel", [242699, 14037]),
    "tunnel-concrete": ("Langer unterirdischer Betontunnel", "underground concrete tunnel", [14037, 242699]),
    "indoor-sports": ("Große unterirdische Sporthalle", "indoor sports gymnasium", [43731, 43737]),
    "indoor-pool": ("Schwimmbecken in einer Halle", "indoor swimming pool", [78059, 223716]),
    "power-plant-steam": ("Kraftwerk mit Fernwärme-Dampf", "power plant steam cold", [128312, 91333]),
    "wood-fire-warm": ("Knisterndes Holzfeuer für die Sauna", "wood fire flames warm", [8647, 8644, 125071]),
    "wood-fire-glow": ("Warme Glut im Holzofen", "wood fire embers", [8644, 8647, 128121]),
    "candle-warm": ("Warmes Kerzenlicht am dunklen Abend", "candle light cozy dark", [125071, 128121]),
    "cozy-candle-2": ("Ruhige Kerzenflamme im Winter", "warm candle dark room", [128121, 125071]),
    "cozy-cafe": ("Gemütliches Café mit warmem Licht", "cozy cafe interior", [34203, 75823]),
    "home-mug-relax": ("Gemütlicher Abend allein zu Hause mit Tasse", "woman mug cozy home", [78735, 75823]),
    "coffee-pour": ("Frischer dampfender Kaffee wird eingegossen", "coffee pouring hot steam", [34, 22451, 209424, 48021]),
    "coffee-mug-steam": ("Dampfende Kaffeetasse am Morgen", "hot coffee mug steam", [75823, 209424, 31383]),
    "mother-baby": ("Mutter mit Neugeborenem", "mother newborn baby", [79155, 66599]),
    "nordic-library": ("Helle moderne Lern- und Bibliotheksräume", "modern university library", [135516, 69622, 140587]),
    "students-reading": ("Entspanntes Lesen in einer Bibliothek", "students reading books", [140587, 69622, 135516]),
    "books-calm": ("Ruhige Bibliothek mit Bücherregalen", "library bookshelves calm", [69622, 135516, 140587]),
    "city-sidewalk": ("Fußgänger auf ruhigem Bürgersteig", "city sidewalk pedestrians", [33569, 39837]),
    "winter-pedestrian": ("Fußgänger im winterlichen Stadtbild", "winter street pedestrians", [39837, 33569, 29248]),
    "winter-street-calm": ("Ruhige europäische Einkaufsstraße", "calm european street", [29248, 33569, 39837]),
    "supermarket-cart": ("Einkaufswagen im Supermarktgang", "supermarket aisle cart", [47600, 47601, 20910]),
    "supermarket-checkout": ("An der Kasse im Supermarkt", "supermarket checkout", [292751, 20910, 47601]),
    "tech-office-1": ("Modernes Technologie- und Gaming-Büro", "modern tech laptop office", [3576, 158966, 197]),
    "tech-typing": ("Softwareentwicklung am Laptop", "coding typing laptop", [34798, 44858, 3576]),
}

# Non-Finland generic/symbolic clips get subtle "Symbolbild" note when shown full-frame
FINLAND_OR_BALTIC = {
    238427, 238420, 238421, 238419, 145754, 325051, 325052, 238429, 238430, 385815,
    264308, 209973, 238431, 238432, 238433, 238435, 238426, 115796, 115798, 130603,
    26107, 119926, 120640, 321568, 328171, 335741, 335742, 216912, 216911, 216907,
    216909, 216906, 138809, 262409,
}

# Matching video backdrop topic for each Wikimedia Commons photo-card
PHOTO_BG = {
    "helsinki-winter-night": "winter-city-night",
    "helsinki-cathedral-winter": "helsinki-twilight",
    "itakeskus-pool": "indoor-pool",
    "vaestonsuoja-shelter": "tunnel-rock",
    "helsinki-tram-snow": "snow-train",
    "icebreaker-sisu": "baltic-ice-sea",
    "temppeliaukio-rock": "granite-quarry",
    "civil-defence-1940": "snow-forest-dark",
    "aleksanterinkatu-1939": "winter-street-lights",
    "sauna-winter-cabin": "finland-house-snow",
    "sauna-loyly-steam": "wood-fire-warm",
    "eduskuntatalo": "helsinki-aerial",
    "sauna-society": "finland-lake-winter",
    "sauna-1939-diplomacy": "wood-fire-glow",
    "baby-box-kela": "mother-baby",
    "baby-box-1957": "candle-warm",
    "oodi-library": "nordic-library",
    "avanto-ice-swim": "frozen-shore-ice",
    "alko-store": "supermarket-cart",
    "helsinki-jyrangontie": "winter-night-snow",
    "nokia-3310": "tech-office-1",
    "nato-flag-2023": "finland-border-forest",
}

GFX_CONFIG = {
    "border-hook": {
        "params": {"mode": "border-hook"},
        "sourceIds": ["Finnish Border Guard · Eastern Border (1.340 km)"],
        "sfx": "soft-whoosh",
        "sfxOffset": 0.15,
    },
    "district-heating": {
        "params": {"mode": "district-heating"},
        "sourceIds": ["Helen · District Heating Helsinki"],
        "sfx": "tick",
        "sfxOffset": 0.45,
    },
    "helsinki-underground": {
        "params": {"mode": "helsinki-underground"},
        "sourceIds": ["Stadt Helsinki · Underground Master Plan & Schutzräume"],
        "sfx": "steel-lock",
        "sfxOffset": 2.9,
    },
    "sauna-ratio": {
        "bg": "wood-fire-warm",
        "params": {"mode": "sauna-ratio"},
        "sourceIds": ["Statistics Finland · Population & Housing"],
        "sfx": "steam-hiss",
        "sfxOffset": 0.35,
    },
    "bus-stop-distance": {
        "bg": "winter-pedestrian",
        "params": {"mode": "bus-stop-distance"},
        "sfx": "tick",
        "sfxOffset": 0.55,
    },
    "word-kalsari": {
        "bg": "candle-warm",
        "params": {
            "mode": "word-editorial",
            "kicker": "FINNISCHER BEGRIFF · LEBENSGEFÜHL",
            "word": "Kalsarikännit",
            "size": 112,
            "desc": "Sich allein zu Hause entspannt etwas gönnen – ganz ohne sozialen Druck.",
            "phonetic": "[kal-sa-ri-kän-nit] · wörtlich: Unterhosen-Rausch",
        },
        "sourceIds": ["ThisisFINLAND · Sauna Culture & Sisu"],
        "sfx": "soft-whoosh",
        "sfxOffset": 0.12,
    },
    "happiness-ladder": {
        "bg": "snow-forest-heavy",
        "params": {"mode": "happiness-ladder"},
        "sourceIds": ["World Happiness Report · Gallup & Oxford"],
        "sfx": "tick",
        "sfxOffset": 0.45,
    },
    "wallet-experiment": {
        "bg": "city-sidewalk",
        "params": {"mode": "wallet-experiment"},
        "sourceIds": ["Reader's Digest · Global Lost Wallet Honesty Test (Helsinki 11/12)"],
        "sfx": "tick",
        "sfxOffset": 0.35,
    },
    "speed-fine-compare": {
        "bg": "highway-winter-sun",
        "params": {"mode": "speed-fine-compare"},
        "sourceIds": ["Poliisi Finland · Day-fine System (Päiväsakko)"],
        "sfx": "tick",
        "sfxOffset": 0.85,
    },
    "word-sisu": {
        "bg": "frozen-shore-ice",
        "params": {
            "mode": "word-editorial",
            "kicker": "FINNISCHES PRINZIP",
            "word": "SISU",
            "size": 152,
            "desc": "Stille, sture Ausdauer: einfach weitermachen, wenn die Lage aussichtslos wirkt.",
            "phonetic": "Unübersetzbare finnische Mentalität",
        },
        "sourceIds": ["ThisisFINLAND · Sauna Culture & Sisu"],
        "sfx": "sub-drop",
        "sfxOffset": 0.12,
    },
    "helsinki-tallinn-ferry": {
        "params": {"mode": "helsinki-tallinn-ferry"},
        "sourceIds": ["Port of Helsinki · Passenger Traffic Helsinki–Tallinn"],
        "sfx": "soft-whoosh",
        "sfxOffset": 0.18,
    },
    "nato-2023": {
        "params": {"mode": "nato-2023"},
        "sourceIds": ["NATO · Finland Joins NATO (2023)"],
        "sfx": "sub-drop",
        "sfxOffset": 0.18,
    },
}

RELATED = {
    "helsinki-aerial": ("helsinki-aerial-2", "helsinki-suomenlinna", "helsinki-harbor"),
    "helsinki-aerial-2": ("helsinki-aerial", "helsinki-aerial-3"),
    "helsinki-aerial-3": ("helsinki-aerial-2", "helsinki-aerial-4"),
    "helsinki-aerial-4": ("helsinki-aerial", "helsinki-suomenlinna"),
    "helsinki-harbor": ("helsinki-suomenlinna", "helsinki-aerial"),
    "helsinki-suomenlinna": ("helsinki-suomenlinna-2", "helsinki-aerial"),
    "helsinki-twilight": ("helsinki-dusk-sky", "finland-lake-dusk"),
    "winter-city-night": ("winter-city-glow", "winter-street-lights", "winter-night-snow"),
    "winter-city-glow": ("winter-city-night", "winter-street-lights"),
    "snow-forest-heavy": ("snow-forest-walk", "snow-trees-calm", "snow-forest-dark"),
    "finland-lake-aerial": ("finland-forest-aerial", "finland-lake-sunrise", "finland-aerial-outro"),
    "finland-forest-aerial": ("finland-lake-aerial", "finland-forest-sun"),
    "baltic-ferry-aerial": ("baltic-ferry-side", "baltic-ice-sea"),
    "baltic-ferry-side": ("baltic-ferry-aerial", "tallinn-winter"),
    "wood-fire-warm": ("wood-fire-glow", "candle-warm"),
    "candle-warm": ("cozy-candle-2", "wood-fire-warm"),
    "coffee-pour": ("coffee-mug-steam", "cozy-cafe"),
    "nordic-library": ("students-reading", "books-calm"),
    "supermarket-cart": ("supermarket-checkout",),
    "tech-office-1": ("tech-typing",),
    "highway-winter-sun": ("highway-forest-snow", "snow-road-aerial"),
    "winter-road-snow": ("snow-road-quiet", "snow-road-aerial"),
}

CREDIT_CLEAN = {
    "civil-defence-1940": "Museovirasto (Finna)",
    "nato-flag-2023": "Rory Arnold / UK Gov",
    "sauna-society": "Ville Miettinen",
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
    commons_idx_path = ROOT / "source/documentary/finnland/commons-index.json"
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
            credit = CREDIT_CLEAN.get(key, item["credit"])
            if len(credit) > 46:
                credit = credit[:43] + "…"
            photo["credit"] = f"{credit} · {item['license']}"
        assets[aid] = photo
        return aid, item.get("label", key.replace("-", " ").title())

    def request_clip(shot, topic, reserve, field, backdrop=False):
        requests.append((shot, topic, reserve, field, backdrop))

    def assign_clip(shot, topic, reserve, field, backdrop):
        description, query, candidates = TOPICS[topic]
        index = int(shot["id"][1:]) - 1
        cand_list = list(candidates)
        for other in RELATED.get(topic, ()):
            for pid in TOPICS[other][2]:
                if pid not in cand_list:
                    cand_list.append(pid)

        valid = []
        for pid in map(str, cand_list):
            if pid not in pool:
                continue
            used = uses.get(pid, [])
            if len(used) >= 4 or any(abs(index - prev) < 3 for prev, _ in used):
                continue
            start = used[-1][1] if used else 0.2
            for rate in (0.94, 0.85, 0.76):
                if start + reserve * rate + 0.35 < pool[pid]["dur"]:
                    valid.append((rate, pid, start, len(used), cand_list.index(int(pid))))
                    break

        if not valid:
            # Broad fallback from authentic Finland/Nordic winter clips with remaining time
            for pid_int in [
                238431, 238432, 238433, 238435, 238429, 238430, 385815, 26107,
                139642, 139644, 139777, 65322, 154574, 154576, 247945, 335741,
            ]:
                pid = str(pid_int)
                if pid not in pool:
                    continue
                used = uses.get(pid, [])
                if len(used) >= 4 or any(abs(index - prev) < 3 for prev, _ in used):
                    continue
                start = used[-1][1] if used else 0.2
                for rate in (0.92, 0.82, 0.72):
                    if start + reserve * rate + 0.35 < pool[pid]["dur"]:
                        valid.append((rate, pid, start, len(used), 99))
                        break

        if not valid:
            raise RuntimeError(f"No available Pixabay clip for shot {shot['id']} topic={topic} reserve={reserve:.1f}s")

        rate, pid, start, _, _ = min(
            valid,
            key=lambda opt: (opt[4] >= len(candidates), int(opt[1]) not in FINLAND_OR_BALTIC, -opt[0], opt[3], opt[4]),
        )
        uses.setdefault(pid, []).append((index, round(start + reserve * rate + 1.25, 3)))
        asset_id, name = f"v-px{pid}", f"px{pid}"
        is_symbol = int(pid) not in FINLAND_OR_BALTIC
        data = {
            "query": [query],
            "mustShow": description,
            "pixabay": int(pid),
            "match": "Symbolbild" if is_symbol else "Finnland/Ostsee",
        }
        shot.update(clipFrom=round(start, 2), rate=rate)
        notes[pid] = f"{description} · {pool[pid]['tags']}"
        if field == "asset" and is_symbol:
            shot["texts"] = [{"style": "note", "text": "Symbolbild", "at": "s+0.45"}]
        file = f"{IMAGES}/broll/{name}.mp4"
        assets.setdefault(
            asset_id,
            {"file": file, "kind": "broll", "broll": data, "status": "ready" if (ROOT / file).exists() else "planned"},
        )
        shot[field] = asset_id

    chapter_end_cues = {"v004", "v010", "v016", "v023", "v029"}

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
                reserve += gap + (1.8 if cue == "v032" else 0)
            if cue_idx == 0 and index == 0:
                reserve += 0.34

            if category == "B":
                shot["kind"] = "clip"
                request_clip(shot, key, reserve, "asset")
                if cue == "v001" and index == 0:
                    shot.update(sfx="winter-wind", sfxOffset=0.1, sfxGain=0.65)
                elif cue == "v001" and index == 4:
                    shot.update(sfx="sub-drop", sfxOffset=0.15, sfxGain=0.72)
            elif category == "P":
                aid, title = photo_asset(key)
                focal = {
                    "itakeskus-pool": [0.50, 0.52],
                    "nokia-3310": [0.50, 0.45],
                    "nato-flag-2023": [0.48, 0.36],
                    "baby-box-kela": [0.50, 0.52],
                    "sauna-loyly-steam": [0.50, 0.44],
                }.get(key)
                params_p = {"title": title, "side": "left" if len(shots) % 2 else "right"}
                if focal:
                    params_p["focal"] = focal
                shot.update(
                    kind="graphic",
                    graphic="wk-photo-card",
                    bgDim=0.36,
                    media={"photo": aid},
                    params=params_p,
                )
                if key in {"vaestonsuoja-shelter", "civil-defence-1940", "sauna-1939-diplomacy", "baby-box-kela", "nato-flag-2023"}:
                    shot.update(sfx="paper", sfxOffset=0.22, sfxGain=0.55)
                elif key == "sauna-winter-cabin":
                    shot.update(sfx="steam-hiss", sfxOffset=0.25, sfxGain=0.55)
                bg_topic = PHOTO_BG.get(key, "helsinki-aerial")
                request_clip(shot, bg_topic, reserve, "bg", backdrop=True)
            elif category == "C":
                num, title, subtitle, topic = CHAPTERS[key]
                shot.update(
                    kind="graphic",
                    graphic="wk-chapter",
                    bgDim=0.28,
                    chapterMark=title,
                    transition="dissolve-soft",
                    sfx="soft-whoosh",
                    sfxGain=0.58,
                    params={
                        "kicker": f"KAPITEL {num}" if key != "fazit" else "FAZIT",
                        "title": title,
                        "subtitle": subtitle,
                        "place": "WELTKOMPASS / FINNLAND",
                    },
                )
                request_clip(shot, topic, reserve, "bg")
            elif category == "M":
                target, name, origin, wide, title, subtitle = MAPS[key]
                params = {"to": target, "name": name, "wide": wide}
                if origin:
                    params["from"] = origin
                if title:
                    params["title"] = title
                if subtitle:
                    params["subtitle"] = subtitle
                shot.update(
                    kind="graphic",
                    graphic="wk-terrain-finnland",
                    params=params,
                    sourceIds=["NOAA NCEI · ETOPO 2022 Global Relief Model"],
                    transition="atlas-dissolve",
                    sfx="soft-whoosh",
                    sfxGain=0.52,
                )
            elif category == "S":
                value, label, src_key, topic, extra = STATS[key]
                shot.update(
                    kind="graphic",
                    graphic="wk-big-stat",
                    bgDim=0.32,
                    sourceIds=[src_key] if src_key in sources else [],
                    params={"kicker": "FINNLAND", "value": value, "label": label, "at": "s+0.35", **extra},
                    sfx="tick",
                    sfxOffset=0.35,
                    sfxGain=0.58,
                )
                request_clip(shot, topic, reserve, "bg", backdrop=True)
            elif category == "G":
                cfg = GFX_CONFIG[key]
                shot.update(kind="graphic", graphic="wk-finnland-gfx", params=dict(cfg["params"]))
                if cfg.get("sourceIds"):
                    shot["sourceIds"] = [s for s in cfg["sourceIds"] if s in sources]
                if cfg.get("bg"):
                    shot["bgDim"] = 0.28
                    request_clip(shot, cfg["bg"], reserve, "bg", backdrop=True)
                if cfg.get("sfx"):
                    shot.update(sfx=cfg["sfx"], sfxOffset=cfg.get("sfxOffset", 0.35), sfxGain=0.58)
            else:
                raise ValueError(f"Unknown shot category: {descriptor}")

            shots.append(shot)

    # Prioritize primary full-frame shots with narrower candidate pools first
    for req in sorted(requests, key=lambda r: (r[4], len(TOPICS[r[1]][2]))):
        assign_clip(*req)

    manifest = {
        "schemaVersion": "v1",
        "episodeId": "finnland",
        "title": "Warum das dunkelste Land Europas die glücklichsten Menschen hat",
        "channelId": "weltkompass",
        "styleVersion": "v2",
        "language": "de-DE",
        "format": "landscape",
        "fps": 30,
        "introMark": "Die verborgene Stadt unter dem Eis",
        "style": {
            "sfx": {
                "winter-wind": {
                    "gain": 1,
                    "steps": [
                        {"noise": {"d": 1.6, "gain": 0.11, "type": "bandpass", "f": 420, "to": 880, "q": 2.4, "rise": 0.45}},
                    ],
                },
                "sub-drop": {
                    "gain": 1,
                    "steps": [
                        {"tone": {"f": 92, "to": 44, "d": 0.55, "gain": 0.16}},
                    ],
                },
                "steel-lock": {
                    "gain": 1,
                    "steps": [
                        {"tone": {"f": 120, "to": 58, "d": 0.22, "gain": 0.15}},
                        {"noise": {"at": 0.03, "d": 0.18, "gain": 0.12, "type": "bandpass", "f": 1400, "q": 1.8}},
                    ],
                },
                "steam-hiss": {
                    "gain": 1,
                    "steps": [
                        {"noise": {"d": 0.85, "gain": 0.10, "type": "highpass", "f": 3200, "q": 0.7, "rise": 0.12}},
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
            "volume": 0.135,
            "name": "Real Life",
            "file": "audio/documentary/finnland/greenrocketaudio-real-life-612733.mp3",
            "rights": "greenrocketaudio · Pixabay Content License",
            "where": ["https://pixabay.com/music/search/612733/"],
            "brief": "Ruhige, lizenzfreie Dokumentationsmusik (Clean-Playlist, kein Content-ID)",
        },
    }
    for filename, data in (("episode.json", manifest), ("broll-pool-notes.json", notes)):
        (EP / filename).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(voice)} cues, {len(shots)} shots, {len(assets)} assets ({len(uses)} unique Pixabay clips)")


if __name__ == "__main__":
    main()
