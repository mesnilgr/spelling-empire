// L'arc et les Clac-Os (J13, v1.31.0), asked for by the parent on 1 Dec: "des squelettes qui tirent à
// distance, un mode arc avec une visée : le joueur s'immobilise, on vise avec le joystick, 1 mot à chaque
// flèche, si le mot est bon ça part".
// Session 1 (by day): next to the forge, the shooting range. The smith makes the magic bow (a word). Bow
// mode (the 🏹 button): the hero stands still, the camera goes over his shoulder, a sight appears; the
// joystick moves it (or touch the target: the sight locks on). While aiming, everything is in slow
// motion. "Tirer" opens the word window (the world is frozen, as always); the right word and the arrow
// flies, the camera follows it in slow motion to the target. Right first time: a golden arrow (it goes
// through two targets); a corrected or copied word: a normal arrow; never "no arrow". Aim assist: the
// arrow curves to the target nearest the sight. Straw targets, balloons that pop, and an apple on the
// head of a scarecrow.
// Session 2 (at night): the Clac-Os, skeleton archers (our own design: round bones, big heads, a bit
// silly) at the edge of the wood behind the range. Their shots can be seen coming (the bow glows,
// "twang") and fly slowly; an arrow sticks in the hero's bag (a hedgehog!) and costs a heart. Hit, a
// Clac-Os falls into a heap of clacking bones, puts itself back together the wrong way (head upside
// down) and runs off; the dog steals a bone. Last, the Clac-Os chief on his rock (3 arrows) guards a chest.
// Merged, vertex-coloured meshes (one material); the arrows are reused.
import * as THREE from 'three';
import { box, beam, merge, MAT, colorize } from './mine.js';

export const RANGE = { x: -16.4, z: 0.0 }; // the shooting line (the hero stands here, facing west)
export const RACK = { x: -14.3, z: -2.7 }; // the bow rack and the range's sign, next to the forge
export const SHOTS1 = 7, CLACS = 5, CHIEF_HP = 3;
export const TARGETS = [{ x: -22.5, z: -1.4 }, { x: -25.5, z: 1.1 }, { x: -29.0, z: 0.5 }];
export const BALLOONS = [{ x: -23.8, z: 0.5, y: 3.0 }, { x: -27.0, z: -0.8, y: 3.3 }, { x: -30.8, z: -1.0, y: 2.9 }];
export const SCARE = { x: -33.0, z: 0.6 };
export const CLAC_SPOTS = [{ x: -32.0, z: -1.5 }, { x: -33.6, z: 2.4 }, { x: -35.6, z: -0.3 }, { x: -37.2, z: 2.6 }, { x: -38.2, z: -1.8 }];
export const CHIEF_AT = { x: -41.6, z: 0.6 };
const ROCK_TOP = 1.15;
const PINES = [[-47.2, -3.6, 1.1], [-48.6, 0.4, 1.25], [-46.8, -6.6, 0.95], [-50.2, 2.8, 1.05], [-51.0, -1.8, 1.2], [-49.5, -5.2, 1.0], [-45.6, 6.5, 1.1], [-42.5, -5.0, 0.9]];
const BONE = 0xf2ead8, BONE_D = 0xc9bfa6, WOOD = 0x8a5a32, WOOD_D = 0x5a3a20, STRAW = 0xe8c860;

export const AX = {
  fr: {
    name: 'L’arc et les Clac-Os',
    rack: 'Stand de tir', chest: 'Coffre du chef',
    makeTitle: 'L’arc magique', makeInstr: 'Épelle le mot pour fabriquer l’arc !',
    makeLead: 'Le forgeron va te fabriquer un arc magique ! Aide-le : épelle le mot.',
    made: 'Clang ! Clang ! Voici ton arc magique ! Vise un ballon, puis appuie sur Tirer !',
    aimHelp: 'Déplace le viseur avec le joystick, ou touche une cible avec ton doigt. Puis appuie sur Tirer !',
    aimHelp5: 'Touche une cible avec ton doigt : le viseur s’accroche. Puis appuie sur Tirer !',
    fire: 'Tirer', exit: 'Ranger l’arc',
    shotTitle: 'Une flèche !', shotInstr: 'Épelle le mot pour lancer la flèche !', shotLead: 'Une flèche ! Épelle le mot :',
    gold: 'Juste du premier coup : flèche dorée ! Elle traverse deux cibles !', normal: 'Et la flèche part !',
    balloon: 'Pop ! Le ballon a éclaté !', target: 'Toc ! En plein dans la cible !', bull: 'En plein dans le mille !',
    apple: 'La pomme ! Quel archer !',
    scare: 'L’épouvantail tremble : « Ouf ! Mes cheveux de paille se dressent sur ma tête ! »',
    scareFloat: 'Ouf !',
    pierce: 'La flèche dorée traverse deux cibles !',
    shotsLeft: (n) => `Encore ${n} flèche${n > 1 ? 's' : ''} au stand de tir !`,
    done1: 'Sept flèches ! Tu es un vrai archer ! Voici ton carquois doré, sur ton dos. Et à ton prochain retour, la nuit… les Clac-Os arrivent !',
    nothing: 'Il n’y a rien à viser ici. Va au stand de tir, à côté de la forge : suis la flèche !',
    noBow: 'Il te faut un arc ! Le forgeron t’en fabrique un au stand de tir, à côté de la forge : suis la flèche !',
    soon: 'Les Clac-Os viendront à ton prochain retour, la nuit. En attendant, entraîne-toi au stand de tir !',
    partTwo: 'Cette nuit, les Clac-Os arrivent, au bout du stand de tir ! Va au stand : un mot fera venir la nuit.',
    nightTitle: 'Faire venir la nuit', nightInstr: 'Épelle le mot pour faire venir la nuit !',
    nightLead: 'Les Clac-Os ne sortent que la nuit. Épelle le mot pour faire venir la nuit !',
    nightFalls: 'La nuit tombe… Clac, clac, clac !',
    wave: 'Clac, clac, clac ! Les Clac-Os sortent de la forêt, au bout du stand de tir ! Prends ton arc et vise-les !',
    twang: 'Attention ! Quand son arc brille, un Clac-Os va tirer. Bouge-toi, ou tire le premier !',
    twangFloat: 'Twang !',
    hedgehog: 'Aïe ! Une flèche dans ton sac ! Tu ressembles à un hérisson !',
    hedgeFloat: 'Aïe !',
    miss: 'Ouf, raté !',
    clacDown: 'Clac-patatras ! Un tas d’os ! Il se remonte… la tête à l’envers ! Et il s’enfuit !',
    clacFloat: 'Clac-patatras !',
    dogBone: (n) => `${n} a volé un os ! Il ne veut pas le rendre !`,
    clacsLeft: (n) => `Encore ${n} Clac-Os !`,
    chiefIntro: 'Voilà le chef des Clac-Os, sur son rocher ! Il faut trois flèches !',
    chiefHit: (n) => `Le chef des Clac-Os perd sa mâchoire… et la remet ! Encore ${n} flèche${n > 1 ? 's' : ''} !`,
    chiefDown: 'Le chef des Clac-Os s’écroule ! Il a laissé son coffre sur le rocher : va l’ouvrir !',
    chestTitle: 'Le coffre du chef', chestInstr: 'Épelle le mot pour ouvrir le coffre !',
    chestLead: 'Le coffre du chef des Clac-Os ! Épelle le mot pour l’ouvrir.',
    chestOpen: 'Le coffre s’ouvre ! Voici la tenue de l’archer de la nuit, avec sa capuche verte ! Et le jour se lève.',
    chestAgain: 'Tu as battu tous les Clac-Os ! Ils reviendront une autre nuit.',
    hurt: (h) => `Il te reste ${h} cœur${h > 1 ? 's' : ''}.`,
    ko: 'Aïe ! Trop de flèches ! Retour à la maison… Les Clac-Os t’attendent encore au stand de tir.',
    notYet: 'pas encore commencé : va au stand de tir, à côté de la forge',
    lines1: (bow, shots, gold) => `🏹 Arc magique : ${bow ? '✓' : '…'} · flèches au stand : ${Math.min(shots, SHOTS1)}/${SHOTS1} · flèches dorées : ${gold}`,
    lines2: (clacs, chief, suit) => `💀 Clac-Os : ${Math.min(clacs, CLACS)}/${CLACS} · chef Clac-Os : ${chief ? '✓' : '…'} · tenue d’archer : ${suit ? '✓' : '…'}`,
  },
  en: {
    name: 'The bow and the Clackbones',
    rack: 'Shooting range', chest: 'Chief’s chest',
    makeTitle: 'The magic bow', makeInstr: 'Spell the word to make the bow!',
    makeLead: 'The smith is going to make you a magic bow! Help him: spell the word.',
    made: 'Clang! Clang! Here is your magic bow! Aim at a balloon, then press Shoot!',
    aimHelp: 'Move the sight with the joystick, or touch a target with your finger. Then press Shoot!',
    aimHelp5: 'Touch a target with your finger: the sight locks on. Then press Shoot!',
    fire: 'Shoot', exit: 'Put the bow away',
    shotTitle: 'An arrow!', shotInstr: 'Spell the word to shoot the arrow!', shotLead: 'An arrow! Spell the word:',
    gold: 'Right first time: a golden arrow! It goes through two targets!', normal: 'And off goes the arrow!',
    balloon: 'Pop! The balloon burst!', target: 'Thock! Right in the target!', bull: 'Bullseye!',
    apple: 'The apple! What an archer!',
    scare: 'The scarecrow shivers: “Phew! My straw hair is standing on end!”',
    scareFloat: 'Phew!',
    pierce: 'The golden arrow goes through two targets!',
    shotsLeft: (n) => `${n} more arrow${n > 1 ? 's' : ''} at the shooting range!`,
    done1: 'Seven arrows! You are a real archer! Here is your golden quiver, on your back. And next time you come back, at night… the Clackbones are coming!',
    nothing: 'There is nothing to aim at here. Go to the shooting range, next to the forge: follow the arrow!',
    noBow: 'You need a bow! The smith makes you one at the shooting range, next to the forge: follow the arrow!',
    soon: 'The Clackbones will come next time you come back, at night. Until then, practice at the shooting range!',
    partTwo: 'Tonight the Clackbones are coming, at the end of the shooting range! Go to the range: a word will bring the night.',
    nightTitle: 'Bring the night', nightInstr: 'Spell the word to bring the night!',
    nightLead: 'The Clackbones only come out at night. Spell the word to bring the night!',
    nightFalls: 'Night falls… Clack, clack, clack!',
    wave: 'Clack, clack, clack! The Clackbones come out of the wood, at the end of the shooting range! Take your bow and aim at them!',
    twang: 'Watch out! When its bow glows, a Clackbone is about to shoot. Move, or shoot first!',
    twangFloat: 'Twang!',
    hedgehog: 'Ouch! An arrow in your bag! You look like a hedgehog!',
    hedgeFloat: 'Ouch!',
    miss: 'Phew, missed!',
    clacDown: 'Clatter-clack! A heap of bones! It puts itself back together… with its head upside down! And off it runs!',
    clacFloat: 'Clatter-clack!',
    dogBone: (n) => `${n} stole a bone! He won’t give it back!`,
    clacsLeft: (n) => `${n} more Clackbone${n > 1 ? 's' : ''}!`,
    chiefIntro: 'Here is the Clackbone chief, on his rock! It takes three arrows!',
    chiefHit: (n) => `The Clackbone chief loses his jaw… and puts it back! ${n} more arrow${n > 1 ? 's' : ''}!`,
    chiefDown: 'The Clackbone chief falls down! He left his chest on the rock: go and open it!',
    chestTitle: 'The chief’s chest', chestInstr: 'Spell the word to open the chest!',
    chestLead: 'The Clackbone chief’s chest! Spell the word to open it.',
    chestOpen: 'The chest opens! Here is the night archer’s outfit, with its green hood! And the sun comes up.',
    chestAgain: 'You beat all the Clackbones! They will come back another night.',
    hurt: (h) => `${h} heart${h > 1 ? 's' : ''} left.`,
    ko: 'Ouch! Too many arrows! Back home… The Clackbones are still waiting at the shooting range.',
    notYet: 'not started yet: go to the shooting range, next to the forge',
    lines1: (bow, shots, gold) => `🏹 Magic bow: ${bow ? '✓' : '…'} · arrows at the range: ${Math.min(shots, SHOTS1)}/${SHOTS1} · golden arrows: ${gold}`,
    lines2: (clacs, chief, suit) => `💀 Clackbones: ${Math.min(clacs, CLACS)}/${CLACS} · Clackbone chief: ${chief ? '✓' : '…'} · archer outfit: ${suit ? '✓' : '…'}`,
  },
};

// ===== Builders (vertex colours, merged) =====
const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function geo(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  g = g.index ? g.toNonIndexed() : g;
  if (rz) g.rotateZ(rz);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  if (g.attributes.uv) g.deleteAttribute('uv');
  return colorize(g, c);
}
const cyl = (rt, rb, h, c, x, y, z, rx = 0, rz = 0, seg = 10) => geo(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z, rx, 0, rz);
const ball = (r, c, x, y, z, sy = 1, seg = 10) => { const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 3)); g.scale(1, sy, 1); return geo(g, c, x, y, z); };
const cone = (r, h, c, x, y, z, seg = 7) => geo(new THREE.ConeGeometry(r, h, seg), c, x, y, z);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// The bow, in its hand's frame: the arc along z (up when the arm points forward), bulging forward (-y).
function bowGeos(c = WOOD, gold = false) {
  const g = [], pts = [];
  for (let i = 0; i <= 8; i++) { const t = -1 + i / 4; pts.push(V(0, -0.02 - 0.17 * (1 - t * t), 0.46 * t)); }
  for (let i = 0; i < 8; i++) g.push(beam(pts[i], pts[i + 1], 0.06, 0.07, gold ? 0xffc83a : c));
  g.push(beam(V(0, 0.0, -0.46), V(0, 0.0, 0.46), 0.015, 0.015, 0xf4f0e0)); // the string
  g.push(box(0.08, 0.09, 0.12, 0x3a2414, 0, -0.17, 0)); // the grip
  return g;
}
// An arrow along +z, its tip at z = 0.
function arrowGeos(gold = false) {
  const shaft = gold ? 0xffd34a : 0xb08050, tip = gold ? 0xfff3a0 : 0x9aa0a8, fl = gold ? 0xffffff : 0xe0352b;
  return [
    box(0.035, 0.035, 0.9, shaft, 0, 0, -0.45),
    cone(0.06, 0.16, tip, 0, 0, 0.0, 4).rotateX(Math.PI / 2),
    box(0.012, 0.11, 0.18, fl, 0, 0, -0.84), box(0.11, 0.012, 0.18, fl, 0, 0, -0.84),
  ];
}
function arrowGeo(gold = false) { return merge(arrowGeos(gold)); }
function buildStatic() {
  const g = [];
  // The rack and the range's sign (a painted target), next to the forge.
  const rx = RACK.x, rz = RACK.z;
  g.push(box(0.12, 1.5, 0.12, WOOD_D, rx - 0.7, 0.75, rz), box(0.12, 1.5, 0.12, WOOD_D, rx + 0.7, 0.75, rz));
  g.push(box(1.6, 0.1, 0.14, WOOD, rx, 1.35, rz), box(1.6, 0.1, 0.14, WOOD, rx, 0.45, rz));
  for (const dx of [-0.4, 0, 0.4]) for (const gg of bowGeos(WOOD)) g.push(gg.rotateX(-Math.PI / 2).rotateZ(0).translate(rx + dx, 0.95, rz + 0.12));
  g.push(box(0.1, 2.3, 0.1, WOOD_D, rx + 1.25, 1.15, rz + 0.1));
  g.push(box(1.0, 0.75, 0.08, WOOD, rx + 1.25, 2.05, rz + 0.16));
  for (const [r, c] of [[0.3, 0xffffff], [0.22, 0xe0352b], [0.14, 0xffffff], [0.07, 0xe0352b]]) g.push(cyl(r, r, 0.03, c, rx + 1.25, 2.05, rz + 0.2 + (0.3 - r) * 0.05, Math.PI / 2));
  // The shooting line: a white plank on the ground.
  g.push(box(0.22, 0.05, 4.2, 0xf4f0e0, RANGE.x - 0.9, 0.03, RANGE.z));
  // The straw targets' stands.
  for (const t of TARGETS) {
    g.push(beam(V(t.x + 0.25, 0, t.z - 0.55), V(t.x, 1.9, t.z), 0.1, 0.1, WOOD_D), beam(V(t.x + 0.25, 0, t.z + 0.55), V(t.x, 1.9, t.z), 0.1, 0.1, WOOD_D));
    g.push(beam(V(t.x - 0.45, 0, t.z), V(t.x, 1.6, t.z), 0.1, 0.1, WOOD_D));
  }
  // The balloons' posts and strings.
  for (const b of BALLOONS) { g.push(box(0.1, 1.2, 0.1, WOOD_D, b.x, 0.6, b.z), beam(V(b.x, 1.2, b.z), V(b.x, b.y - 0.45, b.z), 0.015, 0.015, 0xffffff)); }
  // The scarecrow: a post, a crossbar, a patched shirt, straw hands, a sack head.
  const s = SCARE;
  g.push(box(0.12, 2.0, 0.12, WOOD_D, s.x, 1.0, s.z), box(0.1, 0.1, 1.5, WOOD_D, s.x, 1.55, s.z));
  g.push(box(0.36, 0.7, 0.62, 0x4a7ac8, s.x, 1.3, s.z), box(0.37, 0.2, 0.2, 0xe0352b, s.x + 0.01, 1.4, s.z + 0.12));
  g.push(box(0.3, 0.12, 0.18, STRAW, s.x, 1.55, s.z - 0.82), box(0.3, 0.12, 0.18, STRAW, s.x, 1.55, s.z + 0.82));
  g.push(box(0.2, 0.3, 0.2, STRAW, s.x, 0.85, s.z - 0.12), box(0.2, 0.3, 0.2, STRAW, s.x, 0.85, s.z + 0.12));
  // The edge of the wood: dark pines behind the range (where the Clac-Os come out at night).
  for (const [x, z, k] of PINES) {
    g.push(box(0.3 * k, 1.2 * k, 0.3 * k, 0x5a3a20, x, 0.6 * k, z));
    g.push(cone(1.5 * k, 1.9 * k, 0x2a5a32, x, 1.9 * k, z), cone(1.15 * k, 1.6 * k, 0x2f6a3a, x, 2.8 * k, z), cone(0.75 * k, 1.3 * k, 0x3a7a44, x, 3.6 * k, z));
  }
  // The chief's rock.
  const c = CHIEF_AT;
  g.push(box(2.0, 0.8, 1.8, 0x7a7a80, c.x, 0.4, c.z, 0, 0.3), box(1.5, 0.5, 1.4, 0x8a8a90, c.x + 0.1, 0.9, c.z - 0.05, 0, -0.2), box(0.8, 0.4, 0.7, 0x6a6a70, c.x + 0.9, 0.2, c.z + 0.8, 0, 0.6));
  return merge(g);
}
function buildTargetFaces() {
  const g = [];
  for (const t of TARGETS) {
    const x = t.x + 0.12;
    for (const [r, c, k] of [[0.78, STRAW, 0], [0.64, 0xffffff, 1], [0.48, 0xe0352b, 2], [0.32, 0xffffff, 3], [0.16, 0xe0352b, 4]]) g.push(cyl(r, r, 0.1, c, x + k * 0.012, 1.3, t.z, 0, Math.PI / 2, 16));
  }
  return merge(g);
}
function buildBalloon(c) { return merge([ball(0.38, c, 0, 0, 0, 1.2, 12), cone(0.07, 0.1, c, 0, -0.48, 0, 6)]); }
function buildHeadOfScare() {
  return merge([ball(0.26, 0xd8c08a, 0, 0, 0, 1, 10), box(0.05, 0.05, 0.05, 0x222222, 0.24, 0.05, -0.09), box(0.05, 0.05, 0.05, 0x222222, 0.24, 0.05, 0.09), box(0.03, 0.03, 0.2, 0x7a3a1a, 0.25, -0.1, 0),
    ...[-0.18, -0.06, 0.06, 0.18].map((z) => box(0.06, 0.18, 0.06, STRAW, -0.05, 0.25, z)), cyl(0.3, 0.34, 0.08, 0x8a6a2a, 0, 0.22, 0), cyl(0.18, 0.2, 0.22, 0x8a6a2a, 0, 0.35, 0)]);
}
function buildApple() { return merge([ball(0.16, 0xd82a2a, 0, 0, 0, 0.95, 10), box(0.025, 0.08, 0.025, 0x5a3a20, 0, 0.17, 0), box(0.09, 0.02, 0.05, 0x3ab85a, 0.05, 0.17, 0)]); }
function buildBone() { return merge([box(0.05, 0.05, 0.32, 0xf4eedc, 0, 0, 0), ball(0.045, 0xf4eedc, 0.03, 0, 0.16, 1, 6), ball(0.045, 0xf4eedc, -0.03, 0, 0.16, 1, 6), ball(0.045, 0xf4eedc, 0.03, 0, -0.16, 1, 6), ball(0.045, 0xf4eedc, -0.03, 0, -0.16, 1, 6)]); }
function buildQuiver() {
  const g = [box(0.2, 0.5, 0.16, 0x7a4a24, 0, 0, 0), box(0.21, 0.06, 0.17, 0xd8b04a, 0, 0.18, 0), box(0.21, 0.06, 0.17, 0xd8b04a, 0, -0.18, 0)];
  for (const [x, z] of [[-0.05, -0.03], [0.04, 0.02], [0.0, -0.05]]) g.push(box(0.03, 0.22, 0.03, 0xffd34a, x, 0.33, z), box(0.07, 0.07, 0.015, 0xffffff, x, 0.42, z));
  return merge(g);
}
function buildChest() {
  return merge([box(0.9, 0.5, 0.6, 0x5a3a20, 0, 0.25, 0), box(0.92, 0.22, 0.62, 0x6a4a28, 0, 0.6, 0), box(0.94, 0.06, 0.64, 0x2a2a2a, 0, 0.5, 0),
    box(0.12, 0.16, 0.05, 0xd8b04a, 0, 0.42, 0.31), ball(0.09, BONE, -0.3, 0.75, 0.15, 1, 6), ball(0.09, BONE, 0.3, 0.75, 0.15, 1, 6), box(0.5, 0.05, 0.05, BONE, 0, 0.75, 0.15)]);
}
// A Clac-Os: a body (legs, pelvis, spine, ribs), a big round skull, the bow arm and the other arm.
// `chief`: bigger, with a crown of bones and a red cape.
function buildClac(mat, chief) {
  const g = new THREE.Group();
  const body = [
    box(0.1, 0.32, 0.1, BONE, -0.13, 0.42, 0), box(0.1, 0.32, 0.1, BONE, 0.13, 0.42, 0), ball(0.07, BONE_D, -0.13, 0.3, 0.0, 1, 6), ball(0.07, BONE_D, 0.13, 0.3, 0, 1, 6),
    box(0.1, 0.3, 0.1, BONE, -0.13, 0.15, 0), box(0.1, 0.3, 0.1, BONE, 0.13, 0.15, 0), box(0.16, 0.06, 0.24, BONE, -0.13, 0.03, 0.05), box(0.16, 0.06, 0.24, BONE, 0.13, 0.03, 0.05),
    box(0.42, 0.12, 0.2, BONE, 0, 0.62, 0), box(0.08, 0.5, 0.08, BONE_D, 0, 0.9, -0.04),
    box(0.44, 0.06, 0.24, BONE, 0, 0.82, 0), box(0.46, 0.06, 0.26, BONE, 0, 0.94, 0), box(0.44, 0.06, 0.24, BONE, 0, 1.06, 0), box(0.52, 0.08, 0.2, BONE, 0, 1.16, 0),
  ];
  if (chief) body.push(box(0.56, 0.8, 0.05, 0xb02a2a, 0, 0.82, -0.17), box(0.6, 0.1, 0.12, 0xb02a2a, 0, 1.18, -0.1));
  const head = [
    ball(0.3, BONE, 0, 0.22, 0, 0.92, 12), box(0.36, 0.14, 0.3, BONE, 0, 0.0, 0.05),
    box(0.1, 0.11, 0.06, 0x1a1a1a, -0.11, 0.24, 0.26), box(0.1, 0.11, 0.06, 0x1a1a1a, 0.11, 0.24, 0.26),
    box(0.05, 0.05, 0.03, 0xffa020, -0.11, 0.24, 0.29), box(0.05, 0.05, 0.03, 0xffa020, 0.11, 0.24, 0.29),
    box(0.06, 0.06, 0.05, 0x1a1a1a, 0, 0.12, 0.28),
    ...[-0.12, -0.04, 0.04, 0.12].map((x) => box(0.06, 0.07, 0.03, 0xffffff, x, -0.02, 0.21)),
  ];
  if (chief) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; head.push(box(0.08, 0.2, 0.08, 0xffd34a, Math.cos(a) * 0.2, 0.52, Math.sin(a) * 0.2), ball(0.05, 0xff4040, Math.cos(a) * 0.2, 0.64, Math.sin(a) * 0.2, 1, 6)); }
  const armB = [box(0.08, 0.5, 0.08, BONE, 0, -0.25, 0), ball(0.055, BONE_D, 0, -0.52, 0, 1, 6), ...bowGeos(0x6a4224).map((x) => x.translate(0, -0.56, 0))];
  const armO = [box(0.08, 0.5, 0.08, BONE, 0, -0.25, 0), ball(0.055, BONE_D, 0, -0.52, 0, 1, 6)];
  const mk = (geos, x, y, z) => { const m = new THREE.Mesh(merge(geos), mat); m.position.set(x, y, z); g.add(m); m.userData.home = { p: m.position.clone(), r: m.rotation.clone() }; return m; };
  const parts = { body: mk(body, 0, 0, 0), head: mk(head, 0, 1.28, 0.02), bowArm: mk(armB, 0.3, 1.12, 0), arm: mk(armO, -0.3, 1.12, 0) };
  g.userData.parts = parts;
  g.scale.setScalar(chief ? 1.4 : 1.05);
  return g;
}

export class ArcheryRange {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    this.mat = MAT({ roughness: 0.8 });
    this.boneMat = MAT({ roughness: 0.7, emissive: 0x6a6252 }); // (they glow a little: seen at night)
    this.g.add(new THREE.Mesh(buildStatic(), this.mat));
    this.faces = new THREE.Mesh(buildTargetFaces(), this.mat);
    this.g.add(this.faces);
    for (const [x, z, r] of [[RACK.x - 0.7, RACK.z, 0.2], [RACK.x, RACK.z, 0.3], [RACK.x + 0.7, RACK.z, 0.2], [RACK.x + 1.25, RACK.z + 0.1, 0.2], [SCARE.x, SCARE.z, 0.35], [CHIEF_AT.x, CHIEF_AT.z, 1.1], ...TARGETS.map((t) => [t.x, t.z, 0.6]), ...BALLOONS.map((b) => [b.x, b.z, 0.2]), ...PINES.map(([x, z, k]) => [x, z, 0.5 * k])]) s.collidables.push({ x, z, r });
    // The balloons (they pop and come back), the scarecrow's head and its apple.
    this.balloons = BALLOONS.map((b, k) => {
      const m = new THREE.Mesh(buildBalloon([0xe0352b, 0x3a78e0, 0xf2c23a][k]), this.mat);
      m.position.set(b.x, b.y, b.z);
      this.g.add(m);
      return { m, b, alive: true, grow: 1, t: k * 1.7 };
    });
    this.scareHead = new THREE.Mesh(buildHeadOfScare(), this.mat);
    this.scareHead.position.set(SCARE.x, 1.95, SCARE.z);
    this.g.add(this.scareHead);
    this.apple = new THREE.Mesh(buildApple(), this.mat);
    this.apple.position.set(SCARE.x, 2.5, SCARE.z);
    this.g.add(this.apple);
    this.appleOn = true; this.appleT = -1; this.scareT = -1;
    // Arrows stuck in the straw targets.
    this.stuck = new THREE.InstancedMesh(arrowGeo(false), this.mat, 30);
    this.stuck.count = 0;
    this.stuck.frustumCulled = false;
    this.g.add(this.stuck);
    this._d = new THREE.Object3D();
    // The flying arrow (the hero's), normal or golden; the Clac-Os' arrows (reused).
    this.arrowGeo = { n: arrowGeo(false), g: arrowGeo(true) };
    this.arrow = new THREE.Mesh(this.arrowGeo.n, this.mat);
    this.arrow.visible = false;
    this.arrow.userData.dynamic = true;
    s.scene.add(this.arrow);
    this.trail = [];
    this.enemyArrows = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(this.arrowGeo.n, this.mat); m.visible = false; m.userData.dynamic = true; s.scene.add(m); return { m, live: false }; });
    // The hero's bow (in hand while aiming), the golden quiver on his back, the hedgehog's arrows.
    this.bow = new THREE.Mesh(merge(bowGeos(WOOD)), this.mat);
    this.bow.visible = false;
    this.quiver = new THREE.Mesh(buildQuiver(), this.mat);
    this.quiver.visible = false;
    this.spikes = [];
    this.boneGeo = buildBone();
    this.dogBone = new THREE.Mesh(this.boneGeo, this.mat);
    this.dogBone.visible = false;
    // The chief's chest (after the battle), on his rock.
    this.chest = new THREE.Group();
    this.chest.add(new THREE.Mesh(buildChest(), this.mat));
    this.chest.position.set(CHIEF_AT.x + 0.2, ROCK_TOP, CHIEF_AT.z);
    this.chest.rotation.y = Math.PI / 2;
    this.chest.visible = false;
    this.g.add(this.chest);
    // The rack: touch it (the bow is made there; at night in part 2, it brings the Clac-Os).
    this.rackObj = s._addInteractable({ kind: 'bowrack', worldPos: V(RACK.x, 0, RACK.z), iconY: 2.6, reach: 2.8, hitRadius: 1.2 });
    this.chestObj = s._addInteractable({ kind: 'clacchest', worldPos: V(CHIEF_AT.x + 0.2, ROCK_TOP, CHIEF_AT.z), iconY: 1.4, reach: 3.2, hitRadius: 1.0, active: false });
    this.chestObj.iconHolder.visible = false;
    this.clacs = [];
    this.aiming = false; this.aim = null; this.shot = null; this.timeScale = 1;
    this.reticle = { x: 0.5, y: 0.45 }; this.lock = null;
    this.t = 0; this.enemyCool = 4; this.camK = 0; this.boneT = -1;
    this._v = V(0, 0, 0); this._w = V(0, 0, 0);
  }

  // ===== What can be shot =====
  // Every target alive near the hero: { kind, pos, r, ref }.
  shootables() {
    const out = [];
    TARGETS.forEach((t, k) => out.push({ kind: 'target', k, pos: V(t.x + 0.15, 1.3, t.z), r: 0.8 }));
    this.balloons.forEach((b, k) => { if (b.alive && b.grow >= 1) out.push({ kind: 'balloon', k, pos: b.m.position.clone(), r: 0.45 }); });
    if (this.appleOn) out.push({ kind: 'apple', pos: this.apple.position.clone(), r: 0.3 });
    for (const c of this.clacs) if (c.state === 'idle' || c.state === 'aim' || c.state === 'rise') out.push({ kind: 'clac', c, pos: c.g.position.clone().setY(c.g.position.y + (c.chief ? 1.5 : 1.1)), r: c.chief ? 0.9 : 0.6 });
    return out;
  }
  near(maxD = 36) {
    const p = this.s.player.position;
    return this.shootables().filter((o) => Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < maxD);
  }
  // ===== Bow mode =====
  // The hero stands still and faces the targets; the camera goes over his shoulder.
  enterAim() {
    const list = this.near();
    if (!list.length) return false;
    const p = this.s.player.position;
    // Face the Clac-Os when there are some, otherwise the middle of the targets.
    const pick = list.some((o) => o.kind === 'clac') ? list.filter((o) => o.kind === 'clac') : list;
    const c = pick.reduce((a, o) => a.add(o.pos), V(0, 0, 0)).multiplyScalar(1 / pick.length);
    this.yaw = Math.atan2(c.x - p.x, c.z - p.z);
    this.s.player.rotation.y = this.yaw;
    this.aiming = true;
    this.camK = 0;
    this.timeScale = 0.35;
    this.reticle = null;
    this.lock = null;
    this._look = null;
    return true;
  }
  exitAim() {
    this.aiming = false; this.shot = null; this.timeScale = 1; this.lock = null;
    const u = this.s.player.userData;
    u.bowAim = false;
    this.bow.visible = false;
  }
  // The sight, in screen fractions; the joystick or the arrow keys move it.
  moveReticle(dx, dy) { if (!this.reticle) return; this.reticle.x = Math.max(0.04, Math.min(0.96, this.reticle.x + dx)); this.reticle.y = Math.max(0.06, Math.min(0.94, this.reticle.y + dy)); this.snapT = 0.6; }
  tapAim(fx, fy) { this.reticle = { x: fx, y: fy }; this.snapT = 0; this.locked = true; }
  // Where a world point is on the screen (fractions), and whether it is in front of the camera.
  screenOf(pos) {
    const v = this._v.copy(pos).project(this.s.camera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, front: v.z < 1 && v.z > -1 };
  }
  // The target the arrow will go to: the one nearest the sight (aim assist).
  pickLock() {
    this.s.camera.updateMatrixWorld();
    let list = this.near().filter((o) => this.screenOf(o.pos).front);
    // The very first shot goes to a balloon (the sight starts on one): pop!
    if (!this.reticle && this.firstPick && list.some((o) => o.kind === this.firstPick)) list = list.filter((o) => o.kind === this.firstPick);
    if (list.some((o) => o.kind === 'clac')) list = list.filter((o) => o.kind === 'clac'); // (at night, the sight goes to the Clac-Os)
    if (!list.length) return null;
    const asp = this.s.camera.aspect;
    let best = null, bd = 1e9;
    const r = this.reticle ?? { x: 0.5, y: 0.45 };
    for (const o of list) { const sp = this.screenOf(o.pos); const d = Math.hypot((sp.x - r.x) * asp, sp.y - r.y) - (o.kind === 'clac' ? 0.03 : 0); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  sameTarget(a, b) { return !!a && !!b && a.kind === b.kind && a.k === b.k && a.c === b.c; }
  // ===== The shot =====
  // `gold`: right first time (a golden arrow, through two targets).
  shoot(target, gold) {
    const s = this.s, p = s.player.position;
    const t = this.near().find((o) => this.sameTarget(o, target)) ?? this.pickLockFrom(target?.pos) ?? this.pickLock();
    if (!t) return false;
    const yaw = Math.atan2(t.pos.x - p.x, t.pos.z - p.z);
    s.player.rotation.y = yaw;
    const f = V(Math.sin(yaw), 0, Math.cos(yaw)), r = V(-Math.cos(yaw), 0, Math.sin(yaw));
    const a = p.clone().addScaledVector(f, 0.6).addScaledVector(r, 0.1).setY(p.y + 1.35);
    const b = t.pos.clone();
    // A second target for the golden arrow: the nearest other one, close behind.
    let t2 = null;
    if (gold) { let bd = 6; for (const o of this.near(60)) { if (this.sameTarget(o, t) || (t.kind === 'clac') !== (o.kind === 'clac')) continue; const d = o.pos.distanceTo(b); if (d < bd) { bd = d; t2 = o; } } }
    const len = a.distanceTo(b);
    const ctrl = a.clone().lerp(b, 0.5).addScaledVector(V(0, 1, 0), len * 0.08).addScaledVector(r, -len * 0.04);
    this.arrow.geometry = gold ? this.arrowGeo.g : this.arrowGeo.n;
    this.arrow.visible = true;
    this.shot = { a, b, ctrl, t: 0, dur: Math.max(0.35, len / 28), target: t, t2, gold, stage: 'fly', hold: 0, dir: V(0, 0, 1) };
    this._placeArrow(0);
    this.timeScale = 0.28;
    return true;
  }
  pickLockFrom(pos) {
    if (!pos) return null;
    let best = null, bd = 1e9;
    for (const o of this.near()) { const d = o.pos.distanceTo(pos); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  _bez(k, out) {
    const { a, b, ctrl } = this.shot, u = 1 - k;
    return out.set(u * u * a.x + 2 * u * k * ctrl.x + k * k * b.x, u * u * a.y + 2 * u * k * ctrl.y + k * k * b.y, u * u * a.z + 2 * u * k * ctrl.z + k * k * b.z);
  }
  _placeArrow(k) {
    const sh = this.shot;
    const p = this._bez(k, this._v), q = this._bez(Math.min(1, k + 0.02), this._w);
    sh.dir.subVectors(q, p);
    if (sh.dir.lengthSq() < 1e-8) sh.dir.subVectors(sh.b, sh.a);
    sh.dir.normalize();
    this.arrow.position.copy(p);
    this.arrow.lookAt(p.clone().add(sh.dir));
  }
  // The arrow arrives: a balloon pops, a target goes "thock", the apple falls, a Clac-Os collapses.
  _impact(o, gold, first = true) {
    const s = this.s;
    if (o.kind === 'balloon') {
      const bl = this.balloons[o.k];
      bl.alive = false; bl.m.visible = false;
      s.particleBurst(bl.m.position.clone(), ['#e0352b', '#3a78e0', '#f2c23a'][o.k], 30);
      s.particleBurst(bl.m.position.clone(), '#ffffff', 12);
      if (this.balloons.every((x) => !x.alive)) this.refillAt = this.t + 2.5;
    } else if (o.kind === 'target') {
      const sh = this.shot, dir = sh?.dir ?? V(-1, 0, 0);
      const hit = o.pos.clone().add(V(0, (Math.random() - 0.5) * (gold ? 0.1 : 0.5), (Math.random() - 0.5) * (gold ? 0.1 : 0.5)));
      o.bull = Math.abs(hit.y - o.pos.y) < 0.17 && Math.abs(hit.z - o.pos.z) < 0.17;
      this._d.position.copy(hit).addScaledVector(dir, 0.05);
      this._d.lookAt(hit.clone().add(dir));
      this._d.updateMatrix();
      this.stuck.setMatrixAt((this.stuckN = (this.stuckN ?? -1) + 1) % 30, this._d.matrix);
      this.stuck.count = Math.min(30, this.stuck.count + 1);
      this.stuck.instanceMatrix.needsUpdate = true;
      s.particleBurst(hit, '#e8c860', 14);
    } else if (o.kind === 'apple') {
      this.appleOn = false; this.appleT = 0; this.scareT = 0;
      this.appleV = V(-3.2, 4.5, (Math.random() - 0.5) * 2);
      s.particleBurst(this.apple.position.clone(), '#d82a2a', 18);
      s.particleBurst(this.scareHead.position.clone().setY(2.2), '#e8c860', 26);
    } else if (o.kind === 'clac') this.hitClac(o.c, gold);
    this.onImpact?.(o, gold, first);
  }
  // ===== The Clac-Os =====
  spawnWave(left, chiefHp) {
    this.clearClacs();
    const spots = CLAC_SPOTS.slice(CLACS - left);
    spots.forEach((sp, i) => this._spawn(sp, false, i * 0.5));
    if (chiefHp > 0) { const c = this._spawn(CHIEF_AT, true, spots.length * 0.5 + 0.6); c.hp = chiefHp; }
  }
  _spawn(sp, chief, delay) {
    const g = buildClac(this.boneMat, chief);
    const y = chief ? ROCK_TOP : this.s.groundAt(sp.x, sp.z);
    g.position.set(sp.x, y - 2, sp.z);
    g.rotation.y = Math.PI / 2;
    this.g.add(g);
    const c = { g, chief, spot: sp, y, state: 'rise', t: -delay, hp: chief ? CHIEF_HP : 1, cool: 3 + Math.random() * 4, jawT: 0, ph: Math.random() * 6 };
    this.clacs.push(c);
    return c;
  }
  clearClacs() {
    for (const c of this.clacs) { this.g.remove(c.g); c.g.traverse((o) => o.geometry?.dispose()); }
    this.clacs = [];
    for (const a of this.enemyArrows) { a.live = false; a.m.visible = false; }
  }
  get clacsUp() { return this.clacs.filter((c) => ['rise', 'idle', 'aim'].includes(c.state)); }
  hitClac(c, gold) {
    c.hp -= 1;
    const P = c.g.userData.parts;
    if (c.hp > 0) {
      // The chief: his jaw falls off… and he puts it back (and his crown spins).
      c.state = 'stagger'; c.t = 0;
      this.s.particleBurst(c.g.position.clone().setY(c.y + 2.0), '#ffffff', 16);
      this.onClac?.(c, false);
      return;
    }
    c.state = 'fall'; c.t = 0;
    for (const m of Object.values(P)) m.userData.v = V((Math.random() - 0.5) * 2.4, 2 + Math.random() * 1.5, (Math.random() - 0.5) * 2.4);
    for (let i = 0; i < 3; i++) this.s.particleBurst(c.g.position.clone().setY(c.y + 1), i ? '#f2ead8' : '#ffffff', 16);
    this.onClac?.(c, true);
  }
  _tickClac(c, dt) {
    const s = this.s, P = c.g.userData.parts, p = s.player.position;
    c.t += dt;
    const face = Math.atan2(p.x - c.g.position.x, p.z - c.g.position.z);
    if (c.state === 'rise') {
      if (c.t < 0) return;
      const k = smooth(c.t / 1.1);
      c.g.position.y = c.y - 2 + 2 * k;
      c.g.rotation.y = face;
      if (c.t < 0.1 && !c.dust) { c.dust = true; s.particleBurst(V(c.g.position.x, c.y + 0.1, c.g.position.z), '#6a5a3a', 22); this.onRise?.(c); }
      if (c.t >= 1.1) { c.state = 'idle'; c.t = 0; }
      return;
    }
    if (c.state === 'idle' || c.state === 'aim') {
      c.g.rotation.y += ((face - c.g.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 3);
      // Clack clack: the head bobs and sways, the body wobbles.
      c.ph += dt;
      P.head.position.y = P.head.userData.home.p.y + Math.abs(Math.sin(c.ph * 6)) * 0.05;
      P.head.rotation.z = Math.sin(c.ph * 2.3) * 0.15;
      P.body.rotation.z = Math.sin(c.ph * 2.3 + 1) * 0.04;
      P.arm.rotation.x = Math.sin(c.ph * 3) * 0.3;
      if (c.state === 'aim') {
        P.bowArm.rotation.x += (-Math.PI / 2 - P.bowArm.rotation.x) * Math.min(1, dt * 6);
        if ((c.glowT = (c.glowT ?? 0) - dt) <= 0) { c.glowT = 0.12; s.particleBurst(P.bowArm.localToWorld(V(0, -0.6, 0)), '#ffd34a', 4); }
        if (c.t >= 1.4) { this._fire(c); c.state = 'idle'; c.t = 0; c.cool = 6 + Math.random() * 4; }
      } else P.bowArm.rotation.x += (-0.2 - P.bowArm.rotation.x) * Math.min(1, dt * 4);
      return;
    }
    if (c.state === 'stagger') {
      const k = Math.min(1, c.t / 1.6);
      P.head.position.y = P.head.userData.home.p.y + Math.sin(k * Math.PI) * 0.5;
      P.head.rotation.y = k * Math.PI * 4;
      c.g.position.x = c.spot.x + Math.sin(c.t * 30) * 0.06 * (1 - k);
      if (k >= 1) { P.head.rotation.y = 0; P.head.position.y = P.head.userData.home.p.y; c.state = 'idle'; c.t = 0; c.cool = Math.max(c.cool, 3); }
      return;
    }
    if (c.state === 'fall') {
      // A heap of bones: every part falls to the ground and rolls.
      for (const m of Object.values(P)) {
        const v = m.userData.v;
        v.y -= 9.8 * dt;
        m.position.addScaledVector(v, dt);
        if (m.position.y < 0.08) { m.position.y = 0.08; v.multiplyScalar(0.4); v.y = Math.abs(v.y) * 0.3; }
        m.rotation.x += dt * 4; m.rotation.z += dt * 3;
      }
      if (c.t > 1.3) { c.state = 'heap'; c.t = 0; }
      return;
    }
    if (c.state === 'heap') {
      for (const m of Object.values(P)) m.rotation.y = Math.sin(this.t * 25 + m.id) * 0.08; // the bones clack
      if (c.t > 1.0) { c.state = 'rebuild'; c.t = 0; for (const m of Object.values(P)) m.userData.from = { p: m.position.clone(), r: m.rotation.clone() }; }
      return;
    }
    if (c.state === 'rebuild') {
      // Back together… with the head upside down!
      const k = smooth(c.t / 0.9);
      for (const [n, m] of Object.entries(P)) {
        const h = m.userData.home, f = m.userData.from;
        m.position.lerpVectors(f.p, h.p, k);
        m.rotation.set(f.r.x + (h.r.x - f.r.x) * k, f.r.y + (h.r.y - f.r.y) * k, f.r.z + ((n === 'head' ? Math.PI : h.r.z) - f.r.z) * k);
      }
      if (k >= 1) { c.state = 'flee'; c.t = 0; c.g.rotation.y = -Math.PI / 2; this.onFlee?.(c); }
      return;
    }
    if (c.state === 'flee') {
      // And off it runs into the wood, its legs going clack clack.
      c.g.position.x -= dt * 4.5;
      c.g.position.y = c.y + Math.abs(Math.sin(c.t * 14)) * 0.15 - Math.max(0, c.t - 1.6) * 1.6;
      P.arm.rotation.x = Math.sin(c.t * 14) * 0.9; P.bowArm.rotation.x = -Math.sin(c.t * 14) * 0.9;
      if (c.t > 2.6) { c.state = 'gone'; c.g.visible = false; }
    }
  }
  // A Clac-Os shoots: a slow arrow, aimed at the hero (or a little short: "Phew, missed!").
  _fire(c) {
    const a = this.enemyArrows.find((x) => !x.live);
    if (!a) return;
    const s = this.s, P = c.g.userData.parts, p = s.player.position;
    const from = P.bowArm.localToWorld(V(0, -0.6, 0));
    const aimTrue = this.forceHit ?? Math.random() < (this.aiming ? 0.35 : 0.6);
    const to = p.clone().setY(p.y + 1.0);
    if (!aimTrue) { const side = V(p.z - from.z, 0, from.x - p.x).normalize(); to.addScaledVector(side, (Math.random() < 0.5 ? -1 : 1) * 1.8); to.y = p.y + 0.3; }
    const dir = to.clone().sub(from);
    const len = dir.length();
    dir.normalize();
    Object.assign(a, { live: true, from, dir, len, d: 0, speed: 7.5 });
    a.m.geometry = this.arrowGeo.n;
    a.m.visible = true;
    a.m.position.copy(from);
    a.m.lookAt(from.clone().add(dir));
    this.onTwang?.(c);
  }
  // Arrows on the hero's back: the hedgehog.
  addSpike() {
    const rig = this.s.player.userData.parts?.rig;
    if (!rig || this.spikes.length >= 9) return;
    const m = new THREE.Mesh(this.arrowGeo.n, this.mat);
    const k = this.spikes.length;
    m.scale.setScalar(0.7);
    m.position.set((k % 3 - 1) * 0.14, 1.0 + Math.floor(k / 3) * 0.14, -0.2);
    m.rotation.set(0.2 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6, 0);
    rig.add(m);
    this.spikes.push(m);
  }
  clearSpikes() { for (const m of this.spikes) m.parent?.remove(m); this.spikes = []; }
  // The dog steals a bone (and keeps it for a while).
  dogSteals() {
    const pet = this.s.pet;
    if (!pet?.tamed || !pet.mesh) return false;
    if (this.dogBone.parent !== pet.mesh) pet.mesh.add(this.dogBone);
    this.dogBone.position.set(0, 0.62, 0.78);
    this.dogBone.rotation.set(0, Math.PI / 2, 0);
    this.dogBone.visible = true;
    this.boneT = 9;
    pet.trick?.();
    return true;
  }
  showChest(on) { this.chest.visible = on; this.chestObj.active = on; this.chestObj.iconHolder.visible = on; if (this.chestObj.labelEl) this.chestObj.labelEl.style.display = on ? '' : 'none'; }
  // The bow in hand (aiming), the quiver on the back (once the range is done).
  _gear(quiver) {
    const pl = this.s.player, P = pl.userData.parts;
    if (!P) return;
    const hand = P.leftArm.userData.hand ?? P.leftArm;
    if (this.bow.parent !== hand) hand.add(this.bow);
    this.bow.visible = this.aiming;
    pl.userData.bowAim = this.aiming;
    if (this.quiver.parent !== P.rig) { P.rig.add(this.quiver); this.quiver.position.set(0.12, 1.02, -0.24); this.quiver.rotation.set(0.15, 0, -0.35); }
    this.quiver.visible = !!quiver;
    // A new hero (a costume): the hedgehog's arrows stay on the old one; start again.
    if (this.spikes.length && this.spikes[0].parent !== P.rig) this.spikes = [];
  }

  update(dt, quiver = false) {
    const s = this.s;
    this.t += dt;
    const p = s.player.position;
    this.g.visible = Math.hypot(p.x - (RANGE.x - 12), p.z - RANGE.z) < 80;
    this._gear(quiver);
    // The balloons bob; popped, they come back (growing) a little later.
    for (const b of this.balloons) {
      b.t += dt;
      if (!b.alive && this.refillAt && this.t > this.refillAt) { b.alive = true; b.grow = 0; b.m.visible = true; }
      if (b.alive && b.grow < 1) b.grow = Math.min(1, b.grow + dt * 1.5);
      b.m.scale.setScalar(Math.max(0.01, b.grow));
      b.m.position.y = b.b.y + Math.sin(b.t * 1.6) * 0.12;
      b.m.rotation.z = Math.sin(b.t * 1.1) * 0.12;
    }
    if (this.balloons.every((b) => b.alive)) this.refillAt = 0;
    // The apple flies off; the scarecrow shivers and spins (its straw hair on end); the apple comes back.
    if (this.appleT >= 0) {
      this.appleT += dt;
      if (this.appleT < 1.6) { this.appleV.y -= 9.8 * dt; this.apple.position.addScaledVector(this.appleV, dt); this.apple.rotation.x += dt * 10; if (this.apple.position.y < 0.15) { this.apple.position.y = 0.15; this.appleV.multiplyScalar(0.3); } }
      if (this.appleT > 4.5) { this.appleT = -1; this.appleOn = true; this.apple.position.set(SCARE.x, 2.5, SCARE.z); this.apple.rotation.set(0, 0, 0); s.particleBurst(this.apple.position.clone(), '#ffffff', 10); }
    }
    if (this.scareT >= 0) {
      this.scareT += dt;
      const k = Math.min(1, this.scareT / 2.2);
      this.scareHead.rotation.y = smooth(k) * Math.PI * 4;
      this.scareHead.position.y = 1.95 + Math.sin(k * Math.PI) * 0.35;
      this.scareHead.scale.y = 1 + Math.sin(k * Math.PI) * 0.35;
      if (k >= 1) { this.scareT = -1; this.scareHead.rotation.y = 0; this.scareHead.scale.y = 1; }
    }
    // The flying arrow (slow motion: dt is already slowed down).
    const sh = this.shot;
    if (sh) {
      if (sh.stage === 'fly') {
        sh.t += dt / sh.dur;
        this._placeArrow(Math.min(1, sh.t));
        if (this.trailT === undefined || (this.trailT -= dt) <= 0) { this.trailT = 0.03; if (sh.gold) s.particleBurst(this.arrow.position.clone(), '#ffd34a', 3); }
        if (sh.t >= 1) {
          sh.stage = 'hit'; sh.hold = 0;
          this._impact(sh.target, sh.gold, true);
          if (sh.t2) { const t2 = this.near(60).find((o) => this.sameTarget(o, sh.t2)); if (t2) this._impact(t2, true, false); }
          if (sh.target.kind !== 'target') this.arrow.visible = false;
        }
      } else if (sh.stage === 'hit') {
        sh.hold += dt;
        if (sh.hold > 0.32) { this.arrow.visible = false; this.shot = null; this.timeScale = this.aiming ? 0.35 : 1; this.onShotDone?.(sh); }
      }
    }
    if (this.boneT > 0) { this.boneT -= dt; if (this.boneT <= 0) this.dogBone.visible = false; }
    // The chest on the rock sways a little (it calls you).
    if (this.chest.visible) this.chest.rotation.z = Math.sin(this.t * 3) * 0.04;
    // The Clac-Os that are not dangerous (falling, fleeing…) move here; the shots are in updateDanger.
    for (const c of this.clacs) if (!['idle', 'aim'].includes(c.state)) this._tickClac(c, dt);
    this.clacs = this.clacs.filter((c) => { if (c.state !== 'gone') return true; this.g.remove(c.g); c.g.traverse((o) => o.geometry?.dispose()); return false; });
  }
  // What can hurt the hero (the Clac-Os' shots): only outside the word pause (scene: `if (!frozen)`).
  updateDanger(dt) {
    const s = this.s, p = s.player.position;
    for (const c of this.clacs) if (['idle', 'aim'].includes(c.state)) this._tickClac(c, dt);
    // One Clac-Os at a time takes aim; not during the hero's own arrow, nor when the hero is safe.
    const safe = !!s.worlds?.current || s._insideAnyHouse(p.x, p.z, 0.2) || (s.activeHouse && s.interiorFactor > 0.3) || !!this.shot || this.noShoot;
    this.enemyCool -= dt;
    for (const c of this.clacs) if (c.state === 'idle') c.cool -= dt;
    const flying = this.enemyArrows.some((a) => a.live);
    if (!safe && !flying && this.enemyCool <= 0 && !this.clacs.some((c) => c.state === 'aim')) {
      const ready = this.clacs.filter((c) => c.state === 'idle' && c.cool <= 0 && Math.hypot(c.g.position.x - p.x, c.g.position.z - p.z) < 32);
      if (ready.length) { const c = ready[Math.floor(Math.random() * ready.length)]; c.state = 'aim'; c.t = 0; this.enemyCool = 3.5; this.onAim?.(c); }
    }
    for (const a of this.enemyArrows) {
      if (!a.live) continue;
      a.d += a.speed * dt;
      a.m.position.copy(a.from).addScaledVector(a.dir, a.d);
      const hx = a.m.position.x - p.x, hz = a.m.position.z - p.z, hy = a.m.position.y - (p.y + 1.0);
      if (!safe && Math.hypot(hx, hz) < 0.55 && Math.abs(hy) < 0.9) { a.live = false; a.m.visible = false; this.addSpike(); this.onHeroHit?.(); continue; }
      if (a.d >= a.len + 2.5 || a.m.position.y < s.groundAt(a.m.position.x, a.m.position.z) + 0.05) {
        // Plonk: it sticks in the ground for a moment.
        a.live = false;
        const m = a.m;
        s.particleBurst(m.position.clone(), '#6a5a3a', 8);
        if (Math.hypot(hx, hz) < 4) this.onMiss?.();
        setTimeout(() => { if (!a.live) m.visible = false; }, 1500);
      }
    }
  }
  // ===== Cameras =====
  // Aiming: over the hero's shoulder. The arrow: the camera follows it, in slow motion.
  updateCamera(dt) {
    const s = this.s;
    if (!this.aiming && !this.shot) return false;
    const cam = s.camera, p = s.player.position;
    const k = 1 - Math.pow(0.0005, dt);
    const sh = this.shot;
    if (sh) {
      const a = this.arrow.position, d = sh.dir;
      const side = V(d.z, 0, -d.x).normalize();
      if (sh.stage === 'fly') {
        const goal = a.clone().addScaledVector(d, -2.2).addScaledVector(side, 0.45).add(V(0, 0.45, 0));
        cam.position.lerp(goal, sh.t < 0.08 ? 0.5 : Math.min(1, k * 2));
        cam.lookAt(a.clone().addScaledVector(d, 3));
      } else cam.lookAt(sh.b);
      return true;
    }
    const yaw = s.player.rotation.y;
    const f = V(Math.sin(yaw), 0, Math.cos(yaw)), r = V(-Math.cos(yaw), 0, Math.sin(yaw));
    const goal = p.clone().addScaledVector(f, -3.9).addScaledVector(r, 1.15).setY(p.y + 2.5);
    this.camK = Math.min(1, this.camK + dt * 2.5);
    cam.position.lerp(goal, Math.max(k, this.camK * 0.25));
    const look = p.clone().addScaledVector(f, 18).setY(p.y + 1.1);
    this._look ??= look.clone();
    this._look.lerp(look, Math.max(k, this.camK * 0.25));
    cam.lookAt(this._look);
    return true;
  }
}
