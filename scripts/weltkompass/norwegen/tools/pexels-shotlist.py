"""Keep only the entries that still need an MP4 from the repo-generated shotlist."""
from pathlib import Path
import json
import re

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]

manifest = json.loads((EP / "episode.json").read_text(encoding="utf-8"))
broll = [asset for asset in manifest["assets"].values() if asset.get("broll")]
missing = {asset["file"] for asset in broll if not (ROOT / asset["file"]).is_file()}
canonical = (EP / "broll-shotlist.md").read_text(encoding="utf-8")
sections = re.split(r"(?m)(?=^### )", canonical)[1:]
selected = {}
for section in sections:
    heading = section.split("\n", 1)[0]
    file = re.search(r"`([^`]+\.mp4)`", heading)
    if file and file[1] in missing:
        selected[file[1]] = section.rstrip()
if selected.keys() != missing:
    raise ValueError("Run doc.mjs lists against the current episode.json first")

copy = [
    "# B-roll còn thiếu · WeltKompass 02 Norwegen",
    f"**{len(selected)} clip cần tải.** Tải bản ngang **1920 × 1080** trên Pexels.",
    "Tên đường dẫn là tên đích tính từ gốc repo. Clip có nhiều mã shot cần một cảnh quay liền và dài đủ mọi đoạn.",
    "Ghi URL nguồn vào `images/documentary/norwegen/broll/sources.txt` theo cặp tên file và URL.",
    "Sinh từ danh sách chuẩn của repo. Sau khi bổ sung clip, chạy lại `doc.mjs lists` rồi chạy công cụ này để cập nhật.",
]
(EP / "pexels-shotlist.md").write_text("\n\n".join(copy + list(selected.values())) + "\n", encoding="utf-8")
print(f"{len(selected)} missing clips in pexels-shotlist.md")
