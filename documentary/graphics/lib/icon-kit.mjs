// Helper lấy icon SVG chuẩn từ lucide-static cho các module DOC_GFX.
// Mục tiêu: thay thế hoàn toàn việc tự vẽ icon bằng <rect>/<circle>/<path> thủ công,
// đồng thời đặt style rõ kích thước để không bị rule `.gfx svg { width:1920px; height:1080px }`
// trong documentary/player.css phóng to vỡ bố cục.

import {
  Activity,
  AlertTriangle,
  Anchor,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calendar,
  Car,
  Check,
  Clock,
  CloudRain,
  Compass,
  Crosshair,
  Eye,
  Factory,
  Flag,
  Flame,
  Globe,
  Home,
  Info,
  Landmark,
  Lock,
  MapPin,
  Mountain,
  Navigation,
  Plane,
  Radio,
  Route,
  Search,
  Shield,
  ShieldAlert,
  Ship,
  Snowflake,
  Sun,
  Target,
  Thermometer,
  Timer,
  TrainFront,
  Trees,
  TrendingDown,
  TrendingUp,
  Unlock,
  User,
  Users,
  Wallet,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-static';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Kho 50 icon tài liệu hay dùng (esbuild chỉ bundle những gì được import)
export const ICONS = Object.freeze({
  activity: Activity,
  'alert-triangle': AlertTriangle,
  anchor: Anchor,
  'arrow-right': ArrowRight,
  'arrow-up-right': ArrowUpRight,
  'bar-chart': BarChart3,
  building: Building2,
  calendar: Calendar,
  car: Car,
  check: Check,
  clock: Clock,
  'cloud-rain': CloudRain,
  compass: Compass,
  crosshair: Crosshair,
  eye: Eye,
  factory: Factory,
  flag: Flag,
  flame: Flame,
  globe: Globe,
  home: Home,
  info: Info,
  landmark: Landmark,
  lock: Lock,
  'map-pin': MapPin,
  mountain: Mountain,
  navigation: Navigation,
  plane: Plane,
  radio: Radio,
  route: Route,
  search: Search,
  shield: Shield,
  'shield-alert': ShieldAlert,
  ship: Ship,
  snowflake: Snowflake,
  sun: Sun,
  target: Target,
  thermometer: Thermometer,
  timer: Timer,
  train: TrainFront,
  trees: Trees,
  'trending-down': TrendingDown,
  'trending-up': TrendingUp,
  unlock: Unlock,
  user: User,
  users: Users,
  wallet: Wallet,
  waves: Waves,
  wind: Wind,
  x: X,
  zap: Zap,
});

/**
 * Tra cứu chuỗi SVG theo tên kebab-case (vd. "plane", "map-pin") hoặc nhận thẳng chuỗi `<svg ...>`
 * import trực tiếp từ `lucide-static` (vd. `import { Radar } from 'lucide-static'`).
 */
export function resolveIconSvg(nameOrSvg) {
  if (!nameOrSvg) return null;
  const raw = String(nameOrSvg).trim();
  if (raw.startsWith('<svg')) return raw;
  const key = raw.toLowerCase().replace(/[_\s]+/g, '-');
  return ICONS[key] || null;
}

/**
 * Dựng một phần tử HTML `<svg>` chứa icon Lucide an toàn trong `.gfx`
 * (khoá `position:relative; inset:auto; width/height` theo px).
 */
export function iconEl(nameOrSvg, {
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  className = '',
  style = '',
} = {}) {
  const raw = resolveIconSvg(nameOrSvg);
  if (!raw) return null;
  const tpl = document.createElement('template');
  tpl.innerHTML = raw;
  const svg = tpl.content.firstElementChild;
  if (!svg) return null;
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('stroke', color);
  svg.setAttribute('stroke-width', String(strokeWidth));
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', `${svg.getAttribute('class') || ''} ${className}`.trim());
  // Quan trọng: ghi đè `.gfx svg { position:absolute; inset:0; width:1920px; height:1080px }`
  svg.style.cssText = `position:relative;inset:auto;display:block;flex:none;width:${size}px;height:${size}px;overflow:visible;${style}`;
  return svg;
}

/**
 * Dựng icon Lucide dưới dạng `<g>` để nhúng trực tiếp vào bên trong một `<svg>` cha (vd. marker trên geo-map).
 * Tọa độ gốc mặc định đặt tại tâm icon (centered = true).
 */
export function svgIconGroup(nameOrSvg, {
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  x = 0,
  y = 0,
  rotate = 0,
  centered = true,
  fill = 'none',
} = {}) {
  const raw = resolveIconSvg(nameOrSvg);
  if (!raw) return null;
  const tpl = document.createElement('template');
  tpl.innerHTML = raw;
  const parsed = tpl.content.firstElementChild;
  if (!parsed) return null;

  const outer = document.createElementNS(SVG_NS, 'g');
  outer.setAttribute('transform', `translate(${x} ${y})${rotate ? ` rotate(${rotate})` : ''}`);

  const scale = size / 24;
  const inner = document.createElementNS(SVG_NS, 'g');
  const offset = centered ? -12 : 0;
  inner.setAttribute('transform', `scale(${scale}) translate(${offset} ${offset})`);
  inner.setAttribute('fill', fill);
  inner.setAttribute('stroke', color);
  inner.setAttribute('stroke-width', String(strokeWidth));
  inner.setAttribute('stroke-linecap', 'round');
  inner.setAttribute('stroke-linejoin', 'round');

  for (const child of parsed.children) {
    const clone = document.createElementNS(SVG_NS, child.tagName.toLowerCase());
    for (const attr of child.attributes) clone.setAttribute(attr.name, attr.value);
    inner.append(clone);
  }
  outer.append(inner);
  return outer;
}
