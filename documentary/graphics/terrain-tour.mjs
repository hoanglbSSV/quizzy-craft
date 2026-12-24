// Re-export trung lập kênh cho bản đồ địa hình 3D phủ ảnh vệ tinh + biên giới GeoJSON.
// Kênh mới chỉ cần import `defineTerrain` từ `documentary/graphics/terrain-tour.mjs`; file gốc giữ nguyên để tương thích ngược 100%.
export { defineTerrain } from '../profiles/weltkompass/graphics/terrain-tour.mjs';
