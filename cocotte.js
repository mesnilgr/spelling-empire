// Cocotte the hen hides somewhere new every day, in a spot linked to that day's release. Touch her:
// "Cot cot!", she spins up into the sky and leaves a golden feather (one per day). The journal 📜
// gives the day's hint, written and read aloud.
// Add ONE row per release: { day, pos: {x, y?, z}, hint: {fr, en}, pose }. Only the row of the latest
// release is used (y = height above the ground when absent; pose: 'sit' | 'perch' | 'peek').
// `album: page` = she hides inside the collection album instead (a sticker that winks on that page),
// and there is no 3D hen that day.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildPirateHat } from './pirate.js';
import { WAGON_BACK } from './volcano.js';
import { HEN_AT } from './build.js';
import { BASKET } from './cats.js';
import { HEN_AT as GARDEN_HEN } from './garden.js';
import { POT_L } from './kitchen.js';
import { HEN_AT as BOARD_HEN } from './quests.js';
import { HEN_AT as MAIL_HEN, MAILBOX } from './mail.js';
import { HEN_AT as TREE_HEN, TOP_Y } from './tree.js';
import { HEN_AT as PRANK_HEN } from './farces.js';
import { HEN_SEAT as STAND_HEN, ARENA as STAND_ARENA, FACE as STAND_FACE } from './tourney.js';
import { HEN_AT as DUEL_HEN } from './duel.js';
import { HEN_AT as PODIUM_HEN, PODIUM_RY } from './medals.js';
import { HEN_AT as TEMPLE_HEN, STATUE_TOP } from './temple.js';

export const COCOTTE = [
  {
    day: 2, pos: { x: 1.4, y: 4.2, z: 14.1 }, pose: 'perch',
    hint: {
      fr: 'Cocotte est montée très haut : sur le toit de ta chaumière, à côté du coffre !',
      en: 'Cocotte climbed up high: on the roof of your cottage, next to the chest!',
    },
  },
  {
    day: 3, pos: { x: -4.1, y: 0.5, z: 17.4 }, ry: 0.4, pose: 'perch',
    hint: {
      fr: 'Cocotte a froid : elle s’est cachée sur le tas de bois, à côté de la cheminée de Flammèche !',
      en: 'Cocotte is cold: she is hiding on the woodpile, next to Flammèche’s chimney!',
    },
  },
  {
    day: 4, pos: { x: 0.4, y: 1.4, z: 21.2 }, pose: 'sit', album: 'animals',
    hint: {
      fr: 'Cocotte s’est glissée dans ton album 📖 : sur la page des animaux, une vignette te fait un clin d’œil !',
      en: 'Cocotte slipped into your album 📖: on the animals page, a sticker winks at you!',
    },
  },
  {
    // `cloud`: on the highest cloud of the word powers (only reachable with the super jump).
    day: 5, pos: { x: 1.5, y: 14.2, z: 13.2 }, ry: 0.5, pose: 'sit', cloud: true,
    hint: {
      fr: 'Cocotte voulait voir le village d’en haut : elle est assise sur le plus haut des nuages, au-dessus de ta chaumière ! Il te faut le super saut.',
      en: 'Cocotte wanted to see the village from above: she is sitting on the highest cloud, above your cottage! You need the super jump.',
    },
  },
  {
    // `boss`: on the head of the moss golem, who walks round his lair in the pine forest.
    day: 6, pos: { x: -74.2, y: 3.7, z: 0 }, pose: 'sit', boss: 'mossGolem',
    hint: {
      fr: 'Cocotte fait une promenade… sur la tête du golem de mousse, dans la forêt de sapins !',
      en: 'Cocotte is going for a ride… on the Moss Golem’s head, in the pine forest!',
    },
  },
  {
    // `snowman`: disguised as a little snowman, at the edge of the snowball arena (J7). Only her red
    // comb and her feet stick out; touched, she bursts out of the snow.
    day: 7, pos: { x: -7.4, z: -50.6 }, ry: -0.9, pose: 'sit', snowman: true,
    hint: {
      fr: 'Cocotte s’est déguisée en petit bonhomme de neige, dans la montagne, au bord de la bataille de boules ! Regarde bien : sa crête rouge dépasse.',
      en: 'Cocotte is dressed up as a little snowman, on the mountain, at the edge of the snowball fight! Look closely: her red comb sticks out.',
    },
  },
  {
    // `lift`: inside the old cart tipped on its side next to the mine entrance (J8), by the cart station.
    day: 8, pos: { x: -25.4, z: -39.3 }, lift: 0.3, ry: 2.2, pose: 'sit',
    hint: {
      fr: 'Cocotte s’est cachée dans un vieux wagonnet abandonné, juste à côté de l’entrée de la mine ! Regarde bien : sa crête rouge dépasse.',
      en: 'Cocotte is hiding in an old abandoned mine cart, right next to the entrance of the mine! Look closely: her red comb sticks out.',
    },
  },
  {
    // On the records board at the start of the lava course (J9), next to the golden cup.
    day: 9, pos: { x: 23.75, y: 2.72, z: -36.67 }, ry: 0.35, pose: 'perch',
    hint: {
      fr: 'Cocotte veut voir les records : elle est perchée sur le panneau des records, au départ du parcours de lave !',
      en: 'Cocotte wants to see the records: she is perched on the records board, at the start of the lava course!',
    },
  },
  {
    // `pirate`: on the roof of the wreck's cabin (J10), wearing a pirate hat.
    day: 10, pos: { x: 28.9, y: 3.4, z: 53.1 }, ry: 2.4, pose: 'perch', pirate: true,
    hint: {
      fr: 'Arrr ! Cocotte joue au pirate : elle est montée sur l’épave du bateau, avec un chapeau de pirate !',
      en: 'Arrr! Cocotte is playing pirates: she climbed onto the shipwreck, wearing a pirate hat!',
    },
  },
  {
    // `bubble`: in a comic-strip speech bubble floating above the tavern door (J11, the mini-phrases).
    day: 11, pos: { x: -13, y: 4.3, z: 13.6 }, ry: 0, pose: 'perch', bubble: true,
    hint: {
      fr: 'Cocotte fait une petite phrase : « Cot cot ! » Elle est dans une bulle de bande dessinée, au-dessus de la porte de la taverne !',
      en: 'Cocotte is saying a little sentence: "Cluck cluck!" She is in a comic-strip speech bubble, above the tavern door!',
    },
  },
  {
    // `drift`: buried in a little snowdrift next to the Advent calendar (J12): only her red comb sticks out.
    day: 12, pos: { x: 8.4, z: 8.0 }, lift: -0.6, ry: -0.6, pose: 'sit', drift: true,
    hint: {
      fr: 'Cocotte joue dans la neige : elle s’est cachée sous un petit tas de neige, à côté du calendrier de l’Avent ! Regarde bien : juste sa crête rouge dépasse.',
      en: 'Cocotte is playing in the snow: she is hiding under a little snowdrift, next to the Advent calendar! Look closely: only her red comb sticks out.',
    },
  },
  {
    // On top of a straw target at the shooting range next to the forge (J13).
    day: 13, pos: { x: -25.4, y: 2.06, z: 1.1 }, ry: Math.PI / 2, pose: 'perch',
    hint: {
      fr: 'Cocotte n’a pas peur des flèches : elle est perchée tout en haut d’une cible, au stand de tir, à côté de la forge !',
      en: 'Cocotte is not afraid of arrows: she is perched right on top of a target, at the shooting range next to the forge!',
    },
  },
  {
    // In Zéphyr's nest on the mountain (J14), sitting on an "egg"… which is a round stone.
    day: 14, pos: { x: 16.5, z: -64.25 }, lift: 0.5, ry: -0.4, pose: 'sit',
    hint: {
      fr: 'Cocotte veut couver un œuf de dragon : elle est assise dans le nid de Zéphyr, en haut de la montagne… sur un « œuf » qui est une pierre ronde !',
      en: 'Cocotte wants to hatch a dragon egg: she is sitting in Zéphyr’s nest, at the top of the mountain… on an "egg" that is a round stone!',
    },
  },
  {
    // `pink`: in the middle of the farm's sheep, all pink (she got too close to the magic flowers, J15).
    day: 15, pos: { x: 34.6, z: 48.4 }, ry: 0.8, pose: 'sit', pink: true,
    hint: {
      fr: 'Cocotte voulait être aussi belle que les moutons : elle est au milieu des moutons de la ferme… toute rose !',
      en: 'Cocotte wanted to be as pretty as the sheep: she is in the middle of the farm’s sheep… all pink!',
    },
  },
  {
    // `helmet`: on the water tank at the back of the lava wagon, in front of the fire portal (J16), with a firefighter's helmet.
    day: 16, pos: { x: WAGON_BACK.x, z: WAGON_BACK.z }, lift: 1.7, ry: -0.6, pose: 'perch', helmet: true,
    hint: {
      fr: 'Cocotte veut éteindre les Flammèches : elle est perchée sur le wagon de lave, devant le portail de feu… avec un casque de pompier !',
      en: 'Cocotte wants to put out the Flammèches: she is perched on the lava wagon, in front of the fire portal… wearing a firefighter’s helmet!',
    },
  },
  {
    // `woolblock`: inside a block of white wool on the border of the building plot (J17), only her head sticks out.
    day: 17, pos: { x: HEN_AT.x, z: HEN_AT.z }, lift: 0.1, ry: 0.7, pose: 'sit', woolblock: true,
    hint: {
      fr: 'Cocotte joue à cache-cache dans un bloc de laine, au bord de ton terrain de construction ! Regarde bien : sa tête dépasse.',
      en: 'Cocotte is playing hide-and-seek in a block of wool, on the edge of your building plot! Look closely: her head sticks out.',
    },
  },
  {
    // Curled up in the cats' basket (J18), on the red cushion: the kittens no longer know where to sleep.
    day: 18, pos: { x: BASKET.x, z: BASKET.z }, lift: 0.18, ry: 2.4, pose: 'sit',
    hint: {
      fr: 'Cocotte fait la sieste dans le panier des chats, sur le coussin rouge ! Les chatons ne savent plus où dormir…',
      en: 'Cocotte is having a nap in the cats’ basket, on the red cushion! The kittens don’t know where to sleep any more…',
    },
  },
  {
    // Between the two pumpkin squares of the vegetable garden (J19), waiting for the pumpkins to grow.
    day: 19, pos: { x: GARDEN_HEN.x, z: GARDEN_HEN.z }, ry: -0.5, pose: 'sit',
    hint: {
      fr: 'Cocotte attend que les citrouilles poussent : elle est cachée au potager, entre les deux carrés de citrouilles !',
      en: 'Cocotte is waiting for the pumpkins to grow: she is hiding in the vegetable garden, between the two pumpkin squares!',
    },
  },
  {
    // In the cauldron of the cottage (J20, the cottage stands at x 0, z 14): she is having a bath (the water is cold).
    day: 20, pos: { x: POT_L.x, z: 14 + POT_L.z }, lift: 0.5, ry: 1.2, pose: 'sit',
    hint: {
      fr: 'Cocotte prend un bain dans la marmite de ta chaumière ! Pas de panique : l’eau est froide.',
      en: 'Cocotte is having a bath in your cottage’s cauldron! Don’t worry: the water is cold.',
    },
  },
  {
    // On top of the quest board in front of the tavern (J21), right above her own "wanted" poster.
    day: 21, pos: { x: BOARD_HEN.x, y: 2.3, z: BOARD_HEN.z }, ry: 0.3, pose: 'perch',
    hint: {
      fr: 'Avis de recherche : Cocotte ! Elle est perchée tout en haut du tableau des quêtes, devant la taverne… juste au-dessus de son affiche !',
      en: 'Wanted: Cocotte! She is perched right on top of the quest board, in front of the tavern… just above her own poster!',
    },
  },
  {
    // In the mailbox in front of the cottage (J22): small, she peeks out of its open door, waiting for the postman.
    day: 22, pos: { x: MAIL_HEN.x, z: MAIL_HEN.z }, lift: 1.2, ry: MAILBOX.ry, pose: 'sit', scale: 0.62,
    hint: {
      fr: 'Cocotte attend le facteur : elle s’est cachée dans la boîte aux lettres, devant ta chaumière !',
      en: 'Cocotte is waiting for the mail carrier: she is hiding in the mailbox, in front of your cottage!',
    },
  },
  {
    // Right at the top of the village Christmas tree (J23), where the star goes (until she is found).
    day: 23, pos: { x: TREE_HEN.x, y: TOP_Y - 0.15, z: TREE_HEN.z }, ry: 0.7, pose: 'perch',
    hint: {
      fr: 'Cocotte voulait être l’étoile : elle est perchée tout en haut du grand sapin, sur la place du village !',
      en: 'Cocotte wanted to be the star: she is perched right at the top of the big tree, on the village square!',
    },
  },
  {
    // Prank day (J24): the real Cocotte, among the nine cardboard ones, by the cats' basket (she moves her head!).
    day: 24, pos: { x: PRANK_HEN.x, z: PRANK_HEN.z }, ry: 0.7, pose: 'sit',
    hint: {
      fr: 'Dix Cocottes dans le village, mais une seule est la vraie : celle qui bouge la tête ! Cherche près du panier des chats.',
      en: 'Ten Cocottes in the village, but only one is the real one: the one that moves her head! Look near the cats’ basket.',
    },
  },
  {
    // `world`: in the Fire World (J25), sunbathing on a rock by the lava river, wearing sunglasses (lavaworld.js
    // draws her; one touches her from the raft). The position is the fire portal, where the way in is.
    day: 25, pos: { x: 40, z: -25 }, world: 'lava', pose: 'sit',
    hint: {
      fr: 'Cocotte est partie en vacances au Monde de feu ! Elle prend le soleil sur un rocher, au bord de la rivière de lave… avec des lunettes de soleil !',
      en: 'Cocotte went on vacation to the Fire World! She is sunbathing on a rock by the lava river… wearing sunglasses!',
    },
  },
  {
    // J26: in the Fire World again, at the market of the Groins d'or: she sits on the pile of gold of the 4th stall
    // (lavaworld.js draws her, `part: 3`; one touches her from the raft). The position is the fire portal.
    day: 26, pos: { x: 40, z: -25 }, world: 'lava', pose: 'sit',
    hint: {
      fr: 'Cocotte adore l’or, elle aussi ! Au marché des Groins d’or, dans le Monde de feu, elle s’est assise sur une pile de pièces d’or.',
      en: 'Cocotte loves gold too! At the market of the Groins d’or, in the Fire World, she is sitting on a pile of gold coins.',
    },
  },
  {
    // J27: in the Fire World, in the crater of the Lava Dragon: behind the sleeping dragon, on a rock (lavaworld.js draws
    // her, `part: 5`; one touches her from the path, on tiptoe). The position is the fire portal.
    day: 27, pos: { x: 40, z: -25 }, world: 'lava', pose: 'sit',
    hint: {
      fr: 'Cocotte n’a peur de rien : dans le repaire du Dragon de lave, elle s’est cachée juste derrière le dragon endormi !',
      en: 'Cocotte is not afraid of anything: in the Lava Dragon’s lair, she is hiding right behind the sleeping dragon!',
    },
  },
  {
    // J28: in the stands of Alaric's word tournament, front row, waving a little flag (`flag`).
    day: 28, pos: { x: STAND_HEN.x, z: STAND_HEN.z }, lift: STAND_HEN.y, ry: Math.atan2(STAND_ARENA.x - STAND_HEN.x, STAND_ARENA.z - STAND_HEN.z), pose: 'sit', flag: true,
    hint: {
      fr: 'Cocotte adore le tournoi des mots : elle est assise dans les gradins, au premier rang, avec un petit drapeau !',
      en: 'Cocotte loves the word tournament: she is sitting in the stands, in the front row, with a little flag!',
    },
  },
  {
    // J29: on top of the duel screen, right in the middle, between the two players' panels.
    day: 29, pos: { x: DUEL_HEN.x, z: DUEL_HEN.z }, lift: DUEL_HEN.y, ry: STAND_FACE, pose: 'sit',
    hint: {
      fr: 'Cocotte veut voir le duel de près : elle est perchée tout en haut de l’écran du duel, entre les deux joueurs !',
      en: 'Cocotte wants a good view of the duel: she is perched right on top of the duel screen, between the two players!',
    },
  },
  {
    // J30: on the medal podium (the bronze step), proudly wearing a chocolate medal (`choco`).
    day: 30, pos: { x: PODIUM_HEN.x, z: PODIUM_HEN.z }, lift: PODIUM_HEN.y, ry: PODIUM_RY, pose: 'sit', choco: true,
    hint: {
      fr: 'Cocotte se prend pour une championne : elle est sur le podium des médailles, avec une médaille en chocolat !',
      en: 'Cocotte thinks she is a champion: she is on the medal podium, with a chocolate medal!',
    },
  },
  {
    // J31: a stone Cocotte on top of the giant statue's head (she only appears once the temple has risen), who winks.
    day: 31, pos: { x: TEMPLE_HEN.x, z: TEMPLE_HEN.z }, lift: STATUE_TOP, temple: true, stone: true, pose: 'sit',
    hint: {
      fr: 'Cocotte s’est changée en statue ! Sur la tête de la statue géante du temple des énigmes, une Cocotte en pierre te fait un clin d’œil.',
      en: 'Cocotte turned into a statue! On the head of the giant statue at the temple of riddles, a stone Cocotte gives you a wink.',
    },
  },
];

// The row for the current release (the highest day not after `maxDay`).
export function cocotteToday(maxDay) {
  return COCOTTE.filter((c) => c.day <= maxDay).sort((a, b) => b.day - a.day)[0] ?? null;
}

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
function merged(boxes) {
  const geos = boxes.map(([w, h, d, c, x, y, z]) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    g.translate(x, y, z);
    const col = new THREE.Color(c), n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    g.deleteAttribute('uv');
    return g;
  });
  const geo = mergeGeometries(geos);
  geos.forEach((g) => g.dispose());
  return geo;
}

// A plump white hen with a big red comb: one mesh (one draw call).
// `pink`: all pink (J15, she was dyed with the sheep).
// `stone`: all grey stone (J31, on the temple's statue).
export function buildCocotte(pink = false, stone = false) {
  const white = stone ? 0xa8a28a : pink ? 0xff9ccc : 0xfaf6ee, red = stone ? 0x8a8470 : 0xe0352b, beak = stone ? 0x9a9680 : 0xf2b33a, leg = stone ? 0x8a8470 : 0xe89a2a, eye = 0x1a1a1a, wing = stone ? 0x9a9680 : pink ? 0xff7ab8 : 0xe8e0d0;
  const mesh = new THREE.Mesh(merged([
    [0.5, 0.42, 0.62, white, 0, 0.42, 0], // body
    [0.08, 0.3, 0.42, wing, -0.28, 0.44, -0.02], [0.08, 0.3, 0.42, wing, 0.28, 0.44, -0.02], // wings
    [0.34, 0.2, 0.16, white, 0, 0.6, -0.34], // tail
    [0.3, 0.34, 0.3, white, 0, 0.78, 0.26], // head
    [0.08, 0.16, 0.22, red, 0, 1.02, 0.26], [0.08, 0.1, 0.08, red, 0, 1.0, 0.4], // big comb
    [0.14, 0.08, 0.14, beak, 0, 0.76, 0.46], [0.08, 0.12, 0.06, red, 0, 0.66, 0.42], // beak, wattle
    [0.06, 0.06, 0.03, eye, -0.1, 0.84, 0.41], [0.06, 0.06, 0.03, eye, 0.1, 0.84, 0.41],
    [0.06, 0.22, 0.06, leg, -0.1, 0.11, 0.04], [0.06, 0.22, 0.06, leg, 0.1, 0.11, 0.04],
  ]), MAT);
  mesh.castShadow = true;
  mesh.userData.dynamic = true;
  return mesh;
}

// Her firefighter's helmet (J16): a red dome with a brim and a gold badge in front. One mesh.
function buildHelmet() {
  const R = 0xd8302a, D = 0xa8201a;
  const m = new THREE.Mesh(merged([
    [0.34, 0.14, 0.36, R, 0, 1.0, 0.26], [0.26, 0.08, 0.28, R, 0, 1.1, 0.26], [0.06, 0.06, 0.34, D, 0, 1.16, 0.26],
    [0.46, 0.04, 0.5, D, 0, 0.93, 0.24], [0.12, 0.12, 0.03, 0xffd34a, 0, 1.02, 0.45],
  ]), MAT);
  m.castShadow = true;
  m.userData.dynamic = true;
  return m;
}

// Her snowman disguise (J7): two snowballs around her, coal eyes, a carrot, two twigs. Her comb and
// her feet stick out. One mesh.
function buildDisguise() {
  const W = 0xf6f9ff, C = 0x22252b, S = 0x6a4428;
  const m = new THREE.Mesh(merged([
    [0.72, 0.56, 0.8, W, 0, 0.5, 0], [0.5, 0.36, 0.5, W, 0, 0.92, 0.18],
    [0.06, 0.06, 0.03, C, -0.1, 0.98, 0.44], [0.06, 0.06, 0.03, C, 0.1, 0.98, 0.44], [0.08, 0.08, 0.24, 0xff8a2a, 0, 0.9, 0.52],
    [0.07, 0.07, 0.03, C, 0, 0.6, 0.41], [0.07, 0.07, 0.03, C, 0, 0.42, 0.41],
    [0.5, 0.05, 0.05, S, -0.55, 0.62, 0], [0.5, 0.05, 0.05, S, 0.55, 0.62, 0],
  ]), MAT);
  m.castShadow = true;
  m.userData.dynamic = true;
  return m;
}

// Her snowdrift (J12): a little heap of snow round her, only her red comb sticks out. One mesh.
function buildDrift() {
  const W = 0xf6f9ff, B = 0xe2eaf4;
  const m = new THREE.Mesh(merged([
    [1.1, 0.3, 1.0, W, 0, 0.72, 0], [0.8, 0.12, 0.8, B, 0, 0.92, 0.02], [0.5, 0.18, 0.4, W, 0.45, 0.7, 0.3], [0.4, 0.16, 0.4, B, -0.45, 0.68, -0.32],
  ]), MAT);
  m.castShadow = true;
  m.userData.dynamic = true;
  return m;
}

// Her block of wool (J17): a white woolly cube round her body, a few soft tufts; her head sticks out. One mesh.
function buildWoolBlock() {
  const W = 0xf4f1ea, B = 0xe2ddd2;
  const m = new THREE.Mesh(merged([
    [0.9, 0.66, 0.9, W, 0, 0.33, 0], [0.3, 0.12, 0.3, B, -0.2, 0.66, -0.22], [0.24, 0.1, 0.24, B, 0.24, 0.66, -0.2],
    [0.2, 0.2, 0.04, B, -0.22, 0.3, 0.46], [0.18, 0.16, 0.04, B, 0.2, 0.46, 0.46], [0.04, 0.2, 0.2, B, 0.46, 0.24, 0.1],
  ]), MAT);
  m.castShadow = true;
  m.userData.dynamic = true;
  return m;
}

// Her chocolate medal (J30): a red ribbon round her neck, a brown disc with a golden wrapper edge. One mesh.
function buildChocoMedal() {
  const m = new THREE.Mesh(merged([
    [0.05, 0.16, 0.03, 0xd8302a, -0.06, 0.56, 0.32], [0.05, 0.16, 0.03, 0xd8302a, 0.06, 0.56, 0.32], [0.24, 0.24, 0.04, 0xf6c43a, 0, 0.4, 0.33], [0.2, 0.2, 0.05, 0x6a3a1a, 0, 0.4, 0.345],
  ]), MAT);
  m.userData.dynamic = true;
  return m;
}

// Her little flag (J28): a stick under her wing and a red and gold pennant. One mesh.
function buildFlag() {
  const m = new THREE.Mesh(merged([
    [0.04, 0.8, 0.04, 0x8a5a32, 0.34, 0.75, 0.1], [0.36, 0.22, 0.03, 0xd8302a, 0.54, 1.03, 0.1], [0.18, 0.1, 0.035, 0xf6c43a, 0.5, 1.03, 0.1],
  ]), MAT);
  m.castShadow = true;
  m.userData.dynamic = true;
  return m;
}

export class Cocotte {
  constructor(scene3D, row) {
    this.s = scene3D;
    this.row = row;
    this.mesh = buildCocotte(!!row.pink, !!row.stone);
    const { x, z } = row.pos;
    const y = row.temple && scene3D.temple ? scene3D.temple.gy + (row.lift ?? 0) : row.pos.y ?? scene3D.groundAt(x, z) + (row.lift ?? 0);
    this.base = new THREE.Vector3(x, y, z);
    this.mesh.position.copy(this.base);
    this.mesh.rotation.y = row.ry ?? 0;
    if (row.scale) this.mesh.scale.setScalar(row.scale); // (J22: small, in the mailbox)
    scene3D.scene.add(this.mesh);
    if (row.snowman) { this.disguise = buildDisguise(); this.mesh.add(this.disguise); }
    if (row.drift) { this.disguise = buildDrift(); this.mesh.add(this.disguise); } // (J12: under the snow, only her comb shows)
    if (row.pirate) { this.hat = buildPirateHat(); this.mesh.add(this.hat); } // (J10: on the wreck, with a pirate hat)
    if (row.helmet) { this.hat = buildHelmet(); this.mesh.add(this.hat); } // (J16: on the lava wagon, with a firefighter's helmet)
    if (row.choco) { this.hat = buildChocoMedal(); this.mesh.add(this.hat); } // (J30: on the medal podium, a chocolate medal)
    if (row.flag) { this.hat = buildFlag(); this.mesh.add(this.hat); } // (J28: in the tournament's stands, waving a little flag)
    if (row.woolblock) { this.disguise = buildWoolBlock(); this.mesh.add(this.disguise); } // (J17: in a block of wool by the building plot)
    // (J11: a white speech bubble with a black outline behind her, its little tail pointing down.)
    if (row.bubble) this.mesh.add(new THREE.Mesh(merged([[1.5, 1.1, 0.12, 0x222222, 0, 0.45, -0.32], [1.4, 1.0, 0.14, 0xffffff, 0, 0.45, -0.3], [1.2, 1.2, 0.14, 0xffffff, 0, 0.45, -0.31], [0.3, 0.3, 0.14, 0xffffff, -0.35, -0.15, -0.3], [0.18, 0.18, 0.14, 0xffffff, -0.5, -0.32, -0.3]]), MAT));
    this.obj = scene3D._addInteractable({ kind: 'cocotte', day: row.day, worldPos: this.base.clone(), iconY: 1.3, reach: row.cloud ? 6 : 3.4, hitRadius: 0.9 });
    // (J31: the stone Cocotte winks: a stone eyelid over her right eye, now and then.)
    if (row.stone) { this.lid = new THREE.Mesh(merged([[0.08, 0.08, 0.04, 0xa8a28a, 0.1, 0.84, 0.425]]), MAT); this.lid.visible = false; this.mesh.add(this.lid); }
    this.t = Math.random() * 5;
    this.flyT = -1;
  }
  hide() { this.gone = true; this.mesh.visible = false; this.obj.active = false; this.obj.iconHolder.visible = false; }
  // "Cot cot!": she spins up into the sky and is gone.
  flyAway() {
    this.flyT = 0; this.obj.active = false;
    // Out of her snowman disguise: poof!
    if (this.disguise?.visible) { this.disguise.visible = false; this.s.particleBurst(this.mesh.position.clone().add(new THREE.Vector3(0, 0.6, 0)), '#ffffff', 30); }
  }
  update(dt) {
    // On the temple's statue (J31): only there once the temple has risen out of the pond.
    if (this.row.temple && !this.gone && this.flyT < 0) {
      const up = !!this.s.temple?.risen;
      this.mesh.visible = up; this.obj.active = up; this.obj.iconHolder.visible = up;
    }
    if (!this.mesh.visible) return;
    this.t += dt;
    const m = this.mesh;
    if (this.lid) { this.winkT = (this.winkT ?? 0) + dt; this.lid.visible = this.winkT % 3 < 0.45; this.winking = this.lid.visible; }
    // On a boss golem's head (J6): she rides along while it walks round its lair.
    const boss = this.row.boss && this.flyT < 0 ? this.s.bosses?.get(this.row.boss) : null;
    if (boss?.headTop && boss.mesh.visible) {
      this.base.copy(boss.headTop);
      m.rotation.y = boss.mesh.rotation.y;
      m.position.x = this.base.x; m.position.z = this.base.z;
      const o = this.obj;
      o.worldPos.copy(this.base);
      o.iconHolder.position.copy(this.base).add(new THREE.Vector3(0, o.iconY, 0));
      o.hit.position.copy(o.iconHolder.position).add(new THREE.Vector3(0, -0.35, 0));
    }
    if (this.flyT >= 0) {
      this.flyT += dt;
      m.position.y = this.base.y + this.flyT * this.flyT * 3 + this.flyT * 2;
      m.rotation.y += dt * 14;
      m.rotation.z = Math.sin(this.flyT * 30) * 0.3;
      if (this.flyT > 2.2) this.hide();
      return;
    }
    // Pecks and little head bobs; now and then a flap.
    const peck = Math.sin(this.t * 3) > 0.85;
    m.rotation.x = peck ? 0.35 : 0;
    m.position.y = this.base.y + (Math.sin(this.t * 0.9) > 0.97 ? 0.12 : 0);
  }
}
