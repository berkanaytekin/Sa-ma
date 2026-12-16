import { COLOR_PALETTES, type PaletteEntry } from '../data/analysisData';
import type {
  CharacterDef,
  CharacterSpriteRig,
  EnvironmentDef,
  FacingDir,
  ShotDef,
  StudioProject,
} from '../types/studio';
import {
  ARTICULATED_MOTIONS,
  computeDoorState,
  renderArticulatedSpritePuppet,
  renderStudioTestDoor,
  type DoorAnimationState,
} from './articulatedSprite';
import { renderWarpedFace } from './faceWarp';
import { computeNaturalBlink, evaluateFacePerformance } from './turkishLipSync';

// ── Async sprite-rig image cache & load notification ──────────────────────────
const spriteCache = new Map<string, HTMLImageElement>();
const spriteLoadListeners = new Set<() => void>();

export function registerSpriteLoadListener(cb: () => void): () => void {
  spriteLoadListeners.add(cb);
  return () => {
    spriteLoadListeners.delete(cb);
  };
}

function getSpriteImage(url?: string): HTMLImageElement | null {
  if (!url || typeof Image === 'undefined') return null;
  const cached = spriteCache.get(url);
  if (cached) return cached;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    spriteLoadListeners.forEach((fn) => fn());
  };
  img.src = url;
  spriteCache.set(url, img);
  return img;
}

let puppetOffscreen: HTMLCanvasElement | null = null;
function getPuppetBuffer(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!puppetOffscreen) puppetOffscreen = document.createElement('canvas');
  const tw = Math.max(64, Math.min(1400, Math.ceil(w)));
  const th = Math.max(64, Math.min(1400, Math.ceil(h)));
  if (puppetOffscreen.width !== tw || puppetOffscreen.height !== th) {
    puppetOffscreen.width = tw;
    puppetOffscreen.height = th;
  }
  return puppetOffscreen;
}

export interface RenderContextState {
  project: StudioProject;
  shot: ShotDef;
  localTime: number;
  showChapterTitle: boolean;
  customImage?: HTMLImageElement | null;
  prevShot?: ShotDef | null;
  prevCustomImage?: HTMLImageElement | null;
  voiceLevel?: number | null;
}

// ── Cached matte film grain tile ──────────────────────────────────────────────
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 180;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(c.width, c.height);
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 90 + (seed % 110);
    img.data[i] = v;
    img.data[i + 1] = v - 2;
    img.data[i + 2] = v - 5;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  grainCanvas = c;
  return c;
}

// ── Color helpers ─────────────────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [40, 40, 44];
  const n = parseInt(clean, 16);
  if (Number.isNaN(n)) return [40, 40, 44];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a))})`;
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const bl = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function resolvePalette(id?: string): PaletteEntry {
  const found = COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[6];
  if (found.hiHex === '—') {
    return { ...found, hiHex: '#25695D' };
  }
  return found;
}

function easeValue(t: number, mode: 'ease-in-out' | 'fast-out' | 'linear'): number {
  const x = Math.max(0, Math.min(1, t));
  if (mode === 'linear') return x;
  if (mode === 'fast-out') return 1 - Math.pow(1 - x, 3);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// ── Camera transform computation ──────────────────────────────────────────────
interface CamState {
  tx: number;
  ty: number;
  scale: number;
  shakeX: number;
  shakeY: number;
}

function computeCamera(shot: ShotDef, localTime: number, w: number, h: number): CamState {
  const dur = Math.max(0.4, shot.duration);
  const p = easeValue(localTime / dur, shot.easing === 'fast-out' ? 'fast-out' : 'ease-in-out');
  const k = Math.max(0, Math.min(1, shot.cameraIntensity));
  let tx = 0;
  let ty = 0;
  let scale = 1.03;
  let shakeX = 0;
  let shakeY = 0;

  switch (shot.cameraMove) {
    case 'push-in':
      scale = 1.02 + p * (0.14 * k + 0.04);
      break;
    case 'pull-back':
      scale = 1.02 + (1 - p) * (0.14 * k + 0.04);
      break;
    case 'truck-left':
      scale = 1.08;
      tx = (0.5 - p) * w * (0.08 * k + 0.02);
      break;
    case 'truck-right':
      scale = 1.08;
      tx = (p - 0.5) * -w * (0.08 * k + 0.02);
      break;
    case 'tilt-down':
      scale = 1.08;
      ty = (p - 0.5) * -h * (0.07 * k + 0.02);
      break;
    case 'tilt-up':
      scale = 1.08;
      ty = (0.5 - p) * -h * (0.07 * k + 0.02);
      break;
    case 'shake':
      scale = 1.09;
      shakeX = Math.sin(localTime * 37) * 5 * (0.4 + k) + Math.cos(localTime * 53) * 3;
      shakeY = Math.cos(localTime * 41) * 4 * (0.4 + k);
      break;
    case 'static':
    default:
      // Tiny breathing drift so static never feels digitally dead
      scale = 1.02 + Math.sin(localTime * 0.45) * 0.005;
      break;
  }

  return { tx, ty, scale, shakeX, shakeY };
}

function applyParallax(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: CamState,
  depthMul: number,
) {
  ctx.translate(w * 0.5, h * 0.5);
  const s = 1 + (cam.scale - 1) * depthMul;
  ctx.scale(s, s);
  ctx.translate(
    -w * 0.5 + cam.tx * depthMul + cam.shakeX * depthMul,
    -h * 0.5 + cam.ty * depthMul + cam.shakeY * depthMul,
  );
}

// ── Viseme & Blink helpers ────────────────────────────────────────────────────
function computeBlink(shot: ShotDef, char: CharacterDef, localTime: number): number {
  const seed = (char.code.charCodeAt(4) || 1) * 1.7 + (char.code.charCodeAt(5) || 3) * 0.9;
  return computeNaturalBlink(localTime, shot.duration, shot.blinkMode, char.uncanny, seed);
}

// 0=closed, 1=slight, 2=wide, 3=open_ah, 4=round_oh, 5=narrow_ee, 6=shock_oval
function computeViseme(shot: ShotDef, localTime: number): number {
  if (shot.emotion === 'shock') return 6;
  if (shot.motionType !== 'talk') return 0;
  const text = shot.subtitle.trim();
  if (!text) return 0;
  const speakWindow = Math.max(0.6, shot.duration - 0.35);
  if (localTime < 0.12 || localTime > speakWindow) return 0;
  // Stepped ~11 Hz viseme cadence (dual cadence: ~2-3 frame holds at 30 fps)
  const step = Math.floor(localTime * 11);
  const charIdx = Math.floor(((localTime - 0.12) / speakWindow) * text.length);
  const ch = (text[charIdx] || ' ').toLowerCase();
  if (ch === ' ' || ch === ',' || ch === '.' || ch === '?' || ch === '!') return 0;
  if ('ao'.includes(ch) || ch === 'ö') return step % 2 === 0 ? 4 : 3;
  if ('eiı'.includes(ch) || ch === 'ü') return step % 2 === 0 ? 5 : 2;
  if ('u'.includes(ch)) return 4;
  if ('bmpfv'.includes(ch)) return 0;
  return (step % 4) + 1;
}

// ── Layer 1 & 2: Far BG & Architectural BG ────────────────────────────────────
function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  env: EnvironmentDef,
  pal: PaletteEntry,
  localTime: number,
  cam: CamState,
  customImage?: HTMLImageElement | null,
) {
  if (env.layout === 'white_studio') {
    // Pure seamless white cyclorama test backdrop with whisper-thin studio floor line
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    const floorY = h * 0.84;
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.05, floorY);
    ctx.lineTo(w * 0.95, floorY);
    ctx.stroke();
    return;
  }

  // Base shadow fill
  ctx.fillStyle = pal.shadowHex;
  ctx.fillRect(0, 0, w, h);

  // Far BG (Z: 300+) — minimal parallax
  ctx.save();
  applyParallax(ctx, w, h, cam, 0.35);
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, mixHex(pal.shadowHex, '#050608', 0.35));
  skyGrad.addColorStop(0.55, pal.midHex);
  skyGrad.addColorStop(1, pal.shadowHex);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);

  if (customImage && customImage.complete && customImage.naturalWidth > 0) {
    const imgRatio = customImage.naturalWidth / customImage.naturalHeight;
    const canvasRatio = w / h;
    let dw = w * 1.16;
    let dh = h * 1.16;
    if (imgRatio > canvasRatio) {
      dw = dh * imgRatio;
    } else {
      dh = dw / imgRatio;
    }
    ctx.drawImage(customImage, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    // Tint subtly to match selected palette
    ctx.fillStyle = rgba(pal.shadowHex, 0.32);
    ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
    ctx.restore();
    return;
  }

  // Hazy moon / distant glow for exterior
  if (env.layout === 'exterior_two_buildings' || env.layout === 'doorway_frame') {
    const mx = w * 0.52;
    const my = h * 0.28;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, Math.max(w, h) * 0.36);
    mg.addColorStop(0, rgba(pal.hiHex, 0.55));
    mg.addColorStop(0.28, rgba(pal.midHex, 0.25));
    mg.addColorStop(1, rgba(pal.shadowHex, 0));
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);

    // Sweeping distant lighthouse beam
    const sweep = Math.sin(localTime * 0.45) * 0.28;
    ctx.save();
    ctx.translate(w * 0.78, h * 0.16);
    ctx.rotate(sweep - 0.12);
    const beam = ctx.createLinearGradient(0, 0, -w * 0.9, 0);
    beam.addColorStop(0, rgba(pal.hiHex, 0.26));
    beam.addColorStop(1, rgba(pal.hiHex, 0));
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-w * 0.95, -h * 0.22);
    ctx.lineTo(-w * 0.95, h * 0.18);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Distant ridge silhouette
    ctx.fillStyle = mixHex(pal.shadowHex, pal.midHex, 0.22);
    ctx.beginPath();
    ctx.moveTo(-w * 0.1, h * 0.68);
    ctx.lineTo(w * 0.18, h * 0.58);
    ctx.lineTo(w * 0.42, h * 0.62);
    ctx.lineTo(w * 0.68, h * 0.54);
    ctx.lineTo(w * 1.15, h * 0.65);
    ctx.lineTo(w * 1.15, h);
    ctx.lineTo(-w * 0.1, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Mid-Back Architecture (Z: 120) — medium parallax
  ctx.save();
  applyParallax(ctx, w, h, cam, 0.68);
  const darkWall = mixHex(pal.shadowHex, '#040405', 0.45);
  const midWall = mixHex(pal.shadowHex, pal.midHex, 0.55);
  const litWall = mixHex(pal.midHex, pal.hiHex, 0.35);

  if (env.layout === 'exterior_two_buildings') {
    // Ground plane
    const gGrad = ctx.createLinearGradient(0, h * 0.66, 0, h);
    gGrad.addColorStop(0, midWall);
    gGrad.addColorStop(1, darkWall);
    ctx.fillStyle = gGrad;
    ctx.fillRect(-w * 0.15, h * 0.66, w * 1.3, h * 0.45);

    // Center stone pathway (1-point perspective)
    ctx.fillStyle = mixHex(pal.midHex, pal.hiHex, 0.18);
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.66);
    ctx.lineTo(w * 0.56, h * 0.66);
    ctx.lineTo(w * 0.72, h * 1.06);
    ctx.lineTo(w * 0.28, h * 1.06);
    ctx.closePath();
    ctx.fill();

    // Left low stone building
    ctx.fillStyle = darkWall;
    ctx.fillRect(-w * 0.08, h * 0.34, w * 0.36, h * 0.38);
    ctx.fillStyle = mixHex(pal.shadowHex, pal.midHex, 0.3);
    ctx.beginPath();
    ctx.moveTo(-w * 0.1, h * 0.35);
    ctx.lineTo(w * 0.12, h * 0.22);
    ctx.lineTo(w * 0.31, h * 0.35);
    ctx.closePath();
    ctx.fill();
    // Side lit plane
    ctx.fillStyle = midWall;
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.34);
    ctx.lineTo(w * 0.35, h * 0.4);
    ctx.lineTo(w * 0.35, h * 0.68);
    ctx.lineTo(w * 0.28, h * 0.72);
    ctx.closePath();
    ctx.fill();
    // Dim warm window
    ctx.fillStyle = rgba(pal.hiHex, 0.35);
    ctx.fillRect(w * 0.13, h * 0.46, w * 0.06, h * 0.09);

    // Right tall lighthouse tower
    ctx.fillStyle = darkWall;
    ctx.beginPath();
    ctx.moveTo(w * 0.7, h * 0.72);
    ctx.lineTo(w * 0.74, h * 0.08);
    ctx.lineTo(w * 0.9, h * 0.08);
    ctx.lineTo(w * 0.96, h * 0.72);
    ctx.closePath();
    ctx.fill();
    // Lit rim edge of tower
    ctx.fillStyle = rgba(pal.hiHex, 0.24);
    ctx.beginPath();
    ctx.moveTo(w * 0.7, h * 0.72);
    ctx.lineTo(w * 0.74, h * 0.08);
    ctx.lineTo(w * 0.765, h * 0.08);
    ctx.lineTo(w * 0.735, h * 0.72);
    ctx.closePath();
    ctx.fill();
    // Lantern dome
    ctx.fillStyle = rgba(pal.hiHex, 0.65);
    ctx.fillRect(w * 0.755, h * 0.12, w * 0.11, h * 0.065);
  } else if (env.layout === 'corridor_1pt') {
    // Back open wall (centered)
    const bw = w * 0.34;
    const bh = h * 0.46;
    const bx = (w - bw) * 0.5;
    const by = h * 0.26;
    ctx.fillStyle = midWall;
    ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
    // Left wall
    ctx.fillStyle = darkWall;
    ctx.beginPath();
    ctx.moveTo(-w * 0.1, -h * 0.1);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(-w * 0.1, h * 1.1);
    ctx.closePath();
    ctx.fill();
    // Right wall (slightly brighter)
    ctx.fillStyle = mixHex(darkWall, midWall, 0.55);
    ctx.beginPath();
    ctx.moveTo(w * 1.1, -h * 0.1);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(w * 1.1, h * 1.1);
    ctx.closePath();
    ctx.fill();
    // Floor
    ctx.fillStyle = mixHex(pal.shadowHex, pal.midHex, 0.4);
    ctx.beginPath();
    ctx.moveTo(bx, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(w * 1.1, h * 1.1);
    ctx.lineTo(-w * 0.1, h * 1.1);
    ctx.closePath();
    ctx.fill();
    // Distant doorway
    ctx.fillStyle = mixHex(pal.shadowHex, '#020203', 0.75);
    ctx.fillRect(w * 0.44, by + bh * 0.22, w * 0.12, bh * 0.78);
    // Subtle light strip under door
    ctx.fillStyle = rgba(pal.hiHex, 0.48);
    ctx.fillRect(w * 0.44, by + bh - 3, w * 0.12, 4);
  } else if (env.layout === 'interior_hearth') {
    // Wide open plaster/stone wall (>=55% clean for shadows)
    const wallGrad = ctx.createRadialGradient(w * 0.76, h * 0.56, 20, w * 0.65, h * 0.52, w * 0.72);
    wallGrad.addColorStop(0, litWall);
    wallGrad.addColorStop(0.45, midWall);
    wallGrad.addColorStop(1, darkWall);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);

    // Subtle horizontal plaster/wood wainscoting & floor
    ctx.fillStyle = darkWall;
    ctx.fillRect(-w * 0.15, h * 0.78, w * 1.3, h * 0.35);
    ctx.fillStyle = mixHex(darkWall, midWall, 0.35);
    ctx.fillRect(-w * 0.15, h * 0.76, w * 1.3, h * 0.025);

    // Vertical dark timber beams framing edges
    ctx.fillStyle = mixHex(pal.shadowHex, '#050403', 0.6);
    ctx.fillRect(w * 0.04, -h * 0.1, w * 0.045, h * 1.0);
    ctx.fillRect(w * 0.91, -h * 0.1, w * 0.05, h * 1.0);

    // Small round porthole window on upper-left
    const px = w * 0.19;
    const py = h * 0.31;
    const pr = Math.min(w, h) * 0.09;
    ctx.fillStyle = darkWall;
    ctx.beginPath();
    ctx.arc(px, py, pr + 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#18242D';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(pal.hiHex, 0.18);
    ctx.beginPath();
    ctx.arc(px - pr * 0.2, py - pr * 0.2, pr * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Right warm oil lamp glow
    const flick = env.hasFlicker ? 1 + Math.sin(localTime * 19) * 0.04 + Math.cos(localTime * 11) * 0.03 : 1;
    const lx = w * 0.82;
    const ly = h * 0.56;
    const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, Math.max(w, h) * 0.34 * flick);
    lg.addColorStop(0, rgba('#F2C27B', 0.46));
    lg.addColorStop(0.3, rgba(pal.hiHex, 0.18));
    lg.addColorStop(1, rgba(pal.shadowHex, 0));
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);

    // Subtle lamp silhouette on side table
    ctx.fillStyle = darkWall;
    ctx.fillRect(lx - w * 0.05, ly + h * 0.08, w * 0.14, h * 0.18);
    ctx.fillStyle = mixHex(pal.shadowHex, '#050403', 0.7);
    ctx.fillRect(lx - 10, ly - 10, 20, h * 0.09);
    ctx.fillStyle = rgba('#F4CE8B', 0.85 * flick);
    ctx.beginPath();
    ctx.ellipse(lx, ly + 8, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (env.layout === 'interior_stone') {
    // Damp low-key stone wall with subtle block variation
    ctx.fillStyle = midWall;
    ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
    const cols = 7;
    const rows = 5;
    const bw = (w * 1.2) / cols;
    const bh = (h * 0.82) / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const offset = (r % 2) * (bw * 0.5);
        const shade = (seededRand(r * 19 + c * 7) - 0.5) * 0.18;
        ctx.fillStyle = shade > 0 ? rgba(pal.hiHex, shade * 0.45) : rgba('#000000', -shade * 0.8);
        ctx.fillRect(-w * 0.15 + c * bw + offset + 3, -h * 0.05 + r * bh + 3, bw - 6, bh - 6);
      }
    }
    ctx.fillStyle = darkWall;
    ctx.fillRect(-w * 0.15, h * 0.78, w * 1.3, h * 0.32);
    // High narrow vent window
    ctx.fillStyle = rgba(pal.hiHex, 0.32);
    ctx.fillRect(w * 0.68, h * 0.12, w * 0.16, h * 0.06);
  } else if (env.layout === 'mirror_frame') {
    ctx.fillStyle = darkWall;
    ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
    const fw = w * 0.56;
    const fh = h * 0.72;
    const fx = (w - fw) * 0.5;
    const fy = h * 0.12;
    ctx.fillStyle = mixHex(pal.shadowHex, pal.midHex, 0.25);
    ctx.fillRect(fx - 18, fy - 18, fw + 36, fh + 36);
    const glass = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
    glass.addColorStop(0, litWall);
    glass.addColorStop(0.5, midWall);
    glass.addColorStop(1, darkWall);
    ctx.fillStyle = glass;
    ctx.fillRect(fx, fy, fw, fh);
    // Soft diagonal glass sheen
    ctx.fillStyle = rgba(pal.hiHex, 0.12);
    ctx.beginPath();
    ctx.moveTo(fx + fw * 0.1, fy);
    ctx.lineTo(fx + fw * 0.28, fy);
    ctx.lineTo(fx, fy + fh * 0.42);
    ctx.lineTo(fx, fy + fh * 0.18);
    ctx.closePath();
    ctx.fill();
  } else {
    // doorway_frame
    ctx.fillStyle = darkWall;
    ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
    const dw = w * 0.38;
    const dh = h * 0.78;
    const dx = (w - dw) * 0.5;
    const dy = h * 0.14;
    const openGrad = ctx.createLinearGradient(0, dy, 0, dy + dh);
    openGrad.addColorStop(0, rgba(pal.hiHex, 0.52));
    openGrad.addColorStop(1, rgba(pal.midHex, 0.42));
    ctx.fillStyle = openGrad;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = mixHex(pal.shadowHex, '#020203', 0.6);
    ctx.fillRect(-w * 0.15, h * 0.86, w * 1.3, h * 0.25);
  }

  // Subtle matte texture wash on back wall
  const grain = getGrainCanvas();
  if (grain) {
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = pat;
      ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ── Decoupled Independent Wall Shadow ─────────────────────────────────────────
function drawDecoupledShadow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localTime: number,
  pal: PaletteEntry,
) {
  ctx.save();
  const driftX = Math.sin(localTime * 0.55) * 42 + localTime * 11;
  const lean = Math.sin(localTime * 0.8) * 0.08 + 0.06;
  const sx = w * 0.62 + driftX;
  const sy = h * 0.82;
  ctx.translate(sx, sy);
  ctx.rotate(lean);
  ctx.fillStyle = rgba(mixHex(pal.shadowHex, '#000000', 0.88), 0.56);

  // Elongated eerie silhouette (zero outlines)
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.38, w * 0.065, h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, -h * 0.72, w * 0.036, h * 0.068, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // Slowly raising shadow arm
  const armAngle = -0.35 - Math.min(0.9, localTime * 0.28);
  ctx.save();
  ctx.translate(w * 0.04, -h * 0.52);
  ctx.rotate(armAngle);
  ctx.fillRect(0, -10, w * 0.14, 18);
  ctx.restore();
  ctx.restore();
}

// ── Planar Lineless 2.5D Cut-Out Puppet ───────────────────────────────────────
interface PuppetDrawOpts {
  x: number;
  y: number;
  scale: number;
  facing: FacingDir;
  shot: ShotDef;
  pal: PaletteEntry;
  localTime: number;
  isPrimary: boolean;
  neutralSheet?: boolean;
  voiceLevel?: number | null;
  isWhiteStudio?: boolean;
  studioFloorY?: number;
  studioCharHeightPx?: number;
  doorState?: DoorAnimationState | null;
}

function drawSpritePuppet(
  ctx: CanvasRenderingContext2D,
  char: CharacterDef,
  rig: CharacterSpriteRig,
  opts: PuppetDrawOpts,
) {
  const {
    x,
    y,
    scale,
    facing,
    shot,
    pal,
    localTime,
    isPrimary,
    neutralSheet,
    isWhiteStudio,
    studioFloorY,
    studioCharHeightPx,
    doorState,
  } = opts;
  const headImg = rig.headUrl ? getSpriteImage(rig.headUrl) : null;
  const bodyImg = rig.bodyUrl ? getSpriteImage(rig.bodyUrl) : null;
  const fullImg = getSpriteImage(rig.fullUrl);

  const hasSplit = Boolean(
    headImg && headImg.complete && headImg.naturalWidth > 0 &&
    bodyImg && bodyImg.complete && bodyImg.naturalWidth > 0,
  );
  const hasFull = Boolean(fullImg && fullImg.complete && fullImg.naturalWidth > 0);
  if (!hasSplit && !hasFull) return false;

  // Map sprite rig into procedural puppet local units (eye line at local y = -89, head height ~128)
  const headSpan = Math.max(0.14, rig.neckPivot.y);
  const totalH = (128 / headSpan) * char.headRatio;
  const totalW = totalH * rig.aspect;
  const eyeLocalY = rig.leftEye.y * totalH;
  const topY = -89 - eyeLocalY;
  const leftX = -totalW * 0.5;

  const isBack = facing === 'back';
  const dirShift = facing === 'left_34' ? -1 : facing === 'right_34' ? 1 : 0;
  const breath = char.uncanny || neutralSheet ? 0 : Math.sin(localTime * 1.8) * 0.013;

  // Deterministic character seed for irregular blinking, micro-saccades, and head phrasing
  const charSeed =
    (char.code.charCodeAt(4) || 1) * 1.37 + (char.code.charCodeAt(5) || 2) * 0.83;
  const perf =
    !isBack && !neutralSheet
      ? evaluateFacePerformance({
          text: shot.subtitle,
          duration: shot.duration,
          localTime,
          isTalkingShot: shot.motionType === 'talk' && isPrimary,
          emotion: shot.emotion,
          highlightWords: shot.highlightWords,
          blinkMode: shot.blinkMode,
          uncanny: char.uncanny,
          gazeTarget: shot.gazeTarget,
          seed: charSeed,
          voiceLevel: isPrimary ? opts.voiceLevel : null,
        })
      : null;

  // Route full-body articulated motions to the multi-part skeleton rig when limb slices are available
  const useArticulated =
    Boolean(rig.limbs) &&
    !neutralSheet &&
    !isBack &&
    isPrimary &&
    ARTICULATED_MOTIONS.has(shot.motionType) &&
    typeof studioFloorY === 'number' &&
    typeof studioCharHeightPx === 'number';
  if (useArticulated) {
    const rendered = renderArticulatedSpritePuppet({
      ctx,
      rig,
      getSprite: getSpriteImage,
      x,
      floorY: studioFloorY!,
      charHeightPx: studioCharHeightPx!,
      motionType: shot.motionType,
      localTime,
      duration: shot.duration,
      perf,
      emotion: shot.emotion,
      keyLightSide: shot.keyLightSide,
      uncanny: char.uncanny,
      isWhiteStudio: Boolean(isWhiteStudio),
      doorState,
    });
    if (rendered) return true;
  }

  const headSway =
    char.uncanny || neutralSheet
      ? 0
      : perf
        ? perf.headRoll
        : Math.sin(localTime * 1.05) * 0.014;

  let headTurnExtra = 0;
  let headBob =
    char.uncanny || neutralSheet
      ? 0
      : Math.sin(localTime * 1.8 - 0.5) * 1.4 + (perf ? perf.headPitch * 2.4 : 0);
  const headYawShift = !char.uncanny && !neutralSheet && perf ? perf.headYaw * 1.4 : 0;
  if (!neutralSheet && isPrimary && shot.motionType === 'head_turn') {
    const p = easeValue(localTime / Math.max(0.6, shot.duration * 0.45), shot.easing);
    headTurnExtra = (p - 0.5) * 0.085;
  }
  if (!neutralSheet && isPrimary && shot.motionType === 'step_jump') {
    const p = Math.max(0, 1 - Math.abs(localTime - 0.6) * 4);
    headBob -= p * 18;
    headTurnExtra -= p * 0.06;
  }
  const walkBob =
    !neutralSheet && isPrimary && (shot.motionType === 'walk' || shot.motionType === 'run')
      ? Math.abs(Math.sin(localTime * (shot.motionType === 'run' ? 9.5 : 4.6))) * 9
      : 0;
  const riseOffset =
    !neutralSheet && isPrimary && shot.motionType === 'sit_rise'
      ? (1 - easeValue(localTime / 1.1, 'ease-in-out')) * 42
      : 0;

  // Render into offscreen buffer sized to the sprite's screen-space bounds for crisp chiaroscuro compositing
  const drawScaleX = scale * (dirShift !== 0 && !neutralSheet ? 0.95 : 1.0);
  const drawScaleY = scale;
  const padPx = 48;
  const bufW = Math.max(120, Math.min(1280, Math.ceil(totalW * Math.abs(drawScaleX) + padPx * 2)));
  const bufH = Math.max(120, Math.min(1280, Math.ceil(totalH * drawScaleY + padPx * 2)));
  const buf = getPuppetBuffer(bufW, bufH);
  if (!buf) return false;
  const bctx = buf.getContext('2d');
  if (!bctx) return false;

  const fitScale = Math.min((bufW - padPx * 2) / totalW, (bufH - padPx * 2) / totalH);
  const ox = bufW * 0.5;
  const oy = padPx - topY * fitScale;

  bctx.save();
  bctx.clearRect(0, 0, bufW, bufH);
  bctx.translate(ox, oy);
  bctx.scale(fitScale, fitScale);

  const pivotX = leftX + rig.neckPivot.x * totalW;
  const pivotY = topY + rig.neckPivot.y * totalH;

  // 1. Body layer (anchored near lower torso for gentle vertical breathing)
  const breathAnchorY = topY + totalH * 0.58;
  bctx.save();
  bctx.translate(0, breathAnchorY);
  bctx.scale(1 - breath * 0.28, 1 + breath);
  bctx.translate(0, -breathAnchorY);
  if (hasSplit && bodyImg) {
    bctx.drawImage(bodyImg, leftX, topY, totalW, totalH);
  } else if (fullImg) {
    bctx.drawImage(fullImg, leftX, topY, totalW, totalH);
  }
  bctx.restore();

  // 2. Head layer (rotates & nods around calibrated neck/scarf knot pivot)
  const sliceRatio =
    hasSplit && headImg && bodyImg
      ? rig.headSliceRatio ?? headImg.naturalHeight / Math.max(1, bodyImg.naturalHeight)
      : 1;

  bctx.save();
  bctx.translate(pivotX + dirShift * 1.5 + headYawShift, pivotY + headBob + breath * totalH * 0.16);
  bctx.rotate(headSway + headTurnExtra);
  bctx.translate(-pivotX, -pivotY);

  if (hasSplit && headImg) {
    bctx.drawImage(headImg, leftX, topY, totalW, totalH * sliceRatio);
  }

  // 3. Anatomical pixel-warped 2.5D facial performance (Turkish phonetic lip-sync + micro-expressions)
  if (!isBack && !neutralSheet) {
    const faceSource = hasSplit && headImg ? headImg : fullImg;
    if (perf && faceSource) {
      renderWarpedFace({
        ctx: bctx,
        sourceImg: faceSource,
        rig,
        leftX,
        topY,
        totalW,
        totalH,
        sliceRatio,
        perf,
        emotion: shot.emotion,
        keyLightSide: shot.keyLightSide,
        uncanny: char.uncanny,
      });
    }

    // Sweat drop & tears overlay
    if (isPrimary && shot.showSweat) {
      const sx = leftX + (rig.rightEye.x + 0.12) * totalW;
      const sy = topY + (rig.rightEye.y - 0.02) * totalH + ((localTime * 16) % 24);
      bctx.fillStyle = 'rgba(210, 228, 236, 0.72)';
      bctx.beginPath();
      bctx.ellipse(sx, sy, 2.2, 4.2, 0, 0, Math.PI * 2);
      bctx.fill();
    }
    if (isPrimary && shot.showTears) {
      bctx.fillStyle = 'rgba(204, 226, 238, 0.56)';
      [rig.leftEye, rig.rightEye].forEach((eye, i) => {
        const tx = leftX + eye.x * totalW;
        const ty = topY + (eye.y + eye.ry) * totalH;
        bctx.fillRect(tx - 1, ty, 2.2, 16 + Math.sin(localTime * 2.8 + i) * 3);
      });
    }
  }
  bctx.restore(); // end head

  // 4. Chiaroscuro palette lighting & rim-light integration (skip on pure white studio cyclorama)
  const lightSign = shot.keyLightSide === 'left' ? -1 : shot.keyLightSide === 'right' ? 1 : 0;
  if (!neutralSheet && !isWhiteStudio) {
    bctx.save();
    bctx.globalCompositeOperation = 'source-atop';

    if (isBack) {
      bctx.fillStyle = rgba(mixHex(pal.shadowHex, '#020203', 0.86), 0.94);
      bctx.fillRect(leftX - 40, topY - 40, totalW + 80, totalH + 80);
    } else {
      // Ambient shadow harmonization weighted by palette darkness
      const darkness = Math.max(0.14, Math.min(0.46, (50 - pal.luminance) / 92));
      bctx.fillStyle = rgba(pal.shadowHex, darkness);
      bctx.fillRect(leftX - 40, topY - 40, totalW + 80, totalH + 80);

      // Directional split / Rembrandt shading
      const x0 = lightSign < 0 ? leftX : lightSign > 0 ? leftX + totalW : 0;
      const x1 = lightSign < 0 ? leftX + totalW : lightSign > 0 ? leftX : 0;
      const y0 = shot.keyLightSide === 'top' ? topY : shot.keyLightSide === 'bottom' ? topY + totalH : topY + totalH * 0.15;
      const y1 = shot.keyLightSide === 'top' ? topY + totalH : shot.keyLightSide === 'bottom' ? topY : topY + totalH * 0.45;
      const sg = bctx.createLinearGradient(x0, y0, x1, y1);
      sg.addColorStop(0, rgba(pal.hiHex, 0.28));
      sg.addColorStop(0.42, 'rgba(0,0,0,0)');
      sg.addColorStop(0.76, rgba(pal.shadowHex, 0.56));
      sg.addColorStop(1, rgba(mixHex(pal.shadowHex, '#030305', 0.72), 0.74));
      bctx.fillStyle = sg;
      bctx.fillRect(leftX - 40, topY - 40, totalW + 80, totalH + 80);
    }
    bctx.restore();
  }
  bctx.restore(); // end offscreen buffer

  // 5. Blit composited puppet onto main canvas with crisp directional rim glow
  ctx.save();
  ctx.translate(x, y - walkBob + riseOffset);
  ctx.scale(drawScaleX / fitScale, drawScaleY / fitScale);

  const blurActive =
    !neutralSheet && isPrimary && shot.motionType === 'blur_turn' && localTime > 0.7 && localTime < 1.15;
  if (blurActive) {
    ctx.globalAlpha = 0.76;
    ctx.translate(Math.sin(localTime * 60) * 14, 0);
  }

  if (!neutralSheet && !isWhiteStudio && lightSign !== 0) {
    ctx.shadowColor = rgba(pal.hiHex, isBack ? 0.72 : 0.48);
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = lightSign * 3.5;
    ctx.shadowOffsetY = -1;
  }
  ctx.drawImage(buf, -ox, -oy);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.restore();

  // 6. Cold breath plume in front of mouth (drawn above chiaroscuro shadow)
  if (!neutralSheet && isPrimary && shot.showBreath && !isBack) {
    const bp = (localTime * 0.65) % 1;
    if (bp < 0.7) {
      const ba = Math.sin((bp / 0.7) * Math.PI) * 0.28;
      const bmx = x + (leftX + rig.mouth.x * totalW) * drawScaleX;
      const bmy = y - walkBob + riseOffset + (topY + rig.mouth.y * totalH) * drawScaleY;
      ctx.save();
      ctx.fillStyle = `rgba(210, 224, 232, ${ba})`;
      ctx.beginPath();
      ctx.ellipse(
        bmx + (dirShift || 1) * (10 + bp * 38) * scale,
        bmy - bp * 14 * scale,
        (10 + bp * 20) * scale,
        (6 + bp * 12) * scale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }
  }

  return true;
}

function drawPuppet(ctx: CanvasRenderingContext2D, char: CharacterDef, opts: PuppetDrawOpts) {
  if (char.spriteRig) {
    drawSpritePuppet(ctx, char, char.spriteRig, opts);
    return;
  }
  const { x, y, scale, facing, shot, pal, localTime, isPrimary, neutralSheet } = opts;

  const isBack = facing === 'back';
  const dirShift = facing === 'left_34' ? -1 : facing === 'right_34' ? 1 : 0;
  const breath = char.uncanny || neutralSheet ? 0 : Math.sin(localTime * 1.8) * 0.015;
  const headSway =
    char.uncanny || neutralSheet
      ? 0
      : shot.motionType === 'talk' && isPrimary
        ? Math.sin(localTime * 3.1) * 0.045
        : Math.sin(localTime * 1.1) * 0.014;

  let headTurnExtra = 0;
  if (!neutralSheet && isPrimary && shot.motionType === 'head_turn') {
    const p = easeValue(localTime / Math.max(0.6, shot.duration * 0.45), shot.easing);
    headTurnExtra = (p - 0.5) * 0.09;
  }
  if (!neutralSheet && isPrimary && shot.motionType === 'step_jump') {
    const p = Math.max(0, 1 - Math.abs(localTime - 0.6) * 4);
    headTurnExtra -= p * 0.12;
  }

  const walkBob =
    !neutralSheet && isPrimary && (shot.motionType === 'walk' || shot.motionType === 'run')
      ? Math.abs(Math.sin(localTime * (shot.motionType === 'run' ? 9.5 : 4.6))) * 10
      : 0;
  const riseOffset =
    !neutralSheet && isPrimary && shot.motionType === 'sit_rise'
      ? (1 - easeValue(localTime / 1.1, 'ease-in-out')) * 44
      : 0;

  const archH = char.archetype === 'elongated' ? 1.18 : char.archetype === 'elder' ? 0.94 : 1.0;
  const shoulderW = 86 * char.shoulderWidth;
  const neckH = 44 * char.neckLength * archH;
  const headW = 54 * char.headRatio;
  const headH = 68 * char.headRatio * archH;

  // Palette-harmonized skin & clothing
  const tintAmt = neutralSheet ? 0 : 0.24;
  const skinBase = mixHex(char.skinTone, pal.midHex, tintAmt * 0.65);
  const skinLit = mixHex(skinBase, pal.hiHex, neutralSheet ? 0.12 : 0.36);
  const skinDark = mixHex(char.shadowTint, pal.shadowHex, neutralSheet ? 0.15 : 0.55);
  const outfitBase = mixHex(char.outfitColor, pal.shadowHex, tintAmt);
  const outfitDark = mixHex(outfitBase, '#040406', 0.45);
  const outfitAccent = mixHex(char.outfitAccent, pal.midHex, tintAmt * 0.6);
  const rimCol = neutralSheet ? 'rgba(255,255,255,0.12)' : rgba(pal.hiHex, 0.52);

  const lightSign = shot.keyLightSide === 'left' ? -1 : shot.keyLightSide === 'right' ? 1 : 0;

  ctx.save();
  ctx.translate(x, y - walkBob + riseOffset);
  ctx.scale(scale, scale);

  // Subtle blur ghost for blur_turn
  const blurActive = !neutralSheet && isPrimary && shot.motionType === 'blur_turn' && localTime > 0.7 && localTime < 1.15;
  if (blurActive) {
    ctx.globalAlpha = 0.75;
    ctx.translate(Math.sin(localTime * 60) * 14, 0);
  }

  // ── Legs (visible in WS / MS) ──
  const stride =
    !neutralSheet && isPrimary && (shot.motionType === 'walk' || shot.motionType === 'run')
      ? Math.sin(localTime * (shot.motionType === 'run' ? 9.5 : 4.6)) * 22
      : 0;
  ctx.fillStyle = outfitDark;
  ctx.fillRect(-shoulderW * 0.28 + stride * 0.4, 210, 26, 175);
  ctx.fillRect(shoulderW * 0.28 - 26 - stride * 0.4, 210, 26, 175);

  // ── Torso (simplified geometric matte cut-out) ──
  ctx.save();
  ctx.scale(1, 1 + breath);
  const torsoGrad = ctx.createLinearGradient(-shoulderW, 0, shoulderW, 0);
  torsoGrad.addColorStop(0, lightSign < 0 ? outfitBase : outfitDark);
  torsoGrad.addColorStop(0.5, outfitBase);
  torsoGrad.addColorStop(1, lightSign > 0 ? outfitBase : outfitDark);
  ctx.fillStyle = torsoGrad;

  ctx.beginPath();
  ctx.moveTo(-shoulderW * 0.56, 20);
  ctx.quadraticCurveTo(0, 6, shoulderW * 0.56, 20);
  ctx.lineTo(shoulderW * 0.46, 224);
  ctx.lineTo(-shoulderW * 0.46, 224);
  ctx.closePath();
  ctx.fill();

  // Outfit pattern
  if (char.outfitPattern === 'vest' && !isBack) {
    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.moveTo(-shoulderW * 0.34, 18);
    ctx.lineTo(-10, 96);
    ctx.lineTo(-10, 220);
    ctx.lineTo(-shoulderW * 0.42, 220);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(shoulderW * 0.34, 18);
    ctx.lineTo(10, 96);
    ctx.lineTo(10, 220);
    ctx.lineTo(shoulderW * 0.42, 220);
    ctx.closePath();
    ctx.fill();
    // Inner shirt V
    ctx.fillStyle = mixHex(pal.hiHex, '#C9BEB0', 0.45);
    ctx.beginPath();
    ctx.moveTo(-18, 16);
    ctx.lineTo(18, 16);
    ctx.lineTo(0, 88);
    ctx.closePath();
    ctx.fill();
  } else if (char.outfitPattern === 'stripes') {
    ctx.fillStyle = rgba(outfitAccent, 0.35);
    for (let sy = 44; sy < 210; sy += 26) {
      ctx.fillRect(-shoulderW * 0.45, sy, shoulderW * 0.9, 8);
    }
  } else if (char.outfitPattern === 'dots') {
    ctx.fillStyle = rgba(outfitAccent, 0.42);
    for (let sy = 46; sy < 200; sy += 30) {
      for (let sx = -32; sx <= 32; sx += 24) {
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (!isBack) {
    // Simple matte collar
    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.moveTo(-24, 15);
    ctx.lineTo(0, 52);
    ctx.lineTo(24, 15);
    ctx.lineTo(14, 12);
    ctx.lineTo(0, 38);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();
  }

  // Rim highlight on lit shoulder
  if (lightSign !== 0) {
    ctx.fillStyle = rimCol;
    ctx.beginPath();
    ctx.ellipse(lightSign * shoulderW * 0.52, 56, 3.5, 42, lightSign * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Articulated Puppet Arms (with subtle circular pivot seams) ──
  const drawArm = (side: -1 | 1) => {
    ctx.save();
    ctx.translate(side * shoulderW * 0.52, 34);
    let upperAng = side * 0.14;
    let lowerAng = side * -0.06;
    if (!neutralSheet && isPrimary && side === 1) {
      if (shot.motionType === 'gesture_point') {
        upperAng = -1.15 + Math.sin(localTime * 2) * 0.06;
        lowerAng = -0.35;
      } else if (shot.motionType === 'hand_hold_lantern') {
        upperAng = -0.72;
        lowerAng = -0.82;
      } else if (shot.motionType === 'talk') {
        upperAng = 0.06 - Math.sin(localTime * 2.1) * 0.18;
        lowerAng = -0.38 - Math.cos(localTime * 2.1) * 0.12;
      }
    }
    ctx.rotate(upperAng);
    ctx.fillStyle = side === lightSign ? outfitBase : outfitDark;
    ctx.beginPath();
    ctx.roundRect(-13, -8, 26, 86, 12);
    ctx.fill();
    // Subtle exposed puppet joint dot at shoulder
    ctx.fillStyle = rgba('#000000', 0.22);
    ctx.beginPath();
    ctx.arc(0, 2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Forearm
    ctx.translate(0, 74);
    ctx.rotate(lowerAng);
    ctx.fillStyle = side === lightSign ? outfitBase : outfitDark;
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 76, 10);
    ctx.fill();
    // Elbow pivot seam
    ctx.fillStyle = rgba('#000000', 0.2);
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Simple painted hand tip
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.ellipse(0, 76, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brass lantern if holding
    if (!neutralSheet && isPrimary && side === 1 && shot.motionType === 'hand_hold_lantern') {
      ctx.save();
      ctx.translate(4, 96);
      ctx.rotate(-(upperAng + lowerAng));
      const fl = 1 + Math.sin(localTime * 17) * 0.05;
      const lg = ctx.createRadialGradient(0, 18, 2, 0, 18, 130 * fl);
      lg.addColorStop(0, 'rgba(246, 200, 120, 0.72)');
      lg.addColorStop(0.35, 'rgba(203, 143, 88, 0.22)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, 18, 130 * fl, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2B2219';
      ctx.fillRect(-13, 0, 26, 6);
      ctx.fillRect(-13, 30, 26, 7);
      ctx.fillStyle = '#F7CF86';
      ctx.fillRect(-9, 6, 18, 24);
      ctx.restore();
    }
    ctx.restore();
  };
  drawArm(-1);
  drawArm(1);
  ctx.restore(); // end torso

  // ── Long Narrow Neck + Collarbone Shadow ──
  ctx.fillStyle = skinDark;
  ctx.beginPath();
  ctx.moveTo(-16, 22);
  ctx.lineTo(-14, -neckH + 8);
  ctx.lineTo(14, -neckH + 8);
  ctx.lineTo(16, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = skinBase;
  ctx.fillRect(-11 + lightSign * 2, -neckH + 14, 16, neckH - 12);
  // Cast shadow under chin
  ctx.fillStyle = rgba('#000000', 0.36);
  ctx.beginPath();
  ctx.ellipse(0, -neckH + 14, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Head Group ──
  ctx.save();
  ctx.translate(0, -neckH - headH * 0.42);
  ctx.rotate(headSway + headTurnExtra);

  // Back hair layer for long hair / headscarf
  if (char.hairStyle === 'long_block' || char.hairStyle === 'headscarf') {
    ctx.fillStyle = mixHex(char.hairColor, pal.shadowHex, tintAmt * 0.8);
    ctx.beginPath();
    ctx.moveTo(-headW * 1.15, -headH * 0.25);
    ctx.quadraticCurveTo(0, -headH * 1.12, headW * 1.15, -headH * 0.25);
    ctx.lineTo(headW * 1.25, headH * 0.92);
    ctx.lineTo(-headW * 1.25, headH * 0.92);
    ctx.closePath();
    ctx.fill();
  }

  // Ears
  if (dirShift <= 0) {
    ctx.fillStyle = skinDark;
    ctx.beginPath();
    ctx.ellipse(-headW * 0.96, 4, 8, 15, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  if (dirShift >= 0) {
    ctx.fillStyle = skinDark;
    ctx.beginPath();
    ctx.ellipse(headW * 0.96, 4, 8, 15, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Planar sculpted head silhouette (squared jaw, zero stroke)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-headW * 0.86, -headH * 0.42);
  ctx.quadraticCurveTo(-headW * 0.92, -headH * 0.98, 0, -headH * 0.98);
  ctx.quadraticCurveTo(headW * 0.92, -headH * 0.98, headW * 0.86, -headH * 0.42);
  ctx.lineTo(headW * 0.9, headH * 0.26);
  ctx.lineTo(headW * 0.56, headH * 0.72);
  ctx.lineTo(headW * 0.22, headH * 0.94);
  ctx.lineTo(-headW * 0.22, headH * 0.94);
  ctx.lineTo(-headW * 0.56, headH * 0.72);
  ctx.lineTo(-headW * 0.9, headH * 0.26);
  ctx.closePath();
  ctx.fillStyle = isBack ? mixHex(char.hairColor, pal.shadowHex, tintAmt) : skinBase;
  ctx.fill();
  ctx.clip();

  if (!isBack) {
    // Split / Rembrandt directional shading plane
    if (!neutralSheet) {
      const shadeGrad = ctx.createLinearGradient(
        lightSign < 0 ? -headW : headW,
        shot.keyLightSide === 'top' ? -headH : shot.keyLightSide === 'bottom' ? headH : -headH * 0.2,
        lightSign < 0 ? headW * 0.85 : -headW * 0.85,
        headH * 0.5,
      );
      shadeGrad.addColorStop(0, rgba(skinLit, 0.78));
      shadeGrad.addColorStop(0.42, rgba(skinBase, 0.08));
      shadeGrad.addColorStop(0.68, rgba(skinDark, 0.72));
      shadeGrad.addColorStop(1, rgba(mixHex(skinDark, '#040406', 0.55), 0.92));
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(-headW * 1.2, -headH * 1.2, headW * 2.4, headH * 2.4);
    }

    // Cheekbone planar facets (clay/wood puppet sculpt feel)
    const fx = dirShift * headW * 0.19;
    ctx.fillStyle = rgba(skinDark, 0.26);
    ctx.beginPath();
    ctx.moveTo(-headW * 0.85 + fx * 0.3, 18);
    ctx.lineTo(-headW * 0.34 + fx * 0.4, 34);
    ctx.lineTo(-headW * 0.52 + fx * 0.4, headH * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(headW * 0.85 + fx * 0.3, 18);
    ctx.lineTo(headW * 0.34 + fx * 0.4, 34);
    ctx.lineTo(headW * 0.52 + fx * 0.4, headH * 0.68);
    ctx.closePath();
    ctx.fill();

    // Subtle matte nose (lineless shadow strip + lit bridge)
    ctx.fillStyle = rgba(skinDark, 0.52);
    ctx.beginPath();
    ctx.moveTo(fx - 2, -12);
    ctx.lineTo(fx + 5 + dirShift * 2, 16);
    ctx.lineTo(fx - 4, 21);
    ctx.lineTo(fx - 6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(skinLit, 0.46);
    ctx.fillRect(fx - 2 + (lightSign < 0 ? -2 : 0), -11, 3.2, 24);

    // ── Eyes (3-layer masked) ──
    const blink = computeBlink(shot, char, localTime);
    const emo = neutralSheet ? 'neutral' : shot.emotion;
    const isWide = emo === 'fear' || emo === 'shock' || emo === 'uncanny' || char.uncanny;
    const eyeH = (isWide ? 11.5 : emo === 'suspicious' || emo === 'anger' ? 6.8 : 8.5) * (1 - blink * 0.96);
    const eyeW = 14.5;
    const eyeY = -10;
    const eyeSpan = headW * 0.42;

    let gx = 0;
    let gy = 0;
    if (!neutralSheet) {
      if (shot.gazeTarget === 'left') gx = -4.2;
      else if (shot.gazeTarget === 'right') gx = 4.2;
      else if (shot.gazeTarget === 'up') gy = -2.8;
      else if (shot.gazeTarget === 'down') gy = 3.0;
      if (!char.uncanny) {
        gx += Math.sin(localTime * 1.7) * 0.7;
      }
    }

    [-1, 1].forEach((side) => {
      const ex = fx + side * eyeSpan;
      // Eye socket soft shadow
      ctx.fillStyle = rgba(skinDark, 0.42);
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 1, eyeW * 1.22, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sclera mask
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeW, Math.max(0.8, eyeH), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#D9D3C8';
      ctx.fill();
      ctx.clip();

      // Iris & Pupil
      const pupilR = emo === 'shock' || emo === 'fear' ? 2.6 : 3.7;
      ctx.fillStyle = '#382B22';
      ctx.beginPath();
      ctx.arc(ex + gx, eyeY + gy, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0D0B0A';
      ctx.beginPath();
      ctx.arc(ex + gx, eyeY + gy, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Single directional catchlight (suppressed in uncanny)
      if (!char.uncanny && emo !== 'uncanny') {
        ctx.fillStyle = 'rgba(255,250,240,0.88)';
        ctx.beginPath();
        ctx.arc(ex + gx + (lightSign < 0 ? -2.2 : 2.2), eyeY + gy - 2.0, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(215,245,235,0.48)';
        ctx.beginPath();
        ctx.arc(ex + gx, eyeY + gy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Upper eyelid shadow
      ctx.fillStyle = rgba(skinDark, 0.45);
      ctx.fillRect(ex - eyeW - 2, eyeY - eyeH - 2, eyeW * 2 + 4, 4);
      ctx.restore();

      // Independent planar eyebrow
      let browTilt = 0;
      let browY = eyeY - 17;
      if (emo === 'anger') {
        browTilt = side * -0.28;
        browY += 4;
      } else if (emo === 'suspicious') {
        browTilt = side === -1 ? 0.14 : -0.22;
        browY += side === 1 ? 3 : -2;
      } else if (emo === 'anxious' || emo === 'sad') {
        browTilt = side * 0.24;
        browY -= 2;
      } else if (emo === 'fear' || emo === 'shock') {
        browTilt = side * 0.2;
        browY -= 7;
      } else if (emo === 'joy') {
        browY -= 4;
      }
      ctx.save();
      ctx.translate(ex, browY);
      ctx.rotate(browTilt);
      ctx.fillStyle = mixHex(char.hairColor, pal.shadowHex, 0.35);
      ctx.beginPath();
      ctx.roundRect(-eyeW * 1.05, -2.8, eyeW * 2.1, 5.2, 2);
      ctx.fill();
      ctx.restore();
    });

    // Distinctive marks
    if (char.distinctiveMark === 'glasses') {
      ctx.fillStyle = rgba('#DCE6EC', 0.14);
      [-1, 1].forEach((side) => {
        const ex = fx + side * eyeSpan;
        ctx.beginPath();
        ctx.arc(ex, eyeY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(28, 24, 20, 0.72)';
        ctx.lineWidth = 2.1;
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(fx - eyeSpan + 17, eyeY);
      ctx.lineTo(fx + eyeSpan - 17, eyeY);
      ctx.strokeStyle = 'rgba(28, 24, 20, 0.72)';
      ctx.lineWidth = 2.1;
      ctx.stroke();
    } else if (char.distinctiveMark === 'scar_left') {
      ctx.fillStyle = rgba('#4D231B', 0.55);
      ctx.save();
      ctx.translate(fx - headW * 0.44, 18);
      ctx.rotate(0.45);
      ctx.fillRect(-1.5, -14, 3, 28);
      ctx.restore();
    } else if (char.distinctiveMark === 'mole_left' || char.distinctiveMark === 'mole_right') {
      const ms = char.distinctiveMark === 'mole_left' ? -1 : 1;
      ctx.fillStyle = rgba('#2A1C16', 0.72);
      ctx.beginPath();
      ctx.arc(fx + ms * headW * 0.42, 24, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Facial hair (below eyes)
    const beardCol = mixHex(char.hairColor, pal.shadowHex, 0.35);
    if (char.facialHair === 'beard') {
      ctx.fillStyle = beardCol;
      ctx.beginPath();
      ctx.moveTo(-headW * 0.88, 22);
      ctx.quadraticCurveTo(fx, 32, headW * 0.88, 22);
      ctx.lineTo(headW * 0.58, headH * 0.98);
      ctx.lineTo(-headW * 0.58, headH * 0.98);
      ctx.closePath();
      ctx.fill();
    } else if (char.facialHair === 'stubble') {
      ctx.fillStyle = rgba(beardCol, 0.34);
      ctx.fillRect(-headW * 0.85, 26, headW * 1.7, headH * 0.72);
    }

    // ── Mouth (7-pose stepped viseme) ──
    const my = 38;
    const vis = neutralSheet ? 0 : computeViseme(shot, localTime);
    ctx.fillStyle = '#1D0F0D';
    if (vis === 6) {
      // Extreme shock vertical dark oval (SKILL.md signature climax mouth)
      ctx.beginPath();
      ctx.ellipse(fx, my + 8, 15, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (vis === 3) {
      ctx.beginPath();
      ctx.ellipse(fx, my + 2, 13, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (vis === 4) {
      ctx.beginPath();
      ctx.ellipse(fx, my + 2, 8.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (vis === 5) {
      ctx.beginPath();
      ctx.roundRect(fx - 15, my - 2, 30, 5.5, 3);
      ctx.fill();
    } else if (vis === 2) {
      ctx.beginPath();
      ctx.ellipse(fx, my + 1, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (vis === 1) {
      ctx.beginPath();
      ctx.ellipse(fx, my, 9, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Closed expression mouth
      ctx.strokeStyle = rgba('#2B1714', 0.82);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (emo === 'joy' || emo === 'uncanny') {
        const lift = emo === 'uncanny' ? 11 : 6;
        ctx.moveTo(fx - 16, my - 2);
        ctx.quadraticCurveTo(fx, my + lift, fx + 16, my - 2);
      } else if (emo === 'sad' || emo === 'fear' || emo === 'anxious') {
        ctx.moveTo(fx - 14, my + 4);
        ctx.quadraticCurveTo(fx, my - 4, fx + 14, my + 4);
      } else {
        ctx.moveTo(fx - 13, my);
        ctx.lineTo(fx + 13, my);
      }
      ctx.stroke();
    }

    if (char.facialHair === 'mustache' || char.facialHair === 'beard') {
      ctx.fillStyle = beardCol;
      ctx.beginPath();
      ctx.moveTo(fx - 20, my - 6);
      ctx.quadraticCurveTo(fx, my - 13, fx + 20, my - 6);
      ctx.quadraticCurveTo(fx, my - 2, fx - 20, my - 6);
      ctx.fill();
    }

    // Sweat drop & tears overlay
    if (!neutralSheet && isPrimary && shot.showSweat) {
      const sy = -34 + ((localTime * 18) % 38);
      ctx.fillStyle = 'rgba(205, 224, 232, 0.72)';
      ctx.beginPath();
      ctx.ellipse(fx + headW * 0.62, sy, 3.2, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!neutralSheet && isPrimary && shot.showTears) {
      ctx.fillStyle = 'rgba(200, 222, 235, 0.55)';
      ctx.fillRect(fx - eyeSpan - 1.5, eyeY + 8, 2.8, 22 + Math.sin(localTime * 3) * 4);
      ctx.fillRect(fx + eyeSpan - 1.5, eyeY + 8, 2.8, 18 + Math.cos(localTime * 3) * 4);
    }

    // Rim light inside head contour
    if (lightSign !== 0 && !neutralSheet) {
      ctx.fillStyle = rimCol;
      ctx.fillRect(lightSign > 0 ? headW * 0.8 : -headW * 0.9, -headH * 0.8, 6, headH * 1.4);
    }
  }
  ctx.restore(); // end head clip

  // ── Front Hair / Headgear Block ──
  const hairCol = mixHex(char.hairColor, pal.shadowHex, tintAmt * 0.8);
  const hairLit = mixHex(hairCol, pal.hiHex, neutralSheet ? 0.14 : 0.25);
  ctx.fillStyle = hairCol;
  if (char.hairStyle === 'cap') {
    ctx.beginPath();
    ctx.ellipse(0, -headH * 0.66, headW * 1.06, headH * 0.42, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mixHex(hairCol, '#000000', 0.35);
    ctx.beginPath();
    ctx.ellipse(dirShift * 14, -headH * 0.58, headW * 1.12, headH * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (char.hairStyle === 'angular_short') {
    ctx.beginPath();
    ctx.moveTo(-headW * 0.96, -headH * 0.38);
    ctx.lineTo(-headW * 0.88, -headH * 0.98);
    ctx.lineTo(headW * 0.05, -headH * 1.08);
    ctx.lineTo(headW * 0.92, -headH * 0.94);
    ctx.lineTo(headW * 0.96, -headH * 0.36);
    ctx.lineTo(headW * 0.45, -headH * 0.54);
    ctx.lineTo(-headW * 0.45, -headH * 0.48);
    ctx.closePath();
    ctx.fill();
  } else if (char.hairStyle === 'parted_block') {
    ctx.beginPath();
    ctx.moveTo(-headW * 1.04, -headH * 0.1);
    ctx.quadraticCurveTo(-headW * 1.05, -headH * 1.06, 0, -headH * 1.06);
    ctx.quadraticCurveTo(headW * 1.05, -headH * 1.06, headW * 1.04, -headH * 0.1);
    ctx.lineTo(headW * 0.78, -headH * 0.32);
    ctx.lineTo(headW * 0.14, -headH * 0.68);
    ctx.lineTo(-headW * 0.72, -headH * 0.32);
    ctx.closePath();
    ctx.fill();
  } else if (char.hairStyle === 'bald_sides') {
    ctx.fillRect(-headW * 1.0, -headH * 0.38, headW * 0.24, headH * 0.48);
    ctx.fillRect(headW * 0.76, -headH * 0.38, headW * 0.24, headH * 0.48);
  } else if (char.hairStyle === 'headscarf') {
    ctx.beginPath();
    ctx.moveTo(-headW * 1.12, -headH * 0.2);
    ctx.quadraticCurveTo(0, -headH * 1.12, headW * 1.12, -headH * 0.2);
    ctx.lineTo(headW * 0.88, -headH * 0.42);
    ctx.quadraticCurveTo(0, -headH * 0.78, -headW * 0.88, -headH * 0.42);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -headH * 0.76, headW * 1.02, headH * 0.32, 0, Math.PI, 0);
    ctx.fill();
  }
  // Hair lit edge
  if (lightSign !== 0 && !isBack) {
    ctx.fillStyle = rgba(hairLit, 0.42);
    ctx.fillRect(lightSign > 0 ? headW * 0.15 : -headW * 0.75, -headH * 0.96, headW * 0.52, 8);
  }

  // Cold breath plume
  if (!neutralSheet && isPrimary && shot.showBreath && !isBack) {
    const bp = (localTime * 0.65) % 1;
    if (bp < 0.7) {
      const ba = Math.sin((bp / 0.7) * Math.PI) * 0.28;
      ctx.fillStyle = `rgba(210, 224, 232, ${ba})`;
      ctx.beginPath();
      ctx.ellipse(
        dirShift * 28 + (dirShift || 1) * bp * 44,
        40 - bp * 16,
        12 + bp * 22,
        7 + bp * 13,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  ctx.restore(); // end head
  ctx.restore(); // end puppet
}

// ── Higher-Detail Insert Renderers (SKILL.md Detail-Contrast Rule) ────────────
function drawHandInsert(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  char: CharacterDef,
  shot: ShotDef,
  pal: PaletteEntry,
  localTime: number,
) {
  const skin = mixHex(char.skinTone, pal.midHex, 0.2);
  const skinLit = mixHex(skin, pal.hiHex, 0.42);
  const skinDark = mixHex(char.shadowTint, pal.shadowHex, 0.55);
  const sleeve = mixHex(char.outfitColor, pal.shadowHex, 0.32);

  // Dark surface backdrop
  const bg = ctx.createRadialGradient(w * 0.54, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
  bg.addColorStop(0, mixHex(pal.midHex, pal.hiHex, 0.2));
  bg.addColorStop(1, mixHex(pal.shadowHex, '#020203', 0.75));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Wood plank lines
  ctx.fillStyle = rgba('#000000', 0.26);
  for (let y = h * 0.14; y < h; y += h * 0.19) {
    ctx.fillRect(0, y, w, 4);
  }

  const p = easeValue(localTime / Math.max(0.8, shot.duration * 0.65), shot.easing);
  let handX = w * 0.34;
  let handY = h * 0.54;
  let handRot = -0.1;

  if (shot.motionType === 'hand_slide_bolt') {
    // Draw antique brass sliding bolt plate
    const bx = w * 0.28;
    const by = h * 0.42;
    const bw = w * 0.46;
    const bh = h * 0.18;
    ctx.fillStyle = '#1D1812';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#4A3A24';
    ctx.fillRect(bx + 8, by + 8, bw - 16, bh - 16);
    // Sliding bar
    const slide = easeValue((localTime - 0.55) / 1.15, 'fast-out');
    const barX = bx + 26 + slide * (bw * 0.36);
    ctx.fillStyle = '#9C7B47';
    ctx.fillRect(barX, by + bh * 0.34, bw * 0.52, bh * 0.32);
    // Knob
    const knobX = barX + bw * 0.14;
    const knobY = by + bh * 0.5;
    ctx.fillStyle = '#C9A464';
    ctx.beginPath();
    ctx.arc(knobX, knobY, 18, 0, Math.PI * 2);
    ctx.fill();
    handX = knobX - 18;
    handY = knobY + 28;
    handRot = -0.22;
  } else if (shot.motionType === 'hand_hold_lantern') {
    const fl = 1 + Math.sin(localTime * 19) * 0.05;
    const lx = w * 0.54;
    const ly = h * 0.56;
    const lg = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.min(w, h) * 0.55 * fl);
    lg.addColorStop(0, 'rgba(248, 206, 128, 0.78)');
    lg.addColorStop(0.4, rgba(pal.hiHex, 0.25));
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#241B12';
    ctx.fillRect(lx - 58, ly - 90, 116, 22);
    ctx.fillRect(lx - 64, ly + 80, 128, 28);
    ctx.fillStyle = '#F3C77C';
    ctx.fillRect(lx - 44, ly - 68, 88, 148);
    handX = lx - 12;
    handY = ly - 118;
    handRot = 0.06;
  } else {
    // Open aged logbook + brass compass
    const bookX = w * 0.42;
    const bookY = h * 0.24;
    const bookW = w * 0.44;
    const bookH = h * 0.5;
    ctx.fillStyle = '#2B1F16';
    ctx.fillRect(bookX - 12, bookY - 10, bookW + 24, bookH + 20);
    ctx.fillStyle = '#B8A88C';
    ctx.fillRect(bookX, bookY, bookW * 0.49, bookH);
    ctx.fillStyle = '#A49479';
    ctx.fillRect(bookX + bookW * 0.51, bookY, bookW * 0.49, bookH);
    // Faint handwritten lines
    ctx.fillStyle = 'rgba(54, 38, 26, 0.45)';
    for (let ly = bookY + 34; ly < bookY + bookH - 28; ly += 24) {
      ctx.fillRect(bookX + 20, ly, bookW * 0.34, 3);
      ctx.fillRect(bookX + bookW * 0.57, ly, bookW * 0.32, 3);
    }
    // Red ink circled date highlight
    ctx.strokeStyle = 'rgba(153, 27, 27, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(bookX + bookW * 0.72, bookY + 58, 36, 15, -0.08, 0, Math.PI * 2);
    ctx.stroke();

    // Brass compass beside logbook
    const cx = bookX - 36;
    const cy = bookY + bookH * 0.72;
    ctx.fillStyle = '#7E6135';
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C9BCA4';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.6 + Math.sin(localTime * 4) * 0.08);
    ctx.fillStyle = '#8F211B';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(5, 0);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const reach = easeValue(localTime / 1.25, 'ease-in-out');
    handX = w * (0.14 + reach * 0.24);
    handY = h * (0.66 - reach * 0.14);
    if (shot.motionType === 'hand_tremble' && localTime > 0.8) {
      // 12 Hz fear wiggle
      handX += Math.sin(localTime * 75) * 4.2;
      handY += Math.cos(localTime * 68) * 3.1;
    } else {
      handX += p * 18;
    }
  }

  // Painted semi-realistic forearm + hand
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(handRot);
  // Soft drop shadow on table
  ctx.fillStyle = rgba('#000000', 0.42);
  ctx.beginPath();
  ctx.roundRect(-240, 22, 340, 88, 34);
  ctx.fill();

  // Forearm sleeve
  ctx.fillStyle = sleeve;
  ctx.beginPath();
  ctx.roundRect(-360, -44, 240, 96, 18);
  ctx.fill();
  ctx.fillStyle = mixHex(char.outfitAccent, pal.shadowHex, 0.35);
  ctx.fillRect(-132, -46, 22, 100);

  // Palm
  const palmGrad = ctx.createLinearGradient(0, -48, 0, 56);
  palmGrad.addColorStop(0, skinLit);
  palmGrad.addColorStop(0.55, skin);
  palmGrad.addColorStop(1, skinDark);
  ctx.fillStyle = palmGrad;
  ctx.beginPath();
  ctx.roundRect(-114, -38, 128, 84, 28);
  ctx.fill();

  // Subtle tendons & knuckle shading
  ctx.fillStyle = rgba(skinDark, 0.34);
  for (let i = -20; i <= 22; i += 14) {
    ctx.fillRect(-84, i, 78, 3.5);
  }
  ctx.fillStyle = rgba(skinLit, 0.55);
  for (let i = -24; i <= 24; i += 16) {
    ctx.beginPath();
    ctx.ellipse(6, i, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fingers
  const fingerOffsets = [
    { y: -32, len: 84, r: 9.5, ang: -0.06 },
    { y: -12, len: 96, r: 10, ang: 0 },
    { y: 10, len: 88, r: 9.5, ang: 0.05 },
    { y: 30, len: 68, r: 8.5, ang: 0.12 },
  ];
  fingerOffsets.forEach((f) => {
    ctx.save();
    ctx.translate(6, f.y);
    ctx.rotate(f.ang);
    ctx.fillStyle = palmGrad;
    ctx.beginPath();
    ctx.roundRect(-4, -f.r, f.len, f.r * 2, f.r);
    ctx.fill();
    // Knuckle crease
    ctx.fillStyle = rgba(skinDark, 0.38);
    ctx.fillRect(f.len * 0.44, -f.r + 2, 3, f.r * 2 - 4);
    ctx.fillRect(f.len * 0.72, -f.r + 3, 2.5, f.r * 2 - 6);
    // Soft fingernail
    ctx.fillStyle = rgba(mixHex(skinLit, '#E6D6C8', 0.45), 0.78);
    ctx.beginPath();
    ctx.ellipse(f.len - 9, 0, 7.5, f.r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Thumb
  ctx.save();
  ctx.translate(-32, 38);
  ctx.rotate(0.55);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.roundRect(0, -11, 72, 22, 11);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawLegsInsert(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  char: CharacterDef,
  shot: ShotDef,
  pal: PaletteEntry,
  localTime: number,
) {
  const isRun = shot.motionType === 'run';
  const freq = isRun ? 3.2 : 1.5; // steps/sec
  const phase = localTime * freq * Math.PI;
  const stridePx = isRun ? 165 : 112;
  const groundY = h * 0.74;

  // Low-key ground & blurred lower background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, mixHex(pal.shadowHex, '#020203', 0.6));
  bg.addColorStop(0.72, mixHex(pal.shadowHex, pal.midHex, 0.45));
  bg.addColorStop(1, pal.shadowHex);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Scrolling ground stones mathematically locked to stride speed (zero foot sliding)
  const scroll = (localTime * freq * stridePx) % 140;
  ctx.fillStyle = mixHex(pal.midHex, pal.hiHex, 0.2);
  ctx.fillRect(0, groundY, w, h - groundY);
  for (let x = -scroll; x < w + 160; x += 140) {
    ctx.fillStyle = rgba(pal.shadowHex, 0.45);
    ctx.fillRect(x, groundY + 6, 126, h * 0.08);
    ctx.fillStyle = rgba(pal.hiHex, 0.16);
    ctx.fillRect(x + 8, groundY + 6, 110, 4);
  }

  const drawLeg = (offset: number, darker: boolean) => {
    const t = phase + offset;
    const footX = w * 0.5 + Math.sin(t) * stridePx * 0.5;
    const lift = Math.max(0, -Math.cos(t)) * (isRun ? 62 : 28);
    const footY = groundY - lift;
    const kneeX = (w * 0.5 + footX) * 0.5 + (isRun ? 34 : 18);
    const kneeY = h * 0.36;
    const hipX = w * 0.5 - (offset === 0 ? 12 : -12);
    const hipY = -30;

    // Contact shadow
    ctx.fillStyle = rgba('#000000', Math.max(0.1, 0.48 - lift * 0.008));
    ctx.beginPath();
    ctx.ellipse(footX + 18, groundY + 10, 62, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const legCol = darker
      ? mixHex(char.outfitColor, '#040406', 0.62)
      : mixHex(char.outfitColor, pal.midHex, 0.18);
    ctx.strokeStyle = legCol;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 68;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY - 26);
    ctx.stroke();

    // Detailed leather boot
    ctx.fillStyle = darker ? '#181412' : '#2E251F';
    ctx.beginPath();
    ctx.roundRect(footX - 30, footY - 38, 108, 42, 14);
    ctx.fill();
    if (!darker) {
      ctx.fillStyle = rgba(pal.hiHex, 0.32);
      ctx.beginPath();
      ctx.ellipse(footX + 42, footY - 24, 24, 7, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  drawLeg(Math.PI, true);
  drawLeg(0, false);
}

function drawSplineCreep(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: PaletteEntry,
  localTime: number,
  duration: number,
) {
  const progress = Math.min(1, localTime / Math.max(1, duration));
  const steps = Math.floor(80 * progress);
  if (steps < 2) return;
  ctx.save();
  ctx.strokeStyle = mixHex(pal.shadowHex, '#020203', 0.85);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const t = i / 80;
    const x = -20 + t * (w * 0.78);
    const y = h * 0.72 + Math.sin(t * 14 - localTime * 4) * 26 - t * h * 0.18;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

// ── Layer 4: ExtFG Dark Blurred Frame ─────────────────────────────────────────
function drawForegroundFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  env: EnvironmentDef,
  shot: ShotDef,
  cam: CamState,
) {
  ctx.save();
  applyParallax(ctx, w, h, cam, 1.38);
  ctx.fillStyle = 'rgba(5, 5, 7, 0.82)';

  if (shot.shotType === 'OTS') {
    const side = shot.characterPosition === 'right' ? -1 : 1;
    const sx = side < 0 ? w * 0.08 : w * 0.92;
    ctx.filter = 'blur(7px)';
    ctx.beginPath();
    ctx.ellipse(sx, h * 0.96, w * 0.24, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx + side * -w * 0.03, h * 0.62, w * 0.11, h * 0.19, side * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
    return;
  }

  if (env.fgFrame === 'none') {
    ctx.restore();
    return;
  }

  ctx.filter = 'blur(5px)';
  if (env.fgFrame === 'doorframe') {
    ctx.fillRect(-w * 0.12, -h * 0.12, w * 0.18, h * 1.24);
    ctx.fillRect(w * 0.94, -h * 0.12, w * 0.18, h * 1.24);
    ctx.fillRect(-w * 0.12, -h * 0.12, w * 1.24, h * 0.11);
  } else if (env.fgFrame === 'pillars') {
    ctx.fillRect(-w * 0.08, -h * 0.12, w * 0.13, h * 1.24);
    ctx.fillRect(w * 0.95, -h * 0.12, w * 0.13, h * 1.24);
  } else if (env.fgFrame === 'fence') {
    ctx.fillRect(-w * 0.1, h * 0.84, w * 1.2, h * 0.035);
    for (let x = 0; x <= w; x += w * 0.22) {
      ctx.fillRect(x, h * 0.72, 22, h * 0.4);
    }
  } else if (env.fgFrame === 'branches') {
    ctx.strokeStyle = 'rgba(4,4,6,0.88)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.quadraticCurveTo(w * 0.16, h * 0.16, w * 0.28, h * 0.1);
    ctx.moveTo(w + 20, 20);
    ctx.quadraticCurveTo(w * 0.84, h * 0.18, w * 0.72, h * 0.14);
    ctx.stroke();
  }
  ctx.filter = 'none';
  ctx.restore();
}

// ── Layer 5: FX Overlay (God rays, particles, flicker, grain, vignette, text) ─
function drawAtmosphereAndFx(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  env: EnvironmentDef,
  shot: ShotDef,
  pal: PaletteEntry,
  localTime: number,
  showChapterTitle: boolean,
) {
  // Diagonal volumetric god rays
  if (env.hasGodRays && shot.shotType !== 'INSERT_HAND' && shot.shotType !== 'INSERT_LEGS') {
    const dir = shot.keyLightSide === 'left' ? 1 : -1;
    ctx.save();
    ctx.globalAlpha = 0.08 + Math.sin(localTime * 0.9) * 0.015;
    ctx.fillStyle = pal.hiHex;
    for (let i = 0; i < 3; i += 1) {
      const rx = dir > 0 ? w * (0.08 + i * 0.14) : w * (0.92 - i * 0.14);
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + w * 0.09, 0);
      ctx.lineTo(rx + dir * w * 0.26 + w * 0.14, h);
      ctx.lineTo(rx + dir * w * 0.26, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Depth-sorted particles
  if (env.particleType !== 'none') {
    ctx.save();
    const count = env.particleType === 'fog' ? 7 : env.particleType === 'rain' ? 70 : 42;
    for (let i = 0; i < count; i += 1) {
      const r1 = seededRand(i * 13 + 1);
      const r2 = seededRand(i * 29 + 3);
      const r3 = seededRand(i * 47 + 7);
      if (env.particleType === 'fog') {
        const fx = ((r1 * w * 1.6 + localTime * (16 + r2 * 14)) % (w * 1.6)) - w * 0.3;
        const fy = h * (0.58 + r2 * 0.32);
        const fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, w * (0.28 + r3 * 0.18));
        fg.addColorStop(0, rgba(pal.hiHex, 0.14));
        fg.addColorStop(1, rgba(pal.hiHex, 0));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(fx, fy, w * 0.32, h * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (env.particleType === 'snow') {
        const sx = (r1 * w + Math.sin(localTime * 1.4 + i) * 28 + localTime * 18) % w;
        const sy = (r2 * h + localTime * (45 + r3 * 55)) % h;
        ctx.fillStyle = rgba(pal.hiHex, 0.3 + r3 * 0.4);
        ctx.beginPath();
        ctx.arc(sx < 0 ? sx + w : sx, sy, 1.4 + r3 * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (env.particleType === 'rain') {
        const rx = (r1 * w + localTime * 90) % w;
        const ry = (r2 * h + localTime * 540) % h;
        ctx.strokeStyle = rgba(pal.hiHex, 0.28);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 26);
        ctx.stroke();
      } else if (env.particleType === 'embers') {
        const ex = (r1 * w + Math.sin(localTime * 2 + i) * 24) % w;
        const ey = h - ((r2 * h + localTime * (34 + r3 * 40)) % h);
        ctx.fillStyle = `rgba(235, 138, 66, ${0.35 + r3 * 0.45})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.5 + r3 * 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Floating dust motes
        const dx = (r1 * w + Math.sin(localTime * 0.4 + i) * 32) % w;
        const dy = (r2 * h + Math.cos(localTime * 0.32 + i * 2) * 24) % h;
        ctx.fillStyle = rgba(pal.hiHex, 0.14 + r3 * 0.24);
        ctx.beginPath();
        ctx.arc(dx < 0 ? dx + w : dx, dy < 0 ? dy + h : dy, 1 + r3 * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  const isWhiteStudio = env.layout === 'white_studio';

  // Light flicker subtle global pulse (2-6 Hz ±5%)
  if (!isWhiteStudio && env.hasFlicker) {
    const fl = Math.sin(localTime * 21) * 0.025 + Math.cos(localTime * 13) * 0.02;
    if (fl > 0) {
      ctx.fillStyle = rgba(pal.hiHex, fl);
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = `rgba(0,0,0,${-fl * 1.2})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Shock flash palette tint
  if (!isWhiteStudio && shot.paletteOverrideId === 'shock') {
    const flash = Math.max(0, 1 - localTime * 2.6);
    ctx.fillStyle = rgba('#0C5044', 0.42 + flash * 0.35);
    ctx.fillRect(0, 0, w, h);
  }

  // Soft vignette (skip on white studio test stage)
  if (!isWhiteStudio) {
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle matte film grain
    const grain = getGrainCanvas();
    if (grain) {
      const pat = ctx.createPattern(grain, 'repeat');
      if (pat) {
        ctx.save();
        const ox = Math.floor(localTime * 24 * 17) % 180;
        const oy = Math.floor(localTime * 24 * 31) % 180;
        ctx.translate(-ox, -oy);
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = pat;
        ctx.fillRect(ox, oy, w, h);
        ctx.restore();
      }
    }
  }

  // Transition-in overlay
  if (shot.transitionIn === 'fade-black' && localTime < 0.55) {
    ctx.fillStyle = `rgba(0,0,0,${1 - localTime / 0.55})`;
    ctx.fillRect(0, 0, w, h);
  } else if (shot.transitionIn === 'blur-swap' && localTime < 0.28) {
    ctx.fillStyle = `rgba(0,0,0,${(1 - localTime / 0.28) * 0.55})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Long-form top-left chapter title (fades in/out over first 3.2s of chapter; stays readable on white studio)
  if (showChapterTitle && shot.chapter && (isWhiteStudio || localTime < 3.4)) {
    const alpha = isWhiteStudio
      ? 0.92
      : localTime < 0.5
        ? localTime / 0.5
        : localTime > 2.7
          ? (3.4 - localTime) / 0.7
          : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.024)}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = isWhiteStudio ? 'rgba(24, 24, 27, 0.78)' : 'rgba(244, 240, 234, 0.92)';
    if (!isWhiteStudio) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 10;
    }
    ctx.fillText(shot.chapter.toUpperCase(), w * 0.05, h * 0.085);
    ctx.fillStyle = isWhiteStudio ? 'rgba(153, 27, 27, 0.85)' : 'rgba(180, 48, 38, 0.9)';
    ctx.fillRect(w * 0.05, h * 0.1, 44, 2);
    ctx.restore();
  }

  // Boxless subtitle with 1-2 red emphasis words in safe zone
  if (shot.subtitle.trim()) {
    const isVertical = h > w;
    const fontSize = Math.round(isVertical ? w * 0.044 : h * 0.04);
    const maxLineW = w * (isVertical ? 0.84 : 0.78);
    const baseY = h * (isWhiteStudio ? (isVertical ? 0.9 : 0.915) : isVertical ? 0.82 : 0.89);

    ctx.save();
    ctx.textBaseline = 'middle';
    if (isWhiteStudio) {
      ctx.shadowColor = 'rgba(255, 255, 255, 0.96)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 0;
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;
    }

    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    const words = shot.subtitle.trim().split(/\s+/);
    const hlSet = new Set(shot.highlightWords.map((hw) => hw.trim().toLowerCase()).filter(Boolean));

    // Wrap into max 2-3 lines
    const lines: string[][] = [[]];
    let curW = 0;
    const spaceW = ctx.measureText(' ').width;
    words.forEach((word) => {
      const ww = ctx.measureText(word).width;
      if (lines[lines.length - 1].length > 0 && curW + spaceW + ww > maxLineW) {
        lines.push([word]);
        curW = ww;
      } else {
        lines[lines.length - 1].push(word);
        curW += (lines[lines.length - 1].length > 1 ? spaceW : 0) + ww;
      }
    });

    const lineH = fontSize * 1.28;
    const startY = baseY - ((lines.length - 1) * lineH) * 0.5;

    // Optional uppercase muted speaker label above first line
    if (shot.speakerLabel.trim()) {
      ctx.font = `600 ${Math.round(fontSize * 0.54)}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = isWhiteStudio ? 'rgba(82, 82, 91, 0.9)' : 'rgba(218, 210, 198, 0.88)';
      ctx.textAlign = 'center';
      ctx.fillText(shot.speakerLabel.trim().toUpperCase(), w * 0.5, startY - fontSize * 0.92);
    }

    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    lines.forEach((lineWords, li) => {
      const totalW =
        lineWords.reduce((sum, wd) => sum + ctx.measureText(wd).width, 0) +
        spaceW * Math.max(0, lineWords.length - 1);
      let cursorX = (w - totalW) * 0.5;
      const ly = startY + li * lineH;
      lineWords.forEach((wd) => {
        const clean = wd.toLowerCase().replace(/[.,!?;:"]/g, '');
        const isHl = hlSet.has(wd.toLowerCase()) || hlSet.has(clean);
        ctx.fillStyle = isHl
          ? isWhiteStudio ? '#B91C1C' : '#DC3522'
          : isWhiteStudio ? '#18181B' : '#F8F6F2';
        ctx.fillText(wd, cursorX, ly);
        cursorX += ctx.measureText(wd).width + spaceW;
      });
    });
    ctx.restore();
  }
}

// ── Main Scene Renderer ───────────────────────────────────────────────────────
function renderShotCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: StudioProject,
  shot: ShotDef,
  localTime: number,
  showChapterTitle: boolean,
  customImage?: HTMLImageElement | null,
  voiceLevel?: number | null,
) {
  const env = project.environments.find((e) => e.id === shot.environmentId) || project.environments[0];
  const pal = resolvePalette(shot.paletteOverrideId || env?.paletteId);
  const cam = computeCamera(shot, localTime, w, h);
  const primaryChar =
    project.characters.find((c) => c.id === shot.primaryCharacterId) || project.characters[0];

  if (!env) {
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // Dedicated high-detail insert shots
  if (shot.shotType === 'INSERT_HAND' || shot.shotType === 'INSERT_PROP') {
    ctx.save();
    applyParallax(ctx, w, h, cam, 1.0);
    if (primaryChar) {
      drawHandInsert(ctx, w, h, primaryChar, shot, pal, localTime);
    }
    ctx.restore();
    if (shot.motionType === 'spline_creep') {
      drawSplineCreep(ctx, w, h, pal, localTime, shot.duration);
    }
    drawAtmosphereAndFx(ctx, w, h, env, shot, pal, localTime, showChapterTitle);
    return;
  }

  if (shot.shotType === 'INSERT_LEGS') {
    ctx.save();
    applyParallax(ctx, w, h, cam, 1.0);
    if (primaryChar) {
      drawLegsInsert(ctx, w, h, primaryChar, shot, pal, localTime);
    }
    ctx.restore();
    drawAtmosphereAndFx(ctx, w, h, env, shot, pal, localTime, showChapterTitle);
    return;
  }

  // Layer 1 & 2: Far BG & Architectural BG
  drawBackdrop(ctx, w, h, env, pal, localTime, cam, customImage);

  // Optional decoupled independent wall shadow (Z: 100)
  if (shot.decoupledShadow) {
    ctx.save();
    applyParallax(ctx, w, h, cam, 0.72);
    drawDecoupledShadow(ctx, w, h, localTime, pal);
    ctx.restore();
  }

  // Optional crawling spline ribbon
  if (shot.motionType === 'spline_creep') {
    drawSplineCreep(ctx, w, h, pal, localTime, shot.duration);
  }

  // Layer 3: Midground Puppets (Z: 50)
  const isWhiteStudio = env.layout === 'white_studio';
  const studioFloorY = h * 0.84;
  ctx.save();
  if (!isWhiteStudio) {
    applyParallax(ctx, w, h, cam, 1.0);
  }
  const posXMap = { left: w * 0.34, center: w * 0.5, right: w * 0.66 };
  const baseUnit = Math.min(w, h) / 540;

  let pScale = baseUnit * 1.45;
  let pY = h * 0.38 + 80 * pScale;
  if (shot.shotType === 'WS') {
    pScale = baseUnit * 0.68;
    pY = h * 0.56 + 60 * pScale;
  } else if (shot.shotType === 'MS') {
    pScale = baseUnit * 1.18;
    pY = h * 0.36 + 80 * pScale;
  } else if (shot.shotType === 'MCU' || shot.shotType === 'OTS') {
    pScale = baseUnit * 1.72;
    pY = h * 0.4 + 82 * pScale;
  } else if (shot.shotType === 'CU') {
    pScale = baseUnit * 2.35;
    pY = h * 0.44 + 84 * pScale;
  } else if (shot.shotType === 'ECU_EYE') {
    pScale = baseUnit * 4.4;
    pY = h * 0.45 + 89 * pScale;
  } else if (shot.shotType === 'ECU_MOUTH') {
    pScale = baseUnit * 4.2;
    pY = h * 0.46 + 42 * pScale;
  } else if (shot.shotType === 'GROUP') {
    pScale = baseUnit * 1.15;
    pY = h * 0.38 + 80 * pScale;
  }

  let studioCharHeightPx: number | undefined;
  let puppetX = posXMap[shot.characterPosition];
  let doorState: DoorAnimationState | null = null;

  if (isWhiteStudio && primaryChar?.spriteRig) {
    const isFullBody = shot.shotType === 'WS' || shot.shotType === 'MS';
    if (isFullBody) {
      studioCharHeightPx = h * (h > w ? 0.56 : 0.72);
      const rig = primaryChar.spriteRig;
      const totalH = (128 / Math.max(0.14, rig.neckPivot.y)) * primaryChar.headRatio;
      const topY = -89 - rig.leftEye.y * totalH;
      pScale = studioCharHeightPx / totalH;
      pY = studioFloorY - (topY + totalH * 0.994) * pScale;

      if (shot.motionType === 'walk' || shot.motionType === 'run') {
        const prog = easeValue(localTime / Math.max(0.5, shot.duration), 'ease-in-out');
        puppetX = w * 0.24 + prog * w * 0.50;
      } else if (shot.motionType === 'open_door') {
        const baseDoorX = w * 0.41;
        doorState = computeDoorState(w, h, localTime, studioFloorY, studioCharHeightPx, baseDoorX);
        renderStudioTestDoor(ctx, doorState);
        puppetX = baseDoorX + doorState.stepX;
      } else {
        puppetX = w * 0.5;
      }
    } else if (shot.shotType === 'CU') {
      // Gentle cinematic push-in for crisp close-up facial performance check
      const zoom = 1 + easeValue(localTime / Math.max(0.5, shot.duration), 'ease-in-out') * 0.06;
      pScale = baseUnit * 2.15 * zoom;
      pY = h * 0.43 + 84 * pScale;
      puppetX = w * 0.5;
    }
  }

  if (shot.shotType === 'GROUP') {
    const groupChars = shot.characterIds
      .map((id) => project.characters.find((c) => c.id === id))
      .filter((c): c is CharacterDef => Boolean(c));
    const list = groupChars.length ? groupChars.slice(0, 3) : primaryChar ? [primaryChar] : [];
    list.forEach((c, idx) => {
      const spread = list.length === 1 ? 0 : (idx - (list.length - 1) * 0.5) * w * 0.26;
      const facing: FacingDir =
        list.length === 2 ? (idx === 0 ? 'right_34' : 'left_34') : shot.facing;
      drawPuppet(ctx, c, {
        x: w * 0.5 + spread,
        y: pY + (idx % 2) * 14,
        scale: pScale * (c.id === shot.primaryCharacterId ? 1.04 : 0.96),
        facing,
        shot,
        pal,
        localTime,
        isPrimary: c.id === shot.primaryCharacterId,
        voiceLevel,
        isWhiteStudio,
      });
    });
  } else if (primaryChar && shot.characterIds.length > 0) {
    drawPuppet(ctx, primaryChar, {
      x: puppetX,
      y: pY,
      scale: pScale,
      facing: shot.facing,
      shot,
      pal,
      localTime,
      isPrimary: true,
      voiceLevel,
      isWhiteStudio,
      studioFloorY: isWhiteStudio ? studioFloorY : undefined,
      studioCharHeightPx,
      doorState,
    });
  }
  ctx.restore();

  // Layer 4: Dark blurred foreground frame (skipped on white studio test stage)
  if (!isWhiteStudio && shot.shotType !== 'ECU_EYE' && shot.shotType !== 'ECU_MOUTH') {
    drawForegroundFrame(ctx, w, h, env, shot, cam);
  }

  // Layer 5: Atmosphere, vignette, grain, transitions, titles & subtitles
  drawAtmosphereAndFx(ctx, w, h, env, shot, pal, localTime, showChapterTitle);
}

export function renderFrame(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState) {
  const { project, shot, localTime, showChapterTitle, customImage, prevShot, prevCustomImage, voiceLevel } = state;

  // True dissolve cross-fade for first 0.55s if previous shot is supplied
  if (shot.transitionIn === 'dissolve' && prevShot && localTime < 0.55) {
    const t = localTime / 0.55;
    renderShotCore(ctx, w, h, project, prevShot, prevShot.duration, false, prevCustomImage, null);
    ctx.save();
    ctx.globalAlpha = t;
    renderShotCore(ctx, w, h, project, shot, localTime, showChapterTitle, customImage, voiceLevel);
    ctx.restore();
    return;
  }

  renderShotCore(ctx, w, h, project, shot, localTime, showChapterTitle, customImage, voiceLevel);
}

// ── Live Bible Previews (Character 3-View Sheet & Environment Preview) ────────
export function renderCharacterSheet(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  char: CharacterDef,
) {
  // Neutral studio dark-mid gray (#3A3D42 from SKILL.md §10.2)
  ctx.fillStyle = '#3A3D42';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical dividing hairlines
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(w / 3, 24, 1, h - 48);
  ctx.fillRect((w * 2) / 3, 24, 1, h - 48);

  const pal = COLOR_PALETTES[9]; // neutral daylight
  const dummyShot: ShotDef = {
    id: 'sheet',
    code: 'SHEET',
    chapter: '',
    duration: 4,
    environmentId: '',
    shotType: 'MS',
    characterIds: [char.id],
    primaryCharacterId: char.id,
    characterPosition: 'center',
    facing: 'front',
    emotion: 'neutral',
    motionType: 'idle',
    easing: 'linear',
    gazeTarget: 'camera',
    blinkMode: 'none',
    decoupledShadow: false,
    showSweat: false,
    showTears: false,
    showBreath: false,
    cameraMove: 'static',
    cameraIntensity: 0,
    keyLightSide: 'right',
    transitionIn: 'cut',
    speakerLabel: '',
    subtitle: '',
    highlightWords: [],
    foleyNote: '',
    motionDescription: '',
    continuityNote: '',
  };

  if (char.spriteRig) {
    // 2-panel rigged sprite sheet: neutral full-body + warm chiaroscuro portrait preview
    ctx.fillStyle = '#3A3D42';
    ctx.fillRect(0, 0, w, h);

    // Right panel dark studio chiaroscuro box
    const splitX = Math.round(w * 0.5);
    const warmPal = COLOR_PALETTES[1]; // Sıcak Portre
    const rGrad = ctx.createRadialGradient(w * 0.82, h * 0.45, 16, w * 0.75, h * 0.5, w * 0.36);
    rGrad.addColorStop(0, mixHex(warmPal.midHex, warmPal.hiHex, 0.25));
    rGrad.addColorStop(1, mixHex(warmPal.shadowHex, '#050507', 0.65));
    ctx.fillStyle = rGrad;
    ctx.fillRect(splitX, 0, w - splitX, h);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(splitX, 0, 1, h);

    // Left: neutral full-body rig
    const headSpan = Math.max(0.14, char.spriteRig.neckPivot.y);
    const totalH = 128 / headSpan;
    const eyeOff = 89 + char.spriteRig.leftEye.y * totalH;
    const fullScale = ((h - 52) / totalH) * 0.96;
    const leftY = 18 + eyeOff * fullScale;
    drawPuppet(ctx, char, {
      x: splitX * 0.5,
      y: leftY,
      scale: fullScale,
      facing: 'front',
      shot: dummyShot,
      pal,
      localTime: 0,
      isPrimary: true,
      neutralSheet: true,
    });

    // Right: warm chiaroscuro close-up portrait (clipped cleanly to right half)
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX + 1, 0, w - splitX - 1, h - 28);
    ctx.clip();
    const cuScale = (h / 185) * 0.88;
    drawPuppet(ctx, char, {
      x: splitX + (w - splitX) * 0.5,
      y: h * 0.42 + 86 * cuScale,
      scale: cuScale,
      facing: 'front',
      shot: { ...dummyShot, emotion: 'anxious', keyLightSide: 'right' },
      pal: warmPal,
      localTime: 0.4,
      isPrimary: true,
      neutralSheet: false,
    });
    ctx.restore();

    ctx.fillStyle = 'rgba(228, 228, 231, 0.78)';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TAM BOY 2.5D RİG (NÖTR)', splitX * 0.5, h - 11);
    ctx.fillText('SAHNE IŞIĞI ÖNİZLEME (GÖZ + DUDAK)', splitX + (w - splitX) * 0.5, h - 11);
    return;
  }

  const views: Array<{ facing: FacingDir; label: string; cx: number }> = [
    { facing: 'front', label: '0° CEPHE', cx: w * (1 / 6) },
    { facing: 'right_34', label: '25° ÜÇ ÇEYREK', cx: w * 0.5 },
    { facing: 'back', label: '180° ARKA', cx: w * (5 / 6) },
  ];

  const sc = (h / 320) * 0.72;
  views.forEach((v) => {
    drawPuppet(ctx, char, {
      x: v.cx,
      y: h * 0.44,
      scale: sc,
      facing: v.facing,
      shot: dummyShot,
      pal,
      localTime: 0,
      isPrimary: true,
      neutralSheet: true,
    });
    ctx.fillStyle = 'rgba(228, 228, 231, 0.72)';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(v.label, v.cx, h - 14);
  });
}

export function renderEnvironmentPreview(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  env: EnvironmentDef,
) {
  const pal = resolvePalette(env.paletteId);
  const cam: CamState = { tx: 0, ty: 0, scale: 1.02, shakeX: 0, shakeY: 0 };
  drawBackdrop(ctx, w, h, env, pal, 1.4, cam, null);
  const dummyShot: ShotDef = {
    id: 'env-prev',
    code: 'ENV',
    chapter: '',
    duration: 4,
    environmentId: env.id,
    shotType: 'WS',
    characterIds: [],
    primaryCharacterId: '',
    characterPosition: 'center',
    facing: 'front',
    emotion: 'neutral',
    motionType: 'idle',
    easing: 'linear',
    gazeTarget: 'camera',
    blinkMode: 'none',
    decoupledShadow: false,
    showSweat: false,
    showTears: false,
    showBreath: false,
    cameraMove: 'static',
    cameraIntensity: 0,
    keyLightSide: env.layout === 'exterior_two_buildings' ? 'left' : 'right',
    transitionIn: 'cut',
    speakerLabel: '',
    subtitle: '',
    highlightWords: [],
    foleyNote: '',
    motionDescription: '',
    continuityNote: '',
  };
  drawForegroundFrame(ctx, w, h, env, dummyShot, cam);
  drawAtmosphereAndFx(ctx, w, h, env, dummyShot, pal, 1.4, false);
}
