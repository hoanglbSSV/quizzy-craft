// Mở preview (phát/tua/sửa timing lời) trong trình duyệt: node labs/music/tools/serve.mjs [port]
import { serve } from './common.mjs';
const { port } = await serve(Number(process.argv[2]) || 5173);
console.log(`Preview: http://127.0.0.1:${port}/labs/music/index.html   (Ctrl+C để dừng)`);
