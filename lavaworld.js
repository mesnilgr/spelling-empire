// Le Monde de feu (J25, v1.43.0): the fire portal now opens onto the Fire World, a world of its own (worlds.js),
// loaded behind the "Loading…" card. The wow: the portal swirls purple ("Wouuuch!") and the hero comes out of a
// second portal, down there: red ground, rivers and falls of lava, volcanoes spitting sparks, giant mushrooms,
// glowing stones, and little magma cubes bouncing everywhere like balls ("Boing!"). A basalt raft drifts down the
// great lava river by itself (like the mine cart) and stops at each thing to do: a word per stop, nobody moves
// while a word is open (dt = 0).
// Session 1: 3 lava geysers block the river (a word: "Pschhh… glou glou", the geyser goes to sleep) and 5 glowing
// stones on the banks (a word: the stone hops onto the raft). The gag: a magma cube bounces onto the hero's head
// (boing, boing, boing!), then onto the dog's, then plops back into the lava. The dog wears little fire boots.
// Session 2: two geysers woke up, then the raft docks at the quay and the hero walks to the fortress: three streams
// of lava turned into obsidian (a word each, splash from the bucket), the gate (a word), the chest (a word: a
// magma cube jumps out first, then a lantern: the glowing stones go in, the lamp of the cottage), the portal home
// (a word). Cocotte sunbathes on a rock by the river, wearing sunglasses.
// Merged vertex-coloured meshes (about 40 draw calls), one InstancedMesh for the magma cubes.
import * as THREE from 'three';
import { box, merge, MAT, colorize, samplePath, posAt, dirAt } from './mine.js';
import { model } from './fauna.js';
import { buildCocotte } from './cocotte.js';
import { disposeTree } from './worlds.js';
import { Groin, coinGeo, itemGeo, stallGeo, goldPileGeo, TRADES, FLAMES4 } from './groins.js';
import { flameGeo, smokeGeo } from './volcano.js';
import { LavaDragon, scaleGeo, eggGeo } from './lavadragon.js';

export const LAVA_ORIGIN = new THREE.Vector3(1800, 0, 1800); // far from the island and the other worlds
export const SPEED = 7.5; // m/s, the raft on the river
export const WALK = 3.6; // m/s, the hero on foot (session 2)
export const GEYSERS1 = 3, STONES = 5, GEYSERS2 = 2, STREAMS = 3;
// The stops of each session, in order (a word each).
export const STOPS1 = ['geyser', 'stone', 'stone', 'geyser', 'stone', 'stone', 'geyser', 'stone'];
export const STOPS2 = ['geyser', 'geyser', 'stream', 'stream', 'stream', 'gate', 'chest', 'portal'];
// J26 (v1.44.0), the inhabitants of the Fire World: part 3 = the market of the Groins d'or (seven trades along the
// river); part 4 = the bucket of water, then on foot in the fortress: six Flammèches to put out, Lingot shows the way to
// the lava dragon's lair (no word: he points), the portal home.
export const STOPS3 = TRADES.map(() => 'trade');
export const STOPS4 = ['bucket', ...Array.from({ length: FLAMES4 }, () => 'flame'), 'lair', 'portal'];
const AT3 = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82];
// J27 (v1.45.0), the Lava Dragon: part 5 = three scales of courage along the river, then on foot through the lair's door,
// three steps on tiptoe, and phase 1 (a word wakes him up: ATCHOUM! he flies off); part 6 = the bucket, then the raft
// drifts onto the lava lake: phase 2 (2 words, the bucket), phase 3 (3 words, the powers), the sore tooth, the portal.
export const SCALES = 3, TIPTOES = 3, HITS2 = 2, HITS3 = 3;
export const STOPS5 = [...Array.from({ length: SCALES }, () => 'scale'), ...Array.from({ length: TIPTOES }, () => 'tiptoe'), 'wake', 'portal'];
export const STOPS6 = ['bucket', ...Array.from({ length: HITS2 }, () => 'hit2'), ...Array.from({ length: HITS3 }, () => 'hit3'), 'tooth', 'portal'];
const AT5 = [0.22, 0.48, 0.74];
const SCALE_SIDE = [1, -1, 1];
export const LAIRC = { x: -35, z: -141 }; // the sleeping dragon, in his crater behind the lair's door (part 5)
const TIPTOE_X = [-15.5, -19.5, -23.5];
const HEN5 = { x: -41, z: -138.6 }; // Cocotte, behind the sleeping dragon
const ISLAND = { x: -28, z: -105 }; // the dragon's island in the lava lake (part 6), his deep lair behind it
const HOME5 = { x: -31, z: -148.5 }, HOME6 = { x: -9.5, z: -104.5 };
const AT4 = [0.07];
const HEN3 = 3; // J26: Cocotte sits on the pile of gold of the 4th stall
export const LAIR = { x: -13.2, z: -141 }; // the lava dragon's lair: a dark door in the fortress's west wall
const COURT = { x: 0, z: -139 }; // the middle of the courtyard (the Flammèches circle round it)
// Where the stops are on the river (a fraction of its length); session 2's geysers are elsewhere.
const AT1 = [0.13, 0.24, 0.35, 0.46, 0.57, 0.67, 0.78, 0.89];
const AT2 = [0.3, 0.66];
const STONE_SIDE = [1, -1, 1, -1, 1]; // which bank each stone is on (1 = right)
const HEN_STOP = 4; // Cocotte sunbathes on a rock across from the 3rd glowing stone (stop 5 of session 1)
const GAG_AT = 0.185; // the magma cube's jump (session 1), between the first two stops
// The river (world-local x, z): from the arrival portal down to the quay; then the path on foot to the fortress.
const RIVER = [[0, 112], [5, 96], [-3, 80], [-9, 62], [-2, 44], [8, 28], [6, 10], [-5, -8], [-9, -26], [-1, -44], [7, -60], [2, -76], [0, -84]];
const LAKE = [[0, -84], [-6, -90], [-16, -96], [-30, -100]];
const WALKP = [[1.8, -84.5], [3, -89], [1.5, -98], [-0.5, -109], [0.5, -119], [0, -126], [0, -133], [0, -136.2], [0, -141], [0, -145.2]];
const WALK5 = [...WALKP.slice(0, 7), [-3.5, -139], [-8.5, -141], [-13.2, -141], [-17, -141], [-21, -141], [-24.5, -141], [-27.5, -141]];
const RIVER6 = [...RIVER, [-6, -90], [-12.5, -94.5], [-17.5, -97.5]];
const LAIRP = [[-12, -141], [-26, -141]];
export const STREAM_Z = [-93.5, -104, -114.5];
export const GATE_Z = -129, CHEST_Z = -138.2, HOME_Z = -149;
export const PORTAL1 = { x: 6.2, z: -87.5 }; // session 1: the portal home, beside the quay
const START = { x: 0, z: 118 };
const L = 0xff5a12, LY = 0xffc23a, BAS = 0x2e2624, BAS_L = 0x4a3c36, RED = 0x8a2a1a, RED_D = 0x5a1a10, GLOW = 0xffc23a, OBS = 0x2a1838, BRICK = 0x5a1e1e, BRICK_D = 0x3a1212;

export const LWX = {
  fr: {
    name: 'Le Monde de feu',
    portalOff: 'Le portail de feu ! Touche-le et épelle un mot pour l’ouvrir.',
    portalOn: 'Le portail de feu ! Touche-le : direction le Monde de feu !',
    swirl: 'Wouuuch ! Le portail tourbillonne… Direction le Monde de feu !',
    loading: 'On part au Monde de feu…', loadingBack: 'Retour au village…',
    arriveFirst: 'Bienvenue au Monde de feu ! Monte sur le radeau de basalte : il descend la rivière de lave tout seul !',
    arrive: 'En route sur la rivière de lave !',
    arrive2: 'La forteresse t’attend au bout de la rivière ! En route sur le radeau !',
    boots: (n) => `${n} a mis ses petites bottes anti-feu !`,
    cubes: 'Regarde les cubes de magma : ils rebondissent comme des balles ! Boing !',
    geyser: 'Oh ! Un geyser de lave bloque la rivière !',
    geyserTitle: 'Le geyser de lave', geyserInstr: 'Épelle ce mot pour calmer le geyser !', geyserLead: 'Calme le geyser ! Écoute : ',
    geyserCalm: 'Pschhh… Le geyser se calme. Glou… glou… Il fait dodo !',
    stone: 'Une pierre lumineuse, sur la rive !',
    stoneTitle: 'La pierre lumineuse', stoneInstr: 'Épelle ce mot pour ramasser la pierre !', stoneLead: 'Ramasse la pierre lumineuse ! Écoute : ',
    stoneGot: (k, n) => `Hop ! La pierre lumineuse saute sur ton radeau ! ${k} sur ${n} !`,
    gagHead: 'Boing ! Boing ! Boing ! Un cube de magma rebondit sur ta tête !',
    gagDog: (n) => `Boing ! Et maintenant sur la tête de ${n} !`,
    gagPlouf: 'Plouf ! Il retourne dans la lave. Il voulait juste jouer !',
    fortress: 'Regarde, au bout de la rivière : une forteresse ! Elle t’attend à ton prochain retour.',
    quay1: 'Le radeau arrive au quai ! Le portail du retour est juste à côté.',
    done1: (n) => `Bravo ! Tu as calmé les geysers et rapporté ${n} pierres lumineuses ! À ton prochain retour, la forteresse du Monde de feu t’attend !`,
    soon1: 'La forteresse du Monde de feu s’ouvre à ton prochain retour ! Le portail se repose.',
    partTwo: 'Le portail de feu brille plus fort : la forteresse du Monde de feu t’attend ! Va au portail !',
    quay2: 'Le quai ! Maintenant, on marche jusqu’à la forteresse. Garde ton seau d’eau près de toi !',
    stream: 'Une rivière de lave coupe le chemin !',
    streamTitle: 'La rivière de lave', streamInstr: 'Épelle ce mot pour changer la lave en obsidienne !', streamLead: 'Lance l’eau de ton seau ! Écoute : ',
    streamDone: 'Splash ! Pschhh ! La lave devient de l’obsidienne, toute noire et violette. On peut marcher dessus !',
    gate: 'La grande porte de la forteresse est fermée !',
    gateTitle: 'La porte de la forteresse', gateInstr: 'Épelle ce mot pour ouvrir la porte !', gateLead: 'Ouvre la porte ! Écoute : ',
    gateOpen: 'Grrrinç… La grande porte s’ouvre !',
    chest: 'Le coffre de la forteresse !',
    chestTitle: 'Le coffre de la forteresse', chestInstr: 'Épelle ce mot pour ouvrir le coffre !', chestLead: 'Ouvre le coffre ! Écoute : ',
    chestCube: 'Boing ! Un cube de magma était caché dans le coffre ! Il dit bonjour… et s’en va en rebondissant.',
    chestLamp: 'Et dans le coffre… une lanterne ! Tes pierres lumineuses sautent dedans : voici ta lampe magique !',
    home: 'Le portail du retour !',
    homeTitle: 'Le portail du retour', homeInstr: 'Épelle ce mot pour allumer le portail !', homeLead: 'Allume le portail du retour ! Écoute : ',
    homeGo: 'Wouuuch ! Le portail tourbillonne… Retour au village !',
    done2: 'Ta lampe de pierre lumineuse brille dans ta chaumière ! Tu es l’explorateur du Monde de feu !',
    again: 'Tu es déjà allé au fond du Monde de feu ! Va voir ta lampe dans ta chaumière.',
    lamp: 'Ta lampe de pierre lumineuse, rapportée du Monde de feu ! Elle brille toute seule.',
    hen: 'Cot cot ! Cocotte prend le soleil au Monde de feu… avec ses lunettes de soleil !',
    notYet: 'va au portail de feu : il s’ouvre sur le Monde de feu !',
    lines1: (g, G, s, S) => `🌋 Geysers calmés : ${g}/${G} · 💡 pierres lumineuses : ${s}/${S}`,
    lines2: (o, O, gate, chest) => `🏰 Rivières en obsidienne : ${o}/${O} · porte : ${gate ? '✓' : '…'} · coffre : ${chest ? '✓' : '…'}`,
    lampLine: '💡 Ta lampe de pierre lumineuse brille dans la chaumière ✓',
    bootsLine: (n) => `👢 ${n} a des bottes anti-feu`,
  },
  en: {
    name: 'The Fire World',
    portalOff: 'The fire portal! Touch it and spell a word to open it.',
    portalOn: 'The fire portal! Touch it: off to the Fire World!',
    swirl: 'Whooosh! The portal is swirling… Off to the Fire World!',
    loading: 'Off to the Fire World…', loadingBack: 'Back to the village…',
    arriveFirst: 'Welcome to the Fire World! Hop on the basalt raft: it floats down the lava river all by itself!',
    arrive: 'Off we go on the lava river!',
    arrive2: 'The fortress is waiting at the end of the river! Hop on the raft!',
    boots: (n) => `${n} put on his little fireproof boots!`,
    cubes: 'Look at the magma cubes: they bounce like balls! Boing!',
    geyser: 'Oh! A lava geyser is blocking the river!',
    geyserTitle: 'The lava geyser', geyserInstr: 'Spell this word to calm the geyser!', geyserLead: 'Calm the geyser! Listen: ',
    geyserCalm: 'Pssshh… The geyser calms down. Glug… glug… It is going to sleep!',
    stone: 'A glowing stone, on the bank!',
    stoneTitle: 'The glowing stone', stoneInstr: 'Spell this word to pick up the stone!', stoneLead: 'Pick up the glowing stone! Listen: ',
    stoneGot: (k, n) => `Ta-da! The glowing stone hops onto your raft! ${k} of ${n}!`,
    gagHead: 'Boing! Boing! Boing! A magma cube is bouncing on your head!',
    gagDog: (n) => `Boing! And now on ${n}’s head!`,
    gagPlouf: 'Splash! It goes back into the lava. It just wanted to play!',
    fortress: 'Look, at the end of the river: a fortress! It will wait for you until next time.',
    quay1: 'The raft reaches the dock! The portal home is right next to it.',
    done1: (n) => `Great job! You calmed the geysers and brought back ${n} glowing stones! Next time, the fortress of the Fire World is waiting for you!`,
    soon1: 'The fortress of the Fire World opens next time! The portal is resting.',
    partTwo: 'The fire portal shines brighter: the fortress of the Fire World is waiting for you! Go to the portal!',
    quay2: 'The dock! Now we walk to the fortress. Keep your bucket of water close!',
    stream: 'A river of lava cuts across the path!',
    streamTitle: 'The lava river', streamInstr: 'Spell this word to turn the lava into obsidian!', streamLead: 'Throw the water from your bucket! Listen: ',
    streamDone: 'Splash! Pssshh! The lava turns into obsidian, all black and purple. We can walk on it!',
    gate: 'The big gate of the fortress is closed!',
    gateTitle: 'The fortress gate', gateInstr: 'Spell this word to open the gate!', gateLead: 'Open the gate! Listen: ',
    gateOpen: 'Creeeak… The big gate opens!',
    chest: 'The fortress chest!',
    chestTitle: 'The fortress chest', chestInstr: 'Spell this word to open the chest!', chestLead: 'Open the chest! Listen: ',
    chestCube: 'Boing! A magma cube was hiding in the chest! It says hello… and bounces away.',
    chestLamp: 'And in the chest… a lantern! Your glowing stones jump inside: here is your magic lamp!',
    home: 'The portal home!',
    homeTitle: 'The portal home', homeInstr: 'Spell this word to light the portal!', homeLead: 'Light the portal home! Listen: ',
    homeGo: 'Whooosh! The portal is swirling… Back to the village!',
    done2: 'Your glowing stone lamp shines in your cottage! You are the explorer of the Fire World!',
    again: 'You already went all the way through the Fire World! Go and see your lamp in your cottage.',
    lamp: 'Your glowing stone lamp, brought back from the Fire World! It shines all by itself.',
    hen: 'Cluck cluck! Cocotte is sunbathing in the Fire World… wearing her sunglasses!',
    notYet: 'go to the fire portal: it opens onto the Fire World!',
    lines1: (g, G, s, S) => `🌋 Geysers calmed: ${g}/${G} · 💡 glowing stones: ${s}/${S}`,
    lines2: (o, O, gate, chest) => `🏰 Rivers turned to obsidian: ${o}/${O} · gate: ${gate ? '✓' : '…'} · chest: ${chest ? '✓' : '…'}`,
    lampLine: '💡 Your glowing stone lamp shines in the cottage ✓',
    bootsLine: (n) => `👢 ${n} has fireproof boots`,
  },
};

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const cylG = (rt, rb, h, c, seg = 8) => colorize(new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(), c);
const coneG = (r, h, c, seg = 7) => colorize(new THREE.ConeGeometry(r, h, seg).toNonIndexed(), c);
const sphG = (r, c, w = 8, h = 6) => colorize(new THREE.SphereGeometry(r, w, h).toNonIndexed(), c);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const BASIC = () => new THREE.MeshBasicMaterial({ vertexColors: true });

// The distance from (x, z) to a polyline (world-local).
function distTo(poly, x, z) {
  let best = 1e9;
  for (let i = 1; i < poly.length; i++) {
    const [ax, az] = poly[i - 1], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l2 || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * k, z - az - dz * k));
  }
  return best;
}
const RIVER_ALL = [...RIVER, ...LAKE.slice(1)];
// The red ground: low and flat by the river and along the path, hills and cliffs further away.
function heightAt(x, z) {
  const dR = Math.min(distTo(RIVER_ALL, x, z), Math.hypot(x + 28, z + 104) - 12);
  const dF = Math.max(Math.abs(x) - 17, z + 126, -155 - z); // (the fortress stands on flat ground)
  const dL = Math.min(distTo(LAIRP, x, z) + 1, Math.hypot(x - LAIRC.x, z - LAIRC.z) - 13); // (J27: the passage and the crater)
  const d = Math.min(dR, distTo(WALKP, x, z) + 2, Math.hypot(x - START.x, z - START.z) - 2, dF + 4, dL);
  const n = Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09) * 1.6 + Math.sin((x - z) * 0.05) * 1.2;
  return smooth((d - 8.5) / 18) * (7 + n * 2); // (flat by the river and the path: the lava lies on top)
}

// A glowing stone (a cluster of yellow cubes): basic material, so it shines in the dark (and in the bloom).
export function glowStoneGeo(s = 1) {
  return model([[0.5 * s, 0.5 * s, 0.5 * s, GLOW, 0, 0.25 * s, 0], [0.32 * s, 0.32 * s, 0.32 * s, 0xffe066, 0.32 * s, 0.16 * s, 0.12 * s], [0.28 * s, 0.28 * s, 0.28 * s, 0xffa820, -0.26 * s, 0.14 * s, -0.16 * s], [0.22 * s, 0.22 * s, 0.22 * s, 0xffe066, 0.05 * s, 0.6 * s, 0.05 * s]]);
}
// The lamp of the cottage (session 2's reward): an iron post, a lantern cage, the glowing stones inside. Two meshes.
export function buildGlowLamp() {
  const g = new THREE.Group();
  const iron = new THREE.Mesh(model([
    [0.42, 0.08, 0.42, 0x2a2a2e, 0, 0.04, 0], [0.08, 0.9, 0.08, 0x2a2a2e, 0, 0.5, 0],
    [0.5, 0.05, 0.5, 0x2a2a2e, 0, 0.95, 0], [0.5, 0.05, 0.5, 0x2a2a2e, 0, 1.47, 0],
    [0.05, 0.52, 0.05, 0x2a2a2e, -0.23, 1.21, -0.23], [0.05, 0.52, 0.05, 0x2a2a2e, 0.23, 1.21, -0.23], [0.05, 0.52, 0.05, 0x2a2a2e, -0.23, 1.21, 0.23], [0.05, 0.52, 0.05, 0x2a2a2e, 0.23, 1.21, 0.23],
    [0.2, 0.12, 0.2, 0x2a2a2e, 0, 1.55, 0], [0.06, 0.06, 0.06, 0xffd34a, 0, 1.64, 0],
  ]), MAT({ roughness: 0.5, metalness: 0.4 }));
  const glow = new THREE.Mesh(glowStoneGeo(0.6), BASIC());
  glow.position.y = 1.0;
  g.add(iron, glow);
  g.userData.glow = glow;
  g.traverse((o) => { o.userData.dynamic = true; o.castShadow = o.isMesh && o !== glow; });
  return g;
}
// The dog's fireproof boots: a red boot on each leg (added to the dog's leg groups).
export function addBoots(pet) {
  const P = pet?.mesh?.userData.parts;
  if (!P?.legs?.length) return [];
  return P.legs.map((leg) => {
    const b = new THREE.Mesh(model([[0.15, 0.13, 0.17, 0xd8302a, 0, -0.27, 0.01], [0.16, 0.03, 0.18, 0xffd34a, 0, -0.2, 0.01]]), MAT({ roughness: 0.6 }));
    leg.add(b);
    return b;
  });
}
// The magma cube: dark red, glowing cracks, two yellow eyes.
function magmaGeo() {
  return model([[0.5, 0.5, 0.5, RED_D, 0, 0.25, 0], [0.52, 0.06, 0.52, L, 0, 0.3, 0], [0.52, 0.05, 0.52, LY, 0, 0.14, 0], [0.1, 0.08, 0.02, 0xffe04a, -0.11, 0.38, 0.26], [0.1, 0.08, 0.02, 0xffe04a, 0.11, 0.38, 0.26], [0.04, 0.04, 0.02, 0x1a0a06, -0.11, 0.38, 0.27], [0.04, 0.04, 0.02, 0x1a0a06, 0.11, 0.38, 0.27]]);
}
function raftGeo() {
  return model([
    [2.6, 0.32, 3.4, BAS, 0, 0.0, 0], [2.7, 0.1, 3.5, BAS_L, 0, 0.18, 0], [2.4, 0.06, 3.2, 0x3a302c, 0, 0.24, 0],
    [0.3, 0.2, 3.3, 0x5a4a40, -1.2, 0.32, 0], [0.3, 0.2, 3.3, 0x5a4a40, 1.2, 0.32, 0],
    // the basket for the glowing stones, at the back
    [0.8, 0.36, 0.6, 0x6a4a2a, 0.65, 0.45, -1.2], [0.86, 0.06, 0.66, 0x8a6a3a, 0.65, 0.65, -1.2],
    // a little mast with an orange flag
    [0.1, 1.8, 0.1, 0x6a4a2a, -0.9, 1.15, -1.3], [0.6, 0.36, 0.04, 0xff8a2a, -0.58, 1.85, -1.3],
  ]);
}
function portalGeo() {
  const O = 0x1e1028, O2 = 0x2e1a40;
  const g = [];
  for (let y = 0; y < 5; y++) { g.push(box(0.8, 0.8, 0.8, y % 2 ? O : O2, -1.6, 0.4 + y * 0.8, 0), box(0.8, 0.8, 0.8, y % 2 ? O2 : O, 1.6, 0.4 + y * 0.8, 0)); }
  for (let x = -1; x <= 1; x++) g.push(box(0.8, 0.8, 0.8, x ? O : O2, x * 0.8, 4.0, 0), box(0.8, 0.5, 0.8, O, x * 0.8, 0.0, 0));
  return merge(g);
}
function swirlMesh() {
  const g = new THREE.CircleGeometry(1.2, 24);
  const col = [], c = new THREE.Color(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)) / 1.2, a = Math.atan2(p.getY(i), p.getX(i)); c.setHSL(0.78 + Math.sin(a * 3 + r * 6) * 0.04, 0.9, 0.35 + (1 - r) * 0.35); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  m.scale.set(1, 1.45, 1);
  return m;
}
// The sunglasses of Cocotte.
function sunglasses() {
  return new THREE.Mesh(model([[0.13, 0.08, 0.03, 0x101014, -0.09, 0.85, 0.43], [0.13, 0.08, 0.03, 0x101014, 0.09, 0.85, 0.43], [0.36, 0.025, 0.03, 0x101014, 0, 0.88, 0.43], [0.03, 0.03, 0.3, 0x101014, -0.17, 0.87, 0.28], [0.03, 0.03, 0.3, 0x101014, 0.17, 0.87, 0.28]]), MAT({ roughness: 0.3 }));
}

export class LavaWorld {
  constructor(scene3D, { part = 1, trip = 0, hen = false } = {}) {
    this.s = scene3D;
    this.id = 'lava';
    this.part = part;
    this.trip = trip;
    this.henOn = hen;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.t = 0;
    this.ride = null;
    this.env = { bg: 0x2a0806, fog: 0x4a140a, near: 45, far: 190, ambient: 1.0, ambientColor: 0xffc8a8, hemi: 0.85, hemiSky: 0xff9060, hemiGround: 0x3a1208, sun: 1.0, sunColor: 0xffb070 };
  }
  _w(x, z, y) { return new THREE.Vector3(x + LAVA_ORIGIN.x, (y ?? heightAt(x, z)) + LAVA_ORIGIN.y, z + LAVA_ORIGIN.z); }
  groundAt(x, z) { return heightAt(x - LAVA_ORIGIN.x, z - LAVA_ORIGIN.z) + LAVA_ORIGIN.y; }
  blocked() { return true; } // (one never walks freely here: the raft, then the path, carry the hero)
  get riding() { return !!this.ride; }
  get fast() { return window.__se?.lavaFast ?? 1; }
  get stopKinds() { return this.part === 6 ? STOPS6 : this.part === 5 ? STOPS5 : this.part === 4 ? STOPS4 : this.part === 3 ? STOPS3 : this.part === 2 ? STOPS2 : STOPS1; }
  get walks() { return this.part === 2 || this.part === 4 || this.part === 5; }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }

  build() {
    if (this.s.bloomPass) { this.bloom0 = this.s.bloomPass.threshold; this.s.bloomPass.threshold = 0.9; }
    this.far0 = this.s.camera.far; this.s.camera.far = 400; this.s.camera.updateProjectionMatrix();
    const v3 = ([x, z], y = 0.2) => this._w(x, z, y);
    this.river = samplePath(new THREE.CatmullRomCurve3((this.part === 6 ? RIVER6 : RIVER).map((p) => v3(p)), false, 'centripetal').getSpacedPoints(900));
    this.walk = samplePath(new THREE.CatmullRomCurve3((this.part === 5 ? WALK5 : WALKP).map(([x, z]) => this._w(x, z, 0.3)), false, 'centripetal').getSpacedPoints(500));
    const near = (path, x, z) => { const p = this._w(x, z, 0); let best = 0, bd = 1e9; path.pts.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = i; } }); return path.cum[best]; };
    // The stops: { kind, on: 'river' | 'walk', s, i (index among its kind) }.
    const cnt = {};
    const kinds = this.stopKinds;
    let riverK = 0;
    const riverAt = this.part === 6 ? AT4 : this.part === 5 ? AT5 : this.part === 4 ? AT4 : this.part === 3 ? AT3 : this.part === 2 ? AT2 : AT1;
    this.stops = kinds.map((kind) => {
      const i = (cnt[kind] = (cnt[kind] ?? -1) + 1);
      if (this.part === 5 && kind === 'tiptoe') return { kind, i, on: 'walk', s: near(this.walk, TIPTOE_X[i], -141) };
      if (this.part === 5 && (kind === 'wake' || kind === 'portal')) return { kind, i, on: 'walk', s: this.walk.len };
      if (this.part === 6 && kind !== 'bucket') return { kind, i, on: 'river', s: this.river.len };
      if (['geyser', 'stone', 'trade', 'bucket', 'scale'].includes(kind)) return { kind, i, on: 'river', s: this.river.len * riverAt[riverK++] };
      const z = kind === 'stream' ? STREAM_Z[i] + 2.4 : kind === 'gate' ? GATE_Z + 3 : kind === 'chest' || kind === 'flame' || kind === 'lair' ? CHEST_Z + 2 : HOME_Z + 3.8;
      return { kind, i, on: 'walk', s: near(this.walk, 0, z) };
    });
    this.gagS = this.part === 1 && this.trip === 0 ? this.river.len * GAG_AT : -1;
    this.fortS = this.part === 1 || this.part === 3 ? this.river.len * 0.94 : -1;
    this._ground(); this._river(); this._decor(); this._sky();
    this._geysers(); this._stones(); this._cubes(); this._portals();
    if (this.walks) { this._streams(); this._fortress(); } else this._fortress(true);
    if (this.part === 3) this._market();
    if (this.part === 4 || this.part === 5) this._court();
    if (this.part >= 5) this._lair();
    // The raft (the hero stands on it, the dog sits at the front with his boots on).
    this.raft = new THREE.Group();
    this.raft.add(new THREE.Mesh(raftGeo(), MAT({ roughness: 0.8 })));
    this.basket = new THREE.Group(); this.basket.position.set(0.65, 0.62, -1.2); this.raft.add(this.basket);
    this.root.add(this.raft);
    this.flyStone = new THREE.Mesh(glowStoneGeo(0.7), BASIC()); this.flyStone.visible = false; this.root.add(this.flyStone);
    this.splash = null;
    // Cocotte, sunbathing on a rock with her sunglasses (until she is found).
    if (this.henOn && this.part >= 5) this._hen27();
    else if (this.henOn && this.part >= 3) this._hen26();
    else if (this.henOn) {
      const st = this.stops.find((x, k) => this.part === 1 ? k === HEN_STOP : x.kind === 'geyser' && x.i === 1) ?? this.stops[0];
      const s0 = Math.min(this.river.len, st.s + (this.part === 1 ? 0 : -8));
      const p = posAt(this.river, s0, new THREE.Vector3()), d = dirAt(this.river, s0), side = new THREE.Vector3(-d.z, 0, d.x);
      const sgn = this.part === 1 ? -STONE_SIDE[2] : 1;
      const q = p.clone().addScaledVector(side, 6.8 * sgn);
      q.y = this.groundAt(q.x, q.z);
      const rock = new THREE.Mesh(model([[1.2, 0.6, 1.1, 0x4a3a34, 0, 0.3, 0], [0.9, 0.2, 0.8, 0x5a4a40, 0, 0.66, 0]]), MAT({ roughness: 0.9 }));
      rock.position.copy(q); this.root.add(rock);
      this.hen = buildCocotte(); this.hen.add(sunglasses());
      this.hen.position.copy(q).setY(q.y + 0.72);
      this.hen.rotation.y = Math.atan2(-side.x * sgn, -side.z * sgn);
      this.root.add(this.hen);
      this.henObj = this.s._addInteractable({ kind: 'lavahen', world: 'lava', worldPos: this.hen.position.clone(), iconY: 1.4, reach: 13, hitRadius: 1.1 });
      this.objs.push(this.henObj);
      this.s.setSpotMaterial(this.henObj, 'talk', '🐔 Cocotte');
    }
  }
  // The red ground (a grid with flat shading: darker in the hollows, glowing cracks here and there).
  _ground() {
    const pos = [], col = [], c = new THREE.Color(), N = 84, X0 = -90, X1 = 90, Z0 = -170, Z1 = 140;
    const P = (i, k) => { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * k / N; return [x, z, heightAt(x, z)]; };
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
      const a = P(i, k), b = P(i + 1, k), d = P(i + 1, k + 1), e = P(i, k + 1);
      for (const v of [a, e, b, b, e, d]) { const w = this._w(v[0], v[1], v[2]); pos.push(w.x, w.y, w.z); }
      const h = (a[2] + d[2]) / 2, r = hash(i, k);
      for (let q = 0; q < 6; q++) { c.setHex(r < 0.03 ? 0xff7a2a : h > 3 ? (r < 0.5 ? 0x5a2016 : 0x4a1a12) : h > 0.4 ? (r < 0.5 ? 0x4a2a22 : 0x5a2a1e) : (r < 0.5 ? 0x3a2a26 : 0x45302a)); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    this._static(new THREE.Mesh(g, MAT({ roughness: 0.95, flatShading: true })));
  }
  // A flat ribbon along points (world-local x, z), width w, at height y.
  _ribbon(poly, w, y, c0, c1, n = 300) {
    const curve = new THREE.CatmullRomCurve3(poly.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
    const pts = curve.getSpacedPoints(n), pos = [], col = [], uv = [], A = new THREE.Color(c0), B = new THREE.Color(c1);
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], d = b.clone().sub(a).normalize(), sd = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(w / 2);
      const q = [a.clone().add(sd), a.clone().sub(sd), b.clone().add(sd), b.clone().sub(sd)].map((v) => this._w(v.x, v.z, y));
      for (const v of [q[1], q[0], q[2], q[1], q[2], q[3]]) pos.push(v.x, v.y, v.z); // (facing up)
      const l = a.distanceTo(b);
      for (const [cc, u, vv] of [[B, 1, acc], [A, 0, acc], [A, 0, acc + l], [B, 1, acc], [A, 0, acc + l], [B, 1, acc + l]]) { col.push(cc.r, cc.g, cc.b); uv.push(u, vv / 6); }
      acc += l;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }
  // The lava river and the lake (a flowing texture), with basalt banks.
  _river() {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
    const x = cv.getContext('2d');
    x.fillStyle = '#ff5a12'; x.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 70; i++) { x.fillStyle = ['#ffc23a', '#ff8a1e', '#c8300a', '#ffe27a'][i % 4]; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(hash(i, 1) * 64, hash(i, 2) * 128, 3 + hash(i, 3) * 9, 2 + hash(i, 4) * 4, 0, 0, Math.PI * 2); x.fill(); }
    this.lavaTex = new THREE.CanvasTexture(cv);
    this.lavaTex.wrapS = this.lavaTex.wrapT = THREE.RepeatWrapping;
    this.lavaTex.colorSpace = THREE.SRGBColorSpace;
    const lm = new THREE.MeshBasicMaterial({ map: this.lavaTex, color: 0xffffff });
    this._static(new THREE.Mesh(this._ribbon(RIVER_ALL, 10, 0.06, 0xffffff, 0xffffff, 420), lm));
    this._static(new THREE.Mesh(this._ribbon(RIVER_ALL, 13, 0.03, BAS, BAS_L, 420).deleteAttribute('uv'), MAT({ roughness: 0.9 })));
    // the lake at the end, and the round pool of the arrival
    const lake = new THREE.Mesh(new THREE.CircleGeometry(16, 20), lm); lake.rotation.x = -Math.PI / 2; lake.position.copy(this._w(-28, -104, 0.05)); this._static(lake);
  }
  // Volcanoes spitting sparks, lava falls on the cliffs, giant mushrooms, glowing stones in the rocks, basalt columns.
  _decor() {
    const g = [], gl = [];
    let seed = 25;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.volcanoes = [[-60, 40], [55, -20], [-50, -70], [60, 90], [-30, 130]].map(([x, z], k) => {
      const h = 26 + k * 4, b = this._w(x, z);
      g.push(at(coneG(18 + k * 2, h, k % 2 ? 0x4a1a12 : 0x3a1410, 9), b.x, b.y + h / 2 - 1, b.z), at(cylG(3.5, 4.5, 1.2, 0xff5a12, 9), b.x, b.y + h - 1.4, b.z));
      gl.push(at(cylG(3.2, 3.2, 0.4, 0xffc23a, 9), b.x, b.y + h - 0.8, b.z));
      return b.clone().setY(b.y + h);
    });
    // lava falls: glowing ribbons down the cliffs
    for (const [x, z, h] of [[-26, 70, 12], [24, 20, 10], [-22, -10, 11], [22, -50, 12], [18, -96, 9]]) {
      const b = this._w(x, z);
      gl.push(box(2.2, h, 0.6, L, b.x, b.y + h / 2 - 1, b.z), box(1.2, h, 0.65, LY, b.x, b.y + h / 2 - 1, b.z), box(3.4, 0.4, 3.4, LY, b.x, b.y - 0.8, b.z));
    }
    for (let n = 0; n < 70; n++) {
      const x = -80 + r() * 160, z = -160 + r() * 290;
      if (distTo(RIVER_ALL, x, z) < 8.5 || distTo(WALKP, x, z) < 9 || Math.hypot(x - START.x, z - START.z) < 8) continue;
      const y = heightAt(x, z), b = this._w(x, z, y), k = r();
      if (k < 0.3) {
        // a giant mushroom (red cap, white dots)
        const h = 3 + r() * 4, cr = 1.6 + r() * 1.6;
        g.push(at(cylG(0.4, 0.55, h, 0xe8dcc8, 7), b.x, b.y + h / 2, b.z), at(sphG(cr, 0xc8281a, 9, 5), b.x, b.y + h, b.z));
        for (let d = 0; d < 4; d++) { const a = d * 1.6 + r(); g.push(box(0.4, 0.2, 0.4, 0xffffff, b.x + Math.cos(a) * cr * 0.7, b.y + h + cr * 0.6, b.z + Math.sin(a) * cr * 0.7)); }
      } else if (k < 0.6) {
        // basalt columns
        for (let c = 0; c < 3; c++) { const hh = 2 + r() * 4; g.push(at(cylG(0.6, 0.6, hh, c % 2 ? BAS : BAS_L, 6), b.x + (c - 1) * 1.1, b.y + hh / 2, b.z + (c % 2) * 0.8)); }
      } else if (k < 0.8) {
        // a rock with glowing stones in it
        g.push(box(2 + r() * 2, 1.2 + r() * 1.5, 2 + r(), 0x4a3a34, b.x, b.y + 0.6, b.z, 0, r() * 3));
        gl.push(box(0.5, 0.5, 0.5, GLOW, b.x + 0.6, b.y + 1.4, b.z + 0.4), box(0.35, 0.35, 0.35, 0xfff2b0, b.x - 0.4, b.y + 1.3, b.z + 0.7));
      } else {
        // a little crack of lava in the ground
        gl.push(box(2.4 + r() * 2, 0.08, 0.5, L, b.x, b.y + 0.05, b.z, 0, r() * 3), box(0.5, 0.09, 1.6, LY, b.x, b.y + 0.05, b.z, 0, r() * 3));
      }
    }
    // the arrival: a round basalt platform
    const sp = this._w(START.x, START.z);
    g.push(at(cylG(5, 5.4, 0.5, BAS_L, 12), sp.x, sp.y + 0.1, sp.z));
    this._static(new THREE.Mesh(merge(g), MAT({ roughness: 0.85, flatShading: true })));
    this._static(new THREE.Mesh(merge(gl), BASIC()));
  }
  // Embers rising around the camera (one Points), and the dark red sky.
  _sky() {
    const n = 260, sp = new Float32Array(n * 3);
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { sp[i * 3] = (r() - 0.5) * 60; sp[i * 3 + 1] = r() * 24; sp[i * 3 + 2] = (r() - 0.5) * 60; }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.embers = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffa040, size: 0.14, transparent: true, opacity: 0.9, depthWrite: false }));
    this.embers.frustumCulled = false;
    this.root.add(this.embers);
  }
  // The lava geysers (a mound, a column of lava that spurts; calmed: a dark crust that steams).
  _geysers() {
    this.geysers = this.stops.filter((x) => x.kind === 'geyser').map((st) => {
      const p = posAt(this.river, st.s + 7, new THREE.Vector3());
      const mound = new THREE.Mesh(model([[2.2, 0.5, 2.2, RED_D, 0, 0.1, 0], [1.4, 0.5, 1.4, RED, 0, 0.45, 0], [0.8, 0.12, 0.8, LY, 0, 0.72, 0]]), MAT({ roughness: 0.8 }));
      mound.position.copy(p).setY(p.y - 0.2);
      const col = new THREE.Mesh(merge([at(cylG(0.45, 0.75, 1, L, 8), 0, 0.5, 0), at(cylG(0.22, 0.4, 1, LY, 8), 0, 0.5, 0)]), BASIC());
      col.position.copy(p).setY(p.y + 0.5);
      this.root.add(mound, col);
      return { st, p, mound, col, calm: false, k: 0 };
    });
  }
  // The glowing stones on the banks (session 1).
  _stones() {
    this.stones = this.stops.filter((x) => x.kind === 'stone').map((st) => {
      const p = posAt(this.river, st.s, new THREE.Vector3()), d = dirAt(this.river, st.s), side = new THREE.Vector3(-d.z, 0, d.x);
      const q = p.clone().addScaledVector(side, 6.4 * STONE_SIDE[st.i]);
      q.y = this.groundAt(q.x, q.z);
      const m = new THREE.Mesh(glowStoneGeo(1.3), BASIC());
      m.position.copy(q); m.rotation.y = st.i;
      this.root.add(m);
      return { st, m, got: false };
    });
  }
  // The magma cubes bouncing on the banks (one InstancedMesh), and the one of the gag.
  _cubes() {
    const spots = [];
    for (let k = 0; k < 14; k++) {
      const s = this.river.len * (0.06 + k * 0.066), p = posAt(this.river, s, new THREE.Vector3()), d = dirAt(this.river, s), side = new THREE.Vector3(-d.z, 0, d.x);
      const q = p.clone().addScaledVector(side, (k % 2 ? 1 : -1) * (7 + (k % 3)));
      q.y = this.groundAt(q.x, q.z);
      spots.push({ q, ph: k * 0.7, sp: 2.6 + (k % 4) * 0.4, ry: k });
    }
    this.cubeSpots = spots;
    this.cubes = new THREE.InstancedMesh(magmaGeo(), MAT({ roughness: 0.6, emissive: 0x401006 }), spots.length);
    this.cubes.frustumCulled = false;
    this.root.add(this.cubes);
    this.gagCube = new THREE.Mesh(magmaGeo(), MAT({ roughness: 0.6, emissive: 0x401006 }));
    this.gagCube.visible = false;
    this.root.add(this.gagCube);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._sc = new THREE.Vector3(); this._e = new THREE.Euler();
  }
  _portals() {
    const pm = MAT({ roughness: 0.7 });
    // the arrival portal (behind the platform) and the portal home (beside the quay, or in the fortress)
    const mk = (x, z, ry) => { const g = new THREE.Group(); g.add(new THREE.Mesh(portalGeo(), pm)); const sw = swirlMesh(); sw.position.y = 2.2; g.add(sw); g.position.copy(this._w(x, z)); g.rotation.y = ry; this.root.add(g); return { g, sw }; };
    this.portalIn = mk(START.x, START.z + 3, 0);
    this.portalHome = this.part === 5 ? mk(HOME5.x, HOME5.z, 0.4) : this.part === 6 ? mk(HOME6.x, HOME6.z, -Math.PI / 2 - 0.3) : this.walks ? mk(0, HOME_Z, 0) : mk(PORTAL1.x, PORTAL1.z, -0.5);
    if (this.walks || this.part === 6) this.portalHome.sw.visible = false;
  }
  // Session 2: the three streams of lava across the path (lava, then obsidian).
  _streams() {
    const lm = new THREE.MeshBasicMaterial({ map: this.lavaTex });
    this.streams = STREAM_Z.map((z, i) => {
      const lava = new THREE.Mesh(this._ribbon([[16, z + 1], [6, z - 0.5], [-4, z + 0.6], [-16, z - 1]], 3.4, 0.22, 0xffffff, 0xffffff, 40), lm);
      const obs = new THREE.Mesh(this._ribbon([[16, z + 1], [6, z - 0.5], [-4, z + 0.6], [-16, z - 1]], 3.5, 0.24, OBS, 0x4a2a6a, 40).deleteAttribute('uv'), MAT({ roughness: 0.3, metalness: 0.2 }));
      obs.visible = false;
      // the little fall the stream comes from
      const f = this._w(16, z + 1);
      const fall = new THREE.Mesh(merge([box(2.2, 6, 0.6, L, f.x + 1, f.y + 2.5, f.z), box(1.1, 6, 0.65, LY, f.x + 1, f.y + 2.5, f.z)]), BASIC());
      this.root.add(lava, obs, fall);
      return { lava, obs, done: false, z };
    });
  }
  // The fortress: dark red brick walls, towers, the gate (two doors), the courtyard, the chest; or, in session 1,
  // the fortress seen from afar (the walls only, closed).
  _fortress(far = false) {
    const g = [], c = this._w(0, GATE_Z);
    const wall = (x0, x1, z0, z1, h) => { const w = Math.abs(x1 - x0) || 1.2, d = Math.abs(z1 - z0) || 1.2; for (let y = 0; y < h; y += 1) g.push(box(w, 1, d, y % 2 ? BRICK : BRICK_D, c.x + (x0 + x1) / 2, c.y + 0.5 + y, c.z + (z0 + z1) / 2)); };
    wall(-14, -2.2, 0, 0, 7); wall(2.2, 14, 0, 0, 7); wall(-2.2, 2.2, 0, 0, 0);
    g.push(box(4.6, 1.6, 1.4, BRICK_D, c.x, c.y + 6.4, c.z));
    // (J27, part 5: the lair's door in the west wall is open: a gap one walks through)
    if (this.part === 5 && !far) { wall(-14, -14, 0, -9.6, 6); wall(-14, -14, -14.4, -22, 6); g.push(box(1.2, 1.4, 4.8, BRICK_D, c.x - 14, c.y + 5.3, c.z - 12)); }
    else wall(-14, -14, 0, -22, 6);
    wall(14, 14, 0, -22, 6); wall(-14, 14, -22, -22, 6);
    for (const [x, z] of [[-14, 0], [14, 0], [-14, -22], [14, -22]]) { g.push(box(3.4, 10, 3.4, BRICK, c.x + x, c.y + 5, c.z + z), box(4, 0.8, 4, BRICK_D, c.x + x, c.y + 10.4, c.z + z)); for (const dx of [-1.4, 0, 1.4]) g.push(box(0.8, 0.9, 0.8, BRICK, c.x + x + dx, c.y + 11.2, c.z + z + 1.6)); }
    // battlements along the front, torches of lava
    for (let x = -13; x <= 13; x += 2) if (Math.abs(x) > 3) g.push(box(1, 0.9, 1.4, BRICK, c.x + x, c.y + 7.4, c.z));
    this._static(new THREE.Mesh(merge(g), MAT({ roughness: 0.9 })));
    this._static(new THREE.Mesh(merge([box(0.5, 0.5, 0.5, LY, c.x - 3, c.y + 4, c.z + 0.8), box(0.5, 0.5, 0.5, LY, c.x + 3, c.y + 4, c.z + 0.8), box(0.3, 1.2, 0.3, 0x2a2a2e, c.x - 3, c.y + 3.3, c.z + 0.8), box(0.3, 1.2, 0.3, 0x2a2a2e, c.x + 3, c.y + 3.3, c.z + 0.8)]), BASIC()));
    // the gate: two doors on hinges
    const dm = MAT({ roughness: 0.8 });
    this.doors = [-1, 1].map((sg) => {
      const pivot = new THREE.Group(); pivot.position.set(c.x + sg * 2.2, c.y, c.z + 0.1);
      const d = new THREE.Mesh(model([[2.2, 5, 0.3, 0x3a2414, -sg * 1.1, 2.5, 0], [2.2, 0.2, 0.36, 0x2a2a2e, -sg * 1.1, 1.2, 0], [2.2, 0.2, 0.36, 0x2a2a2e, -sg * 1.1, 3.8, 0], [0.2, 0.2, 0.4, 0xffd34a, -sg * 1.9, 2.5, 0.05]]), dm);
      pivot.add(d); this.root.add(pivot); pivot.userData.sg = sg;
      return pivot;
    });
    this.gateOpen = 0; this.gateGoal = 0;
    if (far) return;
    // the chest on its steps, in the courtyard
    const ch = this._w(0, CHEST_Z);
    this._static(new THREE.Mesh(merge([box(3, 0.3, 2.4, BRICK_D, ch.x, ch.y + 0.15, ch.z), box(2.2, 0.3, 1.8, BRICK, ch.x, ch.y + 0.45, ch.z)]), MAT({ roughness: 0.9 })));
    this.chest = new THREE.Mesh(model([[1.2, 0.7, 0.8, 0x7a4a22, 0, 0.35, 0], [1.24, 0.1, 0.84, 0xffd34a, 0, 0.12, 0], [1.24, 0.1, 0.84, 0xffd34a, 0, 0.62, 0], [0.16, 0.2, 0.06, 0xffd34a, 0, 0.5, 0.42]]), MAT({ roughness: 0.6 }));
    this.chest.position.copy(ch).setY(ch.y + 0.6);
    this.lidPivot = new THREE.Group(); this.lidPivot.position.copy(ch).add(new THREE.Vector3(0, 1.3, -0.4));
    this.lidPivot.add(new THREE.Mesh(model([[1.24, 0.3, 0.84, 0x8a5a2a, 0, 0.15, 0.4], [1.28, 0.08, 0.88, 0xffd34a, 0, 0.3, 0.4]]), MAT({ roughness: 0.6 })));
    this.root.add(this.chest, this.lidPivot);
    this.lantern = buildGlowLamp(); this.lantern.position.copy(ch).setY(ch.y + 0.8); this.lantern.scale.setScalar(0.01); this.lantern.visible = false;
    this.root.add(this.lantern);
  }


  // ===== J26: the market of the Groins d'or (part 3) =====
  _groin(x, z, ry, vest) {
    const G = new Groin(this.groinMat ??= MAT({ roughness: 0.7 }), vest);
    G.y0 = this.groundAt(x, z); G.ry0 = ry;
    G.g.position.set(x, G.y0, z); G.g.rotation.y = ry;
    this.root.add(G.g);
    return G;
  }
  _stallAt(s, sgn, vest) {
    const p = posAt(this.river, s, new THREE.Vector3()), d = dirAt(this.river, s), side = new THREE.Vector3(-d.z, 0, d.x);
    const face = Math.atan2(-side.x * sgn, -side.z * sgn); // (facing the river)
    const q = p.clone().addScaledVector(side, 8.2 * sgn); q.y = this.groundAt(q.x, q.z);
    const stall = new THREE.Mesh(this.stallG ??= stallGeo(), this.stallMat ??= MAT({ roughness: 0.8 }));
    stall.position.copy(q); stall.rotation.y = face; this.root.add(stall);
    const gp = p.clone().addScaledVector(side, 6.4 * sgn);
    const groin = this._groin(gp.x, gp.z, face, vest);
    return { s, sgn, p, side, d, stall, groin, q };
  }
  _market() {
    const VESTS = [0x6a3a9a, 0x2a7a5a, 0x3a5ab8, 0xb83a5a, 0x6a3a9a, 0x2a7a5a, 0x3a5ab8];
    this.stalls = this.stops.filter((x) => x.kind === 'trade').map((st, i) => ({ ...this._stallAt(st.s, i % 2 ? -1 : 1, VESTS[i]), st, item: TRADES[i], given: false }));
    this.coin = new THREE.Mesh(coinGeo(1.4), MAT({ roughness: 0.3, metalness: 0.6, emissive: 0x403000 }));
    this.coin.visible = false; this.root.add(this.coin);
    this.flyItem = new THREE.Mesh(itemGeo('shoe'), MAT({ roughness: 0.5 }));
    this.flyItem.visible = false; this.root.add(this.flyItem);
  }
  // A trade: the hero throws a gold coin; the Groin stares (the first one bites it: "Croc! Ouch!"), dances, then throws
  // back something odd, which lands in the raft's basket.
  _actTrade(a, dt, once) {
    const o = a.o, G = o.groin, head = G.g.position.clone().setY(G.y0 + 1.5);
    if (a.k < 0.8) { const u = a.k / 0.8; this.coin.position.lerpVectors(a.from, head, u); this.coin.position.y += Math.sin(u * Math.PI) * 2.2; this.coin.rotation.y = u * 14; }
    else once('catch', () => { this.coin.visible = false; G.play(o.st.i === 0 ? 'bite' : 'wow'); this.s.particleBurst(head, '#ffd34a', 16); this.onCatch?.(o); });
    if (a.k > 3.4) {
      once('throw', () => { this.flyItem.geometry.dispose(); this.flyItem.geometry = itemGeo(o.item); this.flyItem.visible = true; this.onThrow?.(o); });
      const u = Math.min(1, (a.k - 3.4) / 1.1), to = this.basket.getWorldPosition(new THREE.Vector3());
      this.flyItem.position.lerpVectors(head, to, u); this.flyItem.position.y += Math.sin(u * Math.PI) * 2.6; this.flyItem.rotation.set(u * 5, u * 8, 0);
      if (u >= 1) once('land', () => {
        this.flyItem.visible = false; o.given = true;
        const n = this.basket.children.length, m = new THREE.Mesh(itemGeo(o.item), this.flyItem.material);
        m.scale.setScalar(0.55); m.position.set((n % 3 - 1) * 0.24, 0.02 + Math.floor(n / 3) * 0.18, (n % 2) * 0.14 - 0.07); m.rotation.y = n * 1.3;
        this.basket.add(m);
        this.s.particleBurst(to, '#ffe27a', 14);
        this.onItem?.(o);
      });
    }
  }
  // Cocotte (J26): on a pile of gold — beside the 4th stall of the market, or by Lingot in the courtyard.
  _hen26() {
    let q, ry;
    if (this.part === 3) { const o = this.stalls[HEN3]; q = o.q.clone().addScaledVector(o.d, 2.6); ry = o.stall.rotation.y; }
    else { q = this._w(-9.5, -144.5); ry = Math.PI / 2; }
    q.y = this.groundAt(q.x, q.z);
    const pile = new THREE.Mesh(goldPileGeo(), MAT({ roughness: 0.35, metalness: 0.5 }));
    pile.position.copy(q); pile.rotation.y = ry; this.root.add(pile);
    this.hen = buildCocotte();
    this.hen.position.copy(q).setY(q.y + 0.85); this.hen.rotation.y = ry;
    this.root.add(this.hen);
    this.henObj = this.s._addInteractable({ kind: 'lavahen', world: 'lava', worldPos: this.hen.position.clone(), iconY: 1.4, reach: 13, hitRadius: 1.1 });
    this.objs.push(this.henObj);
    this.s.setSpotMaterial(this.henObj, 'talk', '🐔 Cocotte');
  }
  // ===== J26: the fortress's courtyard (part 4): the water stall, six Flammèches, Lingot and the dragon's lair =====
  _court() {
    // The streams were turned into obsidian (J25), the gate is open, the chest was emptied.
    for (const st of this.streams) { st.lava.visible = false; st.obs.visible = true; st.done = true; }
    this.gateGoal = 1; this.gateOpen = 1;
    for (const m of [this.chest, this.lidPivot, this.lantern]) if (m) m.visible = false;
    if (this.part === 4) this._waterStall();
    // Lingot waits in the courtyard, by the lair's door.
    this.lingot = this.part === 5 ? this._groin(-10.6, -137.4, Math.PI + 0.6) : this._groin(-10.4, -139.6, Math.PI / 2 + 0.5);
    // The lair: a dark door in the west wall, two sleepy glowing eyes in the dark, and a rocky hill behind.
    const c = this._w(LAIR.x, LAIR.z, 0);
    this.lairDoor = c.clone();
    const rim = [];
    for (let y = 0; y < 5; y++) rim.push(box(1.0, 1, 1.3, y % 2 ? BAS : BAS_L, c.x + 0.1, c.y + 0.5 + y, c.z - 2.6), box(1.0, 1, 1.3, y % 2 ? BAS_L : BAS, c.x + 0.1, c.y + 0.5 + y, c.z + 2.6));
    for (let k = -2; k <= 2; k++) rim.push(box(1.0, 1, 1.3, k % 2 ? BAS : BAS_L, c.x + 0.1, c.y + 5.2, c.z + k * 1.05));
    if (this.part === 4) { rim.push(box(0.3, 4.7, 4.0, 0x0a0606, c.x - 0.05, c.y + 2.35, c.z)); rim.push(at(coneG(14, 20, 0x3a1410, 9), c.x - 16, c.y + 9, c.z)); }
    this._static(new THREE.Mesh(merge(rim), MAT({ roughness: 0.9 })));
    if (this.part !== 4) return;
    this.lairEyes = new THREE.Mesh(model([[0.5, 0.26, 0.06, 0xffa01a, -0.55, 0, 0], [0.5, 0.26, 0.06, 0xffa01a, 0.55, 0, 0], [0.12, 0.24, 0.07, 0x2a0a04, -0.55, 0, 0.01], [0.12, 0.24, 0.07, 0x2a0a04, 0.55, 0, 0.01]]), BASIC());
    this.lairEyes.position.set(c.x + 0.15, c.y + 2.6, c.z); this.lairEyes.rotation.y = Math.PI / 2;
    this.root.add(this.lairEyes);
    // Six Flammèches circling the courtyard (each comes in front of the hero at its stop).
    const fg = flameGeo(), sg = smokeGeo(), fm = BASIC(), sm = MAT({ roughness: 1 });
    this.flames = Array.from({ length: FLAMES4 }, (_, i) => {
      const mesh = new THREE.Mesh(fg, fm), smoke = new THREE.Mesh(sg, sm);
      smoke.visible = false;
      this.root.add(mesh, smoke);
      // where its sulky cloud goes to sit: on top of the walls, in a row
      const perch = this._w(i < 3 ? -14 : 14, GATE_Z - 5 - (i % 3) * 5, 0); perch.y = this.groundAt(perch.x, perch.z) + 7.6;
      return { i, mesh, smoke, pos: new THREE.Vector3(), out: false, ph: (i / FLAMES4) * Math.PI * 2, sk: 0, perch, sneeze: 2 + i * 1.3 };
    });
    this._flamesStep(0);
  }
  // The water stall, at the start of the river: a Groin with a barrel of fresh water (J26 part 4, J27 part 6).
  _waterStall() {
    const st = this.stops.find((x) => x.kind === 'bucket');
    this.bucketStall = this._stallAt(st.s, 1, 0x3a5ab8);
    const bq = this.bucketStall.q.clone().addScaledVector(this.bucketStall.d, -1.8);
    this._static(Object.assign(new THREE.Mesh(merge([at(cylG(0.6, 0.6, 1.2, 0x7a4a22, 10), bq.x, bq.y + 0.6, bq.z), at(cylG(0.62, 0.62, 0.1, 0x3a3a3e, 10), bq.x, bq.y + 0.3, bq.z), at(cylG(0.62, 0.62, 0.1, 0x3a3a3e, 10), bq.x, bq.y + 0.95, bq.z), at(cylG(0.52, 0.52, 0.04, 0x3a9ae8, 10), bq.x, bq.y + 1.2, bq.z)]), MAT({ roughness: 0.7 }))));
    this.bucket = new THREE.Mesh(itemGeo('bucket'), MAT({ roughness: 0.5, metalness: 0.3 }));
    this.bucket.visible = false; this.root.add(this.bucket);
    this.hasBucket = false;
  }
  _flamesStep(dt) {
    const r = this.ride, cur = r && (r.stage === 'stop' || r.stage === 'act') && this.curStop?.kind === 'flame' ? this.curStop.i : -1;
    const c = this._w(COURT.x, COURT.z, 0);
    for (const f of this.flames) {
      if (f.out) {
        // the sulky cloud floats up to its perch on the wall, and sneezes now and then
        f.sk += dt;
        f.smoke.position.lerp(f.perch, Math.min(1, dt * 1.2));
        f.smoke.rotation.y = Math.sin(this.t + f.i) * 0.3;
        f.sneeze -= dt;
        if (f.sneeze <= 0) { f.sneeze = 5 + ((f.i * 7) % 5); this.s.particleBurst(f.smoke.position.clone(), '#ffa040', 8); this.onSmokeSneeze?.(f); }
        continue;
      }
      if (f.i === cur && this.pose) {
        const { p, d } = this.pose, goal = p.clone().addScaledVector(d, 3.2).add(new THREE.Vector3(0, 1.7 + Math.sin(this.t * 3) * 0.12, 0));
        f.pos.lerp(goal, Math.min(1, dt * 3 + (dt === 0 ? 1 : 0)));
        f.mesh.lookAt(p.x, f.pos.y, p.z);
      } else {
        const a = f.ph + this.t * 0.6;
        f.pos.set(c.x + Math.cos(a) * 6.5, c.y + 3.2 + Math.sin(this.t * 2 + f.i) * 0.5, c.z + Math.sin(a) * 6.5);
        f.mesh.rotation.set(0, -a, 0);
      }
      f.mesh.position.copy(f.pos);
      const sq = 1 + Math.sin(this.t * 9 + f.i) * 0.06; f.mesh.scale.set(sq, 2 - sq, sq);
    }
  }


  // ===== J27: the Lava Dragon (part 5: the scales of courage, the crater, phase 1; part 6: the island in the lava lake) =====
  _lair() {
    const g = [], gl = [];
    let seed = 27;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.dragon = new LavaDragon();
    this.dragon.g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    this.root.add(this.dragon.g);
    if (this.part === 5) {
      // The crater behind the lair's door: a ring of basalt rocks round the dragon, open towards the door (east).
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        if (Math.cos(a) > 0.9) continue;
        const R = 12.5 + r() * 1.5, x = LAIRC.x + Math.cos(a) * R, z = LAIRC.z + Math.sin(a) * R, b = this._w(x, z), h = 4.5 + r() * 5;
        g.push(box(3.4 + r() * 1.5, h, 3 + r(), k % 2 ? BAS : BAS_L, b.x, b.y + h / 2 - 0.3, b.z, 0, -a + r() * 0.4));
        if (k % 3 === 0) gl.push(box(0.5, 0.5, 0.5, GLOW, b.x, b.y + h * 0.6, b.z));
      }
      // the passage between the door and the crater
      for (let x = -15.5; x >= -24; x -= 2.8) for (const sz of [-1, 1]) { const b = this._w(x, LAIRC.z + sz * 3.6), h = 5 + r() * 2; g.push(box(2.8, h, 1.6, sz > 0 ? BAS : BAS_L, b.x, b.y + h / 2, b.z)); }
      // the dragon's bed: a glowing pool of lava under him, old bones and a few gold coins round it
      const d = this._w(LAIRC.x, LAIRC.z);
      gl.push(at(cylG(4.4, 4.4, 0.1, L, 14), d.x, d.y + 0.05, d.z), at(cylG(3.2, 3.2, 0.12, LY, 14), d.x, d.y + 0.06, d.z));
      for (let k = 0; k < 9; k++) { const a = r() * 6.28, R = 5 + r() * 4, b = this._w(LAIRC.x + Math.cos(a) * R, LAIRC.z + Math.sin(a) * R); g.push(box(k % 3 ? 0.9 : 0.3, 0.14, k % 3 ? 0.18 : 0.3, k % 3 ? 0xf0e8d8 : 0xffc83a, b.x, b.y + 0.07, b.z, 0, r() * 3)); }
      this.dragon.g.position.copy(d).setY(d.y + 0.1);
      this.dragon.g.rotation.y = Math.PI / 2;
      this.dragon.play('sleep');
      this._scales();
      this.soot = new THREE.Mesh(smokeGeo(), MAT({ roughness: 1 }));
      this.soot.scale.setScalar(0.42); this.soot.visible = false; this.root.add(this.soot);
    } else {
      // Part 6: the island in the lava lake, and the deep lair behind it (a dark cave in a big rock).
      const c = this._w(ISLAND.x, ISLAND.z, 0.05);
      g.push(at(cylG(5.6, 6.6, 1.4, BAS, 12), c.x, c.y + 0.3, c.z), at(cylG(4.7, 5.5, 0.3, BAS_L, 12), c.x, c.y + 1.1, c.z));
      const A = this._w(ISLAND.x - 9, ISLAND.z - 8, 0), ry = Math.atan2(9, 8), fx = Math.sin(ry), fz = Math.cos(ry);
      g.push(box(16, 13, 6, BAS, A.x, A.y + 5, A.z, 0, ry), box(12, 4, 7, BAS_L, A.x, A.y + 12.5, A.z, 0, ry), at(coneG(9, 10, 0x3a1410, 9), A.x - fx * 4, A.y + 17, A.z - fz * 4));
      g.push(box(6, 7.5, 0.4, 0x0a0606, A.x + fx * 3.05, A.y + 3.75, A.z + fz * 3.05, 0, ry));
      gl.push(box(1.6, 12, 0.5, L, A.x + fx * 3.1 + fz * 6, A.y + 6, A.z + fz * 3.1 - fx * 6, 0, ry), box(0.8, 12, 0.55, LY, A.x + fx * 3.1 + fz * 6, A.y + 6, A.z + fz * 3.1 - fx * 6, 0, ry));
      for (let k = 0; k < 6; k++) { const a = r() * 6.28; gl.push(box(0.4, 0.4, 0.4, GLOW, c.x + Math.cos(a) * 4.2, c.y + 1.4, c.z + Math.sin(a) * 4.2)); }
      const end = this.river.pts[this.river.pts.length - 1];
      this.dragonHome = c.clone().setY(c.y + 1.25);
      this.dragonRy = Math.atan2(end.x - c.x, end.z - c.z);
      this.dragon.g.position.copy(this.dragonHome);
      this.dragon.g.rotation.y = this.dragonRy;
      this.dragon.g.visible = false; // (he arrives flying over the raft)
      this.dragon.play('awake');
      this.flyS = this.river.len * 0.45;
      this._waterStall();
      // the sore tooth and the egg fly onto the raft at the end
      this.flyEgg = new THREE.Mesh(eggGeo(1.6), MAT({ roughness: 0.5, emissive: 0x401006 }));
      this.flyEgg.visible = false; this.root.add(this.flyEgg);
    }
    if (g.length) this._static(new THREE.Mesh(merge(g), MAT({ roughness: 0.85, flatShading: true })));
    if (gl.length) this._static(new THREE.Mesh(merge(gl), BASIC()));
  }
  // The three scales of courage on the banks: on a rock, on top of a giant mushroom, on a bouncing magma cube.
  _scales() {
    const sm = BASIC(), hold = [];
    this.orbit = [];
    this.scales = this.stops.filter((x) => x.kind === 'scale').map((st) => {
      const p = posAt(this.river, st.s, new THREE.Vector3()), d = dirAt(this.river, st.s), side = new THREE.Vector3(-d.z, 0, d.x);
      const q = p.clone().addScaledVector(side, 6.6 * SCALE_SIDE[st.i]);
      q.y = this.groundAt(q.x, q.z);
      let top = 0.9, cube = null;
      if (st.i === 0) hold.push(box(1.6, 0.9, 1.4, 0x4a3a34, q.x, q.y + 0.45, q.z, 0, 0.4));
      else if (st.i === 1) { top = 4.2; hold.push(at(cylG(0.45, 0.6, 3.8, 0xe8dcc8, 7), q.x, q.y + 1.9, q.z), at(sphG(1.7, 0xc8281a, 9, 5), q.x, q.y + 3.6, q.z)); for (let k = 0; k < 4; k++) { const a = k * 1.6; hold.push(box(0.4, 0.2, 0.4, 0xffffff, q.x + Math.cos(a) * 1.1, q.y + 4.4, q.z + Math.sin(a) * 1.1)); } }
      else { cube = new THREE.Mesh(this.cubes.geometry, this.cubes.material); cube.scale.setScalar(1.6); cube.position.copy(q); this.root.add(cube); top = 0.85; }
      const m = new THREE.Mesh(scaleGeo(1.5), sm);
      m.position.copy(q).setY(q.y + top);
      this.root.add(m);
      return { st, m, q, top, cube, got: false };
    });
    if (hold.length) this._static(new THREE.Mesh(merge(hold), MAT({ roughness: 0.85 })));
    this.flyScale = new THREE.Mesh(scaleGeo(1.2), sm); this.flyScale.visible = false; this.root.add(this.flyScale);
  }
  // Cocotte (J27): behind the sleeping dragon, on a rock.
  _hen27() {
    if (this.part !== 5) return;
    const q = this._w(HEN5.x, HEN5.z);
    const rock = new THREE.Mesh(model([[1.3, 0.7, 1.2, 0x4a3a34, 0, 0.35, 0], [1.0, 0.2, 0.9, 0x5a4a40, 0, 0.76, 0]]), MAT({ roughness: 0.9 }));
    rock.position.copy(q); this.root.add(rock);
    this.hen = buildCocotte();
    this.hen.position.copy(q).setY(q.y + 0.85); this.hen.rotation.y = Math.PI / 2;
    this.root.add(this.hen);
    this.henObj = this.s._addInteractable({ kind: 'lavahen', world: 'lava', worldPos: this.hen.position.clone(), iconY: 1.4, reach: 18, hitRadius: 1.1 });
    this.objs.push(this.henObj);
    this.s.setSpotMaterial(this.henObj, 'talk', '🐔 Cocotte');
  }
  // Part 6: the dragon flies over the raft and lands on his island.
  _flyIn() {
    const D = this.dragon, from = this._w(-55, -60, 26);
    D.g.visible = true; D.g.position.copy(from);
    D.flyTo(this.dragonHome, 6.5, 5, () => { D.g.rotation.y = this.dragonRy; D.play('awake'); this.onLand?.(); });
  }
  // A big ATCHOUM: a cloud of smoke out of the dragon's nostrils (and sparks).
  _atchoum() {
    const n = this.dragon.nosePos(), hero = this.s.player.position;
    for (let i = 0; i < 9; i++) this.s.particleBurst(n.clone().lerp(hero, i / 12).setY(n.y + (hero.y + 1.5 - n.y) * (i / 12) + (i % 3) * 0.4), i % 4 === 3 ? '#ffa040' : i % 2 ? '#6e6a66' : '#9a9692', 26);
    this.onAtchoum?.();
  }
  _actDragon(a, dt, once) {
    const st = a.st, D = this.dragon, hero = this.s.player.position;
    if (st.kind === 'scale') {
      const u = Math.min(1, a.k / 1.2), to = hero.clone().setY(hero.y + 1.3);
      a.o.m.visible = false; this.flyScale.visible = true;
      this.flyScale.position.lerpVectors(a.from, to, u); this.flyScale.position.y += Math.sin(u * Math.PI) * 2.6; this.flyScale.rotation.set(0, u * 12, 0);
      if (u >= 1) once('land', () => {
        this.flyScale.visible = false; a.o.got = true;
        const m = new THREE.Mesh(this.flyScale.geometry, this.flyScale.material); m.scale.setScalar(0.5); this.root.add(m); this.orbit.push(m);
        this.s.particleBurst(to, '#ffd34a', 18);
        this.onScale?.(a.o);
      });
    } else if (st.kind === 'tiptoe') {
      once('step', () => this.onTiptoe?.(st));
      if (st.i === 1 && a.k > 1.0) once('crunch', () => { D.play('peek'); this.onCrunch?.(); });
    } else if (st.kind === 'wake') {
      once('wake', () => { D.play('wake'); this.onWoke?.(); });
      if (a.k > 2.0) once('ah', () => D.play('sneeze'));
      if (a.k > 3.1) once('atchoum', () => { this._atchoum(); this.soot.visible = true; });
      if (a.k > 3.1 && a.k < 4.2 && Math.random() < dt * 20) this.s.particleBurst(D.nosePos().lerp(hero, Math.random() * 0.8), Math.random() < 0.5 ? '#7a7672' : '#9a9692', 6);
      if (a.k > 5.4) once('fly', () => { D.flyTo(this._w(LAIRC.x - 40, LAIRC.z + 30, 30), 3.2, 6, () => { D.g.visible = false; }); this.onFlee?.(); });
    } else if (st.kind === 'hit2' || st.kind === 'hit3') {
      const head = D.headPos(), water = st.kind === 'hit2';
      if (a.k < 1.0 && Math.random() < dt * 36) this.s.particleBurst(hero.clone().setY(hero.y + 1.3).lerp(head, Math.min(1, a.k / 0.9)), water ? (Math.random() < 0.5 ? '#7ad8ff' : '#ffffff') : (Math.random() < 0.5 ? '#ffe27a' : '#c08aff'), 3);
      if (a.k > 1.0) once('hit', () => { D.play('hit'); this.s.particleBurst(head, water ? '#ffffff' : '#ffe27a', 24); this.onHit?.(a); });
      if (a.last && a.k > 1.9) once('ah', () => D.play('sneeze'));
      if (a.last && a.k > 3.0) once('atchoum', () => this._atchoum());
      if (a.final && a.k > 4.6) once('sit', () => { D.play('sit'); this.onWin?.(); });
      if (a.final && a.k > 4.6 && Math.random() < dt * 5) this.s.particleBurst(head.clone().setY(head.y + 1.6), '#ffe27a', 4);
    } else if (st.kind === 'tooth') {
      if (a.k > 0.7) once('plop', () => { const p = D.tooth.getWorldPosition(new THREE.Vector3()); D.tooth.visible = false; this.flyTooth = new THREE.Mesh(D.tooth.geometry, D.tooth.material); this.flyTooth.scale.setScalar(2.2); this.flyTooth.position.copy(p); this.root.add(this.flyTooth); a.tp = p; this.onPlop?.(); });
      if (this.flyTooth && a.k > 0.7 && a.k < 2.0) { const u = Math.min(1, (a.k - 0.7) / 1.2), to = this.basket.getWorldPosition(new THREE.Vector3()); this.flyTooth.position.lerpVectors(a.tp, to, u); this.flyTooth.position.y += Math.sin(u * Math.PI) * 4; this.flyTooth.rotation.set(u * 9, u * 5, 0); }
      if (a.k > 2.0) once('happy', () => { if (this.flyTooth) { this.flyTooth.scale.setScalar(1.2); this.flyTooth.position.copy(this.basket.getWorldPosition(new THREE.Vector3())).setY(this.basket.getWorldPosition(new THREE.Vector3()).y + 0.1); } D.play('happy'); this.onToothDone?.(); });
      if (a.k > 3.6) {
        once('egg', () => { this.flyEgg.visible = true; this.onEggFly?.(); });
        const u = Math.min(1, (a.k - 3.6) / 1.6), from = D.g.position.clone().setY(D.g.position.y + 1.5), to = this.basket.getWorldPosition(new THREE.Vector3());
        this.flyEgg.position.lerpVectors(from, to, u); this.flyEgg.position.y += Math.sin(u * Math.PI) * 5; this.flyEgg.rotation.set(0, u * 8, Math.sin(u * 20) * 0.3);
        if (u >= 1) once('eggin', () => { this.s.particleBurst(to, '#ffd34a', 24); this.flyEgg.position.copy(to).setY(to.y + 0.05); this.onEgg?.(); });
      }
    }
  }
  _updateDragon(dt) {
    const D = this.dragon;
    if (!D) return;
    D.update(dt * this.fast);
    // he snores (smoke rings out of his nostrils) while asleep
    if (D.mode === 'sleep' || D.mode === 'peek') {
      this.snoreT = (this.snoreT ?? 1) - dt;
      if (this.snoreT <= 0) { this.snoreT = 3.2; for (let i = 0; i < 2; i++) this.s.particleBurst(D.nosePos().setY(D.nosePos().y + 0.3), i ? '#8a8682' : '#5a5652', 6); this.onSnoreTick?.(); }
    }
    if (D.mode === 'awake' && Math.random() < dt * 1.5) this.s.particleBurst(D.nosePos(), '#8a8682', 3);
    // the scales: the third one bounces on its magma cube; the scales found circle round the hero
    if (this.scales) for (const o of this.scales) {
      if (o.cube) { const u = (this.t * 1.3) % 1, y = Math.sin(u * Math.PI) * 1.4; o.cube.position.y = o.q.y + y; o.cube.rotation.y = this.t; if (!o.got) o.m.position.set(o.q.x, o.q.y + y + o.top + 0.3 + Math.abs(Math.sin(this.t * 4)) * 0.4, o.q.z); }
      if (!o.got) o.m.rotation.y = this.t * 1.5;
    }
    if (this.orbit?.length && this.pose) this.orbit.forEach((m, i) => { const a = this.t * 2.2 + (i / 3) * Math.PI * 2, p = this.pose.p; m.position.set(p.x + Math.cos(a) * 0.85, p.y + 1.15 + Math.sin(this.t * 3 + i) * 0.12, p.z + Math.sin(a) * 0.85); m.rotation.y = -a; });
    if (this.soot?.visible && this.pose) { const p = this.pose.p; this.soot.position.set(p.x, p.y + 2.25 + Math.sin(this.t * 3) * 0.05, p.z); this.soot.rotation.y = this.t * 0.4; }
  }

  // ===== The ride =====
  spawn() {
    const s = this.s;
    s.interiorFactor = 0; s.activeHouse = null;
    this.ride = { stage: 'intro', on: 'river', s: 0, v: 0, t: 0, stop: 0, said: {}, act: null, gag: null };
    this._pose();
    this.snapCamera();
  }
  get curStop() { return this.stops[this.ride?.stop] ?? null; }
  rideStep(dt) {
    const r = this.ride;
    if (!r) return;
    this.s.autoWalk = null;
    if (dt <= 0) { this._pose(); return; }
    const f = this.fast;
    r.t += dt * f;
    if (r.stage === 'intro') {
      if (r.t > 2.2) { r.stage = 'go'; r.t = 0; this.onGo?.(); }
    } else if (r.stage === 'go') {
      const next = this.curStop, path = r.on === 'river' ? this.river : this.walk, sp = r.on === 'river' ? SPEED : WALK;
      const target = next && next.on === r.on ? next.s : path.len;
      const slow = r.gag && r.gag.k < 4.5 ? 0.35 : this.part === 5 && r.on === 'walk' && r.stop > SCALES ? 0.45 : 1;
      const brake = Math.min(1, Math.max(0.14, (target - r.s) / (r.on === 'river' ? 10 : 3)));
      const vt = sp * brake * slow;
      r.v += (vt - r.v) * Math.min(1, dt * 2.5);
      const s0 = r.s;
      r.s = Math.min(target, r.s + r.v * dt * f);
      if (r.on === 'river' && this.gagS > 0 && !r.said.gag && s0 < this.gagS && r.s >= this.gagS) { r.said.gag = true; r.gag = { k: 0, step: -1 }; }
      if (r.on === 'river' && this.fortS > 0 && !r.said.fort && r.s >= this.fortS) { r.said.fort = true; this.onFortress?.(); }
      if (r.on === 'river' && this.flyS > 0 && !r.said.fly && r.s >= this.flyS) { r.said.fly = true; this._flyIn(); this.onFlyOver?.(); }
      if (this.part === 5 && r.on === 'walk' && !r.said.court && this.walk.pts[0] && r.s >= this.stops[SCALES].s - 9) { r.said.court = true; this.lingot?.play('point'); this.onCourt?.(); }
      if (r.s >= target - 0.05) {
        r.s = target; r.v = 0;
        if (next && next.on === r.on) { r.stage = 'stop'; r.t = 0; this.onStop?.(r.stop, next); }
        else if (r.on === 'river') { r.stage = 'dock'; r.t = 0; this.onDock?.(); }
        else { r.stage = 'end'; r.t = 0; }
      }
    } else if (r.stage === 'act') {
      const a = r.act;
      a.k += dt * f;
      this._act(a, dt * f);
      if (a.k >= a.dur) { r.act = null; r.stop++; r.stage = 'go'; r.t = 0; this.onActDone?.(a); }
    } else if (r.stage === 'dock') {
      if (r.t > 1.6 && !r.said.dock) {
        r.said.dock = true;
        if (this.walks) { r.on = 'walk'; r.s = 0; r.stage = 'go'; this.onWalk?.(); }
        else { r.stage = 'end'; this.onEnd?.(); }
      }
    }
    if (r.gag) this._gag(r.gag, dt * f);
    this._pose();
  }
  // After the word at a stop: what happens there (the geyser calms, the stone flies onto the raft, the lava turns
  // into obsidian, the gate opens, the chest opens, the portal lights up).
  doStop(k) {
    const r = this.ride, st = this.stops[k];
    if (!r || r.stage !== 'stop' || r.stop !== k) return;
    const a = { k: 0, st, dur: 2.2, fired: {} };
    if (st.kind === 'geyser') { a.g = this.geysers.find((x) => x.st === st); a.dur = 2.6; }
    if (st.kind === 'stone') { a.o = this.stones.find((x) => x.st === st); a.from = a.o.m.position.clone(); this.flyStone.visible = true; a.dur = 1.8; }
    if (st.kind === 'stream') { a.o = this.streams[st.i]; a.dur = 3.2; }
    if (st.kind === 'gate') { this.gateGoal = 1; a.dur = 2.8; }
    if (st.kind === 'chest') a.dur = 6.4;
    if (st.kind === 'portal') { this.portalHome.sw.visible = true; this.portalHome.sw.scale.setScalar(0.01); a.dur = 3.0; }
    if (st.kind === 'trade') { a.o = this.stalls[st.i]; a.dur = 5.2; a.from = this.s.player.position.clone().setY(this.s.player.position.y + 1.3); this.coin.visible = true; }
    if (st.kind === 'bucket') { a.o = this.bucketStall; a.dur = 3.4; a.from = a.o.groin.g.position.clone().setY(a.o.groin.g.position.y + 1.2); }
    if (st.kind === 'flame') { a.o = this.flames[st.i]; a.dur = 3.0; }
    if (st.kind === 'lair') { a.dur = 5.2; }
    if (st.kind === 'scale') { a.o = this.scales[st.i]; a.from = a.o.m.position.clone(); a.dur = 1.8; }
    if (st.kind === 'tiptoe') a.dur = st.i === 1 ? 4.6 : 2.0;
    if (st.kind === 'wake') a.dur = 11.0;
    if (st.kind === 'hit2' || st.kind === 'hit3') { const n = st.kind === 'hit2' ? HITS2 : HITS3; a.last = st.i === n - 1; a.final = a.last && st.kind === 'hit3'; a.dur = a.final ? 7.0 : a.last ? 5.0 : 2.2; }
    if (st.kind === 'tooth') a.dur = 9.5;
    r.act = a; r.stage = 'act';
  }
  _act(a, dt) {
    const st = a.st, once = (key, fn) => { if (!a.fired[key]) { a.fired[key] = true; fn(); } };
    if (st.kind === 'geyser') {
      once('calm', () => { a.g.calm = true; a.g.mound.material.color.setHex(0x6a6060); this.onCalm?.(a.g); });
      if (Math.random() < dt * 8) this.s.particleBurst(a.g.p.clone().setY(a.g.p.y + 0.8), Math.random() < 0.5 ? '#ffffff' : '#d0c8c8', 3);
    } else if (st.kind === 'stone') {
      const u = Math.min(1, a.k / 1.2), to = this.basket.getWorldPosition(new THREE.Vector3());
      this.flyStone.position.lerpVectors(a.from, to, u);
      this.flyStone.position.y += Math.sin(u * Math.PI) * 3;
      this.flyStone.rotation.set(u * 6, u * 9, 0);
      a.o.m.visible = false;
      if (u >= 1) once('land', () => {
        this.flyStone.visible = false; a.o.got = true;
        const n = this.basket.children.length;
        const m = new THREE.Mesh(glowStoneGeo(0.36), BASIC()); m.position.set((n % 3 - 1) * 0.2, 0.02 + Math.floor(n / 3) * 0.16, (n % 2) * 0.12 - 0.06); m.rotation.y = n;
        this.basket.add(m);
        this.s.particleBurst(to, '#ffe27a', 16);
        this.onStone?.(a.o);
      });
    } else if (st.kind === 'stream') {
      const hero = this.s.player.position;
      if (a.k < 1.2 && Math.random() < dt * 30) this.s.particleBurst(hero.clone().lerp(this._w(0, a.o.z, 0.4), Math.min(1, a.k / 1.0)).setY(hero.y + 1.2 + Math.sin(Math.min(1, a.k) * Math.PI) * 1.4 - a.k), Math.random() < 0.5 ? '#7ad8ff' : '#ffffff', 2);
      if (a.k > 1.1) once('obs', () => { a.o.lava.visible = false; a.o.obs.visible = true; a.o.done = true; for (const x of [-6, -2, 2, 6]) this.s.particleBurst(this._w(x, a.o.z, 0.6), '#ffffff', 12); this.onObsidian?.(a.o); });
    } else if (st.kind === 'gate') {
      once('open', () => this.onGate?.());
    } else if (st.kind === 'chest') {
      this.lidPivot.rotation.x = -Math.min(1, a.k / 0.5) * 1.9;
      const top = this.chest.position.clone().setY(this.chest.position.y + 0.8);
      once('cube', () => { this.gagCube.visible = true; this.onChestCube?.(); });
      if (a.k < 2.8) {
        // the magma cube jumps out, bounces twice, and goes off
        const u = a.k / 2.8;
        this.gagCube.position.copy(top).add(new THREE.Vector3(u * 6, Math.abs(Math.sin(u * Math.PI * 3)) * 2.2, u * 2));
        this.gagCube.scale.setScalar(1.1);
        this.gagCube.rotation.y = u * 6;
      } else this.gagCube.visible = false;
      if (a.k > 3.0) {
        once('lamp', () => { this.lantern.visible = true; this.onLantern?.(); });
        const u = Math.min(1, (a.k - 3.0) / 1.4);
        this.lantern.scale.setScalar(Math.max(0.01, u));
        this.lantern.position.copy(this.chest.position).setY(this.chest.position.y + 0.3 + u * 1.2);
        this.lantern.rotation.y = u * 6;
        if (a.k > 4.6) once('in', () => { for (const m of [...this.basket.children]) this.basket.remove(m); this.s.particleBurst(this.lantern.position.clone().setY(this.lantern.position.y + 1), '#ffe27a', 24); this.onLampLit?.(); });
      }
    } else if (['scale', 'tiptoe', 'wake', 'hit2', 'hit3', 'tooth'].includes(st.kind)) this._actDragon(a, dt, once);
    else if (st.kind === 'trade') this._actTrade(a, dt, once);
    else if (st.kind === 'bucket') {
      // The Groin of the water stall fills the bucket and throws it: the hero catches it.
      const u = Math.min(1, a.k / 1.2), to = this.s.player.position.clone().setY(this.s.player.position.y + 1.0);
      if (a.k < 0.3) once('fill', () => { a.o.groin.play('dance'); for (let i = 0; i < 3; i++) this.s.particleBurst(a.from.clone().setY(a.from.y + 0.4), i % 2 ? '#7ad8ff' : '#ffffff', 10); });
      this.bucket.visible = true;
      if (u < 1) { this.bucket.position.lerpVectors(a.from, to, u); this.bucket.position.y += Math.sin(u * Math.PI) * 2.4; this.bucket.rotation.set(u * 6, 0, 0); }
      else once('got', () => { this.hasBucket = true; this.onBucket?.(); });
    } else if (st.kind === 'flame') {
      // A jet of water from the bucket, then pschhh! the Flammèche turns into a sulky little cloud.
      const f = a.o, hero = this.s.player.position;
      if (a.k < 1.0 && Math.random() < dt * 34) this.s.particleBurst(hero.clone().setY(hero.y + 1.2).lerp(f.pos, Math.min(1, a.k / 0.9)), Math.random() < 0.5 ? '#7ad8ff' : '#ffffff', 2);
      if (a.k > 0.95) once('out', () => { f.out = true; f.mesh.visible = false; f.smoke.visible = true; f.smoke.position.copy(f.pos); f.sk = 0; this.s.particleBurst(f.pos.clone(), '#ffffff', 22); this.onFlameOut?.(f); });
    } else if (st.kind === 'lair') {
      once('point', () => { this.lingot.play('point'); this.onLair?.(); });
      if (a.k > 1.6) once('snore', () => this.onSnore?.());
      if (Math.random() < dt * 6) this.s.particleBurst(this.lairDoor.clone().setY(this.lairDoor.y + 2.4 + Math.random()), Math.random() < 0.5 ? '#8a8682' : '#5a5652', 3);
    } else if (st.kind === 'portal') {
      const u = Math.min(1, a.k / 1.2);
      this.portalHome.sw.scale.setScalar(Math.max(0.01, u));
      if (u >= 1) once('lit', () => this.onHomeLit?.());
    }
  }
  // The gag of session 1: a magma cube jumps from the bank onto the hero's head (three boings), then onto the dog's,
  // then plops back into the lava.
  _gag(g, dt) {
    g.k += dt;
    const head = this.s.player.position.clone().add(new THREE.Vector3(0, 1.75, 0));
    const dog = this.s.pet?.tamed && this.s.pet.mesh ? this.s.pet.mesh.position.clone().add(new THREE.Vector3(0, 0.75, 0)) : null;
    const step = g.k < 0.9 ? 0 : g.k < 2.7 ? 1 : dog && g.k < 3.9 ? 2 : g.k < 4.7 ? 3 : 4;
    if (step !== g.step) {
      g.step = step;
      if (step === 0) { g.from = this.cubeSpots[2].q.clone(); this.gagCube.visible = true; }
      if (step === 1) this.onGag?.('head');
      if (step === 2) this.onGag?.('dog');
      if (step === 3) { g.from = this.gagCube.position.clone(); this.onGag?.('jump'); }
      if (step === 4) { this.gagCube.visible = false; this.s.particleBurst(this.gagCube.position.clone(), '#ff8a2a', 18); this.onGag?.('plouf'); this.ride.gag = null; return; }
    }
    const hop = (a, b, u, h) => this.gagCube.position.lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * h);
    if (step === 0) hop(g.from, head, g.k / 0.9, 3);
    else if (step === 1) { const u = (g.k - 0.9) / 0.6; this.gagCube.position.copy(head).setY(head.y + Math.abs(Math.sin(u * Math.PI)) * 0.9); }
    else if (step === 2) { const u = (g.k - 2.7) / 1.2; if (u < 0.4) hop(head, dog, u / 0.4, 1.2); else this.gagCube.position.copy(dog).setY(dog.y + Math.abs(Math.sin((u - 0.4) / 0.6 * Math.PI)) * 0.6); }
    else if (step === 3) { const u = Math.min(1, (g.k - (dog ? 3.9 : 2.7)) / 0.8), to = this.raft.position.clone().add(new THREE.Vector3(4, -0.6, 0)); hop(g.from, to, u, 2); }
    this.gagCube.rotation.y += dt * 5;
    const sq = 1 + Math.sin(g.k * 18) * 0.1; this.gagCube.scale.set(sq, 2 - sq, sq);
  }
  _pose() {
    const r = this.ride, s = this.s;
    const onRiver = r.on === 'river';
    const rs = onRiver ? r.s : this.river.len;
    const p = posAt(this.river, rs, new THREE.Vector3()), d = dirAt(this.river, Math.min(rs, this.river.len - 1));
    const bob = Math.sin(this.t * 2.1) * 0.06;
    this.raft.position.copy(p).setY(p.y + 0.05 + bob);
    const yaw = Math.atan2(d.x, d.z);
    this.raft.rotation.set(Math.sin(this.t * 1.3) * 0.03, yaw, Math.sin(this.t * 1.7) * 0.03);
    const pl = s.player;
    if (onRiver) {
      pl.position.set(p.x - Math.sin(yaw) * 0.2, p.y + 0.37 + bob, p.z - Math.cos(yaw) * 0.2);
      pl.rotation.set(0, yaw, 0);
      pl.userData.isMoving = false;
      this.pose = { p: pl.position.clone(), d: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)) };
    } else {
      const q = posAt(this.walk, r.s, new THREE.Vector3()), wd = dirAt(this.walk, Math.min(r.s, this.walk.len - 0.5)), wy = Math.atan2(wd.x, wd.z);
      pl.position.copy(q);
      pl.rotation.set(0, wy, 0);
      pl.userData.isMoving = r.stage === 'go' && r.v > 0.3;
      this.pose = { p: q.clone(), d: new THREE.Vector3(Math.sin(wy), 0, Math.cos(wy)) };
    }
    if (r.stage === 'intro') pl.position.y += Math.max(0, 1 - r.t) * 0.6; // (out of the portal: a little hop)
    pl.userData.armsUp = (r.gag && r.gag.step === 1) || (r.act?.st.kind === 'chest' && r.act.k > 4) || (r.act?.st.kind === 'stream' && r.act.k < 1.2) || (r.act?.st.kind === 'flame' && r.act.k < 1.0) || (r.act?.st.kind === 'trade' && r.act.k < 0.5) || ((r.act?.st.kind === 'hit2' || r.act?.st.kind === 'hit3') && r.act.k < 1.0) || (r.act?.st.kind === 'scale' && r.act.k > 1.1);
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
  }
  seatDog(pet, t) {
    const m = pet.mesh, P = m.userData.parts, r = this.ride, { p, d } = this.pose ?? { p: this.raft.position, d: new THREE.Vector3(0, 0, -1) };
    if (r?.on === 'walk') {
      // on foot: the dog trots just behind the hero
      m.position.set(p.x - d.x * 1.3 + d.z * 0.6, p.y, p.z - d.z * 1.3 - d.x * 0.6);
      m.rotation.set(0, Math.atan2(d.x, d.z), 0);
      if (P) P.tail.rotation.y = Math.sin(t * 14) * 0.6;
    } else {
      m.position.set(this.raft.position.x + d.x * 1.15, this.raft.position.y + 0.32, this.raft.position.z + d.z * 1.15);
      m.rotation.set(0, Math.atan2(d.x, d.z), 0);
      if (P) { P.head.rotation.z = Math.sin(t * 9) * 0.1; P.tail.rotation.y = Math.sin(t * 16) * 0.7; }
    }
    if (!this.boots && P?.legs) { this.boots = addBoots(pet); this.dogPet = pet; this.onBoots?.(); }
    pet.obj.worldPos.copy(m.position);
  }
  _camGoal(out, look) {
    const r = this.ride, { p, d } = this.pose;
    const side = new THREE.Vector3(-d.z, 0, d.x);
    if (r.stage === 'intro') { out.copy(p).addScaledVector(d, 8).addScaledVector(side, 4).add(new THREE.Vector3(0, 2.4, 0)); look.copy(p).add(new THREE.Vector3(0, 1.6, 0)).addScaledVector(d, -2); return 'intro'; }
    const st = (r.stage === 'stop' || r.stage === 'act') ? this.curStop : null;
    if (st?.kind === 'geyser') { const g = this.geysers.find((x) => x.st === st); out.copy(p).addScaledVector(side, 7).addScaledVector(d, -3).add(new THREE.Vector3(0, 3.5, 0)); look.copy(p).lerp(g.p, 0.6).add(new THREE.Vector3(0, 1.4, 0)); return `g${st.i}`; }
    if (st?.kind === 'stone') { const o = this.stones.find((x) => x.st === st); out.copy(p).addScaledVector(side, -6 * STONE_SIDE[st.i]).addScaledVector(d, -4).add(new THREE.Vector3(0, 3.6, 0)); look.copy(p).lerp(o.m.position, 0.55).add(new THREE.Vector3(0, 0.8, 0)); return `s${st.i}`; }
    if (st?.kind === 'trade' || st?.kind === 'bucket') { const o = st.kind === 'trade' ? this.stalls[st.i] : this.bucketStall, sg = o.sgn; out.copy(p).addScaledVector(side, -6 * sg).addScaledVector(d, -4).add(new THREE.Vector3(0, 3.4, 0)); look.copy(p).lerp(o.groin.g.position, 0.6).add(new THREE.Vector3(0, 1.1, 0)); return `t${st.kind}${st.i}`; }
    if (st?.kind === 'flame') { const f = this.flames[st.i]; out.copy(p).addScaledVector(d, -4.5).addScaledVector(side, 2.4).add(new THREE.Vector3(0, 2.6, 0)); look.copy(p).lerp(f.pos, 0.6).add(new THREE.Vector3(0, 0.6, 0)); return 'flame'; }
    if (st?.kind === 'scale') { const o = this.scales[st.i]; out.copy(p).addScaledVector(side, -6 * SCALE_SIDE[st.i]).addScaledVector(d, -4).add(new THREE.Vector3(0, 3.6, 0)); look.copy(p).lerp(o.m.position, 0.55).add(new THREE.Vector3(0, 0.6, 0)); return `sc${st.i}`; }
    if (this.dragon && this.part === 5 && r.on === 'walk' && r.stop > SCALES && st?.kind !== 'portal') {
      const D = this.dragon.g.position, dd = new THREE.Vector3(D.x - p.x, 0, D.z - p.z).normalize();
      out.copy(p).addScaledVector(dd, -4.6).add(new THREE.Vector3(-dd.z * 1.1, 3.4, dd.x * 1.1)); look.copy(p).lerp(D, 0.55).add(new THREE.Vector3(0, this.dragon.mode === 'sleep' || this.dragon.mode === 'peek' ? 1.8 : 3.4, 0)); return 'tip';
    }
    if (st?.kind === 'portal' && this.part >= 5) { const P = this.portalHome.g.position, dd = new THREE.Vector3(P.x - p.x, 0, P.z - p.z).normalize(); out.copy(p).addScaledVector(dd, -5).add(new THREE.Vector3(0, 3.4, 0)); look.copy(P).add(new THREE.Vector3(0, 2, 0)); return 'home'; }
    if (this.dragon && this.part === 6 && st && st.kind !== 'bucket') {
      const D = this.dragon.g.position, dd = new THREE.Vector3(D.x - p.x, 0, D.z - p.z).normalize();
      out.copy(p).addScaledVector(dd, -6).add(new THREE.Vector3(-dd.z * 3.5, 4.2, dd.x * 3.5)); look.copy(p).lerp(D, 0.62).add(new THREE.Vector3(0, 2.2, 0)); return 'lake';
    }
    if (st?.kind === 'lair') { out.copy(p).add(new THREE.Vector3(4.5, 3.6, 3.5)); look.copy(this.lairDoor).lerp(p, 0.3).add(new THREE.Vector3(0, 1.6, 0)); return 'lair'; }
    if (r.gag && r.gag.step >= 0 && r.gag.step < 4) { out.copy(p).addScaledVector(d, 5.5).addScaledVector(side, 2.5).add(new THREE.Vector3(0, 1.8, 0)); look.copy(p).add(new THREE.Vector3(0, 1.4, 0)); return 'gag'; }
    if (st?.kind === 'chest') { out.copy(p).addScaledVector(d, -4).addScaledVector(side, 3).add(new THREE.Vector3(0, 3.2, 0)); look.copy(this.chest.position).add(new THREE.Vector3(0, 0.8, 0)); return 'chest'; }
    if (st?.kind === 'gate' || st?.kind === 'portal' || st?.kind === 'stream') { out.copy(p).addScaledVector(d, -6).addScaledVector(side, 2.5).add(new THREE.Vector3(0, 4.2, 0)); look.copy(p).addScaledVector(d, 4).add(new THREE.Vector3(0, 1.2, 0)); return `w${st.kind}${st.i}`; }
    if (r.on === 'walk') { out.copy(p).addScaledVector(d, -7).add(new THREE.Vector3(0, 4.4, 0)); look.copy(p).addScaledVector(d, 5).add(new THREE.Vector3(0, 1, 0)); return 'walk'; }
    out.copy(p).addScaledVector(d, -9).add(new THREE.Vector3(0, 4.8, 0)).addScaledVector(side, 1.5);
    look.copy(p).addScaledVector(d, 8).add(new THREE.Vector3(0, 0.3, 0));
    return 'chase';
  }
  snapCamera() {
    this._look ??= new THREE.Vector3();
    const goal = new THREE.Vector3();
    this._shot = this._camGoal(goal, this._look);
    this.s.camera.position.copy(goal);
    this.s.camera.lookAt(this._look);
  }
  updateCamera(dt) {
    if (!this.ride || !this.pose) return false;
    const cam = this.s.camera, goal = (this._goal ??= new THREE.Vector3()), look = (this._lk ??= new THREE.Vector3());
    const shot = this._camGoal(goal, look);
    if (shot !== this._shot && shot !== 'chase' && shot !== 'walk') { this._shot = shot; cam.position.copy(goal); this._look.copy(look); }
    else { this._shot = shot; const k = 1 - Math.pow(0.01, dt); cam.position.lerp(goal, k); this._look.lerp(look, Math.min(1, k * 1.8)); }
    cam.lookAt(this._look);
    this.s.camTarget.copy(this.pose.p);
    return true;
  }
  update(dt) {
    this.t += dt;
    if (!this.ride) return;
    if (dt <= 0) return;
    this.lavaTex.offset.y -= dt * 0.25;
    for (const P of [this.portalIn, this.portalHome]) P.sw.rotation.z -= dt * 2.4;
    // geysers spurt (a word calms them for good)
    for (const g of this.geysers) {
      if (g.calm) { g.col.scale.y = Math.max(0.01, g.col.scale.y - dt * 8); g.col.visible = g.col.scale.y > 0.02; continue; }
      const h = 3 + Math.abs(Math.sin(this.t * 2.2 + g.st.i)) * 4;
      g.col.scale.set(1, h, 1); g.col.position.y = g.p.y + 0.4;
      if (Math.random() < dt * 4) this.s.particleBurst(g.p.clone().setY(g.p.y + h + 0.4), Math.random() < 0.5 ? '#ffc23a' : '#ff5a12', 3);
    }
    for (const o of this.stones) if (!o.got) o.m.position.y = this.groundAt(o.m.position.x, o.m.position.z) + 0.1 + Math.sin(this.t * 2 + o.st.i) * 0.08;
    // the magma cubes bounce like balls
    this.cubeSpots.forEach((c, i) => {
      const u = (this.t * c.sp + c.ph) % 1, y = Math.sin(u * Math.PI) * 1.6, sq = u < 0.08 || u > 0.92 ? 0.75 : 1;
      this._sc.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      this._q.setFromEuler(this._e.set(0, c.ry + this.t * 0.5, 0));
      this._m.compose(c.q.clone().setY(c.q.y + y), this._q, this._sc);
      this.cubes.setMatrixAt(i, this._m);
    });
    this.cubes.instanceMatrix.needsUpdate = true;
    if (this.stalls) for (const o of this.stalls) o.groin.update(dt);
    if (this.bucketStall) this.bucketStall.groin.update(dt);
    if (this.lingot) this.lingot.update(dt);
    if (this.flames) this._flamesStep(dt);
    this._updateDragon(dt);
    if (this.hasBucket && this.bucket && this.pose) { const { p, d } = this.pose; this.bucket.position.set(p.x - d.z * 0.45 + d.x * 0.2, p.y + 0.55, p.z + d.x * 0.45 + d.z * 0.2); this.bucket.rotation.set(0, Math.atan2(d.x, d.z), Math.sin(this.t * 6) * 0.06); }
    if (this.lairEyes) { const blink = Math.sin(this.t * 0.9) > 0.92; this.lairEyes.scale.y = blink ? 0.1 : 1; }
    // the gate opens
    if (this.doors) { this.gateOpen += (this.gateGoal - this.gateOpen) * Math.min(1, dt * 1.5); for (const dp of this.doors) dp.rotation.y = dp.userData.sg * this.gateOpen * 1.7; }
    if (this.lantern?.visible) this.lantern.userData.glow.rotation.y += dt;
    // embers rise round the camera; volcanoes spit sparks now and then
    const cam = this.s.camera.position, a = this.embers.geometry.attributes.position, n = a.count;
    this.embers.position.set(cam.x, cam.y - 10, cam.z);
    for (let i = 0; i < n; i++) { let y = a.getY(i) + dt * (0.8 + (i % 5) * 0.2); if (y > 24) y -= 24; a.setY(i, y); }
    a.needsUpdate = true;
    if (Math.random() < dt * 0.8) { const v = this.volcanoes[Math.floor(Math.random() * this.volcanoes.length)]; this.s.particleBurst(v.clone().setY(v.y + 1), Math.random() < 0.5 ? '#ffc23a' : '#ff5a12', 10); }
    if (this.hen?.visible) { this.hen.rotation.z = Math.sin(this.t * 1.5) * 0.05; this.hen.position.y += Math.sin(this.t * 6) * 0.002; }
  }
  // Cocotte found: she flies off (spinning).
  henFly() {
    if (!this.hen) return;
    this.s.particleBurst(this.hen.position.clone().setY(this.hen.position.y + 0.6), '#ffd34a', 18);
    this.hen.visible = false;
    if (this.henObj) { this.henObj.active = false; if (this.henObj.labelEl) this.henObj.labelEl.style.display = 'none'; }
  }
  dispose() {
    if (this.s.bloomPass && this.bloom0 !== undefined) this.s.bloomPass.threshold = this.bloom0;
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    for (const b of this.boots ?? []) { b.parent?.remove(b); b.geometry.dispose(); b.material.dispose(); }
    this.boots = null;
    this.ride = null;
    this.s.player.userData.armsUp = false;
    if (this.far0) { this.s.camera.far = this.far0; this.s.camera.updateProjectionMatrix(); }
    this.lavaTex?.dispose();
    disposeTree(this.root);
  }
}
