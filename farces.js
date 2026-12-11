// Journée des farces et grand rallye (J24, v1.42.0). On the village square, next to Alaric, his prank box.
// The wow: the first touch, BOÏNG! the lid flies open and Alaric's head pops out on a spring… wearing a zombie
// mask: "Grrraaah! I am a zombie!". Then the mask falls off: "Ha ha ha! It's me, Alaric! I got you!" — and ten
// Cocottes shoot out of the box and land all over the village. Only one is the real one: the nine others are
// cardboard. Session 1 (prank day, 24 h): the sheep wear glasses, Fer dances, at night the zombies have clown
// noses; a word for each cardboard Cocotte, and each one plays its own trick (pouet, a spring, a whoopee cushion,
// a quack, a sneeze). Session 2: the great rally of the Empire: the start-and-finish arch goes up over the box,
// "3, 2, 1, go!", eight flags in the places of weeks 1 to 3 (the tree, the mailbox, the garden, the cats' basket,
// the power stone, the quest board, the candy box, the rocket), a word at each flag for a stamp; one flag plays
// a trick and hops away (the gag); a last word at the finish, fireworks, the diploma and the gold medal.
// Merged vertex-coloured meshes; the nine cardboard Cocottes are one instanced mesh.
import * as THREE from 'three';
import { model } from './fauna.js';

export const BOX = { x: 0.2, z: 5.2 }; // on the village square, next to Alaric (the mage at x 3, z 2)
const FACE = 0.7; // the camera looks from the south-east
// Where the ten Cocottes land (index REAL is where the real Cocotte hides: by the cats' basket).
export const SPOTS = [
  { x: -3.5, z: -0.3 }, { x: 6.75, z: 4.25 }, { x: -12, z: 0 }, { x: -2.5, z: 20.5 }, { x: 12.5, z: 22.2 },
  { x: -11, z: 16 }, { x: -13, z: 22.5 }, { x: -5, z: 27 }, { x: 17.5, z: 3.75 }, { x: -4.5, z: -10 },
];
export const REAL = 4;
export const FAKES = SPOTS.map((p, i) => i).filter((i) => i !== REAL); // the nine cardboard ones
export const HEN_AT = SPOTS[REAL];
export const GAGS = ['flat', 'spring', 'fart', 'quack', 'sneeze']; // the trick of the 1st, 2nd… cardboard Cocotte
// The rally: eight flags in the places of weeks 1 to 3.
export const FLAGS = [
  { id: 'tree', x: 9.75, z: -2, c: 0x2a9a4a },
  { id: 'mail', x: -0.45, z: 18.6, c: 0x2a5fb8 },
  { id: 'garden', x: 0.25, z: 26, c: 0xf28a2a },
  { id: 'cats', x: 10.5, z: 17.5, c: 0xe8508a },
  { id: 'stone', x: 1, z: 29.5, c: 0x8a4ae0 },
  { id: 'board', x: -7, z: 15.35, c: 0x8a5a32 },
  { id: 'candy', x: -11.5, z: 20.3, c: 0xff6ab4 },
  { id: 'rocket', x: 15, z: 1.8, c: 0xd8302a },
];
export const HOP = 3; // the flag that plays a trick: it hops away the first time (by the cats' basket)
export const HOP_TO = { x: 9.55, z: 20.2 };
export const PRANK_HOURS = 24;

export const FX = {
  fr: {
    name: 'Journée des farces et grand rallye', box: 'La boîte à farces', fake: 'Cocotte ?', start: 'Départ du rallye',
    boxSay: 'La boîte à farces d’Alaric ! Touche-la… si tu oses !',
    zombie: 'Grrraaah ! Je suis un zombie ! Grrraaah !',
    laugh: 'Ha ha ha ! Mais non, c’est moi, Alaric ! Je t’ai bien eu ! Aujourd’hui, c’est la journée des farces !',
    mission: 'Oh ! Dix Cocottes partout dans le village ! Une seule est la vraie… les autres sont en carton ! Touche-les pour les démasquer.',
    pranks: 'Et regarde bien : les moutons portent des lunettes, Fer danse, et cette nuit, les zombies auront un nez de clown !',
    fakeSay: 'Une Cocotte… un peu bizarre. Touche-la !',
    fakeTitle: '🐔 Vraie ou en carton ?', fakeInstr: 'Épelle le mot, et regarde bien cette Cocotte…', fakeLead: 'Pour démasquer la Cocotte :',
    gags: {
      flat: 'Pouet ! C’est une Cocotte en carton ! Elle tombe à plat.',
      spring: 'Boïng ! Il y avait un ressort dessous ! La Cocotte en carton saute très haut… et retombe à plat !',
      fart: 'Prouuut ! Un coussin péteur était caché dessous ! Hi hi hi !',
      quack: 'Coin-coin ! Cette Cocotte en carton fait coin-coin, comme un canard !',
      sneeze: 'Atchoum ! La Cocotte en carton éternue… et s’envole comme une feuille !',
    },
    more: (k) => `Encore ${k} Cocotte${k > 1 ? 's' : ''} en carton à démasquer ! Suis la flèche.`,
    realLeft: 'Mais où est la vraie Cocotte ? Elle, elle bouge la tête ! Suis la flèche…',
    realHen: 'C’était la vraie Cocotte ! Elle, elle ne fait jamais de farce !',
    done1: 'Bravo ! Tu as démasqué toutes les Cocottes en carton ! Reviens bientôt : le grand rallye de l’Empire t’attend !',
    soon1: 'Le grand rallye de l’Empire commence à ton prochain retour ! Reviens bientôt.',
    ferDance: 'BIP BIP ! FER DANSE ! C’EST LA JOURNÉE DES FARCES ! BIP !',
    sheepSay: 'Bêê ! Regarde : les moutons portent des lunettes ! Ils se trouvent très beaux.',
    clownSay: 'Un zombie avec un nez de clown ! Pouet pouet !',
    partTwo: 'Tadaaa ! L’arche du grand rallye est installée sur la place ! Touche la boîte à farces pour le départ !',
    rallySay: 'Le grand rallye de l’Empire ! Touche la boîte à farces pour le départ.',
    go: 'Le grand rallye de l’Empire ! Huit balises sont cachées dans le village. À chaque balise, un mot et un tampon. Trois… deux… un… Partez !',
    flagSay: (name) => `La balise ${name} ! Touche-la pour avoir le tampon.`,
    flagTitle: (k, n) => `🚩 Balise ${k} sur ${n}`, flagInstr: 'Épelle le mot pour avoir le tampon !', flagLead: 'Pour le tampon de la balise :',
    places: { tree: 'du sapin', mail: 'de la boîte aux lettres', garden: 'du potager', cats: 'des chats', stone: 'de la pierre des pouvoirs', board: 'du tableau des quêtes', candy: 'des bonbons', rocket: 'de la fusée' },
    stamp: (place, k, n) => `Tchac ! Le tampon ${place} ! ${k} balise${k > 1 ? 's' : ''} sur ${n} !`,
    hop: 'Hi hi ! Cette balise fait une farce : elle saute plus loin ! Hop, hop, hop ! Rattrape-la !',
    flagsMore: (k) => `Encore ${k} balise${k > 1 ? 's' : ''} ! Suis la flèche.`,
    allFlags: 'Tu as les huit tampons ! Vite, file à l’arrivée, sous l’arche !',
    finalTitle: '🏁 L’arrivée !', finalInstr: 'Le dernier mot du rallye !', finalLead: 'Pour franchir l’arrivée :',
    finished: 'Tu as franchi l’arrivée ! Tadaaa !',
    diploma: (who) => `Bravo${who ? ` ${who}` : ''} ! Tu as gagné le diplôme du grand rallye de l’Empire, et la médaille d’or !`,
    diplomaTitle: 'Diplôme du grand rallye de l’Empire',
    diplomaText: (who) => `${who || 'Notre champion'} a trouvé les huit balises et franchi l’arrivée.`,
    diplomaOk: 'Super !',
    done2: 'Bravo ! Ta médaille d’or brille, et ton diplôme est accroché sous l’arche. Tu es le champion du rallye !',
    champSay: 'Tu es le champion du rallye ! Ton diplôme est accroché sous l’arche.',
    notYet: 'touche la boîte à farces d’Alaric, sur la place du village.',
    lines1: (k, n) => `🐔 Cocottes en carton démasquées : ${k}/${n}`,
    lines2: (k, n, dip) => `🚩 Balises du rallye : ${k}/${n}${dip ? ' · 📜 Diplôme ✓' : ''}`,
    prankLine: '🤡 Journée des farces : les moutons ont des lunettes, Fer danse, et la nuit, les zombies ont un nez de clown !',
    medal: '🥇 Tu portes la médaille d’or du rallye',
  },
  en: {
    name: 'Prank day and the great rally', box: 'The prank box', fake: 'Cocotte?', start: 'Rally start',
    boxSay: 'Alaric’s prank box! Touch it… if you dare!',
    zombie: 'Grrraaah! I am a zombie! Grrraaah!',
    laugh: 'Ha ha ha! No, it’s me, Alaric! I got you! Today is prank day!',
    mission: 'Oh! Ten Cocottes all over the village! Only one is the real one… the others are made of cardboard! Touch them to find out.',
    pranks: 'And look closely: the sheep are wearing glasses, Iron is dancing, and tonight, the zombies will have clown noses!',
    fakeSay: 'A Cocotte… a little strange. Touch it!',
    fakeTitle: '🐔 Real or cardboard?', fakeInstr: 'Spell the word, and look closely at this Cocotte…', fakeLead: 'To unmask the Cocotte:',
    gags: {
      flat: 'Toot! It is a cardboard Cocotte! It falls flat.',
      spring: 'Boing! There was a spring under it! The cardboard Cocotte jumps really high… and falls flat!',
      fart: 'Pffffrt! A whoopee cushion was hidden under it! Hee hee hee!',
      quack: 'Quack quack! This cardboard Cocotte goes quack, like a duck!',
      sneeze: 'Achoo! The cardboard Cocotte sneezes… and flies away like a leaf!',
    },
    more: (k) => `${k} more cardboard Cocotte${k > 1 ? 's' : ''} to unmask! Follow the arrow.`,
    realLeft: 'But where is the real Cocotte? She moves her head! Follow the arrow…',
    realHen: 'That was the real Cocotte! She never plays tricks!',
    done1: 'Great job! You unmasked all the cardboard Cocottes! Come back soon: the great Empire rally is waiting for you!',
    soon1: 'The great Empire rally starts the next time you come back! Come back soon.',
    ferDance: 'BEEP BEEP! IRON IS DANCING! IT IS PRANK DAY! BEEP!',
    sheepSay: 'Baa! Look: the sheep are wearing glasses! They think they look great.',
    clownSay: 'A zombie with a clown nose! Honk honk!',
    partTwo: 'Ta-da! The arch of the great rally is up on the square! Touch the prank box to start!',
    rallySay: 'The great Empire rally! Touch the prank box to start.',
    go: 'The great Empire rally! Eight flags are hidden in the village. At each flag, a word and a stamp. Three… two… one… Go!',
    flagSay: (name) => `The flag ${name}! Touch it to get the stamp.`,
    flagTitle: (k, n) => `🚩 Flag ${k} of ${n}`, flagInstr: 'Spell the word to get the stamp!', flagLead: 'For the flag’s stamp:',
    places: { tree: 'by the tree', mail: 'by the mailbox', garden: 'by the garden', cats: 'by the cats', stone: 'by the power stone', board: 'by the quest board', candy: 'by the candy box', rocket: 'by the rocket' },
    stamp: (place, k, n) => `Stamp! The stamp ${place}! ${k} flag${k > 1 ? 's' : ''} of ${n}!`,
    hop: 'Hee hee! This flag is playing a trick: it hops away! Hop, hop, hop! Catch it!',
    flagsMore: (k) => `${k} more flag${k > 1 ? 's' : ''}! Follow the arrow.`,
    allFlags: 'You have all eight stamps! Quick, run to the finish, under the arch!',
    finalTitle: '🏁 The finish!', finalInstr: 'The last word of the rally!', finalLead: 'To cross the finish line:',
    finished: 'You crossed the finish line! Ta-da!',
    diploma: (who) => `Great job${who ? `, ${who}` : ''}! You won the diploma of the great Empire rally, and the gold medal!`,
    diplomaTitle: 'Diploma of the great Empire rally',
    diplomaText: (who) => `${who || 'Our champion'} found all eight flags and crossed the finish line.`,
    diplomaOk: 'Awesome!',
    done2: 'Great job! Your gold medal shines, and your diploma hangs under the arch. You are the rally champion!',
    champSay: 'You are the rally champion! Your diploma hangs under the arch.',
    notYet: 'touch Alaric’s prank box, on the village square.',
    lines1: (k, n) => `🐔 Cardboard Cocottes unmasked: ${k}/${n}`,
    lines2: (k, n, dip) => `🚩 Rally flags: ${k}/${n}${dip ? ' · 📜 Diploma ✓' : ''}`,
    prankLine: '🤡 Prank day: the sheep wear glasses, Iron dances, and at night, the zombies have clown noses!',
    medal: '🥇 You wear the rally’s gold medal',
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);
const WHITE = 0xfaf6ee, RED = 0xe0352b, CARD = 0xb8875a, GOLD = 0xf6c43a;

// The prank box: purple with yellow stars and question marks, on four little gold feet.
function boxGeo() {
  const P = 0x7a3ac8, Y = 0xffd84a;
  return model([
    [1.0, 0.8, 1.0, P, 0, 0.5, 0],
    [0.16, 0.16, 0.02, Y, -0.24, 0.62, 0.51], [0.16, 0.16, 0.02, Y, 0.26, 0.36, 0.51], [0.12, 0.12, 0.02, Y, 0.2, 0.7, 0.51],
    [0.02, 0.16, 0.16, Y, 0.51, 0.6, -0.2], [0.02, 0.12, 0.12, Y, 0.51, 0.38, 0.22],
    [0.08, 0.26, 0.02, 0xff6ab4, -0.02, 0.44, 0.51], [0.2, 0.08, 0.02, 0xff6ab4, 0.04, 0.6, 0.51], [0.08, 0.08, 0.02, 0xff6ab4, -0.02, 0.24, 0.51], // a "?"
    [0.14, 0.1, 0.14, GOLD, -0.4, 0.05, -0.4], [0.14, 0.1, 0.14, GOLD, 0.4, 0.05, -0.4], [0.14, 0.1, 0.14, GOLD, -0.4, 0.05, 0.4], [0.14, 0.1, 0.14, GOLD, 0.4, 0.05, 0.4],
  ]);
}
// The lid (its hinge at the back edge: the geometry hangs forward from the pivot).
function lidGeo() { return model([[1.06, 0.12, 1.06, 0x5a2a9a, 0, 0.06, 0.53], [0.3, 0.1, 0.12, GOLD, 0, 0.06, 1.04]]); }
// The spring: coils of two colours, 1 unit high (scaled to pop out).
function springGeo() {
  const b = [];
  for (let i = 0; i < 9; i++) b.push([0.34, 0.06, 0.34, i % 2 ? 0xd8dce4 : 0x9aa0aa, 0, 0.06 + i * 0.11, 0]);
  return model(b);
}
// Alaric's head: skin, a long white beard, eyebrows, a blue pointy hat with gold stars.
function headGeo() {
  const S = 0xf2c9a0, B = 0xf4f4f4, H = 0x2a4fb8;
  return model([
    [0.5, 0.5, 0.5, S, 0, 0.25, 0],
    [0.52, 0.26, 0.2, B, 0, 0.02, 0.18], [0.36, 0.22, 0.16, B, 0, -0.18, 0.2], [0.18, 0.14, 0.12, B, 0, -0.34, 0.22],
    [0.07, 0.07, 0.03, 0x1a1a1a, -0.11, 0.3, 0.26], [0.07, 0.07, 0.03, 0x1a1a1a, 0.11, 0.3, 0.26],
    [0.12, 0.04, 0.03, B, -0.11, 0.38, 0.26], [0.12, 0.04, 0.03, B, 0.11, 0.38, 0.26], [0.1, 0.1, 0.06, 0xe8a888, 0, 0.22, 0.28],
    [0.62, 0.06, 0.62, H, 0, 0.53, 0], [0.42, 0.22, 0.42, H, 0, 0.67, 0], [0.28, 0.22, 0.28, H, 0.02, 0.88, 0], [0.16, 0.18, 0.16, H, 0.05, 1.06, 0], [0.08, 0.12, 0.08, H, 0.09, 1.2, 0],
    [0.08, 0.08, 0.02, GOLD, -0.08, 0.7, 0.215], [0.06, 0.06, 0.02, GOLD, 0.06, 0.9, 0.145],
  ]);
}
// The zombie mask, in front of his face: green, black eyes, a crooked mouth, a scar.
function maskGeo() {
  const G = 0x6aa84a;
  return model([
    [0.54, 0.54, 0.06, G, 0, 0.27, 0.29], [0.12, 0.1, 0.03, 0x111111, -0.12, 0.34, 0.33], [0.12, 0.1, 0.03, 0x111111, 0.12, 0.34, 0.33],
    [0.26, 0.06, 0.03, 0x3a1a1a, 0.02, 0.12, 0.33], [0.06, 0.06, 0.03, 0xffffff, -0.06, 0.1, 0.34], [0.06, 0.06, 0.03, 0xffffff, 0.08, 0.1, 0.34],
    [0.03, 0.18, 0.03, 0x3a5a2a, 0.2, 0.42, 0.33], [0.12, 0.03, 0.03, 0x3a5a2a, 0.2, 0.42, 0.335],
  ]);
}
// A cardboard Cocotte: a flat painted cut-out on a cardboard foot, with a strut behind (one mesh, instanced).
function fakeGeo() {
  return model([
    [0.82, 0.62, 0.03, CARD, 0, 0.47, -0.025], [0.38, 0.42, 0.03, CARD, 0.24, 0.84, -0.025], [0.22, 0.28, 0.03, CARD, -0.39, 0.64, -0.025],
    [0.74, 0.54, 0.04, WHITE, 0, 0.47, 0], [0.18, 0.24, 0.04, WHITE, -0.39, 0.64, 0], [0.36, 0.22, 0.045, 0xe0d6c4, -0.04, 0.46, 0.006],
    [0.32, 0.34, 0.04, WHITE, 0.24, 0.84, 0], [0.2, 0.1, 0.045, RED, 0.24, 1.05, 0.003], [0.08, 0.08, 0.045, RED, 0.35, 1.02, 0.003],
    [0.13, 0.08, 0.045, 0xf2b33a, 0.45, 0.82, 0.004], [0.06, 0.1, 0.045, RED, 0.39, 0.72, 0.004], [0.06, 0.06, 0.05, 0x1a1a1a, 0.3, 0.88, 0.006],
    [0.05, 0.22, 0.04, 0xe89a2a, -0.08, 0.13, 0], [0.05, 0.22, 0.04, 0xe89a2a, 0.08, 0.13, 0],
    [0.56, 0.04, 0.34, CARD, 0, 0.02, -0.06], [0.04, 0.62, 0.04, 0x9a6a3a, 0, 0.33, -0.2],
  ]);
}
// Glasses for a sheep (three colours of frames).
function glassesGeo(frame) {
  return model([
    [0.16, 0.14, 0.03, frame, -0.1, 0.97, 0.81], [0.16, 0.14, 0.03, frame, 0.1, 0.97, 0.81],
    [0.1, 0.08, 0.035, 0x9ad8ff, -0.1, 0.97, 0.815], [0.1, 0.08, 0.035, 0x9ad8ff, 0.1, 0.97, 0.815],
    [0.06, 0.03, 0.03, frame, 0, 0.99, 0.81], [0.02, 0.03, 0.26, frame, -0.19, 0.98, 0.68], [0.02, 0.03, 0.26, frame, 0.19, 0.98, 0.68],
  ]);
}
// A rally flag: a red and white post on a grey foot, a little stamp desk beside it.
function postGeo() {
  const b = [[0.42, 0.1, 0.42, 0x8a8a90, 0, 0.05, 0], [0.09, 1.7, 0.09, 0xffffff, 0, 0.85, 0], [0.14, 0.14, 0.14, GOLD, 0, 1.74, 0]];
  for (const y of [0.35, 0.75, 1.4]) b.push([0.1, 0.16, 0.1, RED, 0, y, 0]);
  b.push([0.4, 0.06, 0.3, 0x8a5a32, 0.38, 0.62, 0.1], [0.05, 0.6, 0.05, 0x6a4428, 0.38, 0.3, 0.1], [0.14, 0.08, 0.1, 0x2a2a8a, 0.36, 0.69, 0.1], [0.05, 0.12, 0.05, 0x6a4428, 0.36, 0.79, 0.1]);
  return model(b);
}
function flagGeo() { return model([[0.62, 0.42, 0.03, 0xffffff, 0.33, 1.45, 0], [0.06, 0.08, 0.035, 0xffffff, 0.66, 1.45, 0]]); }
// The start-and-finish arch: two posts and a chequered banner.
function archGeo() {
  const b = [[0.22, 2.9, 0.22, 0xd8302a, -1.75, 1.45, 0], [0.22, 2.9, 0.22, 0xd8302a, 1.75, 1.45, 0], [0.34, 0.12, 0.34, GOLD, -1.75, 2.95, 0], [0.34, 0.12, 0.34, GOLD, 1.75, 2.95, 0]];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) b.push([0.3, 0.26, 0.08, (i + j) % 2 ? 0x1a1a1a : 0xffffff, -1.65 + i * 0.3, 2.42 + j * 0.26, 0]);
  return model(b);
}
// The diploma, hung on the arch: a gold frame, cream paper, a red ribbon and seal.
function diplomaGeo() { return model([[0.78, 0.58, 0.05, GOLD, 0, 0, 0], [0.66, 0.46, 0.06, 0xfff4d8, 0, 0, 0], [0.4, 0.04, 0.065, 0x6a4428, 0, 0.1, 0], [0.5, 0.03, 0.065, 0x9a8a6a, 0, 0, 0], [0.14, 0.14, 0.07, 0xd8302a, 0.18, -0.14, 0]]); }
// The gold medal on the hero's chest: a red ribbon, a gold disc, a star.
function medalGeo() { return model([[0.07, 0.2, 0.02, 0xd8302a, -0.06, 0.1, 0], [0.07, 0.2, 0.02, 0x2a5fb8, 0.06, 0.1, 0], [0.18, 0.18, 0.04, GOLD, 0, -0.06, 0.01], [0.08, 0.08, 0.02, 0xfff4b0, 0, -0.06, 0.035]]); }

export class FarceManager {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = s.groundAt(BOX.x, BOX.z);
    this.root = new THREE.Group();
    this.root.position.set(BOX.x, gy, BOX.z);
    this.root.rotation.y = FACE;
    s.scene.add(this.root);
    this.box = new THREE.Mesh(boxGeo(), MAT);
    this.box.castShadow = true;
    this.root.add(this.box);
    this.lidPivot = new THREE.Group();
    this.lidPivot.position.set(0, 0.9, -0.53);
    this.root.add(this.lidPivot);
    this.lid = new THREE.Mesh(lidGeo(), MAT);
    this.lidPivot.add(this.lid);
    this.spring = new THREE.Mesh(springGeo(), MAT);
    this.spring.position.y = 0.85;
    this.spring.scale.set(1, 0.01, 1);
    this.root.add(this.spring);
    this.head = new THREE.Group();
    this.root.add(this.head);
    this.headMesh = new THREE.Mesh(headGeo(), MAT);
    this.head.scale.setScalar(1.35);
    this.head.add(this.headMesh);
    this.mask = new THREE.Mesh(maskGeo(), MAT);
    this.head.add(this.mask);
    this.head.visible = false; this.spring.visible = false;
    this.jack = 0; this.jackTo = 0; this.jackT = 0; this.maskFly = null;
    // The arch (session 2) and the diploma hung on it.
    this.arch = new THREE.Mesh(archGeo(), MAT);
    this.arch.position.set(0, 0, -0.2);
    this.arch.visible = false; this.archPop = 0;
    this.root.add(this.arch);
    this.diploma = new THREE.Mesh(diplomaGeo(), MAT);
    this.diploma.position.set(-1.75, 1.55, 0.16);
    this.diploma.visible = false;
    this.root.add(this.diploma);
    s.collidables.push({ x: BOX.x, z: BOX.z, r: 0.7 });
    this.boxObj = s._addInteractable({ kind: 'prankbox', worldPos: new THREE.Vector3(BOX.x, gy, BOX.z), iconY: 1.3, reach: 2.6, hitRadius: 1.0 });
    // The nine cardboard Cocottes: one instanced mesh.
    this.fakeMesh = new THREE.InstancedMesh(fakeGeo(), MAT, FAKES.length);
    this.fakeMesh.frustumCulled = false;
    this.fakeMesh.castShadow = true;
    this._m = new THREE.Object3D();
    this.fakes = FAKES.map((si, i) => {
      const p = SPOTS[si], g = s.groundAt(p.x, p.z);
      const obj = s._addInteractable({ kind: 'fakehen', fake: si, worldPos: new THREE.Vector3(p.x, g, p.z), iconY: 1.6, reach: 2.4, hitRadius: 0.8, active: false });
      this.setSpot(obj, false);
      return { i, si, pos: new THREE.Vector3(p.x, g, p.z), obj, state: 'none', k: 0, delay: 0, anim: null, ak: 0 };
    });
    for (let i = 0; i < this.fakes.length; i++) this.placeFake(i);
    s.scene.add(this.fakeMesh);
    // The rally's flags.
    this.postGeo = postGeo(); this.flagGeo = flagGeo();
    this.flags = FLAGS.map((f, i) => {
      const g = new THREE.Group(), gy2 = s.groundAt(f.x, f.z);
      g.position.set(f.x, gy2, f.z);
      g.rotation.y = FACE;
      const post = new THREE.Mesh(this.postGeo, MAT);
      post.castShadow = true;
      const mat = new THREE.MeshStandardMaterial({ color: f.c, roughness: 0.6, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(this.flagGeo, mat);
      const pivot = new THREE.Group();
      pivot.add(flag);
      g.add(post, pivot);
      g.visible = false;
      s.scene.add(g);
      const obj = s._addInteractable({ kind: 'balise', flag: i, worldPos: new THREE.Vector3(f.x, gy2, f.z), iconY: 2.3, reach: 2.4, hitRadius: 0.8, active: false });
      this.setSpot(obj, false);
      return { g, pivot, mat, obj, pop: 0, spin: 0, hop: null, stamped: false };
    });
    // Glasses for the sheep, clown noses for the zombies, the medal.
    this.glassGeos = [0xd8302a, 0xffd84a, 0x2a5fb8].map(glassesGeo);
    this.glasses = [];
    this.noseGeo = new THREE.SphereGeometry(0.1, 10, 8);
    this.noseMat = new THREE.MeshStandardMaterial({ color: 0xff2020, roughness: 0.3 });
    this.medal = new THREE.Mesh(medalGeo(), MAT);
    this.medal.visible = false;
    this.pranks = false; this.dance = false;
    for (const m of [this.root, this.fakeMesh, ...this.flags.map((f) => f.g), this.medal]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  setSpot(o, on) {
    o.active = on; o.iconHolder.visible = on;
    if (o.labelEl) o.labelEl.style.display = on ? '' : 'none';
  }
  // ----- The jack-in-the-box -----
  // `to`: 1 = Alaric pops out (lid open), 0 = back in the box.
  popJack(to = 1, mask = true) {
    this.jackTo = to; this.jackT = 0;
    if (to) { this.head.visible = true; this.spring.visible = true; this.mask.visible = mask; this.mask.position.set(0, 0, 0); this.mask.rotation.set(0, 0, 0); this.maskFly = null; }
    this.focus(3);
  }
  dropMask() { this.maskFly = { k: 0 }; }
  focus(secs, y = 1.6) { this.s.camFocus = { x: BOX.x, z: BOX.z, y, t: secs }; }
  boxTop(out = new THREE.Vector3()) { return out.set(BOX.x, this.root.position.y + 1.3, BOX.z); }
  headWorld(out = new THREE.Vector3()) { return this.head.getWorldPosition(out); }
  // ----- The cardboard Cocottes -----
  placeFake(i) {
    const f = this.fakes[i], m = this._m;
    if (f.state === 'none' || f.state === 'gone') { m.position.set(0, -60, 0); m.scale.setScalar(0.001); m.rotation.set(0, 0, 0); m.updateMatrix(); this.fakeMesh.setMatrixAt(i, m.matrix); this.fakeMesh.instanceMatrix.needsUpdate = true; return; }
    m.position.copy(f.at ?? f.pos);
    m.rotation.set(f.tilt ?? 0, FACE + (f.yaw ?? 0), f.roll ?? 0, 'YXZ');
    m.scale.setScalar(f.scale ?? 1.4);
    m.updateMatrix();
    this.fakeMesh.setMatrixAt(i, m.matrix);
    this.fakeMesh.instanceMatrix.needsUpdate = true;
  }
  // Out of the box, flying to their spots (one after the other).
  launchFakes() {
    this.fakes.forEach((f, i) => { if (f.state === 'none') { f.state = 'fly'; f.k = -i * 0.18; f.from = this.boxTop(); f.at = f.from.clone(); f.tilt = 0; f.yaw = 0; f.roll = 0; f.scale = 0.4; } });
  }
  // A saved game: standing (or knocked down, by its trick).
  setFake(i, state, gag = 'flat') {
    const f = this.fakes[i];
    f.state = state; f.anim = null; f.at = null; f.yaw = 0; f.roll = 0; f.scale = 1.4;
    f.tilt = state === 'down' ? -1.45 : 0;
    if (state === 'down' && gag === 'sneeze') f.state = 'gone';
    this.setSpot(f.obj, state === 'up');
    this.placeFake(i);
  }
  // Its trick: it falls flat (pouet), jumps on a spring, shakes (prout), wobbles (coin-coin), or flies away (atchoum).
  knock(i, gag) { const f = this.fakes[i]; f.state = 'anim'; f.anim = gag; f.ak = 0; this.setSpot(f.obj, false); }
  fakeIndex(si) { return this.fakes.findIndex((f) => f.si === si); }
  // ----- The rally -----
  showArch(on, pop = false) { this.arch.visible = on; this.archPop = on && pop ? 1 : 0; if (!pop) this.arch.scale.setScalar(1); }
  showFlag(i, on, pop = false) {
    const f = this.flags[i];
    f.g.visible = on; this.setSpot(f.obj, on && !f.stamped);
    f.pop = on && pop ? 1 : 0;
    if (!pop) f.g.scale.setScalar(1);
  }
  stampFlag(i, anim = false) {
    const f = this.flags[i];
    f.stamped = true; f.mat.color.set(GOLD); f.mat.emissive = new THREE.Color(0x6a4a00);
    this.setSpot(f.obj, false);
    if (anim) f.spin = 1;
  }
  moveFlag(i, to, anim = false) {
    const f = this.flags[i], gy = this.s.groundAt(to.x, to.z);
    f.obj.worldPos.set(to.x, gy, to.z);
    f.obj.iconHolder.position.set(to.x, gy + f.obj.iconY, to.z);
    f.obj.hit.position.set(to.x, gy + f.obj.iconY - 0.35, to.z);
    if (anim) f.hop = { from: f.g.position.clone(), to: new THREE.Vector3(to.x, gy, to.z), k: 0 };
    else f.g.position.set(to.x, gy, to.z);
  }
  // ----- Pranks -----
  setPranks(on) {
    this.pranks = on; this.dance = on;
    const fauna = this.s.fauna?.list ?? [];
    if (on && !this.glasses.length) {
      fauna.filter((a) => a.kind.startsWith('sheep')).forEach((a, k) => { const g = new THREE.Mesh(this.glassGeos[k % 3], MAT); g.userData.dynamic = true; a.mesh.add(g); this.glasses.push(g); });
    }
    for (const g of this.glasses) g.visible = on;
    if (!on) for (const z of this.s.zombies?.list ?? []) if (z.mesh.userData.clownNose) z.mesh.userData.clownNose.visible = false;
    if (!on && this.s.golem) { const m = this.s.golem.mesh; m.rotation.z = 0; }
  }
  setMedal(on) {
    const p = this.s.player, head = p?.userData.parts?.head;
    if (!on) { this.medal.parent?.remove(this.medal); this.medal.visible = false; return; }
    if (this.medal.parent !== p && head) { p.add(this.medal); this.medal.position.set(0, head.position.y - 0.36, 0.19); }
    this.medal.visible = true;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const world = !!s.worlds?.current;
    this.root.visible = !world && Math.hypot(p.x - BOX.x, p.z - BOX.z) < 45;
    this.fakeMesh.visible = !world && this.fakes.some((f) => f.state !== 'none' && f.state !== 'gone'); // (nothing to draw before the wow)
    for (const f of this.flags) f.g.visible = !!this.rallyOn && !world && Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 70;
    // The jack: Alaric pops out on his spring (a big wobble), or goes back in.
    if (this.jackTo !== this.jack || this.jackT < 2) {
      this.jackT += dt;
      const target = this.jackTo;
      if (target) this.jack = 1 - Math.exp(-5 * this.jackT) * Math.cos(13 * this.jackT);
      else this.jack = Math.max(0, this.jack - dt * 2.5);
      if (!target && this.jack <= 0) { this.head.visible = false; this.spring.visible = false; }
    }
    const open = Math.min(1, Math.max(0, this.jack * 1.6));
    this.lidPivot.rotation.x = -open * 1.9;
    this.spring.scale.y = Math.max(0.01, this.jack);
    this.head.position.set(Math.sin(this.t * 3) * 0.04 * this.jack, 0.85 + this.jack * 1.0 + 0.25, 0);
    this.head.rotation.set(0, Math.sin(this.t * 2.2) * 0.25 * this.jack, Math.sin(this.t * 5) * 0.08 * this.jack);
    if (this.maskFly) {
      const f = this.maskFly;
      f.k += dt;
      this.mask.position.set(f.k * 0.9, Math.sin(Math.min(f.k, 1.2) * 2.6) * 0.9 - f.k * f.k * 0.7, f.k * 0.6);
      this.mask.rotation.set(f.k * 5, f.k * 3, f.k * 7);
      if (f.k > 1.4) { this.mask.visible = false; this.maskFly = null; }
    }
    if (this.archPop > 0) { this.archPop = Math.max(0, this.archPop - dt * 1.4); const u = 1 - this.archPop; this.arch.scale.set(1, easeOut(u) + Math.sin(u * Math.PI) * 0.25, 1); }
    // The cardboard Cocottes.
    for (let i = 0; i < this.fakes.length; i++) {
      const f = this.fakes[i];
      if (f.state === 'fly') {
        f.k += dt / 1.3;
        if (f.k <= 0) continue;
        const u = Math.min(1, f.k);
        f.at.lerpVectors(f.from, f.pos, u); f.at.y += Math.sin(u * Math.PI) * 7;
        f.yaw = u * Math.PI * 4; f.scale = 0.4 + 1.0 * u;
        if (u >= 1) { f.state = 'up'; f.at = null; f.yaw = 0; f.scale = 1.4; this.setSpot(f.obj, true); this.onFakeLand?.(i); }
        this.placeFake(i);
      } else if (f.state === 'anim') {
        f.ak += dt;
        const a = f.anim, k = f.ak;
        f.at = f.pos.clone();
        if (a === 'flat') { const u = Math.min(1, k / 0.45); f.tilt = -1.45 * u * u; if (k > 0.45) f.at.y += Math.abs(Math.sin((k - 0.45) * 12)) * 0.1 * Math.max(0, 1 - (k - 0.45) * 3); }
        else if (a === 'spring') { const u = Math.min(1, k / 1.1); f.at.y += Math.sin(u * Math.PI) * 2.6; f.yaw = u * Math.PI * 4; if (u >= 1) f.tilt = -1.45 * Math.min(1, (k - 1.1) / 0.3); }
        else if (a === 'fart') { if (k < 0.6) { f.roll = Math.sin(k * 60) * 0.12; f.at.y += Math.abs(Math.sin(k * 30)) * 0.12; } else { f.roll = 0; f.tilt = -1.45 * Math.min(1, (k - 0.6) / 0.4); } }
        else if (a === 'quack') { if (k < 0.9) { f.roll = Math.sin(k * 14) * 0.35; } else { f.roll = 0; f.tilt = -1.45 * Math.min(1, (k - 0.9) / 0.4); } }
        else if (a === 'sneeze') { const u = Math.min(1, k / 1.6); f.at.y += u * 6; f.at.x += Math.sin(u * 9) * 1.2 * u; f.yaw = u * Math.PI * 6; f.roll = Math.sin(u * 12) * 0.5; f.scale = 1.4 * (1 - u); }
        const end = { flat: 0.9, spring: 1.45, fart: 1.05, quack: 1.35, sneeze: 1.6 }[a] ?? 1;
        if (k >= end) { f.state = a === 'sneeze' ? 'gone' : 'down'; f.at = null; f.roll = 0; f.yaw = 0; f.scale = 1.4; f.tilt = -1.45; }
        this.placeFake(i);
      }
    }
    // The flags pop up, spin when stamped, and one hops away.
    for (const f of this.flags) {
      if (f.pop > 0) { f.pop = Math.max(0, f.pop - dt * 1.6); const u = 1 - f.pop; f.g.scale.setScalar(easeOut(u) + Math.sin(u * Math.PI) * 0.35); }
      if (f.spin > 0) { f.spin = Math.max(0, f.spin - dt / 1.2); f.pivot.rotation.y = (1 - f.spin) * Math.PI * 4; } else if (f.g.visible) f.pivot.rotation.y = Math.sin(this.t * 2 + f.g.position.x) * 0.25;
      if (f.hop) {
        const h = f.hop;
        h.k = Math.min(1, h.k + dt / 1.6);
        const n = 3, u = h.k * n, step = Math.min(n - 1, Math.floor(u)), w = u - step;
        f.g.position.lerpVectors(h.from, h.to, (step + w) / n);
        f.g.position.y = h.from.y + (h.to.y - h.from.y) * h.k + Math.sin(w * Math.PI) * 0.9;
        f.g.rotation.z = Math.sin(w * Math.PI * 2) * 0.2;
        if (h.k >= 1) { f.hop = null; f.g.position.copy(h.to); f.g.rotation.z = 0; this.onFlagHopped?.(); }
      }
    }
    // Prank day: Fer dances (a hop and a wiggle), the zombies get clown noses.
    const golem = s.golem;
    if (golem && this.dance && !world && !golem.target) {
      const m = golem.mesh, parts = m.userData.parts;
      m.position.y += Math.abs(Math.sin(this.t * 6)) * 0.22;
      m.rotation.z = Math.sin(this.t * 3) * 0.14;
      if (parts?.arms?.[0]) parts.arms[0].rotation.z = 0.6 + Math.sin(this.t * 6) * 0.5;
      if (parts?.arms?.[1] && !(golem.waveT > 0)) parts.arms[1].rotation.z = -0.6 - Math.sin(this.t * 6) * 0.5;
    }
    if (this.pranks) {
      for (const z of s.zombies?.list ?? []) {
        const head = z.mesh.userData.parts?.head;
        if (!head) continue;
        let nose = z.mesh.userData.clownNose;
        if (!nose) { nose = new THREE.Mesh(this.noseGeo, this.noseMat); nose.position.set(0, 0.22, 0.29); nose.userData.dynamic = true; head.add(nose); z.mesh.userData.clownNose = nose; }
        nose.visible = true;
      }
    }
    if (this.medal.visible) this.medal.rotation.z = Math.sin(this.t * 3) * 0.08;
  }
}
