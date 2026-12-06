// Calculator-style calls (casCalls.js) — integrate(f, x, 0, inf),
// diff(f, x), limit(f, x, 0, '+'), solve(f, x) — read as the app's own
// notation, with a note saying so (December 2026 review: AI chatbots hand
// out exactly this syntax as "copy-paste ready inputs for MasterMath", and
// each call used to be wrapped in a second ∫ and refused as an engine
// limitation that called the input "valid mathematical input").

import test from 'node:test';
import assert from 'node:assert/strict';

import { readCasCall } from '../src/lib/api/casCalls.js';
import { solvePlain } from './helpers/solvePlain.js';

test('readCasCall translates the common CAS verbs', () => {
  assert.equal(readCasCall('integrate(x^3 * e^(-x^2), x, 0, inf)').text, '∫_0^inf (x^3 * e^(-x^2)) dx');
  assert.equal(readCasCall('integrate(x^2, x)').text, '∫ (x^2) dx');
  assert.equal(readCasCall('integrate(x^2, (x, 0, 1))').text, '∫_0^1 (x^2) dx');
  assert.equal(readCasCall('integrate(sin(t), t, 0, pi)').text, '∫_0^pi (sin(t)) dt');
  assert.equal(readCasCall('integrate(x^2)').text, 'integrate x^2');
  assert.equal(readCasCall('int(x^2, x)').text, '∫ (x^2) dx');
  assert.equal(readCasCall('diff(x^3, x)').text, 'd/dx (x^3)');
  assert.equal(readCasCall('diff(x^3, x, 2)').text, 'd^2/dx^2 (x^3)');
  assert.equal(readCasCall('diff(x^3, x, x)').text, 'd^2/dx^2 (x^3)');
  assert.equal(readCasCall('derivative(sin(t), t)').text, 'd/dt (sin(t))');
  assert.equal(readCasCall('derivative(x^2)').text, 'derivative of x^2');
  assert.equal(readCasCall('limit(sin(x)/x, x, 0)').text, 'lim x->0 (sin(x)/x)');
  assert.equal(readCasCall("limit(1/x, x, 0, '+')").text, 'lim x->0+ (1/x)');
  assert.equal(readCasCall('limit(1/x, x, 0, "-")').text, 'lim x->0- (1/x)');
  assert.equal(readCasCall('limit(x^2, x, oo)').text, 'lim x->infinity (x^2)');
  assert.equal(readCasCall('limit(e^x, x, -oo)').text, 'lim x->-infinity (e^x)');
  assert.equal(readCasCall('solve(x^2 - 4, x)').text, 'solve for x: x^2 - 4 = 0');
  assert.equal(readCasCall('solve(2*x + 5 = 13)').text, 'solve 2*x + 5 = 13');
  // The named unknown is kept: dropping it had solve(a*x + b, a) answer
  // x = -b/a — solved for the wrong letter.
  assert.equal(readCasCall('solve(a*x + b, a)').text, 'solve for a: a*x + b = 0');
  assert.equal(readCasCall('solve(x*y - 6, y)').text, 'solve for y: x*y - 6 = 0');
  assert.equal(readCasCall('solve([2*x + 3*y = 6, x - y = 4], [x, y])').text, '2*x + 3*y = 6; x - y = 4');
  // Commas inside nested parentheses stay inside their argument.
  assert.equal(readCasCall('limit(max(x, 0)/x, x, 0, "+")').text, 'lim x->0+ (max(x, 0)/x)');
});

test('readCasCall leaves everything that is not one whole call alone', () => {
  // Not a whole-input call, malformed, or arguments it does not understand.
  for (const text of [
    'x^2 + 3*x',
    '∫_0^1 x^2 dx',
    'integrate x^2',
    'integrate(x^2, x) + 1',
    '2 + integrate(x^2, x)',
    'integrate(x^2, x',
    'integrate(x^2,, x)',
    'integrate(x^2, 2x)',
    'integrate(x^2, x, 0)',
    'int(5.7)', // "int" with one argument may mean the integer part
    'limit(x^2, x)',
    "limit(1/x, x, 0, 'both')",
    'sin(x)',
    'solve(x, y, z)',
  ]) {
    assert.equal(readCasCall(text), null, text);
  }
});

test('a pasted CAS call solves end to end and the answer says how it was read', async () => {
  const improper = await solvePlain('integrate(x^3 * e^(-x^2), x, 0, inf)', 'integrals');
  assert.equal(improper.status, 'solved');
  assert.match(improper.answer, /= 1\/2/);
  assert.match(improper.warnings[0], /calculator-style call/);
  assert.match(improper.warnings[0], /∫_0\^inf \(x\^3 \* e\^\(-x\^2\)\) dx/);

  // Under any topic: intent routing still decides where the maths goes.
  const auto = await solvePlain('diff(x^3, x)', 'auto');
  assert.equal(auto.status, 'solved');
  assert.match(auto.answer, /f'\(x\) = 3x\^2|f'\(x\) = 3x²/);

  const lim = await solvePlain("limit(1/x, x, 0, '+')", 'limits');
  assert.equal(lim.status, 'solved');
  assert.match(lim.answer, /∞/);

  const system = await solvePlain('solve([2*x + 3*y = 6, x - y = 4], [x, y])', 'algebra');
  assert.equal(system.status, 'solved');
  assert.match(system.answer, /x = 18\/5/);
  assert.match(system.answer, /y = -2\/5/);

  // The named unknown is honoured: solve(a*x + b, a) answers for a, not x.
  const forA = await solvePlain('solve(a*x + b, a)', 'algebra');
  assert.equal(forA.status, 'solved');
  assert.match(forA.answer, /a = -b\/x/);
  const forY = await solvePlain('solve(x*y - 6, y)', 'algebra');
  assert.equal(forY.status, 'solved');
  assert.match(forY.answer, /y = 6\/x/);

  // A call inside a larger expression is not translated, and still refuses
  // honestly rather than answering.
  const embedded = await solvePlain('integrate(x^2, x) + 1', 'integrals');
  assert.notEqual(embedded.status, 'solved');
});
