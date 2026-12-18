"""Build WeltKompass EP05 (Die Schweiz) episode.json from script.md, shot-plan.txt, and verified media."""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
IMAGES = "images/documentary/schweiz"
AUDIO = "audio/documentary/schweiz"

CHAPTERS = {
    "reduit": ("01", "Die getarnte Festung", "Das Schweizer Réduit", "alps-peaks"),
    "wirtschaft": ("02", "Reich ohne Öl, reich ohne Meer", "Vom armen Bergland zur Hochtechnologie", "zurich-lake"),
    "preise": ("03", "Der Dreißig-Euro-Schock", "Warum trotzdem zehntausende bleiben", "pizza-oven"),
    "regeln": ("04", "Tausend Regeln, direkte Macht", "Disziplin, Taktfahrplan und Volksabstimmung", "zurich-street"),
    "europa": ("05", "Die Insel mitten in Europa", "Neutralität, Bilaterale und Wachstum", "alps-peaks"),
}

# Connected 3D terrain tour across Switzerland (NOAA ETOPO 2022)
MAPS = {
    "schweiz-wide": ([8.22, 46.80], "Die Schweiz", [7.10, 47.45], True, "Schweiz", "Mitten in den Alpen"),
    "gotthard": ([8.56, 46.56], "Gotthardpass", None, False, "Alpen-Réduit", "Gotthardmassiv · 2.106 m"),
    "genf-jura": ([6.15, 46.20], "Genf & Jura", None, False, None, None),
    "zurich-grenze": ([9.17, 47.66], "Konstanz · Grenze", None, False, None, None),
    "bern": ([7.45, 46.95], "Bern · Bundeshaus", None, False, None, None),
    "basel": ([7.59, 47.56], "Basel · Dreiländereck", None, False, None, None),
    "alpen-fazit": ([8.22, 46.80], "Schweizer Alpen", None, True, None, None),
}

STATS = {
    "bunker-360k": ("> 360.000", "Atomschutzbunker · Platz für über 100\u00a0% der Bevölkerung", "BABS · Schutzräume in der Schweiz", "zurich-residential", {"bar": 1.0, "barLabel": "Schutzplatz-Deckungsgrad > 100\u00a0%"}),
    "alpen-60": ("≈ 60 %", "Anteil des Alpenraums an der Landesfläche", "BFS · Geografie der Schweiz", "alps-peaks", {"bar": 0.60, "barLabel": "Gebirgsanteil an der Landesfläche"}),
    "spreng-3000": ("> 3.000", "Präparierte Brücken, Tunnel und Passstraßen im Kalten Krieg", "HLS · VBS Schweizer Armee", "pass-winding", {}),
    "spreng-2014": ("2014", "Rückbau der letzten dauerhaft installierten Sprengladungen", "VBS · Schweizer Armee", "chalet-village", {}),
    "soldaten-500k": ("> 500.000", "Soldaten im Kalten Krieg · Milizarmee & Réduit", "HLS · Historisches Lexikon der Schweiz – Réduit", "alps-peaks", {}),
    "finanz-10": ("≈ 10 %", "Anteil des Finanzsektors an der Wirtschaftsleistung", "BFS · Bruttoinlandsprodukt", "basel-night", {"bar": 0.10, "barLabel": "Finanzsektor · Rest: Industrie, Pharma & Dienste"}),
    "neutral-1815": ("1815", "Wiener Kongress · Anerkennung der bewaffneten Neutralität", "EDA · Neutralität der Schweiz", "bern-sunset", {}),
    "medianlohn": ("≈ 6.800 CHF", "Brutto-Medianlohn pro Monat (Vollzeitstelle)", "BFS · Lohnstrukturerhebung (LSE)", "zurich-street", {}),
    "kita-2500": ("≈ 2.500 CHF", "Vollzeitplatz in einer Kindertagesstätte · pro Monat & Kind", "BFS · Schweizerische Lohnstrukturerhebung (LSE)", "zurich-park", {}),
    "sbb-93": ("> 93 %", "Pünktlichkeit der SBB · ab 3 Minuten gilt ein Zug als verspätet", "SBB · Pünktlichkeit", "train-station-red", {"bar": 0.93, "barLabel": "Pünktlichkeitsquote (< 3 Min. Verspätung)"}),
    "abstimmung-4x": ("4× / Jahr", "Regelmäßige Volksabstimmungen direkt per Postumschlag", "Bundeskanzlei · Abstimmung vom 11. März 2012 – Vorlage Nr. 557", "bridge-bern", {}),
    "export-50": ("> 50 %", "Anteil aller Schweizer Warenexporte in die Europäische Union", "BAZG · Außenhandelsstatistik", "highway-fog", {"bar": 0.52, "barLabel": "Exporte in den EU-Binnenmarkt"}),
    "deutsche-300k": ("> 300.000", "Deutsche Staatsbürger mit festem Wohnsitz in der Schweiz", "BFS · Bevölkerungsstatistik", "bern-highway", {}),
    "neun-mio": ("> 9 Mio.", "Ständige Wohnbevölkerung der Schweiz", "BFS · Bevölkerungsstand", "crane-tower", {}),
}

# Visually verified Pixabay HD/4K clip pools (zero AI, zero watermarks, checked via contact sheets)
TOPICS = {
    "chalet-meadow": ("Schweizer Chalets auf grüner Almwiese", "switzerland chalet alps", [317506, 317505, 318887]),
    "chalet-close": ("Traditionelle Schweizer Holzchalets", "switzerland chalet village", [29780, 317505, 318415]),
    "chalet-village": ("Schweizer Bergdorf in den Alpen", "switzerland alpine village", [317505, 317506, 29780, 318415]),
    "alps-peaks": ("Schweizer Alpen aus der Luft", "swiss alps aerial", [318887, 318885, 319856, 317506]),
    "alps-cliff": ("Steile Felswände im Lauterbrunnental", "switzerland alps cliff", [318885, 318887, 319856]),
    "alps-gorge": ("Schneebedeckte Alpenschlucht", "swiss alps gorge winter", [319856, 318885, 319885]),
    "alps-winter-village": ("Verschneites Schweizer Chaletdorf", "switzerland winter village", [318415, 29780, 319856]),
    "alpine-hut": ("Abgelegene Berghütte in den Alpen", "swiss alpine hut mountain", [28436, 276646]),
    "barn-hill": ("Holzscheune am grünen Hang", "alpine meadow barn", [276646, 28436]),
    "pass-winding": ("Passstraße durch die Alpen", "swiss mountain pass aerial", [319885, 9798, 83932]),
    "pass-glacier": ("Rhonegletscher und Alpenpass", "switzerland glacier pass", [83926, 83932, 319885]),
    "tunnel-pov": ("Fahrt durch einen Betontunnel", "tunnel car driving", [5715, 319885]),
    "swiss-train-red": ("Roter Schweizer Alpenzug", "swiss train bernina alps", [386668, 32147, 263650]),
    "swiss-train-snow": ("Roter Zug im verschneiten Alpenwald", "swiss red train snow", [32147, 106537, 386668]),
    "train-station-red": ("Roter Zug am Schweizer Bahnhof", "swiss train station red", [263650, 106537, 89480]),
    "train-station-snow": ("Zug am verschneiten Schweizer Bahnhof", "swiss train snow station", [106537, 32147, 263650]),
    "train-lavaux": ("Zug durch die Weinberge am Genfersee", "switzerland lavaux train", [98669, 89480, 263650]),
    "train-lauterbrunnen": ("Zug im Lauterbrunnental", "lauterbrunnen swiss train", [89480, 98669, 386668]),
    "tram-interior": ("Aufgeräumtes Schweizer Tram von innen", "zurich tram interior", [37825, 7472]),
    "basel-tram": ("Straßenbahn in Basel", "basel tram switzerland", [7472, 37825]),
    "zurich-lake": ("Sonnenaufgang über dem Zürichsee", "lake zurich sunrise", [267171, 267172, 383161]),
    "zurich-lake-2": ("Morgenstimmung am Zürichsee", "lake zurich morning", [267172, 267171, 229465]),
    "zurich-street": ("Ordentliche Straße in Zürich", "zurich street switzerland", [384243, 384580, 383840]),
    "zurich-street-2": ("Stadtstraße in Zürich", "zurich city street", [384580, 384243, 384244]),
    "zurich-street-3": ("Sauberes Wohnquartier in Zürich", "zurich residential", [383840, 384580, 384243]),
    "zurich-residential": ("Gepflegte Wohnstraße in Zürich", "zurich neighborhood", [383840, 384243, 384580, 113104]),
    "zurich-bus": ("Öffentlicher Verkehr in Zürich", "zurich bus city", [384244, 384243, 384577]),
    "zurich-park": ("Sonniger Stadtpark in Zürich", "zurich park switzerland", [384769, 37427]),
    "geneva-rhone": ("Genf an der Rhône", "geneva rhone river", [44509, 263767, 44510]),
    "geneva-tram": ("Stadtverkehr und Tram in Genf", "geneva tram timelapse", [44510, 44509]),
    "geneva-lake": ("Genfersee und Alpenpanorama", "lake geneva switzerland", [44512, 263767, 44511]),
    "geneva-harbor": ("Ufer am Genfersee", "lake geneva harbor", [44511, 44512, 263767]),
    "bridge-bern": ("Steinerne Bogenbrücke über die Aare in Bern", "bern aare bridge", [147727, 7033]),
    "bern-sunset": ("Altstadt von Bern bei Sonnenuntergang", "bern old town sunset", [7033, 147727, 113104]),
    "bern-residential": ("Wohnviertel in Bern aus der Luft", "bern aerial residential", [113104, 383840]),
    "bern-highway": ("Autobahnverkehr bei Bern", "bern highway traffic", [12379, 1952, 134902]),
    "basel-night": ("Mittlere Brücke über den Rhein in Basel bei Nacht", "basel rhine night", [13473, 7033]),
    "lucerne-lake-drone": ("Vierwaldstättersee und Alpen aus der Luft", "lake lucerne aerial", [229465, 383161, 267172]),
    "bridge-lucerne": ("Kapellbrücke über die Reuss in Luzern", "lucerne chapel bridge", [309705, 147727]),
    "lucerne-street": ("Kreuzung und Verkehr in Luzern", "lucerne street switzerland", [384577, 384244]),
    "lake-relax": ("Blick über einen Schweizer See", "switzerland lake view", [37427, 229465]),
    "sihlsee-twilight": ("Abenddämmerung am Sihlsee in der Schweiz", "sihlsee switzerland twilight", [383161, 267171, 267172]),
    "cows-mist": ("Schweizer Kühe im Alpennebel", "swiss cows alps mist", [130471, 27284]),
    "cows-pasture": ("Rinder auf der Hochalp", "alpine pasture cows", [27284, 130471, 186560]),
    "cows-stream": ("Kühe an einem Gebirgsbach", "alpine cows stream", [44022, 27284]),
    "cows-golden": ("Kühe im Abendlicht auf der Alp", "alpine cows golden light", [186560, 27284, 130471]),
    "watch-macro": ("Mechanisches Uhrwerk in Großaufnahme", "mechanical watch movement macro", [209132, 262191]),
    "watch-gears-silver": ("Präzisionszahnräder eines Uhrwerks", "watch gears precision", [262191, 209132]),
    "watch-gears-gold": ("Goldenes Uhrwerk in Bewegung", "clockwork gears gold", [144362, 151868]),
    "watch-pocket": ("Historische mechanische Taschenuhren", "vintage mechanical watches", [151868, 144362]),
    "pharma-lab": ("Modernes Pharma- und Forschungslabor", "pharmaceutical laboratory microscope", [262189, 143379]),
    "pharma-lab-tech": ("Laborforschung in der Medizintechnik", "medical laboratory technician", [143379, 262189]),
    "pharma-line": ("Automatisierte Pharmaproduktion", "pharmaceutical production line", [45676, 45678]),
    "pharma-tech": ("Hochpräzise Abfüllanlage", "pharmaceutical manufacturing", [45678, 45676]),
    "pizza-prep": ("Zubereitung einer Pizza Margherita", "pizza margherita preparation", [79907, 17177]),
    "pizza-oven": ("Pizza im Holzofen", "wood fired pizza oven", [17177, 86799]),
    "pizza-cheese": ("Frische Pizza Margherita mit Käse", "pizza margherita cheese", [86799, 17177]),
    "butcher-beef": ("Frisches Rindfleisch an der Fleischtheke", "butcher beef meat", [15421, 47600]),
    "supermarket-aisle": ("Einkaufswagen im Supermarktgang", "supermarket shopping cart", [47600, 47601]),
    "supermarket-cart": ("Fahrt durch die Supermarktregale", "supermarket aisle cart", [47601, 47600]),
    "highway-dusk": ("Verkehrsstrom im Tal bei Dämmerung", "highway traffic dusk valley", [32756, 12379]),
    "highway-fog": ("Morgendlicher Güter- und Pendlerverkehr", "european highway morning fog", [134902, 1952]),
    "highway-snow": ("Europäische Autobahn im Winter", "motorway traffic winter", [1952, 134902]),
    "crane-tower": ("Baukran im dichten Stadtgebiet", "construction crane building", [120697, 41828]),
    "housing-build": ("Neubaugebiet aus der Luft", "housing construction aerial", [121409, 41828, 120697]),
}

# Non-Swiss generic / symbolic clips get editorial "Symbolbild" note when shown full-frame
SYMBOL = {
    276646, 9798, 5715, 209132, 262191, 144362, 151868, 262189, 143379,
    45676, 45678, 79907, 17177, 86799, 15421, 47600, 47601, 32756,
    134902, 1952, 120697, 121409, 41828, 27284, 44022, 186560,
}

# Matching video backdrop topic for every Commons photo-card
PHOTO_BG = {
    "villa-rose": "chalet-meadow",
    "villa-rose-side": "barn-hill",
    "artilleriewerk": "alps-cliff",
    "simplon-fortress": "alps-gorge",
    "bunker-galmwald": "alps-peaks",
    "bunker-wollishofen": "zurich-residential",
    "landwasser": "swiss-train-red",
    "gotthard-pass": "pass-winding",
    "gotthard-tunnel": "alps-cliff",
    "schoellenen": "bridge-bern",
    "watchmaker-jura": "watch-macro",
    "geneva-jet": "geneva-lake",
    "roche-basel": "basel-night",
    "bahnhofstrasse": "zurich-street",
    "grenze-konstanz": "highway-dusk",
    "zollamt-grenze": "bern-highway",
    "sbb-clock": "train-station-red",
    "sbb-train": "train-lavaux",
    "landsgemeinde": "chalet-village",
    "bundeshaus": "bern-sunset",
    "basel-sbb": "basel-tram",
    "zurich-limmat": "zurich-lake",
    "zermatt-chalets": "sihlsee-twilight",
    "grindelwald-chalet": "alps-peaks",
}

# Custom bespoke graphic configs (NO PowerPoint slides!)
GFX_CONFIG = {
    "europe-landlocked": {
        "params": {
            "mode": "europe-landlocked",
            "kicker": "GEOGRAFIE · MITTELEUROPA",
            "title": "Eingeklemmt zwischen\nGroßmächten",
            "badges": [
                ["KEIN MEER", "Reines Binnenland ohne eigenen Seehafen"],
                ["KEIN ÖL", "Kaum eigene Bodenschätze oder Kohle"],
                ["4 SPRACHEN", "Deutsch · Französisch · Italienisch · Rätoromanisch"],
            ],
        },
        "sourceIds": ["BFS · Geografie und Fläche der Schweiz"],
    },
    "reduit-cross-section": {
        "params": {"mode": "reduit-cross-section"},
        "sourceIds": ["HLS · Historisches Lexikon der Schweiz – Réduit"],
    },
    "chf-stability": {
        "bg": "zurich-lake-2",
        "params": {"mode": "chf-stability"},
        "sourceIds": ["EDA · Neutralität der Schweiz (Wiener Kongress 1815)"],
    },
    "zurich-receipt": {
        "bg": "pizza-cheese",
        "params": {"mode": "zurich-receipt"},
        "sfx": "tick",
        "sfxOffset": 0.6,
    },
    "price-compare": {
        "bg": "supermarket-aisle",
        "params": {"mode": "price-compare"},
        "sfx": "tick",
        "sfxOffset": 0.4,
    },
    "social-contract": {
        "bg": "zurich-street-2",
        "params": {"mode": "social-contract"},
    },
    "referendum-2012": {
        "bg": "bern-sunset",
        "params": {"mode": "referendum-2012"},
        "sourceIds": ["Bundeskanzlei · Abstimmung vom 11. März 2012 – Vorlage Nr. 557"],
        "sfx": "tick",
        "sfxOffset": 0.5,
    },
    "eu-island": {
        "params": {
            "mode": "eu-island",
            "kicker": "EUROPAPOLITIK",
            "title": "Eine Insel mitten\nin der EU",
            "badges": [
                ["KEIN EU-MITGLIED", "Kein Euro · kein Sitz in Brüssel"],
                ["BILATERALE VERTRÄGE", "Hunderte Einzelabkommen sichern den Handel"],
                ["> 50 % EXPORTE", "Gehen direkt in die Europäische Union"],
            ],
        },
        "sourceIds": ["EDA · Europapolitik & Bilaterale Abkommen"],
    },
}

RELATED = {
    "chalet-meadow": ("chalet-village", "alps-peaks"),
    "chalet-village": ("chalet-meadow", "alps-winter-village"),
    "alps-peaks": ("alps-cliff", "alps-gorge", "chalet-meadow"),
    "alps-cliff": ("alps-peaks", "alps-gorge"),
    "alps-gorge": ("alps-peaks", "pass-winding"),
    "pass-winding": ("pass-glacier", "alps-gorge"),
    "zurich-street": ("zurich-street-2", "zurich-residential", "zurich-bus"),
    "zurich-street-2": ("zurich-street", "zurich-residential", "lucerne-street"),
    "zurich-residential": ("zurich-street", "bern-residential"),
    "zurich-lake": ("zurich-lake-2", "sihlsee-twilight", "lucerne-lake-drone"),
    "zurich-lake-2": ("zurich-lake", "sihlsee-twilight"),
    "swiss-train-red": ("train-station-red", "swiss-train-snow", "train-lavaux"),
    "train-station-red": ("swiss-train-red", "train-lauterbrunnen"),
    "train-lavaux": ("train-lauterbrunnen", "swiss-train-red"),
    "bern-sunset": ("bridge-bern", "basel-night"),
    "bridge-bern": ("bern-sunset", "bridge-lucerne"),
    "basel-night": ("bern-sunset", "zurich-lake"),
    "geneva-lake": ("geneva-harbor", "geneva-rhone"),
    "watch-macro": ("watch-gears-silver", "watch-gears-gold"),
    "barn-hill": ("alpine-hut", "chalet-meadow"),
    "highway-dusk": ("bern-highway", "highway-fog"),
    "bern-highway": ("highway-fog", "highway-snow"),
    "basel-tram": ("tram-interior", "zurich-bus"),
    "sihlsee-twilight": ("zurich-lake", "lucerne-lake-drone"),
    "supermarket-aisle": ("supermarket-cart",),
    "pizza-cheese": ("pizza-oven", "pizza-prep"),
    "crane-tower": ("housing-build",),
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
        raise ValueError("Cue IDs differ between script.md and shot-plan.txt")

    pool = read_json(EP / "broll-pool.json")
    commons_idx_path = ROOT / "source/documentary/schweiz/commons-index.json"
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
            credit = item['credit']
            if len(credit) > 48:
                credit = 'Christoph (Bimmelbahn-Forum)' if 'Christoph' in credit else credit[:45] + '…'
            photo["credit"] = f"{credit} · {item['license']}"
        assets[aid] = photo
        return aid, item.get("label", key.replace("-", " ").title())

    def request_clip(shot, topic, reserve, field, backdrop=False):
        requests.append((shot, topic, reserve, field, backdrop))

    def assign_clip(shot, topic, reserve, field, backdrop):
        description, query, candidates = TOPICS[topic]
        index = int(shot["id"][1:]) - 1
        cand_list = list(candidates)
        if backdrop:
            for other in RELATED.get(topic, ()):
                for pid in TOPICS[other][2]:
                    if pid not in cand_list:
                        cand_list.append(pid)
        else:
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
            for rate in (0.92, 0.84, 0.75):
                if start + reserve * rate + 0.35 < pool[pid]["dur"]:
                    valid.append((rate, pid, start, len(used), cand_list.index(int(pid))))
                    break

        if not valid:
            # Broad fallback from any verified Swiss Alps / city clip with room left
            for pid_int in [318887, 318885, 317506, 317505, 319856, 318415, 383161, 267172, 267171, 147727, 13473, 384769, 383840]:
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
            key=lambda opt: (opt[4] >= len(candidates), int(opt[1]) in SYMBOL, -opt[0], opt[3], opt[4]),
        )
        uses.setdefault(pid, []).append((index, round(start + reserve * rate + 1.25, 3)))
        asset_id, name = f"v-px{pid}", f"px{pid}"
        data = {
            "query": [query],
            "mustShow": description,
            "pixabay": int(pid),
            "match": "Symbolbild" if int(pid) in SYMBOL else "Schweiz",
        }
        shot.update(clipFrom=round(start, 2), rate=rate)
        notes[pid] = f"{description} · {pool[pid]['tags']}"
        if field == "asset" and int(pid) in SYMBOL:
            shot["texts"] = [{"style": "note", "text": "Symbolbild", "at": "s+0.45"}]
        file = f"{IMAGES}/broll/{name}.mp4"
        assets.setdefault(
            asset_id,
            {"file": file, "kind": "broll", "broll": data, "status": "ready" if (ROOT / file).exists() else "planned"},
        )
        shot[field] = asset_id

    chapter_cues = {"v004", "v011", "v017", "v023", "v029"}

    for cue_idx, (cue, text) in enumerate(entries):
        parts = board[cue]
        spoken = round(len(text.split()) * 60 / 142, 3)
        gap = 0.65 if cue in chapter_cues else 0.30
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
                reserve += gap + (1.8 if cue == "v035" else 0)
            if cue_idx == 0 and index == 0:
                reserve += 0.34

            if category == "B":
                shot["kind"] = "clip"
                request_clip(shot, key, reserve, "asset")
            elif category == "P":
                aid, title = photo_asset(key)
                focal = {"roche-basel": [0.46, 0.34], "sbb-clock": [0.55, 0.32], "artilleriewerk": [0.64, 0.50]}.get(key)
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
                if key in {"villa-rose", "artilleriewerk", "landsgemeinde", "sbb-clock", "bundeshaus"}:
                    shot.update(sfx="paper", sfxOffset=0.22, sfxGain=0.55)
                bg_topic = PHOTO_BG.get(key, "alps-peaks")
                request_clip(shot, bg_topic, reserve, "bg", backdrop=True)
            elif category == "D":
                aid, _ = photo_asset(key)
                shot.update(
                    kind="document",
                    asset=aid,
                    region=[0.12, 0.22, 0.76, 0.24],
                    highlight="scan",
                    sfx="paper",
                    sfxOffset=0.20,
                    sfxGain=0.58,
                )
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
                        "kicker": f"KAPITEL {num}",
                        "title": title,
                        "subtitle": subtitle,
                        "place": "WELTKOMPASS / SCHWEIZ",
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
                    graphic="wk-terrain-schweiz",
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
                    bgDim=0.30,
                    sourceIds=[src_key] if src_key in sources else [],
                    params={"kicker": "SCHWEIZ", "value": value, "label": label, "at": "s+0.35", **extra},
                    sfx="tick",
                    sfxOffset=0.35,
                    sfxGain=0.60,
                )
                request_clip(shot, topic, reserve, "bg", backdrop=True)
            elif category == "G":
                cfg = GFX_CONFIG[key]
                shot.update(kind="graphic", graphic="wk-schweiz-gfx", params=dict(cfg["params"]))
                if cfg.get("sourceIds"):
                    shot["sourceIds"] = [s for s in cfg["sourceIds"] if s in sources]
                if cfg.get("bg"):
                    shot["bgDim"] = 0.25 if key == "zurich-receipt" else 0.35
                    request_clip(shot, cfg["bg"], reserve, "bg", backdrop=True)
                if cfg.get("sfx"):
                    shot.update(sfx=cfg["sfx"], sfxOffset=cfg.get("sfxOffset", 0.35), sfxGain=0.58)
            else:
                raise ValueError(f"Unknown shot category: {descriptor}")

            shots.append(shot)

    # Assign clips prioritizing primary full-frame shots with narrower candidate pools first
    for req in sorted(requests, key=lambda r: (r[4], len(TOPICS[r[1]][2]))):
        assign_clip(*req)

    manifest = {
        "schemaVersion": "v1",
        "episodeId": "schweiz",
        "title": "Schweiz: Warum niemand dieses Land erobern kann",
        "channelId": "weltkompass",
        "styleVersion": "v2",
        "language": "de-DE",
        "format": "landscape",
        "fps": 30,
        "introMark": "Ein Chalet mit Panzerabwehrkanone",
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
            "file": "audio/documentary/schweiz/greenrocketaudio-real-life-612733.mp3",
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
