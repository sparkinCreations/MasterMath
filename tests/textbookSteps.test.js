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
