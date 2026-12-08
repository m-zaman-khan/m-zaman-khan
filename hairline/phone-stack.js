/**
 * Phone stack: a phone taken apart into the layers it runs on, glass over the
 * app, the app over a server, the server over its data. The pointer's x spreads
 * the layers apart, its y picks one, which takes the bright edge; the read-out
 * names it. At rest the stack sits slightly open and the server's status light
 * is the one bright mark. The slider is how far the layers can spread.
 *
 * The pattern: scrub and pick. One spring for the spread (where), a discrete
 * pick by the rest pose's heights (which), so a moving layer can't flip it.
 */
const {
  Cam, clamp, circ, facing, fit, open, poly, prism, proj, ringAt, rings, rrect, run, seg,
  spring, stepS, disposer, mk, place, pointer, put, register, solid,
} = HL;

const X0 = -27, X1 = 27, Y0 = -48, Y1 = 48, R = 9;
const DB_R = 29, DB_H = 20, SV_H = 13, APP_T = 3, GL_T = 2;
const REST = [6, 4, 8], WEIGHT = [1, 0.8, 1.2], REST_S = 0.18;
const NAMES = ["data", "server", "app", "glass"];

/** Each layer's [z0, z1] for a spread s (0..1) and a reach gmax. */
function zs(s, gmax) {
  const out = [[0, DB_H]];
  const t = [SV_H, APP_T, GL_T];
  for (let i = 0; i < 3; i++) {
    const z0 = out[i][1] + REST[i] + s * gmax * WEIGHT[i];
    out.push([z0, z0 + t[i]]);
  }
  return out;
}

/** A rounded rectangle lying on the plane z, as screen points. */
const flat = (P, u0, v0, u1, v1, r, z) => rrect(u0, v0, u1, v1, r, 4).map((q) => P(q.u, q.v, z));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gmax = value;

  const C = Cam(45, 0.5, 2.0);
  const top = zs(1, 20)[3][1];
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [-DB_R, -DB_R, 0], [DB_R, DB_R, 0], [X0, Y0, top], [X1, Y1, top]], 200, 166);
  const P = proj(C), front = facing(C);

  const db = circ(DB_R, 48), dbIn = circ(DB_R - 1.6, 48);
  const [box, boxIn] = rings(X0, Y0, X1, Y1, R, 1.4);
  const plate = rrect(X0, Y0, X1, Y1, R, 6);

  const g = mk("g", {}, svg);
  const L = NAMES.map((name) => mk("g", { "data-layer": name }, g));

  // data: a drum with the two seams a database has
  const dbS = solid(L[0]);
  const seams = mk("path", { class: "nf lo" }, L[0]);
  // server: a slab with vents along its long face, two bays and a status light
  const svS = solid(L[1]);
  const vents = mk("path", { class: "nf lo" }, L[1]);
  const bays = mk("path", { class: "nf lo" }, L[1]);
  const light = mk("circle", { r: 1.6, class: "dot" }, L[1]);
  // app: a thin plate, its screen laid out in rows over a tab bar
  const appBack = mk("path", { class: "lo" }, L[2]);
  const appFace = mk("path", { class: "sil" }, L[2]);
  const rows = mk("path", { class: "nf lo" }, L[2]);
  const tabs = [0, 1, 2].map(() => mk("circle", { r: 1.3, class: "dot off" }, L[2]));
  // glass: a thinner plate with the speaker slot and the home bar
  const glBack = mk("path", { class: "lo" }, L[3]);
  const glFace = mk("path", { class: "sil" }, L[3]);
  const glMarks = mk("path", { class: "nf" }, L[3]);

  let drawn = -1;
  function draw(s) {
    if (Math.abs(s - drawn) < 1e-4) return;
    drawn = s;
    const z = zs(s, gmax);
    put(dbS, prism(P, front, db, dbIn, z[0][0], z[0][1]));
    seams.setAttribute("d", [DB_H / 3, (2 * DB_H) / 3].map((h) => open(ringAt(P, run(db, front), z[0][0] + h))).join(""));

    const [s0, s1] = z[1], mid = (s0 + s1) / 2;
    put(svS, prism(P, front, box, boxIn, s0, s1));
    let v = "";
    for (let y = Y0 + 16; y <= Y1 - 8; y += 5) v += seg(P(X1, y, s0 + 3.5), P(X1, y, s1 - 3.5));
    vents.setAttribute("d", v);
    bays.setAttribute("d", [X0 + 7, X0 + 28].map((u) => poly(rrect(u, s0 + 3.5, u + 17, s1 - 3.5, 1.6, 3).map((q) => P(q.u, Y1, q.v)))).join(""));
    place(light, P(X1, Y0 + 9, mid));

    const [a0, a1] = z[2];
    appBack.setAttribute("d", poly(ringAt(P, plate, a0)));
    appFace.setAttribute("d", poly(ringAt(P, plate, a1)));
    rows.setAttribute("d", [
      seg(P(X0 + 6, Y0 + 9, a1), P(X1 - 6, Y0 + 9, a1)),
      ...[0, 1, 2].map((k) => poly(flat(P, X0 + 6, Y0 + 15 + k * 19, X1 - 6, Y0 + 30 + k * 19, 2.6, a1))),
      seg(P(X0 + 6, Y1 - 12, a1), P(X1 - 6, Y1 - 12, a1)),
    ].join(""));
    tabs.forEach((el, k) => place(el, P(X0 + 13 + k * 14, Y1 - 6, a1)));

    const [l0, l1] = z[3];
    glBack.setAttribute("d", poly(ringAt(P, plate, l0)));
    glFace.setAttribute("d", poly(ringAt(P, plate, l1)));
    glMarks.setAttribute("d", poly(flat(P, -7, Y0 + 4, 7, Y0 + 7, 1.5, l1)) + seg(P(-9, Y1 - 4, l1), P(9, Y1 - 4, l1)));
  }

  const sp = spring(REST_S);
  const B = register(stage, (dt) => { const moving = stepS(sp, dt); draw(sp.x); return moving; });
  bag.add(B.unregister);
  draw(REST_S);

  // The pick reads the rest pose's heights, which never move: a layer rising under the pointer can't flip it.
  const restY = zs(REST_S, gmax).map(([z0, z1]) => P(0, 0, (z0 + z1) / 2)[1]);
  const sils = [dbS.sil, svS.sil, appFace, glFace];
  let act = -1;
  function choose(a) {
    if (a === act) return;
    act = a;
    sils.forEach((el, i) => el.classList.toggle("hi", i === a));
    light.setAttribute("class", a < 0 ? "dot" : "dot m");
    read.textContent = a < 0 ? "rest" : NAMES[a];
  }
  const nearest = (y) => restY.reduce((best, ry, i) => (Math.abs(ry - y) < Math.abs(restY[best] - y) ? i : best), 0);

  bag.add(pointer(stage, {
    move: ([x, y]) => { sp.t = clamp((x - 80) / 240, 0, 1); choose(nearest(y)); B.wake(); },
    leave: () => { sp.t = REST_S; choose(-1); B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gmax = v; drawn = -1; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "phone-stack",
  means: "A phone taken apart into glass, app, server and data: the pointer spreads the layers and picks one.",
  rules: [1, 5, 8, 9],
  range: [8, 14, 20],
  tour: [[230, 150], [320, 225], [120, 95], null],
  mount,
});
