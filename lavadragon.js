// Le Dragon de lave (J27, v1.45.0): the biggest boss of the Empire, at the bottom of the Fire World (our own design: a
// big round red-brown dragon with an orange belly, glowing lava cracks, two cream horns, little wings, big nostrils
// and very sleepy eyes; nothing like any known dragon). Nothing here can hurt the hero: the fight is a spelling duel.
// Session 1 (LavaWorld part 5): three scales of courage along the lava river (a word each: the scale flies to the
// hero and circles round him), then on foot through the lair's door, on tiptoe (a word per step; the gag: a crunch,
// the dragon opens one eye… and goes back to sleep), phase 1: a word wakes him up, he roars… ATCHOUM! a huge cloud of
// smoke (a little soot cloud stays on the hero's head) and he flies off, deeper into the Fire World.
// Session 2 (part 6): the bucket of water, then the raft drifts onto the lava lake: the dragon lands on his island in
// front of his deep lair; phase 2 (2 words: the bucket's water), phase 3 (3 words: the word powers), each phase ends
// with an enormous ATCHOUM; he falls on his bottom and confesses he only had a toothache; a word and the bad tooth
// pops out (PLOP!); he gives his egg, which wobbles in the cottage (it will hatch at the party, J32).
// Merged vertex-coloured meshes: the dragon is 8 meshes, the egg's nest 2.
import * as THREE from 'three';
import { model } from './fauna.js';

const RD = 0x9a2a14, RD_D = 0x6e1a0c, RD_L = 0xb8402a, BELLY = 0xffb040, BELLY_D = 0xe08a20, HORN = 0xf0e0c0, WING = 0xd8501a, WING_D = 0x8a2a10, LAVA = 0xff7a1a, LAVA_Y = 0xffd04a;
const VC = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, ...o });
const VB = () => new THREE.MeshBasicMaterial({ vertexColors: true });

// A scale of courage: a shield-shaped scale, red and orange with a golden rim (it shines: basic material).
export function scaleGeo(s = 1) {
  const q = (w, h, d, c, x, y, z) => [w * s, h * s, d * s, c, x * s, y * s, z * s];
  return model([
    q(0.62, 0.5, 0.08, 0xffc83a, 0, 0.5, 0), q(0.5, 0.42, 0.1, 0xe8401a, 0, 0.5, 0), q(0.44, 0.16, 0.08, 0xffc83a, 0, 0.2, 0), q(0.34, 0.12, 0.1, 0xe8401a, 0, 0.21, 0),
    q(0.2, 0.1, 0.08, 0xffc83a, 0, 0.08, 0), q(0.14, 0.24, 0.12, 0xffe27a, 0, 0.52, 0), q(0.3, 0.06, 0.12, 0xffe27a, 0, 0.6, 0),
  ]);
}
// The dragon's egg: speckled red and orange, on a nest of straw (the cottage's trophy). Two meshes.
export function eggGeo(s = 1) {
  const g = new THREE.SphereGeometry(0.26 * s, 10, 8).toNonIndexed();
  g.scale(1, 1.3, 1);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), h = Math.sin(p.getX(i) * 31 + y * 17) * Math.cos(p.getZ(i) * 23);
    c.setHex(h > 0.55 ? LAVA_Y : y > 0.12 * s ? 0xd8402a : y > -0.1 * s ? 0xe8602a : 0xb8301a);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  g.translate(0, 0.33 * s, 0);
  return g;
}
export function buildEggNest() {
  const g = new THREE.Group();
  const nest = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; nest.push([0.2, 0.1, 0.12, k % 2 ? 0xd8b04a : 0xc89a3a, Math.cos(a) * 0.26, 0.06, Math.sin(a) * 0.26]); }
  nest.push([0.5, 0.06, 0.5, 0xb88a2a, 0, 0.03, 0]);
  const n = new THREE.Mesh(model(nest), VC({ roughness: 0.95 }));
  const egg = new THREE.Mesh(eggGeo(1), VC({ roughness: 0.5, emissive: 0x401006 }));
  egg.position.y = 0.04;
  g.add(n, egg);
  g.userData.egg = egg;
  g.traverse((o) => { o.userData.dynamic = true; o.castShadow = o.isMesh; });
  return g;
}

// The dragon. Local frame: he faces +z, his feet on y = 0. About 7 m long and 4.5 m high.
export class LavaDragon {
  constructor() {
    const m = VC({ emissive: 0x1a0402 });
    this.g = new THREE.Group();
    this.body = new THREE.Group(); // (lifted a little when he stands up)
    this.g.add(this.body);
    const B = [
      [2.6, 2.1, 3.6, RD, 0, 1.95, 0], [2.2, 0.4, 3.2, BELLY, 0, 0.95, 0.1], [2.0, 1.4, 0.3, BELLY, 0, 1.75, 1.75], [1.6, 0.4, 0.32, BELLY_D, 0, 1.35, 1.8],
      [2.2, 0.4, 3.0, RD_L, 0, 3.1, -0.1],
      // legs and claws
      [0.8, 1.2, 0.9, RD_D, -1.05, 0.6, 1.05], [0.8, 1.2, 0.9, RD_D, 1.05, 0.6, 1.05], [0.9, 1.3, 1.0, RD_D, -1.05, 0.65, -1.1], [0.9, 1.3, 1.0, RD_D, 1.05, 0.65, -1.1],
      [0.18, 0.14, 0.2, HORN, -1.3, 0.07, 1.55], [0.18, 0.14, 0.2, HORN, -1.05, 0.07, 1.58], [0.18, 0.14, 0.2, HORN, -0.8, 0.07, 1.55],
      [0.18, 0.14, 0.2, HORN, 1.3, 0.07, 1.55], [0.18, 0.14, 0.2, HORN, 1.05, 0.07, 1.58], [0.18, 0.14, 0.2, HORN, 0.8, 0.07, 1.55],
    ];
    for (let k = 0; k < 4; k++) B.push([0.36, 0.55, 0.42, 0x3a1410, 0, 3.45, 1.1 - k * 0.85]);
    this.body.add(new THREE.Mesh(model(B), m));
    // the lava cracks on his sides (they glow)
    const C = [];
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) C.push([0.04, 0.12, 0.7, k % 2 ? LAVA : LAVA_Y, sx * 1.31, 1.6 + (k % 3) * 0.4, -1.2 + k * 0.75]);
    C.push([1.2, 0.04, 0.1, LAVA_Y, 0, 3.31, -0.8], [0.9, 0.04, 0.1, LAVA, 0, 3.31, 0.5]);
    this.glow = new THREE.Mesh(model(C), VB());
    this.body.add(this.glow);
    // the tail (a pivot at the back), curled round when asleep
    this.tail = new THREE.Group(); this.tail.position.set(0, 1.5, -1.8); this.body.add(this.tail);
    this.tail.add(new THREE.Mesh(model([[1.2, 1.0, 1.4, RD, 0, 0, -0.6], [0.9, 0.8, 1.3, RD, 0, -0.2, -1.8], [0.6, 0.6, 1.2, RD_L, 0, -0.4, -2.9], [0.4, 0.4, 1.0, RD, 0, -0.55, -3.9], [0.9, 0.16, 0.8, LAVA_Y, 0, -0.55, -4.6], [0.3, 0.3, 0.3, 0x3a1410, 0, 0.55, -0.6], [0.26, 0.26, 0.26, 0x3a1410, 0, 0.3, -1.8]]), m));
    // the wings (pivots at the shoulders): folded when asleep, spread when he flies
    this.wings = [-1, 1].map((sx) => {
      const p = new THREE.Group(); p.position.set(sx * 1.2, 2.9, 0.5); this.body.add(p);
      p.add(new THREE.Mesh(model([[2.4, 0.18, 0.2, WING_D, sx * 1.2, 0, 0.5], [0.16, 0.16, 1.6, WING_D, sx * 2.35, 0, -0.2], [2.3, 0.06, 1.7, WING, sx * 1.2, -0.02, -0.35], [1.2, 0.06, 0.6, WING, sx * 1.8, -0.02, -1.4], [0.2, 0.2, 0.3, HORN, sx * 2.4, 0, 0.7]]), m));
      p.userData.sx = sx;
      return p;
    });
    // the neck and the head (a pivot at the front, at the top of the chest)
    this.neck = new THREE.Group(); this.neck.position.set(0, 2.5, 1.6); this.body.add(this.neck);
    this.head = new THREE.Group(); this.head.position.set(0, 0.6, 0.9); this.neck.add(this.head);
    this.neck.add(new THREE.Mesh(model([[1.2, 1.2, 1.4, RD, 0, 0.25, 0.4], [1.0, 0.9, 0.2, BELLY, 0, 0.1, 1.05]]), m));
    const H = [
      [1.9, 1.4, 1.7, RD, 0, 0.3, 0.4], [1.5, 0.9, 1.2, RD_L, 0, 0.0, 1.6], [1.3, 0.3, 1.1, BELLY, 0, -0.45, 1.5],
      [0.34, 0.22, 0.06, 0x1a0604, -0.36, 0.2, 2.22], [0.34, 0.22, 0.06, 0x1a0604, 0.36, 0.2, 2.22],
      [0.26, 0.8, 0.26, HORN, -0.6, 1.25, 0.0], [0.26, 0.8, 0.26, HORN, 0.6, 1.25, 0.0], [0.18, 0.4, 0.18, HORN, -0.68, 1.75, -0.12], [0.18, 0.4, 0.18, HORN, 0.68, 1.75, -0.12],
      [0.5, 0.3, 0.08, 0x1a0604, 0, -0.32, 2.17],
      [0.14, 0.18, 0.1, 0xffffff, -0.45, -0.25, 2.12], [0.14, 0.18, 0.1, 0xffffff, -0.15, -0.25, 2.14], [0.14, 0.18, 0.1, 0xffffff, 0.15, -0.25, 2.14],
      // the eyes (white, a big black pupil, a spark)
      [0.42, 0.4, 0.1, 0xffffff, -0.55, 0.62, 1.24], [0.42, 0.4, 0.1, 0xffffff, 0.55, 0.62, 1.24], [0.2, 0.26, 0.06, 0x111111, -0.5, 0.6, 1.3], [0.2, 0.26, 0.06, 0x111111, 0.5, 0.6, 1.3], [0.07, 0.07, 0.04, 0xffffff, -0.45, 0.68, 1.34], [0.07, 0.07, 0.04, 0xffffff, 0.55, 0.68, 1.34],
      // little ears
      [0.4, 0.4, 0.12, RD_D, -1.0, 0.6, 0.1], [0.4, 0.4, 0.12, RD_D, 1.0, 0.6, 0.1],
    ];
    this.head.add(new THREE.Mesh(model(H), m));
    // the eyelids (a pivot above each eye: scaled down = open)
    this.lids = new THREE.Mesh(model([[0.48, 0.46, 0.1, RD_D, -0.55, -0.23, 0], [0.48, 0.46, 0.1, RD_D, 0.55, -0.23, 0]]), m);
    this.lids.position.set(0, 0.85, 1.32); this.head.add(this.lids);
    // the bad tooth (a little grey one, at the right): it pops out at the end
    this.tooth = new THREE.Mesh(model([[0.18, 0.24, 0.12, 0xd8d0c0, 0, 0, 0], [0.08, 0.08, 0.02, 0x5a4a3a, 0.02, 0.04, 0.06]]), m);
    this.tooth.position.set(0.45, -0.27, 2.13); this.head.add(this.tooth);
    // the nostrils (where the smoke comes out) and a marker for the eyes
    this.nose = new THREE.Object3D(); this.nose.position.set(0, 0.25, 2.3); this.head.add(this.nose);
    this.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    this.mode = 'sleep'; this.k = 0; this.t = 0; this.lid = 1; this.lidGoal = 1; this.fly = null; this.y0 = 0;
    this.pose(0);
  }
  play(mode) { this.mode = mode; this.k = 0; }
  // Flying from where he is to `to` (a Vector3) in `dur` seconds, with a climb of `h` metres; done() at the end.
  flyTo(to, dur, h = 6, done = null) { this.fly = { from: this.g.position.clone(), to: to.clone(), dur, h, k: 0, done }; this.mode = 'fly'; this.k = 0; }
  nosePos(out = new THREE.Vector3()) { return this.nose.getWorldPosition(out); }
  headPos(out = new THREE.Vector3()) { return this.head.getWorldPosition(out); }
  // The pose for the current mode (head, neck, wings, tail, eyelids).
  pose(dt) {
    const t = this.t, k = this.k;
    let neckX = 0, headX = 0, headY = 0, headZ = 0, wing = 1.15, tailY = 0, bodyY = 0, bodyX = 0, breathe = 1 + Math.sin(t * 1.6) * 0.02, lid = 0;
    if (this.mode === 'sleep') { neckX = 0.75; headX = -0.25; tailY = 0.9; lid = 1; breathe = 1 + Math.sin(t * 1.1) * 0.04; }
    else if (this.mode === 'peek') { neckX = 0.7; headX = -0.25; tailY = 0.9; lid = k < 0.3 ? 1 : k < 2.2 ? 0.45 : 1; headY = k > 0.4 && k < 2.2 ? Math.sin(k * 3) * 0.12 : 0; if (k > 2.6) this.play('sleep'); }
    else if (this.mode === 'wake') { const u = Math.min(1, k / 1.2); neckX = 0.75 * (1 - u) - 0.25 * u; headX = -0.25 * (1 - u); lid = 1 - u; wing = 1.15 - u * 0.9; tailY = 0.9 * (1 - u); bodyY = u * 0.25; headZ = Math.sin(k * 5) * 0.06 * u; }
    else if (this.mode === 'sneeze') {
      // ah… ah… (the head goes back) ATCHOUM! (the head shoots forward)
      const a = Math.min(1, k / 1.1), b = k > 1.1 ? Math.min(1, (k - 1.1) / 0.18) : 0, c = k > 1.6 ? Math.min(1, (k - 1.6) / 0.8) : 0;
      neckX = -0.25 - a * 0.45 + b * 0.95 - c * 0.25; headX = -a * 0.25 + b * 0.5 - c * 0.25; lid = a > 0.4 ? 0.8 : 0; wing = 0.25 + b * 0.4 - c * 0.4; bodyY = 0.25; bodyX = b * 0.08 * (1 - c);
    }
    else if (this.mode === 'hit') { neckX = -0.35; headX = 0.2; headZ = Math.sin(k * 30) * 0.15 * Math.max(0, 1 - k); lid = k < 0.6 ? 0.85 : 0; wing = 0.55; bodyY = 0.25; if (k > 1.2) this.play('awake'); }
    else if (this.mode === 'awake') { neckX = -0.25 + Math.sin(t * 1.4) * 0.05; headY = Math.sin(t * 0.8) * 0.15; wing = 0.55 + Math.sin(t * 2) * 0.1; bodyY = 0.25; lid = Math.sin(t * 0.9) > 0.95 ? 1 : 0; }
    else if (this.mode === 'fly') { neckX = -0.1; wing = 0.2 + Math.sin(t * 9) * 0.55; bodyY = 0.25; tailY = Math.sin(t * 3) * 0.3; }
    else if (this.mode === 'sit') {
      // knocked out: on his bottom, dizzy, his head wobbling, a paw on his cheek
      const u = Math.min(1, k / 0.6); bodyX = -0.42 * u; bodyY = -0.1 * u; neckX = 0.1 + Math.sin(t * 2) * 0.08; headY = Math.sin(t * 2.4) * 0.2; headZ = Math.sin(t * 2) * 0.15; lid = 0.5; wing = 1.0;
    }
    else if (this.mode === 'happy') { const u = Math.min(1, k / 0.5); bodyX = -0.42 * (1 - u); neckX = -0.3; headY = Math.sin(t * 6) * 0.25; wing = 0.3 + Math.abs(Math.sin(t * 5)) * 0.5; bodyY = 0.25 + Math.abs(Math.sin(t * 5)) * 0.35 * u; tailY = Math.sin(t * 8) * 0.5; lid = 0; }
    this.lid += (lid - this.lid) * Math.min(1, dt * 8 + (dt === 0 ? 1 : 0));
    this.lids.scale.y = Math.max(0.04, this.lid);
    this.neck.rotation.set(neckX, headY * 0.5, 0);
    this.head.rotation.set(headX, headY, headZ);
    for (const w of this.wings) w.rotation.set(0, 0, w.userData.sx * -wing);
    this.tail.rotation.set(0, tailY, 0);
    this.body.position.y = bodyY;
    this.body.rotation.x = bodyX;
    this.body.scale.set(breathe, breathe, 1);
  }
  update(dt) {
    this.t += dt; this.k += dt;
    if (this.fly) {
      const f = this.fly;
      f.k += dt;
      const u = Math.min(1, f.k / f.dur), e = u * u * (3 - 2 * u);
      const p = this.g.position.lerpVectors(f.from, f.to, e);
      p.y += Math.sin(u * Math.PI) * f.h;
      const dx = f.to.x - f.from.x, dz = f.to.z - f.from.z;
      if (Math.hypot(dx, dz) > 0.5) this.g.rotation.y = Math.atan2(dx, dz);
      if (u >= 1) { this.fly = null; this.mode = 'awake'; f.done?.(); }
    }
    this.pose(dt);
  }
}

export const LDX = {
  fr: {
    name: 'Le Dragon de lave',
    meet: 'Lingot est revenu ! Il tremble de partout… Touche-le !',
    wow: 'ATCHOUM ! Un énorme éternuement sort du portail ! Lingot est tout noir de suie !',
    cough: 'Keuf, keuf ! C’est le Dragon de lave ! Il s’est réveillé et il éternue partout ! Pour l’approcher, il faut du courage : trouve trois écailles de courage. Suis-moi dans le portail !',
    arriveFirst: 'Le Dragon de lave dort au fond du Monde de feu. Pour l’approcher, trouve trois écailles de courage sur les rives !',
    arrive: 'En route vers le Dragon de lave ! Trouve les trois écailles de courage.',
    scale: ['Une écaille de courage, sur un rocher !', 'Une écaille de courage, tout en haut d’un champignon géant !', 'Un cube de magma joue au ballon avec une écaille de courage !'],
    scaleTitle: 'L’écaille de courage', scaleInstr: 'Épelle ce mot pour attraper l’écaille de courage !', scaleLead: 'Attrape l’écaille de courage ! Écoute : ',
    scaleGot: (k, n) => `Hop ! L’écaille de courage vole jusqu’à toi et tourne autour de toi ! ${k} sur ${n} !`,
    brave: 'Trois écailles de courage ! Tu brilles de courage. Maintenant, allons voir le dragon…',
    quay5: 'Le quai ! Lingot t’attend dans la forteresse, devant la porte du repaire.',
    court5: 'Lingot chuchote : « Chut… Le dragon dort derrière cette porte. Avance sur la pointe des pieds ! »',
    tiptoe: 'Chut… Le dragon dort. Un pas sur la pointe des pieds…',
    tiptoeTitle: 'Sur la pointe des pieds', tiptoeInstr: 'Épelle ce mot pour avancer sans bruit !', tiptoeLead: 'Chut… Un pas sans bruit ! Écoute : ',
    step: (k, n) => `Un pas tout doux… ${k} sur ${n}. Ronnnfl… Il dort toujours !`,
    crunch: (n) => `Crac ! ${n} a marché sur un vieil os… Le dragon ouvre un œil… Ouf ! Il se rendort.`,
    crunchNoDog: 'Crac ! Un caillou a roulé… Le dragon ouvre un œil… Ouf ! Il se rendort.',
    giant: 'Le voilà, le Dragon de lave ! Il est immense ! Ronnnfl… pschhh…',
    wake: 'Avec tout ton courage, réveille le dragon !',
    wakeTitle: 'Réveille le Dragon de lave !', wakeInstr: 'Épelle ce mot pour réveiller le dragon !', wakeLead: 'Courage ! Réveille le dragon ! Écoute : ',
    wakeCall: 'Ohé, Dragon de lave ! Réveille-toi !',
    woke: 'Le Dragon de lave se réveille ! GRRRAOU… Ah… ah… ah…',
    atchoum: 'ATCHOUM !',
    soot: 'Le dragon t’a éternué dessus ! Tu as un petit nuage de suie sur la tête !',
    fled: 'Le dragon a eu peur de ton courage : il s’est envolé dans son repaire profond, au milieu du lac de lave !',
    home: 'Le portail du retour !',
    done1: 'Bravo ! Tu as réveillé le Dragon de lave ! À ton prochain retour, va le chercher dans son repaire profond !',
    partTwo: 'Le Dragon de lave s’est caché dans son repaire profond, au milieu du lac de lave ! Va au portail de feu !',
    arrive6: 'Le Dragon de lave t’attend dans son repaire profond ! Remplis d’abord ton seau d’eau.',
    flyOver: 'Regarde, là-haut ! Le Dragon de lave vole au-dessus de toi ! Il se pose sur son île, au milieu du lac de lave.',
    lake: 'Le repaire profond du Dragon de lave ! C’est le combat ! Cinq mots, ton seau d’eau et tes pouvoirs !',
    hitTitle: (k, n) => `Le Dragon de lave · ${k}/${n}`, hitInstr: 'Chaque mot bien écrit est un coup !',
    hit2Lead: 'Lance l’eau de ton seau ! Écoute : ', hit3Lead: 'Lance tes pouvoirs ! Écoute : ',
    splash: 'Splash ! L’eau de ton seau touche le dragon ! Pschhh !',
    zap: 'Zing ! Tes pouvoirs étincellent sur le dragon !',
    phase2: 'Phase 2 ! Arrose le dragon avec ton seau d’eau !',
    phase3: 'Phase 3 ! Maintenant, tes pouvoirs des mots !',
    win: 'Victoire ! Le Dragon de lave tombe sur les fesses ! Tu es le plus grand héros de l’Empire !',
    teeth: 'Le dragon pleure : « Ouille, ouille… Je ne voulais faire peur à personne. J’ai juste très mal aux dents ! »',
    tooth: 'Aide le dragon : enlève sa dent qui fait mal !',
    toothTitle: 'La dent du dragon', toothInstr: 'Épelle ce mot pour enlever la dent qui fait mal !', toothLead: 'Enlève la dent qui fait mal ! Écoute : ',
    pull: 'Tu attrapes la dent… et tu tires très fort !',
    plop: 'PLOP ! La dent saute de sa bouche ! Le dragon sourit : « Ça ne fait plus mal ! Merci ! »',
    egg: 'Le dragon te confie son œuf : « Garde-le au chaud. Il éclora à la grande fête ! »',
    done2: 'Bravo ! Tu as vaincu le Dragon de lave, et c’est ton ami maintenant ! Son œuf bouge dans ta chaumière, dans ton lit !',
    eggLook: 'L’œuf du Dragon de lave ! Il est tout chaud… et il bouge ! Il éclora à la grande fête.',
    again: 'Le Dragon de lave t’attend pour une revanche, dans son repaire profond !',
    hen: 'Cot cot ! Cocotte était cachée derrière le dragon endormi… Elle n’a même pas peur !',
    notYet: 'touche Lingot, à côté du portail de feu !',
    notYetMarket: 'finis d’abord le marché des Groins d’or, dans le Monde de feu : Lingot reviendra ensuite !',
    lines1: (s, S, p, P, w) => `🛡️ Écailles de courage : ${s}/${S} · 🤫 pas de loup : ${p}/${P} · 🐉 dragon réveillé : ${w ? '✓' : '…'}`,
    lines2: (h, H, t) => `⚔️ Combat dans le repaire profond : ${h}/${H} coups · 🦷 dent enlevée : ${t ? '✓' : '…'}`,
    eggLine: '🥚 L’œuf du Dragon de lave bouge dans ton lit, dans la chaumière ✓',
    friendLine: '🐉 Le Dragon de lave est ton ami ✓',
  },
  en: {
    name: 'The Lava Dragon',
    meet: 'Lingot is back! He is shaking all over… Touch him!',
    wow: 'ACHOO! A huge sneeze blows out of the portal! Lingot is all black with soot!',
    cough: 'Cough, cough! It is the Lava Dragon! He woke up and he is sneezing everywhere! To get close to him, you need courage: find three scales of courage. Follow me into the portal!',
    arriveFirst: 'The Lava Dragon is sleeping at the bottom of the Fire World. To get close to him, find three scales of courage on the banks!',
    arrive: 'Off to see the Lava Dragon! Find the three scales of courage.',
    scale: ['A scale of courage, on a rock!', 'A scale of courage, at the very top of a giant mushroom!', 'A magma cube is playing ball with a scale of courage!'],
    scaleTitle: 'The scale of courage', scaleInstr: 'Spell this word to catch the scale of courage!', scaleLead: 'Catch the scale of courage! Listen: ',
    scaleGot: (k, n) => `Ta-da! The scale of courage flies to you and spins around you! ${k} of ${n}!`,
    brave: 'Three scales of courage! You are shining with courage. Now, let’s go and see the dragon…',
    quay5: 'The dock! Lingot is waiting for you in the fortress, in front of the lair’s door.',
    court5: 'Lingot whispers: “Shh… The dragon is sleeping behind this door. Walk on tiptoe!”',
    tiptoe: 'Shh… The dragon is sleeping. One step on tiptoe…',
    tiptoeTitle: 'On tiptoe', tiptoeInstr: 'Spell this word to move without a sound!', tiptoeLead: 'Shh… A silent step! Listen: ',
    step: (k, n) => `A soft little step… ${k} of ${n}. Snorrre… He is still asleep!`,
    crunch: (n) => `Crunch! ${n} stepped on an old bone… The dragon opens one eye… Phew! He goes back to sleep.`,
    crunchNoDog: 'Crunch! A pebble rolled… The dragon opens one eye… Phew! He goes back to sleep.',
    giant: 'There he is, the Lava Dragon! He is huge! Snorrre… pssshh…',
    wake: 'With all your courage, wake up the dragon!',
    wakeTitle: 'Wake up the Lava Dragon!', wakeInstr: 'Spell this word to wake up the dragon!', wakeLead: 'Be brave! Wake up the dragon! Listen: ',
    wakeCall: 'Hey, Lava Dragon! Wake up!',
    woke: 'The Lava Dragon wakes up! GRRROAR… Ah… ah… ah…',
    atchoum: 'ACHOO!',
    soot: 'The dragon sneezed on you! You have a little cloud of soot on your head!',
    fled: 'The dragon got scared of your courage: he flew off to his deep lair, in the middle of the lava lake!',
    home: 'The portal home!',
    done1: 'Great job! You woke up the Lava Dragon! Next time, go and find him in his deep lair!',
    partTwo: 'The Lava Dragon is hiding in his deep lair, in the middle of the lava lake! Go to the fire portal!',
    arrive6: 'The Lava Dragon is waiting for you in his deep lair! First, fill your bucket of water.',
    flyOver: 'Look, up there! The Lava Dragon is flying over you! He is landing on his island, in the middle of the lava lake.',
    lake: 'The deep lair of the Lava Dragon! Time to fight! Five words, your bucket of water and your powers!',
    hitTitle: (k, n) => `The Lava Dragon · ${k}/${n}`, hitInstr: 'Each word you spell right is a hit!',
    hit2Lead: 'Throw the water from your bucket! Listen: ', hit3Lead: 'Throw your powers! Listen: ',
    splash: 'Splash! The water from your bucket hits the dragon! Pssshh!',
    zap: 'Zing! Your powers sparkle on the dragon!',
    phase2: 'Phase 2! Splash the dragon with your bucket of water!',
    phase3: 'Phase 3! Now, your word powers!',
    win: 'Victory! The Lava Dragon falls on his bottom! You are the greatest hero of the Empire!',
    teeth: 'The dragon is crying: “Ouch, ouch… I did not want to scare anyone. I just have a really bad toothache!”',
    tooth: 'Help the dragon: pull out his sore tooth!',
    toothTitle: 'The dragon’s tooth', toothInstr: 'Spell this word to pull out the sore tooth!', toothLead: 'Pull out the sore tooth! Listen: ',
    pull: 'You grab the tooth… and you pull really hard!',
    plop: 'POP! The tooth jumps out of his mouth! The dragon smiles: “It does not hurt anymore! Thank you!”',
    egg: 'The dragon gives you his egg: “Keep it warm. It will hatch at the big party!”',
    done2: 'Great job! You beat the Lava Dragon, and now he is your friend! His egg is wobbling in your cottage, in your bed!',
    eggLook: 'The Lava Dragon’s egg! It is all warm… and it moves! It will hatch at the big party.',
    again: 'The Lava Dragon is waiting for a rematch, in his deep lair!',
    hen: 'Cluck cluck! Cocotte was hiding behind the sleeping dragon… She is not even scared!',
    notYet: 'touch Lingot, next to the fire portal!',
    notYetMarket: 'first finish the market of the Groins d’or, in the Fire World: then Lingot will come back!',
    lines1: (s, S, p, P, w) => `🛡️ Scales of courage: ${s}/${S} · 🤫 tiptoe steps: ${p}/${P} · 🐉 dragon woken up: ${w ? '✓' : '…'}`,
    lines2: (h, H, t) => `⚔️ Fight in the deep lair: ${h}/${H} hits · 🦷 tooth pulled out: ${t ? '✓' : '…'}`,
    eggLine: '🥚 The Lava Dragon’s egg is wobbling in your bed, in the cottage ✓',
    friendLine: '🐉 The Lava Dragon is your friend ✓',
  },
};
