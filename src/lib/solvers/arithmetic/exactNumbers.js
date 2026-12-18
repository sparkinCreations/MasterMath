// Exact results: rationals and whole numbers past a float's range kept exact
// (BigInt), anything else shown as ≈ m × 10^k, and the final answer
// formatted.

import { math, formatNumber, beautify, mark } from '../solverUtils.js';
import { getSettings } from '../../settings.js';
import { simplifiedRoot, exactLog, exact, asMath } from './notation.js';

// Exact-first display. A rational result is shown as the fraction with the
// decimal alongside ("1/2 (= 0.5)"); a constant expression in e or π keeps
// its exact form with the approximation alongside ("e^2 ≈ 7.3891"); anything
// else is the plain number. Integers stay integers.
// The decimal shown is the value itself, up to floating point's own error.
export function shownExactly(text, value) {
  const shown = Number(String(text).replace(/^-/, '-'));
  return Number.isFinite(shown) && Math.abs(shown - value) <= 1e-12 * Math.max(1, Math.abs(value));
}

export function formatArithmeticResult(result, cleaned, root = simplifiedRoot(cleaned)) {
  // Complex (sqrt(-1), ln(-1)): format each part to the decimal setting,
  // and write a clean multiple of π as such (ln(-1) = πi, not 3.14159…i).
  if (result && typeof result === 'object' && 'im' in result && typeof result.re === 'number' && Math.abs(result.im) < 1e-12) return formatNumber(result.re);
  if (result && typeof result === 'object' && 'im' in result && typeof result.re === 'number') {
    const part = (v) => {
      const k = v / Math.PI;
      if (Math.abs(k - Math.round(k)) < 1e-9 && Math.round(k) !== 0) {
        const n = Math.round(k);
        return `${n === 1 ? '' : n === -1 ? '-' : n}π`;
      }
      return formatNumber(v);
    };
    const re = Math.abs(result.re) < 1e-12 ? '' : part(result.re);
    const imAbs = part(Math.abs(result.im));
    const im = `${result.im < 0 ? '-' : re ? '+' : ''}${imAbs === '1' ? '' : imAbs}i`;
    // A part that is a rounded decimal makes the whole value approximate:
    // log(−1) ≈ 1.3644i (1.67.0).
    const rounded = (re && !/π/.test(re) && !shownExactly(re, result.re)) || (!/π/.test(imAbs) && !shownExactly(imAbs, Math.abs(result.im)));
    return `${rounded ? '≈ ' : ''}${re ? `${re} ${im[0]} ${im.slice(1)}` : im}`;
  }
  const formatted = formatNumber(result);
  if (typeof result !== 'number') return formatted;
  if (unshowable(result)) return `≈ ${scientific(result)}`;

  // Non-finite (1/0, 0/0): keep the offending quotient visible for context.
  if (!Number.isFinite(result)) {
    if (/^[^/]+\/[^/]+$/.test(cleaned) && !/[-+*×÷]/.test(cleaned.replace(/^-/, ''))) {
      return `${formatted} (${cleaned.replace(/\s+/g, '')})`;
    }
    return formatted;
  }
  if (Number.isInteger(result)) return formatted;

  // √50 → 5√2, ∛54 → 3∛2, √7 stays √7: exact, the decimal alongside.
  if (root) return `${root.text} (≈ ${formatted})`;
  // log_8(4) → 2/3.
  const log = String(cleaned).replace(/\s+/g, '').match(/^log\(([\d.]+),([\d.]+)\)$/);
  if (log) {
    const ex = exactLog(Number(log[1]), Number(log[2]));
    if (ex && ex.d > 1) return `${ex.text} (≈ ${formatted})`;
  }

  // Exact rational?
  try {
    const r = exact.evaluate(cleaned);
    if (exact.typeOf(r) === 'Fraction' && r.d > 1 && r.d <= 10000) {
      const sign = r.s < 0 ? '-' : '';
      // 1/8 (= 0.125), but 1/7 (≈ 0.1429): "=" only when the decimal shown
      // is the fraction's whole value (it said "1/7 (= 0.1429)", 1.67.0).
      return `${sign}${r.n}/${r.d} (${shownExactly(formatted, result) ? '=' : '≈'} ${formatted})`;
    }
  } catch {
    // not rational — fall through
  }

  // Constant expression built only from e, π, digits and operators (no
  // function calls — sin(π/6) has its own exact value, not "sin(π/6) ≈"):
  // keep the exact form, approximate alongside.
  if (/\b(?:e|pi)\b/i.test(cleaned) && /^[\d\s+\-*/^().]*(?:\b(?:e|pi)\b[\d\s+\-*/^().]*)+$/i.test(cleaned)) {
    return `${beautify(cleaned.replace(/\bE\b/g, 'e').replace(/\bPI\b/gi, 'pi')).replace(/pi/g, "π")} ≈ ${formatted}`;
  }

  // A decimal that does not end (ln(8), 3.5!) is rounded: it says so with ≈.
  // A single logarithm keeps its exact form beside it: log(8) ≈ 0.9031.
  // They were shown as bare decimals, as if exact (1.67.0).
  // Floating point leaves log(0.001) at −2.9999999999999996: within the
  // rounding error of the decimal shown, it is that decimal.
  if (!shownExactly(formatted, result)) {
    // log(8, 10) is log(8), log(8) alone is ln(8), log(8, 2) is log_2(8).
    const log = String(cleaned).replace(/\s+/g, '').match(/^(?:log|ln)\((\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?))?\)$/);
    if (log) return `${!log[2] ? `ln(${log[1]})` : log[2] === '10' ? `log(${log[1]})` : `log_${log[2]}(${log[1]})`} ≈ ${formatted}`;
    return `≈ ${formatted}`;
  }
  return formatted;
}

// ---------------------------------------------------------------------------
// Numbers a float cannot show exactly (October 25 review).
//
// A float keeps about 16 significant digits: 123456789*987654321 came out
// …260 (it is …269), 2^100 as 1.2676506002282294e+30 and 2^53 + 1 as 2^53.
// Whole numbers joined by + − × ^ (a whole exponent) and ! are worked in
// BigInt instead. Any other result past 2^53, or too small for the decimal
// setting (2^-60 was answered 0), is shown as ≈ m × 10^k.
// ---------------------------------------------------------------------------

const SAFE = 2 ** 53;
const MAX_EXACT_DIGITS = 100;

// m × 10^k with m to the decimal setting.
export function scientific(v) {
  let k = Math.floor(Math.log10(Math.abs(v)));
  let m = formatNumber(v / 10 ** k);
  if (Math.abs(Number(m)) >= 10) {
    k += 1;
    m = formatNumber(v / 10 ** k);
  }
  return `${m} × 10^${k}`;
}

// Too large for a float to hold every digit, or too small for the decimal
// setting to show anything but 0.
export const unshowable = (v) => typeof v === 'number' && Number.isFinite(v) && v !== 0
  && (Math.abs(v) >= SAFE || Math.abs(v) < 0.5 * 10 ** -getSettings().decimalPlaces);
// A step's value: ≈ when the decimal shown is rounded (2^0.5 ≈ 1.4142, not
// "= 1.4142"; 1.67.0).
export const numText = (v) => (unshowable(v) ? `≈ ${scientific(v)}` : shownExactly(formatNumber(v), v) ? formatNumber(v) : `≈ ${formatNumber(v)}`);
// "a = b", or "a ≈ b" when b is approximate.
export const equals = (left, valueText) => (/^≈/.test(valueText) ? `${left} ${valueText}` : `${left} = ${valueText}`);

// Exact rational arithmetic in BigInt: { n, d } with d > 0, in lowest terms.
const bgcd = (a, b) => {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) [x, y] = [y, x % y];
  return x;
};
const frac = (n, d = 1n) => {
  if (d === 0n) throw new Error('division by zero');
  const g = bgcd(n, d) || 1n;
  const sign = d < 0n ? -1n : 1n;
  return { n: (sign * n) / g, d: (sign * d) / g };
};
const fracText = ({ n, d }) => (d === 1n ? String(n) : `${n}/${d}`);
// A typed decimal as the fraction it names: 0.000001 is 1/1000000.
function decimalFraction(v) {
  const m = String(v).match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/);
  if (!m) throw new Error('not a decimal');
  const [, sign, whole, part = '', exp = '0'] = m;
  const shift = Number(exp) - part.length;
  if (Math.abs(shift) > 400) throw new Error('out of range');
  const digits = BigInt(`${sign}${whole}${part}`);
  return shift >= 0 ? frac(digits * 10n ** BigInt(shift)) : frac(digits, 10n ** BigInt(-shift));
}

// The value of an expression of numbers joined by + − × ÷ ^ (a whole
// exponent) and !, exactly, with one line per operation; null when it has
// anything else (a root, a function, π).
export function exactRational(expr) {
  let tree;
  try {
    tree = math.parse(expr);
  } catch {
    return null;
  }
  const lines = [];
  const show = (f) => (f.n < 0n || f.d !== 1n ? `(${fracText(f)})` : fracText(f));
  const VERB = { add: 'Add', subtract: 'Subtract', multiply: 'Multiply', divide: 'Divide', pow: 'Work out the power', factorial: 'Work out the factorial' };
  const SYMBOL = { add: '+', subtract: '-', multiply: '×', divide: '÷', pow: '^' };
  const value = (n) => {
    if (n.type === 'ParenthesisNode') return value(n.content);
    if (n.type === 'ConstantNode') {
      if (typeof n.value !== 'number' || !Number.isFinite(n.value)) throw new Error('not a number');
      return Number.isSafeInteger(n.value) ? frac(BigInt(n.value)) : decimalFraction(n.value);
    }
    if (n.type !== 'OperatorNode' || !(n.fn in VERB || n.fn === 'unaryMinus' || n.fn === 'unaryPlus')) throw new Error('not exact arithmetic');
    const args = n.args.map(value);
    if (n.fn === 'unaryMinus') return frac(-args[0].n, args[0].d);
    if (n.fn === 'unaryPlus') return args[0];
    const [a, b] = args;
    let out;
    let note = '';
    if (n.fn === 'pow') {
      if (b.d !== 1n) throw new Error('fractional exponent');
      const k = b.n < 0n ? -b.n : b.n;
      // A huge power is refused before it is built.
      const size = Math.max(Math.log10(Math.abs(Number(a.n)) || 1), Math.log10(Number(a.d)));
      if (Number(k) * size > 400) throw new Error('out of range');
      const up = frac(a.n ** k, a.d ** k);
      if (b.n < 0n) {
        if (up.n === 0n) throw new Error('division by zero');
        out = frac(up.d, up.n);
        note = ` = 1/${show(a)}^${k}`;
      } else {
        out = up;
      }
    } else if (n.fn === 'factorial') {
      if (a.d !== 1n || a.n < 0n || a.n > 250n) throw new Error('out of range');
      let f = 1n;
      for (let k = 2n; k <= a.n; k += 1n) f *= k;
      out = frac(f);
    } else if (n.fn === 'add' || n.fn === 'subtract') {
      const sign = n.fn === 'add' ? 1n : -1n;
      out = frac(a.n * b.d + sign * b.n * a.d, a.d * b.d);
    } else if (n.fn === 'multiply') {
      out = frac(a.n * b.n, a.d * b.d);
    } else {
      if (b.n === 0n) throw new Error('division by zero');
      out = frac(a.n * b.d, a.d * b.n);
    }
    const left = n.fn === 'factorial' ? `${show(a)}!` : n.fn === 'pow' ? `${show(a)}^${b.n < 0n ? `(${b.n})` : b.n}` : `${show(a)} ${SYMBOL[n.fn]} ${show(b)}`;
    lines.push(`${VERB[n.fn]}${b && n.fn === 'pow' && b.n < 0n ? ` (a negative exponent means a reciprocal, ${mark('a^(-n) = 1/a^n')})` : ''}: ${mark(`${left}${note} = ${fracText(out)}`)}`);
    return out;
  };
  try {
    return { value: value(tree), lines };
  } catch {
    return null;
  }
}

// The double nearest an exact fraction: the size shown beside it is the
// fraction's own, never the float calculation's (0.1 + 0.2 − 0.3 + 2^-60
// showed the float's 5.6379 × 10^-17 beside 1/2^60; 1.79.1).
function fracNumber({ n, d }) {
  const digits = (v) => String(v).replace('-', '').length;
  const k = 20 - (digits(n) - digits(d));
  const q = k >= 0 ? (n * 10n ** BigInt(k)) / d : n / (d * 10n ** BigInt(-k));
  return Number(`${q}e${-k}`);
}

// An exact 0. The float calculation leaves a residue (0.1 + 0.2 − 0.3 is
// 5.5511 × 10^-17 in binary), and that residue was shown beside the 0 as
// its size, with a tip about very small numbers (1.79.1).
function exactZeroSolution(original, exactResult, result) {
  const residue = result !== 0 ? scientific(result) : '5.5511 × 10^-17';
  return {
    steps: [
      `Evaluate: ${asMath(original)}`,
      'Each number is worked as an exact fraction, so no rounding enters.',
      ...exactResult.lines,
      `Final answer: ${mark('0')}`,
    ],
    answer: '0',
    tips: [
      `A decimal is a fraction over a power of ten: ${mark('0.1 = 1/10')}, ${mark('0.25 = 1/4')}. Worked as fractions, the terms cancel exactly and the answer is ${mark('0')}.`,
      ...(exactResult.lines.length ? [`Here: the last step is ${exactResult.lines.at(-1).replace(/^[^:]*:\s*/, '')}, with no digit rounded on the way.`] : []),
      `A calculator may show a tiny number such as ${mark(residue)} here: it stores most decimals and fractions in binary, rounded to about 16 digits, and what is left over is rounding error, not part of the answer.`,
    ],
    common_mistakes: [
      `Reading a calculator's leftover such as ${mark(residue)} as the answer: the exact value is ${mark('0')}.`,
    ],
    graph: null,
  };
}

// A sum or difference whose leading digits cancel, read off the top of the
// tree (through brackets and a sign) only. A double keeps about 16 digits
// and each operation rounds by up to half a unit in the last place, so the
// result carries an error of about (operations) × 2^-53 × (size of the
// terms). Returns { scale, bound, digits }: the size of the terms, that
// error, and how many significant digits of the result stand clear of it
// (0: the result is within the error and cannot be told from 0). Null when there is no
// cancellation to speak of.
//
// √2² − 2 was answered ≈ 4.4409 × 10^-16, the rounding error of √2² itself
// (1.79.1). The first cut called anything under 10^-13 of the terms "≈ 0",
// which hid √2 − 1.414213562373 ≈ 9.5 × 10^-14, a real difference with two
// good digits (outside review, December 2026).
export function cancellation(expr, result) {
  if (typeof result !== 'number' || !Number.isFinite(result) || result === 0) return null;
  let node;
  try {
    node = math.parse(expr);
  } catch {
    return null;
  }
  while (node.type === 'ParenthesisNode' || (node.type === 'OperatorNode' && (node.fn === 'unaryMinus' || node.fn === 'unaryPlus'))) {
    node = node.type === 'ParenthesisNode' ? node.content : node.args[0];
  }
  if (node.type !== 'OperatorNode' || (node.fn !== 'add' && node.fn !== 'subtract')) return null;
  try {
    const sizes = node.args.map((a) => a.evaluate()).map((v) => (typeof v === 'number' ? Math.abs(v) : NaN));
    const scale = Math.max(...sizes);
    if (!Number.isFinite(scale) || scale === 0) return null;
    let operations = 0;
    node.traverse((n) => { if (n.type !== 'ParenthesisNode') operations += 1; });
    const bound = operations * 2 ** -53 * scale;
    // Within the error: no digit is known. Above it: at least the first.
    const digits = Math.abs(result) <= bound ? 0 : Math.max(1, Math.floor(Math.log10(Math.abs(result) / bound)));
    // Every digit the answer shows is clear of the error: nothing to say.
    if (digits > getSettings().decimalPlaces) return null;
    return { scale, bound, digits };
  } catch {
    return null;
  }
}

// m × 10^k with m to a given number of significant digits.
function scientificTo(v, digits) {
  let k = Math.floor(Math.log10(Math.abs(v)));
  let m = (v / 10 ** k).toFixed(digits - 1);
  if (Math.abs(Number(m)) >= 10) {
    k += 1;
    m = (v / 10 ** k).toFixed(digits - 1);
  }
  return `${m} × 10^${k}`;
}

export function cancellationSolution(original, result, { scale, digits }) {
  const residue = scientific(result);
  const size = numText(scale).replace(/^≈ /, '');
  const tips = [
    `When nearly equal numbers are subtracted, the leading digits cancel and only the last few are left, with the rounding error: ${mark('√2^2 − 2')} is exactly ${mark('0')}, yet a calculator shows ${mark('4.4409 × 10^-16')}.`,
    digits < 1
      ? `Here: the terms are about ${mark(size)} and the calculation leaves ${mark(residue)}, no more than the rounding error of numbers that size, so it shows only that the true difference is about that small or smaller.`
      : `Here: the terms are about ${mark(size)} and the calculation leaves ${mark(residue)}, a little above the rounding error of numbers that size, so its first ${digits === 1 ? 'digit' : `${digits} digits`} can be kept and the rest cannot.`,
    'To get the exact value, simplify by hand first: undo a root with its power, or write each decimal as a fraction.',
  ];
  if (digits < 1) {
    return {
      steps: [
        `Evaluate: ${asMath(original)}`,
        `The terms cancel: each is about ${mark(size)} in size, and the decimal calculation leaves ${mark(residue)}.`,
        `A decimal calculation keeps about 16 significant digits, and a leftover this small beside terms this size is no larger than the rounding error it may carry. The true difference is not known from this calculation: it may be ${mark('0')}, or a number about this small.`,
        `Final answer: ${mark('≈ 0')}`,
      ],
      answer: `≈ 0 (the terms cancel to within the calculation's rounding error, so the difference may be 0 or a number about as small as the ${residue} it leaves)`,
      tips,
      common_mistakes: [
        `Reporting the leftover ${mark(residue)} as the value: it is no larger than the rounding error, so none of its digits is known to be right.`,
        `Concluding that the difference is exactly ${mark('0')}: the calculation cannot tell.`,
      ],
      graph: null,
    };
  }
  const kept = scientificTo(result, digits);
  const agree = Math.round(Math.log10(scale / Math.abs(result)));
  return {
    steps: [
      `Evaluate: ${asMath(original)}`,
      `The terms nearly cancel: each is about ${mark(size)} in size and they agree in their first ${agree} digits, and the decimal calculation leaves ${mark(residue)}.`,
      `A decimal calculation keeps about 16 significant digits and ${agree} of them cancelled, so only about ${digits} significant ${digits === 1 ? 'digit' : 'digits'} of the difference ${digits === 1 ? 'is' : 'are'} reliable: the rest is rounding error.`,
      `Final answer: ${mark(`≈ ${kept}`)}`,
    ],
    answer: `≈ ${kept} (only about ${digits} significant ${digits === 1 ? 'digit is' : 'digits are'} reliable: the leading digits cancel)`,
    tips,
    common_mistakes: [
      `Copying every digit of ${mark(residue)}: after the cancellation only about ${digits} ${digits === 1 ? 'is' : 'are'} reliable.`,
      `Rounding the difference to ${mark('0')}: it is small, but it is not ${mark('0')}.`,
    ],
    graph: null,
  };
}

export function exactRationalSolution(original, exactResult, floatResult) {
  const { value } = exactResult;
  if (value.n === 0n) return exactZeroSolution(original, exactResult, floatResult);
  // The size comes from the exact value; the float's only when the exact
  // one is out of a double's range.
  const exactNumber = fracNumber(value);
  const result = Number.isFinite(exactNumber) && exactNumber !== 0 ? exactNumber : floatResult;
  const digits = String(value.n).replace('-', '').length + (value.d === 1n ? 0 : String(value.d).length);
  const approx = scientific(result);
  const tiny = Math.abs(result) < 1;
  // A long fraction (1.5^100) is no help to read: its size is.
  const shown = value.d === 1n ? digits <= MAX_EXACT_DIGITS : digits <= 40;
  const answer = shown ? `${fracText(value)} (≈ ${approx})` : `≈ ${approx}`;
  const why = tiny
    ? `The result is smaller than ${mark(`10^-${getSettings().decimalPlaces}`)}, so ${getSettings().decimalPlaces} decimal places would show ${mark('0')}: it is kept as an exact fraction, with its size in scientific notation.`
    : `The result has ${String(value.n / value.d).replace('-', '').length} digits, more than a calculator's decimal numbers hold exactly (about 16 significant digits), so it is worked in exact arithmetic.`;
  const steps = [
    `Evaluate: ${asMath(original)}`,
    why,
    ...(shown ? exactResult.lines : []),
    shown ? `Final answer: ${mark(`${fracText(value)} ≈ ${approx}`)}` : `Final answer: ${mark(`≈ ${approx}`)} (the exact value has ${digits} digits${value.d === 1n ? '' : ' in its numerator and denominator'})`,
  ];
  return {
    steps,
    answer,
    tips: tiny
      ? [
        `Scientific notation, ${mark('m × 10^k')}, shows the size of a very small number: ${mark('2^-60 ≈ 8.6736 × 10^-19')}, where rounding to a few decimal places would give ${mark('0')}.`,
        `A negative exponent is a reciprocal, not a negative number: ${mark('2^(-3) = 1/8')}.`,
      ]
      : [
        'Whole numbers can be multiplied exactly to any size; a calculator in decimal mode keeps only about 16 significant digits and rounds the rest.',
        `Scientific notation, ${mark('m × 10^k')}, shows the size of a large number at a glance: ${mark('2^100 ≈ 1.2677 × 10^30')}.`,
      ],
    common_mistakes: tiny
      ? ['Reading a result rounded to 0 as exactly 0: it may only be smaller than the decimals shown.']
      : ['Trusting the last digits of a large calculator result: past about 16 digits they are rounded, not computed.'],
    graph: null,
  };
}
