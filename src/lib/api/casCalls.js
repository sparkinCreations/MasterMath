// Calculator-style calls, pasted whole: integrate(x^3*e^(-x^2), x, 0, inf),
// diff(f, x), limit(f, x, 0, '+'), solve(x^2 - 4, x). This is what
// WolframAlpha, SymPy, Maple — and the AI chatbots trained on them — emit,
// and students paste it verbatim (December 2026 review: Google's AI handed
// out "copy-paste ready inputs for MasterMath" in exactly this syntax).
// Each used to fall through to the engines as an unknown function call:
// Algebrite threw "Unsupported function integrate" and the refusal called
// the input "valid mathematical input".
//
// readCasCall turns the whole-input call into the notation the solvers
// already speak (∫_a^b f dx, d/dx f, lim x->a f, solve f = 0) and the
// caller says how the input was read. Only an input that is exactly one
// call is translated; a call embedded in a larger expression, or one with
// arguments this reader does not understand, is left alone — the ordinary
// refusals still apply to it. No imports: text in, text out.

// One call spanning the whole input. The argument text is checked for
// balance below, so the greedy match cannot swallow trailing operators.
const CAS_CALL = /^\s*(integrate|int|diff|derivative|limit|lim|solve)\s*\((.*)\)\s*$/i;

// Split on top-level commas only; null when brackets are unbalanced
// (then the match was not a single whole-input call after all).
function splitArgs(inner) {
  const args = [];
  let depth = 0;
  let current = '';
  for (const ch of inner) {
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    if (depth < 0) return null;
    if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (depth !== 0) return null;
  args.push(current.trim());
  return args.every((a) => a !== '') ? args : null;
}

const isLetterVar = (v) => /^[a-z]$/i.test(v);

// CAS spellings of infinity: integral bounds use the solvers' "inf",
// limit points their "infinity".
const INFINITY = /^\+?(?:oo|inf|infinity|∞)$/i;
const NEG_INFINITY = /^-\s*(?:oo|inf|infinity|∞)$/i;
const bound = (b) => (INFINITY.test(b) ? 'inf' : NEG_INFINITY.test(b) ? '-inf' : b);
const approach = (a) => (INFINITY.test(a) ? 'infinity' : NEG_INFINITY.test(a) ? '-infinity' : a);

// One equation as solve expects it: an expression without "=" is set to 0,
// the CAS convention for solve(f, x).
const asEquation = (e) => (e.includes('=') ? e : `${e} = 0`);

/**
 * Read a whole-input CAS-style call as MasterMath notation.
 * Returns { text } or null when the input is not one, or not understood.
 */
export function readCasCall(input) {
  const m = String(input).match(CAS_CALL);
  if (!m) return null;
  const verb = m[1].toLowerCase();
  const args = splitArgs(m[2]);
  if (!args) return null;

  if (verb === 'integrate' || verb === 'int') {
    // "int" alone with one argument may mean the integer part — only the
    // unambiguous verb takes a bare integrand.
    if (args.length === 1) return verb === 'integrate' ? { text: `integrate ${args[0]}` } : null;
    // SymPy's tuple bounds: integrate(f, (x, a, b)).
    if (args.length === 2 && /^\(.*\)$/.test(args[1])) {
      const tuple = splitArgs(args[1].slice(1, -1));
      if (tuple && tuple.length === 3 && isLetterVar(tuple[0])) {
        return { text: `∫_${bound(tuple[1])}^${bound(tuple[2])} (${args[0]}) d${tuple[0]}` };
      }
      return null;
    }
    if (!isLetterVar(args[1])) return null;
    if (args.length === 2) return { text: `∫ (${args[0]}) d${args[1]}` };
    if (args.length === 4) return { text: `∫_${bound(args[2])}^${bound(args[3])} (${args[0]}) d${args[1]}` };
    return null;
  }

  if (verb === 'diff' || verb === 'derivative') {
    if (args.length === 1) return { text: `derivative of ${args[0]}` };
    if (!isLetterVar(args[1])) return null;
    if (args.length === 2) return { text: `d/d${args[1]} (${args[0]})` };
    // diff(f, x, n) and SymPy's repeated form diff(f, x, x, …).
    const rest = args.slice(1);
    const n = rest.every((a) => a === args[1]) ? rest.length : args.length === 3 && /^[2-9]$/.test(args[2]) ? Number(args[2]) : null;
    if (n && n >= 2) return { text: `d^${n}/d${args[1]}^${n} (${args[0]})` };
    return null;
  }

  if (verb === 'limit' || verb === 'lim') {
    if (args.length !== 3 && args.length !== 4) return null;
    if (!isLetterVar(args[1])) return null;
    let side = '';
    if (args.length === 4) {
      const dir = args[3].replace(/^dir\s*=\s*/i, '').replace(/^['"]|['"]$/g, '');
      if (dir !== '+' && dir !== '-') return null;
      side = dir;
    }
    return { text: `lim ${args[1]}->${approach(args[2])}${side} (${args[0]})` };
  }

  // solve(f, x), solve(f = g), solve([eq1, eq2], [x, y]) — a system's
  // equations join with ";" as the solvers read them. A named unknown is
  // kept: solve(a*x + b, a) is "solve for a", and dropping the "a" had the
  // app solve for x instead — a true statement answering a different
  // question (December 2026 review of this translator).
  if (args.length > 2) return null;
  if (/^\[.*\]$/.test(args[0])) {
    const eqs = splitArgs(args[0].slice(1, -1));
    if (!eqs || eqs.length < 2) return null;
    return { text: eqs.map(asEquation).join('; ') };
  }
  if (args.length === 2) {
    if (!isLetterVar(args[1])) return null;
    return { text: `solve for ${args[1]}: ${asEquation(args[0])}` };
  }
  return { text: `solve ${asEquation(args[0])}` };
}
