/**
 * Game clock with a speed multiplier for testing (prototype only).
 *
 * At 1× it is the real clock. Above 1×, game time runs ahead of the real one:
 * fights, intermissions and the minimum time between chests all go faster,
 * so QA can test the progression without waiting.
 *
 * Not saved: a reload always starts at 1×. Offline gain and the daily limits
 * keep using the real clock (`Date.now()`).
 */

export const SPEEDS = [1, 2, 3, 10, 30] as const;
export type Speed = (typeof SPEEDS)[number];

let speed: Speed = 1;
/** how far game time is ahead of real time, in ms */
let skew = 0;
let mark = performance.now();

function sync(): number {
  const real = performance.now();
  skew += (real - mark) * (speed - 1);
  mark = real;
  return real;
}

export function getSpeed(): Speed {
  return speed;
}

export function setSpeed(next: Speed): void {
  sync();
  speed = next;
}

/** Monotonic game time, on the `performance.now()` scale (battle runner). */
export function gamePerfNow(): number {
  return sync() + skew;
}

/** Game time as an epoch timestamp, on the `Date.now()` scale (chest timers). */
export function gameDateNow(): number {
  sync();
  return Date.now() + skew;
}
