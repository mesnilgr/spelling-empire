// Le sapin du village (J23, v1.41.0). On the village square, north-east of the fountain, an immense fir tree, its
// branches still tied up with a red rope. The wow: the first touch, clac! the rope snaps, boïng! the branches
// spring open and all the snow flies off. Session 1: decorate it, a word at a time: three baubles fly from the
// hero onto the branches (five times, five colours), then two garlands wind round it from the bottom to the top;
// the golden baubles won in the Advent calendar (J12) go up too. The gag: after the third word the tree shivers
// and all its snow falls on the hero's head (a snowman!), and the last bauble bounces off… onto the dog's head
// (or Fer's). Session 2: a big ladder leans against the tree and the golden star waits at its foot: a word per
// rung (five rungs), the star word at the top, then the hero slides down into the snow (pouf!). Spell LUMIÈRE:
// all the lights come on and the whole village goes "Ooooh!", fireworks. Three presents appear under the tree
// (the Christmas sweater, a shower of stars, a jack-in-the-box that throws a snowball at your nose).
// Merged vertex-coloured meshes; the baubles and the lights are one instanced mesh each, both garlands one mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model } from './fauna.js';

export const TREE = { x: 4.9, z: -2.9 }; // on the village square, north-east of the fountain (in front of the shop)
const FACE = 0.7; // the side of the tree the camera sees (the camera looks from the south-east)
const dir = (a, r) => ({ x: TREE.x + Math.sin(a) * r, z: TREE.z + Math.cos(a) * r });
export const FRONT = dir(FACE, 2.5); // where the hero stands to touch the tree
export const LADDER_A = FACE + 0.5; // the ladder, a little to the east of the front
export const LADDER_BASE = dir(LADDER_A, 2.5);
export const GIFT_AT = [dir(FACE - 1.3, 2.1), dir(FACE - 0.85, 2.1), dir(FACE - 0.4, 2.1)]; // (south-west of the front, out of the ladder's way)
export const TOP_Y = 6.95; // where the star goes (and Cocotte waits in its place)
export const HEN_AT = { x: TREE.x, z: TREE.z };
export const BALL_WORDS = 5; // three baubles per word
export const GARLANDS = 2;
export const RUNGS = 5;
export const RUNG_H = 1.2;
export const GIFTS = ['sweater', 'stars', 'jack'];
export const STAR_WORD = { fr: 'étoile', en: 'star' };
export const LIGHT_WORD = { fr: 'lumière', en: 'light' };
export const BALL_COLORS = [0xe0302a, 0x2a6fe0, 0xf2c030, 0xd8dce4, 0xff6ab4];
const GOLD = 0xf6c43a;

export const TX = {
  fr: {
    name: 'Le sapin du village', tree: 'Le sapin', gift: 'Cadeau',
    treeSay: 'Un immense sapin est arrivé sur la place ! Ses branches sont encore attachées. Touche-le !',
    wow: 'Clac ! La corde casse… Boïng ! Le sapin ouvre ses branches, et toute la neige s’envole ! Maintenant, on le décore !',
    calendar: (n) => (n === 1 ? 'Et voici la boule dorée de ton calendrier ! Hop, sur le sapin !' : `Et voici les ${n} boules dorées de ton calendrier ! Hop, sur le sapin !`),
    ballTitle: '🎄 Des boules pour le sapin', ballInstr: 'Épelle le mot : trois boules volent sur le sapin !', ballLead: 'Pour décorer le sapin :',
    balls: ['Ding, ding, ding ! Trois boules rouges sur le sapin !', 'Trois boules bleues, comme le ciel !', 'Trois boules dorées ! Elles brillent !', 'Trois boules argentées, comme la lune !', 'Trois boules roses ! Que c’est joli !'],
    snowGag: 'Oh ! Le sapin tremble… FLOUF ! Toute sa neige tombe sur ta tête ! Tu es un bonhomme de neige ! Brrr !',
    bounce: (who) => `Boïng ! Oups… la dernière boule a rebondi… et elle est tombée sur la tête de ${who} !`,
    bounceDog: (dog) => `${dog} ne bouge plus : il est très fier de sa boule !`,
    bounceFer: 'BIP ? FER A UNE BOULE SUR LA TÊTE. FER EST BEAU. BIP !',
    garTitle: '✨ La guirlande', garInstr: 'Épelle le mot : la guirlande s’enroule autour du sapin !', garLead: 'Pour la guirlande :',
    gar: ['Zioup ! La guirlande dorée fait le tour du sapin, jusqu’en haut !', 'Zioup ! La guirlande rouge et blanche, comme un sucre d’orge !'],
    next: 'Encore ! Touche le sapin pour la suite de la décoration.',
    garGo: 'Et maintenant, les guirlandes ! Touche le sapin.',
    done1: 'Bravo ! Le sapin est tout décoré ! Mais regarde, tout en haut : il manque l’étoile… Reviens bientôt !',
    soon1: 'Il manque l’étoile, tout en haut ! Reviens bientôt : on va la poser.',
    shake: 'Tu secoues le sapin… FLOUF ! De la neige sur ta tête !',
    shakeSurprise: 'Tu secoues le sapin… FLOUF ! De la neige… et une surprise : des étoiles !',
    partTwo: 'Clac ! Une grande échelle est posée contre le sapin, et l’étoile dorée attend en bas. Grimpe pour la poser tout en haut !',
    ladderSay: 'L’échelle de mots ! Un mot par barreau. Touche le sapin pour grimper !',
    rungTitle: (k, n) => `🪜 Barreau ${k} sur ${n}`, rungInstr: 'Épelle le mot, et tu montes d’un barreau !', rungLead: 'Pour monter :',
    rung: ['Hop ! Un barreau !', 'Hop ! Encore un !', 'Tu montes, tu montes…', 'Ne regarde pas en bas !', 'Tout en haut ! Bravo !'],
    starTitle: '⭐ L’étoile', starInstr: 'Épelle le mot, et pose l’étoile au sommet !', starLead: 'Tout en haut du sapin, écris :',
    starOn: 'Ding ! L’étoile est posée tout en haut du sapin ! Elle brille !',
    slide: 'Et maintenant… on redescend ! Wiiiii… POUF ! Dans la neige !',
    lightGo: 'Il reste à allumer le sapin ! Touche-le, et écris LUMIÈRE.',
    lightTitle: '💡 Allumer le sapin', lightInstr: 'Épelle le mot, et le sapin s’allume !', lightLead: 'Pour allumer le sapin, écris :',
    lit: 'Clic ! Toutes les lumières s’allument !',
    ooh: 'Tout le village : « Ooooooh ! » Que c’est beau !',
    giftsGo: 'Regarde ! Trois cadeaux sont apparus sous le sapin. Touche-les !',
    giftTitle: '🎁 Un cadeau sous le sapin', giftInstr: 'Épelle le mot pour ouvrir le cadeau !', giftLead: 'Pour ouvrir le cadeau :',
    gifts: {
      sweater: 'Un pull de Noël, avec un renne dessus ! Tu le mets tout de suite !',
      stars: 'Une pluie d’étoiles ! Dix étoiles pour toi !',
      jack: 'Boïng ! Un diable à ressort… qui t’envoie une boule de neige sur le nez ! Hi hi !',
    },
    giftSay: 'Un cadeau sous le sapin ! Touche-le.',
    giftsMore: (k) => `Encore ${k} cadeau${k > 1 ? 'x' : ''} sous le sapin !`,
    done2: 'Bravo ! Le sapin du village brille de toutes ses lumières. Il est prêt pour la grande fête de Noël !',
    litSay: 'Ton sapin brille ! Touche-le pour le secouer…',
    cocotte: 'Cot cot ! Cocotte était tout en haut du sapin, à la place de l’étoile ! Elle s’envole…',
    notYet: 'touche le grand sapin, sur la place du village.',
    lines1: (balls, gar, n) => `🔴 Boules sur le sapin : ${balls} · ✨ Guirlandes : ${gar}/${n}`,
    lines2: (rungs, n, star, lit) => `🪜 Barreaux : ${rungs}/${n}${star ? ' · ⭐ L’étoile est posée ✓' : ''}${lit ? ' · 💡 Le sapin est allumé ✓' : ''}`,
    lines3: (k, n) => `🎁 Cadeaux ouverts : ${k}/${n}`,
    ballOn: (who) => `🔴 ${who} porte une boule de Noël sur la tête`,
  },
  en: {
    name: 'The village tree', tree: 'The tree', gift: 'Present',
    treeSay: 'A huge Christmas tree has arrived on the square! Its branches are still tied up. Touch it!',
    wow: 'Snap! The rope breaks… Boing! The tree opens its branches, and all the snow flies off! Now, let’s decorate it!',
    calendar: (n) => (n === 1 ? 'And here is the golden bauble from your calendar! Up it goes, onto the tree!' : `And here are the ${n} golden baubles from your calendar! Up they go, onto the tree!`),
    ballTitle: '🎄 Baubles for the tree', ballInstr: 'Spell the word: three baubles fly onto the tree!', ballLead: 'To decorate the tree:',
    balls: ['Ding, ding, ding! Three red baubles on the tree!', 'Three blue baubles, like the sky!', 'Three golden baubles! They shine!', 'Three silver baubles, like the moon!', 'Three pink baubles! So pretty!'],
    snowGag: 'Oh! The tree is shaking… FLUMP! All its snow falls on your head! You are a snowman! Brrr!',
    bounce: (who) => `Boing! Oops… the last bauble bounced… and it landed on ${who}’s head!`,
    bounceDog: (dog) => `${dog} is standing very still: so proud of the bauble!`,
    bounceFer: 'BEEP? IRON HAS A BAUBLE ON HIS HEAD. IRON IS HANDSOME. BEEP!',
    garTitle: '✨ The garland', garInstr: 'Spell the word: the garland winds round the tree!', garLead: 'For the garland:',
    gar: ['Zoom! The golden garland goes round the tree, all the way to the top!', 'Zoom! The red and white garland, like a candy cane!'],
    next: 'More! Touch the tree for the next decoration.',
    garGo: 'And now, the garlands! Touch the tree.',
    done1: 'Great job! The tree is all decorated! But look, right at the top: the star is missing… Come back soon!',
    soon1: 'The star is missing, right at the top! Come back soon: we will put it up.',
    shake: 'You shake the tree… FLUMP! Snow on your head!',
    shakeSurprise: 'You shake the tree… FLUMP! Snow… and a surprise: stars!',
    partTwo: 'Clack! A big ladder leans against the tree, and the golden star is waiting at the bottom. Climb up and put it on the very top!',
    ladderSay: 'The word ladder! One word for each rung. Touch the tree to climb!',
    rungTitle: (k, n) => `🪜 Rung ${k} of ${n}`, rungInstr: 'Spell the word, and you climb one rung!', rungLead: 'To climb:',
    rung: ['Up! One rung!', 'Up! Another one!', 'Higher and higher…', 'Don’t look down!', 'All the way up! Great job!'],
    starTitle: '⭐ The star', starInstr: 'Spell the word, and put the star on the top!', starLead: 'At the top of the tree, write:',
    starOn: 'Ding! The star is on the very top of the tree! It shines!',
    slide: 'And now… back down! Wheeee… FLUMP! Into the snow!',
    lightGo: 'Now let’s light up the tree! Touch it, and write LIGHT.',
    lightTitle: '💡 Light up the tree', lightInstr: 'Spell the word, and the tree lights up!', lightLead: 'To light up the tree, write:',
    lit: 'Click! All the lights come on!',
    ooh: 'The whole village: “Ooooooh!” How beautiful!',
    giftsGo: 'Look! Three presents appeared under the tree. Touch them!',
    giftTitle: '🎁 A present under the tree', giftInstr: 'Spell the word to open the present!', giftLead: 'To open the present:',
    gifts: {
      sweater: 'A Christmas sweater, with a reindeer on it! You put it on right away!',
      stars: 'A shower of stars! Ten stars for you!',
      jack: 'Boing! A jack-in-the-box… and it throws a snowball at your nose! Hee hee!',
    },
    giftSay: 'A present under the tree! Touch it.',
    giftsMore: (k) => `${k} more present${k > 1 ? 's' : ''} under the tree!`,
    done2: 'Great job! The village tree shines with all its lights. It is ready for the big Christmas party!',
    litSay: 'Your tree is shining! Touch it to shake it…',
    cocotte: 'Cluck cluck! Cocotte was right at the top of the tree, where the star goes! Off she flies…',
    notYet: 'touch the big tree, on the village square.',
    lines1: (balls, gar, n) => `🔴 Baubles on the tree: ${balls} · ✨ Garlands: ${gar}/${n}`,
    lines2: (rungs, n, star, lit) => `🪜 Rungs: ${rungs}/${n}${star ? ' · ⭐ The star is up ✓' : ''}${lit ? ' · 💡 The tree is lit ✓' : ''}`,
    lines3: (k, n) => `🎁 Presents opened: ${k}/${n}`,
    ballOn: (who) => `🔴 ${who} wears a Christmas bauble on the head`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);
const TIERS = [[0.7, 2.7, 1.55], [1.9, 3.8, 1.3], [3.0, 4.9, 1.05], [4.1, 5.9, 0.8], [5.1, 6.8, 0.55]]; // bottom, top, radius
const envelope = (y) => Math.max(0.3, 1.53 - (y - 0.7) * 0.17); // the tree's outline at height y

function colored(g, c) {
  g = g.index ? g.toNonIndexed() : g;
  const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
// The tree: a trunk in a red pot, five tiers of branches (two greens), a little snow on each tier. One mesh.
function treeGeo() {
  const geos = [colored(new THREE.CylinderGeometry(0.28, 0.34, 1.2, 8).translate(0, 0.6, 0), 0x6a4428), colored(new THREE.CylinderGeometry(0.7, 0.55, 0.55, 8).translate(0, 0.27, 0), 0xb8302a), colored(new THREE.CylinderGeometry(0.74, 0.74, 0.08, 8).translate(0, 0.56, 0), GOLD)];
  TIERS.forEach(([b, t, r], i) => {
    geos.push(colored(new THREE.ConeGeometry(r, t - b, 9).translate(0, (b + t) / 2, 0).rotateY(i * 0.35), i % 2 ? 0x2a7a3a : 0x23683a));
    geos.push(colored(new THREE.ConeGeometry(r * 0.55, (t - b) * 0.42, 9).translate(0, t - (t - b) * 0.21 + 0.02, 0).rotateY(i * 0.35), 0xf4f8ff));
  });
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}
// The red rope that keeps the folded branches tied up (until the wow).
function ropeGeo() {
  const b = [];
  for (let i = 0; i < 70; i++) {
    const k = i / 69, y = 0.9 + k * 5.8, a = k * Math.PI * 2 * 4.5, r = envelope(y) * 0.34 + 0.06;
    b.push([0.1, 0.1, 0.1, 0xd8302a, Math.sin(a) * r, y, Math.cos(a) * r]);
  }
  b.push([0.34, 0.2, 0.08, 0xd8302a, -0.18, 2.1, 0.68], [0.34, 0.2, 0.08, 0xd8302a, 0.18, 2.1, 0.68], [0.12, 0.12, 0.1, 0xb8201a, 0, 2.1, 0.7]); // the bow
  return model(b);
}
// Both garlands, one after the other in the same mesh (shown bit by bit with the draw range): gold tinsel, then
// red and white beads like a candy cane.
const GAR_SEG = 96;
function garlandGeo() {
  const b = [];
  for (let gi = 0; gi < GARLANDS; gi++) {
    for (let i = 0; i < GAR_SEG; i++) {
      const k = i / (GAR_SEG - 1), y = 0.95 + k * 5.6, a = gi * Math.PI + k * Math.PI * 2 * 3.5, r = envelope(y) * 0.86 + 0.08;
      const c = gi === 0 ? (i % 2 ? 0xffd84a : 0xf2b42a) : (Math.floor(i / 2) % 2 ? 0xffffff : 0xe0302a);
      b.push([0.12, 0.1, 0.12, c, Math.sin(a) * r, y - 0.05 * Math.sin(a * 2), Math.cos(a) * r]);
    }
  }
  return model(b);
}
// The ladder: two rails and seven rungs, in its own frame (y up the ladder, z outwards from the tree).
const LADDER_RISE = 6.4, LADDER_RUN = 1.75;
function ladderGeo() {
  const L = Math.hypot(LADDER_RISE, LADDER_RUN), b = [[0.1, L, 0.1, 0x8a5a32, -0.32, L / 2, 0], [0.1, L, 0.1, 0x8a5a32, 0.32, L / 2, 0]];
  for (let i = 1; i <= 6; i++) b.push([0.64, 0.08, 0.1, 0xc89a5a, 0, (i / 6.4) * L, 0]);
  return model(b);
}
// The star: five points, golden, a little thick. Its own material (it glows when the tree is lit).
function starGeo() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.24 : 0.56;
    if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r); else s.moveTo(Math.sin(a) * r, Math.cos(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false });
  g.translate(0, 0, -0.07);
  return g;
}
// A present: a box, a ribbon both ways, a bow on top.
function giftGeo(c, rib) {
  return model([[0.62, 0.5, 0.62, c, 0, 0.25, 0], [0.64, 0.52, 0.12, rib, 0, 0.25, 0], [0.12, 0.52, 0.64, rib, 0, 0.25, 0], [0.18, 0.14, 0.12, rib, -0.1, 0.56, 0], [0.18, 0.14, 0.12, rib, 0.1, 0.56, 0]]);
}
// The heap of snow on the hero's head (the gag).
function snowHatGeo() {
  return model([[0.62, 0.22, 0.6, 0xf6f9ff, 0, 0, 0], [0.44, 0.18, 0.44, 0xffffff, 0.02, 0.18, -0.02], [0.24, 0.14, 0.24, 0xeef4ff, -0.04, 0.32, 0.02], [0.2, 0.12, 0.18, 0xf6f9ff, 0.3, -0.08, 0.1], [0.18, 0.1, 0.2, 0xf6f9ff, -0.3, -0.1, -0.08]]);
}
// Where the baubles hang: at the bottom edge of each tier, spread round the tree (the camera's side first).
function hooks() {
  const per = [9, 8, 7, 5, 3], out = [];
  TIERS.forEach(([b, t, r], ti) => {
    for (let i = 0; i < per[ti]; i++) {
      const a = FACE + (i / per[ti]) * Math.PI * 2 + ti * 0.5, y = b + (t - b) * 0.16, rr = r * 0.82 + 0.06;
      out.push({ x: Math.sin(a) * rr, y, z: Math.cos(a) * rr, front: Math.cos(a - FACE) });
    }
  });
  // The camera's side first, so the first baubles are seen.
  return out.sort((p, q) => q.front - p.front);
}

export class XmasTree {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = s.groundAt(TREE.x, TREE.z);
    this.root = new THREE.Group();
    this.root.position.set(TREE.x, gy, TREE.z);
    s.scene.add(this.root);
    this.body = new THREE.Group(); // (what folds and springs open)
    this.root.add(this.body);
    this.treeMesh = new THREE.Mesh(treeGeo(), MAT);
    this.treeMesh.castShadow = true;
    this.body.add(this.treeMesh);
    this.rope = new THREE.Mesh(ropeGeo(), MAT);
    this.root.add(this.rope);
    // The baubles: one instanced mesh (hidden ones are scaled to nothing).
    this.hooks = hooks();
    this.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.35 }), this.hooks.length);
    this.balls.frustumCulled = false;
    this._m = new THREE.Object3D();
    this._c = new THREE.Color();
    for (let i = 0; i < this.hooks.length; i++) { this._m.position.set(0, -50, 0); this._m.scale.setScalar(0.001); this._m.updateMatrix(); this.balls.setMatrixAt(i, this._m.matrix); this.balls.setColorAt(i, this._c.set(0xffffff)); }
    this.body.add(this.balls);
    this.ballOn = []; // colour of each hung bauble
    this.flying = []; // baubles on their way from the hero to a hook
    // The garlands (draw range grows as they wind up).
    this.garland = new THREE.Mesh(garlandGeo(), MAT);
    this.garVerts = 36 * GAR_SEG; // (36 vertices per box)
    this.garShown = 0; this.garTo = 0;
    this.garland.geometry.setDrawRange(0, 0);
    this.garland.frustumCulled = false;
    this.body.add(this.garland);
    // The lights (session 2): small glowing beads along a third spiral.
    const NL = 44;
    this.lights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), new THREE.MeshBasicMaterial(), NL);
    this.lightCols = [0xff3a3a, 0xffe14a, 0x4a9aff, 0x5aff7a, 0xff7ad8];
    for (let i = 0; i < NL; i++) {
      const k = i / (NL - 1), y = 1.0 + k * 5.5, a = Math.PI / 2 + k * Math.PI * 2 * 4, r = envelope(y) * 0.92 + 0.1;
      this._m.position.set(Math.sin(a) * r, y + 0.08, Math.cos(a) * r); this._m.scale.setScalar(1); this._m.updateMatrix();
      this.lights.setMatrixAt(i, this._m.matrix);
      this.lights.setColorAt(i, this._c.set(0x3a3a3a));
    }
    this.lights.visible = false;
    this.lightsOn = false; this.blinkT = 0; this.blinkK = 0;
    this.body.add(this.lights);
    // The star: at the foot of the ladder (session 2), then on the top.
    this.starMat = new THREE.MeshStandardMaterial({ color: GOLD, emissive: 0xffb81a, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.4 });
    this.star = new THREE.Mesh(starGeo(), this.starMat);
    this.star.visible = false;
    s.scene.add(this.star);
    this.starFly = null; this.starOn = false;
    // The ladder.
    this.ladder = new THREE.Mesh(ladderGeo(), MAT);
    this.ladder.rotation.order = 'YXZ';
    this.ladder.rotation.set(-Math.atan2(LADDER_RUN, LADDER_RISE), LADDER_A, 0);
    this.ladder.position.set(LADDER_BASE.x, s.groundAt(LADDER_BASE.x, LADDER_BASE.z), LADDER_BASE.z);
    this.ladder.visible = false;
    this.ladderDrop = null;
    s.scene.add(this.ladder);
    // The presents (session 2).
    const GC = [[0xd8302a, 0xf6d63a], [0x2a8a4a, 0xffffff], [0x3a6ae0, 0xff6ab4]];
    this.gifts = GIFT_AT.map((p, i) => {
      const m = new THREE.Mesh(giftGeo(...GC[i]), MAT);
      m.position.set(p.x, s.groundAt(p.x, p.z), p.z);
      m.rotation.y = i * 0.7;
      m.visible = false;
      m.castShadow = true;
      s.scene.add(m);
      const obj = s._addInteractable({ kind: 'xgift', gift: GIFTS[i], worldPos: m.position.clone(), iconY: 1.3, reach: 2.0, hitRadius: 0.7, active: false });
      this.setSpot(obj, false);
      return { m, obj, pop: 0 };
    });
    // The snow on the hero's head; the bauble on the dog's (or Fer's) head.
    this.snowHat = new THREE.Mesh(snowHatGeo(), MAT);
    this.snowHat.visible = false;
    s.scene.add(this.snowHat);
    this.snowT = 0; this.snowFall = 0;
    this.headBall = null;
    // The climb (session 2): the ladder carries the hero.
    this.climb = null;
    s.collidables.push({ x: TREE.x, z: TREE.z, r: 1.35 });
    // (Fer's patrol keeps clear of the tree and its presents)
    if (s.golem?.points?.length > 1) s.golem.points = s.golem.points.filter((q) => Math.hypot(q.x - TREE.x, q.z - TREE.z) > 3.2);
    this.treeObj = s._addInteractable({ kind: 'xtree', worldPos: new THREE.Vector3(FRONT.x, gy, FRONT.z), iconY: 3.4, reach: 3.0, hitRadius: 1.6 });
    // Folded until the wow.
    this.open = 0.34; this.spring = null; this.shakeT = 0;
    this.body.scale.set(this.open, 1, this.open);
    for (const m of [this.root, this.star, this.ladder, this.snowHat, ...this.gifts.map((g) => g.m)]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  setSpot(o, on) {
    o.active = on; o.iconHolder.visible = on;
    if (o.labelEl) o.labelEl.style.display = on ? '' : 'none';
  }
  // The wow: the rope snaps, the branches spring open, the snow flies off. `instant`: simply open (a saved game).
  unfold(instant = false) {
    this.rope.visible = false;
    if (instant) { this.open = 1; this.spring = null; this.body.scale.set(1, 1, 1); return; }
    this.spring = { t: 0 };
    this.focus(3.5);
    const b = this.root.position;
    for (let i = 0; i < 6; i++) setTimeout(() => this.s.particleBurst(new THREE.Vector3(b.x + (Math.random() - 0.5) * 2, b.y + 1.5 + i, b.z + (Math.random() - 0.5) * 2), i % 2 ? '#ffffff' : '#dfeeff', 22), i * 90);
  }
  // The camera frames the whole tree for a moment (the wow, the star, the lights).
  focus(secs, y = 3.2) { this.s.camFocus = { x: TREE.x, z: TREE.z, y, t: secs }; }
  folded() { return !!this.rope.visible; }
  hookWorld(i, out = new THREE.Vector3()) { const h = this.hooks[i]; return out.set(this.root.position.x + h.x, this.root.position.y + h.y, this.root.position.z + h.z); }
  // Baubles: `n` more of colour `c`, flying from `from` (or simply hung).
  addBalls(n, c, from = null) {
    for (let k = 0; k < n; k++) {
      const i = this.ballOn.length;
      if (i >= this.hooks.length) return;
      this.ballOn.push(c);
      this.balls.setColorAt(i, this._c.set(c));
      if (from) this.flying.push({ i, k: -k * 0.18, from: from.clone() });
      else this.placeBall(i, 1);
    }
    this.balls.instanceColor.needsUpdate = true;
  }
  placeBall(i, sc, at = null) {
    const h = this.hooks[i];
    if (at) this._m.position.set((at.x - this.root.position.x) / this.body.scale.x, at.y - this.root.position.y, (at.z - this.root.position.z) / this.body.scale.z);
    else this._m.position.set(h.x, h.y + Math.sin(this.t * 2 + i) * 0.015, h.z);
    this._m.scale.setScalar(sc);
    this._m.updateMatrix();
    this.balls.setMatrixAt(i, this._m.matrix);
    this.balls.instanceMatrix.needsUpdate = true;
  }
  setBalls(cols) { // (a saved game: the same baubles, hung)
    for (let i = 0; i < this.hooks.length; i++) { this._m.position.set(0, -50, 0); this._m.scale.setScalar(0.001); this._m.updateMatrix(); this.balls.setMatrixAt(i, this._m.matrix); }
    this.ballOn = []; this.flying = [];
    this.balls.instanceMatrix.needsUpdate = true;
    for (const c of cols) this.addBalls(1, c);
  }
  // The garlands: `n` of them wound (`anim`: it winds up now).
  setGarlands(n, anim = false) {
    this.garTo = Math.min(GARLANDS, n) * this.garVerts;
    if (!anim) { this.garShown = this.garTo; this.garland.geometry.setDrawRange(0, this.garShown); }
  }
  setLights(on, anim = false) {
    this.lights.visible = true;
    this.lightsOn = on;
    if (on && anim) { this.lightWave = 0; this.focus(7); }
    for (let i = 0; i < this.lights.count; i++) this.lights.setColorAt(i, this._c.set(on && !anim ? this.lightCols[i % this.lightCols.length] : 0x3a3a3a));
    this.lights.instanceColor.needsUpdate = true;
    this.starMat.emissiveIntensity = on ? 1.4 : 0.45;
  }
  // The star: lying at the foot of the ladder, flying up to the top, or on the top.
  setStar(where, from = null) {
    this.star.visible = where !== 'none';
    this.starAtBase = where === 'base';
    this.starOn = where === 'top';
    const g = this.s.groundAt(LADDER_BASE.x, LADDER_BASE.z);
    this.starBase = new THREE.Vector3(LADDER_BASE.x + Math.sin(LADDER_A) * 0.7, g + 0.2, LADDER_BASE.z + Math.cos(LADDER_A) * 0.7);
    this.starTop = new THREE.Vector3(TREE.x, this.root.position.y + TOP_Y + 0.25, TREE.z);
    if (where === 'fly') this.starFly = { k: 0, from: from.clone() };
    else this.starFly = null;
    if (where === 'top') this.star.position.copy(this.starTop);
    if (where === 'base') { this.star.position.copy(this.starBase); this.star.rotation.set(-Math.PI / 2, 0, 0); }
    this.star.scale.setScalar(where === 'base' ? 0.8 : 1);
  }
  showLadder(on, drop = false) {
    this.ladder.visible = on;
    this.ladderOn = on;
    this.ladderDrop = on && drop ? { k: 0 } : null;
    if (!drop) this.ladder.rotation.x = -Math.atan2(LADDER_RUN, LADDER_RISE);
  }
  showGift(i, on, pop = false) {
    const g = this.gifts[i];
    g.m.visible = on; this.setSpot(g.obj, on);
    g.pop = on && pop ? 1 : 0;
    if (!pop) g.m.scale.setScalar(1);
  }
  // The heap of snow falls on the hero's head (for `secs`).
  snowOnHead(secs = 4.5) { this.snowT = secs; this.snowFall = 1; this.snowHat.visible = true; }
  shake() { this.shakeT = 0.9; }
  // The bauble on a head: `parent` an object (the dog's head, Fer's mesh), at `y`.
  setHeadBall(parent, y, c = 0xe0302a) {
    if (this.headBall) { this.headBall.parent?.remove(this.headBall); this.headBall = null; }
    if (!parent) return;
    this.headBall = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.35 }));
    this.headBall.position.set(0, y, 0);
    this.headBall.userData.dynamic = true;
    parent.add(this.headBall);
  }
  // On the ladder: the hero's feet at height h (0 = the ground, RUNGS * RUNG_H = the top).
  ladderPoint(h, out = new THREE.Vector3()) {
    const g = this.s.groundAt(LADDER_BASE.x, LADDER_BASE.z), k = h / LADDER_RISE, ox = Math.sin(LADDER_A), oz = Math.cos(LADDER_A);
    return out.set(LADDER_BASE.x - ox * LADDER_RUN * k + ox * 0.32, g + h, LADDER_BASE.z - oz * LADDER_RUN * k + oz * 0.32);
  }
  get riding() { return !!this.climb; }
  startClimb(rung) { this.climb = { h: rung * RUNG_H, from: rung * RUNG_H, to: rung * RUNG_H, k: 1, dur: 0.9 }; }
  climbTo(rung, dur = 0.9) { if (!this.climb) return; this.climb.from = this.climb.h; this.climb.to = rung * RUNG_H; this.climb.k = 0; this.climb.dur = dur; }
  stopClimb() { this.climb = null; }
  get climbing() { return !!this.climb && this.climb.k < 1; }
  rideStep(dt) {
    const s = this.s, c = this.climb;
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6);
    if (c.k < 1) { c.k = Math.min(1, c.k + dt / c.dur); c.h = c.from + (c.to - c.from) * (c.to > c.from ? easeOut(c.k) : c.k * c.k); if (c.k >= 1) this.onClimbed?.(c.to / RUNG_H); }
    // A little step up and down while climbing (hands and feet).
    const bob = c.k < 1 && c.to > c.from ? Math.sin(c.k * Math.PI * 2) * 0.06 : 0;
    this.ladderPoint(c.h + bob, s.player.position);
    s.player.rotation.y = LADDER_A + Math.PI;
    s.player.userData.isMoving = c.k < 1;
  }
  // The dog waits at the foot of the ladder, looking up.
  seatDog(pet, t) {
    const m = pet.mesh, x = LADDER_BASE.x + Math.sin(LADDER_A + 0.6) * 1.3, z = LADDER_BASE.z + Math.cos(LADDER_A + 0.6) * 1.3;
    m.position.set(x, this.s.groundAt(x, z), z);
    m.rotation.y = Math.atan2(TREE.x - x, TREE.z - z);
    const tail = m.userData.parts?.tail;
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.6;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const world = !!s.worlds?.current;
    const near = !world && Math.hypot(p.x - TREE.x, p.z - TREE.z) < 60;
    this.root.visible = near;
    // Next to the tree, the camera looks a little up and towards it, so the whole tree is seen.
    const d = Math.hypot(p.x - TREE.x, p.z - TREE.z);
    if (!world && !this.climb && d < 5.5 && (!s.camFocus || s.camFocus.soft || s.camFocus.t <= 0)) s.camFocus = { x: p.x + (TREE.x - p.x) * 0.45, z: p.z + (TREE.z - p.z) * 0.45, y: p.y + 2.2, t: 0.25, soft: true };
    this.star.visible = near && (this.starOn || !!this.starFly || this.starAtBase);
    this.ladder.visible = near && this.ladderOn;
    for (const g of this.gifts) g.m.visible = near && g.obj.active;
    // The branches spring open (a big wobble), then the tree shivers when shaken.
    if (this.spring) {
      const f = this.spring;
      f.t += dt;
      this.open = 1 - (1 - 0.34) * Math.exp(-4 * f.t) * Math.cos(11 * f.t);
      if (f.t > 1.6) { this.open = 1; this.spring = null; }
      this.body.scale.set(this.open, 1 + (1 - this.open) * -0.1, this.open);
    }
    if (this.shakeT > 0) { this.shakeT -= dt; this.body.rotation.z = Math.sin(this.t * 40) * 0.03 * Math.max(0, this.shakeT); this.body.rotation.x = Math.cos(this.t * 33) * 0.02 * Math.max(0, this.shakeT); } else { this.body.rotation.z = 0; this.body.rotation.x = 0; }
    // Baubles fly from the hero onto their hook in an arc, with a little bounce.
    if (this.flying.length) {
      const to = new THREE.Vector3(), at = new THREE.Vector3();
      this.flying = this.flying.filter((f) => {
        f.k += dt / 0.75;
        if (f.k <= 0) return true;
        const u = Math.min(1, f.k);
        this.hookWorld(f.i, to);
        at.lerpVectors(f.from, to, easeOut(u)); at.y += Math.sin(u * Math.PI) * 1.8;
        this.placeBall(f.i, 0.6 + u * 0.4 + (u >= 1 ? 0 : Math.sin(u * Math.PI) * 0.3), u >= 1 ? null : at);
        if (u >= 1) { this.onBall?.(f.i); return false; }
        return true;
      });
    } else if (near && this.ballOn.length && Math.floor(this.t * 10) % 3 === 0) {
      for (let i = 0; i < this.ballOn.length; i++) this.placeBall(i, 1); // (they sway a little)
    }
    // The garland winds up, bead by bead.
    if (this.garShown < this.garTo) {
      this.garShown = Math.min(this.garTo, this.garShown + dt * this.garVerts / 1.6);
      this.garland.geometry.setDrawRange(0, Math.floor(this.garShown / 36) * 36);
    }
    // The lights: they come on from the bottom to the top, then twinkle.
    if (this.lightsOn) {
      if (this.lightWave !== undefined && this.lightWave !== null) {
        this.lightWave += dt * 22;
        const n = Math.min(this.lights.count, Math.floor(this.lightWave));
        for (let i = 0; i < n; i++) this.lights.setColorAt(i, this._c.set(this.lightCols[i % this.lightCols.length]));
        this.lights.instanceColor.needsUpdate = true;
        if (n >= this.lights.count) { this.lightWave = null; this.onLit?.(); }
      } else if ((this.blinkT += dt) > 0.45 && near) {
        this.blinkT = 0; this.blinkK ^= 1;
        for (let i = 0; i < this.lights.count; i++) this.lights.setColorAt(i, this._c.set(this.lightCols[i % this.lightCols.length]).multiplyScalar((i + this.blinkK) % 2 ? 0.45 : 1));
        this.lights.instanceColor.needsUpdate = true;
      }
    }
    // The star: up from the hero's hands to the top, spinning; on the top it turns slowly.
    if (this.starFly) {
      const f = this.starFly;
      f.k = Math.min(1, f.k + dt / 1.1);
      this.star.position.lerpVectors(f.from, this.starTop, easeOut(f.k));
      this.star.position.y += Math.sin(f.k * Math.PI) * 0.8;
      this.star.rotation.set(0, f.k * Math.PI * 6, 0);
      this.star.scale.setScalar(0.6 + f.k * 0.4 + Math.sin(f.k * Math.PI) * 0.4);
      this.star.visible = true;
      if (f.k >= 1) { this.starFly = null; this.starOn = true; this.starAtBase = false; this.onStar?.(); }
    } else if (this.starOn) {
      this.star.position.copy(this.starTop);
      this.star.position.y += Math.sin(this.t * 2) * 0.03;
      this.star.rotation.set(0, this.t * 0.8, 0);
      this.star.scale.setScalar(1 + (this.lightsOn ? Math.sin(this.t * 5) * 0.06 : 0));
    }
    // The ladder falls into place against the tree (clac!).
    if (this.ladderDrop) {
      const d = this.ladderDrop, lean = -Math.atan2(LADDER_RUN, LADDER_RISE);
      d.k = Math.min(1, d.k + dt / 0.9);
      this.ladder.rotation.x = lean + (1 - d.k * d.k) * 1.25;
      if (d.k >= 1) { this.ladderDrop = null; this.onLadder?.(); }
    }
    // The presents pop up.
    for (const g of this.gifts) if (g.pop > 0) { g.pop = Math.max(0, g.pop - dt * 1.6); const u = 1 - g.pop; g.m.scale.setScalar(easeOut(u) + Math.sin(u * Math.PI) * 0.35); }
    // The snow on the hero's head: it drops from above, stays a moment, then melts away.
    if (this.snowT > 0) {
      this.snowT -= dt;
      const sh = s.playerShrink ?? 1;
      if (this.snowFall > 0) this.snowFall = Math.max(0, this.snowFall - dt * 3);
      this.snowHat.position.set(p.x, p.y + 1.98 * sh + this.snowFall * this.snowFall * 4, p.z);
      this.snowHat.rotation.y = s.player.rotation.y;
      this.snowHat.scale.setScalar(sh * Math.min(1, this.snowT / 0.6));
      if (this.snowT <= 0) this.snowHat.visible = false;
    }
  }
}
