import { PREP_SECONDS, stateAt, formatTime, addSplit, lapTimes, startRun, pauseRun, resumeRun, elapsed } from './timer.js';

const $ = (id) => document.getElementById(id);

// Préfixe "wod." : localStorage est partagé par tous les sites de brzomar.github.io.
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('wod.' + key)) ?? fallback; } catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem('wod.' + key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
};
const vibrate = (pattern) => navigator.vibrate?.(pattern);

/* ---------- Compteur ---------- */
const MAX = 99999;
let count = load('count', 0);

const strips = Array.from({ length: 5 }, () => {
  const drum = document.createElement('div');
  drum.className = 'drum';
  drum.setAttribute('aria-hidden', 'true');
  const strip = document.createElement('div');
  strip.className = 'strip';
  // Un 0 supplémentaire en position 10 pour que 9 -> 0 tourne dans le bon sens.
  for (const d of [9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1]) {
    const cell = document.createElement('span');
    cell.textContent = d;
    strip.append(cell);
  }
  drum.append(strip);
  $('drums').append(drum);
  strip.pos = 0;
  return strip;
});

function jump(strip, pos) {
  strip.style.transition = 'none';
  strip.style.setProperty('--pos', pos);
  strip.getBoundingClientRect(); // applique la position avant de réactiver l'animation
  strip.style.transition = '';
  strip.pos = pos;
}

function setCount(value, dir = 0) {
  count = Math.min(MAX, Math.max(0, value));
  save('count', count);
  String(count).padStart(5, '0').split('').forEach((char, i) => {
    const strip = strips[i];
    let target = Number(char);
    if (strip.pos % 10 === target) return;
    if (strip.pos === 10) jump(strip, 0);
    if (dir > 0 && target === 0) target = 10;
    if (dir < 0 && strip.pos === 0) jump(strip, 10);
    strip.style.setProperty('--pos', target);
    strip.pos = target;
  });
  const lead = 5 - String(count).length;
  strips.forEach((s, i) => s.parentElement.classList.toggle('lead', i < lead));
  $('minus').disabled = $('reset').disabled = count === 0;
  $('drums').setAttribute('aria-label', count);
}
strips.forEach((s) => jump(s, 0));
setCount(count);

$('plus').addEventListener('click', () => { setCount(count + 1, 1); vibrate(30); });
$('minus').addEventListener('click', () => { setCount(count - 1, -1); vibrate(30); });

// Maintenir les chiffres ou le texte dessous : zone large, sans gros bouton.
const reset = $('reset');
const holdArea = $('count');
let holdTimer = null;
const holdStart = () => {
  if (holdTimer || count === 0) return;
  reset.classList.add('holding');
  holdTimer = setTimeout(() => { setCount(0); vibrate([60, 40, 60]); holdEnd(); }, 800);
};
const holdEnd = () => {
  clearTimeout(holdTimer);
  holdTimer = null;
  reset.classList.remove('holding');
};
holdArea.addEventListener('pointerdown', holdStart);
for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'focusout', 'keyup']) holdArea.addEventListener(e, holdEnd);
reset.addEventListener('keydown', (e) => {
  if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) holdStart();
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- Réglages ---------- */
const settings = {
  mode: 'minuteur', prep: true, prepSeconds: PREP_SECONDS, muted: false,
  cap: 0, duration: 1200, work: 20, rest: 10, rounds: 8,
  ...load('settings', {}),
};
const saveSettings = () => save('settings', settings);

const FIELDS = {
  chrono: [
    { key: 'cap', name: 'Time cap', min: 0, max: 5999, step: 60, typed: true },
  ],
  minuteur: [
    { key: 'duration', name: 'Durée', min: 5, max: 5999, step: 30, typed: true },
  ],
  tabata: [
    { key: 'work', name: 'Travail', min: 5, max: 600, step: 5, show: formatTime },
    { key: 'rest', name: 'Repos', min: 5, max: 600, step: 5, show: formatTime },
    { key: 'rounds', name: 'Rounds', min: 1, max: 50, step: 1, show: String },
  ],
};

// Un appui = un pas ; appui maintenu = défilement.
const ICON = { '-1': 'M5 12h14', 1: 'M5 12h14M12 5v14' };
function stepButton(label, dir, action) {
  const b = document.createElement('button');
  b.className = 'step';
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[dir]}"/></svg>`;
  b.setAttribute('aria-label', label);
  let timer;
  const stop = () => clearTimeout(timer);
  b.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    stop();
    action();
    const repeat = () => { action(); timer = setTimeout(repeat, 90); };
    timer = setTimeout(repeat, 450);
  });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop);
  b.addEventListener('click', (e) => { if (e.detail === 0) action(); }); // clavier
  return b;
}

// Saisie directe : un champ minutes et un champ secondes (clavier numérique).
function timeInput(name, get, set) {
  const box = document.createElement('div');
  box.className = 'time-input';
  const [min, sec] = ['minutes', 'secondes'].map((unit) => {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.maxLength = 2;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', `${name} : ${unit}`);
    return input;
  });
  const render = () => { [min.value, sec.value] = formatTime(get()).split(':'); };
  for (const input of [min, sec]) {
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '');
      set(Number(min.value) * 60 + Number(sec.value));
      if (input === min && min.value.length === 2) sec.focus();
    });
    input.addEventListener('blur', render); // remet en forme (90 s -> 01:30)
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  }
  box.append(min, ':', sec);
  return { el: box, render };
}

// Sous le chrono : absence de time cap, et dernier temps pour qu'un Stop ne le perde pas.
const hint = document.createElement('div');
hint.className = 'hint';
let lastTime = load('lastTime', null);
let lastSplits = load('lastSplits', []);

// Le plus récent en haut : numéro, temps du split, temps cumulé.
function renderSplits(list, splits) {
  const laps = lapTimes(splits);
  list.replaceChildren(...splits.map((total, i) => {
    const li = document.createElement('li');
    const cells = [['span', `Split ${i + 1}`], ['b', formatTime(laps[i])], ['span', formatTime(total)]];
    li.append(...cells.map(([tag, text]) => {
      const cell = document.createElement(tag);
      cell.textContent = text;
      return cell;
    }));
    return li;
  }).reverse());
  list.scrollTop = 0;
}
function renderHint() {
  hint.hidden = settings.mode !== 'chrono';
  hint.replaceChildren();
  const info = document.createElement('p');
  hint.append(info);
  if (!settings.cap) info.append('Sans time cap');
  if (lastTime !== null) {
    const b = document.createElement('b');
    b.textContent = formatTime(lastTime);
    if (info.hasChildNodes()) info.append(document.createElement('br'));
    info.append('Dernier temps : ', b);
    if (lastSplits.length) {
      const list = document.createElement('ol');
      list.className = 'splits';
      list.setAttribute('aria-label', 'Derniers splits');
      renderSplits(list, lastSplits);
      hint.append(list);
    }
  }
}

function renderSetup() {
  document.querySelectorAll('[data-mode]').forEach((b) =>
    b.setAttribute('aria-pressed', b.dataset.mode === settings.mode));
  renderPrep();
  const rows = FIELDS[settings.mode].map((f) => {
    const row = document.createElement('div');
    row.className = f.typed ? 'field hero' : 'field';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = f.name;
    const set = (value) => {
      settings[f.key] = Math.min(f.max, Math.max(f.min, value));
      saveSettings();
      renderHint();
    };
    let value;
    if (f.typed) {
      value = timeInput(f.name, () => settings[f.key], set);
    } else {
      const out = document.createElement('output');
      value = { el: out, render: () => { out.textContent = f.show(settings[f.key]); } };
    }
    // Les boutons s'alignent sur le pas : 12:10 puis + donne 12:30.
    const step = (dir) => () => {
      const n = settings[f.key] / f.step;
      set((dir > 0 ? Math.floor(n) + 1 : Math.ceil(n) - 1) * f.step);
      value.render();
    };
    value.render();
    row.append(name, stepButton(`${f.name} : moins`, -1, step(-1)), value.el,
      stepButton(`${f.name} : plus`, 1, step(1)));
    return row;
  });
  $('fields').replaceChildren(...rows, hint);
  renderHint();
}
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
  settings.mode = b.dataset.mode;
  saveSettings();
  renderSetup();
}));

// Délai de départ : un choix rapide, ou une valeur libre dans la dernière case.
const prepCustom = $('prep-custom');
const prepButtons = [...document.querySelectorAll('[data-prep]')];
function renderPrep() {
  const value = settings.prep ? settings.prepSeconds : 0;
  let known = false;
  for (const b of prepButtons) {
    const on = Number(b.dataset.prep) === value;
    b.setAttribute('aria-pressed', on);
    known ||= on;
  }
  prepCustom.classList.toggle('on', !known);
  if (document.activeElement !== prepCustom) prepCustom.value = known ? '' : `${value} s`;
}
function setPrep(value) {
  settings.prep = value > 0;
  if (value) settings.prepSeconds = value;
  saveSettings();
  renderPrep();
}
prepButtons.forEach((b) => b.addEventListener('click', () => setPrep(Number(b.dataset.prep))));
prepCustom.addEventListener('focus', () => {
  prepCustom.value = prepCustom.value.replace(/\D/g, '');
  prepCustom.select();
});
prepCustom.addEventListener('input', () => {
  prepCustom.value = prepCustom.value.replace(/\D/g, '');
  const value = Number(prepCustom.value);
  if (value) setPrep(value); // vide ou 0 : on garde le choix précédent
});
prepCustom.addEventListener('blur', renderPrep);
prepCustom.addEventListener('keydown', (e) => { if (e.key === 'Enter') prepCustom.blur(); });

/* ---------- Son ---------- */
let audio = null;
function unlockAudio() {
  // Les navigateurs n'autorisent le son qu'après un geste de l'utilisateur.
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
function beep(freq, ms, delay = 0) {
  if (settings.muted || !audio) return;
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'square';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.35, t);
  gain.gain.setValueAtTime(0.35, t + ms / 1000 - 0.02);
  gain.gain.linearRampToValueAtTime(0, t + ms / 1000);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + ms / 1000);
}

const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>';
function renderMute() {
  document.querySelectorAll('[data-mute]').forEach((b) => {
    b.innerHTML = SPEAKER + (settings.muted ? '<path d="M17 9l5 6M22 9l-5 6"/></svg>' : '<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>');
    b.setAttribute('aria-label', settings.muted ? 'Activer le son' : 'Couper le son');
  });
}
document.querySelectorAll('[data-mute]').forEach((b) => b.addEventListener('click', () => {
  settings.muted = !settings.muted;
  saveSettings();
  renderMute();
}));

/* ---------- Écran allumé ---------- */
let wakeLock = null;
async function syncWakeLock() {
  const wanted = run !== null && !finished && document.visibilityState === 'visible';
  if (!wanted) {
    wakeLock?.release().catch(() => {});
    wakeLock = null;
    return;
  }
  if (!navigator.wakeLock || (wakeLock && !wakeLock.released)) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    if (run === null || finished) syncWakeLock(); // arrêté pendant la demande
  } catch { /* refusé, par exemple en économie d'énergie */ }
}

/* ---------- Timer ---------- */
const PHASES = { prep: 'Démarre dans', work: 'Travail', rest: 'Repos', done: 'Terminé' };
const MODES = { chrono: 'Chrono', minuteur: 'Minuteur' };
let run = null;
let finished = false;
let ticker = null;
let splits = [];
let last = { index: -1, remaining: null };

// Agrandit l'heure jusqu'à remplir la largeur (ou la hauteur) disponible.
function fitTime() {
  if (!run) return;
  const el = $('time');
  const text = el.textContent;
  el.style.fontSize = '100px';
  el.textContent = last.phase === 'prep' ? '00' : text.replace(/\d/g, '0');
  const width = el.getBoundingClientRect().width;
  el.textContent = text;
  const box = el.parentElement;
  const byWidth = (box.clientWidth / width) * 98;
  const byHeight = box.clientHeight - $('sub').offsetHeight - $('splits').offsetHeight;
  el.style.fontSize = `${Math.floor(Math.min(byWidth, byHeight, 420))}px`;
}
new ResizeObserver(fitTime).observe($('time').parentElement);

const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };

function tick() {
  if (!run) return;
  const { cfg } = run;
  const s = stateAt(cfg, elapsed(run, Date.now()));

  if (s.index !== last.index) {
    if (s.phase === 'done') {
      finished = true;
      clearInterval(ticker);
      [0, 0.35, 0.7].forEach((d) => beep(990, 250, d));
      vibrate([250, 100, 250, 100, 250]);
      syncWakeLock();
    } else if (s.phase !== 'prep') {
      beep(s.phase === 'rest' ? 520 : 990, 600);
      vibrate(300);
    }
  } else if (s.remaining !== last.remaining && s.remaining !== null && s.remaining <= 3) {
    beep(700, 130);
  }
  const refit = s.index !== last.index || (s.seconds >= 6000) !== (last.seconds >= 6000);
  last = s;

  const paused = run.pausedAt !== null;
  $('timer').dataset.phase = s.phase;
  $('timer').toggleAttribute('data-paused', paused);
  const label = s.phase === 'work' && cfg.mode !== 'tabata' ? MODES[cfg.mode] : PHASES[s.phase];
  setText($('phase'), paused ? 'En pause' : label);
  setText($('time'), s.phase === 'prep' ? String(s.seconds) : formatTime(s.seconds));
  let sub = '';
  if (s.phase !== 'prep') {
    if (cfg.mode === 'tabata') sub = `${s.round}/${cfg.rounds}`;
    else if (cfg.mode === 'chrono' && cfg.cap) sub = `Cap ${formatTime(cfg.cap)}`;
  }
  setText($('sub'), sub);
  // La place des splits est réservée dès le départ : les chiffres ne bougent pas au premier.
  $('splits').hidden = cfg.mode !== 'chrono' || s.phase === 'prep';
  const canSplit = cfg.mode === 'chrono' && s.phase === 'work' && !paused;
  $('split').hidden = !canSplit;
  $('pause').classList.toggle('quiet', canSplit);
  if (refit) fitTime();
  setText($('pause'), paused ? 'Reprendre' : 'Pause');
  $('pause').hidden = finished;
  setText($('stop'), finished ? 'Retour' : 'Stop');
}

function showRunning(on) {
  $('setup').hidden = on;
  $('running').hidden = !on;
}

$('start').addEventListener('click', () => {
  unlockAudio();
  run = startRun(settings, Date.now());
  finished = false;
  last = { index: -1, remaining: null };
  splits = [];
  renderSplits($('splits'), splits);
  showRunning(true);
  tick();
  ticker = setInterval(tick, 50);
  syncWakeLock();
});
$('pause').addEventListener('click', () => {
  if (!run || finished) return;
  unlockAudio();
  const now = Date.now();
  run = run.pausedAt === null ? pauseRun(run, now) : resumeRun(run, now);
  tick();
});
$('split').addEventListener('click', () => {
  tick(); // temps à jour au moment de l'appui
  if (!run || run.pausedAt !== null || last.phase !== 'work') return;
  splits = addSplit(splits, last.seconds);
  renderSplits($('splits'), splits);
  vibrate(40);
});
$('stop').addEventListener('click', () => {
  clearInterval(ticker);
  if (run.cfg.mode === 'chrono' && last.phase !== 'prep') {
    lastTime = last.seconds;
    save('lastTime', lastTime);
    lastSplits = splits;
    save('lastSplits', lastSplits);
  }
  run = null;
  $('timer').dataset.phase = 'idle';
  $('timer').removeAttribute('data-paused');
  renderHint();
  showRunning(false);
  syncWakeLock();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && run && audio) unlockAudio();
  syncWakeLock();
  tick();
});

renderSetup();
renderMute();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
