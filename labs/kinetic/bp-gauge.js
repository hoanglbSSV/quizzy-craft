// Dữ liệu demo: đồng hồ huyết áp – kim quay 0 → 160 mmHg, camera zoom sát rồi lùi ra toàn cảnh. 16:9, không nhạc. Thời gian = giây.
window.KT = {
  total: 11,
  needle: { start: 0.9, sweepEnd: 3.3, overshoot: 7, settle: 3.3 },   // kim quét từ 0 (nằm ngang bên trái) tới 160 rồi quá đà 7° và rung tắt dần
  sweepExtra: { start: 3.9, dur: 1.5, endAngle: -22 },                 // sau khi kim dừng, vạch chia + cung "chạy nốt" tới 200
  camera: { t0: 0.4, t1: 6.8, from: { s: 1.4, fx: 1250, fy: 880 }, to: { s: 0.703, fx: 1365, fy: 768 }, holdPush: 0.03 },
  ring:   { start: 3.9, span: 2.0, dur: 0.5 },                         // chữ BLOOD PRESSURE bay vào theo chiều kim đồng hồ
  speed:  { start: 5.4, step: 0.03, dur: 0.45 },
  burst:  { start: 6.0, step: 0.14, dur: 0.35 },
  bignum: { start: 6.6, step: 0.045, dur: 0.4 },
  footer: { start: 7.4, dur: 0.4, lines: 7.6 },
  heartbeat: { start: 8.2, period: 1.0 },
  touchDelay: 4.2,                                                     // nhãn bị kim che một phần (160 mmHg) chỉ hiện sau khi kim dừng
};
window.QUIZ_DATA = { title: 'Kinetic blood pressure gauge', audio: {} };
