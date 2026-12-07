// Algebra: equations, simplify, expand and factor. This file is the entry
// point (solveAlgebra) and the equation dispatch (solveEquation), which tries
// each method in turn; the methods live in ./algebra/:
//
// - guidance.js: tips and mistakes, chosen by the method the steps used
// - rootsFormat.js: reading, checking and displaying a list of roots
// - radicals.js: exact radical forms and the quadratic-formula working
// - polynomial.js: the Rational Root Theorem, Algebrite roots with the degree check
// - specialForms.js: absolute-value and radical-isolation equations
// - expLog.js: power, exponential and logarithmic equations
// - numeric.js: the numeric search, stated as one
// - twoVariables.js: one equation solved for one of two unknowns
// - expressions.js: simplify, expand, factor, cancel

import { isEquation, extractVariable, parseMathExpression } from '../mathParser.js';
import { solveLinearEquation } from './linearEquationSolver.js';
import { parseError, unsupported, undefinedValue } from '../solutionEnvelope.js';
import {
  math,
  neverZeroSide,
  loadAlgebrite,
  beautify,
  formatNumber,
  sampleFunction,
  mark,
  realOddRoots,
  absBars,
  stripOuterParens,
  splitTerms,
  stripMathMarkers,
} from './solverUtils.js';
import { equationGuidance } from './algebra/guidance.js';
import { equationRestrictions } from './algebra/restrictions.js';
import { solveWithAlgebriteRoots, rootsViaPolynomialRoot, variableInDenominator } from './algebra/polynomial.js';
import { solveAbsoluteValueEquation, solveViaRadicalIsolation } from './algebra/specialForms.js';
import {
  solveSingleExponential,
  solveViaExpSubstitution,
  solveViaLogSubstitution,
  solvePowerEquation,
} from './algebra/expLog.js';
import { solveNumerically, denominatorsOf, denominatorZeroNear } from './algebra/numeric.js';
import { solveForVariable } from './algebra/twoVariables.js';
import { solveZeroProduct } from './algebra/zeroProduct.js';
import { solveAbsPiecewise } from './algebra/absPiecewise.js';
import { rewriteToCommonBase, solveTwoPowers } from './algebra/exponentialBases.js';
import { satisfiesEquation } from './algebra/rootsFormat.js';
import { solvePolynomialInPower } from './algebra/powerSubstitution.js';
import { solveTwoRadicals } from './algebra/twoRadicals.js';
import { solveByInverseOperations } from './algebra/inverseOperations.js';
import { nonzeroCondition, tidyCondition } from './algebra/undoOuter.js';
import {
  factorExpression,
  expandExpression,
  simplifyExpression,
  generateAlgebraGraph,
} from './algebra/expressions.js';

export { splitRootsList, parseRootsList, prettyRadicals } from './algebra/rootsFormat.js';

// A division whose denominator is the constant 0 (x/0, (x + 1)/(2 − 2)):
// undefined at every point, so the equation has no solution. Returns the
// offending term as text, or null. Without this, x/0 = 1 was "beyond what
// this solver can compute".
function divisionByZeroInEquation(expression) {
  let found = null;
  try {
    const tree = math.parse(parseMathExpression(expression).replace(/(?<![<>!=])=(?!=)/, '=='));
    tree.traverse((node) => {
      if (found || node.type !== 'OperatorNode' || node.op !== '/') return;
      const denominator = node.args[1];
      if (denominator.filter((n) => n.type === 'SymbolNode' && !['pi', 'e'].includes(n.name)).length) return;
      try {
        if (math.evaluate(denominator.toString()) === 0) found = beautify(node.toString()).replace(/\s*\/\s*/g, '/');
      } catch { /* not a number: leave it to the solver */ }
    });
  } catch {
    return null;
  }
  return found;
}

// The second insight of a factored, expanded or simplified expression is the
// student's own result (an outside review, 1.62.0: "factor x² − 9 should show
// (x − 3)(x + 3)"): the expression as typed, then the form it became.
function withWorkedExpression(result, expression) {
  if (!result || !Array.isArray(result.tips) || result.tips.length === 0 || result.status && result.status !== 'solved') return result;
  // Nothing became anything: 1/(x^2) "already in simplest form" is not
  // worked as "Here: 1/(x^2) = 1/x^2".
  if ((result.steps || []).some((step) => /is already in simplest form/.test(String(step)))) return result;
  const typed = beautify(expression.replace(/^\s*(?:factor|expand|simplify)\s+/i, '').trim()).replace(/\bsqrt\((\d+)\)/g, '√$1').replace(/\bsqrt\(/g, '√(');
  const answer = String(result.answer || '').replace(/\s*\(≈[^)]*\)/, '').trim();
  const [whole, condition] = answer.split(/,\s*for\s+/);
  // The answer "x^2 - 9 = (x - 3)(x + 3)" already starts with what was typed:
  // only the form it became, or the line read "x^2 - 9 = x^2 - 9 = …" (the
  // browser pass, 1.67.1).
  const form = whole && whole.includes(' = ') ? whole.split(' = ').pop().trim() : whole;
  if (!form || /[a-z]{4,}/i.test(form.replace(/\b(?:sqrt|ln|log|sin|cos|tan|exp)\b/g, '')) || form.replace(/\s+/g, '') === typed.replace(/\s+/g, '')) return result;
  const here = `Here: ${mark(`${typed} = ${form}`)}${condition ? `, for ${mark(condition)}` : ''}.`;
  return { ...result, tips: [result.tips[0], here, ...result.tips.slice(1)] };
}

// The mistake for an equation that divides by zero, worked on the user's own
// equation (1.76.4): multiplying both sides by the zero denominator "clears"
// the fraction and leaves a false or meaningless equation. When one side is
// exactly that fraction, the step is shown: x/0 = 1 becomes x = 0.
function zeroDivisionMistake(expression, zero) {
  const generic = `Multiplying both sides by ${mark('0')} to clear the fraction: multiplying by ${mark('0')} makes any two sides equal, so the equation that results says nothing about the original — a step that is not allowed.`;
  try {
    let frac = math.parse(String(zero));
    while (frac.type === 'ParenthesisNode') frac = frac.content;
    if (frac.type !== 'OperatorNode' || frac.op !== '/') return generic;
    const bare = (n) => { while (n.type === 'ParenthesisNode') n = n.content; return beautify(n.toString()); };
    const N = bare(frac.args[0]);
    const D = bare(frac.args[1]);
    const sides = String(expression).split('=');
    if (sides.length !== 2) return generic;
    const same = (a, b) => math.parse(a).toString() === math.parse(b).toString();
    const [lhs, rhs] = sides.map((t) => t.trim());
    const by = D === '0' ? mark('0') : `${mark(D)} (which is ${mark('0')})`;
    if (same(lhs, String(zero))) {
      return `Multiplying both sides by ${by} to clear the fraction: that turns ${mark(`${beautify(lhs)} = ${beautify(rhs)}`)} into ${mark(`${N} = 0`)}, a step that is not allowed — multiplying by ${mark('0')} makes any two sides equal.`;
    }
    if (same(rhs, String(zero))) {
      return `Multiplying both sides by ${by} to clear the fraction: that turns ${mark(`${beautify(lhs)} = ${beautify(rhs)}`)} into ${mark(`0 = ${N}`)}, a step that is not allowed — multiplying by ${mark('0')} makes any two sides equal.`;
    }
    return `Multiplying both sides by ${by} to clear ${mark(beautify(String(zero)))}: that "cancels" the ${mark('0')} under ${mark(N)} but turns every other term into ${mark('0')}, a step that is not allowed — multiplying by ${mark('0')} cannot be undone.`;
  } catch {
    return generic;
  }
}

export async function solveAlgebra(expression, options = {}) {
  try {
    // Two-equation systems are handled upstream (api.js routes them to the
    // systems solver from the raw text). If a multi-equation string still
    // reaches here — e.g. a stray separator the router didn't count as a
    // system — refuse clearly rather than mangling it into one expression.
    // A trailing separator ("x^2 = 4;") is a typing habit, not a second
    // equation: drop it rather than refusing a perfectly good equation.
    // (September 2026 audit row A25.)
    expression = expression.replace(/[;\n\s]+$/, '');
    const equalsCount = (expression.match(/(?<![><!=])=(?!=)/g) || []).length;
    if (/[;\n]/.test(expression) || equalsCount >= 2) {
      // A refusal must carry a refusal status. This used to be a bare object,
      // which finalizeResult's legacy shim stamped "solved".
      return parseError({
        input: expression,
        hint: 'This looks like more than one equation.',
        steps: [
          'This looks like more than one equation.',
          'For a 2×2 system, use two equations separated by a semicolon, e.g. 2x + 3y = 6; x − y = 4.',
          'For a single equation, enter just one, e.g. 2x + 5 = 11.',
        ],
        answer: 'Please enter either one equation, or a 2×2 system as "eq1; eq2"',
        tips: ['A 2×2 system needs exactly two equations in two variables.'],
        common_mistakes: ['A stray semicolon or extra “=” in a single-equation entry.'],
      });
    }

    // "factor x^2 - 9": the expression extractor strips the verb, so the
    // intent arrives separately from the API layer. Without it, factoring
    // requests fell into the simplify path — and x^2 - 9 is already "simple",
    // so the input was just echoed back.
    if (options.intent === 'factor' && !isEquation(expression)) {
      const factored = await factorExpression(expression);
      if (factored) return withWorkedExpression(factored, expression);
    }
    if (options.intent === 'expand' && !isEquation(expression)) {
      const expanded = await expandExpression(expression);
      if (expanded) return withWorkedExpression(expanded, expression);
    }

    if (isEquation(expression)) {
      const zero = divisionByZeroInEquation(expression);
      if (zero) {
        // Undefined, as 1/0 is: the equation is not false at some x, it
        // has no meaning at any.
        const result = undefinedValue({
          input: expression,
          steps: [
            `Solve the equation: ${mark(beautify(expression).replace(/\s*=\s*/, ' = '))}`,
            `The term ${mark(zero)} divides by ${mark('0')}, and division by zero is undefined for every value of the variable.`,
            'An equation with an undefined side cannot be true, so no value satisfies it.',
          ],
          tips: [`Check the denominator: a ${mark('0')} there usually means a typing slip, such as ${mark('x/0')} for ${mark('x/10')}.`],
          common_mistakes: [zeroDivisionMistake(expression, zero)],
        });
        result.answer = `Undefined — ${zero} divides by zero, so no value satisfies the equation`;
        return result;
      }
      return await solveEquation(expression, options);
    }
    return withWorkedExpression(await simplifyExpression(expression), expression);
  } catch (error) {
    console.error('Algebra solver error:', error);
    // An equation has an answer or a refusal: the typed text is neither, and
    // it was shown marked Solved.
    if (isEquation(expression)) {
      return unsupported({
        input: expression,
        reason: `${beautify(expression)} could not be worked here.`,
        answer: 'This equation is beyond what this solver can compute',
      });
    }
    return {
      steps: [
        `Identify the expression: ${beautify(expression)}`,
        'Apply algebraic rules to simplify',
      ],
      answer: beautify(expression),
      tips: ['Use "*" for multiplication (e.g., "2*x")', 'Use "^" for exponents (e.g., "x^2")'],
      common_mistakes: ['Using incorrect notation', 'Missing operators'],
      graph: isEquation(expression) ? null : generateAlgebraGraph(expression),
    };
  }
}

// The conditions an answer in constants needs: each constant expression it
// divides by is not 0, each logarithm's argument is positive. "c/3 > 0" is
// "c > 0" (a positive divisor changes no sign).
function constantConditions(rel, target, expression = '', divisor = null) {
  const answer = String(rel).replace(new RegExp(`^\\s*${target}\\s*=\\s*`), '');
  const hasTarget = (t) => new RegExp(`(?<![a-z])${target}(?![a-z])`).test(t);
  const nonzero = [];
  const positive = [];
  const nonnegative = [];
  // Divisors in the answer and in the equation itself (b = e^(x/a) needs
  // a ≠ 0 though its answer, a·ln(b), divides by nothing), and the
  // coefficient a linear equation was divided by (a*x = 0 is x = 0 only for
  // a ≠ 0). "a - b ≠ 0" reads "a ≠ b".
  const addNonzero = (raw) => {
    let d = stripOuterParens(String(raw).trim());
    if (!/[a-z]/i.test(d) || hasTarget(d)) return;
    // 2a, a^2, 2*a^2 ≠ 0 are a ≠ 0.
    const text = nonzeroCondition(d);
    if (!nonzero.includes(text)) nonzero.push(text);
  };
  if (divisor && !String(divisor).includes('/')) addNonzero(divisor);
  for (const text of [answer, String(expression)]) {
    for (const m of text.matchAll(/\/\s*(\((?:[^()]|\([^()]*\))*\)|[a-z](?![a-z(]))/gi)) addNonzero(m[1]);
  }
  // A square root in the answer: x = ±√a needs a ≥ 0.
  for (const m of answer.matchAll(/√(\((?:[^()]|\([^()]*\))*\)|[a-z0-9]+)/gi)) {
    const arg = stripOuterParens(m[1]);
    if (/[a-z]/i.test(arg) && !hasTarget(arg) && !nonnegative.includes(`${arg} ≥ 0`)) nonnegative.push(`${arg} ≥ 0`);
  }
  // An even root written as a power: a^(1/4), (…)^(1/2).
  for (const m of answer.matchAll(/(\((?:[^()]|\([^()]*\))*\)|[a-z])\^\(1\/(\d+)\)/gi)) {
    const arg = stripOuterParens(m[1]);
    if (Number(m[2]) % 2 === 0 && /[a-z]/i.test(arg) && !hasTarget(arg) && !nonnegative.includes(`${arg} ≥ 0`)) nonnegative.push(`${arg} ≥ 0`);
  }
  for (const m of answer.matchAll(/\bln\(((?:[^()]|\([^()]*\))*)\)/g)) {
    let arg = m[1].trim();
    const scaled = arg.match(/^(.+?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (scaled && !/[+-]/.test(scaled[1].replace(/^\(.*\)$/, ''))) arg = stripOuterParens(scaled[1]);
    if (/[a-z]/i.test(arg) && !hasTarget(arg) && !positive.includes(`${arg} > 0`)) positive.push(`${arg} > 0`);
  }
  // A condition that always holds says nothing: 8 + k² ≥ 0 (positive
  // numbers times even powers of the constants) is dropped.
  const alwaysNonnegative = (c) => splitTerms(c.replace(/\s*≥\s*0$/, '').replace(/\s+/g, '')).every(({ signed }) => (
    !signed.startsWith('-') && /^\+?(?:\d+(?:\.\d+)?)?(?:\*?[a-z]\^[2468]|\*?\([^()]*\)\^[2468])*$/i.test(signed) && signed.replace(/^\+/, '') !== ''
  ));
  const kept = nonnegative.filter((c) => !alwaysNonnegative(c));
  return { nonzero, positive, nonnegative: kept, all: [...nonzero, ...positive, ...kept] };
}
// x = 0 or x = ±√a, for a ≥ 0: where a < 0 the root without a radical is
// still a solution, and the step says so (x³ − ax = 0 has x = 0 for every a).
function onlyRealRoots(rel, conditions) {
  if (!rel || !conditions?.nonnegative?.length) return [];
  const parts = rel.split(/\s+or\s+/);
  const plain = parts.filter((p) => !/√|\^\(1\/\d+\)/.test(p));
  if (!plain.length || plain.length === parts.length) return [];
  const negated = conditions.nonnegative.map((c) => c.replace('≥', '<').replace('≤', '>'));
  return [`If ${negated.map((c) => mark(c)).join(' or ')}, the square root is not real, and ${plain.map((p) => mark(p.trim())).join(' and ')} ${plain.length === 1 ? 'is the only real solution' : 'are the only real solutions'}.`];
}

// What the equation says when a constant it divides by is 0: e^(0·x) = b is
// 1 = b, a*x + b = 0 is b = 0. Only when x drops out.
function zeroCase(expression, condition, target) {
  const letter = condition.replace(' ≠ 0', '');
  if (!/^[a-z]$/i.test(letter)) return null;
  try {
    const [l, r] = expression.split('=');
    const at = (side) => math.simplify(side.replace(new RegExp(`(?<![a-z])${letter}(?![a-z])`, 'g'), '0')).toString().replace(/\s*([*/])\s*/g, '$1');
    const [L, R] = [at(l), at(r)];
    // The equation itself divides by the constant (x/a + x/b = 1): at 0 it
    // means nothing, and the condition says so already.
    if (/Infinity|NaN/.test(`${L}${R}`)) return null;
    // x is still there (a·x² + b·x + c at a = 0): a different equation.
    if (new RegExp(`(?<![a-z])${target}(?![a-z])`).test(`${L}=${R}`)) {
      return `If ${mark(`${letter} = 0`)}, the equation is ${mark(`${beautify(L)} = ${beautify(R)}`)} instead, which is solved on its own.`;
    }
    const shown = mark(`${beautify(L)} = ${beautify(R)}`);
    const opening = `If ${mark(`${letter} = 0`)}, the equation is ${shown}, with no ${mark(target)} in it`;
    const num = (t) => { try { const v = math.evaluate(String(t)); return typeof v === 'number' ? v : NaN; } catch { return NaN; } };
    const [nl, nr] = [num(L), num(R)];
    if (Number.isFinite(nl) && Number.isFinite(nr)) {
      return nl === nr ? `${opening}: every ${mark(target)} is a solution.` : `${opening}, and it is false: there is no solution.`;
    }
    return `${opening}: every ${mark(target)} is a solution when ${shown} holds, and none is otherwise.`;
  } catch {
    return null;
  }
}

// A constant that floating point gets wrong, 10^20 + 1 − 10^20 + 1: exactly
// 2, but 1 in doubles, where the large terms swallow the small ones. Every
// check by substitution is done in doubles, so ln(((10^20 + 1 − 10^20 + 1)x
// + 1)^3) = 3 had its true root (e − 1)/2 rejected and was answered "No
// solution" (found December 2026). Such a constant is worked out exactly
// (whole numbers and fractions, by Algebrite) and written in its place.
// Returns { equation, step }, or null when no constant needs it.
async function exactConstants(expression) {
  if (!/\d{16,}|\^\s*\(?\s*\d{2,}/.test(expression)) return null;
  const sides = expression.split('=');
  if (sides.length !== 2) return null;
  const strip = (n) => (n.type === 'ParenthesisNode' ? strip(n.content) : n);
  const arithmetic = (n) => {
    const u = strip(n);
    if (u.type === 'ConstantNode') return typeof u.value === 'number';
    return u.type === 'OperatorNode' && ['+', '-', '*', '/', '^'].includes(u.op) && u.args.every(arithmetic);
  };
  try {
    const Algebrite = await loadAlgebrite();
    const found = [];
    const rewritten = sides.map((side) => {
      const tree = math.parse(side);
      const replace = new Map();
      const visit = (n) => {
        if (arithmetic(n) && strip(n).type !== 'ConstantNode') {
          const text = n.toString().replace(/\s+/g, '');
          const float = n.evaluate();
          // Nothing to compare with when the doubles overflow (10^(10^10)),
          // and nothing Algebrite should be asked to write out.
          if (typeof float !== 'number' || !Number.isFinite(float)) return;
          const exact = String(Algebrite.run(text)).trim();
          const m = exact.match(/^(-?\d+)(?:\/(\d+))?$/);
          if (m) {
            const value = Number(m[1]) / Number(m[2] || 1);
            if (Math.abs(float - value) > 1e-12 * Math.max(1, Math.abs(value))) {
              replace.set(n, exact);
              found.push(`${beautify(strip(n).toString().replace(/\s*([\^/*])\s*/g, '$1'))} = ${exact}`);
            }
          }
          return;
        }
        n.forEach((child) => visit(child));
      };
      visit(tree);
      if (!replace.size) return side;
      // A whole number takes the constant's place as it is; a negative one or
      // a fraction keeps its brackets.
      const written = (exact) => (/^\d+$/.test(exact) ? exact : `(${exact})`);
      return tree.transform((n) => (replace.has(n) ? math.parse(written(replace.get(n))) : n)).toString({ implicit: 'show' }).replace(/\s+/g, '');
    });
    if (!found.length) return null;
    // mathjs writes a number of 22 digits or more as 1e+21, which the
    // engines read as 1·e + 21: leave such an equation as it was typed.
    if (rewritten.some((side) => /\de[+-]?\d/.test(side))) return null;
    return {
      equation: rewritten.join('='),
      step: `Work out the constant exactly first: ${found.map((f) => mark(f)).join(', ')}. (A calculator rounds numbers this far apart in size, and would get it wrong.)`,
    };
  } catch {
    return null;
  }
}

async function solveEquation(expression, options = {}) {
  const variable = extractVariable(expression);
  let steps = [];
  let answer = '';
  let solutions = [];

  // An "=" with nothing on one side is not an equation ("=", "x =", "= 5"):
  // say so, rather than "No real solution found" from scanning () - () = 0.
  const [lhsRaw = '', rhsRaw = ''] = expression.split('=');
  if (!lhsRaw.trim() || !rhsRaw.trim()) {
    return parseError({
      input: expression,
      hint: 'An equation needs an expression on both sides of "=".',
      tips: [`For example: ${mark('2x + 5 = 11')}, or ${mark('x^2 - 4 = 0')}.`],
    });
  }

  const exactRead = await exactConstants(expression);
  if (exactRead) {
    const inner = await solveEquation(exactRead.equation, options);
    return Array.isArray(inner?.steps) && inner.steps.length ? { ...inner, steps: [exactRead.step, ...inner.steps] } : inner;
  }

  // One equation in two (or more) unknowns — "2x + 3y = 6", "y - 3 = 2x
  // (solve for y)" — describes a relationship, not a number. Solve for the
  // requested unknown (or the first one) IN TERMS OF the others, and say so.
  // The old path took the first letter as "the" variable and, via the y=…
  // extractor, once answered "6".
  const letters = new Set(
    (expression.replace(/\b(?:sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|nthRoot|nthroot|abs|log|log10|log2|ln|exp|pi|e)\b/gi, '')
      .match(/[a-z]/gi) || []).map((c) => c.toLowerCase())
  );
  if (letters.size >= 2) {
    // With no "solve for", an equation in x and y is solved for y, as a
    // textbook does: 2x + 3y = 6 reads as the line y = −2x/3 + 2, not
    // x = −3y/2 + 3. When y cannot be isolated, x is tried instead.
    const asked = options.solveFor && letters.has(options.solveFor) ? options.solveFor : null;
    const xy = letters.size === 2 && letters.has('x') && letters.has('y');
    let requested = asked || (xy ? 'y' : letters.has('y') && !letters.has('x') ? 'y' : variable);
    let solved = await solveForVariable(expression, requested);
    if (!solved?.relation && !asked && requested !== variable) {
      requested = variable;
      solved = await solveForVariable(expression, requested);
    }
    const others = [...letters].filter((v) => v !== requested).sort();
    const rel = solved?.relation;
    const vars = (list) => (list.length > 1 ? `${list.slice(0, -1).map((v) => mark(v)).join(', ')} and ${mark(list[list.length - 1])}` : list.map((v) => mark(v)).join(''));
    // x with the constants a and b (a*x + b = 0, e^(a*x) = b) is solved for x
    // with a and b held fixed: they are not unknowns (1.71.1; the steps said
    // "one equation in 3 unknowns"). x with y is a relation between two.
    const withConstants = /^[xyz]$/.test(requested) && !others.some((v) => /^[xyz]$/.test(v));
    const constantsLine = `${others.length === 1 ? `The letter ${mark(others[0])} is a constant` : `The letters ${vars(others)} are constants`}: treat ${others.length === 1 ? 'it as a fixed number' : 'them as fixed numbers'} and solve for ${mark(requested)} in terms of ${others.length === 1 ? 'it' : 'them'}.`;
    // When the answer holds (review of 1.71.1): a constant it divides by is
    // not 0, and a logarithm's argument is positive. x = ln(b)/a is the
    // answer for a ≠ 0 and b > 0; at a = 0, e^(0·x) = b is 1 = b, which no
    // value of x decides. Read off the answer itself.
    const conditions = rel && withConstants ? constantConditions(rel, requested, expression, solved.divisor) : null;
    // What undoing a function needed (√x = a needs a ≥ 0, sin(x) = a needs
    // −1 ≤ a ≤ 1, x/(x + a) = b needs a ≠ 0): stated first, with its reason.
    if (conditions && solved.requires?.length) {
      const extra = solved.requires;
      const own = new Set(extra.map(([c]) => c));
      for (const key of ['nonzero', 'positive', 'nonnegative']) conditions[key] = conditions[key].filter((c) => !own.has(c));
      conditions.extra = extra;
      conditions.all = [...extra.map(([c]) => c), ...conditions.all.filter((c) => !own.has(c))];
    }
    // −a ≥ 0 reads a ≤ 0; −1 ≤ a + 2 ≤ 1 reads −3 ≤ a ≤ −1.
    if (conditions) {
      const tidied = new Map();
      for (const c of conditions.all) tidied.set(c, await tidyCondition(c));
      conditions.all = [...new Set(conditions.all.map((c) => tidied.get(c)))];
    }
    const zeroCases = conditions ? conditions.nonzero.map((c) => zeroCase(expression, c, requested)).filter(Boolean) : [];
    const conditionText = conditions && conditions.all.length ? conditions.all.join(' and ') : '';
    if (rel) {
      return {
        steps: [
          withConstants
            ? constantsLine
            : `This is one equation in ${letters.size} unknowns (${[...letters].sort().map((v) => mark(v)).join(', ')}) — it has infinitely many solutions, one for every value of ${vars(others)}. So we solve for ${mark(requested)} in terms of ${vars(others)}.`,
          ...(solved.logStep
            ? [`Isolate the exponential and take the natural logarithm of both sides: ${mark(solved.logStep)}`]
            : solved.undoSteps ? solved.undoSteps : [`Rewrite as an equation set to zero: ${mark(rhsRaw.trim() === '0' ? `${beautify(lhsRaw.trim())} = 0` : `${beautify(`(${lhsRaw.trim()}) - (${rhsRaw.trim()})`)} = 0`)}`]),
          ...(solved.factored ? [`Factor, and set each factor to zero: ${mark(`${solved.factored} = 0`)}`] : []),
          ...(solved.droppedComplex ? [`Over the real numbers, keep the real roots (the others involve ${mark('i')}, the imaginary unit).`] : []),
          ...(solved.logStep === rel ? [] : [`Isolate ${mark(requested)}: ${mark(rel)}`]),
          ...(conditionText ? [`This holds for ${conditions.all.map((c) => mark(c)).join(' and ')}: ${[
            ...[...new Set((conditions.extra || []).map(([, why]) => why))],
            conditions.nonzero.length ? 'a number cannot be divided by 0' : '',
            conditions.positive.length ? 'a logarithm is defined only for a positive argument' : '',
            conditions.nonnegative.length ? 'a square root of a negative number is not real' : '',
          ].filter(Boolean).join(', and ')}.`] : []),
          ...zeroCases,
          ...onlyRealRoots(rel, conditions),
          `Check: substituting each root back into ${mark(beautify(expression))} balances both sides wherever the root is a real number ✓`,
        ],
        answer: conditionText ? `${rel}, for ${conditionText}` : rel,
        tips: withConstants
          ? [
            `${others.length === 1 ? `${mark(others[0])} stands` : `${vars(others)} stand`} for fixed numbers: put numbers in their place and the same steps give a single value of ${mark(requested)}.`,
            ...(conditions?.positive.length ? [`${mark('e^u')} is positive for every ${mark('u')}, so where ${conditions.positive.map((c) => mark(c.replace(' > 0', ' ≤ 0'))).join(' or ')} there is no real solution.`] : []),
          ]
          : [
            `To pin down a single value you need a second equation — enter both as a system, e.g. "${expression.trim()}; ${requested} - ${others[0]} = 1".`,
            'An equation in two unknowns is a curve (here a line if it is linear); solving for one variable gives the rule for that curve.',
          ],
        common_mistakes: withConstants
          ? ['Treating the constants as unknowns to solve for: only the variable is solved for, the constants stay in the answer.']
          : ['Expecting a single number from an equation with more unknowns than equations.'],
        graph: null,
      };
    }
    if (withConstants) {
      return unsupported({
        input: expression,
        reason: `${constantsLine} This equation could not be rearranged for ${mark(requested)} with ${others.length === 1 ? 'the constant left as a letter' : 'the constants left as letters'}.`,
        answer: `Solving for ${requested} with ${others.length === 1 ? `the constant ${others[0]}` : `the constants ${others.join(', ')}`} left as ${others.length === 1 ? 'a letter' : 'letters'} is not supported for this equation`,
        tips: [`Give ${vars(others)} ${others.length === 1 ? 'a number' : 'numbers'} to solve one case.`],
      });
    }
    return unsupported({
      input: expression,
      reason: `This is one equation in ${letters.size} unknowns (${[...letters].sort().join(', ')}) and it could not be rearranged for ${requested} symbolically.`,
      answer: `Infinitely many solutions — one equation cannot fix ${letters.size} unknowns`,
      tips: [`Add a second equation and enter both as a system: "${expression.trim()}; ${[...letters].sort()[0]} - ${[...letters].sort()[1]} = 1".`],
    });
  }

  // 0. |g(x)| = c: the two-case rule. The numeric root scan found x = −1 and
  // x = 4 for |2x − 3| = 5 but explained it as "search for where the
  // expression crosses zero" — the answer without the governing idea
  // (September 2026 review, batch 2).
  const viaAbs = await solveAbsoluteValueEquation(expression, variable);
  if (viaAbs) {
    ({ steps, answer, solutions } = viaAbs);
  }

  // 0b. Several absolute values of linear insides, |x| + |x − 2| = 4: the
  // number line split where each inside is 0, solved piece by piece (1.76.0).
  if (!answer && (expression.match(/(?<![a-z])abs\s*\(/gi) || []).length >= 2) {
    const viaPieces = await solveAbsPiecewise(expression, variable);
    if (viaPieces) ({ steps, answer, solutions } = viaPieces);
  }

  // 1. Linear equations: the textbook inverse-operations walkthrough in exact
  // fractions (clear fractions or distribute, collect, isolate, divide).
  // Quadratics go to the Algebrite path below, which shows the factoring or
  // the discriminant and formula.
  if (!answer) {
    const viaLinear = solveLinearEquation(expression, variable);
    if (viaLinear) {
      ({ steps, answer, solutions } = viaLinear);
    }
  }

  // 1a. One exponential with a linear exponent — e^(2x) = 7, 3·2^(x+1) − 4
  // = 20 — is isolated and both sides are logged: x = ln(7)/2, not ln(√7)
  // from the substitution below, nor 0.5365 from the numeric scan for
  // e^(3x) = 5 (October 2026 test list).
  if (!answer) {
    const viaLog = solveSingleExponential(expression, variable);
    if (viaLog) {
      ({ steps, answer, solutions } = viaLog);
    }
  }

  // 1a'. Two single powers, 4^x = 8^(x − 1) or 2^x = 3^(x − 1): exponents
  // equated in a common base, else both sides logged (1.75.0).
  if (!answer) {
    const viaTwo = await solveTwoPowers(expression, variable);
    if (viaTwo) ({ steps, answer, solutions } = viaTwo);
  }

  // 1b. A polynomial in e^x — e^(2x) − 3e^x + 2 = 0 — is solved by the
  // substitution u = e^x, so the answer is ln 2, not 0.6931 from the numeric
  // scan. (September 2026 audit row G09.)
  if (!answer) {
    const viaU = await solveViaExpSubstitution(expression, variable);
    if (viaU) {
      ({ steps, answer, solutions } = viaU);
    } else {
      // 9^x − 3^(x+1) − 4 = 0: every power written in base 3 first (1.75.0).
      const common = rewriteToCommonBase(expression, variable);
      const viaCommon = common ? await solveViaExpSubstitution(common.equation, variable) : null;
      if (viaCommon && viaCommon.solutions.every((x) => satisfiesEquation(expression, variable, x))) {
        ({ steps, answer, solutions } = viaCommon);
        steps = [`Write every power in base ${mark(String(common.base))}: ${common.rewrites.map((r) => mark(r)).join(', ')}.`, ...steps];
      }
    }
  }

  // 1c. An equation in logarithms — ln(x) = 1, ln(x)² = 4, log(x) + log(x − 3)
  // = 1 — is solved exactly by substituting u for the logarithm (one
  // argument) or combining the logarithms into one (several arguments), so
  // the answer is e, not 2.7183 from the numeric scan.
  if (!answer) {
    const viaLog = await solveViaLogSubstitution(expression, variable);
    if (viaLog) {
      ({ steps, answer, solutions } = viaLog);
    }
  }

  // 1d. One square root of the variable — sqrt(x + 2) = x — is isolated,
  // the domain stated, both sides squared, the polynomial solved, and every
  // candidate checked in the original so the extraneous root is rejected
  // with the reason shown (the numeric scan gave the answer with none of it).
  if (!answer) {
    const viaRadical = await solveViaRadicalIsolation(expression, variable);
    if (viaRadical) {
      ({ steps, answer, solutions } = viaRadical);
    }
  }

  // 1d'. Two square roots, √x + √(x − 5) = 5: isolate one, square, solve
  // the one-root equation left, check in the original (1.75.0).
  if (!answer && (expression.match(/(?<![a-z])sqrt\s*\(/gi) || []).length === 2) {
    const viaTwo = await solveTwoRadicals(expression, variable, (eq) => solveEquation(eq, { ...options, internal: true }));
    if (viaTwo) ({ steps, answer, solutions } = viaTwo);
  }

  // 1e. One power with a fractional exponent — x^(1/3) = −2, x^(2/3) = 4 —
  // isolated and raised to the reciprocal power, exactly. The zero-crossing
  // scan answered x^(1/3) = 0 and x^(1/3) = −2 "No real solution found"
  // (mathjs's cube root of a negative number is complex) and x^(2/3) = 4
  // with x = 8 alone (October 26).
  if (!answer) {
    const viaPower = solvePowerEquation(expression, variable);
    if (viaPower) {
      ({ steps, answer, solutions } = viaPower);
    }
  }

  // 1f. A polynomial in a power of x, x^(2/3) − 5x^(1/3) + 6 = 0 or
  // x^(−2) − x^(−1) − 2 = 0, by u = x^p (1.75.0).
  if (!answer && new RegExp(`(?<![a-z])${variable}\\s*\\^\\s*\\(\\s*-|(?<![a-z])${variable}\\s*\\^\\s*\\(\\s*\\d+\\s*/`).test(expression)) {
    const viaPower = await solvePolynomialInPower(expression, variable);
    if (viaPower) ({ steps, answer, solutions } = viaPower);
  }

  // 2. Algebrite roots — exact solutions (integers, fractions, radicals, complex)
  // for anything the linear path did not take, e.g. x^2 = 9.
  if (!answer) {
    const viaAlgebrite = await solveWithAlgebriteRoots(expression, variable);
    if (viaAlgebrite?.envelope) return viaAlgebrite.envelope;
    if (viaAlgebrite) {
      ({ steps, answer, solutions } = viaAlgebrite);
    }
  }

  // 2b. A polynomial is never left to the zero-crossing scan, which can miss
  // roots lying close together: every root comes from the exact path.
  if (!answer && isEquation(expression)) {
    const [lhs, rhs] = expression.split('=');
    const viaExact = rootsViaPolynomialRoot(null, `(${lhs.trim()}) - (${rhs.trim()})`, variable);
    if (viaExact?.envelope) return viaExact.envelope;
    if (viaExact) ({ steps, answer, solutions } = viaExact);
  }

  // 2b'. Roots found only as decimals, ±1.4142 for ±√2 in
  // (x² − 1)² − 5(x² − 1) + 4 = 0: exact by u = x² when that works (1.75.0).
  if (answer && /≈/.test(answer) && isEquation(expression)) {
    const viaPower = await solvePolynomialInPower(expression, variable);
    if (viaPower && !/≈/.test(viaPower.answer)) ({ steps, answer, solutions } = viaPower);
  }

  // 2c. x/(x − 1) = 1: clearing the denominators leaves 1 = 0, a
  // contradiction — no solution, with the reason. It reached the numeric
  // scan and was answered "No real solution found", which proves nothing.
  // (Last before the scan: x/(x − 2) = 2/(x − 2) is taught above, its
  // candidate x = 2 rejected as extraneous; 1/x = 0 is "never 0" below.)
  if (!answer && isEquation(expression)) {
    const [lhs, rhs] = expression.split('=');
    if (variableInDenominator(`(${lhs.trim()}) - (${rhs.trim()})`, variable) && !neverZeroSide(lhs.trim(), rhs.trim(), variable)) {
      const Algebrite = await loadAlgebrite();
      let numerator = '';
      let difference = '';
      try {
        difference = String(Algebrite.run(`simplify((${lhs.trim()}) - (${rhs.trim()}))`)).trim();
        numerator = String(Algebrite.run(`numerator(rationalize((${lhs.trim()}) - (${rhs.trim()})))`)).trim();
      } catch { numerator = ''; }
      // A difference that is itself a constant (x/(x − 2) = 2/(x − 2)) has
      // its own wording below: the sides differ by 1 everywhere.
      const constantDifference = !new RegExp(`(?<![a-z])${variable}(?![a-z])`).test(difference);
      if (!constantDifference && /^-?\d+(?:\/\d+)?$/.test(numerator) && numerator !== '0') {
        steps = [`Multiply through by the denominators to clear the fractions: ${mark(`${beautify(numerator)} = 0`)}, which is false for every ${mark(variable)}.`, 'Solution: no real solution'];
        answer = `No real solution (clearing the denominators leaves ${beautify(numerator)} = 0)`;
        solutions = [];
      }
    }
  }

  // 2d. A product equal to 0 — (x − 2)·√x = 0, x·ln(x) = x — factor by
  // factor, each root kept where every factor is defined (1.75.0). The scan
  // below missed x = 0 in (x − 2)·√x = 0, which touches 0 without crossing.
  if (!answer && isEquation(expression)) {
    const viaProduct = await solveZeroProduct(expression, variable, (eq) => solveEquation(eq, { ...options, internal: true }));
    if (viaProduct) ({ steps, answer, solutions } = viaProduct);
  }

  // 2e. The unknown appears once, (e^x)^3 = 8 or sqrt(ln(x)) = 2: each
  // operation around it undone in turn, exactly (December 2026).
  if (!answer && isEquation(expression)) {
    const viaInverse = await solveByInverseOperations(expression, variable);
    if (viaInverse) ({ steps, answer, solutions } = viaInverse);
  }

  // 2e'. A real root written in Algebrite's complex-looking form,
  // ±i·(1 − e²)^(1/2) for ±√(e² − 1) in ln(x² + 1) = 2 (its decimals were
  // paired with the wrong signs): the same roots by inverse operations.
  if (answer && /(?<![a-z])i\*/.test(answer) && solutions.length > 0 && solutions.every(Number.isFinite) && isEquation(expression)) {
    const viaInverse = await solveByInverseOperations(expression, variable);
    if (viaInverse && viaInverse.solutions.length === solutions.length) ({ steps, answer, solutions } = viaInverse);
  }

  // 3. Numeric root-finding — last resort.
  if (!answer) {
    const numeric = solveNumerically(expression, variable);
    // An expression that could not be evaluated anywhere is a refusal, not a
    // result; it is returned as its own envelope rather than an answer.
    if (numeric.envelope) return numeric.envelope;
    steps = numeric.steps;
    answer = numeric.answer;
    solutions = numeric.solutions;
  }

  // Extraneous roots. Clearing a denominator symbolically (Algebrite roots)
  // can manufacture a "solution" at which the ORIGINAL equation is undefined: x²/(x−1) = 1/(x−1) + 1
  // yields x = 0 or x = 1, and x = 1 makes both denominators zero. Every
  // real solution is substituted into the original sides; any that leaves a
  // side undefined is dropped, and the step says why.
  if (solutions.length > 0 && isEquation(expression)) {
    const [lhs, rhs] = expression.split('=');
    const definedAt = (side, x) => {
      try {
        // (−8)^(2/3) is 4: the real odd root, not mathjs's complex one.
        const v = math.evaluate(realOddRoots(side), { [variable]: x });
        return typeof v === 'number' && Number.isFinite(v);
      } catch {
        return false;
      }
    };
    // An exact root is rounded when it is evaluated, so 1 + √2 can miss the
    // zero of x − 1 − √2 and leave a finite, meaningless value there.
    const denominators = [...denominatorsOf(lhs, variable), ...denominatorsOf(rhs, variable)];
    const atDenominatorZero = (x) => denominators.some((d) => denominatorZeroNear(d, x, 1e-9 * (1 + Math.abs(x))) !== null);
    const extraneous = solutions.filter((x) => Number.isFinite(x) && (!definedAt(lhs, x) || !definedAt(rhs, x) || atDenominatorZero(x)));
    if (extraneous.length > 0) {
      const keep = solutions.filter((x) => !extraneous.includes(x));
      // Written back from a number, so = only when the number shown solves it.
      const exactly = (x) => {
        try {
          const shown = { [variable]: Number(formatNumber(x)) };
          const [l, r] = [math.evaluate(realOddRoots(lhs), shown), math.evaluate(realOddRoots(rhs), shown)];
          return typeof l === 'number' && typeof r === 'number' && Math.abs(l - r) <= 1e-12 * (1 + Math.abs(l));
        } catch { return false; }
      };
      const kept = keep.map((x) => `${variable} ${exactly(x) ? '=' : '≈'} ${formatNumber(x)}`);
      steps = [
        ...steps,
        `Check each candidate in the ORIGINAL equation: ${extraneous.map((x) => `${variable} = ${formatNumber(x)}`).join(', ')} leave${extraneous.length === 1 ? 's' : ''} the original equation undefined (a denominator of zero, or an even root or logarithm of a negative number), so ${extraneous.length === 1 ? 'it is' : 'they are'} extraneous and ${extraneous.length === 1 ? 'is' : 'are'} rejected.`,
        keep.length > 0 ? `Solution: ${kept.join('  or  ')}` : 'No solution: every candidate is extraneous.',
      ];
      answer = keep.length > 0 ? kept.join('  or  ') : 'No solution (every candidate makes the original equation undefined)';
      solutions = keep;
    }
  }

  // Verify by substitution, and show it: the check a student is expected to
  // do, and the proof that the listed solutions are solutions.
  if (solutions.length > 0 && solutions.length <= 4 && isEquation(expression) && !steps.some((st) => /^Check /.test(st))) {
    const [lhs, rhs] = expression.split('=');
    const at = (side, x) => {
      try {
        const y = math.evaluate(side, { [variable]: x });
        return typeof y === 'number' && Number.isFinite(y) ? y : null;
      } catch {
        return null;
      }
    };
    const checks = solutions
      .filter(Number.isFinite)
      .map((x) => ({ x, l: at(lhs, x), r: at(rhs, x) }))
      .filter((c) => c.l !== null && c.r !== null && Math.abs(c.l - c.r) <= 1e-6 * (1 + Math.abs(c.l)));
    if (checks.length === solutions.filter(Number.isFinite).length && checks.length > 0) {
      steps = [
        ...steps,
        `Check in the original equation: ${checks.map((c) => `${variable} ${Math.abs(Number(formatNumber(c.x)) - c.x) <= 1e-12 * (1 + Math.abs(c.x)) ? '=' : '≈'} ${formatNumber(c.x)} gives ${absBars(beautify(lhs.trim()))} = ${formatNumber(c.l)} and ${absBars(beautify(rhs.trim()))} = ${formatNumber(c.r)}`).join('; ')} ✓`,
      ];
    }
  }

  const guidance = equationGuidance(steps, expression, answer);
  // What the equation's own denominators and logarithms exclude: said
  // first, checked against the solutions, and kept with the answer
  // (x = 7/2, where x ≠ 2). An answer with conditions on constants
  // (", for a ≠ 0") already carries its own.
  // Only on the answer a student reads: callers inside the solvers parse
  // the answer (an inequality's zeros, a factor's roots).
  if (!options.internal && isEquation(expression) && steps.length > 0 && !/,\s(?:for|where)\s|identity/.test(answer) && !steps.some((st) => /^(?:Restriction first|Before simplifying, note where)/.test(stripMathMarkers(st)))) {
    const restriction = equationRestrictions(expression, variable);
    const listed = /^[a-z] (?:=|≈) /.test(answer) && solutions.length > 0 && solutions.every(Number.isFinite);
    if (restriction && (!listed || solutions.every((x) => restriction.holds(x)))) {
      steps = [restriction.step, ...steps];
      if (listed) {
        steps.push(`${solutions.length > 1 ? 'Each solution satisfies' : 'The solution satisfies'} the restriction ${restriction.marked} ✓`);
        answer = `${answer}, where ${restriction.text}`;
      }
    }
  }
  return {
    steps: steps.length > 0 ? steps : [`Solve ${beautify(expression)}`, `Result: ${answer}`],
    answer,
    tips: guidance.tips,
    common_mistakes: guidance.common_mistakes,
    graph: solutions.length > 0 ? generateEquationGraph(expression, solutions) : null,
  };
}

function generateEquationGraph(equation, solutions) {
  try {
    const [left, right = '0'] = equation.split('=');
    const variable = extractVariable(equation);
    const points = sampleFunction(left.trim(), variable);
    if (points.length === 0) return null;

    const solutionText =
      solutions.length === 1
        ? `Solution at ${variable} = ${formatNumber(solutions[0])}`
        : `Solutions at ${variable} = ${solutions.map((s) => formatNumber(s)).join(', ')}`;

    return {
      points,
      expression: left.trim(),
      variable,
      solutions,
      title: `Graph of ${beautify(left.trim())}`,
      description: `${solutionText} (where the curve crosses y = ${beautify(right.trim())})`,
    };
  } catch (error) {
    console.error('Equation graph generation error:', error);
    return null;
  }
}
