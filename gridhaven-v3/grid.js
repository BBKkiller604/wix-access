/* The night-time neighbourhood: one panel feeds five plots, and scrolling powers each one up. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const canvas = document.getElementById('grid'), tour = document.getElementById('tour');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 200);
scene.fog = new T.Fog(0x041a3c, 52, 105);

const TEAL = 0x03d1b2, WARM = new T.Color(0xffc878), OFF = new T.Color(0x0a2145);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const mat = c => new T.MeshLambertMaterial({ color: c, flatShading: true });
const M = { ground: mat(0x0b2a55), top: mat(0x143c74), wall: mat(0x8fb0d8), pale: mat(0xd5e3f5), dark: mat(0x1c3f73), roof: mat(0x27518f), tree: mat(0x0f7f78), metal: mat(0x5d80b0), teal: new T.MeshBasicMaterial({ color: TEAL }) };
const mesh = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z, p);
const cyl = (a, b, h, n, m, x, y, z, p) => mesh(new T.CylinderGeometry(a, b, h, n), m, x, y + h / 2, z, p);
const tree = (x, z, s, p) => { cyl(.07 * s, .09 * s, .5 * s, 5, M.dark, x, 0, z, p); mesh(new T.IcosahedronGeometry(.55 * s), M.tree, x, 1 * s, z, p); };
const gable = (w, h, d, m, x, y, z, p) => { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]); return mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m, x, y, z - d / 2, p); };

/* soft glow texture */
const gc = document.createElement('canvas'); gc.width = gc.height = 128;
const g2 = gc.getContext('2d'), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
const glowTex = new T.CanvasTexture(gc);

/* plots: [angle on screen, radius] ; panel sits in the middle */
const at = (a, r) => { const s = r * Math.cos(a * Math.PI / 180), d = -r * Math.sin(a * Math.PI / 180); return [(s + d) / Math.SQRT2, (d - s) / Math.SQRT2]; };
const plots = [];
const plot = (x, z, radius = 4.1) => {
  const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  const b = mesh(new T.CylinderGeometry(radius, radius + .25, .5, 6), [M.ground, M.top, M.ground], 0, -.25, 0, g); b.rotation.y = Math.PI / 12;
  const p = { g, x, z, wins: [], glows: [], p: 0, last: -1 };
  p.win = (w, h, d, X, Y, Z, c) => p.wins.push([w, h, d, X, Y, Z, c || WARM, .1 + rnd() * .8]);
  p.glow = (s, X, Y, Z, o = .5, c = 0xffc070) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); sp.scale.setScalar(s); sp.position.set(X, Y, Z); g.add(sp); p.glows.push([sp, o]); };
  p.light = new T.PointLight(0xffb867, 0, 11, 1.6); p.light.position.set(1.5, 3, 1.5); g.add(p.light);
  plots.push(p); return p;
};

{ /* 0 residential */
  const p = plot(...at(198, 11)), g = p.g;
  box(3.6, 1.9, 2.8, M.pale, -.3, 0, -.6, g); const r = gable(3.3, 1.35, 4, M.roof, -.3, 1.9, -.6, g); r.geometry.rotateY(Math.PI / 2); r.position.set(-2.3, 1.9, -.6);
  box(2, 1.7, 2.2, M.wall, .5, 0, 1.3, g); gable(2.4, 1, 2.5, M.roof, .5, 1.7, 1.3, g);
  box(.45, 1.3, .45, M.dark, -1.4, 2.5, -1, g); box(.55, 1.1, .08, M.dark, .5, 0, 2.42, g);
  p.win(.5, .6, .06, -.1, 1.0, 2.42); p.win(.5, .6, .06, 1.1, 1.0, 2.42); p.win(.45, .4, .06, .5, 2.05, 2.56);
  p.win(.06, .65, .7, 1.53, .95, .9); p.win(.06, .65, .7, 1.53, .95, 1.8); p.win(.06, .7, .8, 1.53, 1.05, -1);
  p.win(.6, .7, .06, -1.6, 1.05, .83); p.win(.6, .7, .06, -.85, 1.05, .83);
  tree(-2.7, 1.8, 1.2, g); tree(2.6, -1.7, 1.5, g); tree(2.9, .2, .8, g); box(.8, .04, 1.2, M.wall, .5, 0, 3, g);
  p.glow(4.5, .6, 1.1, 2.8, .5); p.glow(4, 2, 1, .6, .4);
}
{ /* 1 EV */
  const p = plot(...at(270, 11)), g = p.g;
  box(4.8, .06, 3.4, M.dark, 0, 0, 0, g);
  for (const [x, z] of [[-2.2, -1.5], [2.2, -1.5], [-2.2, 1.5], [2.2, 1.5]]) box(.14, 2.6, .14, M.metal, x, 0, z, g);
  box(5, .16, 3.6, M.roof, 0, 2.6, 0, g).castShadow = false; for (let i = -2; i < 3; i++) box(.86, .05, 3.2, M.dark, i * .96, 2.76, 0, g);
  const s = new T.Shape(); s.moveTo(-1.7, .3); s.lineTo(-1.75, .75); s.lineTo(-1.15, .92); s.lineTo(-.6, 1.4); s.lineTo(.6, 1.4); s.lineTo(1.2, .92); s.lineTo(1.75, .75); s.lineTo(1.75, .3);
  mesh(new T.ExtrudeGeometry(s, { depth: 1.3, bevelSize: .06, bevelThickness: .06, bevelSegments: 1 }), M.pale, 0, 0, -.5, g);
  const q = new T.Shape(); q.moveTo(-.95, .95); q.lineTo(-.52, 1.32); q.lineTo(.52, 1.32); q.lineTo(1, .95); mesh(new T.ExtrudeGeometry(q, { depth: 1.46, bevelEnabled: false }), M.dark, 0, 0, -.58, g);
  for (const x of [-1.05, 1.05]) for (const z of [-.5, .84]) { const w = cyl(.33, .33, .2, 14, M.ground, x, 0, z, g); w.rotation.x = Math.PI / 2; w.position.y = .36; }
  box(.5, 1.7, .4, M.pale, 2.1, 0, -.9, g); const C = new T.Color(TEAL);
  p.win(.04, .55, .28, 2.37, 1.2, -.9, C); p.win(.34, .55, .04, 2.1, 1.2, -.68, C); p.win(4.4, .05, .08, 0, 2.56, 1.4); p.win(.05, .05, 2.8, 2.3, 2.56, 0);
  p.win(.06, .14, .3, 1.82, .66, .6); p.win(.06, .14, .3, 1.82, .66, -.25);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[2.1, 1, -.65], [2.2, .25, -.1], [2, .15, .5], [1.4, .8, .92]].map(v => new T.Vector3(...v))), 24, .045, 6), M.teal, 0, 0, 0, g);
  p.glow(3, 2.3, 1.2, -.6, .8, TEAL); p.glow(6, 0, 1.6, 1.4, .4); p.glow(2, 2.1, .7, .2, .6); tree(-3, -1.6, 1, g);
}
{ /* 2 lighting */
  const p = plot(...at(342, 11)), g = p.g;
  cyl(1.7, 1.7, .08, 24, M.wall, 0, 0, 0, g); box(1, .06, 3, M.wall, 0, 0, 2, g);
  const posts = [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]];
  posts.forEach(([x, z]) => box(.1, 2.7, .1, M.metal, x, 0, z, g));
  posts.forEach(([x, z], i) => { const [X, Z] = posts[(i + 1) % 4]; for (let k = 1; k < 9; k++) { const t = k / 9, y = 2.65 - Math.sin(t * Math.PI) * .55; p.win(.13, .16, .13, x + (X - x) * t, y, z + (Z - z) * t); } });
  for (let k = 1; k < 12; k++) { const t = k / 12, y = 2.65 - Math.sin(t * Math.PI) * .8; p.win(.13, .16, .13, -1.7 + 3.4 * t, y, -1.7 + 3.4 * t); }
  for (const [x, z] of [[-3, .4], [2.9, -.6], [.4, -3.1]]) { cyl(.05, .08, 2.2, 6, M.metal, x, 0, z, g); box(.36, .08, .36, M.dark, x, 2.45, z, g); p.win(.24, .26, .24, x, 2.32, z); p.glow(3, x, 2.3, z, .75); }
  cyl(.55, .4, .5, 8, M.pale, 0, 0, 0, g); for (let i = 0; i < 4; i++) cyl(.2, .16, .32, 8, M.dark, 1.05 * Math.cos(i * 1.57), 0, 1.05 * Math.sin(i * 1.57), g);
  tree(-2.4, -2, 1.4, g); tree(-2.2, 2.3, 1.1, g); tree(2.7, 1.8, 1.2, g); p.glow(8, 0, 1.6, 0, .5);
}
{ /* 3 commercial */
  const p = plot(...at(54, 12)), g = p.g;
  box(2.7, 7.6, 2.7, M.dark, -.7, 0, -.7, g); box(2.95, .22, 2.95, M.metal, -.7, 7.6, -.7, g); box(.9, .5, .9, M.wall, -1, 7.8, -.9, g);
  box(4.6, 1.5, 4.4, M.wall, .1, 0, .1, g); box(4.8, .14, 4.6, M.roof, .1, 1.5, .1, g);
  for (let f = 0; f < 9; f++) for (let c = 0; c < 4; c++) { p.win(.46, .42, .05, -1.63 + c * .62, 2.15 + f * .62, .67); p.win(.05, .42, .46, .67, 2.15 + f * .62, -1.63 + c * .62); }
  for (let c = 0; c < 4; c++) { p.win(.85, .9, .05, -1.55 + c * 1.08, .75, 2.32); p.win(.05, .9, .85, 2.42, .75, -1.5 + c * 1.05); }
  box(4.6, .08, .6, M.teal, .1, 1.28, 2.55, g); p.glow(6, .4, 1, 2.8, .55); p.glow(8, .4, 5, .8, .35); p.glow(5, 2.9, 1, .2, .4);
}
{ /* 4 new construction */
  const p = plot(...at(126, 12)), g = p.g;
  for (let f = 0; f < 5; f++) { box(4, .14, 3.2, M.wall, 0, f * 1.15, 0, g); if (f < 4) for (const x of [-1.8, -.6, .6, 1.8]) for (const z of [-1.4, 0, 1.4]) box(.12, 1.02, .12, M.metal, x, f * 1.15 + .14, z, g);
    if (f < 4) { p.win(.5, .1, .1, -1.2 + f * .6, f * 1.15 + 1.02, 1.2); p.win(.1, .1, .5, 1.7, f * 1.15 + 1.02, -.7 + f * .3); p.glow(2.6, -1 + f * .6, f * 1.15 + .7, 1.3, .65); } }
  box(1.2, 1, .06, M.pale, -1.2, .14, 1.5, g); box(.06, 1, 1.3, M.pale, 1.9, 1.29, -.7, g); box(1.2, 1, .06, M.pale, .1, 1.29, 1.5, g);
  box(.26, 8.6, .26, M.teal, 2.9, 0, -2, g); box(6.4, .2, .2, M.teal, 1, 8.3, -2, g); box(.8, .6, .5, M.dark, 3.9, 7.9, -2, g); box(.03, 2.2, .03, M.metal, -1, 6.1, -2, g); box(1, .12, .5, M.pale, -1, 5.98, -2, g); p.glow(3.2, 2.9, 8.7, -2, .7, TEAL);
}
{ /* 5 the panel */
  const p = plot(0, 0, 3.4), g = new T.Group(); g.rotation.y = Math.PI / 4; p.g.add(g);
  box(2.8, 4.6, .8, M.metal, 0, .1, 0, g); box(2.4, 4.2, .06, M.dark, 0, .3, .41, g);
  const door = new T.Group(); door.position.set(-1.4, .1, .4); door.rotation.y = -1.95; g.add(door); box(2.7, 4.6, .08, M.wall, 1.35, 0, 0, door);
  p.sw = []; const C = new T.Color(TEAL), c = Math.SQRT1_2;
  const w = (W, H, X, Y, Z, col) => p.wins.push([W, H, .05, (X + Z) * c, Y, (Z - X) * c, col, .1 + rnd() * .75, Math.PI / 4]);
  box(.9, .5, .12, M.pale, 0, 3.75, .44, g); w(.5, .12, 0, 4.0, .6, C);
  for (let r = 0; r < 7; r++) for (const s of [-1, 1]) { box(.85, .34, .12, M.pale, s * .52, .55 + r * .44, .44, g); p.sw.push(box(.3, .18, .16, M.roof, s * .4, .63 + r * .44, .5, g)); w(.11, .11, s * .8, .72 + r * .44, .59, C); }
  p.glow(8, 1, 2.4, 1, .55, TEAL); p.light.color.set(0x4ff0d8);
}

/* windows, one instanced mesh per plot */
const D = new T.Object3D(), tmp = new T.Color();
plots.forEach(p => {
  p.im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), p.wins.length);
  p.wins.forEach((w, i) => { D.position.set(w[3], w[4], w[5]); D.rotation.y = w[8] || 0; D.scale.set(w[0], w[1], w[2]); D.updateMatrix(); p.im.setMatrixAt(i, D.matrix); p.im.setColorAt(i, OFF); });
  p.g.add(p.im);
});

/* cables from the panel, with current running down them */
const pulse = new T.SphereGeometry(.13, 8, 8), cables = plots.slice(0, 5).map((p, i) => {
  const d = new T.Vector3(p.x, 0, p.z).normalize(), n = new T.Vector3(-d.z, 0, d.x), L = Math.hypot(p.x, p.z), k = i % 2 ? .8 : -.8;
  const v = (t, s) => d.clone().multiplyScalar(t).addScaledVector(n, s).setY(-.42), path = new T.CurvePath(), pts = [v(3, 0), v(L * .42, 0), v(L * .5, k), v(L - 4.6, k), v(L - 3.6, 0)];
  for (let j = 1; j < pts.length; j++) path.add(new T.LineCurve3(pts[j - 1], pts[j]));
  const m = new T.MeshBasicMaterial({ color: TEAL, transparent: true }); scene.add(new T.Mesh(new T.TubeGeometry(path, 60, .055, 6), m));
  const dots = [0, 1, 2].map(j => { const o = new T.Mesh(pulse, new T.MeshBasicMaterial({ color: 0xd9fff8, transparent: true })); const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: TEAL, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.5); o.add(s); scene.add(o); return o; });
  return { path, m, dots };
});

/* ground and drawing grid */
const floor = new T.Mesh(new T.PlaneGeometry(260, 260), mat(0x04193a)); floor.rotation.x = -Math.PI / 2; floor.position.y = -.52; floor.receiveShadow = true; scene.add(floor);
const gh = new T.GridHelper(160, 80, 0x1b4682, 0x0f3060); gh.position.y = -.5; gh.rotation.y = Math.PI / 4; scene.add(gh);

/* network overhead: linked points that drift */
const N = 34, base = [], pos = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { const a = rnd() * 6.283, r = 6 + rnd() * 21; base.push([Math.cos(a) * r, 9 + rnd() * 7, Math.sin(a) * r, rnd() * 6.283]); }
const links = []; base.forEach((b, i) => base.map((c, j) => [Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([, j]) => { if (i < j || !links.some(l => l[0] === j && l[1] === i)) links.push([i, j]); }));
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
scene.add(new T.Points(pg, new T.PointsMaterial({ color: TEAL, size: .42, map: glowTex, transparent: true, depthWrite: false, alphaTest: .25, fog: false })));
const lg = new T.BufferGeometry(); lg.setAttribute('position', pg.attributes.position); lg.setIndex(links.flat());
const lm = new T.LineBasicMaterial({ color: TEAL, transparent: true, opacity: .4, fog: false }), net = new T.LineSegments(lg, lm); net.frustumCulled = false; scene.add(net);

scene.add(new T.HemisphereLight(0x9cc4ff, 0x0a2246, 1.15));
const moon = new T.DirectionalLight(0xbcd6ff, 1.7); moon.position.set(-14, 26, 12); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; scene.add(moon);

/* camera stops: look-at, distance, turn, tilt, plot lit (-1 = all) */
const stop = (i, y, dist, turn, tilt) => [plots[i].x, y, plots[i].z, dist, turn, tilt, i];
const stops = [[0, .8, 0, 74, .78, .56, -1], stop(0, 1.1, 27, .5, .42), stop(1, .9, 26, .98, .36), stop(2, 1.1, 27, .7, .5), stop(3, 3.4, 37, .62, .34), stop(4, 3.6, 39, .95, .3), stop(5, 2.2, 28, 1.02, .44), [0, .8, 0, 72, 1.1, .7, -1]];
const steps = [...tour.querySelectorAll('.step')], tabs = [...document.querySelectorAll('#tabs a')];
let W = 0, H = 0, small = false, S = 0, cur = null, seen = true, px = 0, py = 0, t0 = performance.now(), lastTab = -2, prev = 0, slow = 0, ratio = 0;
const size = () => {
  const r = canvas.getBoundingClientRect(); if (r.width === W && r.height === H) return;
  W = r.width; H = r.height; small = W <= 900; R.setPixelRatio(ratio = ratio || Math.min(devicePixelRatio, small ? 1.6 : 1.75)); R.setSize(W, H, false);
  cam.aspect = W / H; cam.setViewOffset(W, H, small ? 0 : -W * .19, small ? H * (H < 720 ? .235 : .17) : 0, W, H);
};
const where = () => {
  const mid = innerHeight / 2, c = steps.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
  if (c[0] >= mid) return 0;
  for (let i = 1; i < c.length; i++) if (c[i] > mid) { const f = (mid - c[i - 1]) / (c[i] - c[i - 1]); return i - 1 + T.MathUtils.smoothstep(f, .22, .78); }
  return c.length - 1;
};
const frame = now => {
  if (!seen || document.hidden) return;
  requestAnimationFrame(frame); size();
  const t = (now - t0) / 1000, dt = Math.min(.1, (now - prev) / 1000); prev = now;
  slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && ratio > .8) { ratio = Math.max(.8, ratio * .75); slow = 0; W = 0; size(); }
  const target = where(); S = reduce ? target : S + (target - S) * (1 - Math.exp(-dt * 9));
  const i = Math.min(Math.floor(S), stops.length - 2), f = S - i, a = stops[i], b = stops[i + 1], v = a.map((x, k) => x + (b[k] - x) * f);
  const wide = small ? Math.max(1, .95 / cam.aspect * .62) : Math.max(1, 1.5 / cam.aspect), pull = 1 + Math.sin(f * Math.PI) * .22;
  const intro = reduce ? 1 : 1 - Math.pow(1 - Math.min(1, t / 3.2), 3), over = S < 1 ? 1 - S : 0;
  const far = small ? 1 + (H < 720 ? .6 : .32) * Math.max(over, S > 6 ? S - 6 : 0) : 1, dist = v[3] * far * wide * pull * (1.35 - .35 * intro), turn = v[4] + px * .1 + (reduce ? 0 : Math.sin(t * .16) * .05) - (1 - intro) * .7, tilt = v[5] + py * .04;
  cam.position.set(v[0] + dist * Math.cos(tilt) * Math.sin(turn), v[1] + dist * Math.sin(tilt), v[2] + dist * Math.cos(tilt) * Math.cos(turn));
  cam.lookAt(v[0], v[1], v[2]); scene.fog.near = dist * .95; scene.fog.far = dist * 1.9 + 14;
  const n = Math.round(S), lit = stops[n][6];
  plots.forEach((p, k) => {
    const start = reduce ? 1 : T.MathUtils.clamp((t - .5 - (k === 5 ? 0 : .7 + k * .4)) / 1.1, 0, 1);
    const want = (lit < 0 || lit === k ? 1 : k === 5 ? .55 : .12) * start; p.p += (want - p.p) * (reduce ? 1 : 1 - Math.exp(-dt * 4.5));
    if (Math.abs(p.p - p.last) < .002) return; p.last = p.p;
    p.wins.forEach((w, j) => p.im.setColorAt(j, tmp.copy(OFF).lerp(w[6], T.MathUtils.clamp((p.p - w[7] * .85) * 9, 0, 1)))); p.im.instanceColor.needsUpdate = true;
    p.glows.forEach(([s, o]) => { s.material.opacity = o * p.p; }); p.light.intensity = 34 * p.p;
    if (p.sw) p.sw.forEach((s, j) => { s.position.x = (j % 2 ? 1 : -1) * (.4 + .24 * T.MathUtils.smoothstep(p.p * 15 - j, 0, 1)); });
  });
  cables.forEach((c, k) => {
    c.m.opacity = .18 + .82 * plots[k].p;
    c.dots.forEach((d, j) => { const u = reduce ? (j + .5) / 3 : (t * .28 + j / 3 + k * .13) % 1; d.position.copy(c.path.getPoint(u)); d.visible = plots[k].p > .3; });
  });
  for (let k = 0; k < N; k++) { const q = base[k], m = reduce ? 0 : t * .35; pos[k * 3] = q[0] + Math.sin(m + q[3]) * 1.1; pos[k * 3 + 1] = q[1] + Math.sin(m * 1.3 + q[3] * 2) * .7; pos[k * 3 + 2] = q[2] + Math.cos(m + q[3]) * 1.1; }
  pg.attributes.position.needsUpdate = true; lm.opacity = .1 + .32 * Math.max(over, S > 6 ? S - 6 : 0) * intro;
  if (n !== lastTab) { lastTab = n; tabs.forEach((x, k) => x.classList.toggle('on', k === n - 1)); }
  R.render(scene, cam);
};
const go = () => requestAnimationFrame(frame);
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) go(); }).observe(tour);
document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
if (matchMedia('(pointer: fine)').matches && !reduce) addEventListener('pointermove', e => { px += ((e.clientX / innerWidth - .5) * 2 - px) * .08; py += ((e.clientY / innerHeight - .5) * 2 - py) * .08; }, { passive: true });
size(); go(); canvas.classList.add('ready'); window.gridReady = true; document.documentElement.classList.remove('nogl');
moon.shadow.autoUpdate = true; setTimeout(() => { R.shadowMap.autoUpdate = false; }, 3000);
