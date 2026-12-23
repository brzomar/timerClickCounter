// Logique pure du timer : (config, temps écoulé) -> ce qu'il faut afficher.
export const PREP_SECONDS = 10; // délai par défaut avant le départ

// Une durée null = phase sans fin (chrono sans time cap).
export function buildSegments(cfg) {
  const segments = [];
  if (cfg.prep) segments.push({ phase: 'prep', ms: (cfg.prepSeconds ?? PREP_SECONDS) * 1000, round: 0 });

  if (cfg.mode === 'chrono') {
    segments.push({ phase: 'work', ms: cfg.cap ? cfg.cap * 1000 : null, round: 0, up: true });
  } else if (cfg.mode === 'minuteur') {
    segments.push({ phase: 'work', ms: cfg.duration * 1000, round: 0 });
  } else {
    for (let round = 1; round <= cfg.rounds; round++) {
      segments.push({ phase: 'work', ms: cfg.work * 1000, round });
      // Pas de repos après le dernier round : le WOD est fini.
      if (round < cfg.rounds) segments.push({ phase: 'rest', ms: cfg.rest * 1000, round });
    }
  }
  return segments;
}

// remaining : secondes restantes dans la phase (arrondi supérieur), null si sans fin.
export function stateAt(cfg, elapsedMs) {
  const segments = buildSegments(cfg);
  let start = 0;
  for (let index = 0; index < segments.length; index++) {
    const s = segments[index];
    const inside = Math.max(0, elapsedMs - start);
    if (s.ms === null || inside < s.ms) {
      const remaining = s.ms === null ? null : Math.ceil((s.ms - inside) / 1000);
      const seconds = s.up ? Math.floor(inside / 1000) : remaining;
      return { phase: s.phase, index, round: s.round, seconds, remaining };
    }
    start += s.ms;
  }
  const last = segments.at(-1);
  return {
    phase: 'done',
    index: segments.length,
    round: last.round,
    seconds: last.up ? last.ms / 1000 : 0,
    remaining: 0,
  };
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  return `${String(m).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

// Splits : temps cumulés, en secondes. Un double appui dans la même seconde est ignoré.
export const addSplit = (splits, seconds) =>
  seconds > (splits.at(-1) ?? 0) ? [...splits, seconds] : splits;
// Le temps d'un split effacé revient au suivant : les temps cumulés restent justes.
export const removeSplit = (splits, index) => splits.filter((_, i) => i !== index);
export const lapTimes = (splits) => splits.map((total, i) => total - (splits[i - 1] ?? 0));

// Chronomètre basé sur l'horodatage : reste juste même si la page est ralentie.
export const startRun = (cfg, now) => ({ cfg: { ...cfg }, startedAt: now, pausedAt: null });
export const elapsed = (run, now) => (run.pausedAt ?? now) - run.startedAt;
export const pauseRun = (run, now) => ({ ...run, pausedAt: run.pausedAt ?? now });
export const resumeRun = (run, now) =>
  run.pausedAt === null ? run : { ...run, startedAt: run.startedAt + now - run.pausedAt, pausedAt: null };
