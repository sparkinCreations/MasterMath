// Text alternative for the graph panel.
//
// The Recharts SVG carries real content — extrema, intercepts, asymptotes,
// the shaded region under a definite integral, where two lines cross — with no
// text equivalent, so a non-visual reader gets a blank spot where the picture
// is. This module turns the same `functionData` the chart is drawn from into
// prose: a one-sentence summary for the chart's `aria-label`, and a list of
// the key features for a visible "Key features" panel.
//
// Discipline: only describe what the solver actually annotated. If the solver
// found no extrema, we say nothing about extrema — we do not infer features
// from the sampled points, because a fabricated feature is worse than none.

import { intersectionPoints } from './graphSampling.js';

const fmt = (n) => {
  if (!Number.isFinite(n)) return String(n);
  if (Number.isInteger(n)) return String(n);
  // Four significant figures is enough to identify a point; more just adds
  // noise a screen reader has to spell out.
  const rounded = Number(n.toPrecision(4));
  // 1e-10 is how JavaScript prints it, not how it is read.
  const text = String(rounded);
  const sci = text.match(/^(-?[\d.]+)e([+-]\d+)$/);
  return sci ? `${sci[1]} × 10^${Number(sci[2])}` : text;
};

const point = (x, y) => `(${fmt(x)}, ${fmt(y)})`;

const list = (items) => {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
};

const plural = (n, one, many) => (n === 1 ? one : many);

// Returns an array of feature strings, in a stable order that reads well:
// what is drawn, then where it's notable, then any region of interest.
export function describeGraphFeatures(functionData) {
  if (!functionData || !Array.isArray(functionData.points)) return [];

  const ann = functionData.annotations || {};
  const features = [];

  // Curves
  if (functionData.implicit) {
    features.push(`The curve ${functionData.implicit.label} is plotted: every point (${functionData.implicit.x}, ${functionData.implicit.y}) in the window that satisfies it${functionData.secondaryLabel ? `, with the ${functionData.secondaryLabel} as a dashed line` : ''}.`);
    if (Array.isArray(functionData.solutions) && functionData.solutions.length) {
      features.push(`A dashed vertical line at ${functionData.implicit.x} = ${fmt(functionData.solutions[0])} is the vertical tangent there.`);
    }
  } else if (functionData.secondaryLabel) {
    features.push(`Two curves are plotted: f(x), and ${functionData.secondaryLabel} as a dashed line.`);
  }

  // Extrema
  const allExtrema = Array.isArray(ann.extrema) ? ann.extrema.filter((e) => Number.isFinite(e?.x) && Number.isFinite(e?.y)) : [];
  // Endpoint extrema are not two-sided local extrema; say what they are,
  // matching the solver's own step wording.
  const extrema = allExtrema.filter((e) => !e.endpoint);
  const endpoints = allExtrema.filter((e) => e.endpoint);
  const maxima = extrema.filter((e) => e.kind === "max");
  const minima = extrema.filter((e) => e.kind === "min");
  if (maxima.length) {
    features.push(`Local ${plural(maxima.length, "maximum", "maxima")} at ${list(maxima.map((e) => point(e.x, e.y)))}.`);
  }
  if (minima.length) {
    features.push(`Local ${plural(minima.length, "minimum", "minima")} at ${list(minima.map((e) => point(e.x, e.y)))}.`);
  }
  for (const e of endpoints) {
    const name = e.kind === "max" ? "maximum" : "minimum";
    features.push(`${e.absolute ? `Absolute ${name}` : name.charAt(0).toUpperCase() + name.slice(1)} at the domain endpoint ${point(e.x, e.y)}.`);
  }

  // Intercepts
  const xInts = Array.isArray(ann.intercepts) ? ann.intercepts.filter((p) => Number.isFinite(p?.x)) : [];
  // An intercept that is also a local extremum touches the axis and turns
  // back: the curve does not change sign there, so it is never said to cross
  // (x^2, |x| and x^(2/3) "crossed" at 0; 1.79.1). The evidence is the
  // solver's intercept, proved a root: an extremum that is merely close to
  // the axis (x^2 + 10^-10) is not one, and an intercept the solver could
  // not prove is named without the claim. An endpoint of the domain is
  // where the curve starts. Any other intercept is named without a claim
  // about the sign on either side.
  const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  const onAxis = (e) => Math.abs(e.y) <= 1e-9;
  const at = (group) => (p) => !p.unproved && group.some((e) => onAxis(e) && near(e.x, p.x));
  const touchXs = xInts.filter(at(extrema)).map((p) => p.x);
  const startXs = xInts.filter(at(endpoints)).map((p) => p.x);
  const plainXs = xInts.map((p) => p.x).filter((x) => ![...touchXs, ...startXs].includes(x));
  const xs = (values) => list(values.map((x) => `x = ${fmt(x)}`));
  if (plainXs.length) {
    features.push(`${plural(plainXs.length, "x-intercept", "x-intercepts")} at ${xs(plainXs)}.`);
  }
  if (touchXs.length) {
    features.push(`Touches the x-axis at ${xs(touchXs)} without crossing it.`);
  }
  if (startXs.length) {
    features.push(`Meets the x-axis at the domain endpoint ${xs(startXs)}.`);
  }
  if (ann.yIntercept && Number.isFinite(ann.yIntercept.y)) {
    features.push(`Crosses the y-axis at y = ${fmt(ann.yIntercept.y)}.`);
  }

  // Holes (removable discontinuities)
  const holes = Array.isArray(ann.holes) ? ann.holes.filter((h) => Number.isFinite(h?.x) && Number.isFinite(h?.y)) : [];
  if (holes.length) {
    features.push(`${plural(holes.length, "A hole", "Holes")} at ${list(holes.map((h) => point(h.x, h.y)))} — the function is undefined there but does not blow up.`);
  }

  // Open points: one-sided values a curve approaches but does not take.
  const opens = Array.isArray(ann.openPoints) ? ann.openPoints.filter((o) => Number.isFinite(o?.x) && Number.isFinite(o?.y)) : [];
  if (opens.length) {
    const byLabel = new Map();
    for (const o of opens) {
      const key = o.label || "";
      if (!byLabel.has(key)) byLabel.set(key, []);
      byLabel.get(key).push(point(o.x, o.y));
    }
    for (const [label, pts] of byLabel) {
      features.push(`Hollow ${plural(pts.length, "marker", "markers")} at ${list(pts)}${label ? `: ${label}` : ""} — the curve approaches ${plural(pts.length, "this value", "these values")} but does not take ${plural(pts.length, "it", "them")}.`);
    }
  }

  // Asymptotes
  const vas = Array.isArray(ann.verticalAsymptotes) ? ann.verticalAsymptotes.filter(Number.isFinite) : [];
  if (vas.length) {
    features.push(`Vertical ${plural(vas.length, "asymptote", "asymptotes")} at ${list(vas.map((a) => `x = ${fmt(a)}`))}.`);
  }

  // Equation solutions (algebra)
  const sols = Array.isArray(functionData.solutions) ? functionData.solutions.filter(Number.isFinite) : [];
  if (sols.length) {
    features.push(`${plural(sols.length, "Solution", "Solutions")} marked at ${list(sols.map((s) => `x = ${fmt(s)}`))}.`);
  }

  // Limits
  if (ann.guideline && Number.isFinite(ann.guideline.x)) {
    const label = ann.guideline.label ? ` (${ann.guideline.label})` : "";
    features.push(`A dashed guideline marks the approach point x = ${fmt(ann.guideline.x)}${label}.`);
  }
  if (ann.limitPoint && Number.isFinite(ann.limitPoint.x) && Number.isFinite(ann.limitPoint.y)) {
    features.push(`A hollow marker at ${point(ann.limitPoint.x, ann.limitPoint.y)} shows the limit value L = ${fmt(ann.limitPoint.y)}; the function need not reach it.`);
  }

  // Definite integral
  if (ann.shaded && Number.isFinite(ann.shaded.from) && Number.isFinite(ann.shaded.to)) {
    const from = ann.shaded.fromLabel ?? fmt(ann.shaded.from);
    const to = ann.shaded.toLabel ?? fmt(ann.shaded.to);
    features.push(`The area between the curve and the x-axis is shaded from x = ${from} to x = ${to}.`);
  }

  if (ann.tangentPoint && Number.isFinite(ann.tangentPoint.x) && Number.isFinite(ann.tangentPoint.y)) {
    features.push(`The tangent line touches the curve at ${point(ann.tangentPoint.x, ann.tangentPoint.y)}, with the same slope there.`);
  }

  // Systems
  // Every solution point: the curves of x·y = 6 and x + y = 5 meet twice,
  // and the description gave one, "1 key feature" (1.68.9).
  const meets = intersectionPoints(ann);
  if (meets.length === 1 && !Array.isArray(ann.intersections)) {
    features.push(`The two lines intersect at ${point(meets[0].x, meets[0].y)}.`);
  } else if (meets.length === 1) {
    features.push(`The graphs meet at ${point(meets[0].x, meets[0].y)}.`);
  } else {
    // One feature per marked point, so the count matches the dots.
    meets.forEach((m, i) => features.push(`Intersection ${i + 1} of ${meets.length}: the graphs meet at ${point(m.x, m.y)}.`));
  }

  // Inequalities
  const regions = Array.isArray(ann.shadedRegions) ? ann.shadedRegions.filter((r) => r && r.from !== undefined && r.to !== undefined) : [];
  if (regions.length) {
    const spans = regions.map((r) => {
      const lo = r.from === -Infinity ? "negative infinity" : fmt(r.from);
      const hi = r.to === Infinity ? "positive infinity" : fmt(r.to);
      return `from ${lo} to ${hi}`;
    });
    features.push(`The inequality holds on the shaded ${plural(regions.length, "interval", "intervals")} ${list(spans)}.`);
  }

  return features;
}

// A single sentence suitable for aria-label. Leads with the chart's own
// title (usually "Graph of f(x) = …"), then the feature count so a reader
// knows whether the visible details panel is worth expanding.
export function describeGraph(functionData) {
  if (!functionData || !Array.isArray(functionData.points)) return "";
  const title = functionData.title || "Graph";
  const features = describeGraphFeatures(functionData);
  if (features.length === 0) {
    return `${title}. Line chart. No key features are marked; see the description below the chart.`;
  }
  return `${title}. Line chart with ${features.length} key ${plural(features.length, "feature", "features")} marked: ${features.join(" ")}`;
}
