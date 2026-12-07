// La cuisine (J20, v1.38.0). Inside the cottage, an iron cauldron over a little fire, and the recipe book on
// its stand. The wow: the first touch lights the fire (fwoosh!), the cauldron bubbles (blop, blop), the lid
// jumps off and spins, and the recipe book opens. A recipe is cooked by spelling its three ingredients in
// order (the book shows them as pictures, never as words; at 5, their first letters): each one flies into
// the pot with a splash, then ding! the dish jumps out. Session 1: three soups (carrot, pumpkin, tomato), each
// one a golden heart for a while (the first hit costs it, not a red heart), stuck in the book once cooked.
// The gag: an ingredient not right first time (once per recipe) and the dish comes out green and bubbling;
// the hero tastes it anyway… BURP! (no harm, and the next try works).
// Session 2: the magic cake (a surprise power of J5), the golden carrot (a tamed horse eats it: it gallops
// faster for three minutes, sparkling: try it on the lava course of J9), and the dog's birthday cake: the dog
// sits in front of it in a party hat, and the candle is blown out in three puffs (it lights up again once).
// Merged vertex-coloured meshes; the bubbles are one instanced mesh; everything is hidden away from the cottage.
import * as THREE from 'three';
import { model } from './fauna.js';

export const POT_L = { x: -2.3, z: 0.35 }; // the cauldron, in the cottage's own coordinates (left wall, by the chimney)
export const BOOK_L = { x: -1.3, z: 1.3 }; // the recipe book's stand
// The ingredients: a picture and the word to spell (in each language).
export const ING = {
  eau: { pic: '💧', fr: 'eau', en: 'water', col: 0x6ab8ff },
  carotte: { pic: '🥕', fr: 'carotte', en: 'carrot', col: 0xff8a2a },
  sel: { pic: '🧂', fr: 'sel', en: 'salt', col: 0xffffff },
  lait: { pic: '🥛', fr: 'lait', en: 'milk', col: 0xf8f8f0 },
  citrouille: { pic: '🎃', fr: 'citrouille', en: 'pumpkin', col: 0xff9a1a },
  beurre: { pic: '🧈', fr: 'beurre', en: 'butter', col: 0xffe08a },
  tomate: { pic: '🍅', fr: 'tomate', en: 'tomato', col: 0xe8302a },
  sucre: { pic: '🍬', fr: 'sucre', en: 'sugar', col: 0xffc8e8 },
  farine: { pic: '🌾', fr: 'farine', en: 'flour', col: 0xf4ecd8 },
  miel: { pic: '🍯', fr: 'miel', en: 'honey', col: 0xf0a020 },
  or: { pic: '🪙', fr: 'or', en: 'gold', col: 0xffd84a },
  os: { pic: '🦴', fr: 'os', en: 'bone', col: 0xf2ead8 },
  viande: { pic: '🍖', fr: 'viande', en: 'meat', col: 0xc85a3a },
  bougie: { pic: '🕯️', fr: 'bougie', en: 'candle', col: 0xfff4c8 },
};
// The recipes: session 1 (three soups), session 2 (the magic cake, the golden carrot, the dog's cake).
export const RECIPES = [
  { id: 'carottes', kind: 'soup', part: 1, pic: '🥕', col: 0xff9a2a, ing: ['eau', 'carotte', 'sel'] },
  { id: 'citrouille', kind: 'soup', part: 1, pic: '🎃', col: 0xffb43a, ing: ['lait', 'citrouille', 'beurre'] },
  { id: 'tomates', kind: 'soup', part: 1, pic: '🍅', col: 0xe8402a, ing: ['eau', 'tomate', 'sel'] },
  { id: 'gateau', kind: 'cake', part: 2, pic: '🎂', col: 0xff9ad0, ing: ['lait', 'sucre', 'farine'] },
  { id: 'carotte-or', kind: 'gold', part: 2, pic: '✨', col: 0xffd84a, ing: ['carotte', 'miel', 'or'] },
  { id: 'gateau-chien', kind: 'dog', part: 2, pic: '🐶', col: 0x8a5a32, ing: ['os', 'viande', 'bougie'] },
];
export const GOLD_SECS = 180, GOLD_SPEED = 1.45;

export const KX = {
  fr: {
    name: 'La cuisine', pot: 'Marmite', book: 'Livre de recettes',
    potSay: 'La marmite de ta chaumière ! Touche-la : on va cuisiner.',
    wow: 'Fwoosh ! Le feu s’allume sous la marmite… Blop, blop ! Voici ton livre de recettes. Choisis une recette !',
    bookTitle: '📖 Livre de recettes', bookInstr: 'Touche une recette pour l’écouter, puis « Cuisiner » !',
    cook: '🍲 Cuisiner', close: 'Fermer', soon: 'Bientôt !', noDog: 'Il te faut un chien !', done: 'Dans le livre ✓',
    titles: { carottes: 'Soupe de carottes', citrouille: 'Soupe de citrouille', tomates: 'Soupe de tomates', gateau: 'Gâteau magique', 'carotte-or': 'Carotte dorée', 'gateau-chien': 'Gâteau d’anniversaire du chien' },
    effects: { soup: 'Elle donne un cœur doré en plus.', cake: 'Il donne un pouvoir surprise !', gold: 'Ton cheval galopera comme le vent !', dog: 'Pour l’anniversaire de ton chien, avec une bougie !' },
    listen: (title, ings, eff) => `${title} : ${ings}. ${eff}`,
    ingTitle: (k, n) => `Ingrédient ${k} sur ${n}`,
    ingInstr: 'Épelle l’ingrédient : il saute dans la marmite !',
    ingLead: 'Dans la marmite :',
    splash: (n, k) => (k < n ? `Plouf ! Dans la marmite ! Ingrédient suivant…` : 'Plouf ! Blop, blop, blop… la marmite bouillonne !'),
    soupOk: (title) => `Ding ! ${title} ! Slurp… Miam ! Un cœur doré en plus !`,
    soupBook: 'La recette est collée dans ton livre !',
    fail: (w) => `Oups ! Il manquait une lettre dans « ${w} »… Le plat est tout vert ! Tu goûtes quand même…`,
    burp: 'BURP ! Hi hi ! Ce n’est pas grave : recommence, en épelant bien chaque ingrédient !',
    goldHeart: '💛 Ton cœur doré te protège !',
    soupsLeft: (k) => `Encore ${k} soupe${k > 1 ? 's' : ''} à mettre dans ton livre !`,
    done1: 'Trois soupes dans ton livre de recettes ! Bravo, petit chef ! Reviens bientôt : de nouvelles recettes t’attendent…',
    soon1: 'Reviens bientôt : de nouvelles recettes t’attendent dans ton livre !',
    partTwo: 'Trois nouvelles recettes dans ton livre : le gâteau magique, la carotte dorée… et le gâteau d’anniversaire de ton chien ! Va à la marmite.',
    cakeOk: (p) => `Ding ! Un gâteau magique ! Miam… Pouvoir surprise : ${p} !`,
    goldOk: 'Ding ! Une carotte dorée, toute brillante ! Donne-la à ton cheval : touche-le !',
    goldNoHorse: 'Apprivoise un cheval au pré, puis donne-lui ta carotte dorée !',
    goldEat: (h) => `Croc ! ${h} mange la carotte dorée… Hiiii ! ${h} brille comme de l’or ! Monte dessus : elle galope comme le vent pendant trois minutes. Essaie-la au grand chrono, sur le parcours de lave !`,
    goldEnd: (h) => `${h} ne brille plus… Cuisine une autre carotte dorée pour galoper encore !`,
    dogOk: (d) => `Ding ! Le gâteau d’anniversaire de ${d} ! Une bougie… Souffle-la : touche « Souffler » !`,
    blow: '🌬️ Souffler',
    puff1: 'Fffff… La flamme danse ! Souffle encore !',
    puff2: 'Fffff… Elle s’éteint… Oh ! Elle se rallume ! C’est une bougie magique ! Souffle plus fort !',
    puff3: (d) => `FFFFFF ! La bougie est éteinte ! Joyeux anniversaire, ${d} ! Ouaf, ouaf !`,
    dogEats: (d) => `Miam, miam ! ${d} mange son gâteau. Il garde son chapeau de fête !`,
    noDogSay: 'Il te faut un chien pour son gâteau d’anniversaire ! Apprivoise le chiot, près de ta chaumière.',
    cocotte: 'Cot cot ! Splash ! Cocotte prenait son bain dans la marmite ! (L’eau était froide, pas de panique.)',
    done2: 'Toutes les recettes sont dans ton livre ! Tu es un grand chef !',
    notYet: 'touche la marmite, dans ta chaumière.',
    lines1: (n, N) => `🍲 Soupes dans le livre : ${n}/${N}`,
    lines2: (cake, gold, dog) => `🎂 Gâteau magique ${cake ? '✓' : '…'} · ✨ Carotte dorée ${gold ? '✓' : '…'} · 🐶 Gâteau du chien ${dog ? '✓' : '…'}`,
    burps: (n) => `🤢 Plats tout verts : ${n} (Burp !)`,
    powers: { speed: 'vitesse', jump: 'super saut', giant: 'géant', glide: 'planer' },
  },
  en: {
    name: 'The kitchen', pot: 'Cauldron', book: 'Recipe book',
    potSay: 'Your cottage’s cauldron! Touch it: let’s cook.',
    wow: 'Fwoosh! The fire lights under the cauldron… Blop, blop! Here is your recipe book. Choose a recipe!',
    bookTitle: '📖 Recipe book', bookInstr: 'Touch a recipe to hear it, then “Cook”!',
    cook: '🍲 Cook', close: 'Close', soon: 'Soon!', noDog: 'You need a dog!', done: 'In the book ✓',
    titles: { carottes: 'Carrot soup', citrouille: 'Pumpkin soup', tomates: 'Tomato soup', gateau: 'Magic cake', 'carotte-or': 'Golden carrot', 'gateau-chien': 'The dog’s birthday cake' },
    effects: { soup: 'It gives an extra golden heart.', cake: 'It gives a surprise power!', gold: 'Your horse will gallop like the wind!', dog: 'For your dog’s birthday, with a candle!' },
    listen: (title, ings, eff) => `${title}: ${ings}. ${eff}`,
    ingTitle: (k, n) => `Ingredient ${k} of ${n}`,
    ingInstr: 'Spell the ingredient: it jumps into the cauldron!',
    ingLead: 'Into the cauldron:',
    splash: (n, k) => (k < n ? 'Splash! Into the cauldron! Next ingredient…' : 'Splash! Blop, blop, blop… the cauldron is bubbling!'),
    soupOk: (title) => `Ding! ${title}! Slurp… Yum! An extra golden heart!`,
    soupBook: 'The recipe is stuck in your book!',
    fail: (w) => `Oops! A letter was missing in “${w}”… The dish is all green! You taste it anyway…`,
    burp: 'BURP! Hee hee! Never mind: try again, spelling each ingredient well!',
    goldHeart: '💛 Your golden heart protects you!',
    soupsLeft: (k) => `${k} more soup${k > 1 ? 's' : ''} to put in your book!`,
    done1: 'Three soups in your recipe book! Well done, little chef! Come back soon: new recipes are waiting…',
    soon1: 'Come back soon: new recipes are waiting in your book!',
    partTwo: 'Three new recipes in your book: the magic cake, the golden carrot… and your dog’s birthday cake! Go to the cauldron.',
    cakeOk: (p) => `Ding! A magic cake! Yum… Surprise power: ${p}!`,
    goldOk: 'Ding! A golden carrot, all shiny! Give it to your horse: touch it!',
    goldNoHorse: 'Tame a horse in the meadow, then give it your golden carrot!',
    goldEat: (h) => `Crunch! ${h} eats the golden carrot… Neigh! ${h} shines like gold! Ride it: it gallops like the wind for three minutes. Try it at the big stopwatch, on the lava course!`,
    goldEnd: (h) => `${h} doesn’t shine any more… Cook another golden carrot to gallop again!`,
    dogOk: (d) => `Ding! ${d}’s birthday cake! A candle… Blow it out: touch “Blow”!`,
    blow: '🌬️ Blow',
    puff1: 'Fffff… The flame dances! Blow again!',
    puff2: 'Fffff… It goes out… Oh! It lights up again! It’s a magic candle! Blow harder!',
    puff3: (d) => `FFFFFF! The candle is out! Happy birthday, ${d}! Woof, woof!`,
    dogEats: (d) => `Yum, yum! ${d} eats the cake. It keeps its party hat!`,
    noDogSay: 'You need a dog for its birthday cake! Tame the puppy, next to your cottage.',
    cocotte: 'Cluck cluck! Splash! Cocotte was having a bath in the cauldron! (The water was cold, don’t worry.)',
    done2: 'All the recipes are in your book! You are a great chef!',
    notYet: 'touch the cauldron, in your cottage.',
    lines1: (n, N) => `🍲 Soups in the book: ${n}/${N}`,
    lines2: (cake, gold, dog) => `🎂 Magic cake ${cake ? '✓' : '…'} · ✨ Golden carrot ${gold ? '✓' : '…'} · 🐶 Dog’s cake ${dog ? '✓' : '…'}`,
    burps: (n) => `🤢 All-green dishes: ${n} (Burp!)`,
    powers: { speed: 'speed', jump: 'super jump', giant: 'giant', glide: 'glide' },
  },
};

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
const IRON = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.55, metalness: 0.5 });

function cauldronGeo() {
  const pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * Math.PI * 0.62; pts.push(new THREE.Vector2(0.12 + Math.sin(a) * 0.36, 0.08 + (1 - Math.cos(a)) * 0.55)); }
  pts.push(new THREE.Vector2(0.44, 0.62), new THREE.Vector2(0.46, 0.66), new THREE.Vector2(0.4, 0.66));
  const g = new THREE.LatheGeometry(pts, 16);
  return g;
}
const easeOut = (k) => 1 - (1 - k) * (1 - k);

export class KitchenManager {
  constructor(s) {
    this.s = s;
    this.t = 0;
    this.house = s.houses.find((h) => h.type === 'cottage');
    const G = this.house.group;
    this.root = new THREE.Group();
    this.root.position.set(POT_L.x, 0.12, POT_L.z);
    this.root.scale.setScalar(1.2); // (a big cauldron: easy to see under the roof cutaway)
    G.add(this.root);
    // The cauldron on three legs, the fire under it (logs, flames), the soup, the lid, the bubbles.
    const pot = new THREE.Mesh(cauldronGeo(), IRON);
    pot.castShadow = true;
    this.root.add(pot);
    const legs = new THREE.Mesh(model([[0.06, 0.16, 0.06, 0x222226, 0.3, 0.08, 0], [0.06, 0.16, 0.06, 0x222226, -0.15, 0.08, 0.26], [0.06, 0.16, 0.06, 0x222226, -0.15, 0.08, -0.26],
      [0.5, 0.06, 0.12, 0x7a4a28, 0, 0.03, 0.05], [0.12, 0.06, 0.5, 0x6a3e20, 0.02, 0.06, 0], [0.7, 0.04, 0.7, 0x6a6a64, 0, 0.0, 0]]), MAT);
    this.root.add(legs);
    this.flame = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 0.9 });
    const fm2 = new THREE.MeshBasicMaterial({ color: 0xffe04a, transparent: true, opacity: 0.95 });
    for (const [x, z, h, m] of [[0, 0, 0.22, fm], [0.1, 0.06, 0.16, fm], [-0.09, -0.05, 0.17, fm], [0, 0, 0.12, fm2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, h, 6), m); c.position.set(x, 0.08 + h / 2, z); this.flame.add(c); }
    this.flame.visible = false;
    this.root.add(this.flame);
    this.light = new THREE.PointLight(0xff9a3a, 0, 4, 2);
    this.light.position.set(0, 0.5, 0);
    this.root.add(this.light);
    this.soupMat = new THREE.MeshStandardMaterial({ color: 0x6ab8ff, roughness: 0.3, emissive: 0x000000 });
    this.soup = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), this.soupMat);
    this.soup.rotation.x = -Math.PI / 2; this.soup.position.y = 0.55;
    this.root.add(this.soup);
    this.lid = new THREE.Mesh(model([[0.84, 0.05, 0.84, 0x3a3a40, 0, 0, 0], [0.12, 0.08, 0.12, 0x8a6a42, 0, 0.06, 0]]), MAT);
    this.lid.position.set(0, 0.69, 0);
    this.root.add(this.lid);
    this.lidHop = null;
    this.bubbleMat = new THREE.MeshStandardMaterial({ color: 0x9ad0ff, roughness: 0.2, transparent: true, opacity: 0.85 });
    this.bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), this.bubbleMat, 8);
    this.bubbles.count = 8;
    this.bubbles.frustumCulled = false;
    this.bub = Array.from({ length: 8 }, (_, i) => ({ x: (Math.random() - 0.5) * 0.5, z: (Math.random() - 0.5) * 0.5, t: Math.random(), sp: 0.6 + Math.random() * 0.8, i }));
    this.root.add(this.bubbles);
    this.bubbles.visible = false;
    // The recipe book, open on its stand.
    this.book = new THREE.Mesh(model([[0.12, 0.8, 0.12, 0x6a3e20, 0, 0.4, 0], [0.4, 0.04, 0.3, 0x6a3e20, 0, 0.8, 0], [0.48, 0.06, 0.36, 0xc8372d, 0, 0.85, 0], [0.21, 0.03, 0.32, 0xfff8e8, -0.11, 0.89, 0], [0.21, 0.03, 0.32, 0xfff8e8, 0.11, 0.89, 0], [0.02, 0.04, 0.33, 0x8a2a20, 0, 0.9, 0]]), MAT);
    this.book.position.set(BOOK_L.x, 0.12, BOOK_L.z);
    this.book.rotation.set(0, 0.5, 0);
    this.book.castShadow = true;
    G.add(this.book);
    s._addLocalCollider(G, POT_L.x, POT_L.z, 0.45);
    s._addLocalCollider(G, BOOK_L.x, BOOK_L.z, 0.22);
    // The dish that jumps out of the pot, the flying ingredient, the dog's cake and its candle.
    this.dish = new THREE.Group(); this.dish.visible = false; s.scene.add(this.dish);
    this.ingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
    this.ingMesh.visible = false; s.scene.add(this.ingMesh);
    this.fly = null; this.dishHop = null;
    this.party = null; // the dog's birthday
    G.updateMatrixWorld(true);
    const wp = (l, y = 0) => G.localToWorld(new THREE.Vector3(l.x, y, l.z));
    this.potAt = wp(POT_L, 0.12);
    this.potObj = s._addInteractable({ kind: 'cauldron', worldPos: this.potAt.clone(), iconY: 1.9, reach: 2.4, hitRadius: 0.7 });
    this.bookObj = s._addInteractable({ kind: 'recipebook', worldPos: wp(BOOK_L, 0.12), iconY: 1.7, reach: 2.0, hitRadius: 0.5 });
    this.lit = false;
    this.boil = 0; // 0 still, 1 bubbling, 2 boiling hard
    this.green = false;
    for (const m of [this.root, this.book]) m.traverse((o) => { o.userData.dynamic = true; });
  }
  // The wow: fwoosh, the fire lights, the cauldron bubbles, the lid jumps off and spins.
  ignite() {
    this.lit = true;
    this.flame.visible = true;
    this.bubbles.visible = true;
    this.boil = 2;
    this.lidHop = { k: 0, from: this.lid.position.clone(), to: new THREE.Vector3(0.75, 0.04, 0.35) };
    for (const c of ['#ff8a1a', '#ffe04a', '#ffffff']) this.s.particleBurst(this.potAt.clone().setY(this.potAt.y + 0.5), c, 18);
    setTimeout(() => { this.boil = 1; }, 2500);
  }
  setLit(on) {
    this.lit = on; this.flame.visible = on; this.bubbles.visible = on;
    if (on && !this.lidHop) { this.lid.position.set(0.75, 0.04, 0.35); this.lid.rotation.set(0.25, 0, 0.1); }
    if (!on) { this.lid.position.set(0, 0.69, 0); this.lid.rotation.set(0, 0, 0); }
  }
  setSoup(color, green = false) {
    this.green = green;
    this.soupMat.color.setHex(green ? 0x5ad02a : color);
    this.bubbleMat.color.setHex(green ? 0x8af04a : new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5).getHex());
  }
  // An ingredient flies from the hero into the pot (splash).
  throwIn(col) {
    const p = this.s.player.position;
    this.ingMesh.material.color.setHex(col);
    this.ingMesh.visible = true;
    this.fly = { k: 0, from: new THREE.Vector3(p.x, p.y + 1.3, p.z), to: this.potAt.clone().setY(this.potAt.y + 0.72) };
  }
  // The dish jumps out of the pot and lands in front of the hero.
  serve(kind, col, green) {
    const d = this.dish;
    d.clear();
    const add = (boxes) => d.add(new THREE.Mesh(model(boxes), MAT));
    if (green) add([[0.42, 0.16, 0.42, 0x8a5a32, 0, 0.08, 0], [0.36, 0.04, 0.36, 0x5ad02a, 0, 0.17, 0], [0.08, 0.08, 0.08, 0x8af04a, 0.08, 0.22, 0.04], [0.06, 0.06, 0.06, 0x8af04a, -0.1, 0.21, -0.06]]);
    else if (kind === 'soup') add([[0.42, 0.16, 0.42, 0xd8d0c0, 0, 0.08, 0], [0.36, 0.04, 0.36, col, 0, 0.17, 0], [0.04, 0.04, 0.3, 0xc0c0c8, 0.12, 0.22, 0]]);
    else if (kind === 'cake') add([[0.5, 0.2, 0.5, 0xf2d8a0, 0, 0.1, 0], [0.52, 0.06, 0.52, 0xff9ad0, 0, 0.23, 0], [0.36, 0.16, 0.36, 0xf2d8a0, 0, 0.34, 0], [0.38, 0.05, 0.38, 0xff9ad0, 0, 0.44, 0], [0.08, 0.08, 0.08, 0xe8302a, 0, 0.5, 0]]);
    else if (kind === 'gold') add([[0.12, 0.12, 0.5, 0xffd84a, 0, 0.1, 0], [0.08, 0.08, 0.14, 0xffd84a, 0, 0.1, 0.3], [0.04, 0.18, 0.04, 0x3fa83a, 0, 0.2, -0.28], [0.04, 0.14, 0.04, 0x3fa83a, 0.05, 0.18, -0.27]]);
    else add([[0.5, 0.24, 0.5, 0x8a5a32, 0, 0.12, 0], [0.52, 0.05, 0.52, 0xf4ecd8, 0, 0.26, 0], [0.3, 0.06, 0.08, 0xf2ead8, 0, 0.31, 0], [0.04, 0.2, 0.04, 0xfff4c8, 0.12, 0.38, 0.1]]);
    if (kind === 'gold' && !green) d.children[0].material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.6, emissive: 0x6a5000, emissiveIntensity: 0.5 });
    const p = this.s.player.position, a = Math.atan2(p.x - this.potAt.x, p.z - this.potAt.z), r = Math.min(1.1, Math.hypot(p.x - this.potAt.x, p.z - this.potAt.z) * 0.6);
    const tx = this.potAt.x + Math.sin(a) * r, tz = this.potAt.z + Math.cos(a) * r;
    d.position.copy(this.potAt).setY(this.potAt.y + 0.7);
    d.visible = true;
    this.dishHop = { k: 0, from: d.position.clone(), to: new THREE.Vector3(tx, this.s.groundAt(tx, tz) + 0.12, tz) };
  }
  clearDish() { this.dish.visible = false; this.dishHop = null; }
  // The dog's birthday: the cake in front of the hero, the dog sitting facing it in a party hat, the candle.
  party_(pet) {
    const s = this.s, p = s.player.position, a = s.player.rotation.y;
    const cx = p.x + Math.sin(a) * 1.1, cz = p.z + Math.cos(a) * 1.1;
    const cake = new THREE.Group();
    cake.add(new THREE.Mesh(model([[0.5, 0.24, 0.5, 0x8a5a32, 0, 0.12, 0], [0.52, 0.05, 0.52, 0xf4ecd8, 0, 0.26, 0], [0.3, 0.06, 0.08, 0xf2ead8, 0, 0.31, 0], [0.04, 0.2, 0.04, 0xfff4c8, 0.12, 0.38, 0.1]]), MAT));
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 6), new THREE.MeshBasicMaterial({ color: 0xffb02a }));
    flame.position.set(0.12, 0.53, 0.1);
    cake.add(flame);
    cake.position.set(cx, s.groundAt(cx, cz), cz);
    cake.userData.dynamic = true;
    s.scene.add(cake);
    // The dog sits on the other side of the cake, facing the hero; its party hat.
    const dx = cx + Math.sin(a) * 0.9, dz = cz + Math.cos(a) * 0.9;
    pet.hold = { x: dx, z: dz, ry: a + Math.PI };
    this.hatOn(pet, true);
    this.party = { cake, flame, puffs: 0, t: 0, eat: 0 };
    return this.party;
  }
  hatOn(pet, on) {
    const head = pet.mesh.userData.parts?.head;
    if (!head) return;
    if (!on) { if (pet.hat) { pet.hat.parent?.remove(pet.hat); pet.hat = null; } return; }
    if (pet.hat?.parent === head) return;
    const hat = new THREE.Mesh(model([[0.16, 0.04, 0.16, 0xff4aa0, 0, 0.02, 0], [0.12, 0.08, 0.12, 0x4ab0ff, 0, 0.08, 0], [0.08, 0.08, 0.08, 0xffd84a, 0, 0.16, 0], [0.04, 0.08, 0.04, 0xff4aa0, 0, 0.23, 0], [0.06, 0.06, 0.06, 0xffffff, 0, 0.29, 0]]), MAT);
    head.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(head), top = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2);
    head.worldToLocal(top);
    hat.position.copy(top);
    hat.rotation.z = 0.25;
    hat.scale.setScalar(1.7 / Math.max(0.5, head.getWorldScale(new THREE.Vector3()).y)); // (a party hat you can see from the game's camera)
    head.add(hat);
    pet.hat = hat;
  }
  // A puff on the candle: 1 the flame dances, 2 it goes out and lights up again, 3 out (smoke).
  puff() {
    const P = this.party;
    if (!P || P.puffs >= 3) return 0;
    P.puffs++;
    P.t = 0;
    const at = P.flame.getWorldPosition(new THREE.Vector3());
    if (P.puffs === 2) { P.flame.visible = false; setTimeout(() => { if (this.party === P && P.puffs === 2) { P.flame.visible = true; this.s.particleBurst(at, '#ffb02a', 8); } }, 900); }
    if (P.puffs === 3) { P.flame.visible = false; this.s.particleBurst(at, '#cccccc', 14); }
    return P.puffs;
  }
  endParty(pet) {
    const P = this.party;
    if (!P) return;
    this.s.scene.remove(P.cake);
    this.party = null;
    if (pet) pet.hold = null;
  }
  update(dt) {
    const s = this.s, p = s.player.position;
    this.t += dt;
    // The golden horse (session 2): it sparkles while it gallops.
    const gh = s.goldHorse, rid = s.horses?.riding;
    if (gh && rid && rid.def.id === gh.id && s.clock.elapsedTime < gh.until && Math.random() < dt * 14) s.particleBurst(rid.mesh.position.clone().setY(rid.mesh.position.y + 0.6 + Math.random() * 0.6), Math.random() < 0.5 ? '#ffd84a' : '#ffffff', 3);
    const near = !s.worlds?.current && Math.hypot(p.x - this.potAt.x, p.z - this.potAt.z) < 30;
    this.root.visible = this.book.visible = near;
    if (!near) return;
    // The fire flickers, the bubbles rise and pop (blop, blop), the lid's hop.
    if (this.lit) {
      this.flame.children.forEach((c, i) => { c.scale.y = 0.8 + Math.sin(this.t * (9 + i * 3) + i) * 0.25; });
      this.light.intensity = 1.2 + Math.sin(this.t * 13) * 0.25;
      const m = new THREE.Matrix4(), sp = this.boil === 2 ? 2.4 : 1;
      for (const b of this.bub) {
        b.t += dt * b.sp * sp;
        if (b.t > 1) { b.t = 0; b.x = (Math.random() - 0.5) * 0.5; b.z = (Math.random() - 0.5) * 0.5; if (b.i % 3 === 0) this.onBlop?.(); }
        const r = 0.03 + b.t * (this.boil === 2 ? 0.09 : 0.06);
        m.makeScale(r, r, r).setPosition(b.x, 0.55 + b.t * (this.boil === 2 ? 0.25 : 0.08), b.z);
        this.bubbles.setMatrixAt(b.i, m);
      }
      this.bubbles.instanceMatrix.needsUpdate = true;
    } else this.light.intensity = 0;
    if (this.lidHop) {
      const h = this.lidHop;
      h.k = Math.min(1, h.k + dt / 0.9);
      this.lid.position.lerpVectors(h.from, h.to, h.k);
      this.lid.position.y += Math.sin(h.k * Math.PI) * 1.0;
      this.lid.rotation.y = h.k * Math.PI * 4;
      this.lid.rotation.x = h.k * 0.25;
      if (h.k >= 1) { this.lidHop = null; this.onLid?.(); }
    }
    if (this.fly) {
      const f = this.fly;
      f.k = Math.min(1, f.k + dt / 0.6);
      this.ingMesh.position.lerpVectors(f.from, f.to, f.k);
      this.ingMesh.position.y += Math.sin(f.k * Math.PI) * 0.9;
      this.ingMesh.rotation.set(f.k * 8, f.k * 5, 0);
      if (f.k >= 1) { this.fly = null; this.ingMesh.visible = false; s.particleBurst(f.to, '#9ad0ff', 12); this.onSplash?.(); }
    }
    if (this.dishHop) {
      const h = this.dishHop;
      h.k = Math.min(1, h.k + dt / 0.7);
      this.dish.position.lerpVectors(h.from, h.to, easeOut(h.k));
      this.dish.position.y += Math.sin(h.k * Math.PI) * 1.1;
      this.dish.rotation.y = h.k * Math.PI * 2;
      if (h.k >= 1) { this.dishHop = null; this.onServed?.(); }
    }
    if (this.dish.visible && !this.dishHop && this.green && Math.random() < dt * 3) s.particleBurst(this.dish.position.clone().setY(this.dish.position.y + 0.3), '#8af04a', 3);
    if (this.party) {
      const P = this.party;
      P.t += dt;
      if (P.flame.visible) { P.flame.scale.set(1, 0.85 + Math.sin(this.t * 17) * 0.2 + (P.puffs === 1 && P.t < 1.2 ? Math.sin(P.t * 30) * 0.5 : 0), 1); P.flame.rotation.z = P.puffs === 1 && P.t < 1.2 ? Math.sin(P.t * 25) * 0.6 : 0; }
      if (P.eat > 0) { P.eat -= dt; P.cake.scale.setScalar(Math.max(0.05, P.eat / 2.4)); }
    }
  }
}
