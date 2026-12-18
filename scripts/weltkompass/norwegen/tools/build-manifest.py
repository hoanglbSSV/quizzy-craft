"""Build the WeltKompass episode from the German script and its shot directions."""
import json
from pathlib import Path
import re
import unicodedata

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
SLUG = EP.name
MEDIA = f"images/documentary/{SLUG}"
AUDIO = f"audio/documentary/{SLUG}"
PROFILE = json.loads((ROOT / "documentary/profiles/weltkompass/v2.json").read_text(encoding="utf-8"))
GAP = 0.06
TARGET_SHOT = 5.8
LEAD = PROFILE["timing"]["leadIn"]
OUTRO = PROFILE["timing"]["outro"]
LOCAL_DOCUMENTS = {
    "s099": ("steuerlisten-muster.jpg", "illustration", [0.065, 0.41, 0.87, 0.23]),
    "s141": ("spitzbergenvertrag.jpg", "photo", [0.53, 0.29, 0.30, 0.23]),
}
DIRECTIONS = {
    "v001": "Rjukan etwa RÜ-kan, die Silbe Rju zusammen sprechen.",
    "v012": "Lærdal etwa LÄR-dahl. Aurland etwa ÖÜR-lann.",
    "v014": "Eiksund etwa AIK-sünn.",
    "v015": "Rogfast auf der ersten Silbe betonen.",
    "v021": "Flåmsbana etwa FLOHMS-ba-na; Myrdal etwa MÜR-dahl.",
    "v053": "Friluftsliv als zusammenhängendes norwegisches Wort sprechen.",
    "v054": "Allemannsretten etwa AL-le-manns-ret-ten.",
    "v060": "Bokmål etwa BUK-mohl; Nynorsk etwa NÜ-norschk.",
    "v067": "Tromsø etwa TRUM-sö.",
    "v069": "Svalbard etwa SWAHL-bar; Longyearbyen etwa LONG-jir-bü-en.",
    "v077": "Platåberget etwa pla-TOH-bär-ge.",
    "v093": "Bjørklund etwa BJÖRK-lünn; Ostehøvel etwa US-te-hö-wel.",
    "v095": "T-Bane als TEH-bah-ne, Holmenkollen mit Betonung auf HOL.",
}


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def norm(text):
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9ñ]+", " ", text.lower()).strip()


def split_cue(parts, lead, tail):
    """Use a word boundary where the engine's pre-VO estimate fits the shot budget."""
    seconds = 2 * TARGET_SHOT - lead - tail
    first, second = map(norm, parts)
    words = second.split()[:4]
    phrase = " ".join(words)
    text = f" {first} {second} "
    hits = [m.start() for m in re.finditer(r"(?= " + re.escape(phrase) + r" )", text)]
    boundary = len(first) + 1
    ratio = round(boundary / (len(text) - 2), 3)
    estimated_cut = lead + seconds * ratio
    if 5.62 <= estimated_cut <= 5.98 and boundary in hits:
        occurrence = hits.index(boundary) + 1
        return round(seconds, 3), f"@{phrase}" + (f"#{occurrence}" if occurrence > 1 else "")
    return round(seconds, 3), round((TARGET_SHOT - lead) / seconds, 3)


def parse_script():
    md = (EP / "script.md").read_text(encoding="utf-8")
    chapters, cues = [], []
    for line in md.splitlines():
        if line.startswith("## "):
            chapters.append(line[3:])
        elif line.startswith("### v"):
            cue_id = line[4:]
            if cue_id != f"v{len(cues) + 1:03}":
                raise ValueError(f"Cue out of sequence: {cue_id}")
            cues.append((cue_id, len(chapters) - 1, []))
        elif " <!-- " in line:
            vo, direction = line.removesuffix(" -->").split(" <!-- ", 1)
            cues[-1][2].append((vo, [field.strip() for field in direction.split(" | ")]))
    if len(chapters) != 7 or any(len(parts) != 2 for _, _, parts in cues):
        raise ValueError("Expected hook, five chapters and outro, with two shot lines per cue")
    return md.splitlines()[0][2:], chapters, cues


def load_sources():
    row = re.compile(r"^\| ([a-z][a-z-0-9]*) \| \[(.*?)\]\((.*?)\) \| (.*?) \| (.*?) \|$", re.M)
    return {key: {"title": title, "url": url, "locator": locator}
            for key, title, url, locator, _ in row.findall((EP / "sources.md").read_text(encoding="utf-8"))}


def find_material(assets, commons_plan, shot_id, label, description, is_document=False):
    key = f"{'d' if is_document else 'p'}-{shot_id}"
    file = f"{MEDIA}/commons/{key}.jpg"
    assets[key] = {"file": file, "status": "planned", "kind": "photo"}
    commons_plan[key] = {"id": key, "label": label, "brief": description}
    return key


def broll(assets, shot_id, query, must_show):
    key = f"v-{shot_id}"
    file = f"{MEDIA}/broll/{shot_id}.mp4"
    assets[key] = {
        "file": file, "kind": "video", "status": "ready" if (ROOT / file).is_file() else "planned",
        "broll": {
            "query": query.split(";"),
            "mustShow": must_show,
            "avoid": "Hochformat, sichtbare Logos, Wasserzeichen, KI-Material, falsche Ortszuordnung",
        },
    }
    return key


def apply_broll_plan(shots, assets):
    plan_file = EP / "broll-plan.json"
    if not plan_file.is_file():
        return
    pool_file = EP / "broll-pool.json"
    pool = json.loads(pool_file.read_text(encoding="utf-8")) if pool_file.is_file() else {}
    plan = json.loads(plan_file.read_text(encoding="utf-8"))
    by_id = {shot["id"]: shot for shot in shots}
    for shot_id, assignment in plan.items():
        shot = by_id[shot_id]
        field = "asset" if shot["kind"] == "clip" else "bg"
        original = assets.pop(shot[field])
        if "reuse" in assignment:
            anchor = by_id[assignment["reuse"]]
            key = anchor.get("asset") or anchor["bg"]
            shot[field] = key
            shot["clipFrom"] = assignment["clipFrom"]
            assets[key]["broll"]["note"] = assignment["match"]
            continue
        pixabay_id = assignment["pixabay"]
        clip = pool[str(pixabay_id)]
        if (clip["dw"], clip["dh"]) != (1920, 1080) or not clip.get("dl"):
            raise ValueError(f"{shot_id}: Pixabay clip {pixabay_id} lacks an exact 1920×1080 rendition")
        key = f"v-px{pixabay_id}"
        file = f"{MEDIA}/broll/px{pixabay_id}.mp4"
        assets.setdefault(key, {
            "file": file, "kind": "video", "status": "ready" if (ROOT / file).is_file() else "planned",
            "credit": f"{clip['user']} · Pixabay",
            "broll": {**original["broll"], "pixabay": pixabay_id, "match": assignment["match"],
                      "mustShow": assignment["match"]},
        })
        shot[field] = key
        if assignment["clipFrom"]:
            shot["clipFrom"] = assignment["clipFrom"]
        if "rate" in assignment:
            shot["rate"] = assignment["rate"]
        if assignment.get("illustrative") and shot.get("graphic") != "wk-photo-card":
            shot["texts"] = [{"style": "lower", "text": "Symbolbild"}]


def scene(shot, direction, chapter, chapters, assets, commons_plan):
    kind, *fields = direction
    sid = shot["id"]
    side = "left" if int(sid[1:]) % 2 else "right"
    if kind == "B":
        shot.update(kind="clip", asset=broll(assets, sid, *fields))
    elif kind == "C":
        query, subject, subtitle = fields
        kicker = f"KAPITEL {chapter}" if chapter < 6 else "WELTKOMPASS"
        title = chapters[chapter].split(": ", 1)[-1]
        shot.update(kind="graphic", graphic="wk-chapter", bg=broll(assets, sid, query, subject),
                    bgDim=0.3, chapterMark=chapters[chapter],
                    params={"title": title, "kicker": kicker, "subtitle": subtitle, "place": "WELTKOMPASS / NORWEGEN"})
    elif kind == "S":
        value, label, source, query, subject = fields
        shot.update(kind="graphic", graphic="wk-big-stat", bg=broll(assets, sid, query, subject),
                    bgDim=0.25, sourceIds=source.split(","), params={"value": value, "label": label, "side": side})
    elif kind == "P":
        label, query, subject = fields
        photo = find_material(assets, commons_plan, sid, label, subject)
        shot.update(kind="graphic", graphic="wk-photo-card", bg=broll(assets, sid, query, subject),
                    bgDim=0.45, media={"photo": photo},
                    params={"title": label, "side": side, "focal": [0.5, 0.5]})
    elif kind in {"A", "T"}:
        heading, values, sources = fields
        items = [item.split("~", 1) for item in values.split(";")]
        shot["sourceIds"] = sources.split(",")
        if kind == "A":
            shot.update(kind="graphic", graphic="kinetic-atlas",
                        params={"heading": heading, "items": items, "variant": chapter % 3})
        else:
            shot.update(kind="timeline", items=[{"date": date, "label": label} for date, label in items],
                        texts=[{"style": "kicker", "text": heading}])
    elif kind == "D":
        label, source = fields
        region = [0.08, 0.12, 0.84, 0.24]
        if sid in LOCAL_DOCUMENTS:
            name, material, region = LOCAL_DOCUMENTS[sid]
            asset = f"d-{sid}"
            file = f"{MEDIA}/documents/{name}"
            assets[asset] = {"file": file, "status": "ready" if (ROOT / file).is_file() else "planned", "kind": material}
        else:
            asset = find_material(assets, commons_plan, sid, label, label, is_document=True)
        shot.update(kind="document", asset=asset, sourceIds=[source],
                    region=region, highlight="scan",
                    texts=[{"style": "lower", "text": label}])
    elif kind == "O":
        file = f"{MEDIA}/globe-nasa.jpg"
        assets["earth-nasa"] = {"file": file, "status": "ready" if (ROOT / file).is_file() else "planned", "kind": "photo"}
        shot.update(kind="graphic", graphic="wk-globe-norwegen", media={"earth": "earth-nasa"}, sourceIds=["globe"])
    elif kind == "G":
        label, coordinates, *modifiers = fields
        params = {"to": list(map(float, coordinates.split(","))), "name": label, "pitch": 40}
        if label == "Lindesnes":
            params["from"] = params["to"]
            params["title"] = "Norwegen"
        if "wide" in modifiers:
            params["dist"] = 19
        if label == "Norwegen":
            params.update(title="Norwegen", dist=30)
        shot.update(kind="graphic", graphic="wk-terrain-norwegen", transition="atlas-dissolve",
                    params=params, sourceIds=["noaa"])
    else:
        raise ValueError(f"{sid}: unknown visual direction {kind}")


def main():
    title, chapters, cues = parse_script()
    sources = load_sources()
    voice, shots, assets, commons_plan = [], [], {}, {}
    commons_file = EP / "commons.json"
    previous_commons = {row["id"]: row for row in json.loads(commons_file.read_text(encoding="utf-8"))} if commons_file.is_file() else {}
    index_file = ROOT / f"source/documentary/{SLUG}/commons-index.json"
    credits = json.loads(index_file.read_text(encoding="utf-8")) if index_file.is_file() else {}
    timing_file = EP / "voice-timing.json"
    timing = json.loads(timing_file.read_text(encoding="utf-8")) if timing_file.is_file() else {}
    for cue_id, chapter, parts in cues:
        file = f"{AUDIO}/{cue_id}.wav"
        lead = LEAD if not voice else 0
        tail = OUTRO if len(voice) == len(cues) - 1 else GAP
        seconds, cut = split_cue([vo for vo, _ in parts], lead, tail)
        cue = {
            "id": cue_id, "file": file, "status": "ready" if (ROOT / file).is_file() else "planned",
            "estimatedSeconds": seconds, "gapAfter": 0 if tail == OUTRO else GAP,
            "text": " ".join(vo for vo, _ in parts),
        }
        if cue["status"] == "ready" and cue_id in timing:
            measured = timing[cue_id]
            cue.update(estimatedSeconds=measured["seconds"], gapAfter=measured["gapAfter"], volume=measured["volume"])
            cut = measured["cut"]
        if cue_id in DIRECTIONS:
            cue["direction"] = DIRECTIONS[cue_id]
        voice.append(cue)
        for (_, direction), interval in zip(parts, ([0, cut], [cut, 1])):
            shot = {"id": f"s{len(shots) + 1:03}", "cue": cue_id, "range": interval}
            scene(shot, direction, chapter, chapters, assets, commons_plan)
            shots.append(shot)
    found = {shot.get("graphic") for shot in shots}
    if not 190 <= len(shots) <= 210 or "kinetic-atlas" not in found:
        raise ValueError("Shot plan outside the episode brief")
    if sum(shot.get("graphic") == "kinetic-atlas" for shot in shots) > 6:
        raise ValueError("Norwegen allows at most six kinetic-atlas shots")
    for shot in shots:
        for source in shot.get("sourceIds", []):
            if source not in sources:
                raise ValueError(f"{shot['id']}: unknown source {source}")
    apply_broll_plan(shots, assets)
    for key, plan in commons_plan.items():
        previous = previous_commons.get(key, {})
        plan["titles"] = previous.get("titles", [])
        if "search" in previous:
            plan["search"] = previous["search"]
        if (ROOT / assets[key]["file"]).is_file() and key in credits:
            record = credits[key]
            assets[key].update(status="ready", credit=f"{record['credit']} · {record['license']}")
            if key.startswith("d-"):
                shot = next(shot for shot in shots if shot.get("asset") == key)
                shot["showCredit"] = True
    manifest = {
        "schemaVersion": "v1", "episodeId": SLUG, "title": title,
        "channelId": "weltkompass", "styleVersion": "v2", "language": "de-DE", "format": "landscape", "fps": 30,
        "introMark": chapters[0], "assets": assets, "sources": sources, "voice": voice, "shots": shots,
        "music": {"status": "none"}, "captions": {"mode": "none"},
    }
    dump(EP / "episode.json", manifest)
    dump(commons_file, list(commons_plan.values()))
    print(f"{SLUG}: {sum(len(cue['text'].split()) for cue in voice)} words, {len(voice)} cues, {len(shots)} shots")


if __name__ == "__main__":
    main()
