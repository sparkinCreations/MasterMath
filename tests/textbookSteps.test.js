// December 2026: the working reads the way a textbook breaks the problem
// down. Each test pins one walkthrough that, before, named the method and
// gave the result without the lines in between.

import test from 'node:test';
import assert from 'node:assert/strict';
import { solvePlain } from './helpers/solvePlain.js';

const stepsOf = async (problem, topic) => (await solvePlain(problem, topic)).steps;

test('a definite integral finds F, substitutes each bound and subtracts', async () => {
  const parts = await solvePlain('∫_0^1 x*e^x dx', 'integrals');
  assert.equal(parts.answer, '∫_0^1 (x*e^x) dx = 1');
  const work = parts.steps.join('\n');
  // The antiderivative is worked, indented under its heading, not quoted.
  assert.match(work, /First find the antiderivative of x\*e\^x; the bounds come back in at the end\./);
  assert.match(work, /^ {2}Choose the parts: u = x, dv = e\^x dx$/m);
  assert.match(work, /So F\(x\) = e\^x\*\(x - 1\) \(no \+C: it would cancel in the subtraction\)\./);
  assert.match(work, /Evaluate at the bounds: F\(1\) = e\^1\*\(1 - 1\) = 0 and F\(0\) = e\^0\*\(0 - 1\) = -1\./);
  assert.match(work, /Subtract: F\(1\) − F\(0\) = 0 − \(-1\) = 1\./);

  // A bracketed integrand is a sum of terms, shown once (it was one "table"
  // term with doubled brackets).
  const poly = await solvePlain('∫_0^2 (3x^2 + 2x) dx', 'integrals');
  assert.equal(poly.answer, '∫_0^2 (3x^2 + 2x) dx = 12');
  assert.ok(poly.steps.includes('Evaluate at the bounds: F(2) = 2^3 + 2^2 = 12 and F(0) = 0^3 + 0^2 = 0.'), poly.steps.join(' | '));
  assert.ok(poly.steps.includes('Subtract: F(2) − F(0) = 12 − 0 = 12.'));
  assert.doesNotMatch(poly.steps.join('\n'), /\(\(3x\^2/);

  // One table antiderivative stays on one line; a bound keeps no typed brackets.
  const trig = await stepsOf('∫_0^(π/2) cos(x) dx', 'integrals');
  assert.equal(trig[1], 'First find the antiderivative: ∫(cos(x)) dx = sin(x) (Trig rule). So F(x) = sin(x).');
  assert.ok(trig.includes('Evaluate at the bounds: F(π/2) = sin(π/2) = 1 and F(0) = sin(0) = 0.'));
});

test('the value of a definite integral does not depend on the form shown for F', async () => {
  // The worked F of 1/(x^5 + 1) is a page of surds: the value stays the
  // numeric one, as before the working was shown.
  assert.match((await solvePlain('∫_0^1 1/(x^5+1) dx', 'integrals')).answer, /≈ 0\.8883$/);
});

test('trig derivatives come out in the table forms, in the working too', async () => {
  for (const [problem, answer] of [
    ['d/dx sec(x)', "f'(x) = sec(x)*tan(x)"],
    ['d/dx csc(x)', "f'(x) = -csc(x)*cot(x)"],
    ['d/dx tan(x)^2', "f'(x) = 2tan(x)*sec(x)^2"],
    ['d/dx x^2*sec(x)', "f'(x) = 2x*sec(x) + x^2*sec(x)*tan(x)"],
  ]) {
    assert.equal((await solvePlain(problem, 'derivatives')).answer, answer, problem);
  }
  const product = await stepsOf('d/dx x^2*sec(x)', 'derivatives');
  assert.ok(product.includes('Then u′ = 2x and w′ = sec(x)*tan(x).'), product.join(' | '));
  const chain = await stepsOf('d/dx tan(x)^2', 'derivatives');
  assert.ok(chain.some((s) => /Inner derivative: u′ = d\/dx\[tan\(x\)\] = sec\(x\)\^2\./.test(s)), chain.join(' | '));
});

test('the square root of a function keeps its root on the function', async () => {
  // Was cos(x)/(2sin√(x)), x > 0: the root on the wrong thing and a domain
  // that is not the function's.
  for (const typed of ['d/dx sqrt(sin(x))', 'd/dx sin(x)^(1/2)']) {
    const r = await solvePlain(typed, 'derivatives');
    assert.equal(r.answer, "f'(x) = cos(x)/(2√(sin(x)))", typed);
    assert.doesNotMatch(r.steps.join('\n'), /sin√|Let u = x\)/, typed);
  }
  const steps = await stepsOf('d/dx sqrt(sin(x))', 'derivatives');
  assert.ok(steps.includes('Let u = sin(x) (the inside), so the outer function is sqrt(u).'), steps.join(' | '));
});

test('an exponential equation whose other side is a power of the base compares exponents', async () => {
  assert.deepEqual((await stepsOf('2^x = 8', 'algebra')).slice(0, 3), [
    'The variable appears once, in the exponent of 2^x: isolate that power, then write the other side as a power of 2 too.',
    'Write 8 as a power of 2: 8 = 2^3, so 2^x = 2^3.',
    'Equal powers of the same base have equal exponents: x = 3',
  ]);
  // Neither a whole power of the other: both as powers of the smaller base.
  assert.deepEqual((await stepsOf('9^(x+1) = 27', 'algebra')).slice(1, 4), [
    'Write both sides as powers of 3: 9^(x + 1) = (3^2)^(x + 1) = 3^(2(x + 1)) = 3^(2x + 2) and 27 = 3^3.',
    'Equal powers of the same base have equal exponents: 2x + 2 = 3',
    'Solve the linear equation for x: x = 1/2',
  ]);
  assert.ok((await stepsOf('2^x = 1/8', 'algebra')).includes('Write 1/8 as a power of 2: 1/8 = 2^(-3), so 2^x = 2^(-3).'));
  for (const [problem, answer] of [['4^x = 8', 'x = 3/2'], ['27^x = 1/9', 'x = -2/3'], ['(1/2)^x = 8', 'x = -3'], ['8^(2x-1) = 4', 'x = 5/6']]) {
    assert.equal((await solvePlain(problem, 'algebra')).answer, answer, problem);
  }
  // Its tips are the common-base ones, with the student's own exponents.
  const r = await solvePlain('4^x = 8', 'algebra');
  assert.match(r.tips[0], /^When both bases are powers of one number/);
  assert.equal(r.tips[1], 'Here: 2x = 3, so x = 3/2.');
  // Not a power of the base: logarithms, as before.
  assert.match((await stepsOf('5^x = 7', 'algebra'))[1], /^Take ln of both sides/);
});

test('a limit at infinity shows the fraction after dividing by the highest power', async () => {
  const same = await stepsOf('lim x->infinity (3x^2+1)/(2x^2-5)', 'limits');
  assert.ok(same.includes('Divide every term of the numerator and the denominator by x^2, the highest power: (3x^2 + 1)/(2x^2 - 5) = (3 + 1/x^2)/(2 - 5/x^2).'), same.join(' | '));
  assert.ok(same.includes('As x → ∞, a constant over a power of x → 0: 1/x^2 → 0, 5/x^2 → 0. That leaves the leading coefficients 3/2.'));
  const lower = await stepsOf('lim x->infinity (x+1)/(x^2+1)', 'limits');
  assert.ok(lower.some((s) => /\(x \+ 1\)\/\(x\^2 \+ 1\) = \(1\/x \+ 1\/x\^2\)\/\(1 \+ 1\/x\^2\)\./.test(s)), lower.join(' | '));
  assert.ok(lower.includes('So the limit is 0/1 = 0 — the denominator grows faster.'));
  // A higher degree on top: the leading behaviour by name, never (1/1)·x.
  const higher = await solvePlain('lim x->-infinity (x^3+1)/(2-x^2)', 'limits');
  assert.match(higher.answer, /= ∞$/);
  const work = higher.steps.join('\n');
  assert.match(work, /\(x\^3 \+ 1\)\/\(2 - x\^2\) = \(x \+ 1\/x\^2\)\/\(-1 \+ 2\/x\^2\)/);
  assert.match(work, /the quotient behaves like -x, which grows without bound/);
  assert.doesNotMatch(work, /\(1\/1\)|\/1\b(?! =)/);
  assert.doesNotMatch((await stepsOf('lim x->infinity (x^2+1)/x', 'limits')).join('\n'), /\)\/1\./);
});

test('partial fractions set up the constants, clear the denominators and find each one', async () => {
  const steps = await stepsOf('∫ 1/(x^2-1) dx', 'integrals');
  assert.deepEqual(steps.slice(2, 6), [
    'Write one fraction for each factor, with unknown constants on top: 1/(x^2 - 1) = A/(x + 1) + B/(x - 1).',
    'Multiply both sides by (x + 1)(x - 1) to clear the denominators: 1 = A(x - 1) + B(x + 1).',
    'This holds for every x, so substitute each root: every term but one is 0 there. x = -1 gives 1 = -2A, so A = -1/2; x = 1 gives 1 = 2B, so B = 1/2.',
    'Partial fractions: 1/(x^2 - 1) = -1/2·1/(x + 1) + 1/2·1/(x - 1).',
  ]);
  // The leading coefficient is part of the factorisation: 2x^2 - 2 was
  // shown equal to (x + 1)(x - 1).
  const led = await stepsOf('∫ 1/(2x^2-2) dx', 'integrals');
  assert.match(led[1], /2x\^2 - 2 = 2\(x \+ 1\)\(x - 1\)\.$/);
  assert.ok(led.includes('Multiply both sides by 2(x + 1)(x - 1) to clear the denominators: 1 = 2A(x - 1) + 2B(x + 1).'), led.join(' | '));
  // A constant of 0 has no fraction (it was printed as "0·1/(x + 1)").
  const cancelled = await solvePlain('∫ (x+1)/(x^2-1) dx', 'integrals');
  assert.equal(cancelled.answer, '∫((x + 1)/(x^2 - 1)) dx = ln|x - 1| + C');
  assert.ok(cancelled.steps.includes('A = 0: that factor cancels with the numerator, so it has no fraction.'));
  assert.ok(cancelled.steps.includes('Partial fractions: (x + 1)/(x^2 - 1) = 1/(x - 1).'));
  // A denominator typed in factors is not "factored" into itself.
  const typed = await stepsOf('∫ (x+3)/((x-1)*(x-2)*(x-3)) dx', 'integrals');
  assert.match(typed[1], /whose denominator is a product of distinct linear factors\.$/);
  assert.ok(typed.some((s) => /x = 1 gives 4 = 2A, so A = 2; x = 2 gives 5 = -B, so B = -5; x = 3 gives 6 = 2C, so C = 3\./.test(s)));
  // Surd roots keep the cover-up sentence, written with √.
  const surd = await stepsOf('∫ 1/(x^2-2) dx', 'integrals');
  assert.match(surd[1], /x\^2 - 2 = \(x \+ √2\)\(x - √2\)\.$/);
  assert.match(surd[2], /the cover-up method/);
});

test('an expansion is multiplied out term by term', async () => {
  assert.deepEqual(await stepsOf('expand (x+2)*(x-3)', 'algebra'), [
    'Expand: (x + 2)*(x - 3)',
    'Multiply each term of the first bracket by each term of the second: (x + 2)(x - 3) = x·x + x·(-3) + 2·x + 2·(-3).',
    'That is x^2 - 3x + 2x - 6; collect like terms: x^2 - x - 6.',
    'Result: x^2 - x - 6 (confirmed numerically at several values).',
  ]);
  const cube = await stepsOf('expand (x+2)^3', 'algebra');
  assert.equal(cube[1], 'A power is a repeated product: (x + 2)^3 = (x + 2)(x + 2)(x + 2).');
  assert.ok(cube.includes('That is x^3 + 2x^2 + 4x^2 + 8x + 4x + 8; collect like terms: x^3 + 6x^2 + 12x + 8.'), cube.join(' | '));
  assert.ok((await stepsOf('expand 3*(x+2)', 'algebra')).includes('Distribute — the single term multiplies every term in the bracket: 3(x + 2) = 3·x + 3·2 = 3x + 6.'));
  // A subtracted bracket changes every sign, and the pieces are added last.
  const mixed = await solvePlain('expand (x+1)*(x-1) - (x-2)^2', 'algebra');
  assert.equal(mixed.answer, '4x - 5');
  assert.ok(mixed.steps.includes('The minus sign in front changes every sign: −(x^2 - 4x + 4) = -x^2 + 4x - 4.'));
  assert.ok(mixed.steps.includes('Put the pieces together and collect like terms: (x^2 - 1) + (-x^2 + 4x - 4) = 4x - 5.'));
  // A fourth power or higher of two terms: the binomial theorem.
  const fourth = await solvePlain('expand (2x-1)^4', 'algebra');
  assert.equal(fourth.answer, '16x^4 - 32x^3 + 24x^2 - 8x + 1');
  assert.ok(fourth.steps.includes('Here a = 2x and b = -1: (2x - 1)^4 = (2x)^4 + 4·(2x)^3·(-1) + 6·(2x)^2·(-1)^2 + 4·2x·(-1)^3 + (-1)^4.'), fourth.steps.join(' | '));
  // Not a product of polynomials: the one-line description, as before.
  assert.equal((await stepsOf('expand (x+1)/(x-1)', 'algebra'))[1], 'Multiply out every product of sums, then collect like terms.');
});

test('x times a root of a quadratic is a u-substitution, not a triangle', async () => {
  for (const [problem, u, answer] of [
    ['∫ x*sqrt(x^2+1) dx', 'u = x^2 + 1', '∫(x*sqrt(x^2 + 1)) dx = 1/3*(x^2 + 1)^(3/2) + C'],
    ['∫ x*sqrt(4-x^2) dx', 'u = 4 - x^2', '∫(x*sqrt(4 - x^2)) dx = -1/3*(4 - x^2)^(3/2) + C'],
    ['∫ x/sqrt(x^2+9) dx', 'u = x^2 + 9', '∫(x/sqrt(x^2 + 9)) dx = √(x^2 + 9) + C'],
    ['∫ x/sqrt(1-x^2) dx', 'u = 1 - x^2', '∫(x/sqrt(1 - x^2)) dx = -√(1 - x^2) + C'],
  ]) {
    const r = await solvePlain(problem, 'integrals');
    assert.equal(r.answer, answer, problem);
    assert.ok(r.steps.some((s) => s.startsWith(`Let ${u}. Then du = `)), `${problem}: ${r.steps.join(' | ')}`);
    assert.doesNotMatch(r.steps.join('\n'), /θ/, problem);
  }
  // With no x outside there is no du: the trigonometric substitution stays.
  assert.match((await stepsOf('∫ sqrt(1-x^2) dx', 'integrals')).join('\n'), /x = sin θ/);
  assert.match((await stepsOf('∫ x^2/sqrt(1-x^2) dx', 'integrals')).join('\n'), /x = sin θ/);
  // A differential that is a sum keeps its brackets.
  assert.ok((await stepsOf('∫ (2x+1)*sqrt(x^2+x) dx', 'integrals')).some((s) => s.startsWith('Let u = x^2 + x. Then du = (2x + 1) dx — ')));
});

test('a polynomial times a decaying exponential is proved to go to 0', async () => {
  // main (1.76.4) claims a limit at infinity only when it is proved; the
  // growth rates read a linear exponent, so F = -1/2*(x^2 + 1)*e^(-x^2) was
  // unproved and this integral, the example of 1.78.0, was refused.
  const { provedLimitAtInfinity } = await import('../src/lib/solvers/limits/infinity.js');
  assert.deepEqual(provedLimitAtInfinity('-1/2*e^(-x^2)*(x^2 + 1)', 'x', 1), { value: 0, how: 'growth' });
  assert.deepEqual(provedLimitAtInfinity('x^5*e^(-x^3)', 'x', 1), { value: 0, how: 'growth' });
  assert.deepEqual(provedLimitAtInfinity('x/e^(x^2)', 'x', 1), { value: 0, how: 'growth' });
  // Not a decay: the exponents cancel, or the exponent runs the other way.
  assert.equal(provedLimitAtInfinity('e^(x^2)*e^(-x^2)*x', 'x', 1), null);
  assert.equal(provedLimitAtInfinity('x^5*e^(-x^3)', 'x', -1), null);
  assert.equal(provedLimitAtInfinity('e^(x^2)/x', 'x', 1), null);
  const r = await solvePlain('∫_0^∞ x^3*e^(-x^2) dx', 'integrals');
  assert.equal(r.status, 'solved');
  assert.equal(r.answer, '∫_0^∞ (x^3*e^(-x^2)) dx = 1/2 (= 0.5)');
});

test('the power rule shows its n, and the n + 1 or n − 1 it makes', async () => {
  // Integrals: the exponent goes up by one and divides.
  assert.equal((await stepsOf('∫ 3x^2 dx', 'integrals'))[1], 'Power rule with n = 2 (∫x^n dx = x^(n+1)/(n+1)): ∫(3x^2) dx = 3·x^(2 + 1)/(2 + 1) = x^3.');
  // A root or a power in a denominator is written as a power first; 1/x^3
  // went to partial fractions ("x^3 = x^3").
  const cube = await solvePlain('∫ 1/x^3 dx', 'integrals');
  assert.equal(cube.steps[1], 'Write 1/x^3 as x^(-3). Power rule with n = -3 (∫x^n dx = x^(n+1)/(n+1)): ∫(x^(-3)) dx = x^(-3 + 1)/(-3 + 1) = -1/(2x^2).');
  assert.doesNotMatch(cube.steps.join('\n'), /[Pp]artial fraction/);
  assert.match((await stepsOf('∫ sqrt(x) dx', 'integrals'))[1], /^Write sqrt\(x\) as x\^\(1\/2\)\. Power rule with n = 1\/2 /);
  // The general formula is stated once, with the first term that uses it.
  const sum = (await stepsOf('∫ x^3 + 4x^2 dx', 'integrals')).join('\n');
  assert.equal(sum.match(/∫x\^n dx = x\^\(n\+1\)\/\(n\+1\)/g).length, 1, sum);
  assert.match(sum, /Power rule with n = 2: ∫\(4x\^2\) dx = 4·x\^\(2 \+ 1\)\/\(2 \+ 1\) = 4\/3\*x\^3/);
  // n = −1 is the logarithm, not the power rule.
  assert.doesNotMatch((await stepsOf('∫ 1/x dx', 'integrals')).join('\n'), /Power rule with n/);

  // Derivatives: the exponent comes down and drops by one.
  assert.ok((await stepsOf('d/dx 3x^4 - 2x + 1', 'derivatives')).includes('d/dx(3x^4) = 3·4·x^(4 − 1) = 12x^3'));
  assert.ok((await stepsOf('d/dx sqrt(x)', 'derivatives')).includes('d/dx(sqrt(x)) = (1/2)·x^(1/2 − 1) = 1/(2√x)'));
  assert.ok((await stepsOf('d/dx 1/x^3', 'derivatives')).includes('d/dx(1/x^3) = (-3)·x^(-3 − 1) = -3/(x^4)'));
  // A first power has nothing to bring down.
  assert.ok((await stepsOf('d/dx 5x', 'derivatives')).includes('d/dx(5x) = 5'));
});

test('an odd power of x times a root of a·x² + b is u = a·x² + b, with x² written in u', async () => {
  const r = await solvePlain('∫ x^3*sqrt(x^2+1) dx', 'integrals');
  assert.equal(r.answer, '∫(x^3*sqrt(x^2 + 1)) dx = 1/5*(x^2 + 1)^(5/2) - 1/3*(x^2 + 1)^(3/2) + C');
  assert.deepEqual(r.steps.slice(1, 6), [
    'Substitute for the inside of the root: let u = x^2 + 1. Then du = 2x dx, so x dx = du/2. One x of x^3 goes with dx, and the x^2 left over is written in u: x^2 = u − 1.',
    'Rewrite in u: ∫x^3*sqrt(x^2 + 1) dx = ∫(1/2·u − 1/2)·u^(1/2) du (the factor 1/2 from x dx included).',
    'Multiply out, so each term is a single power of u: ∫(1/2·u^(3/2) − 1/2·u^(1/2)) du.',
    'Power rule on each term, ∫u^n du = u^(n+1)/(n + 1): 1/5·u^(5/2) − 1/3·u^(3/2).',
    'Substitute back u = x^2 + 1: 1/5·(x^2 + 1)^(5/2) − 1/3·(x^2 + 1)^(3/2).',
  ]);
  assert.doesNotMatch(r.steps.join('\n'), /θ/);
  // A higher odd power, a root below, a − x², a coefficient on x².
  const fifth = await solvePlain('∫ x^5*sqrt(1-x^2) dx', 'integrals');
  assert.equal(fifth.status, 'solved'); // refused before
  assert.equal(fifth.answer, '∫(x^5*sqrt(1 - x^2)) dx = -1/7*(1 - x^2)^(7/2) + 2/5*(1 - x^2)^(5/2) - 1/3*(1 - x^2)^(3/2) + C');
  assert.match(fifth.steps[1], /Then du = −2x dx, so x dx = −du\/2\. One x of x\^5 goes with dx, and the x\^4 left over is written in u: x\^4 = \(x\^2\)\^2 = \(1 − u\)\^2\./);
  assert.equal((await solvePlain('∫ x^3/sqrt(x^2+1) dx', 'integrals')).answer, '∫(x^3/sqrt(x^2 + 1)) dx = 1/3*(x^2 + 1)^(3/2) - √(x^2 + 1) + C');
  assert.equal((await solvePlain('∫ 2x^3/(3*sqrt(9-4x^2)) dx', 'integrals')).answer, '∫(2x^3/(3sqrt(9 - 4x^2))) dx = 1/72*(9 - 4x^2)^(3/2) - 3/8*√(9 - 4x^2) + C');
  // A whole power from 3 up is not multiplied out to degree 14.
  assert.equal((await solvePlain('∫ x^3*(x^2+1)^5 dx', 'integrals')).answer, '∫(x^3*(x^2 + 1)^5) dx = 1/14*(x^2 + 1)^7 - 1/12*(x^2 + 1)^6 + C');
  // An even power of x has no x to give du: the trigonometric substitution stays.
  assert.doesNotMatch((await stepsOf('∫ x^2*sqrt(1-x^2) dx', 'integrals')).join('\n'), /let u = 1 - x\^2/);
  // The method itself, on awkward shapes: null unless the shape is exact.
  const { integrateOddPolynomialTimesQuadraticPower: odd } = await import('../src/lib/solvers/integrals/quadraticPower.js');
  for (const term of ['x*sqrt(x^2+1)', 'x^2*sqrt(x^2+1)', 'x^3*sqrt(x^2+x+1)', 'x^3*sqrt(x^2)', 'x^3*(x^2+1)^2', 'x^3/(x^2+1)^3', 'x^3*sqrt(x^2+1)*sqrt(x^2+2)', 'sin(x)*x^3*sqrt(x^2+1)', '(x^3+1)*sqrt(x^2+1)']) {
    assert.equal(odd(term, 'x'), null, term);
  }
  assert.ok(odd('(x^3+x)*(2*x^2-3)^(1/3)', 'x'));
});

test('x times sec², csc², sec·tan or csc·cot is by parts with a table dv', async () => {
  const r = await solvePlain('∫ x*sec(x)^2 dx', 'integrals');
  assert.equal(r.status, 'solved'); // refused before
  assert.equal(r.answer, '∫(x*sec(x)^2) dx = x*tan(x) + ln|cos(x)| + C');
  assert.deepEqual(r.steps.slice(1, 7), [
    'Apply integration by parts (∫u dv = uv − ∫v du):',
    'Choose the parts: u = x, dv = sec²(x) dx. sec²(x) is a derivative from the table, so dv integrates at once, and u becomes a constant when it is differentiated.',
    'Differentiate u and integrate dv: du = dx, v = tan(x)',
    'This gives: ∫x*sec(x)^2 dx = x·tan(x) − ∫(tan(x)) dx',
    'The remaining integral is a logarithm: ∫tan(x) dx = −ln|cos(x)| (write tan(x) as sin(x)/cos(x): the top is minus the derivative of the bottom).',
    'Collect the pieces: x·tan(x) + ln|cos(x)|',
  ]);
  for (const [problem, answer] of [
    ['∫ x*csc(x)^2 dx', '∫(x*csc(x)^2) dx = -x*cot(x) + ln|sin(x)| + C'],
    ['∫ x*sec(x)*tan(x) dx', '∫(x*sec(x)*tan(x)) dx = x*sec(x) - ln|sec(x) + tan(x)| + C'],
    ['∫ x*csc(x)*cot(x) dx', '∫(x*csc(x)*cot(x)) dx = -x*csc(x) + ln|csc(x) - cot(x)| + C'],
    ['∫ (2x+1)*sec(3x)^2 dx', '∫((2x + 1)*sec(3x)^2) dx = 1/3*(2x + 1)*tan(3x) + 2/9*ln|cos(3x)| + C'],
    ['∫ x/cos(x)^2 dx', '∫(x/cos(x)^2) dx = x*tan(x) + ln|cos(x)| + C'],
  ]) {
    assert.equal((await solvePlain(problem, 'integrals')).answer, answer, problem);
  }
  // Each antiderivative differentiates back, at angles on both sides of 0.
  const { integrateByPartsWithTableDerivative: parts } = await import('../src/lib/solvers/integrals/tableParts.js');
  const { math } = await import('../src/lib/solvers/solverUtils.js');
  for (const term of ['x*sec(x)^2', '-3*x*csc(2*x)^2/4', '(1-x)*sec(x)*tan(x)', '(5*x+2)*csc(x/2+1)*cot(x/2+1)', 'x/sin(3*x)^2']) {
    // log(…) in an antiderivative stands for ln|…|, as everywhere in the solver.
    const F = parts(term, 'x').antiderivative.replace(/log\(/g, 'log(abs(').replace(/abs\(((?:[^()]|\([^()]*\))*)\)/g, 'abs($1))');
    for (const x0 of [-1.2, -0.3, 0.4, 1.1, 2.9]) {
      const h = 1e-5;
      const slope = (math.evaluate(F, { x: x0 + h }) - math.evaluate(F, { x: x0 - h })) / (2 * h);
      const want = math.evaluate(term, { x: x0 });
      assert.ok(Math.abs(slope - want) < 1e-4 * (1 + Math.abs(want)), `${term} at ${x0}: ${slope} vs ${want}`);
    }
  }
  // x² would need ∫x·tan(x) dx, which is not elementary: still refused, not guessed.
  assert.equal(parts('x^2*sec(x)^2', 'x'), null);
  assert.equal((await solvePlain('∫ x^2*sec(x)^2 dx', 'integrals')).status, 'unsupported');
  // Nothing but the table shapes: other products keep their own methods.
  for (const term of ['x*sec(x)', 'x*tan(x)', 'x*sec(x)^2*tan(x)', 'x*sec(x)*tan(2*x)', 'x*sec(x^2)^2', 'sec(x)^2', 'x*sin(x)', 'x/cos(x)']) {
    assert.equal(parts(term, 'x'), null, term);
  }
});

test('an improper integral shows how its antiderivative is found', async () => {
  const parts = await solvePlain('∫_0^∞ x*e^(-x) dx', 'integrals');
  assert.equal(parts.answer, '∫_0^∞ (x*e^(-x)) dx = 1');
  const work = parts.steps.join('\n');
  assert.match(work, /Find the antiderivative of x\*e\^\(-x\) first; the limit comes after\./);
  assert.match(work, /^ {2}Choose the parts: u = x, dv = e\^\(-x\) dx$/m);
  assert.match(work, /^So F\(x\) = -e\^\(-x\)\*\(x \+ 1\)\.$/m);
  // One table line stays one line.
  assert.equal((await stepsOf('∫_1^∞ 1/x^2 dx', 'integrals'))[2], 'Find the antiderivative: Write 1/x^2 as x^(-2). Power rule with n = -2 (∫x^n dx = x^(n+1)/(n+1)): ∫(x^(-2)) dx = x^(-2 + 1)/(-2 + 1) = -1/x. So F(x) = -1/x.');
  // A singular endpoint, and the form the limit is taken on named as the
  // same antiderivative simplified.
  const log = await solvePlain('∫_0^1 ln(x) dx', 'integrals');
  assert.equal(log.answer, '∫_0^1 (ln(x)) dx = -1');
  assert.ok(log.steps.includes('  Choose the parts: u = ln(x), dv = 1 dx'), log.steps.join(' | '));
  assert.ok(log.steps.includes('Simplified, this is F(x) = x*(-1 + ln(x)).'));
  // An asymptote inside the interval.
  assert.match((await stepsOf('∫_-1^1 1/x^2 dx', 'integrals'))[2], /^Find the antiderivative: Write 1\/x\^2 as x\^\(-2\)\. .* So F\(x\) = -1\/x\.$/);
  // ∫ln(x) dx lives where x > 0: no bars in a definite integral's working either.
  assert.ok((await stepsOf('∫_1^2 ln(x) dx', 'integrals')).includes('So F(x) = x*ln(x) - x (no +C: it would cancel in the subtraction).'));
});

test('the unknown once: each operation is undone in turn, exactly', async () => {
  // These reached the numeric scan: a decimal, and "no step-by-step method".
  const cube = await solvePlain('(e^x)^3 = 8', 'algebra');
  assert.equal(cube.answer, 'x = ln(2) (≈ 0.6931)');
  assert.deepEqual(cube.steps.slice(0, 4), [
    'The variable appears once, so undo what is done to it one operation at a time, working from the outside in.',
    'Take the cube root of both sides: e^x = 2',
    'Take the natural logarithm of both sides (ln(e^u) = u): x = ln(2)',
    'Solution: x = ln(2) (≈ 0.6931)',
  ]);
  for (const [problem, answer] of [
    ['e^(x^2) = 5', 'x = -√(ln(5)) (≈ -1.2686)  or  x = √(ln(5)) (≈ 1.2686)'],
    ['sqrt(ln(x)) = 2', 'x = e^4 (≈ 54.5982), where x > 0'],
    ['1/abs(x-1) = 3', 'x = 2/3  or  x = 4/3, where x ≠ 1'],
    ['2^(x^2) = 16', 'x = -2  or  x = 2'],
    ['(x-2)^(-1) = 3', 'x = 7/3, where x ≠ 2'],
    ['e^(1/x) = 2', 'x = 1/ln(2) (≈ 1.4427), where x ≠ 0'],
    ['3^(x^2-1) = 10', 'x = -√(1 + log_3(10)) (≈ -1.7595)  or  x = √(1 + log_3(10)) (≈ 1.7595)'],
    ['(x^2-1)^(3/2) = 8', 'x = -√5 (≈ -2.2361)  or  x = √5 (≈ 2.2361)'],
    ['abs(ln(x)) = 1', 'x = 1/e (≈ 0.3679)  or  x = e (≈ 2.7183), where x > 0'], // crashed: "beyond what this solver can compute"
    ['ln(x^2+1) = 2', 'x = -√(e^2 - 1) (≈ -2.5277)  or  x = √(e^2 - 1) (≈ 2.5277), where x^2 + 1 > 0'], // was -i*(1 - e^2)^(1/2) (≈ 2.5277)
  ]) {
    const r = await solvePlain(problem, 'algebra');
    assert.equal(r.answer, answer, problem);
    assert.ok(!r.steps.some((s) => /found numerically|crosses zero/.test(s)), `${problem}: still the numeric scan`);
  }
  // The working names each operation as a course does.
  const work = async (p) => (await stepsOf(p, 'algebra')).join('\n');
  assert.match(await work('2^(x^2) = 16'), /Write the other side as a power of 2, 16 = 2\^4; equal powers of the same base have equal exponents: x\^2 = 4/);
  assert.match(await work('1/abs(x-1) = 3'), /An absolute value equal to 1\/3 means the inside is 1\/3 or -1\/3: x - 1 = 1\/3 or x - 1 = -1\/3/);
  assert.match(await work('(x-2)^(-1) = 3'), /A negative power is a reciprocal, \(x - 2\)\^\(-1\) = 1\/\(x - 2\), so take the reciprocal of both sides: x - 2 = 1\/3/);
  assert.match(await work('e^(x^2) = 1'), /A power is 0 only when its base is 0: x = 0/);
  // A branch a layer cannot take is dropped with its reason, never squared away.
  const half = await solvePlain('(sqrt(x)-1)^2 = 4', 'algebra');
  assert.equal(half.answer, 'x = 9');
  assert.ok(half.steps.includes('√x = -1 has no solution: a square root is never negative.'), half.steps.join(' | '));
  // No solution is a proof, with the reason: these were "No solution was
  // found, but this solver cannot show there is none".
  for (const [problem, answer] of [
    ['e^(x^2) = -1', 'No real solution (a power of e is always positive)'],
    ['sqrt(ln(x)) = -2', 'No real solution (a square root is never negative)'],
    ['sqrt(1 - e^x) = 2', 'No real solution (a power of e is always positive)'],
  ]) {
    const r = await solvePlain(problem, 'algebra');
    assert.equal(r.status, 'solved', problem);
    assert.equal(r.answer, answer, problem);
  }
  // Other methods keep their own equations: this one is tried last.
  assert.match((await stepsOf('e^(2x) = 7', 'algebra'))[0], /^The variable appears once, in the exponent of/);
  assert.match((await stepsOf('abs(2x-3) = 5', 'algebra'))[0], /^This is an absolute-value equation/);
  assert.match((await stepsOf('sqrt(x+2) = 3', 'algebra'))[0], /^Isolate the radical/);
  // Not this method's: the unknown twice, a trig function, a letter constant.
  const { solveByInverseOperations } = await import('../src/lib/solvers/algebra/inverseOperations.js');
  for (const eq of ['e^x = x + 2', 'sin(x^2) = 1/2', 'e^(a*x^2) = 5', 'x^x = 4', 'x = 3']) {
    assert.equal(await solveByInverseOperations(eq, 'x'), null, eq);
  }
});

test('a denominator in brackets is cleared, and a split root is one root', async () => {
  // 1/((x + 1)(x − 1)) was missed by a pattern on the text and went to the scan: ±1.4142.
  const r = await solvePlain('1/((x+1)*(x-1)) = 1', 'algebra');
  assert.equal(r.answer, 'x = -√2  or  x = √2, where x ≠ -1, 1');
  assert.ok(r.steps.some((s) => /^Multiply through by the denominators to clear the fractions: -x\^2 \+ 2 = 0$/.test(s)), r.steps.join(' | '));
  // √21 was written √3√7, as Algebrite splits it over its prime factors.
  assert.equal((await solvePlain('x^2 + x - 5 = 0', 'algebra')).answer, 'x = (-1 - √21)/2  or  x = (-1 + √21)/2');
  assert.equal((await solvePlain('x^2 - 30 = 0', 'algebra')).answer, 'x = -√30  or  x = √30');
  // u = x^(1/3) with decimal coefficients, and a negative u: both exact.
  const u = await solvePlain('x^(2/3) - 0.3*x^(1/3) - 0.4 = 0', 'algebra');
  assert.equal(u.answer, 'x = -1/8  or  x = 64/125');
  assert.match(u.steps[0], /let u = x\^\(1\/3\)/);
  assert.equal((await solvePlain('abs(x - sqrt(2)) = 1', 'algebra')).answer, 'x = -1 + √2  or  x = 1 + √2');
});

test('simplify shows its working', async () => {
  assert.deepEqual(await stepsOf('(2x+4)/2', 'algebra'), [
    'Original expression: (2x + 4)/2',
    'Divide each term of the numerator by 2: 2x/2 + 4/2.',
    'Reduce each fraction: cancel the factors the top and the bottom share.',
    'Simplified form: x + 2',
  ]); // was the one line "Multiply out the parentheses: x + 2"
  assert.equal((await stepsOf('(2x^2 - 8)/(4x)', 'algebra'))[1], 'Divide each term of the numerator by 4x: 2x^2/(4x) - 8/(4x).');
  assert.deepEqual(await stepsOf('3x^2 + 2x - x^2 + 5x - 4', 'algebra'), [
    'Combine like terms, adding the coefficients of each power of x: 3x^2 + 2x - x^2 + 5x - 4 = (3 - 1)x^2 + (2 + 5)x - 4 = 2x^2 + 7x - 4.',
  ]);
  const sixths = await solvePlain('x/2 + x/3', 'algebra');
  assert.equal(sixths.answer, '5x/6'); // was 5/6*x
  assert.equal(sixths.steps[0], 'Combine like terms, adding the coefficients of each power of x: x/2 + x/3 = (1/2 + 1/3)x = 5x/6.');
  // A product of brackets: the expand command's working, term by term.
  assert.deepEqual(await stepsOf('(x+2)(x-3)', 'algebra'), [
    'Multiply each term of the first bracket by each term of the second: (x + 2)(x - 3) = x·x + x·(-3) + 2·x + 2·(-3).',
    'That is x^2 - 3x + 2x - 6; collect like terms: x^2 - x - 6.',
  ]);
  assert.deepEqual(await stepsOf('2(x + 3) + 4x', 'algebra'), [
    'Distribute — the single term multiplies every term in the bracket: 2(x + 3) = 2·x + 2·3 = 2x + 6.',
    'Put the pieces together and collect like terms: (2x + 6) + 4x = 6x + 6.',
  ]);
  // A bracket dropped is not a simplification, and a/(b·c) is not simpler as a/c/b.
  const same = await solvePlain('1/(x^2)', 'algebra');
  assert.equal(same.answer, '1/x^2'); // the same expression: nothing was simplified
  assert.equal((await solvePlain('1/((x^2+1)^2)', 'algebra')).answer, '1/(x^2 + 1)^2');
  assert.equal((await solvePlain('2*x*e^(x^2)', 'algebra')).answer, '2x*e^(x^2)'); // was 2x * e^x^2
  assert.match(same.steps[0], /is already in simplest form/);
  const chained = await solvePlain('(2x+3)/((x+1)*(x^2+4))', 'algebra');
  assert.equal(chained.answer, '(2x + 3)/((x + 1)*(x^2 + 4))'); // was (2x + 3) / (x^2 + 4) / (x + 1)
  assert.match(chained.steps[0], /is already in simplest form/);
  // A real cancellation keeps its factoring.
  assert.ok((await stepsOf('(x^2 - 9)/(x + 3)', 'algebra')).includes('Cancel the common factor (x + 3) from the top and the bottom.'));
  // Powers of one base are divided by subtracting exponents: it was
  // "Factor the numerator: e^(2x) = exp(2x)".
  assert.deepEqual(await stepsOf('e^(2x)/e^x', 'algebra'), [
    'Original expression: e^(2x)/e^x',
    'The base is the same on the top and the bottom, so subtract the exponents (a^m/a^n = a^(m - n)): e^(2x)/e^x = e^(2x - x) = e^x.',
    'Simplified form: e^x',
  ]);
  assert.equal((await solvePlain('e^(2x)/e^(-x)', 'algebra')).answer, 'e^(3x)');
  assert.equal((await solvePlain('1/(e^(x^2))', 'algebra')).answer, 'e^(-x^2)'); // was 1 / e^x^2
});

test('a constant that floating point gets wrong is worked out exactly first', async () => {
  // 10^20 + 1 − 10^20 is 1 exactly and 0 in doubles. The exact methods read
  // it correctly already; the step says where the 1 comes from, and every
  // check by substitution now sees the same number (round2Review has the
  // case that was answered "No solution").
  const one = await solvePlain('(10^20+1-10^20)*x = 3', 'algebra');
  assert.equal(one.answer, 'x = 3');
  assert.match(one.steps[0], /^Work out the constant exactly first: 10\^20 \+ 1 - 10\^20 = 1\./);
  const third = await solvePlain('x^2 = (10^20 + 1 - 10^20)/3', 'algebra');
  assert.equal(third.answer, 'x = -1/(√3)  or  x = 1/√3');
  // A constant doubles get right is left as typed, with no extra step.
  const plain = await solvePlain('2^10*x = 4', 'algebra');
  assert.equal(plain.answer, 'x = 1/256');
  assert.doesNotMatch(plain.steps.join('\n'), /Work out the constant exactly/);
});
