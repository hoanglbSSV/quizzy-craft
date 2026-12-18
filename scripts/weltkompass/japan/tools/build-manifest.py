"""Sinh episode.json của tập Japan từ script.md + broll-plan.json + broll-pool.json.

  python scripts/weltkompass/japan/tools/build-manifest.py

- Mỗi cue trong script.md = hai đoạn lời, mỗi đoạn một micro-shot; chỉ dẫn hình nằm trong <!-- … --> cuối dòng.
- B-roll: mã clip (vd "fuji-boat") → id Pixabay trong broll-plan.json; chỉ nhận clip có bản tải đúng 1920×1080.
  Một clip dài được chia đoạn cho nhiều shot: đoạn không chồng nhau (cách ≥ 1 s), hai shot cùng clip cách nhau ≥ 3 shot,
  tối đa MAX_SEGMENTS đoạn/clip. Thiếu chỗ trong clip → giảm "rate" (không dưới MIN_RATE) hoặc báo lỗi.
- Thời lượng shot: trước khi có VO thì ước theo số ký tự (CHARS_PER_SECOND); có voice-timing.json thì dùng số đo thật.
"""
import json
import re
import unicodedata
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
SLUG = EP.name
MEDIA = f"images/documentary/{SLUG}"
AUDIO = f"audio/documentary/{SLUG}"
PROFILE = json.loads((ROOT / "documentary/profiles/weltkompass/v2.json").read_text(encoding="utf-8"))
LEAD = PROFILE["timing"]["leadIn"]
OUTRO = PROFILE["timing"]["outro"]
GAP = 0.25                 # khoảng lặng giữa hai cue
CHARS_PER_SECOND = 17.0    # nhịp đọc ước tính (Norwegen đo được 17,5 ký tự/giây sau khi chỉnh tốc độ)
MAX_SEGMENTS = 7           # ghi đè budget.clipSegments.maxSegments của profile cho tập này (giữ tổng clip < 35)
MIN_SHOTS_APART = PROFILE["budget"]["clipSegments"]["minShotsApart"]
SEG_GAP = 1.0              # khoảng cách tối thiểu giữa hai đoạn cùng clip (giây trên nguồn)
SLACK = 0.3                # dự phòng mỗi đoạn khi VO thật dài hơn ước tính
SPLIT_AT = 7.0             # shot B-roll ước tính ≥ 7 s → tách đôi tại một từ giữa câu (ưu tiên sau dấu phẩy), nửa sau lấy clip khác
SPLIT_MIN_CANDS = 4        # … cần đủ ứng viên để bộ giải phân bổ hai đoạn
RESTARTS = 12              # số lần chạy lại bộ giải với seed khác (7, 8, …) – kết quả vẫn lặp lại được
MIN_RATE = 0.72           # cảnh phong cảnh/flycam được chậm tới 0,72×; clip có người đặt "minRate" riêng trong broll-plan.json
PLACE = "WELTKOMPASS / JAPAN"
AVOID = "Hochformat, sichtbare Logos, Wasserzeichen, KI-Material, falsche Ortszuordnung"

# Gợi ý cách đọc tên riêng cho TTS – gắn vào cue ĐẦU TIÊN có chứa từ khoá.
DIRECTIONS = [
    ("Hokkaidō", "Hokkaidō etwa hok-KAI-doh."),
    ("Honshū", "Honshū etwa HONN-schuu; Kyūshū etwa KJUU-schuu; Shikoku etwa schi-KO-ku."),
    ("Aomori", "Aomori etwa a-o-MO-ri."),
    ("Kantō", "Kantō etwa KANN-toh."),
    ("Tōhoku", "Tōhoku etwa TOH-ho-ku."),
    ("Aneyoshi", "Aneyoshi etwa a-ne-JO-schi."),
    ("Kasukabe", "Kasukabe etwa ka-su-KA-be; G-Cans englisch: dschi-kens."),
    ("Edogawa", "Edogawa etwa e-do-GA-wa."),
    ("Tōkaidō", "Tōkaidō etwa TOH-kai-doh."),
    ("Nozomi", "Nozomi etwa no-SO-mi."),
    ("Chūō", "Chūō etwa TSCHUU-oh."),
    ("Shinjuku", "Shinjuku etwa SCHIN-dschu-ku."),
    ("Akihabara war", "Akihabara etwa a-ki-ha-BA-ra."),
    ("Hanko", "Hanko etwa HANN-ko."),
    ("Sensō-ji", "Sensō-ji etwa SEN-soh-dschi; Asakusa etwa a-SAK-sa."),
    ("Akiya", "Akiya etwa A-ki-ja."),
    ("Konbini", "Konbini etwa KON-bi-ni."),
    ("Kanji", "Kanji etwa KANN-dschi."),
    ("Rōmaji", "Rōmaji etwa ROH-ma-dschi."),
    ("Ise", "Ise etwa I-se; Shintō etwa SCHIN-toh."),
    ("Kongō Gumi", "Kongō Gumi etwa KON-goh GU-mi."),
    ("Kintsugi", "Kintsugi etwa kin-TSU-gi; Urushi etwa u-RU-schi."),
]


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def norm(text):
    """Giống norm() của doc.mjs: bỏ dấu, chữ thường, ký tự khác a-z0-9ñ thành khoảng trắng."""
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9ñ]+", " ", text.lower()).strip()


def parse_script():
    md = (EP / "script.md").read_text(encoding="utf-8")
    chapters, cues = [], []
    for line in md.splitlines():
        if line.startswith("## "):
            chapters.append(line[3:].strip())
        elif line.startswith("### v"):
            cue_id = line[4:].strip()
            if cue_id != f"v{len(cues) + 1:03}":
                raise ValueError(f"Cue sai thứ tự: {cue_id}")
            cues.append((cue_id, len(chapters) - 1, []))
        elif " <!-- " in line:
            vo, direction = line.removesuffix(" -->").split(" <!-- ", 1)
            cues[-1][2].append((vo.strip(), [field.strip() for field in direction.split(" | ")]))
    if len(chapters) != 7 or any(len(parts) != 2 for _, _, parts in cues):
        raise ValueError("Cần mở đầu + 5 chương + kết, mỗi cue đúng hai dòng lời")
    return md.splitlines()[0][2:].strip(), chapters, cues


def load_sources():
    row = re.compile(r"^\| ([a-z][a-z0-9-]*) \| \[(.*?)\]\((.*?)\) \| (.*?) \| (.*?) \|$", re.M)
    return {key: {"title": title, "url": url, "locator": locator}
            for key, title, url, locator, _ in row.findall((EP / "sources.md").read_text(encoding="utf-8"))}


def anchor_at(words, k):
    """Mốc "@3 từ bắt đầu ở từ thứ k của cue" (+ #lần nếu cụm đó xuất hiện sớm hơn) và tỉ lệ ký tự ước tính."""
    phrase = words[k:k + 3]
    hits = [i for i in range(len(words) - len(phrase) + 1) if words[i:i + len(phrase)] == phrase]
    occurrence = hits.index(k) + 1
    before = len(" ".join(words[:k])) + (1 if k else 0)
    return "@" + " ".join(phrase) + (f"#{occurrence}" if occurrence > 1 else ""), before / len(" ".join(words))


def mid_word(vo, offset):
    """Chỉ số từ (trong cue đã norm) để tách đôi một đoạn lời: gần giữa nhất, ưu tiên ngay sau dấu phẩy/hai chấm/gạch.
    Mỗi nửa ≥ 4 từ; None nếu đoạn quá ngắn."""
    tokens, counts = vo.split(), []
    for token in tokens:
        counts.append(len(norm(token).split()))
    total = sum(counts)
    best, pos = None, 0
    for i, token in enumerate(tokens):
        if 4 <= pos <= total - 4 and counts[i]:
            pause = i and (tokens[i - 1][-1] in ",;:" or tokens[i - 1] in ("–", "-"))
            score = abs(pos - total / 2) / total - (0.12 if pause else 0)
            if best is None or score < best[0]:
                best = (score, offset + pos)
        pos += counts[i]
    return best and best[1]


def solve_clips(order, pending, durations, index, plan, pool):
    """Mỗi shot nhận một clip trong danh sách ứng viên "a|b|c" sao cho mỗi clip ≤ MAX_SEGMENTS đoạn,
    hai shot cùng clip cách nhau ≥ MIN_SHOTS_APART shot, và tổng các đoạn (ở tốc độ chậm nhất cho phép)
    + khoảng cách vừa độ dài clip. Heuristic min-conflicts (seed cố định → kết quả lặp lại được):
    bắt đầu từ ứng viên đầu tiên, rồi lặp lại việc đổi clip cho một shot đang vi phạm sang ứng viên ít vi phạm nhất;
    ứng viên đứng sau bị phạt nhẹ để giữ thứ tự ưu tiên khi có thể."""
    import random
    for seed in range(7, 7 + RESTARTS):
        pick = solve_once(order, pending, durations, index, plan, pool, random.Random(seed))
        if pick:
            return pick
    raise SystemExit(f"✖ Không chia được clip sau {RESTARTS} lần thử – nới danh sách ứng viên trong script.md")


def solve_once(order, pending, durations, index, plan, pool, rng):
    members = {key: set() for key in plan}
    pick = {}
    for sid in order:
        pick[sid] = pending[sid][1][0]
        members[pick[sid]].add(sid)

    def clip_cost(key, group):
        if not group:
            return 0.0
        rate = plan[key].get("minRate", MIN_RATE)
        room = pool[str(plan[key]["pixabay"])]["dur"] - 0.6
        seconds = sum((durations[s] + SLACK) * rate for s in group) + SEG_GAP * (len(group) - 1)
        spots = sorted(index[s] for s in group)
        close = sum(1 for x, y in zip(spots, spots[1:]) if y - x < MIN_SHOTS_APART)
        return 10 * max(0, len(group) - MAX_SEGMENTS) + 2 * max(0.0, seconds - room) + 10 * close

    cost = {key: clip_cost(key, members[key]) for key in plan}

    def polish():
        """Đưa từng shot về ứng viên ưu tiên hơn nếu việc đó không tạo vi phạm mới."""
        changed = True
        while changed:
            changed = False
            for sid in order:
                options = pending[sid][1]
                for key in options[:options.index(pick[sid])]:
                    if clip_cost(key, members[key] | {sid}) == 0:
                        old = pick[sid]
                        members[old].discard(sid)
                        members[key].add(sid)
                        pick[sid] = key
                        cost[old], cost[key] = clip_cost(old, members[old]), 0.0
                        changed = True
                        break

    for step in range(200000):
        bad = [sid for sid in order if cost[pick[sid]] > 0 and len(pending[sid][1]) > 1]
        if not any(cost.values()):
            polish()
            return pick
        if not bad:
            break
        sid = rng.choice(bad)
        old = pick[sid]
        best, best_delta = [], None
        for rank, key in enumerate(pending[sid][1]):
            if key == old:
                delta = 0.3 * rank
            else:
                delta = (clip_cost(old, members[old] - {sid}) - cost[old]
                         + clip_cost(key, members[key] | {sid}) - cost[key] + 0.3 * rank
                         - 0.3 * pending[sid][1].index(old))
            if best_delta is None or delta < best_delta - 1e-9:
                best, best_delta = [key], delta
            elif abs(delta - best_delta) <= 1e-9:
                best.append(key)
        new = rng.choice(pending[sid][1]) if rng.random() < 0.08 else rng.choice(best)
        if new != old:
            members[old].discard(sid)
            members[new].add(sid)
            pick[sid] = new
            cost[old] = clip_cost(old, members[old])
            cost[new] = clip_cost(new, members[new])
    return None


def main():
    title, chapters, cues = parse_script()
    sources = load_sources()
    plan = json.loads((EP / "broll-plan.json").read_text(encoding="utf-8"))
    pool = json.loads((EP / "broll-pool.json").read_text(encoding="utf-8"))
    timing_file = EP / "voice-timing.json"
    timing = json.loads(timing_file.read_text(encoding="utf-8")) if timing_file.is_file() else {}
    commons_file = EP / "commons.json"
    previous_commons = {r["id"]: r for r in json.loads(commons_file.read_text(encoding="utf-8"))} if commons_file.is_file() else {}
    index_file = ROOT / f"source/documentary/{SLUG}/commons-index.json"
    credits = json.loads(index_file.read_text(encoding="utf-8")) if index_file.is_file() else {}

    voice, shots, assets, commons_plan, durations = [], [], {}, {}, {}
    terrain_seen = 0
    hinted = set()

    def clip_asset(key, shot_id):
        if key not in plan:
            raise ValueError(f"{shot_id}: mã clip '{key}' không có trong broll-plan.json")
        entry, pid = plan[key], plan[key]["pixabay"]
        clip = pool[str(pid)]
        if (clip["dw"], clip["dh"]) != (1920, 1080) or not clip.get("dl"):
            raise ValueError(f"{shot_id}: Pixabay {pid} không có bản tải đúng 1920×1080")
        aid = f"v-px{pid}"
        file = f"{MEDIA}/broll/px{pid}.mp4"
        assets.setdefault(aid, {
            "file": file, "kind": "video", "status": "ready" if (ROOT / file).is_file() else "planned",
            "credit": f"{clip['user']} · Pixabay",
            "broll": {"query": clip["q"][:3], "mustShow": entry["match"], "avoid": AVOID,
                      "pixabay": pid, "match": entry["match"]},
        })
        return aid

    pending = {}

    def defer(shot_id, field, keys):
        """Ghi lại các clip ứng viên "a|b|c"; clip thật được chọn sau bởi solve_clips()."""
        options = keys.split("|")
        for key in options:
            if key not in plan:
                raise ValueError(f"{shot_id}: mã clip '{key}' không có trong broll-plan.json")
        pending[shot_id] = (field, options)
        return None

    def photo(kind, cue_id, part, label, brief):
        aid = f"{kind}-{cue_id}-{part}"
        assets[aid] = {"file": f"{MEDIA}/commons/{aid}.jpg", "status": "planned", "kind": "photo"}
        commons_plan[aid] = {"id": aid, "label": label, "brief": brief}
        return aid

    for cue_id, chapter, parts in cues:
        text = " ".join(vo for vo, _ in parts)
        first_cue, last_cue = not voice, len(voice) == len(cues) - 1
        file = f"{AUDIO}/{cue_id}.wav"
        words = norm(text).split()
        n1 = len(norm(parts[0][0]).split())
        anchor, ratio = anchor_at(words, n1)
        seconds = round(len(text) / CHARS_PER_SECOND, 2)
        cue = {"id": cue_id, "file": file, "status": "ready" if (ROOT / file).is_file() else "planned",
               "estimatedSeconds": seconds, "gapAfter": 0 if last_cue else GAP, "text": text}
        word_starts = []
        if cue_id in timing and cue["status"] == "ready":
            measured = timing[cue_id]
            cue.update(estimatedSeconds=measured["seconds"], gapAfter=measured.get("gapAfter", cue["gapAfter"]))
            cue["volume"] = measured.get("volume", 1)
            seconds, ratio = measured["seconds"], measured.get("cut", ratio)
            word_starts = measured.get("wordStarts", [])
            if word_starts:
                anchor = ratio
        hints = [hint for word, hint in DIRECTIONS if re.search(r"\b" + re.escape(word) + r"\b", text) and word not in hinted]
        hinted.update(word for word, _ in DIRECTIONS if re.search(r"\b" + re.escape(word) + r"\b", text))
        if hints:
            cue["direction"] = " ".join(hints)
        voice.append(cue)
        lead = LEAD if first_cue else 0
        tail = OUTRO if last_cue else cue["gapAfter"]
        spans = [lead + seconds * ratio, seconds * (1 - ratio) + tail]
        pieces = []   # (vo, direction, range, giây ước tính)
        for part, ((vo, direction), (a, b), (fa, fb), est) in enumerate(
            zip(parts, ((0, anchor), (anchor, 1)), ((0, ratio), (ratio, 1)), spans), 1
        ):
            k = (mid_word(vo, 0 if part == 1 else n1)
                 if direction[0] == "B" and est >= SPLIT_AT and len(direction[1].split("|")) >= SPLIT_MIN_CANDS else None)
            if k is None:
                pieces.append((part, direction, [a, b], est))
                continue
            mid, fm = anchor_at(words, k)
            if word_starts:
                mid = fm = word_starts[k]
                if min(fm - fa, fb - fm) * seconds < 1.5:
                    pieces.append((part, direction, [a, b], est))
                    continue
                first_span = seconds * (fm - fa) + (lead if part == 1 else 0)
            else:
                first_span = est * min(0.8, max(0.2, (fm - fa) / (fb - fa)))
            pieces += [(part, direction, [a, mid], first_span), (part, direction, [mid, b], est - first_span)]
        for part, direction, rng, est in pieces:
            sid = f"s{len(shots) + 1:03}"
            shot = {"id": sid, "cue": cue_id, "range": rng}
            durations[sid] = est
            kind, *f = direction
            side = "left" if int(sid[1:]) % 2 else "right"
            if kind == "B":
                key, _, *note = f
                shot.update(kind="clip", asset=defer(sid, "asset", key))
                if note:
                    caption, source = note
                    shot.update(texts=[{"style": "lower", "text": caption}], sourceIds=[source])
            elif kind == "C":
                key, subtitle, *short_title = f
                heading = chapters[chapter]
                is_outro = chapter == len(chapters) - 1
                title_on_screen = short_title[0] if short_title else heading.split(": ", 1)[-1]
                shot.update(kind="graphic", graphic="wk-chapter", bg=defer(sid, "bg", key), bgDim=0.3,
                            chapterMark=heading,
                            params={"kicker": "FAZIT" if is_outro else f"KAPITEL {chapter}",
                                    "title": title_on_screen, "subtitle": subtitle, "place": PLACE})
            elif kind == "S":
                value, label, source, key = f
                shot.update(kind="graphic", graphic="wk-big-stat", bg=defer(sid, "bg", key), bgDim=0.3,
                            sourceIds=source.split(","), params={"value": value, "label": label, "side": side})
            elif kind == "P":
                label, key, brief, *note = f
                shot.update(kind="graphic", graphic="wk-photo-card", bg=defer(sid, "bg", key), bgDim=0.45,
                            media={"photo": photo("p", cue_id, part, label, brief)},
                            params={"title": label, "side": side, "focal": [0.5, 0.5]})
                if note:
                    caption, source = note
                    shot["params"]["kicker"] = caption
                    shot["sourceIds"] = [source]
            elif kind == "D":
                label, source, brief = f
                shot.update(kind="document", asset=photo("d", cue_id, part, label, brief), sourceIds=[source],
                            showCredit=True, region=[0.08, 0.14, 0.84, 0.3], highlight="scan",
                            texts=[{"style": "lower", "text": label}])
            elif kind in ("T", "A"):
                heading, values, source = f
                items = [item.split("~", 1) for item in values.split(";")]
                shot["sourceIds"] = source.split(",")
                if kind == "A":
                    shot.update(kind="graphic", graphic="kinetic-atlas",
                                params={"heading": heading, "items": items, "variant": chapter % 3})
                else:
                    shot.update(kind="timeline", items=[{"date": d, "label": l} for d, l in items],
                                texts=[{"style": "kicker", "text": heading}])
            elif kind == "G":
                name, coords, *flags = f
                params = {"to": [float(x) for x in coords.split(",")], "name": name, "pitch": 40}
                if not terrain_seen:
                    params["from"] = params["to"]
                if "wide" in flags:
                    params.update(wide=True, title="Japan")
                if "seismic" in flags:
                    params["seismic"] = True
                terrain_seen += 1
                shot.update(kind="graphic", graphic="wk-terrain-japan", transition="atlas-dissolve",
                            params=params, sourceIds=["usgs" if "seismic" in flags else "noaa"])
            else:
                raise ValueError(f"{sid}: loại chỉ dẫn hình lạ '{kind}'")
            shots.append(shot)

    # ---- chọn clip cho từng shot, rồi chia đoạn: mỗi shot một đoạn riêng trên nguồn, rải đều theo độ dài clip ----
    index = {s["id"]: i for i, s in enumerate(shots)}
    by_id = {s["id"]: s for s in shots}
    chosen = solve_clips([s["id"] for s in shots if s["id"] in pending], pending, durations, index, plan, pool)
    for sid, key in chosen.items():
        field = pending[sid][0]
        by_id[sid][field] = clip_asset(key, sid)
        if field == "asset" and plan[key].get("illustrative") and not by_id[sid].get("texts"):
            by_id[sid]["texts"] = [{"style": "lower", "text": "Symbolbild"}]
    clip_use = {key: [sid for sid in index if chosen.get(sid) == key] for key in plan if key in chosen.values()}
    problems, report = [], []
    for key, used in clip_use.items():
        pid = plan[key]["pixabay"]
        dur = pool[str(pid)]["dur"]
        if len(used) > MAX_SEGMENTS:
            problems.append(f"clip {key}: {len(used)} đoạn > {MAX_SEGMENTS}")
        gaps = [index[b] - index[a] for a, b in zip(used, used[1:])]
        if any(g < MIN_SHOTS_APART for g in gaps):
            problems.append(f"clip {key}: hai shot quá gần ({', '.join(used)})")
        need = sum(durations[s] + SLACK for s in used)
        room = dur - 0.6 - SEG_GAP * (len(used) - 1)
        rate = 1.0 if need <= room else round(max(0.0, room / need) - 0.0005, 3)
        if rate < plan[key].get("minRate", MIN_RATE):
            problems.append(f"clip {key} ({dur}s): cần {need:.1f}s + khoảng cách, chỉ có {room:.1f}s")
            rate = MIN_RATE
        extra = max(0.0, (room - need * rate) / len(used))
        pos = 0.3
        for s in used:
            shot = by_id[s]
            shot["clipFrom"] = round(pos, 2)
            if rate < 1:
                shot["rate"] = rate
            pos += (durations[s] + SLACK) * rate + SEG_GAP + extra
        report.append(f"{key:13} px{pid:<7} {dur:>3}s · {len(used)} đoạn{'' if rate == 1 else f' · rate {rate}'}")

    for shot in shots:
        for source in shot.get("sourceIds", []):
            if source not in sources:
                problems.append(f"{shot['id']}: nguồn '{source}' chưa có trong sources.md")
    for i in range(1, len(shots)):
        g0, g1 = shots[i - 1].get("graphic"), shots[i].get("graphic")
        if g0 == g1 and g0 in PROFILE["budget"]["noConsecutive"]:
            problems.append(f"{shots[i - 1]['id']} → {shots[i]['id']}: hai {g0} liền nhau")
    if problems:
        raise SystemExit("✖ " + "\n✖ ".join(problems))

    for key, row in commons_plan.items():
        previous = previous_commons.get(key, {})
        row["titles"] = previous.get("titles", [])
        if "search" in previous:
            row["search"] = previous["search"]
        if (ROOT / assets[key]["file"]).is_file() and key in credits:
            record = credits[key]
            assets[key].update(status="ready", credit=f"{record['credit']} · {record['license']}")

    manifest = {
        "schemaVersion": "v1", "episodeId": SLUG, "title": title,
        "channelId": "weltkompass", "styleVersion": "v2", "language": "de-DE", "format": "landscape", "fps": 30,
        "introMark": chapters[0],
        "budget": {"clipSegments": {"maxSegments": MAX_SEGMENTS}},
        "assets": assets, "sources": sources, "voice": voice, "shots": shots,
        "music": {"status": "none"}, "captions": {"mode": "none"},
    }
    dump(EP / "episode.json", manifest)
    dump(commons_file, list(commons_plan.values()))

    cat = {"broll": 0.0, "graphic": 0.0, "photo": 0.0}
    for s in shots:
        g = s.get("graphic")
        k = "photo" if g == "wk-photo-card" else "broll" if s["kind"] == "clip" or g == "wk-chapter" else "graphic"
        cat[k] += durations[s["id"]]
    total = sum(cat.values())
    words = sum(len(c["text"].split()) for c in voice)
    print(f"{SLUG}: {words} từ · {len(voice)} cue · {len(shots)} shot · ~{total / 60:.1f} phút (ước tính)")
    print("ngân sách ước tính: " + " · ".join(f"{k} {v / total * 100:.1f}%" for k, v in cat.items()))
    print(f"clip B-roll: {len(clip_use)} file · {sum(len(v) for v in clip_use.values())} shot dùng video")
    print("\n".join("  " + r for r in report))
    print(f"ảnh/tư liệu Commons: {len(commons_plan)}")


if __name__ == "__main__":
    main()
