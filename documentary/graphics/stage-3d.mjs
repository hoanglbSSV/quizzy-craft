// Re-export trung lập kênh cho sân khấu WebGL 3D dùng chung (ACESFilmic + RoomEnvironment IBL).
// Kênh mới chỉ cần import từ `documentary/graphics/stage-3d.mjs`; file gốc vẫn giữ nguyên để tương thích ngược 100%.
export { drawStage, getStage, lighting } from '../profiles/weltkompass/graphics/webgl-stage.mjs';
