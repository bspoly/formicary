// A small map of the garden, for finding your way around the bigger ones. It only reads the world.
import { SURFACE_W } from '../data/constants.js';
import { areKin } from '../colony/colony.js';
import { byId } from './dom.js';

const SIZE_CSS = 150;
const DOT_RADIUS = 2.5;
const COLOURS = { own: '#ffd35a', family: '#7fe08a', rival: '#ff6a5a', view: '#ffffff' };

export function attachMinimap(app) {
  const canvas = byId('minimap');
  const jump = (e) => {
    const world = app.world;
    if (!world) return;
    const box = canvas.getBoundingClientRect();
    app.renderer.follow = -1;
    app.renderer.camS.x = ((e.clientX - box.left) / box.width) * world.surface.w;
    app.renderer.camS.y = ((e.clientY - box.top) / box.height) * world.surface.h;
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    jump(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) jump(e);
  });
}

function colourOf(world, colony) {
  if (colony.id === 0) return COLOURS.own;
  return areKin(world, world.colonies[0], colony) ? COLOURS.family : COLOURS.rival;
}

export function renderMinimap(app) {
  const canvas = byId('minimap');
  const world = app.world;
  const r = app.renderer;
  // A standard map nearly fits on the screen already, so it would only be in the way there.
  const show = !!world && app.prefs.minimap && r.view === 'surface' && world.surface.w > SURFACE_W;
  canvas.classList.toggle('hidden', !show);
  if (!show) return;
  const size = Math.round(SIZE_CSS * r.dpr);
  if (canvas.width !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d');
  const s = world.surface;
  const k = size / s.w;
  ctx.drawImage(r.terrain[r.terrain.length - 1].canvas, 0, 0, size, size);
  for (const c of world.colonies) {
    if (c.extinct) continue;
    ctx.fillStyle = colourOf(world, c);
    ctx.beginPath();
    ctx.arc(c.entrances[0].x * k, c.entrances[0].y * k, DOT_RADIUS * r.dpr, 0, 6.3);
    ctx.fill();
  }
  const cam = r.camS;
  const vw = (r.width / cam.z) * k;
  const vh = (r.height / cam.z) * k;
  ctx.strokeStyle = COLOURS.view;
  ctx.lineWidth = r.dpr;
  ctx.strokeRect(cam.x * k - vw / 2, cam.y * k - vh / 2, vw, vh);
}
