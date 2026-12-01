// L'hiver et le calendrier de l'Avent (J12, v1.30.0). Session 1: next to the fountain, a big wooden
// Advent calendar with 24 doors. A Christmas word opens the door of the day: it springs open like a
// jack-in-the-box ("Boïng !"), and the first time the snow starts to fall: the ground turns white, the
// hero and the dog leave footprints. Door 1 holds six woolly hats: the farm's sheep are shivering, a
// word puts a hat on each one ("Bêêê ! Merci !"… then "ATCHOUM !", the hat flies off and lands back).
// Every day until Christmas, a new door (a word, a gift, sometimes a joke read by Alaric).
// Session 2: the letter sled (la luge des lettres), at the foot of the mountain: a world of its own
// (worlds.js), a long snowy slope between fir trees. At the top, a word; sliding down, the sled meets
// floating ice letters in 3 lanes: steer left or right to catch the word's letters in order. Three
// descents, faster and faster, a word at the bottom for the ski lift; the third gives the winter outfit.
// Spelling only: the letters are those of the word just spelled. Merged, vertex-coloured meshes.
import * as THREE from 'three';
import { box, merge, MAT, samplePath, posAt, dirAt } from './mine.js';
import { disposeTree } from './worlds.js';

export const CAL = { x: 5, z: 9.2, ry: 0.5 }; // the Advent calendar, next to the fountain (the hero appears beside it)
export const SLED_AT = { x: 4, z: -41.2 }; // the letter sled, at the foot of the mountain (end of the north path)
export const HATS = 6, RUNS = 3, DOORS = 24;
export const SLED_ORIGIN = new THREE.Vector3(-900, 0, -900);
export const HAT_COLORS = [0xe0352b, 0x3a78e0, 0x3ab85a, 0xf2c23a, 0xa050d8, 0xff8a2a];
const LANE = 2.4;
export const SPEEDS = [8, 10.5, 13]; // m/s, the three descents
const TRACK_L = 330, RUNOUT = 26; // the slope, then the flat run-out into the big snowdrift

// The day of the calendar: 1–24 in December (1 before, 24 after Christmas).
export function adventDay(d = new Date()) {
  const m = d.getMonth();
  if (m === 11) return Math.min(DOORS, d.getDate());
  return m < 10 ? DOORS : 1;
}

// Christmas words for the doors (by age: 5 = the first letter, 6 = short words, 7+ = the full list).
export const NOEL = {
  fr: {
    six: ['sapin', 'neige', 'luge', 'lutin', 'boule', 'ange', 'gant', 'fête', 'renne', 'bonnet', 'cadeau', 'hiver'],
    all: ['sapin', 'neige', 'cadeau', 'étoile', 'bonnet', 'luge', 'lutin', 'renne', 'flocon', 'bougie', 'guirlande', 'chocolat', 'traîneau', 'hiver', 'gâteau', 'boule', 'cloche', 'écharpe', 'gant', 'ange', 'biscuit', 'chaussette', 'cheminée', 'noël'],
    say: {
      sapin: 'Le sapin de Noël.', neige: 'La neige tombe.', cadeau: 'Un cadeau pour toi.', étoile: 'Une étoile en haut du sapin.', bonnet: 'Un bonnet tout chaud.',
      luge: 'On glisse en luge.', lutin: 'Le lutin du Père Noël.', renne: 'Le renne tire le traîneau.', flocon: 'Un flocon de neige.', bougie: 'La bougie brille.',
      guirlande: 'La guirlande du sapin.', chocolat: 'Un chocolat chaud.', traîneau: 'Le traîneau du Père Noël.', hiver: 'En hiver, il fait froid.', gâteau: 'Un gâteau de Noël.',
      boule: 'Une boule pour le sapin.', cloche: 'La cloche sonne.', écharpe: 'Une écharpe rouge.', gant: 'Un gant pour la main.', ange: 'Un petit ange.',
      biscuit: 'Un biscuit au beurre.', chaussette: 'Une chaussette pour les cadeaux.', cheminée: 'La cheminée de la maison.', noël: 'Joyeux Noël !', fête: 'C’est la fête !',
    },
  },
  en: {
    six: ['tree', 'snow', 'gift', 'star', 'hat', 'sled', 'elf', 'bell', 'cake', 'sock', 'cold', 'toy'],
    all: ['tree', 'snow', 'gift', 'star', 'hat', 'sled', 'elf', 'bell', 'cake', 'sock', 'candle', 'cookie', 'scarf', 'winter', 'angel', 'glove', 'reindeer', 'present', 'snowman', 'chimney', 'sleigh', 'ribbon', 'party', 'christmas'],
    say: {},
  },
};
export function noelWord(door, lang = 'fr', age = 6) {
  const n = NOEL[lang] ?? NOEL.fr, list = age <= 6 ? n.six : n.all;
  const word = list[(door - 1) % list.length];
  return { word, sentence: n.say[word] ?? '' };
}

// The gift behind each door (door 1: the six hats; then stars, a bauble for the village tree, a joke).
export function doorGift(d) {
  if (d === 1) return 'hats';
  return ['joke', 'bauble', 'stars'][d % 3];
}

export const WX = {
  fr: {
    name: 'L’hiver et le calendrier de l’Avent', cal: '🎄 Calendrier', sled: '🛷 Luge des lettres', hat: '🐑 Brrr !', top: '🏁 Départ',
    doorTitle: (d) => `Case ${d} du calendrier`,
    doorInstr: 'Épelle le mot de Noël pour ouvrir la case !',
    doorLead: (d) => `Le calendrier de l’Avent ! Case ${d}. Épelle le mot de Noël caché : `,
    doorLetterLead: (d) => `Le calendrier de l’Avent ! Case ${d}. Écris la première lettre du mot `,
    boing: 'Boïng !',
    door1: 'Boïng ! Un diable à ressort ! Et regarde… il neige ! Dans la case, six bonnets tout chauds : les moutons de la ferme ont froid !',
    snow: 'Il neige sur l’Empire des Mots ! Tout devient blanc ! Regarde tes traces de pas dans la neige !',
    hatsGo: 'Va mettre un bonnet à chaque mouton de la ferme : la flèche te montre le chemin !',
    gifts: {
      stars: 'Boïng ! Dans la case : cinq étoiles toutes brillantes !',
      bauble: 'Boïng ! Dans la case : une boule de Noël dorée ! Garde-la pour le grand sapin du village.',
      joke: 'Boïng ! Dans la case : une blague d’Alaric !',
    },
    jokes: [
      'Que mange un bonhomme de neige au petit déjeuner ? Des flocons d’avoine !',
      'Quel est l’animal le plus heureux à Noël ? Le hibou, parce que sa femme est chouette !',
      'Comment s’appelle le chat du Père Noël ? Le Père Miaou-ël !',
      'Pourquoi le bonhomme de neige a-t-il une carotte ? Parce qu’il n’aime pas les brocolis !',
      'Quel est le comble pour un sapin ? Avoir les boules… de Noël !',
      'Que dit un flocon à un autre flocon ? On se retrouve en bas !',
      'Pourquoi le renne a-t-il le nez rouge ? Parce qu’il a trop joué dans la neige !',
      'Quel est le légume préféré des bonhommes de neige ? Le chou… glacé !',
    ],
    doorDone: 'Tu as ouvert la case d’aujourd’hui ! Reviens demain : une nouvelle case t’attend !',
    doorAgain: (d) => `Il reste une case à ouvrir : la case ${d} !`,
    sheepTitle: 'Un bonnet pour le mouton',
    sheepInstr: 'Le mouton a froid ! Épelle ce mot pour lui mettre un bonnet !',
    sheepLead: 'Brrr ! Le mouton grelotte. Épelle le mot : ',
    hatOn: (k, n) => `Bêêê ! Merci ! Un bonnet tout chaud ! (${k}/${n})`,
    hatSay: (k, n) => `Bêêê ! Merci ! ${k} bonnet${k > 1 ? 's' : ''} sur ${n} !`,
    sneeze: 'Aaa… aaa… ATCHOUM ! Le mouton a éternué, son bonnet s’est envolé… et il retombe pile sur sa tête !',
    sneezeFloat: 'ATCHOUM !',
    sheepWarm: 'Bêêê ! J’ai bien chaud avec mon bonnet !',
    hatsLeft: (n) => `Encore ${n} mouton${n > 1 ? 's' : ''} sans bonnet ! La flèche te montre le suivant.`,
    done1: 'Six moutons avec un bonnet ! Ils sautent de joie ! À ton prochain retour : la luge des lettres, au pied de la montagne !',
    sledLater: 'Voici la luge des lettres ! Elle ouvre à ton prochain retour. D’abord, ouvre la case 1 du calendrier de l’Avent et mets un bonnet aux moutons : la flèche te montre où aller.',
    sledSoon: 'La luge des lettres ouvre à ton prochain retour ! Bravo pour les bonnets des moutons !',
    partTwo: 'La luge des lettres est ouverte ! Elle t’attend au pied de la montagne : la flèche te montre le chemin !',
    sledTitle: 'La luge des lettres', sledInstr: 'Épelle ce mot pour cirer la luge !', sledLead: 'La luge des lettres ! Épelle le mot pour cirer la luge : ',
    sledWaxed: 'La luge brille ! On monte en haut de la piste !',
    loading: 'On monte en haut de la piste de luge…', loadingBack: 'Retour au village…',
    arrive: 'Bienvenue en haut de la piste ! Écoute bien le mot, puis attrape ses lettres dans l’ordre en descendant !',
    startTitle: (k) => `Descente ${k} sur ${RUNS}`,
    startInstr: 'Épelle ce mot : en descendant, attrape ses lettres dans l’ordre !',
    startLead: (k) => `Descente ${k} ! Épelle le mot : `,
    count: 'Trois… deux… un…',
    go: 'Partez !',
    goSay: 'Partez ! Glisse à gauche ou à droite pour attraper les lettres dans l’ordre !',
    oops: 'Oups ! Pas cette lettre !', pouf: 'Pouf !',
    bump: 'Hop !',
    allLetters: (w) => `Tu as attrapé toutes les lettres : ${w} !`,
    almost: 'Presque ! Les dernières lettres arrivent toutes seules.',
    crash: 'Attention… POUF ! Tout droit dans le gros tas de neige !',
    crashDog: 'Attention… POUF ! Tout droit dans le gros tas de neige ! Ton chien sort la tête, avec de la neige sur le nez !',
    endTitle: 'Le téléski', endInstr: 'Épelle ce mot pour remonter en téléski !', endLead: 'Pour remonter en haut, épelle le mot : ',
    runDone: (k) => `Descente ${k} réussie ! Le téléski te remonte… et la prochaine descente va plus vite !`,
    allDone: 'Trois descentes ! Tu es le champion de la luge ! Voici ta tenue d’hiver, avec un bonnet à pompon !',
    again: 'Trois descentes ! Bravo, champion de la luge ! Retour au village.',
    notYet: 'touche le calendrier de l’Avent, à côté de la fontaine !',
    lines1: (open, hats) => `🎁 Cases ouvertes : ${open} · bonnets des moutons : ${hats}/${HATS}`,
    lines2: (runs, letters, suit) => `🛷 Descentes : ${runs} · lettres attrapées : ${letters} · tenue d’hiver : ${suit ? '✓' : 'pas encore'}`,
    lines3: (d) => `🎄 Case ${d} : à ouvrir aujourd’hui !`,
  },
  en: {
    name: 'Winter and the Advent calendar', cal: '🎄 Calendar', sled: '🛷 Letter sled', hat: '🐑 Brrr!', top: '🏁 Start',
    doorTitle: (d) => `Calendar door ${d}`,
    doorInstr: 'Spell the Christmas word to open the door!',
    doorLead: (d) => `The Advent calendar! Door ${d}. Spell the hidden Christmas word: `,
    doorLetterLead: (d) => `The Advent calendar! Door ${d}. Write the first letter of the word `,
    boing: 'Boing!',
    door1: 'Boing! A jack-in-the-box! And look… it’s snowing! In the door, six warm woolly hats: the farm’s sheep are cold!',
    snow: 'It’s snowing on the Empire of Words! Everything turns white! Look at your footprints in the snow!',
    hatsGo: 'Go and put a hat on each sheep at the farm: the arrow shows you the way!',
    gifts: {
      stars: 'Boing! In the door: five shiny stars!',
      bauble: 'Boing! In the door: a golden Christmas bauble! Keep it for the big village tree.',
      joke: 'Boing! In the door: one of Alaric’s jokes!',
    },
    jokes: [
      'What do snowmen eat for breakfast? Snowflakes!',
      'What do you call a cat on the beach at Christmas? Sandy Claws!',
      'Why did the snowman have a carrot? Because he doesn’t like broccoli!',
      'What do snowflakes say to each other? See you at the bottom!',
      'What do elves learn at school? The elf-abet!',
      'Why is the reindeer’s nose red? Because he played too long in the snow!',
      'What is a snowman’s favourite game? Freeze tag!',
      'What falls but never gets hurt? Snow!',
    ],
    doorDone: 'You opened today’s door! Come back tomorrow: a new door is waiting!',
    doorAgain: (d) => `There is still a door to open: door ${d}!`,
    sheepTitle: 'A hat for the sheep',
    sheepInstr: 'The sheep is cold! Spell this word to give it a hat!',
    sheepLead: 'Brrr! The sheep is shivering. Spell the word: ',
    hatOn: (k, n) => `Baa! Thank you! A warm hat! (${k}/${n})`,
    hatSay: (k, n) => `Baa! Thank you! ${k} hat${k > 1 ? 's' : ''} of ${n}!`,
    sneeze: 'Ah… ah… ATCHOO! The sheep sneezed, its hat flew off… and landed right back on its head!',
    sneezeFloat: 'ATCHOO!',
    sheepWarm: 'Baa! I’m nice and warm in my hat!',
    hatsLeft: (n) => `${n} more sheep without a hat! The arrow shows you the next one.`,
    done1: 'Six sheep with hats! They jump for joy! Next time you come back: the letter sled, at the foot of the mountain!',
    sledLater: 'This is the letter sled! It opens next time you come back. First, open door 1 of the Advent calendar and give the sheep their hats: the arrow shows you where to go.',
    sledSoon: 'The letter sled opens next time you come back! Well done for the sheep’s hats!',
    partTwo: 'The letter sled is open! It’s waiting at the foot of the mountain: the arrow shows you the way!',
    sledTitle: 'The letter sled', sledInstr: 'Spell this word to wax the sled!', sledLead: 'The letter sled! Spell the word to wax the sled: ',
    sledWaxed: 'The sled is shiny! Up to the top of the slope!',
    loading: 'Going up to the top of the sled run…', loadingBack: 'Back to the village…',
    arrive: 'Welcome to the top of the slope! Listen to the word, then catch its letters in order on the way down!',
    startTitle: (k) => `Run ${k} of ${RUNS}`,
    startInstr: 'Spell this word: on the way down, catch its letters in order!',
    startLead: (k) => `Run ${k}! Spell the word: `,
    count: 'Three… two… one…',
    go: 'Go!',
    goSay: 'Go! Slide left or right to catch the letters in order!',
    oops: 'Oops! Not that letter!', pouf: 'Poof!',
    bump: 'Hop!',
    allLetters: (w) => `You caught all the letters: ${w}!`,
    almost: 'Nearly! The last letters come by themselves.',
    crash: 'Watch out… POOF! Straight into the big pile of snow!',
    crashDog: 'Watch out… POOF! Straight into the big pile of snow! Your dog pops his head out, with snow on his nose!',
    endTitle: 'The ski lift', endInstr: 'Spell this word to ride the ski lift up!', endLead: 'To go back up, spell the word: ',
    runDone: (k) => `Run ${k} done! The ski lift takes you up… and the next run is faster!`,
    allDone: 'Three runs! You are the sled champion! Here is your winter outfit, with a bobble hat!',
    again: 'Three runs! Well done, sled champion! Back to the village.',
    notYet: 'touch the Advent calendar, next to the fountain!',
    lines1: (open, hats) => `🎁 Doors opened: ${open} · sheep hats: ${hats}/${HATS}`,
    lines2: (runs, letters, suit) => `🛷 Runs: ${runs} · letters caught: ${letters} · winter outfit: ${suit ? '✓' : 'not yet'}`,
    lines3: (d) => `🎄 Door ${d}: to open today!`,
  },
};

const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const cone = (r, h, c, x, y, z, seg = 6) => { const g = new THREE.ConeGeometry(r, h, seg).toNonIndexed(); g.translate(x, y, z); return colorTo(g, c); };
function colorTo(g, c) {
  const n = g.attributes.position.count, arr = new Float32Array(n * 3), col = new THREE.Color(c);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

// A pixel texture of snow (white with light blue-grey speckles), in the island's voxel style.
export function snowTexture(side = false) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const g = c.getContext('2d');
  let seed = side ? 91 : 57;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pal = ['#f6f9fd', '#eef3fa', '#ffffff', '#e4ecf6', '#f2f6fb'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    g.fillStyle = side && y > 5 ? ['#7a5a3a', '#6e5034', '#86643f'][Math.floor(r() * 3)] : pal[Math.floor(r() * pal.length)];
    if (side && y === 5 && r() < 0.5) g.fillStyle = '#e8eef6';
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ===== The Advent calendar =====
// A wooden board on two posts, a little snowy roof and a star; the front is a canvas with the 24 doors.
const CAL_W = 3.6, CAL_H = 2.6, COLS = 6, ROWS = 4;
const DOOR_COLORS = ['#d8302a', '#2f8a4a', '#2a5fb8', '#e0a020', '#8a3ab8', '#e0602a'];
const ORDER = [13, 5, 21, 2, 17, 9, 24, 11, 3, 19, 7, 15, 1, 22, 8, 14, 18, 4, 10, 23, 6, 16, 12, 20]; // door numbers, cell by cell (mixed up like a real one)
function cellOf(d) { const i = ORDER.indexOf(d); return { col: i % COLS, row: Math.floor(i / COLS) }; }
function drawCalendar(ctx, open, today) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = '#7a4a26'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#5e3a1e'; ctx.fillRect(8, 8, W - 16, H - 16);
  const cw = (W - 24) / COLS, ch = (H - 24) / ROWS;
  for (let d = 1; d <= DOORS; d++) {
    const { col, row } = cellOf(d), x = 12 + col * cw + 5, y = 12 + row * ch + 5, w = cw - 10, h = ch - 10;
    if (open.includes(d)) {
      ctx.fillStyle = '#2a1a10'; ctx.fillRect(x, y, w, h);
      ctx.font = `${Math.floor(h * 0.6)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(['🎁', '⭐', '🔔', '🍪', '🧦', '🎀'][d % 6], x + w / 2, y + h / 2 + 2);
      ctx.fillStyle = DOOR_COLORS[d % 6]; ctx.fillRect(x - 3, y, 7, h); // the door, swung open on its hinge
    } else {
      ctx.fillStyle = DOOR_COLORS[d % 6]; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, w, 6);
      if (d === today) { ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 7; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4); }
      ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.floor(h * 0.5)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(d), x + w / 2, y + h / 2 + 2);
      ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(x + w - 9, y + h / 2, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}
// The jack-in-the-box: a spring and a funny head with a red hat. One mesh for the head, one for the spring.
function buildJack() {
  const g = new THREE.Group();
  const spring = new THREE.Mesh(merge(Array.from({ length: 6 }, (_, i) => box(0.22, 0.05, 0.22, i % 2 ? 0xd8d8e0 : 0xb0b4bc, 0, i / 5, 0, 0, i * 0.4))), MAT({ metalness: 0.5, roughness: 0.4 }));
  const head = new THREE.Mesh(merge([
    box(0.42, 0.42, 0.42, 0xffd9b0, 0, 0, 0), box(0.08, 0.08, 0.02, 0x1a1a1a, -0.1, 0.06, 0.215), box(0.08, 0.08, 0.02, 0x1a1a1a, 0.1, 0.06, 0.215),
    box(0.1, 0.1, 0.06, 0xe0352b, 0, -0.03, 0.23), box(0.24, 0.05, 0.02, 0xc02a2a, 0, -0.13, 0.215),
    box(0.46, 0.12, 0.46, 0xffffff, 0, 0.25, 0), box(0.36, 0.2, 0.36, 0xe0352b, 0, 0.38, 0), box(0.22, 0.18, 0.22, 0xe0352b, 0.06, 0.55, -0.03, 0, 0, -0.3), box(0.12, 0.12, 0.12, 0xffffff, 0.14, 0.66, -0.05),
    box(0.5, 0.08, 0.3, 0xffe36a, 0, -0.26, 0), // a yellow collar
  ]), MAT({ roughness: 0.6 }));
  g.add(spring, head);
  g.userData = { spring, head };
  g.visible = false;
  return g;
}
function buildCalendarFrame() {
  const W = 0x6a4224, D = 0x4a2c16, S = 0xf6f9ff;
  return new THREE.Mesh(merge([
    box(0.22, CAL_H + 0.9, 0.22, D, -CAL_W / 2 - 0.05, (CAL_H + 0.9) / 2, 0), box(0.22, CAL_H + 0.9, 0.22, D, CAL_W / 2 + 0.05, (CAL_H + 0.9) / 2, 0),
    box(CAL_W + 0.4, CAL_H + 0.3, 0.14, W, 0, 0.6 + CAL_H / 2, -0.06),
    // the little roof, with snow on it
    box(CAL_W + 0.9, 0.12, 0.9, 0x8a2a20, 0, CAL_H + 0.98, 0.1, 0.18), box(CAL_W + 0.95, 0.1, 0.8, S, 0, CAL_H + 1.08, 0.06, 0.18),
    // the star on top
    box(0.42, 0.42, 0.1, 0xffd34a, 0, CAL_H + 1.48, 0, 0, 0, Math.PI / 4), box(0.34, 0.34, 0.12, 0xffe88a, 0, CAL_H + 1.48, 0),
    // a sign at the bottom: candy stripes
    ...Array.from({ length: 8 }, (_, i) => box(CAL_W / 8, 0.22, 0.16, i % 2 ? 0xffffff : 0xd8302a, -CAL_W / 2 + CAL_W / 16 + (i * CAL_W) / 8, 0.48, 0.02)),
  ]), MAT({ roughness: 0.8 }));
}

// A woolly hat for a sheep: a coloured bonnet, a white band, a white pompom.
export function buildSheepHat(color) {
  const m = new THREE.Mesh(merge([box(0.44, 0.08, 0.4, 0xffffff, 0, 0, 0), box(0.4, 0.2, 0.36, color, 0, 0.13, 0), box(0.26, 0.12, 0.24, color, 0, 0.27, 0), box(0.16, 0.16, 0.16, 0xffffff, 0, 0.39, 0)]), MAT({ roughness: 0.9 }));
  m.castShadow = true;
  return m;
}
// The letter sled: red wood, two curled runners, a rope.
function buildSled() {
  const R = 0xd8302a, Y = 0xffd34a, M = 0x9aa0a8;
  return new THREE.Mesh(merge([
    box(0.9, 0.08, 1.5, R, 0, 0.32, 0), box(0.06, 0.1, 1.5, Y, -0.42, 0.38, 0), box(0.06, 0.1, 1.5, Y, 0.42, 0.38, 0),
    box(0.08, 0.06, 1.7, M, -0.36, 0.06, 0), box(0.08, 0.06, 1.7, M, 0.36, 0.06, 0),
    box(0.08, 0.22, 0.08, M, -0.36, 0.18, 0.5), box(0.08, 0.22, 0.08, M, 0.36, 0.18, 0.5), box(0.08, 0.22, 0.08, M, -0.36, 0.18, -0.5), box(0.08, 0.22, 0.08, M, 0.36, 0.18, -0.5),
    box(0.08, 0.24, 0.08, M, -0.36, 0.15, 0.9, -0.6), box(0.08, 0.24, 0.08, M, 0.36, 0.15, 0.9, -0.6), // the curled fronts
    box(0.72, 0.04, 0.04, 0xc8a060, 0, 0.32, 0.95),
  ]), MAT({ roughness: 0.6 }));
}

export class WinterIsland {
  constructor(scene3D) {
    const s = this.s = scene3D;
    this.g = new THREE.Group();
    this.g.userData.dynamic = true;
    s.scene.add(this.g);
    // The calendar.
    const base = new THREE.Vector3(CAL.x, s.groundAt(CAL.x, CAL.z), CAL.z);
    this.cal = new THREE.Group();
    this.cal.position.copy(base);
    this.cal.rotation.y = CAL.ry;
    this.cal.add(buildCalendarFrame());
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512; this.canvas.height = 384;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    this.front = new THREE.Mesh(new THREE.PlaneGeometry(CAL_W, CAL_H), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.8 }));
    this.front.position.set(0, 0.6 + CAL_H / 2, 0.02);
    this.cal.add(this.front);
    this.jack = buildJack();
    this.cal.add(this.jack);
    this.g.add(this.cal);
    this.calObj = s._addInteractable({ kind: 'advent', worldPos: base.clone(), iconY: CAL_H + 2.1, reach: 3.0, hitRadius: 1.6 });
    s.collidables.push({ x: CAL.x, z: CAL.z, r: 1.0 }, { x: CAL.x - Math.cos(CAL.ry) * 1.5, z: CAL.z + Math.sin(CAL.ry) * 1.5, r: 0.5 }, { x: CAL.x + Math.cos(CAL.ry) * 1.5, z: CAL.z - Math.sin(CAL.ry) * 1.5, r: 0.5 });
    this.drawn = null;
    this.draw([], 1);
    // The letter sled at the foot of the mountain, with its little sign.
    const sb = new THREE.Vector3(SLED_AT.x, s.groundAt(SLED_AT.x, SLED_AT.z), SLED_AT.z);
    this.sled = new THREE.Group();
    this.sled.position.copy(sb);
    this.sled.rotation.y = Math.PI * 0.85;
    this.sled.add(buildSled());
    this.sled.add(new THREE.Mesh(merge([box(0.1, 1.4, 0.1, 0x5a3a20, 1.0, 0.7, 0), box(0.9, 0.5, 0.06, 0x8a5a32, 1.0, 1.35, 0), box(0.7, 0.08, 0.07, 0xd8302a, 1.0, 1.42, 0), box(0.7, 0.08, 0.07, 0xffffff, 1.0, 1.28, 0)]), MAT()));
    this.g.add(this.sled);
    this.sledObj = s._addInteractable({ kind: 'sled', worldPos: sb.clone(), iconY: 2.0, reach: 2.6, hitRadius: 1.1 });
    s.collidables.push({ x: SLED_AT.x, z: SLED_AT.z, r: 0.8 });
    // The sheep's hats (given in session 1): the six farm sheep the hats are for.
    this.sheep = (s.fauna?.list ?? []).filter((a) => ['sheep', 'sheepPink', 'lamb', 'sheepBrown'].includes(a.kind) && a.home.x > 0).slice(0, HATS);
    this.hats = this.sheep.map((a, k) => {
      const h = buildSheepHat(HAT_COLORS[k]);
      const lamb = a.kind === 'lamb';
      h.position.set(0, lamb ? 0.86 : 1.2, lamb ? 0.38 : 0.58);
      h.scale.setScalar(lamb ? 0.72 : 1);
      h.userData.y0 = h.position.y;
      h.visible = false;
      a.mesh.add(h);
      return h;
    });
    this.hatObjs = this.sheep.map((a, k) => s._addInteractable({ kind: 'sheephat', sheep: k, worldPos: a.mesh.position.clone(), iconY: 1.7, reach: 2.4, hitRadius: 0.9, active: false }));
    for (const o of this.hatObjs) o.iconHolder.visible = false;
    // The snow: falling flakes round the hero, and footprints.
    const N = 700, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 44; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.flakes = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, transparent: true, opacity: 0.9, depthWrite: false }));
    this.flakes.frustumCulled = false;
    this.flakes.visible = false;
    this.flakes.userData.dynamic = true;
    s.scene.add(this.flakes);
    this.prints = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.025, 0.25), new THREE.MeshStandardMaterial({ color: 0xb8c8dc, roughness: 1 }), 160);
    this.prints.frustumCulled = false;
    this.prints.userData.dynamic = true;
    this._d = new THREE.Object3D();
    this._d.position.set(0, -500, 0); this._d.scale.setScalar(0.0001); this._d.updateMatrix();
    for (let i = 0; i < 160; i++) this.prints.setMatrixAt(i, this._d.matrix);
    this.prints.visible = false;
    s.scene.add(this.prints);
    this.printN = 0; this.lastPrint = {}; this.side = { hero: 1, dog: 1 };
    this.snowOn = false; this.snowK = 0; this.whiten = null;
    this.t = 0; this.jackT = -1; this.sneezes = [];
  }
  // The front: open doors show their gift, today's door has a golden frame.
  draw(open, today) {
    const key = `${open.join(',')}|${today}`;
    if (this.drawn === key) return;
    this.drawn = key;
    drawCalendar(this.canvas.getContext('2d'), open, today);
    this.tex.needsUpdate = true;
  }
  // Where a door is, in the calendar group (the jack springs out of it).
  doorLocal(d) {
    const { col, row } = cellOf(d);
    return new THREE.Vector3(-CAL_W / 2 + (col + 0.5) * (CAL_W / COLS), 0.6 + CAL_H - (row + 0.5) * (CAL_H / ROWS), 0.06);
  }
  doorWorld(d) { return this.cal.localToWorld(this.doorLocal(d)); }
  // Boïng: the jack-in-the-box springs out of the door.
  boing(d) {
    const p = this.doorLocal(d);
    this.jack.position.copy(p);
    this.jack.visible = true;
    this.jackT = 0;
    const w = this.doorWorld(d);
    for (const c of ['#ffd34a', '#ffffff', '#e0352b', '#3ab85a']) this.s.particleBurst(w, c, 16);
  }
  // The island in winter: white ground (the village ground and the terraces), no grass blades.
  // `instant`: at once (a saved game); otherwise the ground whitens over three seconds.
  setSnow(on, instant = true) {
    if (on === this.snowOn && !this.whiten) return;
    this.snowOn = on;
    const v = this.s.village, tm = this.s.terrain?.mats;
    this.saved ??= { ground: v?.groundMat?.map, top: tm?.grassTop?.map, side: tm?.grassSide?.map };
    this.snowTex ??= { ground: snowTexture(), top: snowTexture(), side: snowTexture(true) };
    if (this.saved.ground) { this.snowTex.ground.repeat.copy(this.saved.ground.repeat); }
    const apply = (white) => {
      if (v?.groundMat) { v.groundMat.map = white ? this.snowTex.ground : this.saved.ground; v.groundMat.emissive?.setHex(0x000000); v.groundMat.needsUpdate = true; }
      if (tm?.grassTop) { tm.grassTop.map = white ? this.snowTex.top : this.saved.top; tm.grassTop.emissive?.setHex(0x000000); tm.grassTop.needsUpdate = true; }
      if (tm?.grassSide) { tm.grassSide.map = white ? this.snowTex.side : this.saved.side; tm.grassSide.needsUpdate = true; }
      if (v?.grassMesh) v.grassMesh.visible = !white;
      if (v?.flowerMesh) v.flowerMesh.visible = !white;
      if (v?.stemMesh) v.stemMesh.visible = !white;
    };
    this.whiten = null;
    if (!on || instant) { apply(on); this.snowK = on ? 1 : 0; this.flakes.visible = on; this.prints.visible = on; return; }
    // Little by little: the ground glows whiter, then it is snow.
    this.flakes.visible = true; this.prints.visible = true;
    this.whiten = { t: 0, apply };
  }
  update(dt) {
    this.t += dt;
    const s = this.s, p = s.player.position;
    const near = Math.hypot(p.x - CAL.x, p.z - CAL.z) < 70;
    this.cal.visible = near;
    this.sled.visible = Math.hypot(p.x - SLED_AT.x, p.z - SLED_AT.z) < 70;
    // The jack-in-the-box: up with a wobble (boïng), stays, then back in.
    if (this.jackT >= 0) {
      this.jackT += dt;
      const t = this.jackT, J = this.jack.userData;
      const up = t < 0.35 ? smooth(t / 0.35) * 1.25 : t < 4.2 ? 1 + Math.sin((t - 0.35) * 14) * Math.exp(-(t - 0.35) * 2.5) * 0.25 : 1 - smooth((t - 4.2) / 0.5);
      J.spring.scale.y = Math.max(0.01, up * 0.8);
      J.head.position.set(0, up * 0.8 + 0.25, 0.15);
      J.head.rotation.z = Math.sin(t * 9) * 0.25 * Math.exp(-t);
      this.jack.position.z = this.doorLocal(1).z + 0.12;
      if (t > 4.7) { this.jackT = -1; this.jack.visible = false; }
    }
    // The ground whitens (the first snow).
    if (this.whiten) {
      const w = this.whiten, tm = s.terrain?.mats, v = s.village;
      w.t += dt;
      const k = Math.min(1, w.t / 3);
      for (const m of [v?.groundMat, tm?.grassTop]) m?.emissive?.setRGB(0.75 * k, 0.78 * k, 0.82 * k);
      this.snowK = k;
      if (k >= 1) { w.apply(true); this.whiten = null; }
    }
    const world = !!s.worlds?.current;
    // Snowflakes fall round the hero (on the island only).
    if (this.flakes.visible && !world) {
      this.flakes.position.set(p.x, p.y - 2, p.z);
      if (dt > 0) {
        const a = this.flakes.geometry.attributes.position, arr = a.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] -= dt * (1.1 + (i % 7) * 0.08);
          arr[i] += Math.sin(this.t * 0.8 + i) * dt * 0.3;
          if (arr[i + 1] < 0) { arr[i + 1] += 18; arr[i] = (Math.random() - 0.5) * 44; arr[i + 2] = (Math.random() - 0.5) * 44; }
        }
        a.needsUpdate = true;
      }
    }
    // Footprints in the snow: the hero's, and the dog's.
    if (this.snowOn && !world && dt > 0) {
      if (s.onGround && Math.abs(p.y - s.groundAt(p.x, p.z)) < 0.1 && !s.activeHouse) this._print('hero', p, s.player.rotation.y, 0.12);
      const dog = s.pet?.tamed ? s.pet.mesh : null;
      if (dog?.visible) this._print('dog', dog.position, dog.rotation.y, 0.08, 0.6);
    }
    // The sheep's hats: the sheep waiting for a hat stand still and shiver; their spots follow them.
    this.sheep.forEach((a, k) => {
      const o = this.hatObjs[k], m = a.mesh;
      o.worldPos.copy(m.position);
      o.hit.position.set(m.position.x, m.position.y + o.iconY - 0.35, m.position.z);
      o.iconHolder.position.set(m.position.x, m.position.y + o.iconY, m.position.z);
    });
    // A sneeze: the hat flies up, spins, and lands back on the head.
    this.sneezes = this.sneezes.filter((sn) => {
      sn.t += dt;
      const h = this.hats[sn.k], k = Math.min(1, sn.t / 1.1);
      h.position.y = h.userData.y0 + Math.sin(k * Math.PI) * 1.6;
      h.rotation.y = k * Math.PI * 4;
      if (k >= 1) { h.position.y = h.userData.y0; h.rotation.y = 0; return false; }
      return true;
    });
  }
  _print(who, p, ry, off, step = 0.62) {
    const lp = this.lastPrint[who];
    if (lp && Math.hypot(p.x - lp.x, p.z - lp.z) < step) return;
    const side = this.side[who] = -this.side[who], d = this._d;
    d.position.set(p.x + Math.cos(ry) * off * side, this.s.groundAt(p.x, p.z) + 0.015, p.z - Math.sin(ry) * off * side);
    d.rotation.set(0, ry, 0); d.scale.setScalar(who === 'dog' ? 0.6 : 1); d.updateMatrix();
    this.prints.setMatrixAt(this.printN++ % 160, d.matrix);
    this.prints.instanceMatrix.needsUpdate = true;
    this.lastPrint[who] = { x: p.x, z: p.z };
  }
  // Which sheep wait for their hat (they stay still and shiver) and which wear one.
  setHats(given, waiting) {
    this.sheep.forEach((a, k) => {
      this.hats[k].visible = !!given[k];
      const wait = waiting && !given[k];
      a.still = wait; a.shiver = wait;
      const o = this.hatObjs[k];
      o.active = wait;
      o.iconHolder.visible = wait;
      if (o.labelEl) o.labelEl.style.display = wait ? '' : 'none';
    });
  }
  sneeze(k) {
    const a = this.sheep[k];
    this.sneezes.push({ k, t: 0 });
    if (a) a.bounceT = 0.7;
  }
  nextSheep(given, from) {
    let best = null, bd = 1e9;
    this.sheep.forEach((a, k) => { if (given[k]) return; const d = Math.hypot(a.mesh.position.x - from.x, a.mesh.position.z - from.z); if (d < bd) { bd = d; best = a; } });
    return best ? { x: best.mesh.position.x, z: best.mesh.position.z } : null;
  }
}

// ===== The letter sled (a world of its own) =====
// The slope: gentle curves going down (towards -z), then the flat run-out into the big snowdrift.
function centre(s) {
  const k = Math.min(s, TRACK_L);
  const x = 7 * Math.sin(k * 0.021) + 4 * Math.sin(k * 0.047 + 0.6) - 2.2;
  const y = s <= TRACK_L ? 95 - s * 0.285 - Math.sin(s * 0.03) * 1.2 : 95 - TRACK_L * 0.285 - Math.sin(TRACK_L * 0.03) * 1.2;
  return new THREE.Vector3(x, y, -s);
}
const BUMPS = [70, 150, 235]; // little jumps on the way down ("Hop !")

// A canvas with the ice letters (atlas): every letter on a white-blue ice square.
const ATLAS_CH = 'abcdefghijklmnopqrstuvwxyzéèêëàâùûîïôç'.split('');
let atlasTex = null;
function letterAtlas() {
  if (atlasTex) return atlasTex;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const n = 8, sz = 64;
  ATLAS_CH.forEach((ch, i) => {
    const x = (i % n) * sz, y = Math.floor(i / n) * sz;
    g.fillStyle = '#e8f6ff'; g.fillRect(x, y, sz, sz);
    g.fillStyle = '#bfe4ff'; g.fillRect(x, y, sz, 5); g.fillRect(x, y + sz - 5, sz, 5); g.fillRect(x, y, 5, sz); g.fillRect(x + sz - 5, y, 5, sz);
    g.fillStyle = '#1a3a8a'; g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, x + sz / 2, y + sz / 2 + 3);
  });
  // A plain ice cell for the sides of the blocks.
  g.fillStyle = '#d6efff'; g.fillRect(7 * sz, 7 * sz, sz, sz);
  atlasTex = new THREE.CanvasTexture(c);
  atlasTex.colorSpace = THREE.SRGBColorSpace;
  atlasTex.anisotropy = 4;
  return atlasTex;
}
// One ice block with a letter on its front and back (UVs into the atlas).
function letterBlock(ch, x, y, z, sz = 1.25) {
  const i = Math.max(0, ATLAS_CH.indexOf(ch)), n = 8, u0 = (i % n) / n, v0 = 1 - (Math.floor(i / n) + 1) / n, du = 1 / n;
  const g = new THREE.BoxGeometry(sz, sz, sz * 0.6).toNonIndexed();
  const uv = g.attributes.uv;
  // Faces in order +x, -x, +y, -y, +z, -z (6 vertices each): letters on ±z, plain ice elsewhere.
  for (let f = 0; f < 6; f++) for (let v = 0; v < 6; v++) {
    const idx = f * 6 + v, u = uv.getX(idx), w = uv.getY(idx);
    if (f === 4 || f === 5) uv.setXY(idx, u0 + (f === 5 ? 1 - u : u) * du, v0 + w * du);
    else uv.setXY(idx, 7 / n + 0.02 + u * du * 0.9, 0.02 + w * du * 0.9);
  }
  g.translate(x, y, z);
  return g;
}

export class SledWorld {
  constructor(scene3D, { state } = {}) {
    this.s = scene3D;
    this.id = 'sled';
    this.state = state;
    this.root = new THREE.Group();
    this.lights = [];
    this.objs = [];
    this.t = 0;
    this.ride = null;
    this.env = { bg: 0x9fc8ee, fog: 0xc4dcf2, near: 90, far: 280, ambient: 0.5, ambientColor: 0xeef4ff, hemi: 0.5, hemiSky: 0xffffff, hemiGround: 0x8aa0bc, sun: 1.0, sunColor: 0xfff2e0 };
  }
  _w(v) { return v.clone().add(SLED_ORIGIN); }
  groundAt(x, z) { const s = Math.max(0, Math.min(TRACK_L + RUNOUT, -(z - SLED_ORIGIN.z))); return centre(s).y + SLED_ORIGIN.y; }
  blocked() { return true; } // (one never walks here: the sled carries the hero)
  get riding() { return !!this.ride; }
  get fast() { return window.__se?.sledFast ?? 1; }

  build() {
    // (All this snow is very bright: a higher bloom threshold, or the bloom washes the view out.)
    if (this.s.bloomPass) { this.bloom0 = this.s.bloomPass.threshold; this.s.bloomPass.threshold = 0.99; }
    const pts = [];
    for (let s = 0; s <= TRACK_L + RUNOUT; s += 2) pts.push(this._w(centre(s)));
    this.path = samplePath(pts);
    this._track();
    this._ground();
    this._trees();
    this._props();
    this.sledMesh = buildSled();
    this.sledG = new THREE.Group();
    this.sledG.add(this.sledMesh);
    this.root.add(this.sledG);
    this.gates = [];
    this.gateMat = new THREE.MeshStandardMaterial({ map: letterAtlas(), roughness: 0.35, metalness: 0.05 });
    this.puffs = [];
  }
  _static(m) { m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); return m; }
  // Where the track is at distance s (lateral offset `lat`, height above the snow `h`).
  at(s, lat = 0, h = 0) {
    const p = posAt(this.path, s), d = dirAt(this.path, s), side = new THREE.Vector3(-d.z, 0, d.x).normalize();
    return p.addScaledVector(side, lat).add(new THREE.Vector3(0, h, 0));
  }
  // The track: a white ribbon with raised banks, blue lane marks, sampled every 2 m. One mesh.
  _track() {
    const pos = [], col = [], c = new THREE.Color();
    const prof = [[-5.4, 0.9, 0xd8e4f2], [-4.4, 0.2, 0xe6eef8], [-3.6, 0, 0xf2f6fb], [-LANE, 0, 0xc4d8ee], [-1.2, 0, 0xf2f6fb], [0, 0, 0xc4d8ee], [1.2, 0, 0xf2f6fb], [LANE, 0, 0xc4d8ee], [3.6, 0, 0xf2f6fb], [4.4, 0.2, 0xe6eef8], [5.4, 0.9, 0xd8e4f2]];
    const rows = [];
    for (let s = 0; s <= TRACK_L + RUNOUT; s += 2) rows.push(prof.map(([l, h]) => this.at(s, l, h + 0.02)));
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < prof.length - 1; i++) {
      const a = rows[r][i], b = rows[r][i + 1], d = rows[r + 1][i + 1], e = rows[r + 1][i];
      for (const v of [a, e, b, b, e, d]) pos.push(v.x, v.y, v.z);
      const shade = ((r >> 2) % 2 ? 0.985 : 1);
      for (const k of [i, i, i + 1, i + 1, i, i + 1]) { c.setHex(prof[k][2]).multiplyScalar(shade); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    this._static(new THREE.Mesh(g, MAT({ roughness: 0.6 })));
  }
  // The snowy mountainside on both sides of the track (bumpy, lower than the banks), one mesh.
  _ground() {
    const pos = [], col = [], c = new THREE.Color(), L = [-80, -50, -30, -18, -10, -5.6, 5.6, 10, 18, 30, 50, 80];
    const rows = [];
    for (let s = -40; s <= TRACK_L + RUNOUT + 60; s += 6) {
      const ss = Math.max(0, Math.min(TRACK_L + RUNOUT, s));
      rows.push(L.map((l) => { const p = this.at(ss, l, 0.4 - Math.abs(l) * 0.02 + Math.sin(s * 0.2 + l) * 0.5 * (Math.abs(l) > 6 ? 1 : 0)); p.z -= (s - ss); if (s > TRACK_L + RUNOUT) p.y += (s - TRACK_L - RUNOUT) * 0.35; if (s < -12) p.y += (-s - 12) * 0.5; return p; }));
    }
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < L.length - 1; i++) {
      if (i === 5 && -40 + 6 * r >= -2) continue; // (the track is there)
      const a = rows[r][i], b = rows[r][i + 1], d = rows[r + 1][i + 1], e = rows[r + 1][i];
      for (const v of [a, e, b, b, e, d]) pos.push(v.x, v.y, v.z);
      for (let k = 0; k < 6; k++) { c.setHex((r + i) % 3 ? 0xe8eef6 : 0xd6e2f0); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    this._static(new THREE.Mesh(g, MAT({ roughness: 0.9, flatShading: true })));
  }
  // Fir trees with snow on their branches, along both sides. One mesh.
  _trees() {
    const geos = [];
    let seed = 12;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let s = 6; s < TRACK_L + RUNOUT + 30; s += 7) for (const sd of [-1, 1]) {
      if (r() < 0.25) continue;
      const lat = sd * (7.5 + r() * 18), ss = Math.min(s, TRACK_L + RUNOUT), p = this.at(ss, lat, 0.3), h = 2.6 + r() * 2.4;
      p.z -= s - ss;
      geos.push(box(0.3, 0.8, 0.3, 0x5a3a20, p.x, p.y + 0.4, p.z));
      for (let k = 0; k < 3; k++) {
        const y = p.y + 0.7 + k * h * 0.28, rr = (1.3 - k * 0.32) * (h / 4);
        geos.push(cone(rr, h * 0.42, 0x2f6a3a, p.x, y + h * 0.21, p.z));
        geos.push(cone(rr * 0.75, h * 0.16, 0xffffff, p.x, y + h * 0.36, p.z));
      }
    }
    this._static(new THREE.Mesh(merge(geos), MAT({ roughness: 0.85, flatShading: true })));
  }
  // The start hut and arch, the finish arch, the big snowdrift, the ski lift poles. One mesh.
  _props() {
    const g = [], R = 0xd8302a, W = 0xffffff, WD = 0x7a4a26;
    const arch = (s, cA, cB) => {
      const a = this.at(s, -5.2), b = this.at(s, 5.2);
      g.push(box(0.35, 4.2, 0.35, cA, a.x, a.y + 2.1, a.z), box(0.35, 4.2, 0.35, cA, b.x, b.y + 2.1, b.z));
      for (let i = 0; i < 10; i++) { const p = a.clone().lerp(b, (i + 0.5) / 10); g.push(box(1.05, 0.6, 0.25, i % 2 ? cA : cB, p.x, Math.max(a.y, b.y) + 4.1, p.z)); }
    };
    arch(3, R, W);
    arch(TRACK_L, 0x2a2a2a, W);
    const hut = this.at(0, -8.5); hut.z += 5;
    g.push(box(4, 2.6, 3.4, WD, hut.x, hut.y + 1.3, hut.z), box(4.6, 0.3, 4.2, 0x8a2a20, hut.x, hut.y + 2.9, hut.z, 0, 0, 0.0), box(4.7, 0.25, 4.3, W, hut.x, hut.y + 3.15, hut.z), box(0.9, 1.6, 0.1, 0x4a2c16, hut.x + 1.0, hut.y + 0.8, hut.z + 1.72), box(0.8, 0.6, 0.1, 0xffe08a, hut.x - 0.9, hut.y + 1.5, hut.z + 1.72));
    // The big snowdrift at the bottom (the crash, pouf!).
    const end = this.at(TRACK_L + RUNOUT - 2);
    for (const [dx, dy, dz, w] of [[0, 0.8, 0, 6], [-2, 0.5, 1, 3.6], [2.2, 0.6, 0.6, 3.8], [0, 1.6, -0.6, 4], [0, 2.2, -1.2, 2.6]]) g.push(box(w, w * 0.45, w * 0.8, 0xf8fbff, end.x + dx, end.y + dy, end.z + dz));
    // The ski lift: poles and a cable along the left side.
    for (let s = 0; s <= TRACK_L; s += 30) { const p = this.at(s, -9.5); g.push(box(0.25, 6, 0.25, 0x8a909a, p.x, p.y + 3, p.z), box(1.4, 0.18, 0.18, 0x8a909a, p.x, p.y + 6, p.z)); }
    for (let s = 0; s < TRACK_L; s += 30) { const a = this.at(s, -9.5, 5.9), b = this.at(Math.min(TRACK_L, s + 30), -9.5, 5.9), m = a.clone().lerp(b, 0.5); g.push(box(0.05, 0.05, a.distanceTo(b), 0x333333, m.x, m.y, m.z, Math.asin((a.y - b.y) / a.distanceTo(b)))); }
    // Flags along the track (red and blue).
    for (let s = 20; s < TRACK_L; s += 25) for (const sd of [-1, 1]) { const p = this.at(s, sd * 5.6, 0.5); g.push(box(0.06, 1.4, 0.06, 0x333333, p.x, p.y + 0.7, p.z), box(0.5, 0.35, 0.04, sd < 0 ? R : 0x2a5fb8, p.x + 0.25 * sd, p.y + 1.2, p.z)); }
    this._static(new THREE.Mesh(merge(g), MAT({ roughness: 0.8 })));
  }

  // ===== The descents =====
  spawn() {
    const s = this.s;
    s.interiorFactor = 0; s.activeHouse = null;
    this.fov0 = s.camera.fov;
    this.ride = { stage: 'top', s: 0, lat: 0, lane: 0, v: 0, run: 0, seq: [], need: 0, said: {}, steerT: 0 };
    this._pose();
    this.snapCamera();
  }
  // A descent: the letters to catch (the word's letters, at least 4 to catch for a very short word).
  start(run, word) {
    const r = this.ride;
    const letters = [...word.toLowerCase()].filter((ch) => ATLAS_CH.includes(ch));
    let seq = letters.length ? letters : ['a'];
    while (seq.length < 4) seq = seq.concat(letters.length ? letters : ['a']);
    Object.assign(r, { stage: 'count', ct: 3, n: 3, s: 0, lat: 0, lane: 0, v: 0, run, seq, word, need: 0, caught: [], said: {}, bump: 0, crash: 0 });
    this._gates();
    this._pose();
    this.onCount?.(3);
  }
  _gates() {
    for (const gt of this.gates) { this.root.remove(gt.mesh); gt.mesh.geometry.dispose(); }
    const r = this.ride, v = SPEEDS[r.run] ?? SPEEDS[0];
    const space = Math.max(15, v * 1.8);
    this.gates = [];
    for (let s = 34; s < TRACK_L - 12; s += space) this.gates.push({ s, opts: null, mesh: null, done: false });
    this._fillGates(0);
  }
  // Each gate offers the letter still needed (in a random lane) and other letters (2 choices on the
  // first descent, 3 after). Gates once all the letters are caught stay empty.
  _fillGates(from) {
    const r = this.ride, nOpt = r.run === 0 ? 2 : 3;
    let need = r.need;
    for (let i = from; i < this.gates.length; i++) {
      const gt = this.gates[i];
      if (gt.done) continue;
      if (gt.mesh) { this.root.remove(gt.mesh); gt.mesh.geometry.dispose(); gt.mesh = null; }
      if (need >= r.seq.length) { gt.opts = null; continue; }
      const ch = r.seq[need], base = (x) => x.normalize('NFD')[0];
      const pool = 'abcdefghijlmnoprstuv'.split('').filter((x) => base(x) !== base(ch) && !r.seq.slice(need, need + 2).includes(x));
      const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5).slice(0, nOpt);
      const right = lanes[Math.floor(Math.random() * lanes.length)];
      gt.opts = lanes.map((l) => ({ lane: l, ch: l === right ? ch : pool.splice(Math.floor(Math.random() * pool.length), 1)[0], ok: l === right }));
      const geos = gt.opts.map((o) => { const p = this.at(gt.s, o.lane * LANE, 1.25); return letterBlock(o.ch, p.x, p.y, p.z); });
      const m = new THREE.Mesh(merge(geos), this.gateMat);
      const d = dirAt(this.path, gt.s);
      m.userData.face = Math.atan2(d.x, d.z);
      this.root.add(m);
      gt.mesh = m;
      need++;
    }
  }
  _pose() {
    const r = this.ride, s = this.s;
    const p = this.at(r.s, r.lat, 0.05), d = dirAt(this.path, r.s);
    let lift = 0;
    for (const b of BUMPS) if (r.s > b && r.s < b + 9) lift = Math.sin(((r.s - b) / 9) * Math.PI) * 1.6;
    p.y += lift;
    this.sledG.position.copy(p);
    this.sledG.rotation.set(0, 0, 0); this.sledG.rotation.order = 'YXZ';
    this.sledG.rotation.y = Math.atan2(d.x, d.z);
    this.sledG.rotation.x = -Math.asin(Math.max(-1, Math.min(1, d.y))) - (lift > 0 ? 0.15 : 0);
    this.sledG.rotation.z = -(r.lat - (r.latPrev ?? r.lat)) * 2;
    r.latPrev = r.lat;
    const pl = s.player;
    pl.position.set(p.x - d.x * 0.3, p.y + 0.32, p.z - d.z * 0.3);
    pl.rotation.set(0, Math.atan2(d.x, d.z), 0);
    pl.userData.isMoving = false;
    pl.userData.armsUp = r.stage === 'go' && (r.v > 9.5 || lift > 0.4);
    if (r.crash > 0) pl.position.y -= Math.min(1, r.crash * 2) * 1.3; // (in the snowdrift)
    s.playerVY = 0; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime;
    this.pose = { p, d };
  }
  // Steering: one lane left or right (the joystick, the arrows or the ◀ ▶ buttons).
  steer(dir) {
    const r = this.ride;
    if (!r || r.stage !== 'go') return;
    r.lane = Math.max(-1, Math.min(1, r.lane + dir));
  }
  rideStep(dt) {
    const r = this.ride, s = this.s;
    if (!r) return;
    s.autoWalk = null;
    if (dt <= 0) { this._pose(); return; }
    if (r.stage === 'count') {
      r.ct -= dt * this.fast;
      const n = Math.ceil(r.ct);
      if (n < r.n && n >= 1) { r.n = n; this.onCount?.(n); }
      if (r.ct <= 0) { r.stage = 'go'; this.onGo?.(); }
    } else if (r.stage === 'go' || r.stage === 'runout') {
      // Input: the joystick or the keys (one lane per push), or the auto-pilot of the tests.
      const jx = s.joystick?.active ? s.joystick.x : (s.keys?.arrowleft || s.keys?.a ? -1 : s.keys?.arrowright || s.keys?.d ? 1 : 0);
      r.steerT -= dt;
      if (Math.abs(jx) > 0.45 && r.steerT <= 0) { this.steer(Math.sign(jx)); r.steerT = 0.38; }
      if (Math.abs(jx) <= 0.45) r.steerT = 0;
      if (this.auto && r.stage === 'go') { const gt = this.gates.find((g) => !g.done && g.opts && g.s > r.s - 0.5); const ok = gt?.opts.find((o) => o.ok); if (ok) r.lane = ok.lane; }
      r.lat += (r.lane * LANE - r.lat) * Math.min(1, dt * 7);
      const vmax = (SPEEDS[r.run] ?? SPEEDS[0]) * this.fast;
      if (r.stage === 'go') r.v = Math.min(vmax, r.v + dt * 6 * this.fast);
      else r.v = Math.max(2.2, r.v - dt * 4 * this.fast);
      const s0 = r.s;
      r.s += r.v * dt;
      for (const b of BUMPS) if (s0 < b && r.s >= b) this.onBump?.();
      // A gate: the lane under the sled decides.
      for (let i = 0; i < this.gates.length; i++) {
        const gt = this.gates[i];
        if (gt.done || s0 >= gt.s || r.s < gt.s) continue;
        gt.done = true;
        if (!gt.opts) continue;
        const lane = Math.round(r.lat / LANE), o = gt.opts.find((x) => x.lane === lane);
        if (o?.ok) { r.caught.push(o.ch); r.need++; this._flyLetter(gt, o); this.onLetter?.(o.ch, r.need, r.seq.length); }
        else {
          if (o) { this._poufLetter(gt, o); this.onOops?.(o.ch); }
          if (gt.mesh) gt.mesh.visible = false;
          this._fillGates(i + 1);
        }
        if (o?.ok && gt.mesh) gt.mesh.visible = false;
      }
      // The finish arch: the missing letters come by themselves; then the run-out… into the snowdrift.
      if (r.stage === 'go' && r.s >= TRACK_L) {
        r.stage = 'runout';
        const missing = r.seq.length - r.need;
        r.need = r.seq.length;
        this.onFinish?.(missing);
      }
      if (r.stage === 'runout' && r.s >= TRACK_L + RUNOUT - 5) { r.s = TRACK_L + RUNOUT - 5; r.v = 0; r.stage = 'crash'; r.crash = 0.01; this.onCrash?.(); }
    } else if (r.stage === 'crash') {
      r.crash += dt;
      if (r.crash > 2.2 && !r.said.end) { r.said.end = true; r.stage = 'end'; this.onEnd?.(); }
    }
    this._pose();
  }
  // Back to the top (the ski lift), ready for the next descent.
  toTop() {
    const r = this.ride;
    for (const gt of this.gates) { this.root.remove(gt.mesh); gt.mesh?.geometry.dispose(); }
    this.gates = [];
    Object.assign(r, { stage: 'top', s: 0, lat: 0, lane: 0, v: 0, crash: 0, latPrev: 0 });
    this._pose();
    this.snapCamera();
  }
  _flyLetter(gt, o) { const p = this.at(gt.s, o.lane * LANE, 1.25); this.puffs.push({ t: 0, p, ok: true }); this.s.particleBurst(p, '#ffe36a', 14); }
  _poufLetter(gt, o) { const p = this.at(gt.s, o.lane * LANE, 1.25); this.s.particleBurst(p, '#ffffff', 26); }
  seatDog(pet, t) {
    const m = pet.mesh, r = this.ride, P = m.userData.parts;
    const d = this.pose?.d ?? new THREE.Vector3(0, 0, -1), p = this.pose?.p ?? this.sledG.position;
    // (at the front of the sled, ears in the wind; in the snowdrift, he pops his head out after a moment)
    m.position.set(p.x + d.x * 0.55, p.y + 0.36 - (r?.crash > 0 ? Math.min(1, r.crash * 2) * 0.9 - (r.crash > 1.2 ? Math.min(0.9, (r.crash - 1.2) * 2) : 0) : 0), p.z + d.z * 0.55);
    m.rotation.set(0, Math.atan2(d.x, d.z), 0);
    if (P) { P.head.rotation.z = Math.sin(t * ((r?.v ?? 0) > 9 ? 28 : 14)) * 0.15; P.tail.rotation.y = Math.sin(t * 18) * 0.7; }
    pet.obj.worldPos.copy(m.position);
  }
  _camGoal(out, look) {
    const r = this.ride, { p, d } = this.pose;
    const h = new THREE.Vector3(d.x, 0, d.z).normalize();
    if (r.stage === 'crash' || r.stage === 'end') {
      const side = new THREE.Vector3(-h.z, 0, h.x);
      out.copy(p).addScaledVector(side, 6).addScaledVector(h, -3).add(new THREE.Vector3(0, 2.6, 0));
      look.copy(p).add(new THREE.Vector3(0, 0.6, 0));
      return 'crash';
    }
    if (r.stage === 'top' || r.stage === 'count') {
      out.copy(p).addScaledVector(h, -7).add(new THREE.Vector3(2.4, 3.4, 0));
      look.copy(p).addScaledVector(h, 5).add(new THREE.Vector3(0, -0.2, 0));
      return 'top';
    }
    out.copy(this.at(Math.max(0, r.s - 6.5), r.lat * 0.6, 3.0));
    look.copy(p).addScaledVector(h, 7).add(new THREE.Vector3(0, 0.4, 0));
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
    if (shot !== this._shot) { this._shot = shot; cam.position.copy(goal); this._look.copy(look); }
    else { const k = 1 - Math.pow(0.002, dt); cam.position.lerp(goal, k); this._look.lerp(look, Math.min(1, k * 1.6)); }
    cam.lookAt(this._look);
    // Speed: the view widens a little.
    if (this.fov0) {
      const f = this.fov0 + Math.min(10, (this.ride.v ?? 0) * 0.6);
      if (Math.abs(cam.fov - f) > 0.05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
    }
    this.s.camTarget.copy(this.sledG.position);
    return true;
  }
  update(dt) {
    this.t += dt;
    for (const gt of this.gates) if (gt.mesh?.visible) gt.mesh.position.y = Math.sin(this.t * 2.2 + gt.s) * 0.12;
    // Snow spray behind the sled when it goes fast.
    if (this.ride?.stage === 'go' && this.ride.v > 6 && dt > 0 && Math.random() < 0.3) this.s.particleBurst(this.sledG.position.clone().add(new THREE.Vector3(0, 0.2, 0)), '#ffffff', 4);
  }
  dispose() {
    if (this.s.bloomPass && this.bloom0 !== undefined) this.s.bloomPass.threshold = this.bloom0;
    for (const o of this.objs) this.s.removeInteractable?.(o);
    this.objs = [];
    this.ride = null;
    this.s.player.userData.armsUp = false;
    if (this.fov0) { this.s.camera.fov = this.fov0; this.s.camera.updateProjectionMatrix(); }
    for (const gt of this.gates) gt.mesh?.geometry.dispose();
    this.gateMat?.dispose();
    disposeTree(this.root);
  }
}
