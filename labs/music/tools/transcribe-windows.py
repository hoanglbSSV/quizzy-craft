# Nhận dạng lại chỉ một vài cửa sổ thời gian (để lấp chỗ trống của lần chạy toàn bài).
# Dùng: python labs/music/tools/transcribe-windows.py <model> <s1,e1,s2,e2,...> <ra.json>
import json, sys
from faster_whisper import WhisperModel
model, clips, out = sys.argv[1], sys.argv[2], sys.argv[3]
prompt = open("source/video music/lyrics-display.txt", encoding="utf-8").read().replace("[", "").replace("]", "")
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, _ = m.transcribe("source/video music/VIOLENT STORM MP3.mp3", language="en", word_timestamps=True, beam_size=5,
                       condition_on_previous_text=False, initial_prompt=prompt[:600], clip_timestamps=clips, no_speech_threshold=0.9, log_prob_threshold=-2.0)
words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)} for s in segs for w in (s.words or [])]
json.dump({"model": model, "clips": clips, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(len(words), "từ")
