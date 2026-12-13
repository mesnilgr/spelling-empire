// Le grand huit du volcan et les Flammèches (J16, v1.34.0, asked for by the parent on 4 Dec: « un univers avec
// des créatures qui volent et envoient des boules de feu ; un nouveau roller coaster avec une façon de gagner des
// étoiles ? »). On the island: a lava wagon in front of the fire portal, open to everyone (even when the portal is
// not lit). A word and the wagon dives into the Fire World, a world of its own (worlds.js), ridden as a roller
// coaster (the engine of the candy coaster, candy.js: speed from the energy, fixed camera shots, slow motion):
// inside the crater, rivers and falls of lava, giant mushrooms, and an eruption that throws the wagon into the air.
// The Flammèches (our own design: little flying flames, big eyes, grumpy brows) circle the track and throw slow
// fireballs that one sees coming. At each attack the coaster stops, everything goes into slow motion, a sight
// appears (joystick or finger, the aim always helps) and the water cannon: a word per jet of water (the world is
// frozen during the word). Right word: "Pschhh!", the Flammèche turns into a little cloud of smoke that sulks and
// sneezes. Right first time: a golden jet. Never "no jet". A fireball that hits costs nothing: the hero's face goes
// black with soot and his hair smokes (the gag), the dog sneezes ash.
// Part 2: the Queen of the Flammèches at the top of the volcano (three jets), then the final drop through a lava
// tunnel, and the ride photo (taken in the eruption, in slow motion).
import * as THREE from 'three';
import { box, beam, merge, MAT, colorize, samplePath, posAt, dirAt } from './mine.js';
import { disposeTree } from './worlds.js';

// The fire portal on the island (landmarks.js): x 40, z −25, turned by −0.6. The wagon waits in front of it, on its
// right, side-on to the portal (the hero coming from the village sees it at once).
const PORTAL = { x: 40, z: -25, ry: -0.6 };
const ofPortal = (lx, lz) => ({ x: PORTAL.x + lx * Math.cos(PORTAL.ry) + lz * Math.sin(PORTAL.ry), z: PORTAL.z - lx * Math.sin(PORTAL.ry) + lz * Math.cos(PORTAL.ry) });
export const LAVA_WAGON = { ...ofPortal(3.6, 4.6), ry: PORTAL.ry + Math.PI / 2 };
// Where Cocotte perches (J16): on the water tank at the back of the wagon, with a firefighter's helmet.
export const WAGON_BACK = { x: LAVA_WAGON.x - Math.sin(LAVA_WAGON.ry) * 0.78, z: LAVA_WAGON.z - Math.cos(LAVA_WAGON.ry) * 0.78 };
export const FIRE_ORIGIN = new THREE.Vector3(0, 0, -1800); // far from the island and the other worlds
export const FLAMES1 = 7, FLAMES2 = 5, QUEEN_HP = 3, STAR_CAP = 10;
const SLOW = 0.45; // the slow motion of an attack (flames, fireballs, embers)
const UP = new THREE.Vector3(0, 1, 0);
const R_WALL = 60;
const BASALT = 0x2e2624, BASALT_L = 0x463a34, ROCK = 0x5a4840, LAVA = 0xff5a12, LAVA_Y = 0xffc23a, GOLD = 0xffd34a;

export const VX = {
  fr: {
    name: 'Le grand huit du volcan', label: '🌋 Wagon de lave',
    lead: 'Un wagon de lave ! Touche-le et épelle un mot : direction le Monde de feu !',
    wow: 'Boum ! Le wagon de lave crache des étincelles ! Il a hâte de partir !',
    boardTitle: 'Le wagon de lave', boardInstr: 'Épelle ce mot pour partir au Monde de feu !',
    boardLead: 'En voiture pour le Monde de feu ! Écoute : ', boardLeadShort: 'Le wagon de lave ! Écoute : ',
    board: 'Tchou ! Le wagon de lave plonge dans le Monde de feu !',
    loading: 'On part au Monde de feu…', loadingBack: 'Retour au village…',
    arriveFirst: 'Bienvenue au Monde de feu ! Le grand huit roule tout seul. Attention aux Flammèches : ton wagon a un canon à eau !',
    arrive: 'En voiture ! Les Flammèches t’attendent !',
    arriveQueen: 'La reine des Flammèches t’attend en haut du volcan ! En voiture !',
    rumble: 'Ça gronde… Attention !', erupt: 'BOUM ! L’éruption ! Le wagon s’envole !', land: 'Boum ! Atterrissage !',
    river: 'La rivière de lave !', mushrooms: 'Des champignons géants !',
    flame: 'Une Flammèche ! Grrr…', grr: 'Grrr !',
    sootFirst: 'Ouille ! Une boule de feu ! Tu as la figure toute noire… et les cheveux qui fument !',
    soot: 'Pouf ! La figure toute noire ! Ce n’est rien, ça part tout seul.', sootFloat: 'Pouf !',
    giggle: 'Hi hi hi !',
    dogAsh: (n) => `Atchoum ! ${n} éternue de la cendre !`,
    aimHelp: 'À toi ! Vise la Flammèche avec ton canon à eau, puis appuie sur « Arroser » !',
    aimHelpShort: 'Une Flammèche ! Vise et arrose-la !',
    fire: 'Arroser', exit: 'Fermer',
    jetTitle: 'Le canon à eau', jetInstr: 'Épelle ce mot pour arroser la Flammèche !', jetLead: 'Arrose la Flammèche ! Écoute : ',
    jetGold: 'Juste du premier coup : jet doré ! Pschhh !', jetNormal: 'Pschhh ! Bien visé !',
    puff: 'Pschhh ! La Flammèche devient un petit nuage… qui boude !', puffFloat: 'Pschhh !', sneeze: 'Atchoum !',
    count: (k, n) => `${k} Flammèche${k > 1 ? 's' : ''} éteinte${k > 1 ? 's' : ''} sur ${n} !`,
    queenIntro: 'Oh là là ! La reine des Flammèches ! Elle est énorme ! Il faut trois jets d’eau !',
    queenTitle: 'La reine des Flammèches', queenInstr: 'Épelle ce mot pour arroser la reine !', queenLead: 'Arrose la reine des Flammèches ! Écoute : ',
    queenHit: (n) => `Pschhh ! Elle rétrécit ! Encore ${n} jet${n > 1 ? 's' : ''} !`,
    queenDown: 'Pschhh ! La reine des Flammèches est éteinte ! Elle devient un gros nuage qui boude… Tu es le héros du volcan !',
    tunnel: 'Le tunnel de lave ! Accroche-toi !',
    photo: 'Clic ! La photo !', photoTitle: 'Ta photo du volcan !', photoSay: 'Ta photo du grand huit du volcan ! Regarde ta tête !',
    end: (k, g) => `Arrivée ! ${k} Flammèches éteintes${g ? `, et ${g} jet${g > 1 ? 's' : ''} doré${g > 1 ? 's' : ''}` : ''} !`,
    record: (g) => `Nouveau record : ${g} jet${g > 1 ? 's' : ''} doré${g > 1 ? 's' : ''} !`,
    toBeat: (b) => `Le record à battre : ${b} jet${b > 1 ? 's' : ''} doré${b > 1 ? 's' : ''} !`,
    helmet: 'Voici ton casque de pompier ! Tu es le pompier du volcan !',
    helmetSay: 'Voici ton casque de pompier ! Tu es le pompier du volcan ! À ton prochain retour, la reine des Flammèches t’attend en haut du volcan !',
    again: 'Touche le wagon de lave pour un autre tour… et bats ton record !',
    partTwo: 'Au Monde de feu, la reine des Flammèches est sortie en haut du volcan ! Prends le wagon de lave devant le portail !',
    notYet: 'va devant le portail de feu : un wagon de lave t’attend !',
    lines1: (r, k, b, h) => `🎢 Tours : ${r} · Flammèches éteintes : ${k} · record : ${b} jet${b > 1 ? 's' : ''} doré${b > 1 ? 's' : ''} · casque de pompier : ${h ? '✓' : '…'}`,
    lines2: (q) => `👑 Reine des Flammèches : ${q ? '✓' : '…'}`,
  },
  en: {
    name: 'The volcano roller coaster', label: '🌋 Lava wagon',
    lead: 'A lava wagon! Touch it and spell a word: off to the Fire World!',
    wow: 'Boom! The lava wagon spits out sparks! It can’t wait to go!',
    boardTitle: 'The lava wagon', boardInstr: 'Spell this word to go to the Fire World!',
    boardLead: 'All aboard for the Fire World! Listen: ', boardLeadShort: 'The lava wagon! Listen: ',
    board: 'Choo choo! The lava wagon dives into the Fire World!',
    loading: 'Off to the Fire World…', loadingBack: 'Back to the village…',
    arriveFirst: 'Welcome to the Fire World! The roller coaster rides on its own. Watch out for the Flammèches: your wagon has a water cannon!',
    arrive: 'All aboard! The Flammèches are waiting for you!',
    arriveQueen: 'The Queen of the Flammèches is waiting at the top of the volcano! All aboard!',
    rumble: 'Rumble rumble… Watch out!', erupt: 'BOOM! The eruption! The wagon flies up!', land: 'Boom! Landing!',
    river: 'The lava river!', mushrooms: 'Giant mushrooms!',
    flame: 'A Flammèche! Grrr…', grr: 'Grrr!',
    sootFirst: 'Ouch! A fireball! Your face is all black… and your hair is smoking!',
    soot: 'Poof! A black face! Never mind, it goes away by itself.', sootFloat: 'Poof!',
    giggle: 'Hee hee hee!',
    dogAsh: (n) => `Atchoo! ${n} sneezes ash!`,
    aimHelp: 'Your turn! Aim at the Flammèche with your water cannon, then press “Spray”!',
    aimHelpShort: 'A Flammèche! Aim and spray it!',
    fire: 'Spray', exit: 'Close',
    jetTitle: 'The water cannon', jetInstr: 'Spell this word to spray the Flammèche!', jetLead: 'Spray the Flammèche! Listen: ',
    jetGold: 'Right first time: a golden jet! Pshhh!', jetNormal: 'Pshhh! Good shot!',
    puff: 'Pshhh! The Flammèche turns into a little cloud… a sulky one!', puffFloat: 'Pshhh!', sneeze: 'Atchoo!',
    count: (k, n) => `${k} Flammèche${k > 1 ? 's' : ''} out of ${n} put out!`,
    queenIntro: 'Oh my! The Queen of the Flammèches! She is huge! It takes three jets of water!',
    queenTitle: 'The Queen of the Flammèches', queenInstr: 'Spell this word to spray the queen!', queenLead: 'Spray the Queen of the Flammèches! Listen: ',
    queenHit: (n) => `Pshhh! She shrinks! ${n} more jet${n > 1 ? 's' : ''}!`,
    queenDown: 'Pshhh! The Queen of the Flammèches is out! She turns into a big sulky cloud… You are the hero of the volcano!',
    tunnel: 'The lava tunnel! Hold on tight!',
    photo: 'Click! Photo time!', photoTitle: 'Your volcano photo!', photoSay: 'Your volcano roller coaster photo! Look at your face!',
    end: (k, g) => `The end! ${k} Flammèches put out${g ? `, and ${g} golden jet${g > 1 ? 's' : ''}` : ''}!`,
    record: (g) => `New record: ${g} golden jet${g > 1 ? 's' : ''}!`,
    toBeat: (b) => `The record to beat: ${b} golden jet${b > 1 ? 's' : ''}!`,
    helmet: 'Here is your firefighter’s helmet! You are the volcano firefighter!',
    helmetSay: 'Here is your firefighter’s helmet! You are the volcano firefighter! Next time you come back, the Queen of the Flammèches is waiting at the top of the volcano!',
    again: 'Touch the lava wagon for another ride… and beat your record!',
    partTwo: 'In the Fire World, the Queen of the Flammèches has come out at the top of the volcano! Take the lava wagon in front of the portal!',
    notYet: 'go to the fire portal: a lava wagon is waiting for you!',
    lines1: (r, k, b, h) => `🎢 Rides: ${r} · Flammèches put out: ${k} · record: ${b} golden jet${b > 1 ? 's' : ''} · firefighter’s helmet: ${h ? '✓' : '…'}`,
    lines2: (q) => `👑 Queen of the Flammèches: ${q ? '✓' : '…'}`,
  },
};

const cylG = (rt, rb, h, c, seg = 8) => colorize(new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(), c);
const sphG = (r, c, w = 8, h = 6) => colorize(new THREE.SphereGeometry(r, w, h).toNonIndexed(), c);
const coneG = (r, h, c, seg = 8) => colorize(new THREE.ConeGeometry(r, h, seg).toNonIndexed(), c);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const GLOW = () => new THREE.MeshBasicMaterial({ vertexColors: true });

// ===== The lava wagon (on the island, and the coaster's car in the Fire World) =====
// A basalt wagon with glowing lava cracks, iron wheels, a brass water cannon in front and a blue water tank behind.
// Two meshes (rock and glow). Facing +z.
export function buildLavaWagon() {
  const g = new THREE.Group();
  const rock = [
    box(1.2, 0.6, 1.6, BASALT, 0, 0.52, 0), box(1.28, 0.12, 1.68, BASALT_L, 0, 0.86, 0), box(1.0, 0.08, 1.4, 0x1a1210, 0, 0.82, 0),
    ...[[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]].map(([x, z]) => box(0.14, 0.34, 0.34, 0x3a3a40, x, 0.2, z)),
    // the brass water cannon on its stand, pointing forward
    box(0.18, 0.32, 0.18, 0x8a6a2a, 0, 1.02, 0.62), at(cylG(0.09, 0.13, 0.7, 0xd8a83a, 10).rotateX(Math.PI / 2), 0, 1.2, 0.86), at(cylG(0.15, 0.15, 0.1, 0xb8882a, 10).rotateX(Math.PI / 2), 0, 1.2, 1.2),
    // the water tank behind
    at(cylG(0.28, 0.28, 0.9, 0x3a8ad8, 12).rotateZ(Math.PI / 2), 0, 1.1, -0.62), box(0.94, 0.06, 0.12, 0xd8d8e0, 0, 1.1, -0.62),
  ];
  const body = new THREE.Mesh(merge(rock), MAT({ roughness: 0.6 }));
  g.add(body);
  const glow = [];
  for (const sx of [-0.61, 0.61]) for (let i = 0; i < 4; i++) glow.push(box(0.02, 0.06, 0.32, i % 2 ? LAVA_Y : LAVA, sx, 0.4 + (i % 2) * 0.2, -0.55 + i * 0.36, 0.3 * (i % 2 ? 1 : -1)));
  for (const sz of [-0.81, 0.81]) glow.push(box(0.5, 0.05, 0.02, LAVA, 0.1, 0.5, sz), box(0.05, 0.22, 0.02, LAVA_Y, -0.25, 0.45, sz));
  g.add(new THREE.Mesh(merge(glow), GLOW()));
  g.userData.dynamic = true;
  g.userData.nozzle = new THREE.Vector3(0, 1.2, 1.25);
  return g;
}

export class LavaWagon {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.base = new THREE.Vector3(LAVA_WAGON.x, s.groundAt(LAVA_WAGON.x, LAVA_WAGON.z), LAVA_WAGON.z);
    this.g = new THREE.Group();
    this.wagon = buildLavaWagon();
    this.g.add(this.wagon);
    // A short piece of track under it: two dark rails and three sleepers.
    const rails = [];
    for (const x of [-0.42, 0.42]) rails.push(box(0.08, 0.08, 3.4, 0x3a3a40, x, 0.04, 0));
    for (const z of [-1.2, 0, 1.2]) rails.push(box(1.3, 0.06, 0.22, 0x4a3a34, 0, 0.02, z));
    const r = new THREE.Mesh(merge(rails), MAT());
    this.g.add(r);
    this.g.position.copy(this.base);
    this.g.rotation.y = LAVA_WAGON.ry;
    this.g.scale.setScalar(1.25);
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    this.obj = s._addInteractable({ kind: 'lavawagon', worldPos: this.base.clone(), iconY: 2.3, reach: 2.8, hitRadius: 1.2 });
    s.collidables.push({ x: LAVA_WAGON.x, z: LAVA_WAGON.z, r: 1.1 });
    this.hop = -1; this.jump = null; this.riding = false; this.t = 0;
  }
  // The wow on the island: the wagon spits sparks and hops on its rails.
  puff() {
    this.hop = 0;
    const p = this.base.clone(); p.y += 1.3;
    for (const c of ['#ff5a12', '#ffc23a', '#ff8a2a', '#ffffff']) this.s.particleBurst(p, c, 16);
    this.s.screenShake?.(0.25);
  }
  jumpIn(done) {
    this.s.player.userData.scale0 = this.s.player.scale.x;
    this.jump = { t: 0, from: this.s.player.position.clone(), done };
    this.riding = true;
    this.obj.active = false; this.obj.iconHolder.visible = false; if (this.obj.labelEl) this.obj.labelEl.style.display = 'none';
  }
  park() { this.jump = null; this.riding = false; this.g.visible = false; }
  // Back from the Fire World: the wagon is back on its rails, the hero beside it.
  finish() {
    this.jump = null; this.riding = false; this.g.visible = true;
    this.s.player.scale.setScalar(this.s.player.userData.scale0 ?? 1);
    this.obj.active = true; this.obj.iconHolder.visible = true;
    const c = Math.cos(LAVA_WAGON.ry), sn = Math.sin(LAVA_WAGON.ry);
    this.s.teleport(this.base.x + c * 2.2, this.base.z - sn * 2.2, LAVA_WAGON.ry - Math.PI / 2);
    if (this.s.pet?.tamed) this.s.pet.catchUp();
  }
  stop() { if (this.riding) this.finish(); }
  rideStep(dt) {
    const j = this.jump, s = this.s;
    if (!j) return;
    s.autoWalk = null;
    j.t += dt;
    const k = Math.min(1, j.t / 0.9), to = this.base.clone().setY(this.base.y + 0.8);
    const p = j.from.clone().lerp(to, k); p.y += Math.sin(k * Math.PI) * 2.0;
    s.player.position.copy(p);
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
    if (k >= 1 && j.done) { const d = j.done; j.done = null; d(); }
  }
  seatDog(pet) { pet.mesh.position.copy(this.base).setY(this.base.y + 0.6); }
  update(dt) {
    this.t += dt;
    if (this.hop >= 0) {
      this.hop += dt;
      const k = this.hop / 0.7;
      this.wagon.position.y = Math.sin(Math.min(1, k) * Math.PI) * 0.9;
      this.wagon.rotation.z = Math.sin(this.hop * 30) * 0.08 * (1 - Math.min(1, k));
      if (k >= 1) { this.hop = -1; this.wagon.position.y = 0; this.wagon.rotation.z = 0; }
    }
    // (Only drawn near the portal: the marsh next door is already at the iPad's triangle budget.)
    const p = this.s.player.position;
    if (!this.riding) this.g.visible = Math.hypot(p.x - this.base.x, p.z - this.base.z) < 26;
  }
}

// ===== The Flammèches =====
// A little flying flame: round belly, a flame tip, two flame wings, big eyes and grumpy brows. One mesh (it glows).
export function flameGeo() {
  const tip = coneG(0.22, 0.55, LAVA_Y, 6); tip.rotateZ(-0.35);
  const wings = [-1, 1].map((sd) => { const w = coneG(0.16, 0.5, 0xff8a2a, 5); w.rotateZ(sd * 1.15); return at(w, sd * 0.5, 0.25, -0.05); });
  return merge([
    sphG(0.5, LAVA, 10, 8), at(coneG(0.46, 1.0, 0xff8a2a, 10), 0, 0.62, 0), at(tip, 0.06, 1.3, 0), at(sphG(0.3, 0xffe08a, 8, 6), 0, -0.02, 0.26), ...wings,
    box(0.22, 0.26, 0.06, 0xffffff, -0.15, 0.28, 0.47), box(0.22, 0.26, 0.06, 0xffffff, 0.15, 0.28, 0.47),
    box(0.1, 0.13, 0.04, 0x161010, -0.12, 0.24, 0.51), box(0.1, 0.13, 0.04, 0x161010, 0.12, 0.24, 0.51),
    box(0.28, 0.07, 0.06, 0x3a120a, -0.15, 0.46, 0.5, 0, 0, -0.45), box(0.28, 0.07, 0.06, 0x3a120a, 0.15, 0.46, 0.5, 0, 0, 0.45),
    box(0.1, 0.05, 0.05, 0x3a120a, -0.06, 0.07, 0.5, 0, 0, 0.4), box(0.1, 0.05, 0.05, 0x3a120a, 0.06, 0.07, 0.5, 0, 0, -0.4), // a frown
  ]);
}
// The queen's crown (gold points) on top of a big Flammèche.
function crownGeo() {
  const geos = [cylG(0.36, 0.36, 0.14, GOLD, 10)];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; geos.push(at(coneG(0.08, 0.24, GOLD, 4), Math.cos(a) * 0.3, 0.18, Math.sin(a) * 0.3)); }
  geos.push(box(0.1, 0.1, 0.05, 0xd8302a, 0, 0.02, 0.36));
  const g = merge(geos); g.translate(0, 1.15, 0);
  return g;
}
// A sulky little cloud of smoke: grey puffs, half-closed eyes, a pout. One mesh.
export function smokeGeo() {
  return merge([
    sphG(0.55, 0x8a8682, 8, 6), at(sphG(0.4, 0x7a7672, 8, 6), -0.5, -0.08, 0), at(sphG(0.42, 0x9a9692, 8, 6), 0.48, -0.05, 0.02), at(sphG(0.34, 0x6e6a66, 7, 5), 0.05, 0.38, -0.05),
    box(0.2, 0.06, 0.06, 0xffffff, -0.17, 0.12, 0.52), box(0.2, 0.06, 0.06, 0xffffff, 0.17, 0.12, 0.52),
    box(0.08, 0.05, 0.04, 0x161010, -0.17, 0.1, 0.55), box(0.08, 0.05, 0.04, 0x161010, 0.17, 0.1, 0.55),
    box(0.16, 0.08, 0.06, 0x3a3434, 0, -0.12, 0.54), // the pout
  ]);
}
function fireballGeo() {
  const geos = [colorize(new THREE.IcosahedronGeometry(0.42, 1).toNonIndexed(), 0xff6a14)];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; geos.push(box(0.18, 0.18, 0.18, i % 2 ? LAVA_Y : 0xffe08a, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0, a, a, 0)); }
  return merge(geos);
}

// ===== The Fire World =====
function heightAt(x, z) {
  const d = Math.hypot(x, z);
  let h = 0.7 * Math.sin(x * 0.13 + 0.5) * Math.cos(z * 0.11) + 0.4 * Math.sin(x * 0.27 - z * 0.21);
  if (d > R_WALL) h += Math.min(46, ((d - R_WALL) ** 2) * 0.06); // the crater wall
  return h;
}
const riverZ = (x) => Math.sin(x * 0.07) * 6 - 2; // the lava river crosses the crater (west → east)
// The track [x, y, z] (y = height of the rails): the start; the rumble and the eruption (a jump over the geyser);
// the long loop round the crater (the Flammèches); part 1: the run home; part 2: the lift up the volcano, the
// Queen at the top, the drop through the lava tunnel.
const START = [[6, 1.2, 46], [12, 1.3, 45.2], [18, 1.6, 43]];
const RUMBLE = [[22.5, 2.0, 40.4]];
const JUMP = [[26.5, 2.8, 37.2], [31.8, 11.5, 32.6], [37, 3.0, 27.4]]; // take-off, top, landing
const LOOP = [[40.8, 2.6, 20], [44, 2.4, 10], [45, 2.6, 0], [44, 2.8, -10], [40, 3.0, -20], [34, 2.8, -28], [26, 2.6, -35], [16, 2.4, -40], [5, 2.2, -43], [-6, 2.4, -43], [-17, 2.6, -40], [-27, 2.8, -34], [-35, 3.0, -26], [-41, 2.8, -16], [-44, 2.6, -5], [-44, 2.4, 6], [-41, 2.6, 16], [-36, 2.8, 24]];
const HOME1 = [[-30, 2.4, 31], [-23, 1.9, 37], [-16, 1.6, 42], [-9, 1.4, 46], [-3, 1.2, 48.5]];
const LIFT2 = [[-38.5, 4.2, 31], [-36.5, 9.2, 38], [-31.5, 14.2, 43], [-26, 18.4, 46.5]];
const TOP2 = [[-20.5, 19.4, 48.2], [-15.2, 19.4, 49.2]]; // the queen's stop = [0], the crest = [1]
const DROP2 = [[-9.6, 13, 50.2], [-4.4, 6.4, 51], [0.8, 2.6, 52], [6, 1.6, 52.6]];
const FLAME_AT1 = [1, 3, 5, 8, 10, 12, 15], FLAME_AT2 = [1, 4, 7, 10, 13]; // in LOOP
const MUSHROOMS = [[30, 12], [34, -4], [22, -24], [8, -30], [-12, -30], [-26, -22], [-32, -4], [-30, 12], [52, 4], [48, -24], [-52, -10], [-50, 18], [18, 22], [-14, 20]];
const SIDES = [1, -1, 1, 1, -1, 1, -1, 1];

export class FireWorld {
  constructor(scene3D, { state, queen = false } = {}) {
    this.s = scene3D;
    this.id = 'fire';
    this.state = state;
    this.queenOn = queen;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.t = 0;
    this.ride = null;
    this.flames = [];
    this.balls = [];
    this.env = { bg: 0x2a0a06, fog: 0x4a160a, near: 50, far: 175, ambient: 1.0, ambientColor: 0xffd0b0, hemi: 0.85, hemiSky: 0xff9a60, hemiGround: 0x3a1a10, sun: 1.0, sunColor: 0xffb070 };
  }
  _w(x, z, y) { return new THREE.Vector3(x + FIRE_ORIGIN.x, (y ?? heightAt(x, z)) + FIRE_ORIGIN.y, z + FIRE_ORIGIN.z); }
  groundAt(x, z) { return heightAt(x - FIRE_ORIGIN.x, z - FIRE_ORIGIN.z) + FIRE_ORIGIN.y; }
  blocked() { return true; } // (always aboard: one never walks in the Fire World)
  get riding() { return !!this.ride; }
  get speedK() { return this.s.mine?.speedK ?? 1; }
  get slow() { return this.ride?.stage === 'attack' ? SLOW : 1; }
  // Aiming: the coaster has stopped at a Flammèche (or the queen) and no jet is flying.
  get aiming() { return this.ride?.stage === 'attack' && !!this.target && !this.jet && this.target.state === 'attack' && !this.scripted && !this.holdAim && !(this.sootShot > 0); }

  build() {
    this._track();
    this._ground();
    this._decor();
    this.cart = buildLavaWagon();
    this.root.add(this.cart);
    this._creatures();
    this._jetMesh();
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  _track() {
    const v3 = (a) => new THREE.Vector3(...a), pts = [], ix = {};
    const add = (list, name) => { if (name) ix[name] = pts.length; for (const a of list) pts.push(v3(a)); };
    add(START); add(RUMBLE, 'rumble'); add(JUMP, 'jump'); add(LOOP, 'loop');
    if (this.queenOn) { add(LIFT2, 'lift'); add(TOP2, 'top'); add(DROP2, 'drop'); } else add(HOME1, 'home');
    const off = FIRE_ORIGIN;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.clone().add(off)), false, 'centripetal', 0.5);
    this.path = samplePath(curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.4)));
    const DIV = 24, lens = curve.getLengths((pts.length - 1) * DIV), kL = this.path.len / lens[lens.length - 1];
    const sOf = (i) => lens[i * DIV] * kL;
    this.rumbleS = sOf(ix.rumble);
    this.jumpS = [sOf(ix.jump), sOf(ix.jump + 2)];
    this.apexS = sOf(ix.jump + 1);
    this.riverS = sOf(ix.loop + 1);
    this.mushS = sOf(ix.loop + 4);
    const at1 = this.queenOn ? FLAME_AT2 : FLAME_AT1;
    this.flameS = at1.map((i) => sOf(ix.loop + i));
    this.liftS = this.queenOn ? [sOf(ix.lift), sOf(ix.top) - 0.5] : null;
    this.queenS = this.queenOn ? sOf(ix.top) : null;
    this.tunnelS = this.queenOn ? [sOf(ix.drop) - 1, sOf(ix.drop + 2) + 1] : null;
    this.endS = this.path.len - 0.4;
    this.stops = [...this.flameS.map((s, k) => ({ s, type: 'flame', k })), ...(this.queenOn ? [{ s: this.queenS, type: 'queen' }] : []), { s: this.endS, type: 'end' }];
    const L = this.path;
    const beside = (s0, s1, dist, dy) => {
      const a = posAt(L, s0), b = posAt(L, s1), m = posAt(L, (s0 + s1) / 2).clone(), d = b.clone().sub(a).setY(0).normalize();
      return m.clone().add(new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(dist)).setY(m.y + dy);
    };
    this.eruptCam = beside(this.jumpS[0] - 2, this.jumpS[1] + 2, -16, 2.5);
    if (this.tunnelS) this.tunnelCam = beside(this.tunnelS[0], this.tunnelS[1], 15, 3);
    this.geyser = posAt(L, this.apexS).clone(); this.geyser.y = this.groundAt(this.geyser.x, this.geyser.z);
    this._rails();
  }
  _frame(s) {
    const p = posAt(this.path, s).clone(), fwd = dirAt(this.path, s).clone();
    const side = new THREE.Vector3().crossVectors(fwd, UP).normalize();
    if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    return { p, fwd, side, up: UP.clone() };
  }
  inJump(s) { return s > this.jumpS[0] && s < this.jumpS[1]; }
  // Rails, sleepers, stone pillars, the stations, the lift chain, the lava tunnel (rock and glow). Two meshes.
  _rails() {
    const L = this.path, geos = [], glow = [];
    const inGap = (s) => s > this.jumpS[0] + 0.3 && s < this.jumpS[1] - 0.3;
    for (let s = 0.3; s < L.len - 0.2; s += 1.4) {
      if (inGap(s)) continue;
      const { p, side } = this._frame(s);
      geos.push(beam(p.clone().addScaledVector(side, -0.62).add(new THREE.Vector3(0, -0.05, 0)), p.clone().addScaledVector(side, 0.62).add(new THREE.Vector3(0, -0.05, 0)), 0.22, 0.08, Math.round(s / 1.4) % 2 ? 0x4a3a34 : 0x2a2220));
    }
    for (const offS of [-0.42, 0.42]) {
      let prev = null;
      for (let s = 0.3; s <= L.len - 0.2; s += 1.4) {
        if (inGap(s)) { prev = null; continue; }
        const { p, side } = this._frame(s);
        const q = p.clone().addScaledVector(side, offS).add(new THREE.Vector3(0, 0.02, 0));
        if (prev) geos.push(beam(prev, q, 0.09, 0.1, 0x3c3c44));
        prev = q;
      }
    }
    // Stone pillars down to the ground, with a glowing crack.
    for (let s = 2; s < L.len - 1; s += 4.4) {
      if (inGap(s)) continue;
      const p = posAt(L, s).clone(), g0 = this.groundAt(p.x, p.z), h = p.y - g0 - 0.12;
      if (h < 0.5) continue;
      geos.push(box(0.5, h, 0.5, ROCK, p.x, g0 + h / 2, p.z));
      if (h > 2) glow.push(box(0.06, h * 0.5, 0.06, LAVA, p.x + 0.26, g0 + h * 0.4, p.z));
    }
    // Take-off and landing ramps of the eruption jump.
    for (const s of [this.jumpS[0] - 0.4, this.jumpS[1] + 0.4]) { const p = posAt(L, s), g0 = this.groundAt(p.x, p.z); geos.push(box(1.5, p.y - g0 - 0.1, 1.5, BASALT_L, p.x, (p.y + g0) / 2 - 0.05, p.z)); }
    // The stations: a basalt platform with a little arch and a glowing lintel (start and end).
    for (const s of [1.2, this.endS - 0.6]) {
      const { p, side, fwd } = this._frame(s), b = p.clone().addScaledVector(side, -1.9), g0 = this.groundAt(b.x, b.z), ry = Math.atan2(fwd.x, fwd.z);
      geos.push(box(1.6, Math.max(0.3, p.y - 0.5 - g0), 3.0, BASALT_L, b.x, (Math.max(g0 + 0.3, p.y - 0.5) + g0) / 2, b.z, 0, ry));
      for (const sd of [-1.25, 1.25]) { const q = p.clone().addScaledVector(side, sd); geos.push(box(0.4, p.y + 3 - g0, 0.4, ROCK, q.x, (p.y + 3 + g0) / 2, q.z)); }
      const top = p.clone().add(new THREE.Vector3(0, 3.1, 0));
      geos.push(beam(top.clone().addScaledVector(side, -1.5), top.clone().addScaledVector(side, 1.5), 0.5, 0.5, BASALT));
      glow.push(beam(top.clone().addScaledVector(side, -1.2).addScaledVector(fwd, 0.26), top.clone().addScaledVector(side, 1.2).addScaledVector(fwd, 0.26), 0.12, 0.2, LAVA_Y));
    }
    // Part 2: the chain up the volcano, the queen's rock at the top, the lava tunnel.
    if (this.liftS) for (let s = this.liftS[0]; s < this.liftS[1]; s += 1.6) geos.push(beam(posAt(L, s).clone().add(new THREE.Vector3(0, 0.03, 0)), posAt(L, s + 1.6).clone().add(new THREE.Vector3(0, 0.03, 0)), 0.16, 0.06, 0x1a1414));
    // The lava tunnel: rock arches over the drop, glowing stones between them.
    if (this.tunnelS) for (let s = this.tunnelS[0], j = 0; s < this.tunnelS[1]; s += 2.0, j++) {
      const { p, side } = this._frame(s);
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI, c = p.clone().addScaledVector(side, Math.cos(a) * 2.5).add(new THREE.Vector3(0, 0.3 + Math.sin(a) * 2.7, 0));
        if ((i + j) % 3 === 0) glow.push(box(0.45, 0.45, 0.45, i % 2 ? LAVA : LAVA_Y, c.x, c.y, c.z)); else geos.push(box(0.55, 0.55, 0.55, i % 2 ? 0x2a1e1a : 0x3a2a24, c.x, c.y, c.z));
      }
    }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.7 })));
    this._static(new THREE.Mesh(merge(glow), GLOW()));
  }
  _ground() {
    const N = 90, S = 200, geo = new THREE.PlaneGeometry(S, S, N, N);
    geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position, col = new Float32Array(pa.count * 3), c = new THREE.Color();
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), z = pa.getZ(i), d = Math.hypot(x, z), h = heightAt(x, z);
      pa.setY(i, h);
      const n = Math.sin(x * 0.31 + Math.cos(z * 0.23) * 2) + Math.sin(z * 0.29 - x * 0.17);
      const hs = hash(Math.round(x * 0.45), Math.round(z * 0.45));
      c.setHex(d > R_WALL + 4 ? (hs < 0.5 ? 0x4a2a22 : 0x5a3428) : n > 1.2 ? 0x5a3a2c : hs < 0.5 ? BASALT : 0x3a2e2a);
      if (Math.abs(z - riverZ(x)) < 4.2 && d < R_WALL) c.lerp(new THREE.Color(0x8a3010), 0.6); // scorched banks
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.deleteAttribute('uv');
    geo.computeVertexNormals();
    geo.translate(FIRE_ORIGIN.x, FIRE_ORIGIN.y, FIRE_ORIGIN.z);
    this._static(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
  }
  // A glowing ribbon along points [x, z] (local), w wide, laid on the ground.
  _ribbon(pts, w, dy, c0, c1 = c0) {
    const pos = [], col = [], A = new THREE.Color(c0), B = new THREE.Color(c1);
    const P = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const L = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = b.clone().sub(a).setY(0).normalize(), s = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(w / 2);
      const l = p.clone().add(s), r = p.clone().sub(s);
      l.y = (pts[i][2] ?? heightAt(l.x, l.z)) + dy; r.y = (pts[i][2] ?? heightAt(r.x, r.z)) + dy;
      return [l, r];
    });
    for (let i = 0; i < L.length - 1; i++) {
      const [a, b] = L[i], [c, d] = L[i + 1], k = i % 2 ? A : B;
      for (const v of [a, b, c, b, d, c]) { pos.push(v.x, v.y, v.z); col.push(k.r, k.g, k.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }
  _decor() {
    const rock = [], glow = [];
    // The lava river across the crater (a bright core in a wide orange band), and two side streams.
    const river = [];
    for (let x = -64; x <= 64; x += 2.5) river.push([x, riverZ(x)]);
    glow.push(this._ribbon(river, 6, 0.1, 0xff4a0e, 0xff6a14), this._ribbon(river, 2, 0.16, LAVA_Y, 0xffd86a));
    for (const [x0, sd] of [[-18, 1], [24, -1]]) {
      const st = [];
      for (let k = 0; k <= 14; k++) { const z = riverZ(x0) + sd * k * 3; st.push([x0 + Math.sin(k * 0.6) * 2.5, z]); }
      glow.push(this._ribbon(st, 2.2, 0.12, 0xff5a12, LAVA_Y));
    }
    // Lava falls down the crater wall, a glowing pool at the foot of each.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4, pts = [];
      for (let r = 82; r >= R_WALL - 1; r -= 2) pts.push([Math.cos(a) * r, Math.sin(a) * r, heightAt(Math.cos(a) * r, Math.sin(a) * r) + 0.25]);
      glow.push(this._ribbon(pts, 3.6, 0, 0xff5a12, LAVA_Y));
      const pool = colorize(new THREE.CircleGeometry(2.4, 12).toNonIndexed(), 0xff4a0e); pool.rotateX(-Math.PI / 2);
      glow.push(at(pool, Math.cos(a) * (R_WALL - 2), heightAt(Math.cos(a) * (R_WALL - 2), Math.sin(a) * (R_WALL - 2)) + 0.12, Math.sin(a) * (R_WALL - 2)));
    }
    // Glowing cracks in the ground.
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 3) * Math.PI * 2, r = 6 + hash(i, 4) * 50, x = Math.cos(a) * r, z = Math.sin(a) * r;
      glow.push(box(0.12, 0.04, 1.2 + hash(i, 5) * 2, hash(i, 6) < 0.5 ? LAVA : LAVA_Y, x, heightAt(x, z) + 0.04, z, 0, hash(i, 7) * 3));
    }
    // The geyser of the eruption: a glowing pool under the jump.
    { const g = this.geyser; for (const [r, c, dy] of [[3.4, 0xff4a0e, 0.15], [1.6, LAVA_Y, 0.2]]) { const pool = colorize(new THREE.CircleGeometry(r, 14).toNonIndexed(), c); pool.rotateX(-Math.PI / 2); glow.push(at(pool, g.x - FIRE_ORIGIN.x, g.y + dy, g.z - FIRE_ORIGIN.z)); } }
    // Giant mushrooms: a pale stalk, a big round cap (red, orange or purple) with yellow spots.
    const near = (x, z, r) => { for (let k = 0; k < this.path.pts.length; k += 3) { const q = this.path.pts[k]; if (Math.hypot(q.x - FIRE_ORIGIN.x - x, q.z - FIRE_ORIGIN.z - z) < r) return true; } return false; };
    MUSHROOMS.forEach(([x, z], i) => {
      if (near(x, z, 7)) return;
      const g0 = heightAt(x, z), h = 4 + hash(i, 11) * 4, r = 2.4 + hash(i, 12) * 1.6, cap = [0xd8302a, 0xff7a1a, 0x9a4ad8][i % 3];
      rock.push(at(cylG(0.55, 0.8, h, 0xf0d8b0, 8), x, g0 + h / 2, z));
      const c = sphG(r, cap, 12, 7); c.scale(1, 0.55, 1); rock.push(at(c, x, g0 + h, z));
      rock.push(at(cylG(r * 0.92, r * 0.6, 0.3, 0xe8c8a0, 12), x, g0 + h - 0.35, z));
      for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + i, rr = r * (0.3 + 0.45 * hash(k, i)); rock.push(box(0.4, 0.2, 0.4, 0xffe36a, x + Math.cos(a) * rr, g0 + h + r * 0.55 * Math.sqrt(1 - (rr / r) ** 2) - 0.02, z + Math.sin(a) * rr)); }
    });
    // Basalt boulders and spikes.
    for (let i = 0; i < 46; i++) {
      const a = hash(i, 21) * Math.PI * 2, r = 8 + hash(i, 22) * 52, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(z - riverZ(x)) < 4 || near(x, z, 3.5)) continue;
      const g = colorize(new THREE.DodecahedronGeometry(0.6 + hash(i, 23) * 1.4, 0).toNonIndexed(), hash(i, 24) < 0.5 ? BASALT_L : 0x3a2c28);
      g.scale(1, 0.7 + hash(i, 25), 1); rock.push(at(g, x, heightAt(x, z) + 0.3, z));
    }
    for (let i = 0; i < 16; i++) {
      const a = hash(i, 31) * Math.PI * 2, r = 50 + hash(i, 32) * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 4 + hash(i, 33) * 7;
      if (near(x, z, 4)) continue;
      rock.push(at(coneG(1.2 + hash(i, 34), h, 0x3a2a24, 6), x, heightAt(x, z) + h / 2 - 0.3, z));
    }
    // Part 2: the queen's rock under the top of the lift.
    if (this.queenS) {
      const p = posAt(this.path, this.queenS).clone().sub(FIRE_ORIGIN), g0 = heightAt(p.x, p.z);
      const top = p.y - 1.3, n = 6;
      for (let k = 0; k < n; k++) { const y = g0 + (k + 0.5) * ((top - g0) / n), w = 3.2 - k * 0.35; rock.push(box(w, (top - g0) / n + 0.1, w * 0.8, k % 2 ? 0x3a2a24 : 0x4a3830, p.x + Math.sin(k) * 0.3, y, p.z - 2.4, 0, k * 0.4)); }
    }
    const R = merge(rock.map((g) => g.index ? g.toNonIndexed() : g)); R.translate(FIRE_ORIGIN.x, FIRE_ORIGIN.y, FIRE_ORIGIN.z);
    this._static(new THREE.Mesh(R, MAT({ roughness: 0.8 })));
    const G = merge(glow.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('normal'); return n; })); G.translate(FIRE_ORIGIN.x, FIRE_ORIGIN.y, FIRE_ORIGIN.z);
    this.glowMat = GLOW();
    this._static(new THREE.Mesh(G, this.glowMat));
    // The eruption column (hidden until the wagon reaches the geyser).
    this.column = new THREE.Mesh(merge([at(cylG(1.0, 1.8, 1, LAVA, 10), 0, 0.5, 0), at(cylG(1.3, 1.0, 0.08, LAVA_Y, 10), 0, 1.0, 0)]), GLOW());
    this.column.position.copy(this.geyser); this.column.visible = false; this.column.userData.dynamic = true;
    this.root.add(this.column);
    // Embers rising in the air (one draw call).
    const n = 180, ep = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) ep.set([FIRE_ORIGIN.x + (hash(i, 51) - 0.5) * 120, FIRE_ORIGIN.y + hash(i, 52) * 30, FIRE_ORIGIN.z + (hash(i, 53) - 0.5) * 120], i * 3);
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
    this.embers = new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xffa040, size: 0.35, transparent: true, opacity: 0.9, depthWrite: false }));
    this.embers.frustumCulled = false; this.embers.userData.dynamic = true;
    this.root.add(this.embers);
  }
  _creatures() {
    const fg = flameGeo(), sg = smokeGeo(), fmat = GLOW(), smat = MAT({ roughness: 1, transparent: true, opacity: 0.95 });
    this.fireballGeo = fireballGeo(); this.ballMat = GLOW();
    const mk = (geo, mat, scale = 1) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(scale); m.userData.dynamic = true; this.root.add(m); return m; };
    // The Flammèches wait round the track, near their stop, circling.
    this.flames = this.flameS.map((s, k) => {
      const f = { k, s, queen: false, state: 'idle', t: hash(k, 9) * 6, hp: 1, mesh: mk(fg, fmat), smoke: mk(sg, smat), pos: new THREE.Vector3(), r: 0.75 };
      const { p, fwd, side } = this._frame(s), sd = SIDES[k % SIDES.length];
      f.spot = p.clone().addScaledVector(fwd, 7.5).addScaledVector(side, sd * 2.2); f.spot.y = Math.max(p.y + 2.4, this.groundAt(f.spot.x, f.spot.z) + 2);
      f.home = f.spot.clone().addScaledVector(side, sd * 4).add(new THREE.Vector3(0, 2.5, 0));
      f.pos.copy(f.home); f.smoke.visible = false;
      return f;
    });
    if (this.queenOn) {
      const { p, fwd } = this._frame(this.queenS);
      const q = { k: 'queen', s: this.queenS, queen: true, state: 'idle', t: 0, hp: QUEEN_HP, mesh: mk(fg, fmat, 2.6), smoke: mk(sg, smat, 2.6), pos: new THREE.Vector3(), r: 1.8 };
      q.mesh.add(new THREE.Mesh(crownGeo(), MAT({ roughness: 0.3, metalness: 0.6 })));
      q.spot = p.clone().addScaledVector(fwd, 9).add(new THREE.Vector3(0, 3.2, 0)); q.home = q.spot.clone();
      q.pos.copy(q.home); q.smoke.visible = false;
      this.flames.push(q);
      this.queen = q;
    }
  }
  _jetMesh() {
    const g = new THREE.CylinderGeometry(0.11, 0.22, 1, 8, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.5);
    this.jetMat = new THREE.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.85, depthWrite: false });
    this.jetM = new THREE.Mesh(g, this.jetMat); this.jetM.visible = false; this.jetM.userData.dynamic = true; this.jetM.frustumCulled = false;
    this.root.add(this.jetM);
  }
  // The soot on the hero's face: a black mask with two white eyes, and little puffs of smoke over his hair.
  _soot(on) {
    const head = this.s.player.userData.parts?.head;
    if (!head) return;
    if (!this.sootM) {
      this.sootM = new THREE.Group();
      this.sootM.add(new THREE.Mesh(merge([box(0.52, 0.44, 0.03, 0x1e1a18, 0, 0.27, 0.285), box(0.1, 0.1, 0.02, 0xffffff, -0.12, 0.3, 0.302), box(0.1, 0.1, 0.02, 0xffffff, 0.12, 0.3, 0.302), box(0.05, 0.05, 0.02, 0x101010, -0.12, 0.3, 0.315), box(0.05, 0.05, 0.02, 0x101010, 0.12, 0.3, 0.315)]), MAT()));
      this.puffs = [0, 1, 2].map((i) => { const m = new THREE.Mesh(box(0.16, 0.16, 0.16, 0x9a9a9a), MAT({ transparent: true, opacity: 0.8 })); m.position.set(-0.15 + i * 0.15, 0.62, 0); this.sootM.add(m); return m; });
    }
    if (on) head.add(this.sootM); else this.sootM.parent?.remove(this.sootM);
    this.sootT = on ? 6 : 0;
  }
  get sooty() { return !!this.sootM?.parent; }

  // ===== The ride =====
  spawn() {
    const s = this.s;
    s.interiorFactor = 0; s.activeHouse = null;
    s.player.scale.setScalar(s.player.userData.scale0 ?? 1);
    this.fov0 = s.camera.fov;
    this.ride = { s: 0.6, v: 0, stage: 'go', k: 0, t: 0, said: {}, clack: 0, E: posAt(this.path, 0.6).y + 4.5, out: 0, gold: 0, stars: 0, attacks: 0 };
    this._pose();
    this.snapCamera();
  }
  _pose() {
    const r = this.ride, { p, fwd } = this._frame(r.s);
    const u = UP.clone().addScaledVector(fwd, -UP.dot(fwd)).normalize();
    const right = new THREE.Vector3().crossVectors(u, fwd).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, u, fwd));
    this.cart.position.copy(p);
    this.cart.quaternion.copy(q);
    const pl = this.s.player;
    pl.position.copy(p).addScaledVector(u, 0.35).addScaledVector(fwd, -0.1);
    pl.quaternion.copy(q);
    pl.userData.isMoving = false;
    pl.userData.armsUp = r.stage === 'go' && (r.v > 9 * this.speedK || this.inJump(r.s));
    this.s.playerVY = 0; this.s.onGround = true; this.s.lastGroundAt = this.s.clock.elapsedTime;
    this.pose = { p, fwd, up: u };
  }
  // The coaster sets off again after a Flammèche (or the queen).
  _resume() {
    const r = this.ride;
    if (!r || r.stage !== 'attack') return;
    r.k++; r.stage = 'go'; r.v = 1.4; r.E = this.pose.p.y + 6;
    this.target = null;
  }
  rideStep(dt) {
    const r = this.ride, s = this.s;
    if (!r) return;
    s.autoWalk = null;
    r.t += dt;
    const K = this.speedK, G = 8.3;
    if (r.stage === 'go') {
      const st = this.stops[r.k], left = st ? st.s - r.s : 99, y = posAt(this.path, r.s).y;
      let v;
      if (this.liftS && r.s > this.liftS[0] && r.s < this.liftS[1]) {
        v = 4.0 * K; r.E = Math.max(r.E, y + 1);
        r.clack -= dt; if (r.clack <= 0) { r.clack = 0.28 / K; this.onClack?.(); }
      } else if (r.erupt > 0) { v = Math.max(r.v, 9 * K); r.E = Math.max(r.E, y + 2); }
      else {
        v = Math.min(15, Math.max(3.6, Math.sqrt(Math.max(0, 2 * G * (r.E - y))))) * K;
        r.E -= dt * 0.3;
      }
      v = Math.min(v, Math.sqrt(Math.max(0.3, 10 * K * K * left)) + 0.4); // brakes before a stop
      r.v = v < r.v ? v : Math.min(v, r.v + 12 * K * dt);
      r.s += r.v * dt * (this.inJump(r.s) ? 0.3 : 1); // (the eruption: slow motion in the air)
      this._events(r);
      if (st && r.s >= st.s - 0.02) {
        r.s = st.s; r.v = 0;
        if (st.type === 'end') { r.stage = 'end'; this.onEnd?.(); } else this._attack(st);
      }
    } else if (r.stage === 'attack' && r.resumeT > 0) {
      r.resumeT -= dt;
      if (r.resumeT <= 0) this._resume();
    }
    this._pose();
  }
  _events(r) {
    const once = (key, cond, fn) => { if (!r.said[key] && cond) { r.said[key] = true; fn(); } };
    once('rumble', r.s > this.rumbleS - 2, () => this.onRumble?.());
    once('erupt', r.s > this.jumpS[0] - 0.5, () => { r.erupt = 1; this.eruptT = 0; this.column.visible = true; this.onErupt?.(); });
    once('apex', r.s > this.apexS, () => this.onApex?.());
    once('land', r.s > this.jumpS[1], () => { r.erupt = 0; this.onLand?.(); });
    once('river', r.s > this.riverS - 4, () => this.onRiver?.());
    once('mush', r.s > this.mushS, () => this.onMushrooms?.());
    if (this.tunnelS) once('tunnel', r.s > this.tunnelS[0] - 3, () => this.onTunnel?.());
    if (this.queenS) once('queenSee', r.s > this.queenS - 26, () => { this.queen.state = 'show'; });
    // The Flammèches come towards the track as the coaster gets near their stop.
    for (const f of this.flames) if (f.state === 'idle' && r.s > f.s - 18) { f.state = 'come'; f.t = 0; f.from = f.pos.clone(); }
  }
  // The coaster stops at a Flammèche: slow motion, it throws its fireball; the sight and the water cannon.
  _attack(st) {
    const r = this.ride, f = st.type === 'queen' ? this.queen : this.flames[st.k];
    r.stage = 'attack'; r.resumeT = 0;
    this.target = f;
    f.state = 'attack'; f.t = 0; f.pos.copy(f.spot);
    r.attacks++;
    // The very first Flammèche of the first ride throws at once (the gag shows a fireball does nothing bad).
    const scripted = !!this.firstThrow && r.attacks === 1;
    f.throwT = scripted ? 0.5 : st.type === 'queen' ? 2.2 : 1.4;
    this.scripted = scripted;
    this.reticle = null;
    this.onAttack?.(f, scripted);
  }
  _throw(f, fast = false) {
    const m = new THREE.Mesh(this.fireballGeo, this.ballMat);
    m.scale.setScalar(f.queen ? 1.7 : 1);
    m.userData.dynamic = true;
    const from = f.pos.clone().add(new THREE.Vector3(0, f.queen ? 1.2 : 0.4, 0));
    m.position.copy(from);
    this.root.add(m);
    const to = this._heroHead(), d = from.distanceTo(to);
    this.balls.push({ m, from, t: 0, dur: fast ? 0.7 : d / 2.3, fast, f, trail: 0 });
    this.onThrow?.(f);
  }
  _heroHead() { return this.s.player.position.clone().add(new THREE.Vector3(0, 1.45, 0)); }
  // After the word: the jet of water (golden when right first time) flies to the target.
  shoot(gold) {
    const f = this.target;
    if (!f || this.jet) return false;
    this.jet = { t: 0, gold, f, from: this.cart.localToWorld(this.cart.userData.nozzle.clone()) };
    this.jetMat.color.setHex(gold ? GOLD : 0x7ad8ff);
    this.jetM.visible = true;
    return true;
  }
  _puff(f) {
    f.state = 'puff'; f.t = 0; f.sneezed = false;
    f.mesh.visible = false;
    f.smoke.visible = true; f.smoke.position.copy(f.pos); f.smoke.scale.setScalar(f.queen ? 2.6 : 1);
    this.s.particleBurst(f.pos.clone(), '#ffffff', f.queen ? 30 : 16);
    this.s.particleBurst(f.pos.clone(), '#9ad8ff', f.queen ? 20 : 10);
  }
  tapAim(fx, fy) { if (!this.aiming) return; this.reticle = { x: fx, y: fy }; this.snapT = 0.8; }
  moveReticle(dx, dy) { this.reticle ??= { x: 0.5, y: 0.45 }; this.reticle.x = Math.max(0.04, Math.min(0.96, this.reticle.x + dx)); this.reticle.y = Math.max(0.06, Math.min(0.94, this.reticle.y + dy)); this.snapT = 0.6; }
  screenOf(pos) {
    const v = pos.clone().project(this.s.camera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, front: v.z < 1 };
  }
  seatDog(pet, t) {
    const c = this.cart, m = pet.mesh, { fwd, up } = this.pose ?? { fwd: new THREE.Vector3(0, 0, 1), up: UP };
    m.position.copy(c.position).addScaledVector(fwd, 0.42).addScaledVector(up, 0.55);
    m.quaternion.copy(c.quaternion);
    const P = m.userData.parts, fast = (this.ride?.v ?? 0) > 9 * this.speedK;
    if (P) { P.head.rotation.z = Math.sin(t * (fast ? 30 : 16)) * (fast ? 0.25 : 0.12); P.tail.rotation.y = Math.sin(t * 18) * 0.7; }
    pet.obj.worldPos.copy(m.position);
  }
  // The camera: behind the coaster; a fixed shot for the eruption; over the shoulder at a Flammèche.
  _camGoal(out, look) {
    const r = this.ride, { p, fwd } = this.pose, s = r.s;
    const h = new THREE.Vector3(fwd.x, 0, fwd.z);
    if (h.lengthSq() < 1e-4) h.copy(dirAt(this.path, s)).setY(0);
    h.normalize();
    const side = new THREE.Vector3(-h.z, 0, h.x);
    if (r.stage === 'go' && s > this.jumpS[0] - 6 && s < this.jumpS[1] + 3) { out.copy(this.eruptCam); look.copy(p).add(new THREE.Vector3(0, -1.5, 0)); return 'erupt'; }
    // A fireball in the face: the camera turns round to see the black face (the gag).
    if (this.sootShot > 0) { out.copy(p).addScaledVector(h, 2.9).addScaledVector(side, 1.4).add(new THREE.Vector3(0, 2.3, 0)); look.copy(this._heroHead()).add(new THREE.Vector3(0, -0.15, 0)); return 'soot'; }
    if (r.stage === 'attack' && this.target) {
      const q = this.target.queen;
      out.copy(p).addScaledVector(h, q ? -6.5 : -5.4).addScaledVector(side, q ? 1.8 : 1.4).add(new THREE.Vector3(0, q ? 4.2 : 3.3, 0));
      look.copy(p).lerp(this.target.pos, 0.75).add(new THREE.Vector3(0, 0.3, 0));
      return 'attack';
    }
    if (r.stage === 'end') { out.copy(p).addScaledVector(h, 4.5).addScaledVector(side, -2.6).add(new THREE.Vector3(0, 2.8, 0)); look.copy(p).add(new THREE.Vector3(0, 1.0, 0)); return 'stop'; }
    if (this.liftS && s > this.liftS[0] + 2 && s < this.liftS[1] + 2) {
      out.copy(p).add(side.clone().multiplyScalar(10)).addScaledVector(h, -6).add(new THREE.Vector3(0, 1.0, 0));
      look.copy(p).addScaledVector(h, 2);
      return 'lift';
    }
    // In the lava tunnel: low, close behind (the camera stays inside the rings).
    if (this.tunnelS && s > this.tunnelS[0] - 3 && s < this.tunnelS[1] + 1) { out.copy(this.tunnelCam); look.copy(p).add(new THREE.Vector3(0, 0.6, 0)); return 'tunnel'; }
    if (s < 6.5) out.copy(p).addScaledVector(h, -6.5).add(new THREE.Vector3(0, 3.6, 0));
    else out.copy(posAt(this.path, s - 6.5)).add(new THREE.Vector3(0, 3.6, 0));
    look.copy(p).addScaledVector(h, 7).add(new THREE.Vector3(0, 0.6, 0));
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
    if (shot !== this._shot && shot !== 'attack') { this._shot = shot; cam.position.copy(goal); this._look.copy(look); }
    else if (shot === 'erupt' || shot === 'tunnel') { cam.position.copy(goal); this._look.lerp(look, Math.min(1, dt * 10)); }
    else {
      this._shot = shot;
      const k = 1 - Math.pow(shot === 'attack' ? 0.02 : 0.003, dt);
      cam.position.lerp(goal, k);
      this._look.lerp(look, Math.min(1, k * 1.6));
    }
    cam.lookAt(this._look);
    if (this.s.shakeIntensity > 0.01) { cam.position.x += (Math.random() - 0.5) * this.s.shakeIntensity; cam.position.y += (Math.random() - 0.5) * this.s.shakeIntensity; this.s.shakeIntensity *= this.s.shakeDecay ?? 0.9; }
    this.s.camTarget.copy(this.cart.position);
    return true;
  }

  // ===== Every frame =====
  update(dt, elapsed) {
    this.t += dt;
    const wdt = dt * this.slow; // the Flammèches, the fireballs and the embers go into slow motion at an attack
    if (this.glowMat) this.glowMat.color.setScalar(0.88 + Math.sin(elapsed * 1.8) * 0.12);
    // Embers rise and come back down below.
    if (this.embers && wdt > 0) {
      const a = this.embers.geometry.attributes.position, arr = a.array;
      for (let i = 0; i < arr.length; i += 3) { arr[i + 1] += wdt * (1.2 + (i % 7) * 0.25); arr[i] += Math.sin(this.t + i) * wdt * 0.3; if (arr[i + 1] > FIRE_ORIGIN.y + 32) arr[i + 1] = FIRE_ORIGIN.y; }
      a.needsUpdate = true;
    }
    // The eruption: the column of lava shoots up, then sinks back.
    if (this.column.visible) {
      this.eruptT = (this.eruptT ?? 0) + dt;
      const k = this.eruptT;
      this.column.scale.set(1 + Math.sin(k * 20) * 0.06, Math.max(0.01, 18 * Math.min(1, k * 2.2) * (k > 2.6 ? Math.max(0, 1 - (k - 2.6) / 1.2) : 1)), 1 + Math.cos(k * 17) * 0.06);
      if (k < 2.4 && Math.floor(k * 8) !== Math.floor((k - dt) * 8)) this.s.particleBurst(this.geyser.clone().add(new THREE.Vector3(0, 3 + Math.random() * 10, 0)), Math.random() < 0.5 ? '#ff6a14' : '#ffc23a', 6);
      if (k > 3.8) this.column.visible = false;
    }
    // The Flammèches.
    for (const f of this.flames) {
      f.t += wdt;
      const m = f.mesh;
      if (f.state === 'idle' || f.state === 'show') {
        const a = f.t * 0.9 + (f.queen ? 0 : f.k * 1.3), R = f.queen ? 0.6 : 1.6;
        f.pos.set(f.home.x + Math.cos(a) * R, f.home.y + Math.sin(f.t * 1.7) * 0.4, f.home.z + Math.sin(a) * R);
        m.rotation.y = -a;
      } else if (f.state === 'come') {
        const k = Math.min(1, f.t / 1.4);
        f.pos.lerpVectors(f.from, f.spot, smooth(k)); f.pos.y += Math.sin(k * Math.PI) * 1.2;
        if (k >= 1) f.state = 'wait';
      } else if (f.state === 'wait') f.pos.set(f.spot.x, f.spot.y + Math.sin(f.t * 2.2) * 0.25, f.spot.z);
      else if (f.state === 'attack') {
        f.pos.set(f.spot.x + Math.sin(f.t * 1.3) * 0.35, f.spot.y + Math.sin(f.t * 2.2) * 0.25, f.spot.z);
        if (f.recoil > 0) { f.recoil -= wdt; f.pos.y += f.recoil * 1.2; m.rotation.z = Math.sin(f.recoil * 40) * 0.3; } else m.rotation.z = 0;
        // Throw a fireball when none is flying (slow, so one sees it coming).
        if (!this.balls.some((b) => b.f === f) && !this.jet && dt > 0) {
          f.throwT -= wdt;
          if (f.throwT <= 0) { f.throwT = f.queen ? 4.5 : 5.5; this._throw(f, this.scripted); }
        }
      } else if (f.state === 'puff') {
        const sm = f.smoke;
        sm.position.set(f.pos.x + Math.sin(f.t * 3) * 0.1, f.pos.y + f.t * 0.25, f.pos.z);
        sm.rotation.y = Math.sin(f.t * 1.5) * 0.3;
        // It sulks… and sneezes.
        if (!f.sneezed && f.t > 0.8) { f.sneezed = true; sm.scale.multiplyScalar(1.25); this.onSneeze?.(f); this.s.particleBurst(sm.position.clone(), '#bdb8b4', 8); }
        if (f.sneezed && f.t < 1.2) sm.scale.setScalar((f.queen ? 2.6 : 1) * (1 + (1.2 - f.t) * 0.6));
        if (f.t > 4.5) { const k = Math.max(0, 1 - (f.t - 4.5) / 0.8); sm.scale.setScalar((f.queen ? 2.6 : 1) * k); if (k <= 0) { sm.visible = false; f.state = 'gone'; } }
      }
      if (f.state !== 'puff' && f.state !== 'gone') {
        m.position.copy(f.pos);
        if (f.state !== 'idle' && f.state !== 'show') { const h = this.s.player.position; m.rotation.y = Math.atan2(h.x - f.pos.x, h.z - f.pos.z); }
        const sq = 1 + Math.sin(this.t * 9 + (f.queen ? 0 : f.k)) * 0.06;
        m.scale.set((f.queen ? 2.6 * (0.7 + 0.3 * f.hp / QUEEN_HP) : 1) / sq, (f.queen ? 2.6 * (0.7 + 0.3 * f.hp / QUEEN_HP) : 1) * sq, f.queen ? 2.6 * (0.7 + 0.3 * f.hp / QUEEN_HP) : 1);
        m.visible = f.state !== 'idle' || Math.abs(f.s - (this.ride?.s ?? 0)) < 60 || f.queen;
      }
    }
    // Fireballs: slow, spinning, a little trail; they follow the hero's head.
    for (const b of this.balls) {
      const bdt = b.fast ? dt : wdt;
      b.t += bdt;
      const k = Math.min(1, b.t / b.dur), to = this._heroHead();
      b.m.position.lerpVectors(b.from, to, k); b.m.position.y += Math.sin(k * Math.PI) * 1.2;
      b.m.rotation.x += bdt * 6; b.m.rotation.y += bdt * 4;
      b.trail -= bdt;
      if (b.trail <= 0 && dt > 0) { b.trail = 0.35; this.s.particleBurst(b.m.position.clone(), Math.random() < 0.5 ? '#ff8a2a' : '#ffc23a', 2); }
      if (k >= 1) { b.done = true; this._soot(true); this.sootShot = 2.6; this.s.particleBurst(to, '#3a3434', 18); this.onSoot?.(b.f, b.fast); if (b.fast) this.scripted = false; }
    }
    this.balls = this.balls.filter((b) => { if (b.done || b.gone) { this.root.remove(b.m); return false; } return true; });
    // The soot goes away by itself; the smoke puffs over the hair rise and come back.
    if (this.sootShot > 0) this.sootShot -= dt;
    if (this.sooty) {
      this.sootT -= dt;
      this.puffs.forEach((p, i) => { const k = (this.t * 0.8 + i * 0.33) % 1; p.position.y = 0.6 + k * 0.5; p.scale.setScalar(0.6 + k * 0.8); p.material.opacity = 0.85 * (1 - k); });
      if (this.sootT <= 0) this._soot(false);
    }
    // The jet of water: it grows from the nozzle to the target, puts out the fireball on its way, then fades.
    if (this.jet && dt > 0) {
      const j = this.jet, f = j.f;
      j.t += dt;
      j.from = this.cart.localToWorld(this.cart.userData.nozzle.clone());
      const to = f.pos.clone().add(new THREE.Vector3(0, f.queen ? 1.0 : 0.2, 0)), k = Math.min(1, j.t / 0.4), len = j.from.distanceTo(to) * k;
      this.jetM.position.copy(j.from); this.jetM.lookAt(to); this.jetM.scale.set(j.gold ? 1.5 : 1, j.gold ? 1.5 : 1, Math.max(0.01, len));
      this.jetMat.opacity = j.t < 0.6 ? 0.85 : Math.max(0, 0.85 - (j.t - 0.6) * 2.5);
      if (Math.floor(j.t * 20) % 2 === 0) this.s.particleBurst(j.from.clone().lerp(to, k * 0.9), j.gold ? '#ffe36a' : '#bfefff', 1);
      for (const b of this.balls) if (b.f === f) { b.gone = true; this.s.particleBurst(b.m.position.clone(), '#ffffff', 12); this.onSteam?.(); }
      if (j.t >= 0.4 && !j.hit) {
        j.hit = true;
        this.s.particleBurst(to, j.gold ? '#ffd34a' : '#7ad8ff', 16);
        if (f.queen && f.hp > 1) { f.hp--; f.recoil = 0.6; f.throwT = 3.5; this.onHit?.(f, j.gold, false); }
        else { f.hp = 0; this._puff(f); this.ride.out += f.queen ? 0 : 1; this.onHit?.(f, j.gold, true); this.ride.resumeT = f.queen ? 3.2 : 2.0; }
      }
      if (j.t > 1.0) { this.jet = null; this.jetM.visible = false; }
    }
  }

  dispose() {
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    this.ride = null;
    this._soot(false);
    if (this.sootM) disposeTree(this.sootM);
    const pl = this.s.player;
    pl.quaternion.identity(); pl.userData.armsUp = false;
    if (this.fov0) { this.s.camera.fov = this.fov0; this.s.camera.updateProjectionMatrix(); }
    disposeTree(this.root);
  }
}
