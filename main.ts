// The Daily Globe — 5 December 2026 front page, drawn from scratch in code.
// Node 22, standard library only, no network, fully deterministic: the same
// bytes are written on every run. Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [22, 22, 22];
const RED: RGB = [178, 34, 28];
const BLUE: RGB = [38, 84, 124];
const SKY: RGB = [168, 205, 219];
const SAND: RGB = [214, 186, 138];
const GREY: RGB = [120, 120, 116];
const DARK: RGB = [52, 52, 52];
const ORANGE: RGB = [232, 116, 24];
const YELLOW: RGB = [240, 196, 60];
const GREEN: RGB = [86, 130, 84];
const WHITE: RGB = [250, 250, 246];

for (let i = 0; i < W * H; i++) {
  buf[i * 3] = PAPER[0]; buf[i * 3 + 1] = PAPER[1]; buf[i * 3 + 2] = PAPER[2];
}

function setPx(x: number, y: number, c: RGB): void {
  const xi = Math.round(x); const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const o = (yi * W + xi) * 3;
  buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, Math.round(x)); const y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(W, Math.round(x + w)); const y1 = Math.min(H, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) setPx(xx, yy, c);
}

function hline(x: number, y: number, w: number, c: RGB, t = 1): void { rect(x, y, w, t, c); }

function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++)
    for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) {
      const dx = xx - cx; const dy = yy - cy;
      if (dx * dx + dy * dy <= r * r) setPx(xx, yy, c);
    }
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let yy = Math.floor(cy - ry); yy <= Math.ceil(cy + ry); yy++)
    for (let xx = Math.floor(cx - rx); xx <= Math.ceil(cx + rx); xx++) {
      const dx = (xx - cx) / rx; const dy = (yy - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(xx, yy, c);
    }
}

function tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB): void {
  const minX = Math.floor(Math.min(x1, x2, x3)); const maxX = Math.ceil(Math.max(x1, x2, x3));
  const minY = Math.floor(Math.min(y1, y2, y3)); const maxY = Math.ceil(Math.max(y1, y2, y3));
  const d = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => (x - bx) * (ay - by) - (ax - bx) * (y - by);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const a = d(x, y, x1, y1, x2, y2); const b = d(x, y, x2, y2, x3, y3); const cc = d(x, y, x3, y3, x1, y1);
    const neg = a < 0 || b < 0 || cc < 0; const pos = a > 0 || b > 0 || cc > 0;
    if (!(neg && pos)) setPx(x, y, c);
  }
}

function poly(pts: [number, number][], c: RGB): void {
  const minY = Math.floor(Math.min(...pts.map((p) => p[1])));
  const maxY = Math.ceil(Math.max(...pts.map((p) => p[1])));
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i]!; const [x2, y2] = pts[(i + 1) % pts.length]!;
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k]!); x <= Math.floor(xs[k + 1]!); x++) setPx(x, y, c);
  }
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 1): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps; const y = y0 + ((y1 - y0) * i) / steps;
    const r = Math.floor(t / 2);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) setPx(x + dx, y + dy, c);
  }
}

function frame(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  rect(x, y, w, t, c); rect(x, y + h - t, w, t, c); rect(x, y, t, h, c); rect(x + w - t, y, t, h, c);
}

// ---- 5x7 bitmap font, drawn by hand for this page (capitals + digits) ----
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '*': ['00000', '10101', '01110', '10101', '00000', '00000', '00000'],
};

function clean(s: string): string {
  return s.toUpperCase().replace(/[’‘]/g, "'").replace(/[—–]/g, '-').replace(/[^A-Z0-9 .,':;!?()\/&%$+=*" -]/g, ' ');
}

function charW(scale: number): number { return 6 * scale; }
function textW(s: string, scale: number): number {
  const t = clean(s);
  return t.length === 0 ? 0 : t.length * charW(scale) - scale;
}

function drawChar(x: number, y: number, ch: string, scale: number, c: RGB): void {
  const g = FONT[ch] ?? FONT[' ']!;
  for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
    if (g[r]![col] === '1') rect(x + col * scale, y + r * scale, scale, scale, c);
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  const t = clean(s);
  for (let i = 0; i < t.length; i++) drawChar(x + i * charW(scale), y, t[i]!, scale, c);
}

function drawTextCentred(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(Math.round(cx - textW(s, scale) / 2), y, s, scale, c);
}

function wrapText(s: string, scale: number, maxW: number): string[] {
  const words = clean(s).split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur === '' ? w : cur + ' ' + w;
    if (textW(trial, scale) <= maxW) cur = trial;
    else { if (cur !== '') lines.push(cur); cur = w; }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

function drawWrapped(x: number, y: number, s: string, scale: number, c: RGB, maxW: number, lh: number): number {
  const lines = wrapText(s, scale, maxW);
  lines.forEach((ln, i) => drawText(x, y + i * lh, ln, scale, c));
  return lines.length;
}

// ---- PNG encoder (deterministic: fixed filter, fixed zlib level) ----
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcIn = new Uint8Array(4 + data.length);
  crcIn.set(out.subarray(4, 8), 0); crcIn.set(data, 4);
  dv.setUint32(8 + data.length, crc32(crcIn));
  return out;
}

function encodePng(): Uint8Array {
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W); dv.setUint32(4, H);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const parts = [sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', new Uint8Array(0))];
  const total = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

// ---- illustrations (flat, hand-drawn with primitives) ----
function flame(x: number, y: number, s: number): void {
  tri(x, y + 34 * s, x + 10 * s, y, x + 20 * s, y + 34 * s, ORANGE);
  tri(x + 4 * s, y + 34 * s, x + 10 * s, y + 12 * s, x + 16 * s, y + 34 * s, YELLOW);
  tri(x + 7 * s, y + 34 * s, x + 10 * s, y + 20 * s, x + 13 * s, y + 34 * s, RED);
}

function smoke(x: number, y: number, r: number, c: RGB): void {
  circle(x, y, r, c); circle(x + r * 0.9, y - r * 0.4, r * 0.75, c); circle(x - r * 0.9, y - r * 0.3, r * 0.7, c);
}

function bigTunnel(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // hills
  poly([[x, y + h], [x + w * 0.25, y + h * 0.25], [x + w * 0.5, y + h * 0.55], [x + w * 0.75, y + h * 0.2], [x + w, y + h * 0.6], [x + w, y + h]], [96, 140, 96]);
  poly([[x, y + h], [x + w * 0.2, y + h * 0.5], [x + w * 0.45, y + h * 0.7], [x + w, y + h]], [70, 110, 74]);
  // tunnel portal: grey face, black arched opening (small arch, not a dome)
  const tx = x + w * 0.3; const tw = w * 0.4; const th = h * 0.8;
  const topY = y + h - th;
  rect(tx, topY, tw, th, [110, 110, 106]);
  rect(tx + 10, topY + th * 0.28, tw - 20, th * 0.72, [24, 24, 24]);
  ellipse(tx + tw / 2, topY + th * 0.28, (tw - 20) / 2, th * 0.16, [24, 24, 24]);
  rect(tx + 10, topY + 4, tw - 20, 6, [200, 200, 196]);
  // road
  poly([[x, y + h], [tx + tw * 0.2, topY + th * 0.72], [tx + tw * 0.8, topY + th * 0.72], [x + w, y + h]], [88, 88, 86]);
  line(x + w / 2, y + h, tx + tw / 2, topY + th * 0.72, [240, 220, 90], 4);
  // truck inside the mouth, on fire
  const bx = tx + tw * 0.2; const by = y + h - 62;
  rect(bx, by, tw * 0.44, 30, [150, 40, 32]);
  rect(bx + tw * 0.44, by + 6, tw * 0.15, 24, [190, 60, 40]);
  rect(bx + tw * 0.05, by + 5, tw * 0.32, 8, WHITE);
  circle(bx + tw * 0.1, by + 30, 6, INK); circle(bx + tw * 0.36, by + 30, 6, INK);
  flame(bx + tw * 0.08, by - 34, 1.4); flame(bx + tw * 0.26, by - 44, 1.7);
  smoke(bx + tw * 0.18, by - 52, 20, [150, 150, 148]); smoke(bx + tw * 0.34, by - 76, 24, [170, 170, 168]);
  // bus behind the truck, trapped on the road
  const ux = tx - tw * 0.34; const uy = y + h - 46;
  rect(ux, uy, tw * 0.3, 26, [240, 196, 60]);
  rect(ux + 4, uy + 5, tw * 0.26, 8, SKY);
  circle(ux + tw * 0.06, uy + 26, 6, INK); circle(ux + tw * 0.24, uy + 26, 6, INK);
  // emergency van at the roadside, lights on
  const ex = x + w * 0.86; const ey = y + h - 48;
  rect(ex, ey, 62, 26, RED);
  rect(ex + 6, ey + 5, 20, 10, SKY);
  circle(ex + 12, ey + 26, 6, INK); circle(ex + 48, ey + 26, 6, INK);
  circle(ex + 14, ey - 6, 6, RED); circle(ex + 34, ey - 6, 6, BLUE);
  frame(x, y, w, h, INK, 3);
}

function illoSarov(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [214, 196, 160]);
  rect(x, y + h * 0.45, w, h * 0.55, [120, 118, 110]);
  // factory block
  rect(x + w * 0.1, y + h * 0.35, w * 0.55, h * 0.45, [90, 90, 88]);
  rect(x + w * 0.68, y + h * 0.2, w * 0.08, h * 0.6, [70, 70, 68]);
  rect(x + w * 0.18, y + h * 0.45, w * 0.08, h * 0.14, YELLOW);
  rect(x + w * 0.34, y + h * 0.45, w * 0.08, h * 0.14, YELLOW);
  rect(x + w * 0.5, y + h * 0.45, w * 0.08, h * 0.14, YELLOW);
  // explosion burst
  const cx = x + w * 0.62; const cy = y + h * 0.3;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    tri(cx, cy, cx + Math.cos(a) * w * 0.3, cy + Math.sin(a) * h * 0.32, cx + Math.cos(a + 0.35) * w * 0.16, cy + Math.sin(a + 0.35) * h * 0.18, k % 2 ? YELLOW : ORANGE);
  }
  circle(cx, cy, 12, RED);
  smoke(cx - 18, cy - 26, 10, GREY); smoke(cx + 20, cy - 30, 12, GREY);
  // fence
  for (let i = 0; i < 6; i++) line(x + i * (w / 5), y + h * 0.82, x + i * (w / 5), y + h, INK, 2);
  line(x, y + h * 0.86, x + w, y + h * 0.86, INK, 2);
  frame(x, y, w, h, INK, 2);
}

function illoJet(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  circle(x + w * 0.82, y + h * 0.2, 14, YELLOW);
  // sea
  rect(x, y + h * 0.62, w, h * 0.38, BLUE);
  for (let i = 0; i < 4; i++) line(x + 8 + i * 22, y + h * (0.72 + (i % 2) * 0.08), x + 34 + i * 22, y + h * (0.72 + (i % 2) * 0.08), WHITE, 2);
  // diving jet
  poly([[x + w * 0.2, y + h * 0.3], [x + w * 0.52, y + h * 0.42], [x + w * 0.46, y + h * 0.5], [x + w * 0.24, y + h * 0.42]], [70, 70, 72]);
  tri(x + w * 0.52, y + h * 0.42, x + w * 0.62, y + h * 0.38, x + w * 0.54, y + h * 0.5, [70, 70, 72]);
  tri(x + w * 0.2, y + h * 0.3, x + w * 0.3, y + h * 0.22, x + w * 0.3, y + h * 0.36, [70, 70, 72]);
  // parachute and pilot
  ellipse(x + w * 0.72, y + h * 0.34, 22, 10, WHITE);
  line(x + w * 0.72, y + h * 0.34, x + w * 0.72, y + h * 0.52, INK, 2);
  circle(x + w * 0.72, y + h * 0.55, 5, RED);
  // drone boat
  rect(x + w * 0.6, y + h * 0.74, w * 0.24, h * 0.1, [200, 200, 198]);
  rect(x + w * 0.66, y + h * 0.66, w * 0.06, h * 0.08, DARK);
  frame(x, y, w, h, INK, 2);
}

function illoCourt(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [226, 214, 186]);
  // courthouse
  tri(x + w * 0.08, y + h * 0.3, x + w * 0.5, y + h * 0.08, x + w * 0.92, y + h * 0.3, [150, 140, 120]);
  rect(x + w * 0.1, y + h * 0.3, w * 0.8, h * 0.12, [120, 112, 96]);
  for (let i = 0; i < 4; i++) rect(x + w * (0.14 + i * 0.2), y + h * 0.42, w * 0.08, h * 0.34, [200, 190, 168]);
  rect(x + w * 0.1, y + h * 0.76, w * 0.8, h * 0.08, [120, 112, 96]);
  rect(x + w * 0.06, y + h * 0.84, w * 0.88, h * 0.05, [90, 86, 78]);
  rect(x + w * 0.02, y + h * 0.9, w * 0.96, h * 0.05, [70, 66, 60]);
  // gavel
  line(x + w * 0.78, y + h * 0.55, x + w * 0.9, y + h * 0.72, [120, 80, 40], 4);
  rect(x + w * 0.72, y + h * 0.5, w * 0.14, h * 0.08, [120, 80, 40]);
  frame(x, y, w, h, INK, 2);
}

function illoPapua(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [200, 214, 190]);
  poly([[x, y + h * 0.55], [x + w * 0.3, y + h * 0.3], [x + w * 0.6, y + h * 0.5], [x + w, y + h * 0.35], [x + w, y + h], [x, y + h]], GREEN);
  // houses
  for (let i = 0; i < 3; i++) {
    const hx = x + w * (0.08 + i * 0.3); const hy = y + h * (0.58 + (i % 2) * 0.08);
    rect(hx, hy, w * 0.2, h * 0.2, [190, 160, 120]);
    tri(hx - 4, hy, hx + w * 0.1, hy - h * 0.12, hx + w * 0.2 + 4, hy, RED);
  }
  smoke(x + w * 0.7, y + h * 0.42, 12, GREY); smoke(x + w * 0.78, y + h * 0.3, 14, [150, 150, 148]);
  flame(x + w * 0.68, y + h * 0.52, 0.7);
  // people walking away with bundles
  for (let i = 0; i < 3; i++) {
    const px = x + w * (0.2 + i * 0.22); const py = y + h * 0.86;
    circle(px, py - 12, 5, INK); rect(px - 3, py - 7, 6, 12, INK);
  }
  frame(x, y, w, h, INK, 2);
}

function illoMine(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [232, 210, 170]);
  circle(x + w * 0.85, y + h * 0.18, 13, YELLOW);
  poly([[x, y + h], [x + w * 0.25, y + h * 0.25], [x + w * 0.55, y + h * 0.45], [x + w, y + h * 0.3], [x + w, y + h]], [176, 140, 96]);
  // open pit terraces
  poly([[x + w * 0.05, y + h * 0.62], [x + w * 0.45, y + h * 0.62], [x + w * 0.4, y + h * 0.78], [x + w * 0.1, y + h * 0.78]], [120, 96, 66]);
  poly([[x + w * 0.12, y + h * 0.78], [x + w * 0.38, y + h * 0.78], [x + w * 0.34, y + h * 0.92], [x + w * 0.16, y + h * 0.92]], [96, 76, 52]);
  // excavator
  rect(x + w * 0.55, y + h * 0.6, w * 0.16, h * 0.14, YELLOW);
  line(x + w * 0.68, y + h * 0.62, x + w * 0.8, y + h * 0.72, [90, 80, 50], 4);
  circle(x + w * 0.58, y + h * 0.76, 6, INK); circle(x + w * 0.68, y + h * 0.76, 6, INK);
  // camp tents and fence
  tri(x + w * 0.78, y + h * 0.78, x + w * 0.86, y + h * 0.64, x + w * 0.94, y + h * 0.78, WHITE);
  tri(x + w * 0.62, y + h * 0.82, x + w * 0.7, y + h * 0.7, x + w * 0.78, y + h * 0.82, WHITE);
  frame(x, y, w, h, INK, 2);
}

// ---- page layout ----
const MX = 36;
const CW = W - MX * 2;

function storyCell(x: number, y: number, w: number, h: number, kicker: string, head: string, deck: string, draw: (x: number, y: number, w: number, h: number) => void): void {
  const iw = w; const ih = 56;
  draw(x, y, iw, ih);
  let ty = y + ih + 8;
  drawText(x, ty, kicker, 1, RED);
  ty += 12;
  const n = drawWrapped(x, ty, head, 2, INK, w, 17);
  ty += n * 17 + 4;
  drawWrapped(x, ty, deck, 2, [60, 60, 58], w, 17);
}

function storyWide(x: number, y: number, w: number, h: number, kicker: string, head: string, deck: string, draw: (x: number, y: number, w: number, h: number) => void): void {
  const iw = 250;
  draw(x, y, iw, h);
  const tx = x + iw + 16; const tw = w - iw - 16;
  drawText(tx, y + 2, kicker, 1, RED);
  const n = drawWrapped(tx, y + 16, head, 2, INK, tw, 17);
  drawWrapped(tx, y + 16 + n * 17 + 6, deck, 2, [60, 60, 58], tw, 17);
}

// masthead
frame(14, 14, W - 28, H - 28, INK, 3);
frame(20, 20, W - 40, H - 40, INK, 1);
drawTextCentred(W / 2, 34, 'THE DAILY GLOBE', 8, INK);
hline(MX, 104, CW, INK, 2);
drawTextCentred(W / 2, 112, 'SATURDAY 5 DECEMBER 2026', 2, INK);
drawText(MX, 112, 'VOL. 1 - NO. 339', 1, INK);
drawText(W - MX - textW('SIX STORIES, ONE DAY', 1), 112, 'SIX STORIES, ONE DAY', 1, INK);
hline(MX, 132, CW, INK, 3);

// headline story
drawText(MX, 146, 'CHINA - LATE ON FRIDAY', 2, RED);
drawText(MX, 168, 'TUNNEL FIRE KILLS 26', 6, INK);
drawText(MX, 216, 'IN FUJIAN', 6, INK);
drawWrapped(MX, 266, "A TRUCK CAUGHT FIRE IN THE JIKENG TUNNEL AND TRAPPED A BUS AND OTHER VEHICLES IN THICK SMOKE. MOST OF THE DEAD WERE BUS PASSENGERS, STATE MEDIA SAY.", 2, [60, 60, 58], CW, 17);

// big illustration
bigTunnel(MX, 306, CW, 208);
drawText(MX, 522, 'SMOKE FILLED THE 2.4-KM TUNNEL AFTER THE TRUCK TYRES CAUGHT FIRE. THE DRIVER WAS DETAINED.', 1, [90, 90, 88]);
hline(MX, 542, CW, INK, 3);

// five more stories: two columns, then one wide row
const colW = (CW - 24) / 2;
const rowY = [556, 702, 848];
storyCell(MX, rowY[0]!, colW, 140, 'RUSSIA - THURSDAY', 'BLAST KILLS 5 AT NUCLEAR CENTRE', 'POWDER CHARGE BLEW UP AT A NON-NUCLEAR SITE. NO RADIATION RISK.', illoSarov);
storyCell(MX + colW + 24, rowY[0]!, colW, 140, 'STRAIT OF HORMUZ - FRIDAY', 'F-16 DOWN, PILOT RESCUED', 'JET WENT DOWN ON FRIDAY. A DRONE BOAT RESCUED THE PILOT IN GOOD CONDITION.', illoJet);
storyCell(MX, rowY[1]!, colW, 140, 'UNITED STATES - FRIDAY', 'BOLTON GETS 6 MONTHS IN JAIL', 'PLEADED GUILTY IN JUNE TO KEEPING CLASSIFIED NOTES. HE MUST PAY $2.25M.', illoCourt);
storyCell(MX + colW + 24, rowY[1]!, colW, 140, 'INDONESIA - POLICE SAY FRIDAY', 'PAPUA UNREST LEAVES 64 DEAD', 'TWO DAYS OF VIOLENCE LEFT 69 HURT AND 11,100 DISPLACED, POLICE SAY.', illoPapua);
storyWide(MX, rowY[2]!, CW, 128, 'PAKISTAN - SATURDAY', 'HOSTAGES SEIZED AT REKO DIQ MINE', 'MILITANTS ATTACKED THE BARRICK COPPER-GOLD CAMP. ABOUT 30 ARE REPORTED HELD, INCLUDING AT LEAST TWO AUSTRALIANS. REPORTS DIFFER ON THE NUMBER.', illoMine);

// footer
hline(MX, 988, CW, INK, 2);
drawTextCentred(W / 2, 994, 'SOURCES: REUTERS, XINHUA, AP, AFP, AUSTRALIA DFAT, INDONESIA POLICE', 1, [90, 90, 88]);

// ---- write the image ----
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), encodePng());
