# Video 3 — Style & production brief

## Hướng hình ảnh

**Cinematic Adventure + Playful Mystery.** Cảm giác như đang khám phá một thế giới điện ảnh nơi những nhân vật Minecraft bỗng xuất hiện. Nền đời thật là điểm hút chính; UI gọn để người xem nhìn rõ clip.

Lấy cảnh Steve làm tông sáng thân thiện, Creeper làm điểm hài, Enderman chuyển sang kỳ lạ, Dragon tạo cao trào thị giác và Herobrine làm dấu hỏi cuối. Bí ẩn nhẹ, giữ sự tò mò và vẻ đẹp của rừng.

## Nguồn đã kiểm tra

Gốc nguồn: `source/video 3/`. Mỗi nhân vật có một ảnh PNG và một video MP4 cùng tên.

| Nhân vật / tên file | Ảnh | Video | Chi tiết thực tế trong clip |
|---|---|---|---|
| `Steve` | `image/Steve.png` | `video/Steve.mp4` | Núi, dòng suối, nhảy qua đá, giơ cuốc |
| `Creeper` | `image/Creeper.png` | `video/Creeper.mp4` | Vườn nhà, chó vàng tiến đến, nghiêng đầu, confetti |
| `Enderman` | `image/Enderman.png` | `video/Enderman.mp4` | Phố chiều tối, cầm khối cỏ, đặt bên ghế, người đi bộ |
| `Ender Dragon` | `image/Ender Dragon.png` | `video/Ender Dragon.mp4` | Tòa nhà, sông, hoàng hôn, người quan sát từ sân thượng |
| `Herobrine` | `image/Herobrine.png` | `video/Herobrine.mp4` | Đường rừng, nhóm trẻ, mắt trắng, kiếm, tia nắng |

Thông số đo từ file: cả 5 video **640×360, 24fps, khoảng 10,03s/clip**, đều có audio stream. 5 ảnh **1080×1080, RGBA**; có kênh alpha chưa đồng nghĩa mọi ảnh đã tách nền sạch, cần nhìn nền khi dựng.

Audio stream mới được xác nhận tồn tại; chưa nghe đánh giá. Nghe từng clip trước khi quyết định giữ tiếng gốc, thay ambience hay chỉ dùng VO/nhạc/SFX.

## Bố cục, chữ và màu

| Thành phần | Cách dùng |
|---|---|
| Khung ngang | Master 1920×1080, 24fps để khớp footage. Phần lớn dùng hình rộng; không thêm dải đen điện ảnh làm nhỏ nguồn |
| Khung dọc | 1080×1920, 24fps; bố cục lại theo từng nhân vật |
| Nền giao diện | Than đậm `#101820`, trắng ấm `#F4F1E8`; panel chỉ dùng khi so sánh |
| Màu nhận diện | Steve cyan `#32C6CA`; Creeper xanh `#73BF45`; Enderman tím `#B980FF`; Dragon tím vàng hoàng hôn; Herobrine trắng lạnh `#DAF1FF` |
| Tiêu đề | Font pixel sẵn trong repo cho tên nhân vật và vài từ nhấn; tên ngắn, hiện khoảng 1–2s |
| Phụ đề / lời bình | Inter Bold hoặc SemiBold, trắng, bóng/viền đậm nhẹ. Ngang khoảng 44–54px, dọc 56–68px tại kích thước xuất |
| Mật độ chữ | Mỗi caption 3–6 từ; phụ đề tối đa 2 dòng. Nếu có caption lớn, giảm chữ trang trí khác |
| Ảnh nhân vật | Giữ pixel sắc. Đặt trong thẻ nền trung tính khi còn nền trắng/đen; chỉ tách nền sau khi kiểm tra viền |
| Chuyển cảnh | Cắt theo âm thanh; pixel dissolve khoảng 6–10 frame cho ảnh game → clip. Chỉ dùng ở điểm có ý nghĩa |

Không phủ họa tiết block lên toàn bộ footage. Tên và nhấn màu là đủ để nối với nhận diện Minecraft của kênh.

## Dùng 50 giây chuyển động cho video 3 phút

Nguồn gồm khoảng **50 giây chuyển động riêng biệt**. Bản 3 phút là một video kể chuyện/so sánh có lời dẫn, phối clip, ảnh và khung dừng; không thể xem như 3 phút cảnh quay liên tục hoàn toàn mới.

Mỗi chương khoảng 28–34s có bốn nhịp:

1. **4–5s giới thiệu:** ảnh gốc và tên nhân vật, nối sang bối cảnh.
2. **10s xem clip:** chạy liền hành động chính ở tốc độ gốc, để người xem thưởng thức nguồn.
3. **5–6s so sánh:** ảnh Minecraft đặt cạnh khung ngoài đời; lời dẫn chỉ ra chi tiết.
4. **8–13s bình luận:** 2–3 bố cục khung dừng/chi tiết, mỗi khung có điểm nhìn và câu chốt riêng.

Đây là nhịp hướng dẫn; timeline chính nằm trong kịch bản. Hook và outro dùng lại các khoảnh khắc ngắn. Tránh lặp nguyên một clip 10s nhiều vòng trong cùng chương. Tránh kéo 10s thành 30s bằng slow motion. Không chạy ngược cảnh chó đi lại, bước chân hay rồng bay.

Với khung dừng, chuyển động máy ảo chỉ khoảng 3–6%; thay đổi vị trí nhìn theo nội dung câu nói. Không giả parallax làm méo tay, cánh hoặc mặt.

Nguồn 360p sẽ hạn chế độ nét khi xuất 1080p. Ưu tiên khung rộng và so sánh hai ô, tránh crop rất sát rồi phóng lớn. Upscale chỉ giúp thích ứng kích thước; không bảo đảm tạo lại chi tiết. Bản nguồn độ phân giải cao hơn, nếu có, sẽ cải thiện hình nhiều hơn việc thêm hiệu ứng.

## Thiết kế Shorts

Nguồn 16:9 nếu crop phủ kín 9:16 chỉ giữ khoảng **31,6% chiều rộng**, dễ mất chó, trẻ em và cánh rồng. Dùng hai bố cục tùy cảnh:

- **Steve / Enderman:** crop có chủ đích, theo chủ thể; chuyển sang cửa sổ ngang khi cần thấy hành động đầy đủ. Không dùng camera dọc giật mạnh để đuổi chủ thể.
- **Creeper / Dragon / Herobrine:** ưu tiên video ngang nguyên khung nằm ở vùng giữa màn hình dọc, nền phóng mờ cùng cảnh; ảnh gốc và tên ở trên, caption ở dưới. Vùng video có thể dịch theo bố cục nhưng không bị chữ che.

Mục tiêu là đọc được hành động và tương quan không gian. Chữ chính đặt trong vùng giữa khoảng x=90–900, y=220–1500 trên canvas 1080×1920; tránh sát phải và đáy để chừa giao diện. Đây là vùng bố cục làm việc, cần xem lại trên thiết bị khi có bản preview.

## Nhạc, SFX và giọng

Một chủ đề nhạc instrumental xuyên suốt với các lớp thay đổi, khoảng **95–110 BPM**: pluck/marimba hoặc synth nhẹ + pad ấm. Thêm nhịp sáng ở Creeper, pad đêm cho Enderman, lớp orchestral mở rộng ở Dragon; bỏ bớt trống khi vào Herobrine. Có thể tìm theo các từ khóa mood này khi chọn nhạc.

Giọng tiếng Anh rõ, ấm, trẻ trung, có nét kể chuyện. Tốc độ khoảng **135–145 từ/phút khi đang đọc**; riêng Herobrine chậm và nhỏ hơn một chút. Chừa khoảng nghỉ để hình và âm thanh môi trường kể chuyện. Không cần giọng trailer quá trầm hoặc đọc gấp.

| Nhân vật | Âm thanh gợi ý |
|---|---|
| Steve | Nước suối, bước chân, tiếng cuốc ngắn |
| Creeper | Vườn yên, bước chó, confetti pop mềm |
| Enderman | Phố tối, tiếng đặt khối trầm gọn, shimmer tím rất nhẹ |
| Dragon | Gió, cánh lướt, swell có độ rộng; một nhịp để hình thở |
| Herobrine | Rừng, gió qua lá, pad thưa; khoảng lặng 0,5–1s cuối câu |

Duck nhạc dưới VO; lời luôn rõ hơn SFX. Mốc mix làm việc: VO peak khoảng −3 đến −1 dBFS, true peak master tối đa −1 dBTP, loudness master tham khảo khoảng −14 đến −16 LUFS-I. Đây là mục tiêu biên tập, không phải yêu cầu bắt buộc của nền tảng.

## Thumbnail và mô tả đề xuất

**Thumbnail:** hai hình chủ lực: Creeper + chó ở trái, Ender Dragon giữa thành phố ở phải. Một ảnh Creeper gốc nhỏ ở góc làm dấu liên hệ game. Chữ lớn **`MINECRAFT IRL?`**; mắt nhìn và cánh không bị chữ che. Không nhồi đủ cả 5 nhân vật vào một thumbnail.

**Tiêu đề ngang:** `What If Minecraft Came to Life? 5 Characters in the Real World`

**Tiêu đề Shorts:** `Minecraft Characters in Real Life… The Last One Feels Different`

**Mô tả ngang:**

> What if Steve, Creeper, Enderman, the Ender Dragon, and the community legend Herobrine appeared in our world? From a mountain adventure to a very unexpected garden visitor, explore five AI-imagined Minecraft encounters. Who would you want to meet?
>
> Fan-made AI reimagining. Not affiliated with Mojang or Microsoft.
>
> #Minecraft #MinecraftIRL #AIAnimation

## Phạm vi bàn giao

Đây là bộ kịch bản, lời đọc và chỉ dẫn hình/âm thanh cho Video 3. Chưa tạo trang dựng, tạo nhạc/VO hoặc render MP4. Template quiz cũ cần được thay bằng timeline kể chuyện nếu triển khai bằng HTML; không gắn kịch bản này vào schema câu hỏi/đáp án.
