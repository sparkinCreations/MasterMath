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

test('terms that cancel within the rounding error are said to, not given as a value', async () => {
  for (const p of ['sqrt(2)^2 - 2', '-(sqrt(3)^2 - 3)', 'sqrt(2)*sqrt(2) - 2']) {
    const r = await solvePlain(p, 'other');
    assert.match(r.answer, /^≈ 0 \(the terms cancel to within the calculation's rounding error, so the difference may be 0 or a number about as small/, p);
    assert.match(r.steps.join(' '), /The true difference is not known from this calculation/, p);
  }
  // √2 − 1.414213562373095 is 4.88 × 10^-17, not 0: below what the
  // calculation resolves, so neither 0 nor the leftover is claimed.
  const below = await solvePlain('sqrt(2)-1.414213562373095', 'other');
  assert.match(below.answer, /^≈ 0 \(.*may be 0 or a number about as small/);
  assert.match(below.common_mistakes.join(' '), /exactly 0: the calculation cannot tell/);
  // A small value that is not a cancellation keeps its size.
  assert.equal((await solvePlain('e^-40', 'other')).answer, '≈ 4.2484 × 10^-18');
  assert.equal((await solvePlain('sqrt(2)^2 - 2 + 1', 'other')).answer, '1');
});

// Outside review of 1.79.1: a cutoff at 10^-13 of the terms called these
// "≈ 0". They are real differences above the rounding error, so the
// estimate stays, with only the digits the cancellation left.
test('a small difference above the rounding error keeps its nonzero estimate', async () => {
  // √2 − 1.414213562373 = 9.50488… × 10^-14
  const a = await solvePlain('sqrt(2) - 1.414213562373', 'other');
  assert.match(a.answer, /^≈ 9\.5 × 10\^-14 \(only about 2 significant digits are reliable/);
  assert.doesNotMatch(a.answer, /≈ 0 /);
  assert.match(a.steps.at(-1), /^Final answer: ≈ 9\.5 × 10\^-14$/);
  // √2 − 1.41421356237309 = 5.0488… × 10^-15; π − 3.14159265358979 = 3.2385… × 10^-15
  assert.match((await solvePlain('sqrt(2) - 1.41421356237309', 'other')).answer, /^≈ 5 × 10\^-15 \(only about 1 significant digit is reliable/);
  assert.match((await solvePlain('pi - 3.14159265358979', 'other')).answer, /^≈ 3 × 10\^-15 \(only about 1 significant digit is reliable/);
  // Few digits cancel: every digit shown is good, nothing is said.
  assert.equal((await solvePlain('sqrt(2) - 1.41421', 'other')).answer, '≈ 3.5624 × 10^-6');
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
  assert.match(await describe('(x^2-3)^2'), /Touches the x-axis at x = -1\.732 and x = 1\.732 without crossing it\./);
});

// Outside review of 1.79.1: an extremum within 10^-9 of the axis was said to
// touch it. A touch needs a proved root.
test('a near miss is neither an intercept nor a touch', async () => {
  for (const p of ['x^2+10^-10', 'x^2+0.0000000001', 'cos(x)+1.0000000001']) {
    const r = await solvePlain(p, 'functions');
    assert.match(r.answer, /no x-intercepts/, p);
    assert.deepEqual(r.graph.annotations.intercepts, [], p);
    assert.doesNotMatch(describeGraph(r.graph), /Touches|x-intercept|Crosses the x-axis/, p);
  }
  // A wave whose shift is within 10^-12 of its amplitude, and not equal: it
  // was called a touch. No intercept is claimed either way.
  for (const p of ['cos(x)+1.0000000000001', 'cos(x)+0.9999999999999']) {
    const r = await solvePlain(p, 'functions');
    assert.doesNotMatch(r.answer, /x-intercept/, p);
    assert.deepEqual(r.graph.annotations.intercepts, [], p);
    assert.doesNotMatch(describeGraph(r.graph), /Touches|x-intercept/, p);
  }
  // Equal exactly: the touch stays.
  for (const p of ['2*sin(x)-2', '0.1*sin(x)+0.1', '3cos(2x)+3']) {
    assert.match(describeGraph((await solvePlain(p, 'functions')).graph), /Touches the x-axis at .* without crossing it\./, p);
  }
  // An extremum on the axis with no proved intercept beside it: no claim.
  const graph = { points: [{ x: 0, y: 1e-10 }], annotations: { extrema: [{ x: 0, y: 1e-10, kind: 'min' }], intercepts: [] } };
  assert.doesNotMatch(describeGraph(graph), /Touches|x-intercept/);
  // An intercept the solver could not prove is named, without "touches".
  const unproved = { points: [{ x: 0, y: 0 }], annotations: { extrema: [{ x: 0, y: 0, kind: 'min' }], intercepts: [{ x: 0, y: 0, unproved: true }] } };
  assert.match(describeGraph(unproved), /x-intercept at x = 0\./);
  assert.doesNotMatch(describeGraph(unproved), /Touches/);
});

test('sin(x^2): expressed in terms of Fresnel S, and the definite integral says why it is numeric', async () => {
  const indefinite = await solvePlain('integrate sin(x^2) dx', 'integrals');
  assert.equal(indefinite.status, 'unsupported');
  assert.match(indefinite.answer, /can be expressed in terms of the Fresnel S function \(with the variable rescaled\)/);
  // The integrand in brackets, as the app's own notation writes it, too.
  for (const p of ['integrate sin(x^2) from 0 to 1', 'integrate (sin(x^2)) from 0 to 1', '∫_0^1 (sin(x^2)) dx', 'integrate cos(x^2) from 0 to 1', 'integrate sin(x)/x from 1 to 2']) {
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
