"""Format the production voice list after doc.mjs lists."""
import json
import re
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
CHAPTERS = [
    ("v001", "Swakopmund: Swa-kop-mund · Namib: Na-mihb"),
    ("v007", "Conception Bay: Kon-sep-schen Bäi · Benguela: Ben-gé-la · Welwitschia: Wel-wit-schi-a"),
    ("v024", "Windhoek: Wind-huk · lekker: LEK-ker · Bakkie: BAK-ki · Ovaherero: O-wa-he-re-ro · Nama: Na-ma · Omaheke: O-ma-he-ke"),
    ("v041", "Lewala: Le-wa-la · Kolmanskop: Kol-mans-kop · Oranje: O-ran-je"),
    ("v058", "Sossusvlei: Sos-sus-flai · Deadvlei: Dedd-flai · Tsauchab: Tsau-chab"),
    ("v075", "NamibRand: Na-mihb-Rand · Conservancies: Kon-sör-wen-sies · Hyphen: Hai-fen · Tsau //Khaeb: Klicklaut vor Khaeb, Referenz anhören"),
    ("v092", "Swakopmund: Swa-kop-mund · Kolmannskuppe: Kol-manns-kup-pe"),
]

episode = json.loads((EP / "episode.json").read_text(encoding="utf-8"))
script = (EP / "script.md").read_text(encoding="utf-8")
headings = re.findall(r"^## (.+)$", script, re.M)
chapter_by_cue = {key: (heading, pronunciation)
                  for (key, pronunciation), heading in zip(CHAPTERS, headings, strict=True)}

voice = episode["voice"]
script_voice = dict(re.findall(r"^### (v\d{3})\n([^\n]+)", script, re.M))
if {cue["id"]: cue["text"] for cue in voice} != script_voice:
    raise ValueError("Voice list must use the current German script")

profile = json.loads((EP.parent / "voice.json").read_text(encoding="utf-8"))
timing_path = EP / "voice-timing.json"
timing = json.loads(timing_path.read_text(encoding="utf-8")) if timing_path.exists() else {}
recorded = all(cue["status"] == "ready" and cue["id"] in timing for cue in voice)
seconds = sum(timing[cue["id"]] if recorded else cue["estimatedSeconds"] for cue in voice)
duration_note = "lời đọc đã thu" if recorded else "lời đọc ước tính"
lines = [
    "# Danh sách thoại · Namibia",
    "",
    f'**Giọng:** {profile["name"]} · `{profile["voice_id"]}` · `{profile["model_id"]}` · de-DE.',
    f"**Thời lượng:** {seconds / 60:.1f} phút {duration_note}, cộng khoảng nghỉ và phần kết trong timeline.",
    "",
    "Chỉ dán nội dung trong từng khối văn bản vào ElevenLabs. Gợi ý phát âm là phiên âm gần đúng. "
    "Lưu mỗi đoạn thành WAV theo tên file bên dưới trong `audio/documentary/namibia/`.",
    "",
    "Sau khi sinh lại manifest và chạy `doc.mjs lists`, chạy tiếp "
    "`python scripts/weltkompass/namibia/tools/format-voice-list.py` để khôi phục bố cục theo chương.",
]
for cue in voice:
    if cue["id"] in chapter_by_cue:
        heading, pronunciation = chapter_by_cue[cue["id"]]
        lines.extend(["", f"## {heading}", "", f"**Phát âm gần đúng** · {pronunciation}"])
    lines.extend(["", f'### {Path(cue["file"]).name}', "", "```text", cue["text"], "```"])
(EP / "voice-list.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"{len(voice)} WAV cues verified against script.md")

