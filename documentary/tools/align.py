# Căn mốc từng từ cho file thoại bằng faster-whisper (CPU, int8). Gọi từ: node documentary/tools/doc.mjs align <episode.json>
# Dùng trực tiếp: python align.py <model> <language|auto> <jobs.json> <out.json>
#   jobs.json = [{"id": "v01", "file": "<đường dẫn tuyệt đối>", "text": "<lời đọc chuẩn>"}]
#   out.json  = {"v01": [{"w": "palabra", "s": 0.12, "e": 0.40}, ...]}
# Lời đọc chuẩn được đưa vào initial_prompt để nhận dạng sát chữ hơn; mốc thời gian vẫn lấy từ âm thanh thật.
import json, os, sys
from faster_whisper import WhisperModel

model_name, lang, jobs_path, out_path = sys.argv[1:5]
jobs = json.load(open(jobs_path, encoding="utf-8"))
model = WhisperModel(model_name, device="cpu", compute_type="int8")
out = {}
for j in jobs:
    segs, _ = model.transcribe(j["file"], language=None if lang == "auto" else lang, word_timestamps=True, beam_size=5,
                               condition_on_previous_text=False, initial_prompt=(None if os.environ.get("DOC_ALIGN_PROMPT") == "0" else (j.get("text") or "")[:800]), vad_filter=(os.environ.get("DOC_ALIGN_VAD") == "1"))
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in (s.words or []) if w.word.strip()]
    out[j["id"]] = words
    print(f'{j["id"]}: {len(words)} words', flush=True)
json.dump(out, open(out_path, "w", encoding="utf-8"), ensure_ascii=False)
