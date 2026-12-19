// Le temple des énigmes (J31, v1.49.0). At the edge of the marsh, south of the path, a dark pond bubbles. The wow:
// touch it, the ground rumbles, and a stepped stone temple rises out of the water (splash!) with a giant stone head
// in front whose eyes light up green: "HA HA HA! Who dares to wake the temple of riddles?". Four rooms, one per
// flight of stairs, each closed by a stone gate that sinks into the steps when the room is solved:
// Session 1. Room 1: three levers on the temple's wall, a word each (CLONK!); the third one lets a frog jump out of
// the statue's mouth onto the hero's head (the gag). Room 2: the anagrams: stone letter blocks float in the air, all
// mixed up; the statue says the word, the child writes it, the blocks fly back into the right order.
// Session 2. Room 3: a crossword of floating stones (the statue says each word; the letters shared are already
// there). Room 4: a word, then one big letter of the wall in front of the little shrine glows: touch it, CLIC, the
// wall sinks, the secret passage. The last corridor: a boulder rolls behind the hero and stops just in time (« Ouf ! »).
// The treasure chest has locks (a word each) and holds the temple's crown (a costume, to show off).
// Cocotte: a stone Cocotte on top of the statue's head, who winks.
// Merged vertex-coloured meshes; the letters use one small canvas atlas (one material).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model } from './fauna.js';

export const TEMPLE = { x: 38.5, z: 9.5 }; // the pyramid's middle
export const TEMPLE_RY = 0.7; // its front (+z) faces the camera (which looks from the south-east)
export const tLocal = (lx, lz) => ({ x: TEMPLE.x + Math.cos(TEMPLE_RY) * lx + Math.sin(TEMPLE_RY) * lz, z: TEMPLE.z - Math.sin(TEMPLE_RY) * lx + Math.cos(TEMPLE_RY) * lz });
export const POND_R = 6.2;
// Where the hero stands (the temple's own coordinates): in front of the stairs, then on each flight, then inside.
export const LANDINGS = [{ x: 0, y: 0, z: 4.6 }, { x: 0, y: 1.2, z: 2.87 }, { x: 0, y: 2.4, z: 1.76 }, { x: 0, y: 3.6, z: 0.92 }, { x: 0, y: 3.6, z: -0.8 }];
export const STATUE = { x: -2.35, z: 3.95 }; // the giant stone head, in front of the temple's left side
export const STATUE_TOP = 2.86;
export const LEVERS = [1.6, 2.35, 3.1]; // on the front wall, right of the stairs
export const HEN_AT = { ...tLocal(STATUE.x - 0.25, STATUE.z - 0.1), y: STATUE_TOP };
export const FRONT = tLocal(LANDINGS[0].x, LANDINGS[0].z);
export const ANA_N = 4; // anagrams in session 1 (3 levers + 4 anagrams = 7 words)
export const LOCKS_MIN = 2; // the chest's locks (at least; more when the crossword was short)
export const WORDS2_MIN = 7;

export const TPX = {
  fr: {
    name: 'Le temple des énigmes', temple: 'Le temple des énigmes', pond: 'La mare qui fait des bulles',
    pondSay: 'Des bulles dans la mare… Quelque chose dort là-dessous ! Touche la mare pour le réveiller !',
    rumble: 'Ça tremble ! Quelque chose sort de la mare !',
    wow: 'HA HA HA ! Qui ose réveiller le temple des énigmes ? Quatre salles, quatre portes… Mes portes ne s’ouvrent qu’avec des mots !',
    room1: 'Salle 1 : les trois leviers ! Écris le mot, et le levier descend.',
    room2: 'Salle 2 : les lettres mélangées ! Mes lettres de pierre se sont toutes emmêlées. Écris le mot, elles se remettront en ordre !',
    room3: 'Salle 3 : les mots croisés ! Les pierres flottent dans le ciel. Écris chaque mot : les lettres en commun sont déjà là.',
    room4: 'Salle 4 : le mur aux lettres ! Écris le mot magique : une lettre va briller sur le mur.',
    leverTitle: (k) => `🏛️ Levier ${k} sur 3`, leverInstr: 'Écris le mot : le levier descend !', leverLead: 'Pour le levier :',
    leverDone: (k) => (k < 3 ? `CLONK ! Le levier ${k} est baissé !` : 'CLONK ! Les trois leviers sont baissés !'),
    frog: 'CROÂ ! Une grenouille saute de la bouche de la statue… et atterrit sur ta tête !',
    frogBye: 'Plouf ! La grenouille retourne dans sa mare.',
    gate: (k) => `Grrrr… La porte ${k} s’enfonce dans les marches ! Monte !`,
    anaTitle: (k, n) => `🔤 Lettres mélangées ${k} sur ${n}`, anaInstr: 'Les lettres sont mélangées : écris le mot dans le bon ordre !', anaLead: 'Les lettres sont mélangées ! Écris :',
    anaDone: 'Les lettres se remettent en ordre !',
    laughs: ['HA HA HA ! Bien trouvé !', 'HO HO HO ! Tu es malin !', 'HI HI HI ! Personne ne m’avait trouvé ça !', 'HA HA HA ! Encore une énigme de résolue !'],
    done1: 'HA HA HA ! Bravo ! Deux salles sur quatre ! Les salles 3 et 4, avec le trésor, s’ouvrent à ton prochain retour !',
    soon1: 'Les salles 3 et 4 s’ouvrent à ton prochain retour ! Le trésor t’attend…',
    partTwo: 'HA HA HA ! Le temple des énigmes t’attend : les salles 3 et 4 sont ouvertes ! Va au temple, près du marais.',
    crossTitle: (k, n) => `✏️ Mots croisés ${k} sur ${n}`, crossInstr: 'Écris le mot : les pierres s’allument dans la grille !', crossLead: 'Pour les mots croisés :',
    crossDone: 'Les mots croisés sont finis !',
    letterTitle: '✨ Le mot magique', letterInstr: 'Écris le mot : une lettre va briller sur le mur !', letterLead: 'Le mot magique :',
    letterGlow: (l) => `Regarde : la lettre ${l} brille sur le mur ! C’est la première lettre de ton mot. Touche-la !`,
    letterGlowSay: 'Regarde : une lettre brille sur le mur ! C’est la première lettre de ton mot. Touche-la !',
    letterWrong: 'Pas celle-là ! Touche la lettre qui brille.',
    letterPush: 'CLIC ! Le mur s’enfonce… Un passage secret !',
    walk: 'Entre dans le passage secret… doucement…',
    boulder: 'Attention ! Un rocher roule derrière toi !',
    ouf: 'Ouf ! Il s’est arrêté juste à temps !',
    chest: (n) => `Le trésor du temple ! Le coffre a ${n} serrures : un mot pour chaque serrure.`,
    lockTitle: (k, n) => `🔒 Serrure ${k} sur ${n}`, lockInstr: 'Écris le mot : la serrure s’ouvre !', lockLead: 'Pour la serrure :',
    lockDone: (k, n) => (k < n ? `Clic ! Serrure ${k} ouverte !` : 'Clic ! Toutes les serrures sont ouvertes !'),
    crown: 'Le coffre s’ouvre… LA COURONNE DU TEMPLE ! Elle est à toi !',
    done2: 'HA HA HA ! Tu as résolu toutes mes énigmes ! Tu es le plus malin de l’Empire ! Garde bien ma couronne.',
    again: 'HA HA HA ! Reviens quand tu veux : je garde des énigmes pour toi ! Une lettre mélangée ?',
    againTitle: '🔤 Une énigme de la statue', notYet: 'touche la mare qui fait des bulles, près du marais.',
    lines1: (a, b) => `🏛️ Salle 1 : ${a}/3 leviers · Salle 2 : ${b}/${ANA_N} anagrammes`,
    lines2: (c, n, l) => `🏛️ Salle 3 : ${c}/${n} mots croisés · Salle 4 : ${l ? 'passage secret ouvert ✓' : 'le mur aux lettres'}`,
    linesCrown: '👑 La couronne du temple est à toi (dans tes costumes)',
    statueName: 'La statue géante',
  },
  en: {
    name: 'The temple of riddles', temple: 'The temple of riddles', pond: 'The bubbling pond',
    pondSay: 'Bubbles in the pond… Something is sleeping down there! Touch the pond to wake it up!',
    rumble: 'The ground is shaking! Something is coming out of the pond!',
    wow: 'HA HA HA! Who dares to wake the temple of riddles? Four rooms, four doors… My doors only open with words!',
    room1: 'Room 1: the three levers! Write the word, and the lever goes down.',
    room2: 'Room 2: the mixed-up letters! My stone letters are all jumbled. Write the word, and they will line up again!',
    room3: 'Room 3: the crossword! The stones float in the sky. Write each word: the shared letters are already there.',
    room4: 'Room 4: the wall of letters! Write the magic word: a letter will glow on the wall.',
    leverTitle: (k) => `🏛️ Lever ${k} of 3`, leverInstr: 'Write the word: the lever goes down!', leverLead: 'For the lever:',
    leverDone: (k) => (k < 3 ? `CLONK! Lever ${k} is down!` : 'CLONK! All three levers are down!'),
    frog: 'CROAK! A frog jumps out of the statue’s mouth… and lands on your head!',
    frogBye: 'Splash! The frog goes back to its pond.',
    gate: (k) => `Grrrr… Door ${k} sinks into the steps! Go up!`,
    anaTitle: (k, n) => `🔤 Mixed-up letters ${k} of ${n}`, anaInstr: 'The letters are mixed up: write the word in the right order!', anaLead: 'The letters are mixed up! Write:',
    anaDone: 'The letters line up again!',
    laughs: ['HA HA HA! Well found!', 'HO HO HO! You are clever!', 'HEE HEE HEE! Nobody ever found that one!', 'HA HA HA! Another riddle solved!'],
    done1: 'HA HA HA! Great job! Two rooms out of four! Rooms 3 and 4, with the treasure, open next time you come back!',
    soon1: 'Rooms 3 and 4 open next time you come back! The treasure is waiting for you…',
    partTwo: 'HA HA HA! The temple of riddles is waiting for you: rooms 3 and 4 are open! Go to the temple, near the marsh.',
    crossTitle: (k, n) => `✏️ Crossword ${k} of ${n}`, crossInstr: 'Write the word: the stones light up in the grid!', crossLead: 'For the crossword:',
    crossDone: 'The crossword is finished!',
    letterTitle: '✨ The magic word', letterInstr: 'Write the word: a letter will glow on the wall!', letterLead: 'The magic word:',
    letterGlow: (l) => `Look: the letter ${l} is glowing on the wall! It is the first letter of your word. Touch it!`,
    letterGlowSay: 'Look: a letter is glowing on the wall! It is the first letter of your word. Touch it!',
    letterWrong: 'Not that one! Touch the glowing letter.',
    letterPush: 'CLICK! The wall sinks… A secret passage!',
    walk: 'Go into the secret passage… gently…',
    boulder: 'Watch out! A boulder is rolling behind you!',
    ouf: 'Phew! It stopped just in time!',
    chest: (n) => `The temple’s treasure! The chest has ${n} locks: one word for each lock.`,
    lockTitle: (k, n) => `🔒 Lock ${k} of ${n}`, lockInstr: 'Write the word: the lock opens!', lockLead: 'For the lock:',
    lockDone: (k, n) => (k < n ? `Click! Lock ${k} is open!` : 'Click! All the locks are open!'),
    crown: 'The chest opens… THE TEMPLE CROWN! It is yours!',
    done2: 'HA HA HA! You solved all my riddles! You are the cleverest in the Empire! Take good care of my crown.',
    again: 'HA HA HA! Come back whenever you like: I keep riddles for you! A mixed-up word?',
    againTitle: '🔤 A riddle from the statue', notYet: 'touch the bubbling pond, near the marsh.',
    lines1: (a, b) => `🏛️ Room 1: ${a}/3 levers · Room 2: ${b}/${ANA_N} anagrams`,
    lines2: (c, n, l) => `🏛️ Room 3: ${c}/${n} crossword words · Room 4: ${l ? 'secret passage open ✓' : 'the wall of letters'}`,
    linesCrown: '👑 The temple crown is yours (in your costumes)',
    statueName: 'The giant statue',
  },
};

// Scrambled letters (never the word itself when it can be helped).
export function scramble(word, rnd = Math.random) {
  const a = [...word];
  if (new Set(a).size < 2) return a;
  for (let k = 0; k < 12; k++) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.join('') !== word) return a;
  }
  return a.reverse();
}

// A little crossword: one word across, words down crossing it (columns two apart, so they never touch).
// `spine`: the word across; `pool`: candidate words. Returns { cols, rows, words: [{ word, x, y, dir }] }.
export function buildCross(spine, pool, maxDown = 3, rnd = Math.random) {
  const H = [...spine];
  const used = new Set([spine]);
  const downs = [];
  const cand = pool.filter((w) => !/[\s’'-]/.test(w) && w.length >= 2 && w.length <= 7 && w !== spine).sort(() => rnd() - 0.5);
  for (const w of cand) {
    if (downs.length >= maxDown) break;
    if (used.has(w)) continue;
    const L = [...w];
    let placed = null;
    for (let i = 0; i < H.length && !placed; i++) {
      if (downs.some((d) => Math.abs(d.col - i) < 2)) continue;
      const j = L.indexOf(H[i]);
      if (j >= 0) placed = { col: i, at: j };
    }
    if (!placed) continue;
    used.add(w);
    downs.push({ word: w, col: placed.col, at: placed.at });
  }
  const top = Math.max(0, ...downs.map((d) => d.at));
  const rows = Math.max(1, ...downs.map((d) => top - d.at + [...d.word].length));
  const words = [{ word: spine, x: 0, y: top, dir: 'a' }, ...downs.map((d) => ({ word: d.word, x: d.col, y: top - d.at, dir: 'd' }))];
  return { cols: H.length, rows: Math.max(rows, top + 1), words };
}
// The cells of a crossword word.
export const cellsOf = (w) => [...w.word].map((ch, i) => ({ ch, x: w.x + (w.dir === 'a' ? i : 0), y: w.y + (w.dir === 'd' ? i : 0) }));

// The letters' atlas: an 8 × 8 grid of carved letters on a white ground (tinted by the vertex colours).
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÊËÀÂÇÎÏÔÛÙŒÆ?';
const BLANK = 63;
let ATLAS = null, LMAT = null;
function atlasMat() {
  if (LMAT) return LMAT;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#2e2618'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 46px Arial, Helvetica, sans-serif';
  [...GLYPHS].forEach((g, i) => x.fillText(g, (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 35));
  ATLAS = new THREE.CanvasTexture(c);
  ATLAS.colorSpace = THREE.SRGBColorSpace;
  LMAT = new THREE.MeshStandardMaterial({ map: ATLAS, vertexColors: true, roughness: 0.85 });
  return LMAT;
}
const glyphOf = (ch) => { if (!ch) return BLANK; const u = ch.toLocaleUpperCase('fr-FR'); const i = GLYPHS.indexOf(u); return i >= 0 ? i : ch ? GLYPHS.indexOf('?') : BLANK; };
// A box with a letter on its front face (+z): one geometry with colours and atlas uvs.
function letterBox(w, h, d, col, x, y, z, ch) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  g.translate(x, y, z);
  const n = g.attributes.position.count, c = new THREE.Color(col), cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const uv = g.attributes.uv;
  for (let f = 0; f < 6; f++) {
    const cell = f === 4 ? glyphOf(ch) : BLANK, cx = cell % 8, cy = Math.floor(cell / 8);
    for (let k = 0; k < 6; k++) {
      const i = f * 6 + k, u = uv.getX(i), v = uv.getY(i);
      uv.setXY(i, (cx + 0.06 + u * 0.88) / 8, 1 - (cy + 0.06 + (1 - v) * 0.88) / 8);
    }
  }
  return g;
}
const merge = (geos) => { const g = mergeGeometries(geos); geos.forEach((x) => x.dispose()); return g; };
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const S1 = 0x9a9680, S2 = 0x8a8a70, S3 = 0xa8a28a, D = 0x6e6a58, MOSS = 0x5f8a44, DARK = 0x1e1a14;
const TIERS = [{ w: 7, d: 6, z: 0, y: 0, f: 3.0 }, { w: 5.2, d: 4.4, z: -0.3, y: 1.2, f: 1.9 }, { w: 3.6, d: 3.2, z: -0.8, y: 2.4, f: 0.8 }];
const STEP_D = 0.18, STAIR_W = 1.6;
const gateZ = (k) => TIERS[k].f + STEP_D * 4 + 0.09;

// The temple in its own coordinates (front = +z): three tiers, the stairs, the little shrine on top (open at the
// front, dark inside), moss, the lever plates. One mesh.
function templeGeo() {
  const b = [];
  TIERS.forEach((t, k) => {
    b.push([t.w, 1.2, t.d, k % 2 ? S2 : S1, 0, t.y + 0.6, t.z], [t.w + 0.1, 0.14, t.d + 0.1, D, 0, t.y + 1.13, t.z]);
    // Carved bands and moss on the front.
    b.push([t.w * 0.8, 0.1, 0.04, D, 0, t.y + 0.45, t.z + t.d / 2 + 0.02]);
    b.push([0.7, 0.25, 0.05, MOSS, -t.w / 2 + 0.6, t.y + 0.95, t.z + t.d / 2 + 0.03], [0.5, 0.2, 0.05, MOSS, t.w / 2 - 0.9, t.y + 0.25, t.z + t.d / 2 + 0.03]);
    // Four steps up to the next tier.
    for (let i = 0; i < 4; i++) {
      const top = 0.3 * (i + 1);
      b.push([STAIR_W, top, STEP_D, i % 2 ? S3 : S1, 0, t.y + top / 2, t.f + STEP_D * 4 - STEP_D * i - STEP_D / 2]);
    }
  });
  // The shrine: two pillars, the back, the dark inside, the lintel, the roof.
  b.push([0.7, 1.7, 1.6, S3, -0.95, 4.45, -1.0], [0.7, 1.7, 1.6, S3, 0.95, 4.45, -1.0], [1.2, 1.7, 0.2, S3, 0, 4.45, -1.7], [1.2, 1.4, 0.05, DARK, 0, 4.3, -1.58]);
  b.push([1.2, 0.05, 1.4, 0x3a3226, 0, 3.62, -1.0], [1.2, 0.3, 1.6, S3, 0, 5.15, -1.0], [3.0, 0.3, 2.0, D, 0, 5.45, -1.0], [1.6, 0.35, 1.2, S1, 0, 5.77, -1.0], [0.5, 0.3, 0.5, 0xc8a23a, 0, 6.1, -1.0]);
  // The lever plates on the front wall, right of the stairs.
  for (const x of LEVERS) b.push([0.42, 0.66, 0.08, D, x, 0.62, 3.04], [0.14, 0.14, 0.1, 0x3a3226, x, 0.72, 3.08]);
  // A paved stone where the hero stands, in front of the stairs.
  b.push([2.2, 0.08, 1.4, S3, 0, 0.04, 4.6]);
  return model(b);
}
// The giant stone head (its own coordinates, front = +z), without its jaw.
function statueGeo() {
  return model([
    [1.6, 0.3, 1.3, D, 0, 0.15, 0], [1.9, 1.7, 1.5, S3, 0, 1.15, 0], [2.1, 0.36, 1.6, D, 0, 2.17, 0], [1.0, 0.5, 0.8, S1, 0, 2.6, 0],
    [0.3, 0.3, 0.3, 0xc8a23a, 0, 2.7, 0.42], [0.25, 0.6, 0.5, S1, -1.05, 1.25, 0], [0.25, 0.6, 0.5, S1, 1.05, 1.25, 0],
    [1.7, 0.18, 0.2, D, 0, 1.62, 0.78], [0.45, 0.3, 0.06, DARK, -0.42, 1.36, 0.76], [0.45, 0.3, 0.06, DARK, 0.42, 1.36, 0.76],
    [0.3, 0.45, 0.25, S1, 0, 1.05, 0.86], [0.95, 0.24, 0.06, DARK, 0, 0.68, 0.76], [0.5, 0.2, 0.05, MOSS, 0.55, 1.85, 0.77], [0.4, 0.15, 0.05, MOSS, -0.6, 0.45, 0.77],
  ]);
}
const jawGeo = () => model([[1.25, 0.34, 0.42, S1, 0, -0.15, 0.2], [0.9, 0.06, 0.05, 0xf4f0e0, 0, 0.0, 0.38]]);
const eyesGeo = () => model([[0.3, 0.18, 0.05, 0x7aff9a, -0.42, 1.36, 0.8], [0.3, 0.18, 0.05, 0x7aff9a, 0.42, 1.36, 0.8]]);
const EYE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x3aff6a, emissiveIntensity: 1.6, roughness: 0.4 });
const leverGeo = () => model([[0.09, 0.62, 0.09, 0x5a4a32, 0, 0.31, 0], [0.2, 0.2, 0.2, 0xd8302a, 0, 0.66, 0]]);
const gateGeo = () => model([[1.84, 1.3, 0.15, D, 0, 0.65, 0], [1.6, 1.1, 0.17, S3, 0, 0.65, 0], [0.5, 0.5, 0.2, MOSS, 0, 0.75, 0], [0.26, 0.26, 0.22, 0xc8a23a, 0, 0.75, 0]]);
const chestGeo = (open) => model([
  [0.86, 0.46, 0.52, 0x8a5a2a, 0, 0.23, 0], [0.9, 0.06, 0.56, 0xc8a23a, 0, 0.44, 0], [0.9, 0.06, 0.56, 0xc8a23a, 0, 0.04, 0],
  ...open.map((o, i) => [0.12, 0.14, 0.06, o ? 0xffe06a : 0x5a5a62, (i - (open.length - 1) / 2) * 0.22, 0.3, 0.28]),
]);
const lidGeo = () => model([[0.88, 0.16, 0.54, 0x9a6a32, 0, 0.08, 0.27], [0.92, 0.04, 0.56, 0xc8a23a, 0, 0.17, 0.27]]);
const boulderGeo = () => { const g = new THREE.IcosahedronGeometry(0.55, 1).toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.setHex((Math.floor(i / 3) % 3) ? 0x8a8470 : 0x6e6a58); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const frogGeo = () => model([[0.36, 0.2, 0.4, 0x4aa83a, 0, 0.12, 0], [0.12, 0.12, 0.12, 0x6ad85a, -0.1, 0.27, 0.12], [0.12, 0.12, 0.12, 0x6ad85a, 0.1, 0.27, 0.12], [0.05, 0.05, 0.03, 0x111111, -0.1, 0.28, 0.19], [0.05, 0.05, 0.03, 0x111111, 0.1, 0.28, 0.19], [0.24, 0.03, 0.03, 0xd8302a, 0, 0.12, 0.21], [0.12, 0.08, 0.22, 0x3a8a2a, -0.2, 0.05, -0.05], [0.12, 0.08, 0.22, 0x3a8a2a, 0.2, 0.05, -0.05]]);
// The temple's crown (it flies out of the chest onto the hero's head): gold, green jade stones.
export const crownGeo = () => model([[0.56, 0.12, 0.56, 0xf2c84b, 0, 0, 0], ...[[-0.22, 0.22], [0.22, 0.22], [-0.22, -0.22], [0.22, -0.22], [0, 0.26], [0, -0.26]].map(([x, z]) => [0.1, 0.2, 0.1, 0xf2c84b, x, 0.14, z]), [0.12, 0.12, 0.05, 0x2ac87a, 0, 0.02, 0.29], [0.08, 0.08, 0.05, 0x2ac87a, -0.2, 0.02, 0.29], [0.08, 0.08, 0.05, 0x2ac87a, 0.2, 0.02, 0.29]]);
const waterMat = new THREE.MeshStandardMaterial({ color: 0x3a5a4a, transparent: true, opacity: 0.9, roughness: 0.1, metalness: 0.3, emissive: 0x0a2a1a, emissiveIntensity: 0.3 });
const GLOW_MAT = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.75, depthWrite: false });
const easeOut = (k) => 1 - (1 - k) * (1 - k);

export class TempleRuins {
  constructor(s) {
    this.s = s;
    this.t = 0;
    this.gy = s.groundAt(FRONT.x, FRONT.z);
    this.root = new THREE.Group();
    this.root.position.set(TEMPLE.x, this.gy, TEMPLE.z);
    this.root.rotation.y = TEMPLE_RY;
    s.scene.add(this.root);
    // The pond (always there) and, under it, everything that rises.
    this.pond = new THREE.Mesh(new THREE.CircleGeometry(POND_R, 24), waterMat);
    this.pond.rotation.x = -Math.PI / 2;
    this.pond.position.set(0, 0.06, -0.3);
    this.pond.receiveShadow = true;
    this.root.add(this.pond);
    this.rise = new THREE.Group();
    this.root.add(this.rise);
    this.temple = new THREE.Mesh(templeGeo(), MAT);
    this.temple.castShadow = true; this.temple.receiveShadow = true;
    this.rise.add(this.temple);
    this.statue = new THREE.Group();
    this.statue.position.set(STATUE.x, 0, STATUE.z);
    this.statue.add(new THREE.Mesh(statueGeo(), MAT));
    this.jaw = new THREE.Mesh(jawGeo(), MAT);
    this.jaw.position.set(0, 0.6, 0.56);
    this.statue.add(this.jaw);
    this.eyes = new THREE.Mesh(eyesGeo(), EYE_MAT);
    this.eyes.visible = false;
    this.statue.add(this.eyes);
    this.statue.children[0].castShadow = true;
    this.rise.add(this.statue);
    this.levers = LEVERS.map((x) => { const m = new THREE.Mesh(leverGeo(), MAT); m.position.set(x, 0.72, 3.14); m.rotation.x = -0.5; this.rise.add(m); return m; });
    this.leverK = [0, 0, 0];
    this.gates = [0, 1, 2].map((k) => { const m = new THREE.Mesh(gateGeo(), MAT); m.position.set(0, TIERS[k].y, gateZ(k)); m.castShadow = true; this.rise.add(m); return m; });
    this.gateK = [0, 0, 0];
    // The wall of letters in front of the shrine (its letters change for room 4) and the glow round one letter.
    this.wallLetters = ['?', '?', '?', '?', '?'];
    this.wall = new THREE.Mesh(this.wallGeo(), atlasMat());
    this.wall.position.set(0, 3.6, -0.12);
    this.rise.add(this.wall);
    this.wallK = 0;
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), GLOW_MAT);
    this.glow.visible = false;
    this.rise.add(this.glow);
    // The treasure chest inside the shrine, its lid; the boulder resting on the top tier; the frog.
    this.chestOpen = [false, false];
    this.chest = new THREE.Mesh(chestGeo(this.chestOpen), MAT);
    this.chest.position.set(0, 3.62, -1.25);
    this.rise.add(this.chest);
    this.lid = new THREE.Mesh(lidGeo(), MAT);
    this.lid.position.set(0, 4.08, -1.52);
    this.rise.add(this.lid);
    this.lidK = 0;
    this.boulder = new THREE.Mesh(boulderGeo(), MAT);
    this.boulder.castShadow = true;
    this.boulderX = 1.4;
    this.boulder.position.set(this.boulderX, 4.15, 0.3);
    this.rise.add(this.boulder);
    this.roll = null;
    this.frog = new THREE.Mesh(frogGeo(), MAT);
    this.frog.visible = false;
    s.scene.add(this.frog);
    this.frogJump = null; this.frogOn = 0;
    this.crown = new THREE.Mesh(crownGeo(), MAT);
    this.crown.visible = false;
    s.scene.add(this.crown);
    this.crownFly = null;
    // The floating letters (anagrams: one mesh per block, so they can fly back into order) and the crossword.
    this.blocks = [];
    this.cross = null; this.crossKey = '';
    // Rising out of the pond.
    this.risenK = 0; this.rising = false;
    this.rise.position.y = -7;
    this.rise.visible = false;
    // The hero on the stairs (a "rider": nobody moves while a word is spelled).
    this.ride = false; this.at = 0; this.walk = null;
    this.laughT = 0; this.winkT = 0;
    s.collidables.push({ ...tLocal(0, -0.2), r: 3.5 }, { ...tLocal(STATUE.x, STATUE.z), r: 1.05 });
    this.templeObj = s._addInteractable({ kind: 'temple', worldPos: new THREE.Vector3(FRONT.x, this.gy, FRONT.z), iconY: 2.2, reach: 2.6, hitRadius: 1.2 });
    this.letterObj = s._addInteractable({ kind: 'tletter', worldPos: this.toWorld(0, 4.3, -0.1), iconY: 0.6, reach: 3.2, hitRadius: 0.5 });
    this.letterObj.active = false; this.letterObj.iconHolder.visible = false;
    for (const m of [this.root, this.frog, this.crown]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  wallGeo() {
    const g = [letterBox(2.7, 1.45, 0.15, 0x9a9680, 0, 0.72, 0, null)];
    this.wallLetters.forEach((ch, i) => g.push(letterBox(0.46, 0.46, 0.12, 0xd8d0b0, -1.0 + i * 0.5, 0.78, 0.1, ch)));
    return merge(g);
  }
  setWall(letters) {
    this.wallLetters = letters;
    this.wall.geometry.dispose();
    this.wall.geometry = this.wallGeo();
  }
  // The glowing letter (index), or none.
  glowAt(i) {
    this.glowI = i;
    this.glow.visible = i != null;
    const o = this.letterObj;
    o.active = i != null; o.iconHolder.visible = i != null;
    if (i == null) return;
    const lx = -1.0 + i * 0.5;
    this.glow.position.set(lx, 3.6 + 0.78, -0.12 + 0.17);
    o.worldPos.copy(this.toWorld(lx, 4.38, 0.05));
    o.iconHolder.position.copy(o.worldPos).add(new THREE.Vector3(0, o.iconY, 0));
    o.hit.position.copy(o.worldPos);
  }
  toWorld(lx, y, lz) { const p = tLocal(lx, lz); return new THREE.Vector3(p.x, this.gy + y + (this.rise?.position.y ?? 0), p.z); }
  landing(i) { const l = LANDINGS[i]; return this.toWorld(l.x, l.y, l.z); }
  focus(secs, y = 2.6, dz = 2.2) { const p = tLocal(0, dz); this.s.camFocus = { x: p.x, z: p.z, y: this.gy + y, t: secs }; }
  get risen() { return this.risenK >= 1; }
  // The wow: up it comes out of the pond (instantly when `now`: a saved game).
  raise(now = false) { this.rise.visible = true; if (now) { this.risenK = 1; this.rise.position.y = 0; this.eyes.visible = true; } else { this.rising = true; } }
  laugh(secs = 1.6) { this.laughT = secs; }
  pullLever(i) { this.leverK[i] = Math.max(this.leverK[i], 0.001); }
  setLevers(n) { for (let i = 0; i < 3; i++) { this.leverK[i] = i < n ? 1 : 0; this.levers[i].rotation.x = i < n ? 0.9 : -0.5; } }
  openGate(k, now = false) { if (now) { this.gateK[k] = 1; this.gates[k].visible = false; } else this.gateK[k] = Math.max(this.gateK[k], 0.001); }
  closeGates() { this.gateK = [0, 0, 0]; this.gates.forEach((g, k) => { g.visible = true; g.position.y = TIERS[k].y; }); }
  sinkWall(now = false) { if (now) { this.wallK = 1; this.wall.visible = false; } else this.wallK = Math.max(this.wallK, 0.001); this.glowAt(null); }
  setLocks(open) { this.chestOpen = open; this.chest.geometry.dispose(); this.chest.geometry = chestGeo(open); }
  openLid(now = false) { this.lidK = now ? 1 : Math.max(this.lidK, 0.001); if (now) this.lid.rotation.x = -1.9; }
  // The anagram's letter blocks, in the scrambled order; `solve()` flies them back into the word's order.
  showBlocks(word, mixed) {
    this.clearBlocks();
    const n = mixed.length, mat = atlasMat();
    const used = new Array(n).fill(false);
    // Each block knows where it goes once solved (its letter's place in the word).
    const goal = mixed.map((ch) => { const j = [...word].findIndex((c, k) => c === ch && !used[k]); used[j] = true; return j; });
    this.blocks = mixed.map((ch, i) => {
      const m = new THREE.Mesh(letterBox(0.5, 0.5, 0.3, 0xc8c0a0, 0, 0, 0, ch), mat);
      m.userData.dynamic = true;
      m.userData.i = i; m.userData.goal = goal[i];
      this.s.scene.add(m);
      return m;
    });
    this.blocksN = n; this.solveK = -1;
    this.blockSpin = 1;
  }
  solveBlocks() { this.solveK = 0; }
  clearBlocks() { for (const m of this.blocks) { this.s.scene.remove(m); m.geometry.dispose(); } this.blocks = []; }
  blockPos(slot, n) { return this.toWorld((slot - (n - 1) / 2) * 0.6, LANDINGS[1].y + 2.3, LANDINGS[1].z + 0.55); }
  // The crossword's floating stones: `cw` = { cols, rows, words }, `found` = indices of the words found, `cur` = the
  // word being written (its stones are lighter).
  showCross(cw, found, cur) {
    const key = cw ? `${JSON.stringify(cw.words.map((w) => w.word))}|${found.join()}|${cur}` : '';
    if (key === this.crossKey) return;
    this.crossKey = key;
    if (this.cross) { this.rise.remove(this.cross); this.cross.geometry.dispose(); this.cross = null; }
    if (!cw) return;
    const cell = 0.42, cells = new Map();
    cw.words.forEach((w, wi) => {
      for (const c of cellsOf(w)) {
        const k = `${c.x},${c.y}`, prev = cells.get(k) ?? { ch: c.ch, show: false, cur: false };
        if (found.includes(wi)) prev.show = true;
        if (wi === cur) prev.cur = true;
        cells.set(k, prev);
      }
    });
    // The shared letters are there from the start.
    const count = new Map();
    for (const w of cw.words) for (const c of cellsOf(w)) count.set(`${c.x},${c.y}`, (count.get(`${c.x},${c.y}`) ?? 0) + 1);
    const g = [];
    for (const [k, c] of cells) {
      const [x, y] = k.split(',').map(Number);
      const show = c.show || count.get(k) > 1;
      g.push(letterBox(cell * 0.92, cell * 0.92, 0.12, show ? (c.show ? 0xffe9a0 : 0xd8d0b0) : c.cur ? 0x9ad8ff : 0x7a766a, (x - (cw.cols - 1) / 2) * cell, -(y - (cw.rows - 1) / 2) * cell, 0, show ? c.ch : null));
    }
    this.cross = new THREE.Mesh(merge(g), atlasMat());
    this.cross.userData.dynamic = true;
    this.cross.position.set(0, LANDINGS[2].y + 2.6 + cw.rows * cell / 2, LANDINGS[2].z + 0.7);
    this.cross.rotation.x = -0.45;
    this.rise.add(this.cross);
  }
  // The frog jumps from the statue's mouth onto the hero's head (`head`: a function giving the point).
  frogHop(head) { this.frog.visible = true; this.frogJump = { k: 0, from: this.toWorld(STATUE.x, 0.7, STATUE.z + 0.9), to: head, back: false }; }
  frogHome() { const f = this.frog.position.clone(); this.frogJump = { k: 0, from: f, to: () => this.toWorld(-4.6, 0.05, -1.5), back: true }; }
  rollBoulder() { this.roll = { k: 0, from: 2.6, to: 0.62 }; }
  flyCrown(to, then) { this.crown.visible = true; this.crownFly = { k: 0, from: this.toWorld(0, 4.1, -1.25), to, then }; }
  get riding() { return this.ride; }
  start(at) { this.ride = true; if (at != null) { this.at = at; this.walk = null; } }
  stop() { this.ride = false; this.walk = null; this.s.player.userData.armsUp = false; this.s.player.userData.isMoving = false; }
  // Up (or in) to a landing, walking.
  goTo(i, secs = 1.4) { this.walk = { from: this.s.player.position.clone(), to: i, k: 0, secs }; }
  rideStep(dt) {
    const s = this.s, p = s.player.position;
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6);
    if (this.walk) {
      const w = this.walk;
      w.k = Math.min(1, w.k + dt / w.secs);
      const to = this.landing(w.to);
      p.lerpVectors(w.from, to, w.k);
      p.y += Math.abs(Math.sin(w.k * Math.PI * 4)) * 0.12;
      s.player.userData.isMoving = w.k < 1;
      if (w.k >= 1) { this.at = w.to; this.walk = null; this.onArrive?.(this.at); }
    } else {
      p.copy(this.landing(this.at));
      s.player.userData.isMoving = false;
    }
    s.player.rotation.y = TEMPLE_RY + Math.PI;
    const c = tLocal(0, 2.4);
    if (!s.camFocus || s.camFocus.soft || s.camFocus.t <= 0) s.camFocus = { x: c.x, z: c.z, y: this.gy + Math.max(2, p.y - this.gy + 1.2) + (this.lookUp ?? 0), t: 0.3, soft: true };
  }
  // The dog waits at the foot of the stairs, wagging its tail.
  seatDog(pet, t) {
    const m = pet.mesh, q = this.toWorld(1.3, 0, 5.0);
    m.position.set(q.x, this.gy, q.z);
    m.rotation.y = TEMPLE_RY + Math.PI;
    m.visible = true;
    const tail = m.userData.parts?.tail;
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.6;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const near = !s.worlds?.current && Math.hypot(p.x - TEMPLE.x, p.z - TEMPLE.z) < 34;
    this.root.visible = near;
    this.frog.visible = this.frog.visible && near;
    if (!near) return;
    // Rising out of the pond: the ground shakes, the water splashes.
    if (this.rising) {
      this.risenK = Math.min(1, this.risenK + dt / 4.5);
      this.rise.position.y = -7 * (1 - easeOut(this.risenK));
      if (Math.random() < dt * 14) s.particleBurst(this.toWorld((Math.random() - 0.5) * 9, 0.3 - this.rise.position.y, (Math.random() - 0.5) * 8), Math.random() < 0.5 ? '#9ad8e8' : '#6a8a5a', 5);
      if (this.risenK >= 1) { this.rising = false; this.eyes.visible = true; this.onRisen?.(); }
    }
    // Bubbles while it sleeps.
    if (!this.rise.visible && Math.random() < dt * 0.8) s.particleBurst(this.toWorld((Math.random() - 0.5) * 5, 0.1, (Math.random() - 0.5) * 4), '#bfe8f0', 3);
    // The statue laughs (its jaw clacks, its head shakes), and blinks its green eyes.
    if (this.laughT > 0) {
      this.laughT -= dt;
      this.jaw.rotation.x = 0.35 + Math.sin(this.t * 26) * 0.3;
      this.statue.rotation.z = Math.sin(this.t * 18) * 0.03;
    } else { this.jaw.rotation.x *= 0.85; this.statue.rotation.z = 0; }
    if (this.eyes.visible) this.eyes.scale.y = Math.sin(this.t * 0.7) > 0.985 ? 0.15 : 1;
    // Levers going down (CLONK), gates sinking into the steps, the wall of letters sinking.
    this.leverK.forEach((k, i) => { if (k > 0 && k < 1) { this.leverK[i] = Math.min(1, k + dt / 0.5); this.levers[i].rotation.x = -0.5 + 1.4 * easeOut(this.leverK[i]); } });
    this.gateK.forEach((k, i) => { if (k > 0 && k < 1) { this.gateK[i] = Math.min(1, k + dt / 2.2); this.gates[i].position.y = TIERS[i].y - 1.35 * this.gateK[i] + Math.sin(this.t * 40) * 0.02; this.gates[i].visible = this.gateK[i] < 1; } });
    if (this.wallK > 0 && this.wallK < 1) { this.wallK = Math.min(1, this.wallK + dt / 2.4); this.wall.position.y = 3.6 - 1.5 * this.wallK; this.wall.visible = this.wallK < 1; }
    if (this.lidK > 0 && this.lidK < 1) { this.lidK = Math.min(1, this.lidK + dt / 0.8); this.lid.rotation.x = -1.9 * easeOut(this.lidK); }
    if (this.glow.visible) { const k = 1 + Math.sin(this.t * 8) * 0.15; this.glow.scale.set(k, k, 1); GLOW_MAT.opacity = 0.55 + Math.sin(this.t * 8) * 0.25; }
    // The boulder rolls along the top tier and stops right behind the hero.
    if (this.roll) {
      const r = this.roll;
      r.k = Math.min(1, r.k + dt / 1.6);
      const x = r.from + (r.to - r.from) * easeOut(r.k);
      this.boulder.rotation.z += (this.boulderX - x) / 0.55;
      this.boulderX = x;
      this.boulder.position.x = x + (r.k >= 1 ? Math.sin(this.t * 30) * 0.01 : 0);
      if (r.k >= 1) { this.roll = null; this.onBoulder?.(); }
    }
    // The anagram's blocks: they float and spin, mixed up; solved, they fly into the word's order and shine.
    if (this.blocks.length) {
      const n = this.blocks.length;
      if (this.solveK >= 0) this.solveK = Math.min(1, this.solveK + dt / 1.2);
      this.blocks.forEach((m, i) => {
        const a = this.blockPos(i, n), b = this.blockPos(m.userData.goal, n), k = this.solveK >= 0 ? easeOut(this.solveK) : 0;
        m.position.lerpVectors(a, b, k);
        m.position.y += (1 - k) * Math.sin(this.t * 3 + i) * 0.15 + Math.sin(k * Math.PI) * 0.6;
        m.rotation.y = TEMPLE_RY + (1 - k) * Math.sin(this.t * 1.5 + i * 2) * 0.5;
        m.rotation.z = (1 - k) * Math.sin(this.t * 1.1 + i) * 0.25;
      });
    }
    // The frog: from the statue's mouth onto the hero's head, then back to the pond.
    if (this.frogJump) {
      const f = this.frogJump;
      f.k = Math.min(1, f.k + dt / 0.9);
      const to = f.to();
      this.frog.position.lerpVectors(f.from, to, f.k);
      this.frog.position.y += Math.sin(f.k * Math.PI) * 1.6;
      this.frog.rotation.y = Math.atan2(to.x - f.from.x, to.z - f.from.z);
      if (f.k >= 1) { const back = f.back; this.frogJump = null; if (back) this.frog.visible = false; else this.frogOn = 1; }
    } else if (this.frogOn) {
      const h = this.frogHead?.();
      if (h) { this.frog.position.copy(h); this.frog.position.y += Math.abs(Math.sin(this.t * 6)) * 0.05; this.frog.rotation.y = TEMPLE_RY; }
    }
    // The crown flies out of the chest onto the hero's head.
    if (this.crownFly) {
      const f = this.crownFly;
      f.k = Math.min(1, f.k + dt / 1.6);
      const to = f.to();
      this.crown.position.lerpVectors(f.from, to, easeOut(f.k));
      this.crown.position.y += Math.sin(f.k * Math.PI) * 1.4;
      this.crown.rotation.y = f.k * Math.PI * 4;
      if (f.k >= 1) { const then = f.then; this.crownFly = null; this.crown.visible = false; then?.(); }
    }
  }
}
