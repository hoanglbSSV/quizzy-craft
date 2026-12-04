# ASR từng từ trên vocal stem của MV.
# Dùng: python labs/mv/tools/transcribe-vocal.py <vocal.mp3> <out.json> [model] [clips "s,e,s,e,..."] [prompt]
import json, sys, time
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "medium.en"
clips = [float(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 and sys.argv[4] else [0]
prompt = sys.argv[5] if len(sys.argv) > 5 else None
t0 = time.time()
m = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=4)
segs, info = m.transcribe(src, language="en", word_timestamps=True, beam_size=5,
                          condition_on_previous_text=False, vad_filter=False,
                          clip_timestamps=clips, initial_prompt=prompt)
words = []
for s in segs:
    for w in (s.words or []):
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
json.dump({"model": model_name, "duration": info.duration, "clips": clips, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(len(words), "words", round(time.time()-t0), "s")
