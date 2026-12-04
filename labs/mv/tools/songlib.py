# Thư viện đo âm thanh thuần numpy (repo không có librosa/scipy). Dùng cho labs/mv/tools/analyze-song.py
import subprocess, numpy as np

SR = 22050


def decode(path, sr=SR, mono=True):
    """ffmpeg -> float32 mono @sr"""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1" if mono else "2", "-ar", str(sr), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def stft_mag(y, n_fft=2048, hop=512):
    """|STFT| (frames x bins), cửa sổ Hann, căn giữa khung (đệm phản xạ)"""
    pad = n_fft // 2
    yp = np.pad(y, (pad, pad), mode="reflect")
    n = 1 + (len(yp) - n_fft) // hop
    win = np.hanning(n_fft + 1)[:-1].astype(np.float32)
    idx = np.arange(n_fft)[None, :] + hop * np.arange(n)[:, None]
    out = np.empty((n, n_fft // 2 + 1), np.float32)
    for a in range(0, n, 2000):  # theo lô để đỡ tốn RAM
        out[a:a + 2000] = np.abs(np.fft.rfft(yp[idx[a:a + 2000]] * win, axis=1))
    return out


def mel_filter(sr, n_fft, n_mels=64, fmin=30, fmax=None):
    fmax = fmax or sr / 2
    hz2mel = lambda f: 2595 * np.log10(1 + f / 700)
    mel2hz = lambda m: 700 * (10 ** (m / 2595) - 1)
    pts = mel2hz(np.linspace(hz2mel(fmin), hz2mel(fmax), n_mels + 2))
    bins = np.fft.rfftfreq(n_fft, 1 / sr)
    fb = np.zeros((n_mels, len(bins)), np.float32)
    for i in range(n_mels):
        lo, c, hi = pts[i], pts[i + 1], pts[i + 2]
        up = (bins - lo) / (c - lo); dn = (hi - bins) / (hi - c)
        fb[i] = np.maximum(0, np.minimum(up, dn))
    return fb


def rms_db(y, sr, win_s=0.05, hop_s=0.01):
    """RMS (dBFS) theo cửa sổ trượt, tính bằng tổng tích luỹ (ít tốn RAM)"""
    w, h = int(win_s * sr), int(hop_s * sr)
    c = np.concatenate(([0.0], np.cumsum(y.astype(np.float64) ** 2)))
    n = 1 + max(0, (len(y) - w)) // h
    a = np.arange(n) * h
    r = np.sqrt((c[a + w] - c[a]) / w + 1e-12)
    return 20 * np.log10(r + 1e-9), hop_s


def yin(y, sr, fmin=70, fmax=900, frame=2048, hop=256, thresh=0.15):
    """YIN (de Cheveigné 2002) bằng FFT. Trả (f0 Hz hoặc 0, độ_tin_cậy = 1 - d'(tau), rms)"""
    tmax = int(sr / fmin); tmin = max(2, int(sr / fmax))
    n = 1 + (len(y) - frame) // hop
    f0 = np.zeros(n, np.float32); conf = np.zeros(n, np.float32); rms = np.zeros(n, np.float32)
    W = frame // 2
    for i in range(n):
        x = y[i * hop:i * hop + frame].astype(np.float64)
        rms[i] = np.sqrt((x ** 2).mean())
        if rms[i] < 1e-4:
            continue
        a = x[:W]
        # d(tau) = sum_j (x[j]-x[j+tau])^2 qua tự tương quan FFT
        cs = np.concatenate(([0], np.cumsum(x ** 2)))
        nfft = 1 << (int(np.ceil(np.log2(frame + W))))
        fa = np.fft.rfft(a, nfft); fx = np.fft.rfft(x, nfft)
        cc = np.fft.irfft(np.conj(fa) * fx, nfft)[:tmax + 1]
        taus = np.arange(tmax + 1)
        d = (cs[W] - cs[0]) + (cs[W + taus] - cs[taus]) - 2 * cc
        d[0] = 0
        cm = np.cumsum(d[1:]); dn = np.ones_like(d)
        dn[1:] = d[1:] * np.arange(1, tmax + 1) / np.maximum(cm, 1e-12)
        # tau đầu tiên dưới ngưỡng và là cực tiểu cục bộ
        cand = np.where(dn[tmin:tmax] < thresh)[0]
        if len(cand):
            t = cand[0] + tmin
            while t + 1 < tmax and dn[t + 1] < dn[t]:
                t += 1
        else:
            t = int(np.argmin(dn[tmin:tmax])) + tmin
        # nội suy parabol
        if 1 <= t < tmax - 1:
            s0, s1, s2 = dn[t - 1], dn[t], dn[t + 1]
            den = (s0 + s2 - 2 * s1)
            tt = t + (0.5 * (s0 - s2) / den if abs(den) > 1e-12 else 0)
        else:
            tt = t
        f0[i] = sr / tt; conf[i] = max(0.0, 1 - dn[t])
    return f0, conf, rms, hop / sr


NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def hz_to_midi(f): return 69 + 12 * np.log2(np.maximum(f, 1e-6) / 440.0)


def midi_name(m):
    m = int(round(m)); return f"{NOTE[m % 12]}{m // 12 - 1}"


# ---------------- Nhịp / phách ----------------
def onset_envelope(y, sr, n_fft=2048, hop=256, n_mels=64):
    S = stft_mag(y, n_fft, hop) ** 2
    M = np.log1p(10 * (S @ mel_filter(sr, n_fft, n_mels).T) / n_fft)
    d = np.maximum(0, np.diff(M, axis=0, prepend=M[:1])).mean(1)
    d = d - np.convolve(d, np.ones(43) / 43, mode="same") * 0  # giữ nguyên, chuẩn hoá bên dưới
    return d / (d.std() + 1e-9), sr / hop


def autocorr(x, maxlag):
    x = x - x.mean()
    n = len(x); nfft = 1 << int(np.ceil(np.log2(2 * n)))
    f = np.fft.rfft(x, nfft)
    ac = np.fft.irfft(f * np.conj(f), nfft)[:maxlag]
    return ac / (ac[0] + 1e-12)


def tempo_candidates(env, fps, bpm_lo=50, bpm_hi=200, prior_bpm=120, prior_sigma=0.8):
    """Trả danh sách (bpm, độ mạnh chuẩn hoá) từ tự tương quan toàn bài có prior log-chuẩn"""
    ac = autocorr(env, int(fps * 60 / bpm_lo) + 2)
    lags = np.arange(1, len(ac))
    bpm = 60 * fps / lags
    ok = (bpm >= bpm_lo) & (bpm <= bpm_hi)
    # nội suy parabol quanh cực đại cục bộ
    peaks = []
    for L in lags[ok][1:-1]:
        if ac[L] > ac[L - 1] and ac[L] >= ac[L + 1] and ac[L] > 0:
            den = ac[L - 1] + ac[L + 1] - 2 * ac[L]
            dl = 0.5 * (ac[L - 1] - ac[L + 1]) / den if abs(den) > 1e-12 else 0
            b = 60 * fps / (L + dl)
            w = np.exp(-0.5 * (np.log2(b / prior_bpm) / prior_sigma) ** 2)
            peaks.append((float(b), float(ac[L]), float(ac[L] * w)))
    peaks.sort(key=lambda p: -p[2])
    return peaks


def beat_track(env, fps, bpm, tightness=100):
    """Ellis (2007) DP beat tracker. Trả mảng chỉ số khung của phách"""
    period = 60 * fps / bpm
    e = env / (env.std() + 1e-9)
    # làm mượt cục bộ như librosa
    k = np.exp(-0.5 * (np.arange(-int(period), int(period) + 1) / (period / 32)) ** 2)
    loc = np.convolve(e, k, mode="same")
    n = len(loc)
    score = loc.copy(); prev = -np.ones(n, int)
    lo, hi = int(round(period / 2)), int(round(period * 2))
    for i in range(n):
        a = i - hi; b = i - lo
        if b < 0: continue
        a = max(a, 0)
        js = np.arange(a, b + 1)
        pen = -tightness * (np.log((i - js) / period)) ** 2
        cand = score[js] + pen
        j = int(np.argmax(cand))
        if cand[j] > 0:
            score[i] = loc[i] + cand[j]; prev[i] = js[j]
    # bắt đầu lùi từ cực đại cục bộ cuối cùng đủ lớn
    last = np.where((score[1:-1] > score[:-2]) & (score[1:-1] >= score[2:]))[0] + 1
    thr = 0.5 * np.median(score[last])
    last = last[score[last] >= thr]
    i = int(last[-1]); beats = [i]
    while prev[i] >= 0:
        i = prev[i]; beats.append(i)
    return np.array(beats[::-1])


# ---------------- Chroma / thang âm ----------------
KS_MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
KS_MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def chroma(y, sr, n_fft=8192, hop=2048, tuning_search=True):
    """Chroma 12 lớp từ STFT dài (đủ phân giải bass). Trả (frames x 12), tuning_cents"""
    S = stft_mag(y, n_fft, hop) ** 2
    f = np.fft.rfftfreq(n_fft, 1 / sr)
    ok = (f >= 55) & (f <= 2000)
    f = f[ok]; S = S[:, ok]
    def fold(tun):
        m = 69 + 12 * np.log2(f / (440.0 * 2 ** (tun / 1200)))
        pc = np.mod(np.round(m), 12).astype(int)
        w = np.exp(-0.5 * ((m - np.round(m)) / 0.25) ** 2)  # chỉ lấy bin gần tâm nốt
        C = np.zeros((S.shape[0], 12))
        for k in range(12):
            C[:, k] = (S[:, pc == k] * w[pc == k]).sum(1)
        return C
    best, tun_best = None, 0
    if tuning_search:
        for tun in range(-50, 51, 10):
            C = fold(tun); sc = (C.sum(0) ** 2).sum() / (C.sum(0).sum() ** 2)  # càng nhọn càng đúng
            if best is None or sc > best: best, tun_best = sc, tun
    C = fold(tun_best)
    C = np.sqrt(C)  # nén
    C = C / (C.sum(1, keepdims=True) + 1e-9)
    return C, tun_best


def key_scores(chroma_vec):
    """24 tương quan Pearson với profile Krumhansl-Schmuckler. Trả list (tên, r) giảm dần"""
    out = []
    for k in range(12):
        for name, prof in (("major", KS_MAJ), ("minor", KS_MIN)):
            r = np.corrcoef(chroma_vec, np.roll(prof, k))[0, 1]
            out.append((f"{NOTE[k]} {name}", float(r)))
    out.sort(key=lambda t: -t[1])
    return out
