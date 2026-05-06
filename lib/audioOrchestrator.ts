// Module-level singleton — AmbientSound registers its audio element here
// so that any VO hook can duck the background volume while speaking.

let _audio: HTMLAudioElement | null = null;
let _targetVolume = 0.12;

const DUCK_LEVEL = 0.03;
const DUCK_MS    = 250;
const RESTORE_MS = 500;

export function registerAmbient(audio: HTMLAudioElement, volume: number): void {
  _audio         = audio;
  _targetVolume  = volume;
}

export function unregisterAmbient(): void {
  _audio = null;
}

function ramp(target: number, ms: number): void {
  const audio = _audio;
  if (!audio) return;
  const from   = audio.volume;
  const t0     = performance.now();
  const saved  = audio; // non-null local ref for the closure
  function tick() {
    if (_audio !== saved) return;                           // swapped out
    const p = Math.min((performance.now() - t0) / ms, 1);
    saved.volume = from + (target - from) * p;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export function duckAmbient():    void { ramp(DUCK_LEVEL,    DUCK_MS);    }
export function restoreAmbient(): void { ramp(_targetVolume, RESTORE_MS); }
