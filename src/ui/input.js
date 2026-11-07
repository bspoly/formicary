// Pointer, wheel and keyboard. Everything that changes the sim goes through a command.
import { issue } from '../player/commands.js';
import { screenToWorld } from '../render/renderer.js';
import { switchView } from './hud.js';

const PICK_RADIUS_PX = 18;
const PAINT_SPACING = 0.6;
const FOOD_AMOUNT = 60;
const MARKER_RADIUS = 1.5;
const MARKER_STRENGTH = 12;
const DRAG_TOOLS = new Set(['barrier', 'unbarrier', 'plank', 'markTunnel']);
const PAINT_TOOLS = new Set(['attract', 'repel', 'nogo']);

function activeCam(app) {
  return app.renderer.view === 'surface' ? app.renderer.camS : app.renderer.camN;
}

function localPoint(app, e) {
  const dpr = app.renderer.dpr;
  return { x: e.clientX * dpr, y: e.clientY * dpr };
}

function worldPoint(app, e) {
  const p = localPoint(app, e);
  return screenToWorld(app.renderer, p.x, p.y, activeCam(app));
}

function pickAnt(app, e) {
  const A = app.world.ants;
  const r = app.renderer;
  const layer = r.view === 'surface' ? 0 : 1;
  const cam = activeCam(app);
  const w = worldPoint(app, e);
  const reach = (PICK_RADIUS_PX * r.dpr) / cam.z;
  let best = -1;
  let bestD = reach * reach;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.layer[i] !== layer) continue;
    const dx = A.x[i] - w.x;
    const dy = A.y[i] - w.y;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

function chamberAt(app, w) {
  const nest = app.world.colonies[0].nest;
  if (w.x < 0 || w.y < 0 || w.x >= nest.w || w.y >= nest.h) return null;
  const id = nest.chamberId[(w.y | 0) * nest.w + (w.x | 0)];
  if (id > 0) return nest.chambers.find((c) => c.id === id) ?? null;
  let best = null;
  let bestD = 8;
  for (const c of nest.chambers) {
    if (c.state !== 'ready' || c.type === 9) continue;
    const d = Math.hypot(c.cx - w.x, c.cy - w.y);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

function paintAt(app, w) {
  const field = app.tool;
  issue(app.world, { type: 'paint', field, x: w.x, y: w.y, r: app.brushSize, amount: 3 });
}

/** A click with a one-shot tool. */
function clickTool(app, e) {
  const world = app.world;
  const w = worldPoint(app, e);
  switch (app.tool) {
    case 'inspect': {
      const ant = pickAnt(app, e);
      app.renderer.selected = ant;
      app.renderer.selectedGen = ant >= 0 ? app.world.ants.gen[ant] : 0;
      if (ant < 0) app.renderer.follow = -1;
      break;
    }
    case 'marker':
      issue(world, {
        type: 'paint',
        field: 'attract',
        x: w.x,
        y: w.y,
        r: MARKER_RADIUS,
        amount: MARKER_STRENGTH,
      });
      break;
    case 'markEntrance': {
      // The nest view is a slice, and a column maps to a place on the ground by the same scale
      // that moveEntrance uses. The first door stays open, since this adds rather than moves.
      const door = world.colonies[0].nest.entrances[0];
      const sx = door.sx + (w.x - door.nx) * 2;
      issue(world, { type: 'moveEntrance', x: sx, y: door.sy, keepOld: true });
      app.toast('A new door is planned. Diggers must cut it first.');
      break;
    }
    case 'food':
      issue(world, { type: 'placeFood', kind: 'seed', x: w.x, y: w.y, amount: FOOD_AMOUNT });
      break;
    case 'expedition':
      issue(world, { type: 'expedition', x: w.x, y: w.y });
      app.toast('A scented road has been laid. More scouts are heading out.');
      break;
    case 'counter':
      issue(world, { type: 'counterPest', x: w.x, y: w.y });
      break;
    case 'entrance':
      issue(world, { type: 'moveEntrance', x: w.x, y: w.y });
      app.toast('A new door is planned. Diggers must cut it before it opens.');
      break;
    case 'markChamber':
      issue(world, { type: 'mark', kind: 'chamber', chamberType: app.chamberType, x: w.x, y: w.y });
      app.toast('Marked. Diggers will come when they can.');
      break;
    case 'markVent':
      issue(world, { type: 'mark', kind: 'vent', x: w.x, y: w.y });
      app.toast('Shaft marked.');
      break;
    case 'relocate': {
      const room = chamberAt(app, w);
      if (room) {
        issue(world, { type: 'relocateBrood', chamberId: room.id });
        app.toast('Nurses will carry the brood there.');
      } else {
        app.toast('Click on a chamber.');
      }
      break;
    }
    default:
      break;
  }
}

function endDrag(app, start, e) {
  const world = app.world;
  const w = worldPoint(app, e);
  const line = {
    x0: Math.round(start.x),
    y0: Math.round(start.y),
    x1: Math.round(w.x),
    y1: Math.round(w.y),
  };
  if (app.tool === 'barrier') issue(world, { type: 'barrier', ...line });
  else if (app.tool === 'unbarrier') issue(world, { type: 'barrier', ...line, remove: true });
  else if (app.tool === 'plank') issue(world, { type: 'plank', ...line });
  else if (app.tool === 'markTunnel') {
    issue(world, { type: 'mark', kind: 'tunnel', x: start.x, y: start.y, x1: w.x, y1: w.y });
    app.toast('Tunnel marked.');
  }
}

export function attachInput(app) {
  const canvas = app.renderer.canvas;
  const pointers = new Map();
  let pinch = null;
  let drag = null;

  canvas.addEventListener('pointerdown', (e) => {
    if (!app.world) return;
    app.resumeAudio();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: activeCam(app).z };
      drag = null;
      return;
    }
    const start = worldPoint(app, e);
    const panning = e.button === 1 || e.button === 2 || app.tool === 'inspect' || e.shiftKey;
    drag = {
      mode: panning
        ? 'pan'
        : DRAG_TOOLS.has(app.tool)
          ? 'line'
          : PAINT_TOOLS.has(app.tool)
            ? 'paint'
            : 'click',
      sx: e.clientX,
      sy: e.clientY,
      moved: 0,
      start,
      last: start,
    };
    if (drag.mode === 'paint') paintAt(app, start);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!app.world) return;
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = app.renderer;
    const cam = activeCam(app);
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      cam.z = pinch.z * (Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch.d));
      return;
    }
    const w = worldPoint(app, e);
    if (!drag) {
      if (PAINT_TOOLS.has(app.tool)) r.ghost = { x: w.x, y: w.y, r: app.brushSize };
      else if (app.tool === 'markChamber') r.ghost = { x: w.x, y: w.y, rx: 7, ry: 3 };
      else r.ghost = null;
      return;
    }
    drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (drag.mode === 'pan') {
      cam.x -= (e.movementX * r.dpr) / cam.z;
      cam.y -= (e.movementY * r.dpr) / cam.z;
      if (drag.moved > 4) r.follow = -1;
    } else if (drag.mode === 'paint') {
      r.ghost = { x: w.x, y: w.y, r: app.brushSize };
      const spacing = Math.max(1, app.brushSize * PAINT_SPACING);
      if (Math.hypot(w.x - drag.last.x, w.y - drag.last.y) > spacing) {
        paintAt(app, w);
        drag.last = w;
      }
    } else if (drag.mode === 'line') {
      r.ghost = { x: drag.start.x, y: drag.start.y, x1: w.x, y1: w.y };
    }
  });

  const finish = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!drag || !app.world) return;
    if (drag.mode === 'line') endDrag(app, drag.start, e);
    else if (
      drag.mode === 'click' ||
      (drag.mode === 'pan' && drag.moved < 5 && app.tool === 'inspect')
    )
      clickTool(app, e);
    drag = null;
    app.renderer.ghost = null;
  };
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', (e) => {
    pointers.delete(e.pointerId);
    pinch = null;
    drag = null;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (!app.world) return;
      const cam = activeCam(app);
      const before = worldPoint(app, e);
      cam.z *= Math.exp(-e.deltaY * 0.0014);
      cam.z = Math.max(1, Math.min(48, cam.z));
      const after = worldPoint(app, e);
      cam.x += before.x - after.x;
      cam.y += before.y - after.y;
    },
    { passive: false },
  );

  window.addEventListener('keydown', (e) => {
    if (!app.world || app.ui.settingsOpen) return;
    const active = document.activeElement;
    const typing =
      active?.tagName === 'SELECT' || (active?.tagName === 'INPUT' && active.type !== 'range');
    if (typing) return;
    if (e.code === 'Space' && active?.tagName !== 'BUTTON') {
      e.preventDefault();
      app.paused = !app.paused;
    } else if (e.key === 'v' || e.key === 'V') {
      switchView(app);
    } else if (e.key >= '1' && e.key <= '7') {
      app.speed = 2 ** (Number(e.key) - 1);
      app.paused = false;
    } else if (e.key === '.') {
      app.step();
    } else if (e.key === 'u' || e.key === 'U') {
      app.setTerrarium(!app.renderer.terrarium);
    } else if (e.key === 'Escape') {
      app.renderer.selected = -1;
      app.renderer.follow = -1;
      app.tool = 'inspect';
      app.refreshTools();
    }
  });
}
