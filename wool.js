// Laine et couleurs (J15, v1.33.0). At the farm, next to the sheep, the shepherd's bench: a word and the
// shepherd makes the shears ("Clic-clac !"). Session 1: touch a sheep and spell a word to shear it: the
// big scissors snip, all the wool flies off in a puff of fluffy tufts (the wool of its colour goes into
// the bag)… and the sheep is all skinny and pink, shivering funnily ("Brrr !") until its wool grows back
// (10 minutes of play). Six sheep shorn: the shepherd knits a woolly jumper for the dog.
// Session 2: the shepherd's magic flowers (six colours). Pick a flower, give it to a sheep and write its
// colour, in a little sentence started in grey ("Le mouton est… rouge.", "La brebis est… verte."): pouf,
// the sheep takes the colour. Five colours = the rainbow flock, and Arc-en-ciel, the magic sheep who
// changes colour all the time, comes along (a word: the rainbow shepherd outfit, the dog's jumper turns
// rainbow). Then shear two coloured sheep: coloured wool, kept for building in colours (J17).
// Spelling only; merged, vertex-coloured meshes (the bench, the flower bed: one draw call each; the wool
// tufts: one instanced mesh, hidden when idle).
import * as THREE from 'three';
import { box, merge, MAT } from './mine.js';

export const BENCH = { x: 29.6, z: 47.6, ry: 0.5 }; // the shepherd's bench, next to the farm's sheep
export const BED = { x: 40.6, z: 51.2 }; // the shepherd's magic flowers
export const RAINBOW_AT = { x: 31.6, z: 49.4 }; // where Arc-en-ciel, the magic sheep, comes to stand
export const SHEEP_N = 6, HERD = 5, CSHEAR = 2;
export const REGROW_S = 600; // the wool grows back in 10 minutes of play
// The six magic colours (masculine, feminine, English).
export const COLORS = [
  { id: 'rouge', hex: 0xe0352b, m: 'rouge', f: 'rouge', en: 'red' },
  { id: 'orange', hex: 0xff8a2a, m: 'orange', f: 'orange', en: 'orange' },
  { id: 'jaune', hex: 0xf6d63a, m: 'jaune', f: 'jaune', en: 'yellow' },
  { id: 'vert', hex: 0x3ab85a, m: 'vert', f: 'verte', en: 'green' },
  { id: 'bleu', hex: 0x3a78e0, m: 'bleu', f: 'bleue', en: 'blue' },
  { id: 'violet', hex: 0xa050d8, m: 'violet', f: 'violette', en: 'purple' },
];
// The natural wool of each sheep (« la laine est… »).
export const NATURAL = { sheep: { hex: 0xf4f1ea, fr: 'blanche', en: 'white', id: 'blanc' }, lamb: { hex: 0xfaf8f2, fr: 'blanche', en: 'white', id: 'blanc' }, sheepPink: { hex: 0xffa8cc, fr: 'rose', en: 'pink', id: 'rose' }, sheepBrown: { hex: 0x8a5a32, fr: 'marron', en: 'brown', id: 'marron' } };
// Who the sentence is about (the pink sheep is a ewe: « la brebis est verte »).
export const SUBJECT = { sheep: { fr: 'le mouton est', g: 'm', en: 'the sheep is' }, sheepBrown: { fr: 'le mouton est', g: 'm', en: 'the sheep is' }, lamb: { fr: 'l’agneau est', g: 'm', en: 'the lamb is' }, sheepPink: { fr: 'la brebis est', g: 'f', en: 'the ewe is' } };
export const colorById = (id) => COLORS.find((c) => c.id === id) ?? null;
// The wool's name for the bag (feminine: « de la laine bleue »).
export function woolName(id, lang = 'fr') {
  const c = colorById(id);
  if (c) return lang === 'en' ? c.en : c.f;
  const n = Object.values(NATURAL).find((x) => x.id === id);
  return n ? (lang === 'en' ? n.en : n.fr) : id;
}

export const WOOLX = {
  fr: {
    name: 'Laine et couleurs', bench: '✂️ Établi du berger', sheep: '✂️ Mouton', rainbow: '🌈 Arc-en-ciel',
    flower: (c) => `🌸 Fleur ${c.f}`,
    notYet: 'Tes moutons ont une belle laine ! Va à l’établi du berger, à côté des moutons de la ferme.',
    benchSay: 'Voici l’établi du berger ! Touche-le et épelle un mot : il te fabrique des ciseaux pour tondre les moutons.',
    shearsTitle: 'Les ciseaux du berger', shearsInstr: 'Épelle ce mot pour fabriquer les ciseaux !', shearsLead: 'Pour fabriquer les ciseaux, épelle le mot !',
    shearsMade: 'Clic-clac ! Voici tes ciseaux de berger ! Touche un mouton pour le tondre.',
    shearTitle: 'Tondre le mouton', shearInstr: 'Épelle ce mot pour tondre le mouton !', shearLead: 'Clic-clac ! Pour tondre le mouton, épelle le mot !',
    shorn: (wool, n, total) => `Clic-clac ! Toute la laine s’envole : de la laine ${wool} ! Mouton ${n} sur ${total}.`,
    gag: 'Oh ! Sans sa laine, le mouton est tout maigre… Il grelotte : brrr ! Ne t’inquiète pas, sa laine va repousser.',
    brrr: 'Brrr !',
    regrow: 'Brrr ! Ma laine repousse… Reviens dans un petit moment !',
    shornLeft: (n) => `Encore ${n} mouton${n > 1 ? 's' : ''} à tondre ! La flèche te montre le suivant.`,
    done1: (dog) => `Six moutons tondus ! Avec toute cette laine, le berger a tricoté un pull pour ${dog} ! À ton prochain retour, les fleurs magiques vont colorer tes moutons !`,
    done1NoDog: 'Six moutons tondus ! Avec toute cette laine, le berger a tricoté un pull tout doux ! À ton prochain retour, les fleurs magiques vont colorer tes moutons !',
    jumperDog: (dog) => `Regarde ${dog} dans son pull en laine : il est tout content !`,
    soon: 'Les fleurs magiques du berger vont colorer tes moutons… à ton prochain retour !',
    bedLater: 'Ce sont les fleurs magiques du berger ! Elles colorent les moutons. D’abord, tonds les six moutons de la ferme : touche l’établi du berger.',
    bedSoon: 'Ce sont les fleurs magiques du berger ! À ton prochain retour, elles coloreront tes moutons.',
    partTwo: 'La laine de tes moutons a repoussé ! Au jardin du berger, cueille une fleur et donne-la à un mouton : il va prendre sa couleur !',
    pick: (c) => `Une fleur ${c.f} ! Donne-la à un mouton : touche un mouton.`,
    needFlower: 'Il te faut une fleur ! Cueille une fleur au jardin du berger, puis touche un mouton.',
    dyeTitle: 'La fleur magique', dyeInstr: 'Écris la couleur du mouton !', dyeLead: 'Écoute bien et écris la couleur : ',
    dyeLetterLead: 'Écoute bien et écris la première lettre de la couleur : ',
    letter: (L, w) => `La lettre ${L}… comme dans ${w}.`,
    dyed: (sentence, n) => `Pouf ! ${sentence} Couleur ${n} sur ${HERD} pour le troupeau arc-en-ciel !`,
    dyedMore: (sentence) => `Pouf ! ${sentence}`,
    herdLeft: (n) => `Encore ${n} couleur${n > 1 ? 's' : ''} pour le troupeau arc-en-ciel ! Cueille une autre fleur.`,
    herdDone: 'Le troupeau arc-en-ciel ! Oh… regarde ! Un mouton magique arrive : c’est Arc-en-ciel ! Touche-le !',
    rbTitle: 'Arc-en-ciel, le mouton magique', rbInstr: 'Épelle ce mot pour dire bonjour à Arc-en-ciel !', rbLead: 'Arc-en-ciel change de couleur sans arrêt ! Pour lui dire bonjour, épelle le mot !',
    rbMet: (dog) => `Bêêê ! Je suis Arc-en-ciel, le mouton magique ! Voici ma laine de toutes les couleurs : la tenue de berger arc-en-ciel !${dog ? ` Et le pull de ${dog} devient arc-en-ciel !` : ''}`,
    rbHello: 'Bêêê ! Je change de couleur sans arrêt ! Tu as vu ?',
    rbFirst: 'Arc-en-ciel, le mouton magique, viendra quand ton troupeau aura cinq couleurs !',
    cshearAsk: 'Maintenant, tonds deux moutons de couleur : tu auras de la laine de couleur !',
    cshorn: (wool, n) => `Clic-clac ! De la laine ${wool} ! Laine de couleur : ${Math.min(n, CSHEAR)} sur ${CSHEAR}.`,
    done2: 'Bravo ! Tu as de la laine de toutes les couleurs ! Garde-la bien : bientôt, tu vas pouvoir construire en couleurs !',
    lines1: (shears, shorn, jumper) => `Ciseaux : ${shears ? '✓' : '…'} · moutons tondus : ${shorn}/${SHEEP_N} · pull du chien : ${jumper ? '✓' : '…'}`,
    lines2: (colors, rb, cshorn) => `Troupeau arc-en-ciel : ${colors}/${HERD} couleurs · Arc-en-ciel : ${rb ? '✓' : '…'} · laine de couleur : ${Math.min(cshorn, CSHEAR)}/${CSHEAR}`,
    bag: (parts) => `Ta laine : ${parts}`,
  },
  en: {
    name: 'Wool and colours', bench: '✂️ Shepherd’s bench', sheep: '✂️ Sheep', rainbow: '🌈 Rainbow',
    flower: (c) => `🌸 ${c.en[0].toUpperCase()}${c.en.slice(1)} flower`,
    notYet: 'Your sheep have lovely wool! Go to the shepherd’s bench, next to the farm’s sheep.',
    benchSay: 'This is the shepherd’s bench! Touch it and spell a word: he will make you shears to shear the sheep.',
    shearsTitle: 'The shepherd’s shears', shearsInstr: 'Spell this word to make the shears!', shearsLead: 'To make the shears, spell the word!',
    shearsMade: 'Snip-snap! Here are your shepherd’s shears! Touch a sheep to shear it.',
    shearTitle: 'Shear the sheep', shearInstr: 'Spell this word to shear the sheep!', shearLead: 'Snip-snap! To shear the sheep, spell the word!',
    shorn: (wool, n, total) => `Snip-snap! All the wool flies off: ${wool} wool! Sheep ${n} of ${total}.`,
    gag: 'Oh! Without its wool, the sheep is all skinny… It’s shivering: brrr! Don’t worry, its wool will grow back.',
    brrr: 'Brrr!',
    regrow: 'Brrr! My wool is growing back… Come back in a little while!',
    shornLeft: (n) => `${n} more sheep to shear! The arrow shows you the next one.`,
    done1: (dog) => `Six sheep shorn! With all that wool, the shepherd knitted a jumper for ${dog}! Next time you come back, the magic flowers will colour your sheep!`,
    done1NoDog: 'Six sheep shorn! With all that wool, the shepherd knitted a soft jumper! Next time you come back, the magic flowers will colour your sheep!',
    jumperDog: (dog) => `Look at ${dog} in his woolly jumper: he is so happy!`,
    soon: 'The shepherd’s magic flowers will colour your sheep… next time you come back!',
    bedLater: 'These are the shepherd’s magic flowers! They colour the sheep. First, shear the six farm sheep: touch the shepherd’s bench.',
    bedSoon: 'These are the shepherd’s magic flowers! Next time you come back, they will colour your sheep.',
    partTwo: 'Your sheep’s wool has grown back! In the shepherd’s garden, pick a flower and give it to a sheep: it will take its colour!',
    pick: (c) => `A ${c.en} flower! Give it to a sheep: touch a sheep.`,
    needFlower: 'You need a flower! Pick a flower in the shepherd’s garden, then touch a sheep.',
    dyeTitle: 'The magic flower', dyeInstr: 'Write the sheep’s colour!', dyeLead: 'Listen carefully and write the colour: ',
    dyeLetterLead: 'Listen carefully and write the first letter of the colour: ',
    letter: (L, w) => `The letter ${L}… as in ${w}.`,
    dyed: (sentence, n) => `Poof! ${sentence} Colour ${n} of ${HERD} for the rainbow flock!`,
    dyedMore: (sentence) => `Poof! ${sentence}`,
    herdLeft: (n) => `${n} more colour${n > 1 ? 's' : ''} for the rainbow flock! Pick another flower.`,
    herdDone: 'The rainbow flock! Oh… look! A magic sheep is coming: it’s Rainbow! Touch him!',
    rbTitle: 'Rainbow, the magic sheep', rbInstr: 'Spell this word to say hello to Rainbow!', rbLead: 'Rainbow changes colour all the time! To say hello, spell the word!',
    rbMet: (dog) => `Baa! I am Rainbow, the magic sheep! Here is my wool of every colour: the rainbow shepherd outfit!${dog ? ` And ${dog}’s jumper turns rainbow!` : ''}`,
    rbHello: 'Baa! I change colour all the time! Did you see?',
    rbFirst: 'Rainbow, the magic sheep, will come when your flock has five colours!',
    cshearAsk: 'Now shear two coloured sheep: you will get coloured wool!',
    cshorn: (wool, n) => `Snip-snap! ${wool[0].toUpperCase()}${wool.slice(1)} wool! Coloured wool: ${Math.min(n, CSHEAR)} of ${CSHEAR}.`,
    done2: 'Well done! You have wool of every colour! Keep it safe: soon, you will be able to build in colours!',
    lines1: (shears, shorn, jumper) => `Shears: ${shears ? '✓' : '…'} · sheep shorn: ${shorn}/${SHEEP_N} · dog’s jumper: ${jumper ? '✓' : '…'}`,
    lines2: (colors, rb, cshorn) => `Rainbow flock: ${colors}/${HERD} colours · Rainbow: ${rb ? '✓' : '…'} · coloured wool: ${Math.min(cshorn, CSHEAR)}/${CSHEAR}`,
    bag: (parts) => `Your wool: ${parts}`,
  },
};

const SKIN = 0xf2c2ae, DARK = 0x3a3532, EYE = 0xffffff;
const legs4 = (w, h, x, z, c) => [[w, h, w, c, -x, h / 2, z], [w, h, w, c, x, h / 2, z], [w, h, w, c, -x, h / 2, -z], [w, h, w, c, x, h / 2, -z]];
const geo = (boxes) => merge(boxes.map(([w, h, d, c, x, y, z]) => box(w, h, d, c, x, y, z)));
// A farm sheep (or a lamb) with its wool of any colour, or shorn: skinny and pink, a funny tuft on its head.
const geoCache = {};
export function sheepGeo(kind, wool) {
  const key = `${kind}|${wool}`;
  if (geoCache[key]) return geoCache[key];
  const lamb = kind === 'lamb', shorn = wool === 'shorn';
  let b;
  if (!lamb) {
    b = shorn
      ? [[0.46, 0.34, 0.82, SKIN, 0, 0.66, 0], ...legs4(0.1, 0.48, 0.17, 0.3, DARK), [0.36, 0.36, 0.36, DARK, 0, 0.92, 0.56], [0.14, 0.12, 0.14, 0xf4f1ea, 0, 1.15, 0.54], [0.12, 0.12, 0.12, SKIN, 0, 0.72, -0.46], [0.06, 0.06, 0.02, EYE, -0.1, 0.98, 0.745], [0.06, 0.06, 0.02, EYE, 0.1, 0.98, 0.745]]
      : [[0.75, 0.55, 1.0, wool, 0, 0.7, 0], [0.86, 0.42, 0.78, wool, 0, 0.72, 0], [0.6, 0.12, 0.8, wool, 0, 1.0, 0], ...legs4(0.14, 0.45, 0.24, 0.34, DARK), [0.38, 0.38, 0.38, DARK, 0, 0.92, 0.6], [0.44, 0.16, 0.3, wool, 0, 1.12, 0.55], [0.06, 0.06, 0.02, EYE, -0.1, 0.98, 0.8], [0.06, 0.06, 0.02, EYE, 0.1, 0.98, 0.8]];
  } else {
    b = shorn
      ? [[0.28, 0.24, 0.5, SKIN, 0, 0.44, 0], ...legs4(0.08, 0.32, 0.1, 0.17, 0x5a5250), [0.26, 0.26, 0.26, 0x5a5250, 0, 0.62, 0.34], [0.1, 0.08, 0.1, 0xfaf8f2, 0, 0.78, 0.33], [0.05, 0.05, 0.02, EYE, -0.07, 0.68, 0.475], [0.05, 0.05, 0.02, EYE, 0.07, 0.68, 0.475]]
      : [[0.46, 0.36, 0.62, wool, 0, 0.46, 0], [0.54, 0.28, 0.5, wool, 0, 0.48, 0], ...legs4(0.1, 0.3, 0.15, 0.2, 0x5a5250), [0.28, 0.28, 0.28, 0x5a5250, 0, 0.64, 0.38], [0.3, 0.1, 0.2, wool, 0, 0.8, 0.34], [0.05, 0.05, 0.02, EYE, -0.07, 0.68, 0.525], [0.05, 0.05, 0.02, EYE, 0.07, 0.68, 0.525]];
  }
  return (geoCache[key] = geo(b));
}

// The shepherd's bench: a wooden table, a basket of wool balls, a little sign with a sheep, big shears
// (a separate mesh, gone once they are made).
function buildBench() {
  const W = 0x9a6a3c, D = 0x6a4424;
  return new THREE.Mesh(merge([
    box(1.8, 0.12, 0.8, W, 0, 0.9, 0), ...[[-0.8, -0.32], [0.8, -0.32], [-0.8, 0.32], [0.8, 0.32]].map(([x, z]) => box(0.1, 0.9, 0.1, D, x, 0.45, z)),
    box(1.6, 0.08, 0.6, D, 0, 0.3, 0),
    // the basket of wool balls
    box(0.62, 0.3, 0.46, 0xc8a060, -0.45, 1.11, 0), box(0.2, 0.2, 0.2, 0xf4f1ea, -0.58, 1.3, 0.06), box(0.2, 0.2, 0.2, 0xffa8cc, -0.36, 1.32, -0.06), box(0.18, 0.18, 0.18, 0x8a5a32, -0.46, 1.36, 0.1),
    // the sign: a white sheep on green
    box(0.08, 1.5, 0.08, D, 0.86, 1.35, -0.36), box(0.8, 0.56, 0.06, 0x4a8a3a, 0.86, 2.2, -0.36), box(0.42, 0.24, 0.07, 0xf4f1ea, 0.84, 2.18, -0.33), box(0.14, 0.14, 0.08, DARK, 1.08, 2.24, -0.32),
  ]), MAT({ roughness: 0.85 }));
}
// Big shepherd's shears: two blades and two loops (each half is a group that turns: snip-snap).
export function buildShears() {
  const g = new THREE.Group();
  const halves = [1, -1].map((s) => {
    const h = new THREE.Group();
    h.add(new THREE.Mesh(merge([box(0.07, 0.03, 0.62, 0xd8dce2, 0, 0, 0.36), box(0.05, 0.035, 0.2, 0xb8bcc4, 0, 0, 0.62), box(0.2, 0.05, 0.2, 0xe0352b, 0, 0, -0.08), box(0.08, 0.06, 0.08, 0x2a2a2a, 0, 0.02, 0.04)]), MAT({ roughness: 0.4, metalness: 0.3 })));
    h.rotation.y = s * 0.25;
    h.userData.s = s;
    g.add(h);
    return h;
  });
  g.userData.halves = halves;
  return g;
}
// The magic flower bed: a wooden border, soil, six big flowers of the six colours.
export const FLOWER_AT = COLORS.map((c, i) => ({ x: BED.x - 1.5 + (i % 3) * 1.5, z: BED.z - 0.55 + Math.floor(i / 3) * 1.1 }));
function buildFlower(c, x = 0, z = 0, s = 1) {
  return [box(0.06 * s, 0.6 * s, 0.06 * s, 0x3a8a3a, x, 0.3 * s, z), box(0.22 * s, 0.06 * s, 0.1 * s, 0x4aa84a, x + 0.1 * s, 0.25 * s, z),
    box(0.42 * s, 0.14 * s, 0.14 * s, c, x, 0.68 * s, z), box(0.14 * s, 0.14 * s, 0.42 * s, c, x, 0.68 * s, z), box(0.12 * s, 0.16 * s, 0.12 * s, 0xffe36a, x, 0.7 * s, z)];
}
function buildBed() {
  const W = 0x8a5a32;
  return new THREE.Mesh(merge([
    box(4.4, 0.2, 2.6, 0x5a3a20, BED.x, 0.06, BED.z), box(4.6, 0.26, 0.14, W, BED.x, 0.13, BED.z - 1.3), box(4.6, 0.26, 0.14, W, BED.x, 0.13, BED.z + 1.3), box(0.14, 0.26, 2.6, W, BED.x - 2.3, 0.13, BED.z), box(0.14, 0.26, 2.6, W, BED.x + 2.3, 0.13, BED.z),
    ...COLORS.flatMap((c, i) => buildFlower(c.hex, FLOWER_AT[i].x, FLOWER_AT[i].z, 1.4)),
  ].map((g) => g.translate(-BED.x, 0, -BED.z))), MAT({ roughness: 0.85 }));
}
// A woolly jumper for the dog: stripes of the given colours, a collar.
export function buildJumper(colors) {
  const n = colors.length, L = 0.5;
  return new THREE.Mesh(merge([
    ...colors.map((c, i) => box(0.47, 0.37, L / n + 0.002, c, 0, 0.43, 0.06 - L / 2 + (i + 0.5) * (L / n))),
    box(0.5, 0.12, 0.1, 0xffffff, 0, 0.56, 0.33),
  ]), MAT({ roughness: 1 }));
}
// Arc-en-ciel, the magic sheep: white wool tinted by a material colour that turns all the time.
function buildRainbowSheep() {
  const m = new THREE.Mesh(sheepGeo('sheep', 0xffffff).clone(), MAT({ roughness: 0.8, emissive: 0x222222 }));
  m.scale.setScalar(1.15);
  m.castShadow = true;
  return m;
}

const TUFTS = 22;
export class WoolFarm {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    // The bench.
    const bb = new THREE.Vector3(BENCH.x, s.groundAt(BENCH.x, BENCH.z), BENCH.z);
    this.bench = new THREE.Group();
    this.bench.position.copy(bb);
    this.bench.rotation.y = BENCH.ry;
    this.bench.add(buildBench());
    this.benchShears = buildShears();
    this.benchShears.position.set(0.25, 1.0, 0.05);
    this.benchShears.rotation.set(0, 0.9, 0);
    this.bench.add(this.benchShears);
    this.g.add(this.bench);
    this.benchObj = s._addInteractable({ kind: 'shearbench', worldPos: bb.clone(), iconY: 2.9, reach: 2.8, hitRadius: 1.3 });
    s.collidables.push({ x: BENCH.x, z: BENCH.z, r: 1.0 });
    // The flower bed.
    const by = s.groundAt(BED.x, BED.z);
    this.bed = buildBed();
    this.bed.position.set(BED.x, by, BED.z);
    this.g.add(this.bed);
    this.flowerObjs = COLORS.map((c, i) => s._addInteractable({ kind: 'dyeflower', col: i, worldPos: new THREE.Vector3(FLOWER_AT[i].x, by, FLOWER_AT[i].z), iconY: 1.6, reach: 1.6, hitRadius: 0.6, active: false }));
    for (const o of this.flowerObjs) o.iconHolder.visible = false;
    // The six farm sheep (the same as the ones with the winter hats, J12).
    this.sheep = (s.fauna?.list ?? []).filter((a) => ['sheep', 'sheepPink', 'lamb', 'sheepBrown'].includes(a.kind) && a.home.x > 0).slice(0, SHEEP_N);
    this.looks = this.sheep.map(() => null);
    this.sheepObjs = this.sheep.map((a, k) => s._addInteractable({ kind: 'woolsheep', sheep: k, worldPos: a.mesh.position.clone(), iconY: 1.75, reach: 2.4, hitRadius: 0.9, active: false }));
    for (const o of this.sheepObjs) o.iconHolder.visible = false;
    // The shears that snip over a sheep, and the tufts of wool that fly off.
    this.shears = buildShears();
    this.shears.visible = false;
    this.g.add(this.shears);
    this.tufts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), new THREE.MeshStandardMaterial({ roughness: 1 }), TUFTS);
    this.tufts.frustumCulled = false;
    this.tufts.visible = false;
    this.tufts.userData.dynamic = true;
    for (let i = 0; i < TUFTS; i++) this.tufts.setColorAt(i, new THREE.Color(0xffffff));
    s.scene.add(this.tufts);
    this.tuftT = -1; this.tuftV = []; this._d = new THREE.Object3D();
    // The flower in the hero's hand.
    this.held = null;
    this.heldMesh = null;
    // Arc-en-ciel, the magic sheep.
    this.rb = buildRainbowSheep();
    const ry = s.groundAt(RAINBOW_AT.x, RAINBOW_AT.z);
    this.rb.position.set(RAINBOW_AT.x, ry, RAINBOW_AT.z);
    this.rb.rotation.y = -0.6;
    this.rb.visible = false;
    this.g.add(this.rb);
    this.rbObj = s._addInteractable({ kind: 'rainbowsheep', worldPos: new THREE.Vector3(RAINBOW_AT.x, ry, RAINBOW_AT.z), iconY: 2.0, reach: 2.6, hitRadius: 1.0, active: false });
    this.rbObj.iconHolder.visible = false;
    this.rbT = -1;
    // The dog's jumper.
    this.jumper = { key: null, mesh: null };
    this.snips = []; this.hops = [];
    this.t = 0; this.brrrT = 4;
  }
  // Each sheep's look: its wool colour, or shorn (skinny, pink, shivering).
  setLook(k, wool) {
    const a = this.sheep[k];
    if (!a || this.looks[k] === wool) return;
    this.looks[k] = wool;
    a.mesh.geometry = sheepGeo(a.kind, wool === 'natural' ? NATURAL[a.kind].hex : wool === 'shorn' ? 'shorn' : colorById(wool)?.hex ?? NATURAL[a.kind].hex);
  }
  // Which sheep can be touched (and what their spot says).
  setActive(k, on, icon = on) {
    const o = this.sheepObjs[k];
    if (!o) return;
    o.active = on; o.iconHolder.visible = icon;
    if (o.labelEl) o.labelEl.style.display = icon ? '' : 'none';
  }
  setFlowers(on) {
    for (const o of this.flowerObjs) { o.active = on; o.iconHolder.visible = on; if (o.labelEl) o.labelEl.style.display = on ? '' : 'none'; }
  }
  setRainbow(on) {
    if (on && !this.rbOn) { this.rb.visible = true; this.rbT = 0; for (const c of ['#ff4a4a', '#ffb02a', '#ffe14a', '#4ad86a', '#4aa8ff', '#a86aff']) this.s.particleBurst(this.rb.position.clone().setY(this.rb.position.y + 1), c, 12); }
    this.rbOn = on;
    if (!on) this.rb.visible = false;
    const o = this.rbObj;
    o.active = on; o.iconHolder.visible = on;
    if (o.labelEl) o.labelEl.style.display = on ? '' : 'none';
  }
  benchMade(made) { this.benchShears.visible = !made; }
  // The flower in the hero's hand (null: none).
  hold(i) {
    this.held = i;
    if (this.heldMesh) { this.heldMesh.parent?.remove(this.heldMesh); this.heldMesh.geometry.dispose(); this.heldMesh = null; }
    if (i === null || i === undefined) return;
    this.heldMesh = new THREE.Mesh(merge(buildFlower(COLORS[i].hex, 0, 0, 0.8)), MAT());
    this.heldMesh.position.set(0.34, 0.55, 0.28);
    this.heldMesh.userData.dynamic = true;
    this.s.player.add(this.heldMesh);
  }
  // Snip-snap: the big shears over a sheep, then the wool flies off.
  snip(k, color, done) {
    const a = this.sheep[k];
    if (!a) return;
    a.target = null; a.wait = 3.5;
    this.snips.push({ k, t: 0, color, done, burst: false });
  }
  burst(pos, color) {
    const c = new THREE.Color(color);
    this.tuftV = Array.from({ length: TUFTS }, (_, i) => {
      const ang = (i / TUFTS) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 1.6 + Math.random() * 2.4;
      this.tufts.setColorAt(i, c);
      return { p: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6)), v: new THREE.Vector3(Math.cos(ang) * sp, 4 + Math.random() * 3.5, Math.sin(ang) * sp), r: Math.random() * 6 };
    });
    this.tufts.instanceColor.needsUpdate = true;
    this.tufts.visible = true;
    this.tuftT = 0;
  }
  // A happy hop (a sheep that just took its colour).
  hop(k) { const a = this.sheep[k]; if (a) { a.bounceT = 0.7; a.target = null; a.wait = 2; } }
  // The dog's jumper (null: none), rebuilt when the colours or the dog change.
  dressDog(colors) {
    const pet = this.s.pet, body = pet?.tamed ? pet.mesh?.userData.parts?.body : null;
    const key = colors && body ? `${colors.join()}|${pet.mesh.uuid}` : null;
    if (key === this.jumper.key) return;
    if (this.jumper.mesh) { this.jumper.mesh.parent?.remove(this.jumper.mesh); this.jumper.mesh.geometry.dispose(); }
    this.jumper = { key, mesh: null };
    if (!key) return;
    const m = buildJumper(colors);
    m.userData.dynamic = true;
    body.add(m);
    this.jumper.mesh = m;
  }
  isShorn(k) { return this.looks[k] === 'shorn'; }
  nearest(filter, from) {
    let best = null, bd = 1e9;
    this.sheep.forEach((a, k) => { if (!filter(k)) return; const d = Math.hypot(a.mesh.position.x - from.x, a.mesh.position.z - from.z); if (d < bd) { bd = d; best = a; } });
    return best ? { x: best.mesh.position.x, z: best.mesh.position.z } : null;
  }
  update(dt) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    const near = Math.hypot(p.x - BENCH.x, p.z - BENCH.z) < 75;
    this.bench.visible = near; this.bed.visible = near;
    // The spots follow their sheep; shorn sheep shiver (brrr!).
    this.sheep.forEach((a, k) => {
      const o = this.sheepObjs[k], m = a.mesh;
      o.worldPos.copy(m.position);
      o.hit.position.set(m.position.x, m.position.y + o.iconY - 0.35, m.position.z);
      o.iconHolder.position.set(m.position.x, m.position.y + o.iconY, m.position.z);
      if (this.looks[k] === 'shorn' && !(a.bounceT > 0)) { m.rotation.z = Math.sin(this.t * 38 + k) * 0.07; m.rotation.x = 0; }
    });
    // Now and then, a shorn sheep near the hero says "Brrr!".
    this.brrrT -= dt;
    if (this.brrrT <= 0) {
      this.brrrT = 5 + Math.random() * 3;
      const k = this.sheep.findIndex((a, i) => this.looks[i] === 'shorn' && a.mesh.visible && Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) < 9);
      if (k >= 0) this.onBrrr?.(k);
    }
    // The shears: open, close, open, close (snip-snap), then the wool flies off.
    this.snips = this.snips.filter((sn) => {
      sn.t += dt;
      const a = this.sheep[sn.k], m = a?.mesh;
      if (!m) return false;
      const sh = this.shears;
      sh.visible = sn.t < 1.1;
      sh.position.set(m.position.x, m.position.y + 1.45 + Math.sin(sn.t * 6) * 0.08, m.position.z);
      sh.rotation.set(Math.PI / 2 - 0.4, this.t, 0);
      const open = Math.abs(Math.sin(sn.t * 14)) * 0.5;
      for (const h of sh.userData.halves) h.rotation.y = h.userData.s * open;
      if (sn.t > 0.7 && !sn.burst) {
        sn.burst = true;
        this.burst(m.position.clone(), sn.color);
        sn.done?.();
      }
      return sn.t < 1.1;
    });
    // The tufts of wool fly up, tumble and fall, then shrink away.
    if (this.tuftT >= 0) {
      this.tuftT += dt;
      const d = this._d, k = this.tuftT;
      for (let i = 0; i < this.tuftV.length; i++) {
        const tv = this.tuftV[i];
        tv.v.y -= 9 * dt;
        tv.p.addScaledVector(tv.v, dt);
        const gy = s.groundAt(tv.p.x, tv.p.z) + 0.1;
        if (tv.p.y < gy) { tv.p.y = gy; tv.v.set(tv.v.x * 0.3, Math.abs(tv.v.y) * 0.25, tv.v.z * 0.3); }
        d.position.copy(tv.p);
        d.rotation.set(tv.r + k * 5, tv.r * 2 + k * 3, 0);
        d.scale.setScalar(k < 2.2 ? 1 + Math.sin(Math.min(1, k * 3) * Math.PI) * 0.3 : Math.max(0.001, 1 - (k - 2.2) / 0.6));
        d.updateMatrix();
        this.tufts.setMatrixAt(i, d.matrix);
      }
      this.tufts.instanceMatrix.needsUpdate = true;
      if (k > 2.8) { this.tuftT = -1; this.tufts.visible = false; }
    }
    // Arc-en-ciel: changes colour all the time, and bounces with joy.
    this.rb.visible = !!this.rbOn && near;
    if (this.rb.visible) {
      const hue = (this.t * 0.25) % 1;
      this.rb.material.color.setHSL(hue, 0.85, 0.62);
      this.rb.material.emissive.setHSL(hue, 0.9, 0.18);
      const ry = s.groundAt(RAINBOW_AT.x, RAINBOW_AT.z);
      this.rb.position.y = ry + Math.abs(Math.sin(this.t * 3)) * 0.18;
      this.rb.rotation.y = -0.6 + Math.sin(this.t * 0.7) * 0.4;
      if (this.rbT >= 0) { this.rbT += dt; this.rb.scale.setScalar(1.15 * Math.min(1, this.rbT / 0.6)); if (this.rbT > 0.6) this.rbT = -1; }
    }
    // The flower in the hand sways a little.
    if (this.heldMesh && this.heldMesh.parent !== s.player) s.player.add(this.heldMesh); // (a new outfit: a new hero mesh)
    if (this.heldMesh) this.heldMesh.rotation.z = Math.sin(this.t * 3) * 0.15;
  }
}
