"""Build the Namibia timeline from the script, shot plan and verified media."""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
IMAGES = "images/documentary/namibia"
AUDIO = "audio/documentary/namibia"

CHAPTERS = {
    "nebel": ("01", "Die Küste, die Schiffe frisst", "Der kalte Atlantik", "nebel"),
    "stadt": ("02", "Das deutsche Erbe", "Swakopmund", "stadt"),
    "kolmanskop": ("03", "Die Geisterstadt im Sand", "Der Diamantenrausch von Kolmannskuppe", "luderitz"),
    "sossus": ("04", "Überleben im Extrem", "Vom Dünenmeer zur Skelettküste", "duenen"),
    "zukunft": ("05", "Namibias Zukunft", "Schutzgebiete, Wind und Sonne", "strasse"),
    "fazit": ("", "Was von der Küste bleibt", "", "strand"),
}
MAPS = {
    "swakopmund": ([14.526, -22.679], "Swakopmund", [13.87, -21.78], True),
    "benguela": ([13.40, -23.90], "Südostatlantik", None, True),
    "kolmanskop": ([15.232, -26.704], "Kolmannskuppe", None, False),
    "oranje": ([16.448, -28.628], "Oranjemündung", None, False),
    "sossusvlei": ([15.287, -24.744], "Sossusvlei", None, False),
}
STATS = {
    "namib": ("55–80 Mio.", "Jahre aride Bedingungen · Schätzung", "UNEP-WCMC · Namib Sand-Sea", "duenen"),
    "welwitschia": ("> 1.000", "Jahre · Alter einzelner Welwitschias", "Kew · Tuổi cây", "steppe"),
    "1956": ("1956", "Der letzte Bewohner verlässt Kolmannskuppe", "Geological Survey of Namibia, tr. 7", "sand"),
    "duene": ("≈ 300 m", "Höhe großer Dünen bei Sossusvlei", "Namibia Tourism Board", "duenen-detail"),
    "dichte": ("3,7", "Einwohner pro km² · Zensus 2023", "Namibia Statistics Agency", "dichte-bg"),
    "conservancies": ("≈ 20 %", "Landesfläche in Communal Conservancies · 2023", "NACSO · State of Community Conservation 2023, tr. 27", "schutz-bg"),
}
STAT_BARS = {
    "dichte": {"comparison": [
        {"label": "Namibia · 3,7", "fraction": 3.7 / 230},
        {"label": "Deutschland · über 230", "fraction": 1},
    ]},
    "conservancies": {"bar": 0.20, "barLabel": "Anteil an der Landesfläche"},
}
TOPICS = {
    "kaffee": ("Tasse im Café", "coffee cafe cup close up", [3158, 15483, 33435]),
    "kueste": ("Namib und Atlantik", "Namib desert Atlantic coastline drone", [284559, 284560, 284563, 284571, 284579]),
    "auftakt-kueste": ("Sonnige Atlantikküste der Namib", "Namib Atlantic coastline sunny aerial", [284560, 284559]),
    "wrack": ("Schiffswrack vor Swakopmund", "Swakopmund shipwreck drone shoreline", [284578]),
    "duenen": ("Dünenkämme und Flugsand", "Namibia dunes ridge aerial", [284561, 284557, 284566, 284555, 284565, 140567, 7686, 147663, 16139, 69307]),
    "duenen-detail": ("Hohe Dünen der Namib", "Namib high dunes aerial", [284561, 284566, 284555]),
    "robben": ("Robbenkolonie an Namibias Küste", "cape fur seals Namibia colony aerial", [284575, 284558]),
    "stadt": ("Swakopmund am Atlantik", "Swakopmund Namibia street city aerial", [284579, 284574, 284573, 284571]),
    "nebel": ("Küstennebel", "Namibia fog Atlantic coast aerial", [284571, 284558, 284575, 9585, 26653, 3589]),
    "wolken": ("Flache Nebeldecke", "low lying fog layer aerial", [86401]),
    "brandung": ("Brandung und Gischt", "Namibia Atlantic coast breakers", [261873, 224767, 226331, 31925, 32488, 186070, 19987, 19988, 20439, 61950, 83889]),
    "strand": ("Brandung auf Sand", "Namibia wave sandy beach", [224767, 284559, 284560]),
    "tropfen": ("Wassertröpfchen auf Glas", "water droplets glass macro", [20313, 23219, 38315]),
    "sand": ("Sand in Bewegung", "wind blowing desert sand detail", [140567, 284561, 284557, 284566, 7686, 69307, 73847]),
    "steppe": ("Trockene Ebenen und Täler", "Namibia arid landscape dry plains", [284577, 284562, 284570, 284569, 26085, 307786, 337904, 277310, 69325, 86847, 218535, 218215, 214949, 70875, 117391]),
    "bahn": ("Gleise und Schotter", "railway track rail sleepers close up", [1354, 14345, 112478, 112489]),
    "verfall": ("Holz, Fenster und Verfall", "old abandoned room window wood close-up", [6133, 115473]),
    "strasse": ("Schotterpiste durch trockenes Land", "Namibia gravel road drone empty landscape", [284572, 284569, 284570, 284563, 218215, 218535, 69325]),
    "dichte-bg": ("Einsame Straße in der Namib", "Namibia desert plain road", [284572]),
    "pickup": ("Pickup auf einer Sandpiste", "Namibia pickup sand road aerial", [284567]),
    "luderitz": ("Küste bei Lüderitz", "Luderitz harbour Namibia aerial", [224767, 226331, 261873]),
    "elefant": ("Afrikanische Elefanten · Namibia", "African elephants Namibia dry landscape", [361057, 258583, 218642, 218643, 363512, 70877]),
    "tiere": ("Wildtiere in Namibia", "Etosha Namibia animals waterhole", [218644, 210876, 210875, 286263, 307786, 337904, 258584]),
    "schutz-bg": ("Oryx in Namibia", "Oryx wildlife in Namibia", [218968]),
    "loewe": ("Löwen in Namibia", "Namibia lion lioness in arid habitat", [261863, 218645]),
    "milchstrasse": ("Dunkler Sternenhimmel", "Milky Way over a dark horizon timelapse", [181014, 119213]),
    "wind": ("Windturbinen", "wind turbine blades power renewable energy", [2727, 230549, 374044]),
    "solar": ("Solarpark", "solar photovoltaic panels in dry landscape", [72837, 152624, 50568]),
    "abend": ("Abendstimmung", "Namibia sunset dunes golden hour", [147663, 26085, 226331, 186070, 140567]),
}
SYMBOL = {3158, 15483, 33435, 9585, 26653, 3589, 20313, 23219, 38315, 1354,
          14345, 140567, 2727, 230549, 374044, 72837, 152624, 50568, 115473, 112478,
          112489, 218215, 218535, 19987, 31925, 32488, 186070, 181014, 119213, 277310,
          69325, 86847, 7686, 6133, 16139, 69307, 73847, 70875, 19988, 20439, 61950,
          83889, 86401, 117391, 214949}
PHOTO_BG = {
    "kolmanskop": "steppe", "eduard": "kueste", "welwitschia": "steppe", "deadvlei": "duenen",
    "camels": "duenen", "sossusvlei": "duenen", "dead": "duenen", "beetle": "duenen",
    "dunengras": "duenen", "namib": "duenen", "rohdiamant": "sand", "eisfabrik": "steppe",
    "festsaal": "steppe", "kegelbahn": "steppe", "hoanib": "steppe", "flussbett": "steppe",
    "oranjemund": "brandung", "loewe": "kueste", "kormorane": "brandung", "namibrand": "abend",
    "tsau": "steppe", "luderitz": "luderitz", "windhoek": "steppe", "kirschtorte": "auftakt-kueste",
    "sperrgebiet": "steppe", "skelettkueste": "kueste",
}
ATLAS = {"groesse", "wrack", "fund", "vergleich", "verfassung"}
ARCHIVE = {"kolonie", "landnahme", "lager", "genozid", "omaheke", "anerkennung", "unabhaengigkeit"}
OVERLAY_PHOTOS = {
    "tsauchab": ("tsauchab-valley", "river"),
    "investition": ("luderitz-wind", "energy"),
}
PRIORITY_BACKGROUNDS = {"auftakt-kueste", "duenen-detail"}
RELATED = {
    "kueste": ("strand", "brandung"), "strand": ("brandung", "kueste"),
    "nebel": ("kueste", "brandung"), "brandung": ("strand", "kueste"),
    "duenen": ("sand", "kueste", "steppe"), "sand": ("duenen", "verfall"),
    "steppe": ("strasse", "abend", "duenen", "tiere", "sand"), "strasse": ("steppe", "kueste"),
    "stadt": ("kueste", "brandung", "strasse"), "luderitz": ("brandung",), "elefant": ("steppe",),
}

def read_json(path):
    return json.loads(read_utf8(path))

def read_utf8(path):
    return path.read_text(encoding="utf-8-sig")

def clean(text):
    text = unicodedata.normalize("NFD", text).lower()
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in text if not unicodedata.combining(c))).strip()

def boundaries(text, count):
    words = text.split()
    tokens = clean(text).split()
    cuts = [0]
    for index in range(1, count):
        word_index = round(len(words) * index / count)
        if index == 2 and "lekker" in text and "Bakkie" in text:
            word_index = next(n for n, word in enumerate(words) if "Pickup" in word) + 1
        token_index = len(clean(" ".join(words[:word_index])).split())
        token = tokens[token_index]
        occurrence = tokens[:token_index + 1].count(token)
        cuts.append(f"@{token}" + (f"#{occurrence}" if occurrence > 1 else ""))
    return cuts + [1]

def shot_lengths(cuts, voice, timing, aligned):
    duration = timing.get(voice["id"], voice["estimatedSeconds"])
    if not aligned or aligned["text"] != voice["text"]:
        return [duration / (len(cuts) - 1)] * (len(cuts) - 1)
    words = [(token, word["s"]) for word in aligned["words"] for token in clean(word["w"]).split()]
    starts = [0]
    for anchor in cuts[1:-1]:
        token, _, occurrence = anchor[1:].partition("#")
        starts.append([start for key, start in words if key == token][int(occurrence or "1") - 1])
    starts.append(duration)
    return [right - left for left, right in zip(starts, starts[1:])]

def main():
    script = read_utf8(EP / "script.md")
    entries = re.findall(r"^### (v\d{3})\n([^\n]+)", script, re.M)
    board = {f"v{line.split()[0]}": line.split()[1:] for line in
             read_utf8(EP / "shot-plan.txt").splitlines()
             if line and not line.startswith("#")}
    if set(board) != {key for key, _ in entries}:
        raise ValueError("Cue IDs differ between script.md and shot-plan.txt")
    graphic_data = {}
    for line in read_utf8(EP / "graphics-plan.txt").splitlines():
        if line and not line.startswith("#"):
            key, heading, *points = map(str.strip, line.split("|"))
            graphic_data[key] = {"heading": heading, "items": [list(map(str.strip, x.split("~", 1))) for x in points]}
    pool = read_json(EP / "broll-pool.json")
    photos = read_json(ROOT / "source/documentary/namibia/commons-index.json")
    timing = read_json(EP / "voice-timing.json") if (EP / "voice-timing.json").exists() else {}
    aligned = read_json(EP / "words.json") if (EP / "words.json").exists() else {}
    sources = {title: {"title": title.split(" · ")[0], "url": url}
               for title, url in re.findall(r"\[([^\]\n]+)\]\((https?[^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)",
                                            read_utf8(EP / "sources.md"))}
    assets, voice, shots, uses, notes, pending, requests = {}, [], [], {}, {}, {}, []
    explainer_count = 0

    def photo_asset(key):
        item = photos.get(key, {})
        aid = f"p-{key}"
        file = item.get("file", f"{IMAGES}/commons/{key}.jpg")
        photo = {"file": file, "kind": "photo", "status": "ready" if (ROOT / file).exists() else "planned"}
        if item:
            photo["credit"] = f"{item['credit']} · {item['license']}"
        assets[aid] = photo
        return aid, item.get("label", key.replace("-", " ").title())

    def clip(shot, topic, reserve, field, backdrop=False):
        requests.append((shot, topic, reserve, field, backdrop))

    def assign_clip(shot, topic, reserve, field, backdrop):
        description, query, candidates = TOPICS[topic]
        index = int(shot["id"][1:]) - 1
        if backdrop:
            candidates = list(dict.fromkeys(candidates + [
                pid for other in RELATED.get(topic, ()) for pid in TOPICS[other][2]
            ]))
        valid = []
        for pid in map(str, candidates):
            if pid not in pool:
                continue
            used = uses.get(pid, [])
            if len(used) >= 4 or any(abs(index - previous) < 3 for previous, _ in used):
                continue
            start = used[-1][1] if used else 0.2
            for rate in (0.9, 0.8, 0.72):
                if start + reserve * rate + 0.35 < pool[pid]["dur"]:
                    valid.append((rate, pid, start, len(used)))
                    break
        if valid:
            rate, pid, start, _ = min(valid, key=lambda option: (
                int(option[1]) in SYMBOL, -option[0], option[3], candidates.index(int(option[1])),
            ))
            uses.setdefault(pid, []).append((index, round(start + reserve * rate + 1.22, 3)))
            asset, name = f"v-px{pid}", f"px{pid}"
            data = {"query": [query], "mustShow": description, "pixabay": int(pid),
                    "match": "Symbolbild" if int(pid) in SYMBOL else "Namibia"}
            shot.update(clipFrom=start, rate=rate)
            notes[pid] = f"{description} · {pool[pid]['tags']}"
            if field == "asset" and int(pid) in SYMBOL:
                shot["texts"] = [{"style": "note", "text": "Symbolbild", "at": "s+0.45"}]
            if field == "asset" and topic in {"elefant", "loewe"} and "etosha" in pool[pid]["tags"].lower():
                shot["texts"] = [{"style": "note", "text": "Aufnahme aus dem Etosha-Nationalpark", "at": "s+0.45"}]
            if field == "asset" and topic == "wrack":
                shot["texts"] = [{"style": "note", "text": "Wrack bei Swakopmund", "at": "s+0.45"}]
        else:
            rate = 0.86
            planned = pending.setdefault(topic, [])
            group = next((g for g in planned if len(g[1]) < 4 and all(abs(index - pos) >= 3 for pos, _ in g[1])), None)
            if group is None:
                group = (shot["id"], [])
                planned.append(group)
            name, segments = group
            start = segments[-1][1] if segments else 0
            segments.append((index, round(start + reserve * rate + 1.22, 3)))
            asset = f"v-{name}"
            shot.update(clipFrom=start, rate=rate)
            data = {"query": [query], "mustShow": description}
        file = f"{IMAGES}/broll/{name}.mp4"
        assets.setdefault(asset, {"file": file, "kind": "broll", "broll": data,
                                  "status": "ready" if (ROOT / file).exists() else "planned"})
        shot[field] = asset

    for cue_number, (cue, text) in enumerate(entries):
        parts = board[cue]
        spoken = round(len(text.split()) * 60 / 145, 3)
        gap = 0.28 if cue not in {"v006", "v023", "v040", "v057", "v074", "v091"} else 0.63
        audio = f"{AUDIO}/{cue}.wav"
        voice.append({"id": cue, "text": text, "file": audio, "gapAfter": gap,
                      "estimatedSeconds": spoken, "status": "ready" if (ROOT / audio).exists() else "planned"})
        cuts = boundaries(text, len(parts))
        lengths = shot_lengths(cuts, voice[-1], timing, aligned.get(cue))
        for index, descriptor in enumerate(parts):
            category, key = descriptor.split(":")
            shot = {"id": f"s{len(shots) + 1:03}", "cue": cue, "range": cuts[index:index + 2], "label": False}
            reserve = max(lengths[index], 0.2) + 0.13
            if index == len(parts)-1:
                reserve += gap + (1.8 if cue == "v094" else 0)
            if cue_number == 0 and index == 0:
                reserve += 0.34
            if category == "B":
                shot["kind"] = "clip"
                clip(shot, key, reserve, "asset")
            elif category == "P":
                aid, title = photo_asset(key)
                shot.update(kind="graphic", graphic="wk-photo-card", bgDim=0.38, media={"photo": aid},
                            params={"title": title, "side": "left" if len(shots) % 2 else "right"})
                if key == "kirschtorte":
                    shot["bgDim"] = 0.22
                topic = "milchstrasse" if key == "namib-nachthimmel" else PHOTO_BG.get(key.split("-")[0], "stadt")
                if cue == "v050" and index == 1:
                    shot["params"].update(kicker="KRANKENHAUS · KOLMANNSKUPPE", title="Ein frühes Röntgengerät")
                    topic = "duenen-detail"
                clip(shot, topic, reserve, "bg", backdrop=topic not in PRIORITY_BACKGROUNDS)
            elif category == "C":
                number, title, subtitle, topic = CHAPTERS[key]
                shot.update(kind="graphic", graphic="wk-chapter", bgDim=0.27, chapterMark=title,
                            transition="dissolve-soft", params={"kicker": f"KAPITEL {number}" if number else "FAZIT",
                                                              "title": title, "subtitle": subtitle,
                                                              "place": "WELTKOMPASS / NAMIBIA"})
                if cue not in {"v024", "v092"}:
                    shot.update(sfx="soft-whoosh", sfxGain=0.58)
                clip(shot, topic, reserve, "bg")
            elif category == "M":
                target, title, origin, wide = MAPS[key]
                params = {"to": target, "name": title, "wide": wide}
                if origin:
                    params["from"] = origin
                if key == "swakopmund":
                    params.update(title="Namibia", subtitle="Swakopmund · Atlantikküste")
                if key == "benguela":
                    params.update(title="Benguelastrom", subtitle="Auftrieb vor der Küste Namibias")
                shot.update(kind="graphic", graphic="wk-terrain-namibia", params=params,
                            sourceIds=["NOAA NCEI · ETOPO Global Relief Model"], transition="cut" if cue == "v002" else "atlas-dissolve",
                            sfx="soft-whoosh", sfxGain=0.55)
            elif category == "S":
                value, label, source, topic = STATS[key]
                citations = [source, "Statistikportal Deutschland"] if key == "dichte" else [source]
                shot.update(kind="graphic", graphic="wk-big-stat", sourceIds=citations,
                            params={"kicker": "NAMIBIA", "value": value, "label": label, "at": "s+0.35",
                                    **STAT_BARS.get(key, {})},
                            sfx="tick", sfxOffset=0.35, sfxGain=0.62)
                clip(shot, topic, reserve, "bg", backdrop=key not in STAT_BARS and topic not in PRIORITY_BACKGROUNDS)
            elif category == "G":
                params = dict(graphic_data[key])
                if key == "namdeutsch-woerter":
                    graphic = "wk-namibia-overlay"
                    params.update(mode="lexicon", times=["@lekker", "@bakkie"])
                    shot.update(bgDim=0.48, bgBlur=3)
                    clip(shot, "pickup", reserve, "bg")
                elif key in OVERLAY_PHOTOS:
                    graphic = "wk-namibia-overlay"
                    photo, mode = OVERLAY_PHOTOS[key]
                    aid, _ = photo_asset(photo)
                    params.update(mode=mode, credit=assets[aid].get("credit"))
                    shot.update(bg=aid, bgDim=0.50, bgBlur=3, motion="slow-push")
                elif key in ATLAS:
                    params["index"] = "NAMIBIA"
                    graphic = "kinetic-atlas"
                else:
                    graphic = "wk-namibia-explainer"
                    if key in ARCHIVE:
                        mode = "archive"
                    elif len(params["items"]) == 3:
                        mode = "flow"
                    else:
                        mode = ("split", "stack")[explainer_count % 2]
                        explainer_count += 1
                    params.update(section="NAMIBIA", mode=mode)
                shot.update(kind="graphic", graphic=graphic, params=params)
            else:
                raise ValueError(f"Unknown shot kind: {descriptor}")
            if cue in {"v009", "v050", "v059"} and index == 0:
                shot.update(sfx="paper", sfxOffset=0.24, sfxGain=0.62)
            shots.append(shot)

    for request in sorted(requests, key=lambda req: (req[1] not in PRIORITY_BACKGROUNDS, req[4], len(TOPICS[req[1]][2]))):
        assign_clip(*request)

    manifest = {
        "schemaVersion": "v1", "episodeId": "namibia", "title": "Namibia: Warum mitten in der Wüste deutsche Städte stehen",
        "channelId": "weltkompass", "styleVersion": "v2", "language": "de-DE", "format": "landscape", "fps": 30,
        "introMark": "Ein Kuchen am Rand der Namib", "assets": assets, "sources": sources,
        "voice": voice, "shots": shots, "captions": {"mode": "none"},
        "music": {"status": "ready", "preset": "channel-default", "volume": 0.135, "name": "Real Life",
                  "file": "audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3",
                  "rights": "greenrocketaudio · Pixabay Content License",
                  "where": ["https://pixabay.com/music/search/612733/"],
                  "brief": "Nhạc không lời dưới giọng kể"},
    }
    for filename, data in (("episode.json", manifest), ("broll-pool-notes.json", notes)):
        (EP / filename).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(voice)} cues, {len(shots)} shots, {len(assets)} assets")

if __name__ == "__main__":
    main()

