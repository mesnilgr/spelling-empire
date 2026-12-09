// Mode construction (J17, v1.35.0). Next to the cottage, south of the album: the building plot and its sign.
// Session 1: a word and the plot is yours (the wow: a crate falls from the sky, BOUM, it bursts open and the
// starter blocks fly out). Put blocks down, stack them, take them away: wood, stone, glass and the wool of J15
// (its colours). Each block costs one from the stock; a word gives three more ("Encore des blocs !").
// Alaric's challenge: a tower of 5 blocks (Fer comes to see it: « Quelle belle tour ! »), then the confetti TNT
// block: a word lights the fuse… BOUM, everything flies off in confetti, and one block comes down on the dog's
// head like a little square hat (the gag: « Bonk ! »). Then build again: 18 blocks on the plot.
// Session 2: the plans. A little model shown in see-through blocks (the bridge, then the house): fill it, then
// write its name (PONT, MAISON) to validate it; the photo button keeps your building in the journal.
// Spelling only; the blocks are two instanced meshes (opaque, glass), the plan one more, the plot and the sign
// one merged mesh each. The hero can climb on what he builds (the plot is a walkway).
import * as THREE from 'three';
import { box, merge, MAT } from './mine.js';

export const PLOT = { x: 17.6, z: 11.4 }; // past the wheat field, east of the cottage, in front of the mage's tower
export const GX = 6, GZ = 4, MAXH = 6; // cells across (x), cells deep (z), blocks high
export const X0 = PLOT.x - GX / 2, Z0 = PLOT.z - GZ / 2;
export const SIGN = { x: PLOT.x + 3.6, z: PLOT.z - 1.4 }; // on the camera's side of the plot
export const STAND = { x: PLOT.x - 3.7, z: PLOT.z + 0.8 }; // where the hero stands while building (on the far side, facing the camera)
export const FER_AT = { x: PLOT.x + 3.4, z: PLOT.z + 2.8 }; // where Fer comes to see
export const HEN_AT = { x: PLOT.x + 3.35, z: PLOT.z + 1.9 }; // Cocotte's wool block, at a corner of the plot
export const YAW = 1.57; // building mode looks from the east (between the two trees by the plot)
export const TOWER = 5, REBUILD = 18, MORE = 3;
export const START_STOCK = { wood: 2, stone: 2, glass: 2, wool: 2 };
export const TYPES = ['wood', 'stone', 'glass', 'wool'];
export const TYPE_HEX = { wood: 0xb07a40, stone: 0x9aa0a8, glass: 0xa8dcf4, wool: 0xf4f1ea };
// The plans of session 2: [i, k, y, type] (the colour of each see-through block only suggests a material).
const ring = (y, t, skip = []) => [[2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [3, 2], [2, 2], [2, 1]].filter(([i, k]) => !skip.some(([a, b]) => a === i && b === k)).map(([i, k]) => [i, k, y, t]);
export const MODELS = [
  { id: 'pont', emoji: '🌉', cells: [[0, 3, 0, 'stone'], [0, 3, 1, 'stone'], [5, 3, 0, 'stone'], [5, 3, 1, 'stone'], ...[0, 1, 2, 3, 4, 5].map((i) => [i, 3, 2, 'wood'])] },
  { id: 'maison', emoji: '🏠', cells: [...ring(0, 'wood', [[4, 1]]), ...[2, 3, 4].flatMap((i) => [0, 1, 2].map((k) => [i, k, 1, 'stone']))] },
];

export const BUILDX = {
  fr: {
    name: 'Mode construction', sign: '🧱 Terrain de construction',
    signSay: 'Voici ton terrain de construction ! Touche le panneau et épelle un mot : il est à toi !',
    openTitle: 'Le terrain de construction', openInstr: 'Épelle ce mot : le terrain est à toi !', openLead: 'Pour avoir ton terrain de construction, épelle le mot !',
    opened: 'Boum ! Le terrain est à toi ! Voici des blocs pour commencer : du bois, de la pierre, du verre et de la laine.',
    howTo: 'Choisis un bloc en bas, puis touche le terrain pour le poser. Touche un bloc pour en poser un autre dessus !',
    towerAsk: 'Défi d’Alaric : construis une tour de cinq blocs !',
    moreTitle: 'Encore des blocs !', moreInstr: 'Épelle ce mot : trois blocs de plus !', moreLead: (b) => `Pour avoir trois blocs de ${b}, épelle le mot !`,
    more: (n, b) => `Et voilà : ${n} blocs de ${b} !`,
    empty: (b) => `Plus de ${b} ! Épelle un mot pour en avoir trois de plus.`,
    full: 'C’est trop haut ! Pose ton bloc ailleurs.',
    outside: 'Pose tes blocs sur le terrain !',
    tower: 'Une tour de cinq blocs ! Bravo ! Regarde : Fer vient voir ta tour !',
    ferTower: 'Fer : « Quelle belle tour ! »',
    tntGift: 'Alaric t’offre un bloc spécial : le bloc TNT… à confettis ! Touche le bouton rouge pour tout faire exploser !',
    tntTitle: 'Le bloc TNT à confettis', tntInstr: 'Épelle ce mot pour allumer la mèche !', tntLead: 'Pour allumer la mèche, épelle le mot !',
    tntLit: 'La mèche est prête ! Touche « Continuer »… et bouche-toi les oreilles !',
    fuse: 'La mèche est allumée… Attention… trois, deux, un…',
    boom: 'BOUM ! Tout s’envole… en confettis !',
    bonk: (dog) => `Bonk ! Un bloc est retombé sur la tête de ${dog} ! Il a un petit chapeau tout carré !`,
    bonkHero: 'Bonk ! Un bloc est retombé sur ta tête ! Tu as un petit chapeau tout carré !',
    rebuild: (n) => `Maintenant, construis ce que tu veux : ${n} blocs sur ton terrain !`,
    tntEmpty: 'Construis d’abord quelque chose… pour le faire exploser !',
    tntLocked: 'Le bloc TNT, c’est pour plus tard : d’abord, le défi d’Alaric, une tour de cinq blocs !',
    done1: 'Bravo, petit bâtisseur ! À ton prochain retour, Alaric te donnera des plans : un pont et une maison à construire !',
    soon: 'Alaric prépare des plans à construire… à ton prochain retour !',
    partTwo: 'Alaric a dessiné un plan sur ton terrain : un pont ! Remplis les blocs transparents, puis écris son nom.',
    planShow: (name) => `Le plan du jour : ${name} ! Remplis tous les blocs transparents.`,
    planFull: (name) => `Le plan est rempli ! Pour valider ${name}, écris son nom !`,
    nameTitle: (e) => `${e} Le nom de la construction`, nameInstr: 'Écris le nom de ta construction !', nameLead: 'Écoute bien et écris le nom : ',
    nameLetterLead: 'Écoute bien et écris la première lettre : ',
    letter: (L, w) => `La lettre ${L}… comme dans ${w}.`,
    named: { pont: 'Un pont tout neuf ! On peut passer dessus !', maison: 'Une maison toute neuve ! Bravo !' },
    ferPont: 'Fer : « Quel beau pont ! Il est solide ? »',
    ferMaison: 'Fer : « Quelle belle maison ! Je peux entrer ? Oh… je suis trop grand ! »',
    nextPlan: 'Voici le plan suivant : une maison !',
    photoAsk: 'Touche l’appareil photo pour montrer ta construction à tes parents !',
    photoTitle: 'Ma construction', photoSay: 'Clic ! Ta construction est en photo : elle est gardée dans ton journal.',
    done2: 'Tu es un vrai bâtisseur ! Voici ta tenue de bâtisseur, avec le casque de chantier !',
    exit: 'À bientôt sur ton terrain de construction !',
    names: { wood: 'bois', stone: 'pierre', glass: 'verre', wool: 'laine' },
    btn: { place: 'Poser', remove: 'Retirer', more: '+3', photo: 'Photo', exit: 'Sortir', tnt: 'TNT' },
    goalTower: (n) => `🗼 Tour : ${n}/${TOWER}`, goalRebuild: (n) => `🧱 Blocs : ${n}/${REBUILD}`, goalPlan: (e, n, m) => `${e} Plan : ${n}/${m}`,
    lines1: (tower, boom, n) => `Tour de 5 blocs : ${tower ? '✓' : '…'} · bloc TNT : ${boom ? '✓' : '…'} · construction : ${Math.min(n, REBUILD)}/${REBUILD} blocs`,
    lines2: (pont, maison, photo) => `Plan du pont : ${pont ? '✓' : '…'} · plan de la maison : ${maison ? '✓' : '…'} · photo : ${photo ? '✓' : '…'}`,
    photoLine: '📸 Ta construction en photo :',
    modelName: { pont: 'le pont', maison: 'la maison' }, word: { pont: 'pont', maison: 'maison' },
  },
  en: {
    name: 'Building mode', sign: '🧱 Building plot',
    signSay: 'This is your building plot! Touch the sign and spell a word: it is yours!',
    openTitle: 'The building plot', openInstr: 'Spell this word: the plot is yours!', openLead: 'To get your building plot, spell the word!',
    opened: 'Boom! The plot is yours! Here are some blocks to start with: wood, stone, glass and wool.',
    howTo: 'Choose a block at the bottom, then touch the plot to put it down. Touch a block to put another one on top!',
    towerAsk: 'Alaric’s challenge: build a tower of five blocks!',
    moreTitle: 'More blocks!', moreInstr: 'Spell this word: three more blocks!', moreLead: (b) => `To get three ${b} blocks, spell the word!`,
    more: (n, b) => `There you go: ${n} ${b} blocks!`,
    empty: (b) => `No more ${b}! Spell a word to get three more.`,
    full: 'That’s too high! Put your block somewhere else.',
    outside: 'Put your blocks on the plot!',
    tower: 'A tower of five blocks! Great job! Look: Fer is coming to see your tower!',
    ferTower: 'Fer: “What a beautiful tower!”',
    tntGift: 'Alaric gives you a special block: the TNT block… full of confetti! Touch the red button to blow everything up!',
    tntTitle: 'The confetti TNT block', tntInstr: 'Spell this word to light the fuse!', tntLead: 'To light the fuse, spell the word!',
    tntLit: 'The fuse is ready! Touch “Continue”… and cover your ears!',
    fuse: 'The fuse is lit… Watch out… three, two, one…',
    boom: 'BOOM! Everything flies off… in confetti!',
    bonk: (dog) => `Bonk! A block fell on ${dog}’s head! He has a little square hat!`,
    bonkHero: 'Bonk! A block fell on your head! You have a little square hat!',
    rebuild: (n) => `Now build whatever you like: ${n} blocks on your plot!`,
    tntEmpty: 'Build something first… to blow it up!',
    tntLocked: 'The TNT block is for later: first, Alaric’s challenge, a tower of five blocks!',
    done1: 'Great job, little builder! Next time you come back, Alaric will give you plans: a bridge and a house to build!',
    soon: 'Alaric is drawing plans for you to build… next time you come back!',
    partTwo: 'Alaric drew a plan on your plot: a bridge! Fill in the see-through blocks, then write its name.',
    planShow: (name) => `Today’s plan: ${name}! Fill in all the see-through blocks.`,
    planFull: (name) => `The plan is full! To finish ${name}, write its name!`,
    nameTitle: (e) => `${e} The building’s name`, nameInstr: 'Write the name of your building!', nameLead: 'Listen carefully and write the name: ',
    nameLetterLead: 'Listen carefully and write the first letter: ',
    letter: (L, w) => `The letter ${L}… as in ${w}.`,
    named: { pont: 'A brand new bridge! You can walk across it!', maison: 'A brand new house! Great job!' },
    ferPont: 'Fer: “What a beautiful bridge! Is it strong?”',
    ferMaison: 'Fer: “What a beautiful house! Can I come in? Oh… I’m too big!”',
    nextPlan: 'Here is the next plan: a house!',
    photoAsk: 'Touch the camera to show your building to your parents!',
    photoTitle: 'My building', photoSay: 'Click! Your building is in the photo: it is kept in your journal.',
    done2: 'You are a real builder! Here is your builder outfit, with the hard hat!',
    exit: 'See you soon on your building plot!',
    names: { wood: 'wood', stone: 'stone', glass: 'glass', wool: 'wool' },
    btn: { place: 'Put', remove: 'Remove', more: '+3', photo: 'Photo', exit: 'Exit', tnt: 'TNT' },
    goalTower: (n) => `🗼 Tower: ${n}/${TOWER}`, goalRebuild: (n) => `🧱 Blocks: ${n}/${REBUILD}`, goalPlan: (e, n, m) => `${e} Plan: ${n}/${m}`,
    lines1: (tower, boom, n) => `Tower of 5 blocks: ${tower ? '✓' : '…'} · TNT block: ${boom ? '✓' : '…'} · building: ${Math.min(n, REBUILD)}/${REBUILD} blocks`,
    lines2: (pont, maison, photo) => `Bridge plan: ${pont ? '✓' : '…'} · house plan: ${maison ? '✓' : '…'} · photo: ${photo ? '✓' : '…'}`,
    photoLine: '📸 Your building in a photo:',
    modelName: { pont: 'the bridge', maison: 'the house' }, word: { pont: 'bridge', maison: 'house' },
  },
};

// A block's face: a light square with a darker frame and a few marks (one texture for every block,
// tinted by the colour of each instance).
function blockTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 40; i++) { const v = 225 + Math.floor(Math.random() * 30); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.floor(Math.random() * 30), Math.floor(Math.random() * 30), 3, 2); }
  g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 29, 29);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// The plot: a sandy floor with a stone border and a light grid, one mesh.
function buildPlot() {
  const S = 0xd8c8a0, B = 0x8a8e94, L = 0xc0ae86, list = [box(GX + 0.8, 0.08, GZ + 0.8, B, 0, 0.04, 0), box(GX, 0.1, GZ, S, 0, 0.05, 0)];
  for (let i = 1; i < GX; i++) list.push(box(0.04, 0.012, GZ, L, -GX / 2 + i, 0.106, 0));
  for (let k = 1; k < GZ; k++) list.push(box(GX, 0.012, 0.04, L, 0, 0.106, -GZ / 2 + k));
  return new THREE.Mesh(merge(list), MAT({ roughness: 0.95 }));
}
// The sign: a post, a board with a little wall of coloured blocks on it.
function buildSign() {
  const W = 0x9a6a3c, D = 0x6a4424;
  return new THREE.Mesh(merge([
    box(0.12, 1.7, 0.12, D, 0, 0.85, 0), box(1.3, 0.8, 0.08, W, 0, 1.75, 0), box(1.36, 0.08, 0.1, D, 0, 2.17, 0),
    box(0.3, 0.22, 0.04, 0xb07a40, -0.34, 1.52, 0.06), box(0.3, 0.22, 0.04, 0x9aa0a8, 0, 1.52, 0.06), box(0.3, 0.22, 0.04, 0xa8dcf4, 0.34, 1.52, 0.06),
    box(0.3, 0.22, 0.04, 0xe0352b, -0.17, 1.76, 0.06), box(0.3, 0.22, 0.04, 0x3a78e0, 0.17, 1.76, 0.06), box(0.3, 0.22, 0.04, 0xf6d63a, 0, 2.0, 0.06),
  ]), MAT());
}
// The starter crate (falls from the sky): planks, a lid that flies off.
function buildCrate() {
  const W = 0xb88a4a, D = 0x7a5428;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(merge([box(1.2, 0.9, 1.2, W, 0, 0.45, 0), box(1.24, 0.1, 1.24, D, 0, 0.1, 0), box(1.24, 0.1, 1.24, D, 0, 0.82, 0), box(0.1, 0.9, 1.24, D, 0, 0.45, 0), box(1.24, 0.9, 0.1, D, 0, 0.45, 0)]), MAT()));
  const lid = new THREE.Mesh(merge([box(1.3, 0.12, 1.3, D, 0, 0, 0), box(0.2, 0.06, 1.3, W, 0, 0.08, 0)]), MAT());
  lid.position.y = 0.96;
  g.add(lid);
  g.userData.lid = lid;
  return g;
}
// The confetti TNT block: red, a white band with three dark letters, a fuse on top.
function buildTnt() {
  const R = 0xd8302a, Wh = 0xf4f1ea, K = 0x2a2a2a;
  return new THREE.Mesh(merge([
    box(0.96, 0.96, 0.96, R, 0, 0.48, 0), box(0.98, 0.3, 0.98, Wh, 0, 0.5, 0),
    ...[-0.26, 0, 0.26].flatMap((x) => [box(0.14, 0.18, 0.02, K, x, 0.5, 0.495), box(0.02, 0.18, 0.14, K, 0.495, 0.5, x)]),
    box(0.06, 0.24, 0.06, 0x5a4a3a, 0, 1.06, 0),
  ]), MAT({ roughness: 0.7, emissive: 0x000000 }));
}

const DEBRIS = 140;
export class BuildPlot {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    this.baseY = Math.max(...[[X0, Z0], [X0 + GX, Z0], [X0, Z0 + GZ], [X0 + GX, Z0 + GZ], [PLOT.x, PLOT.z]].map(([x, z]) => s.terrain.heightAt(x, z))) + 0.11;
    this.plot = buildPlot();
    this.plot.position.set(PLOT.x, this.baseY - 0.11, PLOT.z);
    this.g.add(this.plot);
    // The sign (touch it: the plot, then building mode).
    const sy = s.groundAt(SIGN.x, SIGN.z);
    this.sign = buildSign();
    this.sign.position.set(SIGN.x, sy, SIGN.z);
    this.sign.rotation.y = 0.7;
    this.g.add(this.sign);
    this.signObj = s._addInteractable({ kind: 'buildsign', worldPos: new THREE.Vector3(SIGN.x, sy, SIGN.z), iconY: 2.8, reach: 2.8, hitRadius: 1.2 });
    s.collidables.push({ x: SIGN.x, z: SIGN.z, r: 0.3 });
    // The blocks: opaque ones (wood, stone, wool), glass ones, and the see-through plan.
    const geo = new THREE.BoxGeometry(0.98, 0.98, 0.98);
    geo.translate(0, 0.49, 0);
    this.tex = blockTexture();
    const max = GX * GZ * MAXH;
    this.solid = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.85 }), max);
    this.glass = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.2, transparent: true, opacity: 0.5, depthWrite: false }), max);
    this.ghost = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, opacity: 0.35, depthWrite: false }), max);
    for (const m of [this.solid, this.glass, this.ghost]) { m.count = 0; m.frustumCulled = false; m.userData.dynamic = true; m.castShadow = m === this.solid; m.receiveShadow = m === this.solid; this.g.add(m); }
    for (let i = 0; i < max; i++) { this.solid.setColorAt(i, new THREE.Color(0xffffff)); this.glass.setColorAt(i, new THREE.Color(0xffffff)); this.ghost.setColorAt(i, new THREE.Color(0xffffff)); }
    // The floor to touch (not drawn): a block goes on the cell touched.
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(GX, GZ).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false }));
    this.floor.position.set(PLOT.x, this.baseY, PLOT.z);
    this.g.add(this.floor);
    this.blocks = []; // [i, k, y, type, hex]
    this.plan = null; // the cells of today's plan, or null
    this.pops = new Map(); // key → time since put down (the little bounce)
    // The hero can climb on what he builds.
    (s.walkways ??= []).push({ box: true, x0: X0, x1: X0 + GX, z0: Z0, z1: Z0 + GZ, y: (x, z) => this.topAt(x, z) });
    // The starter crate, the TNT, the debris of the explosion, the little square hat.
    this.crate = buildCrate(); this.crate.visible = false; this.g.add(this.crate);
    this.tnt = buildTnt(); this.tnt.visible = false; this.g.add(this.tnt);
    this.debris = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), new THREE.MeshStandardMaterial({ roughness: 0.8 }), DEBRIS);
    this.debris.frustumCulled = false; this.debris.visible = false; this.debris.userData.dynamic = true;
    for (let i = 0; i < DEBRIS; i++) this.debris.setColorAt(i, new THREE.Color(0xffffff));
    s.scene.add(this.debris);
    this.debT = -1; this.debV = []; this._d = new THREE.Object3D();
    this.crateT = -1; this.tntT = -1; this.hat = null; this.hatT = 0;
    this.active = false; this.yaw = YAW; this.t = 0; this.mode = 'place';
    this._ray = new THREE.Raycaster(); this._cam = new THREE.Vector3(); this._look = new THREE.Vector3();
  }
  key(i, k, y) { return `${i},${k},${y}`; }
  at(i, k, y) { return this.blocks.find((b) => b[0] === i && b[1] === k && b[2] === y) ?? null; }
  cellCenter(i, k, y = 0) { return new THREE.Vector3(X0 + i + 0.5, this.baseY + y, Z0 + k + 0.5); }
  colTop(i, k) { let t = 0; for (const b of this.blocks) if (b[0] === i && b[1] === k) t = Math.max(t, b[2] + 1); return t; }
  topAt(x, z) {
    const i = Math.floor(x - X0), k = Math.floor(z - Z0);
    if (i < 0 || k < 0 || i >= GX || k >= GZ) return this.baseY - 0.11;
    return this.baseY + this.colTop(i, k);
  }
  // The tallest pile of blocks (Alaric's tower).
  tallest() { let m = 0; for (let i = 0; i < GX; i++) for (let k = 0; k < GZ; k++) { let h = 0; while (this.at(i, k, h)) h++; m = Math.max(m, h); } return m; }
  setBlocks(list) { this.blocks = (list ?? []).map((b) => [...b]); this.layout(); }
  add(i, k, y, type, hex) { this.blocks.push([i, k, y, type, hex]); this.pops.set(this.key(i, k, y), 0); this.layout(); }
  remove(i, k, y) { const b = this.at(i, k, y); if (!b) return null; this.blocks = this.blocks.filter((x) => x !== b); this.layout(); return b; }
  setPlan(cells) { this.plan = cells ? cells.map((c) => [...c]) : null; this.layout(); }
  planLeft() { return this.plan ? this.plan.filter(([i, k, y]) => !this.at(i, k, y)).length : 0; }
  layout() {
    const d = this._d;
    let ns = 0, ng = 0;
    for (const b of this.blocks) {
      const m = b[3] === 'glass' ? this.glass : this.solid, n = b[3] === 'glass' ? ng++ : ns++;
      const p = this.cellCenter(b[0], b[1], b[2]), pop = this.pops.get(this.key(b[0], b[1], b[2]));
      d.position.copy(p); d.rotation.set(0, 0, 0);
      d.scale.setScalar(pop === undefined ? 1 : pop < 0.2 ? 0.3 + (pop / 0.2) * 0.85 : Math.max(1, 1.15 - ((pop - 0.2) / 0.15) * 0.15));
      d.updateMatrix();
      m.setMatrixAt(n, d.matrix);
      m.setColorAt(n, new THREE.Color(b[3] === 'wool' ? b[4] ?? TYPE_HEX.wool : TYPE_HEX[b[3]]));
    }
    this.solid.count = ns; this.glass.count = ng;
    for (const m of [this.solid, this.glass]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere?.(); }
    let nh = 0;
    for (const [i, k, y, t] of this.plan ?? []) {
      if (this.at(i, k, y)) continue;
      d.position.copy(this.cellCenter(i, k, y)); d.scale.setScalar(1); d.updateMatrix();
      this.ghost.setMatrixAt(nh, d.matrix); this.ghost.setColorAt(nh, new THREE.Color(TYPE_HEX[t])); nh++;
    }
    this.ghost.count = nh; this.ghost.instanceMatrix.needsUpdate = true; if (this.ghost.instanceColor) this.ghost.instanceColor.needsUpdate = true;
  }
  // Building mode: the camera looks down on the plot (it can turn round it), the hero stands by the side.
  enter() {
    this.active = true;
    this.s.teleport(STAND.x, STAND.z, Math.PI / 2);
    this.s.player.rotation.y = Math.PI / 2;
    this.yaw = YAW;
  }
  leave() { this.active = false; }
  turn(dir) { this.yaw += dir * Math.PI / 2; }
  updateCamera(dt) {
    if (!this.active) return false;
    const cam = this.s.camera, dist = 15 * (cam.aspect < 1 ? 1.35 : 1), elev = 0.95;
    const goal = this._cam.set(PLOT.x + Math.sin(this.yaw) * Math.cos(elev) * dist, this.baseY + Math.sin(elev) * dist, PLOT.z + Math.cos(this.yaw) * Math.cos(elev) * dist);
    const k = 1 - Math.pow(0.002, dt);
    cam.position.lerp(goal, k);
    if (this.s.shakeIntensity > 0.001) { cam.position.x += (Math.random() - 0.5) * this.s.shakeIntensity; cam.position.y += (Math.random() - 0.5) * this.s.shakeIntensity; this.s.shakeIntensity *= this.s.shakeDecay; }
    cam.lookAt(this._look.set(PLOT.x + Math.sin(this.yaw) * 1.3, this.baseY + 0.8, PLOT.z + Math.cos(this.yaw) * 1.3)); // (a little towards the camera: the panel covers the bottom of the screen)
    return true;
  }
  // A touch on the screen (u, v from 0 to 1): which cell to fill, or which block to take away.
  pick(u, v, mode = this.mode) {
    this._ray.setFromCamera(new THREE.Vector2(u * 2 - 1, -(v * 2 - 1)), this.s.camera);
    const hits = this._ray.intersectObjects([this.solid, this.glass, this.floor], false);
    const h = hits[0];
    if (!h) return { none: true };
    if (h.object === this.floor) {
      if (mode === 'remove') return { none: true };
      const i = Math.floor(h.point.x - X0), k = Math.floor(h.point.z - Z0);
      if (i < 0 || k < 0 || i >= GX || k >= GZ) return { outside: true };
      // On the floor: on top of what is already there.
      return { cell: [i, k, this.colTop(i, k)] };
    }
    const list = this.blocks.filter((b) => (b[3] === 'glass') === (h.object === this.glass));
    const b = list[h.instanceId];
    if (!b) return { none: true };
    if (mode === 'remove') return { block: b };
    const n = h.face.normal;
    const c = [b[0] + Math.round(n.x), b[1] + Math.round(n.z), b[2] + Math.round(n.y)];
    if (c[0] < 0 || c[1] < 0 || c[0] >= GX || c[1] >= GZ || c[2] < 0) return { outside: true };
    if (c[2] >= MAXH) return { full: true };
    if (this.at(...c)) return { none: true };
    return { cell: c };
  }
  // The wow: the crate falls from the sky, BOUM, the lid flies off and the blocks pop out.
  dropCrate(done) {
    this.crate.visible = true; this.crateT = 0; this.crateDone = done; this.crateBoom = false;
    this.crate.userData.lid.position.set(0, 0.96, 0); this.crate.userData.lid.rotation.set(0, 0, 0);
  }
  // The TNT on top of the tallest pile: the fuse fizzes, then BOUM (everything flies off in confetti).
  lightTnt(onBoom) {
    let best = [Math.floor(GX / 2), Math.floor(GZ / 2), 0];
    for (const b of this.blocks) if (b[2] + 1 > best[2]) best = [b[0], b[1], b[2] + 1];
    this.tnt.position.copy(this.cellCenter(best[0], best[1], Math.min(best[2], MAXH)));
    this.tnt.visible = true; this.tntT = 0; this.tntBoom = onBoom; this.tntDone = false;
  }
  explode() {
    const parts = [];
    for (const b of this.blocks) for (let j = 0; j < 2; j++) parts.push({ p: this.cellCenter(b[0], b[1], b[2] + 0.5), c: b[3] === 'wool' ? b[4] ?? TYPE_HEX.wool : TYPE_HEX[b[3]] });
    const conf = [0xff4a6a, 0xffd34a, 0x4ad86a, 0x4aa8ff, 0xb06aff, 0xffffff];
    while (parts.length < DEBRIS) parts.push({ p: this.tnt.position.clone().setY(this.tnt.position.y + 0.5), c: conf[parts.length % conf.length] });
    this.burst(parts.slice(0, DEBRIS), 1);
    this.blocks = []; this.pops.clear(); this.layout();
  }
  burst(parts, power = 1) {
    this.debV = parts.map(({ p, c }, i) => {
      const a = Math.random() * Math.PI * 2, sp = (1.5 + Math.random() * 4) * power;
      this.debris.setColorAt(i, new THREE.Color(c));
      return { p: p.clone(), v: new THREE.Vector3(Math.cos(a) * sp, (5 + Math.random() * 6) * power, Math.sin(a) * sp), r: Math.random() * 6 };
    });
    this.debris.count = this.debV.length;
    this.debris.instanceColor.needsUpdate = true;
    this.debris.visible = true; this.debT = 0;
  }
  // The gag: a block lands on the dog's head (or the hero's) and stays there like a little square hat.
  bonk(hex, onHead) {
    if (this.hat) { this.hat.parent?.remove(this.hat); this.hat = null; }
    const pet = this.s.pet, ph = pet?.tamed && pet.mesh?.visible ? pet.mesh.userData.parts?.head : null;
    const head = ph ?? this.s.player.userData.parts?.head;
    if (!head) return null;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: this.tex, color: hex, roughness: 0.85 }));
    m.scale.setScalar(ph ? 0.34 : 0.46);
    m.position.set(0, ph ? 0.36 : 0.78, ph ? 0.05 : 0);
    m.userData.dynamic = true;
    head.add(m);
    this.hat = m; this.hatT = 0; this.hatOn = ph ? 'dog' : 'hero';
    onHead?.(this.hatOn);
    return this.hatOn;
  }
  update(dt) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    const near = Math.hypot(p.x - PLOT.x, p.z - PLOT.z) < 70;
    this.g.visible = near;
    // The new blocks bounce a little.
    if (this.pops.size) {
      for (const [k, v] of this.pops) { if (v > 0.35) this.pops.delete(k); else this.pops.set(k, v + dt); }
      this.layout();
    }
    // The plan's see-through blocks shimmer.
    if (this.ghost.count) this.ghost.material.opacity = 0.28 + Math.sin(this.t * 3) * 0.1;
    // The crate: it falls, BOUM, the lid flies off, blocks pop out.
    if (this.crateT >= 0) {
      this.crateT += dt;
      const c = this.crate, at = this.cellCenter(2, 2, 0).setX(PLOT.x).setZ(PLOT.z), T = 1.1;
      if (this.crateT < T) { const k = this.crateT / T; c.position.set(at.x, at.y + 18 * (1 - k * k), at.z); c.rotation.y = this.crateT * 4; }
      else {
        c.position.copy(at);
        if (!this.crateBoom) {
          this.crateBoom = true;
          s.screenShake?.(0.3);
          s.particleBurst(at.clone().setY(at.y + 0.2), '#e8d8b0', 30);
          const cols = [TYPE_HEX.wood, TYPE_HEX.stone, TYPE_HEX.glass, TYPE_HEX.wool, 0xffd34a, 0xff4a6a];
          this.burst(Array.from({ length: 36 }, (_, i) => ({ p: at.clone().setY(at.y + 0.9), c: cols[i % cols.length] })), 0.8);
          this.crateDone?.();
        }
        const lid = c.userData.lid, k = this.crateT - T;
        lid.position.set(k * 1.5, 0.96 + k * 5 - k * k * 6, 0); lid.rotation.z = -k * 5;
        if (this.crateT > T + 1.6) { c.visible = false; this.crateT = -1; }
      }
    }
    // The TNT: it flashes white faster and faster, sparks on the fuse… BOUM.
    if (this.tntT >= 0) {
      this.tntT += dt;
      const T = 2.4, k = this.tntT;
      const flash = Math.sin(k * (6 + k * 10)) > 0.3;
      this.tnt.material.emissive.setHex(flash ? 0x886666 : 0x000000);
      this.tnt.scale.setScalar(1 + (k / T) * 0.25 + (flash ? 0.04 : 0));
      if (Math.floor(k * 8) !== Math.floor((k - dt) * 8)) s.particleBurst(this.tnt.position.clone().setY(this.tnt.position.y + 1.2), '#ffd34a', 4);
      if (k > T && !this.tntDone) {
        this.tntDone = true;
        this.tnt.visible = false; this.tnt.scale.setScalar(1);
        s.screenShake?.(0.5);
        this.explode();
        this.tntBoom?.();
        this.tntT = -1;
      }
    }
    // The debris: up, tumbling, down, bounce, then they shrink away.
    if (this.debT >= 0) {
      this.debT += dt;
      const d = this._d, k = this.debT;
      for (let i = 0; i < this.debV.length; i++) {
        const v = this.debV[i];
        v.v.y -= 12 * dt;
        v.p.addScaledVector(v.v, dt);
        const gy = s.groundAt(v.p.x, v.p.z) + 0.17;
        if (v.p.y < gy) { v.p.y = gy; v.v.set(v.v.x * 0.35, Math.abs(v.v.y) * 0.3, v.v.z * 0.35); }
        d.position.copy(v.p); d.rotation.set(v.r + k * 6, v.r * 2 + k * 4, 0);
        d.scale.setScalar(k < 2.4 ? 1 : Math.max(0.001, 1 - (k - 2.4) / 0.6));
        d.updateMatrix();
        this.debris.setMatrixAt(i, d.matrix);
      }
      this.debris.instanceMatrix.needsUpdate = true;
      if (k > 3) { this.debT = -1; this.debris.visible = false; }
    }
    // The little square hat wobbles, then falls off (7 seconds).
    if (this.hat) {
      this.hatT += dt;
      this.hat.rotation.z = Math.sin(this.hatT * 7) * 0.18;
      this.hat.rotation.x = Math.sin(this.hatT * 5.3) * 0.1;
      if (this.hatT > 7) { const w = this.hat.getWorldPosition(new THREE.Vector3()); this.hat.parent?.remove(this.hat); this.hat = null; s.particleBurst(w, '#ffffff', 10); }
    }
  }
}
