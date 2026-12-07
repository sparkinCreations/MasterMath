// Tips and mistakes for the algebra solver, chosen by the method the steps
// used (equations, simplify, cancel, radicals).

import { stripMathMarkers, mark, beautify, absBars } from '../solverUtils.js';
import { markConditions } from './numeric.js';

const TIPS = [
  'Combine like terms by adding or subtracting their coefficients.',
  'Keep the equation balanced: whatever you do to one side, do to the other.',
  'Look for common factors, and check your answer by substituting it back in.',
];

export const SIMPLIFY_TIPS = [
  'Distribute first, then collect like terms — terms with exactly the same variable part.',
  `Like terms combine by adding their coefficients: ${mark('3x − 6 + 4 → 3x − 2')}.`,
  'Check by substituting a value for the variable into both the original and the simplified form.',
];

// A fraction simplified by cancelling a factor: the advice is about
// factoring and cancelling, not like terms ((x^2-1)/(x-1) was told to
// distribute and collect like terms; October 2026 review).
export const CANCEL_TIPS = [
  'Factor the numerator and the denominator completely, then cancel the factors they share.',
  `Cancel factors, never terms: in ${mark('(x^2 − 1)/(x − 1)')} the ${mark('x − 1')} cancels only after ${mark('x^2 − 1 = (x − 1)(x + 1)')}.`,
  `A cancelled factor still counts: the original is undefined where it is zero, so the simplified form comes with that restriction (${mark('x ≠ 1')}).`,
];

export const CANCEL_MISTAKES = [
  `Cancelling a term across the fraction bar: ${mark('(x + 2)/2')} is ${mark('x/2 + 1')}, not ${mark('x + 1')}.`,
  'Dropping the restriction after cancelling: the simplified form is equal to the original only where the original is defined.',
  'Cancelling before factoring completely, and missing a factor the numerator and denominator share.',
];

export const SIMPLIFY_MISTAKES = [
  `Combining unlike terms (adding ${mark('x')} and ${mark('x²')}).`,
  'Forgetting to distribute a factor across every term in the parentheses.',
  'Losing a sign when distributing a negative.',
];

// Tips and mistakes for a solved equation, chosen from the method the steps
// actually used — the same three lines about combining like terms used to
// close an absolute-value, a radical, and a logarithmic equation alike
// (September 2026 review, 1.38.1).
// Is this expression a polynomial in its one variable? Digits, that variable,
// the arithmetic operators and parentheses only — no function call (sqrt(x)),
// no second symbol (x·e^x), and no variable in an exponent (2^x).
function isPolynomialIn(expression) {
  const expr = stripMathMarkers(String(expression ?? ''));
  if (!expr.trim()) return false;
  const letters = new Set((expr.match(/[a-z]/gi) || []).map((c) => c.toLowerCase()));
  if (letters.size !== 1 || letters.has('e')) return false;
  if (/\^\s*\(?\s*[a-z]/i.test(expr)) return false;
  // The "=" of an equation is allowed: both sides have to be polynomial.
  return /^[\d\s+\-*/^()=.a-z]+$/i.test(expr);
}

function methodGuidance(steps, expression) {
  const text = stripMathMarkers(steps.join('\n'));
  const variableInDenominator = /\/\s*\(?[0-9.]*[a-z]/i.test(expression);
  // The methods added in 1.75.0 and 1.76.0, read off their own first step
  // (they had inherited the linear list).
  // The unknown once, each operation undone in turn (December 2026).
  if (/The variable appears once, so undo what is done to it/.test(text)) {
    return {
      method: 'inverse operations',
      tips: [
        `When the variable appears once, the equation is a chain of operations done to ${mark('x')}: undo them in reverse order, the last one done first, and do the same to both sides each time.`,
        `Each operation has its inverse: a power and its root, ${mark('e^u')} and ${mark('ln(u)')}; a reciprocal undoes itself. Undoing an even power or an absolute value gives two values, one positive and one negative.`,
        `Before undoing a layer, ask whether it can equal the other side: a square root, an absolute value and an even power are never negative, and ${mark('e^u')} is always positive. When it cannot, that branch has no solution.`,
        `Keep each value exact until the end (${mark('ln(2)')}, ${mark('√5')}, ${mark('e^4')}) and round only the final answer.`,
      ],
      common_mistakes: [
        `Undoing the operations in the wrong order: in ${mark('(e^x)^3 = 8')} the cube is undone first, then the exponential.`,
        `Keeping only the positive root: ${mark('x^2 = ln(5)')} gives ${mark('x = √(ln(5))')} and ${mark('x = −√(ln(5))')}.`,
        `Taking the logarithm of a negative number or of ${mark('0')}: ${mark('e^u = −3')} has no real solution.`,
      ],
    };
  }
  if (/Each absolute value changes form where its inside is 0/.test(text)) {
    return {
      method: 'absolute value pieces',
      tips: [
        `With several absolute values, find where each inside is ${mark('0')}: those points split the number line into pieces, and on each piece every ${mark('|A|')} is ${mark('A')} or ${mark('−A')}.`,
        'A root counts only if it lies in the piece it came from: only there do the absolute values have the forms used to find it.',
        `Read the signs from a test point in each piece: at ${mark('x = −1')}, ${mark('x − 2 < 0')}, so ${mark('|x − 2| = −(x − 2)')} on the whole piece ${mark('x < 0')}.`,
        `A piece where the equation becomes a true statement such as ${mark('2 = 2')} gives that whole stretch of the number line, not one point.`,
      ],
      common_mistakes: [
        'Keeping a root that lies outside the piece it was found in.',
        `Changing the sign of only the first term: ${mark('−(x − 2)')} is ${mark('−x + 2')}, not ${mark('−x − 2')}.`,
        `Using the same form of ${mark('|x − 2|')} on every piece instead of reading it again on each.`,
      ],
    };
  }
  if (/are not powers of one number, so take the natural logarithm of both sides/.test(text)) {
    return {
      method: 'logs of two powers',
      tips: [
        `Two powers with different bases: take ${mark('ln')} of both sides, and each exponent comes down as a factor, ${mark('ln(a^u) = u·ln(a)')}.`,
        `What is left is linear in ${mark('x')}, and the logarithms are ordinary numbers: collect the ${mark('x')} terms, factor out ${mark('x')} and divide.`,
        'Keep the answer exact, as a quotient of logarithms, and round only at the end.',
      ],
      common_mistakes: [
        `Bringing down only part of an exponent: ${mark('ln(2^(x + 1))')} is ${mark('(x + 1)·ln(2)')}, not ${mark('x + 1·ln(2)')}.`,
        `Cancelling the logarithms: ${mark('ln(2)/ln(3)')} is not ${mark('2/3')}, and ${mark('ln(3) − ln(2)')} is ${mark('ln(3/2)')}, not ${mark('ln(1)')}.`,
      ],
    };
  }
  if (/two absolute values are equal exactly when the insides are equal or opposite/.test(text)) {
    return {
      method: 'equal absolute values',
      tips: [
        `${mark('|A| = |B|')} exactly when ${mark('A = B')} or ${mark('A = −B')}: two cases, with no need to split the number line.`,
        `Squaring gives the same two cases: ${mark('A² = B²')} is ${mark('(A − B)(A + B) = 0')}.`,
        'Neither case can give an extraneous root, since together the two cases say exactly what the equation says; the check in the original confirms the arithmetic.',
      ],
      common_mistakes: [
        `Solving only ${mark('A = B')} and missing the case ${mark('A = −B')}.`,
        `Changing the sign of only the first term of ${mark('B')}: ${mark('−(2x + 3)')} is ${mark('−2x − 3')}.`,
      ],
    };
  }
  if (/A product is 0 exactly when one of its factors is 0/.test(text)) {
    return {
      method: 'zero product',
      tips: [
        `A product is ${mark('0')} exactly when one factor is ${mark('0')}: solve each factor on its own, then keep only the values where every factor is defined.`,
        `Never divide both sides by a factor that contains ${mark('x')}: dividing ${mark('x(x − 1) = 0')} by ${mark('x')} loses ${mark('x = 0')}.`,
        `A factor that is ${mark('0')} does not make up for one that is undefined: at ${mark('x = 0')}, ${mark('x·ln(x)')} is not ${mark('0')}, because ${mark('ln(0)')} does not exist.`,
      ],
      common_mistakes: [
        `Keeping a root of one factor where another factor is undefined (${mark('x = 0')} in ${mark('x·ln(x) = 0')}).`,
        `Dividing by a factor that contains ${mark('x')} and losing that factor's roots.`,
      ],
    };
  }
  if (/Write both sides as powers of|Write \S+ as a power of/.test(text)) {
    return {
      method: 'common base',
      tips: [
        `When both bases are powers of one number, write both sides with that base and set the exponents equal: ${mark('9^x = 27')} is ${mark('3^(2x) = 3^3')}, so ${mark('2x = 3')}.`,
        `A power of a power multiplies the exponents, all of them: ${mark('(2^3)^(x − 1) = 2^(3(x − 1)) = 2^(3x − 3)')}.`,
        `When the bases are not powers of one number (${mark('2^x = 3')}), take logarithms instead.`,
      ],
      common_mistakes: [
        `Multiplying only part of the exponent: ${mark('(2^3)^(x − 1)')} is ${mark('2^(3x − 3)')}, not ${mark('2^(3x − 1)')}.`,
        `Setting the exponents equal while the bases still differ: ${mark('2^x = 4^(x − 1)')} does not give ${mark('x = x − 1')}.`,
      ],
    };
  }
  // The methods that used to inherit the linear list (October 2026 tips
  // audit): a fractional power undone, a root located numerically, a proof
  // that there is no solution, an identity or contradiction, an LCD.
  // xⁿ = c by an n-th root (∛2, not ≈ 1.2599; 1.62.0).
  if (/real cube root|real fourth roots|fourth power is never negative/.test(text)) {
    return {
      method: 'pure power',
      tips: [
        `${mark('x^n = c')} is solved by an ${mark('n')}-th root: an odd ${mark('n')} gives one real root (${mark('x³ = 2')} gives ${mark('x = ∛2')}); an even ${mark('n')} gives ${mark('x = ±ⁿ√c')} when ${mark('c > 0')} and no real root when ${mark('c < 0')}.`,
        `A polynomial of degree ${mark('n')} has ${mark('n')} roots counted with multiplicity, so the others are complex: for a cube, ${mark('∛c·(−1 ± i√3)/2')}.`,
        `Keep the root exact (${mark('∛2')}) and show the decimal beside it (${mark('≈ 1.2599')}): the decimal is not the answer, only its size.`,
      ],
      common_mistakes: [
        `Taking only the positive root of an even power: ${mark('x⁴ = 5')} also has ${mark('x = −∜5')}.`,
        `Dividing instead of taking a root: ${mark('x³ = 2')} does not give ${mark('x = 2/3')}.`,
        'Stopping at the real root when the question asks for every root: the complex ones count too.',
      ],
    };
  }
  if (/Isolate the power|Raise both sides to the power/.test(text)) {
    return {
      method: 'power',
      tips: [
        `Read ${mark('x^(p/q)')} as a root, then a power, with ${mark('p/q')} in lowest terms: ${mark('x^(2/3) = (∛x)²')}. Undo the power, then the root: ${mark('(∛x)² = 4')} gives ${mark('∛x = ±2')}, so ${mark('x = ±8')}.`,
        `The denominator ${mark('q')} decides the domain: an odd root is real for every ${mark('x')} (${mark('∛(−8) = −2')}), an even root only for ${mark('x ≥ 0')}, and it is never negative (${mark('x^(1/2) = −3')} has no real solution).`,
        `The numerator ${mark('p')} decides the signs: undoing an even power gives ${mark('±')} (when the right side is positive), an odd power one value.`,
      ],
      common_mistakes: [
        `Taking only the positive solution when the numerator of the exponent is even.`,
        `Reading an unreduced exponent literally: ${mark('x^(4/6)')} is ${mark('x^(2/3)')}, real for negative ${mark('x')} too.`,
        'Skipping the check: a raised power can introduce a value that fails in the original.',
      ],
    };
  }
  // e^x + e^(−x) = 1: the substitution closed and the polynomial in u has
  // no real (or no positive) root — say why in terms of u, not of 1/x.
  if (/no real solution/i.test(text) && /Let u = (?:e|\d+(?:\.\d+)?)\^/.test(text)) {
    return {
      method: 'exp no solution',
      tips: [
        `${mark('u = a^x')} is always positive, so after the substitution only a positive root of the polynomial in ${mark('u')} gives a real ${mark('x')}; none, and the equation has no real solution.`,
        `A negative exponent is a reciprocal: ${mark('a^(−x) = 1/u')}. Multiply through by ${mark('u')} (safe, since ${mark('u > 0')}) and the equation is a polynomial in ${mark('u')}.`,
        `A negative discriminant settles it: no real ${mark('u')} means no real ${mark('x')}, however far a search looks. (${mark('e^x + e^(−x)')} is never below ${mark('2')}, so it cannot equal ${mark('1')}.)`,
      ],
      common_mistakes: [
        `Keeping a negative or complex ${mark('u')} and "solving" ${mark('a^x = u')} anyway: there is no logarithm of a negative number.`,
        `Writing ${mark('e^(−x)')} as ${mark('−e^x')} or ${mark('−u')} instead of ${mark('1/u')}.`,
        `Forgetting to multiply every term by ${mark('u')}, the constant included.`,
      ],
    };
  }
  if (/no real solution/i.test(text) && !/Isolate the radical/.test(text) && !(variableInDenominator && /Multiply both sides|extraneous|denominator/i.test(text))) {
    // Why there is none decides what to say first (an outside review,
    // 1.62.0: |x − 1| = −3 was told about 1/x and logarithms).
    const cause = /absolute value is never negative/i.test(text) ? 'abs' : /square root|even power|root, which is never negative/i.test(text) ? 'root' : /always positive|positive for every real/i.test(text) ? 'exp' : /is never 0|never 0/i.test(text) ? 'zero' : null;
    const lead = {
      abs: [`An absolute value is never negative, so ${mark('|A| = b')} with ${mark('b < 0')} has no solution: there is no need to split into cases.`, `Splitting ${mark('|x − 1| = −3')} into cases anyway gives ${mark('x = −2')} and ${mark('x = 4')}, and neither works: each makes ${mark('|x − 1| = 3')}.`],
      root: [`An even root, and an even power of a real root, is never negative, so it cannot equal a negative number.`, `Squaring both sides anyway gives a candidate that fails the check in the original equation.`],
      exp: [`${mark('a^x')} with ${mark('a > 0')} is always positive, so it cannot equal ${mark('0')} or a negative number.`, `Taking a logarithm of a negative number to "solve" it: there is no such logarithm.`],
      zero: [`A fraction is ${mark('0')} only when its numerator is; ${mark('1/(x − 1)')} has numerator ${mark('1')}, so it is never ${mark('0')}.`, `Writing a value where the fraction is "nearly" ${mark('0')}: it gets small but never reaches ${mark('0')}.`],
    }[cause];
    if (lead) {
      return {
        method: 'no solution',
        tips: [
          lead[0],
          'Say why: name the value the expression cannot reach — that is the answer.',
          '"No real solution" is a result, not a failure: the check is that no number could satisfy the equation, not that none was found.',
        ],
        common_mistakes: [
          lead[1],
          ...(cause === 'abs' ? [`Dropping the bars and solving ${mark('x − 1 = −3')} as if it were the equation.`] : []),
          'Reporting a number anyway because the algebra produced one.',
        ],
      };
    }
    return {
      method: 'no solution',
      tips: [
        `An equation has no solution when one side can never take the other's value: ${mark('1/x')} is never ${mark('0')}, ${mark('e^x')} is always positive, an even power or root is never negative.`,
        'Say why: name the value the expression cannot reach, or the contradiction left after the algebra — that is the answer.',
        '"No real solution" is a result, not a failure: the check is that no number could satisfy the equation, not that none was found.',
      ],
      common_mistakes: [
        `Writing ${mark('x = 0')} for ${mark('1/x = 0')} because the fraction gets small — it never reaches ${mark('0')}.`,
        `Taking a logarithm of a negative number to "solve" ${mark('e^x = −2')}: there is no such logarithm.`,
        'Keeping a candidate that makes a denominator zero.',
      ],
    };
  }
  if (/crosses zero, then verify|located numerically|numeric search/.test(text)) {
    // A polynomial reaches this path for a different reason than x·e^x = 1:
    // not because the unknown is trapped inside a function, but because no
    // formula in radicals exists above degree 4 and the Rational Root Theorem
    // turned up nothing to factor out. x^5 - x - 1 = 0 was told about "the
    // unknown inside and outside a function", which is not what it is
    // (October 2026 review).
    if (isPolynomialIn(expression)) {
      return {
        method: 'numeric',
        tips: [
          `A polynomial has no general formula in radicals above degree 4 (Abel–Ruffini), so once the Rational Root Theorem turns up no rational root there is nothing left to factor by hand: the roots are located numerically instead.`,
          `${mark('≈')} means the root is known to the decimals shown, not exactly; substitute it back and the two sides agree to those decimals.`,
          `The degree says how many roots to expect, counted with multiplicity, and with real coefficients the non-real ones come in conjugate pairs: ${mark('a + bi')} and ${mark('a − bi')}.`,
          'Sketch the curve: every crossing of the x-axis is a real root, and the picture says how many of them to expect.',
        ],
        common_mistakes: [
          'Treating a located root as exact — its next digits are not zeros.',
          'Reading the real roots off the graph and stopping there: a degree-5 polynomial still has 5 roots, and the rest are complex.',
          `Expecting a quadratic-formula analogue for ${mark('x^5')}: there is none, and no amount of rearranging produces one.`,
        ],
      };
    }
    return {
      method: 'numeric',
      tips: [
        `When the unknown sits both inside and outside a function (${mark('x·e^x = 1')}), no algebraic step isolates it; the root is located where the two sides cross and narrowed down.`,
        `${mark('≈')} means the root is known to the decimals shown, not exactly; substitute it back and the two sides agree to those decimals.`,
        'Sketch both sides: each crossing is a solution, and the picture says how many to expect.',
        ...(/^\s*x\s*\*\s*e\s*\^\s*\(?x\)?\s*=\s*\d+(?:\.\d+)?\s*$/.test(expression)
          ? [`This one has a name: ${mark('x·e^x = c')} with ${mark('c > 0')} is solved by ${mark('x = W(c)')}, the Lambert W function (the inverse of ${mark('x·e^x')}). Most calculators do not have it, so a numerical value is the usual answer.`]
          : []),
      ],
      common_mistakes: [
        'Treating a located root as exact — its next digits are not zeros.',
        `Taking logarithms to isolate ${mark('x')}: ${mark('ln(x·e^x)')} is ${mark('ln x + x')}, which still has ${mark('x')} in two places.`,
        'Stopping at one root when the graphs cross more than once.',
      ],
    };
  }
  // An identity with values excluded (x/x = 1): the advice for one true
  // everywhere said "every x is a solution" under an answer that excludes 0.
  if (/identity on its domain/.test(text)) {
    return {
      method: 'identityOnDomain',
      tips: [
        `When the terms cancel to ${mark('0 = 0')}, the two sides agree only where both are defined, so read the domain from the original equation before simplifying: ${mark('x/x = 1')} has no value at ${mark('x = 0')}.`,
        'A value that makes either side undefined is not a solution, even when the simplified form accepts it.',
        `Cancelling can hide a restriction: ${mark('(x² − 1)/(x − 1)')} equals ${mark('x + 1')} only for ${mark('x ≠ 1')}.`,
      ],
      common_mistakes: [
        `Answering "all real numbers" after reaching ${mark('0 = 0')}, and losing the values where the original equation is undefined.`,
        `Counting an excluded value as a solution: at ${mark('x = 0')}, ${mark('x/x')} is ${mark('0/0')}, which has no value.`,
      ],
    };
  }
  if (/terms cancel/.test(text)) {
    const identity = /identity/.test(text);
    return {
      method: 'cancel',
      tips: [
        `When the variable terms cancel, what is left is about the constants alone: ${mark('5x − 7 = 5x + 2')} leaves ${mark('−7 = 2')}, false, so no solution; ${mark('2(x + 3) = 2x + 6')} leaves ${mark('6 = 6')}, true for every ${mark('x')}.`,
        identity
          ? 'An identity holds for every real number — the two sides are the same expression written differently.'
          : 'A contradiction has no solution — the two sides differ by a fixed amount whatever x is.',
        `For a linear equation two values settle it: substitute ${mark('x = 0')} and ${mark('x = 1')}, and an identity holds both times, a contradiction fails both times.`,
      ],
      common_mistakes: [
        `Dividing by ${mark('0')} (the coefficient left after the terms cancel) and reporting a number.`,
        identity
          ? `Writing ${mark('x = 0')} for an identity: every number works, not just ${mark('0')}.`
          : `Writing ${mark('x = 0')} or ${mark('0 = 0')} for a contradiction: there is no solution at all.`,
      ],
    };
  }
  if (/least common denominator/.test(text)) {
    return {
      method: 'lcd',
      tips: [
        'Clear the fractions first: multiply every term on both sides by the least common denominator, then solve the whole-number equation that remains.',
        `Every term is multiplied, including the ones that are not fractions: ${mark('x/3 + 1/2 = 5/6')} times ${mark('6')} is ${mark('2x + 3 = 5')}.`,
        'Check by substituting into the original equation, fractions and all.',
      ],
      common_mistakes: [
        'Multiplying only the fractional terms by the LCD and leaving the others as they were.',
        `Using the product of the denominators when a smaller common denominator exists (${mark('6')}, not ${mark('36')}, for thirds, halves and sixths).`,
        'Adding the denominators instead of finding a common one.',
      ],
    };
  }
  if (/absolute-value equation/.test(text)) {
    return {
      method: 'absolute value',
      tips: [
        `${mark('|A| = b')} splits into two equations, ${mark('A = b')} or ${mark('A = −b')} — two candidate solutions.`,
        `If ${mark('b < 0')} there is no solution at all (an absolute value is never negative); if ${mark('b = 0')} there is exactly one case, ${mark('A = 0')}.`,
        `Isolate the absolute value first: ${mark('2|x − 1| + 1 = 7')} becomes ${mark('|x − 1| = 3')} before the cases are written.`,
      ],
      common_mistakes: [
        'Solving only the positive case and missing the second solution.',
        `Dropping the bars as if ${mark('|A| = b')} meant ${mark('A = b')}.`,
        'Splitting into cases before the absolute value is isolated, or not checking both answers in the original.',
      ],
    };
  }
  if (/Isolate the radical/.test(text)) {
    return {
      method: 'radical',
      tips: [
        'Isolate the root, then square both sides. Squaring can create extraneous solutions, so every candidate must be checked in the original.',
        `The radicand must be ${mark('≥ 0')}, and ${mark('√(…)')} itself is ${mark('≥ 0')}: ${mark('√(x + 1) = −3')} has no solution before any algebra.`,
        'If a root remains after squaring once, isolate it and square again.',
      ],
      common_mistakes: [
        `Squaring term by term: ${mark('(√x + 1)²')} is not ${mark('x + 1')}.`,
        'Keeping a candidate that fails the check in the original equation.',
        'Forgetting that the radicand cannot be negative.',
      ],
    };
  }
  if (/Let u = ln|Let u = log|ln\(a\) = u|exponential form/.test(text)) {
    // Common logs (log typed bare is base 10) are taught in base 10.
    if (/(?<![a-z])log\(/i.test(expression) && !/\bln\(/i.test(expression)) {
      return {
        method: 'log',
        tips: [
          `${mark('log(x) = c')} means ${mark('x = 10^c')}: undo a base-10 logarithm with a power of ${mark('10')}.`,
          `Combine several logs with the log rules first (${mark('log a + log b = log(ab)')}, ${mark('log a − log b = log(a/b)')}, for ${mark('a, b > 0')}), then rewrite in exponential form.`,
          'Every solution must keep every log argument positive — check each one.',
        ],
        common_mistakes: [
          `Reading ${mark('log(x) = c')} as ${mark('x = c')}, or as ${mark('x = e^c')}: the base is ${mark('10')}.`,
          'Keeping a candidate that makes a log argument zero or negative.',
          `Splitting ${mark('log(a + b)')} into ${mark('log a + log b')} — there is no such rule.`,
        ],
      };
    }
    return {
      method: 'log',
      tips: [
        `${mark('ln(x) = c')} means ${mark('x = e^c')}: undo a logarithm by exponentiating with its base.`,
        `Combine several logs with the log rules first (${mark('ln a + ln b = ln(ab)')}, ${mark('ln a − ln b = ln(a/b)')}, for ${mark('a, b > 0')}), then rewrite in exponential form.`,
        'Every solution must keep every log argument positive — check each one.',
      ],
      common_mistakes: [
        `Reading ${mark('ln(x) = c')} as ${mark('x = c')}, forgetting the exponential.`,
        'Keeping a candidate that makes a log argument zero or negative.',
        `Splitting ${mark('ln(a + b)')} into ${mark('ln a + ln b')} — there is no such rule.`,
      ],
    };
  }
  if (/take the logarithm of both sides|then take logarithms|Let u = \d+\^|Let u = e\^|Let u = \w+\^/.test(text)) {
    return {
      method: 'exponential',
      tips: [
        `${mark('a^x = b')} (with ${mark('a > 0')}, ${mark('a ≠ 1')} and ${mark('b > 0')}) is solved by taking a logarithm of both sides: ${mark('x = ln(b)/ln(a) = log_a(b)')}.`,
        'Any log base works as long as it is the same on both sides; ln is the usual choice.',
        `A polynomial in ${mark('a^x')} (${mark('e^(2x) − 3e^x + 2')}) is a quadratic in ${mark('u = a^x')} — solve for ${mark('u')} first, then for ${mark('x')}.`,
      ],
      common_mistakes: [
        `Dividing instead of taking a log: ${mark('2^x = 10')} does not give ${mark('x = 5')}.`,
        `Writing ${mark('ln(10)/ln(2)')} as ${mark('ln(10/2)')}.`,
        `Losing a solution of the quadratic in ${mark('u')}, or keeping a negative ${mark('u')} (${mark('a^x')} is always positive).`,
        ...(/clear the negative powers/.test(text) ? [`Writing ${mark('a^(−x)')} as ${mark('−u')}: a negative exponent is the reciprocal, ${mark('1/u')}.`] : []),
      ],
    };
  }
  if (variableInDenominator && /Multiply both sides|extraneous|denominator/.test(text)) {
    return {
      method: 'rational',
      tips: [
        'Clear the denominators by multiplying both sides by them, then solve the polynomial equation that remains.',
        'Any value that makes a denominator zero is excluded from the start — it can never be a solution.',
        'Check every candidate in the original equation, not the cleared one.',
      ],
      common_mistakes: [
        'Multiplying only one side by the denominator.',
        'Keeping a "solution" that makes a denominator zero (an extraneous root).',
        'Cancelling a factor that could be zero.',
      ],
    };
  }
  if (/Rational Root Theorem/.test(text)) {
    // A cubic or higher solved by the rational-root test and synthetic
    // division: the advice is about that method, not about quadratics (the
    // quadratic lines used to match on the final factoring step).
    return {
      method: 'rational roots',
      tips: [
        'Rational Root Theorem: for a polynomial with integer coefficients, every rational root is ±(a factor of the constant term)/(a factor of the leading coefficient) — a finite list to test, so test it before anything else.',
        `Once ${mark('p(r) = 0')}, divide by ${mark('(x − r)')}: synthetic division must leave remainder ${mark('0')}, and the quotient has degree one less. Repeat until a quadratic remains, then factor or use the formula.`,
        `A degree-${mark('n')} polynomial has at most ${mark('n')} real roots; count them (with multiplicity) and stop when the degree is used up.`,
      ],
      common_mistakes: [
        'Testing only positive candidates — the negatives are on the list too.',
        `An arithmetic slip in synthetic division: a non-zero remainder means ${mark('r')} was not a root (or the division went wrong), not that the method failed.`,
        'Stopping after one root: the quotient still has to be solved, and a root can repeat.',
      ],
    };
  }
  // Square roots, the formula, or factoring: advice for the method used, in
  // general letters, never another equation's numbers (the (x − 2)(x − 3)
  // example on x² + 1 = 0 read as advice about a different problem;
  // October 2026 test list).
  if (/Take the square root of both sides/.test(text)) {
    const complex = /√\(−1\)|\bi\b/.test(text);
    return {
      method: 'square roots',
      tips: [
        `${mark('x^2 = c')} is solved by square roots: ${mark('x = ±√c')} — two solutions when ${mark('c > 0')}, one when ${mark('c = 0')}.`,
        complex
          ? `When ${mark('c < 0')} there is no real solution; over the complex numbers ${mark('√(−c)·i')} and its negative are the two roots (${mark('i = √(−1)')}, ${mark('i^2 = −1')}).`
          : `Isolate ${mark('x^2')} first: move the constant across, then divide by the coefficient.`,
        'Check by substituting each root into the original equation.',
      ],
      common_mistakes: [
        `Taking only the positive square root and losing ${mark('x = −√c')}.`,
        complex
          ? `Writing ${mark('√(−1)')} as ${mark('−1')}, or stopping at "no solution" without saying it means no REAL solution.`
          : `Taking the root of each term separately: in ${mark('x^2 + 7 = 16')}, isolate ${mark('x^2')} before the root.`,
      ],
    };
  }
  if (/discriminant|quadratic formula/i.test(text) && !/sum-product|zero-product|Factor out the common|Factor using|difference of squares|perfect square/i.test(text)) {
    return {
      method: 'formula',
      tips: [
        `For ${mark('ax^2 + bx + c = 0')}: ${mark('x = (−b ± √(b^2 − 4ac))/(2a)')}.`,
        `With real coefficients, the discriminant ${mark('b^2 − 4ac')} decides the count: positive gives two real roots, zero one (repeated), negative none real (a complex pair).`,
        'Check by substituting each root into the original equation.',
      ],
      common_mistakes: [
        `Dropping the sign of ${mark('b')}: the formula starts with ${mark('−b')}.`,
        `Dividing only the square root by ${mark('2a')} instead of the whole numerator ${mark('−b ± √(b^2 − 4ac)')}.`,
      ],
    };
  }
  if (/sum-product|zero-product|Factor out the common|Set the factor to zero|discriminant|quadratic formula|Factor using|difference of squares|perfect square|Find the roots/i.test(text)) {
    return {
      method: 'factoring',
      tips: [
        `A quadratic has up to two solutions: factor, take square roots, or use ${mark('x = (−b ± √(b² − 4ac))/(2a)')}.`,
        `Set the equation to ${mark('0')} before factoring: ${mark('(x − a)(x − b) = 0')} gives ${mark('x = a')} or ${mark('x = b')}; ${mark('(x − a)(x − b) = k')} with ${mark('k ≠ 0')} does not.`,
        'Check by substituting each root into the original equation.',
      ],
      common_mistakes: [
        /Factor out the common/.test(text)
          ? `Dividing both sides by ${mark('x')} and losing the ${mark('x = 0')} solution.`
          : 'Stopping at the factored form without setting each factor to zero.',
        `Reading ${mark('(x − a)(x − b) = 0')} as ${mark('x = −a')} or ${mark('x = −b')}: each factor is zero at ${mark('x = a')} and ${mark('x = b')}.`,
      ],
    };
  }
  return {
    method: 'linear',
    tips: [
      'Undo the operations in reverse order: add or subtract to isolate the variable term first, then multiply or divide.',
      'Whatever you do to one side, do to the other — the equation stays balanced.',
      'Check by substituting the solution into the original equation.',
    ],
    common_mistakes: [
      'Sign errors when moving a term across the equals sign.',
      'Dividing only one term by the coefficient instead of the whole side.',
      /\(/.test(expression)
        ? 'Forgetting to distribute a factor across every term in the parentheses.'
        : 'Subtracting a number from one side only — both sides change together.',
    ],
  };
}

// More of each method, after the first three insights and mistakes (1.62.0,
// "Show more"): what a student meets next, then the general check.
const MORE = {
  linear: {
    tips: [
      `With the variable on both sides, collect it on one side first: ${mark('3(x − 2) = 2x + 4')} becomes ${mark('3x − 6 = 2x + 4')}, then ${mark('x = 10')}.`,
      'Fractions or decimals can be cleared first, by multiplying every term on both sides by the same number.',
    ],
    mistakes: [`Moving a term without changing its sign: ${mark('x + 5 = 11')} gives ${mark('x = 6')}, not ${mark('x = 16')}.`],
  },
  lcd: {
    tips: [`The LCD is the smallest number every denominator divides: for ${mark('3')}, ${mark('2')} and ${mark('6')} it is ${mark('6')}.`],
    mistakes: [],
  },
  cancel: {
    tips: ['Simplify both sides fully before deciding: distribute, collect like terms, then compare what is left.'],
    mistakes: [],
  },
  factoring: {
    tips: [
      `Take out a common factor first: ${mark('x² − 3x = 0')} is ${mark('x(x − 3) = 0')}, so ${mark('x = 0')} or ${mark('x = 3')}.`,
      'A quadratic that does not factor over the integers can still be solved by the formula.',
    ],
    mistakes: [`Factoring when the equation is not set to ${mark('0')}: ${mark('(x − 1)(x − 2) = 6')} does not give ${mark('x − 1 = 6')} or ${mark('x − 2 = 6')}.`],
  },
  formula: {
    tips: [
      `Set the equation to ${mark('0')} first, then read ${mark('a')}, ${mark('b')} and ${mark('c')} with their signs.`,
      `When ${mark('b² − 4ac')} is a perfect square (and the coefficients are integers), the roots are rational and the quadratic also factors.`,
    ],
    mistakes: [`Reading ${mark('a')}, ${mark('b')}, ${mark('c')} before the equation is set to ${mark('0')}.`],
  },
  'square roots': {
    tips: [`With no ${mark('x')} term (${mark('ax² + c = 0')}) square roots are quickest; with an ${mark('x')} term, factor or use the formula.`],
    mistakes: [],
  },
  'absolute value': {
    tips: [`${mark('|x − a| = b')} says ${mark('x')} is at distance ${mark('b')} from ${mark('a')}, so ${mark('x = a ± b')} when ${mark('b ≥ 0')}.`],
    mistakes: [],
  },
  radical: {
    tips: [`${mark('√')} means the principal (non-negative) root, which is why a candidate that makes the other side negative is extraneous.`],
    mistakes: [],
  },
  log: {
    tips: [`In exponential form, ${mark('log_b(x) = c')} means ${mark('x = b^c')} (for ${mark('b > 0')}, ${mark('b ≠ 1')}); ${mark('log(x)')} typed bare is base ${mark('10')}, so ${mark('log(x) = c')} means ${mark('x = 10^c')}.`],
    mistakes: ['Combining logs whose arguments are not all positive: the combined equation can have a candidate the original does not, and the check removes it.'],
  },
  exponential: {
    tips: [`If both sides are powers of the same base, compare the exponents: ${mark('2^x = 8 = 2³')} gives ${mark('x = 3')}.`],
    mistakes: [],
  },
  rational: {
    tips: [`One fraction equal to one fraction can be cross-multiplied: ${mark('a/b = c/d')} gives ${mark('ad = bc')}, with ${mark('b, d ≠ 0')}.`],
    mistakes: [],
  },
  'rational roots': {
    tips: ['If no candidate on the list is a root, there is no rational root: the roots are irrational or complex, and another method is needed.'],
    mistakes: [],
  },
  power: {
    tips: [
      `Isolate the power before undoing it: ${mark('2x^(2/3) + 1 = 9')} becomes ${mark('x^(2/3) = 4')} first.`,
      `Raising both sides to the reciprocal power (${mark('x = ±4^(3/2)')}) gives the same answer here, but only through the root does the domain and the ${mark('±')} show.`,
    ],
    mistakes: [],
  },
};

// "Here: …": this equation's own working, read back from its steps, and the
// answer. Null when the steps do not name the pieces (the answer is shown).
function workedEquation(method, text, expression, answer) {
  const pick = (re) => (text.match(re) || [])[1]?.trim();
  // The answer as math only: no "(≈ …)", no worded note such as "(repeated root)".
  const shown = String(answer).replace(/\s{2,}/g, ' ').replace(/\s*\(≈[^)]*\)/g, '').replace(/\s*\([^()]*[a-z]{3,}[^()]*\)/gi, '');
  // "No real solution" and "All real numbers" are words, not math.
  const result = /^(?:No|All)\b/.test(shown) ? shown.charAt(0).toLowerCase() + shown.slice(1).replace(/\s*[—(].*$/, '') : mark(shown);
  switch (method) {
    case 'linear':
    case 'lcd': {
      const chain = [...text.matchAll(/^(?:Subtract|Add|Divide|Multiply|Distribute|Expand|Collect|Combine|Move|Simplify)[^:\n]*: (.+)$/gm)].map((m) => m[1].trim());
      const start = expression.split('=').map((side) => beautify(side.trim())).join(' = ');
      return chain.length ? `Here: ${mark([start, ...chain].join(' → '))}.` : null;
    }
    case 'identityOnDomain': {
      const except = pick(/every real number except (.+?) is a solution/);
      if (except) return `Here the two sides agree wherever both are defined: every real number except ${markConditions(except)}, with ${mark('n')} any integer, is a solution. The original equation is undefined at those values.`;
      const allowed = pick(/every real number with (.+?) is a solution/);
      if (!allowed) return null;
      const excluded = pick(/it is undefined for (.+?)\.$/m);
      return `Here the two sides agree wherever both are defined: every real number with ${markConditions(allowed)} is a solution.${excluded ? ` Excluded: ${markConditions(excluded)}, where the original equation is undefined${/, with n any integer/.test(text) ? `, with ${mark('n')} any integer` : ''}.` : ''}`;
    }
    case 'cancel': {
      if (/two sides are identical/.test(text)) return `Here the ${mark('x')} terms cancel and the two sides are the same expression: every ${mark('x')} is a solution.`;
      const diff = pick(/difference between the sides is always (-?[\d./]+)/);
      if (diff === undefined) return null;
      return Number(eval_(diff)) === 0
        ? `Here the ${mark('x')} terms cancel and the two sides always differ by ${mark('0')}: every ${mark('x')} is a solution.`
        : `Here the ${mark('x')} terms cancel and the two sides always differ by ${mark(diff)}, never ${mark('0')}: no ${mark('x')} is a solution.`;
    }
    case 'inverse operations': {
      // The chain of equations, one per operation undone: each line's own.
      const chain = [...text.matchAll(/^(?!Solution|Check|Restriction)[^:\n]+: ([^:\n]* = [^:\n]*?)\.?$/gm)].map((m) => m[1].trim()).filter((line) => !/has no solution/.test(line));
      if (!chain.length) return null;
      const start = expression.split('=').map((side) => absBars(beautify(side.trim())).replace(/\bsqrt\(/g, '√(')).join(' = ');
      const each = (line) => line.split(/\s+or\s+/).map((part) => mark(part)).join(' or ');
      return `Here: ${[mark(start), ...chain.map(each)].join(', then ')}${/^No\b/.test(shown) ? ', which has no solution' : ''}.`;
    }
    case 'factoring': {
      const f = pick(/So (.+? = .+?)\. Check by/);
      if (f) return `Here: ${mark(`${f} = 0`)}, so ${result}.`;
      const common = pick(/Factor out the common [^:\n]*: .+? becomes (.+? = 0)\./);
      return common ? `Here: ${mark(common)}, so ${result}.` : null;
    }
    case 'formula': {
      const num = '(-?\\d+(?:[./]\\d+)?)';
      const abc = text.match(new RegExp(`with a = ${num}, b = ${num}, c = ${num}`));
      const disc = pick(/Discriminant: .*?= (-?\d+(?:[./]\d+)?)(?=\.?\s*$| —)/m);
      if (!abc || disc === undefined) return null;
      const dv = Number(eval_(disc));
      const count = dv > 0 ? 'positive, so two real roots' : dv === 0 ? 'zero, so one repeated root' : 'negative, so a complex pair';
      return `Here ${mark(`a = ${abc[1]}`)}, ${mark(`b = ${abc[2]}`)}, ${mark(`c = ${abc[3]}`)} and ${mark(`b² − 4ac = ${disc}`)}, ${count}: ${result}.`;
    }
    case 'square roots': {
      const r = pick(/Take the square root of both sides[^:]*: (.+?)\.\s*$/m)?.split(/\.\s/)[0];
      return r ? `Here: ${mark(r)}, so ${result}.` : null;
    }
    case 'absolute value pieces': {
      const at = pick(/inside is 0: (.+?)\. Split/);
      if (!at) return null;
      const points = at.split(' and ').map((p) => mark(p.trim()));
      return `Here the split points are ${points.join(' and ')}, and the pieces give ${result}.`;
    }
    case 'zero product': {
      const roots = [...text.matchAll(/^(?:[^\n:]*= 0: )?([a-z] = [^\n:]+?)\.$/gm)].flatMap((m) => m[1].split(/\s+or\s+/)).map((r) => r.trim());
      const rejected = [...text.matchAll(/^Reject ([a-z] = [^:\n]+): there (.+?) is undefined/gm)];
      if (!roots.length) return null;
      const unique = [...new Set(roots)];
      const why = rejected.map((m) => `${mark(m[1])} is rejected (${mark(m[2])} is undefined there)`).join('; ');
      return `Here the factors give ${unique.map((r) => mark(r)).join(', ')}${why ? `; ${why}` : ''}, so ${result}.`;
    }
    case 'logs of two powers': {
      const down = pick(/each exponent comes down: (.+?)\.\s*$/m);
      return down ? `Here: ${mark(down)}, so ${result}.` : null;
    }
    case 'common base': {
      const ex = pick(/have equal exponents: (.+?)(?:, so|$)/m);
      return ex ? `Here: ${mark(ex)}, so ${result}.` : null;
    }
    case 'equal absolute values':
    case 'absolute value': {
      const c1 = pick(/^Case 1[^:\n]*: (.+)$/m);
      const c2 = pick(/^Case 2[^:\n]*: (.+)$/m);
      return c1 && c2 ? `Here: ${mark(c1)} or ${mark(c2)}, so ${result}.` : null;
    }
    case 'radical': {
      const sq = pick(/Square both sides: (.+?)\.\s*$/m);
      const cand = pick(/Solve the polynomial equation[^:\n]*: (.+?)\.\s*$/m);
      const bad = pick(/([a-z] = -?[\d./√]+): [^\n]*extraneous/);
      if (!sq) return null;
      return `Here squaring gives ${mark(sq)}${cand ? `, with candidates ${mark(cand)}` : ''}${bad ? `; ${mark(bad)} is extraneous` : ''}, so ${result}.`;
    }
    case 'log': {
      const form = pick(/Rewrite in exponential form: (.+)$/m);
      if (form) {
        const [l, r] = form.replace(/\(([a-z0-9]+)\)\*\(/gi, '$1(').replace(/\(\((\w+)\)\)/g, '$1').split(' = ');
        const cand = pick(/^Solve [^\n]*?: ([a-z] = .+)$/m);
        const bad = pick(/([a-z] = -?[\d./]+) makes a logarithm's argument/);
        return `Here, combined and in exponential form: ${mark(`${beautify(l)} = ${r}`)}${cand ? `, with candidates ${mark(cand)}` : ''}${bad ? `; ${mark(bad)} is rejected (a logarithm's argument would not be positive)` : ''}, so ${result}.`;
      }
      const back = pick(/so ([a-z] = (?:e|10|\d+)\^[^\s,→]+)/);
      return back ? `Here: ${mark(back)}, so ${result}.` : null;
    }
    case 'exponential': {
      const u = pick(/Let (u = [^\s(:]+)/);
      const poly = pick(/clear the negative powers[^:\n]*: (.+? = 0)\s*$/m) || pick(/^Let u = [^:\n]*: (.+? = 0)\s*$/m);
      const us = pick(/^Solve for u: (.+)$/m);
      if (u && poly) return `Here ${mark(u)} turns it into ${mark(poly)}${us ? `, so ${mark(us.replace(/\s{2,}/g, ' '))}` : ''}, and each positive ${mark('u')} gives ${mark('x = ln(u)')}: ${result}.`;
      if (/Take (?:ln|log) of both sides/.test(text)) return `Here, taking a logarithm of both sides: ${mark(String(answer).replace(/\s{2,}/g, ' ').replace(/\s*\(≈\s*/, ' ≈ ').replace(/\)$/, ''))}.`;
      return null;
    }
    case 'rational': {
      const cleared = pick(/Multiply through by the denominators[^:\n]*: (.+)$/m)?.split(/,\s|\.\s|\.$/)[0];
      return cleared ? `Here: clearing the denominators gives ${mark(cleared)}, so ${result}.` : null;
    }
    case 'rational roots': {
      const root = pick(/(p\(-?[\d/]+\) = 0)/);
      const quad = pick(/remaining factor is a quadratic: (.+? = 0)\./);
      return root ? `Here ${mark(root)}${quad ? `, and dividing leaves ${mark(quad)}` : ''}: ${result}.` : null;
    }
    case 'power': {
      const through = text.match(/Write the power through its root: (.+?)\. The power \d+ is even, so both signs: (.+?), and so (.+?)\.\s*$/m);
      if (through) return `Here: ${mark(through[1])}, so ${mark(through[2])} and ${mark(through[3])}.`;
      const x = pick(/Raise both sides to the power [^:\n]*: ([a-z] = .+?)\.\s*$/m);
      return x ? `Here: ${mark(x)}.` : null;
    }
    default:
      return null;
  }
}

// A rational number written as a/b, as a number.
const eval_ = (t) => (/^-?\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/.test(t) ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : Number(t));

// Tips and mistakes for a solved equation: the method's own list (above),
// then (1.62.0) this equation's working second, then more of the method.
export function equationGuidance(steps, expression, answer = null) {
  const base = methodGuidance(steps, expression);
  const text = stripMathMarkers(steps.join('\n'));
  const more = MORE[base.method] || { tips: [], mistakes: [] };
  const worked = answer ? workedEquation(base.method, text, expression, answer) : null;
  const tips = [base.tips[0], ...(worked ? [worked] : []), ...base.tips.slice(1), ...more.tips];
  const common_mistakes = [...base.common_mistakes, ...more.mistakes];
  return { method: base.method, tips: [...new Set(tips)], common_mistakes: [...new Set(common_mistakes)] };
}

const COMMON_MISTAKES = [
  'Forgetting to distribute a factor across every term in the parentheses.',
  `Combining unlike terms (e.g., adding ${mark('x')} and ${mark('x²')}).`,
  'Sign errors when moving a term across the equals sign.',
];

export const RADICAL_TIPS = [
  `Factor out the largest perfect square: ${mark('√50 = √25 · √2 = 5√2')}.`,
  'A radical is in simplest form when nothing under it has a square factor left.',
  `${mark('√(a·b) = √a · √b')} for ${mark('a, b ≥ 0')}, but ${mark('√(a + b)')} is NOT ${mark('√a + √b')}.`,
];

export const RADICAL_MISTAKES = [
  `Splitting a radical across addition: ${mark('√(a + b) ≠ √a + √b')}.`,
  `Missing the largest square factor (${mark('√72 = 6√2')}, not ${mark('2√18')}).`,
  'Stopping at a decimal when the exact simplified radical was the point.',
];
