"""Local QR detection, motion tracking and soft blur for this source video.

Run with the virtual environment documented in README.md. No cloud API is used.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import time

import cv2
import numpy as np


def write_json(path, value):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")


def scan(args):
    cv2.setNumThreads(4)
    capture = cv2.VideoCapture(str(args.input))
    if not capture.isOpened():
        raise RuntimeError(f"Cannot open {args.input}")
    fps = capture.get(cv2.CAP_PROP_FPS)
    total = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    detector = cv2.QRCodeDetector()
    records = []
    started = time.monotonic()
    previous = None
    for index in range(total):
        ok, frame = capture.read()
        if not ok:
            raise RuntimeError(f"Frame {index}/{total} could not be read")
        if index % args.every:
            continue
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        tiny = cv2.resize(gray, (160, 90))
        change = 0 if previous is None else float(np.mean(cv2.absdiff(tiny, previous)))
        previous = tiny
        found, points = detector.detectMulti(gray)
        if not found:
            found, points = detector.detect(gray)
        quads = []
        if found:
            for quad in points:
                if abs(cv2.contourArea(quad)) > 80:
                    quads.append(np.round(quad, 2).tolist())
        records.append({"frame": index, "time": round(index / fps, 3), "change": round(change, 2), "quads": quads})
        if index % int(fps * 5) == 0:
            print(f"scan {index/fps:5.1f}/{total/fps:.2f}s, {sum(len(r['quads']) for r in records)} detections, {time.monotonic()-started:.1f}s elapsed", flush=True)
    capture.release()
    write_json(args.output, {"input": str(args.input), "fps": fps, "frames": total, "width": frame.shape[1], "height": frame.shape[0], "records": records})
    print(f"Saved {args.output}", flush=True)


def flow_step(before, after, quad):
    """Estimate local rotation/scale/translation with forward-backward LK checks."""
    height, width = before.shape
    center = quad.mean(axis=0)
    region = np.zeros_like(before)
    expanded = center + (quad - center) * 1.5
    cv2.fillConvexPoly(region, np.round(expanded).astype(np.int32), 255)
    points = cv2.goodFeaturesToTrack(before, 160, 0.006, 3, mask=region, blockSize=5)
    if points is None or len(points) < 5:
        return quad.copy(), False
    moved, status, _ = cv2.calcOpticalFlowPyrLK(before, after, points, None, winSize=(25, 25), maxLevel=3)
    if moved is None:
        return quad.copy(), False
    back, back_status, _ = cv2.calcOpticalFlowPyrLK(after, before, moved, None, winSize=(25, 25), maxLevel=3)
    good = (status.ravel() == 1) & (back_status.ravel() == 1) & (np.linalg.norm(back - points, axis=2).ravel() < 1.5)
    if good.sum() < 5:
        return quad.copy(), False
    affine, inliers = cv2.estimateAffinePartial2D(points[good], moved[good], method=cv2.RANSAC, ransacReprojThreshold=2.5)
    if affine is None or inliers.sum() < 4:
        return quad.copy(), False
    scale = float(np.linalg.norm(affine[:, 0]))
    result = cv2.transform(quad[None], affine)[0]
    shift = float(np.linalg.norm(result.mean(axis=0) - center))
    if not (0.87 < scale < 1.15) or shift > width * .1 or not np.isfinite(result).all():
        return quad.copy(), False
    return result, True


def track(args):
    cv2.setNumThreads(4)
    config = json.loads(args.config.read_text(encoding="utf-8"))
    cap = cv2.VideoCapture(str(args.input))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open {args.input}")
    fps = cap.get(cv2.CAP_PROP_FPS)
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width, height = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    scale = np.array([width / config["referenceWidth"], height / config["referenceHeight"]], np.float32)
    frames = [[] for _ in range(total)]
    summaries = []
    for item in config["tracks"]:
        first = max(0, round(item["start"] * fps))
        last = min(total - 1, round(item["end"] * fps) - 1)
        if last < first:
            raise ValueError(f"Invalid interval {item['id']}")
        keys = sorted((round(k["time"] * fps), np.asarray(k["quad"], np.float32) * scale) for k in item["keys"])
        if len(set(i for i, _ in keys)) != len(keys):
            raise ValueError(f"Duplicate keyframe in {item['id']}")
        if keys[0][0] < first or keys[-1][0] > last:
            raise ValueError(f"Keyframe outside interval {item['id']}")
        cap.set(cv2.CAP_PROP_POS_FRAMES, first)
        gray = []
        for index in range(first, last + 1):
            ok, frame = cap.read()
            if not ok:
                raise RuntimeError(f"Cannot read frame {index}")
            gray.append(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY))
        paths = {}
        failures = 0
        mode = item.get("mode", "flow")
        # Independent forward/backward runs meet at the user-reviewed anchor frames.
        for (left, left_quad), (right, right_quad) in zip(keys, keys[1:]):
            if mode == "interpolate":
                for index in range(left, right + 1):
                    alpha = (index - left) / (right - left)
                    paths[index] = left_quad * (1 - alpha) + right_quad * alpha
                continue
            forward = {left: left_quad}
            backward = {right: right_quad}
            for index in range(left + 1, right + 1):
                forward[index], ok = flow_step(gray[index-first-1], gray[index-first], forward[index-1])
                failures += not ok
            for index in range(right - 1, left - 1, -1):
                backward[index], ok = flow_step(gray[index-first+1], gray[index-first], backward[index+1])
                failures += not ok
            for index in range(left, right + 1):
                alpha = (index - left) / (right - left)
                paths[index] = forward[index] * (1 - alpha) + backward[index] * alpha
        paths.update({index: quad for index, quad in keys})
        for direction, anchor, bound in [(-1, keys[0], first), (1, keys[-1], last)]:
            anchor_index, current = anchor
            for index in range(anchor_index + direction, bound + direction, direction):
                if mode == "interpolate":
                    paths[index] = current.copy()
                else:
                    current, ok = flow_step(gray[index-first-direction], gray[index-first], current)
                    failures += not ok
                    paths[index] = current.copy()
        for index in range(first, last + 1):
            quad = paths[index]
            area = abs(cv2.contourArea(quad))
            if not np.isfinite(quad).all() or area < 4 or area > width * height * .3:
                raise RuntimeError(f"Invalid tracking polygon: {item['id']}, frame {index}")
            frames[index].append({"id": item["id"], "quad": np.round(quad, 2).tolist(), "padding": item.get("padding", .14)})
        summaries.append({"id": item["id"], "first": first, "last": last, "mode": mode, "flowFailures": int(failures)})
        print(f"tracked {item['id']}: {first/fps:.2f}-{(last+1)/fps:.2f}s, {len(keys)} anchors, {failures} low-confidence flow steps", flush=True)
    cap.release()
    write_json(args.output, {"input": str(args.input), "fps": fps, "width": width, "height": height, "totalFrames": total,
                             "tracks": summaries, "frames": frames,
                             "protectedOverlays": config.get("protectedOverlays", [])})
    print(f"Saved {args.output}", flush=True)


def frame_mask(objects, width, height, feather=2.5):
    mask = np.zeros((height, width), np.uint8)
    for obj in objects:
        quad = np.asarray(obj["quad"], np.float32)
        center = quad.mean(axis=0)
        padded = center + (quad - center) * (1 + obj["padding"])
        cv2.fillConvexPoly(mask, np.round(padded).astype(np.int32), 255)
    if objects:
        mask = cv2.GaussianBlur(mask, (0, 0), feather)
    return mask


def mask_video(args):
    cv2.setNumThreads(4)
    if args.preview and not args.input:
        raise ValueError("--preview requires --input")
    if args.preview and args.preview.resolve() == args.input.resolve():
        raise ValueError("Preview must differ from original")
    data = json.loads(args.tracking.read_text(encoding="utf-8"))
    width, height, fps = data["width"], data["height"], data["fps"]
    writer = cv2.VideoWriter(str(args.output), cv2.VideoWriter_fourcc(*"FFV1"), fps, (width, height), False)
    if not writer.isOpened():
        raise RuntimeError("Cannot write FFV1 mask")
    cap = cv2.VideoCapture(str(args.input)) if args.preview else None
    preview = cv2.VideoWriter(str(args.preview), cv2.VideoWriter_fourcc(*"mp4v"), fps, (width, height)) if args.preview else None
    protections = []
    for item in data.get("protectedOverlays", []):
        protection = cv2.imread(item["mask"], cv2.IMREAD_GRAYSCALE)
        if protection is None or protection.shape != (height, width):
            raise ValueError(f"Invalid overlay protection mask: {item['mask']}")
        protections.append((round(item["start"] * fps), round(item["end"] * fps), protection))
    if preview and (not preview.isOpened() or not cap.isOpened()):
        raise RuntimeError("Cannot open preview input/output")
    try:
        for index, objects in enumerate(data["frames"]):
            mask = frame_mask(objects, width, height)
            for first, last, protection in protections:
                if first <= index < last:
                    mask = cv2.subtract(mask, protection)
            writer.write(mask)
            if preview:
                ok, frame = cap.read()
                if not ok:
                    raise RuntimeError(f"Preview frame {index} unavailable")
                if objects:
                    blur = cv2.GaussianBlur(frame, (0, 0), 24)
                    alpha = mask[:, :, None].astype(np.float32) / 255
                    frame = np.clip(frame * (1 - alpha) + blur * alpha, 0, 255).astype(np.uint8)
                preview.write(frame)
            if index % 250 == 0:
                print(f"mask {index}/{len(data['frames'])}", flush=True)
    finally:
        writer.release()
        if cap:
            cap.release()
            preview.release()


def render(args):
    if args.input.resolve() == args.output.resolve():
        raise ValueError("Output must differ from original")
    info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", str(args.input)], text=True))["streams"][0]
    width, height = info["width"], info["height"]
    # Filtering the low-resolution branch is inexpensive; the clean branch retains
    # full source resolution. Only pixels under the feathered mask are replaced.
    graph = (f"[0:v]split=2[clean][b];[b]scale=960:540:flags=area,gblur=sigma=18:steps=2,"
             f"scale={width}:{height}:flags=bilinear[soft];"
             f"[1:v]scale={width}:{height}:flags=bilinear,format=gray[m];"
             "[soft][m]alphamerge[patch];[clean][patch]overlay=0:0:format=yuv420[v]")
    seek = ["-ss", str(args.start)] if args.start else []
    command = ["ffmpeg", "-hide_banner", "-nostdin", "-n", "-stats_period", "5", *seek, "-i", str(args.input), *seek, "-i", str(args.mask),
               "-filter_complex_threads", "2", "-filter_complex", graph, "-map", "[v]", "-map", "0:a?",
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-threads", "4",
               "-c:a", "copy", "-map_metadata", "0", "-movflags", "+faststart", str(args.output)]
    if args.seconds:
        command[-1:-1] = ["-t", str(args.seconds)]
    print(subprocess.list2cmdline(command), flush=True)
    if args.log:
        with args.log.open("w", encoding="utf-8") as log:
            subprocess.run(command, check=True, stdout=log, stderr=subprocess.STDOUT)
    else:
        subprocess.run(command, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    scan_parser = commands.add_parser("scan")
    scan_parser.add_argument("input", type=Path)
    scan_parser.add_argument("output", type=Path)
    scan_parser.add_argument("--every", type=int, default=5)
    scan_parser.set_defaults(func=scan)
    track_parser = commands.add_parser("track")
    track_parser.add_argument("input", type=Path)
    track_parser.add_argument("config", type=Path)
    track_parser.add_argument("output", type=Path)
    track_parser.set_defaults(func=track)
    mask_parser = commands.add_parser("mask")
    mask_parser.add_argument("tracking", type=Path)
    mask_parser.add_argument("output", type=Path)
    mask_parser.add_argument("--input", type=Path)
    mask_parser.add_argument("--preview", type=Path)
    mask_parser.set_defaults(func=mask_video)
    render_parser = commands.add_parser("render")
    render_parser.add_argument("input", type=Path)
    render_parser.add_argument("mask", type=Path)
    render_parser.add_argument("output", type=Path)
    render_parser.add_argument("--seconds", type=float)
    render_parser.add_argument("--start", type=float, default=0)
    render_parser.add_argument("--log", type=Path)
    render_parser.set_defaults(func=render)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
