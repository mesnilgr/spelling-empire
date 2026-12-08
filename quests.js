// Le tableau des quêtes (J21, v1.39.0). In front of the tavern, a big notice board. The wow: the first touch,
// ding ding ding! three notices fly in from the sky and pin themselves on the board (toc, toc, toc), confetti.
// A request: tap its notice to hear its little funny story (pictures, never words to read), "J'y vais !", then
// the golden arrow leads to the parcel (by the vegetable garden, the cats' basket, the cauldron…): spell the
// thing (CAROTTE, LAINE…) and it jumps into the hero's arms; take it to the villager, a word, and the villager
// does a joy dance. Session 1: three requests (Gaspard's carrot, Lili's wool, Bastien's moustache: he puts it on
// upside down). The travelling merchant and his two llamas then stop in front of the tavern: three rare things
// for stars and a word; the llamas spit (Ptou !) when touched. Session 2: three new requests and the mystery
// request (« BIP. UNE FLEUR. ») whose reward is a surprise: Fer comes to the board, it was him, and he gives the
// "Héros du village" outfit. Every request makes the village's reputation grow: at 10 (three new requests a
// day after the first seven), a statue of the hero appears on the square.
// Merged vertex-coloured meshes; the board's face is one canvas texture; everything is hidden far from the tavern.
import * as THREE from 'three';
import { model } from './fauna.js';

export const BOARD = { x: -8.8, z: 13.1 }; // in front of the tavern, right of the door (the door is at x −13)
export const CART = { x: -18.4, z: 16.2 }; // the travelling merchant's cart, left of the tavern door
export const PEDDLER = { x: -16.6, z: 17.0 }; // where the merchant stands
export const LLAMAS = [{ x: -21.2, z: 16.0 }, { x: -19.8, z: 17.8 }];
export const STATUE = { x: -3.1, z: 4.7 }; // on the village square, by the fountain
export const BOARD_RY = 0.6; // (turned towards the game's camera, which looks from the south-east)
export const HEN_AT = { x: BOARD.x + 0.45 * Math.cos(BOARD_RY), z: BOARD.z - 0.45 * Math.sin(BOARD_RY) }; // Cocotte, perched on top of the board
export const REP_STATUE = 10;
export const SHOP_PRICE = 5;

// Where the parcels wait (next to the places of the earlier releases).
export const SPOTS = {
  garden: { x: 1.0, z: 24.2 }, // the vegetable garden (J19)
  farm: { x: 28.0, z: 45.9 }, // the shepherd's bench (J15)
  fish: { x: 13.4, z: 16.0 }, // the fishmonger's crate (J18)
  basket: { x: 11.0, z: 18.6 }, // the cats' basket (J18)
  pot: { x: -1.4, z: 13.2 }, // the cauldron, in the cottage (J20)
  square: { x: 2.6, z: -2.7 }, // by the fountain
};
// The things to bring: a picture and the word to spell (in each language).
export const ITEMS = {
  carotte: { pic: '🥕', fr: 'carotte', en: 'carrot', the: { fr: 'la carotte', en: 'the carrot' } },
  laine: { pic: '🧶', fr: 'laine', en: 'wool', the: { fr: 'la laine', en: 'the wool' } },
  moustache: { pic: '🥸', fr: 'moustache', en: 'moustache', the: { fr: 'la moustache', en: 'the moustache' } },
  poisson: { pic: '🐟', fr: 'poisson', en: 'fish', the: { fr: 'le poisson', en: 'the fish' }, m: true },
  soupe: { pic: '🥣', fr: 'soupe', en: 'soup', the: { fr: 'la soupe', en: 'the soup' } },
  citrouille: { pic: '🎃', fr: 'citrouille', en: 'pumpkin', the: { fr: 'la citrouille', en: 'the pumpkin' } },
  fleur: { pic: '🌸', fr: 'fleur', en: 'flower', the: { fr: 'la fleur', en: 'the flower' } },
};
// The villagers who ask (their NPC id in the village) and their picture.
export const WHO = {
  barkeep: '🧔', patron: '👧', guard: '💂', merchant: '👩', mage: '🧙', fer: '❓',
};
// The requests: session 1, session 2 (with the mystery one), then three a day from the extras.
export const REQUESTS = [
  { id: 'q-gaspard', part: 1, who: 'barkeep', item: 'carotte', spot: 'garden' },
  { id: 'q-lili', part: 1, who: 'patron', item: 'laine', spot: 'farm' },
  { id: 'q-bastien', part: 1, who: 'guard', item: 'moustache', spot: 'basket' },
  { id: 'q-rosa', part: 2, who: 'merchant', item: 'poisson', spot: 'fish' },
  { id: 'q-alaric', part: 2, who: 'mage', item: 'soupe', spot: 'pot' },
  { id: 'q-lili2', part: 2, who: 'patron', item: 'citrouille', spot: 'garden' },
  { id: 'q-mystere', part: 2, who: 'fer', item: 'fleur', spot: 'square', mystery: true },
  { id: 'x-bastien', part: 3, who: 'guard', item: 'poisson', spot: 'fish' },
  { id: 'x-rosa', part: 3, who: 'merchant', item: 'carotte', spot: 'garden' },
  { id: 'x-gaspard', part: 3, who: 'barkeep', item: 'laine', spot: 'farm' },
  { id: 'x-alaric', part: 3, who: 'mage', item: 'citrouille', spot: 'garden' },
  { id: 'x-lili', part: 3, who: 'patron', item: 'soupe', spot: 'pot' },
  { id: 'x-rosa2', part: 3, who: 'merchant', item: 'fleur', spot: 'square' },
];
// The travelling merchant's three rare things.
export const GOODS = [
  { id: 'pomme', pic: '🍎', fr: 'pomme', en: 'apple', power: 'giant' },
  { id: 'plume', pic: '🪶', fr: 'plume', en: 'feather', power: 'glide' },
  { id: 'bonbon', pic: '💛', fr: 'bonbon', en: 'candy', heart: true },
];

export const QX = {
  fr: {
    name: 'Le tableau des quêtes', board: 'Tableau des quêtes', parcel: 'Colis', peddler: 'Le marchand', llama: 'Lama', statueLabel: 'Ta statue',
    who: { barkeep: 'Gaspard', patron: 'Lili', guard: 'Bastien', merchant: 'Rosa', mage: 'Alaric', fer: '???' },
    boardSay: 'Le tableau des quêtes de la taverne ! Touche-le : les villageois ont besoin de toi.',
    wow: 'Ding, ding, ding ! Trois demandes arrivent sur le tableau ! Toc, toc, toc ! Les villageois ont besoin de toi !',
    title: '📋 Tableau des quêtes', instr: 'Touche une demande pour l’écouter, puis « J’y vais ! »',
    go: '🏃 J’y vais !', close: 'Fermer', doing: 'En cours…', done: 'Réussi ✓',
    story: {
      'q-gaspard': 'Gaspard le tavernier a renversé sa soupe… sur la tête du chat ! Pour en refaire, il lui faut une carotte. Elle t’attend au potager.',
      'q-lili': 'Lili tricote une écharpe pour son escargot. Mais elle n’a plus de laine ! Va en chercher chez le berger, à la ferme.',
      'q-bastien': 'Bastien le garde a éternué si fort que sa moustache s’est envolée ! Elle est tombée dans le panier des chats.',
      'q-rosa': 'Le chat de Rosa la marchande ne ronronne plus ! Il ronronnera pour un poisson. Va à la caisse du poissonnier.',
      'q-alaric': 'Alaric a goûté sa nouvelle potion : elle a un goût de vieille chaussette ! Il lui faut une bonne soupe. Va à la marmite de ta chaumière.',
      'q-lili2': 'Lili veut se déguiser en citrouille pour la fête. Il lui faut une vraie citrouille, pour le chapeau ! Elle est au potager.',
      'q-mystere': 'Une demande mystère ! Quelqu’un a laissé un petit mot : « BIP. UNE FLEUR. MERCI. BIP. » Qui est-ce ? La fleur pousse près de la fontaine. Rapporte-la au tableau. La récompense est une surprise !',
      'x-bastien': 'Bastien le garde veut apprendre à pêcher… mais il a peur des poissons ! Apporte-lui un poisson pour s’entraîner.',
      'x-rosa': 'Rosa la marchande fait un bonhomme de neige. Il lui manque le nez : une carotte, au potager !',
      'x-gaspard': 'Gaspard le tavernier a froid aux oreilles. Il veut de la laine pour un bonnet. Va chez le berger, à la ferme.',
      'x-alaric': 'Alaric veut changer une citrouille en carrosse… pour aller à la boulangerie ! Elle est au potager.',
      'x-lili': 'Lili a un rhume. Atchoum ! Une bonne soupe chaude, et ça ira mieux. Va à la marmite de ta chaumière.',
      'x-rosa2': 'Rosa la marchande veut une fleur pour sa boutique. Elle pousse près de la fontaine.',
    },
    going: () => 'C’est parti ! Suis la flèche dorée jusqu’au colis !',
    parcelSay: (item) => `Un colis pour le tableau des quêtes ! Touche-le et épelle « ${item} ».`,
    fetchTitle: (pic) => `${pic} Le colis`, fetchInstr: 'Épelle ce qu’il y a dans le colis !', fetchLead: 'Dans le colis :',
    got: (the, name, m) => `Hop ! ${the[0].toUpperCase()}${the.slice(1)} est dans tes bras ! Porte-${m ? 'le' : 'la'} à ${name} : suis la flèche !`,
    gotBoard: (the, m) => `Hop ! ${the[0].toUpperCase()}${the.slice(1)} est dans tes bras ! Rapporte-${m ? 'le' : 'la'} au tableau des quêtes : suis la flèche !`,
    giveTitle: (name) => `🎁 Pour ${name}`, giveInstr: 'Épelle le mot, et donne le colis !', giveLead: 'Pour donner le colis :',
    wait: (name, the) => `${name} attend : « As-tu trouvé ${the} ? » Suis la flèche dorée !`,
    thanks: {
      'q-gaspard': 'Merci ! Une belle carotte ! Le chat, lui, préfère le poisson… Youpi !',
      'q-lili': 'Merci ! Mon escargot aura chaud au cou… enfin, s’il trouve son cou ! Youpi !',
      'q-bastien': 'Ma moustache ! Merci ! Je la remets…',
      'q-rosa': 'Rrrrrron… Il ronronne comme un tracteur ! Merci ! Youpi !',
      'q-alaric': 'Slurp ! Ah, c’est bien meilleur que ma potion ! Merci ! Youpi !',
      'q-lili2': 'Je suis la plus belle citrouille du village ! Merci ! Youpi !',
      'x-bastien': 'Euh… il bouge ! Au secours ! Ah non, c’est moi qui tremble. Merci ! Youpi !',
      'x-rosa': 'Le bonhomme de neige a un nez ! Il est content, et moi aussi ! Youpi !',
      'x-gaspard': 'Mes oreilles vont avoir chaud ! Merci ! Youpi !',
      'x-alaric': 'Abracadabra… Oups, c’est toujours une citrouille. Merci quand même ! Youpi !',
      'x-lili': 'Atchoum ! Slurp… Ça va déjà mieux ! Merci ! Youpi !',
      'x-rosa2': 'Elle sent si bon ! Merci ! Youpi !',
    },
    upside: 'Oh ! Elle est à l’envers ! Hi hi ! Bastien a l’air tout triste…',
    rightway: 'Voilà, c’est mieux ! Bastien sourit sous sa moustache. Youpi !',
    dance: (name) => `${name} fait la danse de la joie !`,
    rep: (n) => `La réputation du village monte : ${n} étoile${n > 1 ? 's' : ''} sur ${REP_STATUE} !`,
    left: (k) => `Encore ${k} demande${k > 1 ? 's' : ''} sur le tableau !`,
    done1: 'Les trois demandes sont réussies ! Bravo ! Reviens bientôt : de nouvelles demandes arriveront sur le tableau…',
    soon1: 'Reviens bientôt : de nouvelles demandes arriveront sur le tableau !',
    partTwo: 'Ding, ding ! Quatre nouvelles demandes sur le tableau des quêtes… et l’une d’elles est une demande mystère ! Va voir !',
    mysteryGive: 'Pour la demande mystère : épelle le mot, et pose la fleur sur le tableau !',
    ferCome: 'BIP… BIP… Quelqu’un arrive…',
    ferReveal: 'BIP ! C’ÉTAIT MOI ! FER ! UNE FLEUR ! MERCI ! Fer t’offre la récompense mystère : la tenue « Héros du village » !',
    done2: 'Toutes les demandes sont réussies ! Le village t’adore ! Reviens demain : trois nouvelles demandes t’attendront sur le tableau.',
    newDay: 'Trois nouvelles demandes sur le tableau des quêtes !',
    noneToday: 'Toutes les demandes du jour sont réussies ! Reviens demain : il y en aura d’autres.',
    statue: 'Hourra ! Le village est si content qu’il a fait une statue de toi, sur la place ! Va la voir !',
    statueSay: 'C’est toi ! La statue du héros du village. Tout le monde la regarde !',
    statueSoon: (n) => `Encore ${n} demande${n > 1 ? 's' : ''}, et le village te fera une surprise sur la place !`,
    peddlerCome: 'Ding, ding ! Le marchand ambulant et ses deux lamas arrivent devant la taverne ! Va voir ses trésors.',
    peddlerSay: 'Bonjour ! Je suis le marchand ambulant. Touche-moi pour voir mes trésors !',
    shopTitle: '🦙 Le marchand ambulant', shopInstr: 'Touche un trésor pour l’écouter, puis « Acheter » !',
    buy: (p) => `🛒 Acheter (${p} ★)`, bought: 'Acheté ✓', noStars: (p) => `Il te faut ${p} étoiles ! Épelle des mots pour en gagner.`,
    goods: {
      pomme: 'La pomme de géant : croque-la, et tu deviens un géant !',
      plume: 'La plume magique : avec elle, tu peux planer comme un oiseau !',
      bonbon: 'Le bonbon cœur doré : il te donne un cœur doré en plus !',
    },
    buyTitle: (pic) => `${pic} Le trésor`, buyInstr: 'Épelle le trésor pour l’acheter !', buyLead: 'Le trésor :',
    boughtSay: { pomme: 'Croc ! Tu deviens un géant !', plume: 'Wouf ! La plume te fait planer !', bonbon: 'Miam ! Un cœur doré en plus !' },
    deal: 'Marché conclu ! Merci !',
    soldOut: 'Tu as tous mes trésors ! Je reviendrai demain avec d’autres.',
    llamaNames: ['Pompon', 'Frisette'],
    spit: [
      (n) => `Ptou ! ${n} t’a craché dessus ! Beurk ! Hi hi !`,
      (n, d) => (d ? `Ptou ! ${n} a craché sur ${d} ! ${d} s’ébroue : brrrr !` : `Ptou ! ${n} a craché sur le chapeau du marchand ! Hi hi !`),
      (n) => `Ptou ! ${n} a craché sur le chapeau du marchand ! « Encore ! », soupire le marchand.`,
    ],
    cocotte: 'Cot cot ! Cocotte était sur le tableau, à côté de son avis de recherche ! La voilà retrouvée !',
    notYet: 'touche le tableau, devant la taverne.',
    lines1: (n, N) => `📋 Demandes réussies : ${n}/${N}`,
    lines2: (n, N, myst) => `📋 Nouvelles demandes : ${n}/${N} · ❓ Demande mystère ${myst ? '✓' : '…'}`,
    linesRep: (n, statue) => `⭐ Réputation du village : ${Math.min(n, REP_STATUE)}/${REP_STATUE}${statue ? ' · 🗿 Ta statue est sur la place !' : ''}`,
    linesShop: (n, spits) => `🦙 Trésors du marchand : ${n}${spits ? ` · Ptou ! ${spits}` : ''}`,
    letter: (L, w) => `La lettre ${L}… comme dans ${w}.`,
  },
  en: {
    name: 'The quest board', board: 'Quest board', parcel: 'Parcel', peddler: 'The merchant', llama: 'Llama', statueLabel: 'Your statue',
    who: { barkeep: 'Gaspard', patron: 'Lili', guard: 'Bastien', merchant: 'Rosa', mage: 'Alaric', fer: '???' },
    boardSay: 'The tavern’s quest board! Touch it: the villagers need you.',
    wow: 'Ding, ding, ding! Three requests arrive on the board! Knock, knock, knock! The villagers need you!',
    title: '📋 Quest board', instr: 'Touch a request to hear it, then “Let’s go!”',
    go: '🏃 Let’s go!', close: 'Close', doing: 'In progress…', done: 'Done ✓',
    story: {
      'q-gaspard': 'Gaspard the innkeeper spilled his soup… on the cat’s head! To make more, he needs a carrot. It is waiting at the vegetable garden.',
      'q-lili': 'Lili is knitting a scarf for her snail. But she has no more wool! Go and get some from the shepherd, at the farm.',
      'q-bastien': 'Bastien the guard sneezed so hard that his moustache flew away! It fell into the cats’ basket.',
      'q-rosa': 'Rosa the merchant’s cat doesn’t purr any more! It will purr for a fish. Go to the fishmonger’s crate.',
      'q-alaric': 'Alaric tasted his new potion: it tastes like an old sock! He needs a good soup. Go to the cauldron in your cottage.',
      'q-lili2': 'Lili wants to dress up as a pumpkin for the party. She needs a real pumpkin, for the hat! It is at the vegetable garden.',
      'q-mystere': 'A mystery request! Someone left a little note: “BEEP. A FLOWER. THANK YOU. BEEP.” Who is it? The flower grows by the fountain. Bring it back to the board. The reward is a surprise!',
      'x-bastien': 'Bastien the guard wants to learn to fish… but he is afraid of fish! Bring him a fish to practise.',
      'x-rosa': 'Rosa the merchant is making a snowman. It needs a nose: a carrot, from the vegetable garden!',
      'x-gaspard': 'Gaspard the innkeeper has cold ears. He wants wool for a hat. Go to the shepherd, at the farm.',
      'x-alaric': 'Alaric wants to turn a pumpkin into a carriage… to go to the bakery! It is at the vegetable garden.',
      'x-lili': 'Lili has a cold. Atchoo! A good hot soup, and she’ll feel better. Go to the cauldron in your cottage.',
      'x-rosa2': 'Rosa the merchant wants a flower for her shop. It grows by the fountain.',
    },
    going: () => 'Off you go! Follow the golden arrow to the parcel!',
    parcelSay: (item) => `A parcel for the quest board! Touch it and spell “${item}”.`,
    fetchTitle: (pic) => `${pic} The parcel`, fetchInstr: 'Spell what is in the parcel!', fetchLead: 'In the parcel:',
    got: (the, name) => `Hop! ${the[0].toUpperCase()}${the.slice(1)} is in your arms! Take it to ${name}: follow the arrow!`,
    gotBoard: (the) => `Hop! ${the[0].toUpperCase()}${the.slice(1)} is in your arms! Bring it back to the quest board: follow the arrow!`,
    giveTitle: (name) => `🎁 For ${name}`, giveInstr: 'Spell the word, and give the parcel!', giveLead: 'To give the parcel:',
    wait: (name, the) => `${name} is waiting: “Have you found ${the}?” Follow the golden arrow!`,
    thanks: {
      'q-gaspard': 'Thank you! A lovely carrot! The cat prefers fish, though… Hooray!',
      'q-lili': 'Thank you! My snail will have a warm neck… if he can find his neck! Hooray!',
      'q-bastien': 'My moustache! Thank you! I’ll put it back on…',
      'q-rosa': 'Purrrrr… It purrs like a tractor! Thank you! Hooray!',
      'q-alaric': 'Slurp! Ah, that’s much better than my potion! Thank you! Hooray!',
      'q-lili2': 'I am the most beautiful pumpkin in the village! Thank you! Hooray!',
      'x-bastien': 'Er… it’s moving! Help! Oh no, it’s me shaking. Thank you! Hooray!',
      'x-rosa': 'The snowman has a nose! He is happy, and so am I! Hooray!',
      'x-gaspard': 'My ears will be warm! Thank you! Hooray!',
      'x-alaric': 'Abracadabra… Oops, it’s still a pumpkin. Thank you anyway! Hooray!',
      'x-lili': 'Atchoo! Slurp… I feel better already! Thank you! Hooray!',
      'x-rosa2': 'It smells so nice! Thank you! Hooray!',
    },
    upside: 'Oh! It’s upside down! Hee hee! Bastien looks so sad…',
    rightway: 'There, that’s better! Bastien smiles under his moustache. Hooray!',
    dance: (name) => `${name} does a happy dance!`,
    rep: (n) => `The village’s reputation grows: ${n} star${n > 1 ? 's' : ''} out of ${REP_STATUE}!`,
    left: (k) => `${k} more request${k > 1 ? 's' : ''} on the board!`,
    done1: 'All three requests are done! Well done! Come back soon: new requests will arrive on the board…',
    soon1: 'Come back soon: new requests will arrive on the board!',
    partTwo: 'Ding, ding! Four new requests on the quest board… and one of them is a mystery request! Go and see!',
    mysteryGive: 'For the mystery request: spell the word, and put the flower on the board!',
    ferCome: 'BEEP… BEEP… Someone is coming…',
    ferReveal: 'BEEP! IT WAS ME! IRON! A FLOWER! THANK YOU! Iron gives you the mystery reward: the “Village hero” outfit!',
    done2: 'All the requests are done! The village loves you! Come back tomorrow: three new requests will be waiting on the board.',
    newDay: 'Three new requests on the quest board!',
    noneToday: 'All of today’s requests are done! Come back tomorrow: there will be more.',
    statue: 'Hooray! The village is so happy that it made a statue of you, on the square! Go and see it!',
    statueSay: 'It’s you! The statue of the village hero. Everybody is looking at it!',
    statueSoon: (n) => `${n} more request${n > 1 ? 's' : ''}, and the village will give you a surprise on the square!`,
    peddlerCome: 'Ding, ding! The travelling merchant and his two llamas arrive in front of the tavern! Go and see his treasures.',
    peddlerSay: 'Hello! I am the travelling merchant. Touch me to see my treasures!',
    shopTitle: '🦙 The travelling merchant', shopInstr: 'Touch a treasure to hear it, then “Buy”!',
    buy: (p) => `🛒 Buy (${p} ★)`, bought: 'Bought ✓', noStars: (p) => `You need ${p} stars! Spell words to earn some.`,
    goods: {
      pomme: 'The giant’s apple: bite it, and you become a giant!',
      plume: 'The magic feather: with it, you can glide like a bird!',
      bonbon: 'The golden heart candy: it gives you an extra golden heart!',
    },
    buyTitle: (pic) => `${pic} The treasure`, buyInstr: 'Spell the treasure to buy it!', buyLead: 'The treasure:',
    boughtSay: { pomme: 'Crunch! You become a giant!', plume: 'Whoosh! The feather makes you glide!', bonbon: 'Yum! An extra golden heart!' },
    deal: 'It’s a deal! Thank you!',
    soldOut: 'You have all my treasures! I’ll come back tomorrow with more.',
    llamaNames: ['Pompom', 'Curly'],
    spit: [
      (n) => `Ptoo! ${n} spat on you! Yuck! Hee hee!`,
      (n, d) => (d ? `Ptoo! ${n} spat on ${d}! ${d} shakes: brrrr!` : `Ptoo! ${n} spat on the merchant’s hat! Hee hee!`),
      (n) => `Ptoo! ${n} spat on the merchant’s hat! “Again!”, sighs the merchant.`,
    ],
    cocotte: 'Cluck cluck! Cocotte was on the board, next to her “wanted” poster! Found her!',
    notYet: 'touch the board, in front of the tavern.',
    lines1: (n, N) => `📋 Requests done: ${n}/${N}`,
    lines2: (n, N, myst) => `📋 New requests: ${n}/${N} · ❓ Mystery request ${myst ? '✓' : '…'}`,
    linesRep: (n, statue) => `⭐ Village reputation: ${Math.min(n, REP_STATUE)}/${REP_STATUE}${statue ? ' · 🗿 Your statue is on the square!' : ''}`,
    linesShop: (n, spits) => `🦙 Merchant’s treasures: ${n}${spits ? ` · Ptoo! ${spits}` : ''}`,
    letter: (L, w) => `The letter ${L}… as in ${w}.`,
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const easeOut = (k) => 1 - (1 - k) * (1 - k);

// A llama: cream or brown, a long neck, a striped blanket and pompoms.
function llamaGeo(col, dark) {
  return model([
    [0.5, 0.48, 0.95, col, 0, 0.95, 0], [0.24, 0.7, 0.24, col, 0, 1.45, 0.38], [0.26, 0.24, 0.4, col, 0, 1.86, 0.48],
    [0.14, 0.1, 0.08, dark, 0, 1.8, 0.7], [0.06, 0.16, 0.06, col, -0.08, 2.05, 0.38], [0.06, 0.16, 0.06, col, 0.08, 2.05, 0.38],
    [0.05, 0.05, 0.02, 0x111111, -0.09, 1.92, 0.68], [0.05, 0.05, 0.02, 0x111111, 0.09, 1.92, 0.68],
    [0.12, 0.72, 0.12, col, -0.16, 0.36, 0.34], [0.12, 0.72, 0.12, col, 0.16, 0.36, 0.34], [0.12, 0.72, 0.12, col, -0.16, 0.36, -0.34], [0.12, 0.72, 0.12, col, 0.16, 0.36, -0.34],
    [0.54, 0.06, 0.5, 0xd8302a, 0, 1.2, 0], [0.55, 0.06, 0.5, 0xf6d63a, 0, 1.15, 0], [0.56, 0.06, 0.5, 0x3a78e0, 0, 1.1, 0],
    [0.08, 0.08, 0.08, 0xff7ab0, -0.3, 1.05, 0.22], [0.08, 0.08, 0.08, 0x3ab85a, 0.3, 1.05, -0.22], [0.08, 0.08, 0.08, 0xff8a2a, 0.3, 1.05, 0.22], [0.08, 0.08, 0.08, 0xa050d8, -0.3, 1.05, -0.22],
    [0.12, 0.12, 0.14, col, 0, 1.05, -0.5],
  ]);
}
// The travelling merchant: a big green hat with a feather, a purple coat, a backpack.
function peddlerGeo() {
  return model([
    [0.16, 0.7, 0.18, 0x3a3a52, -0.11, 0.35, 0], [0.16, 0.7, 0.18, 0x3a3a52, 0.11, 0.35, 0],
    [0.5, 0.62, 0.3, 0x7a3aa8, 0, 1.02, 0], [0.52, 0.08, 0.32, 0xf2c84b, 0, 0.78, 0],
    [0.14, 0.56, 0.16, 0x7a3aa8, -0.33, 1.02, 0.02], [0.14, 0.56, 0.16, 0x7a3aa8, 0.33, 1.02, 0.02],
    [0.12, 0.12, 0.12, 0xf0c8a0, -0.33, 0.7, 0.04], [0.12, 0.12, 0.12, 0xf0c8a0, 0.33, 0.7, 0.04],
    [0.4, 0.4, 0.38, 0xf0c8a0, 0, 1.55, 0], [0.06, 0.06, 0.02, 0x111111, -0.09, 1.6, 0.2], [0.06, 0.06, 0.02, 0x111111, 0.09, 1.6, 0.2],
    [0.3, 0.07, 0.03, 0x6a3a1a, 0, 1.47, 0.2], [0.42, 0.14, 0.06, 0x8a5a32, 0, 1.4, 0.18],
    [0.8, 0.05, 0.8, 0x2f7a44, 0, 1.78, 0], [0.42, 0.28, 0.42, 0x2f7a44, 0, 1.94, 0], [0.44, 0.06, 0.44, 0xd8302a, 0, 1.84, 0],
    [0.04, 0.44, 0.1, 0xff5a8a, 0.18, 2.12, -0.08], [0.04, 0.3, 0.08, 0xffd84a, 0.2, 2.18, -0.1],
    [0.44, 0.5, 0.24, 0x8a5a32, 0, 1.08, -0.26], [0.36, 0.1, 0.28, 0x6a4428, 0, 1.36, -0.26],
  ]);
}
// The cart: wooden box, two wheels, a striped awning, pots and rolls of cloth.
function cartGeo() {
  const b = [
    [1.8, 0.5, 1.0, 0x8a5a32, 0, 0.75, 0], [1.9, 0.08, 1.1, 0x6a4428, 0, 1.02, 0],
    [0.12, 0.7, 0.7, 0x4a3020, 0, 0.35, 0.58], [0.12, 0.7, 0.7, 0x4a3020, 0, 0.35, -0.58], [0.7, 0.12, 0.7, 0x4a3020, 0, 0.35, 0.58], [0.7, 0.12, 0.7, 0x4a3020, 0, 0.35, -0.58],
    [0.08, 1.3, 0.08, 0x6a4428, -0.85, 1.65, 0.45], [0.08, 1.3, 0.08, 0x6a4428, 0.85, 1.65, 0.45], [0.08, 1.3, 0.08, 0x6a4428, -0.85, 1.65, -0.45], [0.08, 1.3, 0.08, 0x6a4428, 0.85, 1.65, -0.45],
    [1.4, 0.08, 0.08, 0x6a4428, 1.55, 0.6, 0.3], [1.4, 0.08, 0.08, 0x6a4428, 1.55, 0.6, -0.3],
    [0.3, 0.3, 0.3, 0xd8302a, -0.5, 1.2, 0.2], [0.26, 0.26, 0.26, 0x3a78e0, -0.1, 1.18, -0.2], [0.6, 0.18, 0.18, 0xf6d63a, 0.4, 1.15, 0.2], [0.6, 0.18, 0.18, 0x3ab85a, 0.4, 1.15, -0.15],
    [0.2, 0.36, 0.2, 0xb87a4a, 0.2, 1.24, 0.1],
  ];
  for (let i = 0; i < 6; i++) b.push([0.34, 0.06, 1.12, i % 2 ? 0xffffff : 0xd8302a, -0.85 + i * 0.34, 2.33 + (i < 3 ? i : 5 - i) * 0.04, 0]);
  return model(b);
}
// The board: two posts, a frame, a little roof.
function boardGeo() {
  return model([
    [0.14, 2.1, 0.14, 0x6a4428, -0.86, 1.05, 0], [0.14, 2.1, 0.14, 0x6a4428, 0.86, 1.05, 0],
    [1.82, 1.26, 0.1, 0x8a5a32, 0, 1.4, -0.04], [1.94, 0.1, 0.16, 0x6a4428, 0, 2.06, 0], [1.94, 0.1, 0.16, 0x6a4428, 0, 0.75, 0],
    [2.1, 0.06, 0.5, 0x7a2a22, 0, 2.18, 0], [1.6, 0.06, 0.3, 0x8a3a2a, 0, 2.26, 0],
  ]);
}
// The statue of the hero, on its pedestal (stone, with a golden star).
function statueGeo() {
  const S = 0xd8d4c8, D = 0xb8b4a8;
  return model([
    [1.5, 0.5, 1.5, 0x9a968c, 0, 0.25, 0], [1.2, 0.5, 1.2, 0xaaa69c, 0, 0.75, 0], [0.5, 0.2, 0.04, 0xf2c84b, 0, 0.78, 0.62],
    [0.22, 0.8, 0.26, D, -0.14, 1.4, 0], [0.22, 0.8, 0.26, D, 0.14, 1.4, 0], [0.62, 0.72, 0.36, S, 0, 2.15, 0],
    [0.2, 0.72, 0.22, S, -0.42, 2.15, 0], [0.2, 0.72, 0.22, S, 0.42, 2.55, 0.18], [0.56, 0.56, 0.56, S, 0, 2.8, 0],
    [0.6, 0.12, 0.6, 0xf2c84b, 0, 3.12, 0], [0.12, 0.16, 0.12, 0xf2c84b, -0.22, 3.24, 0.22], [0.12, 0.16, 0.12, 0xf2c84b, 0.22, 3.24, 0.22], [0.12, 0.16, 0.12, 0xf2c84b, 0, 3.24, -0.22],
    [0.66, 0.9, 0.08, 0xc8c4b8, 0, 2.1, -0.24], [0.08, 0.6, 0.08, D, 0.42, 3.1, 0.24],
  ]);
}

// The board's face, drawn on a canvas: the notices, Cocotte's wanted poster, the reputation stars.
function drawFace(ctx, st) {
  const W = 512, H = 352;
  ctx.fillStyle = '#c99a5a'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 97) % W, (i * 53) % H, 6, 4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Cocotte's wanted poster (left).
  ctx.save(); ctx.translate(70, 120); ctx.rotate(-0.06);
  ctx.fillStyle = '#f4e4b8'; ctx.fillRect(-56, -84, 112, 168);
  ctx.fillStyle = '#7a2a12'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(st.lang === 'en' ? 'WANTED' : 'AVIS DE', 0, -66); ctx.fillText(st.lang === 'en' ? '' : 'RECHERCHE', 0, -50);
  ctx.font = '58px serif'; ctx.fillText('🐔', 0, 4);
  ctx.font = 'bold 18px sans-serif'; ctx.fillText('COCOTTE', 0, 54);
  if (st.henFound) { ctx.strokeStyle = '#2a9a3a'; ctx.lineWidth = 6; ctx.strokeRect(-46, -30, 92, 66); ctx.fillStyle = '#2a9a3a'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('✓', 34, 70); }
  ctx.fillStyle = '#d8302a'; ctx.beginPath(); ctx.arc(0, -80, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // The notices.
  const slots = st.notes ?? [];
  slots.forEach((n, i) => {
    const x = 196 + (i % 2) * 150, y = 92 + Math.floor(i / 2) * 150;
    if (slots.length === 3 && i === 2) { /* (a third one under the first two, in the middle) */ }
    const cx = slots.length === 3 && i === 2 ? 271 : x, cy = y;
    ctx.save(); ctx.translate(cx + 30, cy); ctx.rotate(((i * 37) % 7 - 3) * 0.015);
    ctx.fillStyle = n.mystery ? '#ffe9a8' : '#fffaf0'; ctx.fillRect(-62, -64, 124, 128);
    ctx.font = '46px serif'; ctx.fillText(n.who, -24, -16); ctx.fillText(n.pic, 28, -16);
    ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#3a2a1a'; ctx.fillText(n.name, 0, 36);
    if (n.done) { ctx.fillStyle = 'rgba(42,154,58,0.85)'; ctx.font = 'bold 54px sans-serif'; ctx.fillText('✓', 36, 32); }
    if (n.active) { ctx.strokeStyle = '#f2a03a'; ctx.lineWidth = 6; ctx.strokeRect(-60, -62, 120, 124); }
    ctx.fillStyle = '#d8302a'; ctx.beginPath(); ctx.arc(0, -58, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // The reputation stars (bottom).
  ctx.font = '22px serif';
  for (let i = 0; i < REP_STATUE; i++) { ctx.globalAlpha = i < st.rep ? 1 : 0.28; ctx.fillText('⭐', 160 + i * 32, H - 22); }
  ctx.globalAlpha = 1;
}

export class QuestBoard {
  constructor(s) {
    this.s = s;
    this.t = 0;
    const gy = (x, z) => s.groundAt(x, z);
    // The board, its face (a canvas), the three notices that fly in for the wow.
    this.root = new THREE.Group();
    this.root.position.set(BOARD.x, gy(BOARD.x, BOARD.z), BOARD.z);
    this.root.rotation.y = BOARD_RY;
    s.scene.add(this.root);
    const frame = new THREE.Mesh(boardGeo(), MAT);
    frame.castShadow = true;
    this.root.add(frame);
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512; this.canvas.height = 352;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.17), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.9 }));
    this.face.position.set(0, 1.4, 0.02);
    this.root.add(this.face);
    this.faceState = '';
    this.notes = [0, 1, 2].map(() => { const m = new THREE.Mesh(model([[0.42, 0.42, 0.02, 0xfffaf0, 0, 0, 0], [0.06, 0.06, 0.04, 0xd8302a, 0, 0.17, 0.02]]), MAT); m.visible = false; s.scene.add(m); return m; });
    this.noteFly = null;
    s.collidables.push({ x: BOARD.x, z: BOARD.z, r: 0.75 });
    this.boardObj = s._addInteractable({ kind: 'questboard', worldPos: new THREE.Vector3(BOARD.x + Math.sin(BOARD_RY) * 0.3, this.root.position.y, BOARD.z + Math.cos(BOARD_RY) * 0.3), iconY: 3.3, reach: 2.6, hitRadius: 1.0 });
    // The parcel to fetch (one at a time) and the thing carried over the hero's head.
    this.parcel = new THREE.Group();
    this.parcel.add(new THREE.Mesh(model([[0.5, 0.4, 0.5, 0xc8925a, 0, 0.2, 0], [0.52, 0.06, 0.1, 0xd8302a, 0, 0.41, 0], [0.1, 0.06, 0.52, 0xd8302a, 0, 0.41, 0], [0.16, 0.12, 0.16, 0xd8302a, 0, 0.48, 0]]), MAT));
    this.parcelPic = this.picSprite('🎁');
    this.parcelPic.position.set(0, 1.0, 0);
    this.parcel.add(this.parcelPic);
    this.parcel.visible = false;
    s.scene.add(this.parcel);
    this.parcelObj = s._addInteractable({ kind: 'qparcel', worldPos: new THREE.Vector3(0, -50, 0), iconY: 1.3, reach: 2.4, hitRadius: 0.7, active: false });
    this.setSpot(this.parcelObj, false);
    this.carry = this.picSprite('🎁');
    this.carry.scale.setScalar(0.62);
    this.carry.visible = false;
    s.scene.add(this.carry);
    this.parcelHop = null;
    // The travelling merchant, his cart and his two llamas (they arrive walking from the west).
    this.cart = new THREE.Mesh(cartGeo(), MAT);
    this.cart.position.set(CART.x, gy(CART.x, CART.z), CART.z);
    this.cart.rotation.y = 0.15;
    this.cart.castShadow = true;
    this.peddler = new THREE.Mesh(peddlerGeo(), MAT);
    this.peddler.castShadow = true;
    this.llamas = [llamaGeo(0xf2e6cc, 0x6a5a4a), llamaGeo(0x9a6a42, 0x3a2a1a)].map((g) => { const m = new THREE.Mesh(g, MAT); m.castShadow = true; return m; });
    for (const m of [this.cart, this.peddler, ...this.llamas]) { m.visible = false; s.scene.add(m); }
    this.peddlerObj = s._addInteractable({ kind: 'peddler', worldPos: new THREE.Vector3(PEDDLER.x, 0, PEDDLER.z), iconY: 2.6, reach: 2.4, hitRadius: 0.8, active: false });
    this.llamaObjs = LLAMAS.map((l, i) => s._addInteractable({ kind: 'llama', llama: i, worldPos: new THREE.Vector3(l.x, 0, l.z), iconY: 2.5, reach: 2.4, hitRadius: 0.9, active: false }));
    for (const o of [this.peddlerObj, ...this.llamaObjs]) this.setSpot(o, false);
    this.walk = null;
    this.here = false;
    this.spitBall = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.3 }));
    this.spitBall.visible = false;
    s.scene.add(this.spitBall);
    this.spit = null;
    this.llamaLook = [0, 0];
    // The statue of the hero (after ten requests).
    this.statue = new THREE.Mesh(statueGeo(), MAT);
    this.statue.castShadow = true;
    this.statue.position.set(STATUE.x, gy(STATUE.x, STATUE.z), STATUE.z);
    this.statue.visible = false;
    s.scene.add(this.statue);
    this.statueDrop = null;
    this.statueObj = s._addInteractable({ kind: 'qstatue', worldPos: this.statue.position.clone(), iconY: 3.8, reach: 2.6, hitRadius: 1.0, active: false });
    this.setSpot(this.statueObj, false);
    // The villagers who dance (an NPC hops and spins).
    this.dances = [];
    this.stache = null;
    for (const m of [this.root, this.parcel, this.cart, this.peddler, ...this.llamas, this.statue, this.carry, this.spitBall, ...this.notes]) m.traverse((o) => { o.userData.dynamic = true; });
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
    x.fillStyle = 'rgba(255,250,235,0.92)'; x.beginPath(); x.arc(48, 48, 44, 0, Math.PI * 2); x.fill();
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
  // The face of the board: redrawn only when what it shows changes.
  drawBoard(st) {
    const key = JSON.stringify(st);
    if (key === this.faceState) return;
    this.faceState = key;
    drawFace(this.canvas.getContext('2d'), st);
    this.tex.needsUpdate = true;
  }
  // The wow: three notices fly in from the sky and pin themselves on the board (toc, toc, toc).
  flyNotes() {
    const b = this.root.position;
    this.root.updateMatrixWorld(true);
    this.noteFly = this.notes.map((m, i) => {
      m.visible = true;
      m.rotation.order = 'YXZ';
      const to = this.root.localToWorld(new THREE.Vector3(-0.1 + (i % 2) * 0.55 - (i === 2 ? 0.27 : 0), 1.62 - Math.floor(i / 2) * 0.5, 0.09));
      const from = new THREE.Vector3(b.x + (i - 1) * 4, b.y + 9 + i, b.z + 5);
      return { m, from, to, k: -i * 0.45, landed: false };
    });
  }
  showParcel(spotPos, pic) {
    if (!spotPos) { this.parcel.visible = false; this.setSpot(this.parcelObj, false); return; }
    const y = this.s.groundAt(spotPos.x, spotPos.z);
    this.parcel.position.set(spotPos.x, y, spotPos.z);
    this.parcel.visible = true;
    this.setPic(this.parcelPic, pic);
    this.moveSpot(this.parcelObj, this.parcel.position);
    this.setSpot(this.parcelObj, true);
  }
  // The parcel jumps into the hero's arms.
  takeParcel(pic) {
    const p = this.s.player.position;
    this.parcelHop = { k: 0, from: this.parcel.position.clone(), to: new THREE.Vector3(p.x, p.y + 1.2, p.z) };
    this.setSpot(this.parcelObj, false);
    this.setPic(this.carry, pic);
  }
  setCarry(pic) { this.carry.visible = !!pic; if (pic) this.setPic(this.carry, pic); }
  // A villager's joy dance: three hops and a spin, music notes.
  dance(npc, secs = 3) {
    if (!npc) return;
    const d = this.dances.find((x) => x.npc === npc);
    if (d) { d.t = 0; return; }
    this.dances.push({ npc, t: 0, secs, y: npc.position.y, ry: npc.rotation.y });
  }
  // Bastien's moustache: first upside down (tips down), then the right way (tips up).
  moustache(npc, upside) {
    if (!npc) return;
    if (!this.stache) {
      this.stache = new THREE.Group();
      const m = new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.8 });
      for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.05), m); b.position.x = sx * 0.09; b.userData.sx = sx; this.stache.add(b); }
    }
    npc.updateMatrixWorld(true);
    if (this.stache.parent !== npc) {
      const box = new THREE.Box3().setFromObject(npc), top = box.max.y;
      npc.add(this.stache);
      const sc = npc.getWorldScale(new THREE.Vector3()).y || 1;
      this.stache.position.set(0, (top - npc.getWorldPosition(new THREE.Vector3()).y - 0.42) / sc, 0.27 / sc);
      this.stache.scale.setScalar(1 / sc);
    }
    for (const b of this.stache.children) b.rotation.z = b.userData.sx * (upside ? -0.45 : 0.45);
    this.stache.userData.upside = upside;
  }
  // The merchant arrives (walking from the west) or is simply there.
  showPeddler(on, walk = false) {
    this.here = on;
    for (const m of [this.cart, this.peddler, ...this.llamas]) m.visible = on;
    for (const o of [this.peddlerObj, ...this.llamaObjs]) this.setSpot(o, on && !walk);
    if (!on) return;
    const s = this.s, gy = (x, z) => s.groundAt(x, z);
    const places = [PEDDLER, ...LLAMAS];
    const meshes = [this.peddler, ...this.llamas];
    meshes.forEach((m, i) => { const q = places[i]; m.position.set(q.x, gy(q.x, q.z), q.z); m.rotation.y = i === 0 ? 0.3 : 0.6; });
    this.cart.position.set(CART.x, gy(CART.x, CART.z), CART.z);
    places.forEach((q, i) => this.moveSpot([this.peddlerObj, ...this.llamaObjs][i], meshes[i].position));
    if (walk) {
      this.walk = { k: 0, meshes: [this.cart, ...meshes], ends: [this.cart.position.clone(), ...meshes.map((m) => m.position.clone())] };
      for (const m of this.walk.meshes) m.position.x -= 14;
    }
  }
  // A llama spits: at the hero's face, at the dog, or at the merchant's hat.
  spitAt(i, target) {
    const L = this.llamas[i];
    this.llamaLook[i] = 1.2;
    L.rotation.y = Math.atan2(target.x - L.position.x, target.z - L.position.z);
    const from = L.position.clone(); from.y += 1.85;
    from.x += Math.sin(L.rotation.y) * 0.75; from.z += Math.cos(L.rotation.y) * 0.75;
    this.spit = { k: 0, from, to: target.clone() };
    this.spitBall.position.copy(from);
    this.spitBall.visible = true;
  }
  dropStatue(now = true) {
    this.statue.visible = true;
    this.setSpot(this.statueObj, true);
    const base = this.s.groundAt(STATUE.x, STATUE.z);
    if (now) this.statueDrop = { k: 0, base };
    else this.statue.position.y = base;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    const near = !s.worlds?.current && Math.hypot(p.x - BOARD.x, p.z - BOARD.z) < 45;
    this.root.visible = near;
    for (const m of [this.cart, this.peddler, ...this.llamas]) m.visible = near && this.here;
    this.statue.visible = this.statueObj.active && !s.worlds?.current && Math.hypot(p.x - STATUE.x, p.z - STATUE.z) < 60;
    // The parcel bobs and turns; the carried thing floats over the hero's head.
    if (this.parcel.visible && !this.parcelHop) { this.parcel.rotation.y += dt * 0.8; this.parcelPic.position.y = 1.0 + Math.sin(this.t * 3) * 0.08; }
    if (this.parcelHop) {
      const h = this.parcelHop;
      h.k = Math.min(1, h.k + dt / 0.7);
      h.to.set(p.x, p.y + 1.2, p.z);
      this.parcel.position.lerpVectors(h.from, h.to, easeOut(h.k));
      this.parcel.position.y += Math.sin(h.k * Math.PI) * 1.2;
      this.parcel.rotation.y = h.k * Math.PI * 3;
      if (h.k >= 1) { this.parcelHop = null; this.parcel.visible = false; this.carry.visible = true; this.onCaught?.(); }
    }
    if (this.carry.visible) this.carry.position.set(p.x, p.y + 2.45 * (s.playerShrink ?? 1) + Math.sin(this.t * 4) * 0.05, p.z);
    // The notices of the wow.
    if (this.noteFly) {
      let all = true;
      for (const n of this.noteFly) {
        n.k = Math.min(1, n.k + dt / 0.9);
        if (n.k < 1) all = false;
        const u = Math.max(0, n.k);
        n.m.position.lerpVectors(n.from, n.to, easeOut(u));
        n.m.rotation.set(0, BOARD_RY + (1 - u) * Math.PI * 4, (1 - u) * 1.5);
        if (n.k >= 1 && !n.landed) { n.landed = true; this.onNote?.(n.to); }
      }
      if (all) { this.noteFly = null; setTimeout(() => this.notes.forEach((m) => { m.visible = false; }), 400); }
    }
    // The merchant's walk in (bobbing), the llamas' idle chewing.
    if (this.walk) {
      const w = this.walk;
      w.k = Math.min(1, w.k + dt / 5);
      w.meshes.forEach((m, i) => { m.position.x = w.ends[i].x - 14 * (1 - w.k); m.position.y = w.ends[i].y + (i > 0 && w.k < 1 ? Math.abs(Math.sin(this.t * 8 + i)) * 0.08 : 0); });
      if (w.k >= 1) { this.walk = null; for (const o of [this.peddlerObj, ...this.llamaObjs]) this.setSpot(o, true); this.onArrived?.(); }
    } else if (this.here && near) {
      this.peddler.rotation.y = 0.3 + Math.sin(this.t * 0.7) * 0.25;
      this.llamas.forEach((L, i) => {
        if (this.llamaLook[i] > 0) { this.llamaLook[i] -= dt; return; }
        L.rotation.y = 0.6 + Math.sin(this.t * 0.4 + i * 2) * 0.5;
        L.position.y = s.groundAt(L.position.x, L.position.z) + Math.abs(Math.sin(this.t * 1.3 + i)) * 0.02;
      });
    }
    if (this.spit) {
      const f = this.spit;
      f.k = Math.min(1, f.k + dt / 0.45);
      this.spitBall.position.lerpVectors(f.from, f.to, f.k);
      this.spitBall.position.y += Math.sin(f.k * Math.PI) * 0.5;
      if (f.k >= 1) { this.spit = null; this.spitBall.visible = false; s.particleBurst(f.to, '#f4f4f0', 14); this.onSplat?.(f.to); }
    }
    // The dances.
    for (const d of this.dances) {
      d.t += dt;
      const k = d.t / d.secs;
      d.npc.position.y = d.y + Math.abs(Math.sin(d.t * Math.PI * 2.2)) * 0.45 * (1 - k * 0.3);
      d.npc.rotation.y = d.ry + (k < 0.6 ? Math.sin(d.t * 9) * 0.4 : (k - 0.6) / 0.4 * Math.PI * 2);
      if (Math.random() < dt * 5) s.particleBurst(d.npc.getWorldPosition(new THREE.Vector3()).setY(d.npc.getWorldPosition(new THREE.Vector3()).y + 2.2), ['#ffd84a', '#ff7ab0', '#7ad8ff'][Math.floor(Math.random() * 3)], 3);
      if (d.t >= d.secs) { d.npc.position.y = d.y; d.npc.rotation.y = d.ry; }
    }
    this.dances = this.dances.filter((d) => d.t < d.secs);
    // The statue falls from the sky: BOUM.
    if (this.statueDrop) {
      const h = this.statueDrop;
      h.k = Math.min(1, h.k + dt / 1.1);
      this.statue.position.y = h.base + (1 - h.k * h.k) * 14;
      this.statue.rotation.y = (1 - h.k) * Math.PI * 2;
      if (h.k >= 1) { this.statueDrop = null; this.statue.position.y = h.base; this.statue.rotation.y = 0; this.onStatue?.(); }
    }
  }
}
