// Timelines for looping SVG scenes. Every element's base style is the last frame of its story, so reduced
// motion (animation: none) and any renderer that skips CSS animation both show the finished picture.

// Curves from the animate skill's table: strong ease-out for entrances, strong ease-in-out for on-screen moves.
export const EASE = { out: "cubic-bezier(.23,1,.32,1)", inOut: "cubic-bezier(.77,0,.175,1)" };

// A real spring (bounce 0.2, perceptual duration 0.5 s, the skill's Apple-style config), sampled into CSS linear().
// Use it on a segment exactly SPRING_S long.
const ZETA = 0.8, W0 = (2 * Math.PI) / 0.5, WD = W0 * Math.sqrt(1 - ZETA * ZETA);
export const SPRING_S = +(-Math.log(0.002) / (ZETA * W0)).toFixed(2);
const x = t => 1 - Math.exp(-ZETA * W0 * t) * (Math.cos(WD * t) + ((ZETA * W0) / WD) * Math.sin(WD * t));
EASE.spring = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +x((i / 30) * SPRING_S).toFixed(4))).join(",")})`;

/** One element's timeline. stops: [[seconds, css, easeToNext?]...], starting at 0. `final` is its base style.
 * `times` is "infinite" for loops, or 1 for a sequence that plays once and holds its last frame. */
export function track(cls, loop, stops, final, times = "infinite") {
  const kf = stops.map(([t, css, ease]) => `${((t / loop) * 100).toFixed(2)}%{${css}${ease ? `;animation-timing-function:${ease}` : ""}}`).join("");
  return `.${cls}{${final};animation:${cls}-k ${loop}s linear ${times} both}@keyframes ${cls}-k{${kf}}`;
}

const IN = "opacity:0;transform:translateY(8px)", ON = "opacity:1;transform:none", GONE = "opacity:0;transform:none";

/** Shown from `on` (seconds) until `off`, or to the end when off is null. */
export function vis(cls, loop, on, off = null, { from = IN, to = ON, out = GONE, d = 0.4 } = {}) {
  const both = c => (c.includes("transform") ? c : `${c};transform:none`);
  [from, to, out] = [from, to, out].map(both);
  const stops = [[0, from], [on, from, EASE.out], [on + d, to]];
  if (off != null) stops.push([off, to, EASE.out], [off + 0.25, out]);
  return track(cls, loop, stops, off == null ? to : out);
}

/** Shown during several windows [[on, off]...]; hidden at the end. */
export function flashes(cls, loop, windows, d = 0.25) {
  const stops = [[0, "opacity:0"]];
  for (const [on, off] of windows) stops.push([on, "opacity:0", EASE.out], [on + d, "opacity:1"], [off, "opacity:1", EASE.out], [off + d, "opacity:0"]);
  return track(cls, loop, stops, "opacity:0");
}

/** A press: quick dips in scale at each time. */
export function presses(cls, loop, times) {
  const stops = [[0, "transform:none"]];
  for (const t of times) stops.push([t, "transform:none", EASE.out], [t + 0.12, "transform:scale(.94)", EASE.out], [t + 0.4, "transform:none"]);
  return track(cls, loop, stops, "transform:none");
}

/** The whole scene fades in at once at the start of each play and dips out just before the next, so the jump
 * back to the first frame is never seen and the replay reads as a replay. */
export const scene = loop => track("scene", loop, [[0, "opacity:0", EASE.out], [0.3, "opacity:1"], [loop - 0.35, "opacity:1", EASE.out], [loop, "opacity:0"]], "opacity:1");
