# VIOLENT STORM — hero nữ trên sân thượng

Định hướng hiện hành theo lựa chọn người dùng: một thành viên nữ của AI band đứng trên sân thượng, thành phố hiện đại có tòa nhà và bảng LED, bão đang kéo đến. Thay thế concept người trên vách đá. Chưa có ảnh identity nữ được xác nhận trong workspace và chưa có hero sân thượng; các prompt dưới chưa được chạy.

## 1. Chỉ đạo hình ảnh

Tông cinematic photorealistic, đồng bộ bộ nhân vật modern alternative rock. Một nhân vật nữ duy nhất ở một phần ba bên phải, toàn thân, cao khoảng 40–45% khung. Camera đứng phía sau cô như bố cục vách đá trước đây: lưng, vai và gáy hướng về người xem; đầu và thân cùng hướng ra thành phố, ánh nhìn xa về chân trời. Tay buông tự nhiên, hai chân đứng vững. Không quay đầu hoặc nhìn qua vai về camera. Cảm xúc truyền qua dáng đứng trầm lặng, không cần thấy nét mặt hoặc hát/lip-sync.

Thành phố có chiều sâu, kiến trúc hiện đại thực tế, mặt sân thượng ướt phản chiếu LED. Bầu trời bão dày ở khoảng trên ảnh. Camera ngang tầm người, cố định phía sau. Đèn cyan xanh lạnh là chính, magenta rất tiết chế; rim light mỏng tách tóc và vai khỏi nền. Không chuyển thành phong cách sci-fi quá mức.

Giữ khoảng trái để đọc lyrics: x=140, y=340, width=1040, height=370 tại 1920×1080. Các billboard/LED sáng nhất nằm ở nửa phải và phía xa, tránh đặt sau chữ. Ưu tiên panel ánh sáng trừu tượng, dải sáng và hình học, không cần chữ quảng cáo đọc được; hiệu ứng “biển hiệu chạy” thể hiện bằng luồng sáng dịch chuyển.

Ảnh tĩnh cần có tóc, mép áo và các dải LED rõ để animate sau, nhưng không bake motion blur hoặc mưa dày. Sóng biển không còn là hiệu ứng của concept này.

## 2. Prompt tạo ảnh hero — đính kèm identity nữ đã chọn

Đính kèm reference nữ đã duyệt để giữ đúng tóc, vóc dáng, trang phục và identity; thêm ảnh toàn thân nếu có. Ảnh vách đá cũ có thể dùng làm reference bố cục/tư thế, phải nói rõ không lấy người nam hoặc bối cảnh biển từ ảnh đó. Hero quay lưng không yêu cầu lộ mặt để chứng minh identity.

```text
Create a cinematic photorealistic 16:9 hero still for a modern alternative-rock lyric video.

Use the supplied female character reference as the identity source. Preserve her exact facial structure, age, eye color, hairline, black hairstyle and recognizable features. Keep her established black leather jacket, dark fitted top and understated silver jewelry.

Show this same woman FULL BODY from BEHIND, standing in the right third of a wet modern rooftop at night. The camera is behind her. We see the back of her head, hair, shoulders and jacket as she gazes far across the city toward the approaching storm. Her head and torso both face away from the camera; she does not turn or look back over her shoulder. Her arms hang naturally at her sides and both feet are firmly planted on the rooftop floor, a short distance back from a low parapet. Her quiet stance conveys solitude, contemplation and inner strength. Place her around 77 percent of the image width, occupying roughly 40 to 45 percent of image height, with her feet around 85 percent of image height. A few loose hair strands and the lower jacket edge lift gently toward screen right.

Beyond her, build a believable contemporary skyline with illuminated windows, architectural LED strips and a few distant electronic billboards displaying restrained abstract light patterns. Concentrate the brighter cyan and subtle magenta accents in the right half. Wet surfaces reflect those lights softly. Dense layered storm clouds loom above the buildings, with distant rain haze and rich dark blue-gray atmosphere. A delicate cool rim light outlines her hair and shoulders.

Reserve the left half and middle-left as a dark, low-contrast lyric area, especially between 7 and 61 percent of image width and 31 and 66 percent of image height. Use subdued architecture, atmospheric depth and simple cloud shapes there. Keep bright signs, strong edges and foreground objects away from this region.

Natural cinematic photography, believable anatomy, controlled highlights, detailed black leather and subtle wet reflections. Keep her silhouette and clothing clearly defined, with atmospheric depth in the distant city. The composition should feel like quietly watching someone confront a vast storm from behind.

One woman only. No front-facing portrait, eye contact, looking back, microphone, additional people, captions, readable advertising text, brand logos, lightning flash, heavy foreground rain, motion blur or collage. Single wide image, preferably 3840 by 2160 pixels.
```

Đối chiếu tóc, vóc dáng, jacket và phụ kiện nhìn thấy với reference. Không ép model xoay mặt để nhận diện; ảnh chân dung master dùng cho các cảnh khác có mặt. Kiểm tra kích thước ảnh thực tế. Lưu hero mới thành `images/music/violent-storm/hero-rooftop-v1.png` hoặc đúng định dạng file thật; giữ nguyên hero vách đá cũ.

## 3. Prompt animate — chỉ dùng sau khi chốt hero

Đưa hero sân thượng làm start frame. Camera fixed, cường độ thấp nếu giao diện có lựa chọn. Các chỉ dẫn về audio/error trong [motion-prompts.md](motion-prompts.md) vẫn có thể tham khảo, nhưng prompt sóng biển cũ đã được thay thế.

```text
Use the supplied rooftop image as the starting frame. One continuous shot with a locked tripod camera and unchanged framing.

A gentle breeze moves only a few loose hair strands and the lower jacket edge softly toward screen right. The subject remains seen from behind, gazing out across the city. Keep her head, torso, arms, hands and feet in their starting positions. She never turns toward the camera or looks back over her shoulder.

On the existing distant LED panels, simple abstract light bands scroll slowly sideways within the fixed screen boundaries. Architectural LED strips have a very faint smooth traveling glow. The buildings and signs themselves remain rigid and stationary.

Storm clouds drift almost imperceptibly behind the skyline. Keep the overall exposure, facial lighting and city brightness stable. Preserve the quiet dark area on the left for lyrics added later.

All motion is restrained and natural, like a nearly still photograph. No camera movement, cuts, speaking, singing, walking, new signs, changing architecture, lightning flashes or dramatic changes.
```

Không yêu cầu đọc chữ chạy, không cho cả biển hiệu hoặc tòa nhà trôi. LED chỉ đổi pattern bên trong panel; tóc không quét qua mặt. Một clip ngắn đạt kiểm tra có thể dựng nối vòng, chưa cần tạo clip phủ toàn bài. Chưa thêm yêu cầu seamless loop trong lượt đầu; kiểm tra nối sau khi có clip thật.

## 4. Phân chia hiệu ứng và kiểm tra

- Clip AI: tóc và mép áo nhẹ, mây rất chậm, tối đa vài panel LED chuyển động thấp. Không bake hiệu ứng mạnh theo nhạc.
- Canvas: mưa ngả xuống phải, glow cyan nhỏ theo bass/energy, lớp lyrics theo timing. Tránh làm đèn mặt nhấp nháy theo beat.
- Nếu AI làm méo billboard hoặc kiến trúc: yêu cầu giữ mọi đèn và bảng đứng yên; Claude có thể thêm dải sáng đơn giản bằng Canvas với mask phù hợp sau khi xem ảnh. Không cần tạo lại toàn bộ hero chỉ vì LED chưa chạy.
- Với nền ảnh tĩnh: vẫn dùng được hero đã chọn, thêm mưa/glow bằng Canvas; không tuyên bố tóc đã chuyển động nếu chưa có clip hoặc layer xử lý.
- Kiểm tra đầu tiên: đúng tóc/vóc dáng/trang phục reference, giữ tư thế quay lưng nhìn xa, tay đúng, tóc không tan, LED không biến thành vật thể mới, vùng lyrics sạch. Nếu clip lặp, xem ít nhất ba vòng và kiểm tra ghosting ở silhouette/tóc/đèn.

Chưa có microphone hoặc nhạc cụ trong hero này theo chỉ đạo sáng tạo hiện tại; chưa xác định nhân vật có phải giọng hát chính của bản thu hay không. Không tạo lip-sync trong bước nền ambient.
