// Duel à deux (ou contre le chien) (J29, v1.47.0). In the word tournament's arena (J28), a big wooden screen on
// two posts: « l'écran du duel ». The wow: touch it, TCHAC! the screen lights up, flashes DUEL! between two
// lightning bolts, sparks fly out of both sides, drums and a fanfare. Session 1: the duel on the same iPad: each
// player picks an animal (shown on the screen, the second one stands on the stage next to the hero), then seven
// rounds, turn by turn, each with words of his age (the second player gives his age). Alone? The duel against the
// dog, who "spells" by barking the letters (tuned so that the child wins often). The gag: the dog barks O… S…
// "OS!" (bone): he has written OS again. Round 4 is the crazy round: the letters of the keyboard dance by
// themselves. At the end both win something: the winner the champion's crown, the other the hat of courage.
// Session 2: the team mode: together (two players, or with the dog) against a wave of zombies at night, a word
// each, a word = a lightning bolt that sends a zombie flying (fiiiiu!); with the dog, he steals a zombie's sock
// (the zombie runs away hopping on one foot). A rematch in one button.
// Merged vertex-coloured meshes: the screen's frame is one mesh, its picture a canvas; each zombie one mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model, ANIMAL_KINDS } from './fauna.js';
import { buildPuppy } from './pet.js';
import { ARENA, FACE, STAGE_H, DOG_SEAT } from './tourney.js';

const dir = (a, r) => ({ x: ARENA.x + Math.sin(a) * r, z: ARENA.z + Math.cos(a) * r });
export const BOARD = dir(FACE - 1.6, 4.6); // the duel screen, on the left of the stage seen from the camera
export const BOARD_RY = FACE + 0.3, BOARD_TILT = 0.22; // turned towards the camera, leaning back a little (like an easel)
export const BOARD_W = 3.4, BOARD_H = 1.7, BOARD_Y = 1.5; // the picture (its centre's height)
export const BOARD_TOP = BOARD_Y + BOARD_H / 2 + 0.2;
// Cocotte, on top of the screen, between the two players.
export const HEN_AT = { x: BOARD.x - Math.sin(BOARD_RY) * Math.sin(BOARD_TILT) * BOARD_TOP, y: Math.cos(BOARD_TILT) * BOARD_TOP, z: BOARD.z - Math.cos(BOARD_RY) * Math.sin(BOARD_TILT) * BOARD_TOP };
export const ROUNDS = 7; // seven rounds: a word each per round
export const CRAZY = 4; // the crazy round: the letters dance
export const WAVE = { solo: 10, two: 14 }; // zombies in the team wave (alone with the dog: 7 words + 3 socks)
export const DOG_EVERY = 2; // with the dog: after every second word, he steals a sock
export const POINTS = { first: 10, retry: 5, copied: 2 };
export const AVATARS = [
  { k: 'fox', e: '🦊', s: 1.5, fr: 'le renard', en: 'the fox' },
  { k: 'rabbit', e: '🐰', s: 1.7, fr: 'le lapin', en: 'the rabbit' },
  { k: 'panda', e: '🐼', s: 0.75, fr: 'le panda', en: 'the panda' },
  { k: 'cat', e: '🐱', s: 1.7, fr: 'le chat', en: 'the cat' },
  { k: 'pig', e: '🐷', s: 1.0, fr: 'le cochon', en: 'the pig' },
  { k: 'chicken', e: '🐥', s: 1.5, fr: 'le poussin', en: 'the chick' },
];

export const DUX = {
  fr: {
    name: 'Le duel de mots', board: 'L’écran du duel',
    boardSay: 'L’écran du duel ! Touche-le pour un duel de mots, à deux… ou contre ton chien !',
    wow: 'TCHAC ! L’écran du duel s’allume : DUEL ! Un duel de mots, à deux sur l’iPad… ou contre ton chien !',
    choose: 'Choisis : un duel à deux, ou un duel contre le chien.',
    choose2: 'Choisis : en équipe contre les zombies, à deux ou avec le chien. Ou bien un duel !',
    btnTwo: '👫 À deux', btnDog: '🐶 Contre le chien', btnTeamTwo: '🧟 Équipe à deux', btnTeamDog: '🧟 Équipe avec le chien', btnDuelTwo: '⚔️ Duel à deux', btnDuelDog: '⚔️ Duel contre le chien',
    btnRematch: '🔁 Revanche !', btnStop: '✋ Fini',
    menuTitle: '⚔️ Le duel de mots', endTitle: '🔁 La revanche', endSay: 'Une revanche, ou c’est fini : à toi de choisir !',
    pickP1: (n) => `${n || 'Joueur 1'}, choisis ton animal !`,
    pickP2: 'Joueur 2, choisis ton animal !',
    pickAge: 'Joueur 2 : quel âge as-tu ? Tes mots seront de ton âge.',
    p1: 'Joueur 1', p2: 'Joueur 2', dogDefault: 'Biscuit',
    start: (a, b) => `Le duel commence ! ${a} contre ${b} ! Sept manches : chacun son tour, chacun ses mots.`,
    roundSay: (r, n) => (r === n ? `Dernière manche ! Manche ${r} sur ${n} !` : `Manche ${r} sur ${n} !`),
    crazy: 'Manche folle ! Les lettres bougent toutes seules ! Attrape-les !',
    turn: (who) => `À toi, ${who} !`,
    wordTitle: (r, n, who) => `⚔️ Manche ${r} sur ${n} · ${who}`,
    crazyTitle: (who) => `🌀 Manche folle · ${who}`,
    wordInstr: 'Épelle le mot pour marquer des points !',
    crazyInstr: 'Les lettres dansent ! Attrape-les pour écrire le mot !',
    lead: (who) => `${who}, ton mot :`,
    scored: (who, p, tot) => `${who} : +${p} points ! ${tot} points en tout.`,
    dogTurn: (dog) => `Au tour de ${dog} ! Il va aboyer les lettres…`,
    dogLetters: (dog, l) => `${dog} aboie : ${l} !`,
    dogOk: (dog, p, tot) => `Bravo ${dog} ! +${p} points ! ${tot} points en tout.`,
    dogRetry: (dog, p, tot) => `Oups, ${dog} a mis une lettre de travers… +${p} points quand même. ${tot} points en tout.`,
    dogOs: (dog) => `Ouaf ! O… S… « OS » ! ${dog} a encore écrit OS ! Zéro point… mais quel bon chien !`,
    score: (a, sa, b, sb) => `${a} : ${sa} points. ${b} : ${sb} points.`,
    win: (w) => `${w} gagne le duel ! Voici la couronne du champion !`,
    tie: 'Égalité ! Deux champions… et deux couronnes !',
    crownYou: 'La couronne du champion du duel est sur ta tête ! Montre-la à tout le monde !',
    courageYou: 'Et pour toi, le chapeau du courage ! Bravo d’avoir joué jusqu’au bout !',
    courageP2: (who) => `Et ${who} gagne le chapeau du courage ! Bravo d’avoir joué jusqu’au bout !`,
    crownP2: (who) => `La couronne est pour ${who} !`,
    courageDog: (dog) => `Et ${dog} gagne le chapeau du courage ! Regarde comme il est fier !`,
    crownDog: (dog) => `La couronne est pour ${dog} ! Il remue la queue…`,
    done1: 'Bravo ! À ton prochain retour, la nuit : le mode équipe contre les zombies !',
    soon1: 'Le mode équipe contre les zombies arrive à ton prochain retour. En attendant, un autre duel !',
    partTwo: 'Cette nuit, des zombies arrivent dans l’arène ! Jouez en équipe pour les repousser : touche l’écran du duel !',
    teamStart: (n) => `La nuit tombe… ${n} zombies arrivent dans l’arène ! Tous ensemble, en équipe !`,
    teamTurn: (who) => `À toi, ${who} ! Un mot, un éclair !`,
    teamTitle: (k, n, who) => `🧟 Zombie ${k} sur ${n} · ${who}`,
    teamInstr: 'Épelle le mot : un éclair chasse le zombie !',
    zap: (n) => `ZAP ! Un éclair de mots ! Le zombie s’envole… fiiiiu ! ${n ? `Encore ${n} !` : ''}`.trim(),
    dogSock: (dog) => `${dog} attrape la chaussette d’un zombie ! Le zombie s’enfuit à cloche-pied !`,
    dogSock2: (dog) => `Encore une chaussette pour ${dog} ! Hop, hop, hop… le zombie s’enfuit !`,
    teamWin: 'Victoire de l’équipe ! Le soleil se lève, les zombies sont partis !',
    teamPrize: (dog) => (dog ? `Toute l’équipe gagne 15 étoiles… et ${dog} garde les chaussettes des zombies !` : 'Toute l’équipe gagne 15 étoiles ! Tapez-vous dans la main !'),
    done2: 'Bravo, l’équipe ! Une revanche quand tu veux : touche l’écran du duel.',
    again: 'Un duel quand tu veux : touche l’écran du duel !',
    cocotte: 'Cot cot ! Cocotte regardait le duel tout en haut de l’écran ! Elle s’envole…',
    notYet: 'touche l’écran du duel, dans l’arène du tournoi.',
    crownName: 'la couronne du champion du duel', courageName: 'le chapeau du courage',
    lines1: (d, w) => `⚔️ Duels joués : ${d} · 👑 Victoires : ${w}`,
    lines2: (n) => `🧟 Vagues de zombies repoussées : ${n}`,
    linesPrize: (l) => `🎁 Gagnés : ${l}`,
    linesSocks: (dog, n) => `🧦 Chaussettes de zombies gardées par ${dog} : ${n}`,
  },
  en: {
    name: 'The word duel', board: 'The duel screen',
    boardSay: 'The duel screen! Touch it for a word duel, with two players… or against your dog!',
    wow: 'TCHAK! The duel screen lights up: DUEL! A word duel, two players on the iPad… or against your dog!',
    choose: 'Choose: a duel with two players, or a duel against the dog.',
    choose2: 'Choose: a team against the zombies, two players or with the dog. Or a duel!',
    btnTwo: '👫 Two players', btnDog: '🐶 Against the dog', btnTeamTwo: '🧟 Team of two', btnTeamDog: '🧟 Team with the dog', btnDuelTwo: '⚔️ Duel, two players', btnDuelDog: '⚔️ Duel against the dog',
    btnRematch: '🔁 Rematch!', btnStop: '✋ Done',
    menuTitle: '⚔️ The word duel', endTitle: '🔁 The rematch', endSay: 'A rematch, or all done: you choose!',
    pickP1: (n) => `${n || 'Player 1'}, choose your animal!`,
    pickP2: 'Player 2, choose your animal!',
    pickAge: 'Player 2: how old are you? Your words will be just right for your age.',
    p1: 'Player 1', p2: 'Player 2', dogDefault: 'Biscuit',
    start: (a, b) => `The duel begins! ${a} against ${b}! Seven rounds: each in turn, each with their own words.`,
    roundSay: (r, n) => (r === n ? `Last round! Round ${r} of ${n}!` : `Round ${r} of ${n}!`),
    crazy: 'Crazy round! The letters move all by themselves! Catch them!',
    turn: (who) => `Your turn, ${who}!`,
    wordTitle: (r, n, who) => `⚔️ Round ${r} of ${n} · ${who}`,
    crazyTitle: (who) => `🌀 Crazy round · ${who}`,
    wordInstr: 'Spell the word to score points!',
    crazyInstr: 'The letters are dancing! Catch them to write the word!',
    lead: (who) => `${who}, your word:`,
    scored: (who, p, tot) => `${who}: +${p} points! ${tot} points in all.`,
    dogTurn: (dog) => `${dog}’s turn! He is going to bark the letters…`,
    dogLetters: (dog, l) => `${dog} barks: ${l}!`,
    dogOk: (dog, p, tot) => `Great job, ${dog}! +${p} points! ${tot} points in all.`,
    dogRetry: (dog, p, tot) => `Oops, ${dog} got one letter wrong… +${p} points anyway. ${tot} points in all.`,
    dogOs: (dog) => `Woof! B… O… N… E… "BONE"! ${dog} wrote BONE again! Zero points… but what a good dog!`,
    score: (a, sa, b, sb) => `${a}: ${sa} points. ${b}: ${sb} points.`,
    win: (w) => `${w} wins the duel! Here is the champion’s crown!`,
    tie: 'A tie! Two champions… and two crowns!',
    crownYou: 'The duel champion’s crown is on your head! Show it to everyone!',
    courageYou: 'And for you, the hat of courage! Great job playing to the very end!',
    courageP2: (who) => `And ${who} wins the hat of courage! Great job playing to the very end!`,
    crownP2: (who) => `The crown goes to ${who}!`,
    courageDog: (dog) => `And ${dog} wins the hat of courage! Look how proud he is!`,
    crownDog: (dog) => `The crown goes to ${dog}! He wags his tail…`,
    done1: 'Great job! Next time you come back, at night: team mode against the zombies!',
    soon1: 'Team mode against the zombies is coming next time you come back. Until then, another duel!',
    partTwo: 'Tonight, zombies are coming into the arena! Play as a team to chase them away: touch the duel screen!',
    teamStart: (n) => `Night falls… ${n} zombies are coming into the arena! All together, as a team!`,
    teamTurn: (who) => `Your turn, ${who}! One word, one lightning bolt!`,
    teamTitle: (k, n, who) => `🧟 Zombie ${k} of ${n} · ${who}`,
    teamInstr: 'Spell the word: a lightning bolt chases the zombie away!',
    zap: (n) => `ZAP! A lightning bolt of words! The zombie flies off… whoosh! ${n ? `${n} more!` : ''}`.trim(),
    dogSock: (dog) => `${dog} grabs a zombie’s sock! The zombie runs away hopping on one foot!`,
    dogSock2: (dog) => `Another sock for ${dog}! Hop, hop, hop… the zombie runs away!`,
    teamWin: 'The team wins! The sun comes up, the zombies are gone!',
    teamPrize: (dog) => (dog ? `The whole team wins 15 stars… and ${dog} keeps the zombies’ socks!` : 'The whole team wins 15 stars! High five!'),
    done2: 'Great job, team! A rematch whenever you like: touch the duel screen.',
    again: 'A duel whenever you like: touch the duel screen!',
    cocotte: 'Cluck cluck! Cocotte was watching the duel from the top of the screen! Off she flies…',
    notYet: 'touch the duel screen, in the tournament arena.',
    crownName: 'the duel champion’s crown', courageName: 'the hat of courage',
    lines1: (d, w) => `⚔️ Duels played: ${d} · 👑 Wins: ${w}`,
    lines2: (n) => `🧟 Zombie waves chased away: ${n}`,
    linesPrize: (l) => `🎁 Won: ${l}`,
    linesSocks: (dog, n) => `🧦 Zombie socks kept by ${dog}: ${n}`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);
function tinted(g, c) {
  g = g.index ? g.toNonIndexed() : g;
  const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
// The screen's frame, in its own coordinates (its front looks along +z): two posts, a thick wooden frame, little
// red and blue lamps at the top corners. One mesh.
function frameGeo() {
  const W = BOARD_W, H = BOARD_H, Y = BOARD_Y;
  return model([
    [0.18, Y + H / 2 + 0.1, 0.18, 0x6a4428, -W / 2 - 0.05, (Y + H / 2 + 0.1) / 2, -0.08], [0.18, Y + H / 2 + 0.1, 0.18, 0x6a4428, W / 2 + 0.05, (Y + H / 2 + 0.1) / 2, -0.08],
    [W + 0.4, 0.2, 0.22, 0x8a5a32, 0, Y + H / 2 + 0.1, -0.05], [W + 0.4, 0.2, 0.22, 0x8a5a32, 0, Y - H / 2 - 0.1, -0.05],
    [0.2, H + 0.2, 0.22, 0x8a5a32, -W / 2 - 0.1, Y, -0.05], [0.2, H + 0.2, 0.22, 0x8a5a32, W / 2 + 0.1, Y, -0.05],
    [W, H, 0.06, 0x14182a, 0, Y, -0.1], // the back of the screen
    [0.3, 0.3, 0.3, 0x2a5fb8, -W / 2 - 0.1, Y + H / 2 + 0.32, -0.05], [0.3, 0.3, 0.3, 0xd8302a, W / 2 + 0.1, Y + H / 2 + 0.32, -0.05],
    [0.5, 0.08, 0.5, 0x5a3a20, -W / 2 - 0.05, 0.04, -0.08], [0.5, 0.08, 0.5, 0x5a3a20, W / 2 + 0.05, 0.04, -0.08],
  ]);
}
// A zombie of the night wave: blocky, green, arms forward… and one red and white striped sock (the dog's gag).
function zombieGeo() {
  const S = 0x5aa84a, D = 0x3a7a3a, T = 0x3a8a9a, P = 0x3a3a6a;
  return model([
    [0.2, 0.62, 0.22, P, -0.13, 0.31, 0], [0.2, 0.62, 0.22, P, 0.13, 0.31, 0],
    [0.22, 0.22, 0.24, 0xffffff, 0.13, 0.12, 0], [0.23, 0.06, 0.25, 0xd8302a, 0.13, 0.06, 0], [0.23, 0.06, 0.25, 0xd8302a, 0.13, 0.18, 0], // the striped sock
    [0.24, 0.12, 0.3, 0x2a2a2e, -0.13, 0.06, 0.03],
    [0.56, 0.62, 0.3, T, 0, 0.93, 0], [0.57, 0.12, 0.31, 0x2a6a7a, 0, 0.66, 0],
    [0.16, 0.16, 0.62, S, -0.36, 1.12, 0.28], [0.16, 0.16, 0.62, S, 0.36, 1.12, 0.28],
    [0.48, 0.46, 0.46, S, 0, 1.48, 0], [0.5, 0.1, 0.48, D, 0, 1.73, 0],
    [0.1, 0.1, 0.03, 0x111111, -0.11, 1.52, 0.235], [0.1, 0.1, 0.03, 0x111111, 0.11, 1.52, 0.235], [0.04, 0.04, 0.03, 0xff3a3a, -0.11, 1.52, 0.25], [0.04, 0.04, 0.03, 0xff3a3a, 0.11, 1.52, 0.25],
    [0.22, 0.05, 0.03, 0x2a4a2a, 0, 1.36, 0.235],
  ]);
}
// The prizes: the champion's crown and the hat of courage (a tall purple hat with a big red feather).
export function crownGeo() {
  const G = 0xf6c43a, R = 0xd8302a;
  return model([[0.36, 0.08, 0.36, G, 0, 0.04, 0], [0.07, 0.12, 0.07, G, -0.15, 0.13, 0.15], [0.07, 0.12, 0.07, G, 0.15, 0.13, 0.15], [0.07, 0.12, 0.07, G, -0.15, 0.13, -0.15], [0.07, 0.12, 0.07, G, 0.15, 0.13, -0.15], [0.07, 0.14, 0.07, G, 0, 0.14, 0.17], [0.07, 0.14, 0.07, G, 0, 0.14, -0.17], [0.06, 0.06, 0.03, R, 0, 0.05, 0.19]]);
}
export function courageGeo() {
  const P = 0x6a3ab8, G = 0xf6c43a, R = 0xe8302a;
  return model([[0.46, 0.04, 0.46, P, 0, 0.02, 0], [0.28, 0.34, 0.28, P, 0, 0.2, 0], [0.29, 0.07, 0.29, G, 0, 0.08, 0], [0.06, 0.06, 0.03, 0xffffff, 0, 0.09, 0.15], [0.05, 0.4, 0.05, R, 0.12, 0.42, -0.06], [0.08, 0.18, 0.06, R, 0.14, 0.58, -0.1], [0.06, 0.1, 0.05, 0xff8a3a, 0.16, 0.7, -0.12]]);
}
export function buildPrize(kind) { const m = new THREE.Mesh(kind === 'crown' ? crownGeo() : courageGeo(), MAT); m.castShadow = true; return m; }
// The lightning bolt (a zigzag of thin boxes) from the stage to the zombie.
function boltGeo() {
  const geos = [];
  let x = 0, y = 0;
  for (let i = 0; i < 6; i++) {
    const nx = (i % 2 ? -0.18 : 0.18), ny = (i + 1) / 6;
    const len = Math.hypot(nx - x, ny - y);
    const g = new THREE.BoxGeometry(0.07, len, 0.07);
    g.rotateZ(-Math.atan2(nx - x, ny - y));
    g.translate((x + nx) / 2, (y + ny) / 2, 0);
    geos.push(tinted(g, i % 2 ? 0xfff6a0 : 0xffe14a));
    x = nx; y = ny;
  }
  const g = mergeGeometries(geos);
  geos.forEach((q) => q.dispose());
  g.rotateX(Math.PI / 2); // (it points along +z, one unit long)
  return g;
}

export class DuelBoard {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = s.groundAt(BOARD.x, BOARD.z);
    this.gy = gy;
    this.agy = s.groundAt(ARENA.x, ARENA.z);
    this.root = new THREE.Group();
    this.root.position.set(BOARD.x, gy, BOARD.z);
    this.root.rotation.set(-BOARD_TILT, BOARD_RY, 0, 'YXZ');
    s.scene.add(this.root);
    this.frame = new THREE.Mesh(frameGeo(), MAT);
    this.frame.castShadow = true;
    this.root.add(this.frame);
    // The picture: a canvas (the two players, their animals, the points, whose turn it is).
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512; this.canvas.height = 256;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.screen = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_W, BOARD_H), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }));
    this.screen.position.set(0, BOARD_Y, -0.06);
    this.root.add(this.screen);
    this.view = { mode: 'off' };
    this.flashT = 0;
    this.draw();
    // On the stage: the second player's animal, or the dog (a puppy of his own: the real one waits by the stands).
    this.stageRoot = new THREE.Group();
    this.stageRoot.position.set(ARENA.x, this.agy + STAGE_H, ARENA.z);
    s.scene.add(this.stageRoot);
    this.dog = buildPuppy();
    this.dog.visible = false;
    this.stageRoot.add(this.dog);
    this.p2 = null; this.p2Key = null;
    this.hats = { p2: null, dog: null };
    this.dogHop = 0; this.dogRun = null;
    this.sock = new THREE.Mesh(model([[0.1, 0.22, 0.1, 0xffffff, 0, 0, 0], [0.11, 0.05, 0.11, 0xd8302a, 0, 0.05, 0], [0.11, 0.05, 0.11, 0xd8302a, 0, -0.06, 0], [0.1, 0.08, 0.16, 0xffffff, 0, -0.12, 0.04]]), MAT);
    this.sock.visible = false;
    // The crown or hat that comes down from the sky onto a head.
    this.prizeFly = null;
    this.prizeMeshes = { crown: new THREE.Mesh(crownGeo(), MAT), courage: new THREE.Mesh(courageGeo(), MAT) };
    for (const m of Object.values(this.prizeMeshes)) { m.visible = false; m.scale.setScalar(1.6); s.scene.add(m); }
    // The night wave (built the first time).
    this.zombies = [];
    this.bolt = new THREE.Mesh(boltGeo(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    this.bolt.visible = false; this.boltT = 0;
    s.scene.add(this.bolt);
    this.ride = false;
    // What can be bumped into: the two posts.
    const rx = Math.cos(BOARD_RY), rz = -Math.sin(BOARD_RY);
    for (const k of [-1, 1]) s.collidables.push({ x: BOARD.x + rx * k * (BOARD_W / 2 + 0.05), z: BOARD.z + rz * k * (BOARD_W / 2 + 0.05), r: 0.3 });
    for (const k of [-0.8, 0, 0.8]) s.collidables.push({ x: BOARD.x + rx * k, z: BOARD.z + rz * k, r: 0.45 }); // (nobody walks through the screen)
    const front = { x: BOARD.x + Math.sin(BOARD_RY) * 1.3, z: BOARD.z + Math.cos(BOARD_RY) * 1.3 };
    this.obj = s._addInteractable({ kind: 'dboard', worldPos: new THREE.Vector3(front.x, gy, front.z), iconY: 0.5, reach: 2.6, hitRadius: 1.2 });
    for (const m of [this.root, this.stageRoot, this.bolt, ...Object.values(this.prizeMeshes)]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  // Where the players stand on the stage: the hero on the left, the other one on the right (seen from the camera).
  spot(side) { const r = side ? 0.55 : -0.55; return { x: ARENA.x + Math.cos(FACE) * r, z: ARENA.z - Math.sin(FACE) * r, y: this.agy + STAGE_H }; }
  focus(secs, y = 1.8) { const c = { x: (ARENA.x + BOARD.x) / 2, z: (ARENA.z + BOARD.z) / 2 }; this.s.camFocus = { x: c.x, z: c.z, y, t: secs }; }
  // The wow: TCHAC! the screen flashes DUEL! between two lightning bolts.
  wow() { this.flashT = 3.2; this.view = { mode: 'flash' }; this.draw(); }
  // The other player on the stage: an animal, or the dog.
  setOther(kind, key = null) {
    this.dog.visible = kind === 'dog';
    if (this.p2 && (kind !== 'animal' || this.p2Key !== key)) { this.stageRoot.remove(this.p2); this.p2.geometry.dispose(); this.p2 = null; this.p2Key = null; }
    if (kind === 'animal' && !this.p2) {
      const a = AVATARS.find((x) => x.k === key) ?? AVATARS[0];
      this.p2 = new THREE.Mesh(model(ANIMAL_KINDS[a.k].boxes()), MAT);
      this.p2.scale.setScalar(a.s);
      this.p2.castShadow = true;
      this.p2.userData.dynamic = true;
      this.p2Key = key;
      this.stageRoot.add(this.p2);
    }
    const p = this.spot(1);
    for (const m of [this.dog, this.p2]) if (m) { m.position.set(p.x - ARENA.x, 0, p.z - ARENA.z); m.rotation.y = FACE - 0.5; }
    this.hatOn(null);
  }
  hideOther() { this.setOther(null); this.dog.visible = false; this.sock.visible = false; }
  // A prize on the other player's head (or none).
  hatOn(kind) {
    for (const k of ['p2', 'dog']) { if (this.hats[k]) { this.hats[k].parent?.remove(this.hats[k]); this.hats[k] = null; } }
    if (!kind) return;
    const make = () => { const m = new THREE.Mesh(kind === 'crown' ? crownGeo() : courageGeo(), MAT); m.userData.dynamic = true; return m; };
    if (this.dog.visible) { const h = make(); h.position.set(0, 0.18, 0); h.scale.setScalar(0.9); this.dog.userData.parts.head.add(h); this.hats.dog = h; }
    if (this.p2) { const h = make(); h.position.set(0, this.p2Top() - 0.03, 0.12); h.scale.setScalar(0.9 / this.p2.scale.y); this.p2.add(h); this.hats.p2 = h; }
  }
  p2Top() { const g = this.p2.geometry; if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; }
  // The prize comes down from the sky, spinning, onto a head ('hero', 'other'); onPrize(kind, who) when it lands.
  dropPrize(kind, who) { const m = this.prizeMeshes[kind]; m.visible = true; this.prizeFly = { kind, who, k: 0 }; }
  headPos(who) {
    if (who === 'hero') { const p = this.s.player.position; return new THREE.Vector3(p.x, p.y + 2.0, p.z); }
    const p = this.spot(1);
    return new THREE.Vector3(p.x, p.y + (this.dog.visible ? 1.0 : this.p2 ? this.p2Top() * this.p2.scale.y + 0.05 : 1.0), p.z);
  }
  // The dog barks the letters one after the other (they appear on the screen); onBark(i) at each one.
  dogSpell(letters, gap = 0.55) { this.dogSay = { letters, k: 0, t: 0.3, gap }; this.view.dogLetters = ''; this.draw(); }
  get dogBusy() { return !!this.dogSay; }
  // The night wave: `n` zombies come out of the edge of the ring, three at a time, and walk slowly to the stage.
  spawnWave(n) {
    this.clearWave();
    if (!this.zGeo) this.zGeo = zombieGeo();
    this.waveLeft = n;
    for (let i = 0; i < Math.min(3, n); i++) this._spawnZombie(i);
  }
  _spawnZombie(i) {
    if (this.waveLeft <= 0) return;
    this.waveLeft--;
    let m = this.zPool?.pop();
    if (!m) { m = new THREE.Mesh(this.zGeo, MAT); m.castShadow = true; m.userData.dynamic = true; this.s.scene.add(m); }
    const a = FACE + (((this.zSeq = (this.zSeq ?? 0) + 1) * 0.83 + i * 0.6) % 2.4) - 1.2;
    const p = dir(a, 7.4);
    m.position.set(p.x, this.s.groundAt(p.x, p.z), p.z);
    m.rotation.set(0, Math.atan2(ARENA.x - p.x, ARENA.z - p.z), 0);
    m.scale.setScalar(1);
    m.visible = true;
    this.zombies.push({ m, a, r: 7.4, state: 'walk', t: 0, ph: Math.random() * 6 });
  }
  get zombiesUp() { return this.zombies.filter((z) => z.state === 'walk'); }
  clearWave() { this.zPool ??= []; for (const z of this.zombies) { z.m.visible = false; this.zPool.push(z.m); } this.zombies = []; this.waveLeft = 0; }
  // A word: the lightning bolt from the player's spot to the nearest zombie, which flies off spinning.
  zap(side = 0) {
    const z = this.zombiesUp.sort((a, b) => a.r - b.r)[0];
    if (!z) return null;
    z.state = 'zapped'; z.t = 0;
    const from = this.spot(side), to = z.m.position;
    const v = new THREE.Vector3(to.x - from.x, to.y + 1.1 - (from.y + 1.6), to.z - from.z);
    this.bolt.position.set(from.x, from.y + 1.6, from.z);
    this.bolt.scale.set(1.4, 1.4, v.length());
    this.bolt.lookAt(to.x, to.y + 1.1, to.z);
    this.bolt.visible = true; this.boltT = 0.35;
    return z;
  }
  // The dog runs to the nearest zombie and steals its sock: the zombie runs away hopping on one foot.
  dogSteal() {
    const z = this.zombiesUp.sort((a, b) => a.r - b.r)[0];
    if (!z) return null;
    z.state = 'target';
    this.dogRun = { z, k: 0, phase: 'go' };
    return z;
  }
  // The real dog, while the hero is on the stage: in the front row of the stands (hidden when he plays on the stage).
  seatDog(pet, t) {
    const m = pet.mesh, p = DOG_SEAT;
    m.position.set(p.x, this.agy + p.y, p.z);
    m.rotation.y = Math.atan2(ARENA.x - p.x, ARENA.z - p.z);
    m.visible = !this.dog.visible;
    const tail = m.userData.parts?.tail;
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.6;
  }
  get riding() { return this.ride; }
  start() { this.ride = true; }
  stop() { this.ride = false; this.s.player.userData.armsUp = false; }
  rideStep() {
    const s = this.s, p = this.spot(0);
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6);
    s.player.position.set(p.x, p.y, p.z);
    s.player.rotation.y = FACE + 0.5;
    s.player.userData.isMoving = false;
    if (!s.camFocus || s.camFocus.soft || s.camFocus.t <= 0) s.camFocus = { x: (ARENA.x * 2 + BOARD.x) / 3 + Math.sin(FACE) * 1.2, z: (ARENA.z * 2 + BOARD.z) / 3 + Math.cos(FACE) * 1.2, y: 1.8, t: 0.3, soft: true };
  }
  // The picture on the screen.
  setView(v) { this.view = { ...this.view, ...v }; this.draw(); }
  draw() {
    const c = this.canvas.getContext('2d'), v = this.view, W = 512, H = 256;
    const grd = c.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1a2a5a'); grd.addColorStop(1, '#0c1430');
    c.fillStyle = grd; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const font = (px, w = 900) => `${w} ${px}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    if (v.mode === 'off') {
      c.fillStyle = '#ffd34a'; c.font = font(64); c.fillText('⚔️ DUEL', W / 2, H / 2 - 10);
      c.fillStyle = '#9fb4ff'; c.font = font(22, 700); c.fillText(v.sub ?? '', W / 2, H - 34);
    } else if (v.mode === 'flash') {
      const on = Math.floor(this.t * 8) % 2 === 0;
      c.fillStyle = on ? '#ffe14a' : '#ffffff'; c.font = font(112); c.fillText('DUEL !', W / 2, H / 2 + 4);
      c.font = font(80); c.fillText('⚡', 52, H / 2); c.fillText('⚡', W - 52, H / 2);
    } else {
      // Two panels (blue on the left, red on the right), the turn in gold, the points; the round in the middle.
      const team = v.mode === 'team';
      const panel = (x, col, p, on) => {
        c.fillStyle = col; c.fillRect(x, 54, 200, 190);
        if (on) { c.strokeStyle = '#ffd34a'; c.lineWidth = 8; c.strokeRect(x + 4, 58, 192, 182); }
        c.font = font(70, 400); c.fillStyle = '#fff'; c.fillText(p?.e ?? '?', x + 100, 112);
        c.font = font(28, 800); c.fillText((p?.name ?? '').slice(0, 12), x + 100, 166);
        if (!team) { c.font = font(40); c.fillStyle = '#ffe14a'; c.fillText(String(p?.sc ?? 0), x + 100, 212); }
      };
      panel(8, '#2a5fb8', v.a, v.turn === 0);
      panel(W - 208, '#b8302a', v.b, v.turn === 1);
      c.fillStyle = '#fff'; c.font = font(30); c.fillText(team ? '🤝' : 'VS', W / 2, 140);
      c.fillStyle = '#ffd34a'; c.font = font(24, 800); c.fillText(v.title ?? '', W / 2, 28);
      if (team) { c.font = font(28); c.fillStyle = '#9aff7a'; c.fillText(`🧟 ${v.left ?? 0}`, W / 2, 200); }
      if (v.dogLetters) { c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(W - 208, 182, 200, 56); c.font = font(36); c.fillStyle = '#ffe14a'; c.fillText(v.dogLetters.toUpperCase(), W - 108, 210); }
    }
    this.tex.needsUpdate = true;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const world = !!s.worlds?.current;
    const near = !world && Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < 30;
    this.root.visible = near; this.stageRoot.visible = near;
    if (!near && !this.ride) { for (const z of this.zombies) z.m.visible = false; return; }
    if (this.flashT > 0) { this.flashT -= dt; this.draw(); if (this.flashT <= 0) this.setView({ mode: 'off' }); }
    // The other player hops a little; the dog barks with a jump.
    if (this.dogHop > 0) this.dogHop = Math.max(0, this.dogHop - dt);
    const hop = Math.abs(Math.sin(this.t * 12)) * 0.25 * (this.dogHop > 0 ? 1 : 0);
    if (this.p2) this.p2.position.y = Math.abs(Math.sin(this.t * 3)) * 0.04;
    if (this.dog.visible && !this.dogRun) { this.dog.position.y = hop; const tail = this.dog.userData.parts?.tail; if (tail) tail.rotation.y = Math.sin(this.t * 14) * 0.6; }
    // The dog's letters, one bark at a time.
    if (this.dogSay) {
      const d = this.dogSay;
      d.t -= dt;
      if (d.t <= 0) {
        if (d.k < d.letters.length) { this.view.dogLetters = d.letters.slice(0, d.k + 1).join(''); this.draw(); this.dogHop = 0.3; this.onBark?.(d.k, d.letters[d.k]); d.k++; d.t = d.gap; }
        else { this.dogSay = null; this.onDogDone?.(); }
      }
    }
    // The dog's run to steal a sock, and back.
    if (this.dogRun) {
      const r = this.dogRun, home = this.spot(1), z = r.z;
      r.k += dt / 0.7;
      const a = new THREE.Vector3(home.x, home.y, home.z), b = new THREE.Vector3(z.m.position.x, z.m.position.y, z.m.position.z);
      const u = Math.min(1, r.k);
      const from = r.phase === 'go' ? a : b, to = r.phase === 'go' ? b : a;
      const q = from.clone().lerp(to, easeOut(u));
      q.y += Math.sin(u * Math.PI) * 0.8;
      this.dog.position.set(q.x - ARENA.x, q.y - this.stageRoot.position.y, q.z - ARENA.z);
      this.dog.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
      if (u >= 1) {
        if (r.phase === 'go') {
          r.phase = 'back'; r.k = 0;
          z.state = 'hop'; z.t = 0;
          if (!this.sock.parent) this.dog.userData.parts.head.add(this.sock);
          this.sock.position.set(0, -0.12, 0.32); this.sock.rotation.set(0, 0, Math.PI / 2); this.sock.visible = true;
          this.onSock?.(z);
        } else { this.dogRun = null; this.dog.position.set(home.x - ARENA.x, 0, home.z - ARENA.z); this.dog.rotation.y = FACE - 0.5; }
      }
    }
    // The zombies: they walk to the stage (and wait at its edge, grumbling), fly off zapped, or hop away.
    for (const z of this.zombies) {
      const m = z.m;
      m.visible = near;
      z.t += dt;
      if (z.state === 'walk' || z.state === 'target') {
        if (z.r > 2.3 && z.state === 'walk') z.r = Math.max(2.3, z.r - dt * 0.5);
        const q = dir(z.a, z.r);
        m.position.set(q.x, s.groundAt(q.x, q.z) + Math.abs(Math.sin(z.t * 4 + z.ph)) * 0.06, q.z);
        m.rotation.z = Math.sin(z.t * 3 + z.ph) * 0.12;
      } else if (z.state === 'zapped') {
        const k = Math.min(1, z.t / 1.3);
        m.position.y += dt * (3 + k * 10);
        m.rotation.y += dt * 18;
        m.scale.setScalar(Math.max(0.01, 1 - k));
        if (k >= 1) { z.state = 'gone'; m.visible = false; }
      } else if (z.state === 'hop') {
        // Hopping on one foot, back to the edge of the ring.
        z.r += dt * 2.2;
        const q = dir(z.a, z.r);
        m.position.set(q.x, s.groundAt(q.x, q.z) + Math.abs(Math.sin(z.t * 9)) * 0.45, q.z);
        m.rotation.y = Math.atan2(q.x - ARENA.x, q.z - ARENA.z);
        m.rotation.z = 0.35;
        if (z.r > 8.5) { z.state = 'gone'; m.visible = false; }
      } else m.visible = false;
    }
    if (this.zombies.length) {
      const gone = this.zombies.filter((z) => z.state === 'gone');
      for (const z of gone) { this.zPool.push(z.m); this.zombies.splice(this.zombies.indexOf(z), 1); this._spawnZombie(0); }
    }
    if (this.boltT > 0) { this.boltT -= dt; this.bolt.visible = this.boltT > 0 && Math.floor(this.boltT * 30) % 3 !== 0; if (this.boltT <= 0) this.bolt.visible = false; }
    // The prize: down from the sky, spinning, onto the head.
    if (this.prizeFly) {
      const f = this.prizeFly, m = this.prizeMeshes[f.kind], top = this.headPos(f.who);
      f.k = Math.min(1, f.k + dt / 1.6);
      m.position.set(top.x, top.y + (1 - easeOut(f.k)) * 8, top.z);
      m.rotation.y = f.k * Math.PI * 6;
      if (f.k >= 1) { m.visible = false; this.prizeFly = null; this.onPrize?.(f.kind, f.who); }
    }
  }
}
