// Bulletin et médailles (J30, v1.48.0). In the tournament's arena, on the sand to the right of the stage, a podium
// with three steps (gold, silver, bronze) and, behind it, the medal board (twelve round slots). The wow: touch the
// podium, "Rrrou, rrrou!" the carrier pigeon flies in with a rolled-up bulletin, drops it, TADAAA! a fanfare, the
// friends fill the stands; Alaric reads the bulletin aloud (words learnt, words written, zombies, places, stars,
// feathers, cups). Session 1: seven funny medals (one word each, the hero on the top step): the chocolate one is
// gobbled up by the dog (the gag) and the pigeon brings another. Session 2: five medals to win, each with its goal
// in sight on the board ("Kangaroo: jump 15 times"); a medal won is collected at the podium with one word. The
// medals are worn on the costume (to show off). Then, every Sunday, the bulletin of the week.
// Merged vertex-coloured meshes: the podium and its board are one mesh, the board's medals one, the chest's one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model } from './fauna.js';
import { ARENA, FACE } from './tourney.js';
import { pigeonGeo, wingGeo } from './mail.js';

const dir = (a, r) => ({ x: ARENA.x + Math.sin(a) * r, z: ARENA.z + Math.cos(a) * r });
export const PODIUM = dir(FACE + 1.5, 4.4); // on the sand, to the right of the stage (seen from the camera)
export const PODIUM_RY = FACE + 0.35; // it faces the camera, turned a little towards the middle of the arena
export const TOP_H = 1.0, STEP2_H = 0.7, STEP3_H = 0.45, STEP_W = 0.9;
const local = (lx, lz) => ({ x: PODIUM.x + Math.cos(PODIUM_RY) * lx + Math.sin(PODIUM_RY) * lz, z: PODIUM.z - Math.sin(PODIUM_RY) * lx + Math.cos(PODIUM_RY) * lz });
// Cocotte, on the third step (bronze), with a chocolate medal (J30).
export const HEN_AT = { ...local(STEP_W, 0.1), y: STEP3_H };
export const FRONT = local(0, 1.55); // where the hero stands to touch the podium

// Session 1: seven funny medals, one word each. `choco`: the dog gobbles it up (the gag), the pigeon brings another.
export const MEDALS1 = [
  { id: 'words', emoji: '📚', col: 0x2a5fb8 },
  { id: 'sheep', emoji: '🐑', col: 0xf4f0e6 },
  { id: 'long', emoji: '📏', col: 0x8a4ad8, long: true },
  { id: 'choco', emoji: '🍫', col: 0x6a3a1a, choco: true },
  { id: 'zombie', emoji: '🧟', col: 0x4f9a3a },
  { id: 'explorer', emoji: '🗺️', col: 0xe8902a },
  { id: 'hen', emoji: '🐔', col: 0xd8302a },
];
export const CHOCO_AT = 3; // the fourth medal
// Session 2: five medals to win, each with its goal in sight. `ev`: what counts (see game.js, medalEvent).
export const MEDALS2 = [
  { id: 'flash', emoji: '⚡', col: 0xf6c43a, ev: 'firstTry', goal: 4 },
  { id: 'giraffe', emoji: '🦒', col: 0xe8b040, ev: 'long', goal: 3 },
  { id: 'hugs', emoji: '🐑', col: 0xff8ab8, ev: 'sheep', goal: 5 },
  { id: 'kangaroo', emoji: '🦘', col: 0xc8803a, ev: 'jump', goal: 15 },
  { id: 'dog', emoji: '🐶', col: 0x3aa0d8, ev: 'pat', goal: 3, alt: { id: 'pen', emoji: '✏️', col: 0x3aa0d8, ev: 'word', goal: 6 } },
];
export const longMin = (age) => ((age ?? 6) <= 5 ? 4 : 6); // a "long" word: 6 letters or more (4 at 5)

export const MDX = {
  fr: {
    name: 'Bulletin et médailles', podium: 'Le podium des médailles',
    podiumSay: 'Le podium des médailles ! Touche-le : le pigeon voyageur t’apporte ton bulletin !',
    wow: 'Rrrou, rrrou ! Le pigeon voyageur arrive avec ton bulletin ! Tadaaa !',
    read: (n) => `Oyez, oyez ! Voici le bulletin de ${n || 'notre champion'} !`,
    bTitle: (n) => `📜 Le bulletin de ${n || 'notre héros'}`,
    bWeekTitle: (n) => `📜 Le bulletin de la semaine de ${n || 'notre héros'}`,
    stats: {
      learnt: (n) => `📚 Mots appris : ${n}`,
      written: (n) => `✍️ Mots écrits : ${n}`,
      week: (n) => `✍️ Mots écrits cette semaine : ${n}`,
      zombies: (n) => `🧟 Zombies envoyés dans les airs : ${n}`,
      places: (n, N) => `🗺️ Lieux découverts : ${n} sur ${N}`,
      stars: (n) => `⭐ Étoiles : ${n}`,
      feathers: (n) => `🪶 Plumes de Cocotte : ${n}`,
      cups: (n) => `🏆 Coupes du tournoi : ${n}`,
      medals: (n) => `🏅 Médailles : ${n}`,
    },
    bMedals1: 'Les médailles à gagner aujourd’hui :',
    bMedals2: 'Les médailles à gagner :',
    bWon: 'Tes médailles :',
    btnGo: '🏅 À moi les médailles !', btnOk: '👍 Super !', btnListen: '🔊',
    proud: 'Montre ton bulletin à tes parents : ils seront fiers de toi !',
    medalsIntro: 'Et maintenant… les médailles ! Pour chaque médaille, écris un mot. Monte sur le podium !',
    names: {
      words: 'Dévoreur de mots', sheep: 'Ami des moutons', long: 'Roi des mots longs', choco: 'Le plus gourmand',
      zombie: 'Chasseur de zombies', explorer: 'Grand explorateur', hen: 'Ami de Cocotte',
      flash: 'Éclair', giraffe: 'Girafe des mots', hugs: 'Câlin des moutons', kangaroo: 'Kangourou', dog: 'Meilleur ami du chien', pen: 'Plume magique',
    },
    why: {
      words: (n) => (n ? `Tu as appris ${n} mots !` : 'Tu dévores les mots !'),
      sheep: () => 'Les moutons font « Bêêê » quand tu passes !',
      long: (w) => (w ? `Ton mot le plus long : « ${w} » !` : 'Les mots longs ne te font pas peur !'),
      choco: () => 'Une médaille en chocolat, rien que pour toi !',
      zombie: (n) => (n ? `${n} zombies envoyés dans les airs !` : 'Les zombies tremblent quand tu passes !'),
      explorer: (n, N) => `${n} lieux découverts sur ${N} !`,
      hen: (n) => (n ? `${n} plumes dorées de Cocotte !` : 'Cocotte te fait un clin d’œil !'),
    },
    goals: {
      flash: (g) => `Écris ${g} mots justes du premier coup.`,
      giraffe: (g) => `Écris ${g} mots longs. Touche le podium pour un mot long !`,
      hugs: (g) => `Fais un câlin à ${g} moutons : va tout contre eux !`,
      kangaroo: (g) => `Saute ${g} fois.`,
      dog: (g) => `Caresse ton chien ${g} fois.`,
      pen: (g) => `Écris ${g} mots.`,
    },
    announce: (name, why) => `Médaille « ${name} » ! ${why} Écris le mot pour la gagner !`,
    wordTitle: (k, n) => `🏅 Médaille ${k} sur ${n}`,
    wordInstr: 'Écris le mot : la médaille est à toi !',
    lead: 'Pour la médaille :',
    won: (name) => `Bravo ! La médaille « ${name} » est à toi !`,
    chocoDog: (dog) => `CROC ! Miam miam… ${dog} a mangé la médaille en chocolat !`,
    chocoBird: 'Toc toc toc ! Le pigeon picore la médaille en chocolat ! Miam !',
    chocoMore: 'Pas de souci : le pigeon en apporte une autre ! Celle-là, on la garde !',
    done1: 'Bravo ! Sept médailles ! Montre ton bulletin à tes parents : ils seront fiers de toi ! À ton prochain retour : cinq médailles à gagner !',
    soon1: 'Cinq nouvelles médailles arrivent à ton prochain retour ! Touche le podium pour relire ton bulletin.',
    partTwo: 'Rrrou ! Le pigeon revient au podium : cinq nouvelles médailles à gagner ! Va voir le podium !',
    board2: 'Cinq médailles à gagner !',
    goalLine: (e, name, goal, n, g) => `${e} ${name} : ${goal} (${n} sur ${g})`,
    goalDone: (name) => `Médaille gagnée : « ${name} » ! Viens la chercher au podium : un mot, et elle est à toi !`,
    receive: (name) => `La médaille « ${name} » ! Écris le mot pour la recevoir !`,
    receiveTitle: '🏅 Une médaille pour toi', receiveInstr: 'Écris le mot pour recevoir ta médaille !',
    longSay: 'Un mot long, pour la girafe des mots !', longTitle: '🦒 Un mot long', longInstr: 'Un mot long ! Écris-le lettre par lettre.',
    flashSay: 'Un mot éclair : juste du premier coup !', flashTitle: '⚡ Un mot éclair', flashInstr: 'Du premier coup, si tu peux !',
    progress: (e, name, n, g) => `${e} ${name} : ${n} sur ${g} !`,
    remaining: (list) => `Encore à faire : ${list}`,
    wear: 'Regarde : tes médailles brillent sur ton costume !',
    allDone2: 'Toutes les médailles ! Tu les portes sur ton costume. Tu es un vrai champion !',
    again: 'Ton bulletin, le voici !',
    sunday: 'Rrrou ! C’est dimanche : le pigeon t’apporte ton bulletin de la semaine ! Va au podium.',
    weekSay: 'Et pour finir, écris un mot pour la médaille de la semaine !',
    weekTitle: '🏅 La médaille de la semaine', weekWon: 'La médaille de la semaine est à toi ! Rendez-vous dimanche prochain !',
    notYet: 'touche le podium des médailles, dans l’arène du tournoi.',
    lines1: (n, N) => `🏅 Médailles du bulletin : ${n}/${N}`,
    lines2: (n, N) => `🏅 Médailles à gagner : ${n}/${N}`,
    linesGoal: (e, name, n, g, ok, got) => `${e} ${name} : ${got ? 'gagnée ✓' : ok ? 'à chercher au podium !' : `${n}/${g}`}`,
    linesWeek: (n) => `📜 Bulletins de la semaine : ${n}`,
    linesWear: 'Tes médailles brillent sur ton costume',
    dash: 'Le bulletin', dashNone: 'Le premier bulletin arrive au podium des médailles (dans l’arène du tournoi).', dashDate: (d) => `Dernier bulletin : ${d}`,
  },
  en: {
    name: 'Report card and medals', podium: 'The medal podium',
    podiumSay: 'The medal podium! Touch it: the carrier pigeon brings you your report card!',
    wow: 'Coo, coo! The carrier pigeon is coming with your report card! Ta-daaa!',
    read: (n) => `Hear ye, hear ye! Here is the report card of ${n || 'our champion'}!`,
    bTitle: (n) => `📜 ${n ? `${n}’s` : 'Our hero’s'} report card`,
    bWeekTitle: (n) => `📜 ${n ? `${n}’s` : 'Our hero’s'} report card of the week`,
    stats: {
      learnt: (n) => `📚 Words learned: ${n}`,
      written: (n) => `✍️ Words written: ${n}`,
      week: (n) => `✍️ Words written this week: ${n}`,
      zombies: (n) => `🧟 Zombies sent flying: ${n}`,
      places: (n, N) => `🗺️ Places discovered: ${n} of ${N}`,
      stars: (n) => `⭐ Stars: ${n}`,
      feathers: (n) => `🪶 Cocotte’s feathers: ${n}`,
      cups: (n) => `🏆 Tournament cups: ${n}`,
      medals: (n) => `🏅 Medals: ${n}`,
    },
    bMedals1: 'The medals to win today:',
    bMedals2: 'The medals to win:',
    bWon: 'Your medals:',
    btnGo: '🏅 Medals for me!', btnOk: '👍 Great!', btnListen: '🔊',
    proud: 'Show your report card to your parents: they will be proud of you!',
    medalsIntro: 'And now… the medals! For each medal, write a word. Step up onto the podium!',
    names: {
      words: 'Word gobbler', sheep: 'Friend of the sheep', long: 'King of long words', choco: 'The biggest sweet tooth',
      zombie: 'Zombie hunter', explorer: 'Great explorer', hen: 'Cocotte’s friend',
      flash: 'Lightning', giraffe: 'Word giraffe', hugs: 'Sheep hugs', kangaroo: 'Kangaroo', dog: 'Dog’s best friend', pen: 'Magic pen',
    },
    why: {
      words: (n) => (n ? `You learned ${n} words!` : 'You gobble up words!'),
      sheep: () => 'The sheep go "Baaa" when you walk by!',
      long: (w) => (w ? `Your longest word: "${w}"!` : 'Long words do not scare you!'),
      choco: () => 'A chocolate medal, just for you!',
      zombie: (n) => (n ? `${n} zombies sent flying!` : 'The zombies shake when you walk by!'),
      explorer: (n, N) => `${n} places discovered out of ${N}!`,
      hen: (n) => (n ? `${n} golden feathers from Cocotte!` : 'Cocotte gives you a wink!'),
    },
    goals: {
      flash: (g) => `Write ${g} words right the first time.`,
      giraffe: (g) => `Write ${g} long words. Touch the podium for a long word!`,
      hugs: (g) => `Hug ${g} sheep: walk right up to them!`,
      kangaroo: (g) => `Jump ${g} times.`,
      dog: (g) => `Pet your dog ${g} times.`,
      pen: (g) => `Write ${g} words.`,
    },
    announce: (name, why) => `The "${name}" medal! ${why} Write the word to win it!`,
    wordTitle: (k, n) => `🏅 Medal ${k} of ${n}`,
    wordInstr: 'Write the word: the medal is yours!',
    lead: 'For the medal:',
    won: (name) => `Great job! The "${name}" medal is yours!`,
    chocoDog: (dog) => `CHOMP! Yum yum… ${dog} ate the chocolate medal!`,
    chocoBird: 'Peck peck peck! The pigeon is pecking the chocolate medal! Yum!',
    chocoMore: 'No problem: the pigeon brings another one! We keep this one!',
    done1: 'Great job! Seven medals! Show your report card to your parents: they will be proud of you! Next time you come back: five medals to win!',
    soon1: 'Five new medals are coming next time you come back! Touch the podium to read your report card again.',
    partTwo: 'Coo! The pigeon is back at the podium: five new medals to win! Go and see the podium!',
    board2: 'Five medals to win!',
    goalLine: (e, name, goal, n, g) => `${e} ${name}: ${goal} (${n} of ${g})`,
    goalDone: (name) => `Medal won: "${name}"! Come and get it at the podium: one word, and it is yours!`,
    receive: (name) => `The "${name}" medal! Write the word to get it!`,
    receiveTitle: '🏅 A medal for you', receiveInstr: 'Write the word to get your medal!',
    longSay: 'A long word, for the word giraffe!', longTitle: '🦒 A long word', longInstr: 'A long word! Write it letter by letter.',
    flashSay: 'A lightning word: right the first time!', flashTitle: '⚡ A lightning word', flashInstr: 'The first time, if you can!',
    progress: (e, name, n, g) => `${e} ${name}: ${n} of ${g}!`,
    remaining: (list) => `Still to do: ${list}`,
    wear: 'Look: your medals shine on your outfit!',
    allDone2: 'All the medals! You wear them on your outfit. You are a real champion!',
    again: 'Your report card, here it is!',
    sunday: 'Coo! It is Sunday: the pigeon brings you your report card of the week! Go to the podium.',
    weekSay: 'And to finish, write a word for the medal of the week!',
    weekTitle: '🏅 The medal of the week', weekWon: 'The medal of the week is yours! See you next Sunday!',
    notYet: 'touch the medal podium, in the tournament arena.',
    lines1: (n, N) => `🏅 Report card medals: ${n}/${N}`,
    lines2: (n, N) => `🏅 Medals to win: ${n}/${N}`,
    linesGoal: (e, name, n, g, ok, got) => `${e} ${name}: ${got ? 'won ✓' : ok ? 'get it at the podium!' : `${n}/${g}`}`,
    linesWeek: (n) => `📜 Report cards of the week: ${n}`,
    linesWear: 'Your medals shine on your outfit',
    dash: 'The report card', dashNone: 'The first report card arrives at the medal podium (in the tournament arena).', dashDate: (d) => `Last report card: ${d}`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);
function tinted(g, c) {
  g = g.index ? g.toNonIndexed() : g;
  const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
}
const box = (w, h, d, c, x, y, z) => tinted(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const disc = (r, c, x, y, z, t = 0.05) => tinted(new THREE.CylinderGeometry(r, r, t, 14).rotateX(Math.PI / 2).translate(x, y, z), c);
const merge = (geos) => { const g = mergeGeometries(geos); geos.forEach((x) => x.dispose()); return g; };
const BOARD_Z = -0.95, BOARD_Y = 2.75, BOARD_W = 3.3, BOARD_H = 1.5;
// The board's slots: seven on the top row (the bulletin's medals), five below (the medals to win).
export const slotAt = (i) => (i < 7 ? { x: (i - 3) * 0.44, y: BOARD_Y + 0.33 } : { x: (i - 9) * 0.5, y: BOARD_Y - 0.36 });
// The podium in its own coordinates (front = +z): three steps, gold in the middle (1), silver on the left (2), bronze
// on the right (3), a big golden star on the top; behind, the medal board on two posts. One mesh.
function podiumGeo() {
  const G = 0xf6c43a, S = 0xd8dce4, B = 0xc8803a;
  const geos = [
    box(STEP_W, TOP_H, STEP_W, 0xfaf6ec, 0, TOP_H / 2, 0), box(STEP_W + 0.02, 0.12, STEP_W + 0.02, G, 0, TOP_H - 0.06, 0),
    box(STEP_W, STEP2_H, STEP_W, 0xfaf6ec, -STEP_W, STEP2_H / 2, 0), box(STEP_W + 0.02, 0.12, STEP_W + 0.02, S, -STEP_W, STEP2_H - 0.06, 0),
    box(STEP_W, STEP3_H, STEP_W, 0xfaf6ec, STEP_W, STEP3_H / 2, 0), box(STEP_W + 0.02, 0.12, STEP_W + 0.02, B, STEP_W, STEP3_H - 0.06, 0),
    // The numbers on the front: 1 (one bar), 2 and 3 (little stacked bars), in gold, silver and bronze.
    box(0.08, 0.42, 0.03, G, 0, TOP_H * 0.45, STEP_W / 2 + 0.01),
    box(0.24, 0.06, 0.03, S, -STEP_W, 0.45, STEP_W / 2 + 0.01), box(0.06, 0.12, 0.03, S, -STEP_W + 0.09, 0.39, STEP_W / 2 + 0.01), box(0.24, 0.06, 0.03, S, -STEP_W, 0.33, STEP_W / 2 + 0.01), box(0.06, 0.12, 0.03, S, -STEP_W - 0.09, 0.27, STEP_W / 2 + 0.01), box(0.24, 0.06, 0.03, S, -STEP_W, 0.21, STEP_W / 2 + 0.01),
    box(0.22, 0.05, 0.03, B, STEP_W, 0.31, STEP_W / 2 + 0.01), box(0.22, 0.05, 0.03, B, STEP_W, 0.22, STEP_W / 2 + 0.01), box(0.22, 0.05, 0.03, B, STEP_W, 0.13, STEP_W / 2 + 0.01), box(0.06, 0.23, 0.03, B, STEP_W + 0.08, 0.22, STEP_W / 2 + 0.01),
    // The board: two red posts, a blue panel with a golden frame, a title bar, the empty slots.
    box(0.14, BOARD_Y + BOARD_H / 2, 0.14, 0xb8302a, -BOARD_W / 2 + 0.05, (BOARD_Y + BOARD_H / 2) / 2, BOARD_Z), box(0.14, BOARD_Y + BOARD_H / 2, 0.14, 0xb8302a, BOARD_W / 2 - 0.05, (BOARD_Y + BOARD_H / 2) / 2, BOARD_Z),
    box(BOARD_W + 0.16, BOARD_H + 0.16, 0.08, G, 0, BOARD_Y, BOARD_Z - 0.01), box(BOARD_W, BOARD_H, 0.1, 0x2a4a9a, 0, BOARD_Y, BOARD_Z),
    box(BOARD_W * 0.6, 0.06, 0.04, G, 0, BOARD_Y + 0.02, BOARD_Z + 0.06),
  ];
  for (let i = 0; i < 12; i++) { const s = slotAt(i); geos.push(disc(0.17, 0x1a2f6a, s.x, s.y, BOARD_Z + 0.07, 0.03)); }
  // A big golden star on the top step (where the hero stands).
  geos.push(tinted(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 5).translate(0, TOP_H + 0.015, 0), G));
  return merge(geos);
}
// A medal: a ribbon (two colours), a disc of its colour, a lighter centre. `s`: scale.
export function medalGeo(col, s = 1) {
  const light = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.45).getHex();
  const g = merge([box(0.1, 0.26, 0.02, 0xd8302a, -0.06, 0.14, 0), box(0.1, 0.26, 0.02, 0x2a5fb8, 0.06, 0.14, 0), disc(0.17, col, 0, -0.06, 0.01, 0.05), disc(0.09, light, 0, -0.06, 0.04, 0.02)]);
  if (s !== 1) g.scale(s, s, s);
  return g;
}
// The board's medals (the ones won), one mesh rebuilt when one is added.
function boardMedalsGeo(cols) {
  const geos = [];
  cols.forEach((c, i) => { if (c == null) return; const s = slotAt(i); geos.push(disc(0.15, c, s.x, s.y, BOARD_Z + 0.1, 0.05), disc(0.08, new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.45).getHex(), s.x, s.y, BOARD_Z + 0.13, 0.02)); });
  return geos.length ? merge(geos) : null;
}
// The medals worn on the hero's chest: little discs on ribbons, in two rows. One mesh.
export function chestGeo(cols) {
  const geos = [];
  const n = cols.length, perRow = 6;
  cols.forEach((c, i) => {
    const row = Math.floor(i / perRow), k = i % perRow, inRow = Math.min(perRow, n - row * perRow);
    const x = (k - (inRow - 1) / 2) * 0.082, y = -row * 0.16;
    geos.push(box(0.04, 0.08, 0.015, i % 2 ? 0x2a5fb8 : 0xd8302a, x, y + 0.045, 0), disc(0.04, c, x, y - 0.015, 0.01, 0.025));
  });
  return geos.length ? merge(geos) : null;
}
export function chestMesh(g) { const m = new THREE.Mesh(g, MAT); return m; }
// The rolled-up bulletin the pigeon carries: a white scroll, a red ribbon, a golden seal.
const scrollGeo = () => merge([tinted(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10).rotateZ(Math.PI / 2), 0xfaf3de), box(0.06, 0.2, 0.2, 0xd8302a, 0, 0, 0), disc(0.05, 0xf6c43a, 0, -0.04, 0.1, 0.03)]);

export class MedalPodium {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = s.groundAt(PODIUM.x, PODIUM.z);
    this.gy = gy;
    this.root = new THREE.Group();
    this.root.position.set(PODIUM.x, gy, PODIUM.z);
    this.root.rotation.y = PODIUM_RY;
    s.scene.add(this.root);
    this.podium = new THREE.Mesh(podiumGeo(), MAT);
    this.podium.castShadow = true; this.podium.receiveShadow = true;
    this.root.add(this.podium);
    this.boardMedals = null; this.boardKey = '';
    // The carrier pigeon (it perches on top of the board once it has come).
    this.pigeon = new THREE.Group();
    this.pigeonBody = new THREE.Mesh(pigeonGeo(), MAT);
    this.wings = [-1, 1].map((sx) => { const w = new THREE.Mesh(wingGeo(sx), MAT); w.position.set(sx * 0.1, 0.28, 0); this.pigeon.add(w); return w; });
    this.pigeon.add(this.pigeonBody);
    this.scroll = new THREE.Mesh(scrollGeo(), MAT);
    this.scroll.position.set(0, -0.05, 0.05);
    this.pigeon.add(this.scroll);
    this.pigeon.scale.setScalar(1.5);
    this.pigeon.visible = false;
    s.scene.add(this.pigeon);
    this.perch = this.toWorld(0.6, BOARD_Y + BOARD_H / 2 + 0.08, BOARD_Z);
    this.pigeonFly = null; this.flap = 0; this.peck = 0;
    // The medal that flies (down from the sky to the hero's chest, or into the dog's mouth).
    this.fly = null; this.flyMesh = null;
    // The hero is carried on the top step during the medal words.
    this.ride = false;
    s.collidables.push({ x: PODIUM.x, z: PODIUM.z, r: 1.2 }, { ...local(-STEP_W, 0), r: 0.6 }, { ...local(STEP_W, 0), r: 0.6 });
    this.podiumObj = s._addInteractable({ kind: 'podium', worldPos: new THREE.Vector3(FRONT.x, gy, FRONT.z), iconY: 2.4, reach: 2.6, hitRadius: 1.2 });
    for (const m of [this.root, this.pigeon]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  toWorld(lx, y, lz) { const p = local(lx, lz); return new THREE.Vector3(p.x, this.gy + y, p.z); }
  focus(secs, y = 1.8) { const p = local(0, 0.4); this.s.camFocus = { x: p.x, z: p.z, y, t: secs }; }
  // The medals on the board (`cols`: twelve colours or null).
  setBoard(cols) {
    const key = cols.join();
    if (key === this.boardKey) return;
    this.boardKey = key;
    if (this.boardMedals) { this.root.remove(this.boardMedals); this.boardMedals.geometry.dispose(); this.boardMedals = null; }
    const g = boardMedalsGeo(cols);
    if (!g) return;
    this.boardMedals = new THREE.Mesh(g, MAT);
    this.boardMedals.userData.dynamic = true;
    this.root.add(this.boardMedals);
  }
  // The pigeon flies in from the sky (flapping) with the bulletin, or simply sits on the board.
  showPigeon(on, fly = false, scroll = false) {
    this.pigeon.visible = on;
    this.scroll.visible = scroll;
    if (!on) { this.pigeonFly = null; return; }
    if (fly) this.pigeonFly = { k: 0, from: this.perch.clone().add(new THREE.Vector3(-12, 10, 12)), to: this.perch.clone() };
    else this.pigeon.position.copy(this.perch);
  }
  dropScroll() { this.scroll.visible = false; this.flap = 1.2; }
  // A medal flies (down from the sky by default); `to`: a function giving its target each frame; `then`: when it
  // arrives. `shrink`: it goes into a mouth and disappears, crumb by crumb (the chocolate medal, the gag).
  flyMedal(col, to, then, secs = 1.4, from = null, shrink = false) {
    if (this.flyMesh) { this.s.scene.remove(this.flyMesh); this.flyMesh.geometry.dispose(); }
    this.flyMesh = new THREE.Mesh(medalGeo(col, 1.6), MAT);
    this.flyMesh.userData.dynamic = true;
    this.flyMesh.castShadow = true;
    this.s.scene.add(this.flyMesh);
    const start = from ?? to().clone().add(new THREE.Vector3(0, 9, 0));
    this.fly = { k: 0, secs, from: start, to, then, shrink };
  }
  get riding() { return this.ride; }
  start() { this.ride = true; }
  stop() { this.ride = false; this.s.player.userData.armsUp = false; }
  topPoint(out = new THREE.Vector3()) { return out.set(PODIUM.x, this.gy + TOP_H, PODIUM.z); }
  rideStep() {
    const s = this.s;
    s.autoWalk = null;
    if (s.zombies) s.zombies.grace = Math.max(s.zombies.grace ?? 0, 0.6);
    this.topPoint(s.player.position);
    s.player.rotation.y = PODIUM_RY;
    s.player.userData.isMoving = false;
    if (!s.camFocus || s.camFocus.soft || s.camFocus.t <= 0) { const p = local(0, 0.4); s.camFocus = { x: p.x, z: p.z, y: 1.9, t: 0.3, soft: true }; }
  }
  // The dog, while the hero is on the podium: sitting on the sand in front of the silver step, wagging its tail
  // (it jumps up when it gobbles the chocolate medal).
  seatDog(pet, t) {
    const m = pet.mesh, p = local(-STEP_W * 0.9, 1.25);
    m.position.set(p.x, this.gy + (this.dogHop > 0 ? Math.sin(Math.min(1, this.dogHop) * Math.PI) * 0.9 : 0), p.z);
    m.rotation.y = PODIUM_RY + 0.5;
    m.visible = true;
    const tail = m.userData.parts?.tail;
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.6;
  }
  dogJump() { this.dogHop = 1; }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    if (this.dogHop > 0) this.dogHop = Math.max(0, this.dogHop - dt / 0.9);
    const world = !!s.worlds?.current;
    const near = !world && Math.hypot(p.x - PODIUM.x, p.z - PODIUM.z) < 30;
    this.root.visible = near;
    if (!this.pigeonFly) this.pigeon.visible = this.pigeon.visible && near;
    if (this.flyMesh && !this.fly) this.flyMesh.visible = false;
    // The pigeon: flies in flapping, lands on the board, bobs its head (or pecks the chocolate medal).
    if (this.pigeonFly) {
      const f = this.pigeonFly;
      f.k = Math.min(1, f.k + dt / 2.6);
      this.pigeon.position.lerpVectors(f.from, f.to, easeOut(f.k));
      this.pigeon.position.y += Math.sin(f.k * Math.PI) * 2;
      this.pigeon.rotation.y = Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z);
      this.pigeon.visible = true;
      for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? -1 : 1) * Math.sin(this.t * 22) * 0.9;
      if (f.k >= 1) { this.pigeonFly = null; this.onPigeon?.(); }
    } else if (this.pigeon.visible) {
      const fl = this.flap > 0 ? (this.flap -= dt, Math.sin(this.t * 24) * 0.8) : 0.05;
      for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? -1 : 1) * fl;
      this.pigeon.rotation.y = PODIUM_RY + Math.sin(this.t * 0.6) * 0.6;
      if (this.peck > 0) { this.peck -= dt; this.pigeonBody.rotation.x = Math.abs(Math.sin(this.t * 16)) * 0.7; } else this.pigeonBody.rotation.x = Math.max(0, Math.sin(this.t * 5)) * 0.18;
      this.pigeon.position.copy(this.perch); this.pigeon.position.y += this.flap > 0 ? 0.25 : 0;
    }
    // The flying medal: down from the sky in a spiral, or into a mouth (it shrinks: crumbs).
    if (this.fly && this.flyMesh) {
      const f = this.fly, m = this.flyMesh;
      f.k = Math.min(1, f.k + dt / f.secs);
      const to = f.to();
      m.visible = true;
      m.position.lerpVectors(f.from, to, easeOut(f.k));
      if (!f.shrink) { m.position.x += Math.sin(f.k * 9) * (1 - f.k) * 0.8; m.position.z += Math.cos(f.k * 9) * (1 - f.k) * 0.8; }
      m.rotation.y = f.k * Math.PI * (f.shrink ? 2 : 6);
      m.scale.setScalar(f.shrink ? Math.max(0.01, 1 - f.k) : 1);
      if (f.k >= 1) {
        const then = f.then;
        this.fly = null;
        m.visible = false;
        then?.();
      }
    }
  }
}
