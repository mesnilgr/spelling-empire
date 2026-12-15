// Les habitants du Monde de feu (J26, v1.44.0): the Groins d'or (our own design: round pink pig-folk with a golden
// snout, a purple waistcoat and big round eyes; they love gold). One mesh for the body, one for the eyes (so that
// they can pop out when a Groin sees gold). Lingot, the first Groin, waits on the island beside the fire portal
// until the child meets him (the wow: he sees the hero's gold, his eyes pop out, he jumps, a fountain of coins);
// then he hops into the portal. In the Fire World (lavaworld.js), the market of the Groins d'or along the lava
// river: a word = a gold coin flies to the Groin, who stares, bites it (the gag: "Croc! Ouch!"), dances, and throws
// back something odd (a single golden shoe, a pink feather, a rubber duck, a smelly sock…).
import * as THREE from 'three';
import { model } from './fauna.js';

export const PINK = 0xf0a08c, PINK_L = 0xf8c8b4, PINK_D = 0xe08878, VEST = 0x6a3a9a, GOLD = 0xffc83a, GOLD_D = 0xd89a1a;
// Lingot on the island: beside the fire portal (left of it, seen from the village side).
const PORTAL = { x: 40, z: -25, ry: -0.6 };
const ofPortal = (lx, lz) => ({ x: PORTAL.x + lx * Math.cos(PORTAL.ry) + lz * Math.sin(PORTAL.ry), z: PORTAL.z - lx * Math.sin(PORTAL.ry) + lz * Math.cos(PORTAL.ry) });
export const LINGOT = { ...ofPortal(-3.0, 3.4), ry: PORTAL.ry + 0.5 };
export const PORTAL_IN = ofPortal(0, 0.6);
// The golden shoe in the cottage (session 1's thing to show), in the cottage's own coordinates (right, at the back).
export const SHOE_L = { x: 2.35, z: -1.05 };

// The seven trades of the market, in order (the rare one last). `gold`: the thing given is gold (the diamond: real
// diamonds for the inventory).
export const TRADES = ['shoe', 'feather', 'duck', 'sock', 'mushroom', 'scroll', 'diamond'];
export const FLAMES4 = 6;

export function groinBodyGeo(vest = VEST) {
  return model([
    [0.22, 0.35, 0.24, 0x6a3a2a, -0.2, 0.175, 0], [0.22, 0.35, 0.24, 0x6a3a2a, 0.2, 0.175, 0],
    [0.8, 0.7, 0.6, PINK, 0, 0.7, 0], [0.56, 0.48, 0.06, PINK_L, 0, 0.64, 0.31],
    [0.26, 0.66, 0.64, vest, -0.29, 0.72, 0], [0.26, 0.66, 0.64, vest, 0.29, 0.72, 0],
    [0.07, 0.07, 0.04, GOLD, -0.17, 0.82, 0.33], [0.07, 0.07, 0.04, GOLD, -0.17, 0.6, 0.33],
    [0.18, 0.5, 0.2, PINK, -0.52, 0.74, 0.02], [0.18, 0.5, 0.2, PINK, 0.52, 0.74, 0.02],
    [0.7, 0.6, 0.6, PINK, 0, 1.35, 0.02],
    [0.38, 0.26, 0.2, GOLD, 0, 1.24, 0.38], [0.4, 0.04, 0.22, GOLD_D, 0, 1.38, 0.38],
    [0.08, 0.09, 0.02, 0x5a3a10, -0.08, 1.24, 0.485], [0.08, 0.09, 0.02, 0x5a3a10, 0.08, 1.24, 0.485],
    [0.2, 0.22, 0.1, PINK_D, -0.3, 1.72, -0.02], [0.2, 0.22, 0.1, PINK_D, 0.3, 1.72, -0.02],
    [0.06, 0.12, 0.06, GOLD, 0.4, 1.56, 0.02],
    [0.16, 0.05, 0.04, 0x5a2a20, -0.15, 1.6, 0.33], [0.16, 0.05, 0.04, 0x5a2a20, 0.15, 1.6, 0.33],
  ]);
}
// The eyes: centred on (0, 0, 0) so they can pop (scaled) in place.
export function groinEyesGeo() {
  return model([[0.17, 0.17, 0.04, 0xffffff, -0.15, 0, 0], [0.17, 0.17, 0.04, 0xffffff, 0.15, 0, 0], [0.07, 0.08, 0.02, 0x111111, -0.14, -0.01, 0.025], [0.07, 0.08, 0.02, 0x111111, 0.14, -0.01, 0.025]]);
}
export function coinGeo(s = 1) {
  const g = new THREE.CylinderGeometry(0.22 * s, 0.22 * s, 0.05 * s, 12).toNonIndexed();
  g.rotateX(Math.PI / 2);
  const col = new THREE.Color(GOLD), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
// The odd things the Groins give back.
export function itemGeo(kind) {
  const B = {
    shoe: [[0.26, 0.16, 0.5, GOLD, 0, 0.08, 0.04], [0.26, 0.24, 0.22, GOLD, 0, 0.2, -0.12], [0.28, 0.04, 0.54, GOLD_D, 0, 0.02, 0.04], [0.06, 0.04, 0.12, 0xd8302a, 0, 0.17, 0.12]],
    feather: [[0.04, 0.04, 0.7, 0xffffff, 0, 0.1, 0], [0.22, 0.03, 0.5, 0xff8ac8, 0, 0.1, 0.06], [0.14, 0.03, 0.2, 0xffb8e0, 0, 0.11, 0.3]],
    duck: [[0.36, 0.26, 0.44, 0xffd83a, 0, 0.13, 0], [0.24, 0.24, 0.22, 0xffd83a, 0, 0.36, 0.12], [0.12, 0.06, 0.12, 0xff8a1a, 0, 0.34, 0.28], [0.04, 0.05, 0.02, 0x111111, -0.07, 0.42, 0.23], [0.04, 0.05, 0.02, 0x111111, 0.07, 0.42, 0.23]],
    sock: [[0.2, 0.44, 0.2, 0xf4f1ea, 0, 0.3, 0], [0.2, 0.1, 0.21, 0xd8302a, 0, 0.42, 0], [0.2, 0.1, 0.21, 0xd8302a, 0, 0.22, 0], [0.2, 0.16, 0.36, 0xf4f1ea, 0, 0.08, 0.08], [0.06, 0.06, 0.02, 0x4a3a2a, 0.05, 0.1, 0.27]],
    mushroom: [[0.12, 0.3, 0.12, 0xe8dcc8, 0, 0.15, 0], [0.46, 0.16, 0.46, 0xc8281a, 0, 0.36, 0], [0.08, 0.04, 0.08, 0xffffff, 0.12, 0.45, 0.08], [0.08, 0.04, 0.08, 0xffffff, -0.1, 0.45, -0.06]],
    scroll: [[0.5, 0.12, 0.12, 0xf0e0b8, 0, 0.08, 0], [0.06, 0.16, 0.16, 0x8a5a2a, -0.27, 0.08, 0], [0.06, 0.16, 0.16, 0x8a5a2a, 0.27, 0.08, 0], [0.04, 0.13, 0.13, 0x3a8ad8, 0, 0.08, 0]],
    diamond: [[0.3, 0.3, 0.3, 0x7ae8ff, 0, 0.2, 0], [0.2, 0.2, 0.2, 0xc8f8ff, 0, 0.42, 0], [0.16, 0.12, 0.16, 0x4ac8e8, 0, 0.02, 0]],
    bucket: [[0.42, 0.42, 0.42, 0x8a8a92, 0, 0.21, 0], [0.36, 0.04, 0.36, 0x3a9ae8, 0, 0.43, 0], [0.46, 0.05, 0.46, 0x5a5a62, 0, 0.4, 0], [0.04, 0.3, 0.04, 0x5a5a62, -0.22, 0.56, 0], [0.04, 0.3, 0.04, 0x5a5a62, 0.22, 0.56, 0], [0.48, 0.04, 0.04, 0x5a5a62, 0, 0.71, 0]],
  }[kind];
  return model(B ?? B_DEFAULT);
}
const B_DEFAULT = [[0.3, 0.3, 0.3, GOLD, 0, 0.15, 0]];
// A market stall: a wooden counter, two posts, a striped orange and yellow awning, and a pile of gold coins.
export function stallGeo() {
  const b = [[2.2, 0.9, 0.7, 0x7a4a22, 0, 0.45, 0], [2.3, 0.08, 0.8, 0x9a6a32, 0, 0.94, 0], [0.12, 2.2, 0.12, 0x5a3a1a, -1.05, 1.1, -0.3], [0.12, 2.2, 0.12, 0x5a3a1a, 1.05, 1.1, -0.3]];
  for (let i = 0; i < 6; i++) b.push([0.4, 0.08, 1.2, i % 2 ? 0xffc83a : 0xff7a1a, -1.0 + i * 0.4, 2.2, 0.1]);
  b.push([0.5, 0.2, 0.4, GOLD, -0.6, 1.06, 0], [0.32, 0.16, 0.26, GOLD_D, -0.6, 1.22, 0]);
  return model(b);
}
// A pile of gold (Cocotte's throne in the market).
export function goldPileGeo() {
  return model([[1.3, 0.35, 1.1, GOLD_D, 0, 0.17, 0], [1.0, 0.3, 0.8, GOLD, 0, 0.5, 0], [0.6, 0.25, 0.5, 0xffe07a, 0, 0.76, 0], [0.24, 0.06, 0.24, GOLD, 0.5, 0.38, 0.5], [0.24, 0.06, 0.24, GOLD, -0.6, 0.38, 0.4]]);
}

// One Groin d'or: body + eyes, and its little animations ('idle', 'wow': eyes pop and a jump, 'bite': it bites the
// coin and holds its cheek, 'dance': it spins and hops, 'point': it points the way).
export class Groin {
  constructor(mat, vest) {
    this.g = new THREE.Group();
    this.body = new THREE.Mesh(groinBodyGeo(vest), mat);
    this.eyes = new THREE.Mesh(groinEyesGeo(), mat);
    this.eyes.position.set(0, 1.48, 0.33);
    this.g.add(this.body, this.eyes);
    this.g.traverse((o) => { o.castShadow = o.isMesh; });
    this.mode = 'idle'; this.k = 0; this.t = Math.random() * 6; this.ry0 = 0; this.y0 = 0;
  }
  play(mode) { this.mode = mode; this.k = 0; }
  update(dt) {
    this.t += dt; this.k += dt;
    const g = this.g, k = this.k;
    let y = 0, ry = this.ry0, rz = 0, eye = 1;
    if (this.mode === 'idle') { y = Math.abs(Math.sin(this.t * 2.2)) * 0.05; rz = Math.sin(this.t * 1.6) * 0.04; }
    else if (this.mode === 'wow') { eye = 1 + Math.min(1, k / 0.25) * 0.9; y = k > 0.5 && k < 1.4 ? Math.sin((k - 0.5) / 0.9 * Math.PI) * 1.3 : 0; ry = this.ry0 + (k > 0.5 && k < 1.4 ? (k - 0.5) / 0.9 * Math.PI * 2 : 0); if (k > 2.2) this.play('dance'); }
    else if (this.mode === 'bite') { eye = k < 0.4 ? 1 : 0.4; rz = k > 0.4 ? Math.sin(k * 20) * 0.08 : 0; y = k > 0.4 && k < 0.7 ? 0.15 : 0; if (k > 1.6) this.play('wow'); }
    else if (this.mode === 'dance') { y = Math.abs(Math.sin(k * 7)) * 0.4; ry = this.ry0 + k * 6; rz = Math.sin(k * 7) * 0.15; eye = 1.3; if (k > 2.4) this.play('idle'); }
    else if (this.mode === 'point') { y = Math.abs(Math.sin(this.t * 3)) * 0.06; rz = 0.12; }
    g.position.y = this.y0 + y;
    g.rotation.set(0, ry, rz);
    this.eyes.scale.set(eye, eye, 1);
  }
}

// Lingot on the island, beside the fire portal (until the child meets him).
export class IslandGroin {
  constructor(s) {
    this.s = s;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    this.groin = new Groin(mat);
    const gy = s.groundAt(LINGOT.x, LINGOT.z);
    this.groin.y0 = gy;
    this.groin.ry0 = LINGOT.ry;
    this.groin.g.position.set(LINGOT.x, gy, LINGOT.z);
    this.groin.g.traverse((o) => { o.userData.dynamic = true; });
    s.scene.add(this.groin.g);
    this.obj = s._addInteractable({ kind: 'groin', worldPos: new THREE.Vector3(LINGOT.x, gy, LINGOT.z), iconY: 2.2, reach: 2.6, hitRadius: 0.9 });
    s.collidables?.push({ x: LINGOT.x, z: LINGOT.z, r: 0.5 });
    this.hop = null; // the hop into the portal
    this.shown = true;
    // J27: soot all over his face after the dragon's sneeze (hidden the rest of the time)
    this.soot = new THREE.Mesh(model([[0.72, 0.14, 0.04, 0x2a2624, 0, 1.68, 0.33], [0.16, 0.22, 0.04, 0x2a2624, -0.28, 1.3, 0.33], [0.16, 0.22, 0.04, 0x2a2624, 0.28, 1.3, 0.33], [0.42, 0.3, 0.24, 0x1a1816, 0, 1.24, 0.38], [0.3, 0.14, 0.62, 0x3a3634, 0, 1.68, 0.02], [0.14, 0.14, 0.04, 0x2a2624, -0.3, 0.9, 0.32], [0.18, 0.1, 0.04, 0x2a2624, 0.25, 0.7, 0.32]]), mat);
    this.soot.visible = false;
    this.groin.g.add(this.soot);
  }
  setSoot(on) { this.soot.visible = on; }
  setShown(on) {
    if (this.shown === on && !this.hop) return;
    this.shown = on;
    if (on) this.hop = null;
    this.groin.g.visible = on;
    this.obj.active = on;
    if (!on && this.obj.labelEl) this.obj.labelEl.style.display = 'none';
  }
  // After the wow: Lingot hops into the portal and disappears ("Wouuuch!").
  jumpIn() { this.hop = { k: 0, from: this.groin.g.position.clone() }; this.obj.active = false; if (this.obj.labelEl) this.obj.labelEl.style.display = 'none'; }
  update(dt) {
    if (!this.groin.g.visible) return;
    if (this.hop) {
      const h = this.hop;
      h.k += dt;
      const u = Math.min(1, h.k / 1.1), to = new THREE.Vector3(PORTAL_IN.x, this.s.groundAt(PORTAL_IN.x, PORTAL_IN.z) + 1.2, PORTAL_IN.z);
      const p = this.groin.g.position.lerpVectors(h.from, to, u);
      p.y += Math.sin(u * Math.PI) * 2.2;
      this.groin.g.rotation.y += dt * 12;
      this.groin.g.scale.setScalar(Math.max(0.05, 1 - Math.max(0, u - 0.6) * 2.4));
      if (u >= 1) { this.groin.g.visible = false; this.groin.g.scale.setScalar(1); this.groin.g.position.copy(h.from); this.hop = null; this.shown = false; this.onGone?.(); }
      return;
    }
    this.groin.update(dt);
  }
}

// The golden shoe on its little red cushion, in the cottage (session 1's trophy).
export function buildShoeStand() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.3 });
  const stand = new THREE.Mesh(model([[0.5, 0.5, 0.5, 0x7a4a22, 0, 0.25, 0], [0.56, 0.06, 0.56, 0x9a6a32, 0, 0.52, 0], [0.44, 0.1, 0.44, 0xc8282a, 0, 0.6, 0]]), mat);
  const shoe = new THREE.Mesh(itemGeo('shoe'), mat);
  shoe.position.y = 0.65; shoe.rotation.y = -0.8; shoe.scale.setScalar(1.2);
  g.add(stand, shoe);
  g.userData.shoe = shoe;
  g.traverse((o) => { o.userData.dynamic = true; o.castShadow = o.isMesh; });
  return g;
}

export const GWX = {
  fr: {
    name: 'Les Groins d’or',
    meet: 'Un Groin d’or ! Il regarde ton sac avec de grands yeux… Touche-le !',
    wow: 'Groin groin ! De l’or ?! Ses yeux sortent de sa tête !',
    hello: 'Je suis Lingot, un Groin d’or ! Nous adorons l’or ! Viens au marché des Groins d’or, dans le Monde de feu. Suis-moi dans le portail !',
    follow: 'Lingot a sauté dans le portail de feu ! Touche le portail pour le suivre !',
    followOff: 'Lingot a sauté dans le portail de feu ! Touche le portail et épelle un mot pour l’ouvrir !',
    arriveFirst: 'Bienvenue au marché des Groins d’or ! Ils t’attendent sur les rives. Chaque mot bien écrit devient une pièce d’or : donne-la, et regarde ce qu’ils te donnent !',
    arrive: 'En route pour le marché des Groins d’or !',
    trade: 'Un Groin d’or ! Il veut une pièce d’or !',
    tradeTitle: 'L’échange', tradeInstr: 'Épelle ce mot : il devient une pièce d’or !', tradeLead: 'Une pièce d’or pour le Groin ! Écoute : ',
    coin: 'Ta pièce d’or s’envole vers le Groin !',
    ooh: 'Ooooh ! De l’or !',
    bite: 'Croc ! Il croque la pièce… Aïe, ma dent ! C’est dur, l’or !',
    items: {
      shoe: 'Il te donne… une chaussure dorée ! Une seule : il a gardé l’autre !',
      feather: 'Il te donne… une plume rose ! Elle chatouille !',
      duck: 'Il te donne… un canard en caoutchouc ! Coin-coin !',
      sock: 'Il te donne… une vieille chaussette trouée ! Beurk, elle sent le cochon !',
      mushroom: 'Il te donne… un champignon qui éternue ! Atchoum !',
      scroll: 'Il te donne… la recette du seau d’eau ! Elle servira à ton prochain retour.',
      diamond: 'Il te donne… deux gros diamants ! Un vrai trésor !',
    },
    names: { shoe: 'chaussure dorée', feather: 'plume rose', duck: 'canard en caoutchouc', sock: 'chaussette trouée', mushroom: 'champignon qui éternue', scroll: 'recette du seau d’eau', diamond: 'diamants' },
    dogSock: (n) => `${n} renifle la chaussette… Atchoum !`,
    done1: 'Bravo ! Sept échanges avec les Groins d’or ! Ta chaussure dorée t’attend dans ta chaumière. À ton prochain retour, Lingot a besoin de toi dans la forteresse !',
    shoe: 'La chaussure dorée d’un Groin d’or ! Une seule… il a gardé l’autre pour danser !',
    partTwo: 'Lingot t’appelle : des Flammèches ont envahi la forteresse du Monde de feu ! Va au portail de feu !',
    arrive4: 'Lingot t’attend dans la forteresse ! Mais d’abord, il te faut un seau d’eau !',
    bucket: 'Le stand de l’eau fraîche ! Ce Groin d’or a la recette du seau d’eau.',
    bucketTitle: 'Le seau d’eau', bucketInstr: 'Épelle ce mot pour remplir ton seau d’eau !', bucketLead: 'Remplis ton seau d’eau ! Écoute : ',
    bucketGot: 'Hop ! Voici ton seau d’eau, fait avec la recette des Groins !',
    quay4: 'Le quai ! Lingot t’attend dans la cour de la forteresse. En avant, avec ton seau !',
    court: 'Oh là là ! Six Flammèches dans la cour de la forteresse ! Éteins-les avec ton seau d’eau !',
    flame: 'Une Flammèche ! Grrr… Atchoum ! Elle éternue des étincelles !',
    flameTitle: 'La Flammèche', flameInstr: 'Épelle ce mot pour arroser la Flammèche !', flameLead: 'Arrose la Flammèche ! Écoute : ',
    flameOut: (k, n) => `Pschhh ! La Flammèche devient un petit nuage qui boude ! ${k} sur ${n} !`,
    sulk: 'Hmpf ! Les six petits nuages boudent sur les murs… et ils éternuent ! Atchoum !',
    lair: 'Lingot te montre une porte sombre : « Là, c’est le repaire du Dragon de lave ! »',
    snore: 'Ronnnfl… pschhh… Chut ! Le dragon dort. Lingot dit : « Reviens demain, avec tout ton courage ! »',
    done2: 'Bravo ! Tu as sauvé la forteresse ! Lingot est ton ami. Demain, il te montrera le Dragon de lave…',
    hen: 'Cot cot ! Cocotte était assise sur la pile d’or… elle se prenait pour une reine !',
    notYet: 'touche le Groin d’or, à côté du portail de feu !',
    lines1: (t, T) => `🐷 Échanges avec les Groins d’or : ${t}/${T}`,
    itemsLine: (l) => `🎒 Tu as reçu : ${l}`,
    lines2: (b, f, F, l) => `🪣 Seau d’eau : ${b ? '✓' : '…'} · 🔥 Flammèches éteintes : ${f}/${F} · 🐉 repaire du dragon : ${l ? '✓' : '…'}`,
    shoeLine: '👟 Ta chaussure dorée est dans la chaumière ✓',
    friendLine: '🐷 Lingot le Groin d’or est ton ami ✓',
  },
  en: {
    name: 'The Groins d’or',
    meet: 'A Groin d’or! He is staring at your bag with big eyes… Touch him!',
    wow: 'Oink oink! Gold?! His eyes are popping out of his head!',
    hello: 'I am Lingot, a Groin d’or! We love gold! Come to the market of the Groins d’or, in the Fire World. Follow me into the portal!',
    follow: 'Lingot jumped into the fire portal! Touch the portal to follow him!',
    followOff: 'Lingot jumped into the fire portal! Touch the portal and spell a word to open it!',
    arriveFirst: 'Welcome to the market of the Groins d’or! They are waiting for you on the banks. Each word you spell right becomes a gold coin: give it, and see what they give you!',
    arrive: 'Off to the market of the Groins d’or!',
    trade: 'A Groin d’or! He wants a gold coin!',
    tradeTitle: 'The trade', tradeInstr: 'Spell this word: it turns into a gold coin!', tradeLead: 'A gold coin for the Groin! Listen: ',
    coin: 'Your gold coin flies to the Groin!',
    ooh: 'Ooooh! Gold!',
    bite: 'Chomp! He bites the coin… Ouch, my tooth! Gold is hard!',
    items: {
      shoe: 'He gives you… a golden shoe! Just one: he kept the other one!',
      feather: 'He gives you… a pink feather! It tickles!',
      duck: 'He gives you… a rubber duck! Quack quack!',
      sock: 'He gives you… an old sock with a hole! Yuck, it smells like a pig!',
      mushroom: 'He gives you… a mushroom that sneezes! Achoo!',
      scroll: 'He gives you… the recipe for a bucket of water! You will need it next time.',
      diamond: 'He gives you… two big diamonds! A real treasure!',
    },
    names: { shoe: 'golden shoe', feather: 'pink feather', duck: 'rubber duck', sock: 'sock with a hole', mushroom: 'sneezing mushroom', scroll: 'bucket recipe', diamond: 'diamonds' },
    dogSock: (n) => `${n} sniffs the sock… Achoo!`,
    done1: 'Great job! Seven trades with the Groins d’or! Your golden shoe is waiting for you in your cottage. Next time, Lingot needs you in the fortress!',
    shoe: 'The golden shoe of a Groin d’or! Just one… he kept the other one for dancing!',
    partTwo: 'Lingot is calling you: Flammèches have taken over the fortress of the Fire World! Go to the fire portal!',
    arrive4: 'Lingot is waiting for you in the fortress! But first, you need a bucket of water!',
    bucket: 'The fresh water stand! This Groin d’or has the recipe for a bucket of water.',
    bucketTitle: 'The bucket of water', bucketInstr: 'Spell this word to fill your bucket of water!', bucketLead: 'Fill your bucket of water! Listen: ',
    bucketGot: 'Ta-da! Here is your bucket of water, made with the Groins’ recipe!',
    quay4: 'The dock! Lingot is waiting for you in the fortress courtyard. Let’s go, with your bucket!',
    court: 'Oh my! Six Flammèches in the fortress courtyard! Put them out with your bucket of water!',
    flame: 'A Flammèche! Grrr… Achoo! It sneezes sparks!',
    flameTitle: 'The Flammèche', flameInstr: 'Spell this word to splash the Flammèche!', flameLead: 'Splash the Flammèche! Listen: ',
    flameOut: (k, n) => `Pssshh! The Flammèche turns into a little cloud that sulks! ${k} of ${n}!`,
    sulk: 'Hmph! The six little clouds are sulking on the walls… and sneezing! Achoo!',
    lair: 'Lingot shows you a dark door: “There, that is the lair of the Lava Dragon!”',
    snore: 'Snorrre… pssshh… Shh! The dragon is asleep. Lingot says: “Come back tomorrow, with all your courage!”',
    done2: 'Great job! You saved the fortress! Lingot is your friend. Tomorrow, he will show you the Lava Dragon…',
    hen: 'Cluck cluck! Cocotte was sitting on the pile of gold… she thought she was a queen!',
    notYet: 'touch the Groin d’or, next to the fire portal!',
    lines1: (t, T) => `🐷 Trades with the Groins d’or: ${t}/${T}`,
    itemsLine: (l) => `🎒 You got: ${l}`,
    lines2: (b, f, F, l) => `🪣 Bucket of water: ${b ? '✓' : '…'} · 🔥 Flammèches put out: ${f}/${F} · 🐉 dragon’s lair: ${l ? '✓' : '…'}`,
    shoeLine: '👟 Your golden shoe is in the cottage ✓',
    friendLine: '🐷 Lingot the Groin d’or is your friend ✓',
  },
};
