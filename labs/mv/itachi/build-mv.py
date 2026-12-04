#!/usr/bin/env python
"""
Dựng MV Itachi từ các short trong SOURCE/ + nhạc `intro orchestral.wav` (âm thanh gốc của short bị bỏ).
Chạy từ thư mục labs/mv/itachi:
    python build-mv.py --preview          # 960x540, nhanh, để duyệt nhịp cắt
    python build-mv.py                    # 1920x1080 24fps, CRF 17
    python build-mv.py --snap 49.3,111.8  # chụp khung tại các mốc (giây) từ bản preview/final đã có
Sửa KẾ HOẠCH ở bảng PLAN bên dưới (T = giây mà cảnh đó đã hiện đủ trên màn hình).
"""
import argparse, glob, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'SOURCE')
MUSIC = os.path.join(HERE, 'intro orchestral.wav')
OUT = os.path.join(HERE, 'out')
FPS = 24

# Nhịp nhạc (đo từ file): ô nhịp 1.9s (~126 BPM, 4 phách/ô); các cú đánh mạnh: 14.2 22.8 29.7 37.6 41.7 49.3(rất mạnh sau khoảng lặng 46-48.5)
# 56.9 64.5 79.6 | lưới 79.6+1.9n đến 119.4, đổi pha tại 120.3, lưới 120.3+1.9n đến 177.3 | 111.8 124.1 141.2 148.8 167.7 rất mạnh | outro êm từ ~178.
#
# PLAN: (T, clip, in, chuyển cảnh VÀO cảnh này, d(giây), zoom)  — chuyển cảnh KẾT THÚC đúng tại T (hạ cánh trên phách)
#   in  = giây trong clip nguồn tại điểm bắt đầu chuyển cảnh
#   zoom: 'push' (đẩy vào chậm) | 'pull' (kéo ra) | None
CUT = ('cut', 1 / FPS)
PLAN = [
    #  T      clip     in    trans            d     zoom
    (0.0,   '1',     0.0,  ('fadein', 1.2),  'push'),   # mở: bãi chiến trường, cậu bé Itachi
    (7.2,   '2',     0.0,  ('fade', 0.9),    'push'),   # ẵm em bé
    (14.2,  '3',     0.0,  ('fade', 0.6),    'push'),   # chạm trán em
    (21.9,  '4',     0.0,  ('fade', 0.5),    'push'),   # phòng tộc Uchiha, ANBU bước vào
    (29.7,  '5',     0.0,  CUT,              'push'),   # trao cuộn giấy (cú đánh 29.7)
    (37.5,  '6',     0.0,  ('fade', 0.5),    'push'),   # bờ sông cùng Shisui (cú đánh 37.6)
    (45.4,  '7',     0.0,  ('fadeblack', 0.3), None),   # mắt Sharingan trong khoảng lặng
    (49.3,  '8',     0.0,  ('fadewhite', 0.25), 'push'), # cú đánh 49.3: chớp trắng -> Danzo
    (56.9,  '9',     0.0,  ('fade', 0.3),    'push'),   # cha mẹ
    (64.5,  '10',    0.0,  ('fade', 0.5),    None),     # căn nhà tắt đèn
    (72.1,  '11',    0.0,  ('fade', 0.5),    'push'),   # Sasuke nhỏ đứng nhìn
    # ---- đoạn mạnh 79.6 -> 178 ----
    (79.6,  '12',    0.0,  CUT,              None),     # rời làng
    (83.4,  '13',    0.5,  CUT,              None),     # Akatsuki đi trong mưa
    (87.2,  '14',    3.2,  CUT,              None),     # quạ lao vào ống kính
    (91.0,  '15',    0.2,  CUT,              None),     # Sasuke bước vào điện
    (96.7,  '16A',   0.0,  ('dissolve', 0.2), None),
    (100.5, '16B',   0.2,  CUT,              None),     # lông quạ rơi
    (104.2, '17',    0.0,  ('dissolve', 0.3), None),    # Itachi hoá quạ (trống dồn 107-110)
    (111.8, '18A',   0.0,  ('fadewhite', 0.2), None),   # hai quả cầu lửa va nhau
    (115.6, '18B',   1.9,  CUT,              None),     # mắt đỏ
    (117.5, '18C',   1.5,  CUT,              None),
    (120.3, '18D',   1.5,  CUT,              None),
    (122.2, '18E',   0.5,  CUT,              None),     # rồng lửa
    (126.0, '18F',   2.0,  CUT,              None),
    (127.9, '18G',   0.8,  CUT,              None),     # sét
    (131.7, '18H',   0.5,  CUT,              None),     # nổ
    (135.5, '19A',   0.0,  ('fadewhite', 0.2), None),   # Susanoo
    (139.3, '19B',   0.8,  CUT,              None),
    (141.2, '19C',   2.0,  CUT,              None),
    (143.1, '19D',   0.0,  CUT,              None),
    (146.9, '19E',   1.0,  CUT,              None),
    (148.8, '20',    0.0,  ('dissolve', 0.3), None),    # cú đánh 148.8
    (152.6, '21',    0.0,  ('dissolve', 0.4), None),
    (154.4, '22',    0.0,  ('fade', 0.4),    'push'),   # chạm trán (khoảnh khắc dịu)
    (158.2, '23',    1.5,  CUT,              None),
    (160.1, '24A',   0.5,  CUT,              None),
    (162.0, '24B',   1.0,  CUT,              None),
    (163.9, '25',    0.0,  CUT,              None),
    (167.7, '26',    0.5,  ('dissolve', 0.3), 'push'),  # cú đánh 167.7 mạnh
    (171.5, '27',    0.0,  ('dissolve', 0.4), 'push'),
    # ---- outro êm ----
    (178.3, '29',    0.0,  ('fade', 0.6),    None),
    (185.5, '29_43b8f69e', 0.0,  ('fade', 1.0),    'push'),
    (192.7, '30',    0.0,  ('fade', 1.0),    'push'),
]
END = 199.92        # = độ dài nhạc
FADE_OUT = 1.4      # tắt dần hình cuối
WATERMARK = {'7', '15', '16A', '16B', '18A', '18B', '18C', '18D', '18E', '18F', '18G', '19B', '19C', '19D'}  # ngôi sao mờ góc phải dưới (1740,900)
ZOOM = 0.05
MAX_SPEED = 1.10


def find_clip(key):
    pats = [f'{key}.mp4', f'{key}_*.mp4']
    for p in pats:
        m = sorted(glob.glob(os.path.join(SRC, p)))
        if m:
            return m[0]
    raise SystemExit(f'Không thấy clip {key}')


def probe(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).decode()
    return float(out.strip())


def crop_box(path):
    """Cắt viền đen (letterbox) rồi cắt giữa về 16:9 -> (x,y,w,h) trên khung gốc 1920x1080"""
    o = subprocess.run(['ffmpeg', '-v', 'info', '-ss', '1', '-t', '2', '-i', path, '-vf', 'cropdetect=limit=24:round=2:reset=0', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    import re
    m = re.findall(r'crop=(\d+):(\d+):(\d+):(\d+)', o)
    w, h, x, y = map(int, m[-1]) if m else (1920, 1080, 0, 0)
    tw = int(round(h * 16 / 9 / 2)) * 2
    if tw < w:                      # còn dư ngang -> cắt giữa
        x += (w - tw) // 2
        w = tw
    return x, y, w, h


def build(preview):
    W, H = (960, 540) if preview else (1920, 1080)
    shots = []
    n = len(PLAN)
    for i, (T, key, tin, trans, zoom) in enumerate(PLAN):
        path = find_clip(key)
        dur = probe(path)
        name, d = trans
        d = 0.0 if name == 'fadein' else d
        Tn = PLAN[i + 1][0] if i + 1 < n else END
        L = (Tn - T) + d
        avail = dur - tin
        speed = 1.0
        if L > avail + 1e-6:
            speed = avail / L          # <1: làm chậm nhẹ để kéo dài clip cho đủ khoảng cần phủ
        if speed < 1 / MAX_SPEED:
            raise SystemExit(f'Cảnh {key} @ {T}: cần {L:.2f}s nhưng chỉ còn {avail:.2f}s (tốc độ {speed:.2f}x < {1 / MAX_SPEED:.2f}) – sửa PLAN')
        shots.append(dict(i=i, T=T, key=key, path=path, tin=tin, name=name, d=d, L=L, speed=speed, zoom=zoom))
        print(f'{i:2d} T={T:7.2f} {key:6s} in={tin:4.1f} L={L:5.2f} speed={speed:4.2f} {name}{d:.2f}')

    cmd = ['ffmpeg', '-y', '-v', 'error', '-stats']
    for s in shots:
        cmd += ['-ss', f'{s["tin"]:.3f}', '-t', f'{s["L"] * s["speed"] + 0.05:.3f}', '-i', s['path']]
    cmd += ['-i', MUSIC]

    parts = []
    for s in shots:
        i = s['i']
        x, y, w, h = crop_box(s['path'])
        chain = []
        if s['key'] in WATERMARK:
            chain.append('delogo=x=1670:y=855:w=150:h=105')
        chain.append(f'crop={w}:{h}:{x}:{y}')
        chain.append(f'scale={W}:{H}:flags=lanczos')
        if s['speed'] != 1.0:
            chain.append(f'setpts=PTS/{s["speed"]:.5f}')
        chain.append(f'fps={FPS}')
        nfr = max(1, int(round(s['L'] * FPS)))
        if s['zoom'] == 'push':
            chain.append(f"scale=w='trunc({W}*(1+{ZOOM}*n/{nfr})/2)*2':h='trunc({H}*(1+{ZOOM}*n/{nfr})/2)*2':eval=frame,crop={W}:{H}")
        elif s['zoom'] == 'pull':
            chain.append(f"scale=w='trunc({W}*(1+{ZOOM}*(1-n/{nfr}))/2)*2':h='trunc({H}*(1+{ZOOM}*(1-n/{nfr}))/2)*2':eval=frame,crop={W}:{H}")
        chain.append(f'setsar=1,format=yuv420p,setpts=PTS-STARTPTS,fps={FPS}')
        parts.append(f'[{i}:v]' + ','.join(chain) + f'[s{i}]')

    prev = 's0'
    for s in shots[1:]:
        i = s['i']
        tr = {'cut': 'fade', 'fade': 'fade', 'dissolve': 'dissolve', 'fadeblack': 'fadeblack', 'fadewhite': 'fadewhite'}[s['name']]
        off = s['T'] - s['d']
        parts.append(f'[{prev}][s{i}]xfade=transition={tr}:duration={s["d"]:.4f}:offset={off:.4f}[x{i}]')
        prev = f'x{i}'

    # tông màu chung: hơi lạnh ở vùng tối, ấm ở vùng sáng, giảm bão hoà nhẹ, viền tối + hạt phim; mở/đóng từ đen
    grade = ("eq=contrast=1.06:saturation=0.92,"
             "colorbalance=rs=-0.03:bs=0.04:rh=0.03:bh=-0.025,"
             "vignette=angle=PI/5,"
             "noise=alls=5:allf=t,"
             f"fade=t=in:st=0:d={PLAN[0][3][1]},fade=t=out:st={END - FADE_OUT:.3f}:d={FADE_OUT},"
             "format=yuv420p")
    parts.append(f'[{prev}]{grade}[vout]')
    fa = f'[{n}:a]afade=t=in:st=0:d=0.3,atrim=0:{END:.3f},asetpts=PTS-STARTPTS[aout]'
    parts.append(fa)

    script = os.path.join(HERE, 'work', 'filter.txt')
    os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
    with open(script, 'w', encoding='utf-8') as f:
        f.write(';\n'.join(parts))
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, 'itachi-mv-preview.mp4' if preview else 'itachi-mv.mp4')
    cmd += ['-filter_complex_script', script, '-map', '[vout]', '-map', '[aout]', '-r', str(FPS)]
    if preview:
        cmd += ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28']
    else:
        cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17']
    cmd += ['-c:a', 'aac', '-b:a', '256k', '-t', f'{END:.3f}', '-movflags', '+faststart', out]
    print('ffmpeg ...', out)
    subprocess.run(cmd, check=True)
    print('Xong:', out)


def snap(times, preview):
    src = os.path.join(OUT, 'itachi-mv-preview.mp4' if preview else 'itachi-mv.mp4')
    for t in times:
        o = os.path.join(OUT, f'snap_{t:.2f}.jpg')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t}', '-i', src, '-frames:v', '1', '-vf', 'scale=640:-1', o], check=True)
        print(o)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--preview', action='store_true')
    ap.add_argument('--snap', default='')
    a = ap.parse_args()
    if a.snap:
        snap([float(x) for x in a.snap.split(',')], a.preview)
    else:
        build(a.preview)
