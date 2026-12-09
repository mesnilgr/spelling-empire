// La chasse au trésor du pirate (J10). On the island: the captain's trunk on the beach by the wreck
// (a word opens it: the torn treasure map, and Pistache the pirate parrot flies onto the hero's
// shoulder), the X where the parrot's clue leads (a word to dig, a chest comes out of the sand, a word
// for its padlock: a piece of the map), and the diving bell hanging at the end of the pier (part 2: it
// goes down to the reef, reef.js). The clues are said aloud by the parrot, with the picture of the
// place (spelling only: nothing to read to go on). The order of the places changes every day.
// The parrot shouts the last word spelled ("COFFRE ! COFFRE !"); in the reef he wears a snorkel.
// Merged vertex-coloured meshes; the pieces far from the hero are hidden.
import * as THREE from 'three';
import { box, merge, MAT, colorize } from './mine.js';
import { PLACES } from './landmarks.js';
import { PIER } from './regions.js';

export const WRECK = PLACES.find((p) => p.id === 'wreck');
export const BELL = { x: PIER.x, z: PIER.z1 + 1.25 }; // the bell hangs over the sea, past the end of the pier
export const BELL_STAND = { x: PIER.x, z: PIER.z1 - 0.6 }; // where the hero stands to touch it
export const PIECES = 5; // the map is torn in 5 pieces (3 in part 1, 2 in part 2), then the 6th clue: the sea
export const PIECES1 = 3;
export const OYSTERS = 3;
// The places the parrot sends the child to (6 of them; 5 are drawn each hunt, in a new order each day).
export const HUNT_SPOTS = ['farm', 'windmill', 'stones', 'well', 'witch', 'meadow'];

const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function seeded(seed) { let a = hashStr(String(seed)) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffled(list, seed) { const r = seeded(seed), a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// The order of a hunt: 5 of the 6 places, shuffled by the day (and the number of hunts already done).
export const huntOrder = (day, n = 0) => shuffled(HUNT_SPOTS, `${day}#${n}`).slice(0, PIECES);

export const PX = {
  fr: {
    name: 'La chasse au trésor', trunk: '🏴‍☠️ Le coffre du pirate', dig: '❌ Ici !', chest: '🧰 Le coffre', bell: '🔔 La cloche de plongée',
    parrot: 'Pistache',
    trunkTitle: 'Le coffre du pirate',
    trunkInstr: 'Un vieux coffre de pirate ! Épelle ce mot pour l’ouvrir.',
    trunkLead: 'Un vieux coffre de pirate ! Épelle le mot pour l’ouvrir !',
    trunkOpen: 'Le coffre s’ouvre ! Dedans : la carte au trésor du pirate… mais elle est déchirée !',
    parrotHello: 'Croâ ! Bonjour, moussaillon ! Je suis Pistache, le perroquet du pirate ! Je connais les cachettes des morceaux de la carte. Écoute bien !',
    trunkAgain: 'Croâ ! Une nouvelle chasse au trésor ! Les cachettes ont changé. Écoute bien !',
    trunkBusy: 'Croâ ! La chasse a déjà commencé. Écoute mon indice !',
    clueLead: (n) => `Croâ ! Indice ${n} !`,
    clue: {
      farm: 'Va là où les cochons font groin-groin : à la ferme !',
      windmill: 'Va là où les grandes ailes tournent avec le vent : au moulin !',
      stones: 'Va au cercle des grosses pierres debout !',
      well: 'Va au vieux puits, là où l’on remonte l’eau avec un seau !',
      witch: 'Va à la cabane de la sorcière, là où la marmite fait des bulles !',
      meadow: 'Va dans la prairie des abeilles, là où ça fait bzzz !',
      sea: 'La croix est… sous la mer ! Va au bout du ponton : la cloche de plongée t’attend !',
    },
    clueArrow: 'La flèche dorée te montre le chemin.',
    here: 'Croâ ! C’est ici ! Touche la croix pour creuser !',
    digTitle: 'On creuse !',
    digInstr: 'La croix rouge ! Épelle ce mot pour creuser.',
    digLead: 'Creuse ici ! Épelle le mot !',
    dug: 'Tchac, tchac ! Un coffre sort du sable !',
    lockTitle: 'Le cadenas',
    lockInstr: 'Le coffre a un cadenas. Épelle ce mot pour l’ouvrir.',
    lockLead: 'Un cadenas ! Épelle le mot pour l’ouvrir !',
    piece: (n, of) => `Un morceau de la carte ! Tu en as ${n} sur ${of}.`,
    mapDone: 'La carte est complète ! Regarde : la croix est dans la mer !',
    part1Done: 'Croâ ! Bravo, moussaillon ! Trois morceaux de la carte ! Les autres sont bien cachés… La suite de la chasse à ton prochain retour !',
    wait: 'Croâ ! La suite de la chasse, à ton prochain retour ! Je garde la carte bien au chaud.',
    partTwo: 'Croâ ! La chasse au trésor continue ! Écoute mon indice !',
    farX: 'La croix n’est pas ici. Écoute l’indice du perroquet !',
    notYet: 'à découvrir : le coffre du pirate, sur la plage à côté de l’épave',
    bellLocked: 'C’est la cloche de plongée. Pour descendre sous la mer, il te faut la carte complète ! Trouve d’abord les morceaux avec le perroquet.',
    bellLockedStart: 'C’est la cloche de plongée. Pour descendre sous la mer, il te faut la carte au trésor : elle est dans le coffre du pirate, à côté de l’épave !',
    bellLater: 'C’est la cloche de plongée. Elle descendra sous la mer à ton prochain retour, quand la carte sera complète !',
    bellTitle: 'La cloche de plongée',
    bellInstr: 'Pour descendre sous la mer, épelle ce mot !',
    bellLead: 'Monte dans la cloche ! Épelle le mot pour descendre sous la mer !',
    bellDown: 'Glou glou ! La cloche descend sous la mer !',
    loading: 'On plonge sous la mer…',
    loadingBack: 'Retour à la surface…',
    inReef: 'Bienvenue sous la mer ! Regarde les poissons ! Trouve les trois huîtres géantes, puis le coffre englouti.',
    whale: 'Waouh ! Une baleine passe au-dessus de la cloche !',
    whaleFloat: 'Une baleine !',
    turtle: 'Une tortue géante nage à côté de toi !',
    dogBubbles: 'Blub, blub ! Ton chien fait des bulles !',
    snorkel: 'Croâ ! Pistache a mis son tuba !',
    oysterTitle: 'L’huître géante',
    oysterInstr: 'Une huître géante ! Épelle ce mot pour l’ouvrir.',
    oysterLead: 'Une huître géante ! Épelle le mot pour l’ouvrir !',
    pearl: (n, of) => `Une perle ! Perle ${n} sur ${of}.`,
    chestTitle: 'Le coffre englouti',
    chestInstr: 'Le coffre du pirate ! Épelle ce mot pour l’ouvrir.',
    chestLead: 'Le coffre englouti ! Épelle le dernier mot !',
    treasure: 'Le trésor du pirate ! De l’or plein le coffre !',
    patch: 'Et un bandeau de pirate pour ton chien ! Arrr !',
    patchNoDog: 'Et un bandeau de pirate… pour quand tu auras un chien !',
    treasureAgain: 'Encore de l’or pour toi !',
    up: 'La cloche remonte !',
    back: 'Te revoilà sur le ponton ! Pour une nouvelle chasse, touche le coffre du pirate, à côté de l’épave.',
    lines1: (n, of) => `Morceaux de carte : ${n}/${of} · ton perroquet : Pistache 🦜`,
    lines2: (pearls, dives, patch) => `Perles : ${pearls} · plongées : ${dives}${patch ? ' · bandeau du chien ✓' : ''}`,
    clueNow: (c) => `Indice du perroquet : ${c}`,
    parrotFloat: 'Croâ !',
  },
  en: {
    name: 'The treasure hunt', trunk: '🏴‍☠️ The pirate’s chest', dig: '❌ Here!', chest: '🧰 The chest', bell: '🔔 The diving bell',
    parrot: 'Pistachio',
    trunkTitle: 'The pirate’s chest',
    trunkInstr: 'An old pirate chest! Spell this word to open it.',
    trunkLead: 'An old pirate chest! Spell the word to open it!',
    trunkOpen: 'The chest opens! Inside: the pirate’s treasure map… but it is torn!',
    parrotHello: 'Squawk! Hello, shipmate! I’m Pistachio, the pirate’s parrot! I know where the pieces of the map are hidden. Listen carefully!',
    trunkAgain: 'Squawk! A new treasure hunt! The hiding places have changed. Listen carefully!',
    trunkBusy: 'Squawk! The hunt has already begun. Listen to my clue!',
    clueLead: (n) => `Squawk! Clue ${n}!`,
    clue: {
      farm: 'Go where the pigs go oink oink: to the farm!',
      windmill: 'Go where the big sails turn in the wind: to the windmill!',
      stones: 'Go to the circle of big standing stones!',
      well: 'Go to the old well, where you pull up water with a bucket!',
      witch: 'Go to the witch’s hut, where the cauldron bubbles!',
      meadow: 'Go to the bee meadow, where everything goes buzz!',
      sea: 'The cross is… under the sea! Go to the end of the pier: the diving bell is waiting for you!',
    },
    clueArrow: 'The golden arrow shows you the way.',
    here: 'Squawk! It’s here! Touch the cross to dig!',
    digTitle: 'Let’s dig!',
    digInstr: 'The red cross! Spell this word to dig.',
    digLead: 'Dig here! Spell the word!',
    dug: 'Dig, dig! A chest comes out of the sand!',
    lockTitle: 'The padlock',
    lockInstr: 'The chest has a padlock. Spell this word to open it.',
    lockLead: 'A padlock! Spell the word to open it!',
    piece: (n, of) => `A piece of the map! You have ${n} of ${of}.`,
    mapDone: 'The map is complete! Look: the cross is in the sea!',
    part1Done: 'Squawk! Great job, shipmate! Three pieces of the map! The others are well hidden… The rest of the hunt next time you come back!',
    wait: 'Squawk! The rest of the hunt, next time you come back! I’ll keep the map safe.',
    partTwo: 'Squawk! The treasure hunt goes on! Listen to my clue!',
    farX: 'The cross is not here. Listen to the parrot’s clue!',
    notYet: 'to discover: the pirate’s chest, on the beach next to the wreck',
    bellLocked: 'This is the diving bell. To go down under the sea, you need the whole map! First find the pieces with the parrot.',
    bellLockedStart: 'This is the diving bell. To go down under the sea, you need the treasure map: it is in the pirate’s chest, next to the wreck!',
    bellLater: 'This is the diving bell. It will go down under the sea next time you come back, when the map is complete!',
    bellTitle: 'The diving bell',
    bellInstr: 'To go down under the sea, spell this word!',
    bellLead: 'Get in the bell! Spell the word to go down under the sea!',
    bellDown: 'Glug glug! The bell goes down under the sea!',
    loading: 'Diving under the sea…',
    loadingBack: 'Back to the surface…',
    inReef: 'Welcome under the sea! Look at the fish! Find the three giant oysters, then the sunken chest.',
    whale: 'Wow! A whale swims over the bell!',
    whaleFloat: 'A whale!',
    turtle: 'A giant turtle is swimming next to you!',
    dogBubbles: 'Blub, blub! Your dog is blowing bubbles!',
    snorkel: 'Squawk! Pistachio put on his snorkel!',
    oysterTitle: 'The giant oyster',
    oysterInstr: 'A giant oyster! Spell this word to open it.',
    oysterLead: 'A giant oyster! Spell the word to open it!',
    pearl: (n, of) => `A pearl! Pearl ${n} of ${of}.`,
    chestTitle: 'The sunken chest',
    chestInstr: 'The pirate’s chest! Spell this word to open it.',
    chestLead: 'The sunken chest! Spell the last word!',
    treasure: 'The pirate’s treasure! A chest full of gold!',
    patch: 'And a pirate eye patch for your dog! Arrr!',
    patchNoDog: 'And a pirate eye patch… for when you have a dog!',
    treasureAgain: 'More gold for you!',
    up: 'The bell goes back up!',
    back: 'Back on the pier! For a new hunt, touch the pirate’s chest next to the wreck.',
    lines1: (n, of) => `Map pieces: ${n}/${of} · your parrot: Pistachio 🦜`,
    lines2: (pearls, dives, patch) => `Pearls: ${pearls} · dives: ${dives}${patch ? ' · dog’s eye patch ✓' : ''}`,
    clueNow: (c) => `The parrot’s clue: ${c}`,
    parrotFloat: 'Squawk!',
  },
};

const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 10, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return colorize(g, c); };
const sph = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 10, 7).toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); return colorize(g, c); };
const WOOD = 0x7a4a26, WOOD_D = 0x5a341a, BRASS = 0xd8a63a, IRON = 0x3a3a40, GOLD = 0xffcf3a;

// A pirate chest: a base, and a lid with its own pivot (opens backwards). Two meshes.
export function buildChest(scale = 1, mat = MAT({ roughness: 0.7, metalness: 0.15 })) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(merge([
    box(1.0, 0.56, 0.66, WOOD, 0, 0.28, 0), box(1.04, 0.08, 0.7, BRASS, 0, 0.06, 0), box(1.04, 0.06, 0.7, BRASS, 0, 0.52, 0),
    box(0.08, 0.56, 0.7, BRASS, -0.36, 0.28, 0), box(0.08, 0.56, 0.7, BRASS, 0.36, 0.28, 0),
    box(0.9, 0.08, 0.56, GOLD, 0, 0.5, 0), // gold inside, seen when open
    box(0.14, 0.16, 0.05, BRASS, 0, 0.46, 0.35), box(0.06, 0.06, 0.02, IRON, 0, 0.44, 0.38),
  ]), mat);
  const lid = new THREE.Group();
  lid.position.set(0, 0.56, -0.33);
  const top = new THREE.Mesh(merge([
    box(1.0, 0.2, 0.66, WOOD_D, 0, 0.1, 0.33), cyl(0.33, 0.33, 1.0, WOOD_D, 0, 0.2, 0.33, 10, 0, Math.PI / 2),
    box(0.08, 0.36, 0.7, BRASS, -0.36, 0.2, 0.33), box(0.08, 0.36, 0.7, BRASS, 0.36, 0.2, 0.33),
    box(0.18, 0.2, 0.05, BRASS, 0, 0.0, 0.68),
  ]), mat);
  lid.add(top);
  base.castShadow = true; top.castShadow = true;
  g.add(base, lid);
  g.scale.setScalar(scale);
  g.userData = { lid, base, dynamic: true };
  return g;
}

// Pistache, the green pirate parrot (one mesh), with a snorkel for the reef (a second one, hidden).
export function buildParrot() {
  const G = 0x3ac04a, G2 = 0x2a9a3a, R = 0xe0352b, Y = 0xffd23a, B = 0x2a6ae0, K = 0x1a1a1a, W = 0xffffff;
  const g = new THREE.Group();
  const body = new THREE.Mesh(merge([
    box(0.16, 0.22, 0.16, G, 0, 0.13, 0), box(0.15, 0.15, 0.15, G, 0, 0.3, 0.03), // body, head
    box(0.07, 0.07, 0.08, Y, 0, 0.28, 0.13), box(0.05, 0.05, 0.04, K, 0, 0.25, 0.16), // beak
    box(0.03, 0.05, 0.02, W, -0.07, 0.33, 0.08), box(0.03, 0.05, 0.02, W, 0.07, 0.33, 0.08),
    box(0.025, 0.03, 0.025, K, -0.078, 0.33, 0.09), box(0.025, 0.03, 0.025, K, 0.078, 0.33, 0.09),
    box(0.04, 0.2, 0.14, R, -0.09, 0.14, -0.01), box(0.04, 0.2, 0.14, R, 0.09, 0.14, -0.01), // wings
    box(0.045, 0.08, 0.1, B, -0.095, 0.06, -0.04), box(0.045, 0.08, 0.1, B, 0.095, 0.06, -0.04),
    box(0.1, 0.06, 0.24, R, 0, 0.03, -0.16, -0.5), box(0.06, 0.04, 0.18, Y, 0, 0.0, -0.26, -0.7), // tail
    box(0.12, 0.05, 0.06, G2, 0, 0.39, 0.0), // crest
    box(0.03, 0.04, 0.03, 0x8a6a3a, -0.04, 0.0, 0.03), box(0.03, 0.04, 0.03, 0x8a6a3a, 0.04, 0.0, 0.03),
  ]), MAT({ roughness: 0.6 }));
  body.castShadow = true;
  const snorkel = new THREE.Mesh(merge([
    box(0.18, 0.07, 0.04, 0x7ad8ff, 0, 0.33, 0.11), box(0.2, 0.03, 0.2, 0x2a2a30, 0, 0.33, 0.03),
    box(0.03, 0.2, 0.03, 0xff7a2a, 0.08, 0.45, 0.04),
  ]), MAT({ roughness: 0.4 }));
  snorkel.visible = false;
  body.add(snorkel);
  g.add(body);
  g.userData = { body, snorkel, dynamic: true };
  return g;
}

// A pirate hat for Cocotte (one mesh).
export function buildPirateHat() {
  const K = 0x1e1e24, W = 0xf4f4f4;
  const m = new THREE.Mesh(merge([
    box(0.46, 0.06, 0.26, K, 0, 1.06, 0.26), box(0.34, 0.14, 0.18, K, 0, 1.15, 0.26),
    box(0.06, 0.06, 0.02, W, 0, 1.15, 0.36), box(0.03, 0.08, 0.02, W, -0.04, 1.11, 0.361, 0, 0, 0.6), box(0.03, 0.08, 0.02, W, 0.04, 1.11, 0.361, 0, 0, -0.6),
    box(0.08, 0.04, 0.2, K, -0.25, 1.1, 0.26, 0, 0, 0.5), box(0.08, 0.04, 0.2, K, 0.25, 1.1, 0.26, 0, 0, -0.5),
  ]), MAT({ roughness: 0.7 }));
  m.userData.dynamic = true;
  return m;
}

// The dog's eye patch (on his head, over the right eye).
export function buildEyePatch() {
  const K = 0x141418;
  const m = new THREE.Mesh(merge([
    box(0.12, 0.11, 0.03, K, 0.11, 0.06, 0.2),
    box(0.44, 0.025, 0.02, K, 0, 0.1, 0.193, 0, 0, -0.32),
    box(0.02, 0.025, 0.38, K, -0.205, 0.17, 0.0), box(0.02, 0.025, 0.38, K, 0.205, 0.03, 0.0),
    box(0.42, 0.025, 0.02, K, 0, 0.1, -0.19, 0, 0, 0.32),
  ]), MAT({ roughness: 0.6 }));
  m.userData.dynamic = true;
  return m;
}

// A diving bell: brass dome, round windows, an open bottom with a bench. Origin at the bottom rim.
export function buildBell() {
  const geos = [cyl(0.95, 1.2, 0.18, 0x8a6a2a, 0, 0.09, 0, 16)];
  const dome = new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  dome.scale(1, 1.25, 1); dome.translate(0, 0.9, 0);
  geos.push(colorize(dome, BRASS));
  geos.push(cyl(1.15, 1.15, 0.9, BRASS, 0, 0.45, 0, 16));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; const g = new THREE.TorusGeometry(0.28, 0.05, 6, 14).toNonIndexed(); g.rotateY(a); g.translate(Math.sin(a) * 1.15, 1.05, Math.cos(a) * 1.15); geos.push(colorize(g, 0x8a6a2a)); }
  geos.push(cyl(0.12, 0.12, 0.4, 0x8a6a2a, 0, 2.45, 0), box(0.5, 0.1, 0.1, 0x8a6a2a, 0, 2.6, 0)); // the ring on top
  const mesh = new THREE.Mesh(merge(geos.filter(Boolean)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }));
  mesh.renderOrder = 2;
  mesh.userData.dynamic = true;
  return mesh;
}

// The X on the sand where the chest is buried: a red cross and a little mound. One mesh.
function buildX() {
  const R = 0xd8302a, S = 0xd8bf86;
  const m = new THREE.Mesh(merge([
    box(1.3, 0.05, 0.24, R, 0, 0.06, 0, 0, Math.PI / 4, 0), box(1.3, 0.05, 0.24, R, 0, 0.061, 0, 0, -Math.PI / 4, 0),
    sph(0.5, S, 0.9, 0.0, -0.4, 1, 0.45, 1), sph(0.3, S, -0.8, 0.0, 0.6, 1, 0.5, 1),
    box(0.06, 0.7, 0.06, 0x8a6a3a, -0.9, 0.35, -0.5, 0.3, 0, 0.2), box(0.26, 0.32, 0.04, 0x9a9aa4, -0.98, 0.72, -0.62, 0.3, 0, 0.2), // a shovel
  ]), MAT({ roughness: 0.9 }));
  m.receiveShadow = true;
  m.userData.dynamic = true;
  return m;
}

// The crane at the end of the pier, with the bell hanging over the sea.
function buildCrane() {
  const P = WOOD_D;
  return new THREE.Mesh(merge([
    box(0.22, 4.2, 0.22, P, -1.0, 2.1, 0), box(0.22, 4.2, 0.22, P, 1.0, 2.1, 0),
    box(2.4, 0.22, 0.22, P, 0, 4.1, 0), box(0.2, 0.2, 2.2, P, 0, 4.1, 1.0),
    box(0.06, 0.06, 1.6, P, -1.0, 3.3, 0.6, -0.8), box(0.06, 0.06, 1.6, P, 1.0, 3.3, 0.6, -0.8),
    cyl(0.18, 0.18, 0.5, 0x6a6a72, 0, 4.1, 2.0, 10, 0, Math.PI / 2),
    box(0.5, 0.5, 0.5, 0x8a5a2a, 0.75, 0.25, -0.5), box(0.54, 0.06, 0.54, 0x3a3a3a, 0.75, 0.42, -0.5), // a barrel
  ]), MAT({ roughness: 0.85 }));
}

const UP = new THREE.Vector3(0, 1, 0);
// The camera looks at the hero from this side (scene.js CAM_YAW 0.7): the X and the trunk go there, never
// hidden behind a building.
const CAM_SIDE = Math.atan2(Math.cos(0.7), Math.sin(0.7));
export class PirateHunt {
  constructor(scene3D) {
    const s = this.s = scene3D;
    // The captain's trunk, on the beach in front of the wreck (on the side the camera sees).
    this.trunkAt = this._free(WRECK.x, WRECK.z, CAM_SIDE, 7, 10) ?? { x: WRECK.x + 4.5, z: WRECK.z + 5.5 };
    const ty = s.groundAt(this.trunkAt.x, this.trunkAt.z);
    this.trunk = buildChest(1.05);
    this.trunk.position.set(this.trunkAt.x, ty, this.trunkAt.z);
    this.trunk.rotation.y = Math.atan2(-this.trunkAt.x, -this.trunkAt.z); // (it faces the village)
    // A skull flag on a stick next to it.
    const flag = new THREE.Mesh(merge([box(0.06, 2.0, 0.06, WOOD_D, -0.85, 1.0, 0), box(0.04, 0.5, 0.7, 0x1e1e24, -0.85, 1.7, 0.36), box(0.05, 0.18, 0.18, 0xf4f4f4, -0.86, 1.74, 0.36), box(0.05, 0.05, 0.3, 0xf4f4f4, -0.86, 1.6, 0.36, 0.6), box(0.05, 0.05, 0.3, 0xf4f4f4, -0.86, 1.6, 0.36, -0.6)]), MAT({ roughness: 0.8 }));
    flag.userData.dynamic = true;
    this.trunk.add(flag);
    s.scene.add(this.trunk);
    s.collidables.push({ x: this.trunkAt.x, z: this.trunkAt.z, r: 0.6 });
    this.tobj = s._addInteractable({ kind: 'pirtrunk', worldPos: new THREE.Vector3(this.trunkAt.x, ty, this.trunkAt.z), iconY: 1.9, reach: 2.6, hitRadius: 1.0 });
    // The X and the chest that comes out of the sand (moved to the place of the current clue).
    this.x = buildX();
    this.x.visible = false;
    s.scene.add(this.x);
    this.dchest = buildChest(0.75);
    this.dchest.visible = false;
    s.scene.add(this.dchest);
    this.xobj = s._addInteractable({ kind: 'pirdig', worldPos: new THREE.Vector3(0, -50, 0), iconY: 1.4, reach: 2.4, hitRadius: 1.0 });
    this.xobj.active = false; this.xobj.iconHolder.visible = false;
    this.spotAt = null;
    // The crane and the diving bell at the end of the pier.
    const by = 0.26;
    this.crane = buildCrane();
    this.crane.position.set(BELL.x, by - 0.1, PIER.z1 - 0.3);
    this.crane.userData.dynamic = true;
    s.scene.add(this.crane);
    this.bell = buildBell();
    this.bellHang = new THREE.Vector3(BELL.x, 1.0, BELL.z + 0.2);
    this.bell.position.copy(this.bellHang);
    this.bell.scale.setScalar(0.8);
    s.scene.add(this.bell);
    this.rope = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.9 }));
    this.rope.userData.dynamic = true;
    s.scene.add(this.rope);
    this.bobj = s._addInteractable({ kind: 'pirbell', worldPos: new THREE.Vector3(BELL_STAND.x, by, BELL_STAND.z), iconY: 3.3, reach: 2.4, hitRadius: 1.2 });
    // Pistache (on the hero's shoulder once found) and the dog's eye patch.
    this.parrot = buildParrot();
    this.parrot.visible = false;
    this.patch = buildEyePatch();
    this.patch.visible = false;
    this.hat = null;
    this.parrotOn = false; this.patchOn = false;
    this.fly = null; // the parrot flying in from the mast
    this.squawkT = -1;
    this.trunkT = -1; this.chestT = -1; this.chestOpenT = -1;
    this.dive = null; // { stage: 'down' | 'up', t, cb }
    this.t = 0;
  }
  get riding() { return !!this.dive; }
  // A free spot on the ground round (x, z), first in the direction `a`, between r0 and r1 metres.
  _free(x, z, a, r0, r1) {
    const s = this.s;
    for (let r = r0; r <= r1; r += 0.5) for (let k = 0; k < 16; k++) {
      const aa = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35;
      const px = x + Math.cos(aa) * r, pz = z + Math.sin(aa) * r;
      const ok = [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].every(([dx, dz]) => !s._checkCollision(px + dx, pz + dz) && s.terrain.heightAt(px + dx, pz + dz) > -0.05 && !s._insideAnyHouse?.(px + dx, pz + dz, 0.5));
      if (ok && Math.abs(s.terrain.heightAt(px + 0.8, pz) - s.terrain.heightAt(px - 0.8, pz)) < 0.6) return { x: px, z: pz };
    }
    return null;
  }
  // Where the X of a place is (worked out once per place).
  spotOf(id) {
    this._spots ??= {};
    if (!this._spots[id]) {
      const p = PLACES.find((q) => q.id === id);
      this._spots[id] = this._free(p.x, p.z, CAM_SIDE, 5.5, 9) ?? this._free(p.x, p.z, Math.atan2(-p.z, -p.x), 5, 10) ?? { x: p.x * 0.85, z: p.z * 0.85 };
    }
    return this._spots[id];
  }
  // Show the X at a place (null: none). `chest`: the chest is already out of the sand.
  setSpot(id, chest = false) {
    const o = this.xobj;
    if (!id) { this.spotAt = null; this.x.visible = false; this.dchest.visible = false; o.active = false; o.iconHolder.visible = false; o.worldPos.set(0, -50, 0); o.hit.position.set(0, -50, 0); return; }
    const p = this.spotOf(id), y = this.s.groundAt(p.x, p.z);
    if (this.spotAt?.id !== id) this.chestT = -1;
    this.spotAt = { id, x: p.x, z: p.z, y };
    this.x.position.set(p.x, y, p.z);
    this.x.visible = true;
    this.dchest.position.set(p.x, chest ? y : y - 0.9, p.z);
    this.dchest.rotation.y = Math.atan2(-p.x, -p.z);
    this.dchest.visible = chest;
    this.dchest.userData.lid.rotation.x = 0;
    o.active = true; o.iconHolder.visible = true;
    o.worldPos.set(p.x, y, p.z);
    o.iconHolder.position.set(p.x, y + o.iconY, p.z);
    o.hit.position.set(p.x, y + o.iconY - 0.35, p.z);
  }
  // The chest comes out of the sand (after the dig word).
  raiseChest() { if (!this.spotAt) return; this.dchest.visible = true; this.chestT = 0; this.chestOpenT = -1; this.s.screenShake?.(0.15); for (const c of ['#d8bf86', '#c8a868', '#fff2c0']) this.s.particleBurst(new THREE.Vector3(this.spotAt.x, this.spotAt.y + 0.5, this.spotAt.z), c, 22); }
  openChest() { if (!this.spotAt) return; this.chestOpenT = 0; const p = new THREE.Vector3(this.spotAt.x, this.spotAt.y + 1, this.spotAt.z); for (const c of ['#ffd34a', '#fff3a0', '#ffffff']) this.s.particleBurst(p, c, 24); }
  openTrunk() { this.trunkT = 0; const p = this.trunk.position.clone().add(new THREE.Vector3(0, 1.1, 0)); for (const c of ['#ffd34a', '#fff3a0', '#ff8a3a']) this.s.particleBurst(p, c, 26); }
  closeTrunk() { this.trunkT = -1; this.trunk.userData.lid.rotation.x = 0; }
  // Pistache flies from the top of the wreck's mast down onto the hero's shoulder.
  parrotFlyIn() { this.parrotOn = true; this.fly = { t: 0, from: new THREE.Vector3(WRECK.x, this.s.groundAt(WRECK.x, WRECK.z) + 6.5, WRECK.z) }; this._carry(); }
  squawk() { this.squawkT = 0; }
  setParrot(on) { this.parrotOn = on; if (!on) this.parrot.visible = false; }
  setPatch(on) { this.patchOn = on; if (!on) this.patch.visible = false; }
  setSnorkel(on) { this.parrot.userData.snorkel.visible = on; }
  // The bell: down into the sea with the hero inside (then the reef is loaded), or back up.
  bellDown(cb) { this.dive = { stage: 'down', t: 0, cb }; this.bobj.active = false; this.bobj.iconHolder.visible = false; }
  bellUp(cb) { this.dive = { stage: 'up', t: 0, cb }; this.bobj.active = false; this.bobj.iconHolder.visible = false; }
  park() { this.dive = null; }
  stop() { if (this.dive) { this.dive = null; this.finish(); } }
  finish() {
    this.dive = null;
    this.bell.position.copy(this.bellHang);
    this.bobj.active = true; this.bobj.iconHolder.visible = true;
    this.s.teleport(BELL_STAND.x, BELL_STAND.z - 0.6, Math.PI);
    if (this.s.pet?.tamed) this.s.pet.catchUp();
  }
  rideStep(dt) {
    const d = this.dive, s = this.s;
    if (!d) return;
    s.autoWalk = null;
    d.t += dt;
    const b = this.bell, h = this.bellHang;
    if (d.stage === 'down') {
      // The hero hops into the bell (0.6 s), then it goes down under the water.
      const k = Math.min(1, d.t / 0.6), k2 = Math.max(0, (d.t - 0.8) / 2.2);
      b.position.set(h.x, h.y - 5 * k2 * k2, h.z);
      const from = new THREE.Vector3(BELL_STAND.x, 0.26, BELL_STAND.z);
      const pl = s.player;
      pl.position.lerpVectors(from, b.position, k).y += Math.sin(k * Math.PI) * 1.2 + 0.15 * k;
      if (d.t > 1 && (d.puff = (d.puff ?? 0) - dt) <= 0) { d.puff = 0.12; s.particleBurst(new THREE.Vector3(h.x, 0.1, h.z), '#d8f4ff', 8); }
      if (d.t > 2.4 && !d.called) { d.called = true; const cb = d.cb; d.cb = null; cb?.(); }
    } else {
      const k = Math.min(1, d.t / 2.2);
      b.position.set(h.x, h.y - 5 * (1 - k) * (1 - k), h.z);
      s.player.position.copy(b.position).y += 0.15;
      if ((d.puff = (d.puff ?? 0) - dt) <= 0 && k < 0.8) { d.puff = 0.12; s.particleBurst(new THREE.Vector3(h.x, 0.1, h.z), '#d8f4ff', 8); }
      if (k >= 1) { this.finish(); const cb = d.cb; d.cb = null; cb?.(); return; }
    }
    s.player.userData.isMoving = false;
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
    this._rope();
  }
  seatDog(pet) {
    pet.mesh.position.copy(this.bell.position).add(new THREE.Vector3(0.45, 0.15, 0.1));
    pet.obj.worldPos.copy(pet.mesh.position);
  }
  _rope() {
    const top = 4.1, bot = this.bell.position.y + 2.6 * this.bell.scale.y;
    const len = Math.max(0.1, top - bot);
    this.rope.position.set(this.bell.position.x, bot + len / 2, this.bell.position.z);
    this.rope.scale.set(1, len, 1);
  }
  // The parrot on the hero's shoulder and the dog's patch: attached to the hero and the dog (they are
  // rebuilt when the costume or the dog's look change), so they go along into the reef.
  _carry() {
    const pl = this.s.player;
    if (this.parrotOn && this.parrot.parent !== pl) pl.add(this.parrot);
    const head = this.s.pet?.tamed ? this.s.pet.mesh?.userData.parts?.head : null;
    if (this.patchOn && head && this.patch.parent !== head) head.add(this.patch);
    this.patch.visible = this.patchOn && !!head;
  }
  updateCarry(dt) {
    this._carry();
    const pr = this.parrot;
    if (!this.parrotOn) return;
    pr.visible = true;
    const body = pr.userData.body;
    const shoulder = new THREE.Vector3(-0.3, 1.36, -0.02);
    if (this.fly) {
      const f = this.fly;
      f.t += dt;
      const k = Math.min(1, f.t / 2.2);
      const to = this.s.player.localToWorld(shoulder.clone());
      const p = f.from.clone().lerp(to, k);
      p.y += Math.sin(k * Math.PI) * 2.5;
      pr.position.copy(this.s.player.worldToLocal(p));
      pr.rotation.set(0, 0, Math.sin(f.t * 30) * 0.25);
      pr.scale.setScalar(1 + (1 - k) * 0.6);
      if (k >= 1) this.fly = null;
      return;
    }
    pr.scale.setScalar(1);
    pr.position.copy(shoulder);
    pr.rotation.set(0, 0, 0);
    // Head bobs; a squawk: he jumps and flaps.
    body.rotation.x = Math.sin(this.t * 2.2) * 0.08;
    if (this.squawkT >= 0) {
      this.squawkT += dt;
      const k = this.squawkT;
      pr.position.y += Math.abs(Math.sin(k * 14)) * 0.12;
      pr.rotation.z = Math.sin(k * 40) * 0.3;
      if (k > 1.1) this.squawkT = -1;
    }
  }
  update(dt) {
    this.t += dt;
    const p = this.s.player.position;
    const near = (o, r = 60) => Math.hypot(p.x - o.x, p.z - o.z) < r;
    this.trunk.visible = near(this.trunk.position);
    this.crane.visible = this.bell.visible = this.rope.visible = near(this.bellHang) || !!this.dive;
    if (this.trunkT >= 0) { this.trunkT += dt; this.trunk.userData.lid.rotation.x = -1.9 * Math.min(1, this.trunkT / 0.5) + Math.sin(Math.min(1, this.trunkT / 0.5) * Math.PI) * 0.2; }
    if (this.spotAt && this.dchest.visible) {
      const c = this.dchest, y = this.spotAt.y;
      if (this.chestT >= 0) { this.chestT += dt; const k = Math.min(1, this.chestT / 0.9); c.position.y = y - 0.9 + 0.9 * k + Math.sin(k * Math.PI) * 0.8; c.rotation.z = Math.sin(this.chestT * 25) * 0.1 * (1 - k); if (k >= 1) this.chestT = -1; }
      if (this.chestOpenT >= 0) { this.chestOpenT += dt; c.userData.lid.rotation.x = -1.9 * Math.min(1, this.chestOpenT / 0.5); }
      this.x.visible = true;
    }
    if (!this.dive) {
      // The bell sways a little on its rope.
      this.bell.position.x = this.bellHang.x + Math.sin(this.t * 0.9) * 0.05;
      this.bell.rotation.z = Math.sin(this.t * 0.9) * 0.03;
      this._rope();
    }
    this.updateCarry(dt);
  }
}

export { UP };
