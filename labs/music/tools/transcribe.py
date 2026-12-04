# Nhận dạng lời hát bằng faster-whisper (CPU) -> labs/music/data/violent-storm/whisper-words.json
# Dùng: python labs/music/tools/transcribe.py [model]   (model mặc định: small.en)
import json, sys, time
from faster_whisper import WhisperModel
model_name = sys.argv[1] if len(sys.argv) > 1 else "small.en"
src = "source/video music/VIOLENT STORM MP3.mp3"
prompt = open("source/video music/lyrics-display.txt", encoding="utf-8").read().replace("[", "").replace("]", "")
t0 = time.time()
m = WhisperModel(model_name, device="cpu", compute_type="int8")
segs, info = m.transcribe(src, language="en", word_timestamps=True, beam_size=5,
                          condition_on_previous_text=False, initial_prompt=prompt[:600], vad_filter=False)
words = []
for s in segs:
    for w in (s.words or []):
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
json.dump({"model": model_name, "duration": info.duration, "words": words}, open(f"labs/music/data/violent-storm/whisper-words.{model_name}.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"{len(words)} từ, {time.time()-t0:.0f}s")
