// Chats et loups apprivoisables (J18, v1.36.0). Session 1: east of the cottage, the cats' basket: three
// kittens asleep inside (the wow: touch it and miaou, they leap out one after the other, hearts flying).
// The fishmonger's crate next to it: a word, three fish. Give a fish to a cat and spell a word: it eats
// (miam !), purrs (ronron !) and becomes your friend; choose its name out of three and spell it (at 5,
// its first letter). Touch a tamed cat to stroke it: it purrs… and sometimes jumps on the hero's head
// like on a throne (the gag). Tamed cats sleep in their basket at night.
// Session 2: in the forest, the wolves' den and its pile of bones: a word, three bones. Give a bone and
// spell a word: the wolf crunches it and becomes your friend (a name to spell too). Then choose who
// comes on the adventure with you (the dog always, plus one cat or one wolf: touch it). At night the
// wolves howl at the moon, and a wolf who goes with you hunts the zombies. Each morning, a cat leaves a
// present in front of the basket: a fish… or an old boot. And the super force (powers.js): at night, a
// hard word or the power stone, one punch and pof! the zombie spins away (5 for the night challenge).
// Spelling only; each animal is three merged, vertex-coloured meshes (body, head, tail), hidden when far.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model, legs4, eyes } from './fauna.js';

export const BASKET = { x: 12.4, z: 19.4 }; // the cats' basket, east of the cottage
export const FISH = { x: 14.6, z: 17.2 }; // the fishmonger's crate
export const GIFT_AT = { x: 12.9, z: 18.0 }; // where the morning present lies
export const DEN = { x: -70.6, z: 22.6 }; // the wolves' den, in a clearing of the forest (its mouth faces east)
export const WOLF_HOME = { x: -67.6, z: 23.6, r: 3.0 };
export const BONES = { x: -66.2, z: 21.0 }; // the pile of bones in front of the den
export const CAT_N = 3, WOLF_N = 3, POF_GOAL = 5;
// The six animals: three cats, three wolves (the third one a cub).
export const PALS = [
  { kind: 'cat', coat: 0xf0a040, stripe: 0xc87020, belly: 0xffe0b0, eye: 0x3a8a3a },
  { kind: 'cat', coat: 0x8a8e96, stripe: 0x5a5e66, belly: 0xd8dade, eye: 0xe0b020 },
  { kind: 'cat', coat: 0x2a2a30, stripe: 0x2a2a30, belly: 0xf4f4f4, eye: 0x7ad04a },
  { kind: 'wolf', coat: 0xa8aab0, belly: 0xdcdcdc, eye: 0xf0b030 },
  { kind: 'wolf', coat: 0xeef0f4, belly: 0xffffff, eye: 0x4aa8e8 },
  { kind: 'wolf', coat: 0x4a4a52, belly: 0x8a8a92, eye: 0xf0b030, cub: true },
];
// The names to choose from (spelt in small letters, shown with a capital).
export const NAMES = {
  cat: { fr: ['miel', 'lune', 'plume', 'neige', 'pompon', 'moka'], en: ['honey', 'moon', 'feather', 'snow', 'button', 'mocha'] },
  wolf: { fr: ['nuit', 'vent', 'roc', 'orage', 'flocon', 'tonnerre'], en: ['night', 'wind', 'rock', 'storm', 'flake', 'thunder'] },
};
export const cap = (n) => { const w = typeof n === 'string' ? n : ''; return w ? w[0].toLocaleUpperCase('fr-FR') + w.slice(1) : ''; };

export const PALX = {
  fr: {
    name: 'Chats et loups', basket: 'Panier des chats', crate: 'Caisse du poissonnier', pile: 'Tas d’os', gift: 'Cadeau',
    cat: 'Chat', wolf: 'Loup',
    basketSay: 'Un panier de chats ! Touche-le pour voir qui dort dedans…',
    wake: 'Miaou ! Trois chatons sortent du panier ! Ils ont faim… Va chercher des poissons à la caisse du poissonnier !',
    crateSay: 'La caisse du poissonnier ! Touche-la et épelle un mot : tu auras des poissons pour les chats.',
    crateFirst: 'D’abord, touche le panier des chats !',
    crateTitle: 'Caisse du poissonnier', crateInstr: 'Épelle le mot : tu auras trois poissons.', crateLead: 'Pour avoir des poissons, écris :',
    gotFish: (n) => `🐟 Et voilà : ${n} poissons ! Donne un poisson à un chat : touche-le.`,
    needFish: 'Ce chat a faim… Va chercher un poisson à la caisse du poissonnier !',
    tameTitle: { cat: 'Apprivoiser un chat', wolf: 'Apprivoiser un loup' },
    tameInstr: { cat: 'Épelle le mot : le chat mange ton poisson et devient ton ami.', wolf: 'Épelle le mot : le loup mange ton os et devient ton ami.' },
    tameLead: { cat: 'Pour donner le poisson, écris :', wolf: 'Pour donner l’os, écris :' },
    tamed: { cat: 'Miam ! Le chat mange le poisson… Ronron ! C’est ton ami ! Choisis son nom :', wolf: 'Crac, crac ! Le loup ronge l’os… Aouuuh ! C’est ton ami ! Choisis son nom :' },
    nameTitle: { cat: 'Le nom du chat', wolf: 'Le nom du loup' },
    nameInstr: 'Écris son nom !', nameLetterInstr: 'Écris la première lettre de son nom !',
    letter: (L, w) => `La lettre ${L}… comme dans ${cap(w)}.`,
    nameLead: 'Son nom :', nameLetterLead: 'La première lettre de son nom :',
    named: { cat: (n) => `${cap(n)} ! Ton chat s’appelle ${cap(n)}. Caresse-le : touche-le !`, wolf: (n) => `${cap(n)} ! Ton loup s’appelle ${cap(n)}.` },
    purr: (n) => `Ronron… ${cap(n)} est content !`,
    wag: (n) => `${cap(n)} remue la queue ! Aouh !`,
    onHead: (n) => `Oh ! ${cap(n)} saute sur ta tête ! Il se croit sur un trône !`,
    catsLeft: (k) => `Encore ${k} chat${k > 1 ? 's' : ''} à apprivoiser !`,
    wolvesLeft: (k) => `Encore ${k} loup${k > 1 ? 's' : ''} à apprivoiser !`,
    done1: 'Trois chats apprivoisés ! Bravo ! La nuit, ils dorment dans leur panier. Reviens bientôt : des loups vivent dans la forêt…',
    soon: 'Reviens bientôt : des loups t’attendent dans la forêt !',
    partTwo: 'Des loups vivent dans la forêt, devant leur tanière ! Prends des os et apprivoise-les. Ensuite, tu choisiras qui part à l’aventure avec toi !',
    pileSay: 'Le tas d’os des loups ! Touche-le et épelle un mot : tu auras des os pour les loups.',
    denLater: 'La tanière des loups… Ils sont timides. Reviens bientôt !',
    pileTitle: 'Tas d’os', pileInstr: 'Épelle le mot : tu auras trois os.', pileLead: 'Pour avoir des os, écris :',
    gotBones: (n) => `🦴 Et voilà : ${n} os ! Donne un os à un loup : touche-le.`,
    needBone: 'Ce loup a faim… Prends un os sur le tas, devant la tanière !',
    wolvesDone: 'Trois loups apprivoisés ! Aouuuh ! La nuit, ils hurlent à la lune.',
    choose: 'Choisis qui part à l’aventure avec toi ! Touche un chat ou un loup : il te suivra, avec ton chien.',
    comes: (n, dog) => `${cap(n)} part à l’aventure avec toi !${dog ? ' Et ton chien aussi !' : ''}`,
    hunter: 'Un loup qui part avec toi chasse les zombies, la nuit !',
    night: 'C’est la nuit ! Touche la pierre des pouvoirs, ou réussis un mot difficile du premier coup : tu auras la super force ! Un coup de poing et… pof !',
    pof: 'Pof !',
    pofCount: (n) => `Pof ! ${n} sur ${POF_GOAL} !`,
    pofDone: 'Cinq zombies envolés ! Super force ! Tu es le héros de la nuit !',
    hunt: (n) => `${cap(n)} chasse un zombie !`,
    giftMorning: (n) => `Bonjour ! ${cap(n)} a laissé un cadeau devant le panier…`,
    giftFish: (n) => `${cap(n)} t’a apporté un cadeau : un poisson ! Merci ${cap(n)} !`,
    giftBoot: (n) => `${cap(n)} t’a apporté un cadeau : une vieille botte ! Euh… merci ${cap(n)} !`,
    done2: 'Chats, loups et super force : bravo, tu es l’ami des animaux !',
    notYet: 'touche le panier des chats, à côté de ta maison.',
    lines1: (n, names) => `🐱 Chats apprivoisés : ${n}/${CAT_N}${names ? ` (${names})` : ''}`,
    lines2: (n, names, pof) => `🐺 Loups apprivoisés : ${n}/${WOLF_N}${names ? ` (${names})` : ''} · 💪 Zombies envolés : ${Math.min(pof, POF_GOAL)}/${POF_GOAL}`,
    buddy: (n) => `🐾 Avec toi : ${cap(n)}`,
    gifts: (f, b) => `🎁 Cadeaux : ${f} poisson${f > 1 ? 's' : ''}, ${b} botte${b > 1 ? 's' : ''}`,
  },
  en: {
    name: 'Cats and wolves', basket: 'Cats’ basket', crate: 'Fishmonger’s crate', pile: 'Pile of bones', gift: 'Present',
    cat: 'Cat', wolf: 'Wolf',
    basketSay: 'A basket of cats! Touch it to see who is sleeping inside…',
    wake: 'Meow! Three kittens jump out of the basket! They are hungry… Go and get some fish from the fishmonger’s crate!',
    crateSay: 'The fishmonger’s crate! Touch it and spell a word: you will get fish for the cats.',
    crateFirst: 'First, touch the cats’ basket!',
    crateTitle: 'Fishmonger’s crate', crateInstr: 'Spell the word: you will get three fish.', crateLead: 'To get fish, write:',
    gotFish: (n) => `🐟 Here you are: ${n} fish! Give a fish to a cat: touch it.`,
    needFish: 'This cat is hungry… Go and get a fish from the fishmonger’s crate!',
    tameTitle: { cat: 'Tame a cat', wolf: 'Tame a wolf' },
    tameInstr: { cat: 'Spell the word: the cat eats your fish and becomes your friend.', wolf: 'Spell the word: the wolf eats your bone and becomes your friend.' },
    tameLead: { cat: 'To give the fish, write:', wolf: 'To give the bone, write:' },
    tamed: { cat: 'Yum! The cat eats the fish… Purr! It is your friend! Choose its name:', wolf: 'Crunch, crunch! The wolf chews the bone… Awooo! It is your friend! Choose its name:' },
    nameTitle: { cat: 'The cat’s name', wolf: 'The wolf’s name' },
    nameInstr: 'Write its name!', nameLetterInstr: 'Write the first letter of its name!',
    letter: (L, w) => `The letter ${L}… as in ${cap(w)}.`,
    nameLead: 'Its name:', nameLetterLead: 'The first letter of its name:',
    named: { cat: (n) => `${cap(n)}! Your cat is called ${cap(n)}. Stroke it: touch it!`, wolf: (n) => `${cap(n)}! Your wolf is called ${cap(n)}.` },
    purr: (n) => `Purr… ${cap(n)} is happy!`,
    wag: (n) => `${cap(n)} wags its tail! Woof!`,
    onHead: (n) => `Oh! ${cap(n)} jumps on your head! It thinks it is on a throne!`,
    catsLeft: (k) => `${k} more cat${k > 1 ? 's' : ''} to tame!`,
    wolvesLeft: (k) => `${k} more wolf${k > 1 ? 'ves' : ''} to tame!`,
    done1: 'Three cats tamed! Great job! At night they sleep in their basket. Come back soon: wolves live in the forest…',
    soon: 'Come back soon: wolves are waiting for you in the forest!',
    partTwo: 'Wolves live in the forest, in front of their den! Take some bones and tame them. Then you will choose who comes on the adventure with you!',
    pileSay: 'The wolves’ pile of bones! Touch it and spell a word: you will get bones for the wolves.',
    denLater: 'The wolves’ den… They are shy. Come back soon!',
    pileTitle: 'Pile of bones', pileInstr: 'Spell the word: you will get three bones.', pileLead: 'To get bones, write:',
    gotBones: (n) => `🦴 Here you are: ${n} bones! Give a bone to a wolf: touch it.`,
    needBone: 'This wolf is hungry… Take a bone from the pile, in front of the den!',
    wolvesDone: 'Three wolves tamed! Awooo! At night they howl at the moon.',
    choose: 'Choose who comes on the adventure with you! Touch a cat or a wolf: it will follow you, with your dog.',
    comes: (n, dog) => `${cap(n)} comes on the adventure with you!${dog ? ' And your dog too!' : ''}`,
    hunter: 'A wolf who comes with you hunts the zombies at night!',
    night: 'It is night! Touch the power stone, or get a hard word right the first time: you will get super strength! One punch and… poof!',
    pof: 'Poof!',
    pofCount: (n) => `Poof! ${n} of ${POF_GOAL}!`,
    pofDone: 'Five zombies sent flying! Super strength! You are the hero of the night!',
    hunt: (n) => `${cap(n)} hunts a zombie!`,
    giftMorning: (n) => `Good morning! ${cap(n)} left a present in front of the basket…`,
    giftFish: (n) => `${cap(n)} brought you a present: a fish! Thank you ${cap(n)}!`,
    giftBoot: (n) => `${cap(n)} brought you a present: an old boot! Er… thank you ${cap(n)}!`,
    done2: 'Cats, wolves and super strength: great job, you are the animals’ friend!',
    notYet: 'touch the cats’ basket, next to your house.',
    lines1: (n, names) => `🐱 Cats tamed: ${n}/${CAT_N}${names ? ` (${names})` : ''}`,
    lines2: (n, names, pof) => `🐺 Wolves tamed: ${n}/${WOLF_N}${names ? ` (${names})` : ''} · 💪 Zombies sent flying: ${Math.min(pof, POF_GOAL)}/${POF_GOAL}`,
    buddy: (n) => `🐾 With you: ${cap(n)}`,
    gifts: (f, b) => `🎁 Presents: ${f} fish, ${b} boot${b > 1 ? 's' : ''}`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const rnd = (a, b) => a + Math.random() * (b - a);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// A cat or a wolf: body (with its legs), head (pivot at the neck) and tail (pivot at the rump).
function buildPal(d) {
  const g = new THREE.Group();
  const c = d.coat, b = d.belly;
  let body, head, tail, headAt, tailAt;
  if (d.kind === 'cat') {
    body = [[0.26, 0.24, 0.56, c, 0, 0.32, 0], [0.2, 0.06, 0.3, b, 0, 0.2, 0.08], [0.27, 0.05, 0.1, d.stripe, 0, 0.45, 0.05], [0.27, 0.05, 0.1, d.stripe, 0, 0.45, -0.15], ...legs4(0.07, 0.22, 0.08, 0.2, c)];
    head = [[0.26, 0.24, 0.24, c, 0, 0.06, 0.06], [0.14, 0.08, 0.04, b, 0, -0.02, 0.18], [0.07, 0.09, 0.04, c, -0.08, 0.22, 0.02], [0.07, 0.09, 0.04, c, 0.08, 0.22, 0.02], [0.04, 0.03, 0.02, 0xff8aa0, 0, 0.03, 0.19], ...eyes(0.09, 0.185, 0.065, d.eye, 0.055)];
    tail = [[0.06, 0.42, 0.06, c, 0, 0.21, 0]];
    headAt = [0, 0.44, 0.28]; tailAt = [0, 0.4, -0.27];
  } else {
    body = [[0.42, 0.42, 0.95, c, 0, 0.55, 0], [0.44, 0.24, 0.5, b, 0, 0.42, 0.1], [0.46, 0.18, 0.3, c, 0, 0.8, 0.25], ...legs4(0.12, 0.36, 0.14, 0.32, b)];
    head = [[0.4, 0.36, 0.38, c, 0, 0.04, 0.05], [0.2, 0.16, 0.22, b, 0, -0.06, 0.3], [0.08, 0.06, 0.04, 0x222222, 0, -0.02, 0.42], [0.1, 0.16, 0.06, c, -0.13, 0.28, 0.01], [0.1, 0.16, 0.06, c, 0.13, 0.28, 0.01], ...eyes(0.09, 0.245, 0.1, d.eye, 0.07)];
    tail = [[0.14, 0.14, 0.52, c, 0, 0, -0.24], [0.12, 0.12, 0.12, b, 0, 0, -0.52]];
    headAt = [0, 0.74, 0.55]; tailAt = [0, 0.7, -0.46];
  }
  const mk = (boxes) => { const m = new THREE.Mesh(model(boxes), MAT); m.castShadow = d.kind === 'wolf'; return m; };
  const bm = mk(body), hp = new THREE.Group(), hm = mk(head), tp = new THREE.Group(), tm = mk(tail);
  hp.position.set(...headAt); hp.add(hm);
  tp.position.set(...tailAt); tp.add(tm);
  g.add(bm, hp, tp);
  g.scale.setScalar(d.cub ? 0.72 : d.kind === 'cat' ? 1.3 : 1); // (the kittens a little bigger than the island's cats: easier to see and touch)
  g.userData.dynamic = true;
  return { g, body: bm, head: hp, tail: tp };
}

function wicker(r, h) {
  const g = new THREE.Group();
  const w = new THREE.MeshStandardMaterial({ color: 0xc8904a, roughness: 0.95 });
  const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, h, 18, 1, true), w);
  side.material.side = THREE.DoubleSide;
  side.position.y = h / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 20), new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.95 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = h;
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.05, 18), w);
  floor.position.y = 0.03;
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.82, 0.12, 18), new THREE.MeshStandardMaterial({ color: 0xd84a5a, roughness: 0.9 }));
  cushion.position.y = 0.1;
  g.add(side, rim, floor, cushion);
  return g;
}
function fishMesh(color = 0x6a9ad0) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.42), m);
  const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.1), m);
  t.position.z = -0.24;
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0x111111 }));
  e.position.set(0, 0.03, 0.15);
  g.add(b, t, e);
  return g;
}
function boneMesh() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.8 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.44, 6), m);
  s.rotation.z = Math.PI / 2;
  g.add(s);
  for (const x of [-0.23, 0.23]) for (const z of [-0.05, 0.05]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), m); k.position.set(x, 0, z); g.add(k); }
  return g;
}
function bootMesh() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x6a4228, roughness: 0.9 });
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.18), m);
  leg.position.y = 0.2;
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.34), m);
  foot.position.set(0, 0.06, 0.08);
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.03, 0.35), new THREE.MeshStandardMaterial({ color: 0x2a2018 }));
  sole.position.set(0, 0.015, 0.08);
  g.add(leg, foot, sole);
  g.rotation.z = 1.25; // lying on its side
  return g;
}

export class PalsManager {
  constructor(s) {
    this.s = s;
    this.t = 0;
    this.st = { open: false, p2: false, tamed: Array(PALS.length).fill(false), names: Array(PALS.length).fill(null), companion: null, gift: null, food: { cat: 0, wolf: 0 } };
    // The basket and the fishmonger's crate (village).
    const gy = (p) => s.groundAt(p.x, p.z);
    this.basket = wicker(0.72, 0.34);
    this.basket.position.set(BASKET.x, gy(BASKET), BASKET.z);
    this.crate = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.9 });
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), wood); cr.position.y = 0.25; cr.castShadow = true;
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.5), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.3 })); ice.position.y = 0.5;
    this.crate.add(cr, ice);
    [[-0.22, 0.04, 0x6a9ad0], [0.02, -0.08, 0x8ab0c8], [0.24, 0.06, 0xd08a6a]].forEach(([x, z, c], i) => { const f = fishMesh(c); f.position.set(x, 0.58, z); f.rotation.set(0, 0.3 - i * 0.4, Math.PI / 2); this.crate.add(f); });
    this.crate.position.set(FISH.x, gy(FISH), FISH.z);
    this.crate.rotation.y = -0.6;
    // The wolves' den (forest): a pile of rocks around a dark mouth, and the bones in front.
    this.den = new THREE.Group();
    const rock = new THREE.MeshStandardMaterial({ color: 0x7a7a74, roughness: 1, flatShading: true });
    [[0, 1.1, 0, 1.25], [-0.2, 0.6, -1.1, 0.9], [-0.2, 0.6, 1.1, 0.9], [-0.7, 1.6, 0, 0.9], [0.3, 0.3, -1.5, 0.6], [0.3, 0.3, 1.5, 0.6]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rock); m.position.set(x, y, z); m.castShadow = true; this.den.add(m); });
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.62, 14), new THREE.MeshBasicMaterial({ color: 0x0c0a0a }));
    mouth.position.set(1.02, 0.55, 0); mouth.rotation.y = Math.PI / 2; mouth.scale.y = 1.1;
    this.den.add(mouth);
    this.den.position.set(DEN.x, gy(DEN), DEN.z);
    this.pile = new THREE.Group();
    [[0, 0.06, 0, 0.3], [0.18, 0.06, 0.12, -0.6], [-0.15, 0.06, 0.16, 1.1], [0.05, 0.16, 0.05, 2.2], [-0.05, 0.06, -0.18, 0.9]].forEach(([x, y, z, r]) => { const b = boneMesh(); b.position.set(x, y, z); b.rotation.y = r; this.pile.add(b); });
    // (The bones share one material: merged into a single mesh, one draw call.)
    this.pile.updateMatrixWorld(true);
    const geos = [];
    this.pile.traverse((o) => { if (o.isMesh) geos.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); });
    const boneMat = this.pile.children[0].children[0].material;
    this.pile = new THREE.Mesh(mergeGeometries(geos.map((g) => g.index ? g.toNonIndexed() : g)), boneMat);
    this.pile.position.set(BONES.x, gy(BONES), BONES.z);
    // The morning present (a fish or an old boot), and the food the animal eats.
    this.giftFish = fishMesh(0x6a9ad0); this.giftBoot = bootMesh();
    this.gift = new THREE.Group(); this.gift.add(this.giftFish, this.giftBoot);
    this.gift.position.set(GIFT_AT.x, gy(GIFT_AT) + 0.1, GIFT_AT.z);
    this.gift.visible = false;
    this.snack = { cat: fishMesh(0x8ab0c8), wolf: boneMesh() };
    for (const m of Object.values(this.snack)) { m.visible = false; s.scene.add(m); }
    for (const m of [this.basket, this.crate, this.den, this.pile, this.gift]) { m.userData.dynamic = true; s.scene.add(m); }
    // The animals.
    this.pals = PALS.map((d, i) => {
      const parts = buildPal(d);
      const home = d.kind === 'cat' ? { x: BASKET.x + 0.6, z: BASKET.z + 0.6, r: 3.0 } : WOLF_HOME;
      const a = { i, d, ...parts, home, mode: d.kind === 'cat' ? 'basket' : 'den', target: null, wait: rnd(0, 3), t: rnd(0, 10), hop: null, eatT: 0, joyT: 0, howlT: 0, lunge: null, huntCool: 0, sitT: 0 };
      this._toRest(a, true);
      s.scene.add(a.g);
      a.obj = s._addInteractable({ kind: 'pal', pal: i, wolf: d.kind === 'wolf', worldPos: a.g.position.clone(), iconY: d.kind === 'cat' ? 1.2 : 1.5, reach: 2.4, hitRadius: d.kind === 'cat' ? 0.7 : 0.85, active: false });
      return a;
    });
    this.basketObj = s._addInteractable({ kind: 'catbasket', worldPos: new THREE.Vector3(BASKET.x, gy(BASKET), BASKET.z), iconY: 1.3, reach: 2.4, hitRadius: 0.9 });
    this.crateObj = s._addInteractable({ kind: 'fishcrate', worldPos: new THREE.Vector3(FISH.x, gy(FISH), FISH.z), iconY: 1.4, reach: 2.2, hitRadius: 0.8, active: false });
    this.pileObj = s._addInteractable({ kind: 'bonepile', worldPos: new THREE.Vector3(BONES.x, gy(BONES), BONES.z), iconY: 1.2, reach: 2.2, hitRadius: 0.8, active: false });
    this.giftObj = s._addInteractable({ kind: 'palgift', worldPos: new THREE.Vector3(GIFT_AT.x, gy(GIFT_AT), GIFT_AT.z), iconY: 1.0, reach: 2.0, hitRadius: 0.6, active: false });
    this.ride = null; // a cat on the hero's head
    this.nightHowl = 0;
  }
  // Where an animal rests: the cats curled up in the basket, the wolves lying in front of the den.
  _restSpot(a) {
    if (a.d.kind === 'cat') { const k = a.i; const ang = k * 2.1 + 0.4; return { x: BASKET.x + Math.cos(ang) * 0.34, z: BASKET.z + Math.sin(ang) * 0.34, y: 0.16, ry: ang + Math.PI / 2 }; }
    const k = a.i - CAT_N; return { x: DEN.x + 1.7 + (k === 1 ? 0.2 : 0), z: DEN.z - 0.9 + k * 0.9, y: 0, ry: Math.PI / 2 + (k - 1) * 0.3 };
  }
  _toRest(a, snap = false) {
    const r = this._restSpot(a), s = this.s;
    if (snap) { a.g.position.set(r.x, s.groundAt(r.x, r.z) + r.y, r.z); a.g.rotation.y = r.ry; }
    return r;
  }
  setState(st) {
    const prev = this.st.companion;
    Object.assign(this.st, st);
    if (prev !== null && prev !== this.st.companion) {
      const a = this.pals[prev], s = this.s;
      if (this.ride?.i === prev) this.endRide();
      if (a && !a.hop) { const ang = Math.random() * Math.PI * 2, x = a.home.x + Math.cos(ang) * 1.2, z = a.home.z + Math.sin(ang) * 1.2; if (!s._checkCollision(x, z)) a.g.position.set(x, s.groundAt(x, z), z); else a.g.position.set(a.home.x, s.groundAt(a.home.x, a.home.z), a.home.z); a.mode = 'wander'; a.target = null; }
    }
    const { open, p2, tamed } = this.st;
    this.crateObj.active = open; this.crateObj.iconHolder.visible = open;
    this.pileObj.active = p2; this.pileObj.iconHolder.visible = p2;
    this.basketObj.active = !open; this.basketObj.iconHolder.visible = !open;
    for (const a of this.pals) {
      const on = a.d.kind === 'cat' ? open : p2;
      a.obj.active = on && a.mode !== 'head'; a.obj.iconHolder.visible = on && !tamed[a.i] && a.mode !== 'head'; // (no icon or name hiding the cat on the hero's head)
      if (a.mode === 'basket' && open && a.d.kind === 'cat') a.mode = 'wander';
      if (a.mode === 'den' && p2) a.mode = 'wander';
    }
    const g = this.st.gift;
    this.gift.visible = !!g; this.giftFish.visible = g === 'fish'; this.giftBoot.visible = g === 'boot';
    this.giftObj.active = !!g; this.giftObj.iconHolder.visible = !!g;
  }
  // The wow: the three kittens leap out of the basket, one after the other.
  wake() {
    const s = this.s;
    this.pals.filter((a) => a.d.kind === 'cat').forEach((a, k) => {
      const ang = -0.6 + k * 1.1, d = 1.6 + k * 0.3;
      const to = { x: BASKET.x + Math.cos(ang) * d, z: BASKET.z + Math.sin(ang) * d };
      a.mode = 'out';
      a.outDelay = 0.35 + k * 0.55;
      a.hop = { from: a.g.position.clone(), to: new THREE.Vector3(to.x, s.groundAt(to.x, to.z), to.z), k: 0, time: 0.7, lift: 2.2 };
    });
  }
  // A happy animal: it eats, purrs or wags, and hearts fly.
  eat(i) {
    const a = this.pals[i];
    a.mode = 'eat'; a.eatT = 1.8;
    const sn = this.snack[a.d.kind];
    const f = Math.sin(a.g.rotation.y), c = Math.cos(a.g.rotation.y), r = a.d.kind === 'cat' ? 0.5 : 0.9;
    sn.position.set(a.g.position.x + f * r, a.g.position.y + 0.08, a.g.position.z + c * r);
    sn.rotation.set(0, a.g.rotation.y + Math.PI / 2, a.d.kind === 'cat' ? Math.PI / 2 : 0);
    sn.visible = true;
    this._snackOf = a;
  }
  joy(i) {
    const a = this.pals[i];
    a.joyT = 1.6;
    this.s.particleBurst(a.g.position.clone().setY(a.g.position.y + (a.d.kind === 'cat' ? 0.7 : 1.2)), '#ff7ab0', 12);
  }
  // A cat jumps on the hero's head (the gag), then down again after a while (or when he jumps).
  headRide(i, secs = 14) {
    const a = this.pals[i], s = this.s;
    if (a.d.kind !== 'cat' || this.ride) return false;
    const box = new THREE.Box3().setFromObject(s.player);
    this.headH = Math.min(2.6, Math.max(1.3, box.max.y - s.player.position.y));
    this.ride = { i, left: secs };
    a.mode = 'head';
    a.obj.active = false; a.obj.iconHolder.visible = false;
    a.hop = { from: a.g.position.clone(), to: null, k: 0, time: 0.45, lift: 1.0 };
    return true;
  }
  endRide() {
    if (!this.ride) return;
    const a = this.pals[this.ride.i], s = this.s, p = s.player.position, an = s.player.rotation.y + Math.PI / 2;
    this.ride = null;
    const tx = p.x + Math.sin(an) * 1.1, tz = p.z + Math.cos(an) * 1.1;
    a.mode = this.st.companion === a.i ? 'follow' : 'wander';
    a.hop = { from: a.g.position.clone(), to: new THREE.Vector3(tx, s.groundAt(tx, tz), tz), k: 0, time: 0.45, lift: 0.6 };
  }
  // After the hero has moved: the cat on his head stays exactly on it.
  late() {
    const r = this.ride, a = r && this.pals[r.i];
    if (!a || a.mode !== 'head' || a.hop) return;
    const p = this.s.player.position;
    a.g.position.set(p.x, p.y + this.headH * (this.s.player.scale.y || 1), p.z);
    a.g.rotation.y = this.s.player.rotation.y;
  }
  howl(i) { const a = this.pals[i]; if (a.d.kind === 'wolf' && !a.lunge) { a.howlT = 2.2; this.onHowl?.(i); } }
  _move(a, tx, tz, speed, dt) {
    const s = this.s, m = a.g.position, dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const st = Math.min(d, speed * dt), nx = m.x + (dx / d) * st, nz = m.z + (dz / d) * st;
    const free = (x, z) => !s._checkCollision(x, z) && !s._insideAnyHouse?.(x, z, 0.25) && !s.inLava?.(x, z);
    if (free(nx, nz)) { m.x = nx; m.z = nz; }
    else if (free(nx, m.z)) m.x = nx;
    else if (free(m.x, nz)) m.z = nz;
    else return false;
    a.g.rotation.y += wrap(Math.atan2(dx, dz) - a.g.rotation.y) * Math.min(1, dt * 8);
    m.y = s.groundAt(m.x, m.z);
    return true;
  }
  update(dt) {
    const s = this.s, p = s.player.position, st = this.st;
    this.t += dt;
    const world = !!s.worlds?.current;
    const nearVillage = !world && Math.hypot(p.x - BASKET.x, p.z - BASKET.z) < 40; // (drawn only near: the marsh is already at its triangle budget)
    const nearForest = !world && Math.hypot(p.x - DEN.x, p.z - DEN.z) < 40;
    this.basket.visible = this.crate.visible = nearVillage;
    this.den.visible = this.pile.visible = nearForest;
    this.gift.visible = nearVillage && !!st.gift;
    if (this.gift.visible) { this.gift.rotation.y += dt * 0.6; }
    const night = (s.night ?? 0) > 0.5;
    const held = st.food ?? { cat: 0, wolf: 0 };
    for (const a of this.pals) {
      const g = a.g, m = g.position, tamed = st.tamed[a.i], comp = st.companion === a.i;
      a.t += dt;
      const dHero = Math.hypot(p.x - m.x, p.z - m.z);
      const homeNear = a.d.kind === 'cat' ? nearVillage : nearForest;
      g.visible = !world && !s.rider && (comp && a.mode !== 'eat' ? true : homeNear);
      if (!g.visible && !comp) continue;
      let moving = false, pose = 'stand';
      // Hops (out of the basket, onto the head, down again).
      if (a.hop && !(a.mode === 'out' && (a.outDelay -= dt) > 0)) {
        const h = a.hop;
        h.k = Math.min(1, h.k + dt / h.time);
        const to = h.to ?? new THREE.Vector3(p.x, p.y + this.headH, p.z);
        m.lerpVectors(h.from, to, h.k);
        m.y += Math.sin(h.k * Math.PI) * h.lift;
        g.rotation.y = h.to ? Math.atan2(to.x - h.from.x, to.z - h.from.z) : s.player.rotation.y;
        if (h.k >= 1) { a.hop = null; if (a.mode === 'out') { a.mode = 'wander'; a.wait = rnd(1, 3); this.onOut?.(a.i); } }
        moving = true;
      } else if (a.mode === 'basket' || a.mode === 'den' || a.mode === 'out') {
        const r = this._toRest(a);
        m.set(r.x, s.groundAt(r.x, r.z) + r.y, r.z); g.rotation.y = r.ry;
        pose = a.mode === 'out' ? 'sit' : 'sleep';
      } else if (a.mode === 'eat') {
        a.eatT -= dt; pose = 'eat';
        if (a.eatT <= 0) { a.mode = comp ? 'follow' : 'wander'; if (this._snackOf === a) this.snack[a.d.kind].visible = false; }
      } else if (a.mode === 'head') {
        if (!this.ride || this.ride.i !== a.i) a.mode = 'wander';
        else {
          this.ride.left -= dt;
          m.set(p.x, p.y + this.headH * (s.player.scale.y || 1), p.z); g.rotation.y = s.player.rotation.y;
          pose = 'sit';
          if (this.ride.left <= 0 || (s.playerVY ?? 0) > 3 || world || s.horses?.riding || s.rider) this.endRide();
        }
      } else if (a.lunge) {
        const L = a.lunge, z = L.z;
        L.t += dt;
        const k = Math.min(1, L.t / 0.4), tx = z.mesh.position.x, tz = z.mesh.position.z;
        m.x = L.from.x + (tx - L.from.x) * k * 0.85; m.z = L.from.z + (tz - L.from.z) * k * 0.85;
        m.y = s.groundAt(m.x, m.z) + Math.sin(k * Math.PI) * 0.8;
        g.rotation.y = Math.atan2(tx - L.from.x, tz - L.from.z);
        if (k >= 1) {
          a.lunge = null; a.huntCool = 2.2;
          if (z.alive && s.zombies) { const d = Math.hypot(tx - L.from.x, tz - L.from.z) || 1; s.zombies.defeat(z, (tx - L.from.x) / d, (tz - L.from.z) / d); this.onHunt?.(a.i); }
        }
        moving = true;
      } else if (comp) {
        // The companion follows the hero (on the other side from the dog); a wolf hunts zombies at night.
        a.huntCool -= dt;
        if (a.d.kind === 'wolf' && night && a.huntCool <= 0 && s.zombies) {
          let best = null, bd = 7;
          for (const z of s.zombies.active) { const d = Math.hypot(z.mesh.position.x - m.x, z.mesh.position.z - m.z); if (d < bd) { bd = d; best = z; } }
          if (best) { a.lunge = { z: best, from: m.clone(), t: 0 }; a.howlT = 0; }
        }
        if (!a.lunge) {
          const an = s.player.rotation.y, side = a.d.kind === 'cat' ? 0.7 : 0.9;
          const tx = p.x - Math.sin(an) * 1.2 + Math.cos(an) * side, tz = p.z - Math.cos(an) * 1.2 - Math.sin(an) * side;
          const d = Math.hypot(tx - m.x, tz - m.z);
          if (dHero > 14 || Math.abs(p.y - m.y) > 2.5) { m.set(tx, s.groundAt(tx, tz), tz); }
          else if (d > 0.5) moving = this._move(a, tx, tz, Math.min(s.horses?.riding ? 11 : 7.5, 2.4 + d * 1.6), dt);
          if (!moving) { pose = 'sit'; g.rotation.y += wrap(s.player.rotation.y - g.rotation.y) * Math.min(1, dt * 3); }
        }
      } else if (tamed && night && a.d.kind === 'cat') {
        // Tamed cats go to sleep in their basket.
        const r = this._restSpot(a);
        if (Math.hypot(r.x - m.x, r.z - m.z) > 0.25 && dHero < 50) moving = this._move(a, r.x, r.z, 2.2, dt) || (m.set(r.x, s.groundAt(r.x, r.z), r.z), false);
        else { m.set(r.x, s.groundAt(r.x, r.z) + r.y, r.z); g.rotation.y = r.ry; pose = 'sleep'; }
      } else {
        // Wandering around home; a tamed animal comes to sit next to the hero, a hungry one comes begging
        // when the hero holds its food; a wild one keeps its distance otherwise.
        const want = tamed ? dHero < 7 : held[a.d.kind] > 0 && dHero < 6;
        const shy = !tamed && !want && dHero < (a.d.kind === 'cat' ? 1.6 : 2.4);
        if (want) {
          if (dHero > 1.3) { moving = this._move(a, p.x, p.z, a.d.kind === 'cat' ? 2.6 : 3.2, dt); a.target = null; }
          else { pose = 'sit'; g.rotation.y += wrap(Math.atan2(p.x - m.x, p.z - m.z) - g.rotation.y) * Math.min(1, dt * 5); }
        } else {
          if (shy) { const ux = (m.x - p.x) / (dHero || 1), uz = (m.z - p.z) / (dHero || 1); a.target = { x: m.x + ux * 2.5, z: m.z + uz * 2.5 }; }
          if (!a.target) {
            a.wait -= dt;
            if (a.wait <= 0) { const an = Math.random() * Math.PI * 2, d = Math.random() * a.home.r; a.target = { x: a.home.x + Math.cos(an) * d, z: a.home.z + Math.sin(an) * d }; }
            else pose = a.d.kind === 'cat' && a.wait > 2 ? 'sit' : 'stand';
          }
          if (a.target) {
            const far = Math.hypot(a.target.x - a.home.x, a.target.z - a.home.z) > a.home.r + 3;
            if (far) a.target = null;
            else {
              const d = Math.hypot(a.target.x - m.x, a.target.z - m.z);
              if (d < 0.2) { a.target = null; a.wait = rnd(2, 6); }
              else { moving = this._move(a, a.target.x, a.target.z, (a.d.kind === 'cat' ? 1.3 : 1.6) * (shy ? 2.4 : 1), dt); if (!moving) { a.target = null; a.wait = rnd(0.5, 1.5); } }
            }
          }
        }
        // Wolves howl at the moon at night.
        if (a.d.kind === 'wolf' && night && (tamed || st.p2) && !moving && a.howlT <= 0 && Math.random() < dt / 9 && dHero < 30) this.howl(a.i);
      }
      // The animation: walking, sitting, sleeping, eating, howling, happy.
      a.howlT = Math.max(0, a.howlT - dt);
      a.joyT = Math.max(0, a.joyT - dt);
      const H = a.head, T = a.tail, B = a.body;
      if (moving) { pose = 'walk'; B.rotation.x = 0; B.position.y = Math.abs(Math.sin(a.t * 12)) * 0.04; }
      else B.position.y = 0;
      if (a.howlT > 0 && pose !== 'walk') pose = 'howl';
      const sit = pose === 'sit' || pose === 'howl';
      B.rotation.x = sit ? -0.32 : 0;
      B.scale.set(1, pose === 'sleep' ? 0.62 : 1, 1);
      H.rotation.x = pose === 'howl' ? -0.95 : pose === 'eat' ? 0.55 + Math.sin(a.t * 14) * 0.12 : pose === 'sleep' ? 0.35 : sit ? -0.15 : 0;
      H.position.y = (a.d.kind === 'cat' ? 0.44 : 0.74) * (pose === 'sleep' ? 0.62 : 1) + (sit ? 0.06 : 0);
      H.rotation.z = a.joyT > 0 ? Math.sin(a.t * 18) * 0.18 : 0;
      const wag = a.d.kind === 'wolf' ? (tamed ? Math.sin(a.t * (a.joyT > 0 ? 22 : 9)) * 0.5 : 0) : Math.sin(a.t * 2.2) * 0.35;
      if (a.d.kind === 'cat') { T.rotation.set(pose === 'sleep' ? 1.2 : -0.45, 0, wag); }
      else { T.rotation.set(sit ? 0.9 : tamed ? -0.35 : 0.35, wag, 0); }
      // A purring cat trembles a little.
      if (a.joyT > 0 && a.d.kind === 'cat') B.position.x = Math.sin(a.t * 60) * 0.008; else B.position.x = 0;
      // The touch spot follows the animal.
      const o = a.obj;
      o.worldPos.copy(m);
      o.hit.position.set(m.x, m.y + o.iconY - 0.35, m.z);
      o.iconHolder.position.set(m.x, m.y + o.iconY, m.z);
    }
    // At nightfall, every wolf near the hero howls together (once).
    if (night && !this.nightHowl) {
      this.nightHowl = 1;
      for (const a of this.pals) if (a.d.kind === 'wolf' && a.g.visible && (st.tamed[a.i] || st.p2) && a.mode !== 'den') this.howl(a.i);
    } else if (!night) this.nightHowl = 0;
  }
}
