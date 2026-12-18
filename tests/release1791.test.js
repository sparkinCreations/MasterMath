// 1.79.1 — an outside review (December 2026): an exact 0 shown with a
// floating-point residue beside it, a graph description that said "crosses"
// where the curve only touches, and the wording about the Fresnel integral.
import test from 'node:test';
import assert from 'node:assert/strict';
import { solvePlain } from './helpers/solvePlain.js';
import { describeGraph } from '../src/lib/graphDescription.js';

test('an exact 0 is answered 0, with no residue beside it', async () => {
  for (const p of ['0.1 + 0.2 - 0.3', '0.1*3 - 0.3', '1.1 + 2.2 - 3.3', '0.7 + 0.1 - 0.8', '0.3 - 0.1 - 0.2', '(0.1+0.2-0.3)*5', '0.1^2 - 0.01', '1 - 0.9 - 0.1', '1/49*49 - 1']) {
    const r = await solvePlain(p, 'other');
    assert.equal(r.answer, '0', p);
    assert.match(r.steps.at(-1), /^Final answer: 0$/, p);
    assert.doesNotMatch(r.steps.join(' '), /smaller than|scientific notation/, p);
    assert.match(r.tips.join(' '), /rounding error, not part of the answer/, p);
  }
});

test('the size beside a tiny exact fraction is the fraction\'s own', async () => {
  assert.equal((await solvePlain('0.1+0.2-0.3+2^-60', 'other')).answer, '1/1152921504606846976 (≈ 8.6736 × 10^-19)');
  assert.equal((await solvePlain('2^-60', 'other')).answer, '1/1152921504606846976 (≈ 8.6736 × 10^-19)');
  assert.equal((await solvePlain('2^100', 'other')).answer, '1267650600228229401496703205376 (≈ 1.2677 × 10^30)');
});

test('terms that cancel to rounding error are said to, not given as a value', async () => {
  for (const p of ['sqrt(2)^2 - 2', '-(sqrt(3)^2 - 3)']) {
    const r = await solvePlain(p, 'other');
    assert.match(r.answer, /^≈ 0 \(the terms cancel to within rounding error/, p);
    assert.match(r.steps.join(' '), /cannot be told from 0/, p);
  }
  // A small value that is not a cancellation keeps its size.
  assert.equal((await solvePlain('e^-40', 'other')).answer, '≈ 4.2484 × 10^-18');
  assert.equal((await solvePlain('sqrt(2)^2 - 2 + 1', 'other')).answer, '1');
});

test('a graph that touches the x-axis is not said to cross it', async () => {
  const describe = async (p) => describeGraph((await solvePlain(p, 'functions')).graph);
  for (const [p, at] of [['x^2', 'x = 0'], ['x^(2/3)', 'x = 0'], ['(x-1)^2', 'x = 1'], ['abs(x)', 'x = 0'], ['-x^4', 'x = 0']]) {
    const d = await describe(p);
    assert.match(d, new RegExp(`Touches the x-axis at ${at} without crossing it\\.`), p);
    assert.doesNotMatch(d, /Crosses the x-axis|x-intercept/, p);
  }
  // One touch and one plain intercept, each named for what it is.
  const mixed = await describe('x^2*(x-1)');
  assert.match(mixed, /x-intercept at x = 1\. Touches the x-axis at x = 0 without crossing it\./);
  // A wave whose minima sit on the axis: said, though no intercept is marked.
  assert.match(await describe('cos(x)+1'), /Touches the x-axis at x = -9\.425, x = -3\.142, and x = 3\.142 without crossing it\./);
  // The start of a domain is neither.
  assert.match(await describe('sqrt(x)'), /Meets the x-axis at the domain endpoint x = 0\./);
  assert.match(await describe('x^2-4'), /x-intercepts at x = -2 and x = 2\./);
});

test('sin(x^2): expressed in terms of Fresnel S, and the definite integral says why it is numeric', async () => {
  const indefinite = await solvePlain('integrate sin(x^2) dx', 'integrals');
  assert.equal(indefinite.status, 'unsupported');
  assert.match(indefinite.answer, /can be expressed in terms of the Fresnel S function \(with the variable rescaled\)/);
  for (const p of ['integrate sin(x^2) from 0 to 1', 'integrate cos(x^2) from 0 to 1', 'integrate sin(x)/x from 1 to 2']) {
    const r = await solvePlain(p, 'integrals');
    const text = [...r.steps, ...r.tips, ...r.common_mistakes].join(' ');
    assert.match(text, /has no elementary antiderivative/, p);
    assert.doesNotMatch(text, /No antiderivative of|Try a method by hand|did not find one/, p);
  }
  assert.match((await solvePlain('integrate sin(x^2) from 0 to 1', 'integrals')).answer, /≈ 0\.3103 \(numerical\)/);
  // Not in the known list: still an engine limit, said to be one.
  const other = await solvePlain('integrate sqrt(1+x^4) from 0 to 1', 'integrals');
  assert.match(other.steps.join(' '), /No antiderivative of/);
});
