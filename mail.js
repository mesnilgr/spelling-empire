// Lettres et facteur (J22, v1.40.0). In front of the cottage, a blue mailbox with a red flag. The wow: the first
// touch, ding! the flag springs up, the little door bursts open and a whirl of envelopes flies out, then the
// postman's bag jumps onto the hero's back. Session 1: three letters. At the mailbox, write the letter (the word
// is dictated: a sentence when one may come, a word otherwise), it goes into the bag (it floats over the hero's
// head) and the golden arrow shows who it is for: Fer the iron golem, Gaspard the innkeeper, the snow golem of
// the arena. A word to give it. Fer reads like a robot (« BIP. UNE LETTRE. POUR FER ? »), Gaspard laughs, and the
// snow golem answers at once… with a letter frozen solid: take the ice cube to Flammèche, a word, pschhh! it
// melts. Then the postman outfit (blue cap). Session 2: a carrier pigeon lands on the mailbox with the answers
// (a word to open each: Fer's « BIP. MERCI. FLEUR. BIP. », Gaspard's, and a parcel for the dog: an elf hat with a
// little bell). Then the letter to Father Christmas: bells in the sky, a sleigh pulled by two reindeer lands
// next to the mailbox, and off to the North Pole (northpole.js).
// Merged vertex-coloured meshes; the envelopes of the wow are one instanced mesh.
import * as THREE from 'three';
import { model } from './fauna.js';

export const MAILBOX = { x: 1.9, z: 19.0, ry: 0.55 }; // in front of the cottage, by the path (the camera sees its door)
export const SLEIGH_AT = { x: -1.3, z: 23.0, ry: -Math.PI / 2 }; // where the reindeer sleigh lands (the meadow in front of the cottage, reindeer to the west)
export const HEN_AT = { x: MAILBOX.x, z: MAILBOX.z }; // Cocotte, in the mailbox (her head sticks out of the door)
export const GIFTS = [
  { id: 'velo', pic: '🚲', fr: 'vélo', en: 'bike', a: { fr: 'un vélo', en: 'a bike' } },
  { id: 'ballon', pic: '⚽', fr: 'ballon', en: 'ball', a: { fr: 'un ballon', en: 'a ball' } },
  { id: 'poupee', pic: '🪆', fr: 'poupée', en: 'doll', a: { fr: 'une poupée', en: 'a doll' } },
  { id: 'train', pic: '🚂', fr: 'train', en: 'train', a: { fr: 'un train', en: 'a train' } },
];
// Session 1: the three letters (who, the picture, the word written in the letter).
export const LETTERS = [
  { id: 'l-fer', to: 'fer', pic: '🤖', word: { fr: 'merci', en: 'thanks' } },
  { id: 'l-gaspard', to: 'barkeep', pic: '🧔', word: { fr: 'soupe', en: 'soup' } },
  { id: 'l-neige', to: 'snowgolem', pic: '⛄', word: { fr: 'bonjour', en: 'hello' } },
];
// Session 2: the pigeon's three envelopes.
export const REPLIES = ['r-fer', 'r-gaspard', 'r-dog'];
export const SANTA_WORD = { fr: 'cadeau', en: 'present' };

export const MX = {
  fr: {
    name: 'Lettres et facteur', mailbox: 'Boîte aux lettres', pigeon: 'Pigeon', sleigh: 'Le traîneau',
    who: { fer: 'Fer', barkeep: 'Gaspard', snowgolem: 'le golem de neige' },
    boxSay: 'Ta boîte aux lettres ! Touche-la : il y a peut-être du courrier…',
    wow: 'Ding ! Le drapeau se lève… et toutes les lettres s’envolent ! Voici ton sac de facteur : tu es le facteur du village !',
    first: 'Ta première lettre est pour Fer, le golem de fer. Touche la boîte aux lettres pour l’écrire !',
    writeTitle: (pic) => `✉️ Une lettre ${pic}`, writeInstr: 'Écris la lettre ! Écoute bien ce qu’elle dit.',
    writeLead: { 'l-fer': 'Une lettre pour Fer. Écris :', 'l-gaspard': 'Une lettre pour Gaspard. Écris :', 'l-neige': 'Une lettre pour le golem de neige. Écris :', santa: 'Une lettre pour le Père Noël ! Écris :' },
    written: (name) => `Hop ! La lettre est dans ton sac. Porte-la à ${name} : suis la flèche dorée !`,
    santaWritten: 'Hop ! La lettre au Père Noël est dans ton sac !', given: 'Ding ding ! La lettre est livrée !', blow: 'Flammèche souffle sur le glaçon… Fffff !', falling: 'Le cadeau tombe…',
    giveTitle: (pic) => `📬 Le facteur ! ${pic}`, giveInstr: 'Épelle le mot, et donne la lettre !', giveLead: 'Pour donner la lettre :',
    wait: (name) => `Ta lettre est pour ${name}. Suis la flèche dorée !`,
    next: (name) => `Une autre lettre t’attend, pour ${name}. Touche la boîte aux lettres !`,
    got: {
      'l-fer': 'BIP ! UNE LETTRE ! POUR FER ? BIP BIP… FER LIT : MERCI. FER EST CONTENT. BIP !',
      'l-gaspard': 'Une lettre pour moi ? « Soupe » ! Ha ha ha ! Une soupe, tout de suite… mais pas sur la tête du chat !',
      'l-neige': 'Brrr ! Une lettre pour moi ? Merci ! Attends, je te réponds tout de suite…',
    },
    ice: 'Oh non ! Sa réponse est gelée : un vrai glaçon ! Va la réchauffer près de Flammèche, devant ta chaumière.',
    iceSay: 'La lettre du golem de neige est un glaçon ! Porte-la à Flammèche : suis la flèche !',
    meltTitle: '🔥 La lettre gelée', meltInstr: 'Épelle le mot : Flammèche va souffler dessus !', meltLead: 'Pour faire fondre la glace :',
    melted: 'Pschhh ! La glace fond, goutte à goutte… La lettre dit : « Merci pour ta lettre ! Ici, il fait bon froid. Ton ami, le golem de neige. P.-S. : ne me mets jamais près du feu ! »',
    suit: 'Bravo, facteur ! Tu as porté toutes les lettres. Voici ta tenue de facteur, avec la casquette bleue !',
    done1: 'Reviens bientôt : un pigeon voyageur t’apportera les réponses !',
    soon1: 'Le courrier est parti ! Reviens bientôt : un pigeon voyageur t’apportera les réponses.',
    partTwo: 'Rrrou, rrrou ! Un pigeon voyageur s’est posé sur ta boîte aux lettres : il t’apporte les réponses !',
    pigeonSay: 'Rrrou ? Le pigeon voyageur a une lettre pour toi. Touche-le !',
    replyTitle: '🕊️ Le pigeon voyageur', replyInstr: 'Épelle le mot pour ouvrir l’enveloppe !', replyLead: 'Pour ouvrir l’enveloppe :',
    replies: {
      'r-fer': 'Une lettre de Fer ! Il écrit comme un robot : « BIP. MERCI. FLEUR. BIP. » Et dans l’enveloppe… une fleur !',
      'r-gaspard': 'Une lettre de Gaspard : « Cher facteur, merci ! J’ai fait la soupe… et le chat l’a encore renversée sur sa tête ! »',
      'r-dog': (dog) => (dog ? `Un paquet pour ${dog} ! Dedans : un bonnet de lutin, avec un grelot ! Ding, ding ! ${dog} le met tout de suite !` : 'Un paquet ! Dedans : un bonnet de lutin, avec un grelot ! Le pigeon le met sur sa tête… Ding, ding !'),
    },
    jingle: (dog) => `Ding, ding ! ${dog} fait tinter son grelot !`,
    pigeonMore: (k) => `Le pigeon a encore ${k} enveloppe${k > 1 ? 's' : ''} pour toi !`,
    pigeonEmpty: 'Rrrou ! Le pigeon n’a plus de courrier. Il gonfle ses plumes : il est très fier !',
    santaGo: 'Et maintenant, la lettre la plus importante : une lettre au Père Noël ! Touche la boîte aux lettres.',
    bells: 'Ding, ding, ding ! Des grelots dans le ciel… Un traîneau tiré par des rennes se pose devant ta maison !',
    sleighSay: 'Le traîneau du Père Noël ! Touche-le : en route pour le pôle Nord !',
    sleighLater: 'Un traîneau… Pour le prendre, il faut d’abord écrire une lettre au Père Noël. Touche la boîte aux lettres !',
    loading: 'En route pour le pôle Nord ! Accroche-toi bien…',
    loadingBack: 'Retour au village…',
    takeoff: 'Ding, ding ! Les rennes s’envolent ! Le traîneau monte dans le ciel étoilé !',
    moon: 'Regarde ! Le traîneau passe devant la lune ! Clic ! Une photo !',
    photoTitle: 'Le traîneau devant la lune', photoSay: 'Voici ta photo : le traîneau devant la lune !',
    chimney: (n) => `Une cheminée ! La maison numéro ${n}. Quel cadeau faut-il livrer ?`,
    giftTitle: (pic) => `🎁 Le cadeau ${pic}`, giftInstr: 'Épelle le cadeau, et il tombe dans la cheminée !', giftLead: (a) => `Dans cette maison, on veut ${a}. Écris :`,
    plouf: ['Plouf ! Le cadeau est dans la cheminée !', 'Plouf ! Tout droit dans la cheminée !', 'Plouf ! Bien visé !', 'Plouf ! Et une fenêtre s’allume !'],
    sneeze: 'Aaa… aaa… ATCHOUM ! Le renne a éternué : une pluie de flocons ! Le traîneau fait un petit saut…',
    northPole: 'Voici le pôle Nord ! Et là, devant sa maison… c’est le Père Noël !',
    santaTitle: '🎅 Le Père Noël', santaInstr: 'Épelle le mot, et donne ta lettre au Père Noël !', santaLead: 'Pour donner ta lettre :',
    santaThanks: 'Ho, ho, ho ! Merci pour ta lettre ! Je la garde bien au chaud. Ma réponse arrivera… pour la grande fête du village !',
    home: 'Le traîneau te ramène au village. Quel voyage !',
    done2: 'Bravo, facteur ! Tu as livré tous les cadeaux et le Père Noël a ta lettre. Le traîneau t’attend devant ta maison, si tu veux y retourner !',
    again: 'Ho, ho, ho ! Merci de m’avoir aidé encore une fois ! Mes lutins te disent bravo !',
    cocotte: 'Cot cot ! Cocotte était cachée dans la boîte aux lettres ! Elle attendait le facteur…',
    notYet: 'touche la boîte aux lettres, devant ta chaumière.',
    lines1: (n, N, melted) => `✉️ Lettres portées : ${n}/${N}${melted ? ' · 🧊 Lettre gelée fondue ✓' : ''}`,
    lines2: (n, N) => `🕊️ Réponses du pigeon : ${n}/${N}`,
    lines3: (gifts, santa) => `🛷 Cadeaux livrés : ${gifts}${santa ? ' · 🎅 Le Père Noël a ta lettre ✓' : ''}`,
    hat: (dog) => `🧝 ${dog} porte son bonnet de lutin`,
  },
  en: {
    name: 'Letters and the postman', mailbox: 'Mailbox', pigeon: 'Pigeon', sleigh: 'The sleigh',
    who: { fer: 'Iron', barkeep: 'Gaspard', snowgolem: 'the snow golem' },
    boxSay: 'Your mailbox! Touch it: there might be some post…',
    wow: 'Ding! The flag goes up… and all the letters fly out! Here is your postman’s bag: you are the village postman!',
    first: 'Your first letter is for Iron, the iron golem. Touch the mailbox to write it!',
    writeTitle: (pic) => `✉️ A letter ${pic}`, writeInstr: 'Write the letter! Listen to what it says.',
    writeLead: { 'l-fer': 'A letter for Iron. Write:', 'l-gaspard': 'A letter for Gaspard. Write:', 'l-neige': 'A letter for the snow golem. Write:', santa: 'A letter for Father Christmas! Write:' },
    written: (name) => `Hop! The letter is in your bag. Take it to ${name}: follow the golden arrow!`,
    santaWritten: 'Hop! The letter to Father Christmas is in your bag!', given: 'Ding ding! The letter is delivered!', blow: 'Flammèche blows on the ice cube… Fffff!', falling: 'The present falls…',
    giveTitle: (pic) => `📬 Postman! ${pic}`, giveInstr: 'Spell the word, and give the letter!', giveLead: 'To give the letter:',
    wait: (name) => `Your letter is for ${name}. Follow the golden arrow!`,
    next: (name) => `Another letter is waiting, for ${name}. Touch the mailbox!`,
    got: {
      'l-fer': 'BEEP! A LETTER! FOR IRON? BEEP BEEP… IRON READS: THANKS. IRON IS HAPPY. BEEP!',
      'l-gaspard': 'A letter for me? “Soup”! Ha ha ha! Soup, right away… but not on the cat’s head!',
      'l-neige': 'Brrr! A letter for me? Thank you! Wait, I’ll write back right now…',
    },
    ice: 'Oh no! His answer is frozen: a real ice cube! Go and warm it up by Flammèche, in front of your cottage.',
    iceSay: 'The snow golem’s letter is an ice cube! Take it to Flammèche: follow the arrow!',
    meltTitle: '🔥 The frozen letter', meltInstr: 'Spell the word: Flammèche will blow on it!', meltLead: 'To melt the ice:',
    melted: 'Psssh! The ice melts, drop by drop… The letter says: “Thank you for your letter! It is nice and cold here. Your friend, the snow golem. P.S.: never put me near the fire!”',
    suit: 'Well done, postman! You delivered all the letters. Here is your postman’s outfit, with the blue cap!',
    done1: 'Come back soon: a carrier pigeon will bring you the answers!',
    soon1: 'The post has gone! Come back soon: a carrier pigeon will bring you the answers.',
    partTwo: 'Coo, coo! A carrier pigeon has landed on your mailbox: it brings you the answers!',
    pigeonSay: 'Coo? The carrier pigeon has a letter for you. Touch it!',
    replyTitle: '🕊️ The carrier pigeon', replyInstr: 'Spell the word to open the envelope!', replyLead: 'To open the envelope:',
    replies: {
      'r-fer': 'A letter from Iron! He writes like a robot: “BEEP. THANKS. FLOWER. BEEP.” And in the envelope… a flower!',
      'r-gaspard': 'A letter from Gaspard: “Dear postman, thank you! I made the soup… and the cat spilled it on his head again!”',
      'r-dog': (dog) => (dog ? `A parcel for ${dog}! Inside: an elf hat, with a little bell! Ding, ding! ${dog} puts it on at once!` : 'A parcel! Inside: an elf hat, with a little bell! The pigeon puts it on its head… Ding, ding!'),
    },
    jingle: (dog) => `Ding, ding! ${dog} jingles the little bell!`,
    pigeonMore: (k) => `The pigeon has ${k} more envelope${k > 1 ? 's' : ''} for you!`,
    pigeonEmpty: 'Coo! The pigeon has no more post. It puffs up its feathers: it is very proud!',
    santaGo: 'And now, the most important letter: a letter to Father Christmas! Touch the mailbox.',
    bells: 'Ding, ding, ding! Bells in the sky… A sleigh pulled by reindeer lands in front of your house!',
    sleighSay: 'Father Christmas’s sleigh! Touch it: off to the North Pole!',
    sleighLater: 'A sleigh… To ride it, first write a letter to Father Christmas. Touch the mailbox!',
    loading: 'Off to the North Pole! Hold on tight…',
    loadingBack: 'Back to the village…',
    takeoff: 'Ding, ding! The reindeer take off! The sleigh climbs into the starry sky!',
    moon: 'Look! The sleigh flies in front of the moon! Click! A photo!',
    photoTitle: 'The sleigh in front of the moon', photoSay: 'Here is your photo: the sleigh in front of the moon!',
    chimney: (n) => `A chimney! House number ${n}. Which present goes down?`,
    giftTitle: (pic) => `🎁 The present ${pic}`, giftInstr: 'Spell the present, and it falls down the chimney!', giftLead: (a) => `In this house, they want ${a}. Write:`,
    plouf: ['Plop! The present is down the chimney!', 'Plop! Straight down the chimney!', 'Plop! Good shot!', 'Plop! And a window lights up!'],
    sneeze: 'Aaa… aaa… ATCHOO! The reindeer sneezed: a shower of snowflakes! The sleigh does a little hop…',
    northPole: 'Here is the North Pole! And there, in front of his house… it’s Father Christmas!',
    santaTitle: '🎅 Father Christmas', santaInstr: 'Spell the word, and give your letter to Father Christmas!', santaLead: 'To give your letter:',
    santaThanks: 'Ho, ho, ho! Thank you for your letter! I’ll keep it nice and warm. My answer will come… for the big village party!',
    home: 'The sleigh takes you back to the village. What a trip!',
    done2: 'Well done, postman! You delivered all the presents and Father Christmas has your letter. The sleigh waits in front of your house, if you want to go back!',
    again: 'Ho, ho, ho! Thank you for helping me once more! My elves say well done!',
    cocotte: 'Cluck cluck! Cocotte was hiding in the mailbox! She was waiting for the postman…',
    notYet: 'touch the mailbox, in front of your cottage.',
    lines1: (n, N, melted) => `✉️ Letters delivered: ${n}/${N}${melted ? ' · 🧊 Frozen letter melted ✓' : ''}`,
    lines2: (n, N) => `🕊️ Pigeon’s answers: ${n}/${N}`,
    lines3: (gifts, santa) => `🛷 Presents delivered: ${gifts}${santa ? ' · 🎅 Father Christmas has your letter ✓' : ''}`,
    hat: (dog) => `🧝 ${dog} wears the elf hat`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);

// The mailbox: a wooden post, a blue box with a yellow stripe and a dark slot. The flag and the door move.
function mailboxGeo() {
  const B = 0x2a5fb8, Y = 0xf6d63a;
  return model([
    [0.16, 1.0, 0.16, 0x6a4428, 0, 0.5, 0], [0.5, 0.06, 0.5, 0x5a3a20, 0, 0.03, 0],
    [0.62, 0.46, 0.5, B, 0, 1.2, 0], [0.64, 0.12, 0.52, B, 0, 1.47, 0], [0.5, 0.08, 0.4, B, 0, 1.56, 0],
    [0.64, 0.06, 0.52, Y, 0, 1.06, 0], [0.34, 0.04, 0.02, 0x1a1a24, 0, 1.36, -0.26],
    [0.02, 0.12, 0.2, 0xffffff, -0.32, 1.24, 0],
  ]);
}
const flagGeo = () => model([[0.04, 0.42, 0.04, 0x8a8a92, 0, 0.21, 0], [0.04, 0.16, 0.24, 0xd8302a, 0, 0.34, 0.12]]);
const doorGeo = () => model([[0.6, 0.44, 0.04, 0x3a72d0, 0, 0.22, 0], [0.12, 0.05, 0.04, 0xf6d63a, 0, 0.36, 0.03]]);
// The postman's bag (brown leather, a yellow flap, a strap), worn on the hero's side.
const bagGeo = () => model([[0.14, 0.34, 0.4, 0x8a5a32, 0, 0, 0], [0.15, 0.14, 0.41, 0xf6d63a, 0, 0.12, 0], [0.04, 0.05, 0.08, 0x6a4428, 0.08, 0.05, 0], [0.18, 0.06, 0.14, 0xfffaf0, 0, 0.2, 0.08]]);
// The carrier pigeon: grey, a shiny green-purple neck, orange feet. The wings flap (two meshes).
const pigeonGeo = () => model([
  [0.24, 0.22, 0.38, 0x9aa0aa, 0, 0.2, 0], [0.18, 0.18, 0.18, 0x7a6a9a, 0, 0.34, 0.14], [0.16, 0.16, 0.16, 0x8a90a0, 0, 0.44, 0.18],
  [0.06, 0.04, 0.08, 0xe8a03a, 0, 0.43, 0.29], [0.04, 0.04, 0.02, 0xff7a2a, -0.06, 0.47, 0.25], [0.04, 0.04, 0.02, 0xff7a2a, 0.06, 0.47, 0.25],
  [0.14, 0.04, 0.16, 0x6a707a, 0, 0.18, -0.26], [0.04, 0.12, 0.04, 0xe86a4a, -0.06, 0.05, 0.02], [0.04, 0.12, 0.04, 0xe86a4a, 0.06, 0.05, 0.02],
  [0.12, 0.06, 0.02, 0x4a9a6a, 0, 0.36, 0.23],
]);
const wingGeo = (sx) => { const g = model([[0.3, 0.04, 0.26, 0x8a909a, sx * 0.15, 0, 0], [0.12, 0.04, 0.12, 0x5a606a, sx * 0.26, 0, -0.1]]); return g; };
// A reindeer (brown, white tail, antlers; `red` = a red nose).
function reindeerBoxes(x, z, red) {
  const C = 0x8a5a32, D = 0x5a3a20, A = 0xd8c8a0;
  return [
    [0.42, 0.42, 0.9, C, x, 0.85, z], [0.2, 0.42, 0.2, C, x, 1.16, z + 0.42], [0.24, 0.24, 0.36, C, x, 1.42, z + 0.56],
    [0.1, 0.1, 0.08, red ? 0xff2a2a : 0x2a1a10, x, 1.4, z + 0.76], [0.05, 0.05, 0.02, 0x111111, x - 0.09, 1.5, z + 0.7], [0.05, 0.05, 0.02, 0x111111, x + 0.09, 1.5, z + 0.7],
    [0.04, 0.3, 0.04, A, x - 0.1, 1.68, z + 0.5], [0.04, 0.3, 0.04, A, x + 0.1, 1.68, z + 0.5], [0.16, 0.04, 0.04, A, x - 0.17, 1.78, z + 0.5], [0.16, 0.04, 0.04, A, x + 0.17, 1.78, z + 0.5],
    [0.1, 0.62, 0.1, D, x - 0.14, 0.32, z + 0.32], [0.1, 0.62, 0.1, D, x + 0.14, 0.32, z + 0.32], [0.1, 0.62, 0.1, D, x - 0.14, 0.32, z - 0.32], [0.1, 0.62, 0.1, D, x + 0.14, 0.32, z - 0.32],
    [0.12, 0.12, 0.08, 0xffffff, x, 0.98, z - 0.48], [0.44, 0.08, 0.1, 0xd8302a, x, 1.02, z + 0.3], [0.08, 0.08, 0.08, 0xf2c84b, x, 0.94, z + 0.36],
  ];
}
// The sleigh: red, curled golden runners, a sack of presents at the back, two reindeer in front (harness).
export function sleighBoxes(withDeer = true) {
  const R = 0xd8302a, G = 0xf2c84b, D = 0x8a1a14;
  const b = [
    [1.1, 0.5, 1.6, R, 0, 0.62, 0], [1.14, 0.08, 1.64, G, 0, 0.9, 0], [1.1, 0.7, 0.14, R, 0, 1.0, -0.76], [1.14, 0.08, 0.18, G, 0, 1.38, -0.76],
    [0.9, 0.12, 0.6, D, 0, 0.92, -0.2], [0.9, 0.3, 0.1, D, 0, 1.05, -0.5],
    [0.08, 0.08, 2.2, G, -0.48, 0.1, 0.15], [0.08, 0.08, 2.2, G, 0.48, 0.1, 0.15], [0.08, 0.36, 0.08, G, -0.48, 0.26, 1.22], [0.08, 0.36, 0.08, G, 0.48, 0.26, 1.22],
    [0.06, 0.4, 0.06, G, -0.4, 0.3, -0.5], [0.06, 0.4, 0.06, G, 0.4, 0.3, -0.5], [0.06, 0.4, 0.06, G, -0.4, 0.3, 0.6], [0.06, 0.4, 0.06, G, 0.4, 0.3, 0.6],
    [0.7, 0.62, 0.5, 0x8a3a2a, 0, 1.2, -0.95], [0.3, 0.3, 0.3, 0x3ab85a, -0.22, 1.56, -0.92], [0.26, 0.26, 0.26, 0x3a78e0, 0.2, 1.54, -0.98], [0.3, 0.06, 0.32, 0xf2c84b, -0.22, 1.56, -0.92],
  ];
  if (withDeer) {
    b.push(...reindeerBoxes(-0.36, 2.0, false), ...reindeerBoxes(0.36, 3.3, true));
    b.push([0.04, 0.04, 2.6, 0x6a4428, -0.36, 0.95, 1.6], [0.04, 0.04, 3.6, 0x6a4428, 0.36, 0.95, 2.1], [0.8, 0.04, 0.04, 0x6a4428, 0, 0.95, 1.0]);
  }
  return b;
}
// The elf hat (green cone in three steps, white band, a golden bell), for the dog's head.
export function elfHat() {
  const m = new THREE.Mesh(model([
    [0.34, 0.08, 0.34, 0xffffff, 0, 0, 0], [0.26, 0.14, 0.26, 0x2a9a3a, 0, 0.1, 0], [0.18, 0.14, 0.18, 0x2a9a3a, 0, 0.22, -0.03],
    [0.1, 0.14, 0.1, 0x2a9a3a, 0, 0.33, -0.08], [0.08, 0.08, 0.08, 0xf2c84b, 0, 0.42, -0.14],
  ]), MAT);
  m.castShadow = true;
  return m;
}

export class MailManager {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = (x, z) => s.groundAt(x, z);
    // The mailbox, its flag and its little door.
    this.root = new THREE.Group();
    this.root.position.set(MAILBOX.x, gy(MAILBOX.x, MAILBOX.z), MAILBOX.z);
    this.root.rotation.y = MAILBOX.ry; // (the door faces the camera)
    this.root.scale.setScalar(1.25);
    s.scene.add(this.root);
    const body = new THREE.Mesh(mailboxGeo(), MAT);
    body.castShadow = true;
    this.root.add(body);
    this.flag = new THREE.Mesh(flagGeo(), MAT);
    this.flag.position.set(0.34, 1.1, 0.1);
    this.flag.rotation.x = Math.PI / 2; // (down: no post yet)
    this.root.add(this.flag);
    this.door = new THREE.Mesh(doorGeo(), MAT);
    this.door.position.set(0, 0.98, 0.26);
    this.root.add(this.door);
    s.collidables.push({ x: MAILBOX.x, z: MAILBOX.z, r: 0.45 });
    const fx = Math.sin(MAILBOX.ry), fz = Math.cos(MAILBOX.ry);
    this.boxObj = s._addInteractable({ kind: 'mailbox', worldPos: new THREE.Vector3(MAILBOX.x + fx * 0.3, this.root.position.y, MAILBOX.z + fz * 0.3), iconY: 2.6, reach: 2.4, hitRadius: 0.9 });
    // The envelopes of the wow (one instanced mesh).
    this.envs = new THREE.InstancedMesh(model([[0.34, 0.22, 0.02, 0xfffaf0, 0, 0, 0], [0.08, 0.08, 0.03, 0xd8302a, 0, 0, 0.01]]), MAT, 14);
    this.envs.visible = false;
    this.envs.frustumCulled = false;
    s.scene.add(this.envs);
    this.envFly = null;
    this._m = new THREE.Object3D();
    // The postman's bag, on the hero's side; the letter carried over the hero's head.
    this.bag = new THREE.Mesh(bagGeo(), MAT);
    this.bag.visible = false;
    s.scene.add(this.bag);
    this.bagHop = null;
    this.carry = this.picSprite('✉️');
    this.carry.scale.setScalar(0.62);
    this.carry.visible = false;
    s.scene.add(this.carry);
    // The carrier pigeon (session 2).
    this.pigeon = new THREE.Group();
    this.pigeonBody = new THREE.Mesh(pigeonGeo(), MAT);
    this.wings = [-1, 1].map((sx) => { const w = new THREE.Mesh(wingGeo(sx), MAT); w.position.set(sx * 0.1, 0.28, 0); this.pigeon.add(w); return w; });
    this.pigeon.add(this.pigeonBody);
    this.pigeon.visible = false;
    this.pigeon.scale.setScalar(1.5);
    s.scene.add(this.pigeon);
    this.pigeonObj = s._addInteractable({ kind: 'pigeon', worldPos: new THREE.Vector3(MAILBOX.x, 0, MAILBOX.z), iconY: 2.6, reach: 2.4, hitRadius: 0.8, active: false });
    this.setSpot(this.pigeonObj, false);
    this.pigeonFly = null;
    this.puff = 0;
    this.pigeonHat = null;
    // The reindeer sleigh (session 2): it flies down from the sky and lands in the meadow.
    this.sleigh = new THREE.Mesh(model(sleighBoxes(true)), MAT);
    this.sleigh.castShadow = true;
    this.sleigh.visible = false;
    s.scene.add(this.sleigh);
    this.sleighObj = s._addInteractable({ kind: 'npsleigh', worldPos: new THREE.Vector3(SLEIGH_AT.x, gy(SLEIGH_AT.x, SLEIGH_AT.z), SLEIGH_AT.z), iconY: 2.4, reach: 2.8, hitRadius: 1.2, active: false });
    this.setSpot(this.sleighObj, false);
    this.sleighFly = null;
    this.parked = false;
    this.dogHat = null;
    for (const m of [this.root, this.envs, this.bag, this.carry, this.pigeon, this.sleigh]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  picSprite(emoji) {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.7, 0.7, 1);
    sp.userData.canvas = c;
    this.setPic(sp, emoji);
    return sp;
  }
  setPic(sp, emoji) {
    if (sp.userData.pic === emoji) return;
    sp.userData.pic = emoji;
    const c = sp.userData.canvas, x = c.getContext('2d');
    x.clearRect(0, 0, 96, 96);
    x.fillStyle = emoji === '🧊' ? 'rgba(200,236,255,0.95)' : 'rgba(255,250,235,0.92)'; x.beginPath(); x.arc(48, 48, 44, 0, Math.PI * 2); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '60px serif'; x.fillText(emoji, 48, 52);
    sp.material.map.needsUpdate = true;
  }
  setSpot(o, on) {
    o.active = on; o.iconHolder.visible = on;
    if (o.labelEl) o.labelEl.style.display = on ? '' : 'none';
  }
  moveSpot(o, p, lift = 0) {
    o.worldPos.set(p.x, p.y, p.z);
    o.hit.position.set(p.x, p.y + o.iconY - 0.35 + lift, p.z);
    o.iconHolder.position.set(p.x, p.y + o.iconY + lift, p.z);
  }
  setFlag(up) { this.flagUp = up; }
  setCarry(pic) { this.carry.visible = !!pic; if (pic) this.setPic(this.carry, pic); }
  setBag(on) { this.bag.visible = on; }
  // The wow: ding! the flag springs up, the door bursts open, a whirl of envelopes, the bag jumps on the hero.
  burst() {
    this.flagUp = true;
    this.doorOpen = 1.8;
    const b = this.root.position, fx = Math.sin(MAILBOX.ry), fz = Math.cos(MAILBOX.ry);
    this.envFly = { k: 0, list: Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2, r: 0.4 + (i % 4) * 0.35, up: 1.6 + (i % 5) * 0.55, spin: 3 + (i % 3) * 2, d: i * 0.04 })), from: new THREE.Vector3(b.x + fx * 0.3, b.y + 1.2, b.z + fz * 0.3) };
    this.envs.visible = true;
    this.bagHop = { k: -0.5, from: new THREE.Vector3(b.x + fx * 0.4, b.y + 1.2, b.z + fz * 0.4) };
  }
  // The pigeon flies in and lands on the mailbox (or is simply there).
  showPigeon(on, fly = false) {
    this.pigeon.visible = on;
    this.setSpot(this.pigeonObj, on && !fly);
    if (!on) { this.pigeonFly = null; return; }
    const top = this.root.position.clone(); top.y += 1.98;
    this.perch = top;
    if (fly) this.pigeonFly = { k: 0, from: top.clone().add(new THREE.Vector3(-14, 9, 10)), to: top };
    else this.pigeon.position.copy(top);
    this.moveSpot(this.pigeonObj, top, -1.6);
  }
  puffUp() { this.puff = 1.2; }
  // The elf hat on the dog's head (or on the pigeon's, without a dog).
  setDogHat(pet, on) {
    if (this.dogHat) { this.dogHat.parent?.remove(this.dogHat); this.dogHat = null; }
    if (!on || !pet?.mesh?.userData.parts?.head) return;
    this.dogHat = elfHat();
    this.dogHat.position.set(0, 0.24, -0.02);
    pet.mesh.userData.parts.head.add(this.dogHat);
  }
  setPigeonHat(on) {
    if (on && !this.pigeonHat) { this.pigeonHat = elfHat(); this.pigeonHat.scale.setScalar(0.5); this.pigeonHat.position.set(0, 0.52, 0.17); this.pigeon.add(this.pigeonHat); }
    if (!on && this.pigeonHat) { this.pigeon.remove(this.pigeonHat); this.pigeonHat = null; }
  }
  // The sleigh flies down from the sky (ding ding ding) and lands in the meadow, or is simply parked there.
  showSleigh(on, fly = false) {
    this.sleigh.visible = on;
    this.parked = on && !fly;
    this.setSpot(this.sleighObj, on && !fly);
    if (!on) { this.sleighFly = null; return; }
    const g = this.s.groundAt(SLEIGH_AT.x, SLEIGH_AT.z), end = new THREE.Vector3(SLEIGH_AT.x, g, SLEIGH_AT.z);
    this.moveSpot(this.sleighObj, end);
    if (fly) this.sleighFly = { k: 0, end, from: end.clone().add(new THREE.Vector3(-30, 22, -26)) };
    else { this.sleigh.position.copy(end); this.sleigh.rotation.set(0, SLEIGH_AT.ry, 0); }
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const world = !!s.worlds?.current;
    const near = !world && Math.hypot(p.x - MAILBOX.x, p.z - MAILBOX.z) < 50;
    this.root.visible = near;
    if (!this.pigeonFly) this.pigeon.visible = this.pigeonObj.active && near;
    if (!this.sleighFly) this.sleigh.visible = this.parked && near;
    // The flag (up when there is post) and the little door (open for a moment).
    const fTo = this.flagUp ? 0 : Math.PI / 2;
    this.flag.rotation.x += (fTo - this.flag.rotation.x) * Math.min(1, dt * 8);
    if (this.doorOpen > 0) this.doorOpen -= dt;
    const dTo = this.doorOpen > 0 || this.henIn ? 1.7 : 0; // (open while Cocotte hides inside)
    this.door.rotation.x += (dTo - this.door.rotation.x) * Math.min(1, dt * (dTo ? 14 : 4));
    // The envelopes whirl out and fly up, then flutter away.
    if (this.envFly) {
      const f = this.envFly;
      f.k += dt / 2.6;
      f.list.forEach((e, i) => {
        const u = Math.max(0, Math.min(1, (f.k - e.d) / (1 - e.d)));
        const a = e.a + u * 5, r = e.r + u * 2.2;
        this._m.position.set(f.from.x + Math.cos(a) * r, f.from.y + easeOut(u) * e.up * 2.2 - u * u * 1.2, f.from.z + Math.sin(a) * r);
        this._m.rotation.set(u * e.spin, a, u * e.spin * 0.7);
        this._m.scale.setScalar(u >= 1 ? 0.001 : 1 - u * u * 0.5);
        this._m.updateMatrix();
        this.envs.setMatrixAt(i, this._m.matrix);
      });
      this.envs.instanceMatrix.needsUpdate = true;
      if (f.k >= 1) { this.envFly = null; this.envs.visible = false; }
    }
    // The bag: it jumps from the mailbox onto the hero's side, then follows him.
    const ry = s.player.rotation.y, sx = Math.cos(ry), sz = -Math.sin(ry), sh = s.playerShrink ?? 1;
    const side = new THREE.Vector3(p.x + sx * 0.34 * sh, p.y + 0.95 * sh, p.z + sz * 0.34 * sh);
    if (this.bagHop) {
      const h = this.bagHop;
      h.k += dt / 0.8;
      if (h.k > 0) {
        this.bag.visible = true;
        const u = Math.min(1, h.k);
        this.bag.position.lerpVectors(h.from, side, easeOut(u));
        this.bag.position.y += Math.sin(u * Math.PI) * 1.6;
        this.bag.rotation.set(u * Math.PI * 4, ry, 0);
        if (u >= 1) { this.bagHop = null; this.onBag?.(); }
      }
    } else if (this.bag.visible) {
      this.bag.position.copy(side);
      this.bag.rotation.set(0, ry, Math.sin(this.t * 6) * (s.player.userData.isMoving ? 0.12 : 0.02));
      this.bag.scale.setScalar(sh);
    }
    if (this.carry.visible) this.carry.position.set(p.x, p.y + 2.45 * sh + Math.sin(this.t * 4) * 0.05, p.z);
    // The pigeon: it flies in flapping, lands, bobs its head, puffs up.
    if (this.pigeonFly) {
      const f = this.pigeonFly;
      f.k = Math.min(1, f.k + dt / 3.2);
      this.pigeon.position.lerpVectors(f.from, f.to, easeOut(f.k));
      this.pigeon.position.y += Math.sin(f.k * Math.PI) * 2;
      this.pigeon.rotation.y = Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z);
      this.pigeon.visible = true;
      for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? -1 : 1) * Math.sin(this.t * 22) * 0.9;
      if (f.k >= 1) { this.pigeonFly = null; this.setSpot(this.pigeonObj, true); this.onPigeon?.(); }
    } else if (this.pigeon.visible) {
      const fl = this.flap > 0 ? (this.flap -= dt, Math.sin(this.t * 24) * 0.8) : 0.05;
      for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? -1 : 1) * fl;
      this.pigeon.rotation.y = MAILBOX.ry + Math.sin(this.t * 0.6) * 0.6;
      this.pigeonBody.rotation.x = Math.max(0, Math.sin(this.t * 5)) * 0.18;
      if (this.puff > 0) this.puff -= dt;
      this.pigeon.scale.setScalar(1.5 * (1 + Math.max(0, Math.sin(Math.min(1, this.puff) * Math.PI)) * 0.45));
      this.pigeon.position.y = this.perch.y + (this.flap > 0 ? 0.25 : 0);
    }
    // The sleigh: down from the sky in a curve, the reindeer galloping in the air, a trail of sparkles.
    if (this.sleighFly) {
      const f = this.sleighFly;
      f.k = Math.min(1, f.k + dt / 4.5);
      const u = easeOut(f.k);
      const pos = f.from.clone().lerp(f.end, u);
      pos.y = f.end.y + (f.from.y - f.end.y) * (1 - u) * (1 - u);
      const ahead = f.from.clone().lerp(f.end, Math.min(1, u + 0.02)); ahead.y = f.end.y + (f.from.y - f.end.y) * (1 - Math.min(1, u + 0.02)) ** 2;
      this.sleigh.position.copy(pos);
      this.sleigh.rotation.set(0, f.k < 0.95 ? Math.atan2(ahead.x - pos.x, ahead.z - pos.z) : SLEIGH_AT.ry, 0);
      this.sleigh.visible = true;
      if (Math.random() < dt * 30) s.particleBurst(pos.clone().setY(pos.y + 0.5), Math.random() < 0.5 ? '#ffe36a' : '#ffffff', 3);
      if (f.k >= 1) { this.sleighFly = null; this.parked = true; this.sleigh.rotation.set(0, SLEIGH_AT.ry, 0); this.setSpot(this.sleighObj, true); this.onSleigh?.(); }
    } else if (this.parked && near) {
      this.sleigh.position.y = s.groundAt(SLEIGH_AT.x, SLEIGH_AT.z) + Math.abs(Math.sin(this.t * 1.3)) * 0.015;
    }
  }
}
