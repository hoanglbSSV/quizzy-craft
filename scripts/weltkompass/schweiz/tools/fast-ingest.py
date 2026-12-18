"""Parallel 1080p H.264 GOP-1s ingest for schweiz B-roll (compatible with broll.mjs)."""
import concurrent.futures
import json
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
EP = ROOT / "scripts/weltkompass/schweiz"
BROLL = ROOT / "images/documentary/schweiz/broll"
ORIG = BROLL / "_orig"
FFMPEG = os.environ.get("FFMPEG_PATH", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE_PATH", "ffprobe")
TAG = "wk-broll-v1"


def probe(path: Path):
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    if r.returncode != 0 or not r.stdout.strip():
        return None
    j = json.loads(r.stdout)
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), None)
    if not v:
        return None
    n, d = map(float, str(v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1").split("/"))
    fps = n / d if d else 30.0
    tag = (j.get("format", {}).get("tags") or {}).get("comment", "")
    return {"w": v["width"], "h": v["height"], "fps": fps, "tag": tag}


def process_one(name: str):
    dst = BROLL / name
    orig = ORIG / name
    # Recover if previous sequential run was interrupted mid-encode
    if orig.exists():
        info_dst = probe(dst) if dst.exists() else None
        if info_dst and info_dst["tag"] == TAG and info_dst["w"] == 1920 and info_dst["h"] == 1080:
            return f"skip {name} (already ok)"
        if dst.exists():
            dst.unlink()
    else:
        if not dst.exists():
            return f"missing {name}"
        info_dst = probe(dst)
        if info_dst and info_dst["tag"] == TAG and info_dst["w"] == 1920 and info_dst["h"] == 1080:
            return f"skip {name} (already ok)"
        ORIG.mkdir(parents=True, exist_ok=True)
        dst.rename(orig)

    info = probe(orig)
    if not info:
        return f"err {name} unreadable"
    fps = info["fps"] / 2.0 if info["fps"] >= 47 else info["fps"]
    vf = f"scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1"
    if info["fps"] >= 47:
        vf += f",fps={fps:.3f}"
    g = max(1, round(fps or 30))
    tmp = BROLL / f".tmp-{name}"
    cmd = [
        FFMPEG, "-y", "-loglevel", "error", "-threads", "2", "-i", str(orig),
        "-map", "0:v:0", "-vf", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
        "-pix_fmt", "yuv420p", "-g", str(g), "-keyint_min", str(g), "-sc_threshold", "0",
        "-an", "-movflags", "+faststart", "-metadata", f"comment={TAG}", str(tmp),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        return f"err {name}: {r.stderr.splitlines()[0] if r.stderr else r.returncode}"
    tmp.replace(dst)
    return f"ok {name}"


def main():
    manifest = json.loads((EP / "episode.json").read_text(encoding="utf-8"))
    files = sorted({Path(a["file"]).name for a in manifest["assets"].values() if a.get("broll")})
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        for res in ex.map(process_one, files):
            done += 1
            if not res.startswith("skip"):
                print(f"[{done}/{len(files)}] {res}", flush=True)
    print(f"Done {done}/{len(files)}", flush=True)


if __name__ == "__main__":
    main()
