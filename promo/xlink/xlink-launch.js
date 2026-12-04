// Dữ liệu video XLINK Launching (4:50). Thoại: mỗi câu một file promo/xlink/audio/vo/vNN.mp3 (xem source/xlink-hrm/XLINK_voice_script.md).
// Mốc bắt đầu của từng clip lấy từ promo/xlink/timeline.js (id clip = scene trong __quizTimeline). File chưa có thì render chỉ cảnh báo và bỏ qua.
// Nhạc nền: promo/xlink/audio/music.mp3 (bài gốc) -> build-music.mjs dựng thành music-edit.mp3 (đang dùng).
window.QUIZ_DATA = {
  title: 'XLINK – Product Launching Video',
  audio: {
    sfxVolume: 0.5,
    voiceVolume: 1,
    voice: Array.from({ length: 41 }, (_, i) => { const id = 'v' + String(i + 1).padStart(2, '0'); return { scene: id, file: `promo/xlink/audio/vo/${id}.mp3`, delay: 0 }; }),
    // Nhạc đã dựng khớp video bằng `node promo/xlink/tools/build-music.mjs` (drop 0:35, nhát cuối trùng "XLINK.").
    // volume 0.26 ≈ nhạc −21 LUFS khi không có thoại (thoại ~−16); duck hạ thêm ~8 dB khi có thoại.
    music: { file: 'promo/xlink/audio/music-edit.mp3', volume: 0.26, fadeIn: 1.0, fadeOut: 0.8, filter: 'highpass=f=40,equalizer=f=300:t=q:w=1:g=-2,equalizer=f=2500:t=q:w=1:g=-3' },
    duck: { threshold: 0.04, ratio: 2.5, attack: 40, release: 700 },
    targetLufs: -16,
  },
};
