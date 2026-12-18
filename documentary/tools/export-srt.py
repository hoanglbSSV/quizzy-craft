"""Xuất phụ đề .srt của một tập documentary (lời bình + thời gian từng từ của whisper).

Dùng (từ gốc repo, sau khi đã `doc.mjs compile`):
  python documentary/tools/export-srt.py <thư mục tập> [--max-chars 84] [--max-dur 6] [--out file.srt]
  vd: python documentary/tools/export-srt.py scripts/weltkompass/iceland-45-fakten-v2

Nguồn: episode.json (lời), words.json (mặc định cùng thư mục tập) và out/documentary/<id>/<id>.js (mốc cue thoại và delay).
Văn bản hiển thị lấy từ lời bình gốc (đúng chính tả, dấu câu); thời gian chia theo vị trí ký tự trong các từ whisper của cue đó.
Mỗi dòng phụ đề ≤ max-chars ký tự (xuống 2 dòng nếu >42), ngắt ở cuối câu / dấu phẩy, không dài quá max-dur giây.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def ts(t):
    t = max(0.0, t)
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def letters(s):
    return len(re.sub(r"[^\w]", "", s, flags=re.UNICODE)) or 1


def wrap2(text, width=42):
    if len(text) <= width:
        return text
    mid, best = len(text) / 2, None
    for m in re.finditer(r" ", text):
        if best is None or abs(m.start() - mid) < abs(best - mid):
            best = m.start()
    return text[:best] + "\n" + text[best + 1:] if best else text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode_dir")
    ap.add_argument("--max-chars", type=int, default=84)
    ap.add_argument("--max-dur", type=float, default=6.0)
    ap.add_argument("--out")
    a = ap.parse_args()

    episode_dir = ROOT / a.episode_dir
    man = json.loads((episode_dir / "episode.json").read_text(encoding="utf8"))
    eid = man["episodeId"]
    data_js = ROOT / "out" / "documentary" / eid / f"{eid}.js"
    if not data_js.exists():
        sys.exit(f"Chưa có {data_js.relative_to(ROOT)} – chạy doc.mjs compile trước.")
    txt = data_js.read_text(encoding="utf8")
    Q = json.loads(txt[txt.index("{"): txt.rindex("}") + 1])
    words_path = ROOT / man["words"] if "words" in man else episode_dir / "words.json"
    words = json.loads(words_path.read_text(encoding="utf8"))

    cue_start = {cue["id"]: cue["start"] for cue in Q["doc"]["cues"]}
    delay = {v["scene"]: v.get("delay", 0) for v in Q["audio"]["voice"]}
    text_of = {v["id"]: v["text"] for v in man["voice"]}

    entries = []
    for v in man["voice"]:
        cid = v["id"]
        if cid not in cue_start or not words.get(cid, {}).get("words"):
            print(f"! bỏ qua {cid}: thiếu mốc hoặc words", file=sys.stderr)
            continue
        t0 = cue_start[cid] + delay.get(cid, 0)
        ww = words[cid]["words"]
        tot = sum(letters(x["w"]) for x in ww)
        end_audio = ww[-1]["e"]
        # mốc thời gian (giây trong file thoại) tại phần trăm ký tự p ∈ [0,1]
        cum, marks = 0, []
        for x in ww:
            n = letters(x["w"])
            marks.append((cum / tot, (cum + n) / tot, x["s"], x["e"]))
            cum += n

        def at(p):
            for p0, p1, s, e in marks:
                if p <= p1:
                    return s + (e - s) * ((p - p0) / (p1 - p0) if p1 > p0 else 0)
            return end_audio

        toks = text_of[cid].split()
        ttot = sum(letters(k) for k in toks)
        pos, tl = 0, []
        for k in toks:
            n = letters(k)
            tl.append((k, at(pos / ttot), at((pos + n) / ttot)))
            pos += n

        cur = []

        def flush():
            if cur:
                entries.append((t0 + cur[0][1], t0 + cur[-1][2], " ".join(k for k, _, _ in cur)))
                cur.clear()

        for k, s, e in tl:
            joined = len(" ".join([c[0] for c in cur] + [k]))
            if cur and (joined > a.max_chars or e - cur[0][1] > a.max_dur):
                flush()
            cur.append((k, s, e))
            if re.search(r"[.!?…]$", k) or (re.search(r"[,;:]$", k) and len(" ".join(c[0] for c in cur)) > a.max_chars * 0.6):
                flush()
        flush()

    # gộp dòng quá ngắn (<0.8 s) vào dòng liền trước nếu sát nhau và vẫn gọn
    merged = []
    for s_, e_, t_ in entries:
        if merged and e_ - s_ < 0.8 and s_ - merged[-1][1] < 0.4 and len(merged[-1][2]) + 1 + len(t_) <= a.max_chars * 1.25:
            merged[-1] = (merged[-1][0], e_, merged[-1][2] + " " + t_)
        else:
            merged.append((s_, e_, t_))
    entries = merged

    # đảm bảo không chồng nhau, mỗi dòng hiển thị ≥ 0.9 s nếu còn chỗ
    out = []
    for i, (s, e, t) in enumerate(entries):
        nxt = entries[i + 1][0] if i + 1 < len(entries) else e + 1
        e = max(e, min(s + 0.9, nxt - 0.04))
        e = min(e, nxt - 0.04) if nxt > s else e
        out.append((s, e, t))

    dst = Path(a.out) if a.out else ROOT / "out" / "documentary" / eid / f"{eid}.de.srt"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text("\n".join(f"{i + 1}\n{ts(s)} --> {ts(e)}\n{wrap2(t)}\n" for i, (s, e, t) in enumerate(out)), encoding="utf-8")
    print(f"✔ {dst}  ({len(out)} dòng phụ đề, {ts(out[-1][1])})")


if __name__ == "__main__":
    main()
