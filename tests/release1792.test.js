// 1.79.2 — what an outside retest of 1.79.1 found still live: sin(10^-20)
// answered 0, turning points on the axis missing from the x-intercepts of
// 1 − cos(2x) and sin(x)², and x² + 10^-10 shown with its minimum at (0, 0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { solvePlain } from './helpers/solvePlain.js';
import { describeGraph } from '../src/lib/graphDescription.js';
import { snapHeight } from '../src/lib/solvers/functions/numbers.js';

test('a small trig value keeps its size; a zero of the function is still 0', async () => {
  for (const [p, answer] of [
    ['sin(1e-20)', '≈ 1 × 10^-20'], ['sin(0.00000001)', '≈ 1 × 10^-8'], ['tan(1e-9)', '≈ 1 × 10^-9'],
    ['sin(-1e-7)', '≈ -1 × 10^-7'], ['asin(1e-20)', '≈ 1 × 10^-20'], ['sin(1e-5)', '≈ 1 × 10^-5'],
  ]) {
    assert.equal((await solvePlain(p, 'trigonometry')).answer, answer, p);
  }
  // Written as a power or a quotient, the same.
  assert.equal((await solvePlain('sin(10^-20)', 'trigonometry')).answer, '≈ 1 × 10^-20');
  assert.equal((await solvePlain('sin(1/10^20)', 'trigonometry')).answer, '≈ 1 × 10^-20');
  // Under Arithmetic it is routed to Trigonometry and answers the same.
  assert.equal((await solvePlain('sin(1e-20)', 'other')).answer, '≈ 1 × 10^-20');
  // sin(π) computes to 1.2 × 10^-16, the rounding of π: 0.
  for (const p of ['sin(pi)', 'sin(2*pi)', 'sin(100*pi)', 'cos(pi/2)', 'tan(pi)', 'cos(3*pi/2)', 'sin(0)', 'asin(0)', 'cos(acos(0))', 'sin(pi/6)-0.5']) {
    assert.equal((await solvePlain(p, 'trigonometry')).answer, '0', p);
  }
  assert.equal((await solvePlain('sin(0.001)', 'trigonometry')).answer, '≈ 0.001');
});

test('a turning point on the axis is an x-intercept, proved by substitution', async () => {
  for (const [p, pattern, listed] of [
    ['1-cos(2x)', 'x = nπ', 'x = -π, 0, π'],
    ['sin(x)^2', 'x = nπ', 'x = -π, 0, π'],
    ['cos(x)^2', 'x = π/2 + nπ', 'x = -3π/2, -π/2, π/2'],
    ['1-cos(x)', 'x = 2πn', 'x = -2π, 0, 2π'],
  ]) {
    const r = await solvePlain(p, 'functions');
    assert.ok(r.answer.includes(`x-intercepts at ${pattern}`) || r.answer.includes('x-intercepts at x = n·2π'), `${p}: ${r.answer}`);
    assert.ok(r.steps.some((s) => s.includes(`x-intercepts: ${listed}`)), `${p}: ${r.steps.filter((s) => /intercept/.test(s))}`);
    assert.doesNotMatch(r.steps.join(' '), /x-intercepts: none/, p);
    assert.match(describeGraph(r.graph), /Touches the x-axis at .* without crossing it\./, p);
  }
  // A shift off the axis: no intercept, and the minima keep their height.
  const off = await solvePlain('sin(x)^2+1e-10', 'functions');
  assert.doesNotMatch(off.answer, /x-intercept/);
  assert.match(off.answer, /local minimum \(π, 1 × 10\^-10\)/);
  assert.deepEqual(off.graph.annotations.intercepts, []);
});

test('a small height is shown by its size, never as 0', async () => {
  for (const p of ['x^2+1e-10', 'x^2+10^-10']) {
    const r = await solvePlain(p, 'functions');
    assert.match(r.answer, /range: y ≥ 1 × 10\^-10/, p);
    assert.match(r.answer, /vertex \(0, 1 × 10\^-10\) \(minimum\)/, p);
    assert.match(r.answer, /no x-intercepts/, p);
    assert.equal(r.graph.annotations.extrema[0].y, 1e-10, p);
    assert.match(describeGraph(r.graph), /Local minimum at \(0, 1 × 10\^-10\)\./, p);
    assert.doesNotMatch(describeGraph(r.graph), /e-10/, p);
  }
  assert.match((await solvePlain('x^2+1e-10', 'functions')).answer, /y-intercept \(0, 1 × 10\^-10\)/);
  assert.match((await solvePlain('(x-1)^2+1e-10', 'functions')).answer, /vertex \(1, 1 × 10\^-10\)/);
  assert.match((await solvePlain('x^2+0.00001', 'functions')).answer, /range: y ≥ 1 × 10\^-5; y-intercept \(0, 1 × 10\^-5\)/);
  // At the floor the parts of the answer agree with each other.
  const floor = (await solvePlain('x^2+1e-12', 'functions')).answer;
  assert.match(floor, /range: y ≥ 1 × 10\^-12; y-intercept \(0, 1 × 10\^-12\); no x-intercepts; vertex \(0, 1 × 10\^-12\)/);
  // Below the axis by as little: two intercepts, not "0, 0".
  const below = await solvePlain('x^2-1e-10', 'functions');
  assert.match(below.answer, /range: y ≥ -1 × 10\^-10/);
  assert.match(below.answer, /x-intercepts at x ≈ -1 × 10\^-5, 1 × 10\^-5/);
  // A fraction is still a fraction, and a large height keeps its quarter.
  assert.match((await solvePlain('x^2+1/3', 'functions')).answer, /vertex \(0, 1\/3\)/);
  assert.match((await solvePlain('x^2+x+1', 'functions')).answer, /vertex \(-1\/2, 3\/4\)/);
  assert.equal(snapHeight(1000000000000.25), 1000000000000.25);
  assert.equal(snapHeight(0.25 + 1e-15), 0.25);
  assert.equal(snapHeight(1e-10), 1e-10);
  // On the axis exactly: unchanged.
  assert.match((await solvePlain('x^2', 'functions')).answer, /range: y ≥ 0; y-intercept \(0, 0\); x-intercept at x = 0; vertex \(0, 0\)/);
});

test('a number shown by its size is not handed to the engine in that form', async () => {
  for (const p of ['sqrt(x^2+1e-10)', 'sqrt(1e-10-x^2)', 'sqrt(x^2+0.25)', 'e^x+1e-10', '1e-10*sin(x)', '1e-10*x*e^x', '1e-10*x*ln(x)', 'x*e^(1e-10*x)']) {
    const r = await solvePlain(p, 'functions');
    const text = [r.answer, ...r.steps, ...r.tips, ...r.common_mistakes].join(' ');
    assert.doesNotMatch(text, /Stop|simplify\(|expected|nil|\?/, p);
  }
  assert.match((await solvePlain('sqrt(x^2+1e-10)', 'functions')).answer, /range: y ≥ 1\/100000;/);
  assert.match((await solvePlain('sqrt(x^2+0.25)', 'functions')).answer, /range: y ≥ 1\/2;/);
});

test('an absolute value lifted off the axis has no x-intercept', async () => {
  for (const p of ['abs(x)+1e-10', 'abs(x^2-2)+1e-10']) {
    const r = await solvePlain(p, 'functions');
    assert.match(r.answer, /no x-intercepts/, p);
    assert.doesNotMatch(describeGraph(r.graph), /Touches|x-intercept/, p);
  }
  assert.match((await solvePlain('abs(x)', 'functions')).answer, /x-intercept at x = 0/);
  assert.match((await solvePlain('abs(x^2-2)', 'functions')).answer, /x-intercepts at x = -√2, √2/);
});
