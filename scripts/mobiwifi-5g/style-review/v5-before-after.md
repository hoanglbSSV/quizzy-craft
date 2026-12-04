# V5 — so sánh trước / sau (runtime thật)

Chụp bằng `node promo/mobiwifi/tools/capture-review.mjs client-v5-before|client-v5-after` (cùng 8 mốc: 2,96 / 5,8 / 8,8 / 12,2 / 14,6 / 18,5 / 24,5 / 28,8s). Ảnh nằm ở `out/mobiwifi-contrast-review/client-v5-before/` và `client-v5-after/` (thêm `--transitions` = 29 mốc chuyển cảnh). Thư mục `out/` không được commit; chụp lại bằng lệnh trên nếu cần.

| Comment khách | Trước | Sau | Nơi sửa |
|---|---|---|---|
| Logo không hộp vuông | Hộp navy `#0C1B50` + viền + bóng (góc và end frame) | PNG trắng–đỏ đặt thẳng lên nền, wrapper trong suốt | `style.css` `.brandLockup/.cornerLogo/.endLogo/.endColumn` |
| Nền xanh đậm nhạt, sáng/dịu hơn | `#0C1262→#120D88→#2C1180` gần như một mảng chàm | gradient `#2B5290→#3E7BBD→#5A94D0→#7076B8` + vùng sky/cyan rộng theo cảnh + lavender góc | `mobiwifi-launch.js` `surfaces`, `#glow/#grid/#vignette`, `gTable/gContact` |
| Dây/chữ xanh tím V1 | Dây xám bạc `#A5B2BB…`, tín hiệu trắng | `SLATE` xanh–tím xen sáng/tối + lõi sáng; `SIG` cyan→lavender; chữ nhấn cyan→lavender (nền) / `#3350B4→#6A55B8` (thẻ) | `app.js` `SLATE`, `SIG`, `setSignalColors`; `style.css` `.cy`, `.cardNum` |
| Hook đẹp hơn | Nút thắt cao sát chữ, sợi trải rộng, 2 icon rời rạc | Nút thắt hạ xuống, gọn hơn; 2 icon cùng chất liệu xếp dọc | `app.js` `KNOT`, `tangle`, `wifiG/loadG` |
| VO | — | **Chưa đổi** (xem `voice-list.md`) | — |

## V5.1 — nền tươi theo hai ảnh khách

Áp `background-review-v5-1/proposal.json` vào runtime (`MOBI.surfaces` 7 cảnh, `tokens`/`--night` = royal `#1755D4`, `#glow`/`#glow.end` cyan, `gTable` cyan/azure/royal, vignette royal đậm, giảm độ đậm kiến trúc nhà/văn phòng). Ảnh sau sửa: `out/mobiwifi-contrast-review/client-v51-after/` (8 mốc + 29 mốc chuyển cảnh). Logo/dây/chữ/VO/timeline giữ nguyên.
