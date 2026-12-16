// Le tournoi des mots d'Alaric (J28, v1.46.0). West of the tavern, at the edge of the meadow, a round arena of
// sand with a little stage in the middle, wooden stands and coloured flags, Alaric's presenter's desk and a big
// golden gong. The wow: touch the gong, GONNNG! the flags shoot up and the stands fill with the hero's friends
// (Fer, the snow golem, sheep, a cow, a pig, the dog and Cocotte with her little flag), pop, pop, pop, fireworks.
// Session 1: rounds 1 to 3 (three words each, harder and harder, a golden word in round 2 that doubles the points),
// the bronze cup comes down from the sky into the hero's hands. Session 2: rounds 4 to 6 with the words missed this
// month (spaced repetition), the silver cup, then the gold cup; then a "round of the day" to try again every day.
// The gags: Fer claps so hard (BONG! BONG!) that he falls over backwards; a sheep falls asleep and snores, the gong
// wakes it up and it leaps into the air. The cups go on a little table in the cottage, to show off.
// Merged vertex-coloured meshes: the arena is one mesh, each friend in the stands one mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model, ANIMAL_KINDS } from './fauna.js';
import { createBlockyCharacter, animateCharacter, playAction } from './characters.js';

export const ARENA = { x: -41, z: 27 }; // west of the tavern, past the edge of the village, a clearing made for it
export const FACE = 0.7; // the side the camera sees (it looks from the south-east)
const dir = (a, r) => ({ x: ARENA.x + Math.sin(a) * r, z: ARENA.z + Math.cos(a) * r });
export const GONG = dir(FACE + 0.6, 3.0); // the gong, at the front of the stage, a little to the east
export const DESK = dir(FACE - 0.8, 3.2); // Alaric's presenter's desk, a little to the south
export const STAGE_R = 1.3, STAGE_H = 0.35;
export const ROWS = [{ r: 4.8, h: 0.5 }, { r: 5.75, h: 1.0 }, { r: 6.7, h: 1.5 }]; // the stands: three steps
const BACK = FACE + Math.PI; // the stands face the camera, behind the stage
const POLE_A = (i) => BACK - 1.35 + i * 0.54; // the six flag poles, just behind the stands
export const CLEAR_R = 8.4; // the clearing: nothing else grows or stands there
const POLE_R = 7.65;
export const seat = (row, off) => { const p = dir(BACK + off, ROWS[row].r + 0.15); return { x: p.x, z: p.z, y: ROWS[row].h }; };
export const HEN_SEAT = seat(0, 0.1); // Cocotte, front row, with her little flag (J28)
export const DOG_SEAT = seat(0, -0.25);
export const ROUNDS = 6; // three in each session
export const PER_ROUND = 3; // words per round
export const GOLD_AT = { 2: 3, 5: 2 }; // the golden word: round 2, word 3; round 5, word 2
export const CUP_AFTER = { 3: 'bronze', 5: 'silver', 6: 'gold' };
export const CUPS = ['bronze', 'silver', 'gold'];
export const POINTS = { first: 10, retry: 5, copied: 2 };
export const CUP_L = { x: 0.3, z: -1.55 }; // the cups' little table in the cottage (its own coordinates), under the painting
const CUP_COL = { bronze: 0xc8803a, silver: 0xd8dce4, gold: 0xf6c43a };

export const TOX = {
  fr: {
    name: 'Le tournoi des mots', gong: 'Le gong du tournoi', shelf: 'Tes coupes',
    gongSay: 'Le grand tournoi des mots ! Tape sur le gong pour commencer !',
    wow: 'GONNNG ! Mesdames et messieurs, bienvenue au grand tournoi des mots ! Regardez : tous tes amis arrivent dans les gradins !',
    intro: (n) => `Et voici notre champion… ${n || 'toi'} ! Monte sur l’estrade !`,
    roundSay: [
      'Manche 1 ! Trois mots pour s’échauffer.',
      'Manche 2 ! Un peu plus difficile… et attention : un mot doré se cache dans cette manche !',
      'Manche 3 ! Des mots plus longs. Pour la coupe de bronze !',
      'Manche 4 ! Les mots qui t’ont joué des tours ce mois-ci. Tu vas les battre !',
      'Manche 5 ! Pour la coupe d’argent… avec un mot doré !',
      'Manche 6, la grande finale ! Pour la coupe d’or !',
    ],
    dailySay: 'La manche du jour ! Trois mots pour battre ton record.',
    wordTitle: (r, k, n) => `🏆 Manche ${r} · mot ${k} sur ${n}`,
    dailyTitle: (k, n) => `🏆 Manche du jour · mot ${k} sur ${n}`,
    wordInstr: 'Épelle le mot : le public applaudit !',
    lead: 'Pour le tournoi :', missLead: 'Un mot qui t’a joué un tour :',
    goldTitle: '✨ Mot doré du tournoi !', goldInstr: 'Un mot doré ! Il vaut deux fois plus de points !',
    comments: ['Quel champion ! Le public applaudit !', 'Incroyable ! Les moutons sont debout !', 'Bravo ! Quelle orthographe !', 'Magnifique ! Écoutez ce public !', 'Et c’est réussi ! Fantastique !', 'Ouah ! Même la vache applaudit !'],
    points: (p, tot) => `+${p} points ! Total : ${tot} points.`,
    goldWon: (p) => `✨ Mot doré : ${p} points d’un coup !`,
    ferGag: 'BONG ! BONG ! Fer applaudit si fort… qu’il tombe à la renverse ! BOUM !',
    ferGag2: 'BIP. FER VA BIEN. FER APPLAUDIT TROP FORT. BIP.',
    sheepGag: 'Chut… un mouton s’est endormi dans les gradins ! Il ronfle…',
    sheepGag2: 'GONNNG ! Le mouton saute en l’air : « BÊÊÊÊ ! » Il est bien réveillé !',
    cupWon: {
      bronze: 'La coupe de bronze est à toi ! Tout le public applaudit !',
      silver: 'La coupe d’argent ! Encore une manche pour l’or !',
      gold: 'LA COUPE D’OR ! Tu es le champion du tournoi des mots !',
    },
    cupHome: 'Ta coupe t’attend dans ta chaumière, sur la petite table : montre-la à tout le monde !',
    done1: 'Bravo ! Les manches 4 à 6, pour l’argent et l’or : à ton prochain retour !',
    soon1: 'Les manches 4 à 6 arrivent à ton prochain retour… pour la coupe d’argent et la coupe d’or !',
    partTwo: 'Le tournoi continue ! Les manches 4 à 6 t’attendent, pour l’argent et l’or. Tape sur le gong !',
    gongP2: 'Les manches 4 à 6, pour l’argent et l’or ! Tape sur le gong.',
    gongNext: 'Le tournoi t’attend ! Tape sur le gong pour la manche suivante.',
    done2: 'Champion ! Tu as les trois coupes du tournoi des mots ! Tu peux retenter une manche chaque jour pour battre ton record.',
    dailyGo: 'Tu peux retenter le tournoi chaque jour : tape sur le gong pour la manche du jour !',
    dailyDone: 'Tu as déjà joué la manche du jour. Reviens demain pour battre ton record !',
    dailyEnd: (sc, best) => `Fin de la manche du jour : ${sc} points ! Ton record : ${best} points.`,
    record: 'Nouveau record ! Le public est en délire !',
    cocotte: 'Cot cot ! Cocotte était dans les gradins, avec son petit drapeau ! Elle s’envole…',
    notYet: 'tape sur le gong du tournoi, à l’ouest de la taverne.',
    cupNames: { bronze: 'la coupe de bronze', silver: 'la coupe d’argent', gold: 'la coupe d’or' },
    shelfSay: (list) => `Tes coupes du tournoi des mots : ${list}. Bravo, champion !`,
    lines1: (r, n, pts) => `🏆 Manches gagnées : ${r}/${n} · ⭐ Points : ${pts}`,
    lines2: (r, n, pts) => `🏆 Manches 4 à 6 : ${r}/${n} · ⭐ Points : ${pts}`,
    linesCups: (list) => `🏆 Coupes dans la chaumière : ${list}`,
    linesBest: (b) => `⭐ Record de la manche du jour : ${b} points`,
  },
  en: {
    name: 'The word tournament', gong: 'The tournament gong', shelf: 'Your cups',
    gongSay: 'The great word tournament! Hit the gong to start!',
    wow: 'GONNNG! Ladies and gentlemen, welcome to the great word tournament! Look: all your friends are coming into the stands!',
    intro: (n) => `And here is our champion… ${n || 'you'}! Step up onto the stage!`,
    roundSay: [
      'Round 1! Three words to warm up.',
      'Round 2! A little harder… and watch out: a golden word is hiding in this round!',
      'Round 3! Longer words. For the bronze cup!',
      'Round 4! The words that tricked you this month. You are going to beat them!',
      'Round 5! For the silver cup… with a golden word!',
      'Round 6, the big final! For the gold cup!',
    ],
    dailySay: 'The round of the day! Three words to beat your record.',
    wordTitle: (r, k, n) => `🏆 Round ${r} · word ${k} of ${n}`,
    dailyTitle: (k, n) => `🏆 Round of the day · word ${k} of ${n}`,
    wordInstr: 'Spell the word: the crowd cheers!',
    lead: 'For the tournament:', missLead: 'A word that tricked you:',
    goldTitle: '✨ Golden tournament word!', goldInstr: 'A golden word! It is worth twice the points!',
    comments: ['What a champion! The crowd cheers!', 'Amazing! The sheep are on their feet!', 'Great job! What spelling!', 'Wonderful! Listen to that crowd!', 'And it is right! Fantastic!', 'Wow! Even the cow is clapping!'],
    points: (p, tot) => `+${p} points! Total: ${tot} points.`,
    goldWon: (p) => `✨ Golden word: ${p} points at once!`,
    ferGag: 'BONG! BONG! Iron claps so hard… that he falls over backwards! BOOM!',
    ferGag2: 'BEEP. IRON IS FINE. IRON CLAPS TOO HARD. BEEP.',
    sheepGag: 'Shh… a sheep fell asleep in the stands! It is snoring…',
    sheepGag2: 'GONNNG! The sheep leaps into the air: "BAAAA!" Now it is wide awake!',
    cupWon: {
      bronze: 'The bronze cup is yours! The whole crowd cheers!',
      silver: 'The silver cup! One more round for the gold!',
      gold: 'THE GOLD CUP! You are the champion of the word tournament!',
    },
    cupHome: 'Your cup is waiting for you in your cottage, on the little table: show it to everyone!',
    done1: 'Great job! Rounds 4 to 6, for silver and gold: next time you come back!',
    soon1: 'Rounds 4 to 6 are coming next time you come back… for the silver cup and the gold cup!',
    partTwo: 'The tournament goes on! Rounds 4 to 6 are waiting for you, for silver and gold. Hit the gong!',
    gongP2: 'Rounds 4 to 6, for silver and gold! Hit the gong.',
    gongNext: 'The tournament is waiting for you! Hit the gong for the next round.',
    done2: 'Champion! You have all three cups of the word tournament! You can play a round again every day to beat your record.',
    dailyGo: 'You can play the tournament again every day: hit the gong for the round of the day!',
    dailyDone: 'You already played the round of the day. Come back tomorrow to beat your record!',
    dailyEnd: (sc, best) => `End of the round of the day: ${sc} points! Your record: ${best} points.`,
    record: 'A new record! The crowd goes wild!',
    cocotte: 'Cluck cluck! Cocotte was in the stands, with her little flag! Off she flies…',
    notYet: 'hit the tournament gong, west of the tavern.',
    cupNames: { bronze: 'the bronze cup', silver: 'the silver cup', gold: 'the gold cup' },
    shelfSay: (list) => `Your cups from the word tournament: ${list}. Great job, champion!`,
    lines1: (r, n, pts) => `🏆 Rounds won: ${r}/${n} · ⭐ Points: ${pts}`,
    lines2: (r, n, pts) => `🏆 Rounds 4 to 6: ${r}/${n} · ⭐ Points: ${pts}`,
    linesCups: (list) => `🏆 Cups in the cottage: ${list}`,
    linesBest: (b) => `⭐ Record for the round of the day: ${b} points`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);
// A box turned round the vertical axis (for the curved stands), with its colour in the vertices.
function rbox(w, h, d, c, x, y, z, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  g.rotateY(ry); g.translate(x, y, z);
  const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
function tinted(g, c) {
  g = g.index ? g.toNonIndexed() : g;
  const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
// The arena, in its own coordinates (the centre of the stage at 0,0): the ring of sand, the stage, the three steps
// of the stands, the flag poles round the ring, the gong's frame, Alaric's desk. One mesh.
function arenaGeo() {
  const geos = [];
  geos.push(tinted(new THREE.CylinderGeometry(7.7, 7.7, 0.06, 28).translate(0, 0.03, 0), 0xe8cf94)); // the sand
  geos.push(tinted(new THREE.CylinderGeometry(8.1, 8.1, 0.04, 28).translate(0, 0.02, 0), 0x9a6a3a));
  geos.push(tinted(new THREE.CylinderGeometry(STAGE_R, STAGE_R + 0.1, STAGE_H, 14).translate(0, STAGE_H / 2, 0), 0x2a5fb8)); // the stage
  geos.push(tinted(new THREE.CylinderGeometry(STAGE_R - 0.15, STAGE_R - 0.15, 0.04, 14).translate(0, STAGE_H + 0.02, 0), 0xd8302a));
  geos.push(tinted(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 5).translate(0, STAGE_H + 0.05, 0), 0xf6c43a)); // a golden star on it
  // The stands: three steps along an arc behind the stage (facing the camera).
  const SEG = 11, SPAN = 1.15;
  ROWS.forEach((row, ri) => {
    for (let i = 0; i < SEG; i++) {
      const a = BACK - SPAN + (i + 0.5) * (2 * SPAN / SEG) - FACE, len = (2 * SPAN / SEG) * row.r + 0.08;
      const x = Math.sin(a + FACE) * (row.r + 0.15), z = Math.cos(a + FACE) * (row.r + 0.15);
      const ry = a + FACE;
      geos.push(rbox(len, row.h, 0.95, i % 2 ? 0x9a6a3a : 0xaa7a46, x, row.h / 2, z, ry));
      geos.push(rbox(len, 0.06, 0.97, ri % 2 ? 0xd8302a : 0x2a5fb8, x, row.h + 0.03, z, ry)); // the cushions
    }
  });
  // Flag poles round the ring, with pennants of every colour.
  for (let i = 0; i < 6; i++) {
    const a = POLE_A(i), x = Math.sin(a) * POLE_R, z = Math.cos(a) * POLE_R;
    geos.push(rbox(0.12, 3.6, 0.12, 0xe8e0d0, x, 1.8, z));
    geos.push(rbox(0.2, 0.12, 0.2, 0xf6c43a, x, 3.66, z));
  }
  // The gong's frame (the disc is its own mesh, it shakes).
  const gx = GONG.x - ARENA.x, gz = GONG.z - ARENA.z, gry = FACE + 0.6;
  const ox = Math.cos(gry), oz = -Math.sin(gry);
  geos.push(rbox(0.14, 2.4, 0.14, 0x6a2a1a, gx + ox * 0.85, 1.2, gz + oz * 0.85, gry), rbox(0.14, 2.4, 0.14, 0x6a2a1a, gx - ox * 0.85, 1.2, gz - oz * 0.85, gry));
  geos.push(rbox(2.0, 0.16, 0.18, 0xb8302a, gx, 2.42, gz, gry), rbox(1.0, 0.1, 0.7, 0x6a2a1a, gx, 0.05, gz, gry));
  // Alaric's presenter's desk: a little blue desk with a golden star.
  const dx = DESK.x - ARENA.x, dz = DESK.z - ARENA.z, dry = Math.atan2(-dx, -dz);
  geos.push(rbox(1.1, 0.95, 0.55, 0x3a2c8a, dx, 0.48, dz, dry), rbox(1.2, 0.08, 0.65, 0xf6c43a, dx, 0.99, dz, dry));
  geos.push(rbox(0.3, 0.3, 0.04, 0xf6c43a, dx + Math.sin(dry) * 0.29, 0.55, dz + Math.cos(dry) * 0.29, dry));
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}
// The pennants (one mesh, they flutter together; hidden in the ground until the wow).
function pennantsGeo() {
  const FL = [0xd8302a, 0xf6c43a, 0x2a8a4a, 0x2a5fb8, 0xff6ab4, 0x8a4ad8], geos = [];
  for (let i = 0; i < 6; i++) {
    const a = POLE_A(i), x = Math.sin(a) * POLE_R, z = Math.cos(a) * POLE_R;
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.1, -0.3); s.lineTo(0, -0.6); s.lineTo(0, 0);
    const pg = new THREE.ShapeGeometry(s); pg.rotateY(a + Math.PI / 2); pg.translate(x, 3.5, z);
    geos.push(tinted(pg, FL[i]));
  }
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}
// The gong itself: a big golden disc with a darker ring and a red boss in the middle.
function gongGeo() {
  const geos = [tinted(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 20).rotateX(Math.PI / 2), 0xe8b030), tinted(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 20).rotateX(Math.PI / 2), 0xc8902a), tinted(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12).rotateX(Math.PI / 2), 0xd8302a)];
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}
// A cup: a foot, a stem, a bowl and two handles. Its colour: bronze, silver or gold.
export function cupGeo(kind, s = 1) {
  const c = CUP_COL[kind] ?? CUP_COL.gold, d = new THREE.Color(c).multiplyScalar(0.75).getHex();
  const geos = [
    rbox(0.36, 0.08, 0.36, 0x3a2a1a, 0, 0.04, 0), rbox(0.3, 0.1, 0.3, d, 0, 0.13, 0), rbox(0.1, 0.22, 0.1, c, 0, 0.29, 0),
    tinted(new THREE.CylinderGeometry(0.24, 0.12, 0.34, 10).translate(0, 0.57, 0), c), tinted(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 10).translate(0, 0.74, 0), d),
    rbox(0.06, 0.24, 0.06, c, -0.3, 0.6, 0), rbox(0.08, 0.06, 0.06, c, -0.25, 0.71, 0), rbox(0.08, 0.06, 0.06, c, -0.25, 0.49, 0),
    rbox(0.06, 0.24, 0.06, c, 0.3, 0.6, 0), rbox(0.08, 0.06, 0.06, c, 0.25, 0.71, 0), rbox(0.08, 0.06, 0.06, c, 0.25, 0.49, 0),
  ];
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  if (s !== 1) g.scale(s, s, s);
  return g;
}
// The cups' little table in the cottage: a round wooden table with a red cloth; the cups stand on it as they are won.
export function buildCupShelf() {
  const g = new THREE.Group();
  const table = new THREE.Mesh(mergeGeometries([rbox(1.1, 0.06, 0.5, 0xd8302a, 0, 0.72, 0), rbox(1.0, 0.06, 0.44, 0x8a5a32, 0, 0.68, 0), rbox(0.08, 0.66, 0.08, 0x6a4428, -0.42, 0.33, -0.15), rbox(0.08, 0.66, 0.08, 0x6a4428, 0.42, 0.33, -0.15), rbox(0.08, 0.66, 0.08, 0x6a4428, -0.42, 0.33, 0.15), rbox(0.08, 0.66, 0.08, 0x6a4428, 0.42, 0.33, 0.15)]), MAT);
  table.castShadow = true;
  g.add(table);
  const cups = {};
  CUPS.forEach((k, i) => {
    const m = new THREE.Mesh(cupGeo(k, k === 'gold' ? 0.62 : 0.5), MAT);
    m.position.set((i - 1) * 0.34, 0.75, 0);
    m.visible = false;
    g.add(m);
    cups[k] = m;
  });
  g.userData.cups = cups;
  g.traverse((o) => { o.userData.dynamic = true; });
  return g;
}
// The friends in the stands. Fer, a little iron golem (his arms are part of him: he claps by shaking).
function ferGeo() {
  const I = 0xdcd8d0, D = 0xaaa69e, V = 0x4f9a3a, E = 0xff8a2a;
  return model([[0.9, 0.3, 0.5, D, 0, 0.75, 0], [1.2, 0.75, 0.66, I, 0, 1.25, 0], [0.05, 0.45, 0.66, V, -0.4, 1.2, 0.01], [0.5, 0.5, 0.48, I, 0, 1.88, 0.08], [0.11, 0.24, 0.1, D, 0, 1.76, 0.36], [0.1, 0.06, 0.03, E, -0.12, 1.94, 0.33], [0.1, 0.06, 0.03, E, 0.12, 1.94, 0.33], [0.34, 0.8, 0.36, D, -0.25, 0.4, 0.15], [0.34, 0.8, 0.36, D, 0.25, 0.4, 0.15], [0.3, 1.2, 0.34, I, -0.76, 1.15, 0.2], [0.3, 1.2, 0.34, I, 0.76, 1.15, 0.2]]);
}
function snowGolemGeo() {
  return model([[0.8, 0.7, 0.8, 0xf6f9ff, 0, 0.35, 0], [0.62, 0.6, 0.62, 0xffffff, 0, 1.0, 0], [0.5, 0.48, 0.5, 0xe8902a, 0, 1.55, 0], [0.08, 0.08, 0.03, 0x22252b, -0.12, 1.6, 0.26], [0.08, 0.08, 0.03, 0x22252b, 0.12, 1.6, 0.26], [0.12, 0.05, 0.03, 0x22252b, 0, 1.45, 0.26], [0.55, 0.06, 0.06, 0x6a4428, -0.5, 1.15, 0], [0.55, 0.06, 0.06, 0x6a4428, 0.5, 1.15, 0]]);
}
const FANS = [
  // [key, geometry, row, angle offset, scale]
  ['fer', ferGeo, 2, 0.0, 1],
  ['snow', snowGolemGeo, 2, -0.62, 1],
  ['cow', () => model(ANIMAL_KINDS.cow.boxes()), 1, -0.4, 0.9],
  ['pig', () => model(ANIMAL_KINDS.pig.boxes()), 0, -0.62, 1],
  ['sheep', () => model(ANIMAL_KINDS.sheep.boxes()), 0, 0.42, 1], // (the sheep that falls asleep, session 2)
  ['sheepPink', () => model(ANIMAL_KINDS.sheepPink.boxes()), 1, 0.3, 1],
  ['sheepBlack', () => model(ANIMAL_KINDS.sheepBlack.boxes()), 1, 0.72, 1],
  ['goat', () => model(ANIMAL_KINDS.goat.boxes()), 2, 0.62, 1],
];

// The clearing: what the island builders put where the arena stands (trees, bushes, flowers, a stretch of trail…)
// is taken away before the static meshes are merged. Called on each region and place group, and on the scene.
export function clearFootprint(root, s = null, R = CLEAR_R) {
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), sph = new THREE.Sphere(), m4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const inside = (x, z, r = 0) => Math.hypot(x - ARENA.x, z - ARENA.z) < R + r;
  const gone = [];
  const visit = (o) => {
    for (const c of [...o.children]) {
      // (instanced trees, grass and flowers: the ones there are hidden, with a little margin for the trees' crowns)
      if (c.isInstancedMesh) {
        let n = 0;
        for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m4); v.setFromMatrixPosition(m4.premultiply(c.matrixWorld)); if (inside(v.x, v.z, 2.6)) { c.setMatrixAt(i, zero); n++; } }
        if (n) c.instanceMatrix.needsUpdate = true;
        continue;
      }
      if (c.userData.dynamic) continue;
      if (c.isMesh) {
        if (!c.geometry.boundingSphere) c.geometry.computeBoundingSphere();
        sph.copy(c.geometry.boundingSphere).applyMatrix4(c.matrixWorld);
        if (sph.radius < 3.5 && inside(sph.center.x, sph.center.z)) gone.push(c);
      } else if (!c.isLight && !c.isCamera) visit(c);
    }
  };
  visit(root);
  for (const c of gone) c.parent.remove(c);
  if (s) {
    for (let i = s.collidables.length - 1; i >= 0; i--) { const c = s.collidables[i]; if (c.r && !c.type && inside(c.x, c.z)) s.collidables.splice(i, 1); }
    for (const it of [...s.interactables]) if (it.kind === 'node' && it.worldPos && inside(it.worldPos.x, it.worldPos.z)) { s.removeInteractable(it); it.mesh?.parent?.remove(it.mesh); }
  }
  return gone.length;
}

export class TourneyArena {
  constructor(s) {
    this.s = s;
    this.t = 0;
    clearFootprint(s.scene, s);
    const gy = s.groundAt(ARENA.x, ARENA.z);
    this.gy = gy;
    this.root = new THREE.Group();
    this.root.position.set(ARENA.x, gy, ARENA.z);
    s.scene.add(this.root);
    this.arena = new THREE.Mesh(arenaGeo(), MAT);
    this.arena.receiveShadow = true;
    this.root.add(this.arena);
    this.pennants = new THREE.Mesh(pennantsGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }));
    this.root.add(this.pennants);
    this.flagUp = 0; this.flagRise = null;
    // The gong (it shakes when hit).
    this.gong = new THREE.Mesh(gongGeo(), MAT);
    this.gong.position.set(GONG.x - ARENA.x, 1.55, GONG.z - ARENA.z);
    this.gong.rotation.y = FACE + 0.6;
    this.gong.castShadow = true;
    this.root.add(this.gong);
    this.gongT = 0;
    // Alaric, the presenter, behind his desk.
    this.alaric = createBlockyCharacter('mage');
    const ap = dir(FACE - 0.8, 3.8);
    this.alaric.position.set(ap.x - ARENA.x, 0, ap.z - ARENA.z);
    this.alaric.rotation.y = Math.atan2(ARENA.x - ap.x, ARENA.z - ap.z);
    this.root.add(this.alaric);
    // The friends in the stands (hidden until the wow).
    this.fans = FANS.map(([key, geo, row, off, sc]) => {
      const m = new THREE.Mesh(geo(), MAT);
      const p = seat(row, off);
      m.position.set(p.x - ARENA.x, p.y, p.z - ARENA.z);
      m.rotation.y = Math.atan2(ARENA.x - p.x, ARENA.z - p.z);
      m.scale.setScalar(0.001);
      m.visible = false;
      m.castShadow = true;
      this.root.add(m);
      return { key, m, base: m.position.clone(), ry: m.rotation.y, sc, shown: false, pop: 0, hop: 0, ph: Math.random() * 6, fall: 0, fallT: 0, sleep: false, leap: 0 };
    });
    this.fan = Object.fromEntries(this.fans.map((f) => [f.key, f]));
    // The cup of the ceremony: it comes down from the sky into the hero's hands.
    this.cups = Object.fromEntries(CUPS.map((k) => { const m = new THREE.Mesh(cupGeo(k, 1.2), MAT); m.visible = false; m.castShadow = true; s.scene.add(m); return [k, m]; }));
    this.cupFly = null;
    // Zzz over the sleeping sheep.
    this.zzz = new THREE.Mesh(model([[0.3, 0.06, 0.04, 0xffffff, 0, 0.3, 0], [0.06, 0.06, 0.04, 0xffffff, 0.1, 0.22, 0], [0.06, 0.06, 0.04, 0xffffff, -0.0, 0.16, 0], [0.06, 0.06, 0.04, 0xffffff, -0.1, 0.1, 0], [0.3, 0.06, 0.04, 0xffffff, 0, 0.02, 0]]), new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.zzz.visible = false;
    this.root.add(this.zzz);
    // The tournament carries the hero: on the stage during the rounds.
    this.ride = false;
    // What can be bumped into: the stage is low (the hero climbs on it), the stands, the gong, the desk.
    for (const row of ROWS) for (let i = -5; i <= 5; i++) { const p = dir(BACK + i * 0.22, row.r + 0.15); s.collidables.push({ x: p.x, z: p.z, r: 0.6 }); }
    s.collidables.push({ x: DESK.x, z: DESK.z, r: 0.7 });
    const a = FACE + 0.6;
    s.collidables.push({ x: GONG.x + Math.cos(a) * 0.85, z: GONG.z - Math.sin(a) * 0.85, r: 0.25 }, { x: GONG.x - Math.cos(a) * 0.85, z: GONG.z + Math.sin(a) * 0.85, r: 0.25 });
    const front = dir(FACE + 0.6, 3.95);
    this.gongObj = s._addInteractable({ kind: 'tgong', worldPos: new THREE.Vector3(front.x, gy, front.z), iconY: 2.9, reach: 2.6, hitRadius: 1.1 });
    for (const m of [this.root, ...Object.values(this.cups)]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  // The camera frames the arena for a moment.
  focus(secs, y = 1.6) { this.s.camFocus = { x: ARENA.x - Math.sin(FACE) * 1.5, z: ARENA.z - Math.cos(FACE) * 1.5, y, t: secs }; }
  hitGong() { this.gongT = 1.6; }
  // The flags shoot up; the friends pop into the stands one after the other (`instant`: a saved game).
  fillStands(instant = false) {
    if (instant) { this.flagUp = 1; for (const f of this.fans) { f.shown = true; f.m.visible = true; f.m.scale.setScalar(f.sc); } return; }
    this.flagRise = { k: 0 };
    this.fans.forEach((f, i) => { f.shown = true; f.pop = -0.35 * i; });
  }
  get filled() { return this.fans.every((f) => f.shown && f.pop >= 1); }
  // Everybody jumps and claps.
  cheer(secs = 1.4) { for (const f of this.fans) if (!f.sleep && f.fall <= 0) f.hop = secs; }
  // The gag: Fer falls over backwards (and gets up after a while).
  ferFall() { const f = this.fan.fer; f.fall = 0.001; f.fallT = 0; }
  sheepSleep(on) { this.fan.sheep.sleep = on; this.zzz.visible = on; }
  sheepLeap() { const f = this.fan.sheep; f.sleep = false; this.zzz.visible = false; f.leap = 1; }
  // The ceremony: the cup comes down from the sky into the hero's hands, he holds it up, then it goes.
  cupCeremony(kind, secs = 5) {
    for (const m of Object.values(this.cups)) m.visible = false;
    this.cupFly = { kind, k: 0, hold: secs };
    this.cups[kind].visible = true;
    this.focus(secs + 1.5, 2.2);
  }
  get riding() { return this.ride; }
  start() { this.ride = true; }
  stop() { this.ride = false; this.s.player.userData.armsUp = false; }
  stagePoint(out = new THREE.Vector3()) { return out.set(ARENA.x, this.gy + STAGE_H, ARENA.z); }
  rideStep(dt) {
    const s = this.s;
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6);
    this.stagePoint(s.player.position);
    s.player.rotation.y = FACE;
    s.player.userData.isMoving = false;
    if (!s.camFocus || s.camFocus.soft || s.camFocus.t <= 0) s.camFocus = { x: ARENA.x - Math.sin(FACE) * 1.5, z: ARENA.z - Math.cos(FACE) * 1.5, y: 1.6, t: 0.3, soft: true };
  }
  // The dog sits in the front row, wagging its tail.
  seatDog(pet, t) {
    const m = pet.mesh, p = DOG_SEAT;
    m.position.set(p.x, this.gy + p.y + (this.fans[0].hop > 0 ? Math.abs(Math.sin(t * 9)) * 0.25 : 0), p.z);
    m.rotation.y = Math.atan2(ARENA.x - p.x, ARENA.z - p.z);
    const tail = m.userData.parts?.tail;
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.6;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const world = !!s.worlds?.current;
    const near = !world && Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < 30;
    this.root.visible = near;
    if (!near && !this.cupFly) return;
    // Alaric, the presenter: he waves his arm now and then while he talks.
    animateCharacter(this.alaric, dt, this.t);
    if (this.talkT > 0) { this.talkT -= dt; if (!this.alaric.userData.action) playAction(this.alaric, 'raise', 0.9); }
    // The gong shakes.
    if (this.gongT > 0) { this.gongT = Math.max(0, this.gongT - dt); this.gong.rotation.x = Math.sin(this.t * 38) * 0.18 * this.gongT; this.gong.rotation.z = Math.cos(this.t * 31) * 0.06 * this.gongT; } else { this.gong.rotation.x = 0; this.gong.rotation.z = 0; }
    // The flags shoot up and flutter.
    if (this.flagRise) { this.flagRise.k = Math.min(1, this.flagRise.k + dt / 0.8); this.flagUp = easeOut(this.flagRise.k); if (this.flagRise.k >= 1) this.flagRise = null; }
    this.pennants.position.y = (this.flagUp - 1) * 3.4;
    this.pennants.scale.set(1, 1, 1);
    this.pennants.visible = this.flagUp > 0.02;
    // The friends: they pop in, jump and clap, Fer falls over, the sheep sleeps and leaps.
    for (const f of this.fans) {
      const m = f.m;
      if (!f.shown) { m.visible = false; continue; }
      if (f.pop < 1) {
        const was = f.pop;
        f.pop = Math.min(1, f.pop + dt / 0.35);
        if (was <= 0 && f.pop > 0) this.onPop?.(f);
        const u = Math.max(0, f.pop);
        m.visible = u > 0;
        m.scale.setScalar(Math.max(0.001, f.sc * (easeOut(u) + Math.sin(u * Math.PI) * 0.4)));
      }
      let y = f.base.y, rx = 0, rz = 0;
      if (f.hop > 0) { f.hop -= dt; y += Math.abs(Math.sin(this.t * 9 + f.ph)) * 0.35; rz = Math.sin(this.t * 18 + f.ph) * 0.08; }
      if (f.fall > 0) {
        // Fer: backwards (a big BOUM), lies a moment with his legs up, then gets back up.
        f.fallT += dt;
        const k = f.fallT < 0.5 ? easeOut(f.fallT / 0.5) : f.fallT < 3.2 ? 1 : Math.max(0, 1 - (f.fallT - 3.2) / 0.8);
        rx = -1.45 * k; y += 0.25 * k;
        if (f.fallT > 4.0) f.fall = 0;
      }
      if (f.sleep) { rz = 0.25; y -= 0.05; this.zzz.position.set(f.base.x, f.base.y + 1.4 + Math.sin(this.t * 2) * 0.1, f.base.z); this.zzz.scale.setScalar(0.8 + Math.sin(this.t * 2.5) * 0.2); }
      if (f.leap > 0) { f.leap = Math.max(0, f.leap - dt / 1.2); const u = 1 - f.leap; y += Math.sin(u * Math.PI) * 2.6; m.rotation.y = f.ry + u * Math.PI * 4; } else m.rotation.y = f.ry;
      m.position.y = y;
      m.rotation.x = rx; m.rotation.z = rz;
    }
    // The cup: down from the sky, spinning, into the hero's hands; then held up high.
    if (this.cupFly) {
      const c = this.cupFly, m = this.cups[c.kind], top = new THREE.Vector3(p.x, p.y + 2.35, p.z);
      if (c.k < 1) {
        c.k = Math.min(1, c.k + dt / 1.6);
        m.position.set(top.x, top.y + (1 - easeOut(c.k)) * 9, top.z);
        m.rotation.y = c.k * Math.PI * 6;
        if (c.k >= 1) { s.player.userData.armsUp = true; this.onCupCaught?.(c.kind); }
      } else {
        c.hold -= dt;
        m.position.copy(top); m.position.y += Math.abs(Math.sin(this.t * 6)) * 0.08;
        m.rotation.y += dt * 1.5;
        if (c.hold <= 0) { m.visible = false; this.cupFly = null; s.player.userData.armsUp = false; this.onCupDone?.(c.kind); }
      }
    }
  }
}
