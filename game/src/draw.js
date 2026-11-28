// Lullock's painter: one canvas, soft shapes, no images. The sky deepens from
// dusk to night as stars settle, the dial turns under the player's hand, and
// the breathing cue is one big circle that slowly grows and shrinks. Text stays
// readable as the scene darkens: the veil is painted before the words, never
// over them.

import { BREATH, DIAL, FIELD, FONT, NIGHT, PALETTE } from './tuning.js';
import { breathState, progressOf, starAngle, veilOf, volumeOf } from './dial.js';

/** A four-point sparkle: two crossed diamonds, soft at the edges. */
function drawStarShape(ctx, x, y, radius, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - radius, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.fill();
  ctx.restore();
}

/** Mix two hex colours by `t` (0 is the first, 1 the second). */
function mixColour(first, second, t) {
  const parse = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const a = parse(first);
  const b = parse(second);
  const mixed = a.map((value, index) => Math.round(value + (b[index] - value) * t));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

/** Make the renderer for a canvas, with a seeded field of background stars. */
export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const skyStars = [];
  for (let index = 0; index < NIGHT.skyStars; index += 1) {
    skyStars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      radius: 0.8 + random() * 1.8,
      twinkle: random() * Math.PI * 2,
    });
  }

  function fitCanvas() {
    const ratio = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const width = Math.floor(FIELD.width * ratio);
    const height = Math.floor(FIELD.height * ratio);
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * scale);
    canvas.height = Math.floor(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function drawSky(veil, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, mixColour(PALETTE.duskTop, PALETTE.nightTop, veil));
    gradient.addColorStop(1, mixColour(PALETTE.duskBottom, PALETTE.nightBottom, veil));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of skyStars) {
      const alpha = (0.15 + 0.55 * veil) * (0.7 + 0.3 * Math.sin(time * 0.6 + star.twinkle));
      drawStarShape(ctx, star.x, star.y, star.radius, PALETTE.star, Math.max(0, alpha));
    }
  }

  /** The moon, drawn on its own layer so the crescent bite is a clean cut: it
   * starts as a thin crescent and fills as stars settle, brightening with it. */
  const moonLayer = document.createElement('canvas');
  moonLayer.width = FIELD.width;
  moonLayer.height = FIELD.height;
  const moonCtx = moonLayer.getContext('2d');

  function drawMoon(progress, veil) {
    const x = DIAL.centreX;
    const y = DIAL.centreY;
    const radius = 62;
    moonCtx.clearRect(0, 0, FIELD.width, FIELD.height);
    moonCtx.save();
    moonCtx.globalAlpha = 0.3 + 0.6 * progress;
    moonCtx.fillStyle = PALETTE.moon;
    moonCtx.beginPath();
    moonCtx.arc(x, y, radius, 0, Math.PI * 2);
    moonCtx.fill();
    moonCtx.globalCompositeOperation = 'destination-out';
    moonCtx.beginPath();
    moonCtx.arc(x + radius * (0.85 - progress * 0.55), y - radius * 0.18, radius * 0.94, 0, Math.PI * 2);
    moonCtx.fill();
    moonCtx.restore();
    ctx.drawImage(moonLayer, 0, 0, FIELD.width, FIELD.height);
  }

  function drawDial(world, time) {
    const x = DIAL.centreX;
    const y = DIAL.centreY;
    ctx.save();
    ctx.strokeStyle = PALETTE.ringDim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, DIAL.outerRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, DIAL.innerRadius, 0, Math.PI * 2);
    ctx.stroke();
    for (let index = 0; index < world.stars.length; index += 1) {
      const star = world.stars[index];
      const angle = star.guideAngle;
      const gx = x + Math.cos(angle) * DIAL.outerRadius;
      const gy = y + Math.sin(angle) * DIAL.outerRadius;
      ctx.strokeStyle = star.settled ? PALETTE.guide : PALETTE.ringDim;
      ctx.lineWidth = star.settled ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * (DIAL.outerRadius - 12), y + Math.sin(angle) * (DIAL.outerRadius - 12));
      ctx.lineTo(gx, gy);
      ctx.stroke();
      if (star.settled) {
        const pulse = 1 + 0.12 * Math.sin(time * 1.4 + index);
        drawStarShape(ctx, gx, gy, 13 * pulse, PALETTE.starSettled, 0.95);
      }
    }
    for (let index = 0; index < world.stars.length; index += 1) {
      const star = world.stars[index];
      if (star.settled) continue;
      const angle = starAngle(world, index);
      const sx = x + Math.cos(angle) * ((DIAL.outerRadius + DIAL.innerRadius) / 2);
      const sy = y + Math.sin(angle) * ((DIAL.outerRadius + DIAL.innerRadius) / 2);
      drawStarShape(ctx, sx, sy, 11, PALETTE.star, 0.9);
    }
    ctx.restore();
  }

  function drawVeil(veil) {
    if (veil <= 0) return;
    ctx.fillStyle = `rgba(6, 8, 20, ${veil * 0.85})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawHud(world, muted) {
    const progress = progressOf(world);
    const settled = Math.round(progress * DIAL.starCount);
    ctx.save();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `300 30px ${FONT}`;
    ctx.fillText('Lullock', FIELD.width / 2, 62);
    ctx.font = `300 17px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('a bedtime puzzle that dims you to sleep', FIELD.width / 2, 92);
    ctx.textAlign = 'left';
    ctx.font = `300 16px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    for (let index = 0; index < DIAL.starCount; index += 1) {
      drawStarShape(ctx, 52 + index * 30, 60, 8, index < settled ? PALETTE.starSettled : PALETTE.ringDim, index < settled ? 0.95 : 0.6);
    }
    const volume = volumeOf(world);
    const bars = 4;
    const filled = muted ? 0 : Math.max(1, Math.round(volume * bars));
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(muted ? 'sound off — press M' : 'sound, growing quiet', 40, FIELD.height - 58);
    for (let index = 0; index < bars; index += 1) {
      ctx.fillStyle = index < filled ? PALETTE.star : PALETTE.ringDim;
      ctx.fillRect(40 + index * 22, FIELD.height - 44, 14, 6 + index * 3);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `300 16px ${FONT}`;
    ctx.fillText('drag the ring slowly, or hold ← →  ·  a star settles only when the ring drifts gently', FIELD.width / 2, FIELD.height - 30);
    ctx.restore();
  }

  function drawBreath(world, time) {
    const state = breathState(world);
    const veil = veilOf(world);
    drawSky(veil, time);
    const x = FIELD.width / 2;
    const y = FIELD.height / 2 - 30;
    const breathe = state.phase === 'in' ? state.t : 1 - state.t;
    const radius = 70 + breathe * 130;
    // The circle breathes with the breath; once the session is done it fades
    // away, leaving only the good night.
    ctx.save();
    if (!state.done) {
      const glow = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.25);
      glow.addColorStop(0, 'rgba(207, 224, 255, 0.28)');
      glow.addColorStop(1, 'rgba(207, 224, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.breath;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    if (state.done) {
      ctx.font = `300 54px ${FONT}`;
      ctx.fillText('good night', x, y + 18);
      ctx.font = `300 17px ${FONT}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('press Space to begin again', x, y + 120);
    } else {
      ctx.font = `300 44px ${FONT}`;
      ctx.fillText(state.phase === 'in' ? 'breathe in…' : 'breathe out…', x, y + 16);
      ctx.font = `300 16px ${FONT}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`breath ${state.breath} of ${BREATH.breaths}  ·  slow in, slower out`, x, y + radius + 52);
    }
    for (let index = 0; index < BREATH.breaths; index += 1) {
      ctx.fillStyle = index < state.breath - (state.done ? 0 : 1) || state.done ? PALETTE.breath : PALETTE.ringDim;
      ctx.beginPath();
      ctx.arc(x - 28 + index * 28, FIELD.height - 90, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTitle(world, time) {
    const veil = veilOf(world);
    drawSky(veil, time);
    drawMoon(0, veil);
    drawDial(world, time);
    drawVeil(veil);
    ctx.save();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `300 64px ${FONT}`;
    ctx.fillText('Lullock', FIELD.width / 2, 150);
    ctx.font = `300 19px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('one slow puzzle, then sleep', FIELD.width / 2, 186);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `300 18px ${FONT}`;
    ctx.fillText('Turn the ring and settle all eight stars. The night will deepen as you go,', FIELD.width / 2, FIELD.height - 118);
    ctx.fillText('the sound will quiet, and the session ends on a slow breath.', FIELD.width / 2, FIELD.height - 92);
    ctx.font = `300 17px ${FONT}`;
    ctx.fillStyle = PALETTE.star;
    ctx.fillText('click or press Space to begin', FIELD.width / 2, FIELD.height - 52);
    ctx.restore();
  }

  /** Paint one frame: `screen` is title, play or breath. */
  function draw(world, screen, muted, time) {
    fitCanvas();
    if (screen === 'title') {
      drawTitle(world, time);
      return;
    }
    if (screen === 'breath') {
      drawBreath(world, time);
      return;
    }
    const veil = veilOf(world);
    drawSky(veil, time);
    drawMoon(progressOf(world), veil);
    drawDial(world, time);
    drawVeil(veil);
    drawHud(world, muted);
  }

  return { draw };
}
