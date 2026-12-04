# Cắt vocal stem thành file theo shot: cửa sổ 10s cố định (cùng cửa sổ với clip hình).
# Mỗi shot: win_start (giây trên master), keep_from/keep_to (phần được giữ; ngoài đó = im lặng, fade 20ms).
# Dùng: python labs/mv/tools/cut-vocal-shots.py
import subprocess, wave, json, numpy as np
SRC = "labs/mv/MV_1/VIOLENT STORM MP3 [vocals].mp3"
OUT = "labs/mv/MV_1/vocal"
SR, DUR, FADE = 48000, 10.0, 0.020
SHOTS = {
  "S05": dict(win_start=27.15,  keep_from=27.50,  keep_to=32.15),   # Violent storm -> ...in the distance (câu "Once more" bắt đầu ~32.34 thuộc S06)
  "S08": dict(win_start=133.75, keep_from=134.15, keep_to=None),    # Rumble's getting louder -> ...closing in (đuôi ngân giữ nguyên)
  "S14": dict(win_start=185.20, keep_from=185.50, keep_to=None),    # Have mercy cuối + đuôi (cửa sổ kết thúc đúng cuối file)
}
raw = subprocess.run(["ffmpeg","-v","error","-i",SRC,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
import os; os.makedirs(OUT+"/alt_raw", exist_ok=True)
def write(path, a):
    a = np.clip(a, -1, 1); pcm = (a*32767).round().astype("<i2")
    with wave.open(path,"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
report = {}
for sid, c in SHOTS.items():
    n = int(DUR*SR); s0 = int(round(c["win_start"]*SR))
    seg = np.zeros((n,2), np.float32); part = x[s0:s0+n]; seg[:len(part)] = part
    write(f"{OUT}/alt_raw/{sid}_vocal_raw.wav", seg)
    g = np.ones(n, np.float32); f = int(FADE*SR)
    a = int(round((c["keep_from"]-c["win_start"])*SR)); g[:a] = 0; g[a:a+f] = np.linspace(0,1,f)
    if c["keep_to"] is not None:
        b = int(round((c["keep_to"]-c["win_start"])*SR)); g[b:] = 0; g[b-f:b] = np.minimum(g[b-f:b], np.linspace(1,0,f))
    write(f"{OUT}/{sid}_vocal.wav", seg*g[:,None])
    report[sid] = dict(c, win_end=round(c["win_start"]+DUR,3), padded_silence_s=round(max(0, c["win_start"]+DUR-len(x)/SR),3))
json.dump(report, open(OUT+"/cut-report.json","w"), indent=2)
print(json.dumps(report, indent=2))
