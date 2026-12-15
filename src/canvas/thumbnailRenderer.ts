import { RAINBOW } from '../data/catalog';
import { ClayStamp, EpisodeConfig } from '../types/studio';
import {
  buildScenarioStaticBg,
  buildStrands,
  drawCharacterFace,
  strokeStrand,
} from './renderer';

export type ThumbnailTemplate = 'burst' | 'classic' | 'split';

export interface ThumbnailOptions {
  template: ThumbnailTemplate;
  headline: string;
  subline: string;
  badge: string;
  showArrow: boolean;
}

export const THUMB_W = 1280;
export const THUMB_H = 720;

function drawStarShape(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  col: string
) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = col;
  c.strokeStyle = '#2a1b00';
  c.lineWidth = r * 0.14;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

function drawSunburst(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  W: number,
  H: number
) {
  const rays = 18;
  const maxR = Math.hypot(W, H);
  c.save();
  c.translate(cx, cy);
  for (let i = 0; i < rays; i++) {
    const a1 = (i * Math.PI * 2) / rays;
    const a2 = ((i + 0.5) * Math.PI * 2) / rays;
    c.fillStyle =
      i % 2 === 0 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 210, 31, 0.12)';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a1) * maxR, Math.sin(a1) * maxR);
    c.lineTo(Math.cos(a2) * maxR, Math.sin(a2) * maxR);
    c.closePath();
    c.fill();
  }
  c.restore();
}

function drawCurvedArrow(
  c: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number
) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Outline
  c.strokeStyle = '#1e293b';
  c.lineWidth = 26;
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.stroke();

  // Bright YouTube Red body
  c.strokeStyle = '#ff1f40';
  c.lineWidth = 16;
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.stroke();

  // Arrow head angle
  const angle = Math.atan2(y2 - cy, x2 - cx);
  c.translate(x2, y2);
  c.rotate(angle);
  c.fillStyle = '#ff1f40';
  c.strokeStyle = '#1e293b';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(22, 0);
  c.lineTo(-26, -24);
  c.lineTo(-16, 0);
  c.lineTo(-26, 24);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

function drawHeadlineBlock(
  c: CanvasRenderingContext2D,
  headline: string,
  subline: string,
  x: number,
  y: number,
  maxWidth: number
) {
  const words = headline.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  c.font = '800 84px "Baloo 2","Trebuchet MS",system-ui,sans-serif';

  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (c.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const displayLines = lines.slice(0, 3);
  c.save();
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.lineJoin = 'round';

  let cursorY = y;
  displayLines.forEach((line, idx) => {
    let fontSize = 86;
    c.font = `800 ${fontSize}px "Baloo 2","Trebuchet MS",system-ui,sans-serif`;
    while (c.measureText(line).width > maxWidth && fontSize > 42) {
      fontSize -= 4;
      c.font = `800 ${fontSize}px "Baloo 2","Trebuchet MS",system-ui,sans-serif`;
    }

    // Drop shadow
    c.fillStyle = 'rgba(15, 23, 42, 0.5)';
    c.fillText(line, x + 6, cursorY + 8);

    // Thick dark outline
    c.strokeStyle = '#1e1b4b';
    c.lineWidth = 16;
    c.strokeText(line, x, cursorY);

    // Alternating bright kids colors
    c.fillStyle = idx % 2 === 0 ? '#ffd21f' : '#ffffff';
    c.fillText(line, x, cursorY);

    cursorY += fontSize * 0.96;
  });

  if (subline.trim()) {
    const subY = cursorY + 18;
    c.font = '800 34px "Nunito",system-ui,sans-serif';
    const textW = Math.min(maxWidth, c.measureText(subline).width + 44);
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.roundRect(x + 4, subY + 5, textW, 56, 28);
    c.fill();

    c.fillStyle = '#ff4a6e';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(x, subY, textW, 56, 28);
    c.fill();
    c.stroke();

    c.fillStyle = '#ffffff';
    c.textBaseline = 'middle';
    c.fillText(subline.slice(0, 32), x + 22, subY + 29);
  }

  c.restore();
}

export function renderYouTubeThumbnail(
  ctx: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  stamps: ClayStamp[],
  opts: ThumbnailOptions
) {
  const W = THUMB_W;
  const H = THUMB_H;

  // 1. Base scenario background
  const bg = buildScenarioStaticBg(cfg, W, H);
  ctx.drawImage(bg, 0, 0);

  // Subtle contrast vignette on the left for text legibility
  const grad = ctx.createLinearGradient(0, 0, W * 0.65, 0);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (opts.template === 'burst') {
    drawSunburst(ctx, W * 0.72, H * 0.56, W, H);
  } else if (opts.template === 'split') {
    // Diagonal comic split on the left
    ctx.save();
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.52, 0);
    ctx.lineTo(W * 0.42, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffd21f';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(W * 0.52, -10);
    ctx.lineTo(W * 0.42, H + 10);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Giant crisp character + clay hair on the right focal zone
  const strands = buildStrands(cfg);
  const charX = opts.template === 'classic' ? W * 0.72 : W * 0.73;
  const charY = H * 0.62;
  const R = 148;

  // White sticker halo behind character so it pops on any background
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(charX, charY - 25, R * 1.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawCharacterFace(
    ctx,
    cfg,
    charX,
    charY,
    R,
    { x: charX - R * 1.4, y: charY - R * 0.3 },
    true,
    false
  );
  strands.forEach((st) => strokeStrand(ctx, st, 1, R, charX, charY));

  // Stamps
  stamps.forEach((st) => {
    const sx = charX + st.nx * R;
    const sy = charY + st.ny * R;
    if (st.kind === 'ball') {
      const rr = st.size * R;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(sx, sy, rr, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawStarShape(ctx, sx, sy, st.size * R * 1.15, 0.2, st.color);
    }
  });

  // Decorative floating stars around hair
  [
    [W * 0.54, H * 0.16, 26, RAINBOW[2]],
    [W * 0.92, H * 0.2, 30, RAINBOW[0]],
    [W * 0.9, H * 0.78, 24, RAINBOW[4]],
  ].forEach(([sx, sy, sr, col], idx) => {
    drawStarShape(
      ctx,
      sx as number,
      sy as number,
      sr as number,
      idx * 0.4,
      col as string
    );
  });

  // 3. Curved pointer arrow
  if (opts.showArrow) {
    drawCurvedArrow(
      ctx,
      W * 0.44,
      H * 0.78,
      W * 0.52,
      H * 0.32,
      W * 0.62,
      H * 0.28
    );
  }

  // 4. Bold Thumbnail Headline & Subline
  drawHeadlineBlock(
    ctx,
    opts.headline || 'CABELO MALUCO!',
    opts.subline,
    56,
    opts.badge ? 140 : 88,
    540
  );

  // 5. Optional top-left Badge Sticker
  if (opts.badge && opts.badge !== 'Sem selo') {
    ctx.save();
    ctx.translate(60, 44);
    ctx.rotate(-0.05);
    ctx.font = '800 32px "Baloo 2","Trebuchet MS",system-ui,sans-serif';
    const bw = ctx.measureText(opts.badge).width + 44;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(5, 6, bw, 54, 16);
    ctx.fill();

    ctx.fillStyle = '#5ccf4a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(0, 0, bw, 54, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.badge, 22, 29);
    ctx.restore();
  }
}
