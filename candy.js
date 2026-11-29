// Le pays des bonbons (J11, v1.29.0, the parent's world for the mini-phrases). In front of the tavern, a
// giant candy box closed by a mini-phrase. Inside, a world of its own (worlds.js): chocolate ground with
// pink icing, lollipop trees, gumdrop houses, ice-cream towers, a chocolate river, and the marshmallow
// roller coaster. It rides on its own (like the mine cart) and stops at 3 stations: a mini-phrase at
// each to ride on. At the end, the chocolate fountain (the candy-cane crown, the first time) and the
// plaza where one walks: marshmallow trampolines, and in part 2 Pain-Pain the gingerbread man, who lost
// his 3 gumdrop buttons (a mini-phrase each). Part 2 also gives the coaster its loop. Spelling only.
import * as THREE from 'three';
import { box, beam, merge, MAT, colorize, samplePath, posAt, dirAt } from './mine.js';
import { disposeTree } from './worlds.js';

export const CANDY_BOX = { x: -9, z: 21 }; // in front of the tavern
export const CANDY_ORIGIN = new THREE.Vector3(-900, 0, 900);
export const STATIONS = 3, BUTTONS = 3;
const R_WALK = 40, R_EDGE = 50, PLAZA = 10;
const UP = new THREE.Vector3(0, 1, 0);
const PINK = 0xf78ac0, WHITE = 0xfff6fa, RED = 0xe8304a, CHOC = 0x6a3a1e, CHOC_L = 0x8a5230, MINT = 0x8af0c8, YEL = 0xffd84a, BLUE = 0x7ac8ff, PURP = 0xc08aff;

export const CX = {
  fr: {
    name: 'Le pays des bonbons', box: '🍭 Bonbons', exit: '🍬 Rentrer', pain: '🍪 Pain-Pain',
    boxTitle: 'La boîte à bonbons', boxInstr: 'Écris cette petite phrase pour ouvrir la boîte !',
    boxLead: 'Une boîte à bonbons géante ! Elle s’ouvre avec une petite phrase. Écoute : ', boxLeadShort: 'Écoute la phrase : ',
    // (A word instead of a sentence: none at 5, one sentence every 10 words, learnt words only.)
    boxInstrWord: 'Écris ce mot pour ouvrir la boîte !',
    boxLeadWord: 'Une boîte à bonbons géante ! Elle s’ouvre avec un mot magique. Écoute : ', boxLeadShortWord: 'Écoute le mot : ',
    boxOpen: 'Pop ! La boîte s’ouvre ! Des bonbons partout ! Saute dedans !',
    loading: 'On saute dans la boîte à bonbons…', loadingBack: 'Retour au village…',
    arriveFirst: 'Bienvenue au pays des bonbons ! Monte dans le grand huit en guimauve : à chaque gare, ton ticket s’écrit pour repartir !',
    arrive: 'Le grand huit en guimauve t’attend ! En voiture !',
    arriveLoop: 'Le grand huit a un looping maintenant ! Accroche-toi bien !',
    stationTitle: 'La gare du grand huit', stationInstr: 'Écris la petite phrase : c’est ton ticket pour repartir !',
    stationLead: 'Une gare ! Ton ticket, c’est une petite phrase. Écoute : ', stationLeadShort: 'Une gare ! Écoute : ',
    stationInstrWord: 'Écris le mot : c’est ton ticket pour repartir !', stationLeadWord: 'Une gare ! Ton ticket, c’est un mot. Écoute : ',
    stationGo: ['Ticket validé ! En voiture !', 'Bravo ! Le grand huit repart !', 'Ding ding ! On repart !'],
    drop: 'Wiiiii ! Ça descend !', tunnel: 'Le tunnel de réglisse !', river: 'La rivière de chocolat !',
    dogLick: 'Slurp ! Ton chien lèche une sucette… sa langue est toute rose !',
    loop: 'Waouh ! Le looping ! La tête en bas !',
    fountain: 'La fontaine de chocolat ! Descends du grand huit et promène-toi !',
    crown: 'Voici ta couronne en sucre d’orge ! Tu es le roi des bonbons !',
    crownSay: 'Voici ta couronne en sucre d’orge ! À ton prochain retour, le grand huit aura un looping… et quelqu’un aura besoin de toi !',
    walk: 'Saute sur les guimauves : boing !', bounce: 'Boing !',
    painRun: 'Attrape-moi si tu peux ! Attrape-moi si… Aïe ! J’ai glissé sur un caramel !',
    painHelp: 'Je suis Pain-Pain, le bonhomme de pain d’épices ! Mes trois boutons en bonbon sont tombés. Ils brillent dans le pays des bonbons. Tu m’aides ?',
    painWait: (n) => `Il me manque encore ${n} bouton${n > 1 ? 's' : ''} ! Ils brillent quelque part.`,
    painThanks: 'Merci ! Voici un sac de bonbons pour ton chien ! Il remue la queue !',
    painHappy: ['Miam ! Tu es mon meilleur ami !', 'Hi hi ! Tu veux faire la course ?', 'Attention aux caramels !'],
    buttonTitle: 'Un bouton de Pain-Pain !', buttonInstr: 'Écris la petite phrase pour rendre le bouton à Pain-Pain !', buttonInstrWord: 'Écris le mot pour rendre le bouton à Pain-Pain !',
    buttonGot: (k, n) => `Le bouton retourne sur le ventre de Pain-Pain ! Bouton ${k} sur ${n}.`,
    partTwo: 'Au pays des bonbons, le grand huit a un looping ! Et Pain-Pain le bonhomme de pain d’épices a besoin de toi. Suis la flèche !',
    later: 'La boîte à bonbons t’attend devant la taverne !',
    notYet: 'va devant la taverne : la boîte à bonbons t’attend !',
    lines1: (r, c) => `🎢 Tours de grand huit : ${r} · ${c ? 'couronne en sucre d’orge ✓' : 'couronne : pas encore'}`,
    lines2: (l, b, n) => `🍪 Loopings : ${l} · boutons de Pain-Pain : ${b}/${n}`,
  },
  en: {
    name: 'Candy land', box: '🍭 Candy', exit: '🍬 Go home', pain: '🍪 Pain-Pain',
    boxTitle: 'The candy box', boxInstr: 'Write this little sentence to open the box!',
    boxLead: 'A giant candy box! It opens with a little sentence. Listen: ', boxLeadShort: 'Listen to the sentence: ',
    boxInstrWord: 'Write this word to open the box!',
    boxLeadWord: 'A giant candy box! It opens with a magic word. Listen: ', boxLeadShortWord: 'Listen to the word: ',
    boxOpen: 'Pop! The box opens! Candy everywhere! Jump in!',
    loading: 'Jumping into the candy box…', loadingBack: 'Back to the village…',
    arriveFirst: 'Welcome to candy land! Get on the marshmallow roller coaster: at each station, write your ticket to ride on!',
    arrive: 'The marshmallow roller coaster is waiting! All aboard!',
    arriveLoop: 'The roller coaster has a loop now! Hold on tight!',
    stationTitle: 'The roller coaster station', stationInstr: 'Write the little sentence: it is your ticket to ride on!',
    stationLead: 'A station! Your ticket is a little sentence. Listen: ', stationLeadShort: 'A station! Listen: ',
    stationInstrWord: 'Write the word: it is your ticket to ride on!', stationLeadWord: 'A station! Your ticket is a word. Listen: ',
    stationGo: ['Ticket checked! All aboard!', 'Great! Off we go again!', 'Ding ding! Off we go!'],
    drop: 'Wheeee! Down we go!', tunnel: 'The liquorice tunnel!', river: 'The chocolate river!',
    dogLick: 'Slurp! Your dog licks a lollipop… his tongue is all pink!',
    loop: 'Wow! The loop! Upside down!',
    fountain: 'The chocolate fountain! Get off the roller coaster and have a walk!',
    crown: 'Here is your candy-cane crown! You are the king of candy!',
    crownSay: 'Here is your candy-cane crown! Next time you come back, the roller coaster will have a loop… and someone will need you!',
    walk: 'Jump on the marshmallows: boing!', bounce: 'Boing!',
    painRun: 'Catch me if you can! Catch me if… Ouch! I slipped on a caramel!',
    painHelp: 'I am Pain-Pain, the gingerbread man! My three gumdrop buttons fell off. They shine somewhere in candy land. Will you help me?',
    painWait: (n) => `I still need ${n} button${n > 1 ? 's' : ''}! They shine somewhere.`,
    painThanks: 'Thank you! Here is a bag of treats for your dog! He wags his tail!',
    painHappy: ['Yum! You are my best friend!', 'Hee hee! Shall we race?', 'Watch out for the caramels!'],
    buttonTitle: 'A button for Pain-Pain!', buttonInstr: 'Write the little sentence to give the button back to Pain-Pain!', buttonInstrWord: 'Write the word to give the button back to Pain-Pain!',
    buttonGot: (k, n) => `The button goes back on Pain-Pain’s tummy! Button ${k} of ${n}.`,
    partTwo: 'In candy land, the roller coaster has a loop! And Pain-Pain the gingerbread man needs you. Follow the arrow!',
    later: 'The candy box is waiting in front of the tavern!',
    notYet: 'go to the tavern: the candy box is waiting for you!',
    lines1: (r, c) => `🎢 Roller coaster rides: ${r} · ${c ? 'candy-cane crown ✓' : 'crown: not yet'}`,
    lines2: (l, b, n) => `🍪 Loops: ${l} · Pain-Pain’s buttons: ${b}/${n}`,
  },
};

const cylG = (rt, rb, h, c, seg = 10) => colorize(new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(), c);
const sphG = (r, c, w = 10, h = 7) => colorize(new THREE.SphereGeometry(r, w, h).toNonIndexed(), c);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// ===== The candy box in front of the tavern =====
export function buildCandyBox() {
  const g = new THREE.Group();
  const geos = [];
  // A striped box (pink and white), a gold heart padlock.
  for (let i = 0; i < 6; i++) geos.push(box(0.3, 1.3, 1.82, i % 2 ? WHITE : PINK, -0.75 + i * 0.3, 0.65, 0));
  geos.push(box(1.84, 0.08, 1.84, 0xd8689a, 0, 0.04, 0));
  const body = new THREE.Mesh(merge(geos), MAT({ roughness: 0.5 }));
  body.castShadow = true;
  g.add(body);
  const lid = new THREE.Group();
  lid.position.set(0, 1.3, -0.92);
  lid.add(new THREE.Mesh(merge([box(1.96, 0.22, 1.96, PINK, 0, 0.11, 0.92), box(0.3, 0.24, 1.98, WHITE, 0, 0.12, 0.92), box(1.98, 0.24, 0.3, WHITE, 0, 0.12, 0.92),
    box(0.5, 0.3, 0.3, YEL, -0.3, 0.38, 0.92, 0, 0, 0.5), box(0.5, 0.3, 0.3, YEL, 0.3, 0.38, 0.92, 0, 0, -0.5), box(0.22, 0.22, 0.22, 0xffb02a, 0, 0.36, 0.92)]), MAT({ roughness: 0.5 })));
  g.add(lid);
  const lock = new THREE.Mesh(merge([box(0.34, 0.3, 0.1, 0xffc63a, 0, 0, 0), box(0.06, 0.16, 0.06, 0xffc63a, -0.1, 0.2, 0), box(0.06, 0.16, 0.06, 0xffc63a, 0.1, 0.2, 0), box(0.26, 0.06, 0.06, 0xffc63a, 0, 0.29, 0)]), new THREE.MeshStandardMaterial({ color: 0xffd34a, emissive: 0x8a5a00, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 }));
  lock.position.set(0, 1.12, 0.97);
  g.add(lock);
  g.userData = { lid, lock, dynamic: true };
  return g;
}

export class CandyBox {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.base = new THREE.Vector3(CANDY_BOX.x, s.groundAt(CANDY_BOX.x, CANDY_BOX.z), CANDY_BOX.z);
    this.g = buildCandyBox();
    this.g.position.copy(this.base);
    this.g.rotation.y = Math.PI; // the padlock faces the tavern door… and the hero coming from it
    s.scene.add(this.g);
    this.obj = s._addInteractable({ kind: 'candybox', worldPos: this.base.clone(), iconY: 2.4, reach: 2.8, hitRadius: 1.2 });
    s.collidables.push({ x: CANDY_BOX.x, z: CANDY_BOX.z, r: 1.15 });
    this.open = 0; this.opening = false; this.jump = null; this.riding = false; this.t = 0;
  }
  // The box pops open (after the mini-phrase), candies fly out.
  pop() {
    this.opening = true;
    this.g.userData.lock.visible = false;
    const p = this.base.clone(); p.y += 1.6;
    for (const c of ['#f78ac0', '#ffd84a', '#8af0c8', '#7ac8ff', '#ffffff']) this.s.particleBurst(p, c, 18);
  }
  // The hero (and the dog) jump into the box; `done` loads candy land.
  jumpIn(done) {
    const p = this.s.player.position.clone();
    this.s.player.userData.scale0 = this.s.player.scale.x;
    this.jump = { t: 0, from: p, done };
    this.riding = true;
    this.obj.active = false; this.obj.iconHolder.visible = false; if (this.obj.labelEl) this.obj.labelEl.style.display = 'none';
  }
  park() { this.jump = null; this.riding = false; }
  // Back from candy land: the hero pops out of the box, which closes again.
  finish() {
    this.jump = null; this.riding = false;
    this.opening = false; this.open = 0;
    this.g.userData.lid.rotation.x = 0; this.g.userData.lock.visible = true;
    this.s.player.scale.setScalar(this.s.player.userData.scale0 ?? 1);
    this.obj.active = true; this.obj.iconHolder.visible = true;
    this.s.teleport(this.base.x + 0.4, this.base.z - 2.4, Math.PI);
    if (this.s.pet?.tamed) this.s.pet.catchUp();
    const p = this.base.clone(); p.y += 1.4;
    for (const c of ['#f78ac0', '#ffd84a']) this.s.particleBurst(p, c, 14);
  }
  stop() { if (this.riding) this.finish(); }
  rideStep(dt) {
    const j = this.jump, s = this.s;
    if (!j) return;
    s.autoWalk = null;
    j.t += dt;
    const k = Math.min(1, j.t / 0.9), to = this.base.clone().setY(this.base.y + 0.6);
    const p = j.from.clone().lerp(to, k); p.y += Math.sin(k * Math.PI) * 2.2;
    s.player.position.copy(p);
    s.player.scale.setScalar((s.player.userData.scale0 ?? 1) * (1 - 0.7 * smooth((k - 0.6) / 0.4)));
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
    if (k >= 1 && j.done) { const d = j.done; j.done = null; d(); }
  }
  seatDog(pet) { pet.mesh.position.copy(this.base).setY(this.base.y + 0.3); }
  update(dt) {
    this.t += dt;
    if (this.opening && this.open < 1) { this.open = Math.min(1, this.open + dt * 2.5); this.g.userData.lid.rotation.x = -1.9 * smooth(this.open) - Math.sin(this.open * Math.PI) * 0.2; }
    if (!this.opening) this.g.userData.lock.rotation.z = Math.sin(this.t * 2) * 0.08;
    const p = this.s.player.position;
    this.g.visible = Math.hypot(p.x - this.base.x, p.z - this.base.z) < 60;
  }
}

// ===== Candy land =====
// The ground: chocolate, with pink icing and mint patches, gentle hills, the plaza flat.
function heightAt(x, z) {
  const d = Math.hypot(x, z);
  let h = 0.9 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.09) + 0.5 * Math.sin(x * 0.23 - z * 0.17);
  h *= smooth((d - PLAZA) / 8);
  if (d > R_WALK + 2) h += ((d - R_WALK - 2) ** 2) * 0.04; // a rim of cream round the edge
  return h;
}
// The coaster: control points [x, y, z] (local, y = height of the rails); stops by index.
const TRACK = [[4, 1.2, -10], [12, 1.6, -16], [20, 5.5, -20], [26, 8.2, -17], [30, 2.4, -9], [30, 1.9, 0], [27, 2.0, 7], [19, 1.8, 13], [8, 3.0, 21], [-4, 3.0, 24], [-14, 1.8, 20], [-22, 2.2, 13], [-26, 2.2, 6]];
const TRACK_END = [[-23.5, 2.1, -4], [-21, 2.0, -10], [-15, 1.6, -15], [-8, 1.4, -14], [-3.5, 1.2, -6]];
const LOOP = { y: 2.2, z0: 1, r: 4.6, lat: 2.5, n: 16 }; // a vertical loop (part 2), going towards −z at x −26
const LOLLIPOPS = [[16, 18], [22, 16], [12, 26], [24, 10], [9, 14], [33, 13], [14, 9], [3, 30], [-30, 18], [-34, 4], [-18, 30], [34, -16], [10, -24], [-10, -26], [-30, -14], [24, -28], [-2, -32], [36, 2], [-36, -4], [20, 30]];
const HOUSES = [[-12, 27], [-19, 25], [-9, 16], [-20, 17], [-27, 21]];
const CONES = [[-18, -21], [-11, -20], [-22, -9], [-8, -24]];
const PADS = [[5.5, 3.5], [-4.5, 5.5], [-6.5, -2.5], [3, -5.5]];
const BUTTON_AT = [[22, 22], [-30, 10], [14, -26]];
const PAIN_AT = [7.5, 6.5];
const EXIT_AT = [-7, 8.5];

export class CandyWorld {
  constructor(scene3D, { state, loop = false, painPain = false } = {}) {
    this.s = scene3D;
    this.id = 'candy';
    this.state = state;
    this.loopOn = loop;
    this.painOn = painPain;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.t = 0;
    this.ride = null;
    this.env = { bg: 0xffd6ec, fog: 0xffd6ec, near: 45, far: 120, ambient: 0.62, ambientColor: 0xfff0f6, hemi: 0.55, hemiSky: 0xfff4fa, hemiGround: 0xb07850, sun: 1.25, sunColor: 0xfff4e8 };
    this.colliders = [];
  }
  _w(x, z, y) { return new THREE.Vector3(x + CANDY_ORIGIN.x, (y ?? heightAt(x, z)) + CANDY_ORIGIN.y, z + CANDY_ORIGIN.z); }
  groundAt(x, z) { return heightAt(x - CANDY_ORIGIN.x, z - CANDY_ORIGIN.z) + CANDY_ORIGIN.y; }
  blocked(x, z, y) {
    const lx = x - CANDY_ORIGIN.x, lz = z - CANDY_ORIGIN.z;
    if (Math.hypot(lx, lz) > R_WALK) return true;
    const high = y !== undefined && y - this.groundAt(x, z) > 1.6;
    if (!high) for (const c of this.colliders) if (Math.hypot(lx - c.x, lz - c.z) < c.r) return true;
    return y !== undefined && this.groundAt(x, z) - y > 0.9;
  }
  get riding() { return !!this.ride; }
  get speedK() { return this.s.mine?.speedK ?? 1; }

  build() {
    this._track();
    this._ground();
    this._decor();
    this._plaza();
    this.cart = this._cart();
    this.root.add(this.cart);
    if (this.painOn) this._painPain();
    this.exitObj = this._obj({ kind: 'candyexit', at: EXIT_AT, iconY: 2.6, reach: 2.6, hitRadius: 1.2 });
    this.colliders.push({ x: EXIT_AT[0], z: EXIT_AT[1], r: 1.1 });
  }
  _obj(spec) {
    const p = this._w(...spec.at);
    const o = this.s._addInteractable({ world: 'candy', worldPos: p, iconY: 1.6, ...spec });
    this.objs.push(o);
    return o;
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  // The path of the coaster (with the loop in part 2), and where it stops.
  _track() {
    const pts = TRACK.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    this.loopPts = null;
    if (this.loopOn) {
      const C = new THREE.Vector3(-26, LOOP.y + LOOP.r, LOOP.z0), D = new THREE.Vector3(0, 0, -1), S = new THREE.Vector3(1, 0, 0), lp = [];
      for (let i = 0; i <= LOOP.n; i++) {
        const th = -Math.PI / 2 + (i / LOOP.n) * Math.PI * 2, k = i / LOOP.n;
        lp.push(C.clone().addScaledVector(D, LOOP.r * Math.cos(th)).addScaledVector(UP, LOOP.r * Math.sin(th)).addScaledVector(S, LOOP.lat * k));
      }
      this.loopPts = lp;
      pts.push(...lp);
    } else pts.push(new THREE.Vector3(-26, LOOP.y, LOOP.z0), new THREE.Vector3(-24.6, LOOP.y, LOOP.z0 - 1.2));
    pts.push(...TRACK_END.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const off = new THREE.Vector3(CANDY_ORIGIN.x, CANDY_ORIGIN.y, CANDY_ORIGIN.z);
    const world = pts.map((p) => p.clone().add(off));
    const curve = new THREE.CatmullRomCurve3(world, false, 'centripetal', 0.5);
    this.path = samplePath(curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.4)));
    const L = this.path;
    const sNear = (v) => { const c = v.clone().add(off); let best = 0, bd = 1e9; L.pts.forEach((p, k) => { const d = p.distanceToSquared(c); if (d < bd) { bd = d; best = L.cum[k]; } }); return best; };
    const v3 = (a) => new THREE.Vector3(...a);
    this.stationS = [sNear(v3(TRACK[7])), sNear(v3(TRACK[10])), sNear(v3(TRACK_END[2]))];
    this.endS = L.len - 0.4;
    this.dropS = sNear(v3(TRACK[3]));
    this.tunnelS = [sNear(v3(TRACK[5])) - 2, sNear(v3(TRACK[6])) + 2];
    this.riverS = sNear(v3(TRACK[8]));
    this.lickS = sNear(v3(TRACK[6])) + 4;
    if (this.loopPts) { this.loopS = [sNear(this.loopPts[0].clone()), sNear(this.loopPts[LOOP.n].clone())]; this.loopC = new THREE.Vector3(-26, LOOP.y + LOOP.r, LOOP.z0).add(off); }
    this.stops = [...this.stationS.map((s, k) => ({ s, type: 'station', k })), { s: this.endS, type: 'end' }];
    // Rails (pink), sleepers (white and red), candy-cane posts down to the ground.
    const geos = [];
    for (let s = 0.3; s < L.len - 0.2; s += 0.8) {
      const { p, side } = this._frame(s);
      geos.push(beam(p.clone().addScaledVector(side, -0.6).addScaledVector(this._up(s), -0.05), p.clone().addScaledVector(side, 0.6).addScaledVector(this._up(s), -0.05), 0.2, 0.08, Math.round(s / 0.8) % 2 ? WHITE : RED));
    }
    for (const offS of [-0.42, 0.42]) {
      let prev = null;
      for (let s = 0.3; s <= L.len - 0.2; s += 1.0) {
        const { p, side } = this._frame(s);
        const q = p.clone().addScaledVector(side, offS).addScaledVector(this._up(s), 0.02);
        if (prev) geos.push(beam(prev, q, 0.08, 0.09, PINK));
        prev = q;
      }
    }
    for (let s = 2; s < L.len - 1; s += 3.6) {
      if (this.loopS && s > this.loopS[0] - 1 && s < this.loopS[1] + 1) continue;
      const p = posAt(L, s).clone(), lx = p.x - CANDY_ORIGIN.x, lz = p.z - CANDY_ORIGIN.z, g0 = heightAt(lx, lz) + CANDY_ORIGIN.y;
      if (p.y - g0 < 0.7) continue;
      const n = Math.max(1, Math.round((p.y - g0 - 0.15) / 0.45));
      for (let i = 0; i < n; i++) geos.push(box(0.2, (p.y - g0 - 0.15) / n, 0.2, i % 2 ? WHITE : RED, p.x, g0 + ((i + 0.5) * (p.y - g0 - 0.15)) / n, p.z));
    }
    // The loop's own support: a big candy-cane arch on each side.
    if (this.loopC) for (const sx of [-1.4, LOOP.lat + 1.4]) for (const dz of [-1.2, 1.2]) {
      const b = this.loopC.clone().add(new THREE.Vector3(sx, 0, dz)), g0 = this.groundAt(b.x, b.z);
      geos.push(beam(new THREE.Vector3(b.x, g0, b.z), new THREE.Vector3(b.x + (sx < 0 ? 0.7 : -0.7), b.y + LOOP.r * 0.6, b.z), 0.24, 0.24, dz < 0 ? RED : WHITE));
    }
    // The liquorice tunnel: black and dark red rings round the track.
    for (let s = this.tunnelS[0]; s < this.tunnelS[1]; s += 1.6) {
      const { p, side } = this._frame(s), up = this._up(s);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, c = p.clone().addScaledVector(side, Math.cos(a) * 2.2).addScaledVector(up, 1.0 + Math.sin(a) * 2.2);
        if (c.y < this.groundAt(c.x, c.z) - 0.2) continue;
        geos.push(box(0.55, 0.55, 0.55, Math.round(s / 1.6) % 2 ? 0x1a1214 : 0x5a1a24, c.x, c.y, c.z));
      }
    }
    // The stations: a little candy kiosk with a striped roof and a bell, by each stop.
    for (const s of this.stationS) {
      const { p, side, fwd } = this._frame(s), b = p.clone().addScaledVector(side, -1.9), g0 = this.groundAt(b.x, b.z);
      geos.push(box(1.6, 0.25, 2.4, CHOC_L, b.x, Math.max(g0, p.y - 0.6), b.z, 0, Math.atan2(fwd.x, fwd.z)));
      for (const dz of [-1, 1]) { const q = b.clone().addScaledVector(fwd, dz); geos.push(box(0.16, p.y + 2.6 - g0, 0.16, dz < 0 ? RED : WHITE, q.x, (p.y + 2.6 + g0) / 2, q.z)); }
      for (let i = 0; i < 6; i++) { const q = b.clone().addScaledVector(fwd, -1.25 + i * 0.5); geos.push(box(1.9, 0.18, 0.5, i % 2 ? WHITE : PINK, q.x, p.y + 2.7, q.z, 0, Math.atan2(fwd.x, fwd.z))); }
      geos.push(box(0.3, 0.3, 0.3, YEL, b.x, p.y + 2.35, b.z));
    }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.55 })));
  }
  _up(s) {
    if (this.loopC && s > this.loopS[0] && s < this.loopS[1]) {
      const p = posAt(this.path, s), k = (s - this.loopS[0]) / (this.loopS[1] - this.loopS[0]);
      const c = this.loopC.clone().add(new THREE.Vector3(LOOP.lat * k, 0, 0));
      const u = c.sub(p).setX(0).normalize();
      const blend = Math.min(1, Math.min(k, 1 - k) * 12);
      return UP.clone().lerp(u, blend).normalize();
    }
    return UP.clone();
  }
  _frame(s) {
    const p = posAt(this.path, s).clone(), d = dirAt(this.path, s).clone();
    const up = this._up(s);
    const fwd = d.clone();
    const side = new THREE.Vector3().crossVectors(fwd, up).normalize();
    if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    return { p, d, fwd, side, up };
  }
  _ground() {
    const N = 90, S = R_EDGE * 2, step = S / N, geo = new THREE.PlaneGeometry(S, S, N, N);
    geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position, col = new Float32Array(pa.count * 3), c = new THREE.Color();
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), z = pa.getZ(i), d = Math.hypot(x, z);
      pa.setY(i, heightAt(x, z));
      const n = Math.sin(x * 0.21 + Math.cos(z * 0.17) * 2) + Math.sin(z * 0.19 - x * 0.07);
      const hs = hash(Math.round(x / step), Math.round(z / step));
      c.setHex(d < PLAZA ? (hs < 0.5 ? 0xffd0e4 : 0xffe0ee) : n > 1.1 ? PINK : n < -1.2 ? MINT : hs < 0.012 ? [YEL, BLUE, WHITE, PURP][Math.floor(hs * 1000) % 4] : (hs < 0.5 ? CHOC : CHOC_L));
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.deleteAttribute('uv');
    geo.computeVertexNormals();
    geo.translate(CANDY_ORIGIN.x, CANDY_ORIGIN.y, CANDY_ORIGIN.z);
    this._static(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
    // The chocolate river (a shiny band) under the bridge part of the coaster.
    const rg = new THREE.PlaneGeometry(80, 5, 20, 1); rg.rotateX(-Math.PI / 2);
    const rp = rg.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i); rp.setZ(i, rp.getZ(i) + Math.sin(x * 0.08) * 4 + 22 - x * 0.08); rp.setY(i, heightAt(x, rp.getZ(i)) + 0.12); }
    rg.translate(CANDY_ORIGIN.x, CANDY_ORIGIN.y, CANDY_ORIGIN.z);
    this.riverMat = new THREE.MeshStandardMaterial({ color: 0x5a2a12, roughness: 0.15, metalness: 0.1, emissive: 0x2a1006, emissiveIntensity: 0.6 });
    this._static(new THREE.Mesh(rg, this.riverMat));
  }
  _decor() {
    const geos = [];
    const y0 = (x, z) => heightAt(x, z) + CANDY_ORIGIN.y;
    const W = (x, z) => [x + CANDY_ORIGIN.x, z + CANDY_ORIGIN.z];
    // Lollipop trees: a white stick, a big round sweet (two rings of colour).
    LOLLIPOPS.forEach(([x, z], i) => {
      const [wx, wz] = W(x, z), g0 = y0(x, z), h = 2.6 + hash(i, 1) * 1.4, r = 0.9 + hash(i, 2) * 0.5, cols = [[PINK, WHITE], [MINT, WHITE], [YEL, RED], [BLUE, WHITE], [PURP, YEL]][i % 5], ry = hash(i, 3) * 3;
      geos.push(at(cylG(0.08, 0.08, h, WHITE, 6), wx, g0 + h / 2, wz));
      for (let k = 0; k < 3; k++) { const d = cylG(r * (1 - k * 0.3), r * (1 - k * 0.3), 0.24 + k * 0.02, cols[k % 2], 14); d.rotateX(Math.PI / 2); d.rotateY(ry); geos.push(at(d, wx, g0 + h + r * 0.9, wz)); }
      this.colliders.push({ x, z, r: 0.35 });
    });
    // Gumdrop houses: a round wall, a gumdrop dome, a chocolate door, sugar windows.
    HOUSES.forEach(([x, z], i) => {
      const [wx, wz] = W(x, z), g0 = y0(x, z), c = [MINT, 0xffa04a, PURP, PINK, YEL][i % 5];
      geos.push(at(cylG(1.7, 1.9, 2.0, WHITE, 10), wx, g0 + 1.0, wz));
      const dome = sphG(1.85, c, 10, 6); dome.scale(1, 0.8, 1); geos.push(at(dome, wx, g0 + 2.0, wz));
      geos.push(at(sphG(0.3, RED, 6, 4), wx, g0 + 3.5, wz));
      const ang = Math.atan2(-x, -z);
      geos.push(box(0.8, 1.3, 0.12, CHOC, wx + Math.sin(ang) * 1.82, g0 + 0.65, wz + Math.cos(ang) * 1.82, 0, ang));
      for (const da of [-0.9, 0.9]) geos.push(box(0.45, 0.45, 0.1, BLUE, wx + Math.sin(ang + da) * 1.78, g0 + 1.3, wz + Math.cos(ang + da) * 1.78, 0, ang + da));
      this.colliders.push({ x, z, r: 2.1 });
    });
    // Ice-cream towers: an upside-down cone and three scoops.
    CONES.forEach(([x, z], i) => {
      const [wx, wz] = W(x, z), g0 = y0(x, z);
      const cone = cylG(1.1, 0.12, 3.0, 0xe0a050, 8); geos.push(at(cone, wx, g0 + 1.5, wz));
      [[PINK, 0], [WHITE, 0.9], [MINT, 1.7]].forEach(([c, dy], k) => geos.push(at(sphG(1.0 - k * 0.15, c, 10, 7), wx, g0 + 3.2 + dy, wz)));
      geos.push(at(sphG(0.22, RED, 6, 4), wx, g0 + 5.5, wz));
      this.colliders.push({ x, z, r: 1.0 });
    });
    // Candy-cane fence round the plaza (open towards the coaster and the exit).
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, x = Math.cos(a) * (PLAZA + 0.6), z = Math.sin(a) * (PLAZA + 0.6);
      if (Math.abs(Math.atan2(z, x) - Math.atan2(-6, -3.5)) < 0.5 || Math.hypot(x - 4, z + 10) < 4 || Math.hypot(x - EXIT_AT[0], z - EXIT_AT[1]) < 2.5) continue;
      const [wx, wz] = W(x, z), g0 = y0(x, z);
      geos.push(at(cylG(0.09, 0.09, 1.0, i % 2 ? RED : WHITE, 6), wx, g0 + 0.5, wz));
    }
    // Cotton-candy clouds in the pink sky.
    for (let i = 0; i < 9; i++) {
      const a = hash(i, 9) * Math.PI * 2, d = 45 + hash(i, 10) * 25, [wx, wz] = W(Math.cos(a) * d, Math.sin(a) * d), y = 16 + hash(i, 11) * 10;
      for (let k = 0; k < 4; k++) geos.push(at(sphG(2.4 + hash(i, k) * 1.6, k % 2 ? 0xffc0e0 : 0xffffff, 8, 6), wx + (k - 1.5) * 2.6, y + hash(k, i) * 1.2, wz));
    }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.6 })));
  }
  // The plaza: the chocolate fountain, the marshmallow trampolines, the giant box back home.
  _plaza() {
    const geos = [], p = this._w(0, 0, 0);
    geos.push(at(cylG(2.2, 2.4, 0.6, CHOC_L, 14), p.x, p.y + 0.3, p.z), at(cylG(1.5, 1.7, 0.5, CHOC, 12), p.x, p.y + 1.35, p.z), at(cylG(0.9, 1.0, 0.4, CHOC_L, 10), p.x, p.y + 2.25, p.z), at(cylG(0.18, 0.18, 2.8, 0xc89060, 8), p.x, p.y + 1.6, p.z), at(sphG(0.32, RED, 8, 6), p.x, p.y + 3.2, p.z));
    this.colliders.push({ x: 0, z: 0, r: 2.5 });
    PADS.forEach(([x, z], i) => { const q = this._w(x, z, 0); geos.push(box(1.8, 0.5, 1.8, i % 2 ? WHITE : 0xffd0e6, q.x, q.y + 0.25, q.z), box(1.6, 0.06, 1.6, i % 2 ? 0xffe8f2 : WHITE, q.x, q.y + 0.53, q.z)); });
    const e = this._w(...EXIT_AT), b = buildCandyBox();
    b.position.copy(e); b.rotation.y = Math.atan2(-EXIT_AT[0], -EXIT_AT[1]); b.userData.lock.visible = false; b.userData.lid.rotation.x = -1.2;
    this.root.add(b);
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.4 })));
    // The flowing chocolate (animated) round the fountain's tiers.
    this.flow = new THREE.Mesh(merge([at(cylG(1.55, 1.75, 0.9, 0x4a200c, 14), 0, 1.1, 0), at(cylG(0.95, 1.05, 0.8, 0x4a200c, 12), 0, 2.0, 0)]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, transparent: true, opacity: 0.55 }));
    this.flow.position.copy(p);
    this.root.add(this.flow);
  }
  // The cart: a pink car with a white rim and a cherry on the front.
  _cart() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(merge([box(1.1, 0.55, 1.5, PINK, 0, 0.5, 0), box(1.16, 0.12, 1.56, WHITE, 0, 0.82, 0), box(0.94, 0.08, 1.3, 0x7a2a4a, 0, 0.77, 0),
      ...[[-0.52, -0.5], [0.52, -0.5], [-0.52, 0.5], [0.52, 0.5]].map(([x, z]) => box(0.12, 0.3, 0.3, 0x5a5e66, x, 0.18, z)),
      box(0.9, 0.3, 0.12, WHITE, 0, 0.98, -0.72), at(sphG(0.17, RED, 8, 6), 0, 1.0, 0.82), box(0.03, 0.2, 0.03, 0x4a8a2a, 0.04, 1.2, 0.82)]), MAT({ roughness: 0.4 })));
    g.userData.dynamic = true;
    return g;
  }
  // Pain-Pain (part 2): a gingerbread man with white icing; his three gumdrop buttons are lost.
  _painPain() {
    const g = new THREE.Group(), B = 0xb0682a, I = 0xffffff;
    g.add(new THREE.Mesh(merge([box(0.7, 0.85, 0.32, B, 0, 0.95, 0), box(0.6, 0.55, 0.32, B, 0, 1.68, 0), box(0.26, 0.6, 0.28, B, -0.5, 1.05, 0, 0, 0, 0.5), box(0.26, 0.6, 0.28, B, 0.5, 1.05, 0, 0, 0, -0.5), box(0.28, 0.55, 0.28, B, -0.2, 0.3, 0), box(0.28, 0.55, 0.28, B, 0.2, 0.3, 0),
      box(0.62, 0.05, 0.34, I, 0, 1.97, 0), box(0.1, 0.1, 0.04, 0x2a1a10, -0.13, 1.74, 0.17), box(0.1, 0.1, 0.04, 0x2a1a10, 0.13, 1.74, 0.17), box(0.26, 0.05, 0.04, I, 0, 1.56, 0.17),
      box(0.28, 0.05, 0.3, I, -0.5, 0.75, 0, 0, 0, 0.5), box(0.28, 0.05, 0.3, I, 0.5, 0.75, 0, 0, 0, -0.5), box(0.3, 0.05, 0.3, I, -0.2, 0.08, 0), box(0.3, 0.05, 0.3, I, 0.2, 0.08, 0)]), MAT({ roughness: 0.8 })));
    this.painButtons = [RED, MINT, YEL].map((c, k) => { const m = new THREE.Mesh(box(0.14, 0.14, 0.06, c, 0, 1.2 - k * 0.22, 0.18), MAT({ roughness: 0.3 })); g.add(m); return m; });
    this.pain = g;
    this.painHome = this._w(...PAIN_AT);
    g.position.copy(this.painHome);
    g.rotation.y = Math.PI * 0.2;
    this.root.add(g);
    this.painObj = this._obj({ kind: 'painpain', at: PAIN_AT, iconY: 2.4, reach: 2.6, hitRadius: 1.0 });
    this.painRun = null; this.painFall = 0;
    // The lost buttons, glowing in three places of the land.
    this.buttonMeshes = BUTTON_AT.map(([x, z], k) => {
      const m = new THREE.Mesh(merge([box(0.5, 0.36, 0.5, [RED, MINT, YEL][k], 0, 0, 0), box(0.36, 0.14, 0.36, [RED, MINT, YEL][k], 0, 0.24, 0)]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: [RED, MINT, YEL][k], emissiveIntensity: 0.45 }));
      const p = this._w(x, z); m.position.copy(p).setY(p.y + 0.7); m.userData.y0 = m.position.y;
      this.root.add(m);
      return m;
    });
    this.buttonObjs = BUTTON_AT.map((a, k) => this._obj({ kind: 'candybutton', button: k, at: a, iconY: 1.3, reach: 2.2, hitRadius: 0.9 }));
    this._painLook();
  }
  _painLook() {
    if (!this.pain) return;
    const b = this.state.buttons ?? [];
    this.painButtons.forEach((m, k) => { m.visible = !!b[k]; });
    this.buttonMeshes.forEach((m, k) => { m.visible = !b[k]; this.buttonObjs[k].active = !b[k]; this.buttonObjs[k].iconHolder.visible = false; });
  }
  giveButton(k) { this.btnFly = { k, t: 0, from: this.buttonMeshes[k].position.clone() }; this.buttonObjs[k].active = false; }
  // "Attrape-moi si tu peux !": he runs off… and slips on a caramel.
  runAway() {
    if (!this.pain || this.painRun) return;
    const p = this.pain.position, h = this.s.player.position, d = new THREE.Vector3(p.x - h.x, 0, p.z - h.z).normalize();
    this.painRun = { t: 0, d };
  }

  // ===== The ride =====
  spawn() {
    const s = this.s;
    s.interiorFactor = 0; s.activeHouse = null;
    s.player.scale.setScalar(s.player.userData.scale0 ?? 1); // (shrunk to jump into the box)
    this.ride = { s: 0.6, v: 0, stage: 'go', k: 0, t: 0, said: {}, clack: 0 };
    this._pose();
    this.snapCamera();
  }
  // After the mini-phrase at a station: off again.
  go() {
    const r = this.ride;
    if (!r || r.stage !== 'station') return;
    r.stage = 'go'; r.k++; r.v = 1.4;
  }
  // At the fountain: the hero gets off and walks on the plaza.
  getOff() {
    const s = this.s, p = this._w(-3, -4.2);
    this.ride = null;
    s.player.quaternion.identity(); s.player.rotation.set(0, Math.PI * 0.2, 0);
    s.player.position.copy(p);
    s.playerVY = 0; s.onGround = true;
    if (s.pet?.tamed) s.pet.catchUp?.();
  }
  _pose() {
    const r = this.ride, { p, fwd, up } = this._frame(r.s);
    const u = up.clone().addScaledVector(fwd, -up.dot(fwd)).normalize();
    const right = new THREE.Vector3().crossVectors(u, fwd).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, u, fwd));
    this.cart.position.copy(p);
    this.cart.quaternion.copy(q);
    const pl = this.s.player;
    pl.position.copy(p).addScaledVector(u, 0.3).addScaledVector(fwd, -0.15);
    pl.quaternion.copy(q);
    pl.userData.isMoving = false;
    this.s.playerVY = 0; this.s.onGround = true; this.s.lastGroundAt = this.s.clock.elapsedTime;
    this.pose = { p, fwd, up: u };
  }
  rideStep(dt) {
    const r = this.ride, s = this.s;
    if (!r) return;
    s.autoWalk = null;
    r.t += dt;
    if (r.stage === 'go') {
      const st = this.stops[r.k], left = st ? st.s - r.s : 99, d = dirAt(this.path, r.s), K = this.speedK, ACC = 4.5 * K;
      const inLoop = this.loopS && r.s > this.loopS[0] - 3 && r.s < this.loopS[1];
      let vmax = (6 + Math.max(0, -d.y) * 10) * K;
      if (d.y > 0.18 && !inLoop) vmax = 3.2 * K; // the lift hill: clac-clac-clac
      if (inLoop) vmax = 8.5 * K;
      r.v = Math.min(r.v + ACC * dt * (inLoop ? 3 : 1), vmax, Math.sqrt(Math.max(0.3, 2 * ACC * 0.9 * left)) + 0.4);
      if (d.y > 0.18 && !inLoop) r.v = Math.min(r.v, vmax);
      r.s += r.v * dt;
      if (d.y > 0.18 && !inLoop && dt > 0) { r.clack -= dt; if (r.clack <= 0) { r.clack = 0.28; this.onClack?.(); } }
      this._events(r);
      if (st && r.s >= st.s - 0.02) {
        r.s = st.s; r.v = 0;
        if (st.type === 'station') { r.stage = 'station'; this.onStation?.(st.k); } else { r.stage = 'end'; this.onEnd?.(); }
      }
    }
    this._pose();
  }
  _events(r) {
    const once = (key, cond, fn) => { if (!r.said[key] && cond) { r.said[key] = true; fn(); } };
    once('drop', r.s > this.dropS + 1, () => this.onDrop?.());
    once('tunnel', r.s > this.tunnelS[0], () => this.onTunnel?.());
    once('lick', r.s > this.lickS, () => this.onLick?.());
    once('river', r.s > this.riverS - 3, () => this.onRiver?.());
    if (this.loopS) once('loop', r.s > this.loopS[0] + 2, () => this.onLoop?.());
  }
  seatDog(pet, t) {
    const c = this.cart, m = pet.mesh, { fwd, up } = this.pose ?? { fwd: new THREE.Vector3(0, 0, 1), up: UP };
    m.position.copy(c.position).addScaledVector(fwd, 0.45).addScaledVector(up, 0.5);
    m.quaternion.copy(c.quaternion);
    const P = m.userData.parts;
    if (P) { P.head.rotation.z = Math.sin(t * 16) * 0.12; P.tail.rotation.y = Math.sin(t * 18) * 0.7; }
    pet.obj.worldPos.copy(m.position);
  }
  // The camera: behind the coaster; from the side during the loop; the island camera on foot.
  _camGoal(out, look) {
    const r = this.ride, { p, fwd } = this.pose;
    if (this.loopC && r.s > this.loopS[0] - 4 && r.s < this.loopS[1] + 1) {
      out.copy(this.loopC).add(new THREE.Vector3(LOOP.lat / 2 + 21, 1.5, 0)); // (far enough for the whole loop)
      look.copy(this.loopC).add(new THREE.Vector3(LOOP.lat / 2, -0.5, 0));
      return;
    }
    if (r.stage === 'station' || r.stage === 'end') {
      const side = new THREE.Vector3(-fwd.z, 0, fwd.x).normalize();
      out.copy(p).addScaledVector(fwd, -4.5).addScaledVector(side, 2.4).add(new THREE.Vector3(0, 3.2, 0));
      look.copy(p).add(new THREE.Vector3(0, 0.9, 0));
      return;
    }
    const h = new THREE.Vector3(fwd.x, 0, fwd.z).normalize();
    // (At the very start there is no track behind: the camera stands back along the cart.)
    if (r.s < 5.5) out.copy(p).addScaledVector(h, -5.5).add(new THREE.Vector3(0, 2.8, 0));
    else out.copy(posAt(this.path, r.s - 5.5)).add(new THREE.Vector3(0, 2.8, 0));
    look.copy(p).addScaledVector(h, 3).add(new THREE.Vector3(0, 0.7, 0));
  }
  snapCamera() {
    this._look ??= new THREE.Vector3();
    const goal = new THREE.Vector3();
    this._camGoal(goal, this._look);
    this.s.camera.position.copy(goal);
    this.s.camera.lookAt(this._look);
  }
  updateCamera(dt) {
    if (!this.ride || !this.pose) return false;
    const cam = this.s.camera, goal = (this._goal ??= new THREE.Vector3()), look = (this._lk ??= new THREE.Vector3());
    this._camGoal(goal, look);
    const k = 1 - Math.pow(0.003, dt);
    cam.position.lerp(goal, k);
    this._look.lerp(look, Math.min(1, k * 1.6));
    cam.lookAt(this._look);
    this.s.camTarget.copy(this.cart.position);
    return true;
  }

  // ===== Every frame =====
  update(dt, elapsed) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    if (this.flow) { this.flow.scale.set(1 + Math.sin(elapsed * 3) * 0.02, 1, 1 + Math.cos(elapsed * 3) * 0.02); this.flow.rotation.y += dt * 0.6; }
    if (this.riverMat) this.riverMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 1.7) * 0.12;
    // On foot: the marshmallow trampolines throw the hero up (boing!).
    if (!this.ride && dt > 0) {
      const lx = p.x - CANDY_ORIGIN.x, lz = p.z - CANDY_ORIGIN.z;
      if (s.onGround && PADS.some(([x, z]) => Math.abs(lx - x) < 0.95 && Math.abs(lz - z) < 0.95) && s.playerVY <= 0.1) {
        s.playerVY = 13.5; s.onGround = false; this.onBounce?.();
      }
    }
    // Pain-Pain: bobs, runs away once and slips, then follows the story.
    if (this.pain) {
      const g = this.pain;
      if (this.painRun) {
        const R = this.painRun;
        R.t += dt;
        if (R.t < 1.4) { g.position.addScaledVector(R.d, dt * 4.5); g.rotation.y = Math.atan2(R.d.x, R.d.z); g.position.y = this.groundAt(g.position.x, g.position.z) + Math.abs(Math.sin(R.t * 14)) * 0.25; }
        else if (R.t < 2.6) { g.rotation.x = -Math.min(1.45, (R.t - 1.4) * 5); if (!R.fell) { R.fell = true; this.onPainFall?.(); } }
        else if (R.t < 3.4) g.rotation.x = -1.45 * (1 - (R.t - 2.6) / 0.8);
        else { g.rotation.x = 0; this.painRun = null; this.painHome = g.position.clone(); this.onPainUp?.(); }
      } else g.position.y = this.groundAt(g.position.x, g.position.z) + Math.abs(Math.sin(this.t * 3)) * 0.06;
      this.painObj.worldPos.copy(g.position);
      this.painObj.hit.position.copy(g.position).setY(g.position.y + 1.2);
      for (const m of this.buttonMeshes) if (m.visible) { m.rotation.y += dt * 1.5; m.position.y = m.userData.y0 + Math.sin(this.t * 2 + m.id) * 0.12; }
      if (this.btnFly) {
        const f = this.btnFly, m = this.buttonMeshes[f.k];
        f.t += dt;
        const k = Math.min(1, f.t / 1.2), to = g.position.clone().setY(g.position.y + 1.2);
        m.position.lerpVectors(f.from, to, k); m.position.y += Math.sin(k * Math.PI) * 4;
        if (k >= 1) { this.btnFly = null; this._painLook(); s.particleBurst(to, '#ffd84a', 16); }
      }
    }
  }

  dispose() {
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    this.ride = null;
    this.s.player.quaternion.identity();
    disposeTree(this.root);
  }
}
