"""Phân tích nhạc nền: nhịp (BPM), pha beat, năng lượng theo giây, các điểm 'drop' / chuyển đoạn.
Dùng: python promo/mobiwifi/tools/analyze-music.py promo/mobiwifi/audio/music.mp3"""
import sys, subprocess, numpy as np
src = sys.argv[1]
sr = 22050
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32); dur = len(x)/sr
hop = 256; n = 1024
w = np.hanning(n)
frames = 1 + (len(x)-n)//hop
idx = np.arange(n)[None,:] + hop*np.arange(frames)[:,None]
S = np.abs(np.fft.rfft(x[idx]*w, axis=1))
fr = np.fft.rfftfreq(n, 1/sr)
# onset: spectral flux (log), nhấn vào dải thấp (kick)
L = np.log1p(S*10)
flux = np.maximum(0, np.diff(L, axis=0)); onset = flux[:, fr < 4000].sum(1); onset = np.r_[0, onset]
low = np.maximum(0, np.diff(L[:, fr < 150], axis=0)).sum(1); low = np.r_[0, low]
fps = sr/hop
def acf_bpm(o, lo=70, hi=180):
    o = o - o.mean(); c = np.correlate(o, o, 'full')[len(o)-1:]
    best = None
    for bpm in np.arange(lo, hi, .25):
        lag = fps*60/bpm; i = int(lag); f = lag - i
        v = c[i]*(1-f)+c[i+1]*f
        # cộng hài (nửa nhịp/ gấp đôi) để chọn ổn định
        lag2 = lag*2; j = int(lag2); v += .5*(c[j]*(1-(lag2-j))+c[j+1]*(lag2-j))
        if best is None or v > best[1]: best = (bpm, v)
    return best[0]
bpm = acf_bpm(onset[:int(fps*120)])
print(f'duration {dur:.2f}s  tempo ~ {bpm:.2f} BPM')
# pha beat: chọn offset cực đại tương quan với lưới
per = 60/bpm
t = np.arange(len(onset))/fps
best = None
for off in np.arange(0, per, .005):
    g = ((t-off)/per) % 1
    score = np.sum(low * np.exp(-((np.minimum(g,1-g))/.05)**2))
    if best is None or score > best[1]: best = (off, score)
off = best[0]
print(f'beat phase offset {off:.3f}s  (beat k at {off:.3f}+k*{per:.4f})')
# năng lượng (RMS) mỗi 0.5s
rms = np.sqrt(np.convolve(x**2, np.ones(sr//2)/(sr//2), 'same'))[::sr//2]
db = 20*np.log10(rms+1e-9)
print('\nRMS dB mỗi 2s (đoạn đầu 0–70s):')
print(' '.join(f'{i*2:>3}:{db[i*4]:.0f}' for i in range(0, 35)))
# phát hiện đoạn: so sánh năng lượng trung bình 4s liền kề
seg = 4*2
m = np.array([db[i:i+seg].mean() for i in range(0, len(db)-seg, seg)])
print('\nTrung bình 4s: ' + ' '.join(f'{i*4}s:{v:.0f}' for i, v in enumerate(m[:20])))
# vị trí bar (4 nhịp) mạnh: tổng onset thấp mỗi bar
bar = per*4
nb = int((dur-off)/bar)
barE = np.array([low[(t>=off+k*bar)&(t<off+(k+1)*bar)].sum() for k in range(nb)])
print(f'\nBar = {bar:.3f}s. Bar đầu vào (index:thời điểm:năng lượng kick) 40 bar đầu:')
print(' '.join(f'{k}:{off+k*bar:.1f}:{barE[k]:.0f}' for k in range(min(40, nb))))
# các điểm tăng năng lượng đột ngột (drop)
d = np.diff(m)
print('\nBước nhảy năng lượng lớn (mỗi 4s):', [(int((i+1)*4), round(float(v),1)) for i, v in enumerate(d) if abs(v) > 3])
