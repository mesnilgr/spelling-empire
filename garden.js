// Le potager (J19, v1.37.0). In front of the cottage, six wooden squares of earth on the slope and the
// garden bench (seed packets, a watering can, a little sign). Session 1: a word at the bench and three
// packets of magic seeds jump out (the wow, with confetti); a word to plant a seed in each square
// (carrots, potatoes, pumpkins), then water it by writing EAU (every other time; a word otherwise): the
// watering can pours, a little rainbow arcs over the square, and a sprout pops up. The vegetables grow
// while one plays (about 10 minutes). The greedy rabbit hops in to nibble a sprout: write OUSTE and it
// runs away… with a leaf in its mouth (the gag).
// Session 2: the harvest (a word per square; the third one of the first harvest, then one seed in ten,
// gives a GIANT vegetable, kept next to the garden to show off); a carrot for the horse; then Alaric's
// shrinking potion: the hero becomes tiny and goes into the giant garden (a world of its own,
// GiantGarden below): blades of grass like trees, dew drops like water balloons, ants carrying crumbs,
// the pumpkin as big as a mountain, and the dog, enormous next to the tiny hero, who licks his head.
// Three seeds the ants lost, a word each (the last one on top of the pumpkin: the snail takes the hero up
// there, very… very… slowly); the potion to grow back (a word).
// Spelling only; merged, vertex-coloured meshes (the beds, the bench, all the plants: one draw call each).
import * as THREE from 'three';
import { box, merge, MAT, colorize } from './mine.js';
import { disposeTree, roundBlocked } from './worlds.js';

export const PLOTS = [
  { x: 3.8, z: 20.6, veg: 'carrot' }, { x: 5.5, z: 20.6, veg: 'potato' }, { x: 7.2, z: 20.6, veg: 'pumpkin' },
  { x: 3.8, z: 22.3, veg: 'carrot' }, { x: 5.5, z: 22.3, veg: 'potato' }, { x: 7.2, z: 22.3, veg: 'pumpkin' },
];
export const PLOT_N = PLOTS.length;
export const BENCH = { x: 2.0, z: 22.6, ry: Math.PI / 2 }; // the garden bench, at the west end of the squares
export const TROPHY = { x: 2.3, z: 24.6 }; // where the giant vegetable is kept, to show off
export const HEN_AT = { x: 7.2, z: 21.45 }; // Cocotte, between the two pumpkin squares
export const RABBIT_FROM = { x: 11.8, z: 19.6 };
export const GROW_S = 600; // the vegetables grow in about 10 minutes of play
export const SEEDS_N = 3; // seeds the ants lost, in the giant garden
export const GIANT_EVERY = 10; // one seed in ten gives a giant vegetable
export const GARDEN_ORIGIN = new THREE.Vector3(1800, 0, 0); // far from the island and the other worlds
export const VEG_KINDS = ['carrot', 'potato', 'pumpkin'];

const NAMES = {
  fr: {
    carrot: { a: 'une carotte', of: 'carotte', the: 'la carotte', pl: 'carottes', giant: 'une carotte géante' },
    potato: { a: 'une pomme de terre', of: 'pomme de terre', the: 'la pomme de terre', pl: 'pommes de terre', giant: 'une pomme de terre géante' },
    pumpkin: { a: 'une citrouille', of: 'citrouille', the: 'la citrouille', pl: 'citrouilles', giant: 'une citrouille géante' },
  },
  en: {
    carrot: { a: 'a carrot', of: 'carrot', the: 'the carrot', pl: 'carrots', giant: 'a giant carrot' },
    potato: { a: 'a potato', of: 'potato', the: 'the potato', pl: 'potatoes', giant: 'a giant potato' },
    pumpkin: { a: 'a pumpkin', of: 'pumpkin', the: 'the pumpkin', pl: 'pumpkins', giant: 'a giant pumpkin' },
  },
};
export const vegName = (kind, lang = 'fr') => (NAMES[lang] ?? NAMES.fr)[kind] ?? NAMES.fr.carrot;
const up1 = (s) => s[0].toUpperCase() + s.slice(1);

export const GX = {
  fr: {
    name: 'Le potager', bench: '🌱 Le potager', plot: '🌱 Carré', rabbit: '🐰 Lapin gourmand', trophy: '🏆 Légume géant',
    seed: '🌰 Graine perdue', snail: '🐌 Escargot', potion: '🧪 Potion pour grandir',
    notYet: 'Ton potager t’attend devant la maison ! Touche l’établi du potager.',
    benchSay: 'Voici ton potager ! Touche l’établi et épelle un mot : tu auras des graines magiques.',
    seedsTitle: 'Les graines magiques', seedsInstr: 'Épelle ce mot pour avoir des graines !', seedsLead: 'Pour avoir des graines magiques, épelle le mot !',
    seedsGot: 'Pouf ! Des graines magiques : carotte, pomme de terre et citrouille ! Touche un carré de terre pour planter une graine.',
    plantTitle: 'Planter une graine', plantInstr: 'Épelle ce mot pour planter la graine !', plantLead: (v) => `Pour planter une graine de ${v}, épelle le mot !`,
    planted: (v) => `Plop ! La graine de ${v} est dans la terre. Maintenant, arrose-la : touche le carré !`,
    waterTitle: 'Arroser', waterInstr: 'Écris le mot pour arroser !', waterLead: 'Pour arroser, épelle le mot !',
    eauLead: 'Pour arroser, écris le mot : ', eauLetterLead: 'Pour arroser, écris la première lettre du mot : ',
    letter: (L, w) => `La lettre ${L}… comme dans ${w}.`,
    watered: (n) => `Pschhh ! Regarde : un petit arc-en-ciel ! Ta graine a bu, elle va pousser. Carré ${n} sur 6 arrosé.`,
    toPlant: (n) => `Encore ${n} carré${n > 1 ? 's' : ''} à planter ! Touche un carré de terre.`,
    toWater: (n) => `Encore ${n} carré${n > 1 ? 's' : ''} à arroser !`,
    rabbitCome: 'Oh non ! Un lapin gourmand grignote ton potager ! Touche-le et écris OUSTE pour le chasser !',
    rabbitTitle: 'Chasse le lapin !', rabbitInstr: 'Écris le mot pour chasser le lapin !', rabbitLead: 'Pour chasser le lapin, écris le mot : ', rabbitLetterLead: 'Pour chasser le lapin, écris la première lettre du mot : ',
    shoo: 'Ouste ! Boing, boing… Le lapin s’enfuit en sautant… avec une feuille dans la bouche !',
    crunch: 'Crounch !',
    done1: 'Bravo ! Tout est planté et arrosé ! Tes légumes poussent… Ils seront prêts à ton prochain retour !',
    growing: 'Chut… ta graine pousse ! Reviens la voir à ton prochain retour.',
    growing2: 'Chut… ta graine pousse ! Elle sera bientôt prête.',
    soon: 'Tes légumes poussent… Ils seront prêts à ton prochain retour !',
    partTwo: 'Tes légumes ont poussé ! Va au potager : touche un carré pour récolter !',
    harvestTitle: 'La récolte', harvestInstr: 'Épelle ce mot pour récolter !', harvestLead: (v) => `Pour récolter ${v}, épelle le mot !`,
    harvested: (v, n) => `Hop ! ${up1(v)} ! Récolte : ${n} sur 6.`,
    harvestedMore: (v) => `Hop ! ${up1(v)} !`,
    giant: (v) => `Oh ! ${up1(v)} ! Énorme ! On la garde à côté du potager, pour la montrer à tout le monde !`,
    trophySay: (v) => `${up1(v)} ! Elle est énorme ! Tout le village vient la voir.`,
    horseHint: 'Les chevaux adorent les carottes ! Va en donner une à ton cheval.',
    horseTitle: 'Une carotte pour le cheval', horseInstr: 'Épelle ce mot pour donner la carotte !', horseLead: 'Pour donner la carotte au cheval, épelle le mot !',
    horseFed: (h) => `Crounch, crounch ! ${h} adore ta carotte ! Hiii ! Il saute de joie !`,
    harvestDone: 'Toute la récolte est dans ton panier ! Oh… regarde l’établi : Alaric y a laissé une potion de rapetissement !',
    potionTitle: 'La potion de rapetissement', potionInstr: 'Épelle ce mot pour boire la potion !', potionLead: 'Pour boire la potion de rapetissement, épelle le mot !',
    potionSay: 'Voici la potion de rapetissement d’Alaric ! Touche l’établi et épelle un mot pour la boire.',
    potionLater: 'D’abord, récolte tous tes légumes ! Après, il y aura une surprise sur l’établi.',
    shrink: 'Glouglou… Pouic ! Tu deviens tout petit, tout petit…',
    loading: 'Tu deviens minuscule… Bienvenue dans le jardin géant !',
    loadingBack: 'Tu grandis… Retour au potager !',
    arrive: 'Waouh ! Tu es tout petit dans ton potager ! Les brins d’herbe sont des arbres, et la citrouille est une montagne !',
    arriveAgain: 'Te revoilà tout petit dans le jardin géant !',
    lick: (dog) => `Slurp ! ${dog} te lèche la tête ! Est-il énorme… ou est-ce toi qui es tout petit ?`,
    slurp: 'Slurp !',
    seedsLost: 'Les fourmis ont perdu trois graines ! Trouve-les et rends-les aux fourmis. La flèche te montre la première.',
    seedTitle: 'Une graine perdue', seedInstr: 'Épelle ce mot pour rendre la graine !', seedLead: 'Pour rendre la graine aux fourmis, épelle le mot !',
    seedBack: (n) => `Merci ! Une fourmi emporte la graine dans la fourmilière ! Graine ${n} sur 3.`,
    seedTop: 'La dernière graine est tout en haut de la citrouille ! C’est trop haut pour grimper… L’escargot peut t’y emmener : touche-le !',
    snailTitle: 'L’escargot', snailInstr: 'Épelle ce mot pour monter sur l’escargot !', snailLead: 'Pour monter sur l’escargot, épelle le mot !',
    snailGo: 'En route ! L’escargot grimpe sur la citrouille… tout doucement… très, très doucement…',
    snailGag: (dog) => (dog ? `Hi hi ! ${dog} va plus vite que l’escargot !` : 'Hi hi ! Même la fourmi va plus vite que l’escargot !'),
    snailTop: 'Ouf ! Te voilà tout en haut de la citrouille ! La graine est là !',
    tooHigh: 'La citrouille est trop haute pour grimper ! Demande à l’escargot.',
    edge: 'Les brins d’herbe sont trop serrés par là !',
    dew: 'Bloup ! Une goutte de rosée, toute ronde, comme un ballon d’eau !',
    seedsDone: (dog) => `Les trois graines sont rendues ! Pour te dire merci, les fourmis t’offrent un chapeau de paille : la tenue de jardinier !${dog ? ` Et ${dog} a une petite fleur sur la tête !` : ''} Pour grandir, bois la potion, près de l’entrée.`,
    growTitle: 'La potion pour grandir', growInstr: 'Épelle ce mot pour grandir !', growLead: 'Pour boire la potion et grandir, épelle le mot !',
    growEarly: (n) => `Il reste ${n} graine${n > 1 ? 's' : ''} perdue${n > 1 ? 's' : ''} : tu pourras revenir avec la potion de l’établi.`,
    growBack: 'Glouglou… Boing ! Tu as retrouvé ta taille ! Ton potager a l’air tout petit, maintenant !',
    replant: 'Ton carré est vide : touche-le pour replanter une graine !',
    done2: 'Bravo, jardinier ! Tu peux replanter tes carrés : de nouveaux légumes vont pousser… et peut-être un légume géant !',
    benchAgain: 'Touche un carré vide pour replanter, ou bois la potion pour retourner dans le jardin géant !',
    lines1: (seeds, planted, watered, shoo) => `Graines : ${seeds ? '✓' : '…'} · plantées : ${planted}/6 · arrosées : ${watered}/6 · lapin chassé : ${shoo ? '✓' : '…'}`,
    lines2: (harv, horse, visit, back) => `Récolte : ${Math.min(harv, 6)}/6 · carotte au cheval : ${horse ? '✓' : '…'} · jardin géant : ${visit ? '✓' : '…'} · graines rendues : ${back}/${SEEDS_N}`,
    bag: (parts) => `Ton panier : ${parts}`,
    giants: (n) => `géant${n > 1 ? 's' : ''} ${n}`,
  },
  en: {
    name: 'The vegetable garden', bench: '🌱 The garden', plot: '🌱 Square', rabbit: '🐰 Greedy rabbit', trophy: '🏆 Giant vegetable',
    seed: '🌰 Lost seed', snail: '🐌 Snail', potion: '🧪 Growing potion',
    notYet: 'Your vegetable garden is waiting in front of the house! Touch the garden bench.',
    benchSay: 'This is your vegetable garden! Touch the bench and spell a word: you will get magic seeds.',
    seedsTitle: 'The magic seeds', seedsInstr: 'Spell this word to get seeds!', seedsLead: 'To get magic seeds, spell the word!',
    seedsGot: 'Poof! Magic seeds: carrot, potato and pumpkin! Touch a square of earth to plant a seed.',
    plantTitle: 'Plant a seed', plantInstr: 'Spell this word to plant the seed!', plantLead: (v) => `To plant a ${v} seed, spell the word!`,
    planted: (v) => `Plop! The ${v} seed is in the ground. Now water it: touch the square!`,
    waterTitle: 'Water', waterInstr: 'Write the word to water!', waterLead: 'To water, spell the word!',
    eauLead: 'To water, write the word: ', eauLetterLead: 'To water, write the first letter of the word: ',
    letter: (L, w) => `The letter ${L}… as in ${w}.`,
    watered: (n) => `Pshhh! Look: a little rainbow! Your seed had a drink, it will grow. Square ${n} of 6 watered.`,
    toPlant: (n) => `${n} more square${n > 1 ? 's' : ''} to plant! Touch a square of earth.`,
    toWater: (n) => `${n} more square${n > 1 ? 's' : ''} to water!`,
    rabbitCome: 'Oh no! A greedy rabbit is nibbling your garden! Touch it and write SHOO to chase it away!',
    rabbitTitle: 'Chase the rabbit!', rabbitInstr: 'Write the word to chase the rabbit!', rabbitLead: 'To chase the rabbit, write the word: ', rabbitLetterLead: 'To chase the rabbit, write the first letter of the word: ',
    shoo: 'Shoo! Boing, boing… The rabbit hops away… with a leaf in its mouth!',
    crunch: 'Crunch!',
    done1: 'Great job! Everything is planted and watered! Your vegetables are growing… They will be ready next time you come back!',
    growing: 'Shh… your seed is growing! Come and see it next time you come back.',
    growing2: 'Shh… your seed is growing! It will soon be ready.',
    soon: 'Your vegetables are growing… They will be ready next time you come back!',
    partTwo: 'Your vegetables have grown! Go to the garden: touch a square to harvest!',
    harvestTitle: 'The harvest', harvestInstr: 'Spell this word to harvest!', harvestLead: (v) => `To harvest ${v}, spell the word!`,
    harvested: (v, n) => `Ta-da! ${up1(v)}! Harvest: ${n} of 6.`,
    harvestedMore: (v) => `Hop! ${up1(v)}!`,
    giant: (v) => `Oh! ${up1(v)}! Enormous! We will keep it next to the garden, to show everybody!`,
    trophySay: (v) => `${up1(v)}! It is enormous! The whole village comes to see it.`,
    horseHint: 'Horses love carrots! Go and give one to your horse.',
    horseTitle: 'A carrot for the horse', horseInstr: 'Spell this word to give the carrot!', horseLead: 'To give the carrot to the horse, spell the word!',
    horseFed: (h) => `Crunch, crunch! ${h} loves your carrot! Neigh! It jumps for joy!`,
    harvestDone: 'All the harvest is in your basket! Oh… look at the bench: Alaric left a shrinking potion there!',
    potionTitle: 'The shrinking potion', potionInstr: 'Spell this word to drink the potion!', potionLead: 'To drink the shrinking potion, spell the word!',
    potionSay: 'Here is Alaric’s shrinking potion! Touch the bench and spell a word to drink it.',
    potionLater: 'First, harvest all your vegetables! Then there will be a surprise on the bench.',
    shrink: 'Glug glug… Squeak! You are getting tiny, tiny…',
    loading: 'You are getting tiny… Welcome to the giant garden!',
    loadingBack: 'You are growing… Back to the garden!',
    arrive: 'Wow! You are tiny in your own garden! The blades of grass are trees, and the pumpkin is a mountain!',
    arriveAgain: 'Here you are, tiny again in the giant garden!',
    lick: (dog) => `Slurp! ${dog} licks your head! Is he enormous… or are you tiny?`,
    slurp: 'Slurp!',
    seedsLost: 'The ants lost three seeds! Find them and give them back to the ants. The arrow shows you the first one.',
    seedTitle: 'A lost seed', seedInstr: 'Spell this word to give the seed back!', seedLead: 'To give the seed back to the ants, spell the word!',
    seedBack: (n) => `Thank you! An ant carries the seed into the anthill! Seed ${n} of 3.`,
    seedTop: 'The last seed is right at the top of the pumpkin! It is too high to climb… The snail can take you there: touch it!',
    snailTitle: 'The snail', snailInstr: 'Spell this word to climb on the snail!', snailLead: 'To climb on the snail, spell the word!',
    snailGo: 'Off we go! The snail climbs the pumpkin… slowly… very, very slowly…',
    snailGag: (dog) => (dog ? `Hee hee! ${dog} is faster than the snail!` : 'Hee hee! Even the ant is faster than the snail!'),
    snailTop: 'Phew! Here you are at the top of the pumpkin! The seed is there!',
    tooHigh: 'The pumpkin is too high to climb! Ask the snail.',
    edge: 'The blades of grass are too close together over there!',
    dew: 'Bloop! A dew drop, all round, like a water balloon!',
    seedsDone: (dog) => `The three seeds are back! To say thank you, the ants give you a straw hat: the gardener outfit!${dog ? ` And ${dog} has a little flower on his head!` : ''} To grow back, drink the potion, near the entrance.`,
    growTitle: 'The growing potion', growInstr: 'Spell this word to grow!', growLead: 'To drink the potion and grow, spell the word!',
    growEarly: (n) => `${n} lost seed${n > 1 ? 's are' : ' is'} still here: you can come back with the potion on the bench.`,
    growBack: 'Glug glug… Boing! You are your own size again! Your garden looks tiny now!',
    replant: 'Your square is empty: touch it to plant a new seed!',
    done2: 'Great job, gardener! You can plant your squares again: new vegetables will grow… and maybe a giant one!',
    benchAgain: 'Touch an empty square to plant again, or drink the potion to go back to the giant garden!',
    lines1: (seeds, planted, watered, shoo) => `Seeds: ${seeds ? '✓' : '…'} · planted: ${planted}/6 · watered: ${watered}/6 · rabbit chased: ${shoo ? '✓' : '…'}`,
    lines2: (harv, horse, visit, back) => `Harvest: ${Math.min(harv, 6)}/6 · carrot for the horse: ${horse ? '✓' : '…'} · giant garden: ${visit ? '✓' : '…'} · seeds given back: ${back}/${SEEDS_N}`,
    bag: (parts) => `Your basket: ${parts}`,
    giants: (n) => `giant ${n}`,
  },
};

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed(); g.translate(x, y, z); return colorize(g, c); };
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, d = 0) => { const g = new THREE.IcosahedronGeometry(r, d).toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); return colorize(g, c); };
const cone = (r, h, c, x, y, z, down = false, seg = 8) => { const g = new THREE.ConeGeometry(r, h, seg).toNonIndexed(); if (down) g.rotateX(Math.PI); g.translate(x, y, z); return colorize(g, c); };

const SOIL = 0x5a3a22, SOIL_WET = 0x3e2716, WOOD = 0x9a6a3c, WOOD_D = 0x6a4424, LEAF = 0x4aa83a, LEAF_D = 0x2f7a2a, ORANGE = 0xf08a24;
// A plant in its square (local: the square's middle on y = 0, the top of the soil at y = 0.3).
// stage: 'seed' (a little mound), 'grow' (k: 0 sprout … 4 nearly there), 'ripe'; nib: a leaf eaten.
function plantGeos(veg, stage, k = 0, nib = false) {
  const y0 = 0.3, out = [];
  if (stage === 'seed') {
    out.push(ball(0.22, SOIL_WET, 0, y0, 0, 1, 0.35, 1), ball(0.06, 0xe8d8a0, 0.05, y0 + 0.08, 0.02, 1.3, 0.8, 1));
    return out;
  }
  const s = stage === 'ripe' ? 1 : 0.3 + k * 0.16;
  if (veg === 'carrot') {
    if (stage === 'ripe') out.push(cyl(0.13, 0.1, 0.12, ORANGE, 0, y0 + 0.04, 0));
    const n = nib ? 3 : 4;
    for (let i = 0; i < n; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; out.push(box(0.06 * s, 0.55 * s, 0.14 * s, i % 2 ? LEAF : LEAF_D, Math.cos(a) * 0.05, y0 + 0.28 * s, Math.sin(a) * 0.05, Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35)); }
  } else if (veg === 'potato') {
    const n = nib ? 4 : 5;
    for (let i = 0; i < n; i++) { const a = (i / 5) * Math.PI * 2; out.push(ball(0.16 * s, i % 2 ? LEAF : LEAF_D, Math.cos(a) * 0.18 * s, y0 + 0.24 * s, Math.sin(a) * 0.18 * s, 1, 0.7, 1)); }
    out.push(box(0.05, 0.3 * s, 0.05, LEAF_D, 0, y0 + 0.15 * s, 0));
    if (stage === 'ripe') for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.3; out.push(box(0.08, 0.08, 0.08, 0xffffff, Math.cos(a) * 0.2, y0 + 0.42, Math.sin(a) * 0.2), box(0.04, 0.04, 0.04, 0xf6d63a, Math.cos(a) * 0.2, y0 + 0.46, Math.sin(a) * 0.2)); }
  } else {
    // Pumpkin: a vine with big leaves; ripe, a round orange pumpkin with ribs and a stalk.
    const n = nib ? 2 : 3;
    for (let i = 0; i < n; i++) { const a = (i / 3) * Math.PI * 2 + 1; out.push(box(0.28 * s, 0.04, 0.28 * s, i % 2 ? LEAF : LEAF_D, Math.cos(a) * 0.32 * s, y0 + 0.06 + i * 0.02, Math.sin(a) * 0.32 * s, 0, a, 0)); }
    out.push(box(0.05, 0.22 * s, 0.05, LEAF_D, 0, y0 + 0.11 * s, 0));
    if (stage === 'ripe') out.push(...pumpkinGeos(0.34, 0, y0, 0.05));
  }
  return out;
}
function pumpkinGeos(r, x, y, z) {
  const out = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; out.push(ball(r * 0.55, i % 2 ? ORANGE : 0xe07a1a, x + Math.cos(a) * r * 0.42, y + r * 0.62, z + Math.sin(a) * r * 0.42, 1, 1.1, 1, 1)); }
  out.push(box(r * 0.16, r * 0.4, r * 0.16, 0x5a7a2a, x, y + r * 1.3, z));
  return out;
}
// A vegetable out of the ground (the harvest, and the giant one kept as a trophy): on y = 0.
export function vegGeo(veg) {
  if (veg === 'carrot') return merge([cone(0.13, 0.62, ORANGE, 0, 0.31, 0, true), ...[0, 1, 2, 3].map((i) => box(0.05, 0.4, 0.12, i % 2 ? LEAF : LEAF_D, Math.cos(i * 1.6) * 0.04, 0.8, Math.sin(i * 1.6) * 0.04, Math.sin(i * 1.6) * 0.3, 0, Math.cos(i * 1.6) * 0.3))]);
  if (veg === 'potato') return merge([ball(0.2, 0xb8864a, 0, 0.17, 0, 1.3, 0.85, 1, 1), box(0.03, 0.03, 0.03, 0x6a4a2a, 0.1, 0.3, 0.12), box(0.03, 0.03, 0.03, 0x6a4a2a, -0.12, 0.25, 0.1)]);
  return merge(pumpkinGeos(0.36, 0, 0, 0));
}

// The six squares: wooden frames and earth (one mesh, at absolute positions).
function buildBeds(s) {
  const geos = [];
  for (const p of PLOTS) {
    const y = s.groundAt(p.x, p.z);
    geos.push(box(1.3, 0.3, 1.3, SOIL, p.x, y + 0.15, p.z));
    for (const [dx, dz, w, d] of [[0, -0.68, 1.46, 0.14], [0, 0.68, 1.46, 0.14], [-0.68, 0, 0.14, 1.3], [0.68, 0, 0.14, 1.3]]) geos.push(box(w, 0.36, d, WOOD, p.x + dx, y + 0.18, p.z + dz));
    // little furrows
    for (let i = -1; i <= 1; i++) geos.push(box(1.1, 0.04, 0.1, 0x6a4a2e, p.x, y + 0.31, p.z + i * 0.35));
  }
  return new THREE.Mesh(merge(geos), MAT({ roughness: 0.95 }));
}
// The garden bench: a table, three seed packets, a sign with a carrot.
function buildBench() {
  return new THREE.Mesh(merge([
    box(1.6, 0.1, 0.7, WOOD, 0, 0.85, 0), ...[[-0.7, -0.28], [0.7, -0.28], [-0.7, 0.28], [0.7, 0.28]].map(([x, z]) => box(0.1, 0.85, 0.1, WOOD_D, x, 0.42, z)),
    box(1.4, 0.06, 0.55, WOOD_D, 0, 0.28, 0),
    // seed packets (a picture of each vegetable)
    box(0.26, 0.34, 0.06, 0xf6e6c0, -0.55, 1.07, -0.1, 0.25), box(0.12, 0.14, 0.07, ORANGE, -0.55, 1.1, -0.08, 0.25),
    box(0.26, 0.34, 0.06, 0xf6e6c0, -0.22, 1.07, -0.12, 0.25), box(0.14, 0.11, 0.07, 0xb8864a, -0.22, 1.1, -0.1, 0.25),
    box(0.26, 0.34, 0.06, 0xf6e6c0, 0.11, 1.07, -0.1, 0.25), box(0.15, 0.13, 0.07, ORANGE, 0.11, 1.1, -0.08, 0.25), box(0.03, 0.05, 0.07, LEAF_D, 0.11, 1.19, -0.07, 0.25),
    // a basket of earth with a trowel
    box(0.4, 0.2, 0.3, 0xc8a060, 0.5, 1.0, 0.12), box(0.34, 0.06, 0.24, SOIL, 0.5, 1.1, 0.12), box(0.05, 0.3, 0.05, 0x8a8a92, 0.56, 1.22, 0.1, 0, 0, 0.4),
    // the sign: a carrot on green
    box(0.08, 1.4, 0.08, WOOD_D, 0.78, 1.3, -0.3), box(0.7, 0.5, 0.06, 0x4a8a3a, 0.78, 2.1, -0.3), cone(0.07, 0.34, ORANGE, 0.78, 2.07, -0.26, true, 6), box(0.04, 0.12, 0.08, LEAF, 0.78, 2.28, -0.26),
  ]), MAT({ roughness: 0.85 }));
}
// The watering can (green, a long spout with a rose).
export function buildCan() {
  return new THREE.Mesh(merge([
    box(0.34, 0.3, 0.24, 0x3a9a5a, 0, 0.15, 0), box(0.36, 0.04, 0.26, 0x2a7a4a, 0, 0.31, 0),
    box(0.05, 0.05, 0.38, 0x3a9a5a, 0, 0.2, 0.28, -0.6), box(0.11, 0.11, 0.05, 0x2a7a4a, 0, 0.33, 0.46, -0.6),
    box(0.05, 0.2, 0.05, 0x2a7a4a, 0, 0.36, -0.16), box(0.05, 0.05, 0.2, 0x2a7a4a, 0, 0.45, -0.07),
  ]), MAT({ roughness: 0.5 }));
}
// A potion bottle (pink for shrinking, green for growing): round glass, a cork, a label.
export function buildPotion(color = 0xff6ab0) {
  return new THREE.Mesh(merge([
    ball(0.16, color, 0, 0.16, 0, 1, 1, 1, 1), box(0.08, 0.12, 0.08, color, 0, 0.34, 0), box(0.1, 0.07, 0.1, 0xb8864a, 0, 0.43, 0), box(0.14, 0.08, 0.02, 0xfff6e0, 0, 0.17, 0.15),
  ]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, emissive: color, emissiveIntensity: 0.25 }));
}
// The greedy rabbit: brown and white, very long ears, a white tail (looks along +z, sits on y = 0).
export function buildRabbit() {
  const B = 0xb08a64, W = 0xfaf6ee, P = 0xff9cb8, E = 0x1a1a1a;
  return new THREE.Mesh(merge([
    box(0.32, 0.3, 0.44, B, 0, 0.22, 0), box(0.26, 0.24, 0.22, W, 0, 0.19, 0.14),
    box(0.26, 0.24, 0.24, B, 0, 0.42, 0.24), box(0.12, 0.08, 0.06, W, 0, 0.37, 0.37), box(0.05, 0.04, 0.02, P, 0, 0.41, 0.38),
    box(0.06, 0.06, 0.02, E, -0.08, 0.47, 0.365), box(0.06, 0.06, 0.02, E, 0.08, 0.47, 0.365),
    box(0.07, 0.34, 0.05, B, -0.07, 0.7, 0.2, -0.15, 0, 0.12), box(0.07, 0.34, 0.05, B, 0.07, 0.7, 0.2, -0.15, 0, -0.12),
    box(0.04, 0.26, 0.02, P, -0.07, 0.7, 0.225, -0.15, 0, 0.12), box(0.04, 0.26, 0.02, P, 0.07, 0.7, 0.225, -0.15, 0, -0.12),
    box(0.14, 0.14, 0.12, W, 0, 0.28, -0.26), box(0.1, 0.08, 0.16, B, -0.12, 0.04, 0.16), box(0.1, 0.08, 0.16, B, 0.12, 0.04, 0.16),
  ]), MAT({ roughness: 0.9 }));
}
// A rainbow arch over a square (six coloured bands, transparent: it fades away).
function buildRainbow() {
  const geos = [0xff4a4a, 0xff9a2a, 0xffe14a, 0x4ad84a, 0x4aa8ff, 0xa86aff].map((c, i) => { const g = new THREE.TorusGeometry(0.95 - i * 0.07, 0.035, 4, 18, Math.PI).toNonIndexed(); return colorize(g, c); });
  return new THREE.Mesh(merge(geos), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
}

export class GardenPatch {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    this.beds = buildBeds(s);
    this.beds.matrixAutoUpdate = false;
    this.g.add(this.beds);
    this.baseY = PLOTS.map((p) => s.groundAt(p.x, p.z));
    this.plotObjs = PLOTS.map((p, k) => s._addInteractable({ kind: 'gardenplot', plot: k, worldPos: new THREE.Vector3(p.x, this.baseY[k], p.z), iconY: 1.3, reach: 1.9, hitRadius: 0.75, active: false }));
    for (const o of this.plotObjs) o.iconHolder.visible = false;
    // (No collision on the squares: low wooden frames one steps over, and the dog never gets stuck behind them.)
    // The bench.
    const by = s.groundAt(BENCH.x, BENCH.z);
    this.bench = new THREE.Group();
    this.bench.position.set(BENCH.x, by, BENCH.z);
    this.bench.rotation.y = BENCH.ry;
    this.bench.add(buildBench());
    this.can = buildCan();
    this.canHome = new THREE.Vector3(-0.15, 0.9, 0.18);
    this.can.position.copy(this.canHome);
    this.bench.add(this.can);
    this.potion = buildPotion(0xff6ab0);
    this.potion.position.set(0.15, 0.9, 0.12);
    this.potion.visible = false;
    this.bench.add(this.potion);
    this.g.add(this.bench);
    this.benchObj = s._addInteractable({ kind: 'gardenbench', worldPos: new THREE.Vector3(BENCH.x, by, BENCH.z), iconY: 2.7, reach: 2.6, hitRadius: 1.2 });
    s.collidables.push({ x: BENCH.x, z: BENCH.z, r: 0.85 });
    // All the plants: one mesh, rebuilt when a plant changes.
    this.plants = new THREE.Mesh(new THREE.BufferGeometry(), MAT({ roughness: 0.8 }));
    this.plants.userData.dynamic = true;
    this.g.add(this.plants);
    this.looks = PLOTS.map(() => null);
    this.lookKey = '';
    // The rainbow, the rabbit, the vegetable that pops out, the giant trophy.
    this.rainbow = buildRainbow();
    this.rainbow.visible = false;
    this.g.add(this.rainbow);
    this.rainbowT = -1;
    this.rabbit = buildRabbit();
    this.rabbit.visible = false;
    this.g.add(this.rabbit);
    this.rabbitObj = s._addInteractable({ kind: 'gardenrabbit', worldPos: new THREE.Vector3(RABBIT_FROM.x, 0, RABBIT_FROM.z), iconY: 1.2, reach: 2.4, hitRadius: 0.8, active: false });
    this.rabbitObj.iconHolder.visible = false;
    this.rb = null; // { stage: 'come'|'nibble'|'flee', k, t, from, to }
    this.leaf = new THREE.Mesh(merge([box(0.05, 0.03, 0.24, LEAF, 0, 0, 0.12)]), MAT());
    this.leaf.position.set(0, 0.36, 0.42);
    this.leaf.visible = false;
    this.rabbit.add(this.leaf);
    this.vegGeos = Object.fromEntries(VEG_KINDS.map((v) => [v, vegGeo(v)]));
    this.pop = new THREE.Mesh(this.vegGeos.carrot, MAT({ roughness: 0.7 }));
    this.pop.visible = false;
    this.pop.userData.dynamic = true;
    this.g.add(this.pop);
    this.popT = -1;
    this.trophy = new THREE.Group();
    const ty = s.groundAt(TROPHY.x, TROPHY.z);
    this.trophy.position.set(TROPHY.x, ty, TROPHY.z);
    this.trophyPad = new THREE.Mesh(merge([cyl(0.75, 0.8, 0.12, 0xe8c860, 0, 0.06, 0, 10), cyl(0.6, 0.6, 0.04, 0xf6e08a, 0, 0.14, 0, 10)]), MAT());
    this.trophy.add(this.trophyPad);
    this.trophyVeg = new THREE.Mesh(this.vegGeos.carrot, MAT({ roughness: 0.6 }));
    this.trophyVeg.position.y = 0.14;
    this.trophy.add(this.trophyVeg);
    this.trophy.visible = false;
    this.g.add(this.trophy);
    this.trophyObj = s._addInteractable({ kind: 'gardentrophy', worldPos: new THREE.Vector3(TROPHY.x, ty, TROPHY.z), iconY: 2.4, reach: 2.4, hitRadius: 1.0, active: false });
    this.trophyObj.iconHolder.visible = false;
    this.trophyKind = null;
    this.water = null; // the can pouring over a square
    // The three packets of magic seeds that jump out of the bench (the wow).
    this.packets = [ORANGE, 0xb8864a, ORANGE].map((c, i) => {
      const m = new THREE.Mesh(merge([box(0.4, 0.52, 0.08, 0xf6e6c0, 0, 0, 0), box(0.2, 0.2, 0.09, c, 0, 0.04, 0), box(0.4, 0.08, 0.09, [0xe0352b, 0x3a78e0, 0x3ab85a][i], 0, -0.22, 0)]), MAT());
      m.visible = false;
      m.userData.dynamic = true;
      this.g.add(m);
      return m;
    });
    this.burstT = -1;
    this.t = 0;
  }
  // Pouf! Three seed packets jump out of the bench, spin, and land on the three columns of squares.
  seedsBurst() {
    this.burstT = 0;
    const from = this.bench.position.clone().setY(this.bench.position.y + 1.2);
    this.burstPath = this.packets.map((m, i) => ({ from, to: new THREE.Vector3(PLOTS[i].x, (this.baseY[i] + this.baseY[i + 3]) / 2 + 0.5, (PLOTS[i].z + PLOTS[i + 3].z) / 2), done: false }));
    for (const m of this.packets) m.visible = true;
  }
  // The look of each square: null (bare earth) or { stage, k, nib }.
  setLooks(looks) {
    const key = JSON.stringify(looks);
    if (key === this.lookKey) return;
    this.lookKey = key;
    this.looks = looks;
    const geos = [];
    looks.forEach((l, i) => {
      if (!l) return;
      const p = PLOTS[i];
      for (const g of plantGeos(p.veg, l.stage, l.k, l.nib)) { g.translate(p.x, this.baseY[i], p.z); geos.push(g); }
    });
    const old = this.plants.geometry;
    this.plants.geometry = geos.length ? merge(geos) : new THREE.BufferGeometry();
    old.dispose();
  }
  setPlot(k, on, icon = on) {
    const o = this.plotObjs[k];
    if (!o) return;
    o.active = on; o.iconHolder.visible = icon;
    if (o.labelEl) o.labelEl.style.display = icon ? '' : 'none';
  }
  setPotion(on) { this.potion.visible = on; }
  setTrophy(kind) {
    if (kind === this.trophyKind) return;
    this.trophyKind = kind;
    this.trophy.visible = !!kind;
    const o = this.trophyObj;
    o.active = !!kind; o.iconHolder.visible = !!kind;
    if (o.labelEl) o.labelEl.style.display = kind ? '' : 'none';
    if (!kind) return;
    this.trophyVeg.geometry = this.vegGeos[kind];
    this.trophyVeg.scale.setScalar(kind === 'pumpkin' ? 2.6 : 3.2);
    this.trophyVeg.rotation.set(kind === 'carrot' ? 1.3 : 0, 0.6, 0);
    this.trophyVeg.position.set(0, kind === 'carrot' ? 0.55 : 0.14, 0);
  }
  // The watering can flies over square k, pours (drops), a rainbow arcs over it; `done` when it has poured.
  pour(k, done) {
    this.water = { k, t: 0, done, fired: false };
  }
  // A vegetable pops out of square k (giant: three times bigger, bounces next to the bench).
  popOut(k, veg, giant = false) {
    const p = PLOTS[k];
    this.pop.geometry = this.vegGeos[veg];
    this.pop.visible = true;
    this.popT = 0;
    this.popInfo = { from: new THREE.Vector3(p.x, this.baseY[k] + 0.3, p.z), giant, veg };
  }
  // The greedy rabbit hops in to square k.
  rabbitCome(k) {
    const from = new THREE.Vector3(RABBIT_FROM.x, this.s.groundAt(RABBIT_FROM.x, RABBIT_FROM.z), RABBIT_FROM.z);
    const p = PLOTS[k];
    const to = new THREE.Vector3(p.x + 0.85, this.baseY[k], p.z + 0.1);
    this.rb = { stage: 'come', k, t: 0, from, to };
    this.rabbit.position.copy(from);
    this.rabbit.visible = true;
    this.leaf.visible = false;
  }
  rabbitFlee() {
    if (!this.rb) return;
    this.rb = { ...this.rb, stage: 'flee', t: 0, from: this.rabbit.position.clone() };
    this.leaf.visible = true;
    this.setRabbitSpot(false);
  }
  setRabbitSpot(on) {
    const o = this.rabbitObj;
    o.active = on; o.iconHolder.visible = on;
    if (o.labelEl) o.labelEl.style.display = on ? '' : 'none';
  }
  get rabbitNibbling() { return this.rb?.stage === 'nibble'; }
  update(dt) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    const near = Math.hypot(p.x - 5.5, p.z - 21.5) < 70;
    this.g.visible = near;
    if (!near) return;
    // The watering can: flies over, tilts, pours; a rainbow arcs over the square.
    const w = this.water;
    if (w) {
      w.t += dt;
      const pl = PLOTS[w.k], by = this.baseY[w.k];
      const over = new THREE.Vector3(pl.x - 0.35, by + 1.25, pl.z);
      this.bench.worldToLocal(over);
      const k = Math.min(1, w.t / 0.5), back = Math.max(0, (w.t - 2.1) / 0.5);
      this.can.position.lerpVectors(this.canHome, over, back > 0 ? 1 - Math.min(1, back) : k * k * (3 - 2 * k));
      this.can.position.y += Math.sin(Math.min(1, w.t / 0.5) * Math.PI) * 0.4;
      this.can.rotation.set(w.t > 0.5 && w.t < 2.1 ? -0.7 : 0, Math.PI / 2, 0);
      if (w.t > 0.6 && w.t < 2.0 && Math.floor(w.t * 8) !== Math.floor((w.t - dt) * 8)) s.particleBurst(new THREE.Vector3(pl.x + 0.05, by + 1.0, pl.z), '#6ac8ff', 6);
      if (w.t > 0.9 && !w.fired) {
        w.fired = true;
        this.rainbow.position.set(pl.x, by + 0.3, pl.z);
        this.rainbow.rotation.y = 0.5;
        this.rainbow.visible = true; this.rainbowT = 0;
        w.done?.();
      }
      if (w.t > 2.6) { this.water = null; this.can.position.copy(this.canHome); this.can.rotation.set(0, 0, 0); }
    }
    if (this.rainbowT >= 0) {
      this.rainbowT += dt;
      const k = this.rainbowT;
      this.rainbow.scale.setScalar(Math.min(1, k / 0.4));
      this.rainbow.material.opacity = k < 2.4 ? 0.9 : Math.max(0, 0.9 - (k - 2.4) / 0.8);
      if (k > 3.2) { this.rainbowT = -1; this.rainbow.visible = false; }
    }
    // The vegetable pops out, spins up, and (giant) lands by the bench with a bounce.
    if (this.popT >= 0) {
      this.popT += dt;
      const k = this.popT, I = this.popInfo;
      if (!I.giant) {
        this.pop.scale.setScalar(k < 0.9 ? 1.2 : Math.max(0.01, 1.2 - (k - 0.9) * 4));
        this.pop.position.copy(I.from).add(new THREE.Vector3(0, Math.sin(Math.min(1, k / 0.9) * Math.PI) * 1.4 + k * 0.4, 0));
        this.pop.rotation.set(0, k * 8, 0);
        if (k > 1.2) { this.popT = -1; this.pop.visible = false; }
      } else {
        const tpos = new THREE.Vector3(TROPHY.x, this.trophy.position.y + 0.14, TROPHY.z), u = Math.min(1, k / 1.4);
        const sc = 1 + Math.min(1, k / 0.6) * ((I.veg === 'pumpkin' ? 2.6 : 3.2) - 1);
        this.pop.scale.setScalar(sc);
        this.pop.position.lerpVectors(I.from, tpos, u);
        this.pop.position.y += Math.sin(u * Math.PI) * 3 + (u >= 1 ? Math.abs(Math.sin((k - 1.4) * 9)) * Math.max(0, 0.5 - (k - 1.4)) : 0);
        this.pop.rotation.set(I.veg === 'carrot' ? 1.3 * u : 0, k * 5 * (1 - u) + 0.6, 0);
        if (k > 2.0) { this.popT = -1; this.pop.visible = false; }
      }
    }
    // The rabbit: hops in, nibbles (crunch), runs away in big spinning jumps.
    const r = this.rb;
    if (r) {
      r.t += dt;
      const m = this.rabbit;
      if (r.stage === 'come') {
        const d = r.from.distanceTo(r.to), dur = Math.max(1.2, d / 3), u = Math.min(1, r.t / dur);
        m.position.lerpVectors(r.from, r.to, u);
        m.position.y = s.groundAt(m.position.x, m.position.z) + Math.abs(Math.sin(u * Math.PI * Math.max(3, Math.round(d)))) * 0.35;
        m.rotation.set(0, Math.atan2(r.to.x - r.from.x, r.to.z - r.from.z), 0);
        if (u >= 1) { r.stage = 'nibble'; r.t = 0; this.setRabbitSpot(true); this.onArrive?.(r.k); }
      } else if (r.stage === 'nibble') {
        m.rotation.set(Math.abs(Math.sin(r.t * 9)) * 0.25, Math.atan2(PLOTS[r.k].x - m.position.x, PLOTS[r.k].z - m.position.z), 0);
        if (Math.floor(r.t / 1.6) !== Math.floor((r.t - dt) / 1.6)) this.onCrunch?.(m.position);
      } else if (r.stage === 'flee') {
        // Three big hops away, spinning in the air.
        const dir = new THREE.Vector3(RABBIT_FROM.x - r.from.x, 0, RABBIT_FROM.z - r.from.z).normalize();
        const u = Math.min(1, r.t / 2.2);
        m.position.copy(r.from).addScaledVector(dir, u * 9);
        m.position.y = s.groundAt(m.position.x, m.position.z) + Math.abs(Math.sin(u * Math.PI * 3)) * (u < 0.34 ? 1.8 : 0.9);
        m.rotation.set(0, Math.atan2(dir.x, dir.z) + (u < 0.34 ? u * 3 * Math.PI * 2 : 0), 0);
        if (u >= 1) { this.rb = null; m.visible = false; }
      }
      const o = this.rabbitObj;
      o.worldPos.copy(m.position);
      o.hit.position.copy(m.position).setY(m.position.y + 0.85);
      o.iconHolder.position.copy(m.position).setY(m.position.y + o.iconY);
    }
    if (this.burstT >= 0) {
      this.burstT += dt;
      this.packets.forEach((m, i) => {
        const P = this.burstPath[i], u = Math.min(1, Math.max(0, (this.burstT - i * 0.25) / 1.1));
        m.position.lerpVectors(P.from, P.to, u);
        m.position.y += Math.sin(u * Math.PI) * 3.2;
        m.rotation.set(u * 9, u * 6 + i, 0);
        m.scale.setScalar(u >= 1 ? Math.max(0.01, 1 - (this.burstT - i * 0.25 - 1.1) * 4) : 1 + Math.sin(u * Math.PI) * 0.5);
        if (u >= 1 && !P.done) { P.done = true; this.onPacket?.(i, P.to.clone()); }
      });
      if (this.burstT > 2.2) { this.burstT = -1; for (const m of this.packets) m.visible = false; }
    }
    if (this.potion.visible) { this.potion.position.y = 0.9 + Math.abs(Math.sin(this.t * 2.5)) * 0.06; this.potion.rotation.y = this.t; }
    if (this.trophy.visible) this.trophyVeg.rotation.y = 0.6 + Math.sin(this.t * 0.8) * 0.15;
  }
}

// ===== The giant garden (part 2): the hero, tiny, in his own garden =====
// Local coordinates (x, z) round GARDEN_ORIGIN. The pumpkin is a mountain one cannot climb (the snail
// takes the hero up), the edge is a wall of grass.
export const G_SPAWN = [0, 2];
export const G_POTION = [1.8, 3.4];
export const PUMPKIN = { x: -11, z: -3, r: 7, h: 6 };
export const ANTHILL = { x: 11, z: 6, r: 2.4, h: 3.2 };
export const G_SEEDS = [[7.5, -5.5], [-4.5, -10.5], null]; // the third one is on top of the pumpkin
const SEED_TOP = { a: 0.35, d: 1.3 };
export const SNAIL_AT = [-3.2, 1.2]; // parked at the foot of the pumpkin
const EDGE = 25;
const DEW = [[4.6, -2.2, 0.9], [9.6, -9.2, 1.25], [-3.4, 6.4, 0.85], [2.6, 10.8, 1.15], [-7, -14, 1.05], [14, 0.5, 0.95]];
const CLUMPS = [[-1.5, -6.5], [9.5, 12.5], [-16, -12], [14.5, -13], [-6, 14.5], [17, 6], [4, -15]];
const CARROTS = [[3.5, -11], [-2, 11.5]];
const DOG_K = 5.2;
const dome = (d) => (d >= PUMPKIN.r ? 0 : PUMPKIN.h * Math.sqrt(1 - (d / PUMPKIN.r) ** 2));

function buildAnt() {
  const K = 0x2a1a14, L = 0x4a2a1a;
  return merge([
    ball(0.3, K, 0, 0.42, -0.45, 1, 0.8, 1.3), ball(0.2, K, 0, 0.42, 0, 1, 0.8, 1.2), ball(0.24, K, 0, 0.5, 0.38, 1, 0.9, 1),
    box(0.06, 0.06, 0.02, 0xffffff, -0.1, 0.58, 0.6), box(0.06, 0.06, 0.02, 0xffffff, 0.1, 0.58, 0.6),
    box(0.03, 0.3, 0.03, L, -0.1, 0.8, 0.5, 0.5, 0, 0.3), box(0.03, 0.3, 0.03, L, 0.1, 0.8, 0.5, 0.5, 0, -0.3),
    ...[-0.18, 0, 0.18].flatMap((z) => [box(0.5, 0.04, 0.04, L, -0.3, 0.22, z, 0, 0, -0.6), box(0.5, 0.04, 0.04, L, 0.3, 0.22, z, 0, 0, 0.6)]),
  ]);
}
function buildSnail() {
  const S1 = 0xc8884a, S2 = 0x8a5a2a, B = 0x9aa880;
  const geos = [box(0.9, 0.5, 3.0, B, 0, 0.25, 0.2), box(0.8, 0.6, 0.7, B, 0, 0.55, 1.5),
    box(0.1, 0.8, 0.1, B, -0.2, 1.1, 1.65, 0.3), box(0.1, 0.8, 0.1, B, 0.2, 1.1, 1.65, 0.3), box(0.2, 0.2, 0.2, 0xffffff, -0.2, 1.5, 1.8), box(0.2, 0.2, 0.2, 0xffffff, 0.2, 1.5, 1.8),
    box(0.09, 0.09, 0.05, 0x111111, -0.2, 1.5, 1.91), box(0.09, 0.09, 0.05, 0x111111, 0.2, 1.5, 1.91), box(0.3, 0.06, 0.05, 0x5a3a3a, 0, 0.62, 1.86)];
  // The shell: a spiral of rings, getting smaller.
  for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.95 - i * 0.22, 0.32 - i * 0.05, 6, 14).toNonIndexed(); g.rotateY(Math.PI / 2); g.translate(0, 1.35 + i * 0.05, -0.2 + i * 0.12); geos.push(colorize(g, i % 2 ? S2 : S1)); }
  geos.push(ball(0.3, S1, 0, 1.4, 0.2, 1, 1, 1));
  return merge(geos);
}
function buildSeedGeo() { return merge([ball(0.42, 0xe0c890, 0, 0.36, 0, 1, 0.8, 1.4, 1), box(0.06, 0.06, 0.9, 0x8a6a3a, 0, 0.66, 0)]); }

export class GiantGarden {
  constructor(scene3D, { state, first = true, fast = false } = {}) {
    this.s = scene3D;
    this.id = 'giantgarden';
    this.state = state;
    this.first = first;
    this.fast = fast;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.colliders = [];
    this.t = 0;
    this.env = { bg: 0xbfe6ff, fog: 0xd2f0d8, near: 26, far: 80, ambient: 0.42, ambientColor: 0xffffff, hemi: 0.62, hemiSky: 0xeaffea, hemiGround: 0x6a4a2a, sun: 1.15, sunColor: 0xfff2d0 };
    this.camDist = 12; this.camElev = 0.55;
    this.snail = null; // the ride up the pumpkin
    this.lick = null;
    this.dog = { x: 6, z: 7, a: -2.4, walk: 0 };
  }
  _w(x, z, dy = 0) { return new THREE.Vector3(x + GARDEN_ORIGIN.x, this._h(x, z) + GARDEN_ORIGIN.y + dy, z + GARDEN_ORIGIN.z); }
  _h(x, z) { return dome(Math.hypot(x - PUMPKIN.x, z - PUMPKIN.z)); }
  groundAt(x, z) { return this._h(x - GARDEN_ORIGIN.x, z - GARDEN_ORIGIN.z) + GARDEN_ORIGIN.y; }
  blocked(x, z, y) {
    const lx = x - GARDEN_ORIGIN.x, lz = z - GARDEN_ORIGIN.z, p = this.s.player?.position;
    if (Math.hypot(lx, lz) > EDGE) { this.onEdge?.(); return true; }
    const h = this._h(lx, lz) + GARDEN_ORIGIN.y;
    const above = y === undefined ? 0 : y - h;
    if (roundBlocked(this.colliders, lx, lz, above, p && p.x - GARDEN_ORIGIN.x, p && p.z - GARDEN_ORIGIN.z)) return true;
    if (y !== undefined && h - y > 0.9) { this.onTooHigh?.(); return true; }
    return false;
  }
  build() {
    this._ground();
    this._grass();
    this._pumpkin();
    this._carrots();
    this._anthill();
    this._dew();
    this._ants();
    this._seeds();
    this._snail();
    this._potion();
    this.tongue = new THREE.Mesh(merge([box(0.5, 0.12, 1.4, 0xff7a9a, 0, 0, 0.7), box(0.5, 0.14, 0.4, 0xff8aaa, 0, 0, 1.3)]), MAT({ roughness: 0.4 }));
    this.tongue.visible = false;
    this.root.add(this.tongue);
    this.flower = new THREE.Mesh(merge([box(0.05, 0.12, 0.05, LEAF_D, 0, 0.06, 0), box(0.2, 0.06, 0.06, 0xff6a9a, 0, 0.14, 0), box(0.06, 0.06, 0.2, 0xff6a9a, 0, 0.14, 0), box(0.07, 0.08, 0.07, 0xffe14a, 0, 0.15, 0)]), MAT());
    this.flower.visible = false;
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  _obj(spec) {
    const p = this._w(...spec.at, spec.dy ?? 0);
    const o = this.s._addInteractable({ world: 'giantgarden', worldPos: p, iconY: 1.6, ...spec });
    this.objs.push(o);
    return o;
  }
  // The soil: brown with crumbs, moss and little stones (giant ones: as big as rocks).
  _ground() {
    const O = GARDEN_ORIGIN, g = new THREE.PlaneGeometry(80, 80, 20, 20).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      const h = hash(Math.round(pos.getX(i) * 3), Math.round(pos.getZ(i) * 7));
      c.setHex(h < 0.55 ? 0x6a4a2e : h < 0.8 ? 0x5a3e26 : h < 0.92 ? 0x6a8a3a : 0x7a5a3a);
      for (let j = 0; j < 3; j++) { col[(i + j) * 3] = c.r; col[(i + j) * 3 + 1] = c.g; col[(i + j) * 3 + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    g.translate(O.x, O.y - 0.02, O.z);
    const geos = [g];
    // pebbles like boulders
    for (let i = 0; i < 16; i++) { const a = hash(i, 3) * 6.28, d = 6 + hash(i, 4) * 17; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - PUMPKIN.x, z - PUMPKIN.z) < PUMPKIN.r + 1.5 || Math.hypot(x - ANTHILL.x, z - ANTHILL.z) < 4 || Math.hypot(x, z - 2) < 4) continue; const r = 0.4 + hash(i, 5) * 0.6; geos.push(ball(r, [0x9a9088, 0x8a8078, 0xb0a898][i % 3], O.x + x, O.y + r * 0.4, O.z + z, 1.2, 0.7, 1, 0)); if (r > 0.6) this.colliders.push({ x, z, r: r * 1.1, h: r * 0.9 }); }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 1, flatShading: true })));
  }
  // Blades of grass as tall as trees: a thick wall round the edge, and clumps inside.
  _grass() {
    const O = GARDEN_ORIGIN, geos = [];
    const blade = (x, z, hgt, seed) => {
      const tilt = (hash(seed, 1) - 0.5) * 0.5, ry = hash(seed, 2) * 6.28;
      const c = [0x4ab83a, 0x3a9a2e, 0x5ac84a, 0x2f8a2a][seed % 4];
      const g = new THREE.BoxGeometry(0.42, hgt, 0.12, 1, 3, 1).toNonIndexed();
      // taper to a point
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + hgt / 2) / hgt; p.setX(i, p.getX(i) * (1 - k * 0.85)); p.setZ(i, p.getZ(i) + k * k * hgt * 0.18); }
      g.rotateZ(tilt); g.rotateY(ry); g.translate(O.x + x, O.y + hgt / 2 - 0.1, O.z + z);
      geos.push(colorize(g, c));
    };
    let n = 0;
    for (let i = 0; i < 150; i++) { const a = (i / 150) * Math.PI * 2 + hash(i, 7) * 0.05, d = EDGE + 0.6 + hash(i, 8) * 7; blade(Math.cos(a) * d, Math.sin(a) * d, 7 + hash(i, 9) * 6, n++); }
    CLUMPS.forEach(([x, z], k) => {
      for (let i = 0; i < 9; i++) { const a = hash(k, i) * 6.28, d = hash(k, i + 30) * 1.1; blade(x + Math.cos(a) * d, z + Math.sin(a) * d, 5 + hash(k, i + 60) * 5, n++); }
      this.colliders.push({ x, z, r: 1.5, h: 5 });
    });
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.75 })));
  }
  // The pumpkin mountain: ribs, a stalk as big as a tree trunk, giant leaves at its foot.
  _pumpkin() {
    const O = GARDEN_ORIGIN, P = PUMPKIN;
    const g = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
    g.scale(P.r, P.h, P.r);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      const ax = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, az = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const rib = Math.floor(((Math.atan2(az, ax) + Math.PI) / (Math.PI * 2)) * 14) % 2;
      c.setHex(rib ? 0xf08a24 : 0xe07418);
      for (let j = 0; j < 3; j++) { col[(i + j) * 3] = c.r; col[(i + j) * 3 + 1] = c.g; col[(i + j) * 3 + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    g.translate(O.x + P.x, O.y, O.z + P.z);
    const geos = [g, cyl(0.45, 0.6, 1.6, 0x6a8a2a, O.x + P.x - 0.4, O.y + P.h + 0.6, O.z + P.z - 0.3, 7)];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + 0.4; geos.push(box(3.2, 0.12, 2.6, i % 2 ? LEAF : LEAF_D, O.x + P.x + Math.cos(a) * (P.r + 0.6), O.y + 0.25 + (i % 2) * 0.1, O.z + P.z + Math.sin(a) * (P.r + 0.6), 0, -a, 0.12)); }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.7, flatShading: true })));
    this.colliders.push({ x: P.x - 0.4, z: P.z - 0.3, r: 0.8, h: 99 });
  }
  // Two carrot tops sticking out of the soil like orange tree stumps, with huge leaves.
  _carrots() {
    const O = GARDEN_ORIGIN, geos = [];
    CARROTS.forEach(([x, z], k) => {
      geos.push(cyl(1.5, 1.6, 0.8, ORANGE, O.x + x, O.y + 0.3, O.z + z, 12));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + k; geos.push(box(0.35, 6, 0.9, i % 2 ? LEAF : LEAF_D, O.x + x + Math.cos(a) * 0.6, O.y + 3.4, O.z + z + Math.sin(a) * 0.6, Math.sin(a) * 0.35, a, Math.cos(a) * 0.35)); }
      this.colliders.push({ x, z, r: 1.8, h: 99 });
    });
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.75 })));
  }
  _anthill() {
    const O = GARDEN_ORIGIN, A = ANTHILL;
    this._static(new THREE.Mesh(merge([
      cone(A.r, A.h, 0x8a6240, O.x + A.x, O.y + A.h / 2, O.z + A.z, false, 10), cone(A.r * 0.6, A.h * 0.5, 0x7a5434, O.x + A.x + 0.8, O.y + A.h * 0.25, O.z + A.z - 1.4, false, 8),
      box(0.8, 0.6, 0.2, 0x1a120c, O.x + A.x - 1.4, O.y + 0.45, O.z + A.z - 1.6, 0, 0.7, 0),
      ...Array.from({ length: 14 }, (_, i) => box(0.18, 0.12, 0.18, 0xa88058, O.x + A.x + Math.cos(i) * (A.r + 0.4 + hash(i, 2)), O.y + 0.06, O.z + A.z + Math.sin(i) * (A.r + 0.4 + hash(i, 2)))),
    ]), MAT({ roughness: 1, flatShading: true })));
    this.hole = this._w(A.x - 1.6, A.z - 2.0);
    this.colliders.push({ x: A.x, z: A.z, r: A.r + 0.2, h: 99 });
  }
  // Dew drops: round, shiny water balloons (they wobble when the hero bumps them: bloup!).
  _dew() {
    this.dew = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.55, emissive: 0x3a7aa8, emissiveIntensity: 0.25 }), DEW.length);
    this.dew.frustumCulled = false;
    this.dewWob = DEW.map(() => 0);
    this.root.add(this.dew);
    DEW.forEach(([x, z, r]) => this.colliders.push({ x, z, r: r + 0.15, h: r * 1.6 }));
    this._dd = new THREE.Object3D();
    this._dewMatrices();
  }
  _dewMatrices() {
    const d = this._dd;
    DEW.forEach(([x, z, r], i) => {
      const w = this.dewWob[i], k = w > 0 ? Math.sin(w * 18) * 0.12 * w : 0;
      d.position.copy(this._w(x, z, r * 0.92));
      d.scale.set(r * (1 + k), r * 0.92 * (1 - k), r * (1 + k));
      d.updateMatrix();
      this.dew.setMatrixAt(i, d.matrix);
    });
    this.dew.instanceMatrix.needsUpdate = true;
  }
  // Ants on their trail (one carries a crumb), and a helper ant that fetches the seeds.
  _ants() {
    const geo = buildAnt();
    this.ants = new THREE.InstancedMesh(geo, MAT({ roughness: 0.5 }), 5);
    this.ants.frustumCulled = false;
    this.root.add(this.ants);
    this.crumb = new THREE.Mesh(merge([box(0.5, 0.35, 0.45, 0xe8c070, 0, 0, 0), box(0.3, 0.1, 0.3, 0xc89850, 0.05, 0.2, 0)]), MAT());
    this.root.add(this.crumb);
    this.carry = null; // { k, t, seedPos }
    this.helper = { x: ANTHILL.x - 1.6, z: ANTHILL.z - 2.6, a: 0, visible: false };
  }
  _seeds() {
    const geo = buildSeedGeo();
    this.seedAt = G_SEEDS.map((s) => s ?? [PUMPKIN.x + Math.cos(SEED_TOP.a) * SEED_TOP.d, PUMPKIN.z + Math.sin(SEED_TOP.a) * SEED_TOP.d]);
    this.seedMeshes = this.seedAt.map(([x, z], k) => {
      const m = new THREE.Mesh(geo, MAT({ roughness: 0.6 }));
      m.position.copy(this._w(x, z));
      m.rotation.y = k * 1.3;
      this.root.add(m);
      return m;
    });
    this.seedObjs = this.seedAt.map((at, k) => this._obj({ kind: 'gseed', seed: k, at, iconY: 1.4, reach: k === 2 ? 2.2 : 2.4, hitRadius: 0.8 }));
    this.state.back ??= [false, false, false];
    this.state.back.forEach((b, k) => { if (b) { this.seedMeshes[k].visible = false; this.seedObjs[k].active = false; } });
  }
  _snail() {
    this.snailMesh = new THREE.Mesh(buildSnail(), MAT({ roughness: 0.6 }));
    this.root.add(this.snailMesh);
    this.snailObj = this._obj({ kind: 'gsnail', at: SNAIL_AT, iconY: 2.6, reach: 3.0, hitRadius: 1.4 });
    this._parkSnail();
  }
  _parkSnail() {
    const [x, z] = SNAIL_AT;
    this.snailMesh.position.copy(this._w(x, z));
    this.snailMesh.rotation.set(0, Math.atan2(PUMPKIN.x - x, PUMPKIN.z - z) + 0.9, 0);
    this.colliders = this.colliders.filter((c) => !c.snail);
    this.colliders.push({ x, z, r: 1.3, h: 1.6, snail: true });
  }
  _potion() {
    const O = GARDEN_ORIGIN, [x, z] = G_POTION;
    // a mushroom as a little table
    this._static(new THREE.Mesh(merge([cyl(0.25, 0.3, 0.9, 0xf4ecd8, O.x + x, O.y + 0.45, O.z + z, 8), cyl(0.9, 0.5, 0.35, 0xd8302a, O.x + x, O.y + 1.05, O.z + z, 10), box(0.2, 0.06, 0.2, 0xffffff, O.x + x + 0.4, O.y + 1.24, O.z + z), box(0.16, 0.06, 0.16, 0xffffff, O.x + x - 0.35, O.y + 1.2, O.z + z + 0.3)]), MAT()));
    this.potionMesh = buildPotion(0x5ad86a);
    this.potionMesh.position.copy(this._w(x, z, 1.22));
    this.root.add(this.potionMesh);
    this.potionObj = this._obj({ kind: 'gpotion', at: G_POTION, iconY: 2.3, reach: 2.4, hitRadius: 0.9 });
    this.colliders.push({ x, z, r: 0.8, h: 1.3 });
  }
  // The helper ant runs from the anthill to seed k, picks it up and carries it home.
  carrySeed(k, done) {
    this.carry = { k, t: 0, done, from: new THREE.Vector3(this.helper.x, 0, this.helper.z), seed: this.seedAt[k] };
    this.seedObjs[k].active = false;
  }
  // The snail climbs the pumpkin in a spiral, very slowly, the hero on its shell; `done` at the top.
  rideSnail(done, onMid) {
    const [x, z] = SNAIL_AT;
    this.snail = { t: 0, done, onMid, dur: this.fast ? 4 : 13, a0: Math.atan2(z - PUMPKIN.z, x - PUMPKIN.x), mid: false };
    this.snailObj.active = false;
    this.colliders = this.colliders.filter((c) => !c.snail);
  }
  get riding() { return true; } // (the world drives the dog every frame; the hero walks normally, see rideStep)
  _snailPos(u, out = new THREE.Vector3()) {
    const r = this.snail, d = PUMPKIN.r + 1.2 + (SEED_TOP.d + 0.6 - (PUMPKIN.r + 1.2)) * u, a = r.a0 + u * Math.PI * 2.1;
    const x = PUMPKIN.x + Math.cos(a) * d, z = PUMPKIN.z + Math.sin(a) * d;
    return out.copy(this._w(x, z));
  }
  rideStep(dt) {
    const r = this.snail, s = this.s;
    if (!r) { s._updatePlayer(dt); return; }
    r.t += dt;
    const u = Math.min(1, r.t / r.dur), m = this.snailMesh;
    const p = this._snailPos(u), q = this._snailPos(Math.min(1, u + 0.02));
    m.position.copy(p);
    m.lookAt(q.x, q.y, q.z);
    s.player.position.copy(p).add(new THREE.Vector3(0, 1.75, 0));
    s.player.rotation.set(0, Math.atan2(q.x - p.x, q.z - p.z), 0);
    s.player.userData.isMoving = false; s.playerVY = 0; s.onGround = true;
    if (u > 0.4 && !r.mid) { r.mid = true; r.onMid?.(); }
    if (u >= 1) {
      this.snail = null;
      // Step off onto the top, next to the stalk; the snail stays up there (it will come down by itself).
      const top = this._w(PUMPKIN.x + Math.cos(SEED_TOP.a + 1.6) * 1.4, PUMPKIN.z + Math.sin(SEED_TOP.a + 1.6) * 1.4);
      s.player.position.copy(top);
      this.snailBack = 6;
      r.done?.();
    }
  }
  seatDog(pet) {
    const dt = this._dt ?? 0;
    const m = pet.mesh, parts = m.userData.parts, s = this.s, p = s.player.position;
    m.scale.setScalar((pet.baseScale ?? 1) * DOG_K);
    const D = this.dog;
    let moving = false;
    if (this.lick) {
      // He comes, lowers his huge head over the hero, and licks: slurp!
      const L = this.lick;
      const lp = new THREE.Vector3(p.x - GARDEN_ORIGIN.x, 0, p.z - GARDEN_ORIGIN.z);
      const want = lp.clone().add(new THREE.Vector3(Math.cos(L.ang) * 3.2, 0, Math.sin(L.ang) * 3.2));
      const k = Math.min(1, dt * 2.5);
      if (L.t < 1.6) { D.x += (want.x - D.x) * k; D.z += (want.z - D.z) * k; moving = Math.hypot(want.x - D.x, want.z - D.z) > 0.3; }
      D.a = Math.atan2(lp.x - D.x, lp.z - D.z);
      parts.head.rotation.x = L.t > 1.4 ? 0.5 + Math.sin(L.t * 7) * 0.15 : 0;
      const licking = L.t > 1.7 && L.t < 3.4;
      this.tongue.visible = licking;
      if (licking) {
        this.tongue.position.copy(p).add(new THREE.Vector3(Math.cos(L.ang) * 1.7, 2.2 + Math.sin(L.t * 9) * 0.35, Math.sin(L.ang) * 1.7));
        this.tongue.rotation.set(0.5 + Math.sin(L.t * 9) * 0.4, D.a, 0);
        if (!L.slurped) { L.slurped = true; this.onSlurp?.(); }
      }
      if (L.t > 4) { this.lick = null; this.tongue.visible = false; parts.head.rotation.x = 0; }
    } else if (this.snail) {
      // The dog trots round the pumpkin, much faster than the snail (the gag).
      const a = this.t * 0.9, d = PUMPKIN.r + 4;
      const tx = PUMPKIN.x + Math.cos(a) * d, tz = PUMPKIN.z + Math.sin(a) * d;
      D.a = Math.atan2(tx - D.x, tz - D.z);
      D.x += (tx - D.x) * Math.min(1, dt * 3); D.z += (tz - D.z) * Math.min(1, dt * 3);
      moving = true;
    } else {
      // Follows the hero from a distance (he is so big!), never onto the pumpkin.
      const lx = p.x - GARDEN_ORIGIN.x, lz = p.z - GARDEN_ORIGIN.z, d = Math.hypot(lx - D.x, lz - D.z);
      if (d > 8) {
        const sp = Math.min(6, d - 6) * dt;
        D.x += ((lx - D.x) / d) * sp; D.z += ((lz - D.z) / d) * sp;
        D.a = Math.atan2(lx - D.x, lz - D.z);
        moving = true;
      }
      const pd = Math.hypot(D.x - PUMPKIN.x, D.z - PUMPKIN.z);
      if (pd < PUMPKIN.r + 2.5) { D.x = PUMPKIN.x + ((D.x - PUMPKIN.x) / (pd || 1)) * (PUMPKIN.r + 2.5); D.z = PUMPKIN.z + ((D.z - PUMPKIN.z) / (pd || 1)) * (PUMPKIN.r + 2.5); }
      if (Math.hypot(D.x, D.z) > EDGE - 3) { const k = (EDGE - 3) / Math.hypot(D.x, D.z); D.x *= k; D.z *= k; }
    }
    m.position.set(D.x + GARDEN_ORIGIN.x, GARDEN_ORIGIN.y, D.z + GARDEN_ORIGIN.z);
    m.rotation.y = D.a;
    D.walk += moving ? dt * 7 : 0;
    parts.legs?.forEach((l, i) => { l.rotation.x = moving ? Math.sin(D.walk + (i % 3 === 0 ? 0 : Math.PI)) * 0.5 : 0; });
    if (parts.tail) parts.tail.rotation.y = Math.sin(this.t * 10) * 0.6;
    pet.obj.worldPos.copy(m.position);
    if (this.flower.visible && this.flower.parent !== parts.head) parts.head.add(this.flower);
  }
  startLick() {
    const p = this.s.player.position, lx = p.x - GARDEN_ORIGIN.x, lz = p.z - GARDEN_ORIGIN.z;
    this.lick = { t: 0, ang: Math.atan2(this.dog.z - lz, this.dog.x - lx), slurped: false };
  }
  dressDog() { this.flower.visible = true; this.flower.position.set(0.12, 0.3, 0.05); }
  spawn() {
    const s = this.s, p = this._w(...G_SPAWN);
    s.autoWalk = null; s.playerVY = 0;
    s.player.position.copy(p);
    s.player.rotation.set(0, Math.PI, 0);
    s.player.userData.riding = false;
    s.interiorFactor = 0; s.activeHouse = null;
    s.camTarget.set(p.x, p.y + 0.6, p.z);
    s._updateCamera?.(5);
    this.dog = { x: 6.5, z: 6.5, a: -2.4, walk: 0 };
  }
  update(dt) {
    this.t += dt; this._dt = dt;
    const s = this.s, p = s.player.position;
    const lx = p.x - GARDEN_ORIGIN.x, lz = p.z - GARDEN_ORIGIN.z;
    if (this.lick) this.lick.t += dt;
    // Dew drops wobble when the hero bumps into them.
    let wob = false;
    DEW.forEach(([x, z, r], i) => {
      if (this.dewWob[i] > 0) { this.dewWob[i] = Math.max(0, this.dewWob[i] - dt * 0.8); wob = true; }
      else if (Math.hypot(lx - x, lz - z) < r + 0.75) { this.dewWob[i] = 1; wob = true; this.onDew?.(i, this._w(x, z, r * 1.6)); }
    });
    if (wob) this._dewMatrices();
    // The ants walk round their trail; the first carries a crumb.
    const d = this._d ??= new THREE.Object3D();
    for (let i = 0; i < 4; i++) {
      const a = this.t * 0.35 + (i / 4) * Math.PI * 2, R = 4.2;
      const x = ANTHILL.x - 4 + Math.cos(a) * R, z = ANTHILL.z + 1 + Math.sin(a) * R * 0.7;
      d.position.copy(this._w(x, z, Math.abs(Math.sin(this.t * 12 + i)) * 0.04));
      d.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a) * 0.7), 0);
      d.scale.setScalar(1);
      d.updateMatrix();
      this.ants.setMatrixAt(i, d.matrix);
      if (i === 0) { this.crumb.position.copy(d.position).add(new THREE.Vector3(0, 0.95, 0)); this.crumb.rotation.y = d.rotation.y; }
    }
    // The helper ant fetches a seed.
    const H = this.helper, c = this.carry;
    if (c) {
      c.t += dt;
      const [sx, sz] = c.seed, inSpeed = this.fast ? 2.5 : 1;
      const go = Math.min(1, (c.t * inSpeed) / 1.6), back = Math.min(1, Math.max(0, (c.t * inSpeed - 1.9) / 2.4));
      const home = { x: ANTHILL.x - 1.6, z: ANTHILL.z - 2.6 };
      const tx = back > 0 ? sx + (home.x - sx) * back : home.x + (sx + 0.7 - home.x) * go;
      const tz = back > 0 ? sz + (home.z - sz) * back : home.z + (sz + 0.7 - home.z) * go;
      H.a = back > 0 ? Math.atan2(home.x - sx, home.z - sz) : Math.atan2(sx - home.x, sz - home.z);
      H.x = tx; H.z = tz; H.visible = true;
      if (back > 0) { const m = this.seedMeshes[c.k]; m.position.copy(this._w(H.x, H.z, 1.05)); m.rotation.set(0, H.a + Math.PI / 2, 0); }
      if (c.k === 2 && back > 0) this.seedMeshes[c.k].position.copy(this._w(H.x, H.z, 1.05)); // (from the top of the pumpkin: the ant came up the stalk)
      if (back >= 1) { this.seedMeshes[c.k].visible = false; H.visible = false; this.carry = null; this.s.particleBurst(this.hole.clone().setY(this.hole.y + 0.6), '#ffe36a', 16); c.done?.(); }
    }
    d.position.copy(this._w(H.x, H.z, Math.abs(Math.sin(this.t * 14)) * 0.05));
    d.rotation.set(0, H.a, 0);
    d.scale.setScalar(H.visible ? 1 : 0.0001);
    d.updateMatrix();
    this.ants.setMatrixAt(4, d.matrix);
    this.ants.instanceMatrix.needsUpdate = true;
    // Seeds that wait bounce a little; the snail comes down the pumpkin by itself after a ride.
    this.seedMeshes.forEach((m, k) => { if (!this.state.back[k] && !(c && c.k === k)) m.position.y = this._w(...this.seedAt[k]).y + Math.abs(Math.sin(this.t * 2 + k)) * 0.15; });
    if (this.snailBack > 0 && !this.snail) { this.snailBack -= dt; if (this.snailBack <= 0) { this._parkSnail(); this.snailObj.active = true; } }
    if (!this.snail && !(this.snailBack > 0)) this.snailMesh.rotation.z = Math.sin(this.t * 1.5) * 0.02;
    this.potionMesh.rotation.y = this.t;
  }
  dispose() {
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    const pet = this.s.pet;
    if (pet?.mesh) { pet.mesh.scale.setScalar(pet.baseScale ?? 1); if (this.flower.parent) this.flower.parent.remove(this.flower); }
    this.flower.geometry.dispose();
    this.snail = null; this.lick = null;
    disposeTree(this.root);
  }
}
