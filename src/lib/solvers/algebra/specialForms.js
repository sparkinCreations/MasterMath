// Absolute-value equations (split into cases) and radical equations (the
// radical isolated, both sides raised, extraneous roots rejected).

import { matchingParen } from '../../mathParser.js';
import {
  math,
  loadAlgebrite,
  isAlgebriteFailure,
  beautify,
  formatNumber,
  gcd,
  hasVariable,
  mark,
  absBars,
  decimalsAsFractions,
  linearCoefficients,
} from '../solverUtils.js';
import { satisfiesEquation, parseRootsList, prettyRadicals } from './rootsFormat.js';
import { numericText, asNumber } from './radicals.js';
import { solveWithAlgebriteRoots } from './polynomial.js';

// |g(x)| = c, possibly as k·|g(x)| + b = c (or with the sides swapped).
// c < 0: no real solution; c = 0: solve g = 0; c > 0: solve g = c and
// g = −c. A linear g is solved by hand in exact arithmetic; anything else
// takes the exact-roots path per case. Every candidate is substituted into
// the ORIGINAL equation before it is listed. Returns null when the equation
// is not of this shape.
export async function solveAbsoluteValueEquation(equation, variable) {
  const v = variable;
  const [lhsRaw, rhsRaw] = equation.split('=').map((t) => decimalsAsFractions(t).replace(/\s+/g, ''));
  if (!lhsRaw || rhsRaw === undefined) return null;
  const isConst = (t) => t !== '' && !/[a-z]/i.test(t.replace(/\b(?:pi|sqrt|e)\b/gi, ''));
  const parseSide = (side) => {
    const m = side.match(/^(-?(?:\d+(?:\.\d+)?|\d+\/\d+)\*)?abs\(/i);
    if (!m) return null;
    const open = side.indexOf('(');
    const close = matchingParen(side, open);
    if (close < 0) return null;
    const g = side.slice(open + 1, close);
    const rest = side.slice(close + 1);
    const b = rest.match(/^([+-](?:\d+(?:\.\d+)?|\d+\/\d+))?$/);
    if (!b) return null;
    if (!hasVariable(g, v)) return null;
    return { k: m[1] ? m[1].slice(0, -1) : '1', g, b: b[1] || '0' };
  };
  // |A| = |B|: A = B or A = −B, both sides already never negative (1.75.0).
  const whole = (side) => {
    const m = side.match(/^abs\(/i);
    if (!m) return null;
    const close = matchingParen(side, 3);
    return close === side.length - 1 ? side.slice(4, -1) : null;
  };
  const [wl, wr] = [whole(lhsRaw), whole(rhsRaw)];
  if (wl && wr && (hasVariable(wl, v) || hasVariable(wr, v))) {
    const A = wl;
    const B = wr;
    const shownA = beautify(A);
    const shownB = beautify(B);
    const steps = [
      `This is ${mark(`|${shownA}| = |${shownB}|`)}: two absolute values are equal exactly when the insides are equal or opposite, so ${mark(`${shownA} = ${shownB}`)} or ${mark(`${shownA} = −(${shownB})`)}.`,
    ];
    const roots = [];
    for (const [label, eq] of [['Case 1', `${A} = ${B}`], ['Case 2', `${A} = -(${B})`]]) {
      const solved = await solveWithAlgebriteRoots(eq, v);
      steps.push(`${label}: ${mark(label === 'Case 1' ? `${shownA} = ${shownB}` : `${shownA} = −(${shownB})`)}`);
      if (!solved) {
        // Linear with the x terms cancelling: a false statement, or every x.
        const L = Number(math.evaluate(`(${A}) - (${label === 'Case 1' ? B : `-(${B})`})`, { [v]: 0.37 }));
        const L2 = Number(math.evaluate(`(${A}) - (${label === 'Case 1' ? B : `-(${B})`})`, { [v]: 1.91 }));
        if (Math.abs(L) < 1e-12 && Math.abs(L2) < 1e-12) return null; // true for every x: not worked here
        steps.push(`  This case has no solution.`);
        continue;
      }
      for (const st of solved.steps) steps.push(`  ${st}`);
      const forms = String(solved.answer || '').split(/\s+or\s+/).map((t) => t.replace(new RegExp(`^\\s*${v}\\s*=\\s*`), '').replace(/\s*\((?:repeated root, )?multiplicity \d+\)/, '').trim());
      for (const r of solved.solutions) {
        if (!Number.isFinite(r) || roots.some((q) => Math.abs(q.value - r) < 1e-9)) continue;
        const form = forms.find((f) => { try { return Math.abs(Number(math.evaluate(f.replace(/√\(/g, 'sqrt(').replace(/√(\d+)/g, 'sqrt($1)'))) - r) < 1e-9; } catch { return false; } });
        if (!form || /≈/.test(form)) return null;
        roots.push({ form, value: r });
      }
    }
    if (!roots.every((r) => satisfiesEquation(equation, v, r.value))) return null;
    roots.sort((p, q) => p.value - q.value);
    const shown = roots.map((r) => `${v} = ${beautify(r.form)}`);
    steps.push(shown.length ? `Solution: ${shown.map((t) => mark(t)).join(' or ')}` : 'No real solution.');
    return { steps, answer: shown.length ? shown.join('  or  ') : 'No real solution', solutions: roots.map((r) => r.value) };
  }

  let abs = parseSide(lhsRaw);
  let other = rhsRaw;
  if (!abs) {
    abs = parseSide(rhsRaw);
    other = lhsRaw;
  }
  if (!abs) return null;
  // |g| = S with the variable in S too (|2x − 3| = x + 1): two cases, and a
  // root is kept only where S ≥ 0. It fell to the numeric scan, which gave
  // x ≈ 0.6667 for 2/3 with no cases shown (1.73.3).
  if (!isConst(other)) return solveAbsoluteEqualsExpression(equation, abs, other, v);
  const Algebrite = await loadAlgebrite();
  const exactOf = (code) => {
    try {
      const out = String(Algebrite.run(`simplify(${code})`)).trim();
      return isAlgebriteFailure(out) ? null : out;
    } catch { return null; }
  };
  const kNum = Number(math.evaluate(abs.k));
  if (!Number.isFinite(kNum) || kNum === 0) return null;
  const cRaw = exactOf(`((${other}) - (${abs.b}))/(${abs.k})`);
  if (cRaw === null) return null;
  const c = Number(math.evaluate(cRaw));
  if (!Number.isFinite(c)) return null;
  const gShown = beautify(abs.g);
  const shownC = beautify(cRaw);
  const bars = (t) => absBars(beautify(t)).replace(/\s*=\s*/, ' = ');
  const steps = [`This is an absolute-value equation: ${mark(bars(equation))}.`];
  if (abs.k !== '1' || abs.b !== '0') {
    steps.push(`First isolate the absolute value${abs.b !== '0' ? `: move the constant ${mark(beautify(abs.b))} across` : ''}${abs.k !== '1' ? `${abs.b !== '0' ? ' and' : ':'} divide by ${mark(beautify(abs.k))}` : ''}: ${mark(`|${gShown}| = ${shownC}`)}.`);
  }

  if (c < 0) {
    steps.push(`An absolute value is never negative — ${mark(`|${gShown}| ≥ 0`)} for every ${mark(v)} — so it can never equal ${mark(shownC)}.`);
    steps.push('No real solution.');
    return { steps, answer: 'No real solution — an absolute value is never negative', solutions: [] };
  }

  // Solve one case g = value, by hand when g is linear.
  const solveCase = async (value, label) => {
    const a = exactOf(`coeff(${abs.g}, ${v}, 1)`);
    const b0 = exactOf(`coeff(${abs.g}, ${v}, 0)`);
    const degree = exactOf(`deg(${abs.g}, ${v})`);
    const lines = [];
    // Algebrite's deg() calls ln(x) degree 1 in x: the coefficients must be
    // numbers that give a number back (|ln(x)| = 1 crashed here).
    const moved = degree === '1' && a && b0 ? exactOf(`(${value}) - (${b0})`) : null;
    const x = moved ? exactOf(`((${value}) - (${b0}))/(${a})`) : null;
    if (x && linearCoefficients(abs.g, v) && !hasVariable(a, v) && !hasVariable(b0, v)) {
      const aNum = Number(math.evaluate(a));
      // √2, not Algebrite's 2^(1/2), in the working and in the answer.
      const show = (t) => prettyRadicals(beautify(t));
      lines.push(`${label}: ${mark(`${gShown} = ${beautify(value)}`)}`);
      if (b0 !== '0') lines.push(`  ${b0.startsWith('-') ? 'Add' : 'Subtract'} ${mark(show(b0.replace(/^-/, '')))} ${b0.startsWith('-') ? 'to' : 'from'} both sides: ${mark(`${beautify(`${a === '1' ? '' : a === '-1' ? '-' : `${a}*`}${v}`)} = ${show(moved)}`)}`);
      if (aNum !== 1) lines.push(`  Divide both sides by ${mark(show(a))}: ${mark(`${v} = ${show(x)}`)}`);
      else if (b0 === '0') lines.push(`  So ${mark(`${v} = ${show(x)}`)}`);
      return { lines, roots: [Number(math.evaluate(x))], exact: { [Number(math.evaluate(x))]: x } };
    }
    const viaRoots = await solveWithAlgebriteRoots(`${abs.g} = ${value}`, v);
    if (!viaRoots) return null;
    lines.push(`${label}: ${mark(`${gShown} = ${beautify(value)}`)}`);
    for (const st of viaRoots.steps) lines.push(`  ${st}`);
    if (!viaRoots.solutions.some(Number.isFinite)) lines.push('  This case gives no real solution, so it contributes nothing.');
    return { lines, roots: viaRoots.solutions, exact: {} };
  };

  const cases = c === 0
    ? [{ value: '0', label: 'Since |g| = 0 only when g = 0, solve' }]
    : [{ value: cRaw, label: 'Case 1 (the inside is positive)' }, { value: exactOf(`-(${cRaw})`) || `-(${cRaw})`, label: 'Case 2 (the inside is negative)' }];
  if (c === 0) steps.push(`${mark(`|${gShown}| = 0`)} only when the expression inside is ${mark('0')}.`);
  else steps.push(`${mark(`|${gShown}| = ${shownC}`)} means the expression inside is either ${mark(shownC)} or ${mark(`−${shownC}`)}, so there are two cases to solve.`);

  const solutions = [];
  const exactOfRoot = {};
  for (const cs of cases) {
    const solved = await solveCase(cs.value, cs.label);
    if (!solved) return null;
    steps.push(...solved.lines);
    Object.assign(exactOfRoot, solved.exact);
    for (const r of solved.roots) if (Number.isFinite(r) && !solutions.some((x) => Math.abs(x - r) < 1e-9)) solutions.push(r);
  }
  const verified = solutions.filter((x) => satisfiesEquation(equation, v, x));
  if (verified.length !== solutions.length) return null; // never list an unverified candidate
  verified.sort((p, q) => p - q);
  const shownRoots = verified.map((x) => `${v} = ${exactOfRoot[x] ? prettyRadicals(beautify(exactOfRoot[x])) : formatNumber(x)}`);
  steps.push(verified.length ? `Solution: ${shownRoots.join('  or  ')}` : 'No real solution.');
  return { steps, answer: verified.length ? shownRoots.join('  or  ') : 'No real solution', solutions: verified };
}

// k·|g| + b = R, R in the variable: |g| = S with S = (R − b)/k, then g = S or
// g = −S. Each case is solved exactly (by hand when linear), and a candidate
// where S < 0 is rejected, with the reason, before the check in the original.
async function solveAbsoluteEqualsExpression(equation, abs, other, v) {
  if (/abs\(/i.test(other) || /[a-z]{2,}/i.test(other.replace(/\b(?:pi|sqrt)\b/gi, ''))) return null;
  const Algebrite = await loadAlgebrite();
  const run = (code) => {
    try {
      const out = String(Algebrite.run(code)).trim();
      return isAlgebriteFailure(out) || /nil|stop/i.test(out) ? null : out;
    } catch { return null; }
  };
  const kNum = Number(math.evaluate(abs.k));
  if (!Number.isFinite(kNum) || kNum === 0) return null;
  const S = run(`simplify(((${other}) - (${abs.b}))/(${abs.k}))`);
  if (!S) return null;
  const degS = Number(run(`deg(${S}, ${v})`));
  const degG = Number(run(`deg(${abs.g}, ${v})`));
  if (!(degS >= 0 && degS <= 2 && degG >= 1 && degG <= 2)) return null;
  const hasV = new RegExp(`(?<![a-z])${v}(?![a-z])`, 'g');
  const at = (expr, x) => Number(math.evaluate(String(expr).replace(hasV, `(${x})`)));
  const wrap = (t) => (/[+-]/.test(String(t).replace(/^-/, '')) ? `(${t})` : String(t));
  // S as typed when nothing was moved; else expanded over one denominator,
  // (x + 3)/2 rather than 1/2*(x + 3) or 2(x + 2).
  const show = (expr) => {
    const num = run(`expand(numerator(${expr}))`);
    const den = run(`denominator(${expr})`);
    if (!num || !den) return beautify(expr);
    return den === '1' ? beautify(num) : `${wrap(beautify(num))}/${beautify(den)}`;
  };
  const gShown = beautify(abs.g);
  const sShown = abs.k === '1' && abs.b === '0' ? beautify(other) : show(S);
  const bars = (t) => absBars(beautify(t)).replace(/\s*=\s*/, ' = ');
  const steps = [`This is an absolute-value equation: ${mark(bars(equation))}.`];
  if (abs.k !== '1' || abs.b !== '0') steps.push(`First isolate the absolute value: ${mark(`|${gShown}| = ${sShown}`)}.`);
  // −S as a textbook writes it: −(x + 1), but x for S = −x.
  const negShown = /^-[^+-]*$/.test(sShown.replace(/\s+/g, '')) ? sShown.replace(/^-\s*/, '') : `−${wrap(sShown)}`;
  steps.push(`${mark(`|${gShown}| = ${sShown}`)} means ${mark(`${gShown} = ${sShown}`)} or ${mark(`${gShown} = ${negShown}`)}. An absolute value is never negative, so a solution also needs ${mark(`${sShown} ≥ 0`)}.`);

  // Where S ≥ 0, for a linear S: the set an identity case contributes.
  const sNonnegative = () => {
    if (run(`deg(${S}, ${v})`) !== '1') return null;
    const a = Number(math.evaluate(run(`coeff(${S}, ${v}, 1)`)));
    const root = run(`simplify(-(${run(`coeff(${S}, ${v}, 0)`)})/(${run(`coeff(${S}, ${v}, 1)`)}))`);
    if (!Number.isFinite(a) || !root) return null;
    return { op: a > 0 ? '≥' : '≤', root, value: Number(math.evaluate(root)) };
  };

  const candidates = [];
  let interval = null;
  for (const [label, rhs, rhsShown] of [['Case 1', S, sShown], ['Case 2', run(`expand(-(${S}))`) || `-(${S})`, negShown]]) {
    const diff = run(`expand((${abs.g}) - (${rhs}))`);
    if (diff === null) return null;
    const degree = run(`deg(${diff}, ${v})`);
    if (degree === '1') {
      // Whole-number coefficients: (x + 3)/2 cases are multiplied through.
      let A = run(`coeff(${diff}, ${v}, 1)`);
      let B = run(`coeff(${diff}, ${v}, 0)`);
      if (!A || B === null) return null;
      const dens = [A, B].map((t) => Number(run(`denominator(${t})`) || 1));
      const L = dens.reduce((m, d) => (m * d) / gcd(m, d), 1);
      if (L > 1) { A = run(`${L}*(${A})`); B = run(`${L}*(${B})`); }
      const x = run(`simplify(-(${B})/(${A}))`);
      if (!x) return null;
      const lhs = beautify(`${A === '1' ? '' : A === '-1' ? '-' : `${A}*`}${v}`);
      const rhsNum = beautify(run(`simplify(-(${B}))`));
      const collect = `${L > 1 ? `Multiply by ${mark(String(L))} and collect` : 'Collect'} the ${mark(v)} terms`;
      steps.push(`${label}: ${mark(`${gShown} = ${rhsShown}`)}`);
      steps.push(`  ${collect}: ${mark(`${lhs} = ${rhsNum}`)}${lhs === v ? '.' : `, so ${mark(`${v} = ${beautify(x)}`)}.`}`);
      candidates.push({ x, value: Number(math.evaluate(x)) });
    } else if (degree === '0') {
      if (run(`simplify(${diff})`) !== '0') {
        steps.push(`${label}: ${mark(`${gShown} = ${rhsShown}`)}`);
        steps.push(`  This case has no solution: the ${mark(v)} terms cancel and a false statement is left.`);
        continue;
      }
      // An identity (|x| = x): every x where S ≥ 0.
      const set = sNonnegative();
      if (!set) return null;
      steps.push(`${label}: ${mark(`${gShown} = ${rhsShown}`)}`);
      steps.push(`  This holds for every ${mark(v)}, so every ${mark(v)} with ${mark(`${sShown} ≥ 0`)} is a solution: ${mark(`${v} ${set.op} ${beautify(set.root)}`)}.`);
      interval = set;
    } else {
      const viaRoots = await solveWithAlgebriteRoots(`${abs.g} = ${rhs}`, v);
      if (!viaRoots) return null;
      steps.push(`${label}: ${mark(`${gShown} = ${rhsShown}`)}`);
      for (const st of viaRoots.steps) steps.push(`  ${st}`);
      // Each root's exact form, read off the method's own answer.
      const forms = String(viaRoots.answer || '').split(/\s+or\s+/).map((t) => t.replace(new RegExp(`^\\s*${v}\\s*=\\s*`), '').replace(/\s*\((?:repeated root, )?multiplicity \d+\)/, '').trim());
      for (const r of viaRoots.solutions) {
        if (!Number.isFinite(r)) continue;
        const form = forms.find((f) => {
          try { return Math.abs(Number(math.evaluate(f.replace(/√\(/g, 'sqrt(').replace(/√(\d+)/g, 'sqrt($1)'))) - r) < 1e-9; } catch { return false; }
        });
        if (!form || /≈/.test(form)) return null; // an inexact root: leave to the other methods
        candidates.push({ x: form, value: r });
      }
    }
  }
  const kept = [];
  for (const c of candidates) {
    if (kept.some((k) => Math.abs(k.value - c.value) < 1e-9)) continue;
    const sAt = at(S, c.value);
    if (!(sAt >= -1e-12)) {
      steps.push(`Reject ${mark(`${v} = ${beautify(c.x)}`)}: there ${mark(`${sShown} = ${formatNumber(sAt)}`)}, which is negative, and an absolute value cannot equal a negative number.`);
      continue;
    }
    if (!satisfiesEquation(equation, v, c.value)) return null; // never list an unverified root
    if (interval && (interval.op === '≥' ? c.value >= interval.value - 1e-12 : c.value <= interval.value + 1e-12)) continue; // already in the interval
    kept.push(c);
  }
  kept.sort((p, q) => p.value - q.value);
  if (interval) {
    // Check the set at its end and one point inside.
    const inside = interval.op === '≥' ? interval.value + 1.5 : interval.value - 1.5;
    if (!satisfiesEquation(equation, v, interval.value) || !satisfiesEquation(equation, v, inside)) return null;
  }
  const exactAbs = (c) => {
    const out = run(`simplify(abs(${String(abs.g).replace(hasV, `(${c.x.replace(/√/g, 'sqrt')})`)}))`);
    return out ? beautify(out) : formatNumber(Math.abs(at(abs.g, c.value)));
  };
  const shown = [...(interval ? [`${v} ${interval.op} ${beautify(interval.root)}`] : []), ...kept.map((c) => `${v} = ${beautify(c.x)}`)];
  if (kept.length) steps.push(`Check in the original: ${kept.map((c) => `${mark(`${v} = ${beautify(c.x)}`)} gives ${mark(exactAbs(c))} on both sides`).join('; ')} ✓`);
  steps.push(shown.length ? `Solution: ${shown.map((t) => mark(t)).join(' or ')}` : 'No real solution.');
  return { steps, answer: shown.length ? shown.join('  or  ') : 'No real solution', solutions: kept.map((c) => c.value), method: 'absolute-value-expression' };
}

// sqrt(R) = S: isolate the radical, state the domain (R ≥ 0, and S ≥ 0
// because a square root is never negative), square both sides, solve the
// polynomial, and check every candidate in the original — squaring can
// manufacture a solution of sqrt(R) = −S. Only one square root, whose
// argument contains the variable, is handled; anything else returns null.
export async function solveViaRadicalIsolation(equation, variable) {
  const v = variable;
  const [lhs, rhs] = equation.split('=');
  if (rhs === undefined || !lhs.trim() || !rhs.trim()) return null;
  const zero = `(${lhs.trim()}) - (${rhs.trim()})`;
  const hasVar = new RegExp(`(?<![a-z])${v}(?![a-z])`);
  const re = /(?<![a-z])sqrt\s*\(/gi;
  const radicals = [];
  let m;
  while ((m = re.exec(zero)) !== null) {
    const open = m.index + m[0].length - 1;
    const close = matchingParen(zero, open);
    if (close === -1) return null;
    radicals.push({ start: m.index, end: close + 1, arg: zero.slice(open + 1, close).trim() });
    re.lastIndex = close + 1;
  }
  if (radicals.length !== 1 || !hasVar.test(radicals[0].arg)) return null;
  const R = radicals[0].arg;
  const inS = `${zero.slice(0, radicals[0].start)}s${zero.slice(radicals[0].end)}`;
  if (/\^\s*\(\s*1\s*\/\s*2\s*\)|\b(?:sin|cos|tan|ln|log|abs|exp|sqrt)\b/i.test(inS)) return null;
  if (/[a-wyz]{2,}/i.test(R.replace(new RegExp(v, 'g'), ''))) return null; // functions inside the radicand
  try {
    const Algebrite = await loadAlgebrite();
    const k = String(Algebrite.run(`coeff(${inS}, s, 1)`)).trim();
    if (!numericText(k) || asNumber(k) === 0) return null;
    const rest = String(Algebrite.run(`subst(0, s, ${inS})`)).trim();
    if (/\bs\b|stop|error|nil/i.test(rest)) return null;
    if (String(Algebrite.run(`simplify((${inS}) - ((${k})*s + (${rest})))`)).trim() !== '0') return null;
    const S = String(Algebrite.run(`simplify(-(${rest})/(${k}))`)).trim();
    // A constant right side: negative means no solution at all, before any
    // squaring; non-negative needs no sign check of its own.
    const constantS = !hasVar.test(S) ? asNumber(S) : NaN;
    if (Number.isFinite(constantS) && constantS < 0) {
      return {
        steps: [
          `Isolate the radical: ${mark(`${beautify(zero)} = 0`)} rearranges to ${mark(`√(${beautify(R)}) = ${beautify(S)}`)}.`,
          `A square root is never negative, so √(${beautify(R)}) = ${beautify(S)} has no solution. (Squaring both sides would give ${beautify(R)} = ${formatNumber(constantS * constantS)}, but that candidate solves √(${beautify(R)}) = ${formatNumber(-constantS)}, not the original equation.)`,
          'Solution: No solution (a square root cannot equal a negative number)',
        ],
        answer: 'No solution (a square root cannot equal a negative number)',
        solutions: [],
      };
    }
    const squared = String(Algebrite.run(`expand((${S})^2)`)).trim();
    const poly = `(${R}) - (${squared})`;
    const rootsRaw = String(Algebrite.roots(poly, v)).trim();
    if (!rootsRaw || /stop|error|nil/i.test(rootsRaw) || /\(-.*\)\^\(1\/\d+\)/.test(rootsRaw)) return null;
    const candidates = parseRootsList(rootsRaw);
    if (candidates.length === 0) return null;

    const steps = [
      `Isolate the radical: ${mark(`${beautify(zero)} = 0`)} rearranges to ${mark(`√(${beautify(R)}) = ${beautify(S)}`)}.`,
      Number.isFinite(constantS)
        ? `Domain: the radicand must be non-negative, so ${mark(`${beautify(R)} ≥ 0`)}. Any candidate breaking this is extraneous.`
        : `Domain: the radicand must be non-negative, so ${mark(`${beautify(R)} ≥ 0`)}; and a square root is never negative, so the other side must also satisfy ${mark(`${beautify(S)} ≥ 0`)}. Any candidate breaking either is extraneous.`,
      `Square both sides: ${mark(`${beautify(R)} = (${beautify(S)})² = ${beautify(squared)}`)}.`,
      `Solve the polynomial equation ${mark(`${beautify(poly)} = 0`)}: ${mark(candidates.map((c) => `${v} = ${prettyRadicals(c.display)}`).join(' or '))}.`,
    ];
    const kept = [];
    const checks = [];
    for (const c of candidates) {
      const show = prettyRadicals(c.display);
      if (!Number.isFinite(c.numeric)) { checks.push(`${mark(`${v} = ${show}`)} is not real — rejected`); continue; }
      const rVal = asNumber(R.replace(new RegExp(`(?<![a-z])${v}(?![a-z])`, 'g'), `(${c.numeric})`));
      const sVal = asNumber(S.replace(new RegExp(`(?<![a-z])${v}(?![a-z])`, 'g'), `(${c.numeric})`));
      if (!(rVal >= -1e-9)) { checks.push(`${mark(`${v} = ${show}`)}: ${mark(`${beautify(R)} = ${formatNumber(rVal)} < 0`)}, outside the domain — rejected`); continue; }
      if (!(sVal >= -1e-9)) { checks.push(`${mark(`${v} = ${show}`)}: the right side ${mark(`${beautify(S)} = ${formatNumber(sVal)}`)} is negative, but a square root cannot be — extraneous (it solves ${mark(`√(${beautify(R)}) = −(${beautify(S)})`)} instead) — rejected`); continue; }
      if (!satisfiesEquation(equation, v, c.numeric)) { checks.push(`${mark(`${v} = ${show}`)} does not balance the original equation — rejected`); continue; }
      checks.push(Number.isFinite(constantS)
        ? `${mark(`${v} = ${show}`)}: ${mark(`√(${formatNumber(rVal)}) = ${formatNumber(Math.sqrt(Math.max(rVal, 0)))}`)} — balances ✓`
        : `${mark(`${v} = ${show}`)}: ${mark(`√(${formatNumber(rVal)}) = ${formatNumber(Math.sqrt(Math.max(rVal, 0)))}`)} and ${mark(`${beautify(S)} = ${formatNumber(sVal)}`)} — balances ✓`);
      kept.push({ display: show, numeric: c.numeric });
    }
    steps.push(`Check each candidate in the original equation: ${checks.join('; ')}.`);
    const answer = kept.length > 0
      ? kept.map((c) => `${v} = ${c.display}`).join('  or  ')
      : 'No solution (every candidate is extraneous — introduced by squaring)';
    steps.push(`Solution: ${answer}`);
    return { steps, answer, solutions: kept.map((c) => c.numeric) };
  } catch {
    return null;
  }
}
