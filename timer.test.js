import test from 'node:test';
import assert from 'node:assert/strict';
import { stateAt, formatTime, addSplit, removeSplit, lapTimes, startRun, pauseRun, resumeRun, elapsed } from './timer.js';
import { TEXTS } from './i18n.js';

const pick = (cfg, ms) => {
  const { phase, seconds, round } = stateAt(cfg, ms);
  return [phase, seconds, round];
};

test('les 10 s de préparation ne comptent pas dans le WOD', () => {
  const cfg = { mode: 'chrono', prep: true, cap: 0 };
  assert.deepEqual(pick(cfg, 0), ['prep', 10, 0]);
  assert.deepEqual(pick(cfg, 9_999), ['prep', 1, 0]);
  assert.deepEqual(pick(cfg, 10_000), ['work', 0, 0]);
  assert.deepEqual(pick(cfg, 75_000), ['work', 65, 0]);
});

test('délai de préparation réglable', () => {
  const cfg = { mode: 'minuteur', prep: true, prepSeconds: 5, duration: 60 };
  assert.deepEqual(pick(cfg, 0), ['prep', 5, 0]);
  assert.deepEqual(pick(cfg, 5_000), ['work', 60, 0]);
});

test('splits : temps cumulés, temps par split, double appui ignoré', () => {
  let splits = [];
  for (const s of [0, 65, 65, 150]) splits = addSplit(splits, s);
  assert.deepEqual(splits, [65, 150]);
  assert.deepEqual(lapTimes(splits), [65, 85]);
});

test('sans préparation, départ immédiat', () => {
  assert.deepEqual(pick({ mode: 'chrono', prep: false, cap: 0 }, 0), ['work', 0, 0]);
  assert.deepEqual(pick({ mode: 'minuteur', prep: false, duration: 1200 }, 0), ['work', 1200, 0]);
});

test('chrono : sans cap il continue, avec cap il s’arrête dessus', () => {
  assert.equal(stateAt({ mode: 'chrono', cap: 0 }, 7_200_000).seconds, 7200);
  const cfg = { mode: 'chrono', cap: 60 };
  assert.deepEqual(pick(cfg, 59_999), ['work', 59, 0]);
  assert.deepEqual(pick(cfg, 60_000), ['done', 60, 0]);
  assert.deepEqual(pick(cfg, 500_000), ['done', 60, 0]);
});

test('minuteur : descend jusqu’à zéro', () => {
  const cfg = { mode: 'minuteur', duration: 30 };
  assert.deepEqual(pick(cfg, 29_999), ['work', 1, 0]);
  assert.deepEqual(pick(cfg, 30_000), ['done', 0, 0]);
});

test('tabata : transitions et fin sans dernier repos', () => {
  const cfg = { mode: 'tabata', work: 20, rest: 10, rounds: 8 };
  assert.deepEqual(pick(cfg, 0), ['work', 20, 1]);
  assert.deepEqual(pick(cfg, 20_000), ['rest', 10, 1]);
  assert.deepEqual(pick(cfg, 30_000), ['work', 20, 2]);
  assert.deepEqual(pick(cfg, 229_999), ['work', 1, 8]);
  assert.deepEqual(pick(cfg, 230_000), ['done', 0, 8]);
});

test('pause et reprise', () => {
  let run = startRun({ mode: 'chrono' }, 1000);
  run = pauseRun(run, 6000);
  assert.equal(elapsed(run, 99_000), 5000);
  run = resumeRun(run, 100_000);
  assert.equal(elapsed(run, 102_000), 7000);
});

test('format', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(1182), '19:42');
  assert.equal(formatTime(6000), '100:00');
});

test('effacer un split rend son temps au suivant', () => {
  assert.deepEqual(removeSplit([60, 130, 200], 1), [60, 200]);
  assert.deepEqual(lapTimes(removeSplit([60, 130, 200], 1)), [60, 140]);
  assert.deepEqual(removeSplit([60], 0), []);
});

test('mêmes textes en français et en anglais', () => {
  assert.deepEqual(Object.keys(TEXTS.en), Object.keys(TEXTS.fr));
});
