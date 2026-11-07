// The settings screen, and keeping preferences between visits. Settings take effect at once, so the
// game stays visible and running behind the screen while you try them.
import { cleanPrefs, DEFAULT_PREFS, LIGHTING_MODES, QUALITY_MODES } from '../data/prefs.js';
import { setSound } from '../audio/audio.js';
import { byId, clear, el } from './dom.js';

const STORAGE_KEY = 'formicary.prefs';

/** Storage can be refused outright in a private window or on file://, and that must not matter. */
export function loadPrefs() {
  try {
    return cleanPrefs(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return cleanPrefs(null);
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Settings still apply for this visit. They just will not be remembered.
  }
}

export function applyPrefs(app) {
  const p = app.prefs;
  app.renderer.lightingMode = p.lighting;
  app.renderer.qualityMode = p.quality;
  setSound(app.audio, p.volume, p.muted);
  if (app.ui?.mute) app.ui.mute.textContent = p.muted ? 'Sound off' : 'Sound on';
  if (!p.hints) app.onboarding.done = true;
}

export function setPref(app, key, value) {
  app.prefs = cleanPrefs({ ...app.prefs, [key]: value });
  savePrefs(app.prefs);
  applyPrefs(app);
}

function choiceRow(app, key, label, modes) {
  const note = el('div', { class: 'note' });
  const show = () => {
    note.textContent = modes.find((m) => m.id === app.prefs[key]).text;
  };
  const select = el(
    'select',
    {
      'aria-label': label,
      'data-pref': key,
      on: {
        change: (e) => {
          setPref(app, key, e.target.value);
          show();
        },
      },
    },
    modes.map((m) => el('option', { value: m.id }, m.label)),
  );
  select.value = app.prefs[key];
  show();
  return el(
    'div',
    { class: 'setting' },
    el('div', { class: 'row' }, el('b', {}, label), select),
    note,
  );
}

function checkRow(app, key, label, text) {
  const box = el('input', {
    type: 'checkbox',
    checked: app.prefs[key],
    'data-pref': key,
    on: {
      change: (e) => {
        app.resumeAudio();
        setPref(app, key, e.target.checked);
      },
    },
  });
  return el(
    'div',
    { class: 'setting' },
    el('label', { class: 'row' }, el('b', {}, label), box),
    el('div', { class: 'note' }, text),
  );
}

function volumeRow(app) {
  const out = el('span', {}, `${Math.round(app.prefs.volume * 100)}%`);
  const input = el('input', {
    type: 'range',
    min: '0',
    max: '100',
    step: '1',
    value: String(Math.round(app.prefs.volume * 100)),
    'aria-label': 'Volume',
    'data-pref': 'volume',
    on: {
      input: (e) => {
        app.resumeAudio();
        setPref(app, 'volume', Number(e.target.value) / 100);
        out.textContent = `${e.target.value}%`;
      },
    },
  });
  return el(
    'div',
    { class: 'setting slider' },
    el('label', {}, el('span', {}, 'Volume'), out),
    input,
  );
}

function fill(app) {
  const box = byId('settings');
  clear(box);
  box.append(
    el(
      'div',
      { class: 'card' },
      el('h1', {}, 'Settings'),
      el(
        'p',
        { class: 'tag' },
        'These change how the game looks and sounds here, never the colony.',
      ),
      el('h2', {}, 'Picture'),
      choiceRow(app, 'lighting', 'Day and night lighting', LIGHTING_MODES),
      choiceRow(app, 'quality', 'Graphics quality', QUALITY_MODES),
      el(
        'div',
        { class: 'setting' },
        el(
          'div',
          { class: 'row' },
          el('b', {}, 'Hide the interface'),
          el(
            'button',
            {
              disabled: !app.world,
              on: {
                click: () => {
                  showSettings(app, false);
                  app.setTerrarium(true);
                },
              },
            },
            'Hide now',
          ),
        ),
        el('div', { class: 'note' }, 'Press U at any time to hide it or bring it back.'),
      ),
      checkRow(
        app,
        'minimap',
        'Minimap',
        'Shown on Large and Huge maps. Click or drag on it to move the view.',
      ),
      el('h2', {}, 'Sound'),
      volumeRow(app),
      checkRow(app, 'muted', 'Mute', 'The same as the sound button in the top bar.'),
      el('h2', {}, 'Help'),
      checkRow(
        app,
        'hints',
        'Suggested experiments',
        'The short hints shown at the start of a new colony.',
      ),
      el(
        'div',
        { class: 'row', style: { marginTop: '14px' } },
        el(
          'button',
          {
            on: {
              click: () => {
                app.prefs = cleanPrefs({ ...DEFAULT_PREFS, world: app.prefs.world });
                savePrefs(app.prefs);
                applyPrefs(app);
                fill(app);
              },
            },
          },
          'Back to defaults',
        ),
        el(
          'button',
          { 'data-settings-done': 'yes', on: { click: () => showSettings(app, false) } },
          'Done',
        ),
      ),
    ),
  );
}

export function showSettings(app, on) {
  app.ui.settingsOpen = on;
  byId('settings').classList.toggle('hidden', !on);
  if (on) fill(app);
}

export function attachSettingsKeys(app) {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && app.ui.settingsOpen) showSettings(app, false);
  });
}
