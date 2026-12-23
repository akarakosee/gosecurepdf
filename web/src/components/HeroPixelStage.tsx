import { useEffect, useRef, useState } from 'react';

type Lang = 'en' | 'tr';
type SceneId =
  | 'split'
  | 'crop'
  | 'encrypt'
  | 'invert'
  | 'merge'
  | 'compress'
  | 'rotate'
  | 'sign';

interface SceneMeta {
  id: SceneId;
  slug: string;
  label: Record<Lang, string>;
  caption: Record<Lang, string>;
  stillT: number;
}

const SCENES: SceneMeta[] = [
  {
    id: 'split',
    slug: 'split-pdf',
    label: { en: 'Split', tr: 'Böl' },
    caption: { en: "Split a PDF into separate files", tr: "PDF'i ayrı dosyalara bölün" },
    stillT: 0.68,
  },
  {
    id: 'crop',
    slug: 'crop-pdf',
    label: { en: 'Crop', tr: 'Kırp' },
    caption: { en: "Crop the visible area of each page", tr: "PDF sayfalarını çerçeveye göre kırpın" },
    stillT: 0.72,
  },
  {
    id: 'encrypt',
    slug: 'protect-pdf',
    label: { en: 'Encrypt', tr: 'Şifrele' },
    caption: { en: "Encrypt a PDF with a password", tr: "PDF'i parolayla şifreleyin" },
    stillT: 0.74,
  },
  {
    id: 'invert',
    slug: 'invert-pdf',
    label: { en: 'Invert', tr: 'Ters Çevir' },
    caption: {
      en: "Invert PDF colors",
      tr: "PDF renklerini ters çevirin",
    },
    stillT: 0.45,
  },
  {
    id: 'merge',
    slug: 'merge-pdf',
    label: { en: 'Merge', tr: 'Birleştir' },
    caption: { en: "Merge PDFs in your chosen order", tr: "PDF'leri sırayla birleştirin" },
    stillT: 0.72,
  },
  {
    id: 'compress',
    slug: 'compress-pdf',
    label: { en: 'Compress', tr: "Küçült" },
    caption: { en: "Compress images inside a PDF", tr: "PDF'in dosya boyutunu küçültün" },
    stillT: 0.72,
  },
  {
    id: 'rotate',
    slug: 'rotate-pdf',
    label: { en: 'Rotate', tr: 'Döndür' },
    caption: { en: "Rotate sideways PDF pages", tr: "Yan duran PDF sayfalarını döndürün" },
    stillT: 0.72,
  },
  {
    id: 'sign',
    slug: 'sign-pdf',
    label: { en: 'Sign', tr: 'İmzala' },
    caption: { en: "Place your signature on a PDF", tr: "PDF'e imzanızı yerleştirin" },
    stillT: 0.78,
  },
];

const W = 160;
const H = 104;
const SCENE_MS = 3200;

// 4x4 Bayer threshold matrix (0..15) for authentic pixelfx dither fades.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

interface Palette {
  stage: string;
  dot: string;
  paper: string;
  paperHi: string;
  paperShade: string;
  ink: string;
  muted: string;
  seal: string;
  sealHi: string;
  sealDark: string;
  success: string;
  invPaper: string;
  invShade: string;
  invText: string;
  invMuted: string;
}

const LIGHT: Palette = {
  stage: '#FBF9F4',
  dot: '#EAE2D2',
  paper: '#F6F1E5',
  paperHi: '#FBF9F4',
  paperShade: '#DFD1AE',
  ink: '#171718',
  muted: '#565048',
  seal: '#C24514',
  sealHi: '#DD5F2E',
  sealDark: '#96310B',
  success: '#2F5D46',
  invPaper: '#2A2722',
  invShade: '#1D1C1A',
  invText: '#F6F1E5',
  invMuted: '#CFC5B2',
};

const DARK: Palette = {
  stage: '#1D1C1A',
  dot: '#2A2722',
  paper: '#EDE5D4',
  paperHi: '#F6F1E5',
  paperShade: '#CFC5B2',
  ink: '#171718',
  muted: '#565048',
  seal: '#DD5F2E',
  sealHi: '#F08A60',
  sealDark: '#B03B0E',
  success: '#6EA887',
  invPaper: '#2A2722',
  invShade: '#141413',
  invText: '#F6F1E5',
  invMuted: '#CFC5B2',
};

function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeOutQuart(t: number): number {
  const x = 1 - clamp(t);
  return 1 - x * x * x * x;
}

function easeInQuart(t: number): number {
  const x = clamp(t);
  return x * x * x * x;
}

function easeInOutCubic(t: number): number {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

class PixelPainter {
  constructor(private ctx: CanvasRenderingContext2D) {}

  px(x: number, y: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x | 0, y | 0, 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string): void {
    const rw = w | 0;
    const rh = h | 0;
    if (rw <= 0 || rh <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x | 0, y | 0, rw, rh);
  }

  ditherRect(x: number, y: number, w: number, h: number, color: string, alpha: number): void {
    const a = clamp(alpha);
    if (a <= 0) return;
    if (a >= 1) {
      this.rect(x, y, w, h, color);
      return;
    }
    const level = a * 16;
    this.ctx.fillStyle = color;
    const x0 = x | 0;
    const y0 = y | 0;
    const x1 = x0 + (w | 0);
    const y1 = y0 + (h | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        if (BAYER[(py & 3) * 4 + (px & 3)] < level) {
          this.ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  }

  frame(x: number, y: number, w: number, h: number, color: string): void {
    this.rect(x, y, w, 1, color);
    this.rect(x, y + h - 1, w, 1, color);
    this.rect(x, y, 1, h, color);
    this.rect(x + w - 1, y, 1, h, color);
  }

  hline(x: number, y: number, len: number, color: string, dash = 0): void {
    if (dash <= 0) {
      this.rect(x, y, len, 1, color);
      return;
    }
    for (let i = 0; i < len; i++) {
      if ((i / dash | 0) % 2 === 0) this.px(x + i, y, color);
    }
  }

  vline(x: number, y: number, len: number, color: string, dash = 0): void {
    if (dash <= 0) {
      this.rect(x, y, 1, len, color);
      return;
    }
    for (let i = 0; i < len; i++) {
      if ((i / dash | 0) % 2 === 0) this.px(x, y + i, color);
    }
  }

  ring(cx: number, cy: number, r: number, color: string, step = 1): void {
    const ri = Math.round(r);
    if (ri <= 0) return;
    for (let a = 0; a < 24; a += step) {
      const ang = (a / 24) * Math.PI * 2;
      this.px(cx + Math.round(Math.cos(ang) * ri), cy + Math.round(Math.sin(ang) * ri), color);
    }
  }

  spark(x: number, y: number, size: number, color: string, core?: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (size <= 1) {
      this.px(xi, yi, core ?? color);
      return;
    }
    this.rect(xi - size, yi, size * 2 + 1, 1, color);
    this.rect(xi, yi - size, 1, size * 2 + 1, color);
    if (core) this.px(xi, yi, core);
  }
}

function drawStageBg(p: PixelPainter, pal: Palette): void {
  p.rect(0, 0, W, H, pal.stage);
  for (let y = 8; y < H; y += 8) {
    for (let x = 8; x < W; x += 8) {
      p.px(x, y, pal.dot);
    }
  }
  // Subtle baseline desk rule beneath the PDF.
  p.hline(16, 94, W - 32, pal.dot);
}

interface PdfOpts {
  fold?: number;
  inverted?: boolean;
  borderColor?: string;
  headerColor?: string;
  withBlock?: boolean;
  altLines?: boolean;
  shadow?: boolean;
}

function drawPdfSheet(
  p: PixelPainter,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: Palette,
  opts: PdfOpts = {},
): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const wi = Math.round(w);
  const hi = Math.round(h);
  const fold = opts.fold ?? 8;
  const inv = opts.inverted ?? false;
  const body = inv ? pal.invPaper : pal.paper;
  const shade = inv ? pal.invShade : pal.paperShade;
  const lineMain = inv ? pal.invText : pal.ink;
  const lineMuted = inv ? pal.invMuted : pal.muted;
  const border = opts.borderColor ?? (inv ? pal.invMuted : pal.ink);
  const hdr = opts.headerColor ?? pal.seal;

  if (opts.shadow !== false) {
    p.rect(xi + 2, yi + 2, wi, hi, pal.dot);
  }

  // Main paper fill with dog-ear cut at top-right.
  p.rect(xi, yi, wi - fold, hi, body);
  p.rect(xi + wi - fold, yi + fold, fold, hi - fold, body);
  for (let row = 0; row < fold; row++) {
    p.rect(xi + wi - fold, yi + row, row + 1, 1, shade);
  }

  // Inner bottom/right shade lip for tactile depth.
  p.rect(xi + 1, yi + hi - 2, wi - 2, 1, shade);

  // Crisp 1px outline around sheet and folded corner.
  p.hline(xi, yi, wi - fold, border);
  p.hline(xi, yi + hi - 1, wi, border);
  p.vline(xi, yi, hi, border);
  p.vline(xi + wi - 1, yi + fold, hi - fold, border);
  // Fold crease lines.
  p.vline(xi + wi - fold, yi, fold + 1, border);
  p.hline(xi + wi - fold, yi + fold, fold, border);
  for (let i = 0; i < fold; i++) {
    p.px(xi + wi - fold + i, yi + i, border);
  }

  // Header badge + title lines.
  const pad = 6;
  const innerW = wi - pad * 2;
  if (innerW > 12) {
    p.rect(xi + pad, yi + 7, Math.min(12, Math.floor(innerW * 0.34)), 5, hdr);
    if (innerW > 20) {
      p.rect(xi + pad + 15, yi + 8, Math.max(4, Math.min(14, innerW - fold - 14)), 2, lineMain);
    }
    p.hline(xi + pad, yi + 15, Math.max(8, innerW - (fold > 0 ? 2 : 0)), shade);

    // Content lines.
    const startY = yi + 20;
    const widths = opts.altLines
      ? [0.92, 0.72, 0.85, 0.56]
      : [0.88, 0.96, 0.68, 0.82];
    widths.forEach((ratio, idx) => {
      const ly = startY + idx * 5;
      if (ly < yi + hi - 12) {
        const lw = Math.max(6, Math.round(innerW * ratio));
        p.rect(xi + pad, ly, lw, 2, idx === 0 ? lineMain : lineMuted);
      }
    });

    // Optional archival figure block at bottom half of sheet.
    if (opts.withBlock !== false && hi >= 54) {
      const bx = xi + pad;
      const by = yi + hi - 27;
      const bw = innerW;
      const bh = 18;
      p.rect(bx, by, bw, bh, shade);
      p.frame(bx, by, bw, bh, inv ? pal.invMuted : pal.ink);
      // Small pixel hill + sun motif inside block.
      p.rect(bx + bw - 8, by + 4, 3, 3, hdr);
      for (let rx = 1; rx < bw - 1; rx++) {
        const hh = Math.max(
          2,
          Math.round(4 + Math.sin(rx * 0.18 + 0.6) * 3 + Math.cos(rx * 0.34) * 1.4),
        );
        const clampedH = Math.min(bh - 5, hh);
        p.rect(bx + rx, by + bh - 1 - clampedH, 1, clampedH, lineMuted);
      }
      p.rect(bx + 3, by + bh + 3, Math.round(bw * 0.48), 1, lineMuted);
    }
  }
}

function drawSparks(
  p: PixelPainter,
  cx: number,
  cy: number,
  progress: number,
  count: number,
  pal: Palette,
  seed: number,
  mode: 'radial' | 'side' | 'vertical',
): void {
  if (progress <= 0 || progress >= 1) return;
  const alpha = 1 - easeInQuart(progress);
  for (let i = 0; i < count; i++) {
    const r1 = hash(seed + i * 3.1);
    const r2 = hash(seed + i * 7.7);
    const r3 = hash(seed + i * 11.3);
    let vx: number;
    let vy: number;
    if (mode === 'side') {
      const dir = i % 2 === 0 ? -1 : 1;
      vx = dir * (10 + r1 * 22);
      vy = -8 + r2 * 20;
    } else if (mode === 'vertical') {
      const dir = i % 2 === 0 ? -1 : 1;
      vx = -7 + r1 * 14;
      vy = dir * (10 + r2 * 22);
    } else {
      const ang = (i / count) * Math.PI * 2 + r1 * 0.4;
      const spd = 14 + r2 * 20;
      vx = Math.cos(ang) * spd;
      vy = Math.sin(ang) * spd;
    }
    const px = cx + vx * easeOutQuart(progress);
    const py = cy + vy * easeOutQuart(progress) + 16 * progress * progress;
    const color = progress < 0.22 ? pal.sealHi : r3 > 0.45 ? pal.seal : pal.sealDark;
    if (BAYER[i % 16] < alpha * 16) {
      const sz = progress < 0.3 && r1 > 0.55 ? 2 : 1;
      p.rect(px, py, sz, sz, color);
    }
  }
}

function drawSplitScene(p: PixelPainter, t: number, pal: Palette): void {
  const fullW = 58;
  const sheetH = 74;
  const halfW = 28;
  const baseY = 14;
  const centerX = W / 2;

  // Hit-stop freeze around t=0.38..0.44.
  const hitStop = t >= 0.38 && t < 0.44;
  const shakeX = hitStop ? ((Math.floor(t * 90) % 2) === 0 ? -1 : 1) : 0;

  if (t < 0.38) {
    // Intact sheet before cut completes.
    const tremor = t >= 0.14 && t < 0.22 ? ((Math.floor(t * 80) % 2) === 0 ? 0 : 1) : 0;
    const sx = Math.round(centerX - fullW / 2) + tremor;
    drawPdfSheet(p, sx, baseY, fullW, sheetH, pal);

    // Wind-up dotted guide & blade marker above top edge.
    const guideAlpha = clamp(t / 0.18);
    if (t < 0.22) {
      const bladeY = baseY - 8 - Math.round(Math.sin(clamp(t / 0.22) * Math.PI) * 3);
      if (guideAlpha > 0.3) {
        p.vline(centerX, baseY + 1, sheetH - 2, pal.seal, 2);
      }
      p.rect(centerX - 1, bladeY, 3, 5, pal.seal);
      p.px(centerX, bladeY + 5, pal.sealHi);
      p.spark(centerX, bladeY + 1, t > 0.15 ? 2 : 1, pal.sealHi, pal.paperHi);
    } else {
      // Fast slice down through document with smear trail.
      const cutP = easeInQuart((t - 0.22) / 0.16);
      const cutY = Math.round(baseY - 4 + cutP * (sheetH + 10));
      const trailTop = Math.max(baseY - 4, cutY - 18);
      p.vline(centerX - 1, baseY, Math.min(sheetH, cutY - baseY), pal.sealDark);
      p.vline(centerX, trailTop, cutY - trailTop, pal.sealHi);
      p.vline(centerX, Math.max(baseY, cutY - 7), 7, pal.paperHi);
      p.rect(centerX - 2, cutY - 2, 5, 2, pal.sealHi);
      p.rect(centerX - 1, cutY, 3, 2, pal.paperHi);
      drawSparks(p, centerX, Math.min(baseY + sheetH, cutY), clamp((t - 0.22) / 0.22), 10, pal, 11, 'side');
    }
    return;
  }

  // Split into two cleanly separated halves after cut.
  const sepP = hitStop ? 0 : easeOutQuart((t - 0.44) / 0.26);
  const gap = 2 + Math.round(sepP * 14);
  const lx = Math.round(centerX - halfW - gap / 2) + shakeX;
  const rx = Math.round(centerX + gap / 2) + shakeX;

  // Draw left half (with exposed straight cut edge on right).
  p.rect(lx + 2, baseY + 2, halfW, sheetH, pal.dot);
  p.rect(lx, baseY, halfW, sheetH, pal.paper);
  p.rect(lx + 1, baseY + sheetH - 2, halfW - 2, 1, pal.paperShade);
  p.frame(lx, baseY, halfW, sheetH, pal.ink);
  // Inner seal cut trim line.
  if (t < 0.72) p.vline(lx + halfW - 1, baseY + 1, sheetH - 2, hitStop ? pal.paperHi : pal.seal);
  p.rect(lx + 5, baseY + 7, 10, 5, pal.seal);
  p.rect(lx + 5, baseY + 20, 17, 2, pal.ink);
  p.rect(lx + 5, baseY + 25, 14, 2, pal.muted);
  p.rect(lx + 5, baseY + 30, 16, 2, pal.muted);
  p.rect(lx + 5, baseY + 46, 17, 18, pal.paperShade);
  p.frame(lx + 5, baseY + 46, 17, 18, pal.ink);
  p.rect(lx + 8, baseY + 56, 11, 6, pal.muted);

  // Draw right half (with dog-ear corner & exposed cut edge on left).
  const fold = 7;
  p.rect(rx + 2, baseY + 2, halfW, sheetH, pal.dot);
  p.rect(rx, baseY, halfW - fold, sheetH, pal.paper);
  p.rect(rx + halfW - fold, baseY + fold, fold, sheetH - fold, pal.paper);
  for (let row = 0; row < fold; row++) {
    p.rect(rx + halfW - fold, baseY + row, row + 1, 1, pal.paperShade);
  }
  p.rect(rx + 1, baseY + sheetH - 2, halfW - 2, 1, pal.paperShade);
  p.hline(rx, baseY, halfW - fold, pal.ink);
  p.hline(rx, baseY + sheetH - 1, halfW, pal.ink);
  p.vline(rx, baseY, sheetH, pal.ink);
  p.vline(rx + halfW - 1, baseY + fold, sheetH - fold, pal.ink);
  p.vline(rx + halfW - fold, baseY, fold + 1, pal.ink);
  p.hline(rx + halfW - fold, baseY + fold, fold, pal.ink);
  for (let i = 0; i < fold; i++) {
    p.px(rx + halfW - fold + i, baseY + i, pal.ink);
  }
  if (t < 0.72) p.vline(rx, baseY + 1, sheetH - 2, hitStop ? pal.paperHi : pal.seal);
  p.rect(rx + 5, baseY + 10, 14, 2, pal.ink);
  p.rect(rx + 5, baseY + 20, 17, 2, pal.muted);
  p.rect(rx + 5, baseY + 25, 13, 2, pal.muted);
  p.rect(rx + 5, baseY + 30, 16, 2, pal.muted);
  p.rect(rx + 5, baseY + 46, 17, 18, pal.paperShade);
  p.frame(rx + 5, baseY + 46, 17, 18, pal.ink);
  p.rect(rx + 15, baseY + 50, 3, 3, pal.seal);
  p.rect(rx + 7, baseY + 58, 12, 4, pal.muted);

  if (hitStop) {
    p.vline(centerX, baseY - 2, sheetH + 4, pal.paperHi);
    p.ring(centerX, baseY + sheetH / 2, 10, pal.sealHi, 2);
  }

  // Post-cut sparks and crisp settled cut indicator.
  drawSparks(p, centerX, baseY + sheetH * 0.48, clamp((t - 0.38) / 0.36), 14, pal, 23, 'side');
  if (t > 0.64) {
    const glint = Math.round(((t - 0.64) / 0.36) * 4);
    p.rect(centerX - 1, baseY + 24 + glint * 2, 2, 2, pal.success);
    p.vline(centerX, baseY + 4, sheetH - 8, pal.dot, 2);
  }
}

function drawBrackets(
  p: PixelPainter,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number,
  color: string,
  accent: string,
): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const wi = Math.round(w);
  const hi = Math.round(h);
  // Top-left
  p.rect(xi, yi, len, 2, color);
  p.rect(xi, yi, 2, len, color);
  p.px(xi, yi, accent);
  // Top-right
  p.rect(xi + wi - len, yi, len, 2, color);
  p.rect(xi + wi - 2, yi, 2, len, color);
  p.px(xi + wi - 1, yi, accent);
  // Bottom-left
  p.rect(xi, yi + hi - 2, len, 2, color);
  p.rect(xi, yi + hi - len, 2, len, color);
  p.px(xi, yi + hi - 1, accent);
  // Bottom-right
  p.rect(xi + wi - len, yi + hi - 2, len, 2, color);
  p.rect(xi + wi - 2, yi + hi - len, 2, len, color);
  p.px(xi + wi - 1, yi + hi - 1, accent);
}

function drawCropScene(p: PixelPainter, t: number, pal: Palette): void {
  const outerX = 46;
  const outerY = 12;
  const outerW = 68;
  const outerH = 78;

  const innerX = 58;
  const innerY = 23;
  const innerW = 44;
  const innerH = 56;

  const hitStop = t >= 0.40 && t < 0.46;
  const shakeY = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? -1 : 1) : 0;

  if (t < 0.40) {
    // Full uncropped sheet with shaded excess margin area.
    drawPdfSheet(p, outerX, outerY, outerW, outerH, pal, { fold: 8 });
    // Dotted inner crop preview guide.
    p.hline(innerX, innerY, innerW, pal.seal, 2);
    p.hline(innerX, innerY + innerH - 1, innerW, pal.seal, 2);
    p.vline(innerX, innerY, innerH, pal.seal, 2);
    p.vline(innerX + innerW - 1, innerY, innerH, pal.seal, 2);

    // Bracket animation: wind-up outward then whip inward to inner box.
    let bx: number;
    let by: number;
    let bw: number;
    let bh: number;
    if (t < 0.24) {
      const pull = Math.sin(clamp(t / 0.24) * Math.PI) * 5;
      bx = outerX - 3 - pull;
      by = outerY - 3 - pull;
      bw = outerW + 6 + pull * 2;
      bh = outerH + 6 + pull * 2;
    } else {
      const snap = easeInQuart((t - 0.24) / 0.16);
      bx = outerX - 3 + snap * (innerX - (outerX - 3) - 2);
      by = outerY - 3 + snap * (innerY - (outerY - 3) - 2);
      bw = outerW + 6 - snap * (outerW + 6 - (innerW + 4));
      bh = outerH + 6 - snap * (outerH + 6 - (innerH + 4));
    }
    drawBrackets(p, bx, by, bw, bh, 8, pal.seal, t > 0.2 ? pal.paperHi : pal.sealHi);
    return;
  }

  // After snap: outer margins detach as falling pixel puffs, leaving trimmed sheet.
  const detachP = hitStop ? 0 : clamp((t - 0.46) / 0.42);
  const fade = 1 - easeInQuart(detachP);
  const drop = Math.round(detachP * detachP * 22);
  const spread = Math.round(easeOutQuart(detachP) * 9);

  if (fade > 0.04) {
    // Top excess margin.
    p.ditherRect(outerX, outerY - Math.round(spread * 0.4) + Math.round(drop * 0.4), outerW, innerY - outerY, pal.paperShade, fade);
    // Bottom excess margin.
    p.ditherRect(outerX, innerY + innerH + drop, outerW, outerY + outerH - (innerY + innerH), pal.paperShade, fade);
    // Left excess margin.
    p.ditherRect(outerX - spread, innerY + Math.round(drop * 0.6), innerX - outerX, innerH, pal.paperShade, fade);
    // Right excess margin.
    p.ditherRect(innerX + innerW + spread, innerY + Math.round(drop * 0.6), outerX + outerW - (innerX + innerW), innerH, pal.paperShade, fade);

    // Discrete falling margin pixel debris.
    for (let i = 0; i < 12; i++) {
      const rx = hash(41 + i * 2.3);
      const ry = hash(41 + i * 5.9);
      const side = i % 4;
      const sx =
        side === 0 ? outerX + rx * outerW :
        side === 1 ? outerX + rx * outerW :
        side === 2 ? outerX - spread + rx * 6 :
        outerX + outerW + spread - rx * 6;
      const sy =
        side === 0 ? outerY + ry * 8 + drop * 0.7 :
        side === 1 ? outerY + outerH - 6 + drop + ry * 6 :
        innerY + ry * innerH + drop * 0.8;
      if (BAYER[i % 16] < fade * 16) {
        p.rect(sx, sy, 2, 2, i % 3 === 0 ? pal.sealHi : pal.paperShade);
      }
    }
  }

  // Sharp trimmed PDF sheet.
  drawPdfSheet(p, innerX, innerY + shakeY, innerW, innerH, pal, {
    fold: 0,
    borderColor: hitStop ? pal.sealHi : pal.ink,
    altLines: true,
  });

  // Crisp brackets hug the trimmed sheet.
  drawBrackets(
    p,
    innerX - 2,
    innerY - 2 + shakeY,
    innerW + 4,
    innerH + 4,
    7,
    hitStop ? pal.paperHi : pal.seal,
    hitStop ? pal.paperHi : pal.sealHi,
  );

  if (hitStop) {
    p.frame(innerX - 1, innerY - 1 + shakeY, innerW + 2, innerH + 2, pal.paperHi);
  } else if (t > 0.66) {
    // Small success pixel confirm at top-right corner.
    p.rect(innerX + innerW - 3, innerY - 3, 4, 4, pal.success);
    p.px(innerX + innerW - 2, innerY - 1, pal.paperHi);
  }
}

function drawPadlock(p: PixelPainter, cx: number, cy: number, color: string, open: number): void {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const lift = Math.round(open * 2);
  // Shackle arch.
  p.rect(x - 2, y - 6 - lift, 5, 1, color);
  p.rect(x - 3, y - 5 - lift, 1, 3 + (open > 0 ? 0 : 1), color);
  p.rect(x + 3, y - 5 - lift, 1, open > 0 ? 1 : 4, color);
  // Body.
  p.rect(x - 4, y - 2, 9, 7, color);
  // Keyhole cut in dark red/ink.
  p.rect(x, y, 1, 3, '#171718');
  p.px(x, y + 1, '#171718');
}

function drawEncryptScene(p: PixelPainter, t: number, pal: Palette): void {
  const sx = 52;
  const sy = 16;
  const sw = 56;
  const sh = 72;
  const cx = Math.round(sx + sw / 2);
  const cy = Math.round(sy + sh / 2) + 2;

  const hitStop = t >= 0.38 && t < 0.46;
  const shakeY = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? 2 : -1) : 0;
  const squash = hitStop ? 2 : t >= 0.46 && t < 0.56 ? Math.round((1 - (t - 0.46) / 0.1) * 1) : 0;

  // Draw PDF document with subtle impact squash.
  drawPdfSheet(p, sx - squash, sy + squash + shakeY, sw + squash * 2, sh - squash, pal, {
    headerColor: t >= 0.46 ? pal.success : pal.seal,
    borderColor: t >= 0.46 ? pal.ink : pal.ink,
  });

  // Stamp shadow grows on sheet as stamp hovers/drops.
  if (t < 0.38) {
    const dropP = t < 0.26 ? 0.15 + (t / 0.26) * 0.25 : 0.4 + easeInQuart((t - 0.26) / 0.12) * 0.6;
    const rad = Math.round(4 + dropP * 9);
    p.ditherRect(cx - rad, cy - 2, rad * 2, 5, pal.ink, dropP * 0.45);
  }

  // Seal badge stamped onto PDF once hit occurs.
  if (t >= 0.38) {
    const locked = t >= 0.54;
    const badgeR = hitStop ? 13 : 11;
    // Octagonal pixel wax seal.
    p.rect(cx - badgeR + 2, cy - badgeR + shakeY, badgeR * 2 - 4, badgeR * 2, hitStop ? pal.paperHi : pal.sealDark);
    p.rect(cx - badgeR, cy - badgeR + 2 + shakeY, badgeR * 2, badgeR * 2 - 4, hitStop ? pal.paperHi : pal.sealDark);
    p.rect(cx - badgeR + 3, cy - badgeR + 1 + shakeY, badgeR * 2 - 6, badgeR * 2 - 2, hitStop ? pal.paperHi : pal.seal);
    p.rect(cx - badgeR + 1, cy - badgeR + 3 + shakeY, badgeR * 2 - 2, badgeR * 2 - 6, hitStop ? pal.paperHi : pal.seal);
    // Top-left bevel highlight.
    if (!hitStop) {
      p.hline(cx - badgeR + 4, cy - badgeR + 2, badgeR - 2, pal.sealHi);
      p.vline(cx - badgeR + 2, cy - badgeR + 4, badgeR - 2, pal.sealHi);
    }
    drawPadlock(p, cx, cy + 1 + shakeY, hitStop ? pal.sealDark : pal.paperHi, locked ? 0 : 1);

    // Radiating pixel ring pulse on contact.
    if (t < 0.68) {
      const rp = clamp((t - 0.38) / 0.3);
      const rr = 12 + easeOutQuart(rp) * 16;
      if (rp < 0.85) p.ring(cx, cy, rr, rp < 0.25 ? pal.paperHi : pal.sealHi, rp < 0.4 ? 1 : 2);
    }
    drawSparks(p, cx, cy, clamp((t - 0.38) / 0.32), 10, pal, 53, 'radial');

    // Subtle key/shield glint sweeping diagonally once locked.
    if (locked) {
      const glintP = clamp((t - 0.56) / 0.22);
      if (glintP > 0 && glintP < 1) {
        const gx = cx - 7 + Math.round(glintP * 14);
        const gy = cy - 6 + Math.round(glintP * 10);
        p.spark(gx, gy, 2, pal.paperHi, pal.paperHi);
      }
      // Corner shield dots.
      p.rect(sx + sw - 5, sy + sh - 5, 3, 3, pal.success);
    }
  }

  // Stamp block descending & retracting.
  let stampY: number | null = null;
  if (t < 0.26) {
    const hover = Math.sin(clamp(t / 0.26) * Math.PI * 2) * 2;
    stampY = -10 + Math.round(hover);
    if (t > 0.18) stampY -= 4; // wind-up pull back!
  } else if (t < 0.38) {
    const drop = easeInQuart((t - 0.26) / 0.12);
    stampY = -14 + Math.round(drop * (cy - 4 + 14));
    // Vertical motion smear streaks behind stamp.
    p.vline(cx - 10, Math.max(0, stampY - 14), 12, pal.sealHi);
    p.vline(cx + 10, Math.max(0, stampY - 16), 14, pal.sealHi);
    p.vline(cx, Math.max(0, stampY - 18), 16, pal.paperHi);
  } else if (t < 0.46) {
    stampY = cy - 4 + shakeY;
  } else if (t < 0.66) {
    const up = easeOutQuart((t - 0.46) / 0.2);
    stampY = cy - 4 - Math.round(up * 58);
  }

  if (stampY !== null && stampY > -26) {
    // Handle shaft & knob.
    p.rect(cx - 3, stampY - 16, 7, 12, pal.ink);
    p.rect(cx - 5, stampY - 21, 11, 6, pal.ink);
    p.rect(cx - 3, stampY - 20, 4, 2, pal.muted);
    // Brass/red stamp base block.
    p.rect(cx - 13, stampY - 4, 27, 7, pal.ink);
    p.rect(cx - 12, stampY - 3, 25, 5, pal.seal);
    p.hline(cx - 12, stampY - 3, 25, pal.sealHi);
    p.hline(cx - 12, stampY + 2, 25, pal.sealDark);
  }
}

function drawInvertScene(p: PixelPainter, t: number, pal: Palette): void {
  const sx = 52;
  const sy = 15;
  const sw = 56;
  const sh = 74;

  const hitStop = t >= 0.64 && t < 0.70;
  const shakeY = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? 1 : -1) : 0;

  let scanY = sy - 4;
  let barVisible = false;
  let barHalf = sw / 2 + 6;

  if (t < 0.20) {
    // Wind-up: scanbar widens out above the PDF.
    barVisible = true;
    barHalf = Math.round(easeOutQuart(t / 0.2) * (sw / 2 + 7));
    scanY = sy - 3;
  } else if (t < 0.64) {
    barVisible = true;
    const sp = easeInOutCubic((t - 0.2) / 0.44);
    scanY = Math.round(sy + sp * sh);
  } else if (t < 0.70) {
    barVisible = true;
    scanY = sy + sh;
  } else if (t < 0.80) {
    barVisible = true;
    const shrink = easeInQuart((t - 0.7) / 0.1);
    barHalf = Math.round((1 - shrink) * (sw / 2 + 7));
    scanY = sy + sh + 3;
  }

  const splitY = t < 0.2 ? sy : t >= 0.64 ? sy + sh : clamp(scanY, sy, sy + sh);

  // Draw light archival PDF beneath scanline.
  const ctx = (p as unknown as { ctx: CanvasRenderingContext2D }).ctx;
  if (splitY < sy + sh) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx - 2, splitY, sw + 8, sy + sh - splitY + 6);
    ctx.clip();
    drawPdfSheet(p, sx, sy + shakeY, sw, sh, pal, { inverted: false });
    ctx.restore();
  }

  // Draw crisp dark-mode inverted PDF above scanline.
  if (splitY > sy) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx - 2, sy - 2, sw + 8, splitY - sy + 2);
    ctx.clip();
    drawPdfSheet(p, sx, sy + shakeY, sw, sh, pal, { inverted: true, headerColor: pal.sealHi });
    ctx.restore();
  }

  // Crisp scanbar + trailing pixel dust.
  if (barVisible && barHalf > 0) {
    const cx = W / 2;
    const bx = Math.round(cx - barHalf);
    const bw = Math.round(barHalf * 2);
    p.rect(bx, scanY - 1, bw, 3, hitStop ? pal.paperHi : pal.seal);
    p.hline(bx + 1, scanY, bw - 2, pal.paperHi);
    // Crisp end-cap handles.
    p.rect(bx - 1, scanY - 2, 2, 5, pal.sealHi);
    p.rect(bx + bw - 1, scanY - 2, 2, 5, pal.sealHi);

    if (t >= 0.2 && t < 0.64) {
      for (let i = 0; i < 8; i++) {
        const rx = hash(67 + i * 3.7 + Math.floor(t * 18));
        const ry = hash(67 + i * 8.1 + Math.floor(t * 18));
        const dx = sx + 2 + rx * (sw - 4);
        const dy = scanY - 2 - ry * 7;
        p.px(dx, dy, i % 2 === 0 ? pal.sealHi : pal.paperHi);
      }
    }
  }

  if (hitStop) {
    drawSparks(p, sx, sy + sh, 0.2, 5, pal, 71, 'side');
    drawSparks(p, sx + sw, sy + sh, 0.2, 5, pal, 79, 'side');
  } else if (t >= 0.72) {
    // Diagonal sheen highlight sweeping across inverted dark page.
    const sheenP = clamp((t - 0.72) / 0.2);
    if (sheenP > 0 && sheenP < 1) {
      const gx = sx + Math.round(sheenP * (sw + 14)) - 10;
      for (let i = 0; i < sh - 4; i++) {
        const px = gx + Math.floor(i * 0.25);
        if (px > sx + 2 && px < sx + sw - 3 && i % 2 === 0) {
          p.px(px, sy + 2 + i, pal.invMuted);
        }
      }
    }
  }
}

function drawMergeScene(p: PixelPainter, t: number, pal: Palette): void {
  const sheetW = 46;
  const sheetH = 66;
  const targetX = 54;
  const baseY = 17;

  const hitStop = t >= 0.38 && t < 0.45;
  const shakeX = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? -2 : 1) : 0;

  let leftX: number;
  let rightX: number;
  let leftY = baseY;
  let rightY = baseY + 3;

  if (t < 0.22) {
    // Wind-up: pull apart slightly with pulsing inward chevrons.
    const pull = Math.sin(clamp(t / 0.22) * Math.PI) * 5;
    leftX = 18 - pull;
    rightX = 96 + pull;
    const pulse = Math.round(Math.sin(t * 36) * 1.5);
    p.px(75 + pulse, baseY + 30, pal.seal);
    p.px(76 + pulse, baseY + 31, pal.sealHi);
    p.px(75 + pulse, baseY + 32, pal.seal);
    p.px(85 - pulse, baseY + 30, pal.seal);
    p.px(84 - pulse, baseY + 31, pal.sealHi);
    p.px(85 - pulse, baseY + 32, pal.seal);
  } else if (t < 0.38) {
    const glide = easeInQuart((t - 0.22) / 0.16);
    leftX = 18 + glide * (targetX - 18);
    rightX = 96 - glide * (96 - (targetX + 5));
    // Speed smear lines behind sliding sheets.
    p.hline(leftX - 8, leftY + 12, 7, pal.sealHi);
    p.hline(leftX - 5, leftY + 46, 4, pal.paperShade);
    p.hline(rightX + sheetW + 1, rightY + 14, 7, pal.sealHi);
    p.hline(rightX + sheetW + 1, rightY + 48, 4, pal.paperShade);
  } else {
    const settle = hitStop ? 0 : easeOutQuart(clamp((t - 0.45) / 0.16));
    const compress = hitStop ? 2 : 0;
    leftX = targetX + compress + shakeX;
    rightX = targetX + 5 - compress + Math.round(settle * 2) + shakeX;
    leftY = baseY;
    rightY = baseY + 3;
  }

  // Back sheet (right sheet) rendered behind front sheet.
  drawPdfSheet(p, rightX, rightY, sheetW, sheetH, pal, {
    headerColor: pal.muted,
    altLines: true,
    withBlock: true,
    borderColor: hitStop ? pal.sealHi : pal.ink,
  });

  // Front sheet (left sheet).
  drawPdfSheet(p, leftX, leftY, sheetW, sheetH, pal, {
    headerColor: pal.seal,
    withBlock: true,
    borderColor: hitStop ? pal.paperHi : pal.ink,
  });

  // Impact contact seam flash & sparks.
  if (t >= 0.38 && t < 0.7) {
    drawSparks(p, leftX + 2, baseY + 8, clamp((t - 0.38) / 0.3), 8, pal, 83, 'vertical');
    drawSparks(p, leftX + 2, baseY + sheetH - 8, clamp((t - 0.38) / 0.3), 8, pal, 97, 'vertical');
    if (hitStop) {
      p.vline(leftX + sheetW, leftY, sheetH, pal.paperHi);
      p.vline(leftX, leftY, sheetH, pal.paperHi);
    }
  }

  // Sequential English Red binding stitches snap along left edge after merge.
  if (t >= 0.46) {
    const stitchYs = [baseY + 12, baseY + 26, baseY + 40, baseY + 54];
    stitchYs.forEach((syPos, idx) => {
      const startT = 0.46 + idx * 0.05;
      if (t >= startT) {
        const snap = easeOutQuart(clamp((t - startT) / 0.08));
        const len = Math.max(2, Math.round(snap * 5));
        p.rect(leftX - 2, syPos, len, 2, pal.seal);
        p.px(leftX - 2, syPos, pal.sealHi);
      }
    });
    if (t >= 0.7) {
      p.rect(leftX + sheetW - 4, leftY + sheetH - 4, 3, 3, pal.success);
    }
  }
}

function drawLine(p: PixelPainter, x0: number, y0: number, x1: number, y1: number, color: string): void {
  let xi = Math.round(x0);
  let yi = Math.round(y0);
  const xe = Math.round(x1);
  const ye = Math.round(y1);
  const dx = Math.abs(xe - xi);
  const dy = -Math.abs(ye - yi);
  const sx = xi < xe ? 1 : -1;
  const sy = yi < ye ? 1 : -1;
  let err = dx + dy;
  for (let steps = 0; steps < 256; steps++) {
    p.px(xi, yi, color);
    if (xi === xe && yi === ye) break;
    const e2 = err * 2;
    if (e2 >= dy) {
      err += dy;
      xi += sx;
    }
    if (e2 <= dx) {
      err += dx;
      yi += sy;
    }
  }
}

function drawCompressScene(p: PixelPainter, t: number, pal: Palette): void {
  const cx = W / 2;
  const slabW = 58;
  const slabX = cx - slabW / 2;
  const basePlateY = 79;
  const plateW = 78;
  const plateX = cx - plateW / 2;

  const hitStop = t >= 0.38 && t < 0.46;
  const shakeY = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? 1 : -1) : 0;

  let stackH = 44;
  let topPlateY = 25;

  if (t < 0.22) {
    const lift = Math.sin(clamp(t / 0.22) * Math.PI) * 6;
    topPlateY = 24 - Math.round(lift);
    stackH = 44;
    // Inward arrow pulses above top press plate.
    const pulse = Math.round(Math.sin(t * 36) * 1.5);
    p.rect(cx - 1, topPlateY - 11 + pulse, 3, 5, pal.seal);
    p.hline(cx - 3, topPlateY - 6 + pulse, 7, pal.seal);
    p.hline(cx - 2, topPlateY - 5 + pulse, 5, pal.sealHi);
    p.px(cx, topPlateY - 4 + pulse, pal.paperHi);
  } else if (t < 0.38) {
    const pressP = easeInQuart((t - 0.22) / 0.16);
    stackH = Math.round(44 - pressP * 28);
    topPlateY = basePlateY - stackH - 10;
    // Vertical downward smear rails.
    p.vline(plateX + 6, Math.max(8, topPlateY - 14), 13, pal.sealHi);
    p.vline(plateX + plateW - 7, Math.max(8, topPlateY - 14), 13, pal.sealHi);
  } else if (t < 0.46) {
    stackH = 14;
    topPlateY = basePlateY - stackH - 9 + shakeY;
  } else {
    const liftP = easeOutQuart(clamp((t - 0.46) / 0.24));
    stackH = 16;
    topPlateY = basePlateY - stackH - 9 - Math.round(liftP * 24);
  }

  const stackY = basePlateY - stackH + shakeY;

  // Thick stacked side edges (before compress) -> compact dense spine (after).
  p.rect(slabX + 2, stackY + 2, slabW, stackH, pal.dot);
  p.rect(slabX, stackY, slabW, stackH, pal.paper);
  const layerStep = stackH > 24 ? 5 : 3;
  for (let ly = stackY + 4; ly < stackY + stackH - 2; ly += layerStep) {
    p.hline(slabX + 1, ly, slabW - 2, pal.paperShade);
  }
  p.frame(slabX, stackY, slabW, stackH, hitStop ? pal.paperHi : pal.ink);
  // Crisp document detail stripe on front face.
  p.rect(slabX + 6, stackY + 3, 12, Math.min(4, Math.max(2, stackH - 7)), pal.seal);
  if (stackH > 8) p.rect(slabX + 22, stackY + 4, 24, 2, pal.ink);
  if (stackH > 18) {
    p.rect(slabX + 6, stackY + 12, 44, 2, pal.muted);
    p.rect(slabX + 6, stackY + 17, 36, 2, pal.muted);
    p.rect(slabX + 6, stackY + 22, 42, 2, pal.muted);
    p.rect(slabX + 6, stackY + 28, 30, 8, pal.paperShade);
    p.frame(slabX + 6, stackY + 28, 30, 8, pal.ink);
  }
  if (t >= 0.46 && stackH <= 18) {
    // Compact red band sealing the compressed file.
    p.rect(slabX + slabW - 10, stackY + 1, 4, stackH - 2, pal.seal);
    p.px(slabX + slabW - 10, stackY + 2, pal.sealHi);
  }

  // Bottom fixed anvil press plate.
  p.rect(plateX, basePlateY + shakeY, plateW, 6, pal.ink);
  p.rect(plateX + 1, basePlateY + 1 + shakeY, plateW - 2, 4, pal.muted);
  p.hline(plateX + 1, basePlateY + 1 + shakeY, plateW - 2, pal.paperShade);

  // Top moving press plate + handle rod.
  p.rect(cx - 4, Math.max(0, topPlateY - 18), 8, Math.min(18, topPlateY + 1), pal.ink);
  p.rect(cx - 2, Math.max(0, topPlateY - 18), 3, Math.min(18, topPlateY + 1), pal.muted);
  p.rect(plateX, topPlateY, plateW, 8, hitStop ? pal.paperHi : pal.ink);
  p.rect(plateX + 1, topPlateY + 1, plateW - 2, 6, hitStop ? pal.sealHi : pal.seal);
  p.hline(plateX + 1, topPlateY + 1, plateW - 2, pal.sealHi);
  p.hline(plateX + 1, topPlateY + 6, plateW - 2, pal.sealDark);

  // Side dust puffs & impact sparks after press slams.
  if (t >= 0.38 && t < 0.84) {
    const dp = clamp((t - 0.38) / 0.44);
    const fade = 1 - easeInQuart(dp);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const r1 = hash(113 + i * 4.3);
      const r2 = hash(113 + i * 7.1);
      const dist = easeOutQuart(dp) * (10 + r1 * 20);
      const dx = side === -1 ? slabX - dist : slabX + slabW + dist - 3;
      const dy = basePlateY - 6 - r2 * 14 - dp * 5;
      const sz = i % 3 === 0 ? 4 : 3;
      p.ditherRect(dx, dy, sz, sz, i % 4 === 0 ? pal.sealHi : pal.paperShade, fade);
    }
    drawSparks(p, slabX, basePlateY - 8, clamp((t - 0.38) / 0.28), 6, pal, 131, 'side');
    drawSparks(p, slabX + slabW, basePlateY - 8, clamp((t - 0.38) / 0.28), 6, pal, 137, 'side');
  }

  // Compact size indicator meter along desk baseline.
  if (t >= 0.56) {
    p.rect(cx - 24, 90, 48, 2, pal.dot);
    p.rect(cx - 24, 90, 16, 2, pal.success);
    p.rect(slabX + slabW - 4, stackY + stackH - 4, 3, 3, pal.success);
  }
}

function drawRotatedSheet(
  p: PixelPainter,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angle: number,
  pal: Palette,
  borderOverride?: string,
): void {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const hw = w / 2;
  const hh = h / 2;
  const map = (lx: number, ly: number): [number, number] => [
    cx + lx * cos - ly * sin,
    cy + lx * sin + ly * cos,
  ];
  const border = borderOverride ?? pal.ink;

  // Rasterize crisp integer pixels inside rotated sheet rectangle.
  const bound = Math.ceil(Math.hypot(hw, hh)) + 2;
  for (let py = -bound; py <= bound; py++) {
    for (let px = -bound; px <= bound; px++) {
      const lx = px * cos + py * sin;
      const ly = -px * sin + py * cos;
      if (lx < -hw || lx > hw || ly < -hh || ly > hh) continue;
      // Dog-ear cut at local top-right corner.
      const fold = 7;
      if (lx > hw - fold && ly < -hh + fold) {
        if (lx - (hw - fold) > ly - (-hh)) continue;
        p.px(cx + px, cy + py, pal.paperShade);
        continue;
      }
      const onEdge =
        lx < -hw + 1.1 ||
        lx > hw - 1.1 ||
        ly < -hh + 1.1 ||
        ly > hh - 1.1 ||
        (Math.abs(lx - (hw - fold)) < 0.7 && ly < -hh + fold) ||
        (Math.abs(ly - (-hh + fold)) < 0.7 && lx > hw - fold);
      if (onEdge) {
        p.px(cx + px, cy + py, border);
      } else if (lx > -hw + 5 && lx < -hw + 15 && ly > -hh + 6 && ly < -hh + 11) {
        p.px(cx + px, cy + py, pal.seal);
      } else if (ly > -hh + 16 && ly < -hh + 18 && lx > -hw + 5 && lx < hw - 7) {
        p.px(cx + px, cy + py, pal.ink);
      } else if (ly > -hh + 22 && ly < -hh + 24 && lx > -hw + 5 && lx < hw - 11) {
        p.px(cx + px, cy + py, pal.muted);
      } else if (ly > -hh + 28 && ly < -hh + 30 && lx > -hw + 5 && lx < hw - 9) {
        p.px(cx + px, cy + py, pal.muted);
      } else if (lx > -hw + 5 && lx < hw - 5 && ly > hh - 19 && ly < hh - 6) {
        const innerEdge = lx < -hw + 6.1 || lx > hw - 6.1 || ly < hh - 17.9 || ly > hh - 7.1;
        p.px(cx + px, cy + py, innerEdge ? pal.ink : pal.paperShade);
      } else {
        p.px(cx + px, cy + py, pal.paper);
      }
    }
  }
  // Crisp crease diagonal across folded corner.
  const [f0x, f0y] = map(hw - 7, -hh);
  const [f1x, f1y] = map(hw, -hh + 7);
  drawLine(p, f0x, f0y, f1x, f1y, border);
}

function drawRotateScene(p: PixelPainter, t: number, pal: Palette): void {
  const cx = W / 2;
  const cy = 50;
  const w = 40;
  const h = 58;
  const hitStop = t >= 0.38 && t < 0.45;
  const shakeX = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? -1 : 1) : 0;

  let angle = 0;
  if (t < 0.22) {
    // Wind-up counter-clockwise anticipation.
    const back = Math.sin(clamp(t / 0.22) * Math.PI) * 0.24;
    angle = -back;
  } else if (t < 0.38) {
    const snap = easeInQuart((t - 0.22) / 0.16);
    angle = -0.18 + snap * (Math.PI / 2 + 0.18);
  } else if (t < 0.45) {
    angle = Math.PI / 2;
  } else {
    const recoil = Math.sin(clamp((t - 0.45) / 0.18) * Math.PI) * 0.08 * (1 - clamp((t - 0.45) / 0.18));
    angle = Math.PI / 2 + recoil;
  }

  // Pixel motion arc arrow sweeping clockwise around top-right corner.
  const arcAlpha = t < 0.22 ? clamp(t / 0.14) : 1 - clamp((t - 0.52) / 0.32);
  if (arcAlpha > 0.05) {
    const arcR = 39;
    const startA = -Math.PI * 0.72;
    const endA = t < 0.38 ? -Math.PI * 0.18 : Math.PI * 0.05;
    for (let i = 0; i <= 16; i++) {
      if (BAYER[i % 16] >= arcAlpha * 16) continue;
      const a = startA + (i / 16) * (endA - startA);
      const ax = cx + Math.cos(a) * arcR;
      const ay = cy + Math.sin(a) * arcR;
      p.px(ax, ay, i > 11 ? pal.sealHi : pal.seal);
      if (i % 4 === 0) p.px(ax, ay - 1, pal.seal);
    }
    const tipX = Math.round(cx + Math.cos(endA) * arcR);
    const tipY = Math.round(cy + Math.sin(endA) * arcR);
    p.rect(tipX - 1, tipY - 2, 3, 2, pal.seal);
    p.px(tipX, tipY, pal.sealHi);
  }

  // Clean final landscape render uses drawPdfSheet once settled past 0.55 for ultra-crisp 1px edges.
  if (t >= 0.55) {
    drawPdfSheet(p, Math.round(cx - h / 2), Math.round(cy - w / 2), h, w, pal, {
      fold: 7,
      withBlock: false,
      altLines: true,
    });
    // Crisp figure block on right side of landscape sheet.
    p.rect(Math.round(cx + 6), Math.round(cy - 6), 17, 17, pal.paperShade);
    p.frame(Math.round(cx + 6), Math.round(cy - 6), 17, 17, pal.ink);
    p.rect(Math.round(cx + 18), Math.round(cy - 3), 3, 3, pal.seal);
    p.rect(Math.round(cx + 8), Math.round(cy + 5), 11, 4, pal.muted);
    p.rect(Math.round(cx + h / 2 - 4), Math.round(cy + w / 2 - 4), 3, 3, pal.success);
  } else {
    drawRotatedSheet(p, cx + shakeX, cy, w, h, angle, pal, hitStop ? pal.paperHi : pal.ink);
  }

  if (hitStop || (t >= 0.45 && t < 0.7)) {
    drawSparks(p, cx + 28, cy - 18, clamp((t - 0.38) / 0.3), 8, pal, 151, 'radial');
    drawSparks(p, cx - 28, cy + 18, clamp((t - 0.38) / 0.3), 6, pal, 163, 'radial');
  }
}

function drawSignScene(p: PixelPainter, t: number, pal: Palette): void {
  const sx = 50;
  const sy = 14;
  const sw = 60;
  const sh = 74;

  const hitStop = t >= 0.58 && t < 0.66;
  const shakeX = hitStop ? ((Math.floor(t * 95) % 2) === 0 ? 1 : -1) : 0;

  drawPdfSheet(p, sx + shakeX, sy, sw, sh, pal, {
    fold: 8,
    withBlock: false,
    altLines: true,
    borderColor: hitStop ? pal.sealHi : pal.ink,
  });

  // Signature box & dotted baseline at bottom of PDF.
  const sigX = sx + 8 + shakeX;
  const sigY = sy + 49;
  const sigW = sw - 16;
  p.rect(sigX, sigY, sigW, 17, pal.paperHi);
  p.hline(sigX + 3, sigY + 13, sigW - 6, pal.muted, 2);

  // Handcrafted cursive English Red pixel signature polyline.
  const pts: [number, number][] = [
    [sigX + 4, sigY + 11],
    [sigX + 7, sigY + 4],
    [sigX + 9, sigY + 11],
    [sigX + 12, sigY + 6],
    [sigX + 14, sigY + 10],
    [sigX + 18, sigY + 5],
    [sigX + 20, sigY + 11],
    [sigX + 24, sigY + 8],
    [sigX + 28, sigY + 10],
    [sigX + 33, sigY + 9],
  ];

  const drawP = t < 0.2 ? 0 : t >= 0.58 ? 1 : easeInOutCubic((t - 0.2) / 0.38);
  const segCount = pts.length - 1;
  const totalSeg = drawP * segCount;
  let nibX = pts[0][0];
  let nibY = pts[0][1];

  for (let i = 0; i < segCount; i++) {
    if (totalSeg <= i) break;
    const localP = clamp(totalSeg - i);
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const ex = x0 + (x1 - x0) * localP;
    const ey = y0 + (y1 - y0) * localP;
    drawLine(p, x0, y0, ex, ey, hitStop ? pal.sealHi : pal.seal);
    drawLine(p, x0, y0 + 1, ex, ey + 1, pal.sealDark);
    nibX = ex;
    nibY = ey;
  }

  // Final flourish underline + period dot after signature completes.
  if (t >= 0.54) {
    const fl = easeOutQuart(clamp((t - 0.54) / 0.08));
    p.hline(sigX + 5, sigY + 14, Math.round(fl * 26), pal.seal);
  }
  if (t >= 0.58) {
    p.rect(sigX + 36, sigY + 10, 2, 2, hitStop ? pal.paperHi : pal.sealHi);
  }

  // Fountain pen animation: wind-up -> sweep -> lift away.
  let penX: number | null = null;
  let penY: number | null = null;
  if (t < 0.2) {
    const drop = easeOutQuart(clamp(t / 0.16));
    const hover = Math.sin(t * 28) * 1.5;
    penX = pts[0][0] + (1 - drop) * 8;
    penY = pts[0][1] - 12 + drop * 10 + hover;
  } else if (t < 0.66) {
    penX = nibX;
    penY = nibY;
    if (t >= 0.2 && t < 0.58) {
      drawSparks(p, nibX, nibY, (t * 6) % 1, 3, pal, Math.floor(t * 30) + 173, 'radial');
    }
  } else if (t < 0.84) {
    const lift = easeOutQuart(clamp((t - 0.66) / 0.18));
    penX = pts[segCount][0] + lift * 22;
    penY = pts[segCount][1] - lift * 26;
  }

  if (penX !== null && penY !== null && penY > -20) {
    const px = Math.round(penX);
    const py = Math.round(penY);
    // Angled crisp pixel pen pointing down-left toward nib tip (px, py).
    p.px(px, py, pal.sealHi);
    drawLine(p, px + 1, py - 1, px + 4, py - 4, pal.seal);
    drawLine(p, px + 2, py - 1, px + 5, py - 4, pal.sealDark);
    drawLine(p, px + 5, py - 5, px + 6, py - 6, pal.paperShade);
    for (let k = 0; k < 12; k++) {
      p.rect(px + 6 + k, py - 7 - k, 2, 2, pal.ink);
    }
    p.px(px + 12, py - 14, pal.muted);
  }

  // Verified green seal check badge stamps at bottom-right corner once signed.
  if (t >= 0.66) {
    const bx = sigX + sigW - 9;
    const by = sigY + 3;
    p.rect(bx, by, 7, 7, pal.success);
    p.px(bx + 1, by + 3, pal.paperHi);
    p.px(bx + 2, by + 4, pal.paperHi);
    p.px(bx + 3, by + 3, pal.paperHi);
    p.px(bx + 4, by + 2, pal.paperHi);
    p.px(bx + 5, by + 1, pal.paperHi);
  }

  if (hitStop) {
    drawSparks(p, sigX + 36, sigY + 10, 0.25, 8, pal, 181, 'radial');
    p.spark(sigX + 36, sigY + 10, 3, pal.sealHi, pal.paperHi);
  }
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  scene: SceneId,
  t: number,
  pal: Palette,
): void {
  const p = new PixelPainter(ctx);
  drawStageBg(p, pal);
  if (scene === 'split') drawSplitScene(p, t, pal);
  else if (scene === 'crop') drawCropScene(p, t, pal);
  else if (scene === 'encrypt') drawEncryptScene(p, t, pal);
  else if (scene === 'invert') drawInvertScene(p, t, pal);
  else if (scene === 'merge') drawMergeScene(p, t, pal);
  else if (scene === 'compress') drawCompressScene(p, t, pal);
  else if (scene === 'rotate') drawRotateScene(p, t, pal);
  else drawSignScene(p, t, pal);
}

export function HeroPixelStage({ lang }: { lang: Lang }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const startedAtRef = useRef(0);
  const reducedRef = useRef(false);
  const darkRef = useRef(false);
  const visibleRef = useRef(true);
  const tabVisibleRef = useRef(true);

  activeIdxRef.current = activeIdx;

  const paintCurrent = (nowMs?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const pal = darkRef.current ? DARK : LIGHT;
    const scene = SCENES[activeIdxRef.current];
    if (reducedRef.current || nowMs === undefined) {
      renderScene(ctx, scene.id, scene.stillT, pal);
      return;
    }
    const elapsed = Math.max(0, nowMs - startedAtRef.current);
    if (elapsed >= SCENE_MS) {
      const next = (activeIdxRef.current + 1) % SCENES.length;
      activeIdxRef.current = next;
      startedAtRef.current = nowMs;
      setActiveIdx(next);
      renderScene(ctx, SCENES[next].id, 0, pal);
      return;
    }
    renderScene(ctx, scene.id, elapsed / SCENE_MS, pal);
  };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    darkRef.current = document.documentElement.classList.contains('dark');
    tabVisibleRef.current = !document.hidden;
    startedAtRef.current = performance.now();

    let rafId = 0;
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (reducedRef.current || !visibleRef.current || !tabVisibleRef.current) {
        rafId = 0;
        return;
      }
      paintCurrent(now);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedRef.current || !visibleRef.current || !tabVisibleRef.current) {
        paintCurrent();
        return;
      }
      if (!rafId) {
        startedAtRef.current = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    paintCurrent(reducedRef.current ? undefined : performance.now());
    startLoop();

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
      stopLoop();
      paintCurrent(e.matches ? undefined : performance.now());
      startLoop();
    };
    mq.addEventListener('change', onMotionChange);

    const onVisibility = () => {
      tabVisibleRef.current = !document.hidden;
      if (tabVisibleRef.current) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const themeObs = new MutationObserver(() => {
      darkRef.current = document.documentElement.classList.contains('dark');
      paintCurrent(reducedRef.current ? undefined : performance.now());
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((entry) => entry.isIntersecting);
        if (visibleRef.current) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    io.observe(root);

    return () => {
      stopLoop();
      mq.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibility);
      themeObs.disconnect();
      io.disconnect();
    };
  }, []);

  const selectScene = (idx: number) => {
    activeIdxRef.current = idx;
    startedAtRef.current = performance.now();
    setActiveIdx(idx);
    paintCurrent(reducedRef.current ? undefined : performance.now());
  };

  const onTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectScene((idx + 1) % SCENES.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectScene((idx - 1 + SCENES.length) % SCENES.length);
    }
  };

  const active = SCENES[activeIdx];
  const href = lang === 'tr' ? `/tr/${active.slug}` : `/${active.slug}`;
  const openText = lang === 'tr' ? 'Aracı aç' : 'Open tool';

  return (
    <div
      ref={rootRef}
      className="flex h-full w-full flex-col gap-3 overflow-hidden rounded-md border border-hairline bg-surface p-3.5"
      aria-label={lang === 'tr' ? 'Etkileşimli piksel araç önizlemesi' : 'Interactive pixel tool preview'}
    >
      <div className="overflow-hidden rounded-sm border border-hairline bg-surface">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="block aspect-[160/104] w-full"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      <div
        role="tablist"
        aria-label={lang === 'tr' ? 'Araç animasyonları' : 'Tool animations'}
        className="grid grid-cols-4 gap-1"
      >
        {SCENES.map((scene, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectScene(idx)}
              onKeyDown={(e) => onTabKeyDown(e, idx)}
              className={
                isActive
                  ? 'truncate rounded-sm bg-seal px-1.5 py-1 text-center text-[11px] font-medium text-on-seal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:text-xs'
                  : 'truncate rounded-sm px-1.5 py-1 text-center text-[11px] font-medium text-ink-muted transition-colors hover:bg-buff/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:text-xs'
              }
            >
              {scene.label[lang]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 items-center justify-between gap-3 px-0.5">
        <span className="truncate text-xs text-ink-muted">{active.caption[lang]}</span>
        <a
          href={href}
          className="shrink-0 rounded-sm text-xs font-medium text-seal transition-colors hover:text-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
        >
          {openText} &rarr;
        </a>
      </div>
    </div>
  );
}
