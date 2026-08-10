#!/usr/bin/env node
/**
 * Generates the app icon, the adaptive icon, the splash mark and the favicon.
 *
 * Everything is drawn from scratch here — no external image library, no bought
 * or borrowed artwork. Run it with `npm run assets` after changing the palette
 * or the guard pose so the icons stay in sync with the app.
 */
const { deflateSync } = require('node:zlib');
const { writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const OUT = join(__dirname, '..', 'assets');

const BACKGROUND = [0x0b, 0x0d, 0x10];
const ACCENT = [0xe5, 0x48, 0x4d];
const FIGURE = [0xf2, 0xf5, 0xf8];

// ---------------------------------------------------------------- PNG writer

function crc32(buffer) {
  let crc = ~0;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
}

function writePng(file, width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  writeFileSync(
    file,
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', ihdr),
      chunk('IDAT', deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ])
  );
}

// ------------------------------------------------------------------- drawing

function canvas(size, background) {
  const data = Buffer.alloc(size * size * 4);
  if (background) {
    for (let i = 0; i < size * size; i += 1) {
      data[i * 4] = background[0];
      data[i * 4 + 1] = background[1];
      data[i * 4 + 2] = background[2];
      data[i * 4 + 3] = 255;
    }
  }
  return { size, data };
}

/** Source-over blend of one pixel; `alpha` is 0..1 coverage. */
function blend(target, x, y, color, alpha) {
  if (alpha <= 0 || x < 0 || y < 0 || x >= target.size || y >= target.size) return;
  const index = (y * target.size + x) * 4;
  const a = Math.min(1, alpha);
  const dstA = target.data[index + 3] / 255;
  const outA = a + dstA * (1 - a);
  for (let c = 0; c < 3; c += 1) {
    const src = color[c];
    const dst = target.data[index + c];
    target.data[index + c] = Math.round(outA === 0 ? 0 : (src * a + dst * dstA * (1 - a)) / outA);
  }
  target.data[index + 3] = Math.round(outA * 255);
}

/** Signed distance from a point to a segment — the base of every shape here. */
function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/** Round-capped stroke between two points. */
function capsule(target, x1, y1, x2, y2, width, color) {
  const half = width / 2;
  const minX = Math.floor(Math.min(x1, x2) - half - 2);
  const maxX = Math.ceil(Math.max(x1, x2) + half + 2);
  const minY = Math.floor(Math.min(y1, y2) - half - 2);
  const maxY = Math.ceil(Math.max(y1, y2) + half + 2);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const d = distanceToSegment(x + 0.5, y + 0.5, x1, y1, x2, y2);
      blend(target, x, y, color, half - d + 0.5);
    }
  }
}

function disc(target, cx, cy, radius, color) {
  capsule(target, cx, cy, cx, cy, radius * 2, color);
}

/**
 * Arc of a ring. Angles are degrees clockwise from twelve o'clock, which is how
 * the progress ring in the runner is read.
 */
function arc(target, cx, cy, radius, width, fromDeg, toDeg, color) {
  const half = width / 2;
  const minX = Math.floor(cx - radius - half - 2);
  const maxX = Math.ceil(cx + radius + half + 2);
  const minY = Math.floor(cy - radius - half - 2);
  const maxY = Math.ceil(cy + radius + half + 2);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      let angle = (Math.atan2(px, -py) * 180) / Math.PI;
      if (angle < 0) angle += 360;
      if (angle < fromDeg || angle > toDeg) continue;
      const d = Math.abs(Math.hypot(px, py) - radius);
      blend(target, x, y, color, half - d + 0.5);
    }
  }
  // Round the two ends of the arc.
  for (const deg of [fromDeg, toDeg]) {
    const rad = (deg * Math.PI) / 180;
    disc(target, cx + Math.sin(rad) * radius, cy - Math.cos(rad) * radius, half, color);
  }
}

// ------------------------------------------------------------------ the mark

/** The orthodox guard from `src/ui/animations.ts`, in its 100×122 box. */
const GUARD = {
  head: [50, 20],
  shoulder: [47, 36],
  hip: [47, 64],
  elbowL: [56, 52],
  handL: [59, 34],
  elbowR: [39, 51],
  handR: [43, 33],
  kneeL: [56, 88],
  footL: [63, 114],
  kneeR: [40, 88],
  footR: [34, 114],
};

function drawFigure(target, centreX, centreY, height, color) {
  const scale = height / 122;
  const at = (point) => [centreX + (point[0] - 50) * scale, centreY + (point[1] - 62) * scale];
  const heavy = 7 * scale;
  const light = 5 * scale;

  const [shoulder, hip, elbowL, handL, elbowR, handR, kneeL, footL, kneeR, footR, head] = [
    GUARD.shoulder,
    GUARD.hip,
    GUARD.elbowL,
    GUARD.handL,
    GUARD.elbowR,
    GUARD.handR,
    GUARD.kneeL,
    GUARD.footL,
    GUARD.kneeR,
    GUARD.footR,
    GUARD.head,
  ].map(at);

  capsule(target, ...shoulder, ...elbowR, heavy, color);
  capsule(target, ...elbowR, ...handR, light, color);
  capsule(target, ...hip, ...kneeR, heavy, color);
  capsule(target, ...kneeR, ...footR, light, color);
  capsule(target, ...shoulder, ...hip, 8.5 * scale, color);
  capsule(target, ...shoulder, ...elbowL, heavy, color);
  capsule(target, ...elbowL, ...handL, light, color);
  capsule(target, ...hip, ...kneeL, heavy, color);
  capsule(target, ...kneeL, ...footL, light, color);
  disc(target, ...head, 10 * scale, color);
  disc(target, ...handL, 4.6 * scale, color);
  disc(target, ...handR, 4.6 * scale, color);
  disc(target, ...footL, 3 * scale, color);
  disc(target, ...footR, 3 * scale, color);
}

/** Guard figure inside an open timer ring — the app's whole idea in one mark. */
function drawMark(target, scale) {
  const c = target.size / 2;
  arc(target, c, c, target.size * 0.385 * scale, target.size * 0.078 * scale, 0, 300, ACCENT);
  drawFigure(target, c, c + target.size * 0.008, target.size * 0.58 * scale, FIGURE);
}

// ---------------------------------------------------------------------- main

mkdirSync(OUT, { recursive: true });

const icon = canvas(1024, BACKGROUND);
drawMark(icon, 1);
writePng(join(OUT, 'icon.png'), 1024, 1024, icon.data);

// Android trims the outer third of the adaptive foreground, so the mark shrinks.
const adaptive = canvas(1024, null);
drawMark(adaptive, 0.66);
writePng(join(OUT, 'adaptive-icon.png'), 1024, 1024, adaptive.data);

const splash = canvas(1024, null);
drawMark(splash, 0.62);
writePng(join(OUT, 'splash.png'), 1024, 1024, splash.data);

const favicon = canvas(64, BACKGROUND);
drawMark(favicon, 1);
writePng(join(OUT, 'favicon.png'), 64, 64, favicon.data);

console.log('assets written to', OUT);
