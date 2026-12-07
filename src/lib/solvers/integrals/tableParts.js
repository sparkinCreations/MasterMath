// By parts with a dv that is a derivative from the table: a linear factor
// times sec², csc², sec·tan or csc·cot of a linear angle.
//   ∫x·sec²(x) dx:  u = x, dv = sec²(x) dx, du = dx, v = tan(x)
//                   = x·tan(x) − ∫tan(x) dx = x·tan(x) + ln|cos(x)|.
// The general engine (byPartsSolver.js) could not do these: Algebrite has no
// sec, and reads sec²(x) as 1/cos²(x), which it cannot integrate, so the
// integral was refused (December 2026). Only a linear u closes: a second
// round would need ∫x·tan(x) dx, which is not elementary. Exact fractions;
// checked by differentiating.

import { math, beautify, mark, lnify, linearCoefficients } from '../solverUtils.js';
import { derivativeMatchesNumerically } from '../substitutionSolver.js';
import { readPolynomial } from '../polynomialRoots.js';
import { constantOf, factorsOf, unwrap, ex, toF, coefShown, coefRaw } from './linearPower.js';

// dv → v = sign·g(θ), and ∫g(θ) dθ = logSign·ln|inside(θ)| with the reason a
// course gives for it.
const TABLE = {
  'sec^2': { g: 'tan', sign: 1, logSign: -1, inside: (t) => `cos(${t})`, dv: (t) => `sec²(${t})`, why: (t) => `write ${mark(`tan(${t})`)} as ${mark(`sin(${t})/cos(${t})`)}: the top is minus the derivative of the bottom` },
  'csc^2': { g: 'cot', sign: -1, logSign: 1, inside: (t) => `sin(${t})`, dv: (t) => `csc²(${t})`, why: (t) => `write ${mark(`cot(${t})`)} as ${mark(`cos(${t})/sin(${t})`)}: the top is the derivative of the bottom` },
  'sec^1,tan^1': { g: 'sec', sign: 1, logSign: 1, inside: (t) => `sec(${t})+tan(${t})`, dv: (t) => `sec(${t})·tan(${t})`, why: (t) => `multiply by ${mark(`(sec(${t}) + tan(${t}))/(sec(${t}) + tan(${t}))`)}: the top is then the derivative of the bottom` },
  'cot^1,csc^1': { g: 'csc', sign: -1, logSign: 1, inside: (t) => `csc(${t})-cot(${t})`, dv: (t) => `csc(${t})·cot(${t})`, why: (t) => `multiply by ${mark(`(csc(${t}) − cot(${t}))/(csc(${t}) − cot(${t}))`)}: the top is then the derivative of the bottom` },
};
const TRIG = new Set(['sec', 'csc', 'tan', 'cot', 'sin', 'cos']);

// { fn, arg, power } for sec(θ), sec(θ)^2 and the like, else null.
function trigFactor(node) {
  const n = unwrap(node);
  if (n.type === 'FunctionNode' && n.args.length === 1 && TRIG.has(n.fn.name)) return { fn: n.fn.name, arg: n.args[0], power: 1 };
  if (n.type === 'OperatorNode' && n.op === '^') {
    const inner = trigFactor(n.args[0]);
    const e = unwrap(n.args[1]);
    if (inner && inner.power === 1 && e.type === 'ConstantNode' && Number(e.value) === 2) return { ...inner, power: 2 };
  }
  return null;
}

const signed = (F, body, first) => `${F.s < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ')}${coefShown(F)}${body}`;
const signedRaw = (F, body, first) => `${F.s < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + ')}${coefRaw(F)}${body}`;

export function integrateByPartsWithTableDerivative(term, variable) {
  const v = variable;
  let tree;
  try { tree = math.parse(term); } catch { return null; }
  const { list, sign } = factorsOf(tree, false, { list: [], sign: 1 });
  let K = ex().fraction(sign);
  const polys = [];
  const trig = [];
  for (const { node, inDen } of list) {
    const c = constantOf(node, v);
    if (c !== null) {
      const f = toF(c);
      if (!f || f.equals(0)) return null;
      K = inDen ? K.div(f) : K.mul(f);
      continue;
    }
    const t = trigFactor(node);
    if (t) {
      // 1/cos²(θ) is sec²(θ), 1/sin²(θ) is csc²(θ); nothing else from below.
      if (inDen) {
        if (t.power !== 2 || (t.fn !== 'cos' && t.fn !== 'sin')) return null;
        trig.push({ ...t, fn: t.fn === 'cos' ? 'sec' : 'csc' });
      } else {
        trig.push(t);
      }
      continue;
    }
    if (inDen) return null;
    polys.push(node.toString({ implicit: 'show' }));
  }
  if (polys.length === 0 || trig.length === 0) return null;
  const entry = TABLE[trig.map((t) => `${t.fn}^${t.power}`).sort().join(',')];
  if (!entry) return null;
  const text = (node) => node.toString({ implicit: 'show' }).replace(/\s+/g, '');
  const argRaw = text(trig[0].arg);
  if (trig.some((t) => text(t.arg) !== argRaw)) return null;
  const lin = linearCoefficients(argRaw, v);
  const a = lin && lin.k !== 0 ? toF(lin.k) : null;
  if (!a) return null;
  let P;
  try { P = readPolynomial(polys.map((t) => `(${t})`).join('*'), v); } catch { return null; }
  if (!P || P.tooHigh || P.degree !== 1) return null;
  // Constants ride along with u, as in the general engine.
  const [q0, p1] = P.coefficients.map((c) => ex().fraction(c.toFraction()).mul(K));

  const A = beautify(argRaw).replace(/\s*\/\s*/g, '/');
  const frac = (F) => F.toFraction().replace(/^-/, '−');
  const p1Abs = p1.abs();
  // u as it was typed, (1 − x), when it is one factor with no constant beside it.
  const typed = polys.length === 1 && K.equals(1) ? polys[0] : null;
  const uRaw = typed || `${p1.s < 0 ? '-' : ''}${p1Abs.equals(1) ? '' : `${p1Abs.toFraction()}*`}${v}${q0.equals(0) ? '' : ` ${q0.s < 0 ? '-' : '+'} ${q0.abs().toFraction()}`}`;
  const uShown = beautify(uRaw);
  // u·v: a single term gives its coefficient to the front, −3/2·x·csc(2x);
  // a sum stays in its bracket, 1/3·(2x + 1)·tan(3x).
  const single = q0.equals(0);
  const uFactor = single ? v : `(${uShown})`;
  const uFactorRaw = single ? v : `(${uRaw})`;

  // v = c1·g(θ) with c1 = sign/a; ∫v du = p·c1·logSign/a·ln|inside|.
  const c1 = ex().fraction(entry.sign).div(a);
  const cUV = single ? c1.mul(p1) : c1;
  const cLog = p1.mul(c1).mul(entry.logSign).div(a);
  const cRest = p1.mul(c1); // ∫v du = ∫cRest·g(θ) dx
  const g = `${entry.g}(${A})`;
  const gRaw = `${entry.g}(${argRaw})`;
  const logRaw = `log(${entry.inside(argRaw)})`;
  const logShown = lnify(logRaw);

  const antiderivative = `${signedRaw(cUV, `${uFactorRaw}*${gRaw}`, true)}${signedRaw(cLog.neg(), logRaw, false)}`;
  if (!derivativeMatchesNumerically(antiderivative, term, v)) return null;

  const vShown = signed(c1, g, true);
  const uv = signed(cUV, `${uFactor}·${g}`, true);
  const rest = signed(cRest, g, true);
  const restDone = signed(cLog, logShown, true);
  const collected = `${uv}${signed(cLog.neg(), logShown, false)}`;
  const dvShown = entry.dv(A);
  const duShown = p1.equals(1) ? `d${v}` : p1.equals(-1) ? `−d${v}` : `${frac(p1)} d${v}`;
  const tableLine = `∫${g} d${v} = ${signed(ex().fraction(entry.logSign).div(a), logShown, true)}`;
  const plain = cRest.equals(1);
  return {
    antiderivative,
    steps: [
      `Apply integration by parts (${mark('∫u dv = uv − ∫v du')}):`,
      `Choose the parts: ${mark(`u = ${uShown}`)}, ${mark(`dv = ${dvShown} d${v}`)}. ${mark(dvShown)} is a derivative from the table, so ${mark('dv')} integrates at once, and ${mark('u')} becomes a constant when it is differentiated.`,
      `Differentiate ${mark('u')} and integrate ${mark('dv')}: ${mark(`du = ${duShown}`)}, ${mark(`v = ${vShown}`)}`,
      `This gives: ${mark(`∫${beautify(term)} d${v} = ${uv} − ∫(${rest}) d${v}`)}`,
      `The remaining integral is a logarithm: ${mark(tableLine)} (${entry.why(A)})${plain ? '' : `, so ${mark(`∫(${rest}) d${v} = ${restDone}`)}`}.`,
      `Collect the pieces: ${mark(collected)}`,
    ],
  };
}
