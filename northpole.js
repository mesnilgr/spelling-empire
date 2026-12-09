// Le pôle Nord en traîneau (J22, session 2): a world of its own (worlds.js), loaded behind the "Loading…" card.
// It is night: stars, a big moon, the green ribbons of the northern lights, snow falling. The reindeer sleigh flies
// by itself (like the mine cart) over little snowy villages. The take-off, then the big filmed moment: a fixed shot,
// slow motion, the sleigh crosses the full moon, click, a photo. Four chimneys: the sleigh stops above each one, a
// word (the present, with its picture: vélo, ballon, poupée, train), the present falls down the chimney in slow
// motion (plouf! soot and sparkles) and a window lights up. On the way, the reindeer sneezes (ATCHOUM! a shower of
// snowflakes, the sleigh hops). At the North Pole, Father Christmas waits in front of his house: a word, he takes the
// letter (ho ho ho!), fireworks. The dog sits at the front of the sleigh in an elf hat.
// Spelling only; the world waits during a word (dt = 0). Merged vertex-coloured meshes (about 20 draw calls).
import * as THREE from 'three';
import { box, merge, MAT, samplePath, posAt, dirAt } from './mine.js';
import { model } from './fauna.js';
import { disposeTree } from './worlds.js';
import { sleighBoxes, elfHat, GIFTS } from './mail.js';

export const POLE_ORIGIN = new THREE.Vector3(-1800, 0, 0); // far from the island and the other worlds
export const SPEED = 13; // m/s, the sleigh's cruising speed
// The four houses whose chimneys get a present (world-local x, z), and the North Pole.
export const HOUSES = [{ x: 38, z: 6, c: 0xc84a3a }, { x: -14, z: -48, c: 0x3a78c8 }, { x: 34, z: -100, c: 0x3a9a5a }, { x: -18, z: -150, c: 0xe0a83a }];
const CHIM = { x: 0.9, y: 5.0 }; // the chimney, in a house's coordinates (top height)
export const POLE = { x: 0, z: -214 };
export const SANTA = { x: 3.4, z: -201.2 }; // beside the landing place (the reindeer stop in front of the sleigh)
const LAND_Z = -199;

// The snowy ground (gentle hills, flat where the houses and the North Pole stand).
function groundY(x, z) {
  let flat = 1;
  for (const h of [...HOUSES, POLE, { x: 0, z: -200 }]) flat = Math.min(flat, Math.max(0, (Math.hypot(x - h.x, z - h.z) - 7) / 12));
  return (Math.sin(x * 0.05) * 1.6 + Math.cos(z * 0.043 + 1) * 1.4 + Math.sin((x + z) * 0.11) * 0.5) * flat;
}
const cone = (r, h, c, x, y, z, seg = 6) => { const g = new THREE.ConeGeometry(r, h, seg).toNonIndexed(); g.translate(x, y, z); const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
// A little house: walls of colour `c`, a snowy roof, a brick chimney, a door. Windows apart (dark or lit).
function houseBoxes(x, y, z, c, ry, big = 1) {
  const g = [], s = big, cs = Math.cos(ry), sn = Math.sin(ry);
  const at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  const add = (w, h, d, col, lx, ly, lz, rz = 0) => { const [px, pz] = at(lx * s, lz * s); g.push(box(w * s, h * s, d * s, col, px, y + ly * s, pz, 0, ry, rz)); };
  add(4, 2.8, 3.4, c, 0, 1.4, 0);
  add(2.7, 0.2, 3.9, 0x6a3a2a, -1.08, 3.3, 0, 0.62); add(2.7, 0.2, 3.9, 0x6a3a2a, 1.08, 3.3, 0, -0.62);
  add(2.6, 0.2, 3.8, 0xf4f8ff, -1.02, 3.48, 0, 0.62); add(2.6, 0.2, 3.8, 0xf4f8ff, 1.02, 3.48, 0, -0.62);
  add(0.3, 0.6, 3.6, 0xf4f8ff, 0, 4.15, 0);
  add(0.7, 1.6, 0.7, 0x9a3a2a, CHIM.x, 4.3, 0.5); add(0.84, 0.2, 0.84, 0xf4f8ff, CHIM.x, CHIM.y, 0.5);
  add(0.8, 1.5, 0.08, 0x5a3a20, 0, 0.75, 1.72); add(0.1, 0.1, 0.06, 0xf2c84b, 0.25, 0.8, 1.78);
  return g;
}
function windowBoxes(x, y, z, ry, col, big = 1) {
  const g = [], s = big, cs = Math.cos(ry), sn = Math.sin(ry);
  for (const lx of [-1.25, 1.25]) { const px = x + lx * s * cs + 1.73 * s * sn, pz = z - lx * s * sn + 1.73 * s * cs; g.push(box(0.7 * s, 0.7 * s, 0.06, col, px, y + 1.6 * s, pz, 0, ry)); }
  return g;
}
// Father Christmas: red coat, white fur, a big white beard, black boots and belt; his right arm waves.
function santaGeo() {
  const R = 0xd8302a, W = 0xffffff, K = 0x1a1a1a, S = 0xf0c8a0;
  return model([
    [0.22, 0.6, 0.24, K, -0.15, 0.3, 0], [0.22, 0.6, 0.24, K, 0.15, 0.3, 0], [0.8, 0.8, 0.62, R, 0, 1.0, 0.04], [0.82, 0.12, 0.64, K, 0, 0.82, 0.04], [0.2, 0.14, 0.04, 0xf2c84b, 0, 0.82, 0.37],
    [0.84, 0.1, 0.66, W, 0, 0.62, 0.04], [0.12, 0.8, 0.04, W, 0, 1.0, 0.37], [0.18, 0.56, 0.2, R, -0.5, 1.08, 0.04], [0.14, 0.14, 0.14, W, -0.5, 0.78, 0.04],
    [0.46, 0.44, 0.42, S, 0, 1.66, 0.02], [0.5, 0.36, 0.2, W, 0, 1.44, 0.18], [0.3, 0.08, 0.06, W, 0, 1.6, 0.25], [0.08, 0.08, 0.06, 0xe88a8a, 0, 1.66, 0.25],
    [0.06, 0.06, 0.02, K, -0.1, 1.74, 0.24], [0.06, 0.06, 0.02, K, 0.1, 1.74, 0.24],
    [0.5, 0.12, 0.46, W, 0, 1.92, 0.02], [0.4, 0.22, 0.4, R, 0, 2.06, -0.02], [0.26, 0.18, 0.26, R, 0.06, 2.22, -0.1], [0.14, 0.14, 0.14, W, 0.14, 2.3, -0.2],
  ]);
}
const santaArm = () => model([[0.18, 0.56, 0.2, 0xd8302a, 0, -0.24, 0], [0.14, 0.14, 0.14, 0xffffff, 0, -0.54, 0]]);
const elfGeo = (c) => model([[0.2, 0.3, 0.16, c, 0, 0.35, 0], [0.24, 0.22, 0.2, 0xf0c8a0, 0, 0.62, 0], [0.26, 0.06, 0.22, 0xffffff, 0, 0.75, 0], [0.16, 0.18, 0.16, c, 0, 0.86, -0.02], [0.08, 0.1, 0.08, c, 0, 0.98, -0.06], [0.08, 0.2, 0.08, 0x3a2a1a, -0.05, 0.1, 0], [0.08, 0.2, 0.08, 0x3a2a1a, 0.05, 0.1, 0]]);
const giftGeo = (c) => model([[0.6, 0.5, 0.6, c, 0, 0.25, 0], [0.62, 0.52, 0.12, 0xf2c84b, 0, 0.25, 0], [0.12, 0.52, 0.62, 0xf2c84b, 0, 0.25, 0], [0.24, 0.14, 0.24, 0xf2c84b, 0, 0.56, 0]]);

export class PoleWorld {
  constructor(scene3D, { trip = 0 } = {}) {
    this.s = scene3D;
    this.id = 'pole';
    this.trip = trip;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.t = 0;
    this.ride = null;
    this.env = { bg: 0x0c1838, fog: 0x1c2c56, near: 110, far: 430, ambient: 0.6, ambientColor: 0xb8c8ff, hemi: 0.55, hemiSky: 0xc8d8ff, hemiGround: 0x5a6a98, sun: 0.7, sunColor: 0xd8e2ff };
  }
  _w(x, y, z) { return new THREE.Vector3(x, y, z).add(POLE_ORIGIN); }
  groundAt(x, z) { return groundY(x - POLE_ORIGIN.x, z - POLE_ORIGIN.z) + POLE_ORIGIN.y; }
  blocked() { return true; } // (one never walks here: the sleigh carries the hero)
  get riding() { return !!this.ride; }
  get fast() { return window.__se?.poleFast ?? 1; }
  // Where a house's chimney top is (world coordinates).
  chimney(i) { const h = HOUSES[i], ry = this.houseRy[i]; return this._w(h.x + CHIM.x * Math.cos(ry) + 0.5 * Math.sin(ry), groundY(h.x, h.z) + CHIM.y + 0.1, h.z - CHIM.x * Math.sin(ry) + 0.5 * Math.cos(ry)); }

  build() {
    if (this.s.bloomPass) { this.bloom0 = this.s.bloomPass.threshold; this.s.bloomPass.threshold = 0.97; }
    // (the sky is far: the stars, the moon and the northern lights are drawn up to 650 m away)
    this.far0 = this.s.camera.far; this.s.camera.far = 650; this.s.camera.updateProjectionMatrix();
    this.houseRy = HOUSES.map((h, i) => [0.4, -0.3, 0.6, -0.5][i]);
    // The flight: up into the sky, past the moon, down to each chimney, then down to the North Pole.
    const C = this.houseRy.map((ry, i) => this.chimney(i).sub(POLE_ORIGIN));
    const W = [
      [0, 2.2, 160], [0, 10, 140], [-6, 26, 108], [4, 34, 74], [24, 24, 40],
      [C[0].x, C[0].y + 4.5, C[0].z], [18, 18, -22], [C[1].x, C[1].y + 4.5, C[1].z], [8, 24, -72],
      [C[2].x, C[2].y + 4.5, C[2].z], [6, 20, -124], [C[3].x, C[3].y + 4.5, C[3].z], [-2, 14, -178], [0, 4, -193], [0, 0.6, LAND_Z],
    ].map(([x, y, z]) => this._w(x, y, z));
    const curve = new THREE.CatmullRomCurve3(W, false, 'centripetal');
    this.path = samplePath(curve.getSpacedPoints(1400));
    const near = (p) => { let best = 0, bd = 1e9; this.path.pts.forEach((q, i) => { const d = q.distanceTo(p); if (d < bd) { bd = d; best = i; } }); return this.path.cum[best]; };
    this.stops = [5, 7, 9, 11].map((k) => near(W[k]));
    this.moonS = near(W[3]);
    this.sneezeS = near(W[8]);
    this._ground(); this._trees(); this._villages(); this._pole(); this._sky();
    // The sleigh (the hero sits in it, the dog at the front with his elf hat).
    this.sleigh = new THREE.Group();
    this.sleighMesh = new THREE.Mesh(model(sleighBoxes(true)), MAT({ roughness: 0.7 }));
    this.sleigh.add(this.sleighMesh);
    this.root.add(this.sleigh);
    this.gift = new THREE.Mesh(giftGeo(0x3a78e0), MAT({ roughness: 0.6 }));
    this.gift.visible = false;
    this.root.add(this.gift);
    this.letter = new THREE.Mesh(model([[0.42, 0.28, 0.03, 0xfffaf0, 0, 0, 0], [0.1, 0.1, 0.04, 0xd8302a, 0, 0, 0.01]]), MAT({ roughness: 0.6 }));
    this.letter.visible = false;
    this.root.add(this.letter);
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  at(s, out) { return posAt(this.path, s, out); }
  _ground() {
    const pos = [], col = [], c = new THREE.Color(), N = 40, X0 = -170, X1 = 170, Z0 = -280, Z1 = 190;
    const P = (i, k) => { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * k / N; return this._w(x, groundY(x, z), z); };
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
      const a = P(i, k), b = P(i + 1, k), d = P(i + 1, k + 1), e = P(i, k + 1);
      for (const v of [a, e, b, b, e, d]) pos.push(v.x, v.y, v.z);
      for (let q = 0; q < 6; q++) { c.setHex((i + k) % 3 ? 0xe4ecf8 : 0xd2def0); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    this._static(new THREE.Mesh(g, MAT({ roughness: 0.95, flatShading: true })));
  }
  _trees() {
    const geos = [];
    let seed = 22;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let n = 0; n < 150; n++) {
      const x = -150 + r() * 300, z = -270 + r() * 440;
      if ([...HOUSES, POLE, { x: 0, z: -200 }].some((h) => Math.hypot(x - h.x, z - h.z) < 12)) continue;
      const y = groundY(x, z), h = 3 + r() * 3, p = this._w(x, y, z);
      geos.push(box(0.35, 0.9, 0.35, 0x5a3a20, p.x, p.y + 0.45, p.z));
      for (let k = 0; k < 3; k++) {
        const yy = p.y + 0.8 + k * h * 0.27, rr = (1.4 - k * 0.35) * (h / 4);
        geos.push(cone(rr, h * 0.42, 0x245a34, p.x, yy + h * 0.21, p.z), cone(rr * 0.72, h * 0.15, 0xffffff, p.x, yy + h * 0.37, p.z));
      }
    }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.9, flatShading: true })));
  }
  // The four houses of the presents (their windows light up one by one) and little villages around them.
  _villages() {
    const geos = [], lit = [];
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const COLS = [0xc84a3a, 0x3a78c8, 0x3a9a5a, 0xe0a83a, 0x9a5ac8, 0xd87a9a];
    HOUSES.forEach((h, i) => {
      const y = groundY(h.x, h.z), p = this._w(h.x, y, h.z);
      geos.push(...houseBoxes(p.x, p.y, p.z, h.c, this.houseRy[i]));
      // Neighbours: three or four little houses with lit windows.
      for (let k = 0; k < 4; k++) {
        const a = r() * Math.PI * 2, d = 10 + r() * 9, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d, yy = groundY(x, z), q = this._w(x, yy, z), ry = r() * 6.28, big = 0.75 + r() * 0.3;
        geos.push(...houseBoxes(q.x, q.y, q.z, COLS[(i + k) % COLS.length], ry, big));
        lit.push(...windowBoxes(q.x, q.y, q.z, ry, 0xffd27a, big));
      }
    });
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.85 })));
    this._static(new THREE.Mesh(merge(lit), new THREE.MeshBasicMaterial({ vertexColors: true })));
    // The windows of the four houses: dark until the present arrives.
    this.wins = HOUSES.map((h, i) => {
      const p = this._w(h.x, groundY(h.x, h.z), h.z);
      const m = new THREE.Mesh(merge(windowBoxes(p.x, p.y, p.z, this.houseRy[i], 0xffffff)), new THREE.MeshBasicMaterial({ color: 0x1a2440 }));
      return this._static(m);
    });
  }
  // The North Pole: the striped pole with its golden ball, Father Christmas's big house, piles of presents, elves.
  _pole() {
    const g = [], p = this._w(POLE.x, 0, POLE.z);
    for (let k = 0; k < 12; k++) g.push(box(0.5, 0.5, 0.5, k % 2 ? 0xffffff : 0xd8302a, p.x + 4.5, p.y + 0.25 + k * 0.5, p.z + 3));
    g.push(box(0.9, 0.9, 0.9, 0xf2c84b, p.x + 4.5, p.y + 6.4, p.z + 3));
    g.push(...houseBoxes(p.x, p.y, p.z - 3, 0xb8302a, 0, 1.7));
    for (const [dx, dz, c] of [[-3.4, 2.2, 0x3a78e0], [-4.1, 1.4, 0x3ab85a], [-3.6, 0.8, 0xf2c84b], [3.2, 5.4, 0xa050d8], [-2.6, 5.6, 0xff7ab0]]) g.push(box(0.6, 0.5, 0.6, c, p.x + dx, p.y + 0.25, p.z + dz), box(0.62, 0.1, 0.12, 0xffffff, p.x + dx, p.y + 0.5, p.z + dz));
    // Lanterns along the landing path.
    for (let z = LAND_Z + 10; z < LAND_Z + 34; z += 6) for (const sx of [-2.4, 2.4]) { const q = this._w(sx, groundY(sx, z), z); g.push(box(0.1, 1.4, 0.1, 0x3a3a46, q.x, q.y + 0.7, q.z), box(0.3, 0.3, 0.3, 0xffe08a, q.x, q.y + 1.5, q.z)); }
    this._static(new THREE.Mesh(merge(g), MAT({ roughness: 0.8 })));
    const lw = [];
    lw.push(...windowBoxes(p.x, p.y, p.z - 3, 0, 0xffd27a, 1.7));
    this._static(new THREE.Mesh(merge(lw), new THREE.MeshBasicMaterial({ vertexColors: true })));
    this.santa = new THREE.Group();
    this.santa.add(new THREE.Mesh(santaGeo(), MAT({ roughness: 0.75 })));
    this.santaArm = new THREE.Mesh(santaArm(), MAT({ roughness: 0.75 }));
    this.santaArm.position.set(0.5, 1.36, 0.04);
    this.santa.add(this.santaArm);
    this.santa.position.copy(this._w(SANTA.x, groundY(SANTA.x, SANTA.z), SANTA.z));
    this.santa.scale.setScalar(1.15);
    this.root.add(this.santa);
    this.elves = [0x2a9a3a, 0xd8302a].map((c, i) => { const m = new THREE.Mesh(elfGeo(c), MAT({ roughness: 0.8 })); m.position.copy(this._w(SANTA.x + 0.9, 0, SANTA.z + (i ? 1.3 : -1.3))); m.rotation.y = -Math.PI / 2 + (i ? -0.4 : 0.4); this.root.add(m); return m; });
  }
  // The night sky: stars, the moon (placed so that the sleigh crosses it in the filmed shot), the northern lights, snow.
  _sky() {
    const st = [];
    let seed = 99;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2, R = 380; st.push(POLE_ORIGIN.x + Math.cos(a) * Math.cos(e) * R, 20 + Math.sin(e) * R, POLE_ORIGIN.z - 40 + Math.sin(a) * Math.cos(e) * R); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(st, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }));
    this.root.add(this.stars);
    // The moon: from the photo camera, right behind the sleigh's path.
    const P = this.at(this.moonS, new THREE.Vector3()), D = dirAt(this.path, this.moonS), side = new THREE.Vector3(-D.z, 0, D.x).normalize();
    this.moonCam = P.clone().addScaledVector(side, 15).addScaledVector(D, -4).add(new THREE.Vector3(0, -5, 0));
    const M = this.moonCam.clone().add(P.clone().sub(this.moonCam).normalize().multiplyScalar(330));
    const moon = new THREE.Mesh(new THREE.CircleGeometry(24, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d0, fog: false }));
    const halo = new THREE.Mesh(new THREE.CircleGeometry(38, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0.18, fog: false, depthWrite: false }));
    for (const m of [halo, moon]) { m.position.copy(M); m.lookAt(this.moonCam); this.root.add(m); }
    halo.position.addScaledVector(M.clone().sub(this.moonCam).normalize(), 2);
    // The northern lights: three wavy ribbons, green to blue, see-through (one mesh).
    const pos = [], col = [], c = new THREE.Color();
    for (let rb = 0; rb < 3; rb++) {
      const z0 = -60 - rb * 70, y0 = 70 + rb * 12;
      for (let i = 0; i < 40; i++) {
        const x0 = -200 + i * 10, x1 = x0 + 10, w = (x) => Math.sin(x * 0.02 + rb) * 30, h = 26 + rb * 4;
        const a = this._w(x0, y0, z0 + w(x0)), b = this._w(x1, y0, z0 + w(x1)), aT = a.clone().setY(a.y + h), bT = b.clone().setY(b.y + h);
        for (const v of [a, b, aT, aT, b, bT]) pos.push(v.x, v.y, v.z);
        const lo = new THREE.Color(rb === 1 ? 0x3ad8a8 : 0x4af088), hi = new THREE.Color(0x3a5ad8).multiplyScalar(0.25);
        for (const v of [lo, lo, hi, hi, lo, hi]) { c.copy(v); col.push(c.r, c.g, c.b); }
      }
    }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    ag.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.aurora = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.root.add(this.aurora);
    // Falling snow around the camera (one Points).
    const n = 450, sp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { sp[i * 3] = (r() - 0.5) * 60; sp[i * 3 + 1] = r() * 30; sp[i * 3 + 2] = (r() - 0.5) * 60; }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const fc = document.createElement('canvas'); fc.width = fc.height = 32; const fx = fc.getContext('2d'); const gr = fx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); fx.fillStyle = gr; fx.fillRect(0, 0, 32, 32);
    this.snow = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, map: new THREE.CanvasTexture(fc), transparent: true, opacity: 0.9, depthWrite: false }));
    this.snow.frustumCulled = false;
    this.root.add(this.snow);
  }

  // ===== The flight =====
  spawn() {
    const s = this.s;
    s.interiorFactor = 0; s.activeHouse = null;
    this.fov0 = s.camera.fov;
    this.ride = { stage: 'intro', s: 0, v: 0, t: 0, stop: 0, done: [], said: {}, hop: 0, slow: 1 };
    this._pose();
    this.snapCamera();
  }
  rideStep(dt) {
    const r = this.ride, s = this.s;
    if (!r) return;
    s.autoWalk = null;
    if (dt <= 0) { this._pose(); return; }
    const f = this.fast;
    r.t += dt * f;
    if (r.hop > 0) r.hop = Math.max(0, r.hop - dt * 1.4 * f);
    if (r.stage === 'intro') {
      if (r.t > 1.2) { r.stage = 'fly'; this.onTakeoff?.(); }
    } else if (r.stage === 'fly') {
      const next = this.stops[r.stop];
      // Slow motion in front of the moon (the photo), slowing down before a chimney, landing gently.
      const inMoon = Math.abs(r.s - this.moonS) < 9;
      r.slow += ((inMoon ? 0.28 : 1) - r.slow) * Math.min(1, dt * 4);
      const brake = next !== undefined ? Math.min(1, Math.max(0.12, (next - r.s) / 14)) : Math.min(1, Math.max(0.1, (this.path.len - r.s) / 16));
      const vt = SPEED * r.slow * brake;
      r.v += (vt - r.v) * Math.min(1, dt * 2.5);
      const s0 = r.s;
      r.s += r.v * dt * f;
      if (!r.said.moon && s0 < this.moonS && r.s >= this.moonS) { r.said.moon = true; this.onPhoto?.(); }
      if (!r.said.moonIn && r.s >= this.moonS - 9) { r.said.moonIn = true; this.onMoon?.(); }
      if (!r.said.sneeze && s0 < this.sneezeS && r.s >= this.sneezeS) { r.said.sneeze = true; r.hop = 1; this._sneezePuff(); this.onSneeze?.(); }
      if (next !== undefined && r.s >= next - 0.3) { r.s = next; r.v = 0; r.stage = 'stop'; r.wait = 0; this.onStop?.(r.stop); }
      else if (next === undefined && r.s >= this.path.len - 0.3) { r.s = this.path.len; r.v = 0; r.stage = 'land'; r.t = 0; this.onLand?.(); }
    } else if (r.stage === 'drop') {
      const d = r.drop;
      d.k = Math.min(1, d.k + dt * f / 1.6);
      const u = d.k * d.k;
      this.gift.position.lerpVectors(d.from, d.to, u);
      this.gift.rotation.set(d.k * 4, d.k * 7, 0);
      this.gift.scale.setScalar(1 - Math.max(0, d.k - 0.85) * 4);
      if (d.k >= 1 && !d.plouf) {
        d.plouf = true; this.gift.visible = false;
        this.wins[r.stop].material.color.setHex(0xffd27a);
        this.s.particleBurst(d.to.clone().setY(d.to.y + 0.6), '#3a3a40', 26);
        this.s.particleBurst(d.to.clone().setY(d.to.y + 0.8), '#ffe36a', 18);
        this.onPlouf?.(r.stop);
      }
      if (d.plouf) { d.after += dt * f; if (d.after > 1.3) { r.done.push(r.stop); r.stop++; r.stage = 'fly'; } }
    } else if (r.stage === 'land') {
      if (r.t > 1.4 && !r.said.santa) { r.said.santa = true; r.stage = 'santa'; this.onSanta?.(); }
    } else if (r.stage === 'give') {
      const g = r.give;
      g.k = Math.min(1, g.k + dt * f / 1.2);
      this.letter.position.lerpVectors(g.from, g.to, g.k);
      this.letter.position.y += Math.sin(g.k * Math.PI) * 1.2;
      this.letter.rotation.set(0, g.k * 6, 0);
      if (g.k >= 1 && !g.got) { g.got = true; this.letter.visible = false; this.onTaken?.(); }
      if (g.got) { g.after += dt * f; if (Math.random() < dt * 6) this._firework(); if (g.after > 4.5 && !r.said.end) { r.said.end = true; r.stage = 'end'; this.onEnd?.(); } }
    }
    this._pose();
  }
  // After the word: the present falls from the sleigh down the chimney (slow motion, close shot).
  dropGift(i) {
    const r = this.ride;
    if (!r || r.stage !== 'stop' || r.stop !== i) return;
    const g = GIFTS[i % GIFTS.length];
    this.gift.material.dispose();
    this.gift.material = MAT({ roughness: 0.6 });
    this.gift.geometry.dispose();
    this.gift.geometry = giftGeo([0x3a78e0, 0xd8302a, 0xa050d8, 0x3ab85a][i % 4]);
    this.gift.visible = true;
    this.gift.scale.setScalar(1);
    const from = this.sleigh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), to = this.chimney(i);
    r.drop = { k: 0, from, to, plouf: false, after: 0, pic: g.pic };
    r.stage = 'drop';
  }
  // After the word: the letter flies to Father Christmas.
  giveLetter() {
    const r = this.ride;
    if (!r || r.stage !== 'santa') return;
    this.letter.visible = true;
    r.give = { k: 0, from: this.sleigh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), to: this.santa.position.clone().add(new THREE.Vector3(-0.4, 1.6, 0)), got: false, after: 0 };
    r.stage = 'give';
  }
  _sneezePuff() {
    const d = this.pose?.d ?? new THREE.Vector3(0, 0, -1), p = this.sleigh.position.clone().addScaledVector(d, 4.2).add(new THREE.Vector3(0, 1.4, 0));
    for (const c of ['#ffffff', '#dff2ff', '#ffffff']) this.s.particleBurst(p, c, 30);
  }
  _firework() {
    const p = this.santa.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 14, 8 + Math.random() * 6, -8 - Math.random() * 6));
    this.s.particleBurst(p, ['#ffd84a', '#ff5a8a', '#7ad8ff', '#8aff8a', '#ffffff'][Math.floor(Math.random() * 5)], 26);
  }
  _pose() {
    const r = this.ride, s = this.s;
    const p = this.at(r.s, new THREE.Vector3()), d = dirAt(this.path, Math.min(r.s, this.path.len - 1));
    const bob = r.stage === 'stop' || r.stage === 'drop' ? Math.sin(this.t * 2.2) * 0.12 : r.stage === 'fly' ? Math.sin(this.t * 3) * 0.08 : 0;
    p.y += bob + Math.sin(Math.min(1, r.hop) * Math.PI) * 1.4;
    this.sleigh.position.copy(p);
    this.sleigh.rotation.order = 'YXZ';
    const flatD = new THREE.Vector3(d.x, 0, d.z);
    const yaw = r.stage === 'land' || r.stage === 'santa' || r.stage === 'give' || r.stage === 'end' ? Math.PI : (flatD.lengthSq() > 1e-6 ? Math.atan2(d.x, d.z) : this.sleigh.rotation.y);
    this.sleigh.rotation.y = yaw;
    this.sleigh.rotation.x = r.stage === 'fly' ? -Math.asin(Math.max(-1, Math.min(1, d.y))) * 0.7 : 0;
    this.sleigh.rotation.z = r.hop > 0 ? Math.sin(r.hop * 18) * 0.12 : 0;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const pl = s.player;
    pl.position.set(p.x - fx * 0.25, p.y + 0.62, p.z - fz * 0.25);
    pl.rotation.set(0, yaw, 0);
    pl.userData.isMoving = false;
    pl.userData.armsUp = (r.stage === 'fly' && (Math.abs(r.s - this.moonS) < 9 || r.v > SPEED * 0.9)) || (r.stage === 'give' && r.give?.got);
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
    this.pose = { p, d: new THREE.Vector3(fx, 0, fz) };
  }
  seatDog(pet, t) {
    const m = pet.mesh, P = m.userData.parts, d = this.pose?.d ?? new THREE.Vector3(0, 0, -1), p = this.pose?.p ?? this.sleigh.position;
    m.position.set(p.x + d.x * 0.45, p.y + 0.72, p.z + d.z * 0.45);
    m.rotation.set(0, Math.atan2(d.x, d.z), 0);
    if (P) { P.head.rotation.z = Math.sin(t * 9) * 0.12; P.tail.rotation.y = Math.sin(t * 16) * 0.7; }
    if (P?.head && !this.dogHat && !this.noHat) { this.dogHat = elfHat(); this.dogHat.position.set(0, 0.24, -0.02); P.head.add(this.dogHat); this.dogPet = pet; }
    pet.obj.worldPos.copy(m.position);
  }
  _camGoal(out, look) {
    const r = this.ride, { p, d } = this.pose;
    const side = new THREE.Vector3(-d.z, 0, d.x);
    if (r.stage === 'intro') { out.copy(p).addScaledVector(d, 9).addScaledVector(side, 5).add(new THREE.Vector3(0, 1.2, 0)); look.copy(p).add(new THREE.Vector3(0, 1.5, 0)); return 'intro'; }
    if (r.stage === 'fly' && Math.abs(r.s - this.moonS) < 9) { out.copy(this.moonCam); look.copy(p); return 'moon'; }
    if (r.stage === 'stop' || r.stage === 'drop') {
      const ch = this.chimney(r.stop);
      if (r.stage === 'drop' && !r.drop?.plouf) { out.copy(ch).addScaledVector(side, 6.5).addScaledVector(d, 3.5).add(new THREE.Vector3(0, -1.6, 0)); look.copy(ch).add(new THREE.Vector3(0, 1.2, 0)); return `drop${r.stop}`; }
      out.copy(ch).addScaledVector(side, 16).addScaledVector(d, 6).add(new THREE.Vector3(0, -1, 0)); look.copy(ch).lerp(p, 0.3); return `stop${r.stop}`;
    }
    if (['land', 'santa', 'give', 'end'].includes(r.stage)) {
      const mid = p.clone().lerp(this.santa.position, 0.5);
      out.copy(mid).add(new THREE.Vector3(-2.5, 2.8, 7)); look.copy(mid).add(new THREE.Vector3(0, 1.3, 0)); return 'santa';
    }
    out.copy(p).addScaledVector(d, -9.5).add(new THREE.Vector3(0, 4.6, 0)).addScaledVector(side, 2.2);
    look.copy(p).addScaledVector(d, 8).add(new THREE.Vector3(0, 0.2, 0));
    return 'chase';
  }
  snapCamera() {
    this._look ??= new THREE.Vector3();
    const goal = new THREE.Vector3();
    this._shot = this._camGoal(goal, this._look);
    this.s.camera.position.copy(goal);
    this.s.camera.lookAt(this._look);
  }
  updateCamera(dt) {
    if (!this.ride || !this.pose) return false;
    const cam = this.s.camera, goal = (this._goal ??= new THREE.Vector3()), look = (this._lk ??= new THREE.Vector3());
    const shot = this._camGoal(goal, look);
    if (shot !== this._shot) { this._shot = shot; cam.position.copy(goal); this._look.copy(look); }
    else { const k = 1 - Math.pow(0.004, dt); if (shot !== 'moon') cam.position.lerp(goal, k); this._look.lerp(look, Math.min(1, k * 1.8)); }
    cam.lookAt(this._look);
    this.s.camTarget.copy(this.sleigh.position);
    return true;
  }
  update(dt) {
    this.t += dt;
    if (!this.ride) return;
    // The reindeer gallop in the air (the sleigh sways); the northern lights drift; the snow falls round the camera.
    this.aurora.position.x = Math.sin(this.t * 0.07) * 12;
    this.aurora.material.opacity = 0.42 + Math.sin(this.t * 0.6) * 0.1;
    const cam = this.s.camera.position, a = this.snow.geometry.attributes.position, n = a.count;
    this.snow.position.set(cam.x, cam.y - 15, cam.z);
    for (let i = 0; i < n; i++) {
      let y = a.getY(i) - dt * (1.6 + (i % 5) * 0.2);
      if (y < 0) y += 30;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(this.t + i) * dt * 0.3);
    }
    a.needsUpdate = true;
    this.santaArm.rotation.z = this.ride.stage === 'fly' || this.ride.stage === 'stop' ? 0 : 2.4 + Math.sin(this.t * 7) * 0.4;
    this.santa.rotation.y = -Math.PI / 2 + Math.sin(this.t * 0.8) * 0.15;
    this.elves.forEach((e, i) => { e.position.y = this.santa.position.y + Math.abs(Math.sin(this.t * 4 + i * 1.5)) * (this.ride.stage === 'give' ? 0.5 : 0.12); });
    if (this.ride.stage === 'fly' && dt > 0 && Math.random() < dt * 14) this.s.particleBurst(this.sleigh.position.clone().add(new THREE.Vector3(0, 0.3, 0)), Math.random() < 0.6 ? '#ffe36a' : '#ffffff', 2);
  }
  dispose() {
    if (this.s.bloomPass && this.bloom0 !== undefined) this.s.bloomPass.threshold = this.bloom0;
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    if (this.dogHat) { this.dogHat.parent?.remove(this.dogHat); this.dogHat.geometry.dispose(); this.dogHat = null; }
    this.ride = null;
    this.s.player.userData.armsUp = false;
    if (this.fov0) this.s.camera.fov = this.fov0;
    if (this.far0) this.s.camera.far = this.far0;
    this.s.camera.updateProjectionMatrix();
    disposeTree(this.root);
  }
}
