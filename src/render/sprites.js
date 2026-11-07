// Procedural drawings of everything that is not an ant: food, insects, hazards.
import { HAZARD_TYPES } from '../data/hazards.js';

function legs(ctx, count, len, thickness, phase, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  for (let k = 0; k < count; k++) {
    const t = (k / (count - 1) - 0.5) * 1.6;
    for (const side of [-1, 1]) {
      const swing = Math.sin(phase + k * 2) * len * 0.12;
      ctx.beginPath();
      ctx.moveTo(t * len * 0.3, side * len * 0.12);
      ctx.quadraticCurveTo(
        t * len * 0.6 + swing,
        side * len * 0.65,
        t * len * 0.95 + swing,
        side * len,
      );
      ctx.stroke();
    }
  }
}

const SPRITE_DETAIL_ZOOM = 4;

const rng = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Each kind's overall colour, for when a pile is only a few pixels across. */
const FAR_COLOURS = {
  seed: '#c49c60',
  sugar: '#f4f0e6',
  insect: '#3a3022',
  fruit: '#b23d33',
  nectar: '#f3c7da',
  honeydew: '#a8c868',
  substrate: '#7a9a46',
  scraps: '#e0cc9c',
};

export function drawResource(ctx, r, zoom, tick) {
  const size = r.radius * zoom;
  const load = Math.min(1, r.amount / Math.max(1, r.max));
  if (zoom < SPRITE_DETAIL_ZOOM) {
    // Dozens of tiny ellipses per pile would be invisible at this range, and very expensive.
    ctx.fillStyle = FAR_COLOURS[r.kind] ?? '#c49c60';
    ctx.beginPath();
    ctx.arc(r.x * zoom, r.y * zoom, Math.max(1.5, size * (0.5 + 0.5 * load)), 0, 6.3);
    ctx.fill();
    return;
  }
  ctx.save();
  ctx.translate(r.x * zoom, r.y * zoom);
  // A soft stain under anything lying on the ground.
  ctx.fillStyle = 'rgba(20,12,4,0.22)';
  ctx.beginPath();
  ctx.ellipse(size * 0.05, size * 0.1, size * 1.1, size * 0.95, 0, 0, 6.3);
  ctx.fill();
  switch (r.kind) {
    case 'seed': {
      const count = Math.round(4 + load * 26);
      for (let k = 0; k < count; k++) {
        const a = rng(k, r.id) * 6.28;
        const d = rng(k + 9, r.id) * size;
        ctx.fillStyle = k % 3 ? '#cda568' : '#a4793f';
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.42, zoom * 0.25, a, 0, 6.3);
        ctx.fill();
      }
      break;
    }
    case 'insect': {
      ctx.rotate(r.id);
      legs(ctx, 3, size * 1.05, Math.max(0.6, zoom * 0.1), 0, '#1f1a12');
      ctx.fillStyle = '#31291c';
      ctx.beginPath();
      ctx.ellipse(-size * 0.25, 0, size * 0.7, size * 0.42, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#51452f';
      ctx.beginPath();
      ctx.ellipse(size * 0.55, 0, size * 0.32, size * 0.3, 0, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'fruit': {
      const g = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 1, 0, 0, size * 1.05);
      g.addColorStop(0, '#ec8a6a');
      g.addColorStop(0.7, '#b23d33');
      g.addColorStop(1, '#6e2020');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size * (0.45 + 0.55 * load), 0, 6.3);
      ctx.fill();
      ctx.fillStyle = 'rgba(60,20,10,0.5)';
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(
          Math.cos(k * 2.1 + r.id) * size * 0.4,
          Math.sin(k * 2.1 + r.id) * size * 0.4,
          zoom * 0.25,
          0,
          6.3,
        );
        ctx.fill();
      }
      break;
    }
    case 'nectar': {
      const open = 0.5 + 0.5 * load;
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * 6.28 + r.id;
        ctx.fillStyle = k % 2 ? '#f3c7da' : '#f7e0ea';
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * size * 0.65 * open,
          Math.sin(a) * size * 0.65 * open,
          size * 0.42,
          size * 0.22,
          a,
          0,
          6.3,
        );
        ctx.fill();
      }
      ctx.fillStyle = '#e4a828';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.28, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'honeydew': {
      const count = Math.min(40, Math.round(r.herd));
      for (let k = 0; k < count; k++) {
        const a = rng(k, r.id) * 6.28;
        const d = rng(k + 3, r.id) * size * 1.2;
        ctx.fillStyle = k % 4 ? '#9bbf5a' : '#cfe28a';
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.32, zoom * 0.22, a, 0, 6.3);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(240,220,130,${0.06 + load * 0.16})`;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.65, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'substrate': {
      const count = Math.round(4 + load * 14);
      for (let k = 0; k < count; k++) {
        const a = rng(k, r.id) * 6.28;
        const d = rng(k + 5, r.id) * size;
        ctx.save();
        ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
        ctx.rotate(a * 3);
        ctx.fillStyle = k % 2 ? '#6e8f3f' : '#8ca64e';
        ctx.beginPath();
        ctx.ellipse(0, 0, zoom * 0.75, zoom * 0.34, 0, 0, 6.3);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'sugar': {
      const count = Math.round(8 + load * 40);
      for (let k = 0; k < count; k++) {
        const a = rng(k, r.id) * 6.28;
        const d = rng(k + 4, r.id) * size * 1.2;
        ctx.fillStyle = k % 3 ? '#f7f3e8' : '#e6e0cf';
        ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.3, zoom * 0.3);
      }
      break;
    }
    case 'scraps': {
      ctx.fillStyle = '#e7d3a4';
      ctx.beginPath();
      ctx.moveTo(-size, -size * 0.5);
      ctx.lineTo(size * 0.7, -size * 0.8);
      ctx.lineTo(size, size * 0.4);
      ctx.lineTo(-size * 0.3, size * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b8894d';
      ctx.fillRect(-size * 0.4, -size * 0.3, size * 0.8, size * 0.3);
      break;
    }
    default:
      break;
  }
  if (r.placed) {
    const pulse = 0.2 + 0.1 * Math.sin(tick * 0.05);
    ctx.strokeStyle = `rgba(255,240,180,${pulse})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.5, 0, 6.3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHazard(ctx, h, zoom, tick) {
  const t = HAZARD_TYPES[h.key];
  const size = t.size * zoom;
  ctx.save();
  ctx.translate(h.x * zoom, h.y * zoom);
  ctx.rotate(h.h);
  switch (h.key) {
    case 'spider': {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(2, 3, size, size * 0.7, 0, 0, 6.3);
      ctx.fill();
      legs(ctx, 4, size * 1.4, Math.max(1, zoom * 0.28), tick * 0.25, '#20160e');
      ctx.fillStyle = '#34261a';
      ctx.beginPath();
      ctx.ellipse(-size * 0.28, 0, size * 0.62, size * 0.48, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#4a3825';
      ctx.beginPath();
      ctx.ellipse(size * 0.35, 0, size * 0.34, size * 0.32, 0, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'beetle': {
      legs(ctx, 3, size * 1.05, Math.max(1, zoom * 0.25), tick * 0.2, '#111');
      const g = ctx.createLinearGradient(0, -size, 0, size);
      g.addColorStop(0, '#2c3b4a');
      g.addColorStop(0.5, '#111821');
      g.addColorStop(1, '#2c3b4a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(-size * 0.1, 0, size * 0.85, size * 0.55, 0, 0, 6.3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,200,220,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size * 0.7, 0);
      ctx.stroke();
      break;
    }
    case 'lizard': {
      const sway = Math.sin(tick * 0.2);
      // Four splayed legs with toes, a long tapering tail, and a body with a back stripe.
      ctx.strokeStyle = '#46552b';
      ctx.lineWidth = Math.max(1, zoom * 0.45);
      ctx.lineCap = 'round';
      for (const [dx, sign] of [
        [0.45, 1],
        [0.45, -1],
        [-0.45, 1],
        [-0.45, -1],
      ]) {
        const fx = size * (dx + (dx > 0 ? 0.28 : -0.28)) + sway * sign * size * 0.08;
        const fy = sign * size * 0.55;
        ctx.beginPath();
        ctx.moveTo(size * dx, sign * size * 0.14);
        ctx.lineTo(fx, fy);
        for (const toe of [-0.14, 0, 0.14]) {
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + size * toe, fy + sign * size * 0.1);
        }
        ctx.stroke();
      }
      const body = ctx.createLinearGradient(0, -size * 0.24, 0, size * 0.24);
      body.addColorStop(0, '#4d5c30');
      body.addColorStop(0.5, '#87915a');
      body.addColorStop(1, '#4d5c30');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(size * 0.72, 0);
      ctx.quadraticCurveTo(size * 0.3, -size * 0.28, -size * 0.6, -size * 0.1);
      ctx.quadraticCurveTo(
        -size * 1.3,
        sway * size * 0.28 - size * 0.03,
        -size * 1.9,
        sway * size * 0.1,
      );
      ctx.quadraticCurveTo(-size * 1.3, sway * size * 0.28 + size * 0.03, -size * 0.6, size * 0.1);
      ctx.quadraticCurveTo(size * 0.3, size * 0.28, size * 0.72, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(size * 0.92, 0, size * 0.28, size * 0.16, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#17120a';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(size * 1, side * size * 0.1, Math.max(0.6, size * 0.025), 0, 6.3);
        ctx.fill();
      }
      break;
    }
    case 'bird': {
      const a = 0.45 + 0.1 * Math.sin(tick * 0.3);
      ctx.fillStyle = `rgba(10,8,8,${a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.42, 0, 0, 6.3);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.42, size * 1.3, 0, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'antlion': {
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 1.3);
      g.addColorStop(0, '#2b2013');
      g.addColorStop(0.5, '#6d553a');
      g.addColorStop(1, 'rgba(120,100,70,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.3, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'mite': {
      ctx.fillStyle = '#a13a2a';
      for (let k = 0; k < 14; k++) {
        const a = rng(k, h.id) * 6.28 + tick * 0.01;
        const d = rng(k + 2, h.id) * t.reach * zoom;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.7, zoom * 0.14), 0, 6.3);
        ctx.fill();
      }
      break;
    }
    case 'fly': {
      ctx.fillStyle = '#2a2622';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.9, size * 0.45, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = `rgba(230,230,230,${0.25 + 0.2 * Math.sin(tick * 1.1)})`;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(-size * 0.2, side * size * 0.6, size * 0.75, size * 0.3, side * 0.5, 0, 6.3);
        ctx.fill();
      }
      break;
    }
    case 'spores': {
      for (let k = 0; k < 40; k++) {
        const a = rng(k, h.id) * 6.28;
        const d = rng(k + 2, h.id) * size;
        ctx.fillStyle = `rgba(190,205,140,${0.15 + rng(k, 8) * 0.35})`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.6, zoom * 0.2), 0, 6.3);
        ctx.fill();
      }
      break;
    }
    case 'pesticide': {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      g.addColorStop(0, 'rgba(180,220,150,0.3)');
      g.addColorStop(1, 'rgba(180,220,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'foot': {
      ctx.fillStyle = 'rgba(15,10,5,0.5)';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 1.6, size, 0, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'hose': {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      g.addColorStop(0, 'rgba(160,210,240,0.45)');
      g.addColorStop(1, 'rgba(160,210,240,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, 6.3);
      ctx.fill();
      break;
    }
    case 'mower': {
      ctx.rotate(-h.h);
      ctx.fillStyle = 'rgba(190,40,30,0.92)';
      ctx.fillRect(-size * 0.8, -size * 0.8, size * 1.6, size * 1.6);
      ctx.fillStyle = 'rgba(30,20,10,0.7)';
      ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
