// Dữ liệu test: thả từng chữ cái tạo hình ly milkshake (thứ tự từ đáy lên). Thời gian tính bằng giây.
window.KT = {
  total: 12,
  start: 0.5,          // chữ đầu tiên bắt đầu rơi
  interval: 0.13,      // khoảng cách giữa 2 chữ
  fall: 0.55,          // thời gian rơi
  order: [
    'TOWN_T', 'TOWN_O', 'TOWN_W', 'TOWN_N', 'GLASS_RIM_bottom', 'IN_I_top', 'IN_I_bottom', 'IN_N',
    'SHAKES_S', 'SHAKES_H', 'SHAKES_A', 'SHAKES_K', 'SHAKES_E', 'SHAKES_S2',
    'MILK_M', 'MILK_I', 'MILK_L', 'MILK_K', 'BEST_B', 'BEST_E', 'BEST_S', 'BEST_T',
    'GLASS_RIM_left', 'GLASS_RIM_right', 'HAS_H', 'HAS_A', 'HAS_S', 'GLASS_RIM_filler', 'THE_T', 'THE_H', 'THE_E',
    'CAFE_C', 'CAFE_A', 'CAFE_F', 'CAFE_E',
    'SIDEWALK_S', 'SIDEWALK_S_small', 'SIDEWALK_I', 'SIDEWALK_D', 'SIDEWALK_E', 'SIDEWALK_W', 'SIDEWALK_A', 'SIDEWALK_L', 'SIDEWALK_K',
    'STRAW_1', 'STRAW_2', 'STRAW_3', 'STRAW_4', 'STRAW_5', 'STRAW_6', 'STRAW_7', 'CHERRY_body', 'CHERRY_stem',
  ],
  fastFrom: 'STRAW_1', fastInterval: 0.07,   // ống hút + cherry rơi nhanh hơn
  waveAt: 9.6,                                // sóng nhảy nhẹ khi hoàn chỉnh
};
window.QUIZ_DATA = { title: 'Kinetic milkshake test', audio: {} };
