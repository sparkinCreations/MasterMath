// An odd polynomial times a power of a·x² + b: x³·√(x² + 1), x³/√(x² + 1),
// x⁵·√(1 − x²), x³·(x² + 1)⁵. One x goes with dx for du = 2a·x dx, and the
// even powers left over are written in u with x² = (u − b)/a, so every term
// is a single power of u:
//   ∫x³·√(x² + 1) dx = ∫½(u − 1)·u^(1/2) du = 1/5·(x² + 1)^(5/2) − 1/3·(x² + 1)^(3/2).
// This is how a course does it. Before December 2026 these went through
// x = tan θ and a triangle (a method for when no x is there to give du),
// x⁵·√(1 − x²) was refused, and x³·(x² + 1)⁵ was multiplied out to degree
// 14. Exact fractions throughout; checked by differentiating.
//
// A single x in front (x·√(x² + 1)) is the plain substitution in terms.js;
// a whole power below 3 is quicker multiplied out, and a whole power in a
// denominator is partial fractions: all three are left to those methods.

import { math, beautify, mark } from '../solverUtils.js';
import { readPolynomial } from '../polynomialRoots.js';
import {
  constantOf,
  readPower,
  factorsOf,
  fraction,
  ex,
  toF,
  powerSumInU,
  composeInU,
  sumShown,
} from './linearPower.js';

const MAX_DEGREE = 9;

// { a, b } for a base a·x² + b with a ≠ 0 and b ≠ 0, else null.
function quadraticInside(base, v) {
  let P;
  try { P = readPolynomial(base.toString({ implicit: 'show' }), v); } catch { return null; }
  if (!P || P.tooHigh || P.degree !== 2) return null;
  const [b, mid, a] = P.coefficients.map((c) => ex().fraction(c.toFraction()));
  if (!mid.equals(0) || b.equals(0) || a.equals(0)) return null;
  return { a, b };
}

export function integrateOddPolynomialTimesQuadraticPower(term, variable) {
  const v = variable;
  if (v === 'u') return null;
  let tree;
  try { tree = math.parse(term); } catch { return null; }
  const { list, sign } = factorsOf(tree, false, { list: [], sign: 1 });
  let K = ex().fraction(sign);
  const polys = [];
  let power = null;
  for (const { node, inDen } of list) {
    const c = constantOf(node, v);
    if (c !== null) {
      const f = toF(c);
      if (!f || f.equals(0)) return null;
      K = inDen ? K.div(f) : K.mul(f);
      continue;
    }
    const p = readPower(node, v);
    const r = p && fraction(p.r);
    const quad = p && r && quadraticInside(p.base, v);
    if (quad && (r.q > 1 || (!inDen && r.p >= 3))) {
      if (power) return null;
      const cf = toF(p.c);
      if (!cf) return null;
      K = inDen ? K.div(cf) : K.mul(cf);
      power = { base: p.base, r: ex().fraction(inDen ? -r.p : r.p, r.q), ...quad };
      continue;
    }
    if (inDen) return null;
    polys.push(node.toString({ implicit: 'show' }));
  }
  if (!power || polys.length === 0) return null;
  let P;
  try { P = readPolynomial(polys.map((t) => `(${t})`).join('*'), v); } catch { return null; }
  if (!P || P.tooHigh || P.degree < 3 || P.degree > MAX_DEGREE) return null;
  const pCoeffs = P.coefficients.map((c) => ex().fraction(c.toFraction()));
  // Odd: P(x) = x·Q(x²), so one x goes with dx and Q is a polynomial in x².
  if (pCoeffs.some((c, i) => i % 2 === 0 && !c.equals(0))) return null;
  const Q = pCoeffs.filter((_, i) => i % 2 === 1);
  const { a, b } = power;

  // Q((u − b)/a) as coefficients in u, and x dx = du/(2a).
  const q = composeInU(Q, b.neg().div(a), ex().fraction(1).div(a));
  const twoA = a.mul(2);
  const scale = K.div(twoA);
  const worked = powerSumInU({ q, scale, r: power.r, base: power.base, term, v });
  if (!worked) return null;
  const { integrand, integrated, antiderivative, shown, qShown, uPow } = worked;

  const B = beautify(power.base.toString());
  const minus = (t) => t.replace(/^-/, '−');
  // x² = (u − b)/a, as it is written by hand: u − 1, 4 − u, (u − 1)/2.
  const squareInU = (() => {
    const bAbs = b.abs().toFraction();
    const top = a.s > 0 ? `u ${b.s > 0 ? '−' : '+'} ${bAbs}` : `${minus(b.toFraction())} − u`;
    const den = a.abs();
    return den.equals(1) ? top : `(${top})/${den.toFraction()}`;
  })();
  // du = 2a·x dx: "du = 2x dx, so x dx = du/2"; "du = −2x dx, so x dx = −du/2".
  const whole = Number(twoA.d) === 1;
  const size = twoA.abs().toFraction();
  const duFactor = twoA.equals(1) ? '' : twoA.equals(-1) ? '−' : whole ? minus(twoA.toFraction()) : `(${minus(twoA.toFraction())})`;
  const inverse = ex().fraction(1).div(twoA);
  const xdx = twoA.equals(1) ? null
    : whole ? `${twoA.s < 0 ? '−' : ''}du${size === '1' ? '' : `/${size}`}`
      : `(${minus(inverse.toFraction())}) du`;
  const duText = `${mark(`du = ${duFactor}${v} d${v}`)}${xdx ? `, so ${mark(`${v} d${v} = ${xdx}`)}` : ''}`;
  // What is left of the polynomial once one x has gone with dx.
  const monomial = Q.filter((c) => !c.equals(0)).length === 1;
  const half = (P.degree - 1) / 2;
  const leftOver = !monomial
    ? `One ${mark(v)} from each term goes with ${mark(`d${v}`)}, and the even powers left over are written in ${mark('u')} with ${mark(`${v}^2 = ${squareInU}`)}`
    : half === 1
      ? `One ${mark(v)} of ${mark(`${v}^${P.degree}`)} goes with ${mark(`d${v}`)}, and the ${mark(`${v}^2`)} left over is written in ${mark('u')}: ${mark(`${v}^2 = ${squareInU}`)}`
      : `One ${mark(v)} of ${mark(`${v}^${P.degree}`)} goes with ${mark(`d${v}`)}, and the ${mark(`${v}^${P.degree - 1}`)} left over is written in ${mark('u')}: ${mark(`${v}^${P.degree - 1} = (${v}^2)^${half} = (${squareInU})^${half}`)}`;
  const root = Number(power.r.d) !== 1;
  const included = scale.equals(1) ? '' : ` (the factor ${mark(minus(inverse.toFraction()))} from ${mark(`${v} d${v}`)} included)`;
  return {
    antiderivative,
    shown,
    steps: [
      `Substitute for the inside of the ${root ? 'root' : 'power'}: let ${mark(`u = ${B}`)}. Then ${duText}. ${leftOver}.`,
      `Rewrite in ${mark('u')}: ${mark(`∫${beautify(term)} d${v} = ∫${qShown}·${uPow(power.r)} du`)}${included}.`,
      `Multiply out, so each term is a single power of ${mark('u')}: ${mark(`∫(${sumShown(integrand, uPow)}) du`)}.`,
      `Power rule on each term, ${mark('∫u^n du = u^(n+1)/(n + 1)')}: ${mark(sumShown(integrated, uPow))}.`,
      `Substitute back ${mark(`u = ${B}`)}: ${mark(shown)}.`,
      `Check by differentiating: ${mark(`d/d${v}[${shown}] = ${beautify(term)}`)} ✓`,
    ],
  };
}
