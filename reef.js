// The reef under the sea (J10, part 2): loaded apart from the island (worlds.js) when the diving bell
// goes down from the end of the pier. Sand, corals, seaweed, rays of light, schools of fish. The bell
// glides on its own (the hero and the dog inside) and stops at three giant oysters (a word opens each
// one: a pearl) and at the sunken chest (a word: the pirate's gold and the dog's eye patch), then it
// goes back up. On the way down, a whale swims over the bell (the wow); a giant turtle swims along.
// The oysters change places every day. Merged vertex-coloured meshes, instanced fish: about 30 draw calls.
import * as THREE from 'three';
import { box, merge, MAT, colorize } from './mine.js';
import { disposeTree } from './worlds.js';
import { buildBell, buildChest, shuffled } from './pirate.js';

export const REEF_ORIGIN = new THREE.Vector3(-900, 0, 900);
// Where the oysters can be (local x, z); three are drawn each day. The chest is in the old wreck.
const OYSTER_SPOTS = [[-9, -5], [8, -8], [11, 5], [-10, 8], [3, 12]];
const CHEST_AT = [-1, -16];
const SURFACE = 17, HOVER = 2.2;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const sph = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, w = 8, h = 6) => { const g = new THREE.SphereGeometry(r, w, h).toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); return colorize(g, c); };
const cyl = (rt, rb, hh, c, x, y, z, rx = 0, rz = 0, seg = 6) => { const g = new THREE.CylinderGeometry(rt, rb, hh, seg).toNonIndexed(); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return colorize(g, c); };
export function groundY(x, z) { return 0.35 * Math.sin(x * 0.21) * Math.cos(z * 0.18) + 0.18 * Math.sin(x * 0.6 + z * 0.45) + Math.max(0, Math.hypot(x, z) - 26) * 0.25; }

export class ReefWorld {
  constructor(scene3D, { day = '', first = true, dog = false } = {}) {
    this.s = scene3D;
    this.id = 'reef';
    this.first = first;
    this.dog = dog;
    this.root = new THREE.Group();
    this.lights = [];
    this.t = 0;
    this.ride = null;
    this.spots = shuffled(OYSTER_SPOTS, `reef#${day}`).slice(0, 3);
    this.env = { bg: 0x0a5878, fog: 0x0c6484, near: 5, far: 40, ambient: 0.5, ambientColor: 0x8ad8ff, hemi: 0.55, hemiSky: 0xb8eeff, hemiGround: 0x1a5a5a, sun: 0.55, sunColor: 0xd0f2ff, fov: 58 };
  }
  get riding() { return !!this.ride; }
  L(x, y, z) { return new THREE.Vector3(x, y, z).add(REEF_ORIGIN); }

  // ===== Building =====
  build() {
    this._seabed();
    this._decor();
    this._rays();
    this.bell = buildBell();
    this.root.add(this.bell);
    // The oysters (a bottom shell, a lid on its hinge, a pearl), the chest, the fish, the turtle, the whale.
    this.oysters = this.spots.map(([x, z], k) => this._oyster(x, z, k));
    const cy = groundY(...CHEST_AT);
    this.chest = buildChest(1.25);
    this.chest.position.copy(this.L(CHEST_AT[0], cy - 0.12, CHEST_AT[1]));
    this.chest.rotation.set(0.06, Math.atan2(this.spots[2][0] - CHEST_AT[0], this.spots[2][1] - CHEST_AT[1]), -0.05);
    this.root.add(this.chest);
    this._light(this.L(CHEST_AT[0], cy + 2, CHEST_AT[1]), 0xffd890, 3, 9);
    this._fish();
    this.turtle = buildTurtle();
    this.turtle.visible = false;
    this.root.add(this.turtle);
    this.whale = buildWhale();
    this.whale.visible = false;
    this.root.add(this.whale);
    this.whaleT = -1; this.turtleOn = false;
    this._d = new THREE.Object3D();
    // The stops of the ride: the three oysters, the chest, then back up.
    const stopNear = (x, z, from) => { const d = new THREE.Vector2(from[0] - x, from[1] - z).normalize(); return this.L(x + d.x * 3.8, groundY(x, z) + HOVER, z + d.y * 3.8); };
    let prev = [0, 0];
    this.stops = [];
    this.spots.forEach(([x, z], k) => { this.stops.push({ type: 'oyster', k, pos: stopNear(x, z, prev), look: this.L(x, groundY(x, z) + 0.6, z) }); prev = [x, z]; });
    this.stops.push({ type: 'chest', pos: stopNear(CHEST_AT[0], CHEST_AT[1], prev), look: this.L(CHEST_AT[0], groundY(...CHEST_AT) + 0.6, CHEST_AT[1]) });
    const last = this.stops[this.stops.length - 1].pos;
    this.stops.push({ type: 'up', pos: last.clone().setY(REEF_ORIGIN.y + SURFACE + 2) });
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  _light(p, color, intensity, distance, decay = 1.4) {
    const o = new THREE.Object3D();
    o.position.copy(p);
    o.userData.spec = { color, intensity, distance, decay };
    this.root.add(o);
    const e = { light: o, current: intensity, base: intensity, phase: this.lights.length * 1.7 };
    this.lights.push(e);
    return e;
  }
  _seabed() {
    const g = new THREE.PlaneGeometry(96, 96, 48, 48).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      // A colour per triangle (faceted sand with darker ripples).
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const rip = Math.sin(cx * 1.3 + Math.sin(cz * 0.4) * 2) > 0.6;
      const h = hash(Math.round(cx * 3), Math.round(cz * 3));
      c.setHex(rip ? 0xb09868 : h < 0.08 ? 0x8a8a6a : h < 0.5 ? 0xd0b880 : 0xc4ac76);
      for (let j = 0; j < 3; j++) { const x = pos.getX(i + j), z = pos.getZ(i + j); pos.setY(i + j, groundY(x, z)); col.set([c.r, c.g, c.b], (i + j) * 3); }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    g.translate(REEF_ORIGIN.x, REEF_ORIGIN.y, REEF_ORIGIN.z);
    this._static(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })));
  }
  _decor() {
    const geos = [], glow = [], weeds = [[], [], []];
    const O = REEF_ORIGIN;
    const CORALS = [0xff6a8a, 0xff9a3a, 0xb06aff, 0xffd23a, 0x3ad8c8, 0xff5a5a];
    const clear = (x, z) => this.spots.every(([a, b]) => Math.hypot(x - a, z - b) > 6) && Math.hypot(x - CHEST_AT[0], z - CHEST_AT[1]) > 6.5 && Math.hypot(x, z) > 4;
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 3) * Math.PI * 2, r = 4 + hash(i, 7) * 26, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!clear(x, z)) continue;
      const y = groundY(x, z), c = CORALS[i % CORALS.length], kind = i % 5;
      if (kind === 0) { // branching coral
        for (let b = 0; b < 5; b++) { const ang = b * 1.26 + i, tilt = 0.35 + hash(i, b) * 0.3; geos.push(cyl(0.07, 0.11, 1.1, c, O.x + x + Math.cos(ang) * 0.2, O.y + y + 0.5, O.z + z + Math.sin(ang) * 0.2, Math.sin(ang) * tilt, Math.cos(ang) * tilt)); geos.push(sph(0.12, c, O.x + x + Math.cos(ang) * 0.55, O.y + y + 1.0, O.z + z + Math.sin(ang) * 0.55)); }
      } else if (kind === 1) { // brain coral
        geos.push(sph(0.6 + hash(i, 9) * 0.4, c, O.x + x, O.y + y + 0.1, O.z + z, 1, 0.6, 1, 10, 7));
      } else if (kind === 2) { // a rock with a sea star
        geos.push(sph(0.9 + hash(i, 5) * 0.8, 0x6a7a80, O.x + x, O.y + y, O.z + z, 1.2, 0.6, 1, 7, 5));
        for (let s = 0; s < 5; s++) { const g = new THREE.BoxGeometry(0.34, 0.06, 0.1).toNonIndexed(); g.translate(0.17, 0, 0); g.rotateY(s * 1.2566); g.translate(O.x + x + 0.2, O.y + y + 0.5, O.z + z + 0.2); geos.push(colorize(g, 0xff7a3a)); }
      } else if (kind === 3) { // anemone (it glows a little)
        for (let s = 0; s < 7; s++) { const ang = s * 0.9; glow.push(cyl(0.04, 0.05, 0.6, i % 2 ? 0xff9ad8 : 0x9affe8, O.x + x + Math.cos(ang) * 0.15, O.y + y + 0.3, O.z + z + Math.sin(ang) * 0.15, Math.sin(ang) * 0.4, Math.cos(ang) * 0.4, 4)); }
      } else { // seaweed (sways)
        const w = weeds[i % 3];
        for (let s = 0; s < 3; s++) { const hh = 1.2 + hash(i, s) * 1.6; w.push(box(0.16, hh, 0.05, s % 2 ? 0x3aa04a : 0x2a8a3a, x + s * 0.25 - 0.25, y + hh / 2, z, 0, s * 0.8, 0)); }
      }
    }
    // The old sunken ship round the chest: planks, a broken mast lying on the sand, a cannon, barrels.
    const [cx, cz] = CHEST_AT, cy = groundY(cx, cz);
    for (let i = 0; i < 7; i++) geos.push(box(0.4, 0.12, 4.5, i % 2 ? 0x5a3a20 : 0x6a4428, O.x + cx - 2.6 + i * 0.45, O.y + cy - 0.02 + Math.abs(i - 3) * 0.14, O.z + cz - 1.8, 0.05 * (i - 3), 0, 0.12 * (i - 3)));
    geos.push(cyl(0.18, 0.22, 7, 0x5a3a20, O.x + cx + 3.2, O.y + cy + 0.2, O.z + cz + 0.5, Math.PI / 2, 0.2, 8));
    geos.push(box(2.2, 1.3, 0.06, 0xd8ccb0, O.x + cx + 3.6, O.y + cy + 0.5, O.z + cz + 1.6, 1.2, 0.2, 0.1));
    geos.push(cyl(0.22, 0.26, 1.3, 0x2a2a30, O.x + cx - 2.4, O.y + cy + 0.3, O.z + cz + 1.6, 0, Math.PI / 2 - 0.2, 8));
    for (const [bx, bz] of [[2.2, -2.4], [-3.4, -1.0]]) geos.push(cyl(0.38, 0.38, 0.8, 0x7a4a26, O.x + cx + bx, O.y + cy + 0.3, O.z + cz + bz, 0.3, Math.PI / 2, 8));
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.75, flatShading: true })));
    if (glow.length) this._static(new THREE.Mesh(merge(glow), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0x6a2a5a, emissiveIntensity: 0.6 })));
    this.weeds = weeds.filter((w) => w.length).map((w, i) => { const m = new THREE.Mesh(merge(w), MAT({ roughness: 0.8 })); m.position.copy(REEF_ORIGIN); m.userData.phase = i * 2.1; this.root.add(m); return m; });
  }
  // Rays of light from the surface (see-through, they glow).
  _rays() {
    const geos = [];
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 11 + (i % 4) * 5, g = new THREE.CylinderGeometry(0.4, 1.6, 22, 6, 1, true).toNonIndexed();
      g.rotateZ(0.18); g.translate(REEF_ORIGIN.x + Math.cos(a) * r, REEF_ORIGIN.y + 10, REEF_ORIGIN.z + Math.sin(a) * r);
      geos.push(colorize(g, 0xd8f8ff));
    }
    const m = new THREE.Mesh(merge(geos), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 3;
    this.raysMat = m.material;
    this._static(m);
  }
  _oyster(x, z, k) {
    const y = groundY(x, z), O = REEF_ORIGIN;
    const g = new THREE.Group();
    g.position.set(O.x + x, O.y + y + 0.05, O.z + z);
    // The open side faces where the bell comes from (and stops).
    const [px, pz] = k ? this.spots[k - 1] : [0, 0];
    g.rotation.y = Math.atan2(px - x, pz - z);
    const shellMat = MAT({ roughness: 0.55, flatShading: true });
    const bottom = new THREE.Mesh(merge([sph(1.0, 0x8a7a9a, 0, 0.18, 0, 1, 0.35, 0.85, 12, 6), sph(0.86, 0xffc8d8, 0, 0.3, 0, 1, 0.12, 0.75, 12, 4)]), shellMat);
    const lid = new THREE.Group();
    lid.position.set(0, 0.32, -0.8);
    const top = new THREE.Mesh(merge([sph(1.0, 0x9a8aaa, 0, 0.05, 0.8, 1, 0.3, 0.85, 12, 6), ...[-0.5, 0, 0.5].map((dx) => box(0.08, 0.1, 1.4, 0x7a6a8a, dx, 0.32, 0.8))]), shellMat);
    lid.add(top);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.15, metalness: 0.2, emissive: 0x8a8070, emissiveIntensity: 0.35 }));
    pearl.position.set(0, 0.48, 0.05);
    g.add(bottom, lid, pearl);
    this.root.add(g);
    return { g, lid, pearl, open: 0, opening: false, fly: -1, home: pearl.position.clone() };
  }
  _fish() {
    const N = 34;
    const geo = merge([box(0.36, 0.22, 0.08, 0xffffff), box(0.04, 0.2, 0.16, 0xffffff, -0.22, 0, 0, 0, Math.PI / 2, 0), box(0.12, 0.08, 0.04, 0xffffff, 0, 0.13, 0), box(0.04, 0.04, 0.09, 0x111111, 0.12, 0.04, 0)]);
    this.fish = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), N);
    this.fish.frustumCulled = false;
    const cols = [0xff8a2a, 0xffd23a, 0x3aa0ff, 0xff6ab0, 0x5af0c8, 0xffffff];
    this.fishData = [];
    for (let i = 0; i < N; i++) {
      const school = i % 4;
      this.fishData.push({ cx: [0, 9, -10, 3][school] + hash(i, 1) * 2, cz: [0, -6, 6, 12][school] + hash(i, 2) * 2, r: 3 + school * 1.2 + hash(i, 3) * 2.5, y: 1.2 + hash(i, 4) * 4 + school * 0.6, w: (0.35 + hash(i, 5) * 0.3) * (school % 2 ? -1 : 1), a: hash(i, 6) * Math.PI * 2, s: 0.8 + hash(i, 8) * 0.7 });
      this.fish.setColorAt(i, new THREE.Color(cols[(school * 2 + i) % cols.length]));
    }
    this.root.add(this.fish);
  }

  // ===== The ride =====
  spawn() {
    const start = this.L(0, SURFACE, 0);
    this.ride = { stage: 'down', k: 0, t: 0, p: start.clone(), from: start.clone(), to: this.L(0, groundY(0, 0) + HOVER + 2.4, 0), said: {}, bub: 0, dogBub: 3 };
    this._pose();
    this.snapCamera();
  }
  get stop() { return this.stops[this.ride?.k] ?? null; }
  // After the word at an oyster: it opens, the pearl flies into the bell, the bell goes on.
  openOyster() {
    const r = this.ride, st = this.stop;
    if (!r || r.stage !== 'oyster' || st?.type !== 'oyster') return;
    const o = this.oysters[st.k];
    o.opening = true;
    r.stage = 'opening'; r.ot = 0;
    const p = o.g.position.clone(); p.y += 0.8;
    for (const c of ['#ffffff', '#ffe0f0', '#9af8ff']) this.s.particleBurst(p, c, 18);
  }
  openChest() {
    const r = this.ride;
    if (!r || r.stage !== 'chest') return;
    r.stage = 'treasure'; r.ot = 0;
    this.chestOpenT = 0;
    const p = this.chest.position.clone(); p.y += 1.2;
    for (const c of ['#ffd34a', '#fff3a0', '#ffffff', '#ffb03a']) this.s.particleBurst(p, c, 26);
  }
  _go() { const r = this.ride; r.k++; const st = this.stop; if (!st) return; r.stage = 'go'; r.t = 0; r.from = r.p.clone(); r.to = st.pos.clone(); r.dur = Math.max(2.2, r.from.distanceTo(r.to) / 3.2); }
  _pose() {
    const r = this.ride, b = this.bell;
    b.position.copy(r.p);
    b.rotation.z = Math.sin(this.t * 0.8) * 0.03; b.rotation.x = Math.sin(this.t * 0.6) * 0.02;
    const pl = this.s.player;
    pl.position.set(r.p.x - 0.25, r.p.y + 0.12, r.p.z);
    const look = this.stop?.look ?? r.to;
    if (look) pl.rotation.y = Math.atan2(look.x - r.p.x, look.z - r.p.z);
    pl.userData.isMoving = false;
    const s = this.s;
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
  }
  rideStep(dt) {
    const r = this.ride, s = this.s;
    if (!r) return;
    s.autoWalk = null;
    r.t += dt;
    if (r.stage === 'down') {
      const k = smooth(r.t / 7);
      r.p.lerpVectors(r.from, r.to, k);
      if (r.t > 0.6 && !r.said.whale) { r.said.whale = true; this.whaleT = 0; this.whale.visible = true; this.onWhale?.(); }
      if (k >= 1) { r.k = -1; this._go(); }
    } else if (r.stage === 'go') {
      const k = smooth(r.t / r.dur);
      r.p.lerpVectors(r.from, r.to, k);
      r.p.y += Math.sin(k * Math.PI) * 0.8;
      const st = this.stop;
      if (st?.type === 'up') { if (r.t > 1.6 && !r.exited) { r.exited = true; this.onExit?.(); } }
      else if (k >= 1) {
        if (st.type === 'oyster') { r.stage = 'oyster'; this.onOyster?.(st.k); if (st.k === 0 && !r.said.turtle) { r.said.turtle = true; this.turtleOn = true; this.turtle.visible = true; this.turtle.position.copy(r.p).add(new THREE.Vector3(-8, 1, 5)); this.onTurtle?.(); } }
        else if (st.type === 'chest') { r.stage = 'chest'; this.onChest?.(); }
      }
    } else if (r.stage === 'opening') {
      r.ot += dt;
      if (r.ot > 1.6) this._go();
    } else if (r.stage === 'treasure') {
      r.ot += dt;
      if (r.ot > 2.6) this._go();
    }
    // Bubbles from the bell; now and then the dog blows bubbles too.
    if (dt > 0) {
      r.bub -= dt;
      if (r.bub <= 0) { r.bub = 0.5 + Math.random() * 0.5; s.particleBurst(r.p.clone().add(new THREE.Vector3(0, 2.7, 0)), '#e8fbff', 5); }
      if (this.dog) { r.dogBub -= dt; if (r.dogBub <= 0) { r.dogBub = 4 + Math.random() * 3; s.particleBurst(r.p.clone().add(new THREE.Vector3(0.5, 1.0, 0.35)), '#ffffff', 10); this.onDogBubbles?.(); } }
    }
    this._pose();
  }
  seatDog(pet, t) {
    const b = this.bell.position, m = pet.mesh;
    m.position.set(b.x + 0.5, b.y + 0.1, b.z + 0.1);
    m.rotation.y = this.s.player.rotation.y;
    const P = m.userData.parts;
    if (P) { P.head.rotation.x = -0.2 + Math.sin(t * 2) * 0.1; P.tail.rotation.y = Math.sin(t * 14) * 0.6; }
    pet.obj.worldPos.copy(m.position);
    pet.obj.iconHolder.position.copy(m.position).add(new THREE.Vector3(0, pet.obj.iconY, 0));
    pet.obj.hit.position.copy(pet.obj.iconHolder.position).add(new THREE.Vector3(0, -0.35, 0));
  }

  // ===== The camera: beside the bell, looking at what it stops at =====
  _camGoal(out, look) {
    const r = this.ride, p = r.p;
    if (r.stage === 'down') {
      // Looking up from below the bell: the whale passes overhead.
      out.copy(p).add(new THREE.Vector3(5.5, -1.6, 7.5));
      look.copy(p).add(new THREE.Vector3(0, 3.2, 0));
      return;
    }
    const st = this.stop, tgt = st?.look ?? r.to;
    if (st?.type === 'up') { out.copy(p).add(new THREE.Vector3(4, -2.5, 7)); look.copy(p).add(new THREE.Vector3(0, 1.5, 0)); return; }
    const d = new THREE.Vector3(tgt.x - p.x, 0, tgt.z - p.z);
    if (d.lengthSq() < 0.01) d.set(0, 0, -1);
    d.normalize();
    const side = new THREE.Vector3(-d.z, 0, d.x);
    out.copy(p).addScaledVector(d, -3.6).addScaledVector(side, 4.4).add(new THREE.Vector3(0, 3.0, 0));
    look.copy(p).lerp(tgt, 0.62).add(new THREE.Vector3(0, 0.3, 0));
  }
  snapCamera() {
    const cam = this.s.camera;
    this._look ??= new THREE.Vector3();
    const goal = new THREE.Vector3();
    this._camGoal(goal, this._look);
    cam.position.copy(goal);
    cam.lookAt(this._look);
    this.s.camTarget.copy(this.bell.position);
  }
  updateCamera(dt) {
    if (!this.ride) return true; // (returns true: this world drives the camera)
    const cam = this.s.camera, s = this.s;
    const goal = (this._goal ??= new THREE.Vector3()), look = (this._lk ??= new THREE.Vector3());
    this._camGoal(goal, look);
    const k = 1 - Math.pow(0.02, dt);
    cam.position.lerp(goal, k);
    this._look.lerp(look, Math.min(1, k * 1.6));
    if (s.shakeIntensity > 0.001) { cam.position.x += (Math.random() - 0.5) * s.shakeIntensity; cam.position.y += (Math.random() - 0.5) * s.shakeIntensity; s.shakeIntensity *= s.shakeDecay; }
    cam.lookAt(this._look);
    s.camTarget.copy(this.bell.position);
    return true;
  }

  // ===== Every frame =====
  update(dt, elapsed) {
    this.t += dt;
    const s = this.s, r = this.ride;
    s.pirate?.updateCarry(dt);
    if (r) { s.torchLight.position.set(r.p.x, r.p.y + 1.6, r.p.z + 0.6); s.torchLight.color.setHex(0xd8f4ff); s.torchLight.distance = 10; s.torchLight.intensity = 2.4; }
    for (const e of this.lights) e.current = e.base * (1 + Math.sin(elapsed * 2 + e.phase) * 0.1);
    if (this.raysMat) this.raysMat.opacity = 0.045 + Math.sin(elapsed * 0.7) * 0.015;
    for (const w of this.weeds) { w.rotation.z = Math.sin(elapsed * 0.9 + w.userData.phase) * 0.004; w.rotation.x = Math.cos(elapsed * 0.7 + w.userData.phase) * 0.004; }
    // Fish swim round in schools.
    const d = this._d;
    this.fishData.forEach((f, i) => {
      const a = f.a + elapsed * f.w * f.s;
      d.position.set(REEF_ORIGIN.x + f.cx + Math.cos(a) * f.r, REEF_ORIGIN.y + f.y + Math.sin(elapsed * 1.3 + i) * 0.3, REEF_ORIGIN.z + f.cz + Math.sin(a) * f.r);
      d.rotation.set(0, -a + (f.w > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.sin(elapsed * 8 + i) * 0.15, 0);
      d.scale.setScalar(f.s);
      d.updateMatrix();
      this.fish.setMatrixAt(i, d.matrix);
    });
    this.fish.instanceMatrix.needsUpdate = true;
    // The oysters open; the pearl flies into the bell.
    for (const o of this.oysters) {
      if (o.opening && o.open < 1) { o.open = Math.min(1, o.open + dt / 0.6); o.lid.rotation.x = -1.15 * smooth(o.open) - Math.sin(o.open * Math.PI) * 0.1; if (o.open >= 1) o.fly = 0; }
      if (o.fly >= 0 && r) {
        o.fly += dt;
        const k = Math.min(1, o.fly / 0.9);
        const from = o.g.localToWorld(o.home.clone()), to = r.p.clone().add(new THREE.Vector3(0, 1.4, 0));
        const p = from.lerp(to, smooth(k)); p.y += Math.sin(k * Math.PI) * 1.2;
        o.pearl.position.copy(o.g.worldToLocal(p));
        if (k >= 1) { o.fly = -1; o.pearl.visible = false; s.particleBurst(to, '#ffffff', 14); }
      } else if (!o.opening) o.pearl.rotation.y += dt;
    }
    if (this.chestOpenT >= 0 && this.chestOpenT !== undefined) { this.chestOpenT += dt; this.chest.userData.lid.rotation.x = -1.9 * Math.min(1, this.chestOpenT / 0.6); }
    // The whale: slowly over the bell, its tail going up and down.
    if (this.whaleT >= 0) {
      this.whaleT += dt;
      const k = this.whaleT / 11;
      const c = this.ride ? this.ride.p : this.L(0, 8, 0);
      this.whale.position.set(REEF_ORIGIN.x - 34 + 68 * k, c.y + 7.5 + Math.sin(this.whaleT * 0.5) * 0.6, REEF_ORIGIN.z - 6 + 10 * k);
      this.whale.rotation.y = Math.atan2(68, 10) - Math.PI / 2;
      this.whale.userData.tail.rotation.z = Math.sin(this.whaleT * 1.8) * 0.35;
      if (k >= 1) { this.whaleT = -1; this.whale.visible = false; }
    }
    // The turtle swims along beside the bell.
    if (this.turtleOn && r) {
      const goal = r.p.clone().add(new THREE.Vector3(-3.2, 0.6 + Math.sin(elapsed * 0.8) * 0.4, 2.2));
      const tp = this.turtle.position;
      const v = goal.clone().sub(tp);
      tp.addScaledVector(v, Math.min(1, dt * 0.6));
      if (v.lengthSq() > 0.04) this.turtle.rotation.y += (Math.atan2(v.x, v.z) - Math.PI / 2 - this.turtle.rotation.y) * Math.min(1, dt * 2);
      const fl = this.turtle.userData.flippers;
      fl.rotation.x = Math.sin(elapsed * 2.4) * 0.35;
    }
  }

  dispose() { this.ride = null; disposeTree(this.root); }
}

// A big friendly whale (about 14 m), grey-blue with a white belly, its tail on a pivot. Two meshes.
function buildWhale() {
  const B = 0x4a6a8a, W = 0xd8e4ea, K = 0x1a1a22;
  const g = new THREE.Group();
  const body = new THREE.Mesh(merge([
    sph(1, B, 0, 0, 0, 6.5, 2.2, 2.4, 14, 9), sph(1, W, 1.2, -0.9, 0, 5.2, 1.4, 1.9, 12, 6),
    sph(0.22, K, 4.2, 0.35, 1.9), sph(0.22, K, 4.2, 0.35, -1.9),
    box(2.2, 0.18, 1.2, B, 0.8, -1.2, 2.2, 0.5, 0.4, 0), box(2.2, 0.18, 1.2, B, 0.8, -1.2, -2.2, -0.5, -0.4, 0), // flippers
    box(0.9, 0.7, 0.16, B, -2.6, 2.0, 0, 0, 0, -0.4), // the little fin on the back
  ]), MAT({ roughness: 0.6 }));
  const tail = new THREE.Group();
  tail.position.set(-6.2, 0.2, 0);
  tail.add(new THREE.Mesh(merge([sph(1, B, -1.2, 0, 0, 1.8, 0.8, 0.9, 10, 6), box(1.4, 0.16, 4.6, B, -2.8, 0, 0, 0, 0, 0)]), body.material));
  g.add(body, tail);
  g.userData = { tail, dynamic: true };
  return g;
}

// A giant green sea turtle (one mesh, the flippers on their own pivot).
function buildTurtle() {
  const S = 0x5a7a3a, S2 = 0x7a9a4a, K = 0x1a1a1a, L = 0x9ab87a;
  const g = new THREE.Group();
  const shellMat = MAT({ roughness: 0.6, flatShading: true });
  g.add(new THREE.Mesh(merge([
    sph(1, S, 0, 0, 0, 1.5, 0.55, 1.2, 10, 6), sph(1, 0xd8c88a, 0, -0.2, 0, 1.35, 0.3, 1.05, 10, 4),
    ...[[-0.5, -0.4], [0.5, -0.4], [0, 0.45], [-0.6, 0.5], [0.6, 0.5]].map(([x, z]) => box(0.45, 0.12, 0.45, S2, x, 0.48, z, 0, 0.785, 0)),
    sph(0.42, L, 1.75, 0.05, 0, 1.2, 0.85, 0.95, 8, 6), sph(0.07, K, 2.05, 0.18, 0.28), sph(0.07, K, 2.05, 0.18, -0.28),
  ]), shellMat));
  const flippers = new THREE.Group();
  flippers.add(new THREE.Mesh(merge([box(0.5, 0.08, 1.2, L, 0.6, -0.05, 1.3, 0, 0.5, 0), box(0.5, 0.08, 1.2, L, 0.6, -0.05, -1.3, 0, -0.5, 0), box(0.35, 0.07, 0.7, L, -1.0, -0.05, 0.9, 0, -0.4, 0), box(0.35, 0.07, 0.7, L, -1.0, -0.05, -0.9, 0, 0.4, 0)]), shellMat));
  g.add(flippers);
  g.userData = { flippers, dynamic: true };
  return g;
}
