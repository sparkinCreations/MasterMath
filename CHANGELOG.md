# Changelog

All notable changes to MasterMath will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.82.0] - 2026-12-07

### Added
- **"What's new"** in the footer and in Settings → About: a link to this
  changelog on GitHub, in a new tab. A link and not a page: the changelog is
  hundreds of kilobytes, and none of it is in the bundle
  (`lib/projectLinks.js`).

### Changed
- The Privacy Policy's "Links to other websites" names the project's own
  links too (GitHub, sparkincreations.com): ordinary links, nothing sent
  unless clicked.

## [1.81.0] - 2026-12-07

### Added
- **The unknown appears once: undo each operation in turn** — `(e^x)^3 = 8`,
  `e^(x^2) = 5`, `sqrt(ln(x)) = 2`, `2^(x^2) = 16`, `3^(x^2 - 1) = 10`,
  `1/abs(x - 1) = 3`, `(x - 2)^(-1) = 3`, `ln((e*x + 1)^3) = 3`. These fell
  to the numeric scan: a decimal (`x ≈ 0.6931`), or an exact value with no
  working ("values of x were tried until the two sides balanced"). They
  have a hand method, and it is now the one shown: "Take the cube root of
  both sides: eˣ = 2", "Take the natural logarithm of both sides:
  x = ln(2)", with the exact answer and its decimal beside it
  (`x = ln(2) (≈ 0.6931)`, `x = e⁴`, `x = ±√(1 + log₃(10))`,
  `x = 1 − 1/e`). An even power and an absolute value give both signs; a
  layer that cannot equal the other side ends the working with the reason
  (`e^(x^2) = -1`: "a power of e is always positive"; `sqrt(ln(x)) = -2`:
  "a square root is never negative"). Each operation is done in exact arithmetic and
  compared with the same operation in decimals, and every root is
  substituted into the original; anything that does not match falls back to
  the methods that were there (`algebra/inverseOperations.js`). Trigonometric
  layers are left to the trigonometry solver.
- Tips and common mistakes for the method, with the student's own chain of
  equations as the second insight (review notes in
  `docs/future-work/insights-review/ALGEBRA.md`).

### Changed
- **Simplify shows its working.** `(2x^2 - 8)/(4x)`: "Divide each term of
  the numerator by 4x: 2x²/(4x) − 8/(4x)", then "Reduce each fraction".
  `3x^2 + 2x - x^2 + 5x - 4`: "Combine like terms, adding the coefficients
  of each power of x: … = (3 − 1)x² + (2 + 5)x − 4 = 2x² + 7x − 4".
  `2(x + 3) + 4x` and `(x + 2)(x - 3)` are multiplied out term by term, as
  the expand command already did. Each was one line, "Simplify: …". A
  fraction coefficient is written `5x/6`, not `5/6*x`.
- **A change of brackets is not a simplification.** `1/(x^2)` and
  `2*x*e^(x^2)` are "already in simplest form"; they were "Factor and cancel
  the common factor(s)", and the second was shown as `2x * e^x^2`, which
  reads as a different expression. `(2x + 3)/((x + 1)*(x^2 + 4))` was
  "simplified" to `(2x + 3) / (x^2 + 4) / (x + 1)`. `1/(e^(x^2))` is
  `e^(-x^2)`; it was `1 / e^x^2`.
- **Powers of one base are divided by subtracting exponents.**
  `e^(2x)/e^x`: "The base is the same on the top and the bottom, so subtract
  the exponents (aᵐ/aⁿ = aᵐ⁻ⁿ): e^(2x)/e^x = e^(2x − x) = eˣ". It was
  "Factor the numerator: e^(2x) = exp(2x)".
- **A denominator in brackets is cleared.** `1/((x + 1)*(x - 1)) = 1` is
  `x = -√2 or x = √2`, by multiplying through; it was `x ≈ ±1.4142` from the
  numeric scan.
- **A split root is one root.** `(-1 ± √21)/2`, where Algebrite's `√3·√7`
  was shown; the same inside absolute-value cases.
- **u = x^p with decimal coefficients.** `x^(2/3) - 0.3*x^(1/3) - 0.4 = 0`
  is `x = -1/8 or x = 64/125`; it was `x ≈ -0.125 or x = 0.512`.
- **Limits at ±∞ say why the limit passes inside.** `lim e^(1/x)` adds "An
  exponential is continuous everywhere, so the limit passes into the
  exponent: e^(1/x) → e⁰ = 1"; a constant power of a base with a positive
  limit says the same of the power. `lim e^(2 - 1/x)` is proved, `= e²
  (≈ 7.3891)`, where it was a numeric estimate.
- "Take the reciprocal of both sides" no longer ends "then multiply by 1".

### Fixed
- **A false "No solution".** `ln(((10^20 + 1 - 10^20 + 1)*x + 1)^3) = 3` was
  answered "No solution (every candidate makes a logarithm argument zero or
  negative)". The constant is exactly 2, but 1 in floating point, where
  every check by substitution is done, so the true root `(e − 1)/2` was
  rejected. A constant that floating point gets wrong is now worked out
  exactly first, and the step says so: "Work out the constant exactly first:
  10²⁰ + 1 − 10²⁰ + 1 = 2." The answer is `x = (e - 1)/2 (≈ 0.8591), where
  x > -1/2`.
- **`abs(ln(x)) = 1` crashed** ("beyond what this solver can compute"): the
  absolute-value cases assumed a linear inside. It is `x = 1/e or x = e`.
- **`ln(x^2 + 1) = 2`** was answered `x = -i*(1 - e^2)^(1/2) (≈ 2.5277)`: one
  root, in a complex-looking form. It is `x = -√(e² − 1) or x = √(e² − 1)`.
- Formulas in the absolute-value case steps were left as plain text; they
  are typeset.
- An expression that is already in simplest form no longer gets a second
  insight that works nothing: "Here: √(x) = sqrt(x)", "Here: 1/(x^2) =
  1/x^2".

## [1.80.0] - 2026-12-07

### Added
- **By parts with a table derivative** — `∫x·sec²(x) dx`, `x·csc²(x)`,
  `x·sec(x)·tan(x)`, `x·csc(x)·cot(x)`, a linear factor and a linear angle
  alike (`(2x + 1)·sec²(3x)`), and `x/cos²(x)` typed that way. They were
  refused: Algebrite has no `sec`, so the general by-parts engine could not
  integrate `dv`. Worked as a course does it: `u = x`, `dv = sec²(x) dx`,
  `v = tan(x)`, then `∫tan(x) dx = −ln|cos(x)|` with the reason for it
  (`integrals/tableParts.js`). `x²·sec²(x)` is still refused, as it should
  be: it would need `∫x·tan(x) dx`, which is not elementary.
- **`x⁵·√(1 − x²)`** and the like are solved (below); they were refused.

### Changed
- **Textbook working, second batch** — the four walkthroughs left over from
  1.79.0:
  - **The power rule shows its `n`.** `∫3x² dx` reads "Power rule with
    n = 2 (∫xⁿ dx = xⁿ⁺¹/(n + 1)): ∫(3x²) dx = 3·x^(2 + 1)/(2 + 1) = x³";
    it was "∫(3x²) dx = x³ (Power rule)". A root or a power in a denominator
    is written as a power first (`√x = x^(1/2)`, `1/x³ = x^(−3)`), and
    `1/x³` no longer goes to partial fractions. In a sum the general formula
    is stated once. Derivatives show the exponent coming down:
    `d/dx(3x⁴) = 3·4·x^(4 − 1) = 12x³`, `d/dx(√x) = (1/2)·x^(1/2 − 1)`.
  - **An odd power of x times a power of a·x² + b** (`x³·√(x² + 1)`,
    `x³/√(x² + 1)`, `x³·√(4 − x²)`, `x⁵·√(1 − x²)`, `x³·(x² + 1)⁵`) is
    `u = a·x² + b`: one `x` goes with `dx`, and the even powers left over
    are written in `u` (`x² = u − 1`), so every term is a power of `u`.
    These went through `x = tan θ` and a triangle, and `x³·(x² + 1)⁵` was
    multiplied out to degree 14 (`integrals/quadraticPower.js`). The answer
    keeps the form the working reaches: `1/5·(x² + 1)^(5/2) −
    1/3·(x² + 1)^(3/2)`. An even power of `x` (`x²·√(1 − x²)`) has no `x`
    to give `du`, and keeps the trigonometric substitution.
  - **Improper integrals** work their antiderivative the way definite
    integrals do since 1.79.0: the method's steps indented under a heading
    (by parts for `∫₀^∞ x·e^(−x) dx`, partial fractions for
    `∫₂^∞ 1/(x² − 1) dx`), one line when it is a table antiderivative. When
    the limit is taken on a simplified form of what the working reached, the
    line says so. The limits and the values are computed exactly as before.

### Fixed
- **A logarithm of a negative number at a bound** — `∫ tan(x) dx` from 2.5
  to 3 was shown as `ln(cos(5/2)) − ln(cos(3))`, two logarithms of negative
  numbers (the value, −0.2117, was right). The antiderivative is `ln|cos x|`,
  so a negative constant is now written with its sign changed:
  `ln(−cos(5/2)) − ln(−cos(3))`.
- **`ln(sec(0))` left in an answer** — `∫₀¹ sec³(x) dx` ended
  "… − ln(sec(0)) + …"; `sec(0)` is 1 and the term is gone.
- **"dx = du/-1"** — a power of `4 − x` or `2 − x` by `u = 4 − x` read
  "du = -1 dx, so dx = du/-1" and "∫u^(−1/2)/-1 du"; it now reads
  "du = −dx, so dx = −du" and "∫−u^(−1/2) du".
- **`u = ln|x|` in a definite integral's working** — `∫₁² ln(x) dx` quoted
  its integrand with bars it does not have; the indefinite integral already
  wrote `u = ln(x)`.

## [1.79.0] - 2026-12-06

### Changed
- **Textbook working, step by step** — several walkthroughs
  named the method and gave the result without the lines a textbook writes
  in between. They now show them:
  - **u-substitution** pulls the whole `du` factor out before replacing it
    (`x·cos(x²) dx = (½cos(x²))·(2x dx)`, then `2x dx → du`), brackets a
    differential that is a sum (`du = (2x + 1) dx`), and when the integral
    in the new letter needs integration by parts (`x³·e^(−x²)`,
    `x·ln(x² + 1)`) it works that integral too, under the letter `w` so
    that `u` and `dv` stay free for the parts.
  - **x times a root of a quadratic** (`x·√(x² + 1)`, `x·√(4 − x²)`,
    `x/√(x² + 9)`, `x/(x² + 1)^(3/2)`) is `u =` the polynomial under the
    root, as every course does it, and the answer keeps that form
    (`(4 − x²)^(3/2)`). These went through `x = tan θ` and a triangle.
    With no `x` outside (`√(1 − x²)`, `x²/√(1 − x²)`) the trigonometric
    substitution stays.
  - **Definite integrals** work the antiderivative (indented under its own
    heading, with the method's steps) instead of quoting it, then show each
    bound substituted — `F(1) = e^1·(1 − 1) = 0` and `F(0) = e^0·(0 − 1) =
    −1` — and the subtraction `0 − (−1) = 1`. The value is computed exactly
    as before; only the working shown changed.
  - **Trig derivatives** come out in the table forms (`sec(x)·tan(x)`,
    `sec²(x)`, `−csc(x)·cot(x)`), in the product- and chain-rule lines too,
    never mixing `sec` with `1/cos` in one answer.
  - **Exponential equations** whose other side is a power of the base
    compare exponents (`2^x = 8 = 2³`, so `x = 3`; `9^(x + 1) = 27` as
    `3^(2x + 2) = 3³`) instead of taking logarithms, with the common-base
    tips. Logarithms are kept for when it is not (`5^x = 7`).
  - **Limits at ±∞ of a rational function** show the fraction after every
    term is divided by the highest power — `(3x² + 1)/(2x² − 5) =
    (3 + 1/x²)/(2 − 5/x²)` — and name the terms that go to 0. A higher
    degree on top reads "behaves like −x", not `(1/1)·x`.
  - **Partial fractions** with rational roots set up `A/(x + 1) + B/(x − 1)`,
    multiply through, and substitute each root to find one constant at a
    time, before the decomposition line.
  - **Expand** multiplies out term by term (`x·x + x·(−3) + 2·x + 2·(−3)`),
    collects like terms, writes a power as a repeated product, applies a
    leading minus sign last, adds the pieces of a sum, and uses the binomial
    theorem with its row of Pascal's triangle for a fourth to eighth power.

### Fixed
- **The square root of a function lost its root** — `d/dx √(sin x)` was
  shown as `cos(x)/(2sin√(x)), x > 0`: the root on the argument, and a
  domain that is not the function's. `sin(x)^(1/2)` typed as a power read
  "Let u = x)^(1/2". Now `cos(x)/(2√(sin(x)))` either way, with the chain
  rule on `u = sin(x)`.
- **Partial fractions dropped the leading coefficient** — `2x² − 2` was
  shown equal to `(x + 1)(x − 1)`; it is `2(x + 1)(x − 1)`. A constant of 0
  was printed as a fraction (`0·1/(x + 1)`) and is now left out with the
  reason (the factor cancels); a denominator typed in factors is no longer
  "factored" into itself; surd roots are written `√2`, not `2^(1/2)`.
- **Definite integral notation doubled the brackets** of a bracketed
  integrand (`∫_0^2 ((3x^2 + 2x)) dx`), and read it as a single table term.
- **A polynomial times a decaying exponential is proved to go to 0** at
  infinity (`(x² + 1)·e^(−x²)`, `x⁵·e^(−x³)`): the exponent's leading term
  decides, exponents added exactly. Since 1.76.4 a limit at infinity is
  claimed only when proved, and the growth rates read a linear exponent
  only, so `∫₀^∞ x³·e^(−x²) dx` — the pasted-call example of 1.78.0 — was
  refused once the two met.

## [1.78.1] - 2026-12-06

### Fixed
- Dependency security updates for advisories published since mid-November,
  which failed CI's `npm audit --omit=dev` gate: dompurify 3.4.17 → 3.5.1
  (SAFE_FOR_TEMPLATES bypasses) and react-router 7.18.3 → 7.18.7 (SSR DoS,
  prototype pollution, meta-refresh XSS). Lockfile only — both stay inside
  the ranges package.json already declares.

## [1.78.0] - 2026-12-06

### Added
- **Calculator-style calls read as MasterMath notation** — a whole input of
  the form `integrate(f, x, 0, inf)` (also SymPy's tuple bounds), `int(f, x)`,
  `diff(f, x[, n])`, `derivative(f, x)`, `limit(f, x, a[, '+'])`,
  `solve(f, x)` or `solve([eq1, eq2], [x, y])` is translated to the notation
  the solvers speak (`∫_a^b f dx`, `d/dx f`, `lim x->a f`,
  `solve for x: f = 0` — the named unknown is kept, so `solve(a*x + b, a)`
  answers for `a` — and `eq1; eq2`), and the answer carries a note saying
  how the call was read.
  This is the syntax WolframAlpha, SymPy and AI chatbots emit — Google's AI
  Mode handed out "copy-paste ready inputs for MasterMath" in exactly this
  form (December 2026 review); each call used to be wrapped in a second ∫,
  refused as an engine limitation, and told the student the input was
  "valid mathematical input". A call embedded in a larger expression is
  left alone and still refuses honestly.

### Changed
- **Composite products show the u-substitution working** — for a product
  with a composite transcendental factor (`x³·e^(−x²)`, `x·e^(x²)`,
  `x·cos(x²)`), the verified u-substitution walkthrough now runs before the
  direct engine, which used to answer in one jump and hide the `u = g(x)`
  working. The candidate list also tries a sign-stripped inner (`u = x²`
  for `e^(−x²)`), whose leftover powers the rewrite can actually absorb.
- **One-jump answers never cite a method no step shows** — the direct
  path's rule label for a two-family product is now "Table antiderivative"
  (matching its Key Insight), never "(Integration by parts)" above an
  answer with no u or dv in sight (December 2026 review).

## [1.77.0] - 2026-11-11

Includes the fixes first written on this branch as 1.76.1 (every equation
root checked before it is shown); that number went to another release on
`main` before this one was merged.

### Added
- Roots in a + b√n are worked exactly (`algebra/surdRoots.js`), a nested root
  undone when it has a square root in the field: x² = 3 + 2√2 is x = ±(1 + √2)
  and a repeated root is √2, not a quotient with a radical below the line. Each
  root is proved by substitution in exact arithmetic.
- A quadratic with coefficients past 10^9 no longer waits on Algebrite, which
  took 18 s to a minute: a common factor is divided out, and otherwise the
  formula runs in exact integers.
- A written-out quartic with π, e or a square root comes back as decimals in
  a moment, all four roots accounted for: multiplied back they give the
  polynomial, and complex ones come in conjugate pairs. A closed form too long
  to read becomes decimals too.

### Fixed
- A repeated root keeps its count where Algebrite listed it once:
  (x − π)²(x² + 1) = 0 is x = π with multiplicity 2. The count is proven from
  the derivatives, and two roots that merely round alike are refused, never
  merged.
- Several absolute values with a constant made of roots stay exact:
  |x| + |x − 2| = √5 is x = 1 ± √5/2, worked piece by piece, instead of
  x ≈ −0.118 or x ≈ 2.118 from the numeric search. Piece equations show √10
  and 3√2, not √2*√5 and 3*√2. Logarithms stay with the other methods:
  Algebrite leaves log(100) as ln(100)/ln(10), so the middle piece of
  |x| + |x − 2| = log(100) would not be seen to hold for every x.
  A constant that is 0 in value but that Algebrite cannot reduce to 0, such
  as a nested root, leaves the method for the same reason, and a root that
  would be a nested radical or a quotient of sums goes to the numeric route.
- The numeric search no longer reports a root where the equation is
  undefined. |x| + |x − 1| + (x − 2)/(x − 2) = 4 answered x = −1 or x ≈ 2,
  and e^x + (x − 1)/(x − 1) = e + 1 answered x ≈ 1. The search closes on a
  number just beside the point, where the fraction is still 1, so the check
  by substitution passed. Such a root is now rejected, with the reason shown.
- Equations found wrong by the new cross-check. Two sides that are the same
  product, (x − 1)(x − 2) = (x − 1)(x − 2), listed its factors' roots instead
  of all real numbers. A decimal in |…| with a factor outside, 2|3x − 0.3| =
  0.3, crashed on Algebrite's "0.150000..." and showed the typed equation as
  Solved; an equation that cannot be worked is now refused. The numeric search
  lost a negative x under an odd root, x^(2/3) − 0.3x^(1/3) − 0.4 = 0. A
  rounded root was written with = when another candidate had been rejected.
- A cubic with π, e or a square root in its coefficients comes back in a
  moment as decimals, the number of real roots read off the discriminant. It
  took Algebrite about ten seconds to write out Cardano's formula, which could
  run past the solve budget and could not be read when it did not.
- A decimal beside π or a square root in a polynomial no longer loses a root:
  (x − π)(x − π − 0.25)(x + 1) = 0 listed two of its three. An answer that
  divides by 0, such as x = 1/0 + √2 for two roots almost equal, is refused
  instead of shown as Solved.
- Every root from Algebrite's roots, real or complex, is substituted back
  into the polynomial and the equation as typed before it is reported, with a
  tolerance sized by the equation's own terms, and the equation is refused if
  one does not balance. The check shown in the steps only decided whether
  that line was printed. A root at a zero of a denominator is rejected even
  when rounding leaves a finite value there: x²/(x − 1 − √2) =
  (1 + √2)²/(x − 1 − √2) listed the point where it is undefined.
- A root whose written form hides whether it is real or complex is shown as a
  decimal: x² + πx + 10 = 0 printed its complex roots with no i, and
  x² = 1 + √2 wrote its real roots with one. With more than eight roots to
  list, the equation is refused instead.
- Brackets round a whole equation are read as the equation: (x² = 4) answered
  "No solution", because each side was left with an unbalanced bracket.
### Changed
- The check in the steps writes ≈ beside a rounded root, not =, as the answer
  already did: "x ≈ -3.9694 gives (2/3)^x = 5".

## [1.76.5] - 2026-11-19

### Fixed
- The Auto-degrees tip at 0 said "in radians, cos(0) is a different number";
  0 is the one bare angle where degrees and radians agree, so the tip now
  says the unit makes no difference here and shows one where it does
  (cos(60°) = 1/2, cos(60) ≈ −0.952).
- A minus straight after a slash was typeset as a subtraction: "10/−2"
  showed as 10/ − 2 in steps, tips and the input preview. It is now a sign.

### Changed
- A division's tip and common mistakes are worked on the numbers typed:
  12/18 cancels the common factor 6 to 2/3, a repeating decimal (0.6666…),
  and the mistakes name 12 ÷ 18 and taking the cut-off 0.6666 as exact.
  They always used 100/8 = 25/2 and 12.5. Decimals are cleared first
  (2.5/0.5 = 25/5 = 5), a whole quotient is checked by multiplying back
  with its signs (−10/2 = −5: −5 × 2 = −10), 0/5 is 0, and the decimal is
  worked by long division on the integers, never read off a double.
- JSON exports (history and a single solution) add `topicLabel`, the name
  the page shows ("Arithmetic"), beside the stored `topic` ("other").

## [1.76.4] - 2026-11-16

### Fixed
A property is proved or not claimed: samples may refute a claim, never
establish one. Three paths decided convergence, an asymptote or an identity
from a handful of samples, and each could be fooled.
- An improper integral of an oscillation with a whole-number period was
  given a value: ∫₀^∞ cos(πx) dx "= 0", ∫₁^∞ sin(2πx) dx "≈ 0". Its
  antiderivative, sin(πt)/π, is 0 at every power of ten the limit was
  sampled at. It diverges, and the steps now say why: the periodic part
  repeats and is not constant, so F keeps oscillating.
- sin(πx) had the "horizontal asymptote y = 0" and cos(2πx) "y = 1", read
  off two samples at x = 10⁶ and 10⁸. Asymptotes are now proved or not
  claimed; the true ones (1/x, e^(−x²), sin(x)/x, the logistic curve,
  arctan) are kept, and arctan's are exact: y = π/2 (≈ 1.5708).
- A trig simplification was taken when it agreed with the input at seven
  sample points: 2·sin(x)·cos(x) + 0.0000001·x was "sin(2x)",
  cos²(x) + sin²(x) + 0.0000001·sin(x) was "1 (for sin(2x) ≠ 0)". A
  simplification is now taken only when proved; otherwise the expression is
  left as typed and the steps say no simpler form could be proved.
- Cancelling logarithms at ∞ is proved, not rounded: every exponent and
  root inside must be a whole number or a fraction over a power of two
  (x², √x, x^(3/4)), with the products of numerators and of denominators
  at most 2²⁰, and coefficients whole-number literals (a division only by
  a power of two, no arithmetic between constants, sizes multiplying to at
  most 2⁴⁰), so a double computes
  the leading power with no rounding at all; anything else (a cube root, a
  tower of powers, ((1 + 10⁻¹⁶) − 1)·x²) is not cancelled on. ln(x^(1 + 10⁻¹⁶) + 1) − ln(x + 1) and
  ln(x·x^(1/10¹⁶) + 1) − ln(x + 1), which → ∞, were given the horizontal
  asymptote y = 0 (a double rounds that power to 1). A squeeze-theorem limit that is not a whole number is
  shown with ≈ (1/3 + e^(−x)·sin(x) → ≈ 0.3333), not as an exact "= 0.3333".
- A limit at ∞ with a periodic term the proof cannot settle (10⁻¹²·sin(x),
  too small to tell from a constant) is refused, not estimated "≈ 1" from
  samples; a bounded periodic term added to a rest that → ±∞ is proved
  (x + sin(x) → ∞; it was an estimate, and refused on 1.76.3). A number with
  more than 15 significant digits is never used to prove a limit at ∞, and
  a step-function limit at a typed point that is not exactly the number
  computed with (1.0000000000000001) is refused.
- A growth rate or a log's leading coefficient that overflows a double
  (ln((2x)^1024 + 1) − 1024·ln(x + 1) read as ln(2^1024) = ∞) proves
  nothing; the inside of a step function is placed against its jumps from
  its exact value (10¹⁴ + 1/100 − 10¹⁴ cancels badly in decimals); and a
  periodic part inside a product, (1 + 1/x)·(1 + 10⁻¹²·sin(x)), is refused
  like a periodic term.
- Growth rates no longer drop a coefficient for being small: only a sum
  within the rounding error of its own terms counts as cancelled, so
  10⁻¹²·sin(x²) is not squeezed to 0 and 10¹³x − (10¹³ − 1)x is x; a sum
  that overflows proves nothing. Step-function limits keep a small
  remainder of mod (mod(x + 1/1024, 2⁴⁴) at 0 is 1/1024), take the modulus
  only from its exact value, work at a point given by a constant (floor(x)
  at π is 3; floor(x/π) at π does not exist), and a one-sided limit needs
  only its own side (√⌊x⌋ at 0⁺ is 0).
- An identity is named by what the input is, not by where it lands:
  tan(x)·cot(x) = 1 is the reciprocal identity cot(θ) = 1/tan(θ), not "the
  Pythagorean identity"; sec²(x) − tan²(x) = 1 is 1 + tan²(θ) = sec²(θ).
  Its tip and mistakes are the reciprocal ones (cot is 1/tan, not arctan),
  not the Pythagorean tip and the double-angle warning.
- lim (1 + 10⁻⁷·sin(x)) as x → ∞ was estimated "≈ 1" from samples; it does
  not exist, proved from its periodic part. lim sin(πx) and lim tan(x) as
  x → ∞, which were "could not be determined", are proved not to exist the
  same way, and lim e^(−x)·sin(x) is 0 by the squeeze theorem, not "≈ 0".
- A limit through a step function was "found" by substituting the point,
  which proves a limit only where the function is continuous:
  lim x→0 floor(x) was "= 0" and lim x→0 sign(x)² "= 0". Each side is now
  worked on its own (`limits/steps.js`): floor and ceil jump at the
  integers, round at the half-integers, sign at 0, mod(u, m) at the
  multiples of m; at a jump the sign of the inside's derivative says which
  side it comes from. floor(x) at 0 does not exist (−1 and 0); sign(x)² at 0
  is 1. Where that does not settle it (⌊x²⌋ at 0, whose inside is flat
  there) or what is left is not continuous (floor(x)/x), the limit is
  refused, not guessed. One-sided limits through a step function are
  proved too (floor(x) as x → 0⁻ is −1), no longer estimated, and exact:
  floor(x) + √2 as x → 0⁺ is √2 (≈ 1.4142); a side whose exact value is
  not found is shown with ≈, never as a bare decimal. A number written in
  exponent form (mathjs writes 0.0001 as 1e-4) is a number, not the constant
  e (floor(x) + 0.0001 as x → 0⁺ is 1/10000), and x % 2 is mod(x, 2), worked
  the same way (at x = 2 it does not exist; it was "= 0"). Nothing in this route is
  decided by a sample or a tolerance: being on a jump and two sides being
  equal are proved exactly (10¹² + ⌊x⌋ at 0 has sides 10¹² − 1 and 10¹²;
  ⌊x + 10⁻¹³⌋ at 0 is refused. A typed point is read exactly from its
  digits, in parentheses or arithmetic too; one that is precision-sensitive
  near a jump, such as 10⁻¹⁶ or (0.99999999999999999), is conservatively
  refused, because converting it to a floating-point number may not
  preserve the exact typed value a proof needs (10⁻¹⁶ was taken as the
  jump at 0, "does not exist"). So is a number in the function with more
  than 15 significant digits, ⌊x + 0.99999999999999999⌋, rather than worked
  rounded), and continuity is read off the expression
  (a denominator not 0, a logarithm's or root's argument positive, tan away
  from its poles), so ⌊x⌋ + arctan(1/x) at 0⁻ is refused where a sampled
  check passed it.
- floor, ceil, round and sign are typeset upright, as named functions.

### Changed
- An equation that divides by zero gets its common mistake worked on the
  equation typed: (x + 1)/0 = 2x "turns into x + 1 = 0", 3 = 5/(2 − 2)
  "into 0 = 5" (it was always x/0 = 1 → x = 0).
- Tests guard coverage as well as safety: `tests/stepLimitsCoverage.test.js`
  holds textbook limits that must stay solved with their answers (a
  refusal fails, so floor(x) at π going from 3 to refused would be caught),
  and a seeded family of 120 step-function limits checked against a
  one-sided oracle (main gets 78 of them wrong; this release none, with at
  most 2% refused). Both lists are in the golden comparison.
- `limits/infinity.js`: one limit at ±∞, proved or null, shared by the
  improper integrals, the horizontal asymptotes and the limits solver —
  growth rates, the limit laws (now also erf and tanh → ±1, and a value
  with no exact text), and a periodic part beside a part that settles or
  grows (the squeeze theorem for a decaying factor times a bounded one).
  The improper integrals and asymptotes no longer keep their own sampling.
  A sum of logarithms of polynomials (a partial-fraction antiderivative,
  ½ln|t − 1| − ½ln|t + 1|) is read through each leading term — the ln(t)
  parts cancelling only when their coefficients sum to exactly 0 — so
  ∫₂^∞ 1/(x² − 1) dx = ½ln(3) and ∫₀^∞ 1/(x⁴ + 1) dx = π/(2√2) stay proved;
  a leading coefficient that is irrational (√2·x + 1) no longer stops the
  limit laws.
- The corpus harness reports two rates: safety (correct or honestly
  refused: no confidently wrong answer) and solved (correct only). A
  refusal counts toward the first, never the second; a row whose right
  answer is a refusal counts as refused, and "No solution" is a claim,
  graded like any other (it was counted as a refusal). A refusal is read
  from the answer's status before its text, so "No solution was found, but
  this solver cannot show there is none" is never a match for "No
  solution". On this corpus:
  safety 100%, solved 90.3%, 0 wrong.

## [1.76.3] - 2026-11-16

### Fixed
- A constant's graph is flat on every path, not only under Functions:
  sin²(x) + cos²(x) under Auto-detect (solved as Trigonometry) still drew
  spikes. The graph's y-axis now reads a spread that is only rounding
  (under 10⁻¹² of the values) as a flat line and shows it as y ± 1
  (`robustYWindow` in `graphSampling.js`). A proved trig identity is drawn
  from its simplified form, keeping the original's gaps: sec²(x) − tan²(x)
  subtracts two huge numbers near its poles, and that rounding (1 − 2e−5)
  was more than the axis could call noise.
- tan(x)·cot(x) simplifies to 1 for sin(2x) ≠ 0 (x ≠ nπ/2); the answer said
  "for cos(x) ≠ 0", though cot(x) is undefined where sin(x) = 0 too. The
  points a simplification loses are read off one by one and stated as they
  are, never as a wider set: one lost point of a pair was reported as the
  whole pair.

## [1.76.2] - 2026-11-16

### Fixed
- A constant function's graph is the flat line it is. sin²(x) + cos²(x)
  under Functions was drawn as spikes: the graph re-sampled the expression,
  which evaluates to 1 ± 2e−16, and the auto-fitted y-axis zoomed into that
  rounding. The graph is now drawn at exactly c wherever the function is
  defined, and keeps its gaps (ln(x) − ln(x) only for x > 0).
- A horizontal line is drawn at all. The curve's colour gradient was sized
  to the line's own bounding box, which has no height for a horizontal
  line, and SVG then draws nothing: f(x) = 5 under Functions showed only its
  y-intercept dot. The gradient now spans the chart.

## [1.76.1] - 2026-11-16

### Fixed
- A constant function written so it does not look it is proved constant:
  sin²(x) + cos²(x), tan(x)·cot(x), sec²(x) − tan²(x), cosh²(x) − sinh²(x),
  (x² − 1)/(x − 1) − x. The analysis searched them numerically for turning
  points, and rounding (1 ± 2e−16) was reported as six maxima and minima
  beside "f′(x) = 0"; (x + 1)² − (x − 1)² − 4x, which is 0, was given six
  x-intercepts. Values only propose the constant; Algebrite (with tan, cot,
  sec, csc in sin and cos) or the exact trig prover proves it, else the
  function goes to the general analysis. The answer says every point is a
  non-strict local maximum and minimum, with no isolated turning points,
  and keeps the original domain: tan(x)·cot(x) is 1 for x ≠ nπ/2
  (`functions/constant.js`).
- A zero of f′ where the function is undefined is not a critical point:
  ln(x² − 9) at x = 0, √x/(x − 1) at x = −1. The steps said "f′ is 0 but
  does not change sign: the graph flattens and carries on" there, and then
  "no zero of f′ was found". Every candidate is now checked against the
  original function, and the step says why it is rejected.
- e^(ln x) has the domain x > 0. Floating point evaluates e^(ln 0) as
  e^(−∞) = 0, so x = 0 read as defined, with a y-intercept and an
  x-intercept at the origin. Logarithms are undefined at and below 0 in
  every evaluation that decides a domain.
- A domain with a gap reads as a textbook writes it: x < −3 or x > 3 (was
  "not −3 ≤ x ≤ 3").
- ln((x + 1)³) = 3 was "No solution", with "Cannot read properties of null"
  shown as a value of x: the logarithm of a power of a linear expression is
  now solved exactly, x = e − 1, and a JavaScript failure's message is
  never shown as a step or an answer.
- A piecewise function in braces is refused for what it is ("Piecewise
  functions are not supported yet"), not with a hint about grouping.
- A very flat turning point at an exact zero of f′ is classified by the
  first-derivative test: x⁶ − 1 has its minimum at (0, −1) (it was not
  listed), as x⁴ has its minimum at 0.
- A domain that joins a union to another condition is grouped:
  (x < −3 or x > 3) and x ≠ −4.

### Changed
- Rational and logarithmic equations state their restriction first and
  keep it with the answer: (x + 1)/(x − 2) = 3 is x = 7/2, where x ≠ 2;
  log₂(x − 1) = 3 is x = 9, where x > 1; ln(x) + ln(x − 2) = ln(3) is x = 3,
  where x > 2 (`algebra/restrictions.js`). A denominator proved never 0
  excludes nothing; an irrational excluded value stays exact (x ≠ −√2, √2).
  A constant function's domain is read off the expression the same way,
  never off the ±10 window: ln(100 − x) − ln(100 − x) is 0 for x < 100. A
  negative power is a denominator ((x − 2)^(−1) = 3 is x = 7/3, where
  x ≠ 2; x^(−2)·x² is 1 for x ≠ 0), and an even root's power needs a base
  ≥ 0. An exact root or edge is claimed only from coefficients read
  exactly, never through floating point, which rounds 1 + 1/10^20 to 1:
  one with a named constant (e·x + 1) is located with ≈. Practice mode and the corpus
  grader set the restriction aside to read the values.

## [1.76.0] - 2026-11-10

### Added
- Several absolute values of linear expressions are worked piece by piece
  (`algebra/absPiecewise.js`): the number line is split where each inside is
  0, each |…| is its inside or minus it on each piece, the equation is solved
  there, and a root counts only in its own piece. |x| + |x − 2| = 4 is
  x = −1 or x = 3 (the middle piece gives 2 = 4, no solution);
  |x| + |x − 2| = 2 is 0 ≤ x ≤ 2, a whole stretch; |x + 1| + |x − 1| = x²
  is x = ±2, with 0 and ±√2 rejected as outside their pieces. These were
  the last textbook shape in the sweep left to the numeric search.
  Roots may hold π (|x| + |x − 2| = 4π is x = 1 ± 2π), and an equation true
  on every piece is all real numbers. A variable under a division or in a
  power that is not a whole number stays out of this method, so a value
  where the equation is undefined never lands inside a stretch.

### Fixed
- Several absolute values with decimals are worked exactly, as fractions.
  |x − 0.1| + |x − 0.3| = 0.2 answered x = 2/9, one point of the whole
  stretch 1/10 ≤ x ≤ 3/10.
- Key Insights and Common Mistakes now match the method for several
  absolute values, |A| = |B|, the zero product rule, a common base
  (4^x = 8^(x − 1)) and logarithms of two powers (2^(x + 1) = 3^x). These
  came in 1.75.0 and 1.76.0 and led with the linear-equation list ("Undo the
  operations in reverse order…"). Each list starts with its method, then
  works the student's own problem; the lists are in
  `docs/future-work/insights-review/ALGEBRA.md`.

## [1.75.2] - 2026-11-09

### Fixed

- Practice mode no longer offers a limit whose answer is split into cases by a
  parameter. In `lim x->inf 2^(a*x)` it took the last "=" for the answer, the
  one in "1 if a = 0", so "Try a similar one" built problems that marked 0 as
  the only correct answer, or opened with nothing to practise.

## [1.75.1] - 2026-11-09

### Fixed
- An identity with values excluded no longer gets advice that contradicts its
  answer. x/x = 1 was answered "all real numbers with x ≠ 0" and then told
  "every x is a solution" and "every number works, not just 0". These
  equations now have their own insights, which name the excluded values.
- An identity no longer loses an excluded value between the points a scan
  checks: every divisor's zeros are now proved from its form. (3x − 1)/(3x − 1)
  = 1 excludes x = 1/3, (x² − 2)/(x² − 2) = 1 excludes x = −√2 and x = √2,
  (eˣ − 2)/(eˣ − 2) = 1 excludes x = ln(2). All were "all real numbers".
- An identity whose domain cannot be proved is refused, in words, instead of
  answered: (sin(x) + 1/2)/(sin(x) + 1/2) = 1, tan(x²) = tan(x²). The trig
  solver's "both sides are the same" shortcut no longer answers these.
- Exclusions and a periodic set are named together: 1/x + tan(x) = 1/x +
  tan(x) excludes x = 0 and x = π/2 + nπ; sin(x)/sin(x) = 1 excludes every nπ,
  not only 0.
- A zero power has no value at a zero base: x^0 = 1 holds for x ≠ 0, and
  0^x = 0 for x > 0.
- e^ln(x) = x holds for x > 0, not x ≥ 0, and ln(x²) = 2·ln(x) says x > 0
  without a redundant x ≠ 0.
- A limit at ±∞ with a parameter in an exponent is no longer answered 0.
  lim x→∞ e^(a·x) is ∞ if a > 0, 0 if a < 0 and 1 if a = 0, split by the sign
  of the parameter. a^x and e^(a·x)/x, which were 0 as well, are refused until
  they are supported.
- A limit's check no longer skips a parameter value because the function
  overflowed, and says "both signs" only when both were compared. An answer
  tested on one sign when the other was allowed is not given.

## [1.75.0] - 2026-11-09

A sweep of 92 textbook equations found which ones fell to the numeric
search although they have an algebraic method; each now has its method,
with exact answers and its steps.

### Added
- A product equal to 0 is solved factor by factor, a root kept only where
  every factor is defined (`algebra/zeroProduct.js`): x·eˣ = 0, x·ln(x) = x
  (x·(ln(x) − 1) = 0, x = 0 rejected), x²eˣ − 4eˣ = 0, (2x − 1)·ln(x) = 0.
- |A| = |B| as A = B or A = −B: |x + 2| = |2x − 1| is x = −1/3 or x = 3.
- Exponentials in one base or two (`algebra/exponentialBases.js`):
  9^x − 3^(x+1) − 4 = 0 is written in base 3 and solved by u = 3^x
  (x = ln(4)/ln(3)); 4^x = 8^(x − 1) equates the exponents in base 2
  (x = 3); 2^x = 3^(x − 1) takes logarithms, x = ln(3)/(ln(3) − ln(2)).
- A polynomial in a power of x by u = x^p (`algebra/powerSubstitution.js`):
  x^(2/3) − 5x^(1/3) + 6 = 0 is x = 8 or 27; x^(−2) − x^(−1) − 2 = 0 is
  x = −1 or 1/2; (x² − 1)² − 5(x² − 1) + 4 = 0 is ±√2 and ±√5 (it gave
  ±1.4142 and ±2.2361).
- Two square roots (`algebra/twoRadicals.js`): one is isolated and both
  sides squared, the one-root equation left is solved, and every candidate
  is checked in the original: √x + √(x − 5) = 5 is x = 9.

### Fixed
- (x − 2)·√x = 0 was answered x = 2 alone: the numeric search looks for a
  sign change, and √x touches 0 at the edge of its domain without
  crossing. The product method gives x = 0 or x = 2.
- The numeric search says what it is. Its first step reads "MasterMath has
  no step-by-step method for this equation, so its solutions were found
  numerically …", the next names the method a student would use by hand
  (split an absolute value into cases, isolate and square a root, combine
  logarithms), or says an equation that mixes x with an exponential,
  logarithm or trig function has no general algebraic method, though a
  root that is a simple number is still found and checked exactly. A step
  then says which roots are exact and which numerical: x² = 2ˣ has x = 2
  and x = 4 exactly and only x ≈ −0.7667 numerically. The equation is shown
  with |…| and √, and a decimal that is exactly a simple fraction is shown
  as the fraction (2/3, not 0.6667).

## [1.74.0] - 2026-11-09

The rest of what the systematic stress test with constants found. Each of
these was refused or echoed back unchanged; each answer now says when it
holds, and each is checked before it is shown.

### Added
- Simplify with constants: "simplify (a*x + a)/a" is x + 1, for a ≠ 0;
  (x² − a²)/(x − a) is x + a, for x ≠ a; a·x + b·x is (a + b)x; x/a + x/b
  is (a + b)x/(ab). The equality check varied only x, so every answer with
  another letter failed it and the input came back unchanged. Algebrite's
  form is now checked in every letter, a factor the simplification
  cancelled is stated as a condition, and a product is not multiplied out
  ((a + b)c stays).
- Equations with the unknown inside one function, with constants: ln, log,
  √, |·|, a power aˣ, sin, cos and tan are undone with the condition that
  allows it (`algebra/undoOuter.js`): ln(x + a) = b is x = e^b − a;
  √(x + a) = b is x = b² − a, for b ≥ 0; |x − a| = b is x = a ± b, for
  b ≥ 0; aˣ = b is x = ln(b)/ln(a), for a > 0, a ≠ 1 and b > 0;
  sin(x) = a is arcsin(a) + 2πn or π − arcsin(a) + 2πn, for −1 ≤ a ≤ 1;
  sin(a·x) = 1/2 is (π/6 + 2πn)/a or (5π/6 + 2πn)/a, for a ≠ 0. Every root
  is put back into the equation at values of the constants of both signs
  (n = −1, 0, 1 for a family).
- Equations with the unknown in a denominator: the fractions are cleared,
  and a root that would make a denominator 0 for some value of the
  constants keeps that as a condition: x/(x + a) = b is x = ab/(1 − b),
  for a ≠ 0 and b ≠ 1.
- A cubic in letters that factors into pieces of degree ≤ 2 is solved
  factor by factor: x³ − ax = 0 is x = 0 or x = ±√a, for a ≥ 0, with a
  step saying x = 0 is the only real solution when a < 0.
- Inequalities with constants (`inequalities/constants.js`), case by case:
  a·x > b is x > b/a if a > 0, x < b/a if a < 0, and every x when b < 0
  (no x otherwise) if a = 0; x² < a is −√a < x < √a if a > 0, no solution
  if a ≤ 0. Each case is tested against the inequality at many x for
  values of the constants of both signs and 0. Other forms are refused,
  saying which are solved.
- Systems with constants by Cramer's rule (`systems/constants.js`):
  x + y = a; x − y = b is x = (a + b)/2, y = (a − b)/2. The solution is
  checked exactly in every equation and holds where the determinant is not
  0; with one constant, each value that makes it 0 is solved as a system of
  numbers, and the step says whether there is no solution or infinitely
  many there.
- Limits with a parameter (`limits/parameter.js`): by substitution where
  the expression is defined at the point (with the condition that it is),
  by cancelling first for a ratio of polynomials that is 0/0, by
  L'Hôpital's rule where top and bottom are 0 for every value of the
  parameter, through logarithms for 1^∞, and by leading terms at ±∞ (with
  cases on the sign when the limit is infinite): lim x→0 sin(a·x)/x = a,
  lim x→∞ (a·x + 1)/(x + 2) = a, lim x→0 (1 + a·x)^(1/x) = e^a. A point
  that is a parameter (x → a) was a parse error and is now worked. Every
  answer is compared with the function's own values near the point at
  several values of the parameter.

### Fixed
- lim x→1 ln(a·x) was answered log(a), which reads as base 10 here, with
  no condition; lim x→1 tan(a·x) was tan(a) with no condition. The
  simplify-and-substitute fallback that gave both is removed: the first is
  ln(a), for a > 0, and the second is refused (tan has poles).
- x/a + x/b = 1 is x = ab/(a + b), not 1/(1/a + 1/b); a condition reads
  a ≤ 0 rather than −a ≥ 0, and b ≠ 1 rather than 1 − b ≠ 0.
- A constant's zero case no longer prints "Infinity" when the equation
  itself divides by that constant, and says "it is false" when the case
  is a false statement between fractions (0 = 1/2).

## [1.73.4] - 2026-11-09

### Fixed
- An absolute value equal to an expression in x is worked in two cases
  (user report): |2x − 3| = x + 1 is 2x − 3 = x + 1 or 2x − 3 = −(x + 1),
  so x = 4 or x = 2/3, each exact. It fell to the numeric scan, which gave
  "x ≈ 0.6667 or x = 4" with no cases shown. A root where the right side is
  negative is rejected with the reason (|x − 1| = 2x + 4 keeps x = −1, not
  −5), and the check is exact (x = 2/3 gives 5/3 on both sides).
- |x| = x was "no solution was found", though every x ≥ 0 is a solution: a
  case that holds for every x now gives the interval where the right side
  is ≥ 0 (|x| = x is x ≥ 0, |x − 2| = x − 2 is x ≥ 2).


## [1.73.3] - 2026-11-09

### Fixed
- A limit's graph marks the limit: a hollow point at (a, L), labelled with
  the exact value (L = 1/2). The marker read the value as Number(answer),
  never a number for an exact form, so no limit had one.
- The graph of lim x→0 (1 − cos x)/x² dived to 0 at x = 0. Summed steps put
  the sample "at 0" at 1e-14, where the quotient is 0 by cancellation; each
  x is now computed from its index on the grid, so x = 0 is exactly 0 and
  left as a gap, where the function is undefined.
- A graph exported to PDF no longer carries the hover cursor and its dot:
  a pointer left over the chart drew a stray line and point into the PDF.

## [1.73.2] - 2026-11-09

### Changed
- The comparison table is easier to compare (r/coolgithubprojects). The
  "Math topics" row, a sentence per product, is one row per subject with a
  count ("8 of 10"); every row that can be answers Yes, No, Paid only or Not
  stated, with any detail beneath, grouped by Subjects, Entering a problem,
  Cost, Learning help and so on.
- On a phone all five products fit on the screen with no sideways swiping
  (it showed less than one), and the product names stay in view as you
  scroll. The page wrapper clips sideways overflow instead of scrolling, so
  a sticky header can follow the page.
- Subjects re-checked against each vendor's own pages on November 8. Mathway
  now advertises free steps (was "No, answers only"), describes itself as
  AI-powered and lists chemistry; Wolfram|Alpha lists word problems.

## [1.73.1] - 2026-11-09

### Fixed
- A limit with an imaginary number in it is refused as complex-valued
  (r/mathematics): lim x→2 (x√(−1)) and lim x→∞ (3^x) − e^(π√(−1)) were
  answered "the limit does not exist" (the complex samples read as "not
  defined on either side"), and lim x→2 x·i was 2i. MasterMath works limits
  of real functions; i, or an even root of a negative number, in the
  expression or the point now gives "Complex-valued limits aren't
  supported".
- Text in front of a limit is refused, not dropped: "i * lim x->0
  (sin(x)/x)" was answered 1, the limit alone.

## [1.73.0] - 2026-11-08

### Added
- A definite integral with constants is worked with them left as letters:
  "integral of a*x dx from 0 to 1" is a/2, "e^(k*x) from 0 to 1" is
  (e^k - 1)/k, for k ≠ 0, with the k = 0 case worked (the integral is 1).
  Every such integral was refused as "Improper integral — could not
  evaluate the one-sided limits at the singularity": there was no
  singularity, the numeric check could not sample a letter. Worked only
  when the integrand is defined at every x for every allowed value of the
  constants; the antiderivative is checked by differentiating it back in
  every letter and the value by quadrature at several values of the
  constants. One that could have a pole for some value ("1/(x + a) from 0
  to 1") is refused, saying why.

### Fixed
- Answers in constants say when they hold, everywhere the systematic
  stress test found they did not (shared `utils/conditions.js`, read off
  the parse tree):
  - An integral with a constant divisor: ∫sin(a·x) dx = −cos(a·x)/a + C,
    for a ≠ 0, with the a = 0 case worked (the integrand is 0).
    ∫aˣ dx = aˣ/ln(a) + C, for a > 0 and a ≠ 1.
  - A derivative with a constant base or logarithm: d/dx aˣ = aˣ·ln(a),
    for a > 0.
  - A logarithm of the variable and a constant keeps its whole domain
    (review of this release): d/dx x²·ln(a·x) is x + 2x·ln(a·x), for
    a·x > 0, true for a < 0 and x < 0 as well. Algebrite splits ln(a·x)
    into ln(a) + ln(x), which holds only for a > 0 and x > 0; the
    logarithm is rebuilt from the original (`keepLogArguments`), compared
    with the split form where that form holds, and verified by
    differentiation on the other branch (a < 0, x < 0) before it is shown,
    and the argument's own condition is stated. ∫ln(a·x) dx is x·ln(a·x) − x,
    for a·x > 0. At a point the condition takes the point: d/dx x²·ln(a·x)
    at x = −2 is 2(−1 − 2ln(−2a)), for a < 0 (it gave a complex number,
    with −2iπ in it, "for a > 0", live since 1.72.3).
  - An even root written as a power: x⁴ = a is ±a^(1/4), for a ≥ 0.
- The quadratic formula in letters reads as a textbook writes it:
  "a*x^2 + b*x + c = 0" is x = (−b ± √(b² − 4ac))/(2a), for a ≠ 0 and
  b² − 4ac ≥ 0 (was −½·(b²/a² − 4c/a)^(1/2) − b/(2a), for a² ≠ 0 and a ≠ 0
  and 2a ≠ 0), and a step says that at a = 0 the equation is b·x + c = 0.
  A condition that always holds (8 + k² ≥ 0) is not stated, and 2a ≠ 0 is
  a ≠ 0.

## [1.72.3] - 2026-11-08

### Fixed
- "d/dx e^(a*x)*sin(b*x) at x = 1.3" answered "f'(1.3) is undefined"; it is
  e^(1.3a)·(a·sin(1.3b) + b·cos(1.3b)). Found by a systematic stress test
  with constants (every topic, answers checked by value at constants of
  both signs and zero). A decimal point is now substituted as its exact
  fraction, and with constants and no exact value the derivative with the
  point put in is the answer: "undefined" needs a number. A point typed as
  a decimal reads back in decimals (5.07a, not 507/100·a), and a value
  that does not end stays a fraction: d/dx ln(a*x) at 1.3 is 10/13 ≈ 0.7692
  (was 0.769231... ≈ 0.7692).

## [1.72.2] - 2026-11-08

### Changed
- The home page's hero video is re-recorded from the Solver as it is now
  (the chart's room for its axis name, the graph's expand button, today's
  colours), in both themes and both sizes, with new posters.
- CLAUDE.md describes today's rules for the next session: the palette and
  button colours, letters side by side as a product, conditions on answers
  in constants, graph zoom by gesture and the expanded view.

## [1.72.1] - 2026-11-08

### Fixed
- The axis name "x" was cut off at the bottom of the expanded graph on an
  iPhone held upright. It hung 4px below the chart's drawing (Recharts' 5px
  margin), which the expanded view put at the very bottom of the screen,
  under Safari's toolbar. The chart has room for it now, the expanded view
  is sized to the visible screen (dvh) and kept clear of the home bar, and
  zooming about a point measures the plot itself rather than estimating it.

## [1.72.0] - 2026-11-08

### Changed
- Action buttons are dark blue, the blue of the headings and the
  MasterMath name, instead of black: Reveal next step, Try a similar one,
  the Feedback form's Submit, the FAQ's and the 404 page's links (light
  blue with dark text in dark mode). Solve stays orange; a selected tab or
  option keeps its black, so "picked" still looks different from "press".

### Added
- Graph zoom by gesture: pinch with two fingers on a phone or tablet, or
  hold Ctrl (⌘ on a Mac) and scroll; a trackpad pinch works too (Chrome,
  Edge and Safari). Each zooms about the point under the fingers or the
  pointer, so what you are looking at stays put. A plain scroll still
  scrolls the page, and shows "Hold Ctrl and scroll to zoom" for a moment:
  a graph that took the wheel would trap anyone scrolling past it. The zoom
  buttons stay, for the keyboard.
- Expand: a button on the graph opens it to fill the screen, with the same
  view and every control, as tall as the screen allows. Escape or Close
  brings it back, and focus returns to the button.

## [1.71.1] - 2026-11-08

### Changed
- The home page's worked example shows its key insight as the Solver does
  since 1.70.4: an outlined box with a lightbulb, no filled background.

### Fixed
- "e^(a*x) = b" was refused as "one equation cannot fix 3 unknowns". An
  exponential with constants is solved by taking logarithms: x = ln(b)/a,
  "3e^(kx) = c" is x = ln(c/3)/k, "a*e^x + b = c" is x = ln((c - b)/a),
  each root checked back in the equation. Written ln: a bare log is base
  10 here.
- An answer in constants states when it holds: "x = ln(b)/a, for a ≠ 0 and
  b > 0", "x = -b/a, for a ≠ 0", "x = ±√a, for a ≥ 0", read off the answer
  and the equation (a divisor is not 0, a logarithm's argument is
  positive, a square root's is not negative). A step says what the
  equation is when the constant is 0: e^(0·x) = b is 1 = b, true for every
  x when b = 1 and for none otherwise; k·x = 5 at k = 0 has no solution.
- An equation in x with constants (a*x + b = 0, e^(a*x) = b) says "the
  letters a and b are constants" instead of calling them unknowns; x with
  y is still one equation in two unknowns.
- A fraction inside a fraction is cleared: "3xy + y = 6" is y = 6/(3x + 1)
  (was 2/(x + 1/3)), "6xy = 3y + 2" is y = 2/(6x - 3) (was
  1/(3(x - 1/2))).
- "e^x = y" is y = e^x, not y = exp(x).
- Accessibility: a tall final answer (a square root over a fraction, as in
  the quadratic formula) stood 4px taller than its box, which then
  scrolled up and down with no way to reach it from the keyboard (axe:
  scrollable-region-focusable, live on 1.71.0). The box has room for it,
  and becomes a tab stop whenever it scrolls either way.
- An equation linear in x with a letter coefficient is x = −B/A read off
  its coefficients: "a*x = b*x + c" is x = c/(a - b), for a ≠ b (was
  c/((a - b)(a/(a - b) - b/(a - b)))); "a*x = 0" is x = 0, for a ≠ 0.

## [1.71.0] - 2026-11-08

### Added
- Letters side by side are multiplied, as a textbook writes them: "nx" is
  n·x, "ax^2 + bx + c = 0" takes the quadratic formula, "d/dx sin(kx)" is
  k*cos(k*x), "factor a^2 + 2ab + b^2" is (a + b)^2. Two letters are read
  this way unless they are a differential ("dx") or an English word
  standing alone ("x^2 at x = 2"; "at^2" and "sin(at)" are a·t); three
  only with two of x, y, z ("axy"), so "box" stays an unknown word. The
  answer says how the letters were read ("Read "nx" as n·x"). Names keep
  their meaning (pi is π, ln the natural log, dx a differential): the
  User Manual, FAQ and Notation Guide say so, and that p*i multiplies.
  Stress-tested: every product in the value-checked problem set retyped
  side by side, and every two-letter pair (aa to zz) in four kinds of
  problem, each answer the same as with * typed.

### Fixed
- "d/dx sin(kx) at x = 0" answered f'(0) = 0, and "d/dx kx^2 at x = 1"
  f'(1) = 0: a derivative at a point skipped the unknown-word check, so
  "kx" was a constant. Both are checked now (k and 2k).
- "lim x->0 as^2" answered "does not exist": an instruction word raised
  to a power ("as^2", "at^2") passed the limit and integral word check as
  an instruction. It is a·s² now.
- The "If you meant a product" hint is no longer offered for an English
  word or "dx".
- A function with a parameter ("y = m*x + b", "a*x^2 + b*x + c",
  "sin(k*x)") was answered "domain: no real numbers; no x-intercepts". It
  is refused now, with a case to try (m = 3), until parameters are
  supported.

## [1.70.6] - 2026-11-08

### Fixed
- Problems with a constant in them (found while checking whether "nx" can be
  read as n*x, and stress-tested on 146 problems with every answer checked
  by value):
  - "d/dx a*x^2" answered f'(a) = x^2, the derivative in a; "d/dx sin(n*x)"
    likewise. d/dx (or d/dt, …) now names the variable, and otherwise x is
    the variable whenever the problem has one, every other letter a
    constant: 2a*x and n*cos(n*x).
  - "a*x + b = 0" was solved for a; it is x = -b/a.
  - "d/dx a*x^2 at x = 1" said "f'(1) is undefined"; it is 2a.
  - "factor a^2 - b^2" said "no simpler factors over the integers"; it is
    (a + b)(a - b). Factor and expand with a constant (x^2 - a^2,
    (x + a)^2, a^2*b - a*b^2) came back unchanged; they are worked now,
    checked in every letter.
  - "2xy + y = 3" gave y = 3/((2x + 1)(1/(2x + 1) + 2x/(2x + 1))); it is
    y = 3/(2x + 1).
  - "sin(y) = x" is answered as x = sin(y), without a numeric scan's steps.
  - An expansion is in descending lexicographic order, the textbook style:
    highest power of x first when there is an x, then of each other letter
    alphabetically (with no x, every letter alphabetically). (a + b)^2 was
    2a*b + a^2 + b^2; it and (b + a)^2 are now a^2 + 2a*b + b^2.
- All 2,486 recorded solves were compared before and after: the only other
  change is that sin(x) = cos(y) is refused as one equation in two
  unknowns instead of "no exact reduction".

## [1.70.5] - 2026-11-08

### Fixed
- A limit with a parameter, as an r/mathematics commenter typed it:
  - "lim x->0 sin(nx)/x" said "nx" is not a known function and stopped
    there; two or three letters side by side now add "If you meant a
    product, write n*x."
  - "lim x->0 sin(n*x)/x" said only "This limit is beyond what this solver
    can compute". It now says "Limits with a parameter (n) are not supported
    yet", explains why (it does not simplify so that x = 0 can be
    substituted), and its tip gives the parameter a number and shows the
    limit to type: "n = 3 gives lim (x→0) sin(3x)/x". The tip used to say
    to replace x, the variable, instead of the parameter.
  - A parameter that simplifies away, as in lim h→0 ((x + h)² − x²)/h, is
    still worked.

## [1.70.4] - 2026-11-08

### Changed
- No gradients. The page background is a solid light blue (blue-50; dark
  grey in dark mode) instead of a blue-to-indigo-to-green wash (the small
  print set on it is a shade darker, 4.5:1), and every
  other gradient is one solid colour: buttons, card headers, headings, step numbers, the answer card,
  the closing band on the home page, the graph's curve. Colours, layout and
  wording are unchanged. Solid orange buttons are orange-700, so white text
  on them is 5.2:1 (the old orange-400 to orange-600 gradient fell below
  4.5:1 at its light end); a gradient heading in dark mode is indigo-400.
- Orange buttons are orange-600, brighter, with their text bold at 20 px:
  white on orange-600 is 3.6:1, which WCAG allows for large text only.
- Home: "Everything You Need to Master Math" and "What a Solution Looks
  Like" side by side on large screens; the cards have thin borders.
- The step numbers, on the home page and in the Solver, are plain numbers
  ("1.") instead of filled circles.
- The purple (indigo) buttons are black: Try a similar one, Next step, the
  Feedback form's Send, the FAQ and 404 links, and the selected symbol tab
  and history filter. In dark mode they are white with black text, so they
  stand out on the dark cards. Orange stays for the main action (Solve).
- The home page's closing band ("Ready to Master Math?") is gone, and so
  are the "Master Math" slogans: "Everything You Need to Master Math" is
  "What MasterMath Does", and the Solver's "Let's Master Some Math!" is
  "Solver", with a shorter line under it.
- The six feature cards on the home page are plain white with a thin grey
  border; each keeps its own colour in its icon (blue, orange, green,
  amber, teal, rose) instead of a tinted header.
- No em dashes in the site's own wording (home, Solver, FAQ, User Manual,
  Settings, Privacy Policy, How It Compares, the notation guide): commas,
  colons, full stops or brackets instead. The worked example on the home
  page and the step numbers in the Solver are blue, not indigo.
- Key Insights and Common Mistakes keep a box per item without the tinted
  background, each with its icon at the upper left: insights outlined in
  amber with a lightbulb, mistakes outlined in grey with a soft rose
  struck-through pencil (a red outline and icon read as a page error). The
  final answer keeps its green background.
- The Solver's borders are 1 px and grey: the problem, graph and solution
  cards, the problem box and topic picker, the keypad and symbol strip, the
  answer card and the practice and notation dialogs, with a light shadow in
  place of the heavy one. Focus on the problem box is blue.
- Toasts ("Problem solved!" and the rest) are a plain white card (dark
  grey in dark mode) with a thin grey border; the colour is in the icon
  only.
- Every other page in the same style: User Manual, How It Compares, FAQ,
  Settings, My Progress, Feedback, Privacy Policy, Terms of Service and the
  not-found page have white cards with a thin grey border and a light
  shadow, untinted card headers with a hairline under the title (colour in
  the icon only), neutral inline code and example boxes, and grey outline
  or black buttons; Settings' selected options are black (white in dark
  mode). The Solver's graph and solution cards, the home page's worked
  example, the confirm dialog and the hero video's frame match.
- The home page's video sits in a window frame: a white bezel (dark grey in
  dark mode) with a grey border and a shadow.
- The home page's video is re-recorded in the new look (light and dark,
  1600 and 800 wide, about 70 to 220 kB each); the recording script moves
  the pointer off the page after Solve, so no example is left highlighted
  in the last frame, which is the poster.
- Shorter wording on How It Compares, the FAQ and the User Manual: sentences
  that described the page rather than the app are gone, list items are
  merged, the FAQ answers are cut to their facts (and the log answer now
  names the note beside the answer), and the User Manual drops its
  Example Problems card (the topic list already has examples) and the
  degree-detection section (Settings covers it).
- A final answer in several parts shows one part per line: a semicolon
  outside brackets ends a part ("domain: …; range: …"), a Functions answer's
  function is the first line, and a label is capitalised ("Domain: …").
  Display only: exports and history keep the answer as one line
  (`src/lib/answerParts.js`).
- Text on the new solid backgrounds meets 4.5:1: the worked example's
  label, the Export button, and the history card's Export, Clear and dates
  are a shade darker.

### Fixed
- Two flaky smoke tests read My Progress before the second solve was saved;
  it now waits until the Solve button is enabled again, which follows the
  save.

## [1.70.3] - 2026-11-08

### Changed

- **A bare log says beside the answer that it is base 10.** "Here log(…) is
  the base-10 logarithm, as on a calculator. For the natural logarithm,
  type ln(…)." shows under the answer whenever a typed log has no base:
  lim x→1 log(x)/(x − 1) = 1/ln(10) looked wrong to anyone who reads log as
  ln, and the explanation was only the third Key Insight. Not shown for ln,
  log(x, b) or log_b(x).

## [1.70.2] - 2026-11-08

### Changed

- **The home page shows the real solver, recorded, instead of an AI
  illustration.** A 10-second loop types x² − 4x + 3 under Functions,
  solves it, draws the parabola with its zeros at 1 and 3 and its minimum
  at 2, and scrolls to the first steps, in the visitor's light or dark
  theme. Each visitor loads one file: 1600 px wide on a laptop (WebM about
  175–190 kB, MP4 for Safari about 205–235 kB), 800 px on a phone (about
  80–110 kB); the solved frame shows first (about 50 kB, preloaded at high
  priority), and is all a visitor who asked for reduced motion sees. A tap
  or click on the video pauses and plays it (WCAG 2.2.2), with a large play
  icon while paused; a pause button shows on hover and on keyboard focus. The caption now reads "A real
  recording of the solver."; the AI images (home-desk-800/1600.webp) are
  gone. `scripts/record-hero.mjs` re-records it from the live site.
- **A new tagline: "Step-by-step math, solved locally"**, in place of "Master math with
  confidence": it says what MasterMath is and what sets it apart. In the
  header, the sidebar, the Home, User Manual and Terms footers, Settings
  and the README.

## [1.70.1] - 2026-11-08

### Changed

- **The home page says its photo is an AI illustration.** A caption under
  it reads "Illustration created with AI, based on a screenshot of
  MasterMath." (the screen was made from a real screenshot, with parts
  redrawn), and the image's alt text ends the same way, so a screen reader
  says it too. MasterMath's point is that it
  is not AI; the one thing on the site that is now says so.

## [1.70.0] - 2026-11-06

### Added

- **Practice mode: "Try a similar one"** (roadmap P4, carried since
  September; plan in `docs/future-work/PLAN-PRACTICE-MODE.md`). Under a
  solved problem's final answer, a button opens a pop-up (full-screen on a
  phone) with up to five problems of the same kind: the same method, new
  numbers. The student types an answer and presses Check; **Hint** shows the
  working one step at a time, **Show solution** all of it, **Look at the
  example** the problem they started from, and **Another one** moves
  through the set and starts again after the last, saying so. Answers
  checked correct are counted.
  - **Made and checked by the engine, not AI.** A practice problem is the
    solved one with new numbers (each number remapped consistently, squares
    kept with their roots, exponents and 0 kept; a polynomial equation
    rebuilt from new rational roots so a factorable quadratic stays
    factorable; an exponent, a coefficient, or a number inside a function
    (sin(x)/x → sin(3x)/x) when there is nothing else to change), solved by
    the same engine, and kept only if it has the same
    first Key Insight (the method), an answer with nothing the original's
    lacks (no new fraction, root, π, function or sign), about the same
    working, and an answer the checker can read. Every candidate is seeded
    by the problem, so every student gets the same set.
  - **Answers are checked by value, never by text**: an equation's
    solutions as a set in any order and notation ("2, 3", "x = 3 or x = 2",
    "(1 + √5)/2", 0.618); a derivative equal to the engine's at sample
    points; an antiderivative up to a constant (any + C, or none); a number
    exact or as a decimal to at least two places. A wrong answer says what
    is wrong without giving the answer away: "x = 4 does not satisfy the
    equation: there the left side is 2 and the right side is 0", "That one
    is right, but there is one more solution", the derivative of the typed
    antiderivative against the integrand at a point. A typed log is base 10
    in MasterMath, and a student who meant ln is told so.
  - **Every topic**: arithmetic; equations in one unknown; trig values
    (sin(π/4) = √2/2) and trig equations (the solutions in [0, 2π), or
    [0°, 360°) in degrees; degrees typed for radians are pointed out);
    inequalities (the solution set as inequalities or interval notation,
    "all real numbers", "none"; a wrong set is told a point it gets wrong,
    and an endpoint included or left out by mistake is named); systems
    ("x = 3, y = 2" or "(3, 2)", every solution of a non-linear one; a
    wrong pair is told which equation it breaks); functions (every
    x-intercept, or "none"); derivatives, integrals and limits. Trig
    practice uses special angles in the same quadrant and special values
    (2sin(x) = 1 → 2sin(x) = √3); a system is rebuilt from new
    whole-number solutions; an inequality and a polynomial's zeros from new
    rational roots. Factor, simplify and expand are not offered (the input
    itself equals the answer), nor an identity or a periodic function's
    zeros.
  - The checker and generator run in the solver worker
    (`src/lib/practice/`), one request per candidate under the usual time
    budget; the page imports no maths library. The pop-up has its own
    keypad, a focus trap, Escape, and sits above toasts.

### Changed

- `docs/future-work/ROADMAP-2026-10.md`: practice mode's first release
  marked, the rest of it (more topics, "practised" on My Progress) kept open.

## [1.69.1] - 2026-11-06

### Fixed

- **A polynomial times a root of a linear inside was answered in a form no
  textbook uses, or refused** (found checking the roadmap): ∫x·√(x + 1) dx
  was 2/5·(x − 2/3)·√(x³ + 3x² + 3x + 1), the cube expanded under the root,
  with one step labelled "u-substitution"; x·(2x + 1)^(3/2) and x·∛(x + 2)
  were refused. Now worked by u = the inside, with the rest written in u too
  (x = u − 1), multiplied out into powers of u and integrated by the power
  rule: 2/5·(x + 1)^(5/2) − 2/3·(x + 1)^(3/2). Exact fractions throughout,
  any polynomial up to degree 6, roots and reciprocal roots
  (`integratePolynomialTimesLinearPower` in `integrals/linearPower.js`).
- **Even powers of sin and cos were one unexplained line, or refused**:
  sin²x·cos²x and cos⁴x were answered in one jump labelled "Trigonometric
  identity"; sin⁴x·cos²x, sin⁶x·cos⁴x and sin¹⁰x were refused. Now lowered
  step by step: the half-angle identities, multiplied out in powers of
  cos 2x, each power lowered again until only first powers of cosines
  remain, then integrated term by term (up to a total power of 12;
  `sinCosEven` in `trigPowerSolver.js`). The answer is the sum of those
  terms, 1/8·x − 1/32·sin(4x), not Algebrite's 1/8·(x − 1/4·sin(4x)).
- **1/(x² − 2)² was labelled a trigonometric substitution "for the radical
  √(x² − a²)"**, which it does not have, and answered in a nested-log form;
  1/(x² − 2)³ was refused. A repeated factor that splits only over the
  reals now takes one partial fraction per power, each constant from the
  Taylor coefficients at its root and recognised exactly in the root's own
  surd: √2/16·ln|x + √2| − 1/(8(x + √2)) − √2/16·ln|x − √2| − 1/(8(x − √2)).
  The radical label needs a square root or a half-integer power.
- Each new method has its own ranked insights and mistakes, the second one
  working the student's problem ("Here: u = x + 1, x = u − 1 and the
  integral becomes ∫(u^(3/2) − u^(1/2)) du …"), added to
  `docs/future-work/insights-review/INTEGRALS.md`.

### Changed

- `docs/future-work/ROADMAP-2026-10.md` brought up to date: the insights
  work (1.60.0–1.67.0) marked shipped, the 115 s partial fraction marked
  fixed (0.8 s now), the open list down to practice mode, sequences &
  series and two-variable inequality regions, and a table of what shipped
  from 1.57.0 to 1.69.1.

## [1.69.0] - 2026-11-06

### Added

- **An on-screen keypad** under the problem box: the digits, x and y,
  + − × ÷ =, brackets, powers, a decimal point, backspace and arrow keys
  that move the caret. While it is open the problem box takes
  `inputmode="none"`, so a phone's own keyboard stays closed and the box,
  its preview and the Solve button stay in view; a student no longer
  switches the phone keyboard between letters, numbers and symbols to type
  "3x^2 - 5x + 2 = 0". It starts open where the main pointer is a finger
  (a phone or tablet: `(pointer: coarse)`, not the screen width) and closed
  with a mouse, and stays as it was left (localStorage `keypad`). Keys type
  at the caret with the Symbols strip's rules; backspace takes a padded
  " + " in one press. Every key is a 48 px target with a spoken name
  ("Divide", not "division sign"). `lib/keypad.js` (unit-tested) and
  `components/solver/MathKeypad.jsx`; the User Manual describes it.

## [1.68.9] - 2026-11-06

### Fixed

- **A system's graph marked one solution of two** (live check of 1.68.8):
  x·y = 6 with x + y = 5 marked (2, 3) but not (3, 2), and the description
  said "1 key feature". Every system with two solutions did the same. The
  graph now marks every solution (`intersections`; a history entry with the
  single `intersection` still draws), labelled inside the plot, and the
  description and "Key features" list each one.
- **The curve x·y = 6 was not drawn**, so both solutions sat on the line
  alone: a coefficient of y that depends on x (y = 6/x) was taken for "not
  a function of x". It is drawn, with a gap where that coefficient is 0
  (from the exact root finder).
- **A system's two graphs could get two y-axes**, so the line no longer
  passed through the points where it meets the other curve. They share one.

## [1.68.8] - 2026-11-06

### Fixed

- **Input that was not read** (outside review, November 2026):
  - **xy** under Algebra: "xy = 6; x + y = 5" and "2xy + x = 3" were refused
    as an unknown word, while implicit differentiation read xy as x·y. Runs
    of different letters among x, y and z are now a product everywhere
    ("xx" keeps its hint).
  - **"integrate 0 to 1 x^2 dx"**, **"integral 0 to 1 of x^2"** and
    **"integrate from 0 to 1 x^2 dx"**: the bounds after the verb were not
    read; the last took the verb for the integrand.
- **Refusals quoted words glued together**: "meanof", "areaofa". The word
  is quoted as typed, and statistics on a list of numbers and geometry
  formulas are named as not supported, with what to type instead.
- **Limits left to estimates or refusals, now proved:**
  - **log(x)/(x − 1) at 1** = 1/ln(10) (≈ 0.4343), by series about 1. The
    series fallback after L'Hôpital's rule works at any whole-number or
    fraction point, and a series about a ≠ 0 is shown in powers of (x − a),
    exact coefficients such as 1/ln(10) kept exact. A symbolic limit
    carries its decimal: ln(2) (≈ 0.6931), π/2 (≈ 1.5708).
  - **sin(x²) and sin(√x) at ∞, sin(1/x²) at 0** do not exist, by two
    sequences: any argument k·x^p, not only k·x and k/x.
- **∫√(2x + 1) dx** was 1/3·√(8x³ + 12x² + 6x + 1): a power of a linear
  inside, c·(ax + b)^r, is now integrated by u = ax + b in its own form,
  (2x + 1)^(3/2)/3, with the substitution worked. (2x + 1)⁵ gives
  (2x + 1)⁶/12, not seven expanded terms, and 1/(3x + 2)² gives
  −1/(3(3x + 2)), not −1/(9(x + 2/3)).
- **"y = x³ + 2" under Algebra** answered "x³ + 2 is already in simplest
  form". It is solved as a function, as Auto-detect does, with the
  "Solved as Functions" notice.

## [1.68.7] - 2026-11-04

### Fixed

- **Textbook problems that ran past the 10 s budget** (outside review,
  November 2026), so a student got "beyond this solver" for a standard
  exercise. Each is now under a second:
  - **d/dx (x² + 1)¹⁰** (21 s), **(3x² + 1)⁴** (6 s), **(x³ + 2x)⁷** (18 s):
    the chain rule's answer is written by the rule, c·n·P′·P^(n − 1), not by
    Algebrite's factor(), which took 15 s and still missed (x² + 1)⁹. The
    answer and its step read **20x(x² + 1)⁹** and **24x(3x² + 1)³**, not the
    expanded polynomial. simplify is no longer tried on a polynomial of high
    degree, where it has nothing to cancel.
  - **(x² + 1)/(x³ − 1)** (46 s) and **x + (x² + 1)/(x³ − 1)** (148 s): the
    quotient rule's answer for a ratio of polynomials is written directly,
    (N′D − ND′)/D², the top expanded, when the top shares no factor with D
    (checked by the exact integer gcd). x/(x³ − 1) now reads
    (−2x³ − 1)/(x³ − 1)², where simplify had left (−2x⁶ + x³ + 1)/(x³ − 1)³.
    A sum is differentiated term by term.
  - **lim x→0 sin(3x)/sin(2x)** (35 s): a series limit's exact value is
    the ratio of the lowest terms that do not vanish, read off the two
    Taylor polynomials, not a simplify of the substituted quotient. Which
    method works a limit is unchanged. A series is shown to its last exact
    coefficient, then "+ …".
  - **∫₀¹ √(1 + x⁴) dx** (16 s): u-substitution no longer tries the whole
    integrand as u.
  - **x¹⁰⁰ = 1** (18 s): a complex root is tested exactly only when Gauss's
    lemma allows it (its minimal polynomial's leading coefficient divides
    the polynomial's).
  - **inverse of x³ + x** (21 s, then refused) and **x⁴ − x** (41 s, then
    "could not be solved"): a polynomial of degree 3 or more with the
    variable in more than one term is refused at once, with the reason for
    its degree: even, not one-to-one; 3, the cubic formula; 5 or more, no
    formula in radicals. A pure power (x³ + 1) still inverts.
- **Three Taylor limits were answered "does not exist"**:
  (eˣ − 1 − x − x²/2)/x³, (sin x − x + x³/6)/x⁵ and (cos x − 1 + x²/2)/x⁴
  at 0, which are 1/6, 1/120 and 1/24. Rounding near 0 made the samples
  swing, read as oscillation. They are worked by series now (the lowest
  terms, tried after L'Hôpital's rule), and samples that swing near a point
  no longer mean "does not exist": the limit is refused unless proved
  (sin(1/x) still is, by two sequences).
- **The domain of f′ said "x ≠ −1" for (x² + 1)/(x³ − 1).** Algebrite's
  roots() gave −1 as a root of (x³ − 1)²; the poles of f′ now come from the
  exact root finder.

## [1.68.6] - 2026-11-03

### Fixed

- **Six limits at infinity were answered wrongly from samples** (outside
  review, November 2026): √(x + 1) − √x, √x/(x + 1) and sin(1/√x) as
  "0.0001", 1/ln(x) and 1/ln(ln(x)) as "does not exist"; all are 0. They
  are now proved from the expression (`limits/laws.js`), at +∞ and, by
  t = −x, at −∞ (√(−x)/(1 − x) was "0.0001" too):
  - **leading powers**: a quotient of sums of powers and roots is decided by
    dividing by the larger power (√x/(x + 1) behaves like 1/√x);
  - **the conjugate of two roots**: √A − √B = (A − B)/(√A + √B) when the
    leading terms cancel;
  - **the limit laws**, inside out: a bounded value over something that
    grows → 0, ln, √ and eˣ of something that grows grow, a continuous
    function passes the limit through (sin(1/√x) → sin(0) = 0), arctan
    levels off at ±π/2, and f^g with both parts varying as e^(g·ln f), so
    x^(1/x) (∞⁰) → 1 by its exponent ln(x)/x and (2 + 1/x)^x → ∞.
- **Samples that have not settled no longer mean "does not exist".** The
  limit is refused, saying why, unless a method proves it (sin(x) at ∞ is
  still "does not exist", by two sequences).
- **Sampling at ∞ takes a second set of points between the first.** Sampled
  only at powers of 10, tan(x) was answered −∞ and (−1)^x as 1; when the
  two sets disagree, or the function is undefined between them, the limit
  is refused.
- **An estimate is said to be one on the answer line**: "≈ 0 (an estimate
  from samples, not a proof)", never "= 0.0001". Settling is judged
  relative to the value, not within a fixed 0.001.

## [1.68.5] - 2026-11-03

### Fixed

- **`/.well-known/` answered with the app's HTML.** The SPA fallback served
  the HTML shell with status 200 for every unknown path, so
  `/.well-known/ai-catalog.json` and `/.well-known/ard.json` looked like a
  manifest that was not JSON, and Lighthouse's Agentic Browsing audit failed
  ("`ai-catalog.json` schema is invalid"). MasterMath publishes no agent
  resources, so `/.well-known/*` now answers 404 (with the app's Not Found
  page for a person), which the audit treats as not applicable.
  `tests/redirects.test.js` keeps the rule ahead of the fallback.

## [1.68.4] - 2026-11-03

From a Lighthouse run against the live site. Most of its performance
findings (render-blocking scripts, unused JavaScript and CSS, cache
lifetimes, an uncompressed document) came from a desktop ad blocker's
injected scripts, not the app; these are the ones that were the app's.

### Fixed

- **The install icon was a mislabelled 119 kB file.** The manifest listed
  `favicon.png`, a 500 px PNG, as both its 192 px and its 512 px icon, and
  marked it maskable, so Android would crop the logo to its middle. Chrome
  downloaded it on page load, the largest file of the app's on the page. The
  manifest now has real `icon-192.png` (26 kB) and `icon-512.png`, and a
  separate `icon-maskable-512.png` with the logo inside the safe zone.
- **The browser bar was still the old purple.** `theme-color` in
  `index.html` and the manifest, and the "Reload MasterMath" button of the
  startup watchdog, used `#9333EA`; they are the brand indigo `#4F46E5` now.
- **The sidebar was an `<aside>` with `role="navigation"`**, a role ARIA
  does not allow there (axe best practice; the smoke test runs only the WCAG
  rules). It is a `<nav>` now, named "Main navigation".

### Changed

- **The home page's laptop photo loads at high priority**
  (`fetchpriority="high"`): it is the page's largest paint, and waited behind
  the scripts before.
- **The logo is a 224 px WebP (7.8 kB)** in place of `logo-192.png` (23 kB):
  twice its largest display size, so it is sharp on a high-density screen.
- **Two more response headers.** `Cross-Origin-Opener-Policy: same-origin`
  (the app opens no popups that need a handle back), and HSTS now covers
  subdomains (`max-age=31536000; includeSubDomains`, no `preload`).

### Added

- **`llms.txt`**: a short description of the app and its pages for crawlers
  that read one, saying what it is — a local solver, not an AI model.

## [1.68.3] - 2026-11-03

### Fixed

- **One solve could make every later one wrong.** Algebrite reads a single
  "=" as an assignment, and it lasts: after `d/dx (x = 5)` reached it, x was
  5 for every later call, so d/dx(x³) answered f′(x) = 0, marked solved,
  until the page was reloaded; after `d/dx (y = x^2)`, d/dx(x + y) answered
  2x + 1. The Algebrite wrapper now refuses any call carrying an assignment
  before Algebrite sees it ("==", "<=", ">=" and "!=" pass), so no input
  can redefine a variable for the next.
- **d/dx in front of an equation was answered 0.** "d/dx (x^2 + y^2 = 25)"
  and "d/dx x^2 + y^2 = 25" came back **f'(x) = 0**, marked solved, with a
  step reading "d/dx(y^2 = 25) = 0". Implicit differentiation was reached by
  "find dy/dx if …" or an equation under Derivatives, but the operator form
  `d/dx` was not read as that request, and the brackets around the equation
  split it into unbalanced halves; the input fell through to the ordinary
  derivative solver. Both are read now: the answer is dy/dx = -x/y, `d/dy`
  gives dx/dy, "at (3, 4)" evaluates, and brackets of any kind around the
  equation are removed first. `d/dx` in front of an equation in one variable
  — "d/dx (x^2 + 3x = 5)", also answered f'(x) = 0 — is refused in words: the
  equation holds at a few values of x and has no derivative, with tips to
  solve it under Algebra or to differentiate one side.
  `d/dx (y = 3)` is y as a constant function of x: f′(x) = 0. A bracket that
  closes before the "=" holds one side only, so `d/dx (x^2 + y^2) = 25` and
  `d/dx (x^2) = 2x` put a derivative into an equation and are refused as
  differential equations, not read as the curve; `d/dx (x^2 + y^2 = r^2)`,
  with three letters and no word on which are constants, is refused in words
  (it was f′(x) = 0, solved).

## [1.68.2] - 2026-11-02

Four coverage gaps and one layout fault found by walking the deployed 1.68.1,
plus the regression suite an outside review asked for. No wrong answers in any
of them: three were refusals or unproved estimates where the solver had the
answer, one was advice describing a different problem, and one was a card a
long answer escaped from.

### Fixed

- **A request phrase needed "find" in front, inconsistently.** "the zeros of
  x^2 - 5x + 6" came back **"Couldn't read input"** while "find the zeros of
  x^2 - 5x + 6" solved; the same split hit "the critical points of", "the
  asymptotes of", "the vertex of", "the domain of" and "the range of", while
  "the period of", "the amplitude of", "the maximum of … on [0, 2]" and "the
  prime factorization of" had always read without a verb. Which phrasings
  worked depended on which pattern the input landed in: the zeros, slope and
  analysis patterns anchored on a mandatory verb, and the bare form then fell
  through to the unknown-word check — so a student was told their *words* were
  unreadable when the maths was fine. The verb is optional in all of them now.
  The same defect in the expression extractor is fixed too ("the solutions of
  x^2 = 4", "the value of x^2 + 1 at x = 3"). A phrase still never rewrites an
  equation into "= 0", and a bare equation is untouched.
- **A logarithm beside an exponential was estimated, not proved.** `growth.js`
  reads the form c·x^p·e^(kx)·ln(x)^m off the parse tree, but the dispatcher
  had a branch only for a power against an exponential (m = 0) and for a
  logarithm against a power (k = 0). Every limit holding both — ln(x)/e^x as
  much as (x^3·ln(x)^2)/e^x, e^x/ln(x), x^2·e^(−x)·ln(x) — matched neither
  branch, and the no-contest rule refuses a disagreement, so the answer came
  from sampling far out and was reported unproved. They are now settled by the
  ordering the file already states — an exponential outgrows every power of x,
  and every power of x outgrows every power of ln x, so e^(kx) outgrows
  x^p·ln(x)^m however large p and m are — with the numeric check still
  required before it is reported. The two-factor contests keep their worked
  L'Hôpital rounds, and now fall back to the ordering argument instead of
  giving up when Algebrite cannot finish them.
  Each factor is written on the side its own exponent puts it, so the step
  restates the expression that was entered: an earlier cut of this branch read
  |p| and |m| and lumped every non-exponential factor on one side, which wrote
  e^x·ln(x)/x^3 as e^x/(x^3·ln(x)) — a different expression that happens to
  share the limit, so neither the answer nor the numeric check caught it. A
  factor sitting on the exponential's own side is now said to reinforce it
  rather than to be something it must outgrow. x → −∞ never reaches this
  branch (it is settled before, where ln x is undefined left of 0), and a
  logarithm of a transformed argument — ln(x − 5), ln(2x) — is not read as this
  form at all and still falls back to sampling.
- **A quintic was given advice about a different problem.** x^5 - x - 1 = 0
  was told "when the unknown sits both inside and outside a function
  (x·e^x = 1), no algebraic step isolates it", though nothing sits inside a
  function: its steps were right (Rational Root Theorem, then numerically) and
  only the insight was borrowed from the transcendental case. A polynomial that
  reaches the numeric path now gets its own reason — no general formula in
  radicals above degree 4 (Abel–Ruffini), nothing left to factor once the
  Rational Root Theorem is exhausted, the degree counting the roots and the
  non-real ones coming in conjugate pairs. x·e^x = 1 and sin(x) + x = 1 keep
  the transcendental advice, Lambert W included.

- **A long answer broke out of its card on a phone.** The antiderivative of
  1/(x⁴ + 1) — logs over √2 and both arctans — rendered past the right border
  of the green Final Answer card at 375px, its trailing signs sitting outside
  the rounded edge. The column holding the heading and the answer is a flex
  item, so `min-width: auto` held it at the formula's min-content width (238px
  inside a 274px card) and the overflow bled outwards through every ancestor,
  none of which clips; the steps above it escaped only because their prose
  gives the paragraph somewhere to break. There is no such column now: the
  status icon has moved up beside the heading, which leaves the answer an
  ordinary block wrapping to the card's own content box — 36px wider than the
  column it used to sit in — and it is `text-lg` below `sm:`, where 20px costs
  more in wrapping than it buys in emphasis. Together that is enough for the
  integral to sit inside the card with no scrolling at all (13px to spare at
  375px). Anything longer scrolls sideways in its own box instead of
  bleeding, as the comparison table does, and that box is a tab stop only while
  it really scrolls, so an ordinary answer adds none. "Result:" and "What went
  wrong:" are the same card and are fixed with it; the page itself still never
  scrolls sideways. The smoke suite now pins that integral inside its card at
  375px — the narrow end of the phones in use, and the width the fault needed:
  the iPhone 13's 390px passed with it still in place.

- **Two steps of the polynomial path left their maths as plain text.** The
  step that reports no rational root remaining, and the note that a root
  marked ≈ is not exactly the number shown, were never exercised by the
  typesetting gate — no problem in its list reached them — so "x^5 - x - 1"
  and "x = 1.1673" rendered as prose instead of being typeset. Both are marked
  now, and a quintic is in the gate's list so they stay that way. The
  scientific-notation parts of the note stay prose deliberately: KaTeX reads
  "10⁻¹²" as 10^(-1) followed by ², so typesetting them would be worse than
  not.

### Added

- **Tests for negative angles in a trig equation** (`tests/negativeAngles.test.js`),
  the coverage an outside review of 1.68.1 recommended after reporting "no
  exact reduction" for cos(-2x) = 0. The report did not reproduce: the even and
  odd identities are already applied in every shape tried — all six functions,
  bare negation, a phase shift, a negative leading coefficient, under
  Trigonometry and under Algebra, in radians and in degrees. cos(-2x) = 0 gives
  x = π/4 + (π/2)n (45° + 90°n in degrees), and sin(-2x) = 1 correctly gives the
  family of sin(2x) = -1, not of sin(2x) = 1. The class is now pinned, with the
  domain restrictions of tan, cot, sec and csc checked.

## [1.68.1] - 2026-11-02

### Fixed

- **In degrees, the general solution was left undivided**: tan(2x) = 1 read
  "x = (45° + 180°n)/2" and cos(4x) = 1 "x = (360°n)/4", where radians
  gave x = π/8 + (π/2)n and x = (π/2)n. The last step is now done in
  degrees too: x = 22.5° + 90°n, x = 90°n, sin(3x) = 1/2 is
  x = 10° + 120°n or x = 50° + 120°n. A value that only prints rounded
  (90°/7 for sin(7x) = 1) keeps the undivided form, as in radians. Each
  family is tested on its own: its members satisfy the equation, and over
  one turn it gives exactly the listed angles.

## [1.68.0] - 2026-11-02

### Added

- **Trig equations that mix functions of one angle are solved exactly**, by
  the textbook route: every function written in sine and cosine
  (tan(x) = sin(x)/cos(x), and the angles where a denominator is 0
  excluded), the fractions cleared, everything moved to one side and
  factored, sin² written as 1 − cos² where that lets it factor. Each
  factor is then solved on its own: a polynomial in sin or in cos, one of a
  single degree divided by cosᵈ into a polynomial in tan (cos = 0 checked
  first), or anything else by isolating sin and squaring, each root checked
  unsquared. The families are joined as a textbook writes them.
  tan(x) = sin(x) is now x = πn (it was five numeric roots); also
  2sin(x)cos(x) = sin(x), csc(x) − sin(x) = cos(x), sec²(x) = 2tan(x),
  tan(x) + cot(x) = 2, sin(x)·cos(x)·tan(x) = 1/4, tan(2x) = sin(2x) and
  others, under Trigonometry and under Algebra. A method of its own in the
  tips: never divide by sin(x), factor it out.

### Fixed

- **tan(x)·cos(x) = 1 listed x ≈ π/2 and its repeats**, where tan is
  undefined; it has no solution (sin(x) = 1 only where cos(x) = 0).
- In degrees, a family through 0 read "x = 0° + 180°n"; it is x = 180°n.

## [1.67.2] - 2026-11-02

### Fixed

- **A square against a wave was refused**: x² > 2sin(x) + 1 said its zeros
  "could only be located numerically". Its second derivative, 2 + 2sin(x),
  touches 0 but never goes below, so the first derivative still rises
  through one zero and the two zeros are proved (x < α or x > β, α ≈ −0.423,
  β ≈ 1.7252). The proof required f″ never to be 0; a sign that only
  touches 0 at single points is enough. The cross-check gains this family.
- **A refusal that says why**: e^x > cos(x), e^(−x) > sin(x) and
  1/x > sin(x) change sign infinitely often (e^x → 0 as x → −∞ while
  cos(x) keeps swinging), so no list of endpoints exists. They were refused
  as zeros that "could only be located numerically"; the refusal now says
  the sign changes infinitely often, and why.
- **A root list cut short said so only in a step**: e^x − cos(x) = 0
  answered five roots, "x ≈ −10.9956 or … or x = 0", which read like all of
  them; it has one in every period as x → −∞. The answer now says
  "Infinitely many solutions; the 5 nearest 0 are …", with the reason as a
  step. A periodic equation solved numerically (sin(x) + tan(x) = 1) says
  "Infinitely many solutions, repeating every 2π; the 5 nearest 0 are …",
  and a numeric search that found more than it shows says "(the 5
  solutions nearest 0; there are more)" in the answer (x·sin(x) = 1).
- **Inequalities with tan, cot, sec or csc of x were answered as if those
  were continuous**: tan(x) > x was "x < −π/2", tan(x) + x > 0, cot(x) > x
  and csc(x) < x were "No solution", sec(x) > x was "x < π/2", and
  tan(2x) > x, tan(x)/x > 1 and ln(x) + tan(x) > 0 gave intervals too. The
  zero proof read the expression as unbroken across the poles. It now
  treats those functions as breaking at infinitely many points and refuses;
  tan or cot against terms defined everywhere says why (a zero between
  every two poles, so the sign changes infinitely often).
- **tan(x) = x listed three roots of infinitely many**, and tan and cot
  equations generally skipped the roots next to the poles (tan(x) = −x
  jumped from 2.0288 to 11.0855). Between two poles tan runs through every
  value, so there is a root on every branch: exactly one when the rest is a
  line that the tan term outgrows (tan(x) = x, cot(x) = x), one or three
  otherwise for a line, decided at the two turning points
  (tan(x) = 2x + 1), at least one for anything else defined everywhere
  (tan(x) = x²). Each is located by bisection between the poles, and the
  answer says "Infinitely many solutions, exactly one between each pair of
  consecutive poles of tan(x); the 5 nearest 0 are …". An exact root such
  as tan(x) = x at 0 is taken only on a stretch proved to hold one root, so
  a neighbouring root is never moved onto it (tan(x) = x + 10⁻⁷ keeps
  x ≈ 0.0067).
- **sec(x) = x listed −33.017 before the roots nearer 0** (4.9172, 7.7242,
  −7.9796 were missing). Between two poles sec keeps one sign, and against
  a line the difference is convex (or concave) with one turning point, so
  each branch holds two roots or none, decided there; far out, every other
  branch holds two. The answer gives the five nearest 0. sec or csc
  against anything else, where no proof applies, says the numeric list
  "may" be incomplete (sec(x) = x²).
- **A flat root was located only roughly, then shown as exact**: tan(x) =
  sin(x) gave x ≈ 6.2813 for the triple root 2π = 6.2832, because
  bisection stopped once |f| < 10⁻⁶; it now bisects on the sign to full
  precision. And "=" needs the number shown to be the root located, not
  only a point where the equation balances to 10⁻¹²: 6.2832 balanced
  there (f ≈ 10⁻¹⁷) and was shown "x = 6.2832".

## [1.67.1] - 2026-11-02

### Added

- **A randomized cross-check** (`tests/crossCheck.test.js`): seeded random
  inequalities (twelve families, from polynomials and holes to exponentials,
  logarithms, absolute values, waves against lines, periodic ones, close and
  double roots), trig polynomials and line-and-curve systems, each answer
  read back into a set and compared with the inequality itself on a dense
  grid, used only as an oracle. In a wider offline run, 1,050 inequalities
  agreed everywhere away from their endpoints.
- **A square root against a polynomial is solved exactly**: P + Q·√u is 0
  only where P² = Q²·u, a polynomial the exact root finder solves, each
  root kept where it satisfies the original (√(9 − x²) ≥ 2x is
  −3 ≤ x ≤ 3√5/5). They were refused.

### Fixed

- **Two signs in a row stopped Algebrite**: "x^2 + -3x" was a syntax error
  to it, so its derivative was "beyond what this engine can compute", and
  inequalities such as ln(x) + −x/4 ≤ 0 and e^(2x) + −3eˣ ≥ 2 were refused.
  The parser writes one sign ("+ −" is "−", "− −" is "+").
- Moving a term with its own minus across no longer writes "− −1x"; a root
  in a denominator is rationalized (3/√5 is 3√5/5).
- **Known-answer tests**: inequalities built from chosen rational roots,
  double roots, holes, square-root edges, far zeros and close periodic
  zeros, systems built from chosen points and 3×3 systems from chosen
  solutions, each required to return exactly those values.
- **`finalizeResult` is idempotent** (tested): a finished result passed
  through it again added the repeating-decimal step a second time.
- **Found in a hands-on pass in the browser**, all eight topics: the
  factoring worked line repeated the expression ("x^2 − 9 = x^2 − 9 =
  (x − 3)(x + 3)"); a derivative of a sum of powers, or of one power, had no
  worked line (now "d/dx(3x^4) = 12x^3, d/dx(−2x) = −2, d/dx(7) = 0, so
  f′(x) = 12x^3 − 2").

## [1.67.0] - 2026-11-01

### Added

- **More arithmetic insights and mistakes**, the eighth and last topic of
  the insights plan. Each method keeps its own ranked list behind "Show
  more", and the second insight works the student's own problem: the
  operations in order, the common denominator, the carry, the place-value
  split of a product, the common factor of a division, the factors of a
  power or factorial, 15/100 × 80, the power a logarithm asks for, the
  primes of a gcd or lcm, the remainder of a mod, the square pulled out of
  a root; for numbers, the primes tried, the primes divided out, the
  deciding digit. The order of operations says its conventions where the
  problem relies on them: 8/2(2+2) is read left to right, 2^3^2 is 2^(3^2).
  Review: `docs/future-work/insights-review/ARITHMETIC.md`.
- **gcd, lcm and mod are worked**: from the prime factorizations ("the
  shared primes at their lower powers"), and as a division with remainder
  (17 = 3 × 5 + 2). (−8)^(1/3) is worked: 8^(1/3) = 2, since 2³ = 8.
- **Repeating decimals**: 0.333… and 0.142857142857... are read as 1/3 and
  1/7, and the step says how (0.1666… = (16 − 1)/90 = 1/6).

### Fixed

- **−7 mod 5 was −2**, against the solver's own mistake list: the minus was
  applied after the mod. It is 3.
- **0.333... was 333/1000**: the dots were dropped as punctuation.
- **3.5! was 11.6317**, as if it were a factorial: it is the gamma
  function's Γ(4.5) ≈ 11.6317, and the step says so. (−5)! showed the
  engine's "Value must be non-negative"; it is undefined, in words.
- **A rounded decimal was shown as exact**: log(8) was "0.9031" (now
  log(8) ≈ 0.9031), 1/7 was "1/7 (= 0.1429)" (now ≈), and a step said
  "2 ^ 0.5 = 1.4142". "=" stays only where the decimal is the whole value
  (1/8 = 0.125).
- **log(−1) was "1.3644i"** beside a tip that logarithms need positive
  numbers: the step says it has no real value, and that what is shown is
  the principal complex value, πi/ln(10) ≈ 1.3644i.
- The addition tip's example was "1000000 + 2" for every sum; the worked
  line now carries the student's own numbers.
- The common-log note no longer pushes the worked line out of second place.
- **2^3^2 did not typeset** (a double superscript): stacked powers are
  nested, 2^{3^{2}}.
- **One rule for the decimal beside a fraction, in every topic**:
  trigonometry, limits, integrals and the rest wrote "1/2 (≈ 0.5)" while
  arithmetic wrote "=", the same 0.5 shown two ways. Now "=" when the
  decimal is the fraction's whole value (1/2 (= 0.5), 9/8 (= 1.125)) and
  "≈" when it is rounded (1/3 (≈ 0.3333), 1/32 (≈ 0.0313)), decided in
  whole numbers by `exactDecimalSigns` and applied once, in
  `finalizeResult`.
- **After the outside review (Round 36):** log(−1)'s answer says "No real
  value; principal complex value πi/ln(10) ≈ 1.3644i", not "≈ 1.3644i";
  the factorial mistake says where the gamma function applies; the
  logarithm, power, gcd × lcm, mod and cube-root rules each say where they
  hold; a repeating decimal has its own mistakes, and (Round 37) its own
  insights after the worked line; its working starts from the problem as
  typed, "Evaluate: 0.333…" (Round 38).

## [1.66.0] - 2026-11-01

### Added

- **More inequality and system insights and mistakes**, the seventh topic.
  Each method has a ranked list behind "Show more", and the second insight
  works the student's own problem: the division that reverses (or keeps)
  the sign; the zeros and the sign on each interval, with a zero of even
  multiplicity named; the denominator's zero left out; |g| < c unfolded to
  −c < g < c; where a logarithm or root is defined; the turning points
  that prove a list of zeros complete; the zeros on one period; the two
  parts of a compound inequality; the substitution or elimination of a
  system, its contradiction (0 = 2) or its parameterised line. Review:
  `docs/future-work/insights-review/INEQUALITIES-AND-SYSTEMS.md`.
- **Zeros are proved, not scanned.** A polynomial's come from the exact
  root finder. For one mixing x with eˣ or ln x, the turning points (the
  zeros of f′, found the same way) split the line into stretches on which
  f only rises or only falls, so each holds at most one zero, decided by
  the signs at its ends; the end behaviour is read off the growth rates.
  The working says why the list is complete. Exponentials of one rate
  (e^(2x) − 3eˣ + 2, 4^x − 3·2^x + 2, sinh, cosh, tanh) become a polynomial
  in t = eˣ (or 2^x), solved exactly: sinh(x) > 1 is x > ln(1 + √2). A
  derivative bounded away from 0 (2 + sin(x) ≥ 1, a sum of square roots)
  has no zeros, read off the parse tree. A sine against a line is counted
  by convexity, as in 1.65.0's equations. A periodic inequality's zeros on
  one period are the real roots of a polynomial in the tangent of the
  half-angle, found exactly. An absolute value, nested or not, is split
  into its two branches. What cannot be proved (x⁷ > eˣ) is refused.
- **Exact periods and endpoints for multiple angles**: sin(10x) > 0 is
  πn/5 < x < π/10 + πn/5, not 0.6283n < x < 0.3142 + 0.6283n.

### Fixed

- **x − ln(x) > 2 lost 0 < x < 0.1586**, **ln(x) > x − 2 lost the same
  stretch**, **e^(x/20) > x lost x > 89.995**, and **log(x) < 2 was x > 0**
  (it is 0 < x < 100): the scan stepped by 0.25 over −50 ≤ x ≤ 50, so it
  missed a root next to the domain's edge and one outside the window.
- **(x² − 1)/(x − 1) > 0 was x > −1**, x = 1 included, and **x/x > 0 was
  "No solution"**: the simplified form lost the point where the typed
  expression divides by 0. Those points are read from the typed expression
  now.
- **√(x − 1) ≤ 0 was "No solution"** (it is x = 1), and **√x ≥ 0 was
  x > 0**: the edge of a square root's domain was always left out. A
  boundary point is decided by the value there; √(x − 1) < 3 is 1 ≤ x < 10,
  x·√x < 8 is 0 ≤ x < 4, √(x + 3) > x + 1 is −3 ≤ x < 1.
- **A system with a term that is 0 at whole numbers was taken for linear**:
  x + y + x(x − 1)(x − 2)(x + 1) = 3; x − y = 1 had one solution reported, of
  two. Linearity was read off sample points; it is read off the parse tree
  now (`linearCoefficientsIn`).
- **y = x⁵ − 3x; y = x showed roots with i and (−1)^(3/4) in them**; a
  system's roots come from the exact root finder, exact when short (±√2),
  else marked ≈.
- **A 3×3 system with no y left after the first elimination** was refused
  as "not a 2×2 system"; it is solved (no solution, or infinitely many).
- **1e-6 was read as 1·e − 6** outside Arithmetic: x² = 1e-6 was "one
  equation in two unknowns", a system with 1e-3 had three variables.
  Scientific notation is the plain decimal on every path.
- **A numerically located endpoint is marked in the answer**, named and
  with its decimal (x³ − x − 1 > 0 is x > α, where α ≈ 1.3247 is a zero of
  x³ − x − 1), and two that round alike get the digits that tell them
  apart.
- Radicals as a textbook writes them: √2000001/1000, not √3√666667/1000;
  ⁴√4 = √2.
- **After the outside review (Round 34):** an endpoint located numerically
  is named in the answer (0 < x < α or x > β, where α ≈ 0.1586 and
  β ≈ 3.1462 are zeros of x − ln(x) − 2), not written as a rounded
  boundary; "a numerator's zero is a solution of ≤" says where the
  denominator is not 0; the half-angle proof says x = π is checked on its
  own; the second inverse value is said for −1 < c < 1, with arccos for a
  cosine; a square root's domain has its own insight; a system's root
  count names the degree; a pivot with nothing to swap in leaves a free
  variable. After the third (Round 35), the names are used in the working
  too: the zero is named where it is found (x = α ≈ 0.1586), and the sign
  chart, the collected intervals and the interval notation read
  (0, α) ∪ (β, ∞); x − ln(x) = 2 has "no elementary closed form" (its roots
  are −W(−e⁻²)), not "none".
- **Decimals in integrals and derivatives**: ∫ 0.5x² dx and ∫ 0.5·sin(x) dx
  were "could not solve", ∫ 0.001x dx was 0.0005x^2.0 + C, d/dx x^1.5 was
  1.5x^0.5: on a decimal Algebrite turns to floating point. Each decimal
  reaches the engines as its fraction (`exactDecimals`, now shared), so
  they are x³/6 + C, −cos(x)/2 + C, x²/2000 + C and (3/2)√x; the integrand
  is still shown as typed. A definite integral's exact value showed
  Algebrite's log after a digit (2log(2)); it is 2ln(2).
- **∫₁^∞ x^(−3/2) dx was "diverges"** (it is 2), and ∫₁^∞ x^(−1.1) dx was
  refused (it is 10): an improper integral's limit of F at ∞ was read off
  samples at 10² to 10⁸, and −2/√t was said not to settle. It is proved
  from the growth rates of F's terms now (shared with the inequality
  zeros: `growthLimitAtInfinity` in `limits/growth.js`), and the numeric
  check compares the stretch it integrates with F there, the tail being
  what the limit accounts for. Sampling remains only where no term reading
  applies.

## [1.65.0] - 2026-11-01

### Added

- **More trigonometry insights and mistakes**, the sixth topic. Values,
  identities and equations each have ranked lists behind "Show more", and
  the second insight works the student's own problem: the reference angle,
  quadrant and sign (5π/6 = 150°, quadrant II, so sin(150°) = sin(30°)); the
  principal value of an inverse; the identity used and where it holds;
  arcsin(c) and π − arcsin(c); a reciprocal rewritten; u and its roots for a
  quadratic; R and φ for a·sin + b·cos. The solver's own value-specific
  advice still leads. Review: `docs/future-work/insights-review/TRIGONOMETRY.md`.
- **Identities are proved**: both sides in sin and cos of one angle, then
  compared as rational functions of t = tan(x/2) in exact fractions, where
  they were "confirmed numerically at several values". A simplification
  that loses points says so: tan(x)·cos(x) = sin(x), for cos(x) ≠ 0.
- **sec²(x) − 1, sin(x)·cos(x) and tan(x) + cot(x)** simplify (tan²(x),
  sin(2x)/2, 2/sin(2x)).
- **A note under the input** when the Auto angle unit will read a bare
  common angle as degrees: "Angle unit is Auto: 30 is read as 30°" (Round
  30).

### Fixed

- **sin(1.0472) was "√3/2"**, and cos(0.7854) "√2/2": exact values were
  matched to 0.0001, so a decimal near π/3 was called exactly π/3. They are
  matched to double precision now, and a value with no exact form carries ≈
  (sin(1) ≈ 0.8415, arcsin(0.3) ≈ 0.3047).
- **sin(x) = 0.3 gave "x = 0.3047 + 2πn"**; it is x = arcsin(3/10) + 2πn or
  x = π − arcsin(3/10) + 2πn, with the solutions in [0, 2π) ≈ 0.3047, 2.8369.
- **cos(x) = 1 said "x = 0 and x = −0 both work"**: a value reached once per
  period is said once.
- **Families divided through**: tan(2x) = 1 is x = π/8 + (π/2)n (was
  (π/4 + πn)/2), cos(x/2) = 1 is x = 4πn (was 2(2πn)); a quadratic's cases
  in order.
- **cot(x) = 0 said "No real solution"** (from 1/0); it is cos(x) = 0, so
  x = π/2 + πn (an outside review, Round 29).
- **The phase of a·sin + b·cos** was written "φ = arctan(b/a)" even when a <
  0, where that is false (the answers used atan2 and were right); φ is now
  stated by cos φ = a/R and sin φ = b/R, with its quadrant.
- **Wording** (Round 29): which angles have exact values, the reciprocal
  rule for c = 0, the number of tan solutions with kx inside, "principal
  value" for arcsin(c); the identity proof also compares x = π + 2πn
  directly; a bare common angle under Auto says it was read as degrees.
- **A negative principal value** (sin(x) = −1/2) was listed among the
  solutions "within one period"; the working now says −π/6 lies outside
  [0, 2π) and gives 7π/6 and 11π/6 (Round 30). The 2|k| count of tan
  solutions is stated for integer k.
- **tan(x) = c with c < 0**: the advice now gives the general solution
  arctan(c) + πn and picks n for the interval (tan(x) = −1: 3π/4, 7π/4), not
  "arctan(c) and arctan(c) + π"; **cot(x) = 0, sin(x) = 0, cos(x) = 0**: the
  mistakes give the period π, not "+ 2πn" (Round 31).
- **The roots of a wave equal to a line were missed.** The numeric scan
  steps by 0.5: sin(x) = 0.99x gave x = 0 only (also ≈ ±0.2453), sin(x) =
  x/10 five roots of seven (±8.4232 missing), 3sin(2x) = x − 1 four of five.
  For A·sin/cos(kx + c) + d = mx + b, every root now lies in the interval
  |sin| ≤ 1 allows, and is counted exactly there: f″ keeps one sign between
  zeros of the sine, so each piece holds at most two roots, decided by the
  signs at its ends and turning point; each root is located by bisection
  on its piece, and the list is complete (the fourth outside review's
  recommendation, Round 32). A tangency is never claimed either way; the
  check says the unrounded roots balance to 10⁻¹² and the shown values are
  rounded (Round 33).

## [1.64.0] - 2026-10-31

### Added

- **More function insights and mistakes**, the fifth topic. Every family
  (quadratic, absolute value, cusp, sine and cosine, tangent, logarithm,
  rational, exponential, root, polynomial) has a ranked list behind "Show
  more", and the second insight works the student's own function from its
  features: a, b and the vertex; the corner where the inside of |…| is 0;
  A, k and d of a wave; the division that gives a slant asymptote; the
  cancelled factor of a hole. Review:
  `docs/future-work/insights-review/FUNCTIONS.md`.
- **Sine and cosine waves give every intercept and extremum as a pattern**:
  3cos(x) + 1 has x-intercepts at ±arccos(−1/3) + 2πn, maxima at 2πn, minima
  at π + 2πn, where six window decimals were listed.
- **Slant asymptotes** (y = x + 1 for (x² + 1)/(x − 1)), **domains proved**
  when a denominator has no real roots (x/(x² + 1)), and **the range of a
  polynomial** of degree 3 or more: every value for an odd degree; for an
  even degree the least or greatest value at a critical point, when every
  critical point is exact.
- **More ranges proved** (an outside review, Round 27): a·|P| + k, √Q for a
  quadratic Q, a rational function with no real poles, P·e^(kx) and
  c·xᵖ·ln(x), each from its exact critical points and its ends: |x² − 2|
  has y ≥ 0, √(4 − x²) has 0 ≤ y ≤ 2, x·ln(x) has y ≥ −1/e, x/(x² + 1) has
  −1/2 ≤ y ≤ 1/2, x·e^(−x) has y ≤ 1/e. One-sided horizontal asymptotes are
  stated (y = −2 as x → −∞ for eˣ − 2).
- **Infinitely many features as patterns or labelled**: sin(x)/x has
  x-intercepts at x = nπ (n any nonzero integer); |sin x| at nπ, with its
  maxima and range; extrema not proved complete say "in −10 ≤ x ≤ 10". An
  absent y-intercept is stated.

### Fixed

- **(x² − 3)² said "no x-intercepts"** beside minima at (±√3, 0), and
  **|x² − 2|** too: roots where the graph touches the axis were missed.
  Polynomial intercepts now come from the exact root finder (a complete
  list), and the roots inside an absolute value are checked.
- **eˣ − 2 gave "x = 0.6931"**, an equals sign on a decimal. A value
  located numerically is shown exact only when proved (ln 2, 1/e, 1 ± √2,
  1/∜5, (1 ± √5)/2), and with ≈ otherwise.
- **Decimals where the exact form was at hand:** the extrema of
  (x² + 1)/(x − 1) and x·ln(x), the roots of −2x² + 4x + 1 (1 − 1/2·√2·√3),
  a quadratic's vertex, axis and range (0.5, −1.25), a hole's height.
- **(x² − 1)/(x − 1) said "f′(x) = 0 at x = 1"**, where f′ is undefined; f′
  is 1, never 0. The derivative is shown simplified.
- **sin(x)/x was given the rational-function insights**; they now go only
  to a quotient of polynomials.
- **General statements that were too broad** (Round 27): a repeated root
  only touches the axis when its multiplicity is even; a zero inside an
  absolute value is a corner only when the inside changes sign with a
  nonzero slope (|x²| is smooth); a cancelled factor leaves a hole only when
  the simplified form is finite there (x/x² keeps its asymptote); periods
  are 2π/|k| for k ≠ 0; a zero shared by numerator and denominator is
  checked for a hole or an asymptote (Round 28). x·ln(x) has its own
  insights (it has no vertical asymptote).
- **|sin x| listed only x = 0 as an x-intercept**, and **sin(−2x)** lost its
  patterns; **√(x² + 1)** said "no restrictions found".

## [1.63.0] - 2026-10-29

### Added

- **More limit insights and mistakes**, the fourth topic. About twenty
  techniques each have a ranked list behind "Show more", and the second
  insight works the student's own limit from its steps: x² − 1 over x − 1 is
  x + 1 for x ≠ 1; sin(3x)/x = 3·sin(3x)/(3x); the squeeze bounds; E·u = 2
  in a 1^∞; the series' first terms; how many rounds of L'Hôpital's rule
  were needed; the degrees of the leading terms; each side of a jump or an
  asymptote. Review: `docs/future-work/insights-review/LIMITS.md`.
- **Growth rates, worked instead of sampled:** x³/e^(2x), x²·e^(−x),
  (x² + 1)/e^x and e^x/x² by rounds of L'Hôpital's rule, one per power of x;
  ln(x)²/√x and x/ln(x), one round per power of ln x; x·ln(x) and
  √x·ln(x) at 0⁺ as 0·∞ rewritten as a quotient. Where nothing pulls the
  other way (e^(−x), e^(−x)/x, x²·eˣ, ln x) the limit is read off directly.
- **The conjugate at infinity:** √(x² + x) − x → 1/2 is worked as ∞ − ∞
  turned into a quotient, at ∞ and at −∞ (√(x²) = −x there), where it was
  only sampled.
- **The Taylor step reads lowest powers first**: x + x²/2 + x³/6 + …, not
  1/40320·x⁸ + … + x.
- **Proofs where there were samples** (an outside review, Round 25): x^x
  and x^(2x) at 0⁺ by logarithms (x^x = e^(x·ln x), and x·ln x → 0);
  sin x, cos(2x), x·sin x at ∞ and sin(1/x) at 0 shown to have no limit by
  two sequences (x_n = π/2 + 2πn, y_n = 3π/2 + 2πn); x/2^x and 3^x/x² by
  growth rates; a rational function's vertical asymptote (1/x, 1/x²,
  (x + 1)/(x − 2)) by the sign of (x − a)^k on each side; ln(x) → −∞ at
  0⁺ from ln being increasing; limits at −∞ by t = −x (x·eˣ = −t/eᵗ → 0,
  from below); a root minus a linear term whose leading terms do not cancel
  (√(4x²) − x → ∞). A limit still found by sampling says it is an estimate.

### Fixed

- **lim x→∞ ln(x) said "does not exist"** (the slow growth looked like
  not settling); it is ∞.
- **lim x→−∞ ln(x) said −∞**: every sample was undefined. Outside the
  domain at ±∞ the limit now does not exist, and says why.
- **lim x→∞ x·sin(x) said ∞** from the sign of the last sample; the values
  swing between signs, so it does not exist.
- **A function defined on one side only** (ln(x) at 0) was said to have
  one-sided limits that "disagree", with −18.42 read as the right-hand
  value. The answer is now the one-sided limit, written lim (x→0⁺) ln(x) =
  −∞, and the last step says some courses accept the plain limit and others
  call it nonexistent; √x and x^x at 0 and arcsin x at 1 say the same. A left side that only looked defined
  because a tiny imaginary part was rounded away (x²·ln(x)) is caught.
- **x^x at 0 claimed "the function is defined and equals 1"**, then
  "simplify: x^x, substitute: 1". 0⁰ is now named as an indeterminate form
  and never a value by substitution.
- **A bare polynomial at infinity** was "divided by x⁰"; it is now its
  highest-power term.
- **"0/0 means a common factor is hiding"** was stated as a rule; it holds
  for a quotient of polynomials, and now says so.

## [1.62.0] - 2026-10-29

### Added

- **More algebra insights and mistakes**, the third topic. Every equation
  method has four to six insights behind "Show more", and the second one
  works the student's own equation from its steps: 2x + 5 = 11 → 2x = 6 →
  x = 3; x² − 5x + 6 = (x − 2)(x − 3) = 0; a, b, c and the sign of the
  discriminant; the two cases of an absolute value; the squared equation and
  the extraneous candidate; the exponential form and the rejected log
  candidate; u = eˣ and its quadratic; the root found by the Rational Root
  Theorem. Review: `docs/future-work/insights-review/ALGEBRA.md`.

- **Exact roots of xⁿ = c** for n = 3 and 4: x³ = 2 gives ∛2 (≈ 1.2599) and
  the complex pair ∛2·(−1 ± i√3)/2, x⁴ + 1 = 0 gives (±1 ± i)/√2, where
  both were decimals.
- **Factor, expand, simplify and radicals show their own result second**
  ("Here: x² − 9 = (x − 3)(x + 3)").

### Fixed

- **x^(4/6) = 4 lost x = −8.** A rational exponent is now read in lowest
  terms everywhere it is evaluated, and the step says so; the even-power case
  is worked through the root ((∛x)² = 4, ∛x = ±2, x = ±8). An extraneous
  candidate is now said to leave the equation undefined, not always "a
  denominator zero".
- **Insights that did not fit:** |x − 1| = −3 was told about 1/x and
  logarithms; common logs were taught with ln; a repeated "dividing by x".
  (An outside review: Round 24 of the review log.)

### Changed

- **Algebra statements say where they hold**: log rules for a, b > 0; aˣ = b
  for a > 0, a ≠ 1, b > 0; the Rational Root Theorem for integer
  coefficients; the discriminant for real coefficients; √(ab) = √a·√b for
  a, b ≥ 0.

## [1.61.0] - 2026-10-29

### Added

- **More derivative insights and mistakes**, the second topic after
  integrals. Every rule has a ranked list of four to six insights and two to
  five mistakes, where most problems used to show one of each. The rule a
  problem depends on most leads (the quotient rule over the chain rule over
  the power rule), and every other rule it used adds its first item. The
  chain rule's second insight fits the outside function (eᵘ, ln u, uⁿ,
  trig, inverse trig); a second derivative says what f″ means; implicit
  differentiation and |ax + b| get more of their method. Review:
  `docs/future-work/insights-review/DERIVATIVES.md`.
- **The second insight works the student's own problem**: the inside and
  its derivative for the chain rule (sin(3x²): u = 3x², u′ = 6x), u, w, u′
  and w′ for the product and quotient rules, the two slopes for |ax + b|.
  A higher derivative and a value at a point lead with what they ask for
  (an outside review: Round 22 of the review log).

- **Integrals revised after an outside review** (Round 23), before 1.60.0
  was pushed: the second insight works the student's integral ("Here: u =
  x², du = 2x dx, so ∫x·cos(x²) dx = ½·sin(x²) + C"; u and dv, the 2I
  equation, the rounds, the partial-fraction split, the trig substitution);
  ∫e^(−x²) dx leads with its result; improper integrals show their finite
  value.

### Fixed

- **Integral statements made where they hold**: arcsin(x/a) for a > 0, aˣ
  for a > 0, a ≠ 1, n! for whole n ≥ 0; the u-substitution mistake no
  longer says to divide by g′(x); the tan/sec substitutions keep a sec² or a
  sec·tan factor; two step sizes agreeing is a check, not a proof; LIATE is
  a rule of thumb; an irreducible quadratic gives a log, an arctan or both.
- **The Privacy Policy says what a click on an outside link reveals**: the
  site sees the visit (IP address, browser), never a problem or history.
- **f′(a) where f is not defined.** `ln(x) at x = -1` answered f′(−1) = −1
  (from 1/x); log, √ and arcsin outside their domains likewise gave a value.
  f is now checked first: "f′(−1) does not exist: x = −1 is outside the
  domain of f".
- **Odd roots at a negative point.** `x^(1/3) at x = -8` answered
  "undefined"; the derivative is 1/12, now shown exactly.
- **A power of a polynomial keeps the chain rule's form**: (2x + 1)⁵ gives
  10(2x + 1)⁴, not 160x⁴ + 320x³ + 240x² + 80x + 10.
- **Statements made where they hold**, as the outside review asked: log laws
  for x > 0, dy/dx = −F_x/F_y where F_y ≠ 0, the power rule where the
  function is differentiable, aˣ for a > 0, f′ = 0 at a stationary point
  rather than "at a peak or a valley".

## [1.60.0] - 2026-10-29

### Added

- **"Show more" for Key Insights and Common Mistakes.** The first three of
  each list show as before; when a method has more, "Show 4 more insights"
  opens the rest in place, and "Show fewer" folds them back. The lists are
  ranked and the same for everyone (no random rotation). Exports and
  history keep every item.
- **Sources.** An insight that uses a named idea from a published source
  links to it. The first one: LIATE, from Herbert E. Kasube's 1983 article in
  *The American Mathematical Monthly*, under integration by parts. Exports
  print the source.
- **"Learn more" links under every solution**, by the topic it was solved
  as: lessons on Khan Academy, Paul's Online Math Notes, OpenStax,
  3Blue1Brown (calculus topics) and Wolfram|Alpha's example pages. Each link
  was opened and its title checked. They open in a new tab, send no
  referrer, and say they need an internet connection.
- **More integral insights and mistakes**, the pilot topic: every
  integration method now has four to seven insights, led by what that
  method needs, and three or four mistakes. Integration by parts leads with
  what the problem needs (∫ln(x) dx, an integral that comes back, repeated
  rounds).

### Changed

- **"+C" is now the last insight on an indefinite integral, not the
  second.** It stays a visible mistake ("Forgetting the constant of
  integration"), so the first three insights are about the method used.
- **The Privacy Policy and Terms describe the outside links.** MasterMath
  never sends those sites your problems, solutions or history; a click is an
  ordinary visit (the site sees your IP address and browser, with no
  referrer), and its own policy applies.

### Fixed

- **Integral insights about a different method.** `∫2^x dx` and
  `∫sinh(x) dx` led with the antiderivatives of tan, cot and sec;
  `∫tan²(x) dx` was given the sec^n reduction formula, though it was solved
  with tan² = sec² − 1. Partial fractions listed the power rule on 1/x as a
  mistake.

## [1.59.12] - 2026-10-31

### Changed

- **A new photo on the home page.** The laptop now shows the Solver
  differentiating x² + 3x: the graph of the parabola with its derivative
  2x + 3, the "Read as" line and the first steps, larger on screen than
  before. Same two WebP sizes (33 kB and 87 kB, from 36 kB and 92 kB), and
  the image description is rewritten to match.

## [1.59.11] - 2026-10-29

### Changed

- **The solve router is split into parts.** `api.js` (1,321 lines) keeps
  `solveProblem`, the request dispatch and the solver loader (about 630
  lines; `solveProblem` alone is most of it); topic detection, unknown
  words and word problems, request phrases, and the result gate
  (`finalizeResult`) are in `src/lib/api/`. Everything `api.js` exported it
  still exports. A pure move: the 2,241 golden solves are identical. This
  completes the split of every large file.

## [1.59.10] - 2026-10-29

### Changed

- **The shared solver helpers are split by kind.** `solverUtils.js` (980
  lines) now only re-exports, so every import of it is unchanged; the
  helpers are in `src/lib/solvers/utils/`: `engines.js` (mathjs with its
  aliases, and the self-healing Algebrite loader), `text.js` (expression
  text), `numeric.js` (numeric checks and sampling) and `structure.js`
  (facts read off the parse tree). A pure move: the 2,241 golden solves
  are identical.

## [1.59.9] - 2026-10-29

### Changed

- **The derivatives solver is split into method files.**
  `derivativesSolver.js` (995 lines) keeps `solveDerivative` (about 240
  lines); the rules and their worked steps, |ax + b| with the derivative's
  domain, and the tips and mistakes are in `src/lib/solvers/derivatives/`.
  A pure move: the 2,241 golden solves are identical.

## [1.59.8] - 2026-10-29

### Changed

- **The inequalities solver is split into method files.**
  `inequalitiesSolver.js` (1,071 lines) keeps the entry point, the compound
  split and the dispatch (about 380 lines); the boundary points, interval
  arithmetic, linear and periodic inequalities, and the sign-chart
  presentation are in `src/lib/solvers/inequalities/`. A pure move: the
  2,241 golden solves are identical.

## [1.59.7] - 2026-10-29

### Changed

- **The functions solver is split into method files.** `functionsSolver.js`
  (1,077 lines) keeps `solveFunctions` and the analysis that ties the
  features together (about 340 lines); the feature finders and the
  presentation (steps, summary, graph description) join `guidance.js` in
  `src/lib/solvers/functions/`. A pure move: the 2,241 golden solves are
  identical.

## [1.59.6] - 2026-10-29

### Changed

- **The arithmetic solver is split into method files.** `arithmeticSolver.js`
  (1,083 lines) keeps `solveArithmetic` (about 280 lines); notation,
  fractions over the LCD, undefined cases, the order-of-operations working,
  exact and big numbers, and complex arithmetic are each in
  `src/lib/solvers/arithmetic/`. A pure move: the 2,241 golden solves are
  identical, and nothing changes for users.

## [1.59.5] - 2026-10-29

### Changed

- **The functions tips have their own file.** The tips and mistakes for
  each family of function (about 190 lines) moved from
  `functionsSolver.js` to `src/lib/solvers/functions/guidance.js`. A pure
  move: the 2,241 golden solves are identical. This completes the planned
  split (docs/future-work/PLAN-FILE-SPLIT.md); `api.js` is left as it is.

## [1.59.4] - 2026-10-29

### Changed

- **The arithmetic tips have their own file.** The tips and mistakes for
  arithmetic and complex-number arithmetic (about 350 lines) moved from
  `arithmeticSolver.js` to `src/lib/solvers/arithmetic/guidance.js`. A pure
  move: the 2,241 golden solves are identical.

## [1.59.3] - 2026-10-29

### Changed

- **The limits solver is split into method files.** `limitsSolver.js`
  (1,504 lines) keeps the entry point and the dispatch (about 430 lines);
  the named techniques, the numeric estimates and the tips and mistakes
  are in `src/lib/solvers/limits/`. A pure move: the 2,241 golden solves
  are identical, and nothing changes for users.

## [1.59.2] - 2026-10-29

### Changed

- **The integrals solver is split into method files.** `integralsSolver.js`
  (2,983 lines) is now an entry file of about 390 lines and eight files in
  `src/lib/solvers/integrals/`: guidance, display tidying, rules and their
  steps, partial fractions, one term at a time with the form
  substitutions, evaluation at the bounds, improper integrals, and definite
  integrals. A pure move: the 2,241 golden solves are identical, and
  nothing changes for users.

## [1.59.1] - 2026-10-29

### Changed

- **The algebra solver is split into method files.** `algebraSolver.js`
  (3,255 lines) is now an entry file of about 430 lines and nine files in
  `src/lib/solvers/algebra/`: guidance (tips and mistakes), roots
  formatting, radicals, polynomials, absolute-value and radical equations,
  exponential and logarithmic equations, the numeric search, two-variable
  equations, and simplify / expand / factor. The code was moved, not
  changed: all 2,241 solves in the new golden check
  (`tests/golden/record.mjs`) give identical results, and nothing changes
  for users.

## [1.59.0] - 2026-10-29

### Added

- **My Progress finds things.** A search box matches the problem or its
  answer (case and spacing ignored), and the topics are filters, each with
  its count: the breakdown that "Topics Covered: 3" never gave. The list
  shows the newest 20 with "Show more", so it stays quick after hundreds of
  problems.
- **Delete one problem.** Each entry has a delete button (with a
  confirmation); before, the only choice was clearing everything. Older
  repeats of the same problem, merged on screen, are deleted with it.

### Changed

- **My Progress says what it records.** "Your Learning Journey — see how
  far you've come!" and "Problems Solved" claimed more than the page knows:
  it records problems MasterMath solved, not what was learned. It is now
  "Your Problem History", counting problems "worked through", in the
  exports too. The "Topics Covered" card is replaced by the topic filters.

- **Updates arrive quietly.** A page opened after a release is already the
  new version (pages load network-first), yet a large "A new version of
  MasterMath is available — Update now" card asked to update to it; tapping
  it reloaded the page into the same version. Now a waiting worker of the
  version on screen takes over silently, with no prompt and no reload. Only
  a page left open across a release, which really is behind, shows
  "Update to v…" under the version number in the footer; tapping it
  reloads, ignoring it is fine, and the next visit is current on its own.
  The card is gone.

### Fixed

- **A new worker never reloads the page unasked.** On a page that was the
  first visit, tapping Update switched the worker but never reloaded; on
  others, any tab's update reloaded every open tab, discarding what was
  typed. Now only the tab whose reader asked reloads.

## [1.58.0] - 2026-10-29

An outside review of 1.57.3 and a sweep behind it: two confidently wrong
integrals, then the presentation and app gaps it listed.

### Fixed

- **∫ sec³x dx and ∫ cos³x dx were answered wrong.** A superscript power on
  a function name (`sec³x`, `sin²x`) was not read as a power: the integral
  path answered `sec·x + C` and `cos(cos(1))·x + C`, marked solved, with a
  step claiming the result had been checked. Superscripts on a function now
  mean what `sec^3(x)` means everywhere, and the integral and limit paths
  refuse a function with no argument (`∫ sec dx`) as the other paths did.
- **No antiderivative is shown unchecked.** When the per-term methods
  failed their check, the whole-integral fallback's answer was shown without
  one, under a step saying "verified by differentiating": that is how
  `sec·x + C` reached the page. The fallback is now differentiated back too,
  and an answer that does not match is refused as beyond this solver.
- **The trig-power methods take textbook notation.** `sec^3(x)`,
  `cos^5 x` and `sin^2(x) cos^3(x)` were refused while `sec(x)^3` worked:
  the parser's `(sec(x))^3` was not recognised, and two powers side by side
  fused into `^2(cos(x))`. A coefficient such as `1/2` stays a fraction
  (was `0.25` in the answer), and the trig-power solver no longer calls
  `eval`, which the CSP forbids; a test now scans `src/` for it.
- **Statuses agree.** `sin(x) = 2` was "Undefined" while `e^x = −1` was
  solved: every "no real solution" is now solved, with its reason.
  `tan(π/2)` was solved with the answer "Undefined"; it is undefined, as
  `1/0` is, and names the zero (`Undefined — cos(π/2) = 0`). `x/0 = 1` was
  "beyond this solver"; it is undefined, with the division by zero named.
- **Parametric and polar curves are refused.** "derivative of x = t^2,
  y = t^3" was answered `f'(x) = 0`, marked solved; "r = 2cos(theta)" was
  refused as an unknown word. Both now say plainly that the curve type is
  not supported yet.
- **A limit's answer writes `|x|`**, not `abs(x)`.
- **The y-intercept is exact:** `(0, 1/4)`, not `(0, 0.25)` beside a local
  maximum `(0, 1/4)`.
- **"Problem solved!" toasts no longer stack.** Each solve's outcome
  replaces the last one's.
- **The Terms of Service name the feedback form.** The Terms (dated March
  10) said nothing of Web3Forms while the Privacy Policy did; a "Feedback
  You Send Us" section now matches it, and the date is updated.

### Changed

- **Antiderivatives read as a textbook writes them.** `∫ ln x dx` is
  `x·ln(x) − x + C` (was `x·(−1 + ln|x|)`), `∫ x ln x dx` is
  `½x²·ln(x) − ¼x²`, `∫ sin³x dx` takes the worked odd-power route
  (`−cos x + cos³x/3`), and an integrand's own `ln(A)` keeps its brackets
  in the answer and steps (`u = ln(x)`, not `u = ln|x|`). `arctan(x − 1)`
  lost its doubled brackets.
- **An equation in x and y is solved for y:** `2x + 3y = 6` gives
  `y = −2/3·x + 2`. A trailing "solve for x" (`2x + 3y = 6, solve for x`,
  `solve 2x + 3y = 6 for x`) is now read; it was refused as "forx".
- **√(−8) is exact:** `2√2·i (≈ 2.8284i)`, with the √(−1) step, and the
  tips for a square root of a negative teach `i` instead of repeating that
  `√2` is irrational.

### Added

- **Trig substitution worked in θ.** `x^m·(x² ± a²)^(k/2)` and
  `x^m·(a² − x²)^(k/2)` (a whole) are worked with `x = a·tan θ`,
  `a·sec θ` or `a·sin θ`: the identity, the θ-integral (by the trig-power
  solver or in sines and cosines, each differentiated back), and the right
  triangle back to x. `∫ 1/(x²√(x² + 9)) dx` was one line.
- **How x⁴ + 4 factors.** The partial-fraction working shows the
  difference of squares, `(x² + 2)² − (2x)²`, for every `x⁴ + c` that
  factors that way.
- **How MasterMath compares.** A new page, linked from the home page and
  the menu, for choosing a solver rather than selling this one. It opens
  with what MasterMath does not do (no camera, speech or word problems; no
  geometry, statistics, series, matrices, differential equations, polar or
  parametric curves; English only; no app-store app; no practice problems;
  one independent developer), then sets it beside Photomath, Symbolab,
  Mathway and Wolfram|Alpha in an unhighlighted table: topics, word
  problems, science subjects, input, free steps, paid plans, learning
  extras, languages, apps, account, offline, privacy, ads, how answers are
  made, open source. It is dated, every competitor cell comes from that
  vendor's own site or App Store listing (a cell they do not settle says
  "Not stated"), and it says which tool to use when. The home page itself
  claims only what MasterMath does.
- **"Read as" above every integral and derivative.** The solution shows
  what the solver understood before the first step (`∫ sec^3(x) dx`,
  `d/dx (x^2·sin(x))`), so a misread input is visible at a glance; the
  Markdown export carries it too.
- **Reopen a problem from My Progress.** Each history entry has an
  "Open in Solver" link that shows its saved solution and graph again
  (nothing is re-solved or saved twice).

## [1.57.3] - 2026-10-28

### Changed

- **The home page leads with the claim.** The headline was "Welcome to
  MasterMath", a name the header already shows, with the tagline, a
  description and an audience line stacked under it: four messages before
  the first button. It is now "See the method, not just the answer." with
  one subline, "Step-by-step algebra through Calculus II, solved in your
  browser.", in solid dark blue rather than the gradient (with a lighter
  blue in dark mode); the two section headings use the same blue. On large screens the hero is a split: the logo sits beside the
  headline, the copy and buttons are left-aligned under it, and the laptop
  photo fills the right column so the product is on screen with the claim.
  Phones keep the stacked, centred layout. The trust strip and the buttons
  are unchanged.

- **The star ask says why.** The home page's "Star on GitHub" buttons
  carried no reason. The worked-example card now ends with one line,
  "MasterMath is free, with no account and no ads. If it helped, a star on
  GitHub is all I ask," and its own star button, placed where the reader
  has just seen what the solver does. The hero, closing-band and footer
  links are unchanged.

### Fixed

- **The smoke suite passes on macOS.** The Symbols strip test moved the
  caret with the End key, which under Playwright's Chromium on macOS scrolls
  the textarea without moving the caret; the test failed on every Mac and
  passed on Linux CI. It now sets the caret position directly.

## [1.57.2] - 2026-10-28

### Changed

- **The privacy policy names the host.** The policy said the app has no
  servers and does not track IP addresses, which was true of the app but
  silent about the hosting: like any website, Netlify sees the request that
  loads the app, including the IP address, and keeps standard request logs.
  A new Hosting section says so, says that we may use Netlify's log-based
  visit counts, and says that this adds no script, cookie or request to the
  app, which still sends nothing but a submitted feedback message. Netlify
  is listed under Third-Party Services and the IP bullet points to the note.

## [1.57.1] - 2026-10-28

Rational functions without Algebrite's `factor()` and `roots()`. An outside
tester on 1.56.4 saw ∫(x² + 1)/(x⁴ + 1) dx hit the 10 s budget; on 1.57.0
the same integral solved, but only after Algebrite's `factor()` had ground
for 2.3 s on a denominator it cannot factor (4.3 s for x⁶ + 1), which on a
phone is still most of the budget before the surd path got its turn.

### Changed

- **The denominator is factored by the exact root finder** (`polynomialRoots.js`),
  not Algebrite's `factor()`: rational real roots become linear factors, a
  conjugate pair whose sum and product are rationals of the one possible
  denominator (Gauss's lemma) becomes a quadratic, and the factors are
  multiplied back together in exact arithmetic before they are used. Proven
  irreducible over the rationals, the integral goes straight to the surd path;
  Algebrite's `factor()` is called only when the finder cannot decide. The
  working with integer coefficients is shown exactly as before, factors in
  the same order. Measured in Node: (x² + 1)/(x⁴ + 1) 2.3 s → 0.1 s,
  1/(x⁶ + 1) 4.1 s → 0.13 s, 1/(x⁸ + 1) 4.9 s → 0.19 s, 1/(x³ + x + 1)
  16 s → 0.1 s.
- **The distinct-linear partial-fractions stage asks the root finder first**
  whether every root is real and simple; Algebrite's `roots()` is no longer
  called to list complex roots that were then thrown away (x⁴ + 3x² + 2:
  3.0 s → 0.1 s; (x² + 2)/(x⁴ + 5x² + 6): 98 s refused → 0.12 s solved).
- **Partial-fraction coefficients are solved exactly** (Gaussian elimination
  on fractions at integer sample points) instead of floating least squares
  and rounding: 1/(x⁶ − 1), six unknowns, was refused.

### Added

- **Repeated irreducible quadratics by the reduction formula**, any power,
  with k rational or a surd: 1/(x² + 1)³ = x/(4(x² + 1)²) + 3x/(8(x² + 1)) +
  (3/8)arctan x, (2x + 3)/(x² + x + 1)² (250 s in Algebrite's `integral()`,
  then refused → 0.26 s solved), 1/(4x⁴ + 4x² + 1), 1/(x² + 2x + 5)²; the
  step names the formula and how many times it is applied. (1.57.0 handled
  the square only, and only with a rational k.)

### Fixed

- **1/(2x² + 2x + 1)** was refused: with k = 1/2 the arctan argument was
  written (x + 1/2)/1/2. It is arctan(2x + 1) now, and a quadratic factor
  is shown as x² + x + 1/2, never x² + 1·x + 1/2.
- A partial-fraction term with a zero numerator produced an empty step, and
  a coefficient such as 1/3·√3 lost its leading 1 ("/3·√3").
- The accessibility test's "while solving" audit held the state with
  ∫1/(x⁶ + x + 1) dx, which now solves in a third of a second; it uses a
  degree-80 Wilkinson polynomial, which runs to the budget every time.

## [1.57.0] - 2026-10-28

Calculus II integrals, from the October 28 outside review (30 standard
integrals: 26 solved, all correct; four refused). The four are solved with
their methods shown, and a definite integral whose antiderivative no method
finds is estimated numerically instead of refused.

### Added

- **Powers and products of trig functions** (`trigPowerSolver.js`):
  sin^m·cos^n with an odd exponent (split one factor off, sin² + cos² = 1,
  u = sin or cos: sin²x·cos³x, sin³x, cos⁵x, 3sin³x·cos x, sin³(2x)·cos²(2x));
  sec^n and csc^n — even by u = tan or cot, odd by the reduction formula
  derived by parts with the integral reappearing (sec³x = ½sec x tan x +
  ½ln|sec x + tan x|, sec⁵x, csc³x); tan^m·sec^n (even sec → u = tan, odd
  tan → u = sec) and cot^m·csc^n; tan^m and cot^m by tan² = sec² − 1
  (tan²x = tan x − x). Every result is differentiated back before it is
  shown.
- **Form-changing substitutions.** An integrand whose every x sits inside
  an exponential takes u = eˣ with dx = du/u (1/(1 + eˣ) = x − ln(1 + eˣ),
  eˣ/(1 + e²ˣ) = arctan eˣ, 1/(eˣ + e⁻ˣ)); one mixing √x with x takes
  x = u², dx = 2u du (√x/(1 + x) = 2√x − 2arctan √x). The integral in u is
  worked by the existing methods, with their steps, then back-substituted.
- **1/(x⁴ + a⁴).** x⁴ + 1 factors only over √2: (x² + √2x + 1)(x² − √2x + 1).
  The decomposition with surd coefficients is shown, each piece a logarithm
  and an arctan; ∫₀^∞ 1/(x⁴ + 1) dx = π/(2√2) exactly. (x⁴ + 4 already
  factored over the rationals.)
- **Partial fractions over any real factorisation** (`surdPartialFractions.js`).
  A denominator that does not factor over the rationals is factored over
  the reals from its roots (the exact root finder: every real root and
  complex pair), each coefficient recognised as a rational or a quadratic
  surd (p + q√d)/r when it is one: 1/(x⁵ + 1) = 1/(5(x + 1)) +
  ((√5 − 1)/10·x + 2/5)/(x² + (√5 − 1)/2·x + 1) + …, each quadratic piece a
  logarithm and an arctan with the completed square shown, nested radicals
  where the arithmetic demands them (√(10 + 2√5)). A coefficient with no
  closed form in square roots (the cube roots in 1/(x³ − 2)) is kept to
  full precision, shown rounded, and the answer is marked ≈. Also
  x²/(x⁵ + 1), 1/(x⁴ − 2), 1/(x³ + x + 1), 1/(x⁶ + 1). Verified by
  differentiation; the definite versions follow (∫₀^∞ 1/(x⁵ + 1) dx ≈ 1.069).
- A definite integral whose value Algebrite cannot write exactly is now
  shown as "≈ 0.8883" rather than "= 0.8883".
- **A numerical value for a definite integral no method can do.** Proper
  bounds: Simpson's rule at two step sizes, reported as "≈ 1.0894
  (numerical)" when they agree to eight digits (∫₀¹ √(1 + x⁴) dx).
  Infinite bounds: the range is mapped onto [0, 1) and the integrals to
  t = 100, 1000, 10000 must settle (∫₀^∞ e^(−x²)/(1 + x²) dx ≈ 0.6716);
  a slow tail (1/x^1.1) or an oscillating one is still refused. The
  indefinite path's tip "a definite version is estimated numerically" is
  now true: ∫₀¹ 1/(x⁴ + 1) dx was refused with it.
- **The method named on one-line table steps.** tan, cot, sec and csc are
  derived (sin/cos with u = cos; the (sec + tan)/(sec + tan) trick; the
  answer is ln|sec x + tan x| rather than Algebrite's ln|tan(x/2 + π/4)|);
  an integrand with √(x² ± a²) is labelled "Trigonometric substitution",
  naming the substitution, instead of "u-substitution"; an even power or a
  product of even powers of sin and cos is "Trigonometric identity"
  instead of "Trig rule" or "Integration by parts"; x³/(x − 1) divides
  first and integrates the remainder over the linear factor (it was
  refused).

### Fixed

- **eˣ/x, e⁻ˣ/x, cos x/x and 1/ln x** are refused with their special
  function named (Ei, −Ei(−x), Ci, li), as sin x/x already was with Si,
  instead of "may well have an elementary answer".
- **First-person messages** ("I could not compute this definite integral",
  "I was unable to read this as a 2×2 linear system", "I could not read this
  as a single inequality") now say what could not be done, in the solver's
  voice.
- Algebrite's `2^(1/2)` and `x^(1/2)` are shown as √2 and √x; `ln|1 + eˣ|`
  typeset with the bar inside the exponent (the exponent bracer swallowed a
  closing bar); 1 + eˣ counts as always positive, so its logarithm has no
  bars.

## [1.56.4] - 2026-10-28

A shorter home page: hero, the solver at work, the worked example, one
features section, the closing banner. It was five screens on a desktop and
thirteen on a phone; it is four and ten.

### Added

- **A picture of the solver at work** below the hero, in place of the
  three-icon strip: a laptop showing the real Solver page graphing
  x³ − 3x beside a student copying the steps. Two WebP sizes (36 kB and
  92 kB), lazy-loaded with its dimensions set so nothing jumps, dimmed a
  little in dark mode.
- **A second "Star on GitHub" button in the closing banner**, beside "Start
  Solving Now": the reader who has scrolled past the worked example and
  the feature list is the one most likely to star, and the hero's button
  is four screens behind them by then. White outline on the indigo banner,
  stacked under the solve button on a phone.

### Changed

- **One features section instead of three.** The six-card grid, the "How It
  Works" list (the User Manual's job, one click away in the hero) and the
  "Why Choose MasterMath?" block, which said free, private and offline a
  second time, are now six cards of one sentence each: every topic; worked
  steps, checked ("open-source maths libraries, not an AI chatbot: the
  same answer every time" — the one mention of AI on the page, as a
  clause rather than a heading); graphs; insights and mistakes; export
  and progress; private, offline, free (naming the one outbound request,
  a feedback message you choose to send).

## [1.56.3] - 2026-10-27

Plain English on every path (October 2026 review: "after 'two x plus five
equals eleven', MasterMath solved it as an equation but also said it looked
like an expression").

### Fixed

- **The "looks like an expression" notice no longer contradicts a solved
  equation.** The notice read the raw typed text and looked for "=", so
  "two x plus five equals eleven" (solved, x = 3) and "x squared minus four
  equals zero" were offered "Differentiate it / Integrate it / Analyse it".
  It now reads the problem as the solver does.
- **"plus", "minus", "times" and "divided by" are read on every path.** They
  were read for a single expression or equation only: "2x plus 5 > 11",
  "two x plus five is less than or equal to eleven" and "x plus y = 2;
  x minus y = 0" were refused with '"plus" is not a known function'. The
  words are now notation before routing, so the input preview shows them
  as symbols too.
- **A bare "is" between two sides of maths is "="**: "2x + 5 is 11",
  "x squared minus 4 is zero", "sin of x is 1/2" (the FAQ's own example,
  "a number plus 7 is 12", was a parse error). "is" with any other word on
  either side is left alone: "what is 2 plus 2" and "what is the derivative
  of x squared" keep their meaning, and "is greater than", "is at least"
  and "is equal to" are read as before.

## [1.56.2] - 2026-10-27

### Fixed

- **Exponential equations with negative exponents are solved exactly.** The
  u = aˣ substitution now takes e^(−x), e^(−2x), exp(−x) and 2^(−x) as
  1/u, 1/u², …: the equation is multiplied through by the highest such
  power (allowed because u > 0, and the step says so) and the polynomial
  in u is solved. e^x + e^(−x) = 3 gives x = ln((3 ± √5)/2) and
  e^x − 2e^(−x) = 1 gives x = ln 2 (both were ≈ decimals from the numeric
  scan); e^x + e^(−x) = 1 is shown to have no real solution — the
  discriminant of u² − u + 1 is −3 — instead of being refused as "cannot
  show there is none"; e^(−2x) − e^(−x) = 6 gives x = ln(1/3), rejecting
  u = −1/2 with the reason. "No real solution" is claimed only when every
  root of the polynomial in u is listed (the degree check already used for
  polynomial equations) and each is visibly non-real; the tips and mistakes
  for that case are about u, not about 1/x. A decimal coefficient
  (e^x + e^(−x) = 2.5, e^(2x) − 2.5e^x + 1 = 0) is read as a fraction
  first — Algebrite's root finder refuses a float — so it is exact too
  (x = ln 2 and ln(1/2), not ≈ ±0.6931).

## [1.56.1] - 2026-10-27

The tips ("Key Insights") and common mistakes, audited over 338 problems:
every list is about the problem on screen — its value, the method the
steps used, the operation typed — never another problem's.

### Fixed

- **Guidance that contradicted its problem.** x·e^(−x) was warned "eˣ has
  no x-intercept" beside an answer listing one; |x|, |x − 2| and x^(2/3)
  were told "the leading term decides the ends" and "a polynomial of degree
  n…"; sin(2x) = 1 and cos(x) = −1 were told to "remember both quadrants"
  (they have one solution per period); sin(x) = 0 "both quadrants"; cos(x)
  > 0 carried a sin(x) = 1/2 example; tan(x) = 1 and sin(x) = 1/2 warned
  about "dividing by k" with no k; sec(π/3) warned that tan(90°) is
  undefined; a sine curve under Functions was warned about tan's period;
  x² = 9 and x² − 5x + 6 = 0 warned about losing x = 0; ∛(−8) was told
  "the radical means the positive root"; √16 + √9 that "√2 is irrational".
  Each now says what is true of its own problem: sin reaches 1 once per
  period at the top of the wave; sec(90°) is undefined because cos(90°) =
  0; an odd root of a negative is real; a corner is a critical point where
  f′ does not exist.
- **Guidance from a different method than the one shown.** ∫sin²(x) dx was
  given the power rule (the steps use the half-angle identity); ∫cos(2x)
  and ∫tan(x) got "check by differentiating" alone (now the u = 2x factor
  of 1/2, and the table entry from sin/cos); the partial-fractions tip said
  "integrate each piece to a logarithm" where the pieces give arctan, and
  the lesson for (x⁴ + 1)/(x² + 1) is to divide first, for (x + 1)/(x² +
  1) the ln + arctan split; x^(2/3) = 4, 1/x = 0 and x·eˣ = 1 inherited
  the linear-equation list (now: the reciprocal exponent and its ±, a
  proof that no value works, a root located where the sides cross);
  eˣ = −2 was told to take logs; −3² got the order of operations without
  the one thing that matters (the exponent binds before the minus sign).
- **One list per family.** 5 − 8, 100/8, 0.1 + 0.2, 2^0.5, 17 mod 5,
  (1/2)³, 1000000 + 2 and 2^10 all got the PEMDAS trio; "the gcd of 12
  and 18" too. Each operation now has its own: remainders and clock
  arithmetic for mod, Euclid's algorithm for the gcd, a half power is a
  square root, 0.1 + 0.2 is exactly 3/10, a division is a fraction. The
  eleven complex-number problems shared one list: now the modulus
  (|3 + 4i| = 5, Pythagoras), addition part by part, the conjugate for
  division, the cycle of i for powers, FOIL for products. 15% of 80 was
  taught as a product of fractions ("no common denominator needed");
  it is taught as a percent. x/3 + 1/2 = 5/6 names the LCD; 5x − 7 =
  5x + 2 and 2(x + 3) = 2x + 6 say what cancelling variable terms means;
  a linear equation without parentheses is no longer told to distribute;
  "round 1250 to the nearest hundred" talks about the hundreds digit, not
  2.996 → 3.00.
- A trig tip read "math.js uses radians by default": no library is named
  on the page. A π input (sin(π/4)) no longer carries the "sin(30) in
  radians is −0.988" warning.
- **d/dx arctan(2x) read 1/(2x² + 1/2)**: fractions inside a denominator
  are cleared, 2/(4x² + 1); arctan(x/2) gives 2/(x² + 4).

## [1.56.0] - 2026-10-26

The last requests in words on the October roadmap, and graphs of implicit
curves.

### Added

- **The average value of a function on an interval**: "the average value
  of x^2 on [0, 3]" → 3, "of sin(x) from 0 to pi" → 2/π. The integral is
  worked in full, then divided by the width; the graph shades the interval
  and draws the average as a line. A divergent integral has no average,
  and says so.
- **The absolute maximum and minimum on a closed interval** ("the maximum
  of x^3 − 3x on [0, 2]", "max and min of … on [a, b]", "for a ≤ x ≤ b"),
  by the closed interval method: continuity on [a, b] shown from the
  function's parts (a denominator, logarithm, root or tangent that goes bad
  inside is named), every critical point found (where f′ = 0, by the exact
  root finder or the equation solvers, and where f′ does not exist: a
  corner of |x − 1|, the cusp of x^(2/3)), the endpoints and critical
  points evaluated exactly and compared. Not continuous (1/x on [−1, 1]):
  no guaranteed extreme, said why; a list it cannot show complete: refused,
  never guessed. The graph marks the extremes on the shaded interval.
- **"Is 97 prime?"**: trial division by the primes up to √n, each shown;
  a composite with its first divisor and factorization. **"The prime
  factorization of 360"** (and "factor 360") → 2^3 × 3^2 × 5, by repeated
  division.
- **Rounding**: "round 3.14159 to 2 decimal places", "to 3 significant
  figures", "to the nearest hundred", "2.675 rounded to 2 dp" — digit by
  digit on the number as typed (2.675 → 2.68, where a float gives 2.67),
  half away from zero, the deciding digit and any carry shown.
- **Implicit curves are graphed.** An implicit derivative (x² + y² = 25,
  x³ + y³ = 6xy, xy = 1) draws the curve itself, traced for the window on
  screen (marching squares, poles excluded) and drawn to scale so a circle
  is round, with the tangent line at the point (y = −3x/4 + 25/4), or a
  vertical line for a vertical tangent. The graph's text description names
  the curve.

- **The substitution algebra in a linear system is shown**: isolate
  (x = 5 − y, not "(5 − 1·y) / 1"), substitute with the numbers in place,
  clear the fraction, expand, collect, divide, back-substitute, and check
  both equations with the numbers. The middle used to be one line,
  "Substitute that into equation 2 and simplify", with nothing shown. An
  equation with fractional coefficients is cleared first (×6).
- **The function analysis shows its derivative**: "f′(x) = 3x² − 3; set
  f′(x) = 0: x = −1, 1", then each extremum with the sign change of f′;
  a zero of f′ that is not an extremum (x³ at 0) is said to be one; the
  values are exact (x·e^(−x) peaks at (1, 1/e), not (1, 0.3679); sin(x) at
  π/2, not 1.5708). Where f′ is never 0 the analysis says so with the
  reason (−1/(x − 2)² is a fraction whose numerator never vanishes; eˣ is
  positive), in place of "No local extrema found in the analyzed window".
- **Graphing verbs**: "sketch x^3", "graph of y = x^2", "plot f(x) = …",
  "analyze the function …" go to Functions under Auto-detect and any other
  topic ("sketch x^3" was simplified to x³ under Algebra; "analyze x^2" and
  "graph of y = x^2" were unknown words).

### Changed

- **Errors are shown all at once, and said once.** Input that cannot be
  read, or that the solver refuses, has no step-through, "Reveal next
  step" or "Step 1 of 2" over it; the heading is "Notes", and the reason
  appears in the "What went wrong" box alone, where it used to be the
  second step and the only tip as well (three times over).
- **Malformed typing is refused before any solver sees it**, the same way
  under every topic, in words that name the typed characters
  (`syntaxCheck.js`): "2+*" → "+*": two operators in a row; "x^2 +" → the
  input ends with "+"; "= 5" → an equation needs an expression on both
  sides; "()" empty parentheses; "(2+3" unbalanced; "2..5" two decimal
  points; "3!!"; "|x"; "2 # 3", "x$2", "{x}" not math symbols; "x;y" a
  system separator with no equation; "x == 2", "x := 2", "3:4". The
  parser's own messages ("Value expected (char 3)", "2+* ? Stop: syntax
  error", "Colon : expected after object key", "Undefined symbol foo") no
  longer reach the page: any that still arises is put into words.
- No "Solved as Arithmetic (you chose Limits)" notice above a parse error:
  nothing was solved as anything.
- The User Manual and the FAQ list the new requests.

### Fixed

- **Malformed input marked Solved.** Each path checked for itself, and
  what one refused another answered: "2+3)" integrated to 5x + C; "sin()"
  to sin(nil)·x + C and "lim sin() does not exist"; "2..5" and "3,,4"
  differentiated to 0; "x^2 +", "sin x +", "x;y" and "{x}" were echoed
  back as the answer under Trigonometry; "2 # 3" was 2 (mathjs reads # as
  a comment); "3!!" was 6; "foo(x)" was "already in simplest form" under
  Algebra and "domain: no real numbers" under Functions; "x$2" likewise;
  "[1, 2]" was echoed, and integrated to [x, 2x] + C; "limit of" and
  "integral of" with nothing after them were the limit and integral of a
  variable called "of"; "derivative of" likewise; "50% of 80" under
  Integrals was ∫(50%of80) do = 50o + C; "the gcd of 12 and 18" under
  Derivatives was f′(x) = 0. Now a parse error, a refusal, or the
  calculation, under every topic.
- **x/2 + y/3 = 1; x − y = 1 was answered x = 1333333/833333** (it is
  8/5, 3/5): a coefficient typed as a fraction came back from the sampling
  as a decimal and was rounded to six places. Coefficients are read back as
  the fractions they are.
- **e^−x, x^−2 and 2^−x were "beyond what this engine can compute"** under
  Derivatives and Integrals: the negated exponent is bracketed for
  Algebrite.
- "x +* 2 = 3" and "x = = 2" were "beyond this solver", and the first said
  the input "is valid mathematical input".

## [1.55.3] - 2026-10-26

Polish found while shipping 1.55.2, and a wrong answer found while
building 1.56.0.

### Fixed

- **A polynomial equation with no constant term lost roots.** x³ − 4x = 0
  was answered "x = 0" alone, marked Solved (it is −2, 0, 2); x³ − 3x² = 0
  missed x = 3. After x^k was factored out, the factor left was solved only
  when its degree was 3 or more. A sweep of 206 products of small factors
  against the exact root finder now matches on every one.
- **Fractional powers are solved exactly.** x^(1/3) = 0, x^(1/2) = 0 and
  x^(1/3) = −2 were answered "No real solution found", marked Solved (the
  cube root of a negative number came back complex, and a root that only
  touches 0 was never seen); x^(2/3) = 4 gave 8 alone, x^(2/3) − x = 0
  missed 0, and cbrt(x + 1) = −2 was read as five unknowns. A power with a
  fractional exponent is isolated and raised to the reciprocal power: real
  odd roots, both signs for an even numerator, none for an even root of a
  negative number (said why).
- **"No real solution" is said only with a reason.** A numeric search over
  −100…100 that found nothing was answered "No real solution found",
  Solved; now that is a proof (1/x = 0: a fraction is 0 only when its
  numerator is; e^(−x²): a positive base to any power is positive;
  x/(x − 1) = 1: clearing the denominator leaves 1 = 0) or an honest
  refusal ("cannot show there is none").
- **A repeated root is listed once, with its multiplicity**: "x = −2 or
  x = −2 or x = 3" reads "x = −2 (multiplicity 2) or x = 3", and a double
  root of the quadratic left at the end counts twice.

- **A result too small or too large for a float keeps its exact value.**
  2^-60 was shown only as ≈ 8.6736 × 10^-19; it is 1/1152921504606846976
  (≈ 8.6736 × 10^-19), with the negative exponent worked as a reciprocal.
  Numbers joined by + − × ÷ ^ ! are exact as fractions too (0.000001·3 =
  3/1000000, 2^100/3); a fraction too long to read (1.5^100), or a result
  past 100 digits, gives its size in scientific notation.
- **A complex answer is typeset.** "−1 + 2i" and "5 + i" showed as plain
  text in the Final Answer box: they had no sign of being maths that the
  renderer looks for.
- **"(≈ …)" keeps its space.** KaTeX dropped it: "376(≈ 1.2677 × 10^30)",
  "3/10(= 0.3)".
- **A power in a denominator** was typeset as a power of the whole
  fraction: "3/2^2" (which is 3/4) showed as (3/2)², and the reciprocal step
  "1/2^60" as (½)⁶⁰. A denominator with a power stays a slash.
- **3i·2i** said "i·i = i² = −1: 6i·i = −6"; it now reads "6i·i = 6i² = −6".

### Changed

- The roadmap and the review log record the two October 25 reviews and
  1.55.1–1.55.3; series, Taylor expansions and practice drills are listed as
  known limitations (scope, roadmap P4).

## [1.55.2] - 2026-10-25

A deeper outside review (about 55 problems, 4.5/5, every supported answer
right) found four issues. All four reproduced; the sweep around them found
more of the same.

### Fixed

- **Big whole numbers are exact.** A float keeps about 16 significant
  digits: 123456789·987654321 was answered …260 (it is …269), 2^100 as
  1.2676506002282294e+30, 2^64 and −2^60 with rounded last digits, and
  2^53 + 1 as 2^53. Whole numbers joined by + − × ^ and ! are now worked in
  exact whole-number arithmetic, one operation a step, with the size in
  scientific notation alongside (2^100 = 1267650600228229401496703205376
  (≈ 1.2677 × 10^30)). Past 100 digits (100!) the answer is the scientific
  form, saying how many digits the exact value has.
- **No result is rounded to 0 or shown in e-notation.** 2^-60, 1/3^30 and
  0.000001·3 were answered 0, Solved; a large quotient read
  4.2255020007607644e+29. A value too small for the decimal setting, or too
  large for a float to hold every digit, is shown as ≈ m × 10^k. The working
  writes 1000000 + 2, not 1e+6 + 2.
- **Complex arithmetic is worked.** (2+3i)(1−i), (1+i)^2, (3+4i)/(1−2i),
  i^3 and 1/i were echoed back as "already in simplest form". Numbers with
  i are now computed under Arithmetic (from Algebra too, with the notice),
  the textbook way: FOIL with i² = −1, division by the conjugate, the cycle
  of the powers of i, |a + bi| = √(a² + b²). i² reads −1, not −1 + 0i.
- **A function's domain step** marked "x = -2 and for x = 2" as one formula,
  so "and for" was set in math italics. Each condition is marked on its
  own, and a point inside an excluded interval is not named twice (ln(x):
  "undefined for x ≤ 0", not "x ≤ 0 and for x = 0").
- **Exports are titled by the topic the problem was solved as.** The PDF
  was; Markdown and JSON used the dropdown's topic, so one solution could
  export as "Functions Problem" and "Algebra Problem". The JSON keeps the
  dropdown's choice as `chosenTopic` when they differ.
- **A multi-digit exponent in the working** was typeset with only its first
  digit raised: "2 ^ 10 = 1024" read 2¹0 = 1024. A long whole number is
  set in groups of three with a line break allowed between them, so 2^100
  wraps on a phone instead of running off the screen.

## [1.55.1] - 2026-10-25

An outside review (4.5/5: about 35 problems checked by hand, all correct)
named one friction point, `int x^2 dx`. Sweeping the calculus spellings
around it found two wrong answers marked Solved.

### Fixed

- **"integral of x^2 with respect to x"** was answered f′(x) = 0, marked
  Solved: any input with "with respect to" went to the derivative solver.
  For an integral it is now the dx (∫x² dx = x³/3 + C), also before the
  integrand ("integral with respect to x of x^2") and with bounds;
  "derivative with respect to x of x^2" gives 2x.
- **"integral x^2 dx"** (no "of") was answered ∫(integralx^2) dx =
  integralx^2·x + C, marked Solved. "integral", "antiderivative",
  "derivative", "deriv" and "diff" are read with or without "of".
- **`int`** is the integral sign: `int x^2 dx`, `int_0^1 x^2 dx` and
  `int(x^2)` solve (they were "intx is not a known function", and
  `int(x^2)` was echoed back, Solved under Algebra).
- **"integral from 0 to 1 of x^2 dx"** solves (1/3); it was refused as
  impossible to compute.
- A bracketed integrand is shown once: ∫(x^2) dx, not ∫((x^2)) dx.

### Changed

- The Notation guide and the FAQ mention `int` for a keyboard without ∫.

## [1.55.0] - 2026-10-24

The October 24 roadmap items: requests typed in words, tips chosen by
method in the last two solvers, and four display gaps found while
reproducing the 8.5/10 review.

### Added

- **Requests in words** (`requestSolver.js`), each refused before as
  unreadable words:
  - "the period of 3sin(2x) + 1" → π, exactly; a sum takes the least
    common multiple of its terms' periods (sin(2x) + cos(3x) → 2π).
    sin(x)² is refused rather than guessed; sin(x) + sin(πx) is proven not
    periodic (the ratio of its periods is π). The wave is drawn over two
    periods.
  - "the amplitude of −3cos(2x) + 5" → 3, and 3sin(x) + 4cos(x) → 5 as one
    wave of amplitude √(a² + b²). tan and waves of different frequencies
    have none, and say so.
  - "the equation of the tangent line to x^2 at x = 3" → y = 6x − 9: the
    point, the slope f′(a), point–slope form, exact (y = x/e for ln(x) at
    e), drawn with the curve. "at (3, 9)" checks the point is on the curve;
    a corner (|x| at 0) has no tangent.
  - "the inverse of 2x + 3" → (x − 3)/2: each operation on x undone in
    turn, last first; (ax + b)/(cx + d) by cross-multiplying; a square root
    gives the inverse's domain (√(x − 2) → x² + 2, for x ≥ 0). Checked by
    f(f⁻¹(x)) = x. x², sin(x) and |x| are refused as not one-to-one, the
    cubic formula as unreadable. Drawn with f, its mirror image in y = x.
  - "convert 45 degrees to radians" → π/4, exactly as a multiple of π
    (50° = 5π/18), and back (2π/3 radians = 120°; 1 radian ≈ 57.2958°).
- The graph keeps a curve and its tangent line, or f and f⁻¹, on one
  y-axis (`sharedAxis`), and names the point of contact.
- FAQ "Can I ask a question in words?"; the User Manual's topic table lists
  the new phrasings.

### Changed

- **Tips chosen by method in Functions and Limits** (roadmap P3). Functions
  leads with the tip for its family — quadratic, periodic, logarithm,
  rational, exponential, root, polynomial — instead of one list for every
  function; Limits adds direct substitution, the conjugate, the squeeze
  theorem, Taylor series, L'Hôpital and oscillation, where several fell to
  "for limits at infinity…". `tests/tipsByMethod.test.js` solves one problem
  per method in six solvers and fails when two lead with the same tip.

### Fixed

- A complex quadratic root reads (−3 ± i√31)/4, over one denominator, not
  "-3/4 - 1/4*i*√31".
- The derivative of erf(x) is named the error-function rule (it was the
  power rule) and reads 2e^(−x²)/√π, not over pi^(1/2).
- ln(e^2), ln(e) and log(10) are worked as the power they ask for (2, 1, 1),
  not through the decimal 7.3891.
- Partial fractions write ln(x² + 1) without bars (its argument is always
  positive) and x/2 for the ambiguous "1/2x".
- f⁻¹ typesets with its −1 (KaTeX showed f¹).
- The range step of an exponential, a rational function's asymptote tip and
  a conjugate-method mistake mark their formulas for typesetting.

## [1.54.0] - 2026-10-24

An outside review (8.5/10: every supported problem right, the rest polish)
reproduced point by point on 1.53.2. All seven points held, two of them
with a correction.

### Added

- **The My Progress PDF is typeset**, like a solution's: each entry's
  problem and answer are set by the page's renderer, so ∞, √, ± and x² print
  as themselves (the plain-text PDF spelled ∞ "infinity"). Graphs stay in
  each solution's own PDF: history keeps the answer, not the chart.
- **One history entry per problem.** Solving the same problem again under
  the same topic updates its entry (moved to the top, "Solved 2 times")
  instead of adding a row, and Problems Solved counts problems, not solves.
  Repeats saved before this release are merged when My Progress loads.
- **"Area under the curve x^2 from 0 to 1"** is read as the definite
  integral, with a tip that it is the net area.

### Fixed

- **The theme button could not be pressed for six seconds after a solve.**
  The "Problem solved!" toast sat over it (top right, on desktop and
  phone), so the click went to the toast and the theme seemed to take
  seconds to switch. Toasts now open below the header. The switch itself
  paints in about 0.1 s.
- **Logarithms are worked in the notation typed.** log(8) showed the
  parser's internal "(log(8)/log(10))" and then "log(8) = 2.0794", which is
  the natural log under a base-10 name; the answer (0.9031) was right. The
  step now reads "log(8) asks for the power of 10 that gives 8:
  10^0.9031 ≈ 8". log(8, 2) says 2³ = 8, so 3; log(4, 8) is 2/3; a base
  with no exact answer shows the change of base in ln.
- **Word problems are refused as such**: "Word problems are not
  supported", with what to type instead. Their words were glued together
  and refused as "itsspeed is not a known function".
- **Request phrases around the maths are read, not glued to it** (found
  checking the review's word-problem point): "simplify the expression
  (x^2-1)/(x-1)" was answered "theexpression(x^2 - 1)/(x - 1)", marked
  Solved; "calculate the definite integral of x^2 from 0 to 3" was refused
  as improper. "Solve the quadratic equation …", "factor completely …",
  "find the zeros of …", "the slope of the tangent line to … at x = 3",
  "the gcd / lcm of 12 and 18", and "the critical points / vertex / domain
  and range / asymptotes of …" (to Functions) now solve. Words that still
  cannot be read are said to be words: "The words in this problem could not
  be read as maths", not "thecriticalpointsofx is not a known function".
- Function analyses show √3, not 3^(1/2), in their intercepts.
- **Tips that did not fit**: ln and log got order-of-operations advice;
  they get what a logarithm asks, ln vs log and the change of base.
  (x² − 1)/(x − 1) got like-terms advice; a simplified fraction now shows
  the numerator and denominator factored and the factor cancelled, with
  tips about cancelling factors (not terms) and the restriction it leaves.

### Changed

- **A root is given in simplest radical form**: √50 is 5√2 (≈ 7.0711),
  with the perfect square pulled out in a step (it was 7.0711, beside a tip
  saying to pull out perfect squares); ∛54 is 3∛2, and √2 is √2 (≈ 1.4142).

## [1.53.2] - 2026-10-23

The October 2026 accuracy test list (95 cases, written against v1.47.1)
reproduced on 1.53.1: most of its failures were already fixed. These were
not, and the sweep of the same kinds of input found more.

### Fixed

- **f′(x) notation.** "f''(x) + f(x) = 0" was answered "f''(f) = 0", and
  "f'(x) where f(x) = x^3" was answered "x^3", both marked Solved. A
  primed call is now read as a whole:
  - with the function defined in the input, it is that function's
    derivative: "f'(x) where f(x) = x^3", "f(x) = x^2, find f'(3)",
    "find f'(x) if f(x) = sin(x)", "f''(x) where f(x) = x^3 at x = 2";
  - in an equation that does not define it, it is a differential equation,
    refused: "f''(x) + f(x) = 0", "y'(x) = 3x^2" (which used to say "one
    equation cannot fix 2 unknowns"; its tip now names the integral to
    type, ∫ 3x^2 dx);
  - with no function at all ("f'(x)", "f'(x) at x = 2"), it is refused
    with what to type. These answered "f'(f) = 1" and "f'(2) = 0".
- **A function only named is refused on every path**: "d/dx f(x)" was
  answered "f'(f) = x", "∫ f(x) dx" ½·f·x² + C, "lim x->0 f(x)" 0.
- **g(x) = … and h(x) = … are definitions, like f(x) = …**:
  "g(x) = 2x + 1" under Functions was solved for g ("g = 2 + 1/x").
  Under Integrals a definition is now integrated, as Derivatives
  differentiates it (it came back unchanged, marked Solved).
- **The derivative names the rule it used**: arcsin, arccos, arctan,
  sinh, cosh, tanh, sec, csc and cot were all labelled "Power rule —
  d/dx(x) = 1". Each now has its own rule, tips and mistake; arcsin(2x) is
  shown as the chain rule.
- **Tips about another problem**: x² + 1 = 0 was given advice about
  (x − 2)(x − 3) = 0. Quadratic tips now follow the method used (square
  roots and i, the formula and its discriminant, or factoring) in general
  letters. |2x − 1| < 5 was told about numerators and denominators; an
  inequality without a fraction now gets the |g| < c shortcut or
  sign-chart advice that fits.

### Changed

- **One exponential is isolated and logged, exactly**: e^(2x) = 7 gives
  x = ln(7)/2 (was ln(√7)); e^(3x) = 5, e^(2x + 1) = 7 and e^(x/2) = 3 give
  ln(5)/3, (ln(7) − 1)/2 and 2ln(3), where the numeric scan gave decimals.
  Each operation undone is shown (add 4, divide by 3, take ln), then the
  linear equation; 4^x = 2 is x = 1/2 and 27^(x − 1) = 9 is x = 5/3.
- **A logarithm of a power solves exactly**: ln(x²) = 4 is x = ±e²
  (was ≈ ±7.3891 from the numeric scan); ln(x³) = 6 is x = e².
- **The derivative keeps the input's letter**: "g'(t) where g(t) = t^2"
  is answered g'(t) = 2t, and "y'(x) where y = sin(x)" y'(x) = cos(x).
- **A root located numerically is written with ≈** (x·e^x = 1:
  x ≈ 0.5671), with = only when the number shown solves the equation
  exactly.
- **Square roots in derivatives read as roots**: arcsin′ is 1/√(1 − x²)
  (was 1/((-x^2 + 1)^(1/2))), √x′ is 1/(2√x).
- **A limit that does not exist says so in a sentence**:
  "lim (x→0) 1/x does not exist", not "lim (x→0) 1/x = Does not exist".
- The inequality steps write |2x − 1| − 5 for |2x − 1| < 5, not the
  engine's −5 + abs(−2x + 1).
- The square-root steps of x² = c are typeset.

### Tests

- The test list is kept in `docs/evaluations/2026-10/` and every case
  runs in `tests/octoberTestList.test.js`: each refusal must refuse, and
  every other case must give its checked answer. Case 21 (tips and error
  banners do not carry over to the next solve) was checked in the browser.

## [1.53.1] - 2026-10-22

### Fixed

- **Two wrong inequality answers.** "x^3 - 2 > 0" was answered "No
  solution": Algebrite writes the real root of x³ − 2 with i and (−1)^(1/3)
  in it, and every root containing i was dropped. Polynomial boundaries now
  come from the exact root finder (polynomialRoots). "ln(x) < 1" was
  answered x < 2.7183, including x ≤ 0 where ln(x) is undefined: the sign
  chart now splits at the edges of the domain (where a logarithm's or
  square root's argument is zero), giving 0 < x < e. The steps show ln,
  not Algebrite's log, which reads as base 10 here.
- **Partial fractions within the budget.** Rational integrals with a
  repeated or irreducible-quadratic factor went to Algebrite's integral()
  first, which ran past 60 s on (x + 1)/((x − 1)²(x² + 1)) (stopped at the
  10-second budget), 10.9 s on (2x + 3)/((x + 1)(x² + 4)) and over 15 s on
  x³/(x² + 1)². The app's own decomposition now runs first, and every
  one of these takes under a second: the denominator as typed is read
  exactly (no Algebrite factor() call), the log-derivative check stops on
  degrees alone, and completing the square with an irrational constant is
  exact: ∫ 1/(x³ + 1) dx has (1/√3)·arctan((2x − 1)/√3), not decimals.
  An improper fraction is divided first, as it is taught:
  (x³ + 2)/((x − 1)(x + 1)²) = 1 + (−x² + x + 3)/((x − 1)(x + 1)²) took 58 s
  and gave up; it is solved in under a second. Each result is verified by
  differentiation.

### Changed

- **One equation in two unknowns reads as a textbook writes it**:
  x² + y² = 25 gives x = ±√(25 − y²) (was x = -(-y^2+25)^(1/2) or
  x = (-y^2+25)^(1/2)); x³ + y³ = 1 gives x = ∛(1 − y³) alone (its two
  complex roots are dropped, with a step saying so); x⁴ + y² = 16 gives
  x = ±(16 − y²)^(1/4). Every root is substituted back at sample values.
- **A cancelled factor says where it was zero**: (x² − 1)/(x − 1) is
  "x + 1, for x ≠ 1", with a step explaining why.
- **Inequality endpoints are exact**, the decimal alongside: x² > 2 is
  x < −√2 or x > √2 (√2 ≈ 1.4142); e^x > 2 is x > ln(2) (≈ 0.6931);
  x² − x − 1 > 0 has (1 ± √5)/2. A root with no closed form stays a decimal,
  and the step says it was located numerically.
- The arithmetic note on odd roots of negatives ((−8)^(1/3)) is typeset.

## [1.53.0] - 2026-10-22

### Added

- **Auto-detect**, the first entry in the topic list and where a new
  visitor starts (a returning one keeps the topic used last). The input
  decides: d/dx, ∫ or lim → that calculus topic; an equation, inequality
  or system → Algebra; a leading factor / expand / simplify / solve →
  Algebra (Trigonometry for a trig expression); a trig function or ° →
  Trigonometry; "f(x) = …" or "y = …" → Functions; plain numbers,
  including "two plus one" and "20% of 50" → Arithmetic. An expression on
  its own ("x² + 3x") is simplified and factored, with the offer to
  differentiate, integrate or analyse it — never a guess. A notice above
  the steps says "Detected as Derivatives. Your input uses derivative
  notation. Not what you meant? Choose a topic above." History and exports
  file the problem under the detected topic, never "Auto-detect". The User
  Manual, FAQ and home page explain it.
- **Tips, mistakes, the example buttons and the history list are
  typeset**, as the steps and answers are. Every solver marks the formulas
  in its Key Insights and Common Mistakes, which render only what is marked
  (the step heuristics, tried first, left a formula plain in 75 of 276 tips
  and typeset half a phrase in others). The example cards show the maths as
  a textbook would, and clicking one puts the typed form in the box, beside
  the preview. Progress shows each problem and answer typeset (KaTeX loads
  after the list has drawn). The PDF typesets tips and mistakes too.

### Changed

- **"Try an example" runs from easiest to hardest**: arithmetic, a linear
  equation, a trig value, an inequality, a function, a system, a trig
  equation, then derivative, integral, limit and definite integral. A
  phone shows the first four.
- **Vite (the build tool) 8.2.2 → 8.2.4**, for high-severity advisories
  in its development server and its `launch-editor` dependency. The built
  site never ran either, so mastermath.app was not exposed; `npm audit`
  is now clean for dev dependencies too.
- **DOMPurify 3.4.16 → 3.4.17** (a dependency of jsPDF), for a critical
  advisory published on 22 October (GHSA-cg2g-xh64-v4q7 and two related).
  The app does not use jsPDF's HTML rendering, where DOMPurify runs, but
  the package ships, and CI's dependency audit failed on it.

### Fixed

- **Typed pi was set as the letters p·i** ("sin(pi/4)" on screen, and
  read "p i" by screen readers), wherever typed input is shown: the input
  preview, and the answer of an integral that repeats its integrand. It is
  π. "infinity", "theta" and "cbrt(…)" render as their symbols too, and a
  number times a letter or bracket shows as in a textbook (2x, not 2·x).
- **The input preview missed maths beside words and in plain
  expressions**: "derivative of x^3", "factor x^2-5x+6", "sin(pi/4)" and
  "2*x + 1" showed untypeset. A typed problem is now read as words around
  maths.
- **Screen readers**: the steps are an ordered list (a reader announces how
  many and moves step by step), as is the Progress history (each entry's
  topic and date belong to its problem). Example buttons are named by the
  typed problem. See docs/ACCESSIBILITY.md.
- **Screen readers announced some controls twice.** The graph controls and
  the Symbols buttons had an aria-label and a tooltip with the same text,
  which Chrome passes on as a description ("Zoom in, button, Zoom in");
  the tooltip is now their only name. The typeset example buttons exposed
  their maths after their name; it is hidden from assistive tech. The
  selected angle unit in Settings carried the description shown below it.
  An audit of every page and state (menus, dialogs, the topic list, the
  phone navigation) found nothing else, and the a11y spec now checks.
- **"x*y = 1" was answered "1", marked Solved**, and so were x + y = 1
  (1), x − y = 0 (0) and x/y = 2 (2): a y after an operator was read as the
  start of a definition "y = …". Each now solves for x (x = 1/y, x = −y + 1,
  x = y, x = 2y); one with no closed form is refused.
- **"y = 2y + 3" was read as a definition of y** and answered "2y + 3"
  (under Algebra and Functions); y on both sides makes it an equation, so
  it is now y = −3.
- **"two plus one" was refused on the page** ("Please enter a valid math
  problem") under every topic, although the solver has answered it since
  1.52.2: the input check looked for digits and operators before the
  number words were read. It now checks the same reading the solver and
  the preview use.

## [1.52.4] - 2026-10-22

From an outside review (8.5/10). Each claim was reproduced first; two did
not hold (a new visitor starts on Algebra, not Integrals — the app
remembers the last topic used; and Progress and the exports both read
"15 of 19 in history"), and the sweep around the rest found more.

### Fixed

- **Wrong answers for a constant that divides by zero**, marked Solved:
  "2/0" under Functions was "a constant function, equal to 2/0", under
  Limits "lim (x→0) 2/0 = ∞" (an approach point nobody typed); under
  Integrals and Derivatives it was "beyond this solver". It is now
  "Undefined — division by zero" (0/0: indeterminate) under every topic,
  "lim x→0 1/0" is undefined, and a plain number under Limits is evaluated
  rather than given an invented x → 0.
- **Antiderivatives combine like terms**: ∫(2 + 3) dx was "2x + 3x + C",
  ∫(x + 2x) dx "½x² + x² + C"; now 5x + C and 3/2·x² + C, with a "Combine
  like terms" step. ∫(x − x) dx is "C", not "0 + C".
- **"factor x^2-5x+6" under any topic but Algebra** was a parse error
  ("factor" is not a known function). factor / expand / simplify / solve
  now go to Algebra, with the "Solved as" notice, or to Trigonometry when
  the input has a trig function ("simplify tan(x)*cos(x)" is sin(x)).
- **The Cancel button was black on the dark card** while solving: outline
  buttons had no text colour of their own in dark mode. The `outline`
  variant now has one (every outline button), and the accessibility test
  audits the page mid-solve.
- **The preview and steps dropped brackets after ∫**: "∫ (x+1)/((x−1)²…)"
  showed as "∫ x+1)/((x−1)²…" (the first "(" and last ")" are not a pair).
  Quotation marks around a quoted input are no longer typeset into the
  formula.

### Changed

- **A bare polynomial under Algebra shows its factored form**:
  "x^2 - 5x + 6 = (x − 3)(x − 2)"; it was echoed back as already simplest.
- **The Privacy Policy lists everything kept in the browser**: theme, angle
  unit and decimal places, how solutions are shown, the last topic, the
  Symbols panel, a copy of sent feedback, and a temporary update marker.
  It had listed only the dark-mode preference.

## [1.52.3] - 2026-10-22

### Added

- **A notice when a problem is solved as a different topic.** Typing
  "derivative of x^3" with Algebra selected used to be explained only in
  the first step. The solution now opens with "Solved as Derivatives. Your
  input uses derivative notation. You had Algebra selected." and a "Switch
  topic to Derivatives" button, which changes the topic and keeps the
  answer. A notice rather than a toast: it stays beside the answer it
  explains and is read with the solution. Exports keep the "Solved as …"
  line.
- An angle on its own is converted: "90°" is "90° = π/2 rad (≈ 1.5708)",
  "22.5°" is π/8, "45° + 45°" adds first. It was a syntax error, then a bare
  1.5708.

### Fixed

- **Trig under Arithmetic ignored the angle setting**: sin(30) was −0.988
  (radians) where Trigonometry says 1/2, sin(30°) was a syntax error, and
  sin(π/6) lost its exact 1/2. A trig function or a degree sign under
  Arithmetic is now solved as Trigonometry (with the notice above);
  "sin(x)" goes there too, not to Algebra.
- With the angle unit on Radians, sin(30) answered −0.988 (correct) with
  "Remember: sin(30°) = 1/2" as its first tip, which read as a
  contradiction. A degree-looking angle (a multiple of 15) read as radians
  now leads with why: "Here sin(30) is 30 radians (about 1718.9°), not
  30° … For degrees, write sin(30°) or set the angle unit to Degrees."
- A limit with no approach point ("x^2 + 3x" under Limits) began "Could not
  read 'x^2 + 3x' as a math expression"; it now says the expression reads
  fine and the approach point is missing.

## [1.52.2] - 2026-10-22

Plain English, as the notation guide promises. Measured on 56 everyday
phrasings: 7 solved before, 56 after.

### Added

- **Spoken maths reads as notation** (`lib/plainEnglish.js`, the first step
  of every solve): "x squared", "x cubed", "x to the power of 3", "x to
  the 3rd power", "raised to the 4", "e to the x", `x**3`; "square root
  of x", "cube root of 27", "sine of x", "natural log of x", "log base 2
  of 8", "absolute value of (x − 3)"; "x over 2"; "equals", "is equal
  to", "is greater than", "is less than or equal to", "is at least";
  "negative 3", "20 percent of 50", "half of 10". **Numbers written as
  words** too: "two plus one", "two x plus five equals eleven",
  "twenty-one", "one hundred and five", "two point five", "one half plus
  one third", "three quarters of twelve", "approaches zero" (ordinals such
  as "second derivative" and "one-sided" keep their meaning). "of" takes one term
  (parentheses for more), and a power binds to its term: "ln of x
  squared" is ln(x²); "sin squared x" is sin²(x).
- **The input preview shows how the words were read**, before Solve:
  "x squared" previews as x², "sine of x" as sin(x).
- The notation guide gives plain-English examples for powers, roots,
  functions and inequalities, and says how "of" is read.

### Fixed

- **An unknown word was read as a constant on four paths and answered,
  marked Solved**: "the integral of x squared" gave ½·squared·x², "lim
  x→2 x apples" "Does not exist", "x apples > 2" "No solution". The limit,
  integral, inequality and system paths now refuse a word no engine knows,
  as the others already did.
- `x**3` showed the engine's raw error ("x** ? 3 Stop: syntax error");
  `x**2 - 4 = 0` was called "beyond what this solver can compute".

## [1.52.1] - 2026-10-22

Page speed, from an outside Lighthouse review (each finding reproduced
first; measured on a throttled phone and on desktop).

### Fixed

- **The Solver, Progress and Settings pages no longer download mathjs.**
  They imported the history functions from `api.js`, the solve router,
  which pulled mathjs (79 kB gzipped) onto the main thread although solving
  runs in the worker. The history store is its own module
  (`lib/problemHistory.js`). Solver page: 595 → 390 kB transferred;
  Progress and Settings: 345 → 140 kB.
- **The logo and tab icon were one 119 kB, 500 px PNG**, half of the home
  page's download. The UI shows `logo-192.png` (23 kB), the tab
  `favicon-32.png` (1.8 kB), iOS `apple-touch-icon.png`. Home page:
  222 → 131 kB.
- **The footer jumped as the Solver page loaded** (layout shift 0.176 on a
  throttled phone, 0.07 on desktop): the loading placeholder was short, so
  the footer painted mid-screen and was pushed away. The placeholder is a
  screen tall; the Solver page's shift is 0 and its main content appears
  in 2.2 s instead of 3.1 s on the throttled phone.

### Changed

- Hashed files under `/assets/` are served with
  `Cache-Control: public, max-age=31536000, immutable`. (Returning visitors
  were already served from the service worker's cache; this removes the
  revalidation requests and helps before the worker installs.)
- The build test walks the Solver, Progress and Settings chunks' static
  imports and fails if any reaches mathjs or Algebrite.

## [1.52.0] - 2026-10-22

October 2026 roadmap P2: the PDF export is typeset and includes the graph.

### Added

- **Typeset PDF export.** Export as PDF now produces the solution as it
  looks on screen: steps, answer, tips and mistakes typeset with KaTeX
  (± and x² as themselves, fractions stacked) and the graph as shown,
  always printed light, even from dark mode. Pages break between steps,
  never through one; every page carries the words as an invisible text
  layer, so the PDF can still be searched and copied from. The cubic
  example is 2 pages and about 550 kB. If the page capture fails (a
  blocked canvas), the export falls back to the plain-text PDF as before.
- The PDF's title names the topic the problem was solved as (an integral
  typed under Algebra is an "Integrals Problem").
- A smoke test that exports the PDF in light and dark mode, on desktop and
  phone, and checks its pages, page images, text layer and size.

### Changed

- New dependency **html2canvas-pro** 2.5.0 (MIT; the maintained fork of
  html2canvas), loaded only when a PDF is exported. Pinned: 2.5.1+
  requires Node 24.
- KaTeX rendering lives in `lib/mathRender.js`, shared by the page and the
  PDF; the graph's theme colours in `lib/graphPalette.js`. KaTeX and
  html2canvas-pro have their own lazy chunks; the chunks every solve loads
  are unchanged.
- The Privacy Policy lists KaTeX and html2canvas-pro among the libraries
  that run locally.

## [1.51.0] - 2026-10-22

October 2026 roadmap P1, finished: every solver typesets its steps.

### Changed

- **Systems, inequalities, trigonometry, trig equations, arithmetic and
  linear equations mark their math** with ⟦…⟧, as the calculus and algebra
  solvers have since 1.50.0. Elimination row operations
  ("R₂ ← R₂ − 2·R₁: …"), substitution and back-substitution, sign charts,
  compound and periodic inequalities, trig values and identities, the
  degree/radian notes, PEMDAS working, fraction sums and products all
  render as typeset math beside plain prose. Measured on 66 problems from
  these solvers and the rare integral paths: steps with math left in a
  plain-text run, 80 of 342 → 0; every marked run renders in KaTeX.
- **The rarer integral paths are typeset too:** the error function
  walkthrough, general partial fractions (repeated and irreducible
  quadratic factors), improper integrals with an endpoint singularity or an
  interior asymptote, and the principal-value note.
- The trigonometry radians note reads "Interpreting 1 as radians, which is
  1 × 180/π ≈ 57.2958°"; a sign chart's inequality shows ≤ / ≥.

### Fixed

- KaTeX rendering of `erf` (now an upright operator name), `√π`, `%` and
  `mod` inside typeset math; before, √π showed a stray root sign and a
  percent sign could end the formula.

## [1.50.0] - 2026-10-22

October 2026 roadmap P1, first increment: typeset every step.

### Added

- **Explicit math markers in step text.** Solvers wrap the math in a step
  in ⟦…⟧ (`mark()`, `src/lib/mathMarkers.js`), and the renderer typesets
  exactly what is marked. Steps that interleave words and math — "write
  the coefficients 1, (−6), 11, (−6); bring down 1", "Let u = 3x² (the
  inside), so the outer function is sin(u)" — used to render partly as
  KaTeX and partly as plain text, because the renderer had to guess where
  the math was. Unmarked text keeps the old heuristics; unbalanced or
  nested markers are dropped and the plain text goes to the heuristics.

### Changed

- **Converted solvers:** derivatives (every rule, the worked chain,
  product, quotient and logarithmic-differentiation steps, |x|, domains,
  evaluation at a point), implicit differentiation, limits (every named
  technique, the one-sided and numeric paths), integrals (rule labels,
  u-substitution, parts, trig substitution, partial fractions, power
  reduction, inverse-trig patterns, definite and improper integrals at
  ±∞), algebra (factoring, the discriminant and formula, the Rational
  Root Theorem and synthetic division, radical, exponential and log
  equations) and the Functions analysis. On 51 typical problems, steps
  with math left in a plain-text run went from 96 of 331 to 9; the 9 are
  in systems, inequalities, trigonometry and arithmetic, the next
  increment. Every marked run renders in KaTeX (860 checked).
- Markers never reach an answer, a tip, a common mistake, a warning, an
  export (Markdown, JSON, CSV, PDF) or the input box: `finalizeResult`,
  `downloadFile` and `pdfSafe` strip them, and `sanitizeInput` removes
  them from typed input.

## [1.49.1] - 2026-10-21

Fixes from the pre-release review; each reproduced first.

### Fixed

- **An answer goes away once it no longer matches the form.** Editing the
  problem or changing the topic left the previous steps and graph on
  screen, where they read as the answer to the new input (the card does
  not repeat the problem). They now clear as soon as the input or the
  topic differs from what was solved; whitespace-only edits keep them.
- **My Progress and the exports count the history the same way.** The
  card said "Total Problems: 1" while an export of the same history said
  "Total Problems: 2 (solved: 1)": one name for two numbers. The card is
  now "Problems Solved", with "of N in history" beneath it when the
  history also holds results that are not solves (an "Undefined" or
  "Diverges" result, or an older refusal); the Markdown and PDF exports
  print the same words from the same function (`historyTotalsText`).
- **Periodic inequalities are solved for every period.** sin(x) > 1/2
  listed the intervals between −50 and 50 as if they were the whole
  answer. A trigonometric inequality without breaks is now solved on one
  period (the period proved from the expression) and stated for every
  period: π/6 + 2πn < x < 5π/6 + 2πn. Endpoints are multiples of π only
  when Algebrite confirms them exactly, otherwise decimals marked ≈, and
  the answer is cross-checked across many periods. tan(x) > 1 (periodic
  with breaks) and a periodic part inside a compound inequality are
  refused instead of truncated.

## [1.49.0] - 2026-10-21

October 2026 roadmap: P1 implicit differentiation and P2 the 1^∞ limits,
plus three confidently-wrong answers found while sweeping the routing.

### Added

- **Implicit differentiation.** `x^2 + y^2 = 25` under Derivatives gives
  dy/dx = −x/y, worked as the textbook does it: each term differentiated
  with respect to x (every y-term picks up dy/dx by the chain rule, x·y
  terms get the product rule), the dy/dx terms collected, then divided.
  "find dy/dx if …", "differentiate implicitly: …" and "…, find dy/dx"
  route here from any topic instead of being refused as differential
  equations; `xy` is read as x·y. Verified before it is shown: points on
  the curve are located numerically and the slope measured along the
  curve must match the formula. "at (3, 4)" (or "at x = 3, y = 4") gives
  the exact slope there; a point off the curve, a vertical tangent and a
  singular point are each answered as undefined, with the reason. New
  module `implicitDerivativeSolver.js`.
- **The 1^∞ limits by a named technique.** (1 + a/x)^(bx), (x/(x + 1))^x
  and (1 + ax)^(b/x) at 0 are worked by logarithms: ln L = lim E·ln(1 + u),
  the standard limit ln(1 + u)/u → 1 leaves ln L = lim E·u, so L = e^(ab).
  (1 + 1/x)^x used to be "the values settle toward e" from sampling. Tips
  and mistakes for this method (1^∞ is not 1; undo the logarithm).

### Fixed

- **y = x² and f(x) = x³ under Derivatives are differentiated.** Both went
  to Algebra and came back "already in simplest form", marked Solved;
  x·y = 1 came back as 1.
- **An inequality in two variables is refused**, never answered "No
  solution". x + y > 2 and x² + y² ≤ 25 describe regions of the plane;
  the sign chart in x read y as a constant and found nothing.

## [1.48.0] - 2026-10-21

Sixth outside review (two rounds), first batch; each item reproduced first.

### Fixed

- **A differential equation is refused, never "solved".** y'' + y = 0 came
  back as 0 with "Problem solved!": the algebra path dropped the primed
  terms. Any primed variable (y', y'') or dy/dx now gets an honest
  unsupported result that says what the input is and what the solver does
  instead. f'(x) notation is untouched.
- **Matrices get a message that says so.** "determinant of [[1,2],[3,4]]"
  reported that "determinantof is not a known function".
- **The last error toast is cleared when a new solve starts.** Error and
  warning toasts stay until dismissed; a red "Couldn't read that input"
  used to sit beside the next "Problem solved!".
- **↑ recalls each past problem once.** A recalled problem left the caret
  at its end, which blocked the next ↑ (every other press did nothing, so
  each entry appeared twice). Stepping back past the newest entry keeps
  the topic.
- **∫(2x + 1) dx is x² + x + C**, not x·(x + 1) + C: a polynomial
  integrand keeps its expanded antiderivative.
- **log₂(x) is shown as log_2(x)** wherever the parser's log(x)/log(2)
  form reached a step, and typesets as a log with a subscript.
- **∫1/(x² − 1) dx shows the partial-fraction working** (factor, the
  cover-up constants, the logs) instead of a one-line table formula. A
  rational function over a factorable denominator of degree 2 or more
  takes that path before the engine's direct answer.
- **Step-through controls are 44 px targets** (Show all, Step through,
  Reveal all were 20–32 px).
- **The footer wraps cleanly**: two rows and no "|" separators, which
  ended up orphaned on a line of their own between 640 and 700 px wide.

### Changed

- **Four example cards on a phone**, the rest behind "Show all 11
  examples"; desktops show all eleven as before.

## [1.47.1] - 2026-10-21

### Changed

- **The notation hint is a "Notation guide" button**, next to the character
  count under the problem box, that opens a short reference (powers, roots,
  fractions, functions, equations, inequalities, derivatives, integrals,
  limits, constants) with a link to the full section in the manual. The
  1.47.0 spelled-out line under the box was a strip of notation to scan
  past on every visit. The dialog follows the app's confirm dialog: focus
  moves in and back, Escape and the backdrop close it, Tab stays inside.

## [1.47.0] - 2026-10-21

Fifth outside review: the solver-page items, each reproduced first.

### Added

- **Step-through is the default for a new visitor.** The app teaches the
  method, so the first thing a new user sees is the working unfolding one
  step at a time, with the answer, tips and mistakes held back until the
  last step; Show all is one tap away and the choice is remembered.
- **A standing notation hint** under the problem box (x^2, sqrt(x) or √,
  ∫_0^1 x^2 dx, d/dx(…), lim x->0 (…), or plain English), with a link to
  the manual's "Enter Your Problem" section. The placeholder's examples
  vanished at the first keystroke.
- **A nudge for a bare expression.** "x^2 + 3x" under Algebra or Arithmetic
  came back as itself. The result now carries "This looks like an
  expression rather than an equation…" with Differentiate it / Integrate
  it / Analyse it as a function buttons that re-solve under that topic.

### Changed

- **The solver opens on a topic**: the last one used, else Algebra, instead
  of an empty form with a greyed-out Solve button. When Solve is disabled
  for an empty box, a line under it says so.

### Fixed

- **A validation error clears the previous answer and graph**, which used
  to stay on screen under the error looking current.
- **The topic list closes on a tap outside it.** It closed only when the
  trigger lost focus, and a tap on blank page does not move focus on a
  touch screen, so the list stayed open until Escape.

## [1.46.0] - 2026-10-21

### Added

- **The Symbols strip is grouped, and has the basic operators.** Four
  groups — Basic (+ − × ÷ = ( ) a/b x² xⁿ √ π), Algebra (= ≤ ≥ |x| and a ;
  for systems), Calculus (∫ ∫ₐᵇ d/dx lim ∞ eˣ ln) and Functions (sin … cot,
  the inverse trig functions, ln, log, π) — instead of one strip of
  everything, which was too long on a phone. The topic picks the starting
  group (Integrals opens on Calculus, Trigonometry on Functions); a group
  chosen by hand holds until the topic changes, and every group stays
  reachable because the solver routes by what is typed, not by the topic.
- **A Clear button** under the problem box, shown when there is text:
  empties the box, keeps the topic, and puts the caret back. The ↑ history
  recall brings a solved problem back.

## [1.45.1] - 2026-10-21

### Fixed

- **"Graph View" on the empty graph card was black in dark mode.** The
  1.44.0 fix covered the card with a graph, not the placeholder card. Card
  titles now carry their own text colour (gray-900 / dark gray-100) in the
  shared component, so no card can inherit black again; the placeholder's
  header border and icon circle get dark-mode colours too. The
  accessibility smoke test now measures every heading against its nearest
  solid background (axe reports text over a gradient as "incomplete", not
  as a violation, which is how this shipped twice).
- **The live preview typesets a typed limit.** `lim x->0 (sin(x)/x)` showed
  as "limx−>0(sin(x)/x)": the converter knew the solver's `lim (x→0)` form
  but not the typed `->` arrow or the bare `lim x->0`. Both now convert
  (so does `x->2` in "… as x->2").

## [1.45.0] - 2026-10-21

### Added

- **A Symbols strip and a live preview on the solver.** The Symbols button
  above the problem box opens a strip of one-tap symbols (x², xⁿ, √, a/b,
  π, ×, parentheses, |x|, ≤, ≥, ∫, ∫ with bounds, d/dx, lim, sin, cos, tan,
  ln, log, eˣ) that insert at the caret and leave it where the next thing
  goes (inside the root, on the lower bound). The strip stays open or
  closed as it was left. Under the box, a preview typesets what was typed
  as it is typed, so a ^2 shows raised and a √( shows a radical
  (`src/lib/symbolInsert.js`, `SymbolStrip.jsx`; every entry is checked
  against the parser in the unit suite).

## [1.44.1] - 2026-10-21

### Fixed

- **Graph controls and the navigation toggle were black in dark mode.** The
  pan, zoom, height, fit and reset buttons and the header's menu arrow draw
  their icons in the inherited text colour, and nothing set one, so on the
  dark card they were browser-default black (1.4:1). The Button's `ghost`
  variant now carries gray-700 / dark gray-200, and so does the sidebar
  trigger. The accessibility smoke test now measures icon-stroke contrast
  on every icon-only button in both themes (axe covers text only).

## [1.44.0] - 2026-10-21

Fourth outside review.

### Added

- **Trigonometric substitution.** ∫√(a² − b²x²) dx is worked the way a
  textbook does it (`trigSubstitutionSolver.js`): x = (a/b)·sin θ, dx, the
  root as a·cos θ, ∫cos²θ by the half-angle identity, back to x with the
  right triangle. Algebrite's answer for ∫√(1 − x²) dx was correct but came
  as 1/2·x·(−x²+1)^(1/2) labelled "u-substitution" with no working. Tips and
  mistakes for the method; the result is still differentiated back.
- **A "Page not found" page** for unknown URLs, with links home and to the
  solver, instead of a silent redirect to the home page.

### Changed

- **The graph heads the results column on a desktop.** It sat under the
  tall input card, below the fold on a 900 px screen; it now sits beside
  the input, above the steps. Phones keep the order input → graph → steps.
- **Footer links are 44 px tall on phones** (24 px from 1.43.0 was the WCAG
  minimum; 44 px is the usual touch guideline), and wrap in a row.

### Fixed

- **Roots are written as roots.** (…)^(1/2) and sqrt(…) in an answer are
  shown as √(…), and Algebrite's −x² + 1 inside a root as 1 − x².
- **Axis ticks are round and evenly spaced.** The fitted y-window ended on
  raw sample values, so the chart labelled ticks −9.6, −5.6, −1.6, 2.4,
  4.4. Ticks are now chosen from steps of 1, 2, 2.5 or 5 (`niceTicks`); the
  y-axes widen to round ends and the x-axis keeps its window with round
  ticks inside it.
- **Dark mode on the graph card.** The f(x) curve's gradient was the
  light-theme blue/indigo (2.3:1 on the dark card); it now uses the lighter
  stops (about 5:1). The card's title was pure black on the dark card
  (1.2:1); it is now light.

## [1.43.0] - 2026-10-21

Third outside review, every claim reproduced before it was fixed.

### Fixed

- **Functions: "periodic" is now proved, not guessed.** sin(x²)·eˣ was called
  periodic because it contains a sin. Periodicity is read off the parse tree
  (`structuralPeriod`: trig functions of linear arguments, commensurately
  combined, under any outer function); anything else is not called periodic.
  The listed intercepts and extrema are now the ones nearest the origin, not
  the first six from x = −10 (a cluster of ±0.0001 values).
- **Functions: the domain is no longer confused with the ±10 window.** When
  the structure proves the function is defined everywhere (polynomials, sin,
  cos, eˣ, |…|, odd roots and their combinations) the step says so and why;
  otherwise it says "no restrictions found" for the window that was scanned,
  rather than "all real numbers (… in the analyzed window)".
- **Graphs: a curve that explodes at the edge of its window is shrunk to a
  readable one.** sin(x²)·eˣ opened on ±13 with a y-axis to ±124 000; the
  viewer now tames such a window (`tameWindow`: shrink about the centre until
  the largest |y| is within 40× the median, only when the blow-up is at an
  edge). Curves with poles keep their window.
- **Derivative steps with several math clauses are typeset.** "Let u = sin(x²)
  and w = eˣ" and "Then u′ = 2x·cos(x²) and w′ = eˣ" were plain text because
  they contain words; the segmenter now splits prose at connector words and
  typesets each clause that is math.
- **Cubic tips are about cubics.** An equation solved by the Rational Root
  Theorem and synthetic division gets tips and mistakes about that method,
  not the quadratic set.
- **ln(sin x) is a chain rule.** A function of a function (ln(sin x),
  √(cos x)) was filed under the inner function's rule ("Trig rule") with no
  chain-rule working. It is now classified and worked as a chain rule, and
  cos/sin and sin/cos of the same argument are written cot and tan after a
  numeric check: d/dx ln(sin x) = cot x, d/dx ln(cos x) = −tan x.
- **A trig identity excludes where it is undefined.** tan(x) = sin(x)/cos(x)
  answered "all real numbers"; tan, sec, cot, csc and divisions by sin or cos
  of linear arguments now exclude their poles (x = π/2 + nπ), read off the
  structure. The opening step no longer says an identity was "solved
  numerically".
- **LaTeX input gets a useful message.** `\int x^2 dx` reported that "intx"
  is not a known function (the backslash and a space were lost); any
  `\command` now says LaTeX is not supported and shows what to type instead.
- **Footer links meet the 24 px tap-target minimum** (WCAG 2.2) on every
  screen size.

## [1.42.0] - 2026-10-21

### Added

- **A System theme.** Settings → Appearance now offers System, Light and
  Dark. System follows the device's light or dark setting and switches live
  when it does; Light and Dark are fixed. New visitors start on System. The
  header's sun/moon button still toggles, as an explicit choice. Anyone who
  had chosen a theme keeps it: the old `darkMode` setting is migrated once
  (`src/lib/theme.js`, with unit tests).

### Fixed

- **No more light flash on load for dark-mode users.** The theme class was
  applied only after the app mounted. The inline boot script now resolves
  the stored preference (or the system setting) before first paint; the
  script's hash in the Content Security Policy is updated to match.
- **A definite integral's bound labels no longer print over the x-axis
  numbers.** They were Recharts' own "bottom" labels, placed in the tick
  strip, so "0" and "1" sat on the ticks "0" and "1". The bounds now go
  through the in-plot label layer, as "a = 0" and "b = 1" heading the
  shaded column at the top of the plot. In-plot labels that would overlap
  (the two bounds on a phone) now stack on a second line instead of the
  second one being dropped.

## [1.41.1] - 2026-10-21

### Changed

- **Landing page.** The hero subtitle no longer ends "— not by AI" (the
  feature card still says it, once). The audience line reads "For students
  and teachers, from algebra to Calculus II, who want a solver that shows
  the method." The worked example gives the equation its own card header,
  large and in the brand colour, separates the steps with dividers and more
  space, shows the maths with superscripts and a proper minus sign (styled
  Unicode — the page still loads no solver library), and has a roomier card
  and a larger "Try this one in the solver" button with more space around it.
- **After a solve on a phone, the page lands on the graph** when one was
  drawn, since it sits above the solution and used to be skipped; keyboard
  focus still goes to the solution so a screen reader announces it. Without
  a graph, or on a desktop where the solution is beside the input, nothing
  changes.

## [1.41.0] - 2026-10-20

The October student review's top five, and the slow quintic.

### Added

- **Cubics and higher are worked, not announced.** `x³ − 6x² + 11x − 6 = 0`
  said "Solve for x by finding the roots". It now lists the Rational Root
  Theorem candidates (p over the constant term's divisors, q over the
  leading coefficient's), tests them by exact substitution, divides
  synthetically by each root found with every multiply-and-add shown, and
  solves the quadratic that remains by the existing factoring or formula
  steps — `x³ = 8` ends with `x = -1 ± i√3` exactly. A common factor of x
  is pulled out first. What has no rational root is handed to the exact
  root finder with the reason stated (`factorByRationalRoots` in
  `polynomialRoots.js`, `solveByRationalRoots` in `algebraSolver.js`).
- **A worked example on the landing page**, the solver's own output for
  `x² − 5x + 6 = 0` (a test keeps it identical), with a button that opens
  the solver with that problem filled in; and a line saying who the app is
  for. The "not AI" disclaimer appears twice (the hero line and the feature
  card's heading) rather than five times.
- **Drag to pan the graph** with a mouse or a finger. A horizontal drag
  slides the window; a mouse drag slides vertically too; on touch the
  vertical direction is left to the page, so the graph never traps a
  scroll. The buttons remain.
- **The user manual and FAQ cover what the app does**: systems, inequalities,
  radical, absolute-value, exponential and logarithmic equations, definite
  and improper integrals, cubics, function ranges, Settings (angle unit,
  decimal places), the 10-second limit and Cancel, the base-10 reading of
  `log`, and the graph controls. The manual gains a "What you can enter"
  section with examples for every topic.

### Fixed

- **An irreducible quintic took three seconds.** Algebrite's `roots()`
  ground for ~2.8 s on `x⁵ − x + 1` before throwing "not factorable"; the
  Rational Root Theorem path above now establishes that no rational root
  exists in exact arithmetic and goes straight to the exact finder — 9 ms.
- **Exploding functions opened unreadable.** The derivative and integral
  graphs of `eˣ` had nothing to frame, fell back to ±10, and drew a flat
  line with a spike to 22 000. A graph with no marked features now opens on
  the widest window in which the curve's largest value is within 25× its
  typical value (`growthWindow`): `eˣ` opens on ±3, `2ˣ` on ±4, a bounded
  or polynomial curve keeps ±10.
- **The graph tooltip ran off the chart on a phone.** It named the dashed
  curve by its whole expression; it now says `f'(x)` or `F(x)` (the legend
  carries the expression) and is capped at 70 % of the viewport width.
- **The header scrolls away on a phone.** It is now sticky at phone widths,
  under the open sidebar's overlay, so the menu and theme toggle stay
  reachable while a long solution scrolls; static on wider screens.

## [1.40.5] - 2026-10-13

### Fixed

- **Screen readers no longer hear the logo twice.** The logo image inside
  the sidebar and header home links had its own alt text, so a reader said
  "MasterMath Logo MasterMath by sparkinCreations…"; the image is now
  decorative and the link text alone names it. Step numbers in a solution
  were a bare "1" to a reader; they are now "Step 1". Both found by a walk
  of a full solve through the accessibility tree, recorded with a VoiceOver
  listening script in `docs/ACCESSIBILITY.md`.

## [1.40.4] - 2026-10-13

### Changed

- **The in-thread fallback says so.** If the background solver cannot start
  (a browser without Web Workers, or a worker that fails to load), solving
  still works on the page itself — but the 10-second time limit and Cancel
  cannot apply there, because a synchronous solve cannot be interrupted.
  That degradation was silent; every result solved that way now carries a
  warning saying the limit and Cancel are unavailable and a very hard
  problem may make the page unresponsive. Raised by three outside reviews.

## [1.40.3] - 2026-10-13

### Fixed

- **The accessibility audit could run mid-animation.** The solution card
  and its steps fade in over half a second; on a fast run axe sometimes
  measured the half-transparent text (2.1:1) and failed a page that passes
  once settled — about one run in twelve. The audit now waits for every
  animation to finish and every faded element to reach full opacity before
  measuring. A transition is not presented text, so this was a test defect,
  not a contrast defect; reported by an outside review of v1.40.2.
- The build's "`__dirname` is unsupported by the native config loader"
  warning: `vite.config.js` uses `import.meta.dirname`.

## [1.40.2] - 2026-10-12

Housekeeping: accessibility verification, documentation consolidation, and
repository tidying.

### Added

- **Accessibility audit on every push.** `e2e/a11y.spec.js` runs axe-core
  (WCAG 2.0/2.1 A and AA rules) on all nine pages in light and dark mode,
  and on the Solver showing a validation error and a solution with a graph;
  any violation fails the build. Keyboard operation, focus visibility and
  reflow at 320 px were checked by hand; `docs/ACCESSIBILITY.md` records
  what was tested, the results, and what remains unverified.
- A polite live region announces "Calculating the solution…" to screen
  readers while a solve runs (the button's label change alone is not
  announced).

### Fixed

- The validation error text was 4.36:1 against its panel at 14 px, under
  the AA minimum of 4.5:1 — the only violation axe found. Now 5.88:1.

### Changed

- One file tree instead of three: `docs/FILE_STRUCTURE.md` is gone and the
  README shows directories only; the architecture, invariants and process
  live in `CLAUDE.md`, rewritten to a third of its length. The React guide
  is dated to the version it describes.
- Removed three unused files from `public/`; Playwright output is ignored.

## [1.40.1] - 2026-10-12

### Fixed

- **A numerically located root was printed as if exact.** The roots of
  `x(x − 1)(x − 2)⋯(x − 20) + x = 0` near 1…20 are not 1…20 (substituting
  20 gives 20, not 0; the root is 20 − 7×10⁻¹²), yet the answer read
  `x = 20`. Every root the exact finder locates is now tested, in exact
  arithmetic, against the simplest rational near it: a root that is exactly
  that number is shown with `=` (`x = 0`, `x = 1/3`, `x = 2 (multiplicity
  3)`); any other is shown with `≈`, and a step says what the displayed
  number actually gives ("substituting x = 1 gives 1, not 0"). Found by
  an outside review of v1.40.0.
- The same rule applies to complex roots: `x⁴ = 16` keeps `x = ±2i`
  (tested exactly as a Gaussian rational), while the rounded
  `−1 ± 1.7321i` of `x³ = 8` is shown with `≈`.
- A polynomial with double roots at −17/10 and 3/10 now reports them as
  those exact fractions with their multiplicity, rather than as decimals
  from the numeric scan.

## [1.40.0] - 2026-10-12

### Added

- **A time budget, and a Cancel button.** The solver now runs in a Web
  Worker, so the page never freezes while a problem is being worked on, and
  a solve that passes ten seconds is stopped — the worker is terminated and
  the answer is an honest "Stopped after 10 seconds", never a late or
  partial one. Cancel ends a solve the same way at once. `x^41 − x = 1`
  used to lock the whole page for ten seconds. Settings travel with each
  request (a worker cannot read the page's storage), and if the worker
  cannot start the solve falls back to the page with the fault logged.
- Terminating the worker also discards Algebrite's state, so a symbolic
  call that threw can no longer poison every call after it.

- **Polynomial equations up to degree 100 are solved in full.** The exact
  root finder's limit was 40, a guess; measured, ordinary polynomials of
  degree 100 take well under a tenth of a second, so the limit is now 100
  (the slow family, Wilkinson-type polynomials with dozens of real roots,
  is what the time budget is for). `x⁴¹ − x = 1` now answers with its one
  real root and the count of complex ones in about 50 ms.

### Changed

- **Polynomial equations above degree 12 no longer go through Algebrite.**
  Its exact forms stop being readable well below that (`x⁵⁰ = 2` came back
  as `2^(1/50)·cos(π/50)…` and was evaluated numerically anyway), and a
  dense polynomial made it grind for seconds before failing. They go
  straight to the exact root finder; past a handful of complex roots the
  real ones are listed and the rest counted, as before.
- The worker is its own build with the same chunking as the page, so a
  solve still downloads only the solver it needs. mathjs and Algebrite now
  exist in both builds; online users download no more than before (the
  page's Algebrite copy is fetched only in the fallback), but the offline
  precache grows by about 700 kB uncompressed.

## [1.39.2] - 2026-10-12

Fixes from a third outside review.

### Fixed

- **High-degree polynomials could still get a partial root list.** The
  completeness check read the degree by scanning coefficients up to x²⁰ and,
  past that, trusted Algebrite: `x(x − 1)(x − 2)⋯(x − 20) + x = 0` answered
  `x = 0` alone. Polynomials are now read exactly from the parse tree, with
  no cap that silently passes, and their roots come from a new solver that
  cannot miss one: Sturm's theorem counts the real roots exactly, a
  square-free factorisation gives exact multiplicities, and each root is
  located by exact bisection. Non-real roots are listed only when they
  verify; otherwise the answer gives their count. That equation now lists
  all 21 roots. Above degree 40 a list is given only when it provably
  accounts for every root (`x¹⁰⁰ = 1`); otherwise the answer is an honest
  refusal, never a partial list.
- **`lim sin(x)/x as x approaches 0` said "Does not exist."** The "f(x) as
  x approaches a" phrasing kept the leading `lim`, which was read as a
  variable multiplying the function. It now reads like `lim x->0 sin(x)/x`
  (= 1); a shape the parser still cannot separate gets a format hint
  instead of an answer.
- **"12 34" was 1234 outside Arithmetic.** Two numbers separated only by a
  space were refused under Arithmetic but silently joined under every other
  topic (Algebra answered `1234`, Derivatives `f'(x) = 0`). The question
  "did you mean 12*34 or 1234?" is now asked under every topic, with the
  numbers that were typed. Found by the expanded evaluation corpus.
- The README's privacy wording ("no data sent to servers") now names the
  one exception, a Feedback message you choose to submit.

### Changed

- **Deploys are gated on the unit suite.** Netlify's build runs `npm test`
  before `npm run build`, so a failing test keeps the previous deploy live.
- **The evaluation corpus grades 277 problems, up from 139,** at 47 sample
  points instead of 7: the September 2026 corpus (149 problems) is read
  alongside July's, including its systems, inequalities (compared as
  interval sets), trig equations (the solutions on one period, as sets),
  angle-unit and topic annotations, and adversarial input that must be
  refused.

## [1.39.1] - 2026-10-12

Fixes from an outside review of v1.39.0.

### Fixed

- **A non-linear equation could be solved as linear.** The new linear
  walkthrough decided linearity by agreement with a line at six fixed
  points, and `x(x − 1)(x − 2)(x + 3)(7x − 1)(3x − 5) + x = 0` — which
  vanishes at exactly those points — was "distributed" to `0 + x = 0` and
  answered `x = 0`. Linearity is now proved: the parse tree bounds each
  side's degree d, and agreement with a·x + c at d + 1 points in exact
  arithmetic means the two are identical. `(x + 1)² − x² = 7` is still
  recognised as linear.
- **High-degree polynomials no longer get a partial list of roots.**
  Behind the linear check, Algebrite factored the `x` out of that sextic,
  gave up on the quintic left over without saying so, and answered `[0]`;
  the zero-crossing scan that might have caught it missed two roots lying
  close to others. The listed roots are now counted with their
  multiplicities against the degree, and a shortfall — or an Algebrite
  "not factorable" error, as for `x⁵ − x + 1` — sends the polynomial to a
  numeric solver that finds all n roots (Durand–Kerner, real roots polished
  by Newton's method and checked by substitution). The sextic now has all
  six real roots; `x⁵ − x + 1 = 0` lists its five.
- The Privacy Policy summary said all data stays on the device with no data
  sharing; it now names the one exception, feedback you choose to submit.
- README badge showed Vite 5.4.5 (the app uses Vite 8); a development-only
  `source-map-js` advisory is patched.

### Changed

- A polynomial equation already of the form `… = 0` no longer shows a
  redundant "Rewrite as an equation set to zero: (…) − (0) = 0" in the
  numeric-roots path either.

## [1.39.0] - 2026-10-12

Security hardening from an outside review of v1.38.1, and the removal of
mathsteps, which that hardening required.

### Added

- **Security headers.** Every response now carries a Content-Security-Policy
  (scripts only from the app itself, no `eval`, the inline boot watchdog
  allowed by its hash, framing denied, network requests limited to the app
  and the Feedback form's endpoint), plus `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `X-Frame-Options: DENY` and `Permissions-Policy`. They
  live in `public/_headers`; `vite preview` serves the same file, and the
  browser smoke test now fails on any CSP violation.
- **Linear equations worked like a textbook, in exact fractions.** Clear the
  fractions by the least common denominator, or distribute and then combine
  like terms (as separate steps), collect the variable, move the constant,
  divide: `(x+1)/2 = (x−3)/4` starts with "Multiply both sides by 4",
  `4 − 3(2x + 1) = 10` ends with `x = 9/(−6) = −3/2`.
- **Quadratics that factor are factored.** A monic integer quadratic shows
  the sum-product search and the zero-product property (`x² + 2x − 15 = 0`);
  `x² − 3x = 0` factors out the common x. Others keep the discriminant and
  the quadratic formula.
- `npm audit` of shipped dependencies runs in CI.

### Changed

- **mathsteps removed.** It was unmaintained, had been confidently wrong
  once, and carried its own mathjs 3.11 and typed-function 0.10 — versions
  with critical and high advisories — which build code with `new Function`
  and so cannot run under the new CSP. Across the 378 problems of the
  evaluation corpora every answer is mathematically unchanged; the steps it
  produced are replaced by the walkthroughs above, and the app no longer
  ships a second, older copy of mathjs.
- **"Simplify" expands a polynomial** and shows the multiplying out, then
  the combining: `2(x + 3) + 4x` → `2x + 6 + 4x` → `6x + 6` (was `6(x + 1)`).
- Algebrite's `1/2*x` is shown as `x/2` in simplified answers
  (`(2x² − 8)/(4x)` → `x/2 − 2/x`; mathsteps wrote the ambiguous `1 / 2x`).
- An equation already of the form `… = 0` no longer shows the redundant
  "Rewrite as an equation set to zero: (…) − (0) = 0".
- Privacy Policy, FAQ and Home no longer list mathsteps.
- `otherSolvers.js` (limits *and* trigonometry, 1,900 lines) is split into
  `limitsSolver.js` and `trigonometrySolver.js`, each its own lazy chunk. No
  behaviour change: all 378 corpus problems give identical output.
- Helpers that had been copied between solvers now live once in
  `solverUtils.js`: `splitTopLevel` (three copies), `stripOuterParens`,
  `gcd` (three copies, one wrong for negative numbers) and the Algebrite
  `runAlgebrite` wrapper (two copies).

### Fixed

- **Partial fractions with a factored numerator.** `∫(x + 1)(x + 2)/((x − 1)(x − 2)(x − 3)) dx`
  was refused while the same integral with the numerator multiplied out
  solved: the numerator was read with a regex that stripped a "(" and ")"
  from the two ends even when they did not belong together, leaving
  `x+1)*(x+2`. Found by an audit of duplicated helpers; every such strip now
  goes through one `stripOuterParens` that checks the brackets pair.
- **Input errors are announced to screen readers.** The "Please enter a
  valid math problem" message is a live `role="alert"` region, and the
  problem field is marked `aria-invalid` and points at it with
  `aria-describedby`.
- jsPDF's DOMPurify and fflate updated past their published advisories;
  `npm audit --omit=dev` reports no vulnerabilities.

## [1.38.1] - 2026-09-15

Consistency fixes from re-testing v1.38.0 on the live site, plus the same
classes of problem found by a sweep of 54 inputs across every topic.

### Fixed

- **One formatter for every integral step.** The substitution and by-parts
  walkthroughs printed Algebrite's raw `log(u)` and `exp(x)` while the
  answer said `ln|…|` and the derivative solver said `e^x`. Every integral
  step and answer now goes through the same formatter: `ln|·|`, `e^x`,
  `e^(−x²)`.
- **Bars dropped where the step said they were not needed.** `∫x/(x²+1) dx`
  explained that `x² + 1 > 0` and then answered `½ln|x²+1| + C`; the answer
  and the graph legend now read `½ln(x²+1) + C`. Arguments that can be
  negative keep their bars.
- **Divergence is stated with its sign.** "F grows without bound" was
  wrong in direction for `ln|x| → −∞`. Endpoint, interior and infinite-bound
  divergence now say which infinity each one-sided limit runs to, with the
  samples shown, and conclude from the one-sided pieces not both
  converging. For an odd integrand on a symmetric interval (`∫₋₁¹ 1/x dx`)
  the Cauchy principal value is named as 0 and distinguished from the value
  of the improper integral, which does not exist.
- **Equation and arithmetic guidance follow the method.** Absolute-value,
  radical, logarithmic, exponential, quadratic, rational and linear
  equations each get their own tips and mistakes instead of "combine like
  terms"; negative exponents, factorials, percents and roots get theirs
  instead of PEMDAS. `7!` now shows the product `7 × 6 × … × 1`.
- **The internal common-log rewrite stayed off the screen.** `d/dx log(x)`
  displayed `f(x) = (log(x)/log(10))` and called it the power rule; it now
  shows `log(x)` and names the base-10 logarithmic rule.
- Partial-fraction integrals got power-rule tips; a divergent integral's
  graph said "signed area NaN"; a table antiderivative listed the same
  mistake twice; limits that diverge to opposite infinities, or are sampled
  toward infinity, got the generic limit tips. All fixed.

## [1.38.0] - 2026-09-15

The second teaching-quality review, all three batches: the places where
the displayed reasoning was invalid or mislabeled, the templates that were
missing, and the coherence and polish items.

### Added

- **Absolute-value equations.** `|2x − 3| = 5` used to fall to the numeric
  root scan and explain itself as "search for where the expression crosses
  zero". It is now solved by the rule: isolate the absolute value if
  needed, then `|g| = c` means `g = c` or `g = −c` (no real solution when
  `c < 0`, one case when `c = 0`), each case solved by hand in exact
  arithmetic for a linear inside (`x = −7/3`) or by the exact-roots path
  otherwise, every candidate substituted into the original.
- **Logarithmic differentiation is derived in full.** `d/dx x^x` named the
  method and jumped to the answer. It now takes ln of both sides, brings
  the exponent down, differentiates implicitly (`y′/y`), differentiates the
  product on the right, multiplies back by y, and substitutes — and the
  answer keeps the factored form the derivation reaches,
  `x^x·(1 + ln x)`. Works for any `u(x)^v(x)`, stating the domain `u > 0`.
- **Negative exponents are taught as reciprocals.** `2^−3` said
  `2 ^ (−3) = 1/8`; the step now reads
  `a^(−n) = 1/a^n (the base cannot be 0): 2^(−3) = 1/2^3 = 1/8`.
- **Every solved equation ends with a substitution check** showing both
  sides evaluated at each solution.
- **Dependent and inconsistent systems are shown, not described.** A
  dependent 2×2 system shows the proportionality ("equation 2 is 2 ×
  equation 1"), then parameterises the line: `(x, y) = (2 − t, t)`, t any
  real number. An inconsistent one shows the elimination and the
  contradiction it leaves: `0 = 1`.
- **Range for recognised function families.** Lines, quadratics (via the
  vertex), `a√(…)+k`, `a|…|+k`, `a/(…)+k`, `a·bˣ+k`, `ln(…)+k`, and
  `a·sin/cos(…)+k` get a range line with the reason (`f(x) = √(x−2)`:
  `y ≥ 0`). Anything outside those families gets no range at all — it is
  never read off the visible window.
- **Ambiguous division is flagged.** `8/2(2+2)`, `6/2x` and `1/2pi` still
  solve left to right, and now carry a warning naming both readings:
  "(8/2)·(2+2) = 16. If you meant 8/(2·(2+2)) = 1, write the grouping
  explicitly." Explicit groupings get no warning.
- **The cosine standard limit is derived.** `(1 − cos x)/x²` now goes
  through the half-angle identity to `(1/2)·[sin(u/2)/(u/2)]²` and the
  sine limit, rather than citing `→ 1/2` as known; the scaled case
  `(1 − cos 3x)/x² = 9/2` keeps its substitution step.

- **A `diverges` status.** A divergent improper integral used to carry
  `unsupported`, so a correct divergence argument sat under the heading
  "Beyond this solver". It now has its own status and heading, "Diverges",
  and is kept in the Progress history like any other answer about the
  maths. Applies to endpoint, interior, and infinite-bound divergence.
- **Method templates for inverse-trig and logarithmic-derivative
  integrals.** `∫1/(1+x²) dx` and `∫1/√(1−x²) dx` are recognised from the
  integrand's shape and taught as the derivatives of arctan and arcsin read
  backwards, with the constant factored out and `u = kx` shown for scaled
  forms (`∫1/(9+x²) dx = ⅓·arctan(x/3)`). `∫x/(x²+1) dx` and
  `∫3x²/(x³+7) dx` are recognised as `c·g′/g` and take the u-substitution
  walkthrough, noting when the absolute-value bars can be dropped. Every
  result is still verified by differentiation before it is shown.

### Fixed

- **Improper integrals at an endpoint are taken as limits.** `∫₀¹ 1/√x dx`
  and `∫₀¹ ln x dx` applied the Fundamental Theorem straight across the
  singular endpoint, showing `F(0) = 0` as if F were defined there. The
  steps now say the integrand is unbounded at the endpoint, define the
  integral as `lim (s→0⁺) ∫ₛ¹`, apply the theorem on `[s, 1]`, take the
  limit of F with its samples shown, and only then report the value.
  `∫₀¹ 1/x dx` and `∫₀¹ 1/x² dx` reach the same steps and diverge.
  `∫₀¹ 1/x² dx` used to be refused as "discontinuous somewhere in the
  interval", which was wrong twice over. Reversed bounds and both
  endpoints singular (`∫₋₁¹ 1/√(1−x²) dx = π`) are handled, and the
  numeric check uses a mesh graded toward each singular end.
- **Integration methods are named from the integrand.** The classifier's
  fallback label was "Power rule", which is what `∫1/(1+x²) dx`,
  `∫x/(x²+1) dx` and `∫sec²x dx` were called. `sec²`, `csc²` and
  `sec·tan` are trig rules; `c/(ax+b)` is a linear substitution; a power
  rule is claimed only for a genuine power of the variable; anything else
  the engine integrates directly is labelled "Table antiderivative". The
  first tip and mistake follow the rule that was used instead of always
  being about the power rule.
- **Linear equations show the distribution.** For `3(x − 2) + 4 = 2x + 1`
  the first step was already `3x − 2 = 2x + 1`; mathsteps' substeps for a
  simplify-side step that distributes are now shown instead:
  "Distribute across the parentheses: 3x − 6 + 4 = 2x + 1", then "Collect
  and combine like terms: 3x − 2 = 2x + 1". Found alongside it: a mathsteps
  answer written `x = -3 / 2` was read as the two numbers −3 and 2, failed
  the substitution check, and lost its steps to the roots path.
- **Guidance follows the concept.** Limit tips and mistakes are chosen by
  the technique used (standard limit, factor-and-cancel, leading powers at
  infinity, direct substitution); trig tips by the function evaluated
  (sin/cos values, tan and the reciprocals, inverse functions returning an
  angle) and whether a unit came up; fraction tips by the operation, so a
  multiplication no longer explains dividing; an integral that used no
  power rule is no longer warned about `1/x`.
- **A quotient-rule derivative no longer steps backward.** For
  `(x²+1)/(x−1)` the steps showed the simplified `(x²−2x−1)/(x−1)²` and
  then restated it as Algebrite's expanded sum of fractions. A single
  term's simplified derivative is now the canonical answer and is not
  restated; higher orders are differentiated from, and shown from, the
  simplified form.

## [1.37.0] - 2026-09-14

Fixes from a teaching-quality review of 23 problems: the mathematics was
right, but the work shown was not always the method a student should learn.

### Added

- **Word arithmetic.** "add 1/3 and 1/7", "subtract 2 from 9", "the quotient
  of 1/2 and 3/4", "5 times 4", "8 divided by 2", "what is the sum of 2 and
  3" are read as the operations they name. Before, "add 1/3 and 1/7" reached
  the parser as `add1/3and1/7` and failed with "Undefined symbol add1".
  Operands that carry their own operator are parenthesised, so the quotient
  of two fractions is (1/2)/(3/4), not 1/2/3/4.

### Changed

- **Fractions are taught exactly.** A sum or difference of fractions now
  shows the textbook method — the least common denominator, each term
  rewritten over it, the numerators combined, the result reduced — and a
  product or quotient of two fractions multiplies across or flips the
  divisor. A parenthesised group that works out to a fraction is shown as
  that fraction. Before, `(1/3) + (1/7)` showed `0.3333 + 0.1429` and then
  answered 10/21: intermediate work that was not equivalent to the answer,
  and that taught rounding as an exact method. Tips and mistakes on these
  problems are about fractions, not PEMDAS.
- **Linear inequalities take the two-line method.** `-2x > 4` is solved by
  collecting terms and dividing, with the reversal named when the divisor
  is negative ("Dividing by a negative number REVERSES the inequality, so >
  becomes <"), then checked at a point on each side of the boundary. It
  used to run the full eight-step sign chart, the right method for
  x² − 4 > 0 but the wrong one to teach here. A fractional coefficient is
  cleared by multiplying by its reciprocal. Polynomial and rational
  inequalities, and each half of a chain, are unchanged.
- **∫e^(−x²) dx explains the error function.** The answer was right,
  `(√π/2)·erf(x) + C`, but it was labelled "Exponential rule" and the tips
  were about the power rule — a student met a function they had never seen
  with no explanation. The steps now say that no elementary antiderivative
  exists, define erf, derive the answer from its derivative, and show the
  differentiation check; the answer is written with √π rather than
  `pi^(1/2)`. Constant factors and scaled arguments (e^(−4x²)) carry
  through.
- **Every plain-number angle says which unit it was read in.** `sin(45)`
  announced "detected as degrees" while `sin(1)` went silently to radians.
  Now `sin(1)` says "Interpreting 1 as radians: 1 rad ≈ 57.2958°" and how
  to get degrees instead.
- **Sum-product factoring shows the search.** For a monic quadratic with
  integer coefficients, `x² − 5x + 6 = 0` lists the factor pairs of 6 with
  their sums, names the pair that sums to −5, and checks by expanding,
  before mathsteps' own "Factor using the sum-product method" line. A
  non-monic quadratic is left as mathsteps wrote it rather than given a
  fabricated search.
- **Limit cancellation explains the excluded point.** After cancelling
  (x − 1) in (x² − 1)/(x − 1), the steps say cancelling is valid only for
  x ≠ 1, that a limit asks about values near 1 and never at it, and that
  the graph is the line y = x + 1 with a hole at (1, 2).
- **Derivative tips and mistakes match the rules used.** A plain
  polynomial was warned about the chain rule and pointed at the product
  and quotient rules it never used. Guidance is now chosen from the rule
  labels the term-by-term walkthrough applied: power, chain, product,
  quotient, exponential, logarithmic, trig.
- **u-substitution keeps du whole.** The step read "du = 2x dx, so
  dx = du/(2x)"; it now says the 2x dx in the integrand becomes du, which
  is how the substitution is taught.

## [1.36.3] - 2026-09-14

### Fixed

- **A first visit reloaded itself.** The freshly installed service worker
  claims the page and fires `controllerchange`, and the update hook reloaded
  on every such event — so the very first page load was thrown away about a
  second after it appeared, along with anything typed in that window. The
  reload now happens only when a worker was already controlling the page
  (a genuine update), which is the standard guard. Found by the new smoke
  test, whose state kept vanishing under it.

### Added

- **Browser smoke test** (`npm run smoke`): Playwright builds the app,
  serves the production bundle with `vite preview`, and drives real
  Chromium on a desktop and an iPhone 13 viewport. It solves one example
  per topic and checks the graph draws, exercises a refusal, the Progress
  page and Clear History, dark mode across a reload, every sidebar route
  and the unknown-URL redirect, the phone-layout reveal-and-focus
  behaviour, and that the landing page loads once and preloads no solver
  library. Every test also fails on any uncaught page error or
  error-boundary render. This is the net the unit suite cannot provide: the
  September 2026 graph crash, the Progress crash caught in preview, and
  this reload were all invisible to the green unit suite.
- **GitHub Actions workflow** (`.github/workflows/checks.yml`) runs the
  unit suite and the smoke test on every push and pull request, uploading
  the Playwright report and traces on failure; it replaces the unit-only
  `ci.yml`. Netlify still deploys `main` on its own.

## [1.36.2] - 2026-09-13

### Fixed

- **Graph labels were cut off or unreadable.** Every label Recharts puts on a
  vertical line with position `top` lands in the 5px margin above the plot,
  so at every width the tan(x) asymptote labels — printed as raw floats,
  `x = 4.712388980384276`, and overlapping — the solutions of a trigonometric
  equation (`x = 0.52`) and a limit's guideline (`x → 0`) were cut off to a
  sliver. At a 390px phone width `f'(0) does not exist` also ran 12px past the
  chart's right edge. Vertical-line labels are now drawn inside the plot by
  one layer that keeps each label in bounds and drops one that would overlap
  its neighbour (`layoutLineLabels`), and they read as multiples of π where
  they are (`x = 3π/2`, `x = π/6`). A marker's label goes right of it when
  there is room, else left, else above (`placePointLabel`). Checked at 390px
  and 1280px on tan(x), sin(x) = 1/2, lim x→0 sin(x)/x, d/dx |x|, d/dx 1/x and
  a definite integral: no label cut off, none overlapping.

## [1.36.1] - 2026-09-13

### Fixed

- **A change-of-base quotient could still read `log` as the natural log.**
  `rewriteCommonLog` left a typed `log(A)/log(B)` in place — correct only as a
  plain ratio, where the base cancels — but copied it verbatim, so a bare log
  nested inside kept its natural meaning, and it also skipped quotients the
  base does not cancel in. All were answered confidently wrong:
  `log(log(1000))/log(2)` read 2.7882 instead of 1.585, `log(100)/log(10)^2`
  read 0.8686 instead of 2, `2^log(100)/log(3)` read 22.1539 instead of
  8.3836, `100/log(100)/log(2)` read 31.3277 instead of 166.0964, and
  `log(x)/log(10)^2 = 1` had no real solution instead of x = 10. The quotient
  is now left alone only when nothing binds more tightly to either log than
  the division between them (`isPlainLogRatio`), and a bare log inside it is
  rewritten like any other. Untouched text keeps its spacing, so the base-10
  tip still appears only when a bare log was actually read as base 10.

## [1.36.0] - 2026-09-12

September 2026 external review: one derivative error, five thin step
templates, two wording bugs, and graph legibility.

### Fixed

- **d/dx |x| never said the derivative does not exist at 0.** The answer was
  `sgn(x)` with a "power rule" step. Now `k·|ax + b|` is rewritten piecewise,
  each branch differentiated, and the one-sided derivatives compared at the
  corner: `f'(x) = -1 for x < 0, 1 for x > 0; f'(0) does not exist`.
  Evaluating at the corner says so (the engine's sgn(0) = 0 used to read as
  "slope 0"); any other use of abs keeps its sgn form and states where the
  derivative does not exist. The derivative graph breaks at the corner and
  marks both one-sided values with hollow points (`solveAbsLinear`,
  `annotations.openPoints`).
- **cos(x) = −1/2** said ±2π/3 are "both within one period"; −2π/3 is not in
  [0, 2π). The step now names 2π − 2π/3 = 4π/3.
- **lim x/eˣ samples read "0, 0, 0, 0".** Values the display precision rounds
  to 0 are shown in scientific notation (3.72e-42), and the double-precision
  underflow behind the later exact zeros is explained.

### Added

- **Graphs are re-sampled for the window on screen.** A graph now carries
  its `expression` (functions, derivatives, integrals, algebra), and the
  viewer samples 400 points per visible window instead of filtering a fixed
  0.25-step grid — a zoomed-in cubic is a smooth curve through its exact
  markers, not eight straight segments with the markers visibly off the
  polyline. Every vertical asymptote and derivative corner is an explicit
  gap, so the tangent curve no longer joins its branches with a
  near-vertical line; an unnamed pole (a sign change where the midpoint
  value is larger than both neighbours) is detected too
  (`src/lib/graphSampling.js`).
- **Graphs open on their features.** A function graph starts on the window
  framing its roots, turning points, holes and asymptotes (x³ − 3x opens on
  ±3.5, not ±10 with the shape squashed into a strip); a periodic function
  on two full turns; a derivative graph on where f and f′ do something. A
  **Fit key features** control re-frames them after panning; Reset returns
  to it.
- **Two-curve graphs get a second y-axis** when the curves' visible ranges
  differ by more than 4× (3x² − 3 was flattened under x³ − 3x), with a
  control to toggle it and the legend saying "(right axis)".
- **Derivative answers state their domain**: `−1/x², x ≠ 0`,
  `1/(2√x), x > 0`, `1/x, x > 0` for ln x, `x > 3` for √(x − 3) — from the
  poles of f′ and any root/log restriction with a linear argument; nothing
  is stated when it cannot be read exactly (`derivativeDomain`).
- **Real working in five step templates.** ∫sin²x / ∫cos²(kx) show the
  power-reduction identity and term-by-term integration; a quadratic shows
  x² = c and ±√ (naming √(−1) = i) or a, b, c, the discriminant and the
  quadratic formula; `sqrt(R) = S` is isolated, its domain stated, squared,
  solved, and every candidate checked with the extraneous one rejected for
  the reason shown (`solveViaRadicalIsolation`); arithmetic works one
  operation at a time in PEMDAS order, printing the expression after each
  ("Exponents first: 2^3 = 8 → 3 + 4·8"), with the leading-minus step for
  −2².
- **Periodic function answers are summarised by their pattern**: tan(x) reads
  "domain: all real numbers except x = π/2 + nπ; x-intercepts at x = nπ;
  vertical asymptotes at x = π/2 + nπ" instead of thirteen decimals.

## [1.35.0] - 2026-09-12

### Added

- **Equations in logarithms are solved exactly.** `ln(x) = 1` fell to the
  numeric root scan and came back as `x = 2.7183`. Now one logarithm
  argument is substituted (`u = ln(x)`), the polynomial in u solved, and the
  argument recovered in exponential form — `x = e (≈ 2.7183)`,
  `ln(x) = 2` → `e^2`, `ln(x) = −1` → `1/e`, `ln(2x) = 3` → `e^3/2`,
  `ln(x)^2 = 4` → `e^2` or `1/e^2`, `log(x) = 2` → `100`,
  `log_2(x) = 5` → `32`. Several arguments with integer coefficients are
  combined by the log rules into one logarithm, rewritten in exponential
  form and solved as a polynomial: `log(x) + log(x − 3) = 1` → `x = 5`
  with the step saying why `x = −2` is rejected, `ln(x) + ln(x − 1) = 0` →
  `(1 + √5)/2`, `ln(x) − ln(x − 1) = ln(2)` → `2`, `2 ln(x) = ln(9)` → `3`.
  Every candidate must keep every argument positive and balance the
  original equation before it is reported (`solveViaLogSubstitution` in
  `algebraSolver.js`; `tests/logEquations.test.js`; corpus rows).
- **Exponentials with a numeric base** join the `u = e^x` substitution:
  `2^x = 10` → `x = ln(10)/ln(2) (≈ 3.3219)`, `5^x = 125` → `3`,
  `3·2^x = 24` → `3`. Mixed bases (`4^x − 5·2^x + 4 = 0`) still take the
  numeric scan, which remains correct.
- The evaluation harness grades an exact algebra answer by the value of
  each `x = …` clause, so `e^2 (≈ 7.3891)` is compared as 7.3891, not as
  the digits 2 and 7.3891.

### Fixed

- **`log` meant the natural logarithm.** mathjs and Algebrite both name the
  natural log `log`, so a bare `log(…)` reached the engines as ln: `log(100)`
  evaluated to 4.6052, and `log(x) + log(x − 3) = 1` was "solved" at
  x ≈ 3.73 instead of x = 5 — confidently wrong by the app's own corpus
  standard, with no step saying which base had been assumed. Now `log` is
  the common logarithm, base 10, as on a calculator and in every
  precalculus text; `ln` is the natural logarithm; `log(x, b)`, `log_b(x)`,
  `log10(x)` and `log2(x)` name their base as before. The parser rewrites a
  bare `log(…)` to the change-of-base quotient `log(…)/log(10)` by paren
  matching (nested arguments and `log|x|` survive; a typed `log(A)/log(B)`
  is left alone, so a re-parsed expression is unchanged), and every solved
  result that relied on the reading says so in its tips
  (`rewriteCommonLog` / `usesCommonLog` in `mathParser.js`,
  `COMMON_LOG_TIP` in `api.js`; corpus rows and `tests/commonLog.test.js`).

### Changed

- Removed thirteen stale ` 2.jsx` duplicate page and component files
  (Finder copies committed in 1.33.1; nothing imported them).
- Added a GitHub Actions workflow that runs the test suite (which includes
  the production build) on every push to `main` and every pull request.

## [1.34.0] - 2026-09-08

### Added

- **The Solver page follows the action.** On a phone the page stacks input,
  graph, then solution, so pressing Solve left the user looking at the
  button, and tapping an example (the list sits below the textarea) left
  the filled-in textarea off-screen above. Now Solve brings the solution
  into view and gives it keyboard focus (so a screen reader announces it),
  and an example brings the textarea back with the caret in it. The move
  happens only when the target is not already near the top of the screen —
  on a desktop the solution is beside the input, so nothing shifts — and it
  is instant rather than smooth when the system prefers reduced motion.
  (`revealElement` in `src/lib/reveal.js`, with its decision logic unit
  tested.)

## [1.33.1] - 2026-09-08

### Fixed

- **History saved errors as if they were solutions.** The Solver skipped
  only parse errors, so a "Beyond this solver" refusal, an overflow, or any
  other engine failure was written to history with its refusal text as the
  "solution", and the Progress page — which had no notion of status —
  counted every one of them as a problem solved, a topic covered, and work
  done this week. Now:
  - History keeps outcomes about the maths only: a solve, and the two honest
    non-values, "Undefined" (1/0) and "Indeterminate form" (0/0). Unreadable
    input, unsupported work and overflow are not saved.
  - The Progress statistics count solved problems only (`historyStats`, a
    pure function with its own tests).
  - Entries that are not solves — an "Undefined" answer, or a refusal saved
    before this release — carry an amber status badge and read "Result:"
    rather than "Solution:". Nothing already saved is deleted.
  - The Markdown and PDF exports' solved count uses the same rule.

## [1.33.0] - 2026-09-07

Roadmap 2026-09 item 7, final step — and with it item 7 is complete. A
minor version because the palette is visibly, if slightly, different.

### Changed

- **Tailwind CSS 3.4 → 4.3.** Migrated with the official upgrade tool:
  configuration is now CSS-first in `src/index.css` (`@import "tailwindcss"`,
  `@theme` for the radius scale, `@custom-variant dark` keeping class-based
  dark mode, and Tailwind's v3 border-colour compatibility layer);
  `tailwind.config.js` is gone; PostCSS uses `@tailwindcss/postcss` and
  autoprefixer is dropped because Tailwind 4 prefixes itself. Utilities were
  renamed across 23 files to their v4 spellings (`bg-gradient-to-r` →
  `bg-linear-to-r`, `outline-none` → `outline-hidden`, `flex-shrink-0` →
  `shrink-0`, `shadow`/`rounded`/`blur` size steps), all visually
  equivalent.
- **What actually looks different, measured rather than assumed.** A
  computed-style snapshot of the Home, Solver (with a solved graph),
  Progress and Settings pages in light and dark was taken on the Tailwind 3
  build and diffed against the Tailwind 4 build, element by element:
  - Colours are Tailwind 4's oklch palette — the same hues, a few RGB units
    more saturated (indigo-600 79,70,229 → 79,57,246; green-700 21,128,61 →
    0,130,54). This is the intended v4 palette, not drift.
  - `space-y-*` and `divide-y` now put the gap and the rule on the bottom of
    each item instead of the top of the next; the rendered spacing and
    rules are identical, confirmed on the sibling edges.
  - `rounded-full` is now `calc(infinity * 1px)`; same shape.
  - One genuine change, for the better: the graph's description box in dark
    mode used to show the page's grey gradient because Tailwind 3 let
    gradient-stop variables inherit from an ancestor; Tailwind 4 does not,
    so the box now shows the solid `dark:bg-gray-700/50` the code always
    specified.

## [1.32.7] - 2026-09-07

Roadmap 2026-09 item 7, sixth step.

### Changed

- **React Router 6.30 → 7.18.** The app uses `BrowserRouter`, `Routes`,
  `Route`, `Navigate`, `Link` and `useLocation`, all unchanged in 7, and had
  no future flags to migrate. Verified in the production preview: sidebar
  navigation between every page and direct deep links. Suite green.

### Fixed

- **An unknown URL rendered an empty page.** There was no catch-all route
  (the `Navigate` import was unused). `/anything-else` now redirects to the
  home page.

## [1.32.6] - 2026-09-07

Roadmap 2026-09 item 7, fifth step: the React bundle.

### Changed

- **React 18.3 → 19.2, Recharts 2 → 3.10, framer-motion 11 → 13,
  lucide-react 0.441 → 1.x.** Checked against the Recharts 3 migration
  guide: every chart prop the graph viewer uses (`ResponsiveContainer`,
  number axes with `domain` and `allowDataOverflow`, `Tooltip` formatters,
  `ReferenceLine`/`ReferenceDot`/`ReferenceArea`, `Line` with `dot={false}`)
  is unchanged; the removed props (`alwaysShow`, `isFront`) were not in
  use. framer-motion is two `motion.div`s and `useReducedMotion`, unchanged.
  React 19's removals (string refs, function `defaultProps`, legacy render)
  do not appear in the source. Every icon the app imports still exists in
  lucide 1.x except `Github` — lucide removed its brand icons — which is
  replaced by an inline GitHub mark component (`ui/github-mark.jsx`) on the
  home page's two GitHub buttons.

### Fixed

- **The graph crashed in the production build after the Vite 8 upgrade**
  ("a is not a function" inside the Recharts chunk, caught by the error
  boundary), while the dev server was fine. Cause: the v1.32.5 chunk groups
  told the heavy libraries to own only their own files, so Recharts'
  dependencies were left unowned and Rolldown co-located them in the
  GraphViewer chunk — a chunk cycle that left a binding undefined at load.
  The groups now let each heavy library own its single-owner dependencies
  and rank the `shared` group above them, with the heavy libraries excluded
  from `shared` so it cannot swallow mathjs. Vite's virtual module-preload
  helper, which every lazy chunk imports, is pinned to `vendor` by name —
  unowned, it landed in the pdf chunk and put pdf and `shared` back on the
  landing page. Verified in the production preview on the crashing case;
  the preload test now also fails if `shared` is ever preloaded.
- The collapsed sidebar passed `inert=""`, which React 19 treats as false
  with a warning; it now passes `inert` as a boolean.

## [1.32.5] - 2026-09-07

Roadmap 2026-09 item 7, fourth step: the build tool.

### Changed

- **Vite 5 → 8.2 and @vitejs/plugin-react 4 → 6.** Vite 8 bundles with
  Rolldown. The service-worker stamp plugin (`closeBundle`) works unchanged;
  builds take about 2 s instead of 8 s.
- **Chunking rewritten for Rolldown, and the landing-page preload regression
  it caused is fixed and now tested.** On the upgrade, Rolldown co-located a
  few shared helpers inside the jsPDF, Recharts and mathjs chunks, so the
  landing page preloaded all three (~1.6 MB) — the same failure the old
  Rollup `manualChunks` had been hand-tuned to avoid. The config now uses
  Rolldown's chunk groups to state the policy directly: each heavy library
  owns only its own files, and anything from node_modules shared by two or
  more chunks goes to a lazy `shared` chunk. `tests/buildPreload.test.js`
  runs a real build into a scratch directory and fails if the landing page
  ever preloads a heavy chunk again. Result: the landing page preloads the
  same set as before (entry, vendor, two UI components), and mathjs falls
  further to 712 kB (gzip 182 kB) because its single-owner dependencies
  are co-located rather than duplicated.
- **Node 22 pinned** for Netlify (`netlify.toml`) and nvm (`.nvmrc`); Vite 8
  requires Node ^20.19 or ≥22.12 and Netlify's default was unpinned.
- `api.js` imports the parser statically instead of both statically and
  dynamically, which Rolldown flagged as an ineffective split.

## [1.32.4] - 2026-09-07

Roadmap 2026-09 item 7, third step.

### Changed

- **mathjs 14.8 → 15.2.** Version 15's breaking changes are the precedence
  of the unary `%` operator, hex/binary literal delimiting, Kronecker
  products and matrix `size`/`subset` behaviour. None reaches this app:
  percent notation is rewritten to `(N/100)` before mathjs ever sees it,
  and matrices are no longer bundled at all (v1.32.1). All 94 dependency
  exports the instance is built from still exist in 15; the function
  battery, the corpus and the full suite are green.

## [1.32.3] - 2026-09-07

Roadmap 2026-09 item 7, second step.

### Changed

- **jsPDF 3 → 4.2.1.** The export code uses `text`, `setFont`,
  `setFontSize`, `splitTextToSize`, `addPage`, `setPage`, `internal` and
  `save`, all unchanged. One real difference was found and handled: in
  jspdf 4 the *node* build's `default` export is the whole namespace, not
  the constructor (the browser build the app bundles still exports both).
  The lazy loader now takes the named `jsPDF` export first, which is the
  constructor in every build and version. Export tests and the full suite
  are green; the lazy pdf chunk still builds.

## [1.32.2] - 2026-09-07

Roadmap 2026-09 item 7, first step (dependency majors, lowest risk first).

### Changed

- **KaTeX 0.17 → 0.18.7.** The app's whole KaTeX surface is one
  `renderToString` call with `trust: false` and the stylesheet import;
  both are unchanged in 0.18. Verified: the CSS and its 60 font files are
  still emitted by the build, the rendering and PDF-export tests pass, and
  the full suite is green.

## [1.32.1] - 2026-09-07

Roadmap 2026-09 item 6 (Wave 3). No solver behaviour changes.

### Changed

- **First-visit download is smaller.** mathjs was assembled with
  `create(all)`, which bundled matrices, units, statistics, bitwise ops and
  more that the app never calls. Both instances are now built in
  `src/lib/mathInstance.js` from an explicit list of the parser, evaluator,
  simplify, polynomialRoot, fractions, complex numbers, formatting and the
  elementary functions and constants students can type. The mathjs chunk
  drops from 1,132 kB to 866 kB (gzipped 324 kB → 245 kB). The one matrix
  call in the code, a least-squares solve inside partial fractions, is now
  plain Gaussian elimination on arrays. A new test evaluates every accepted
  function and constant through the app's instance, so a name missing from
  the list fails in CI rather than in a browser. The roadmap's 500 kB
  target is not reachable with this design — every function in mathjs's
  full entry pulls BigNumber and Matrix through its typed core — and the
  roadmap records why.

## [1.32.0] - 2026-09-07

Roadmap 2026-09 items 4 and 5 — the last two capability items of Wave 2.
Both were clear refusals before; both are now solved, with the previous
refusal tests flipped to pin the solutions.

### Added

- **Non-linear 2×2 systems by substitution.** When one equation is linear
  in some variable — a line with a parabola or circle (`x² + y² = 25;
  y = x + 1`), `xy = 6; x + y = 5`, or `x² + y² = 1; x² − y = 1` — that
  equation is solved for the variable, substituted into the other, and the
  resulting single-variable polynomial solved exactly with Algebrite roots.
  Each root is back-substituted and every pair is verified against BOTH
  original equations before it is reported: `(x, y) = (3, 4) or (−4, −3)`.
  Complex roots are named and excluded ("no real intersection"); a
  substitution that eliminates the variable reports "same curve" or "never
  meet". Curves that are functions of x are drawn with the first
  intersection marked. Two general conics (`x² + y² = 1; x² + y² = 4`) are
  still refused, with the reason.
- **Compound inequalities.** A chain `−1 < 2x + 1 ≤ 5` is solved as the
  intersection of its two halves; `x > 1 and x < 4` intersects and
  `x < 2 or x > 5` unites, each part by the existing sign-chart method. The
  steps show each part's answer and the combination, with interval
  notation; the graph shades the combined solution. Empty and all-reals
  outcomes are named. A chain pointing both ways (`1 < x > 0`), more than
  two comparisons, or a mix of "and" with "or" is refused with the reason.

### Changed

- `parseRootsList`, `splitRootsList` and `prettyRadicals` are exported from
  `algebraSolver.js` so the systems solver shares the same root parsing and
  radical display.

## [1.31.0] - 2026-09-07

Roadmap 2026-09 item 3. The limit solver already reached the right number
through its simplify → Taylor → L'Hôpital ladder; it now explains the
technique a calculus course would actually use, and the ladder remains the
fallback for everything else. Every technique is verified numerically the
same way the ladder rungs are, and reports its method.

### Added

- **Standard limits.** `sin(kx)/(mx)`, `tan(kx)/(mx)`, `(1 − cos kx)/x²` and
  `(1 − cos kx)/x` at 0 are solved by naming the standard limit and rewriting
  the argument to match (`sin(3x)/x = 3 · sin(3x)/(3x)`), instead of a
  seventh-order Taylor expansion.
- **Squeeze theorem**, with the bounds written out: `x·sin(1/x)` at 0
  (`−|x| ≤ x·sin(1/x) ≤ |x|`) and `sin(x)/x` at ±∞ (`−1/x ≤ sin(x)/x ≤ 1/x`).
  Both were previously "approach from both sides" numeric answers with no
  verification; they are now verified.
- **Conjugate.** A quotient whose numerator or denominator is a difference
  involving a square root — `(√(x+1) − 1)/x`, `(√x − 2)/(x − 4)` — is
  rationalized by multiplying through by the conjugate, with the
  `a² − b²` product and the cancellation shown.
- **Factor and cancel.** A rational 0/0 whose numerator and denominator
  share the factor (x − a) — `(x² − 4)/(x − 2)` — shows both factorizations,
  names the common factor, cancels it and substitutes, instead of "simplify
  the expression".
- **Leading terms at ±∞.** A rational function (or a bare polynomial) is
  handled by comparing degrees and leading coefficients: equal degrees give
  the exact ratio (`3/2 (≈ 1.5)`, not a sampled `1.5`), a lower numerator
  degree gives 0 with the reason, a higher one gives ±∞ with the sign worked
  out from the leading coefficients and the parity of the degree gap at −∞.

### Changed

- Two solver tests that asserted the old wording ("increasingly large
  values", "indeterminate") now accept the technique wording as well.

## [1.30.1] - 2026-09-07

Roadmap 2026-09 item 8, moved up after v1.30.0 caught mathsteps producing a
wrong answer. No answers change in this release.

### Changed

- **mathsteps is behind one seam.** The library is now imported in exactly
  one file, `mathstepsUtils.js`, and reached only through two guarded entry
  points (`mathstepsSolveEquation`, `mathstepsSimplify`) that never throw and
  can be switched off with `setMathstepsEnabled(false)`. Every caller already
  had an exact Algebrite fallback; a new test file switches mathsteps off and
  proves linear, quadratic, irrational, fractional, simplification and
  cancellation inputs all still answer exactly, and asserts that no other
  file in `src/` imports the library. When mathsteps finally breaks on a
  dependency upgrade — it is unmaintained at v0.2.0 — the app loses worked
  steps, not correctness, and the fix is one switch.

## [1.30.0] - 2026-09-07

Wave 2 of the September 2026 roadmap: the five exact-form items the audit
raised (`docs/future-work/ROADMAP.md` items 12–16), plus one confidently-wrong
answer found while testing them.

### Fixed

- **`x² − 2x − 1 = 0` answered "x = 1 (repeated root)".** mathsteps, which is
  unmaintained, "factored" it as the perfect square (x − 1)² and the solver
  trusted it. Every solution mathsteps offers is now substituted into the
  original equation first; if any fails to balance, its result is discarded
  and the exact Algebrite path runs, giving 1 ± √2. This predates every
  release since v1.0 and was not in either evaluation set.
- **Rational equations printed decimals.** `1/(x−1) + 1/(x+1) = 1` answered
  −0.4142 and 2.4142; `x + 1/x = 3` answered 0.382 and 2.618. The denominators
  are now cleared (Algebrite `rationalize`) before the exact root path, so the
  answers are 1 ± √2 and (3 ± √5)/2, and the existing extraneous-root check
  still drops any root that makes an original denominator zero. (Audit G06.)
- **Polynomials in eˣ printed decimals.** `e^(2x) − 3eˣ + 2 = 0` answered
  0.6931; it is now solved by the substitution u = eˣ, with the worked
  back-substitution, giving x = 0 or x = ln 2. (Audit G09.)
- **`sin(π/12)` and the rest of the half-angle family were decimal-only.**
  π/12, 5π/12, π/8 and 3π/8 (15°, 75°, 22.5°, 67.5°) now give (√6 − √2)/4,
  2 ± √3, √(2 ± √2)/2 and √2 ± 1, with the decimal alongside. (Audit V06.)
- **`(−8)^(1/3)` answered 1 + 1.7321i.** A negative base under an odd root
  now gives the real root, −2, with a step naming the principal complex root
  a calculator would show. Even roots of negatives stay complex. (Audit R01.)
- **`∫e^(2x)cos x dx` came back with float coefficients**
  (`1.0exp(2.0x)*(0.4cos(x) + 0.2sin(x))`). The cyclic by-parts ratio was
  handed to Algebrite as a JS float; it is now the exact fraction, so the
  answer is `1/5·exp(2x)·(2cos(x) + sin(x))`.
- **`∫₋₁¹ 1/x² dx` was "not supported".** A pole strictly inside the bounds
  is now located, the integral split there, and the one-sided limits of the
  antiderivative tested: the answer is "Diverges" with the reason, and a
  convergent pair of pieces is summed and cross-checked by quadrature on
  each side. `∫₋₁¹ 1/x dx` is likewise reported divergent, never −iπ.
- **`∞ − ∞` was a syntax error.** Under Arithmetic, ∞ (or "infinity") is
  read as a symbol: ∞ − ∞, ∞/∞ and 0·∞ are Indeterminate forms with the
  reason; ∞ + 1 is refused as "∞ is not a number".

### Changed

- Radicals in algebra answers display in textbook form: `√2` rather than
  `2^(1/2)`, `(3 − √5)/2` rather than `3/2 - 1/2*5^(1/2)`.

## [1.29.3] - 2026-09-07

Fixes from the September 2026 production audit
(`docs/evaluations/2026-09/PRODUCTION-AUDIT-v1.29.md`): 149 fresh problems
graded independently with SymPy — 93.3% Correct/Equivalent, **zero
confidently-wrong answers**, 100% on every feature shipped since v1.13. The
three rows below were the only ones that were not a decimal-versus-exact-form
issue.

### Fixed

- **`x^2 +* 3` under Algebra was "already in simplest form" with a solved
  status.** When every engine threw on the input, the simplify path echoed
  it back as the answer — the July F1 class surviving in one path. If no
  candidate simplification exists and the input does not parse, it is now a
  parse error carrying mathjs's specific message. (Audit row A02.)
- **`x^2 = 4;` was refused, and the refusal was labelled solved.** A trailing
  separator is now stripped, so the equation solves to x = ±2. A genuine
  multi-equation string still refuses, now through the `parseError` envelope
  instead of a bare object that the legacy shim stamped "solved". (Row A25.)
- **`lim x→∞ (1 + 3/x)^x` answered `20.0855`, not `e^3`.** The named-constant
  table covered e and e² only. Any integer power of e is now recognised, and
  a limit that is a small rational (`2/5` rather than `0.4`) is named with the
  decimal alongside. (Row L08.)

## [1.29.2] - 2026-09-07

First release against the September 2026 roadmap
(`docs/future-work/ROADMAP.md`, items 2 and 9).

### Fixed

- **The trig solver's refusal message described a boundary two releases
  old.** It said equations "with two different trig functions, squared trig
  terms, or non-linear arguments are not solved yet", and its tips listed
  `sin(x) + cos(x) = 1` and `sin(x) = sin(2x)` under "Not yet" — all of which
  have solved exactly since v1.26.0–v1.27.0. The message now states what
  `solveReducibleTrig` and `solveEqualArguments` actually cover and names the
  shapes that still have no exact reduction (`sin(x²) = 0`, `sin(x) + x = 1`,
  `sin³(x) = 1/8`, `sin(x) + cos(2x) = 1`). A new test checks every example
  the message cites against the solver, so the text cannot drift again.
  Under Trigonometry these shapes were already solved numerically (v1.28.0)
  and that step text was accurate; the stale text was the solver's own
  `unsupported` envelope.
- The trig solver's verification-failure guard answered "not supported yet"
  when what happened was that a candidate did not balance the original
  equation. It now says so.

### Changed

- `docs/future-work/ROADMAP.md` is a new roadmap pinned to v1.29.1; the
  completed July roadmap moved to `ROADMAP-2026-07.md`.
  `MATH-STATE-SEMANTICS.md` carries a status header mapping each of its
  phases to the release that shipped it. A regression test named "a
  3-variable system is refused" now says what it feeds: two equations in
  three unknowns. A stale July worktree registration was pruned.

## [1.29.1] - 2026-08-31

Follow-up hardening from a CodeRabbit review of PR #1. Both items were gaps
between what a comment promised and what the code actually did.

### Security

- CSV export now neutralizes a cell beginning with *any* control character,
  not just tab and carriage return. The trigger read `/^[=+\-@\t\r]/` while
  its comment claimed every control character was covered, so a value starting
  with a line feed exported unguarded — and a spreadsheet may strip or
  reinterpret a leading control character before deciding whether the cell is
  a formula. `sanitizeInput()` removes these from newly entered problems, but
  history that was imported, or saved before that existed, is not covered by
  it.
- `MathText` now passes `trust: false` to KaTeX explicitly instead of relying
  on the library default. This is the app's only HTML sink, and raw user input
  can reach it (a parse error embeds the input in the step text), so the
  property that blocks KaTeX's HTML-extension commands is stated in the code
  rather than inherited from a default that a future upgrade could move.
  Behaviour is unchanged — `false` is already the default.

### Changed

- Corrected the security rationale comment in `validation.js`. It claimed
  KaTeX sees "solver output rather than raw input", which is not accurate:
  a parse error embeds the raw input in the step text that `SolutionDisplay`
  renders through `MathText`. The comment now describes what actually makes
  that path safe — `latex.js` classifies fragments containing unknown words as
  text, so tag and script payloads render escaped and never reach the HTML
  path, and `trust: false` covers anything that does parse as maths.

## [1.29.0] - 2026-08-24

### Changed

- **Product positioning: local solver, not AI.** Home hero, trust row
  ("Solved locally · Not AI · No account"), feature cards, How It Works,
  User Manual, FAQ (new "Is MasterMath AI?" plus an accurate Feedback
  exception on privacy), SEO/meta/manifest, and README no longer frame
  MasterMath as a "personal math tutor" or advertise AI assistance. The
  brand tagline "Master math with confidence" stays; the descriptor is
  now step-by-step symbolic math in the browser.

## [1.28.0] - 2026-08-18

### Added

- **Partial fractions, general case.** Repeated linear factors and
  irreducible quadratics (with completing the square): `∫ 1/((x−1)²(x+2)) dx
  = −1/9 ln|x−1| − 1/(3(x−1)) + 1/9 ln|x+2| + C`; `∫ 1/((x−1)(x²+1)) dx =
  ½ ln|x−1| − ¼ ln|x²+1| − ½ arctan x + C`; `∫ 1/(x²+2x+5) dx = ½ arctan((x+1)/2)
  + C`; `∫ 1/(x⁴−1) dx`; `∫ 1/((x²+1)(x²+4)) dx`. The denominator is factored
  by Algebrite, the ansatz coefficients solved for and rationalised, the
  decomposition checked numerically and the antiderivative by differentiation.
  Repeated quadratics up to the square are handled; higher powers are refused.
- **Trig equations that reduce via reciprocals or the double angle:** `sec x =
  2` → cos x = ½ → π/3, 5π/3; `csc x = 2`, `cot x = 1`, `sec x = ½` → no real
  solution; `sin x·cos x = ¼` → sin 2x = ½ → π/12, 5π/12, 13π/12, 17π/12;
  `sin x cos x = 0`.
- **Out-of-family trig equations fall back to the numeric scan** under
  Trigonometry instead of stopping at "not supported": `sin x·cos 2x = ⅓`,
  `sin(x²) = 0`, `sin x = x/2` get their roots nearest zero, verified, with a
  step saying why no exact reduction applies.

### Fixed

- **`∫₂^∞ 1/(x²−1) dx` was reported divergent** — it converges to ½ ln 3. The
  antiderivative ½ ln((x−1)/(x+1)) was being evaluated as a plain log (complex
  for the sampled points) instead of ln|·|; the improper path now evaluates F
  with the absolute-value convention and takes the real part of exact bound
  values, so `∫₋∞^{−2} 1/(x²−1) dx = ½ ln 3` too.

## [1.27.0] - 2026-08-18

The three shapes left open by 1.26.0.

### Added

- **Partial fractions.** A proper rational function whose denominator has
  distinct real linear factors is decomposed by the cover-up method
  (Aᵢ = N(rᵢ)/D′(rᵢ)) and integrated term by term: `∫ 1/(x²+x) dx =
  ln|x| − ln|x+1| + C`, `∫ (x+1)/(x²−5x+6) dx = 4ln|x−3| − 3ln|x−2| + C`,
  `∫ 1/(x³−x) dx`. The decomposition is checked numerically and the
  antiderivative by differentiation before either is shown. Reaches the
  improper path too: `∫₁^∞ 1/(x²+x) dx = ln 2`.
- **`a·sin x + b·cos x = c`** by the auxiliary angle: `sin x + cos x = 1` →
  "R = √2, φ = π/4, so sin(x + π/4) = √2/2 → θ = π/4 or 3π/4 → x = 0 or π/2";
  `sin x + √3 cos x = 1` → π/2, 11π/6; `2sin x + 3cos x = 1` (decimal φ);
  `sin 2x + cos 2x = 1`; and `sin x + cos x = 2` → no real solution (|c| > R).
- **`f(A) = f(B)` with different arguments**: `sin x = sin 2x` (equal or
  supplementary angles) → `x = 2πn or π/3 + (2π/3)n`; `cos 3x = cos x` →
  `(π/2)n`; `tan 2x = tan x` → πn; mixed `sin 2x = cos x` via the cofunction
  identity cos B = sin(π/2 − B). Identities (`sin x = sin x`) are named.

### Fixed

- Improper integrals with a finite end now keep that end exact: `∫₁^∞
  1/(x²+x) dx = ln(2) (≈ 0.6931)` (was `0.6931`).
- Antiderivative display: `4log(x − 3)` → `4ln|x − 3|` (a boundary regex
  missed a coefficient-prefixed log).

## [1.26.0] - 2026-08-18

Four capabilities that were the biggest remaining gaps after the sixth pass.

### Added

- **Worked derivative steps.** The product, quotient and chain rules now show
  their interior, not just the label and the result: "Let u = x² and
  w = sin(x). Then u′ = 2x and w′ = cos(x). u′·w + u·w′ = 2x·sin(x) +
  x²·cos(x)." For the chain rule the inner function is named and both layers
  differentiated: "Let u = x² (the inside), so the outer function is sin(u).
  Outer derivative: cos(u). Inner derivative: u′ = 2x. Multiply and put u
  back: cos(x²) · 2x." Constant factors and leading signs are called out;
  reciprocals (1/(x+1)), a^u (2^(3x)) and f(x)ⁿ (sin(x)²) are chain cases.
  Per-term results are simplified like the final answer.
- **Trig equations beyond the linear family.** A quadratic in one function
  is solved by substitution — `2sin²x − sin x − 1 = 0`: "Let u = sin(x):
  2u² − u − 1 = 0 → u = −1/2 or u = 1", each case then solved exactly and
  the solutions merged (x = π/2, 7π/6, 11π/6 on [0, 2π)); `sin²x = 1/2`,
  `cos²x = 1`, `tan²x = 3`, `2sin²(2x) = 1`. `sin x = cos x` divides through
  by cos x (after ruling out cos x = 0) → tan x = 1. A Pythagorean rewrite
  handles `sin²x + cos x = 1` and `2cos²x + sin x = 1`. Values outside [−1, 1]
  and negative discriminants say "no real solution".
- **Improper integrals to ±∞**, evaluated as limits: `∫₀^∞ e^(−x) dx = 1`,
  `∫₁^∞ 1/x² dx = 1`, `∫₋∞^∞ 1/(1+x²) dx = π`, `∫₀^∞ e^(−x²) dx = √π/2`,
  `∫₀^∞ x·e^(−x) dx = 1`; and divergence reported for `∫₁^∞ 1/x dx` ("grows
  without bound — slowly, but steadily") and `∫₀^∞ sin(x) dx` ("does not
  settle"). Steps: the limit definition, F, the limit of F with samples, the
  finite end, the subtraction, a quadrature cross-check.
- **3×3 linear systems** by Gaussian elimination in exact fractions, every
  row operation shown ("(2) ← (2) − (2)·(1): −3y − z = −9"), back-substitution,
  the no-solution / infinitely-many cases, and the solution verified against
  all three original equations before it is reported. Routed from any topic.

## [1.25.0] - 2026-08-18

Sixth pass: ~300 edge-case inputs across every topic (degenerate and hostile
input, numeric extremes, unicode notation, algebra/calculus corner cases,
long inputs), plus the items from the external v1.24.1 review. One finding
was a session-poisoning bug that had been in production all along.

### Fixed — correctness

- **One bad equation silently degraded every later exact solve.** Algebrite
  keeps an internal evaluation stack; when a direct call threw ("Stop: divide
  by zero" for `x/0 = 1`) the stack stayed unbalanced and every later call
  failed with "frame error" — so for the rest of the session `x^3 = 8` fell
  to the numeric scan (`x = 2`, complex roots gone) and `x^2 = 2` came back
  as ±1.4142 instead of ±√2. Every Algebrite call now goes through a wrapper
  that resets the engine after a throw.
- **`ln(x) = −1` answered "No real solution found"** (root 1/e ≈ 0.3679). The
  scanner never looked between the last undefined grid point (x = 0) and the
  first defined one (x = 0.5). It scans that gap now.
- **`lim x→∞ (1 + 2/x)^x` answered "Does not exist"** — it is e². The samples
  were still moving in the third decimal at 10⁴ and the convergence test gave
  up. It now looks further out and accepts steadily shrinking differences;
  the value is named when it is a familiar constant (`e (≈ 2.7183)`, `e^2`,
  `π/2`).
- **`lim h→0 ((x+h)² − x²)/h` answered "Does not exist"** — with a parameter
  it could not be sampled. It is simplified symbolically first and answers
  `2x`; a parameter that does not simplify away is refused as unsupported.
- **`second derivative of x³` gave the first derivative; `d²/dx² x³` gave
  garbage** (`f'(d) = 2d·x³/(dx²)`); `f''(x) where f(x) = x³` echoed `x³`.
  Orders up to four are read (`second/third derivative`, `d^2/dx^2`, `d²/dx²`,
  `f''`), each differentiation shown. `derivative of x·y with respect to y`
  → `f'(y) = x` (was `2withrespecttoy·x`).
- **`∫ x e^x dx` answered `xe^x/ln|xe| + C`** — the space collapsed `x e^x`
  into the symbol `xe`. A single letter followed by a space and a letter or
  function is a product now (`x e^x`, `x sin(x)`, `e^x sin(x)`, `(x+1) cos(x)`).
- **`integrate x² dy` answered x³/3** — the variable of integration is read
  from `d<var>`: `x²·y + C`. `∫ dx` = x + C, `∫_0^1 dx` = 1 (empty integrand
  is 1).
- **`x! = 24` echoed `x!=24`** — the space removal turned it into "not
  equal". Now `x = 4`.
- **`sin 30°` evaluated in radians** (the ° detached from the number); `sin(-30)`
  was radians (negative common angles are degrees under auto); `sin(1e10)`
  and `arctan(1e9)` were echoed (scientific notation read as the variable e).
- **`ln|x|` was "beyond this engine"** (it fused into `lnabs(x)`): `f'(x) = 1/x`.
  `log10(x)`, `log2(x)`, `log(x, 2)`, `log_2(8)` are read as logs in that base
  everywhere (`d/dx log10(x) = 1/(x·ln 10)`; Algebrite had "differentiated"
  it to the symbol `log10`).
- **`x^x` under Functions** listed the domain as "not −10 < x < −9 and not −9
  < x < −8 …" and claimed an x-intercept at x = −10 (x^x there is 10⁻¹⁰, an
  isolated defined point). Now "x ≥ 0 (plus isolated points such as x = −1,
  −2, −3)" and no intercept.
- `x^100 = 1` listed all 100 roots as trigonometric expressions; now `x = −1
  or x = 1; plus 98 complex solutions (not listed)`.
- `tan(x) at x = π/2` answered `f'(π/2) = 2.67e+32`; the derivative has a
  vertical asymptote there — undefined. `x² at x = a` → `f'(a) = 2a`.
- `ln(0)` and `log(0)` were "overflow"; they are Undefined (the limit is −∞,
  the value does not exist). `0^−1` is division by zero.

### Fixed — explanations (from the external review)

- `0^0` is `1 (by convention)`, with why: x⁰ = 1 for every other x, 0ʸ = 0
  for every positive y; the convention makes the binomial theorem work; in a
  limit it is indeterminate.
- `sqrt(−1)` repeated "Work inside the parentheses: (−1) = −1" 25 times. A
  group that is just a signed number is not worked; a complex result is
  named ("no real number here — written with i = √(−1)"). `ln(−1)` = `πi`,
  `sqrt(−4)` = `2i` (was `3.141592653589793i`).
- `d/dx x^x` explained the power rule; it names logarithmic differentiation.
  `2^x` — exponential rule (a^x·ln a). `2^(3x)`, `e^(x²)` — with the chain
  rule. `1/x`, `3/x²` — power rule with a negative exponent, rewritten
  concretely (`x^(−1)`), not the linear rule. `1/(x+1)` — reciprocal chain
  rule. Quotient-rule results are simplified: `(x+1)/(x−1)` → `−2/(x−1)²`
  (was a three-term sum of fractions).
- **The mobile menu is a drawer** with a backdrop; it no longer pushes the page
  into a 130-px column beside it. Escape and the backdrop close it.
- Privacy policy: the "no third parties / no external servers" bullets now
  carry the Feedback-form exception explicitly.

### Added

- Parse errors with a usable hint for: words the engines don't know
  (`hello`, `help me` — was `f'(h) = 0`, marked Solved), unbalanced
  parentheses (`sin(x`, `sin(x))` — were echoed as Solved), empty calls
  (`sin()`), and two numbers with a space (`2 3` — was 23).
- Unicode input: `π`, `·`, `∛27`, `½ + ¼`, `1,000,000`; `cosec`/`cotan`.
- A pure-number expression under Algebra (`sqrt(−4)`, `2^10/4`) is evaluated
  (was echoed back as its own "simplification").

## [1.24.1] - 2026-08-17

Presentation sweep on the tail of 1.24.0, plus one wrong answer it exposed.

### Fixed

- **`2 sin(x)` under Derivatives answered `f'(s) = 0`.** With the space
  removed the text is `2sin(x)`, and the variable finder's word-boundary
  test no longer saw `sin` as a function name — so it took its `s` as the
  variable. Function names are now recognised wherever they appear.
- **`sin x`, `cos 30`, `ln t`** — a function applied to one token with a
  space instead of parentheses — are read as `sin(x)`, `cos(30)`, `ln(t)`
  (were the undefined symbols `sinx`, `cos30`). `sin x = 1/2` reaches the
  trig-equation solver.
- **A bare function name (`sin^2`, `ln + 3`, `2sin`) is a parse error with a
  hint** — "sin needs an argument in parentheses — sin(x), sin(2),
  sin^2(x)" — instead of mathjs's raw "Unexpected type of argument in
  function pow … actual: function".
- Derivative results write **`ln` and `e^`** rather than Algebrite's `log`
  and `exp`: `d/dx ln²(x) = 2ln(x)/x`, `d/dx e^(2x) = 2e^(2x)`, `d/dx erf(x)
  = 2e^(−x²)/√π`. Inputs are still echoed as typed.
- Function domains no longer repeat a point an interval already excludes:
  `log²(x)` reads "domain: x > 0", not "x > 0 and x ≠ 0".

## [1.24.0] - 2026-08-17

Two inputs that came back wrong while looking right — a green "Solved" badge
over a confident, incorrect step list, which is the one failure a student
cannot catch. Both were found by walking the deployed app.

### Added

- **Textbook power notation on functions.** `sin^2(x)`, `cos^2 x`,
  `2sin^3(2x)`, `log^2(x)` are now read the way they are written — as
  `(sin(x))^2` — including a bare single-variable argument and nested calls
  (`sin^2(f(x))`). The `sin^-1(x)` inverse form is unchanged: it still means
  `arcsin(x)`, never `(sin x)^-1`.

### Fixed

- **`sin^2(x) = 1/2` was answered with the previous problem's roots.** The
  implicit-multiplication rules read it as `sin^2*(x)` — "sin squared, times
  x" — which left `sin` as a bare name with no argument. Algebrite applies a
  bare function name to its *previous result*, so the equation was "solved"
  as `x = 1/(2sin([-2,2])^2)`, carrying the `[-2, 2]` from whatever ran
  before it, and nesting one level deeper on every repeat. On a freshly
  loaded page the same input was answered `No real solution found`, wrong in
  the other direction: it has infinitely many. It now solves, reporting the
  five solutions nearest zero (±π/4, ±3π/4, −5π/4) and saying there are more.
  Three separate guards, so the class of bug cannot come back quietly: the
  parser rewrites the notation, the Algebrite roots path refuses any
  expression containing a bare function name, and an equation that cannot be
  evaluated at *any* real value is now `unsupported` — never "no solution",
  which is a claim about mathematics rather than about the solver.
- **A system of equations under any non-Algebra topic was silently mangled.**
  `2x + 3y = 6; x - y = 4` typed under Derivatives went to the derivative
  solver, whose single-expression extractor kept only the `6` of the first
  equation — answering `f(x) = 4`, `f'(x) = 0`, marked Solved. Two-equation
  detection now sits in the intent router alongside calculus notation and
  single equations, so a system routes to the systems solver from every
  topic, states that it did, and files in history under Algebra.
- **Inequalities are routed the same way.** `x^2 - 4 > 0` under Derivatives
  was refused as beyond the engine while the sign-chart solver had the answer
  all along; the operator simply never reached it from another topic.
- **Division by zero was answered `∞`.** `(5+3)*4 - 2^3/0` came back as
  `-∞`, marked Solved. Infinity describes how a limit behaves — it is not the
  value of `8/0`, which has none. Division by zero is now `Undefined`, `0/0`
  is `Indeterminate`, and both explain the difference from a limit. The
  divisor is checked on the parse tree, so `8/(3-3)` is recognised too rather
  than being reported as an overflow.
- **A pure-number expression under Trigonometry is solved as arithmetic.**
  `(5+3)*4 - 2^3` was evaluated by the trig path, which called it "the
  trigonometric expression" and offered `sin(30°) = 1/2` as a key insight for
  a PEMDAS problem. Anything containing an actual angle or function call
  (`sin(pi/4)`) stays in Trigonometry.
- **Touch roots between grid points were missed.** `sin^2(3x) + 1 = 1`
  answered `x = 0` alone; `cos(x)^2 = 0` skipped ±π/2. A squared factor
  touches zero without a sign change, and the scanner only looked for sign
  changes on a 0.5 grid. Where |f| is falling into an interval and rising
  out of it, the minimum is now located and kept only if it really reaches
  zero — so `e^(−x²) = 0` and `1/(x−2)² = 0` still have no solution.
- **`5 mod 0` answered `5`** (mathjs returns the dividend). It is Undefined.
- **Connecting words inside a rendered formula ran together.** "Evaluate at
  the bounds: F(1) = 0 and F(0) = -1" typeset as `F(1)=0andF(0)=−1` — the
  fragment went to KaTeX whole, and "and" came out as three italic variables
  with no spacing on either side. `and`, `or` and `DNE` are now set as text
  within a formula.

## [1.23.1] - 2026-08-17

Blank-screen recovery. A review reported every route rendering an empty
React root after a service-worker update, with nothing useful in the
console — and, because clearing site data would have destroyed saved
problem history, no way to recover from inside the browser. Two separate
defects, both on the upgrade path from a worker installed before 1.14.1.

### Fixed

- **Poisoned cache entries were validated on write but not on read.** The
  worker refuses to *store* a response whose body type contradicts its
  filename (Netlify answers a deleted chunk with `200 text/html` via the SPA
  rewrite), but the cache-first read path returned whatever it found without
  checking. Worse, it searched the *global* CacheStorage: a bare
  `caches.match()` walks every cache in the origin oldest-first, so a cache
  left by a pre-1.14.1 worker — which had no such guard and stored the HTML
  rewrite under `.js` URLs — could answer a request this worker's own cache
  had no entry for. A precache miss was enough to expose it, since
  `precacheAssets` tolerates failures by design. The page was then handed
  HTML for a module script and rendered blank, silently: the `STALE_SHELL`
  notification lived only on the network path, so a cache hit warned nobody.
  Reads now come from this worker's own cache and are type-checked; a
  mismatched entry is deleted, reported, and refetched.
- **The recovery code shipped inside the bundle it was meant to recover.**
  The `STALE_SHELL` listener and the update banner are registered by
  `useServiceWorker`, called from `App.jsx` — the entry chunk, which is
  exactly what fails when the shell is stale. React never mounted, so the
  listener never registered and the banner never rendered; the waiting
  worker could not be activated because the Update button was part of the
  dead bundle, leaving a white screen that only closing every tab would
  clear. `index.html` now carries a small inline watchdog outside the
  bundle: it listens for `STALE_SHELL`, and if the root is still empty after
  a failed script load (or 12s), it clears the service workers and the
  `mastermath-*` caches once and reloads. **IndexedDB is never touched, so
  saved problem history survives recovery.** If the app still will not start,
  it replaces the blank page with an explanation and a reload button instead
  of looping.
- **Users stuck on a pre-1.14.1 worker could not be reached at all.** That
  worker serves navigations cache-first from `/index.html`, and its background
  revalidation writes under the *navigated* URL instead, so `/index.html` is
  never refreshed — those users keep getting their old shell forever and never
  receive the watchdog above, or any other HTML we ship. The only channel left
  is `sw.js`, which the browser fetches from the network. The new worker now
  checks, at install, whether its predecessor is provably serving a broken app;
  if so it skips waiting, claims the windows, and reloads them with
  `client.navigate()` (claiming alone fixes nothing — a blank page has no
  script left running to notice the controller change). Otherwise nothing
  changes: it waits, and the update banner works exactly as before, so the
  Update button is not traded away.
  Detection is deliberately narrow, because a false positive would reload
  healthy users mid-session. Every deploy leaves a stale cache behind and that
  is harmless, so a stale shell alone does not count. It takes either an entry
  whose body type contradicts its filename (only a worker without the
  `bodyMatchesPath` guard could have written one) or a route URL used as a
  cache key — the old worker's signature, since 1.14.1+ only ever writes
  `/index.html` — *together with* a shell pointing at chunks this build does
  not contain. `tests/serviceWorkerRecovery.test.js` pins the boundary, an
  ordinary upgrade included.
- **Homepage call-to-action buttons were `<button>` elements inside `<a>`.**
  Invalid HTML, and the two elements disagree about which one is the control:
  the accessible name is computed from the inner button while activation
  belongs to the outer link, and Enter and Space can land on different
  targets. "Start Solving", "Learn How It Works" and "Start Solving Now" are
  now links wearing the button styling, so each is a single element that
  announces as a link and behaves like one. `Button` already accepted an
  `asChild` prop and silently ignored it; it now renders its styling onto the
  child, which is how shadcn spells this — implemented by cloning the child
  rather than adding a Radix dependency the project does not otherwise carry.

## [1.23.0] - 2026-08-16

Fifth black-box pass: Settings (angle unit, decimal places) across every
solver, the update banner and offline flows in a real browser against a
production build, and the Progress bookkeeping. Decimal places were honoured
everywhere. The angle unit was only half-honoured, and the update banner
could be lost.

### Added

- **Angle results in degrees.** With the angle unit set to degrees,
  `arcsin(0.3)` answers `17.4576°` (was `0.3047` — radians, whatever the
  setting), `arcsin(1/2)` → `30°`, and trig equations are solved *in
  degrees* end to end: `sin(x) = 1/2` → `x = 30° + 360°n or x = 150° +
  360°n; on [0°, 360°): 30°, 150°`, with the reference angle, period and
  graph x-axis all in degrees. In radians mode the degree value is still
  noted (`π/6 (= 30°)`).
- **"Derivative of f at x = a"** evaluates the derivative at the point:
  `derivative of sin(x) at x = 1` → `f'(1) = cos(1) ≈ 0.5403`, `d/dx ln(x)
  at x = e` → `f'(e) = 1/e ≈ 0.3679`, `1/x at x = 0` → `f'(0) is undefined`.
  Before, `derivative of sin(x) at x=1` answered `f'(x) = 0` — the "at x=1"
  was read as `a·t·x = 1` — and `x^2 at x=1.5` under Derivatives claimed
  "infinitely many solutions — one equation cannot fix 3 unknowns".
- **"Expression at x = a"** under Algebra / Functions / Arithmetic
  substitutes and evaluates: `x^2 + 1 at x = 3` → `f(3) = 10`.
- The update banner has a **Later** button (updating reloads the page, so a
  student mid-problem can put it off) and is announced to screen readers.

### Fixed

- **`sin(30°)` was a syntax error** ("Syntax error in part °)") — mathjs has
  no degree token and the symbol reached it before the degree rewrite. Any
  `N°` in the input is now an angle in degrees: `sin(2*30°)`, `sin(30°) +
  cos(60°)`.
- **Angle unit = degrees ignored decimal arguments.** `sin(0.5)` and
  `tan(1.5)` were evaluated in radians under the degrees setting because the
  detector only recognised integer angles. Now `sin(0.5)` → `sin(0.5°)`.
- **`2cos(x) − 1 = 0` under Trigonometry fell to the numeric root scan**
  (five decimal roots, "more solutions in range") instead of the exact
  general solution — a regression from 1.22.0's routing: the trig-equation
  guard used a word boundary that `2cos(` does not have. Same fix for the
  Algebra-topic detector.
- **The update banner could be lost.** If a new version was installed and
  waiting and the page was reloaded instead of clicking Update, the banner
  never came back (`updatefound` does not fire for an already-installed
  worker) — the old version stayed until the next deploy. An already-waiting
  update is now offered on every load.
- **History filed routed problems under the dropdown's topic**: `d/dx x³`
  typed under Algebra was saved — and counted in Topics Covered — as
  Algebra. It is saved as what it was solved as.
- Inverse-trig steps said "Using the sine function (opposite / hypotenuse)"
  for `arcsin`; they now say inverse sine.
- Settings copy describes what the angle unit actually governs (reading and
  reporting angles in Trigonometry; calculus always uses radians).

### Verified (no change needed)

- Decimal places flow through every solver's numeric output (arithmetic,
  algebra roots and inequalities, definite integrals, limits, function
  analysis, trig).
- Offline: with the server stopped, the shell, every route, and a full solve
  (Algebrite, mathjs, KaTeX, charts) load from the precache — all 51 built
  assets are in the manifest.

## [1.22.0] - 2026-08-16

Fourth black-box pass: what happens when a problem is typed under the
"wrong" topic, natural-language wrappers, degenerate input, and the
solve → export → history round-trip. The round-trip was clean (Markdown,
JSON, CSV and history validation all faithful for the new content). The
routing side had a systemic problem: the topic dropdown was trusted
absolutely and the input's own intent was ignored.

### Changed

- **The input's intent wins over the dropdown.** Derivative notation
  (`d/dx`, "derivative of", `dy/dx`), integral notation (`∫`, "integrate")
  and limit notation (`lim`, `->`, "approaches") route to that solver under
  *any* topic; a single equation in one unknown routes to Algebra from any
  topic that doesn't own equations (trig equations stay in Trigonometry,
  `f(x) = …` / `y = …` stay in Functions); a variable expression under
  Arithmetic goes to Algebra. A routed result's first step says so: "Solved
  as Derivatives (you chose Algebra): the input uses derivative notation."
  Before: `d/dx x³` under Algebra "simplified" to `x³` (Solved); `x² = 4`
  under Integrals gave `∫(x²=4) dx = nil·x + C`; under Derivatives, `f′(x) =
  0`; `x²−4=0` under Trigonometry was "not a supported trig equation".

### Fixed

- **`d/dx sin(x)` lost its closing parenthesis** ("sin(x") — the extractor's
  optional trailing `\)?` ate it. Outer parentheses are now stripped only
  when they wrap the whole expression: `d/dx (x³) → x³`, `d/dx sin(x)·cos(x)`
  intact.
- **`2x + 3y = 6` answered "6".** The `y = …` extractor pattern grabbed
  "3y = 6" from inside the equation. It now requires a standalone `y`. And
  one equation in two unknowns is solved for one in terms of the other, with
  the explanation: `x = −3/2·y + 3` — "infinitely many solutions, one for
  every value of y, so we solve for x in terms of y". `solve for y: …` picks
  the variable; radicals are shown in real form (`x = ±(25 − y²)^(1/2)`, not
  `±i·(y² − 25)^(1/2)`).
- **`What is x if 2x + 5 = 11?` answered `x = 6/xif2`.** "What is x if / find
  y when / solve for x given" wrappers are read; a trailing "(solve for y)"
  is treated as an instruction, not part of the expression. "What is the
  limit of … as x approaches 0" (was `limitof…`) is read too.
- **A limit with no approach point silently assumed x → 0** (`x² + 1` under
  Limits → "lim (x→0) … = 1"). It now asks: "No approach point was given —
  a limit needs one (where does x go?)". A constant such as `tan(π/2)` still
  reports Undefined; a bare `lim` is a parse error.
- **A constant under Functions** (`sin(π/4)`, `5`) was analysed as "periodic"
  with a "horizontal asymptote". It is described as a constant function.
- **`=`, `x =`, `= 5`** answered "No real solution found"; they are parse
  errors ("An equation needs an expression on both sides"). `∫` alone: "There
  is nothing to integrate". `9999999999^9999` is an *overflow*, not ∞.
- `expand (x+1)²` was echoed back; it expands to `x² + 2x + 1`.
- The examples list labelled the arithmetic example "Other:" (from 1.21.2).

## [1.21.2] - 2026-08-16

A pass over the UI around the solver, which had not been re-checked since
the solver output changed shape (hole markers, endpoint extrema, extraneous-
root steps, ln|…| forms, π/√/≈ everywhere).

### Fixed

- **PDF export was garbled for essentially every current answer.** jsPDF's
  built-in Helvetica covers Latin-1 only, and anything else — `∫ π √ ≈ ≠ ≤
  ≥ ′ θ ∈ ℤ → − · ² ✓`, all of which today's solver output contains — was
  emitted as garbage glyphs, silently. Every string handed to jsPDF now
  passes through a transliteration to readable Latin-1 (`π → pi`,
  `√ → sqrt`, `≤ → <=`, `− → -`, `∫ → integral`, `′ → '`, `≈ → ~=`, …); a
  character with no mapping becomes a visible `?`, never a wrong glyph.
  Verified against the actual PDF content stream: no UTF-16 fallback runs.
  Markdown, JSON and CSV exports are UTF-8 and were already fine.
- **The Progress page scrolled sideways on a phone.** The history card's
  title / Export / Clear row could not wrap and forced the page 5 px wider
  than the viewport. The row wraps, and `<main>` takes `min-w-0` so no
  descendant can push the layout past the viewport again.
- The mobile header brand wrapped with an orphaned "by"; the byline is now
  its own line under the name.
- The examples list labelled the arithmetic example **"Other:"** (the raw
  topic key); it now uses the topic's display label, "Arithmetic".
- The functions graph's description panel repeated the Key features list in
  different words ("x-intercepts at −1" vs "Crosses the x-axis at x = −1")
  and omitted things the panel had. It now says what the panel does not —
  the overall shape ("A parabola opening upward", "Strictly increasing",
  "The curve breaks at its vertical asymptote") and the analysis window.
- The graph's Key features panel called `√(x−2)`'s endpoint minimum a
  "Local minimum" while the steps called it an endpoint minimum. Endpoint
  extrema now carry that distinction into the graph annotations and read
  "Absolute minimum at the domain endpoint (2, 0)".

## [1.21.1] - 2026-08-16

The Low tail from the third black-box pass, plus one classification bug
found while fixing it.

### Fixed

- Trig-equation solutions at π/8, π/18 and similar are shown exactly
  (`tan(2x) = 1 → π/8, 5π/8, 9π/8, 13π/8`; `sin(3x) = ½ → π/18, 5π/18, …`);
  the exact-angle formatter's denominators now cover halves and thirds of
  the standard angles. Same for inverse-trig results.
- `sin(2x)/sin(x)` → `2cos(x)` (identity table gains `2cos x`, `2sin x`).
- Scientific notation (`1e3`, `2.5e-2`) is read as one number; the constant
  `e` protector no longer splits it.
- Under Arithmetic, `2 x 3` reads the `x` between numbers as multiplication,
  with a step saying so (there are no variables in arithmetic).
- **Odd roots are real.** `x^(1/3)` and `x^(2/3)` under Functions claimed
  "domain: x ≥ 0" — mathjs's `pow` takes the complex principal value for a
  negative base — so the graph stopped at the origin. Numeric evaluation for
  graphs and analysis now rewrites `x^(k/n)` (odd n) to `nthRoot(x, n)^k`;
  the domain is all reals and the graph is the full curve. Even roots keep
  their restriction; Algebrite (derivatives, integrals) still sees the power
  form it understands.
- **`x^(4/3)` at 0 was called a cusp.** It is differentiable there
  (f′ = (4/3)·x^(1/3) → 0, just slowly), and the one-sided slopes at
  h = 1e⁻⁵ (±0.02) tripped the "slopes disagree" test. The classifier now
  checks whether the slopes *shrink* as h → 0 (stationary) or hold/grow
  (corner/cusp): `|x|` and `x^(2/3)` stay cusps, `x^(4/3)` and `x⁴` are
  stationary, `|x²−4|` gets cusps at ±2 and a smooth maximum at 0.

## [1.21.0] - 2026-08-16

Fixes from a third black-box pass (131 fresh problems against v1.20.1): all
four High findings and all six Mediums. Two of the Highs were regressions
from the previous release — called out as such below.

### Fixed

- **`e^(−x²) = 0` answered "x = −28.5, −28, …" — a regression from 1.20.0.**
  That release required a touch root to be a local minimum of |f|, but for
  |x| ≳ 27 `e^(−x²)` underflows to exactly 0 in floating point, so
  "0 ≤ 0 ≤ 0" passed. Both neighbours must now be *strictly* greater. Applied
  in the algebra scan and the functions intercept finder; genuine touch roots
  (`|x−1| = 0`, `x·eˣ = 0`, `(x−1)²`) still count.
- **`sin(45)^2` answered 0.988.** The degrees converter rewrote *every*
  integer in the expression, so the exponent became 2° too. Only the number
  inside each trig call is converted now: `sin(45)^2 → 1/2`, `2·sin(30) → 1`.
- **Extraneous roots were reported.** `x²/(x−1) = 1/(x−1) + 1` gave "x = 0 or
  x = 1"; x = 1 zeroes both denominators. Every solution is now substituted
  into the *original* sides, and any that leaves a side undefined is dropped
  with the reason: "x = 1 makes a denominator zero, so it is extraneous —
  introduced when the equation was multiplied through". `x/(x−2) = 2/(x−2)`
  → "No solution (every candidate makes the original equation undefined)".
- **`2X + 4 = 10` answered "No real solution found".** mathjs is
  case-sensitive, so the uppercase X was undefined at every sample. A lone
  uppercase letter is now read as its lowercase variable — after the
  combinatorics rewrite (`5C2` stays nCr), excluding E and any letter that
  is part of a name (`PI`) or a function (`C(5,2)`).
- **`∫x dx` was a parse error** ("∫ ? xdx"): with no bounds the integral sign
  and trailing `dx` reached the expression extractor. Both are stripped first.
- **"limit of (1+x)^(1/x) as x approaches 0" fused into `limitof(1+x)…`** and
  reported "does not exist". The `(find/evaluate/…) (the) limit of` prefixes
  are stripped; the answer is e.
- **`arcsin(2)` printed a raw complex number** (`1.5707963267948966 −
  1.3169578969248166i`). Inverse trig outside [−1, 1] is now "Undefined for
  real numbers — arcsin is only defined on [−1, 1]", status *undefined*.
- **`∫₀¹ 1/x dx` said "could not compute exactly (the antiderivative may have
  no elementary form)".** The antiderivative is ln|x|; the integral
  *diverges*. When F is unbounded at an endpoint where the integrand blows
  up, the answer is now "Diverges — the integral has no finite value
  (unbounded at x = 0)", with the improper-integral reasoning. Convergent
  endpoint singularities are computed: `∫₀¹ 1/√x dx = 2`,
  `∫₀⁴ 1/√(4−x) dx = 4` — Simpson's rule now uses a mesh graded toward a
  singular endpoint (x = a + (b−a)t³), which is what lets the exact FTC value
  pass the numeric cross-check there.
- **`1/sin(x)`'s domain line said "x ≠ 0"** while the asymptote line listed
  ±π, ±2π, …: the domain only knew the poles the grid hit exactly. Asymptote
  points now join the exclusion list, and isolated points read as one sorted
  list — "x ≠ −9.4248, −6.2832, −3.1416, 0, 3.1416, 6.2832, 9.4248" — rather
  than a chain of "and x ≠".
- **`∫(x+1)/(x²+2x) dx` was refused.** The denominator candidate was tried,
  but Algebrite normalised the ratio to `1/(2x²+4x)` in which `x²+2x` no
  longer appears literally for `subst`. For a denominator candidate D with
  numerator N the classic case is checked directly — N/D′ free of x ⇒
  k·ln|D| — giving `½·ln|x²+2x|`, `⅓·ln|x³+1|`, `ln|x³+2x|`.

## [1.20.1] - 2026-08-16

The last four (Low) items from the second black-box pass. With this
release every finding from both passes is closed.

### Fixed

- **Double-angle identities are recognised.** `2·sin(x)·cos(x)` was "already
  in simplest terms"; Algebrite's simplify knows the Pythagorean identity
  but not the double-angle family. A small table of canonical forms
  (`sin(2x)`, `cos(2x)`, `tan(2x)`, `sin²x`, `cos²x`, `sec²x`, `csc²x`, …) is
  now tried and the shortest one that is *numerically equal* to the input is
  used, with the identity named in the step. `cos²x − sin²x`,
  `1 − 2sin²x`, `2cos²x − 1` → `cos(2x)`; `1 + tan²x` → `sec²x`. Nothing is
  claimed where no shorter equal form exists (`sin x + cos x` stays).
- **Partial-fraction logs display in textbook form.** `∫1/(x²−1) dx` showed
  `½·ln|−1/(−x−1) + x/(−x−1)|`; the argument of every `log(…)` is now
  rationalized and, since it sits under `|…|` where a sign flip is exact,
  shown with the fewest minus signs: `½·ln|(x−1)/(x+1)|`,
  `¼·ln|(x−2)/(x+2)|`. Display only; every candidate is checked numerically
  equal in absolute value before it replaces the original.
- `7 mod 3` failed ("Undefined symbol mod3") because the parser strips every
  space, fusing the word operator; the numeric infix form is rewritten to
  `mod(a, b)` first. `12 choose 3` is recognised alongside `C(12,3)`/`12C3`.

## [1.20.0] - 2026-08-16

Fixes from a second black-box pass (117 fresh problems against v1.19.0):
its four High findings, both Mediums, and two small ones. All four Highs
were pre-existing — fresh inputs reached them, today's changes did not
introduce them — and three share one root cause.

### Fixed

- **A value that is merely small is not a root.** `e^x = 0` answered
  "x = −9 or x = −8.5 or … −7" (e⁻⁹ ≈ 1e⁻⁴ passed a loose |f| < 1e⁻³
  test), and `e^(−x²)` under Functions listed "x-intercepts at x = −10,
  −9.95, −9.9, …" — a fabricated feature. In both the algebra scan and the
  functions intercept-finder, a candidate that does not come from a sign
  change must now be a genuine touch root: |f| tiny *and* a local minimum
  of |f| (a decaying tail keeps getting smaller, so it never is). The
  back-substitution gate is 1e⁻⁶, not 1e⁻³. `e^x = 0`, `e^(−x) = 0`,
  `1/x = 0` → "No real solution"; `e^(−x²)` → "no x-intercepts";
  `|x − 1| = 0` still finds 1.
- **A root between two poles was stepped over.** `1/x + 1/(x+1) = 1`
  returned only x = 1.618; the second root, −0.618, sits between the poles
  at −1 and 0, and the 0.5-step scan saw only ∞ on one side of it. A gap
  that contains an undefined point is now re-scanned finely, and ±∞ is
  treated as undefined rather than as a huge finite value.
- **`tan(x)` claimed "domain: all real numbers" with no asymptotes.** No
  0.05 grid point lands on π/2 + kπ (irrational), so every sample was
  finite and nothing was ever undefined. Poles the grid steps over are now
  found from their signature — a sign change between adjacent samples with
  |f| large on both sides — and located by bisecting 1/f. tan, sec, cot,
  csc and off-grid rational poles like 1/(3x−1) all report their
  asymptotes, deduplicated across the symbolic and numeric sources, and the
  domain reads "all real numbers except x = …".
- **`∫_{−1}^{1} |x| dx` was refused** ("could not compute exactly"): the
  definite path only asked Algebrite's `defint`, which has no `abs`. When
  that fails it now falls back to the same per-term antiderivative machinery
  the indefinite path uses (abs, substitution, by parts) and applies the
  FTC itself, still cross-checked against Simpson and still preferring an
  exact symbolic value when Algebrite can form one from F —
  `∫₀¹ x·cos(x²) dx = ½·sin(1) (≈ 0.4207)`.
- **Denominators are substitution candidates.** `∫(2x+3)/(x²+3x+5) dx` and
  `∫eˣ/(1+eˣ) dx` were refused; u = the denominator gives `ln|x²+3x+5|`
  and `ln|1+eˣ|`.
- **No imaginary unit in a real integral.** `∫e^(x²) dx` returned
  `−½·i·√π·erf(i·x) + C` marked Solved — right via erfi, wrong to show. It
  is now refused as non-elementary ("involves the imaginary error function
  erfi"), and any complex-valued antiderivative is refused the same way.
- `x² = 0` answered "x = 0 or x = 0"; a repeated root is stated once, with
  its multiplicity.
- `.map(formatNumber)` passed the array index as the decimals argument, so a
  list of asymptotes printed as "−8, −4.7, −1.57, 1.571, …". Every value now
  prints at the same precision.
- An exact-zero sample was treated as a sign change against both
  neighbours, so `x³` reported "x-intercepts at x = −0.0001, 0, 0.0001".
- `sqrt(9−x²)`'s domain reads "−3 ≤ x ≤ 3", not "x ≥ −3 and x ≤ 3".
- `ln|…|` display now handles a nested log argument: `ln|1 + exp(x)|`,
  `ln|ln(x)|`.

## [1.19.0] - 2026-08-16

The presentation sweep — every remaining item from the QA report on v1.13.0.
With this release all 20 findings are closed.

### Changed

- **Exact-first numbers.** Rational arithmetic shows the fraction with the
  decimal alongside — `1/3 + 1/6 → 1/2 (= 0.5)`, `0.1 + 0.2 → 3/10 (= 0.3)`;
  constant expressions in e and π keep their exact form — `e^2 ≈ 7.3891`,
  `π/4 ≈ 0.7854`, `2π ≈ 6.2832` (only when the expression is built from
  e, π, digits and operators — `sin(π/6)` still gives its own value, `0.5`);
  integers and irrationals are unchanged. Trigonometry shows the special
  value first — `sin(π/4) → √2/2 (≈ 0.7071)`, `tan(π/3) → √3 (≈ 1.7321)` —
  and an inverse-trig result that lands on a multiple of π says so:
  `arcsin(1/2) → π/6 (≈ 0.5236)`, `arctan(−1) → −π/4 (≈ −0.7854)`.
- **Function analysis has a real "Final Answer".** It summarised nothing —
  it echoed the input. It now states the findings in reading order, only
  those actually established: `f(x) = x² − 4x + 3: domain: all real numbers;
  y-intercept (0, 3); x-intercepts at x = 1, 3; vertex (2, −1) (minimum), axis
  x = 2.` Cusps, endpoint extrema, holes, asymptotes and inflections all
  appear when present.
- **The integration fallback distinguishes two different claims.** "No
  elementary closed form, or beyond this engine" bundled a theorem with a
  shrug. Non-elementarity is now asserted only for the integrands in the
  known list (Fresnel, erf, Si); everything else says "MasterMath could not
  solve this integral symbolically" and that this is a limitation of the
  solver, not a statement about the mathematics.
- The Solver page no longer says "Enter *any* precalculus or calculus
  problem" — it now reads "Choose a topic and enter a supported math problem
  — from arithmetic and algebra through precalculus and calculus".
- The homepage's export line no longer claims CSV for individual solutions:
  solutions export as PDF, Markdown or JSON; the whole history as CSV too.

### Added

- **Percent notation.** `50% of 80 → 40` and a bare `25% → 1/4 (= 0.25)`, with
  a step explaining "per hundred". This is notation, not natural language —
  the app still does not parse sentences, and says so in its placeholders.

### Fixed

- The Progress page showed authoritative-looking `0` totals while history
  was still loading. The three stat cards now show `—` (with `aria-busy`)
  until the local history has loaded.

## [1.18.0] - 2026-08-16

QA report item 5 — the last finding with real mathematical depth — plus a
guard bug found on the way.

### Added

- **u-substitution.** `x·cos(x²)` was refused as "no elementary closed form,
  or beyond this engine". Algebrite's integrator has no substitution step; the
  solver now supplies one (`substitutionSolver.js`): candidate inner
  functions are the arguments of function calls, the calls themselves
  (`sin(x)`, `ln(x)`), power bases and `e^(…)` exponents; for each, the
  integrand is divided by g′(x) and rewritten in u, and if x has vanished it
  is integrated in u, back-substituted, and **verified by differentiation**
  before anything is reported. The steps read the way it is taught — choose
  u, compute du, rewrite, integrate in u, substitute back, check. Now solved:
  `x·cos(x²) → ½sin(x²)`, `x·sin(x²) → −½cos(x²)`, `2x·e^(x²) → e^(x²)`,
  `sin²x·cos x → ⅓sin³x`, `cos x / sin x → ln(sin x)`, `ln(x)/x → ½ln²x`,
  `1/(x·ln x) → ln(ln x)`. Products are tried as substitutions before
  integration by parts, so `2x·e^(x²)` no longer takes a by-parts detour
  through `erf(ix)`.
- **∫|ax + b| dx.** Algebrite has no `abs`, so `∫|x| dx` was refused. Now
  `∫|x| dx = x·|x|/2 + C` (and `|ax+b|` with constant multiples), with the
  piecewise reasoning in the steps and an exact fractional coefficient — a
  float here made Algebrite's simplification of a mixed sum go floating-point
  (`x^2.0`). Verified numerically; a non-linear `|…|` is not claimed.

### Fixed

- **Algebrite failure text was accepted as a result.** Algebrite reports some
  failures by *returning* text rather than throwing — `Unsupported function
  abs`, `Stop: integral: sorry, could not find a solution` — and the wrappers'
  guard only knew `stop|error|nil`, so "Unsupported function abs" was taken
  as an antiderivative and then rejected downstream in confusing ways. One
  shared `isAlgebriteFailure` now backs every solver's Algebrite wrapper.
- The integral trust gate handles results Algebrite can differentiate only
  partly (an unevaluated `d(abs(x),x)` inside the derivative) by falling
  through to a numeric derivative check instead of failing closed; and
  Algebrite's `sgn` is aliased to mathjs's `sign` so its derivatives of
  abs-bearing results can be checked numerically.

## [1.17.0] - 2026-08-16

QA report items 3, 4, 8, 9 and 10: domain bookkeeping and the extrema logic
— the findings that gave mathematically wrong or incomplete analyses.

### Fixed

- **Identities keep their domain.** `1/(x-1) = 1/(x-1)` returned "All real
  numbers", including x = 1 where the original equation is undefined. The
  restrictions are now read off the *original* sides before anything is
  simplified: "All real numbers with x ≠ 1 (identity on its domain)", with a
  step that names where the equation is undefined and why the simplified
  0 = 0 doesn't get to reinstate it. Works for poles, radicands and logs —
  `sqrt(x-2) = sqrt(x-2)` gives x ≥ 2, `ln(x) = ln(x)` gives x > 0 — and a
  plain identity like `2x+3 = 2x+3` still reads "All real numbers".
- **Identities on restricted domains no longer report grid points as
  solutions.** `sqrt(x-2) = sqrt(x-2)` used to answer "x = 2 or x = 2.5 or
  x = 3 …": the constant-difference probe needed five defined samples and
  most of its fixed probe points sat where sqrt is undefined, so the identity
  went unrecognised and the numeric scan called every point a root. The
  probe now sweeps densely before giving up.
- **Cusps are named as cusps.** `abs(x)`'s minimum at (0, 0) was attributed
  to f′(x) = 0; the derivative does not exist there. Each extremum now
  records how it arises — stationary (f′ = 0) or corner/cusp (one-sided
  slopes disagree) — and the step says explicitly that a cusp minimum is a
  critical point but *not* a stationary point.
- **Domain endpoints are extrema too.** `sqrt(x-2)` said "No local extrema",
  missing (2, 0). Finite domain edges where f is defined are now checked and
  reported in their own words — "Absolute minimum at the domain endpoint
  (2, 0): … this is where the graph begins — and since f is increasing from
  there, no other value is lower" — rather than folded into the local-extrema
  list, since they are not two-sided local extrema. "Absolute" is claimed only
  when f is monotonic on its domain; `sqrt(4-x²)` gets its stationary maximum
  at (0, 2) plus endpoint minima at ±2 with no absolute claim.
- **`ln(x)`'s domain wording is right.** "undefined for x < 0" omitted 0. Each
  undefined region now knows whether its edge is itself undefined, so ln(x)
  reads "undefined for x ≤ 0 — so the domain is x > 0" while sqrt(x-2), which
  is defined at 2, reads "undefined for x < 2 — so the domain is x ≥ 2".
- **Removable discontinuities are explained and drawn.** `(x²-1)/(x-1)` said
  only "undefined for x = 1". It now reports "Hole (removable discontinuity)
  at (1, 2) … Simplifying, f(x) = x + 1 for every x ≠ 1: a common factor
  cancels, but the original is still undefined at x = 1", distinguishes it
  from an asymptote (both one-sided limits exist and agree), draws a hollow
  marker labelled "hole" on the graph, and includes it in the graph's text
  description.

### Changed

- The domain/undefined-region finder is now shared (`findUndefinedRegions`
  and `formatRestriction` in `solverUtils.js`) between the algebra and
  functions solvers, so both describe restrictions the same way.

## [1.16.1] - 2026-08-16

QA report items 6 and 7: the two findings that silently produced wrong
"Solved" answers for inputs students actually type.

### Fixed

- **`asin`, `acos`, `atan` behave exactly like `arcsin`, `arccos`, `arctan`.**
  Algebrite only knows the long names, so the short aliases came back as the
  unevaluated operator — `f'(x) = d(asin(x),x)`, marked Solved. The aliases
  are now normalised once, in `parseMathExpression`, upstream of every
  solver, which fixes derivatives, integrals, functions and trig alike (the
  report only tested derivatives; integrals and functions had the same gap).
  `sin^-1(x)`, `sin^(-1)(x)` and `sin⁻¹(x)` normalise too; `asinh` and `x^-1`
  are left alone.
- **An unevaluated derivative or integral is never reported as solved.**
  When Algebrite cannot differentiate or integrate something it does not
  throw — it hands the operator back: `d(f, x)`, `integral(f, x)`. Both
  solvers now detect that (`isUnevaluatedOperator` in `solverUtils.js`) and
  return an honest *unsupported* envelope. This mattered for integrals in
  particular: the existing derivative trust gate did not catch it, because
  `d(integral(f,x),x)` simplifies straight back to `f` and passes.
- **Unknown function names no longer hijack the variable.** `erf(x)`
  differentiated as `f'(f) = 0` — the variable extractor took the "f" of
  "erf" as the variable. Multi-letter names directly before "(" are now
  excluded as candidates (single letters stay: `x(x+1)` is implicit
  multiplication). `erf(x)` now gives `2e^(−x²)/√π`; a function neither
  engine knows is refused, not "solved" with respect to one of its letters.

## [1.16.0] - 2026-08-16

The first fixes from the external QA report on v1.13.0 (98 problems, seven
topics): its one critical finding, plus the capability that finding was
missing.

### Fixed

- **`sin(x) = 1/2` under Trigonometry displayed minified JavaScript as the
  final answer — under a green "Solved" badge, and saved to history as a
  solved problem.** An equation skipped the simplifier and reached
  `math.evaluate`, which reads `sin(x) = 1/2` as a *definition* of a function
  named `sin` and hands back the function object; stringifying it produced
  the source of mathjs's `typed-function` wrapper. Two fixes, both needed:
  - Equations are routed to the new trig-equation solver before anything can
    reach the evaluator (below).
  - `finalizeResult` in `api.js` — the gate every solver's output already
    passes through — now refuses any answer or step that is not presentable
    text: a function, object or array, or a string shaped like source code
    (`function name(...) {`, an arrow with a body, `[object Object]`,
    `[native code]`). Such a result is replaced with an honest *unsupported*
    envelope and never marked solved. The pattern is deliberately
    code-specific, so prose such as "return to the original variable" or "the
    arguments of the trig functions" is never mistaken for a leak. Verified
    across all seven topics: zero false refusals.

### Added

- **Trigonometric equations.** `A·f(kx) + B = C` for f ∈ {sin, cos, tan}
  — `sin(x) = 1/2`, `2cos(x) − 1 = 0`, `tan(2x) = 1`, `√3 = 2sin(x)`,
  `tan(x/2) = √3` — with the trig term isolated first, the reference angle
  given exactly for special values (π/6, 2π/3, √3/2 …), the full general
  solution (`x = π/6 + 2πn or x = 5π/6 + 2πn`, `x = πn`, `x = π/2 + πn`),
  the solutions on [0, 2π) with the kx argument divided (or multiplied)
  through, and a graph of the curve against `y = c` with those solutions
  marked. Every listed solution is substituted back into the original
  equation before it is reported. `sin(x) = 2` is "no real solution", not an
  error. Out-of-family equations — `sin²(x) = 1/4`, `sin(x) = cos(x)`,
  `sin(x²) = 0` — are refused with an explicit "not supported yet", never
  mis-solved.
- The same equations typed under **Algebra** get the same exact treatment
  (previously five decimal roots from a numeric scan); out-of-family
  equations still fall through to the numeric scan.
- `sin(x) = 1/2` joins the Trigonometry examples and placeholder.

## [1.15.0] - 2026-08-16

### Added

- **The whole app is available offline after one visit.** The service
  worker now precaches every hashed asset the build produced — all route
  chunks, the lazily loaded solver modules, mathjs / Algebrite / Recharts /
  jsPDF, both stylesheets, and the KaTeX fonts — at install time. Before,
  assets were cached only when first fetched, so a route you had not opened
  while online (the routes are code-split) had nothing to load from and hit
  the error boundary. Verified with the server stopped: the Solver, never
  opened online in that session, rendered and solved a derivative and a
  definite integral, with typeset maths and a graph, entirely from cache.
  - The manifest is generated at build time by `stampServiceWorker` in
    `vite.config.js` (the filenames carry content hashes) — 50 assets,
    ~3.7 MB raw, ~1 MB over the wire, fetched once in the background.
  - Unchanged assets are **reused from the previous worker's cache** rather
    than re-downloaded, so a release that doesn't touch mathjs doesn't cost
    every user 1 MB again. Verified by deleting the mathjs chunk from the
    server and installing a new worker: the new cache still held the real
    script, copied across.
  - Precaching is best-effort: assets are fetched individually and a miss
    never fails the install; the fetch handler still caches anything absent
    the first time it is requested online.

### Fixed

- Cache lookups ignore the `Vary` header. Some servers send `Vary: Origin`
  on static files, and Vite's module preloads carry an `Origin` header while
  the worker's precache fetches do not, so a strict match refused entries the
  precache had just stored and an offline route load returned 503 with the
  file sitting in the cache. Everything cached is content-addressed or the
  single app shell, so the same bytes are correct for every requester.
  (Netlify does not currently send `Vary` on assets; this hardens against a
  hosting change and matched what was observed under `vite preview`.)

## [1.14.1] - 2026-08-16

### Fixed

- **Blank page for returning visitors after a deploy.** Two service-worker
  defects compounded. (1) Navigations were served cache-first from an
  `index.html` frozen at the worker's install time — the "background
  revalidation" wrote its fresh copy under the request URL, never under the
  `/index.html` key that navigations read — so a worker that activated after
  a later deploy served a shell pointing at hashed chunks that no longer
  existed. (2) Netlify's SPA rewrite answers any unknown path with
  `index.html` and a **200**, so a request for a vanished chunk came back as
  HTML; the browser refuses to run HTML as a module script (blank page, no
  console error), and `fetchAndCache` — which trusted any 200 — stored that
  HTML under the `.js` URL, poisoning the entry for the life of the worker.
  Three deploys in quick succession on 2026-08-16 widened the window and
  surfaced it.

  Now: navigations are **network-first** (the shell is a few KB and is the
  one file that must agree with the server), with the cached copy used only
  when offline; a response whose body type doesn't match its filename
  (HTML for `.js`/`.css`) is never cached and, for scripts and stylesheets,
  is reported to open tabs as a stale shell, which reload **once** (guarded
  via `sessionStorage`) to pick up the current version; and the worker
  re-fetches `/index.html` on activation, so a worker installed before a
  deploy does not carry a dead shell into service. Verified end to end
  against a local SPA-fallback server: a deploy under a live worker with a
  populated cache now renders the new build on a plain reload, HTML-for-JS
  is refused by the cache and triggers exactly one recovery reload, and the
  offline shell fallback still works.

  Users already stuck on the blank page: a hard reload (⌘⇧R) loads the
  current version, and the update banner then installs this worker.

## [1.14.0] - 2026-08-16

Third accessibility pass. The graph gets a text alternative — a new
capability, hence the minor bump — and the last structural gaps from the
audit are closed: menu semantics, notification timing, and the heading
outline.

### Added

- **The graph can be read, not just seen.** `src/lib/graphDescription.js`
  turns the same annotation data the chart is drawn from into prose: the
  chart wrapper is exposed as one `role="img"` named by a summary ("Graph
  of f(x) = x² − 4x + 3. Line chart with 3 key features marked: Local
  minimum at (2, −1). Crosses the x-axis at x = 1 and x = 3. Crosses the
  y-axis at y = 3."), and a collapsible **Key features** panel beneath the
  chart lists the same points for everyone. It covers extrema, intercepts,
  asymptotes, equation solutions, the limit guideline and marker, the
  definite-integral region, the system intersection point, inequality
  intervals, and the secondary curve. It describes only what the solver
  annotated — it never infers features from the sampled points, since a
  fabricated feature is worse than none. Eleven unit tests pin the wording.
- The graph's icon-only controls carry `aria-label`s (previously `title`
  only) and are grouped as "Graph view controls".

### Fixed

- **The export menus are real menus.** The dropdown had no roles at all;
  the items were reachable only because they happened to be buttons. Now
  the WAI-ARIA menu-button pattern: `aria-haspopup="menu"` /
  `aria-expanded` / `aria-controls` on the trigger, `role="menu"` with a
  name on the popup, `role="menuitem"` on items, focus moves into the menu
  on open (ArrowDown/Enter/Space → first item, ArrowUp → last), arrow keys
  rove and wrap, Home/End jump, Escape closes and returns focus to the
  trigger, and Tab closes on the way out. Items are `tabIndex=-1`, so the
  menu is one tab stop.
- **Notifications can be read in time (WCAG 2.2.1).** Every toast used to
  vanish after 3 seconds with no way to hold it. Errors and warnings now
  persist until dismissed — they carry something the reader must act on —
  and are announced assertively (`role="alert"`). Success and info still
  auto-dismiss, but at 6 seconds, and the countdown pauses while the toast
  is hovered or focused, resuming from where it left off.
- **One h1 per page, no skipped levels.** The header and sidebar brand text
  were `h1`/`h2` on every page, on top of each page's own `h1`; they are
  now plain text (they are home links, not headings). `CardTitle` defaults
  to `h2` — a card sits directly under the page title — and takes `as="h3"`
  on Home, where the cards live under `h2` sections. The FAQ questions
  jumped `h1 → h3` and the "Why Choose MasterMath?" points jumped
  `h2 → h4`; both are corrected. Verified: exactly one `h1` and zero level
  skips on all nine routes.

## [1.13.3] - 2026-08-16

Second accessibility pass, covering perceivability: contrast, motion
sensitivity, and focus visibility. Follows the operability fixes in 1.13.2.

### Fixed

- Text contrast now meets WCAG AA everywhere. The problem-input placeholder
  was 2.54:1 against white — and it is where the input-format examples live,
  so the readers who most need the hint could least read it. Now 4.83:1. The
  step-through counter ("Step 3 of 7") was 2.54:1 in light and 3.04:1 in
  dark; now 4.83:1 and 5.78:1. The graph placeholder had no dark-mode colour
  at all, leaving it at 3.04:1 on the dark card; now 5.78:1. The Feedback
  email field, which relied on the browser's default placeholder colour, now
  matches the rest of the app. Verified across seven routes in both themes:
  zero remaining AA text failures.
- The focus ring is visible again. `Button` asked for `ring-ring` and
  `ring-offset-background` — shadcn tokens this project never defined in its
  Tailwind config, so they compiled to nothing and every button silently fell
  back to Tailwind's default translucent blue, all but invisible on the blue
  and indigo gradient buttons. Replaced with explicit indigo ring colours and
  a theme-aware offset.

### Added

- `prefers-reduced-motion: reduce` is honoured (WCAG 2.3.3). Sidebar slides,
  hover fades and the update banner's bounce collapse to instant state
  changes. The busy spinner is deliberately exempt — it is the only signal
  that work is in progress — but slows to 1.5s so it does not draw the eye.
  Framer Motion sits outside CSS control, so the solution card and its step
  reveals opt out through `useReducedMotion` in `SolutionDisplay`, which is
  the only component that uses it; handling it there rather than app-wide
  keeps Framer Motion inside the lazy solver chunk.
- `forced-colors: active` support for the gradient headings. They paint
  their colour into the text's own fill and set the text transparent, which
  made them vanish outright in Windows High Contrast Mode; they now fall
  back to a plain system-coloured heading.

## [1.13.2] - 2026-08-16

Accessibility pass over the app shell and shared controls. Seven defects
that made the app unusable — or in places silent — for keyboard and screen
reader users.

### Fixed

- **Math is no longer silent to screen readers.** `MathText` rendered KaTeX
  with `output: "html"`, which emits only the visual span that KaTeX itself
  marks `aria-hidden`. Every expression in every step and final answer was
  announced as nothing. Restored to KaTeX's default `htmlAndMathml`, so the
  MathML copy carries the content.
- **The topic picker is keyboard-operable.** Options were `<div>`s with a
  click handler — not focusable, no roles — so the required topic could not
  be chosen without a mouse. Rebuilt on the ARIA combobox/listbox pattern:
  `role="combobox"` with `aria-expanded`/`aria-haspopup`/`aria-controls`,
  `role="option"` with `aria-selected`, arrow keys, Home/End, Enter/Space to
  choose, and Escape to dismiss, tracked via `aria-activedescendant`.
- **Form labels point at real elements.** The `<label for>` on the Solver
  topic select and both Feedback selects referenced ids that existed nowhere
  in the DOM. `Select` now accepts an `id` for its trigger, and the trigger
  is named via `aria-labelledby`.
- **The sidebar toggle has an accessible name** — previously a bare button
  wrapping an SVG, announced only as "button". Now labelled, with
  `aria-expanded` and `aria-controls`.
- **A collapsed sidebar leaves the tab order.** It was hidden with `w-0
  overflow-hidden`, which hides nothing from assistive tech, so keyboard
  users tabbed through seven invisible links before reaching the page. Now
  marked `inert` (plus `aria-hidden`) when closed.
- **The skip link works.** Its off-screen position was an inline style, which
  outranks any stylesheet rule, so the `:focus` rule could never bring it
  back on screen — it had never been visible. Both states now live in
  `index.css`, and `<main>` takes `tabIndex={-1}` so activating it moves
  focus rather than just scrolling.
- **The confirm dialog is a real dialog.** No role, no name, no focus
  management — Tab walked straight behind the backdrop, and this is the
  gate on "clear all history". Now `role="dialog"` + `aria-modal` with
  `aria-labelledby`/`aria-describedby`, initial focus on Cancel, a Tab trap,
  Escape to cancel, and focus restored to whatever opened it.

## [1.13.1] - 2026-08-15

### Changed

- Initial page load is ~10× smaller: 81 KB of JavaScript (gzipped) instead of
  860 KB. Every visitor — including one who only opened the landing page or a
  policy page — used to download mathjs, Algebrite, Recharts and jsPDF
  (~2.4 MB raw) before anything rendered.
  - Routes are split with `React.lazy`, so a page's code is fetched when it is
    opened. `Home` stays eager, since deferring the landing page would only
    add a round trip.
  - The graph panel loads Recharts the first time a solution actually has a
    graph to draw, rather than on every visit to the solver.
  - jsPDF is imported on demand inside the PDF export functions, so only users
    who choose "Export as PDF" pay for it. CSV, JSON and Markdown exports are
    unaffected.
  - `manualChunks` now names every module the entry chunk shares — React,
    Vite's preload helper, Rollup's CommonJS interop shims and the small
    styling/icon helpers. Previously these were folded into whichever chunk
    Rollup found convenient (React ended up inside `charts`, the preload
    helper inside `pdf`), which forced the entry chunk to statically import
    those bundles and made Vite preload them from `index.html`.
- History exports tell the truth about outcomes, matching the solution card.
  History holds every outcome except parse errors, so it contains results the
  solver could not solve; the CSV, Markdown and PDF exports presented all of
  them as answers.
  - The CSV gains a `Status` column, and the Markdown and PDF exports label
    any entry that was not solved and head its text "Result" rather than
    "Solution".
  - "Total Problems Solved: N" becomes "Total Problems: N", with a
    "(solved: M)" breakdown whenever the two differ.

### Security

- Exported CSVs no longer let a saved problem be run as a spreadsheet formula.
  Cells beginning with `=`, `+`, `-`, `@`, tab or carriage return are prefixed
  with an apostrophe so the spreadsheet treats them as literal text. A maths
  app produces such cells routinely — "-3*x + 6 = 0" is a formula to Excel —
  and problems are free text, so they can also be crafted deliberately. Every
  field is now quoted as well, so a locale whose date format contains a comma
  cannot shift the columns.

### Fixed

- `validateMathInput` no longer rejects legitimate mathematics. Its
  "dangerous content" patterns blocked nothing reachable — React escapes what
  it renders, KaTeX runs with `trust: false` over solver output, and the
  exports are plain text — but the event-handler pattern `/on\w+\s*=/i`
  matched the "on" inside "constant", so "constant = 5" was refused as
  "Invalid input detected" with no explanation.
- The solver is now given the same string that was validated. `ProblemInput`
  sanitized the input, validated the sanitized copy, then solved the raw text,
  so the two could differ. Sanitizing no longer strips `<...>` spans either:
  that pass deleted everything between a `<` and a later `>`, quietly turning
  "x < 5 and x > 1" into "x  1".
- Exporting a solution now describes the solution on screen. The export used
  the live contents of the problem box and topic picker, so editing either
  after solving produced a file whose problem statement did not match its
  answer.
- The storage helpers in `api.js` no longer discard the reason a call failed.
  A validation failure is reported as itself ("Invalid topic selected")
  instead of being flattened into "Failed to save problem. Please try again.",
  and genuine storage failures still show that generic message but now carry
  the original error as `cause`.

- A failure to save a solved problem to history is no longer reported as a
  failed solve. Storage can fail for reasons unrelated to the mathematics
  (quota exceeded, private browsing, an evicted database); the solution stays
  on screen and the message now says the history save failed, instead of the
  misleading "Failed to solve problem. Please try again."
- Toasts raised in the same millisecond no longer collide. Ids came from
  `Date.now()`, so two simultaneous notifications shared a React key and
  dismissed each other.
## [1.13.0] - 2026-07-21

Phase 1 of the mathematical state semantics architecture
(`docs/future-work/MATH-STATE-SEMANTICS.md`): every solver result now
carries a typed status, and the UI tells the truth about outcomes.

### Added

- Solution envelope (`src/lib/solutionEnvelope.js`): every result carries a
  `status` — `solved`, `parse_error`, `unsupported`, `undefined`,
  `indeterminate`, or `overflow` — enforced by the result gate in `api.js`.
- Status badge on the solution card, with status-matched styling: green is
  reserved for real solves, amber for honest non-answers (unsupported /
  undefined / indeterminate / overflow), red for unreadable input with a
  "What went wrong" card.
- Non-elementary integrals are now told the truth: ∫sin(x²)dx reports the
  Fresnel S function instead of blaming the input's formatting; e^(−x²)
  reports erf. Failure messages never suggest a formatting fix when the
  input parsed correctly.
- Parse guards in the Functions and Limits solvers: unreadable input fails
  loudly instead of being sampled into a fabricated analysis ("f(x)=x^^2"
  echoed as a success; a false "one-sided limits disagree" claim).
- Contract test suite (`tests/envelope.test.js`) turning the July 2026
  black-box review's failure cases (D7, I5, I7, T10, F7, M1, M2) into
  permanent regressions.

### Changed

- The success toast fires only for actual solves; parse errors toast red,
  engine limitations toast amber ("Problem solved successfully!" no longer
  appears on failures — the worst-scored finding in the July 2026 review).
- Failed parses are no longer saved to problem history, and history entries
  record the real outcome instead of a hardcoded "Solved successfully".
- Solver failure messages carry the specific cause (from the math engine)
  instead of five generic syntax tips; systems/inequalities/definite-
  integral refusals state their reason as the answer.
- Exports label non-solved results with their status; a failed solve's PDF
  no longer reads like an answer.

### Added
- **Integration by parts walkthrough** — `∫x·cos(x) dx`, `∫x³·sin(x) dx`,
  `∫eˣ·sin(x) dx`, `∫ln(x) dx`, `∫arctan(x) dx` and friends now show the full
  derivation: the LIATE choice of u and dv, du and v, and the
  `∫u dv = uv − ∫v du` line for each round
- **Repeated by-parts now computes** — `x³·sin(x)` (which Algebrite fails
  outright) recurses through three rounds to a direct base case
- **Cyclic by-parts now computes** — `eˣ·sin(x)` / `eˣ·cos(x)` are solved
  algebraically: the walkthrough shows the original integral reappearing and
  moves it to the left to solve for it
- **Per-term walkthroughs** — a by-parts term inside a sum
  (`x³·sin(x) + x²`) gets its own labelled walkthrough
- Steps render through KaTeX where possible, plain text otherwise

### Changed
- Indefinite integrals are now computed term by term, so a single hard term
  no longer sinks the whole integral. Every antiderivative is differentiated
  back and checked against the integrand before it is shown; anything that
  fails falls back to Algebrite or an honest "unable to compute"

### Fixed
- Numeric evaluation now understands `arcsin`/`arccos`/`arctan` (aliased to
  mathjs's `asin`/`acos`/`atan`), so graphs and verification of inverse-trig
  expressions no longer silently fail

## [1.11.0] - 2026-07-12

### Added
- **Inequalities** — solve linear, polynomial, and rational inequalities with
  `<`, `>`, `≤`, `≥` by the sign-chart method: `x^2 - 4 > 0` → `x < -2 or
  x > 2`, `2x + 3 < 7` → `x < 2`, `(x-1)/(x+2) >= 0` → `x < -2 or x ≥ 1`.
  Worked steps show moving to one side, finding the critical points, and the
  sign on each interval; the answer is given in both inequality and interval
  notation
- **Correct endpoints** — a root is closed for `≤`/`≥` and open for `<`/`>`,
  and a denominator zero (pole) is always excluded. All-real-numbers,
  no-solution, and single-point (`x^2 ≤ 0` → `x = 0`) cases are named
  correctly
- **Sign-chart graph** — plots the expression with its zeros marked, breaks
  drawn as dashed lines, and the solution ranges shaded (new graph annotation
  `shadedRegions`)
- Compound inequalities (`a < x < b`) are refused clearly for now

### Changed
- Algebra input containing a comparison operator is routed to the inequality
  solver from the raw text; equations, systems, factoring, and simplification
  are unaffected

## [1.10.0] - 2026-07-12

### Added
- **Systems of equations** — solve a 2×2 linear system like
  `2x + 3y = 6; x − y = 4` and get exact fractions (`x = 18/5, y = −2/5`),
  not decimals. Worked steps show the substitution; the solution is checked
  by substituting back into both equations before it is reported. Accepts
  semicolon-, comma-, newline-, or "and"-separated equations, any two
  variable names, and "solve the system …" phrasing
- **The three system outcomes** are named correctly: a unique solution, *no
  solution* (parallel lines), or *infinitely many* (the two equations are the
  same line) — the classic elimination pitfall of reading "0 = 0" as "no
  solution" is handled
- **Intersection graph** — both lines are plotted with the solution point
  marked where they cross (new graph annotation `intersection`)
- Non-linear systems, three-variable systems, and anything that isn't a clean
  2×2 linear system are refused clearly instead of mis-solved

### Changed
- Algebra input with two or more equations is routed to the new systems
  solver from the raw text (before single-expression extraction); single
  equations, factoring, and simplification are unaffected

## [1.9.1] - 2026-07-12

Presentation polish — the three cosmetic nits noted in the July 2026
production audit. Each fix keeps the correctness discipline (the exact form
is numerically re-checked before it is shown).

### Changed
- **Exact-fraction limits** — removable limits now report the exact value
  (`lim x→0 (sin x − x)/x³ = −1/6`, `(1−cos x)/x² = 1/2`) instead of a rounded
  decimal (`−0.1667`, `0.5`). Clean integers stay integers; the fraction is
  confirmed to match the verified numeric value before it is displayed, and
  renders as a proper KaTeX fraction
- **Oscillation wording** — a limit that fails because the function oscillates
  (`sin(1/x)`, `cos(1/x)`) now says so explicitly, rather than blaming
  "one-sided limits disagree." A genuine jump (`|x|/x`) still reads
  "the one-sided limits disagree" — the two DNE reasons are no longer conflated

### Fixed
- **Simplification never grows the expression** — `(x²−9)/(x+3)` now
  simplifies to `x−3` (via Algebrite) instead of mathsteps' longer split form
  `x²/(x+3) − 9/(x+3)`. The solver gathers candidate simplifications from
  mathsteps, Algebrite, and math.js, verifies each is equivalent, and picks
  the shortest — so a result is never longer than what was typed; genuinely
  simple inputs are left alone

## [1.9.0] - 2026-07-12

### Added
- **Definite integrals** — `∫_0^1 x^2 dx`, `∫_0^pi sin(x) dx`, and
  "x^2 from 0 to 3" now evaluate to an exact value (`1/3`, `2`, `9`) via the
  Fundamental Theorem of Calculus. The steps show the antiderivative F, its
  values at each bound, and the subtraction F(b) − F(a). Previously these
  refused clearly ("not supported yet"); this replaces the honest refusal
  with a real capability
- **Improper-integral guard** — an integral across a discontinuity
  (`∫_{-1}^{1} 1/x dx`) is detected and refused instead of reporting
  Algebrite's meaningless complex value. Every definite result is
  independently confirmed by Simpson's-rule quadrature before it is shown;
  the two methods must agree or the solver refuses
- **Shaded-area graphs** — a definite integral graphs the integrand with the
  interval [a, b] shaded and its bounds marked, since the integral *is* that
  signed area
- KaTeX now typesets definite integrals with their bounds (`\int_{a}^{b}`)

### Changed
- The integrals solver now receives the raw problem text (like limits do) so
  it can read bounds before notation is normalized; indefinite integrals are
  unaffected

## [1.8.1] - 2026-07-12

Fixes every defect from the July 2026 production audit of v1.8.0
(`docs/evaluations/2026-07/PRODUCTION-AUDIT-v1.8.md`). All three confident-
wrong answers lived in one place — the algebra solver's numeric fallback,
the last path without a verification gate.

### Fixed
- **Radical equations** — `sqrt(x) = 5` answers x = 25 instead of five scan
  artifacts near −100. The scanner treats non-real values (√ of a negative)
  as out-of-domain instead of feeding NaN sign comparisons, and every
  candidate root must survive back-substitution before it is reported
- **Identities** — `2(x+3) = 2x+6` answers "All real numbers" instead of
  five arbitrary grid points
- **Contradictions** — `5x−7 = 5x+2` states "No solution (the two sides are
  never equal)" confidently instead of hedging about the searched range
- **Absolute-value bars** — `|x−3| = 5` now parses (`|…|` → `abs(…)`) and
  solves: x = −2 or x = 8 (was "No real solution found")
- **Quartic roots** — `x⁴ − 16 = 0` displays x = ±2, ±2i instead of raw
  `(−1)^(1/4)` principal-root notation (each root verified by
  back-substitution)
- Periodic fallback equations (`sin(x) = 0`) show the five roots nearest
  zero, not the five nearest −100

### Added
- `tests/corpus/additions.csv` — post-evaluation acceptance rows (the audit
  failures plus a never-invent-roots guard), loaded by the corpus harness
  alongside the original 91-row evaluation (97 rows, 100%, zero
  confident-wrong)

## [1.8.0] - 2026-07-12

### Added
- **Tutor mode (step-through)** — a "Show all / Step through" toggle on the
  step-by-step solution. In step-through mode steps are revealed one at a
  time via a "Reveal next step" button (with a "Reveal all" shortcut and a
  "Step X of N" counter), and a prompt invites the student to predict the
  next move before revealing it. The final answer, key insights, and common
  mistakes stay hidden until every step has been revealed, so it teaches
  rather than lets you copy the answer. Defaults to "Show all"; the toggle
  only appears for multi-step solutions.

## [1.7.0] - 2026-07-12

The Wave 1 "quality tail" from the July 2026 evaluation (items B2–B5 in
`docs/evaluations/2026-07/ANALYSIS.md`) — the last four known partial
behaviours. The evaluation corpus now scores 88 correct + 3 clear refusals
of 91, with zero confident-wrong answers.

### Added
- **One-sided limits** — `lim x→0+ 1/x`, `x->0^-`, and "as x approaches 0
  from the right" all evaluate the requested side (∞ here) instead of
  silently answering the two-sided limit. Handles domain boundaries
  (`lim x→0⁻ √x` does not exist), slow divergence (`lim x→0⁺ ln(x) = −∞`),
  and marks the side on the graph guideline (`x → 0⁺`)
- **Factoring** — "factor x² − 9" now factors: `(x − 3)(x + 3)`, with
  difference-of-squares narration and a check-by-expanding step. Results are
  verified numerically before being shown; irreducible inputs say so honestly
- **Exact radicals** — `sqrt(50)` answers `5√2 (≈ 7.0711)` with the
  perfect-square walkthrough instead of a bare decimal; radical sums combine
  exactly (`√8 + √2 = 3√2`)
- **Symbolic trig identities** — `sin(x)² + cos(x)² = 1` (was "Unable to
  evaluate"); simplifications are verified numerically before being claimed,
  and expressions with no simpler form say so instead of guessing

### Changed
- One-sided limit markers typeset as proper superscripts in KaTeX (`0⁺`)

## [1.6.0] - 2026-07-08

### Added
- **KaTeX math rendering** — solution steps and final answers now display
  typeset math (real fractions, exponents, integral and root signs) instead
  of ASCII like `x^2`. Fully offline (KaTeX is bundled); any fragment KaTeX
  can't render falls back to plain text
- **Graph annotations** — graphs now mark what the solution talks about:
  extrema dots labeled max/min, x- and y-intercept dots, dashed vertical
  asymptote lines, and for limits a guideline at the approach point with a
  hollow marker at (a, L)
- **Graph height controls** — make the chart taller or shorter (5 sizes)
- **Four-way panning** — pan up/down as well as left/right; panning is
  clamped to a reasonable extent (the solvers now sample x ∈ ±40, and the
  vertical window can't wander more than one screen past the data)
- Limit graphs open centered on the approach point

### Changed
- Sample cap raised so polynomial growth isn't dropped from the pannable
  range (only true blow-ups are excluded); Reset restores view and height

### Fixed
- Graph height changes apply instantly (removed a transition that could
  leave the chart stuck at its old size)

## [1.5.0] - 2026-07-08

### Added
- **Quadratic insights** — parabolas now report the axis of symmetry
  (x = −b/2a), opening direction from the leading coefficient, and the exact
  vertex
- Function analysis now reports domain restrictions, y-intercept, inflection
  points, and horizontal asymptotes

### Changed
- **Functions/Graphing rebuilt from scratch** (scored 2/10 in the July 2026
  evaluation). Features are now computed, never guessed:
  - extrema from solving f′(x) = 0 (exact via Algebrite, verified numeric
    fallback) — no more fabricated "vertices" for monotonic functions like eˣ
  - x-intercepts from real root-finding with |f(root)| ≈ 0 verification — no
    more invented intercepts near the window edge for 1/(x−2)
  - vertical asymptotes detected and reported (denominator roots + divergence
    check), including slow log-type divergence
  - domain boundaries found by bisection (sqrt(x−3) reports "undefined for
    x < 3" and its (3, 0) starting point)
  - honest fallbacks: "no local extrema" / "none found" instead of made-up
    features; no global monotonicity claims across a broken domain
- All 10 Functions rows of the evaluation corpus now pass — the full 91-row
  corpus grades 100% with zero confidently-wrong answers and zero skips

### Fixed
- ln(x) graphing/analysis works (previously every numeric evaluation failed)

## [1.4.0] - 2026-07-08

### Added
- **Regression harness over the 91-problem evaluation corpus**
  (`tests/corpus/`) — re-runs every eval input through the real pipeline and
  grades by math-equivalence (not string match), so no fixed bug returns
  silently. Wired into `npm test`; it fails if any answer is confidently wrong.
- Combinatorics: `C(n,k)`/`nCr` and `P(n,k)`/`nPr` notation now evaluate
  (e.g. `C(5,2)` = 10).
- Clear refusals for not-yet-supported input instead of confident wrong
  answers: definite integrals (`∫_a^b`) and systems of equations now explain
  they aren't supported rather than returning a garbage number.

### Fixed
- **Wave 1 of the July 2026 evaluation** — zero confidently-wrong answers
  remain on the graded corpus:
  - `d/dx arctan(x)` now returns `1/(x^2+1)` (was `0`; inverse-trig names were
    missing from the variable detector, so it differentiated w.r.t. "a").
  - `7!` evaluates to `5040` (the trailing `!` was being stripped as sentence
    punctuation).
  - `lim x→0 |x|/x` correctly reports "does not exist" (was `0`; the symbolic
    limit ladder now discards any rung whose numeric cross-check fails).
  - `∫1/x dx` displays `ln|x| + C` (was `log(x) + C`).
  - `ln(x)` is now evaluable everywhere (graphs, sampling) via a mathjs `ln`
    alias — mathjs only knew `log`.

## [1.3.1] - 2026-07-08

### Fixed
- **Limits no longer return confidently wrong answers on 0/0 forms** —
  numeric-only sampling suffered floating-point cancellation (e.g.
  (1−cos x)/x² returned 0 instead of 0.5, (sin x − x)/x³ returned 0 instead
  of −1/6). Finite limits now climb a symbolic ladder — direct substitution,
  simplify-and-resubstitute, Taylor-series ratio, L'Hôpital — with numeric
  sampling as the last resort, and answers are independently cross-checked
  (verified flag with the method named)
- sec/csc/cot now differentiate and integrate — Algebrite has no reciprocal
  trig functions, so d/dx sec(x) previously returned the unevaluated literal
  "d(sec(x),x)" and ∫sec²x failed; they are rewritten to sin/cos forms first
- Cubic equations like x³ = 8 now return clean roots (x = 2 plus the complex
  pair) instead of principal-complex-root notation like −2·(−1)^(1/3)

### Added
- Regression test suite (tests/regressions.test.js) pinning every bug above
  with its original wrong output, plus a numeric-invariant test for the
  limit substitution guard (55 tests total)

## [1.3.0] - 2026-07-07

### Added
- **Settings page** (`/settings`) — Appearance (theme), Solver Preferences,
  Data & Privacy (export all / clear history), and About sections
- **Solver preferences that change solving behavior**
  - Angle unit: auto-detect / degrees / radians for trig inputs like sin(30),
    with explanatory steps and a cross-check note for the other unit
  - Decimal places (2–6) for all numeric results
- **Worked, term-by-term solution steps** — derivatives and integrals now show
  the real intermediate result for each term with the rule that produced it,
  instead of generic rule reminders
- Exact algebra fallback via Algebrite roots — quadratics like x^2 = 2 return
  exact radicals (and complex roots like x = ±i) instead of stopping early
- Limits at infinity and honest indeterminate-form (0/0) handling
- Build-time service worker stamping so the in-app update banner fires on
  every release

### Changed
- **Rebrand to match the logo** — indigo replaces purple throughout; primary
  action buttons (Solve, Start Solving) are now orange with a Calculator icon
- Solution steps restyled as a clean divided list (no boxed backgrounds)
- Sidebar menu slimmed (legal pages moved to footer/Settings) and now
  auto-collapses after selecting a page
- Home hero tiles are unboxed, and lay out icon-beside-text on mobile
- Dark mode overhauled across every page and base component (inputs, selects,
  toasts, dialogs), with WCAG-contrast fixes in both themes

### Fixed
- tan(π/2) and other vertical-asymptote trig values now return "Undefined"
  with an explanation instead of a floating-point artifact
- Service worker no longer force-reloads the page mid-session when an update
  is detected — updates apply when the user clicks the banner

## [1.1.0] - 2025-01-05

### Added
- **New Homepage/Landing Page**
  - Hero section with welcome message and prominent CTAs
  - Feature showcase grid highlighting 6 core features
  - "How It Works" section with 3-step process
  - "Why Choose MasterMath?" benefits section with checkmarks
  - Final CTA section encouraging users to start solving
  - Fully responsive design with dark mode support
  - Home navigation link added to sidebar (first position)

- **SEO Optimization**
  - Comprehensive meta tags in index.html (title, description, keywords, author)
  - Open Graph tags for Facebook/LinkedIn social sharing
  - Twitter Card meta tags for Twitter previews
  - Canonical URL and theme color configuration
  - Schema.org JSON-LD structured data for Google rich snippets
  - Dynamic page-specific titles using custom `usePageTitle` hook
  - Sitemap.xml for search engine crawling
  - Robots.txt for crawler instructions

- **Developer Experience**
  - Custom `usePageTitle` hook for SEO-friendly page titles
  - Completely rewrote CLAUDE.md with accurate, comprehensive documentation
  - Documented all 7 pages, IndexedDB implementation, math solvers, and architecture

### Changed
- **Sidebar UX Improvement**
  - Sidebar now starts collapsed by default for better first impression
  - Updated `SidebarProvider` to accept `defaultOpen` prop
  - Improved mobile and desktop user experience

- **Branding Consistency**
  - Updated all references from "MasterMath" to "MasterMath"
  - Updated UserManual.jsx, PrivacyPolicy.jsx with consistent branding
  - Updated Layout.jsx header and footer

- **Page Titles** (SEO-optimized)
  - Home: "Master Math with Confidence - Free Math Solver"
  - Solver: "Solver - Step-by-Step Math Solutions"
  - Progress: "My Progress - Track Your Learning Journey"
  - User Manual: "User Manual - How to Use MasterMath"
  - Privacy Policy: "Privacy Policy - Your Privacy Matters"
  - Terms of Service: "Terms of Service - Usage Guidelines"
  - Feedback: "Feedback & Support - We'd Love to Hear From You"

### Fixed
- Feedback form for user reports and suggestions
- Enhanced documentation for open source release
- Improved Terms of Service with comprehensive accuracy disclaimers

## [1.0.0] - 2025-10-05

### Added
- **Core Math Solver Engine**
  - Derivatives and differentiation with step-by-step explanations
  - Integrals and integration with detailed processes
  - Limits calculations with mathematical reasoning
  - Algebra solver for equations and simplification
  - Trigonometry function solutions
  - Functions and graphing capabilities
  - Arithmetic operations support

- **Educational Features**
  - Step-by-step solution breakdowns
  - Educational tips and learning guidance
  - Common mistakes warnings
  - Mathematical concept explanations

- **User Interface**
  - Clean, modern React-based interface
  - Dark/light mode toggle
  - Responsive design for all devices
  - Intuitive problem input system
  - Topic selection for targeted solving

- **Privacy & Security**
  - 100% client-side processing
  - No data transmission to servers
  - Local storage for problem history
  - No user accounts required
  - Privacy-focused architecture

- **Visualization**
  - Interactive graph generation
  - Function plotting and analysis
  - Mathematical visualization tools
  - Recharts integration for data display

- **Progress Tracking**
  - Local problem history storage
  - Progress monitoring and analytics
  - Export functionality for solutions
  - Learning journey tracking

- **Accessibility**
  - ARIA labels and semantic HTML
  - Keyboard navigation support
  - Screen reader compatibility
  - High contrast mode support

### Technical Implementation
- **Frontend**: React 18.3.1 with Vite build system
- **Math Libraries**: Algebrite, MathJS, mathsteps integration
- **Styling**: Tailwind CSS with custom components
- **Icons**: Lucide React icon library
- **Charts**: Recharts for data visualization
- **Animation**: Framer Motion for smooth interactions

### Documentation
- Comprehensive user manual
- Privacy policy and terms of service
- Mathematical accuracy disclaimers
- Educational usage guidelines

---

## Version History Notes

### Development Approach
This project was developed using AI-assisted programming techniques, demonstrating modern collaborative development between human vision and AI implementation. The core educational philosophy and user experience design remained human-driven, while AI assistance accelerated implementation and feature development.

### Educational Mission
MasterMath was created to serve as a learning companion that promotes understanding over quick answers. The tool emphasizes the importance of verifying solutions independently and using the application as a supplement to traditional learning methods.

### Open Source Release
Version 1.0.0 marks the initial open source release of MasterMath, making this educational tool freely available to students, educators, and developers worldwide.

---

## Future Roadmap

### Planned Features
- Additional mathematical topics (differential equations, linear algebra)
- Enhanced graph customization options
- Collaborative features for educators
- Multiple language support
- Improved mobile experience
- Advanced export formats (PDF, LaTeX)

### Educational Enhancements
- Interactive tutorials and guided learning paths
- Adaptive difficulty based on user progress
- Integration with common curricula standards
- Enhanced explanations for different learning styles

### Technical Improvements
- Performance optimizations
- Extended browser compatibility
- Offline progressive web app capabilities
- Enhanced accessibility features

---

*For the complete history of changes, see the [GitHub releases page](https://github.com/sparkinCreations/MasterMath/releases).*
