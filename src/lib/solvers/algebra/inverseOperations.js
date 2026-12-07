// The unknown appears once: undo what is done to it, one operation at a
// time, from the outside in (December 2026).
//   (e^x)^3 = 8        cube root, then ln:            x = ln(2)
//   e^(x^2) = 5        ln, then both square roots:    x = ±√(ln(5))
//   sqrt(ln(x)) = 2    square, then e to both sides:  x = e^4
//   1/abs(x - 1) = 3   reciprocal, then two cases:    x = 2/3 or x = 4/3
//   2^(x^2) = 16       16 = 2^4, so x^2 = 4:          x = ±2
// Each of these reached the numeric scan and came back as a decimal with
// "no step-by-step method"; this is the method a course teaches for them.
//
// Every step is an equivalence, so no root is added or lost: a layer is
// undone only where its inverse is valid (a square root or an absolute value
// is never negative, a power of a positive base is positive, an even power is
// never negative), and where it is not, that branch has no solution and the
// step says why. The values are exact (Algebrite, each one compared with the
// same operation done in floating point), and every root is substituted into
// the original equation before it is listed.
//
// Tried last before the numeric scan, so an equation another method already
// teaches (a polynomial, one exponential with a linear exponent, one
// logarithm) keeps its own walkthrough. Trigonometric functions are left to
// the trigonometry solver: undoing one gives a family of angles.

import { math, beautify, mark, loadAlgebrite, exactForm, formatNumber, decimalsAsFractions, absBars, realOddRoots } from '../solverUtils.js';

const MAX_LAYERS = 14;
const MAX_BRANCHES = 4;

const unwrap = (n) => (n.type === 'ParenthesisNode' ? unwrap(n.content) : n);
const holds = (n, v) => n.filter((x) => x.type === 'SymbolNode' && x.name === v).length > 0;
const compact = (n) => n.toString({ implicit: 'show' }).replace(/\s*([\^/*])\s*/g, '$1');
const isNatural = (n) => n.type === 'FunctionNode' && (n.fn.name === 'ln' || n.fn.name === 'log') && n.args.length === 1;

// An inside as it is shown: |x - 1|, √(ln(x)), ∛(x + 1).
const pretty = (n) => absBars(beautify(compact(unwrap(n))))
  .replace(/\bsqrt\(/g, '√(').replace(/√\(([a-z0-9]+)\)/gi, '√$1').replace(/\bcbrt\(/g, '∛(').replace(/∛\(([a-z0-9]+)\)/gi, '∛$1');

// An exact value as a textbook writes it.
function tidyValue(text) {
  // A root of a whole bracket, (1 + log(10)/log(3))^(1/2): the inside first.
  const outer = String(text).match(/^(-?)\((.+)\)\^\(1\/([23])\)$/);
  if (outer && balanced(outer[2])) return `${outer[1]}${outer[3] === '2' ? '√' : '∛'}(${tidyValue(outer[2])})`;
  let t = exactForm(text)
    .replace(/\(-(\d+(?:\/\d+)?) \+ ([^()]+(?:\([^()]*\))?[^()]*)\)/g, '($2 - $1)')
    .replace(/\(((?:[^()]|\([^()]*\))+)\)\^\(1\/2\)/g, '√($1)')
    .replace(/\(((?:[^()]|\([^()]*\))+)\)\^\(1\/3\)/g, '∛($1)')
    .replace(/(ln\([^()]*\))\^\(1\/2\)/g, '√($1)')
    .replace(/(ln\([^()]*\))\^\(1\/3\)/g, '∛($1)')
    .replace(/\/\((ln\([^()]*\)|√\d+|∛\d+)\)/g, '/$1')
    .replace(/√(\d+)\*√(\d+)/g, (_, a, b) => `√${Number(a) * Number(b)}`)
    .replace(/(?<![\w.])e\^\(1\/2\)/g, '√e')
    .replace(/(?<![\w.])e\^\(-(\d+)\)/g, (_, k) => (k === '1' ? '1/e' : `1/e^${k}`))
    // 1/3·√10 reads √10/3, 2/3·ln(5) reads 2ln(5)/3, a/b·(e − 1) reads
    // a(e − 1)/b: a fraction's "*" is never just dropped (1/2e reads 1/(2e)).
    .replace(/(?<![\w.^/])(\d+)\/(\d+)\*((?:ln\([^()]*\)|√\d+|√\([^()]*\)|∛\d+|∛\([^()]*\)|e(?:\^\d+)?(?![a-z^(])|π|\([^()]*\)))/g, (_, a, b, x) => `${a === '1' ? '' : a}${x}/${b}`)
    .replace(/(?<![\d/.])(\d+)\*(√|∛|e(?![a-z])|ln\(|π)/g, '$1$2');
  return t;
}

// Brackets that close only at the end: "a + (b)" yes, "a) + (b" no.
function balanced(text) {
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth += 1;
    else if (ch === ')') { depth -= 1; if (depth < 0) return false; }
  }
  return depth === 0;
}

const ROOT_NAME = { 2: 'square root', 3: 'cube root' };
const rootName = (n) => ROOT_NAME[n] || `${n}th root`;
const POWER_VERB = { 2: 'Square both sides', 3: 'Cube both sides' };

export async function solveByInverseOperations(equation, variable) {
  const v = variable;
  const [lhsRaw, rhsRaw, extra] = decimalsAsFractions(String(equation)).split('=');
  if (rhsRaw === undefined || extra !== undefined) return null;
  let L;
  let R;
  try { L = math.parse(lhsRaw); R = math.parse(rhsRaw); } catch { return null; }
  const count = (n) => n.filter((x) => x.type === 'SymbolNode' && x.name === v).length;
  if (count(L) + count(R) !== 1) return null;
  const [side, other] = count(L) === 1 ? [L, R] : [R, L];
  // Only numbers beside the unknown: a second letter is a constant, and that
  // path (undoOuter.js) states the conditions on it.
  const allowed = new Set([v, 'e', 'pi']);
  let plain = true;
  for (const tree of [L, R]) {
    tree.traverse((n) => {
      if (n.type === 'SymbolNode' && !allowed.has(n.name) && !(n.name in math)) plain = false;
    });
  }
  if (!plain) return null;

  const Algebrite = await loadAlgebrite();
  const run = (code) => {
    const out = String(Algebrite.run(code)).trim();
    if (!out || /stop|error|nil/i.test(out)) throw new Error('not evaluated');
    return out;
  };
  const numberOf = (text) => {
    const y = math.evaluate(realOddRoots(String(text)));
    if (typeof y !== 'number' || !Number.isFinite(y)) throw new Error('not real');
    return y;
  };
  const close = (a, b) => Math.abs(a - b) <= 1e-9 * (1 + Math.abs(a) + Math.abs(b));
  // An exact value: its Algebrite text and its number. `expected` is the
  // same operation done in floating point; a simplification that moved the
  // value is not used.
  const value = (code, expected = null, simplify = true) => {
    const text = simplify ? run(`simplify(${code})`) : code;
    const num = numberOf(text);
    if (expected !== null && !close(num, expected)) throw new Error('simplification changed the value');
    return { text, num };
  };
  const isZero = (x) => {
    if (x.text === '0') return true;
    if (Math.abs(x.num) < 1e-12) throw new Error('sign not decided');
    return false;
  };
  const rational = (x) => {
    const m = x.text.match(/^(-?\d+)(?:\/(\d+))?$/);
    return m ? { p: Number(m[1]), q: Number(m[2] || 1) } : null;
  };
  const CONSTANT_FUNCTIONS = new Set(['ln', 'log', 'sqrt', 'exp', 'abs']);
  const constant = (node) => {
    let ok = true;
    node.traverse((n) => {
      if (n.type === 'FunctionNode' && !(CONSTANT_FUNCTIONS.has(n.fn.name) && n.args.length === 1)) ok = false;
      if (n.type === 'SymbolNode' && !['e', 'pi'].includes(n.name) && !CONSTANT_FUNCTIONS.has(n.name)) ok = false;
    });
    if (!ok) throw new Error('constant not read');
    const y = node.evaluate();
    if (typeof y !== 'number' || !Number.isFinite(y)) throw new Error('constant not real');
    return value(compact(node).replace(/(?<![a-z])ln\(/g, 'log('), y);
  };
  const neg = (x) => value(`-(${x.text})`, -x.num);
  // The real n-th root of a positive value, with whole factors taken out:
  // √12 = 2√3, √(2/3) = √6/3, the cube root of e³ is e.
  const root = (x, n) => {
    if (x.num < 0) return neg(root(neg(x), n));
    const expected = x.num ** (1 / n);
    const r = rational(x);
    if (r && r.p < 1e9 && r.q < 1e4) {
      const m = r.p * r.q ** (n - 1);
      if (m < 1e15) {
        let k = 1;
        for (let j = 2; j ** n <= m; j += 1) if (m % (j ** n) === 0) k = j;
        const rest = m / k ** n;
        const coef = run(`${k}/${r.q}`);
        if (rest === 1) return value(coef, expected);
        return value(`${coef === '1' ? '' : `${coef}*`}${rest}^(1/${n})`, expected, false);
      }
    }
    const lg = run(`simplify(log(${x.text}))`);
    if (/^-?\d+(?:\/\d+)?$/.test(lg)) return value(`exp((${lg})/${n})`, expected);
    return value(`(${x.text})^(1/${n})`, expected, false);
  };
  const shown = (x) => tidyValue(x.text);
  const wrapped = (x) => (/^-|[+*/ ]/.test(shown(x)) ? `(${shown(x)})` : shown(x));

  const steps = [`The variable appears once, so undo what is done to it one operation at a time, working from the outside in.`];
  const equationsOf = (inner, vals) => vals.map((x) => mark(`${inner} = ${shown(x)}`)).join(' or ');
  // The same value twice is one root. Two values a double cannot tell apart
  // that are not exactly equal (−1 ± e^(−40)) are not decided here.
  const same = (x, y) => {
    if (x.text === y.text) return true;
    if (!close(x.num, y.num)) return false;
    if (run(`simplify((${x.text})-(${y.text}))`) === '0') return true;
    throw new Error('two roots too close to tell apart');
  };
  const dedupe = (vals) => vals.filter((x, i) => vals.findIndex((y) => same(x, y)) === i);
  const noSolution = (why) => ({
    steps: [...steps, 'Solution: no real solution'],
    answer: `No real solution (${why})`,
    solutions: [],
  });

  let node = unwrap(side);
  let values;
  let lastWhy = '';
  let undone = 0;
  let startsAtZero = false;
  try {
    values = [constant(other)];
    startsAtZero = values[0].text === '0';
    for (let layer = 0; ; layer += 1) {
      undone = layer;
      if (layer > MAX_LAYERS || values.length > MAX_BRANCHES) return null;
      if (node.type === 'SymbolNode' && node.name === v) break;
      const before = pretty(node);
      // Drop the branches where this layer cannot take the value, with the reason.
      const keepWhere = (test, why) => {
        const kept = values.filter(test);
        for (const x of values.filter((y) => !test(y))) steps.push(`${mark(`${before} = ${shown(x)}`)} has no solution: ${why}.`);
        if (kept.length < values.length) lastWhy = why;
        values = kept;
        return values.length > 0;
      };
      const next = (inner, vals, text) => {
        values = dedupe(vals);
        node = unwrap(inner);
        steps.push(`${text}: ${equationsOf(pretty(node), values)}`);
      };

      if (node.type === 'OperatorNode' && (node.fn === 'unaryMinus' || node.fn === 'unaryPlus')) {
        if (node.fn === 'unaryPlus') { node = unwrap(node.args[0]); continue; }
        next(node.args[0], values.map(neg), `Multiply both sides by ${mark('-1')}`);
        continue;
      }
      if (node.type === 'OperatorNode' && node.args.length === 2) {
        const [A, B] = node.args;
        const inA = holds(A, v);
        const inner = inA ? A : B;
        const op = node.op;

        // log(u)/log(b): a logarithm in base b.
        if (op === '/' && inA && isNatural(unwrap(A)) && isNatural(unwrap(B)) && !holds(B, v)) {
          const base = constant(unwrap(B).args[0]);
          if (!(base.num > 0) || close(base.num, 1)) return null;
          const b = shown(base);
          const name = b === '10' ? 'log' : `log_${b}`;
          next(unwrap(A).args[0], values.map((x) => value(`(${base.text})^(${x.text})`, base.num ** x.num)),
            `Rewrite in exponential form (${mark(`${name}(u) = w`)} means ${mark(`u = ${b}^w`)})`);
          continue;
        }

        if (op === '+' || op === '-' || op === '*' || op === '/') {
          const c = constant(inA ? B : A);
          if (op === '+') {
            const text = c.num < 0 ? `Add ${mark(shown(neg(c)))} to both sides` : `Subtract ${mark(shown(c))} from both sides`;
            next(inner, values.map((x) => value(`(${x.text})-(${c.text})`, x.num - c.num)), text);
          } else if (op === '-' && inA) {
            const text = c.num < 0 ? `Subtract ${mark(shown(neg(c)))} from both sides` : `Add ${mark(shown(c))} to both sides`;
            next(inner, values.map((x) => value(`(${x.text})+(${c.text})`, x.num + c.num)), text);
          } else if (op === '-') {
            next(inner, values.map((x) => value(`(${c.text})-(${x.text})`, c.num - x.num)),
              `Subtract ${mark(shown(c))} from both sides, then multiply both sides by ${mark('-1')}`);
          } else if (c.text === '1' && (op === '*' || inA)) {
            // A factor or a divisor that is 1, log(10)^2: said, not divided by.
            const typed = pretty(inA ? B : A);
            node = unwrap(inner);
            if (typed !== '1') steps.push(`Since ${mark(`${typed} = 1`)}, this is: ${equationsOf(pretty(node), values)}`);
          } else if (op === '*') {
            if (isZero(c)) return null;
            next(inner, values.map((x) => value(`(${x.text})/(${c.text})`, x.num / c.num)), `Divide both sides by ${mark(shown(c))}`);
          } else if (inA) {
            if (isZero(c)) return null;
            next(inner, values.map((x) => value(`(${x.text})*(${c.text})`, x.num * c.num)), `Multiply both sides by ${mark(shown(c))}`);
          } else {
            if (isZero(c)) return null;
            if (!keepWhere((x) => !isZero(x), `a fraction is ${mark('0')} only when its numerator is ${mark('0')}`)) break;
            const one = c.text === '1';
            const byOne = values.length === 1 && values[0].text === '1';
            next(inner, values.map((x) => value(`(${c.text})/(${x.text})`, c.num / x.num)),
              one ? 'Take the reciprocal of both sides'
                : `Multiply both sides by ${mark(pretty(inner))}${byOne ? '' : `, then divide both sides by ${values.length === 1 ? mark(shown(values[0])) : 'the number on the right'}`}`);
          }
          continue;
        }

        if (op === '^' && inA) {
          const n = rational(constant(B));
          if (!n || n.p === 0 || Math.abs(n.p) > 12 || n.q > 12) return null;
          let p = n.p;
          const q = n.q;
          const base = pretty(A);
          const baseText = /^[a-z]$|^\(.*\)$|^\|.*\|$/.test(base) ? base : `(${base})`;
          const powerText = (a, b, under = false) => (a === 1 && b === 1 ? (under ? baseText : base) : `${baseText}^${b === 1 ? a : `(${a}/${b})`}`);
          if (p < 0) {
            if (!keepWhere((x) => !isZero(x), `${mark(`1/${powerText(-p, q, true)}`)} is never ${mark('0')}`)) break;
            p = -p;
            values = dedupe(values.map((x) => value(`1/(${x.text})`, 1 / x.num)));
            steps.push(`A negative power is a reciprocal, ${mark(`${before} = 1/${powerText(p, q, true)}`)}, so take the reciprocal of both sides: ${equationsOf(powerText(p, q), values)}`);
          }
          const innerRoot = powerText(1, q);
          if (p > 1) {
            const even = p % 2 === 0;
            if (even && !keepWhere((x) => isZero(x) || x.num > 0, 'an even power is never negative')) break;
            const vals = values.flatMap((x) => {
              if (isZero(x)) return [x];
              const r = root(x, p);
              return even ? [r, neg(r)] : [r];
            });
            const pm = even && values.length === 1 && !isZero(values[0]);
            const onlyZero = values.length === 1 && isZero(values[0]);
            values = dedupe(vals);
            steps.push(onlyZero
              ? `A power is ${mark('0')} only when its base is ${mark('0')}: ${equationsOf(innerRoot, values)}`
              : `Take the ${rootName(p)} of both sides${even ? ', remembering both signs' : ''}: ${pm ? mark(`${innerRoot} = ±${shown(values.find((x) => x.num > 0))}`) : equationsOf(innerRoot, values)}`);
          }
          if (q > 1) {
            const even = q % 2 === 0;
            const name = `${mark(innerRoot)}`;
            // An even root is never negative; an odd root takes every value.
            const beforeRoot = values;
            values = even ? values.filter((x) => isZero(x) || x.num > 0) : values;
            for (const x of beforeRoot.filter((y) => !values.includes(y))) {
              steps.push(`${mark(`${innerRoot} = ${shown(x)}`)} has no solution: an even root is never negative.`);
              lastWhy = 'an even root is never negative';
            }
            if (!values.length) break;
            values = dedupe(values.map((x) => value(`(${x.text})^${q}`, x.num ** q)));
            steps.push(`${POWER_VERB[q] || `Raise both sides to the power ${mark(String(q))}`} to undo ${p > 1 || n.p < 0 ? name : `the ${rootName(q)}`}: ${equationsOf(base, values)}`);
          }
          node = unwrap(A);
          if (p === 1 && q === 1 && n.p > 0) return null; // u^1: nothing to undo
          continue;
        }

        if (op === '^' && !inA) {
          const base = constant(A);
          if (!(base.num > 0) || close(base.num, 1)) return null;
          const b = shown(base);
          if (!keepWhere((x) => !isZero(x) && x.num > 0, `a power of ${mark(b)} is always positive`)) break;
          if (b === 'e') {
            next(B, values.map((x) => value(`log(${x.text})`, Math.log(x.num))),
              `Take the natural logarithm of both sides (${mark('ln(e^u) = u')})`);
            continue;
          }
          // The other side as a power of the same base: 16 = 2^4, 1/8 = 2^(-3).
          const asPower = values.map((x) => {
            const ratio = Math.log(x.num) / Math.log(base.num);
            for (let d = 1; d <= 6; d += 1) {
              const k = Math.round(ratio * d);
              if (Math.abs(ratio * d - k) < 1e-10 && run(`simplify((${base.text})^(${k}/${d})-(${x.text}))`) === '0') return value(`${k}/${d}`, ratio);
            }
            return null;
          });
          if (asPower.every(Boolean)) {
            const writes = values.map((x, i) => mark(`${shown(x)} = ${/^\d+$/.test(b) ? b : `(${b})`}^${/^\d+$/.test(shown(asPower[i])) ? shown(asPower[i]) : `(${shown(asPower[i])})`}`)).join(' and ');
            next(B, asPower, `Write the other side as a power of ${mark(b)}, ${writes}; equal powers of the same base have equal exponents`);
          } else {
            next(B, values.map((x) => value(`log(${x.text})/log(${base.text})`, Math.log(x.num) / Math.log(base.num))),
              `Rewrite in logarithmic form (${mark(`${b}^u = w`)} means ${mark(`u = log_${b}(w)`)})`);
          }
          continue;
        }
        return null;
      }

      if (node.type === 'FunctionNode' && node.args.length === 1 && holds(node.args[0], v)) {
        const inner = node.args[0];
        const name = node.fn.name;
        if (name === 'sqrt') {
          if (!keepWhere((x) => isZero(x) || x.num > 0, 'a square root is never negative')) break;
          next(inner, values.map((x) => value(`(${x.text})^2`, x.num ** 2)), 'Square both sides');
        } else if (name === 'cbrt') {
          next(inner, values.map((x) => value(`(${x.text})^3`, x.num ** 3)), 'Cube both sides');
        } else if (name === 'abs') {
          if (!keepWhere((x) => isZero(x) || x.num > 0, 'an absolute value is never negative')) break;
          const single = values.length === 1 && !isZero(values[0]) ? values[0] : null;
          next(inner, values.flatMap((x) => (isZero(x) ? [x] : [x, neg(x)])),
            single ? `An absolute value equal to ${mark(shown(single))} means the inside is ${mark(shown(single))} or ${mark(shown(neg(single)))}` : 'An absolute value gives the inside or its opposite');
        } else if (name === 'ln' || name === 'log') {
          next(inner, values.map((x) => value(`exp(${x.text})`, Math.exp(x.num))),
            `Rewrite in exponential form (${mark('ln(u) = w')} means ${mark('u = e^w')})`);
        } else if (name === 'log10' || name === 'log2') {
          const b = name === 'log10' ? 10 : 2;
          next(inner, values.map((x) => value(`${b}^(${x.text})`, b ** x.num)),
            `Rewrite in exponential form (${mark(`${name === 'log10' ? 'log' : 'log_2'}(u) = w`)} means ${mark(`u = ${b}^w`)})`);
        } else if (name === 'exp') {
          if (!keepWhere((x) => !isZero(x) && x.num > 0, `a power of ${mark('e')} is always positive`)) break;
          next(inner, values.map((x) => value(`log(${x.text})`, Math.log(x.num))), `Take the natural logarithm of both sides (${mark('ln(e^u) = u')})`);
        } else {
          return null;
        }
        continue;
      }
      return null;
    }
  } catch {
    return null;
  }

  // "= 0" refused by the outermost layer, 1/x = 0 or e^(−x²) = 0, has its
  // own wording in the numeric path's never-zero proof ("1/x is never 0").
  if (!values.length && undone === 0 && startsAtZero) return null;
  if (!values.length) return noSolution(lastWhy.replace(/⟦|⟧/g, ''));
  if (steps.length < 2) return null;

  // Every root in the original equation, each side a real number there.
  const [lhs, rhs] = String(equation).split('=');
  for (const x of values) {
    try {
      const l = math.evaluate(realOddRoots(lhs), { [v]: x.num });
      const r = math.evaluate(realOddRoots(rhs), { [v]: x.num });
      if (typeof l !== 'number' || typeof r !== 'number' || !Number.isFinite(l) || !Number.isFinite(r)) return null;
      if (Math.abs(l - r) > 1e-7 * (1 + Math.abs(l) + Math.abs(r))) return null;
    } catch { return null; }
  }
  values.sort((a, b) => a.num - b.num);
  const parts = values.map((x) => {
    const text = shown(x);
    return /^-?\d+(?:\/\d+)?$/.test(text) ? `${v} = ${text}` : `${v} = ${text} (≈ ${formatNumber(x.num)})`;
  });
  const answer = parts.join('  or  ');
  steps.push(`Solution: ${answer}`);
  return { steps, answer, solutions: values.map((x) => x.num) };
}
