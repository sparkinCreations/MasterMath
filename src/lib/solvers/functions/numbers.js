// Numbers as the function analysis shows them.
//
// formatNumber rounds to the decimal setting, so a small value that is not 0
// was shown as "0": x² + 10^-10 had its vertex at (0, 0) and the range
// y ≥ 0, beside "no x-intercepts" (1.79.2). A value that is really there —
// above the rounding of a double — is shown by its size instead,
// 1 × 10^-10. Whether a point is on the axis is a claim; it is not made by
// rounding.

import { formatNumber as rounded } from '../solverUtils.js';
import { scientific } from '../arithmetic/exactNumbers.js';

// Below this a computed value is taken for the rounding of the calculation
// that produced it (sin(π) is 1.2 × 10^-16). It is a floor, not a proof: a
// typed constant below it (x² + 10^-13) is still shown as 0. Listed in
// docs/future-work/ROADMAP-2026-10.md; exact arithmetic on the typed
// polynomial would remove it there.
const ROUNDING = 1e-12;

export function formatNumber(value, decimals) {
  const text = rounded(value, decimals);
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(n) && n !== 0 && Number(text) === 0 && Math.abs(n) >= ROUNDING) return scientific(n);
  return text;
}

// Display text is for reading. A number handed back to a calculation
// (Algebrite, mathjs) is written for it: "1 × 10^-10" in a simplify() came
// back as the engine's error text, inside the range (1.79.2).
export function forEngine(text) {
  const m = String(text).match(/^(-?[\d.]+) × 10\^(-?\d+)$/);
  return m ? `(${m[1]}*10^(${m[2]}))` : String(text);
}

// A height computed at an exact x, as the quarter it is only when it is
// that quarter to the precision of the calculation. The looser snap() is
// for values located numerically; used on a height, it moved 10^-10 to 0.
export function snapHeight(y) {
  for (const q of [1, 2, 4]) {
    const r = Math.round(y * q) / q;
    // Rounding at most: 10^-12, or a few units in the last place of a
    // large value (never a quarter of it: 10^12 + 1/4 stays).
    if (Math.abs(y - r) < Math.max(ROUNDING, 8 * Number.EPSILON * Math.abs(y))) return r;
  }
  return y;
}
