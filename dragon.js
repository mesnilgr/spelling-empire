// Le nid du dragon (J14, v1.32.0). High on the mountain, east of the summit, the nest of Zéphyr, a cloud
// dragon (our own design: blue-green, little round wings, a big round head, very kind; not a copy of any
// known dragon). He is asleep: a word wakes him up, and his terrible roar is… a tiny "couic!".
// Session 1: three words in a row, and Zéphyr takes the hero for a 45-second flight over the island: the
// joystick steers (left, right, up, down; left alone, he flies to the next shooting star by himself), and
// the hero catches shooting stars. His wings blow the leaves off the trees. Back at the nest, three
// shooting stars have fallen around it: a word sends each one back into the sky.
// Session 2: a word and Zéphyr climbs higher, up to the islands in the clouds (a world of its own,
// worlds.js): floating islands with very green grass, cloud sheep that go POUF and bounce the hero up
// into the air, a word on each rainbow stone for a rainbow bridge to the next island (3 bridges), a cloud
// chest on the last one. Then Zéphyr comes back, a looping, the hero jumps, the hang-glider opens… and a
// soft landing by the nest, "pouf"; the dog runs to the landing spot barking.
// Spelling only; merged vertex-coloured meshes (Zéphyr: 4 draw calls), well inside the iPad budget; during
// the flight the camera sees less far (fog, far plane), and the frame stays in the budget.
import * as THREE from 'three';
import { box, merge, MAT, colorize } from './mine.js';
import { disposeTree, roundBlocked } from './worlds.js';
import { buildHangGlider } from './copper.js';

export const NEST = { x: 15, z: -65.3 }; // on the mountain, east of the summit (walkable, no stairs needed)
export const CHAIN = 3, FLIGHT_S = 45, FALLEN = 3, BRIDGES = 3, SHEEP = 2;
export const FALL_AT = [{ x: 11, z: -64 }, { x: 15.5, z: -60 }, { x: 19, z: -66 }];
export const LAND_AT = { x: 16, z: -59.5 }; // where the hang-glider lands, back from the clouds
export const SKY_ORIGIN = new THREE.Vector3(0, 0, 1800); // far from the island and the other worlds
const SKY_STARS = 12;
const UP = new THREE.Vector3(0, 1, 0);

export const ZX = {
  fr: {
    name: 'Le nid du dragon', zephyr: '🐉 Zéphyr', home: '🐉 Rentrer', stone: '🌈 Pierre arc-en-ciel', sheep: '☁️ Mouton-nuage', chest: '🎁 Coffre de nuage', star: '⭐ Étoile filante',
    notYet: 'Zéphyr le dragon des nuages t’attend en haut de la montagne !',
    sleep: 'Chut… Zéphyr, le dragon des nuages, fait la sieste. Touche-le et épelle un mot pour le réveiller !',
    wakeTitle: 'Réveille Zéphyr !', wakeInstr: 'Épelle ce mot pour réveiller le dragon !', wakeLead: 'Pour réveiller Zéphyr, épelle le mot !',
    woke: 'Zéphyr se réveille, il s’étire… et il pousse son plus terrible rugissement…',
    couic: 'Couic ! Oh pardon… C’est mon rugissement le plus terrible ! Bonjour ! Je suis Zéphyr, le dragon des nuages.',
    chainAsk: 'Écris trois mots d’affilée, et je t’emmène voler au-dessus de l’île !',
    chainTitle: (k) => `Trois mots d’affilée · ${k}/3`, chainInstr: 'Écris le mot, sans t’arrêter !', chainLead: (k) => (k === 1 ? 'Premier mot ! Écoute : ' : k === 2 ? 'Deuxième mot ! Écoute : ' : 'Dernier mot ! Écoute : '),
    chainOk: (k) => (k < 3 ? `Bravo ! Encore ${3 - k} !` : 'Trois mots d’affilée ! Monte sur mon dos !'),
    takeoff: 'Accroche-toi ! Dirige Zéphyr avec le joystick et attrape les étoiles filantes !',
    takeoff5: 'Accroche-toi ! Zéphyr vole tout seul. Attrape les étoiles filantes !',
    leaves: 'Ses ailes soufflent les feuilles des arbres !',
    starGot: (n) => (n === 1 ? 'Une étoile filante ! Attrape-les toutes !' : `${n} étoiles filantes !`),
    tenLeft: 'Encore dix secondes !',
    goHome: 'On rentre au nid !', landed: 'Atterrissage en douceur ! Quel vol !',
    dogWaits: (dog) => `${dog} t’attendait au nid : Ouaf ! Ouaf !`,
    fallen: 'Oh ! Trois étoiles filantes sont tombées autour du nid ! Touche-les : un mot renvoie chacune dans le ciel.',
    starTitle: 'Une étoile tombée !', starInstr: 'Épelle ce mot pour renvoyer l’étoile dans le ciel !', starLead: 'Pour renvoyer l’étoile dans le ciel, épelle le mot !',
    starBack: (k, n) => `L’étoile remonte dans le ciel ! Étoile ${k} sur ${n}.`,
    starsLeft: (n) => `Encore ${n} étoile${n > 1 ? 's' : ''} autour du nid !`,
    done1: 'Toutes les étoiles brillent dans le ciel ! Zéphyr est fier de toi. À ton prochain retour, il t’emmènera tout là-haut, jusqu’aux îles dans les nuages !',
    soon: 'Zéphyr se repose. À ton prochain retour, il t’emmènera jusqu’aux îles dans les nuages !',
    starsFirst: 'Renvoie d’abord les étoiles filantes tombées autour du nid !',
    partTwo: 'Zéphyr t’attend au nid, en haut de la montagne : aujourd’hui, il t’emmène jusqu’aux îles dans les nuages !',
    soarTitle: 'Vers les nuages !', soarInstr: 'Épelle ce mot pour monter tout là-haut !', soarLead: 'Pour monter jusqu’aux îles dans les nuages, épelle le mot !',
    soar: 'En route vers les nuages ! Accroche-toi bien !',
    loading: 'Direction les îles dans les nuages…', loadingBack: 'Retour sur l’île…',
    arrive: 'Les îles dans les nuages ! Chaque pierre arc-en-ciel fait un pont vers l’île suivante. Le coffre de nuage est sur la dernière île !',
    arriveAgain: 'De retour dans les nuages ! Les ponts arc-en-ciel ont disparu : refais-les !',
    stoneTitle: 'Un pont arc-en-ciel !', stoneInstr: 'Épelle ce mot pour faire apparaître le pont !', stoneLead: 'Pour faire un pont arc-en-ciel, épelle le mot !',
    bridge: (k, n) => `Un pont arc-en-ciel ! Pont ${k} sur ${n}.`,
    edge: 'Attention, c’est le vide ! Il te faut un pont arc-en-ciel : touche la pierre qui brille.',
    sheepTitle: 'Un mouton-nuage !', sheepInstr: 'Épelle ce mot pour caresser le mouton-nuage !', sheepLead: 'Le mouton-nuage veut un câlin ! Épelle le mot !',
    sheepPouf: 'Bêêê… POUF ! Le mouton-nuage t’envoie en l’air !',
    sheepBack: 'Le mouton se refait tout seul. Bêêê !',
    chestTitle: 'Le coffre de nuage', chestInstr: 'Épelle ce mot pour ouvrir le coffre !', chestLead: 'Pour ouvrir le coffre de nuage, épelle le mot !',
    chestFar: 'Le coffre de nuage est sur la dernière île. Fais les ponts arc-en-ciel pour y aller !',
    chestOpen: 'Le coffre de nuage s’ouvre ! Voici la tenue de dompteur de dragon ! Zéphyr arrive pour te ramener…',
    chestAgain: 'Le coffre de nuage était plein d’étoiles ! Zéphyr arrive pour te ramener…',
    homeAsk: 'On rentre ? Monte sur mon dos !',
    loop: 'Un looping ! Wouhou !', jump: 'Maintenant… saute ! Le deltaplane s’ouvre !',
    pouf: 'Pouf ! Atterrissage en douceur.',
    dogRuns: (dog) => `${dog} court vers toi en aboyant : Ouaf ! Ouaf !`,
    lines1: (awake, flights, caught, back) => `Zéphyr réveillé : ${awake ? '✓' : '…'} · vol : ${flights ? '✓' : '…'} · étoiles filantes attrapées : ${caught} · étoiles renvoyées : ${back}/${FALLEN}`,
    lines2: (bridges, sheep, suit) => `Ponts arc-en-ciel : ${bridges}/${BRIDGES} · moutons-nuages : ${sheep} · tenue de dompteur : ${suit ? '✓' : '…'}`,
    hud: (n, s) => `⭐ ${n} · ⏱️ ${s}`,
  },
  en: {
    name: 'The dragon’s nest', zephyr: '🐉 Zephyr', home: '🐉 Go home', stone: '🌈 Rainbow stone', sheep: '☁️ Cloud sheep', chest: '🎁 Cloud chest', star: '⭐ Shooting star',
    notYet: 'Zephyr the cloud dragon is waiting for you at the top of the mountain!',
    sleep: 'Shh… Zephyr, the cloud dragon, is having a nap. Touch him and spell a word to wake him up!',
    wakeTitle: 'Wake Zephyr up!', wakeInstr: 'Spell this word to wake the dragon!', wakeLead: 'To wake Zephyr up, spell the word!',
    woke: 'Zephyr wakes up, he stretches… and lets out his most terrible roar…',
    couic: 'Squeak! Oh, sorry… That is my most terrible roar! Hello! I am Zephyr, the cloud dragon.',
    chainAsk: 'Write three words in a row, and I will take you flying over the island!',
    chainTitle: (k) => `Three words in a row · ${k}/3`, chainInstr: 'Write the word, without stopping!', chainLead: (k) => (k === 1 ? 'First word! Listen: ' : k === 2 ? 'Second word! Listen: ' : 'Last word! Listen: '),
    chainOk: (k) => (k < 3 ? `Great job! ${3 - k} more!` : 'Three words in a row! Climb on my back!'),
    takeoff: 'Hold on tight! Steer Zephyr with the joystick and catch the shooting stars!',
    takeoff5: 'Hold on tight! Zephyr flies by himself. Catch the shooting stars!',
    leaves: 'His wings blow the leaves off the trees!',
    starGot: (n) => (n === 1 ? 'A shooting star! Catch them all!' : `${n} shooting stars!`),
    tenLeft: 'Ten more seconds!',
    goHome: 'Back to the nest!', landed: 'A soft landing! What a flight!',
    dogWaits: (dog) => `${dog} was waiting at the nest: Woof! Woof!`,
    fallen: 'Oh! Three shooting stars fell around the nest! Touch them: a word sends each one back into the sky.',
    starTitle: 'A fallen star!', starInstr: 'Spell this word to send the star back into the sky!', starLead: 'To send the star back into the sky, spell the word!',
    starBack: (k, n) => `The star flies back into the sky! Star ${k} of ${n}.`,
    starsLeft: (n) => `${n} more star${n > 1 ? 's' : ''} around the nest!`,
    done1: 'All the stars shine in the sky! Zephyr is proud of you. Next time you come back, he will take you right up to the islands in the clouds!',
    soon: 'Zephyr is resting. Next time you come back, he will take you to the islands in the clouds!',
    starsFirst: 'First send back the shooting stars that fell around the nest!',
    partTwo: 'Zephyr is waiting for you at the nest, at the top of the mountain: today he takes you to the islands in the clouds!',
    soarTitle: 'Up to the clouds!', soarInstr: 'Spell this word to fly right up!', soarLead: 'To fly up to the islands in the clouds, spell the word!',
    soar: 'Off to the clouds! Hold on tight!',
    loading: 'Off to the islands in the clouds…', loadingBack: 'Back to the island…',
    arrive: 'The islands in the clouds! Each rainbow stone makes a bridge to the next island. The cloud chest is on the last island!',
    arriveAgain: 'Back in the clouds! The rainbow bridges have gone: make them again!',
    stoneTitle: 'A rainbow bridge!', stoneInstr: 'Spell this word to make the bridge appear!', stoneLead: 'To make a rainbow bridge, spell the word!',
    bridge: (k, n) => `A rainbow bridge! Bridge ${k} of ${n}.`,
    edge: 'Careful, it is empty sky! You need a rainbow bridge: touch the shining stone.',
    sheepTitle: 'A cloud sheep!', sheepInstr: 'Spell this word to stroke the cloud sheep!', sheepLead: 'The cloud sheep wants a cuddle! Spell the word!',
    sheepPouf: 'Baaa… POOF! The cloud sheep sends you up in the air!',
    sheepBack: 'The sheep puts itself back together. Baaa!',
    chestTitle: 'The cloud chest', chestInstr: 'Spell this word to open the chest!', chestLead: 'To open the cloud chest, spell the word!',
    chestFar: 'The cloud chest is on the last island. Make the rainbow bridges to get there!',
    chestOpen: 'The cloud chest opens! Here is the dragon rider outfit! Zephyr is coming to take you home…',
    chestAgain: 'The cloud chest was full of stars! Zephyr is coming to take you home…',
    homeAsk: 'Going home? Climb on my back!',
    loop: 'A loop the loop! Woohoo!', jump: 'Now… jump! The hang-glider opens!',
    pouf: 'Poof! A soft landing.',
    dogRuns: (dog) => `${dog} runs to you, barking: Woof! Woof!`,
    lines1: (awake, flights, caught, back) => `Zephyr awake: ${awake ? '✓' : '…'} · flight: ${flights ? '✓' : '…'} · shooting stars caught: ${caught} · stars sent back: ${back}/${FALLEN}`,
    lines2: (bridges, sheep, suit) => `Rainbow bridges: ${bridges}/${BRIDGES} · cloud sheep: ${sheep} · dragon rider outfit: ${suit ? '✓' : '…'}`,
    hud: (n, s) => `⭐ ${n} · ⏱️ ${s}`,
  },
};

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 10) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(); g.translate(x, y, z); return colorize(g, c); };
const blob = (r, c, x, y, z, sy = 0.6, seed = 0) => { const g = new THREE.IcosahedronGeometry(r, 0).toNonIndexed(); g.scale(1 + hash(seed, 1) * 0.3, sy, 1 + hash(seed, 2) * 0.3); g.rotateY(hash(seed, 3) * 6); g.translate(x, y, z); return colorize(g, c); };
function starGeo(r = 0.42) {
  const pts = [];
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; pts.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r), new THREE.Vector2(Math.sin(a + Math.PI / 5) * r * 0.43, Math.cos(a + Math.PI / 5) * r * 0.43)); }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.14, bevelEnabled: false });
  g.translate(0, 0, -0.07);
  return g;
}
const starMat = () => new THREE.MeshStandardMaterial({ color: 0xffe36a, emissive: 0xffb000, emissiveIntensity: 1.0, roughness: 0.3, metalness: 0.2 });

// ===== Zéphyr =====
// Facing +z, standing on y = 0, about 3 m long. One body mesh, the eyelids (asleep), two wings that flap.
const TEAL = 0x3ab8a8, TEAL2 = 0x2a9a8e, CREAM = 0xf2e6b8, LILAC = 0xb89af0, WINGC = 0x8ae0e8;
export const SEAT = new THREE.Vector3(0, 1.38, 0.2); // where the hero sits (on the little red saddle)
export function buildZephyr() {
  const g = new THREE.Group();
  const body = [
    box(1.1, 0.9, 1.6, TEAL, 0, 0.9, 0), box(0.9, 0.5, 1.4, CREAM, 0, 0.62, 0.05),
    box(0.6, 0.65, 0.7, TEAL, 0, 1.28, 0.85, -0.4), box(0.42, 0.4, 0.5, CREAM, 0, 1.12, 0.95, -0.4),
    box(0.95, 0.78, 0.88, TEAL, 0, 1.68, 1.35), box(0.62, 0.42, 0.5, TEAL2, 0, 1.52, 1.95), // big round head, snout
    box(0.08, 0.06, 0.04, 0x1a3a36, -0.14, 1.6, 2.21), box(0.08, 0.06, 0.04, 0x1a3a36, 0.14, 1.6, 2.21), // nostrils
    box(0.16, 0.08, 0.04, 0x8a2a3a, 0, 1.36, 2.2), // a little smile
    box(0.24, 0.26, 0.06, 0xffffff, -0.27, 1.8, 1.8), box(0.24, 0.26, 0.06, 0xffffff, 0.27, 1.8, 1.8), // eyes
    box(0.13, 0.16, 0.04, 0x16161e, -0.25, 1.78, 1.84), box(0.13, 0.16, 0.04, 0x16161e, 0.25, 1.78, 1.84),
    box(0.05, 0.05, 0.02, 0xffffff, -0.22, 1.83, 1.865), box(0.05, 0.05, 0.02, 0xffffff, 0.28, 1.83, 1.865),
    box(0.16, 0.1, 0.04, 0xf4a0b0, -0.4, 1.56, 1.8), box(0.16, 0.1, 0.04, 0xf4a0b0, 0.4, 1.56, 1.8), // pink cheeks
    box(0.12, 0.3, 0.12, LILAC, -0.24, 2.18, 1.15, -0.4), box(0.12, 0.3, 0.12, LILAC, 0.24, 2.18, 1.15, -0.4), // little horns
    box(0.08, 0.26, 0.2, LILAC, -0.5, 1.92, 1.25, 0, 0, 0.5), box(0.08, 0.26, 0.2, LILAC, 0.5, 1.92, 1.25, 0, 0, -0.5), // ears
    box(0.6, 0.5, 0.7, TEAL, 0, 0.78, -1.1), box(0.42, 0.36, 0.6, TEAL, 0, 0.68, -1.7), box(0.26, 0.24, 0.55, TEAL, 0, 0.62, -2.25),
    box(0.55, 0.08, 0.45, LILAC, 0, 0.64, -2.68, 0, Math.PI / 4), // the tail's leaf-shaped tip
    box(0.3, 0.45, 0.32, TEAL2, -0.4, 0.23, 0.55), box(0.3, 0.45, 0.32, TEAL2, 0.4, 0.23, 0.55), box(0.3, 0.45, 0.32, TEAL2, -0.4, 0.23, -0.55), box(0.3, 0.45, 0.32, TEAL2, 0.4, 0.23, -0.55),
    ...[-0.4, 0.4].flatMap((x) => [0.55, -0.55].map((z) => box(0.32, 0.08, 0.1, CREAM, x, 0.04, z + 0.18))),
    box(0.72, 0.14, 0.62, 0xd8302a, 0, 1.38, 0.2), box(0.76, 0.05, 0.66, 0xf2c84b, 0, 1.31, 0.2), box(0.5, 0.22, 0.08, 0xd8302a, 0, 1.5, 0.52), // the saddle
  ];
  for (let i = 0; i < 6; i++) body.push(box(0.16, 0.2, 0.2, LILAC, 0, 1.42 - i * 0.12, 0.55 - i * 0.55)); // spikes down the back
  const mat = MAT({ roughness: 0.7 });
  g.add(new THREE.Mesh(merge(body), mat));
  // Eyelids (asleep: closed, a calm line).
  const lids = new THREE.Mesh(merge([box(0.27, 0.29, 0.06, TEAL, -0.27, 1.8, 1.83), box(0.27, 0.29, 0.06, TEAL, 0.27, 1.8, 1.83), box(0.2, 0.04, 0.02, 0x1a3a36, -0.27, 1.76, 1.865), box(0.2, 0.04, 0.02, 0x1a3a36, 0.27, 1.76, 1.865)]), mat);
  g.add(lids);
  // Little round wings, hinged at the shoulders.
  const wing = (side) => {
    const p = new THREE.Group();
    p.position.set(side * 0.5, 1.25, 0.15);
    const s = side;
    p.add(new THREE.Mesh(merge([
      box(1.0, 0.1, 0.14, TEAL2, s * 0.5, 0, 0.25),
      box(0.95, 0.05, 0.7, WINGC, s * 0.52, -0.02, -0.12), box(0.7, 0.05, 0.4, WINGC, s * 0.5, -0.02, -0.6), box(0.45, 0.05, 0.3, WINGC, s * 0.95, -0.02, -0.25),
      box(0.06, 0.06, 0.8, TEAL2, s * 0.6, 0.01, -0.2), box(0.06, 0.06, 0.6, TEAL2, s * 0.85, 0.01, -0.1),
    ]), MAT({ roughness: 0.6, side: THREE.DoubleSide })));
    g.add(p);
    return p;
  };
  g.userData.wings = [wing(-1), wing(1)];
  g.userData.lids = lids;
  g.userData.dynamic = true;
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// Flapping (k = how hard), the wings resting folded when k is 0.
function flap(z, t, k) {
  const [l, r] = z.userData.wings;
  const a = k > 0 ? Math.sin(t) * 0.75 * k + 0.1 : -0.55;
  l.rotation.z = -a; r.rotation.z = a;
}

// ===== The nest on the mountain, the flight over the island =====
export class DragonNest {
  constructor(scene3D) {
    const s = this.s = scene3D;
    const gy = s.groundAt(NEST.x, NEST.z);
    this.base = new THREE.Vector3(NEST.x, gy, NEST.z);
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    // The nest: a ring of twigs, straw inside, two round stones (the "eggs"; Cocotte sits on one of them).
    const geos = [cyl(1.9, 2.0, 0.18, 0xd8c060, NEST.x, gy + 0.09, NEST.z, 14)];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, r = 2.0 + hash(i, 1) * 0.25;
      geos.push(box(1.0, 0.16, 0.16, hash(i, 2) < 0.5 ? 0x7a5232 : 0x9a7040, NEST.x + Math.cos(a) * r, gy + 0.2 + (i % 2) * 0.14, NEST.z + Math.sin(a) * r, 0, -a + Math.PI / 2 + (hash(i, 3) - 0.5) * 0.5, (hash(i, 4) - 0.5) * 0.3));
    }
    for (let i = 0; i < 10; i++) { const a = hash(i, 7) * 6.28, r = hash(i, 8) * 1.4; geos.push(box(0.5, 0.04, 0.06, 0xe8d070, NEST.x + Math.cos(a) * r, gy + 0.2, NEST.z + Math.sin(a) * r, 0, hash(i, 9) * 3)); }
    geos.push(blob(0.36, 0x9a9aa2, NEST.x + 1.5, gy + 0.36, NEST.z + 1.05, 0.85, 4), blob(0.3, 0xa8a8b0, NEST.x - 1.45, gy + 0.32, NEST.z + 1.05, 0.85, 5));
    const nest = new THREE.Mesh(merge(geos), MAT({ roughness: 0.95 }));
    nest.receiveShadow = true; nest.castShadow = true; nest.userData.dynamic = true;
    this.g.add(nest);
    this.nest = nest;
    // Zéphyr, asleep in his nest (head towards the village).
    this.z = buildZephyr();
    this.restYaw = -0.25;
    this.z.scale.setScalar(1.15);
    this.g.add(this.z);
    this._rest();
    this.obj = s._addInteractable({ kind: 'zephyr', worldPos: this.base.clone(), iconY: 3.2, reach: 3.6, hitRadius: 1.7 });
    s.collidables.push({ x: NEST.x, z: NEST.z, r: 1.9 });
    // Three shooting stars that fall around the nest after the first flight.
    this.fallMesh = new THREE.InstancedMesh(starGeo(0.45), starMat(), FALLEN);
    this.fallMesh.frustumCulled = false;
    this.fallMesh.userData.dynamic = true;
    this.g.add(this.fallMesh);
    this.fall = FALL_AT.map((p, i) => ({ pos: new THREE.Vector3(p.x, s.groundAt(p.x, p.z) + 1.0, p.z), on: false, drop: -1, up: -1, i }));
    this.fallObjs = this.fall.map((f, i) => { const o = s._addInteractable({ kind: 'dragonstar', star: i, worldPos: f.pos.clone().setY(f.pos.y - 1.0), iconY: 1.0, reach: 2.2, hitRadius: 1.0, active: false }); o.iconHolder.visible = false; return o; });
    // The shooting stars of the flight (only shown while flying).
    this.sky = new THREE.InstancedMesh(starGeo(0.8), starMat(), SKY_STARS);
    this.sky.frustumCulled = false;
    this.sky.visible = false;
    this.sky.userData.dynamic = true;
    s.scene.add(this.sky);
    this.skyStars = [];
    this._d = new THREE.Object3D();
    this.t = 0; this.awake = false; this.wakeT = -1; this.fly = null; this.glide = null;
    this.pos = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.roll = 0;
    this._layoutFall();
  }
  get riding() { return !!(this.fly || this.glide); }
  // Asleep (or resting awake) in the nest.
  _rest() {
    this.z.position.set(NEST.x, this.base.y + 0.12, NEST.z);
    this.z.rotation.set(0, this.restYaw, 0, 'YXZ');
  }
  setAwake(on) {
    this.awake = !!on;
    this.z.userData.lids.visible = !on;
    if (!this.fly) this._rest();
  }
  // The word wakes him: he stretches, flaps, a little hop, and "couic!" (onCouic).
  wake(onCouic) { this.wakeT = 0; this.onCouic = onCouic; this.z.userData.lids.visible = false; this.awake = true; }

  // ----- the flight (session 1) -----
  startFlight({ seconds = FLIGHT_S, auto = false } = {}) {
    const s = this.s;
    this.fly = { stage: 'takeoff', t: 0, left: seconds, seconds, auto, idle: 9, caught: 0, leaf: 0, said10: false };
    this.pos.copy(this.z.position); this.yaw = this.restYaw; this.pitch = 0; this.roll = 0;
    this.from = this.pos.clone();
    // Shooting stars on rings around the island (the same each flight).
    this.skyStars = [];
    for (let i = 0; i < SKY_STARS; i++) {
      const a = (i / SKY_STARS) * Math.PI * 2 + 0.35, r = 24 + (i % 3) * 11;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 6;
      this.skyStars.push({ pos: new THREE.Vector3(x, Math.max(0, s.groundAt(x, z)) + 11 + (i % 4) * 2.2, z), got: false, pop: -1 });
    }
    this.sky.visible = true;
    this._fogIn();
    this.obj.active = false; this.obj.iconHolder.visible = false; if (this.obj.labelEl) this.obj.labelEl.style.display = 'none';
    s.player.userData.riding = true; s.player.userData.rideLift = 0;
  }
  // Session 2: straight up, spiralling, then `onUp` loads the islands in the clouds.
  soar(onUp) {
    this.fly = { stage: 'soar', t: 0, onUp, leaf: 0 };
    this.pos.copy(this.z.position); this.yaw = this.restYaw; this.pitch = 0; this.roll = 0;
    this.obj.active = false; this.obj.iconHolder.visible = false; if (this.obj.labelEl) this.obj.labelEl.style.display = 'none';
    this.s.player.userData.riding = true; this.s.player.userData.rideLift = 0;
  }
  // While the hero is in the clouds, Zéphyr waits (out of sight: the island is hidden).
  park() { this._endRide(false); }
  // Back from the clouds: the hero comes down under the hang-glider, by the nest. "Pouf!"
  glideDown(onLanded) {
    const s = this.s;
    this._endRide(false);
    this.glide = { t: 0, onLanded, from: new THREE.Vector3(LAND_AT.x - 2, s.groundAt(LAND_AT.x, LAND_AT.z) + 13, LAND_AT.z + 9), to: new THREE.Vector3(LAND_AT.x, s.groundAt(LAND_AT.x, LAND_AT.z), LAND_AT.z) };
    this.glider ??= (() => { const gl = buildHangGlider(); s.scene.add(gl); return gl; })();
    this.glider.visible = true; this.glider.scale.setScalar(1);
    s.player.userData.hangGlide = true;
  }
  stop() { if (this.riding) { const f = this.fly, gl = this.glide; this._endRide(true); if (gl) gl.onLanded?.(); else if (f?.stage === 'land' || f?.stage === 'home' || f?.stage === 'fly') this.onLanded?.(f.caught ?? 0); } }
  _endRide(placeHero) {
    const s = this.s;
    this.fly = null; this.glide = null;
    this.sky.visible = false;
    this._fogOut();
    if (this.glider) this.glider.visible = false;
    s.player.userData.riding = false; s.player.userData.hangGlide = false;
    s.player.rotation.set(0, s.player.rotation.y, 0);
    this.setAwake(this.awake);
    this.obj.active = true; this.obj.iconHolder.visible = true; if (this.obj.labelEl) this.obj.labelEl.style.display = '';
    if (placeHero) { s.player.position.set(NEST.x, s.groundAt(NEST.x, NEST.z + 3.8), NEST.z + 3.8); s.player.rotation.y = Math.PI; s.playerVY = 0; }
  }
  // The camera sees less far while flying (fog, far plane): the frame stays light on the iPad.
  _fogIn() {
    const s = this.s, f = s.scene.fog;
    if (this.fogSaved) return;
    this.fogSaved = { near: f?.near, far: f?.far, cam: s.camera.far };
    if (f) { f.near = 30; f.far = 72; }
    s.camera.far = 78; s.camera.updateProjectionMatrix();
  }
  _fogOut() {
    const s = this.s, f = s.scene.fog, sv = this.fogSaved;
    if (!sv) return;
    this.fogSaved = null;
    if (f) { f.near = sv.near; f.far = sv.far; }
    s.camera.far = sv.cam; s.camera.updateProjectionMatrix();
  }
  _forward(out = new THREE.Vector3()) { return out.set(Math.sin(this.yaw) * Math.cos(this.pitch), -Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)); }
  // The joystick (and the arrow keys): left/right turn, up/down climb. Nothing for a moment: autopilot.
  _input() {
    const s = this.s;
    let jx = s.joystick?.active ? s.joystick.x : 0, jy = s.joystick?.active ? s.joystick.y : 0;
    const k = s.keys ?? {};
    if (k.arrowleft || k.a || k.q) jx -= 1;
    if (k.arrowright || k.d) jx += 1;
    if (k.arrowup || k.w || k.z) jy += 1;
    if (k.arrowdown || k.s) jy -= 1;
    return [Math.max(-1, Math.min(1, jx)), Math.max(-1, Math.min(1, jy))];
  }
  _nextStar() {
    const f = this._forward(this._fw ??= new THREE.Vector3());
    let best = null, bs = Infinity;
    for (const st of this.skyStars) {
      if (st.got) continue;
      const d = st.pos.distanceTo(this.pos);
      const ahead = (st.pos.x - this.pos.x) * f.x + (st.pos.z - this.pos.z) * f.z;
      const score = d - Math.max(-8, Math.min(ahead, 12)) * 1.2 + (ahead < 0 && d < 9 ? 40 : 0);
      if (score < bs) { bs = score; best = st; }
    }
    return best;
  }
  _steerTo(target, dt, turn = 1.3) {
    const want = Math.atan2(target.x - this.pos.x, target.z - this.pos.z);
    let d = want - this.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const step = Math.max(-turn * dt, Math.min(turn * dt, d));
    this.yaw += step;
    return step / Math.max(dt, 1e-4);
  }
  rideStep(dt) {
    const s = this.s;
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6); // (nothing bites a hero up in the air)
    if (this.glide) { this._glideStep(dt); return; }
    const f = this.fly;
    if (!f) return;
    f.t += dt;
    let turnRate = 0, flapK = 1, flapSpeed = 9;
    const ground = (x, z) => Math.max(0, s.groundAt(x, z));
    if (f.stage === 'takeoff') {
      // Up from the nest, wings beating hard, the leaves fly.
      const k = Math.min(1, f.t / 2.2);
      const fw = this._forward(this._fw2 ??= new THREE.Vector3());
      this.pos.set(this.from.x + fw.x * k * k * 14, this.from.y + (1 - Math.pow(1 - k, 2)) * 10, this.from.z + fw.z * k * k * 14);
      this.pitch = -0.35 * Math.sin(k * Math.PI);
      flapSpeed = 14; flapK = 1.2;
      f.leaf -= dt;
      if (f.leaf <= 0 && k < 0.7) { f.leaf = 0.12; for (const c of ['#5aa83a', '#8acb4a', '#c8a83a']) s.particleBurst(new THREE.Vector3(NEST.x + (Math.random() - 0.5) * 6, this.base.y + 0.6, NEST.z + (Math.random() - 0.5) * 6), c, 6); }
      if (f.t > 0.6 && !f.leavesSaid) { f.leavesSaid = true; this.onLeaves?.(); }
      if (k >= 1) { f.stage = 'fly'; f.t = 0; this.onFly?.(); }
    } else if (f.stage === 'fly') {
      const speed = 11;
      const [jx, jy] = f.auto ? [0, 0] : this._input();
      if (jx || jy) f.idle = 0; else f.idle += dt;
      const home = Math.hypot(this.pos.x, this.pos.z) > 58;
      let climb = 0;
      if (home) turnRate = this._steerTo(new THREE.Vector3(0, 0, -4), dt, 1.6);
      else if (f.idle > 1.2) {
        // Autopilot: towards the next shooting star (a child who does not steer still catches them).
        const st = this._nextStar();
        if (st) { turnRate = this._steerTo(st.pos, dt, 1.25); climb = Math.max(-1, Math.min(1, (st.pos.y - this.pos.y) * 0.4)); }
      } else { turnRate = -jx * 1.6; this.yaw += turnRate * dt; climb = jy; }
      const minY = ground(this.pos.x, this.pos.z) + 7, maxY = Math.max(minY + 4, 26);
      this.pitch += ((-climb * 0.35) - this.pitch) * Math.min(1, dt * 3);
      const fw = this._forward(this._fw2 ??= new THREE.Vector3());
      this.pos.addScaledVector(fw, speed * dt);
      this.pos.y += climb * 4 * dt;
      if (this.pos.y < minY) this.pos.y += Math.min(minY - this.pos.y, 6 * dt);
      if (this.pos.y > maxY) this.pos.y = maxY;
      f.left -= dt;
      if (f.left <= 10 && !f.said10 && f.seconds > 15) { f.said10 = true; this.onTen?.(); }
      if (f.left <= 0) { f.stage = 'home'; f.t = 0; this.onHome?.(); }
      flapSpeed = 7 + climb * 3; flapK = 0.8 + Math.max(0, climb) * 0.4;
    } else if (f.stage === 'home') {
      // Back to the nest: in front of it, then down.
      const ap = this._approach ??= new THREE.Vector3();
      ap.set(NEST.x - Math.sin(this.restYaw) * 9, this.base.y + 5, NEST.z - Math.cos(this.restYaw) * 9);
      turnRate = this._steerTo(ap, dt, 1.8);
      const fw = this._forward(this._fw2 ??= new THREE.Vector3());
      this.pitch += (0 - this.pitch) * Math.min(1, dt * 3);
      this.pos.addScaledVector(fw, 11 * dt);
      this.pos.y += (ap.y - this.pos.y) * Math.min(1, dt * 0.8);
      if (Math.hypot(this.pos.x - ap.x, this.pos.z - ap.z) < 3 || f.t > 14) { f.stage = 'land'; f.t = 0; this.from = this.pos.clone(); this.fromYaw = this.yaw; }
    } else if (f.stage === 'land') {
      const k = Math.min(1, f.t / 1.8), e = 1 - Math.pow(1 - k, 3);
      const to = this._restPos ??= new THREE.Vector3(NEST.x, this.base.y + 0.12, NEST.z);
      this.pos.lerpVectors(this.from, to, e);
      let dy = this.restYaw - this.fromYaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      this.yaw = this.fromYaw + dy * e; this.pitch = -0.25 * Math.sin(k * Math.PI);
      flapSpeed = 13; flapK = 1.1 - k;
      f.leaf -= dt;
      if (f.leaf <= 0 && k > 0.5) { f.leaf = 0.15; s.particleBurst(new THREE.Vector3(NEST.x + (Math.random() - 0.5) * 5, this.base.y + 0.5, NEST.z + (Math.random() - 0.5) * 5), '#8acb4a', 6); }
      if (k >= 1) { const caught = f.caught; this._endRide(true); this.onLanded?.(caught); return; }
    } else if (f.stage === 'soar') {
      // Session 2: a spiral straight up into the clouds.
      const k = f.t / 3.2;
      this.yaw += dt * 2.2;
      this.pos.x = NEST.x + Math.sin(f.t * 2.2) * Math.min(4, f.t * 3);
      this.pos.z = NEST.z + Math.cos(f.t * 2.2) * Math.min(4, f.t * 3);
      this.pos.y = this.base.y + 0.12 + k * k * 34;
      this.pitch = -0.5 * Math.min(1, f.t);
      flapSpeed = 15; flapK = 1.2;
      f.leaf -= dt;
      if (f.leaf <= 0 && f.t < 1.2) { f.leaf = 0.1; s.particleBurst(new THREE.Vector3(NEST.x + (Math.random() - 0.5) * 6, this.base.y + 0.6, NEST.z + (Math.random() - 0.5) * 6), '#8acb4a', 6); }
      if (this.pos.y > this.base.y + 26 && !f.called) { f.called = true; const cb = f.onUp; f.onUp = null; cb?.(); }
    }
    this.roll += ((-turnRate * 0.45) - this.roll) * Math.min(1, dt * 4);
    this._place(dt, flapSpeed, flapK);
    // Shooting stars: caught by flying into them (a little magnet helps).
    if (f.stage === 'fly' || f.stage === 'home') for (const st of this.skyStars) {
      if (st.got) continue;
      const d = st.pos.distanceTo(this.pos);
      if (d < 6 && dt > 0) st.pos.lerp(this.pos, Math.min(1, dt * 1.6));
      if (d < 3.2) { st.got = true; st.pop = 0; f.caught++; this.onStar?.(f.caught, st.pos.clone()); }
    }
    this._layoutSky(dt);
  }
  // Zéphyr where he flies, the hero on his saddle.
  _place(dt, flapSpeed, flapK) {
    const s = this.s, z = this.z;
    z.position.copy(this.pos);
    z.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ');
    this.flapT = (this.flapT ?? 0) + dt * flapSpeed;
    flap(z, this.flapT, flapK);
    z.updateMatrixWorld();
    const seat = (this._seat ??= new THREE.Vector3()).copy(SEAT);
    z.localToWorld(seat);
    s.player.position.copy(seat);
    s.player.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ');
    s.player.userData.isMoving = false;
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
  }
  _glideStep(dt) {
    const s = this.s, gl = this.glide;
    gl.t += dt;
    const k = Math.min(1, gl.t / 3.6), e = 1 - Math.pow(1 - k, 2);
    const p = s.player.position;
    p.lerpVectors(gl.from, gl.to, e);
    p.x += Math.sin(gl.t * 2.4) * 0.6 * (1 - k);
    s.player.rotation.set(0, Math.atan2(gl.to.x - gl.from.x, gl.to.z - gl.from.z), Math.sin(gl.t * 2.4) * 0.15 * (1 - k), 'YXZ');
    s.player.userData.isMoving = false; s.player.userData.hangGlide = true;
    s.playerVY = 0; s.onGround = false;
    this.glider.position.set(p.x, p.y + 2.25, p.z);
    this.glider.rotation.set(-0.12, s.player.rotation.y, s.player.rotation.z, 'YXZ');
    if (k >= 1) {
      const cb = gl.onLanded;
      this.glide = null;
      this.glider.visible = false;
      s.player.userData.hangGlide = false; s.player.userData.riding = false;
      s.player.rotation.set(0, s.player.rotation.y, 0);
      s.onGround = true;
      for (const c of ['#ffffff', '#e8f0ff']) s.particleBurst(p.clone().setY(p.y + 0.3), c, 22);
      cb?.();
    }
  }
  // The dog waits by the nest (he does not fly).
  seatDog(pet) {
    const x = NEST.x + 3.2, z = NEST.z + 3.4;
    pet.mesh.position.set(x, this.s.groundAt(x, z), z);
    pet.mesh.rotation.y = Math.atan2(this.s.player.position.x - x, this.s.player.position.z - z);
    pet.obj.worldPos.copy(pet.mesh.position);
  }
  // Behind and above Zéphyr while flying; the usual camera otherwise.
  updateCamera(dt) {
    const f = this.fly, s = this.s;
    if (!f || f.stage === 'land') return false;
    const fw = this._forward(this._fw3 ??= new THREE.Vector3());
    const back = f.stage === 'soar' ? 12 : 9.5, up = f.stage === 'soar' ? 6 : 3.6;
    const goal = (this._cg ??= new THREE.Vector3()).set(this.pos.x - Math.sin(this.yaw) * back, this.pos.y + up, this.pos.z - Math.cos(this.yaw) * back);
    goal.y = Math.max(goal.y, Math.max(0, s.groundAt(goal.x, goal.z)) + 2);
    const k = 1 - Math.pow(0.02, dt);
    s.camera.position.lerp(goal, f.t < 0.05 && f.stage === 'takeoff' ? 0.2 : k);
    const look = (this._cl ??= new THREE.Vector3()).copy(this.pos).addScaledVector(fw, 6);
    look.y += 0.8;
    s.camera.lookAt(look);
    s.camTarget.set(this.pos.x, this.pos.y + 0.6, this.pos.z);
    return true;
  }
  _layoutSky(dt) {
    const d = this._d;
    this.skyStars.forEach((st, i) => {
      if (st.got && st.pop < 0) { d.position.set(0, -500, 0); d.scale.setScalar(0.0001); }
      else {
        d.position.copy(st.pos);
        if (st.got) { st.pop += dt; d.scale.setScalar(Math.max(0.01, 1 + st.pop * 4) * (st.pop < 0.25 ? 1 : 0.0001)); if (st.pop > 0.25) st.pop = -1; } else d.scale.setScalar(1 + Math.sin(this.t * 6 + i) * 0.12);
        d.rotation.set(0, this.t * 2 + i, 0);
      }
      d.updateMatrix();
      this.sky.setMatrixAt(i, d.matrix);
    });
    this.sky.instanceMatrix.needsUpdate = true;
  }
  // ----- the three shooting stars fallen around the nest -----
  // on[i]: still to send back. drop: they come down from the sky with a sparkle trail.
  setFallen(on, animate = false) {
    this.fall.forEach((f, i) => {
      const was = f.on;
      f.on = !!on[i];
      if (f.on && !was && animate) f.drop = 0;
      this.fallObjs[i].active = f.on;
    });
    this._layoutFall();
  }
  sendStar(i) {
    const f = this.fall[i];
    f.on = false; f.up = 0;
    this.fallObjs[i].active = false;
    for (const c of ['#ffe36a', '#ffffff']) this.s.particleBurst(f.pos, c, 20);
  }
  _layoutFall() {
    const d = this._d2 ??= new THREE.Object3D();
    this.fall.forEach((f, i) => {
      if (!f.on && f.up < 0) { d.position.set(0, -500, 0); d.scale.setScalar(0.0001); }
      else {
        d.position.copy(f.pos);
        if (f.drop >= 0) d.position.y += Math.pow(1 - Math.min(1, f.drop / 1.4), 2) * 30;
        else if (f.up >= 0) d.position.y += f.up * f.up * 18;
        else d.position.y += Math.sin(this.t * 2 + i) * 0.15;
        d.scale.setScalar(f.up >= 0 ? Math.max(0.05, 1 - f.up * 0.6) : 1);
        d.rotation.set(0, this.t * 1.6 + i, 0);
      }
      d.updateMatrix();
      this.fallMesh.setMatrixAt(i, d.matrix);
    });
    this.fallMesh.instanceMatrix.needsUpdate = true;
  }
  // Every frame on the island.
  update(dt) {
    this.t += dt;
    const s = this.s, z = this.z, p = s.player.position;
    this.g.visible = this.riding || Math.hypot(p.x - NEST.x, p.z - NEST.z) < 75;
    if (!this.fly) {
      if (this.wakeT >= 0) {
        // Waking: stretch (up), a big flap, a hop… "couic!"
        this.wakeT += dt;
        const w = this.wakeT;
        z.position.set(NEST.x, this.base.y + 0.12 + Math.max(0, Math.sin(Math.min(1, (w - 0.9) / 0.7) * Math.PI)) * 1.4 * (w > 0.9 ? 1 : 0), NEST.z);
        z.scale.set(1.15, 1.15 * (1 + Math.sin(Math.min(w, 0.8) / 0.8 * Math.PI) * 0.12), 1.15);
        this.flapT = (this.flapT ?? 0) + dt * 12;
        flap(z, this.flapT, w > 0.5 && w < 2.2 ? 1 : 0);
        z.rotation.set(w > 0.9 && w < 1.6 ? -0.3 : 0, this.restYaw, 0, 'YXZ');
        if (w > 1.25 && !this.couicDone) { this.couicDone = true; for (const c of ['#7ae8e0', '#ffffff', '#ffe36a']) s.particleBurst(z.position.clone().setY(z.position.y + 2.2), c, 24); this.onCouic?.(); }
        if (w > 2.4) { this.wakeT = -1; this.couicDone = false; z.scale.setScalar(1.15); this._rest(); }
      } else if (!this.glide) {
        // Asleep: breathing slowly, the head low. Awake: looking around, a little flap now and then.
        const b = Math.sin(this.t * (this.awake ? 2 : 1.2));
        z.position.y = this.base.y + 0.12 + (this.awake ? Math.max(0, Math.sin(this.t * 0.7) - 0.9) * 3 : -0.12);
        z.scale.set(1.15, 1.15 * (1 + b * 0.02), 1.15 * (1 + b * 0.015));
        z.rotation.set(this.awake ? 0 : 0.12, this.restYaw + (this.awake ? Math.sin(this.t * 0.5) * 0.25 : 0), 0, 'YXZ');
        this.flapT = (this.flapT ?? 0) + dt * 10;
        flap(z, this.flapT, this.awake && Math.sin(this.t * 0.7) > 0.9 ? 0.8 : 0);
      }
    }
    for (const f of this.fall) {
      if (f.drop >= 0) { f.drop += dt; if (Math.random() < dt * 30) s.particleBurst(f.pos.clone().setY(f.pos.y + Math.pow(1 - Math.min(1, f.drop / 1.4), 2) * 30), '#ffe36a', 3); if (f.drop > 1.4) { f.drop = -1; s.particleBurst(f.pos, '#ffffff', 16); } }
      if (f.up >= 0) { f.up += dt; if (f.up > 1.6) f.up = -1; }
    }
    this._layoutFall();
  }
}

// ===== The islands in the clouds =====
// Islands: [x, z, radius, top height] (local). A: Zéphyr lands; D: the cloud chest.
const ISLANDS = [[0, 0, 6, 0], [-4, -17, 5.5, 1], [6, -31, 5.5, 2], [-1, -46, 6.5, 3]];
const SHEEP_ON = [1, 2];
const PERCH = [-2.6, -1.2];
const SPAWN = [0.6, 2.4];

export class SkyWorld {
  constructor(scene3D, { state, first = true } = {}) {
    this.s = scene3D;
    this.id = 'sky';
    this.state = state;
    this.first = first;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.colliders = [];
    this.t = 0;
    this.open = [false, false, false]; // the bridges of this visit
    this.grow = [-1, -1, -1];
    this.env = { bg: 0x9ad4ff, fog: 0xbfe4ff, near: 45, far: 150, ambient: 0.3, ambientColor: 0xffffff, hemi: 0.45, hemiSky: 0xdff2ff, hemiGround: 0x7a90a8, sun: 1.2, sunColor: 0xfff6e0 };
    this.camDist = 16; this.camElev = 0.72;
  }
  _w(x, z, dy = 0) { return new THREE.Vector3(x + SKY_ORIGIN.x, this._h(x, z) + SKY_ORIGIN.y + dy, z + SKY_ORIGIN.z); }
  // Local height: the island under (x, z), or a bridge, or the empty sky far below.
  _h(x, z) {
    for (const [ix, iz, r, h] of ISLANDS) if (Math.hypot(x - ix, z - iz) < r) return h;
    for (let k = 0; k < BRIDGES; k++) { if (!this.open[k]) continue; const b = this._bridge(k, x, z); if (b) return b.y; }
    return -40;
  }
  // Is (x, z) on bridge k? Its height there (a gentle rainbow hump).
  _bridge(k, x, z) {
    const [ax, az, ar, ah] = ISLANDS[k], [bx, bz, br, bh] = ISLANDS[k + 1];
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const s0 = ar - 0.8, s1 = L - br + 0.8;
    const t = (x - ax) * ux + (z - az) * uz, side = Math.abs(-(x - ax) * uz + (z - az) * ux);
    if (t < s0 - 0.2 || t > s1 + 0.2 || side > 1.25) return null;
    const u = Math.max(0, Math.min(1, (t - s0) / (s1 - s0)));
    return { y: ah + (bh - ah) * u + Math.sin(u * Math.PI) * 1.1, u };
  }
  groundAt(x, z) { return this._h(x - SKY_ORIGIN.x, z - SKY_ORIGIN.z) + SKY_ORIGIN.y; }
  blocked(x, z, y) {
    const lx = x - SKY_ORIGIN.x, lz = z - SKY_ORIGIN.z, p = this.s.player?.position;
    const h = this._h(lx, lz);
    if (h < -20) { this.onEdge?.(); return true; }
    const above = y === undefined ? 0 : y - (h + SKY_ORIGIN.y);
    if (roundBlocked(this.colliders, lx, lz, above, p && p.x - SKY_ORIGIN.x, p && p.z - SKY_ORIGIN.z)) return true;
    return y !== undefined && h + SKY_ORIGIN.y - y > 0.9;
  }

  build() {
    this._islands();
    this._clouds();
    this._stones();
    this._bridges();
    this._sheep();
    this._chest();
    this.z = buildZephyr();
    this.z.scale.setScalar(1.15);
    this.root.add(this.z);
    this.perch = this._w(...PERCH);
    this.zObj = this._obj({ kind: 'skyzephyr', at: PERCH, iconY: 3.2, reach: 3.2, hitRadius: 1.6 });
    this.colliders.push({ x: PERCH[0], z: PERCH[1], r: 1.4, h: 3 });
    this.glider = buildHangGlider();
    this.root.add(this.glider);
  }
  _obj(spec) {
    const p = this._w(...spec.at);
    const o = this.s._addInteractable({ world: 'sky', worldPos: p, iconY: 1.6, ...spec });
    this.objs.push(o);
    return o;
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  // Floating islands: very green grass on top, earth and rock underneath, flowers, little round trees.
  _islands() {
    const geos = [], O = SKY_ORIGIN;
    ISLANDS.forEach(([x, z, r, h], i) => {
      const cx = x + O.x, cz = z + O.z, cy = h + O.y;
      geos.push(cyl(r, r, 0.5, 0x5ee04a, cx, cy - 0.25, cz, 16), cyl(r, r * 0.95, 0.6, 0x8a5a32, cx, cy - 0.8, cz, 16));
      const cone = new THREE.ConeGeometry(r * 0.95, r * 1.5, 12).toNonIndexed(); cone.rotateX(Math.PI); cone.translate(cx, cy - 1.1 - r * 0.75, cz); geos.push(colorize(cone, 0x7a6a5a));
      const c2 = new THREE.ConeGeometry(r * 0.5, r * 0.8, 8).toNonIndexed(); c2.rotateX(Math.PI); c2.translate(cx + r * 0.2, cy - 1.1 - r * 1.5 - 0.3, cz - r * 0.1); geos.push(colorize(c2, 0x6a5a4a));
      for (let k = 0; k < 9; k++) { const a = hash(i, k) * 6.28, d = 1 + hash(i, k + 20) * (r - 1.6); geos.push(box(0.18, 0.18, 0.18, [0xff6a8a, 0xffe14a, 0xffffff, 0xb07aff][k % 4], cx + Math.cos(a) * d, cy + 0.12, cz + Math.sin(a) * d)); }
      for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.28 + hash(i, 40 + k); geos.push(blob(0.9 + hash(i, 50 + k) * 0.6, 0xffffff, cx + Math.cos(a) * (r + 0.2), cy - 1.6, cz + Math.sin(a) * (r + 0.2), 0.55, i * 10 + k)); }
      // A little round tree (not on the paths, not by the stones).
      const ta = 2.2 + i * 1.3, tx = Math.cos(ta) * (r - 1.6), tz = Math.sin(ta) * (r - 1.6);
      geos.push(box(0.3, 1.2, 0.3, 0x7a5232, cx + tx, cy + 0.6, cz + tz), blob(0.95, 0x4ac83a, cx + tx, cy + 1.7, cz + tz, 0.9, 70 + i));
      this.colliders.push({ x: x + tx, z: z + tz, r: 0.6, h: 3 });
    });
    this.islandMesh = this._static(new THREE.Mesh(merge(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })));
  }
  // The sea of clouds far below, and big puffs round about.
  _clouds() {
    const geos = [], O = SKY_ORIGIN;
    for (let i = 0; i < 70; i++) { const a = hash(i, 91) * 6.28, d = 8 + hash(i, 92) * 80; geos.push(blob(4 + hash(i, 93) * 5, i % 5 ? 0xffffff : 0xeef4ff, O.x + Math.cos(a) * d, O.y - 16 - hash(i, 94) * 4, O.z - 20 + Math.sin(a) * d, 0.4, 200 + i)); }
    for (let i = 0; i < 14; i++) { const a = hash(i, 95) * 6.28, d = 48 + hash(i, 96) * 40; geos.push(blob(3 + hash(i, 97) * 3, 0xffffff, O.x + Math.cos(a) * d, O.y - 4 + hash(i, 98) * 12, O.z - 20 + Math.sin(a) * d, 0.5, 300 + i)); }
    this._static(new THREE.Mesh(merge(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.12 })));
  }
  // The rainbow stones: one on each of the first three islands, on the edge facing the next one.
  _edge(k, out) { const [ax, az, ar] = ISLANDS[k], [bx, bz] = ISLANDS[k + 1], L = Math.hypot(bx - ax, bz - az); return out ? [ax + ((bx - ax) / L) * (ar - 1.2) + ((bz - az) / L) * 1.9, az + ((bz - az) / L) * (ar - 1.2) - ((bx - ax) / L) * 1.9] : null; }
  _stones() {
    const geos = [], glow = [];
    this.stoneAt = [0, 1, 2].map((k) => this._edge(k, true));
    this.stoneAt.forEach(([x, z]) => {
      const p = this._w(x, z);
      geos.push(box(0.8, 0.7, 0.8, 0x9a9aa8, p.x, p.y + 0.35, p.z), box(0.6, 0.2, 0.6, 0xb0b0bc, p.x, p.y + 0.8, p.z));
      [0xff4a4a, 0xff9a2a, 0xffe14a, 0x4ad84a, 0x4aa8ff, 0xa86aff].forEach((c, i) => glow.push(box(0.09, 0.6 + (i % 3) * 0.12, 0.09, c, p.x - 0.22 + i * 0.09, p.y + 1.2, p.z)));
      this.colliders.push({ x, z, r: 0.6, h: 1.5 });
    });
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.9 })));
    this.crystals = new THREE.Mesh(merge(glow), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.3 }));
    this.root.add(this.crystals);
    this.stoneObjs = this.stoneAt.map((at, k) => this._obj({ kind: 'skystone', stone: k, at, iconY: 2.1, reach: 2.6, hitRadius: 1.0 }));
  }
  // The rainbow bridges (hidden until their word): six coloured stripes along a gentle hump.
  _bridges() {
    this.bridgeMeshes = [0, 1, 2].map((k) => {
      const [ax, az, ar, ah] = ISLANDS[k], [bx, bz, br, bh] = ISLANDS[k + 1];
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      const s0 = ar - 0.8, s1 = L - br + 0.8, len = s1 - s0, N = 14, cols = [0xff4a4a, 0xff9a2a, 0xffe14a, 0x4ad84a, 0x4aa8ff, 0xa86aff];
      const geos = [];
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N, um = (u0 + u1) / 2;
        const y0 = ah + (bh - ah) * u0 + Math.sin(u0 * Math.PI) * 1.1, y1 = ah + (bh - ah) * u1 + Math.sin(u1 * Math.PI) * 1.1;
        const seg = len / N, slope = Math.atan2(y1 - y0, seg);
        cols.forEach((c, j) => geos.push(box(0.38, 0.14, seg + 0.04, c, -0.95 + j * 0.38, (y0 + y1) / 2 - 0.07 - ah, um * len, -slope)));
      }
      const m = new THREE.Mesh(merge(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
      m.position.set(ax + (dx / L) * s0 + SKY_ORIGIN.x, ah + SKY_ORIGIN.y, az + (dz / L) * s0 + SKY_ORIGIN.z);
      m.rotation.y = Math.atan2(dx, dz);
      m.visible = false;
      this.root.add(m);
      return m;
    });
  }
  openBridge(k) { this.open[k] = true; this.grow[k] = 0; this.bridgeMeshes[k].visible = true; this.bridgeMeshes[k].scale.z = 0.01; this.stoneObjs[k].active = false; }
  // Cloud sheep: a fluffy white body of puffs, a grey face; they wander on their island.
  _sheep() {
    this.sheep = SHEEP_ON.map((isl, k) => {
      const [x, z, r] = ISLANDS[isl];
      const g = new THREE.Mesh(merge([
        blob(0.55, 0xffffff, 0, 0.75, 0, 0.8, 400 + k), blob(0.42, 0xffffff, 0.35, 0.85, -0.3, 0.8, 410 + k), blob(0.42, 0xf4f8ff, -0.35, 0.82, -0.25, 0.8, 420 + k), blob(0.4, 0xffffff, 0, 1.05, -0.1, 0.8, 430 + k), blob(0.38, 0xf4f8ff, 0, 0.8, -0.55, 0.8, 440 + k),
        box(0.34, 0.34, 0.32, 0x5a5a66, 0, 0.9, 0.55), box(0.08, 0.08, 0.03, 0xffffff, -0.09, 0.96, 0.72), box(0.08, 0.08, 0.03, 0xffffff, 0.09, 0.96, 0.72), box(0.04, 0.04, 0.02, 0x111111, -0.09, 0.96, 0.735), box(0.04, 0.04, 0.02, 0x111111, 0.09, 0.96, 0.735),
        box(0.14, 0.08, 0.16, 0x5a5a66, -0.22, 1.05, 0.5, 0, 0, 0.6), box(0.14, 0.08, 0.16, 0x5a5a66, 0.22, 1.05, 0.5, 0, 0, -0.6),
        ...[[-0.22, 0.25], [0.22, 0.25], [-0.22, -0.3], [0.22, -0.3]].map(([lx, lz]) => box(0.11, 0.4, 0.11, 0x5a5a66, lx, 0.2, lz)),
      ]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
      g.castShadow = false;
      const home = [x + 1.5, z + 1.2];
      this.root.add(g);
      const o = this._obj({ kind: 'skysheep', sheep: k, at: home, iconY: 1.8, reach: 2.4, hitRadius: 1.0 });
      return { g, home, isl, r, a: hash(k, 5) * 6, pouf: -1, o };
    });
  }
  pouf(k) { const sh = this.sheep[k]; sh.pouf = 0; for (const c of ['#ffffff', '#e8f4ff']) this.s.particleBurst(sh.g.position.clone().setY(sh.g.position.y + 0.8), c, 34); }
  // The cloud chest on the last island.
  _chest() {
    const at = [ISLANDS[3][0] + 0.5, ISLANDS[3][1] - 1.8], p = this._w(...at);
    this.chestBase = p;
    this._static(new THREE.Mesh(merge([box(1.2, 0.7, 0.8, 0xf8fbff, p.x, p.y + 0.35, p.z), box(1.24, 0.1, 0.84, 0xf2c84b, p.x, p.y + 0.66, p.z), box(0.18, 0.72, 0.84, 0xf2c84b, p.x, p.y + 0.36, p.z), blob(0.45, 0xffffff, p.x - 0.7, p.y + 0.2, p.z + 0.3, 0.6, 501), blob(0.4, 0xffffff, p.x + 0.7, p.y + 0.2, p.z + 0.35, 0.6, 502)]), MAT({ roughness: 0.6 })));
    this.lid = new THREE.Mesh(merge([box(1.2, 0.3, 0.8, 0xf8fbff, 0, 0.15, 0.4), box(1.24, 0.08, 0.84, 0xf2c84b, 0, 0.3, 0.4), box(0.2, 0.2, 0.1, 0xf2c84b, 0, 0.1, 0.82)]), MAT({ roughness: 0.6 }));
    this.lid.position.set(p.x, p.y + 0.7, p.z - 0.4);
    this.root.add(this.lid);
    this.colliders.push({ x: at[0], z: at[1], r: 0.8, h: 1.2 });
    this.chestObj = this._obj({ kind: 'skychest', at, iconY: 1.6, reach: 2.6, hitRadius: 1.0 });
    this.lidOpen = -1;
  }
  openChest() { this.lidOpen = 0; this.chestObj.active = false; for (const c of ['#ffe36a', '#ffffff', '#7ae8e0']) this.s.particleBurst(this.chestBase.clone().setY(this.chestBase.y + 1), c, 30); }

  // ===== The hero arrives on Zéphyr's back =====
  spawn() {
    const s = this.s, p = this._w(...SPAWN);
    s.autoWalk = null; s.playerVY = 0;
    s.player.position.copy(p);
    s.player.rotation.set(0, Math.PI * 0.9, 0);
    s.player.userData.riding = false;
    if (s.pet?.tamed) s.pet.mesh.position.copy(this._w(SPAWN[0] + 1, SPAWN[1] + 0.8));
    s.interiorFactor = 0; s.activeHouse = null;
    s.camTarget.set(p.x, p.y + 0.6, p.z);
    s._updateCamera?.(5);
    this.lastSafe = p.clone();
    this.ride = null;
    this._perchZ();
  }
  _perchZ() { this.z.position.copy(this.perch).setY(this.perch.y + 0.05); this.z.rotation.set(0, 0.5, 0, 'YXZ'); this.z.userData.lids.visible = false; }
  // Home: Zéphyr comes to the hero, a looping, the jump, the hang-glider… then `onDone` (back to the island).
  rideHome(onDone, cb = {}) {
    const s = this.s;
    this.ride = { stage: 'come', t: 0, onDone, cb, from: this.z.position.clone(), yaw: this.z.rotation.y };
    this.zObj.active = false;
    for (const o of this.objs) if (o.kind === 'skysheep') o.active = false;
    s.player.userData.isMoving = false;
  }
  get riding() { return !!this.ride; }
  rideStep(dt) {
    const r = this.ride, s = this.s, z = this.z;
    if (!r) return;
    s.autoWalk = null;
    r.t += dt;
    const p = s.player.position;
    this.flapT = (this.flapT ?? 0) + dt * 12;
    if (r.stage === 'come') {
      // He flies over to the hero (a little arc).
      const k = Math.min(1, r.t / 2.0), e = k * k * (3 - 2 * k);
      const to = (r.to ??= p.clone().add(new THREE.Vector3(Math.sin(s.player.rotation.y) * 0.1, 0.05, 0)));
      z.position.lerpVectors(r.from, to, e);
      z.position.y = r.from.y + (to.y - r.from.y) * e + Math.sin(k * Math.PI) * 4;
      z.rotation.set(0, Math.atan2(to.x - r.from.x, to.z - r.from.z) || r.yaw, 0, 'YXZ');
      flap(z, this.flapT, 1);
      s.player.userData.isMoving = false; s.playerVY = 0;
      if (k >= 1) { r.stage = 'mount'; r.t = 0; r.base = z.position.clone(); r.yaw = z.rotation.y; r.cb.onMount?.(); }
    } else if (r.stage === 'mount' || r.stage === 'fly' || r.stage === 'loop') {
      if (r.stage === 'mount' && r.t > 0.7) { r.stage = 'fly'; r.t = 0; r.base = z.position.clone(); }
      let pitch = 0;
      const fw = new THREE.Vector3(Math.sin(r.yaw), 0, Math.cos(r.yaw));
      if (r.stage === 'fly') {
        z.position.copy(r.base).addScaledVector(fw, r.t * r.t * 3 + r.t * 4);
        z.position.y = r.base.y + r.t * 2.5;
        pitch = -0.25;
        if (r.t > 1.4) { r.stage = 'loop'; r.t = 0; r.base = z.position.clone(); r.cb.onLoop?.(); }
      } else if (r.stage === 'loop') {
        // A full vertical circle (radius 5).
        const a = Math.min(1, r.t / 2.4) * Math.PI * 2, R = 5;
        z.position.copy(r.base).addScaledVector(fw, Math.sin(a) * R + r.t * 2);
        z.position.y = r.base.y + (1 - Math.cos(a)) * R;
        pitch = -a;
        if (r.t > 2.4) { r.stage = 'jump'; r.t = 0; r.base = z.position.clone(); r.hero = null; r.cb.onJump?.(); }
      }
      z.rotation.set(pitch, r.yaw, 0, 'YXZ');
      flap(z, this.flapT, 1);
      z.updateMatrixWorld();
      const seat = SEAT.clone(); z.localToWorld(seat);
      if (r.stage !== 'jump') {
        if (r.stage === 'mount') p.lerp(seat, Math.min(1, dt * 8)); else p.copy(seat);
        s.player.rotation.set(pitch, r.yaw, 0, 'YXZ');
        s.player.userData.riding = true; s.player.userData.rideLift = 0;
      }
      s.player.userData.isMoving = false; s.playerVY = 0; s.onGround = true;
    } else if (r.stage === 'jump') {
      // The hero lets go, the hang-glider opens, he glides down; Zéphyr flies on ahead.
      const fw = new THREE.Vector3(Math.sin(r.yaw), 0, Math.cos(r.yaw));
      r.hero ??= p.clone();
      z.position.copy(r.base).addScaledVector(fw, r.t * 10); z.position.y = r.base.y + r.t * 3;
      z.rotation.set(-0.2, r.yaw, 0, 'YXZ');
      flap(z, this.flapT, 1);
      p.copy(r.hero).addScaledVector(fw, r.t * 4);
      p.y = r.hero.y + 1.6 * Math.sin(Math.min(1, r.t / 0.6) * Math.PI / 2) - Math.max(0, r.t - 0.6) * 2.2;
      s.player.rotation.set(0, r.yaw, Math.sin(r.t * 2.5) * 0.12, 'YXZ');
      s.player.userData.riding = false; s.player.userData.hangGlide = r.t > 0.5; s.player.userData.isMoving = false;
      this.glider.visible = r.t > 0.5;
      const o = Math.min(1, Math.max(0, (r.t - 0.5) / 0.4));
      this.glider.scale.set(o, 0.4 + o * 0.6, 1);
      this.glider.position.set(p.x, p.y + 2.25, p.z);
      this.glider.rotation.set(-0.12, r.yaw, s.player.rotation.z, 'YXZ');
      s.playerVY = 0;
      if (r.t > 2.8 && !r.done) { r.done = true; r.onDone?.(); }
    }
  }
  seatDog(pet) {
    // (The dog sits behind the hero on Zéphyr's back.)
    const z = this.z; z.updateMatrixWorld();
    const p = new THREE.Vector3(0, 1.45, -0.55); z.localToWorld(p);
    pet.mesh.position.copy(p);
    pet.mesh.rotation.y = z.rotation.y;
    pet.obj.worldPos.copy(p);
  }
  updateCamera(dt) {
    const r = this.ride, s = this.s;
    if (!r || r.stage === 'come' || r.stage === 'mount') return false;
    const target = r.stage === 'jump' ? s.player.position : this.z.position;
    const goal = (this._cg ??= new THREE.Vector3()).set(target.x - Math.sin(r.yaw) * 11 + 4, target.y + 4, target.z - Math.cos(r.yaw) * 11);
    s.camera.position.lerp(goal, 1 - Math.pow(0.02, dt));
    s.camera.lookAt(target);
    s.camTarget.copy(target);
    return true;
  }
  // Every frame in the clouds.
  update(dt) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    // Fell off anyway (a big bounce): Zéphyr catches the hero and puts him back.
    if (!this.ride && p.y < SKY_ORIGIN.y - 8) { p.copy(this.lastSafe); s.playerVY = 0; this.onCatch?.(); }
    else if (!this.ride && s.onGround && this._h(p.x - SKY_ORIGIN.x, p.z - SKY_ORIGIN.z) > -20) this.lastSafe.copy(p);
    if (!this.ride) {
      // Zéphyr on his perch: looking around, a flap now and then.
      this.flapT = (this.flapT ?? 0) + dt * 10;
      flap(this.z, this.flapT, Math.sin(this.t * 0.8) > 0.92 ? 0.9 : 0);
      this.z.rotation.y = 0.5 + Math.sin(this.t * 0.4) * 0.4;
    }
    this.crystals.position.y = Math.sin(this.t * 2) * 0.06;
    // Bridges grow from their stone to the next island.
    this.grow.forEach((g, k) => { if (g < 0) return; this.grow[k] = g + dt; this.bridgeMeshes[k].scale.z = Math.min(1, 0.01 + (g / 1.2)); if (g > 1.2) this.grow[k] = -1; });
    // Cloud sheep wander a little; POUF: they burst into a cloud and come back together.
    for (const sh of this.sheep) {
      const [ix, iz] = ISLANDS[sh.isl];
      if (dt > 0 && sh.pouf < 0) sh.a += dt * 0.25;
      const lx = ix + Math.cos(sh.a) * 2.2, lz = iz + Math.sin(sh.a) * 2.2;
      const w = this._w(lx, lz);
      sh.g.position.copy(w);
      sh.g.position.y += Math.abs(Math.sin(this.t * 3 + sh.isl)) * 0.08;
      sh.g.rotation.y = sh.a + Math.PI;
      if (sh.pouf >= 0) {
        sh.pouf += dt;
        const k = sh.pouf;
        sh.g.scale.setScalar(k < 0.25 ? 1 + k * 3 : k < 1.6 ? 0.0001 : Math.min(1, (k - 1.6) / 0.5));
        if (k > 2.1) { sh.pouf = -1; sh.g.scale.setScalar(1); this.onSheepBack?.(); }
      }
      sh.o.worldPos.copy(sh.g.position);
      sh.o.hit.position.copy(sh.g.position).setY(sh.g.position.y + 0.8);
      sh.o.iconHolder.position.copy(sh.g.position).setY(sh.g.position.y + 1.8);
      this.colliders = this.colliders.filter((c) => c.sheep !== sh);
      if (sh.pouf < 0) this.colliders.push({ x: lx, z: lz, r: 0.7, h: 1.4, sheep: sh });
    }
    if (this.lidOpen >= 0) { this.lidOpen = Math.min(1, this.lidOpen + dt * 1.5); this.lid.rotation.x = -this.lidOpen * 1.9; }
  }
  dispose() {
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    const s = this.s;
    s.player.userData.riding = false; s.player.userData.hangGlide = false;
    s.player.rotation.set(0, s.player.rotation.y, 0);
    this.ride = null;
    disposeTree(this.root);
  }
}
