import { LANGUAGES, LEVELS, WORDS, UI, buildSentence, AGE_LADDER, AGE_START, AGES } from './language-engine.js';
import { GameScene } from './scene.js';
import { NPC_INFO, QUESTS, rollLoot, WORD_EMOJI } from './content.js';
import { COSTUMES, playAction } from './characters.js';
import { loadModel, recognize, inkBox } from './handwriting.js';
import { SPELLS, spellById, spellWord } from './magic.js';
import { SRS, ensureCard, grade as srsGrade, gradeFromAttempt, chooseWord } from './srs.js';
import { CHAPTERS, SCENES, SPEAKERS, SIGNS, signWord, MIMOTS } from './story.js';
import { TRAVEL, LAVA, LAVA_FLAGS } from './regions.js';
import { setSignText } from './story3d.js';
import { BOSSES } from './bosses.js';
import { PET_NAMES } from './pet.js';
import { DECOR } from './decor.js';
import { PLACES, DISCOVER_RADIUS } from './landmarks.js';
import { ANIMAL_KINDS, HERDS } from './fauna.js';
import { HORSES } from './horse.js';
import { NEWS } from './news.js';
import { DTX, drawDefis, defiById } from './daily.js';
import { cocotteToday, COCOTTE } from './cocotte.js';
import { ATX, ALBUM_ANIMALS, KIND_TO_CARD, PLACE_WORDS, PLACE_HINTS, BOSS_HINTS, DISCOVERY, ALBUM_GOAL1, GOLD_CHANCE, PAGES1, PAGES2 } from './album.js';
import { FTX, CALENDAR, FLAME_STEPS, SNEEZE_STARS, HEARTH } from './flame.js';
import { PTX, CLOUDS, RINGS, POWER_TIME, GLIDE_TIME, ANIMALS_GOAL, POWER_KINDS } from './powers.js';
import { CTX, BUTTON_SPOTS, spotsOfPart, COPPER_LIFE, WIND_EVERY, SHINE_WORD } from './copper.js';
import { STX, SURPRISE_EVERY, rollSurprise } from './surprise.js';
import { SX, PILES, PATCH, SNOWMAN, HITS_PER_WORD, HITS_PER_ROUND, ROUNDS, REV_ROUNDS, PILE_BALLS, HATS, CARROT_WORD, CRYSTAL_WORD } from './snow.js';
import { MX, RIDES1, RIDES2, GATE as MINE_GATE } from './mine.js';
import { MineWorld } from './mineworld.js';
import { isAuto, keptLetters, wrongWords, sentenceOk, parseSentence, phraseWords, onlyKnownWords, SX as PHX } from './sentence.js';
import { LX, MoonWorld, PARTS, STARS } from './moon.js';
import { CX, CandyWorld, BUTTONS } from './candy.js';
import { CHX, START, PAD, FLY_RINGS, MEDALS, MEDALS1, ALARIC_TIME, ALARIC_SLOWER, FLY_RACE_TIME, medalFor, addTop, fmtTime } from './chrono.js';
import { PX, PIECES, PIECES1, OYSTERS, BELL_STAND, huntOrder } from './pirate.js';
import { ReefWorld } from './reef.js';
import { AX, RANGE, RACK, SHOTS1, CLACS, CHIEF_HP, CHIEF_AT } from './archery.js';
import { ZX, NEST, LAND_AT, CHAIN, FLIGHT_S, FALLEN, BRIDGES, SkyWorld } from './dragon.js';
import { BUILDX, MODELS as BUILD_MODELS, TYPES as BUILD_TYPES, TYPE_HEX as BUILD_HEX, START_STOCK as BUILD_STOCK, TOWER as BUILD_TOWER, REBUILD, MORE as BUILD_MORE, SIGN, STAND, FER_AT as BUILD_FER } from './build.js';
import { GX, PLOTS, PLOT_N, BENCH as GBENCH, GROW_S, SEEDS_N, GIANT_EVERY, vegName, GiantGarden } from './garden.js';
import { WOOLX, BENCH, BED, SHEEP_N as WOOL_N, HERD, CSHEAR, REGROW_S as WOOL_REGROW, COLORS as WOOL_COLORS, NATURAL as WOOL_NATURAL, SUBJECT as WOOL_SUBJECT, colorById, woolName } from './wool.js';
import { PALX, PALS, NAMES, BASKET, FISH, DEN, POF_GOAL, cap } from './cats.js';
import { KX, RECIPES, ING, GOLD_SECS } from './kitchen.js';
import { QX, REQUESTS, ITEMS, WHO, SPOTS, GOODS, BOARD, REP_STATUE, SHOP_PRICE } from './quests.js';
import { MX as MAILX, LETTERS, REPLIES, GIFTS, SANTA_WORD, SLEIGH_AT } from './mail.js';
import { TPX, LANDINGS, LEVERS, ANA_N, LOCKS_MIN, WORDS2_MIN, FRONT as T_FRONT, scramble, buildCross, cellsOf } from './temple.js';
import { MDX, MEDALS1 as BULL1, MEDALS2 as BULL2, FRONT, PODIUM_RY, longMin, chestGeo, chestMesh } from './medals.js';
import { DUX, AVATARS, BOARD as D_BOARD, BOARD_Y as D_BOARD_Y, ROUNDS as D_ROUNDS, CRAZY as D_CRAZY, WAVE as D_WAVE, DOG_EVERY, POINTS as POINTS_D, buildPrize } from './duel.js';
import { TOX, ARENA as TOUR_ARENA, FACE as FACE_T, ROUNDS as T_ROUNDS, PER_ROUND, GOLD_AT, CUP_AFTER, CUPS, POINTS, CUP_L, buildCupShelf } from './tourney.js';
import { TX as TREEX, BALL_WORDS as TREE_BALLS, BALL_COLORS as TREE_BALL_COLORS, GARLANDS, RUNGS as TREE_RUNGS, GIFTS as TREE_GIFTS, STAR_WORD, LIGHT_WORD, LADDER_A, LADDER_BASE as TREE_LADDER } from './tree.js';
import { FX as FARCEX, FAKES as FARCE_FAKES, GAGS as FARCE_GAGS, FLAGS as FARCE_FLAGS, HOP as FARCE_HOP, HOP_TO as FARCE_HOP_TO, PRANK_HOURS } from './farces.js';
import { PoleWorld } from './northpole.js';
import { LavaWorld, LWX, STONES, GEYSERS1, GEYSERS2, STREAMS, buildGlowLamp } from './lavaworld.js';
import { GWX, TRADES, FLAMES4, SHOE_L, buildShoeStand } from './groins.js';
import { LDX, buildEggNest } from './lavadragon.js';
import { SCALES, TIPTOES, HITS2, HITS3 } from './lavaworld.js';
import { VX, FireWorld, STAR_CAP } from './volcano.js';
import { WX, SLED_AT, HATS as HAT_N, RUNS, SledWorld, adventDay, noelWord, doorGift } from './winter.js';
import { PROGRAMME, PROGRAMME_SHARE, SENTENCES_READY, PROGRAMME_WORDS, PHRASE_CANDIDATES, themesFor, themeWords, themeDay, upcomingThemes } from './programme.js';

const STORAGE_KEY = 'spelling-empires-v2';
const MAX_TRIES = 3;
const FIRST_TRY_STARS = 3;
const RETRY_STARS = 1;
const MAX_GUESS_LENGTH = 20;

const ENEMY_TAUNTS = {
  en: ['Your tiles will be mine!', 'Here I come!', 'Watch out!', 'I want that tile!', 'Get ready!', 'Here I go!'],
  fr: ['Tes cases seront à moi !', 'Me voilà !', 'Fais attention !', 'Je veux cette case !', 'Prépare-toi !', 'J\'arrive !'],
};

// Recipes. `parts` are material ids; `requires` are objects you must already own (they are kept).
// Tiered tools (`pickaxe_diamond`, ...) replace the lower tier in the hand.
const CRAFTABLES = [
  { id: 'pickaxe', emoji: '⛏️', name: { en: 'Pickaxe', fr: 'Pioche' }, parts: ['iron', 'wood', 'stone'] },
  { id: 'axe', emoji: '🪓', name: { en: 'Axe', fr: 'Hache' }, parts: ['iron', 'wood', 'wood'] },
  { id: 'scythe', emoji: '🌙', name: { en: 'Scythe', fr: 'Faux' }, parts: ['iron', 'iron', 'wood'] },
  { id: 'hammer', emoji: '🔨', name: { en: 'Hammer', fr: 'Marteau' }, parts: ['iron', 'stone', 'wood'] },
  { id: 'sword', emoji: '⚔️', name: { en: 'Sword', fr: 'Épée' }, parts: ['iron', 'wood', 'fire'] },
  { id: 'torch', emoji: '🔦', name: { en: 'Torch', fr: 'Torche' }, parts: ['wood', 'fire', 'iron'] },
  { id: 'bread', emoji: '🍞', name: { en: 'Bread', fr: 'Pain' }, parts: ['wheat', 'fire', 'water'] },
  { id: 'potion', emoji: '🧪', name: { en: 'Potion', fr: 'Potion' }, parts: ['water', 'flower', 'crystal'] },
  { id: 'wand', emoji: '🪄', name: { en: 'Magic wand', fr: 'Baguette magique' }, parts: ['wood', 'crystal', 'flower'] },
  { id: 'rod', emoji: '🎣', name: { en: 'Fishing rod', fr: 'Canne à pêche' }, parts: ['wood', 'wood', 'cloth'] },
  { id: 'lantern', emoji: '🏮', name: { en: 'Magic lantern', fr: 'Lanterne magique' }, parts: ['mushroom', 'mushroom', 'iron'] },
  { id: 'house', emoji: '🏠', name: { en: 'House', fr: 'Maison' }, parts: ['wood', 'stone', 'wood'] },
  { id: 'boat', emoji: '⛵', name: { en: 'Boat', fr: 'Bateau' }, parts: ['wood', 'wood', 'cloth'] },
  { id: 'pickaxe_diamond', emoji: '💎', name: { en: 'Diamond pickaxe', fr: 'Pioche en diamant' }, parts: ['diamond', 'diamond', 'wood'], requires: ['pickaxe', 'hammer'] },
  { id: 'sword_diamond', emoji: '💎', name: { en: 'Diamond sword', fr: 'Épée en diamant' }, parts: ['diamond', 'diamond', 'iron'], requires: ['sword', 'hammer'] },
  // Repeatable recipes (`repeat`): the result goes into the bag, as many times as you like.
  { id: 'brochette', emoji: '🍢', name: { en: 'Skewer', fr: 'Brochette' }, parts: ['meat', 'wood', 'fire'], repeat: true },
  { id: 'bucket', emoji: '🪣', name: { en: 'Lava bucket', fr: 'Seau de lave' }, parts: ['iron', 'fire', 'stone'] },
  // For the puppy (shown once it is tamed); it does not count towards finishing the game.
  // Horse armour (made once a horse is tamed): iron, then diamond. Zombies bounce off it.
  { id: 'horse_armor_iron', emoji: '🐴', name: { en: 'Iron horse armor', fr: 'Armure de cheval en fer' }, parts: ['iron', 'iron', 'iron'], needsHorse: true, extra: true },
  { id: 'horse_armor_diamond', emoji: '🐎', name: { en: 'Diamond horse armor', fr: 'Armure de cheval en diamant' }, parts: ['diamond', 'diamond', 'iron'], requires: ['horse_armor_iron'], needsHorse: true, extra: true },
  { id: 'heart_pie', emoji: '🥧', name: { en: 'Heart pie', fr: 'Tarte du cœur' }, parts: ['wheat', 'flower', 'fire'], extra: true },
  { id: 'dog_armor', emoji: '🛡️', name: { en: 'Dog armor', fr: 'Armure du chien' }, parts: ['iron', 'iron', 'wood'], needsPet: true, extra: true },
  { id: 'axe_obsidian', emoji: '🟪', name: { en: 'Obsidian axe', fr: 'Hache en obsidienne' }, parts: ['obsidian', 'obsidian', 'diamond'], requires: ['axe', 'hammer'] },
];
const itemName = (item) => item.name[lang] ?? item.name.en;
const craftable = (id) => CRAFTABLES.find((c) => c.id === id);
// Recipes that count towards finishing the game (repeatable ones do not).
const FINITE_CRAFTS = CRAFTABLES.filter((c) => !c.repeat && !c.extra);

// Crafted objects the hero can carry and use with the action button.
const HOLDABLE_IDS = ['pickaxe', 'axe', 'scythe', 'hammer', 'sword', 'torch', 'lantern', 'rod', 'wand', 'potion', 'bread', 'bucket'];
// Best owned version of a tool (diamond beats iron, obsidian beats diamond).
function bestVersion(base) {
  const owned = (game?.crafted ?? []).filter((id) => id === base || id.startsWith(`${base}_`));
  const rank = (id) => (id.endsWith('_obsidian') ? 2 : id.endsWith('_diamond') ? 1 : 0);
  return owned.sort((a, b) => rank(b) - rank(a))[0] ?? null;
}
const ownsTool = (base) => !!bestVersion(base);

const MATERIAL_EMOJI = {
  iron: '⛓️', wood: '🪵', fire: '🔥', stone: '🪨', wheat: '🌾',
  water: '💧', cloth: '🧵', flower: '🌸', crystal: '🔮', diamond: '💎', obsidian: '🟪', mushroom: '🍄', fish: '🐟', meat: '🍖', brochette: '🍢',
};

// Each building yields its own materials. Spelling words come from the level word list,
// never from the material names.
const MATERIAL_FR = {
  iron: 'fer', wood: 'bois', fire: 'feu', stone: 'pierre', wheat: 'blé',
  water: 'eau', cloth: 'toile', flower: 'fleur', crystal: 'cristal', diamond: 'diamant', obsidian: 'obsidienne',
  mushroom: 'champignon', fish: 'poisson', chest: 'trésor', meat: 'viande', brochette: 'brochette',
};
const TOOL_NAMES = { pickaxe: { en: 'a pickaxe', fr: 'une pioche' }, axe: { en: 'an axe', fr: 'une hache' }, scythe: { en: 'a scythe', fr: 'une faux' }, rod: { en: 'a fishing rod', fr: 'une canne à pêche' } };
// Every house offers wood among its materials so the first tools are easy to make.
const HOUSE_MATERIALS = {
  forge: ['iron', 'fire', 'stone', 'wood'],
  shop: ['cloth', 'crystal', 'iron', 'wood'],
  tavern: ['wheat', 'water', 'fire', 'wood'],
  tower: ['crystal', 'flower', 'water', 'wood'],
  cottage: ['wood', 'flower', 'wheat', 'stone'],
  guild: ['stone', 'wood', 'cloth', 'iron'],
};
const materialName = (id) => (lang === 'fr' ? MATERIAL_FR[id] : id);

let lang = 'en';
let t = UI.en;

const $ = (selector) => document.querySelector(selector);
const screens = {
  menu: $('#screen-menu'),
  game: $('#screen-game'),
  results: $('#screen-results'),
  trophy: $('#screen-trophy'),
  help: $('#screen-help'),
  parents: $('#screen-parents'),
  album: $('#screen-album'),
  wardrobe: $('#screen-wardrobe'),
};
const spellInput = $('#spell-input');
const spellTilesEl = $('#spell-tiles');
const spellRevealEl = $('#spell-reveal');
const revealTiles = $('#reveal-tiles');
const spellResultEl = $('#spell-result');
const spellKeyboard = $('#spell-keyboard');
const spellCheckBtn = $('#spell-check-btn');
const spellContinueBtn = $('#spell-continue-btn');
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;

let progress = loadProgress();
publishSharedProgress(true);
let game = null;
let isLocked = false;
let voice = null;
let spellContext = null;
let audioCtx = null;
let streak = 0;
let scene3D = null;

function defaultProgress() {
  return { stars: 0, victories: 0, mastered: {}, difficult: {}, keyboard: true, lang: 'en', inventory: {}, crafted: [], wordStats: {}, daily: {} };
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const p = { ...defaultProgress(), ...saved };
    // v1.15: at 6 the grey model now comes now and then (it used to be always on).
    if (p.age === 6 && p.traceGuide === true && !p.guideAutoV15) { p.traceGuide = 'auto'; p.guideAutoV15 = true; }
    return p;
  } catch {
    return defaultProgress();
  }
}

/* ===== WORD STATISTICS (parents' dashboard) =====
   progress.wordStats["fr:vélo"] = { lang, word, level, seen, correct, wrong, firstTry, lastSeen, misspellings[] }
   progress.daily["2026-11-15"] = { attempts, correct } */
function wordStat(w) {
  progress.wordStats ??= {};
  const key = `${lang}:${w.id ?? w.word}`;
  progress.wordStats[key] ??= { lang, word: w.id ?? w.word, level: w.level, seen: 0, correct: 0, wrong: 0, firstTry: 0, lastSeen: 0, misspellings: [] };
  return progress.wordStats[key];
}
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Spaced repetition à la Anki (see srs.js): every attempt grades the word's card.
function recordAttempt(w, guess, ok, tries) {
  const s = wordStat(w);
  const wasNew = ensureCard(s).state === 'new';
  if (ok) { s.correct += 1; if (tries === 1) s.firstTry += 1; }
  else { s.wrong += 1; s.misspellings = [guess, ...s.misspellings].slice(0, 5); }
  // Practising a known word before it is due does not move its schedule forward (only a miss counts).
  const early = s.state === 'review' && s.due > Date.now();
  if (!(early && ok)) {
    srsGrade(s, gradeFromAttempt({
      ok, firstTry: tries === 1, copied: !!spellContext?.copyMode,
      ms: Date.now() - (spellContext?.startedAt ?? Date.now()), length: w.word.replace(/ /g, '').length, drawing: progress.inputMode === 'draw',
    }));
  }
  if (wasNew) { progress.daily ??= {}; const d = (progress.daily[todayKey()] ??= { attempts: 0, correct: 0 }); d.newCards = (d.newCards ?? 0) + 1; }
  s.lastSeen = Date.now();
  progress.daily ??= {};
  const day = (progress.daily[todayKey()] ??= { attempts: 0, correct: 0 });
  day.attempts += 1;
  if (ok) day.correct += 1;
}

function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...progress, lang })); } catch { /* blocked */ }
  publishSharedProgress();
}

/* ===== PROGRÈS PARTAGÉS ENTRE LES JEUX =====
   Les jeux publiés sur mesnilgr.github.io partagent la mémoire du navigateur. Chacun écrit sa partie de
   localStorage['mesnil.progres'] et peut lire celle des autres ; rien ne quitte l'appareil.
   { v: 1, age, maj, jeux: { 'spelling-empires': { nom, maj, mots: { 'fr:vélo': { mot, lang, ok, rate, premier, vu } } } } } */
function publishSharedProgress(force = false) {
  const now = Date.now();
  if (!force && now - (publishSharedProgress.at || 0) < 2000) return;
  publishSharedProgress.at = now; // propriété de la fonction : utilisable dès le chargement, avant les let du module
  try {
    const KEY = 'mesnil.progres';
    const all = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    const mots = {};
    const stats = Object.values(progress.wordStats ?? {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)).slice(0, 300);
    for (const st of stats) {
      mots[`${st.lang}:${st.word}`] = { mot: st.word, lang: st.lang, ok: st.correct || 0, rate: st.wrong || 0, premier: st.firstTry || 0, vu: st.lastSeen || 0 };
    }
    all.v = 1;
    all.jeux ??= {};
    if (progress.age) all.age = progress.age;
    all.jeux['spelling-empires'] = { nom: 'Spelling Empires', maj: now, mots };
    all.maj = now;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* blocked */ }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Difficulty is part of the world: houses ask level 1, things out in the world level 2,
// and rare diamond / obsidian ores level 3.
function tierFor(obj) {
  if (obj.kind !== 'node' || obj.decor || obj.nodeType === 'fish') return 0;
  if (obj.material === 'diamond' || obj.material === 'obsidian') return 2;
  return 1;
}
function levelFor(obj) { return levelAt(tierFor(obj)); }

/* ===== AGE: which word lists a child gets ===== */
// The age picks a starting rung on the ladder; every rung the child has mastered (90 % of its
// words spelled right first time) is skipped, so the words grow with them (at most two rungs).
function ladderStart() {
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr;
  let start = AGE_START[lang]?.[progress.age ?? 6] ?? 0;
  for (let k = 0; k < 2 && start < ladder.length - 1; k++) {
    const words = wordsForLevel(ladder[start]);
    const done = words.filter((w) => progress.mastered[w.word]).length;
    if (words.length && done / words.length >= 0.9) start += 1; else break;
  }
  return start;
}
function levelAt(tier) {
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr;
  return ladder[Math.min(ladderStart() + tier, ladder.length - 1)];
}
// Levels that belong to this child (album, parents' table): from the age's rung to two above the current one.
function childLevels() {
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr;
  const a = AGE_START[lang]?.[progress.age ?? 6] ?? 0;
  return ladder.slice(a, Math.min(ladder.length, ladderStart() + 3));
}
// Helps that suit each age (the parents can still change them).
// At 6 the grey model letter comes now and then ('auto'): often for a new word, rarely for a word
// already known, so it helps to memorise without doing the work for the child.
function applyAgeDefaults(age) {
  progress.traceGuide = age <= 5 ? true : age === 6 ? 'auto' : false;
  if (age === 5) progress.inputMode = 'draw';
}
function setAge(age, { defaults = true } = {}) {
  const changed = progress.age !== age;
  progress.age = age;
  if (changed && defaults) applyAgeDefaults(age);
  wordQueues = {};
  saveProgress();
  if (changed) refreshSpots?.();
}
function ageButtons(container, onPick) {
  container.replaceChildren(...AGES.map((a) => {
    const b = el('button', `age-btn${progress.age === a ? ' is-on' : ''}`);
    b.type = 'button';
    b.append(document.createTextNode(String(a)), el('small', '', t.ageYears));
    b.addEventListener('click', () => onPick(a));
    return b;
  }));
}
function askAge(then, hello = '') {
  ageButtons($('#age-buttons'), (a) => { setAge(a); $('#age-modal').hidden = true; then?.(); });
  $('#age-modal').hidden = false;
  speak(hello ? `${hello} ${t.ageQuestion}` : t.ageQuestion, 0.9);
}

// The child's first name: asked once (first game, or the next game of an existing player),
// changed in the parents' corner. undefined = never asked, '' = skipped. Stays on this device.
function cleanName(raw) {
  const n = String(raw ?? '').replace(/[^\p{L}\p{M}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
  return n ? n[0].toLocaleUpperCase() + n.slice(1) : '';
}
function childName() { return progress.childName || ''; }
function setChildName(raw) { progress.childName = cleanName(raw); saveProgress(); }
function askName(then) {
  const modal = $('#name-modal'), input = $('#name-input'), hint = $('#name-hint');
  input.value = childName();
  input.placeholder = t.namePlaceholder;
  hint.hidden = true;
  modal.hidden = false;
  speak(t.nameQuestion, 0.9);
  setTimeout(() => input.focus(), 60);
  const done = (n) => {
    $('#name-form').onsubmit = null; $('#name-skip').onclick = null;
    setChildName(n);
    input.blur();
    modal.hidden = true;
    then?.(childName());
  };
  $('#name-form').onsubmit = (e) => {
    e.preventDefault();
    const n = cleanName(input.value);
    if (!n) { hint.textContent = t.nameEmpty; hint.hidden = false; speak(t.nameEmpty, 0.9); input.focus(); return; }
    done(n);
  };
  $('#name-skip').onclick = () => done('');
}
// Before playing: the first name (once), then the age (once).
function beforePlay(go) {
  const afterName = (n) => {
    const hello = n ? t.nameHello(n) : '';
    if (!progress.age) { askAge(go, hello); return; }
    go();
    if (hello) { toast(`👋 ${hello}`, 3000); speak(hello, 0.95); }
  };
  if (progress.childName === undefined) askName(afterName);
  else if (!progress.age) askAge(go);
  else go();
}
// Parents' corner: the programme of the week (follow the calendar, pick a theme, or turn it off).
function renderProgrammeCard() {
  const sel = $('#dash-programme');
  if (!sel) return;
  const opt = (value, text) => { const o = el('option', '', text); o.value = value; return o; };
  sel.replaceChildren(opt('auto', t.progAuto), ...PROGRAMME.map((p) => opt(p.id, `${p.emoji} ${p.name}`)), opt('off', t.progOff));
  sel.value = progress.programme ?? 'auto';
  sel.onchange = () => {
    progress.programme = sel.value;
    // A theme picked by hand opens progressively from today.
    if (sel.value !== 'auto' && sel.value !== 'off') progress.programmeSince = todayKey(); else delete progress.programmeSince;
    saveProgress(); renderProgrammeCard();
  };
  const ths = programmeThemes();
  $('#dash-prog-now').textContent = lang !== 'fr' ? t.progFrOnly : ths.length
    ? t.progNow(ths.map((th) => `${th.emoji} ${th.name} (${th.blurb}) : ${th.needs === 'sentences' ? progPhraseNote() : t.progOpen(programmeItems(th).length, themeWords(th).length)}`).join(' · '))
    : t.progNone;
  const day = (d) => d.split('-').reverse().slice(0, 2).join('/');
  $('#dash-prog-list').replaceChildren(...upcomingThemes(todayKey()).map((p) => el('li', '', `${day(p.from)} → ${day(p.to)} : ${p.emoji} ${p.name} (${p.blurb})${p.needs === 'sentences' && !SENTENCES_READY ? ` — ${t.progSoon}` : ''}`)));
}
// The sentence week in the parents' corner: the rules, and how many sentences the child's learnt words allow.
function progPhraseNote() {
  const n = PHRASE_CANDIDATES.filter((x) => onlyKnownWords(x, knownWords())).length;
  if (lang === 'en') return (progress.age ?? 6) <= 5 ? 'no sentences at 5: être, avoir, aller instead' : `one sentence every 10 words at most, with learned words only (${n} possible today), otherwise être, avoir, aller`;
  return (progress.age ?? 6) <= 5 ? 'pas de phrases à 5 ans : être, avoir, aller à la place' : `une phrase sur 10 au plus, seulement avec des mots acquis (${n} possibles aujourd’hui), sinon être, avoir, aller`;
}
// "Bravo" messages: a different one each time, with the child's name now and then (one in three).
const PRAISE = {
  fr: { first: ['Orthographe parfaite !', 'Bravo !', 'Génial !', 'Trop fort !', 'Waouh, parfait !', 'Magnifique !', 'Champion !', 'Du premier coup !', 'Super !'], again: ['Tu y es arrivé !', 'Bien joué !', 'Tu as réussi !', 'Tu n’as rien lâché, bravo !'] },
  en: { first: ['Perfect spelling!', 'Great job!', 'Awesome!', 'Amazing!', 'Wow, perfect!', 'Fantastic!', 'Champion!', 'First try!', 'Super!'], again: ['You got it!', 'Well played!', 'You did it!', 'You never gave up, great job!'] },
};
let praiseCount = 0, lastPraise = -1;
function praise(firstTry) {
  const list = (PRAISE[lang] ?? PRAISE.fr)[firstTry ? 'first' : 'again'];
  let k = Math.floor(Math.random() * list.length);
  if (k === lastPraise) k = (k + 1) % list.length;
  lastPraise = k;
  const base = list[k];
  const n = childName();
  return n && praiseCount++ % 3 === 0 ? t.nameIn(base, n) : base;
}

/* ===== THE WORD PARTY: every success is a little celebration ===== */
// The letters hop one after the other on a rising tune, a big emoji pops up, the stars fly to the
// counter, a run of words right first time gets a fanfare (3, 5, 10, then every 5), and now and then
// a golden word (worth three times the stars) shines before it is spelled.
const OOPS = { fr: ['Presque !', 'Oups, pas tout à fait !', 'Pas grave, on réessaie !', 'Tu y es presque !'], en: ['Almost!', 'Oops, not quite!', 'Never mind, try again!', 'Nearly there!'] };
const CHEER_EMOJI = ['🎉', '🤩', '🌟', '🥳', '💪', '✨', '🚀', '🦄', '👏', '😎'];
const STREAK_CHEER = { fr: (n) => `🔥 ${n} d’affilée !`, en: (n) => `🔥 ${n} in a row!` };
const GOLD_TXT = {
  fr: { title: '✨ Mot doré !', instr: 'Un mot doré ! Réussi du premier coup, il vaut trois fois plus d’étoiles !', won: '✨ Mot doré : trois fois plus d’étoiles !', say: 'Un mot doré !' },
  en: { title: '✨ Golden word!', instr: 'A golden word! Right first time, it is worth three times the stars!', won: '✨ Golden word: three times the stars!', say: 'A golden word!' },
};
const goldTxt = () => GOLD_TXT[lang] ?? GOLD_TXT.fr;
const TUNE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
const isTestRun = /[?&]test\b/.test(location.search);
function goldChance() { return window.__se?.goldChance ?? (isTestRun ? 0 : 0.1); }
// A material won flies from the spelling window to the inventory bar.
function flyItem(emoji) {
  const card = $('#spell-modal .spell-modal-card'), target = $('#materials-display') ?? $('#inventory-panel');
  if (!card || !target || !emoji) return;
  const a = card.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (!b.width) return;
  if (window.__se) window.__se.flownItems = (window.__se.flownItems ?? 0) + 1;
  const it = el('span', 'fly-star fly-item', emoji);
  const x0 = a.left + a.width / 2 - 16, y0 = a.top + a.height * 0.55;
  it.style.left = `${x0}px`; it.style.top = `${y0}px`;
  document.body.append(it);
  setTimeout(() => { it.style.transform = `translate(${b.left + Math.min(b.width, 120) / 2 - x0}px, ${b.top + b.height / 2 - y0}px) scale(0.7)`; it.style.opacity = '0.3'; }, 400);
  setTimeout(() => { it.remove(); target.classList.remove('is-bump'); void target.offsetWidth; target.classList.add('is-bump'); playTone(988, 0.07, 'triangle', 0.05); }, 1200);
}
function flyStars(k) {
  const card = $('#spell-modal .spell-modal-card'), target = $('#hud-stars');
  if (!card || !target) return;
  const a = card.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (!b.width) return;
  if (window.__se) window.__se.flown = (window.__se.flown ?? 0) + k;
  for (let i = 0; i < k; i++) {
    const st = el('span', 'fly-star', '★');
    st.style.left = `${a.left + a.width / 2 - 13 + (i - k / 2) * 14}px`;
    st.style.top = `${a.top + a.height * 0.45}px`;
    document.body.append(st);
    setTimeout(() => {
      st.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2 + (i - k / 2) * 14)}px, ${b.top + b.height / 2 - (a.top + a.height * 0.45)}px) scale(0.6)`;
      st.style.opacity = '0.2';
    }, 30 + i * 70);
    setTimeout(() => { st.remove(); if (i === k - 1) { const pill = target.parentElement ?? target; pill.classList.remove('is-bump'); void pill.offsetWidth; pill.classList.add('is-bump'); playTone(1568, 0.08, 'triangle', 0.06); } }, 820 + i * 70);
  }
}
function cheerSuccess({ firstTry, copied, earned, golden, record = false }) {
  const tiles = $('#spell-tiles'), card = $('#spell-modal .spell-modal-card');
  $('#spell-attempts').textContent = '';
  if (copied) return;
  tiles.classList.remove('is-cheer'); void tiles.offsetWidth; tiles.classList.add('is-cheer');
  const n = Math.min(10, tiles.querySelectorAll('.tile').length);
  for (let i = 0; i < n; i++) playTone(TUNE[i], 0.09, 'triangle', 0.05, 0.15 + i * 0.08);
  if (firstTry && card) {
    const e = el('div', 'cheer-emoji', golden ? '🏆' : CHEER_EMOJI[Math.floor(Math.random() * CHEER_EMOJI.length)]);
    card.append(e);
    setTimeout(() => e.remove(), 1700);
  }
  if (earned > 0) setTimeout(() => flyStars(Math.min(earned, 9)), 350);
  if (record && card) {
    const b = el('div', 'cheer-streak cheer-record', funTxt().record(streak));
    card.append(b);
    setTimeout(() => b.remove(), 2600);
    setTimeout(() => { launchConfetti(); sfxVictory(); }, 450);
  } else if (firstTry && (streak === 3 || streak === 5 || streak === 10 || (streak > 10 && streak % 5 === 0)) && card) {
    const b = el('div', 'cheer-streak', (STREAK_CHEER[lang] ?? STREAK_CHEER.fr)(streak));
    card.append(b);
    setTimeout(() => b.remove(), 2300);
    setTimeout(() => { launchConfetti(); sfxVictory(); }, 450);
  } else if (golden && firstTry) {
    setTimeout(() => { launchConfetti(); [1319, 1568, 2093, 2637].forEach((f, i) => playTone(f, 0.18, 'sine', 0.07, i * 0.09)); }, 400);
  }
}

function wordsForLevel(levelId) {
  return WORDS[lang].filter((w) => w.level === levelId);
}

// Words are served from a shuffled queue: tricky words first, then unmastered, then the rest,
// so a child meets every word of the level before any repeats.
let wordQueues = {};
// Anki-style choice: words due for (re)learning or review first, then new words up to the
// daily limit, then practice of known words. Now and then a word due from an easier list.
let lastPicked = '';
// Programme de la semaine (programme.js): the theme running today, from the calendar or the
// parents' choice. About one word in two comes from it (not for bosses, portals or Mimots).
// Several strands can run on the same day (the verbs, the articles, the colours).
function programmeThemes() { return lang === 'fr' ? themesFor(todayKey(), progress.programme ?? 'auto') : []; }
// The theme opens progressively: its day counts from its start on the calendar, or from the day the
// parents picked it by hand.
function programmeDay(theme) {
  const today = todayKey(), manual = (progress.programme ?? 'auto') !== 'auto';
  return themeDay(theme, today, manual ? (progress.programmeSince ?? today) : undefined);
}
function programmeItems(theme) { return themeWords(theme, { day: programmeDay(theme) }); }
// Little sentences, the parent's rules (29 Nov): none at 5; from 6, one sentence every 10 words at
// most, to start with; and only sentences whose every word the child has already learnt. A word is
// learnt when its card has graduated (right first time, then right again when it came back) and has
// not been missed since. Everywhere a sentence could come (the programme's sentence week, the candy
// land, the old "phrases" rung), a word comes instead when no sentence is allowed.
const PHRASE_EVERY = 10;
const PROG_WRITTEN = new Map(Object.values(PROGRAMME_WORDS).flat().filter((w) => !w.phrase).map((w) => [w.id, w.word]));
function knownWords() {
  const known = new Set();
  for (const [key, st] of Object.entries(progress.wordStats ?? {})) {
    if (!st || !key.startsWith(`${lang}:`)) continue;
    if ((st.state ?? ensureCard({ ...st }).state) !== 'review') continue;
    const id = key.slice(lang.length + 1), w = PROG_WRITTEN.get(id) ?? id;
    if (!/[\s.?!]/.test(w)) known.add(w.toLocaleLowerCase('fr-FR'));
  }
  return known;
}
const isSentence = (w) => !!w && (!!w.phrase || /\s/.test(w.word));
function phraseGateOpen() {
  if (lang !== 'fr' || (progress.age ?? 6) <= 5) return false;
  return !!window.__se?.phraseNow || (progress.sincePhrase ?? 0) >= PHRASE_EVERY - 1;
}
let recentPhrases = [];
// A sentence made only of learnt words (null when there is none yet): the shortest ones first (three
// words), all of them once five sentences have been written.
function knownPhrase() {
  const known = knownWords();
  let pool = PHRASE_CANDIDATES.filter((x) => onlyKnownWords(x, known));
  if (!pool.length) return null;
  if ((progress.phrasesDone ?? 0) < 5) { const min = Math.min(...pool.map((x) => phraseWords(x).length)); pool = pool.filter((x) => phraseWords(x).length === min); }
  const fresh = pool.filter((x) => !recentPhrases.includes(x)), from = fresh.length ? fresh : pool;
  const text = from[Math.floor(Math.random() * from.length)];
  recentPhrases = [text, ...recentPhrases].slice(0, Math.max(0, Math.min(6, pool.length - 1)));
  return { id: `mp:${text}`, level: 'programme', pic: '💬', sentence: text, ...parseSentence(text) };
}
// A sentence if one may come now (then the count of words starts again), otherwise null.
function phraseIfDue() {
  if (!phraseGateOpen()) return null;
  const p = knownPhrase();
  if (p) progress.sincePhrase = 0;
  return p;
}
function programmeWord(stats, opts) {
  const themes = programmeThemes();
  if (!themes.length) return null;
  if (!window.__se?.programmeAlways && Math.random() >= PROGRAMME_SHARE) return null;
  // The sentence week: a sentence only when the rules allow one, otherwise être / avoir / aller.
  if (themes.some((th) => th.needs === 'sentences')) { const p = phraseIfDue(); if (p) return p; }
  const items = themes.flatMap((th) => (th.needs === 'sentences' ? themeWords(PROGRAMME.find((p) => p.id === th.fallback)) : programmeItems(th)));
  if (!items.length) return null;
  return chooseWord(items, stats, (w) => `${lang}:${w.id}`, { ...opts, newPerDay: 99 })?.w ?? items[Math.floor(Math.random() * items.length)];
}
function pickWord(levelId = 'easy', { programme = true } = {}) {
  const stats = progress.wordStats ?? {};
  const key = (w) => `${lang}:${w.word}`;
  const opts = { newToday: progress.daily?.[todayKey()]?.newCards ?? 0, newPerDay: progress.newPerDay ?? SRS.newPerDay, avoid: lastPicked };
  const pw = programme ? programmeWord(stats, opts) : null;
  if (pw) { lastPicked = pw.word; return pw; }
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr;
  const i = ladder.indexOf(levelId), a = AGE_START[lang]?.[progress.age ?? 6] ?? 0;
  let pick = null;
  if (i > a && Math.random() < 0.3) {
    const lower = ladder.slice(a, i).flatMap(wordsForLevel);
    const c = chooseWord(lower, stats, key, { ...opts, newPerDay: 0 });
    if (c && (c.why === 'learning' || c.why === 'review')) pick = c.w;
  }
  if (!pick) pick = chooseWord(wordsForLevel(levelId), stats, key, opts)?.w ?? nextQueued(levelId);
  // The old "phrases" rung follows the sentence rules too: otherwise a word of the rung below.
  if (isSentence(pick) && !pick.phrase) {
    if (phraseGateOpen() && onlyKnownWords(pick.word, knownWords())) progress.sincePhrase = 0;
    else if (i > 0) return pickWord(ladder[i - 1], { programme: false });
  }
  lastPicked = pick?.word ?? '';
  return pick;
}
function nextQueued(levelId) {
  const key = `${lang}:${levelId}`;
  if (!wordQueues[key]?.length) {
    const words = shuffle(wordsForLevel(levelId));
    const rank = (w) => (progress.difficult[w.word] ? 0 : progress.mastered[w.word] ? 2 : 1);
    wordQueues[key] = words.sort((a, b) => rank(a) - rank(b));
  }
  return wordQueues[key].shift();
}

// Prefer a material that the remaining recipes still need, among those this building offers.
function pickMaterial(houseType, exclude = []) {
  const all = HOUSE_MATERIALS[houseType] ?? ['wood', 'stone', 'iron'];
  const offered = all.filter((m) => !exclude.includes(m)).length ? all.filter((m) => !exclude.includes(m)) : all;
  const need = {};
  for (const item of FINITE_CRAFTS) {
    if (game?.crafted.includes(item.id)) continue;
    for (const part of item.parts) need[part] = (need[part] ?? 0) + 1;
  }
  for (const [mat, count] of Object.entries(game?.materials ?? {})) need[mat] = (need[mat] ?? 0) - count;
  const useful = offered.filter((m) => (need[m] ?? 0) > 0);
  const pool = useful.length ? useful : offered;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getBadges() {
  const b = t;
  const base = [
    { name: b.firstVictory, text: b.winFirst, earned: (p) => p.victories >= 1 },
    { name: b.starCollector, text: b.collect20, earned: (p) => p.stars >= 20 },
    { name: b.starGalaxy, text: b.collect100, earned: (p) => p.stars >= 100 },
    { name: b.wordsmith, text: b.master20, earned: (p) => Object.keys(p.mastered).length >= 20 },
    { name: b.conqueror, text: b.win3, earned: (p) => p.victories >= 3 },
    { name: b.streakMaster, text: b.streakText, earned: (p) => p.bestStreak >= 5 },
  ];
  const levelBadges = LEVELS[lang].map((level) => ({
    name: b.champion(level.name),
    text: b.master10(level.name),
    earned: (p) => Object.keys(p.mastered).filter((w) => {
      const entry = WORDS[lang].find((e) => e.word === w);
      return entry && entry.level === level.id;
    }).length >= 10,
  }));
  return [...base, ...levelBadges];
}

/* ===== SOUND EFFECTS ===== */

function initAudio() {
  if (audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioCtx = null; }
}

function playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0, glideTo = 0) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (glideTo) { osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay); osc.frequency.exponentialRampToValueAtTime(glideTo, audioCtx.currentTime + delay + duration); }
  gain.gain.setValueAtTime(0, audioCtx.currentTime + delay);
  gain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + delay + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

function sfxMine() { playTone(440, 0.1, 'triangle', 0.12); playTone(660, 0.15, 'triangle', 0.12, 0.05); }
function sfxCraft() { playTone(523, 0.1, 'triangle', 0.12); playTone(659, 0.1, 'triangle', 0.12, 0.05); playTone(784, 0.2, 'triangle', 0.12, 0.1); }
function sfxError() { playTone(200, 0.15, 'sawtooth', 0.08); playTone(150, 0.2, 'sawtooth', 0.08, 0.05); }
function sfxStreak(n) { const b = 523 + n * 50; playTone(b, 0.08, 'triangle', 0.1); playTone(b * 1.25, 0.08, 'triangle', 0.1, 0.04); playTone(b * 1.5, 0.12, 'triangle', 0.1, 0.08); }
function sfxVictory() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((n, i) => playTone(n, 0.2, 'triangle', 0.15, i * 0.12)); }
function sfxType() { playTone(800, 0.03, 'square', 0.04); }

// Short filtered noise bursts: footsteps and blocks breaking (no background music).
let noiseBuffer = null;
function playNoise({ duration = 0.08, volume = 0.1, freq = 800, q = 1, type = 'bandpass', delay = 0 } = {}) {
  if (!audioCtx) return;
  if (!noiseBuffer) {
    noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.5, audioCtx.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = audioCtx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  const gain = audioCtx.createGain();
  const t0 = audioCtx.currentTime + delay;
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
  src.start(t0, Math.random() * 0.3, duration + 0.02);
}
// A small voice synth for the animals: an oscillator gliding from f0 to f1 (with vibrato) through a
// filter, with a quick attack and a soft release. Several calls make one cry.
function animalVoice({ type = 'sawtooth', f0 = 300, f1 = f0, mid = 0, dur = 0.4, vib = 0, vibRate = 7, filter = 'bandpass', freq = 1200, q = 1.2, vol = 0.1, delay = 0 } = {}) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  if (mid) { osc.frequency.linearRampToValueAtTime(mid, t0 + dur * 0.4); osc.frequency.linearRampToValueAtTime(f1, t0 + dur); }
  else osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  if (vib) {
    const lfo = audioCtx.createOscillator(), lg = audioCtx.createGain();
    lfo.frequency.value = vibRate; lg.gain.value = vib;
    lfo.connect(lg); lg.connect(osc.frequency);
    lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }
  const f = audioCtx.createBiquadFilter();
  f.type = filter; f.frequency.value = freq; f.Q.value = q;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.03, dur * 0.2));
  g.gain.setValueAtTime(vol, t0 + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(f); f.connect(g); g.connect(audioCtx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
const ANIMAL_CRIES = {
  sheep: () => animalVoice({ f0: 310, f1: 290, dur: 0.65, vib: 22, vibRate: 9, freq: 1300, q: 2, vol: 0.09 }),
  lamb: () => animalVoice({ f0: 470, f1: 440, dur: 0.5, vib: 30, vibRate: 10, freq: 1600, q: 2, vol: 0.08 }),
  goat: () => animalVoice({ f0: 380, f1: 340, dur: 0.6, vib: 35, vibRate: 11, freq: 1400, q: 2, vol: 0.09 }),
  llama: () => animalVoice({ type: 'triangle', f0: 420, f1: 300, dur: 0.5, vib: 12, freq: 1100, vol: 0.09 }),
  cow: () => animalVoice({ f0: 150, mid: 165, f1: 115, dur: 1.0, filter: 'lowpass', freq: 650, q: 1, vol: 0.13 }),
  pig: () => { for (let i = 0; i < 3; i++) { animalVoice({ type: 'square', f0: 190, f1: 140, dur: 0.09, filter: 'lowpass', freq: 600, vol: 0.08, delay: i * 0.13 }); playNoise({ freq: 450, q: 2, volume: 0.05, duration: 0.08, delay: i * 0.13 }); } },
  chicken: () => { for (let i = 0; i < 3; i++) animalVoice({ type: 'triangle', f0: 760, f1: 560, dur: 0.06, freq: 1500, vol: 0.08, delay: i * 0.1 }); animalVoice({ type: 'triangle', f0: 600, mid: 950, f1: 700, dur: 0.28, freq: 1600, vol: 0.08, delay: 0.32 }); },
  duck: () => { for (let i = 0; i < 2; i++) animalVoice({ f0: 470, f1: 380, dur: 0.14, freq: 900, q: 4, vol: 0.09, delay: i * 0.2 }); },
  frog: () => { for (let i = 0; i < 2; i++) animalVoice({ type: 'square', f0: 170, f1: 140, dur: 0.16, vib: 60, vibRate: 35, filter: 'lowpass', freq: 500, vol: 0.08, delay: i * 0.22 }); },
  cat: () => animalVoice({ type: 'triangle', f0: 560, mid: 900, f1: 480, dur: 0.6, freq: 1500, q: 2, vol: 0.08 }),
  wolf: () => animalVoice({ type: 'sine', f0: 380, mid: 720, f1: 520, dur: 1.3, vib: 8, vibRate: 5, filter: 'lowpass', freq: 1500, vol: 0.09 }),
  fox: () => { for (let i = 0; i < 2; i++) animalVoice({ f0: 950, f1: 620, dur: 0.1, freq: 1300, vol: 0.07, delay: i * 0.16 }); },
  horse: () => animalVoice({ f0: 820, mid: 950, f1: 380, dur: 0.9, vib: 70, vibRate: 18, freq: 1400, q: 1.5, vol: 0.09 }),
  panda: () => { playNoise({ type: 'lowpass', freq: 260, q: 1, volume: 0.12, duration: 0.5 }); animalVoice({ f0: 110, f1: 90, dur: 0.45, filter: 'lowpass', freq: 300, vol: 0.08 }); },
  polarBear: () => { playNoise({ type: 'lowpass', freq: 200, q: 1, volume: 0.14, duration: 0.6 }); animalVoice({ f0: 90, f1: 70, dur: 0.55, filter: 'lowpass', freq: 260, vol: 0.1 }); },
  parrot: () => { animalVoice({ type: 'triangle', f0: 1400, f1: 1200, dur: 0.12, freq: 2200, vol: 0.07 }); animalVoice({ type: 'triangle', f0: 1100, f1: 1300, dur: 0.14, freq: 2200, vol: 0.07, delay: 0.16 }); },
  crab: () => { for (let i = 0; i < 3; i++) playNoise({ freq: 3000, q: 4, volume: 0.07, duration: 0.025, delay: i * 0.08 }); },
};
ANIMAL_CRIES.sheepBlack = ANIMAL_CRIES.sheepBrown = ANIMAL_CRIES.sheepPink = ANIMAL_CRIES.sheep;
const STEP_SOUNDS = {
  grass: { freq: 1400, q: 0.7, volume: 0.05, duration: 0.07 },
  dirt: { freq: 700, q: 0.9, volume: 0.07, duration: 0.07 },
  stone: { freq: 2200, q: 2.5, volume: 0.06, duration: 0.05 },
  wood: { freq: 380, q: 3, volume: 0.1, duration: 0.09 },
};
function sfxStep(surface) { playNoise(STEP_SOUNDS[surface] ?? STEP_SOUNDS.grass); }
function sfxBreak() {
  playNoise({ freq: 500, q: 0.8, volume: 0.22, duration: 0.18 });
  playNoise({ freq: 1600, q: 1.5, volume: 0.12, duration: 0.12, delay: 0.03 });
  playTone(110, 0.15, 'triangle', 0.15);
}
function sfxJump() { playNoise({ freq: 900, q: 0.8, volume: 0.05, duration: 0.06 }); }

/* ===== VISUAL EFFECTS ===== */

function showFloatingText(x, y, text, color) {
  const float = el('div', 'floating-text', text);
  float.style.left = `${x}px`; float.style.top = `${y}px`; float.style.color = color;
  document.body.appendChild(float);
  setTimeout(() => float.remove(), 1200);
}

function launchConfetti() {
  const colors = ['#1d6fd8', '#d9472b', '#178a48', '#f59e0b', '#ffc233', '#e5484d', '#9b59b6'];
  for (let i = 0; i < 80; i++) {
    const c = el('div', 'confetti');
    c.style.left = `${Math.random() * 100}vw`;
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDelay = `${Math.random() * 0.5}s`;
    c.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    c.style.setProperty('--rot', `${Math.random() * 720 - 360}deg`);
    c.style.setProperty('--drift', `${Math.random() * 200 - 100}px`);
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3500);
  }
}

/* ===== VOICE ===== */

function chooseVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  const targetLang = lang === 'fr' ? 'fr' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetLang));
  if (lang === 'fr') {
    voice = langVoices.find((v) => /amélie|audrey|thomas|google français|virginie|marie/i.test(v.name)) ?? langVoices[0] ?? null;
  } else {
    // American English (9 Dec): a US voice first (iPad: Samantha, Nicky, Aaron; Chrome: Google US English), then any en-US voice.
    const us = langVoices.filter((v) => /en[-_]us/i.test(v.lang));
    voice = us.find((v) => /samantha|nicky|aaron|allison|ava|google us english/i.test(v.name)) ?? us[0] ?? langVoices[0] ?? null;
  }
}

function speak(text, rate = 0.9) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
  u.rate = rate; if (voice) u.voice = voice;
  synth.speak(u);
}

function stopSpeaking() { if (synth) synth.cancel(); }

/* ===== LANGUAGE ===== */

function setLanguage(newLang) {
  lang = newLang; t = UI[lang] ?? UI.en;
  document.documentElement.lang = lang === 'fr' ? 'fr' : 'en-US';
  chooseVoice(); applyUIText(); saveProgress();
  refreshSpots();
  if (document.body.dataset.screen === 'parents') renderDashboard();
}

// The game's name drawn as falling grass blocks (the last word in gold).
function renderTitleTiles() {
  const h = $('.title-name');
  if (!h) return;
  let i = 0;
  const words = t.title.split(' ');
  h.setAttribute('aria-label', t.title);
  h.replaceChildren(...words.map((w, wi) => {
    const word = el('span', 'title-word');
    for (const ch of w) {
      const tile = el('span', `title-tile${wi === words.length - 1 ? ' is-gold' : ''}`, ch.toUpperCase());
      tile.style.setProperty('--i', i++);
      tile.setAttribute('aria-hidden', 'true');
      word.append(tile);
    }
    return word;
  }));
}

function applyUIText() {
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n;
    if (t[key]) node.textContent = t[key];
  });
  const langBtn = $('#lang-btn');
  if (langBtn) { langBtn.textContent = LANGUAGES[lang].flag; langBtn.setAttribute('aria-label', LANGUAGES[lang].label); }
  document.title = t.title;
  renderTitleTiles();
  const brandName = $('.brand-name');
  if (brandName) brandName.textContent = t.title;
  const brandIcon = $('.brand-icon');
  if (brandIcon) brandIcon.textContent = lang === 'fr' ? 'EM' : 'SE';
  if (game) updateGameUI();
  renderHelp(); buildSpellKeyboard(); renderCraftMenu();
  const activeScreen = Object.entries(screens).find(([, s]) => s.classList.contains('is-active'));
  if (activeScreen) {
    if (activeScreen[0] === 'menu') renderMenu();
    if (activeScreen[0] === 'trophy') renderTrophy();
  }
}

function toggleLanguage() { setLanguage(lang === 'en' ? 'fr' : 'en'); }

/* ===== SCREENS ===== */

function showScreen(name) {
  for (const [key, node] of Object.entries(screens)) node.classList.toggle('is-active', key === name);
  document.body.dataset.screen = name;
  stopSpeaking();
  if (scene3D) scene3D.mode = name === 'game' ? 'play' : name === 'menu' ? 'title' : 'paused';
  if (name === 'game') {
    if (!scene3D) init3DScene();
    requestAnimationFrame(() => scene3D?.resize());
    // The hint fades after a few seconds so the world stays clear.
    const hint = $('#map-instruction');
    hint?.classList.remove('is-faded');
    clearTimeout(showScreen.hintTimer);
    showScreen.hintTimer = setTimeout(() => hint?.classList.add('is-faded'), 7000);
  }
  if (name === 'menu') renderMenu();
  if (name === 'trophy') renderTrophy();
  if (name === 'parents') renderDashboard();
  if (name === 'album') renderAlbum();
  if (name === 'wardrobe') renderWardrobe();
  window.scrollTo(0, 0);
}

function init3DScene() {
  const container = $('#canvas-container');
  if (!container) return;
  scene3D = new GameScene(container);
  scene3D.onLava = () => knockOut('lava');
  scene3D.onZombieCatch = zombieTouch;
  setupPet();
  if (scene3D.bosses) scene3D.bosses.onGrumble = () => { playNoise({ freq: 120, q: 0.7, volume: 0.12, duration: 0.5 }); playTone(70, 0.45, 'sawtooth', 0.05); };
  setupFauna();
  setupPals();
  setupKitchen();
  setupQuests();
  setupMail();
  setupTree();
  setupTourney();
  setupDuel();
  setupFarce();
  if (scene3D.golem) {
    scene3D.setSpotMaterial(scene3D.golem.obj, 'talk', `🤖 ${t.golemName}`);
    scene3D.golem.onSmash = () => {
      playNoise({ type: 'lowpass', freq: 220, q: 1, volume: 0.18, duration: 0.35 });
      animalVoice({ type: 'square', f0: 90, f1: 60, dur: 0.3, filter: 'lowpass', freq: 300, vol: 0.1 });
      if (!progress.golemSmashExplained) { progress.golemSmashExplained = true; saveProgress(); const msg = t.golemSmash; toast(msg, 4000); speak(msg.replace(/^\S+ /, ''), 0.95); }
    };
  }
  setupJumpChest();
  setupFlame();
  setupAlbum();
  if (henFound()) scene3D.cocotte?.hide();
  else if (scene3D.cocotte) scene3D.setSpotMaterial(scene3D.cocotte.obj, 'talk', `🐔 Cocotte`);
  scene3D.onDismount = () => { const h = scene3D.horses.list.find((x) => x.tamed && !x.leftAt); $('#dismount-btn').hidden = true; };
  scene3D.onHorseBlock = () => { sfxHit(); if (!horseBlockSaid) { horseBlockSaid = true; toast(t.horseBlock, 3500); } };
  scene3D.onObsidian = (n) => { if (n) { sfxCraft(); toast(t.obsidianMade, 4000); speak(t.obsidianMade.replace(/^\S+ /, ''), 0.95); } };
  scene3D.onMeatPickup = onMeatPickup;
  scene3D.onZombieBurnt = onZombieBurnt;
  scene3D.canBeAttacked = () => !!game && document.body.dataset.screen === 'game' && $('#spell-modal').hidden && $('#dialog').hidden && $('#travel-modal').hidden && $('#quest-modal')?.hidden !== false && !knocking && !scene3D.rider && scene3D.worldId === 'island';
  scene3D.zombies.enabled = progress.zombies !== false;
  scene3D.onLavaPillar = (role) => { if (game) onLavaPillar(role); };
  scene3D.onDance = () => { [523, 659, 784, 659, 523, 784].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.05, i * 0.16)); const sp = scene3D.getPlayerScreenPosition(); if (sp) showFloatingText(sp.x, sp.y - 50, '♪ ♫ ♪', '#ffe08a'); };
  // ?test exposes the game to the automated playthrough tests (tests/e2e).
  if (/[?&]test\b/.test(location.search)) {
    window.__se = Object.assign(window.__se ?? {}, { releasePart, partState, defiEvent, defis: () => progress.defis, scene: scene3D, game: () => game, spell: () => spellContext, progress: () => progress, flame: () => game?.flame, album: () => game?.album, powers: () => game?.powers, streak: () => streak, copper: () => game?.copper, snow: () => game?.snow, chrono: () => game?.chrono, chronoHold: () => chronoHold, mine: () => game?.mine, mineWorld: () => mineWorld(), mineBoard: (l) => mineBoard(l), moon: () => game?.moon, moonWorld: () => moonWorld(), candy: () => game?.candy, candyWorld: () => candyWorld(), winter: () => game?.winter, sledWorld: () => sledWorld(), archery: () => game?.archery, archA: () => archA(), dragon: () => game?.dragon, wool: () => game?.wool, woolW: () => scene3D?.wool, garden: () => game?.garden, gardenW: () => scene3D?.garden, giantWorld: () => giantWorld(), build: () => game?.build, buildW: () => scene3D?.build, buildTap: (u, v) => buildTap(u, v), buildAt: (i, k, y) => { const W = scene3D.build, p = W.cellCenter(i, k, y).setY(W.baseY + y - (y > 0 ? 0.03 : 0)); p.x -= Math.sin(W.yaw) * 0.3; p.z -= Math.cos(W.yaw) * 0.3; /* (the far half of the cell: the one a child sees) */ scene3D.camera.updateMatrixWorld(); const v = p.project(scene3D.camera); return buildTap((v.x + 1) / 2, (1 - v.y) / 2); }, buildFace: (i, k, y, dx, dz) => { const W = scene3D.build, p = W.cellCenter(i, k, y).add(new scene3D.camera.position.constructor(dx * 0.49, 0.5, dz * 0.49)); scene3D.camera.updateMatrixWorld(); const v = p.project(scene3D.camera); return buildTap((v.x + 1) / 2, (1 - v.y) / 2); }, buildEnter: () => buildEnter(), buildLeave: () => buildLeave(), fire: () => game?.fire, fireWorld: () => fireWorld(), fireWagon: () => scene3D?.fireWagon, firePhoto: () => firePhoto, fireShoot: () => fireShoot(), dragonN: () => dragonN(), skyWorld: () => skyWorld(), dragonHud: () => document.querySelector('#dragon-hud')?.textContent ?? '', archLock: () => archLock, bowFire: () => bowFire(), startAim: () => startAim(), stopAim: () => stopAim(), calDay: () => calDay(), miniDefi: () => startMiniDefi(), knownWords: () => [...knownWords()].sort(), knownPhrase: () => knownPhrase(), phraseGate: () => phraseGateOpen(), candyWord: () => candyWord(), candyPhoto: () => candyPhoto, showRidePhoto: (u) => showRidePhoto(u ?? candyPhoto), pirate: () => game?.pirate, reefWorld: () => reefWorld(), pirSpot: () => scene3D?.pirate?.spotAt ?? null, henDayUse: (d) => { window.__se.henDay = d; scene3D.placeCocotte(cocotteToday(d)); if (scene3D.cocotte) scene3D.setSpotMaterial(scene3D.cocotte.obj, 'talk', '🐔 Cocotte'); }, powerNow: () => scene3D?.powers?.power ?? null, givePower: (k) => givePower(k, { word: 'abc' }), openCollect, findCocotte, henRow: () => henRow(), levelAt: (tier) => levelAt(tier), pickWord: (lvl, o) => pickWord(lvl, o), newsLive: (n) => newsLive(n), worldPaused: () => worldPaused(), speakTest: (x) => speak(x), zombieTouch: () => zombieTouch(), kitchen: () => game?.kitchen ?? null, kitchenW: () => scene3D?.kitchen ?? null, bonusHeart: () => bonusHeart, kitchenLines: () => kitchenLines(), qboard: () => game?.qboard ?? null, questW: () => scene3D?.questBoard ?? null, questLines: () => questLines(), questFace: () => boardFace(), mail: () => game?.mail ?? null, mailW: () => scene3D?.mail ?? null, poleWorld: () => poleWorld(), mailLines: () => mailLines(), xtree: () => game?.xtree ?? null, treeW: () => scene3D?.xtree ?? null, treeLines: () => treeLines(), farce: () => game?.farce ?? null, farceW: () => scene3D?.farce ?? null, farceLines: () => farceLines(), lavaw: () => game?.lavaw ?? null, lavaWorld: () => lavaWorld(), lavaLamp: () => lamp3D, lavaLines: () => lavaLines(), groins: () => game?.groins ?? null, groinW: () => scene3D?.groin ?? null, groinLines: () => groinLines(), shoeStand: () => shoe3D, ldragon: () => game?.ldragon ?? null, ldLines: () => ldLines(), eggNest: () => egg3D, tourney: () => game?.tourney ?? null, tourW: () => scene3D?.tourney ?? null, tourLines: () => tourLines(), tourRun: () => tRun, cupShelf: () => cupShelf3D, tourMissed: () => tourMissed([]), duel: () => game?.duel ?? null, duelW: () => scene3D?.duel ?? null, duelLines: () => duelLines(), duelRun: () => dRun, dogHat: () => dogHat3D, duelLevel: (a) => d_levelForAge(a), medals: () => game?.medals ?? null, medW: () => scene3D?.medals ?? null, medLines: () => medLines(), medRun: () => bRun, chest: () => chest3D, medalEvent: (e, k) => medalEvent(e, k), bulletinDash: () => renderBulletinDash(), temple: () => game?.temple ?? null, templeW: () => scene3D?.temple ?? null, templeLines: () => templeLines(), templeRun: () => tmRun, lavaPlan: () => lavaPlan(), polePhoto: () => polePhoto, pals: () => game?.pals ?? null, palsW: () => scene3D?.pals ?? null, palsMorning: () => palsMorning(), palsLines: () => palsLines(), albumQueue: () => ({ msgs: albumMsgs.map((m) => m.say), meetAt: albumMeetSaidAt, msgAt: albumMsgAt, defiAt: defiMsgAt, now: performance.now() }) });
  }
  scene3D.onInteract = () => tryInteract();
  scene3D.onInteractObject = (obj) => interactWith(obj);
  scene3D.minimapCanvas = $('#minimap');
  scene3D.onStep = (surface) => sfxStep(surface);
  scene3D.onBuildTap = (u, v) => buildTap(u, v);
  scene3D.isWordOpen = worldPaused; // the world pauses while a word is spelled (and while a window locks the hero)
  scene3D.onJump = () => { sfxJump(); defiEvent('jump'); jumpSurprise(); };
  scene3D.onDayPhase = (phase) => {
    $('#hud-time').textContent = phase === 'night' ? '🌙' : '☀️';
    refreshBed();
    if (document.body.dataset.screen === 'game') toast(phase === 'night' ? (scene3D.zombies?.enabled ? t.zombieNight : t.nightFalls) : t.dayBreaks);
  };
  applyCostume();
  refreshSpots();
}

// Each house spot shows (and gives) a material picked for the current recipes.
function refreshSpots() {
  const taken = {};
  for (const obj of scene3D?.interactables ?? []) {
    let id = obj.material;
    if (obj.kind === 'npc') id = questFor(obj.npcId) ? 'talk' : 'done';
    else if (obj.kind === 'bed') { refreshBed(obj); continue; }
    else if (obj.kind === 'circle') { refreshCircle(obj); continue; }
    else if (['sign', 'mimot', 'page', 'travel', 'book', 'boss', 'pet', 'portal', 'horse', 'golem', 'jumpchest', 'cocotte', 'flame', 'albumstand', 'powerstone', 'anvil', 'copper', 'secretchest', 'secretbutton', 'surprisechest', 'snowgolem', 'snowpile', 'snowpatch', 'snowman', 'chrono', 'records', 'flypad', 'minecart', 'minegate', 'nugget', 'rocket', 'moonrocket', 'bip', 'moonpart', 'moonstar', 'moonflag', 'pirtrunk', 'pirdig', 'pirbell', 'candybox', 'candyexit', 'painpain', 'candybutton', 'advent', 'sled', 'sheephat', 'bowrack', 'clacchest', 'zephyr', 'dragonstar', 'skystone', 'skysheep', 'skychest', 'skyzephyr', 'shearbench', 'woolsheep', 'dyeflower', 'rainbowsheep', 'lavawagon', 'buildsign', 'catbasket', 'fishcrate', 'pal', 'bonepile', 'palgift', 'gardenbench', 'gardenplot', 'gardenrabbit', 'gardentrophy', 'gseed', 'gsnail', 'gpotion', 'cauldron', 'recipebook', 'questboard', 'qparcel', 'peddler', 'llama', 'qstatue', 'mailbox', 'pigeon', 'npsleigh', 'xtree', 'xgift', 'prankbox', 'fakehen', 'balise', 'lavahen', 'glowlamp', 'groin', 'shoestand', 'eggnest', 'tgong', 'cupshelf', 'podium', 'dboard', 'temple', 'tletter'].includes(obj.kind)) continue;
    else if (obj.kind === 'house') {
      // Spots in the same house show different materials.
      taken[obj.name] ??= [];
      id = pickMaterial(obj.houseType, taken[obj.name]);
      taken[obj.name].push(id);
    }
    scene3D.setSpotMaterial(obj, id, spotLabel(obj, id));
  }
  if (game?.story) applyStoryState();
}

// Text shown under each floating material: its name, plus the tool needed out in the world.
function spotLabel(obj, id) {
  if (obj.kind === 'npc') return NPC_INFO[obj.npcId]?.name[lang] ?? obj.npcId;
  const tool = obj.requires ? ` ${craftable(obj.requires)?.emoji ?? ''}` : '';
  return `${materialName(id)}${tool}`;
}

/* ===== SAVED GAME (kept between sessions) ===== */

function saveGame() {
  if (!game) return;
  progress.save = {
    levelId: game.levelId,
    materials: game.materials,
    crafted: game.crafted,
    equipped: game.equipped ?? null,
    starsEarned: game.starsEarned,
    wordsSpelled: game.wordsSpelled,
    quests: game.quests ?? {},
    chests: game.chests ?? 0,
    fish: game.fish ?? 0,
    spells: game.spells ?? {},
    story: game.story,
    parkour: game.parkour ?? null,
    fountainRaised: !!game.fountainRaised,
    pet: game.pet ?? null,
    bosses: game.bosses ?? [],
    bossesAnnounced: game.bossesAnnounced ?? [],
    places: game.places ?? [],
    portalLit: !!game.portalLit,
    maxHearts: game.maxHearts ?? 2,
    horses: game.horses ?? {},
    golemFlowerDay: game.golemFlowerDay ?? null,
    flame: game.flame ?? null,
    powers: game.powers ?? null,
    copper: game.copper ?? null,
    snow: game.snow ?? null,
    chrono: game.chrono ?? null,
    pirate: game.pirate ?? null,
    mine: game.mine ?? null,
    moon: game.moon ?? null,
    candy: game.candy ?? null,
    winter: game.winter ?? null,
    archery: game.archery ?? null,
    dragon: game.dragon ?? null,
    wool: game.wool ?? null,
    garden: game.garden ?? null,
    pals: game.pals ?? null,
    kitchen: game.kitchen ?? null,
    qboard: game.qboard ?? null,
    mail: game.mail ?? null,
    xtree: game.xtree ?? null,
    farce: game.farce ?? null,
    lavaw: game.lavaw ?? null,
    groins: game.groins ?? null,
    ldragon: game.ldragon ?? null,
    tourney: game.tourney ?? null,
    duel: game.duel ?? null,
    medals: game.medals ?? null,
    temple: game.temple ?? null,
    build: game.build ?? null,
    fire: game.fire ?? null,
    album: game.album ?? null,
    heartsFrom: game.heartsFrom ?? [],
    savedAt: Date.now(),
  };
  saveProgress();
}

function continueGame() {
  const s = progress.save;
  if (!s) return;
  newGame(s.levelId, { keepSave: true });
  Object.assign(game, {
    materials: { ...s.materials },
    crafted: [...s.crafted],
    starsEarned: s.starsEarned ?? 0,
    wordsSpelled: s.wordsSpelled ?? 0,
    quests: { ...(s.quests ?? {}) },
    chests: s.chests ?? 0,
    fish: s.fish ?? 0,
    spells: { ...(s.spells ?? {}) },
    story: { ...newStory(), ...(s.story ?? {}) },
    parkour: s.parkour ?? null,
    fountainRaised: !!s.fountainRaised,
    pet: s.pet ?? null,
    bosses: [...(s.bosses ?? [])],
    bossesAnnounced: [...(s.bossesAnnounced ?? [])],
    places: [...(s.places ?? [])],
    portalLit: !!s.portalLit,
    maxHearts: s.maxHearts ?? 2,
    horses: JSON.parse(JSON.stringify(s.horses ?? {})),
    golemFlowerDay: s.golemFlowerDay ?? null,
    flame: s.flame ? JSON.parse(JSON.stringify(s.flame)) : null,
    powers: s.powers ? JSON.parse(JSON.stringify(s.powers)) : null,
    copper: s.copper ? JSON.parse(JSON.stringify(s.copper)) : null,
    snow: s.snow ? JSON.parse(JSON.stringify(s.snow)) : null,
    chrono: s.chrono ? JSON.parse(JSON.stringify(s.chrono)) : null,
    pirate: s.pirate ? JSON.parse(JSON.stringify(s.pirate)) : null,
    mine: s.mine ? JSON.parse(JSON.stringify(s.mine)) : null,
    moon: s.moon ? JSON.parse(JSON.stringify(s.moon)) : null,
    candy: s.candy ? JSON.parse(JSON.stringify(s.candy)) : null,
    winter: s.winter ? JSON.parse(JSON.stringify(s.winter)) : null,
    archery: s.archery ? JSON.parse(JSON.stringify(s.archery)) : null,
    dragon: s.dragon ? JSON.parse(JSON.stringify(s.dragon)) : null,
    wool: s.wool ? JSON.parse(JSON.stringify(s.wool)) : null,
    garden: s.garden ? JSON.parse(JSON.stringify(s.garden)) : null,
    pals: s.pals ? JSON.parse(JSON.stringify(s.pals)) : null,
    kitchen: s.kitchen ? JSON.parse(JSON.stringify(s.kitchen)) : null,
    qboard: s.qboard ? JSON.parse(JSON.stringify(s.qboard)) : null,
    mail: s.mail ? JSON.parse(JSON.stringify(s.mail)) : null,
    xtree: s.xtree ? JSON.parse(JSON.stringify(s.xtree)) : null,
    farce: s.farce ? JSON.parse(JSON.stringify(s.farce)) : null,
    lavaw: s.lavaw ? JSON.parse(JSON.stringify(s.lavaw)) : null,
    groins: s.groins ? JSON.parse(JSON.stringify(s.groins)) : null,
    ldragon: s.ldragon ? JSON.parse(JSON.stringify(s.ldragon)) : null,
    tourney: s.tourney ? JSON.parse(JSON.stringify(s.tourney)) : null,
    duel: s.duel ? JSON.parse(JSON.stringify(s.duel)) : null,
    medals: s.medals ? JSON.parse(JSON.stringify(s.medals)) : null,
    temple: s.temple ? JSON.parse(JSON.stringify(s.temple)) : null,
    build: s.build ? JSON.parse(JSON.stringify(s.build)) : null,
    fire: s.fire ? JSON.parse(JSON.stringify(s.fire)) : null,
    album: s.album ? JSON.parse(JSON.stringify(s.album)) : null,
    heartsFrom: [...(s.heartsFrom ?? [])],
  });
  // Lasting spells come back: the bridge, the lit braziers.
  for (const [key, power] of Object.entries(game.spells)) {
    const circle = scene3D?.interactables.find((o) => o.kind === 'circle' && o.cid === key);
    if (!circle || !['pont', 'feu', 'vent'].includes(circle.spellId)) continue;
    scene3D?.castSpell(circle.spellId, circle, power, { silent: true });
  }
  for (const id of game.crafted) if (!HOLDABLE_IDS.includes(id.split('_')[0])) scene3D?.spawnTrophy(id);
  game.equipped = null;
  if (s.equipped && game.crafted.includes(s.equipped)) equipItem(s.equipped);
  refreshSpots();
  updateGameUI();
  renderCraftMenu();
  applyStoryState();
  restoreLava();
  if (!game.story.intro) { game.story.intro = true; setTimeout(() => playScene('intro'), 600); }
}

/* ===== GAME STATE ===== */

function newGame(levelId = 'mixed', { keepSave = false, afterReload = false } = {}) {
  // A new game starts again from zero: stars, outfits, cottage decorations, the puppy, the bosses,
  // the places… (the word learning — what the child knows — is kept for the parents' corner; it is
  // erased there with "Erase the statistics"). And a fresh world, so the page reloads.
  if (!keepSave && !afterReload) {
    delete progress.save;
    progress.stars = 0;
    progress.victories = 0;
    progress.bestStreak = 0;
    delete progress.costumes;
    delete progress.decor;
    delete progress.petBarkExplained;
    delete progress.petBiteExplained;
    saveProgress();
    if (scene3D) {
      try { sessionStorage.setItem('se-new-game', '1'); } catch { /* ignore */ }
      location.reload();
      return;
    }
  }
  if (!keepSave) delete progress.save;
  game = {
    levelId,
    materials: {},
    crafted: [],
    starsEarned: 0,
    wordsSpelled: 0,
    moves: 0,
    log: [],
    questIndex: 0,
    story: newStory(),
  };
  wordQueues = {};
  streak = 0;
  scene3D?.setHeldItem(null);
  updateStreakDisplay();
  showScreen('game');
  if (!scene3D) init3DScene();
  else refreshSpots();
  updateGameUI();
  renderCraftMenu();
  saveGame();
  if (!keepSave) {
    game.story.intro = true;
    setTimeout(() => { applyStoryState(); playScene('intro'); }, 700);
  }
}

function updateGameUI() {
  renderEquipBar();
  $('#total-stars').textContent = progress.stars;
  if ($('#hud-stars')) $('#hud-stars').textContent = progress.stars;
  const matContainer = $('#materials-display');
  if (matContainer) {
    matContainer.replaceChildren(...Object.entries(game.materials).map(([mat, count]) => {
      const chip = el('span', 'material-chip', `${MATERIAL_EMOJI[mat] ?? ''} ${materialName(mat)} ×${count}`);
      chip.title = mat;
      return chip;
    }));
    if (Object.keys(game.materials).length === 0) {
      matContainer.appendChild(el('span', 'material-empty', t.noMaterials));
    }
  }
}

function tryInteract() {
  if (!scene3D || !game) return;
  const obj = scene3D.getNearbyInteractable();
  if (!obj) return;
  interactWith(obj);
}

// World nodes need the right tool; houses don't.
function interactWith(obj) {
  if (!game || !$('#spell-modal').hidden || !obj.active || !$('#dialog').hidden || !$('#travel-modal').hidden) return;
  if (!$('#quest-modal').hidden || fishing) return;
  if (obj.kind === 'npc' && obj.npcId === 'mage') defiEvent('mage');
  if (obj.kind === 'jumpchest') { jumpChestInteract(); return; }
  if (obj.kind === 'cocotte') { const d24 = scene3D.cocotte?.row?.day === 24 && scene3D.cocotte.obj.active; cocotteInteract(); if (d24 && game?.farce?.woke) queueFrMsg(`🐔 ${frx().realHen}`, undefined, null, null, 'realhen'); return; }
  if (obj.kind === 'flame' && mailFlameTouch()) return; // (the snow golem's frozen letter, J22)
  if (obj.kind === 'flame') { flameInteract(); return; }
  if (obj.kind === 'albumstand') { albumStandInteract(); return; }
  if (obj.kind === 'powerstone') { powerStoneInteract(); return; }
  if (obj.kind === 'anvil') { anvilInteract(); return; }
  if (obj.kind === 'copper') { copperTouch(); return; }
  if (obj.kind === 'secretchest') { secretChestInteract(); return; }
  if (obj.kind === 'secretbutton') { secretButtonTouch(obj.spot); return; }
  if (obj.kind === 'surprisechest') { surpriseInteract(); return; }
  if (obj.kind === 'snowgolem' && mailNpcTouch('snowgolem')) return; // (a letter for him, J22)
  if (obj.kind === 'snowgolem') { snowGolemTouch(); return; }
  if (obj.kind === 'snowpile') { snowPileTouch(); return; }
  if (obj.kind === 'snowpatch') { snowPatchTouch(); return; }
  if (obj.kind === 'snowman') { snowmanTouch(); return; }
  if (obj.kind === 'chrono') { chronoGateTouch(); return; }
  if (obj.kind === 'records') { recordsTouch(); return; }
  if (obj.kind === 'flypad') { flyPadTouch(); return; }
  if (obj.kind === 'minecart') { mineCartTouch(); return; }
  if (obj.kind === 'minegate') { mineGateTouch(); return; }
  if (obj.kind === 'nugget') { nuggetTouch(obj); return; }
  if (obj.kind === 'rocket') { rocketTouch(); return; }
  if (obj.kind === 'moonrocket') { goHome(); return; }
  if (obj.kind === 'bip') { bipTalk(); return; }
  if (obj.kind === 'moonpart') { openMoonPart(obj.part); return; }
  if (obj.kind === 'moonstar') { starTap(obj.star); return; }
  if (obj.kind === 'moonflag') { openMoonFlag(); return; }
  if (obj.kind === 'candybox') { candyBoxTouch(); return; }
  if (obj.kind === 'candyexit') { exitCandy(); return; }
  if (obj.kind === 'painpain') { painTouch(); return; }
  if (obj.kind === 'candybutton') { openCandyButton(obj.button); return; }
  if (obj.kind === 'advent') { calendarTouch(); return; }
  if (obj.kind === 'bowrack') { rackTouch(); return; }
  if (obj.kind === 'clacchest') { clacChestTouch(); return; }
  if (obj.kind === 'zephyr') { zephyrTouch(); return; }
  if (obj.kind === 'shearbench') { shearBenchTouch(); return; }
  if (obj.kind === 'buildsign') { buildSignTouch(); return; }
  if (obj.kind === 'lavawagon') { fireWagonTouch(); return; }
  if (obj.kind === 'woolsheep') { woolSheepTouch(obj.sheep); return; }
  if (obj.kind === 'gardenbench') { gardenBenchTouch(); return; }
  if (obj.kind === 'gardenplot') { gardenPlotTouch(obj.plot); return; }
  if (obj.kind === 'gardenrabbit') { gardenRabbitTouch(); return; }
  if (obj.kind === 'gardentrophy') { gardenTrophyTouch(); return; }
  if (obj.kind === 'gseed') { gSeedTouch(obj.seed); return; }
  if (obj.kind === 'gsnail') { gSnailTouch(); return; }
  if (obj.kind === 'gpotion') { gPotionTouch(); return; }
  if (obj.kind === 'catbasket') { palsBasketTouch(); return; }
  if (obj.kind === 'cauldron') { potTouch(); return; }
  if (obj.kind === 'recipebook') { bookTouch(); return; }
  if (obj.kind === 'questboard') { boardTouch(); return; }
  if (obj.kind === 'qparcel') { parcelTouch(); return; }
  if (obj.kind === 'peddler') { peddlerTouch(); return; }
  if (obj.kind === 'llama') { llamaTouch(obj.llama); return; }
  if (obj.kind === 'qstatue') { statueTouch(); return; }
  if (obj.kind === 'mailbox') { mailboxTouch(); return; }
  if (obj.kind === 'pigeon') { pigeonTouch(); return; }
  if (obj.kind === 'npsleigh') { sleighTouch(); return; }
  if (obj.kind === 'xtree') { treeTouch(); return; }
  if (obj.kind === 'xgift') { treeGiftTouch(obj.gift); return; }
  if (obj.kind === 'prankbox') { farceTouch(); return; }
  if (obj.kind === 'lavahen') { lavaHenTouch(); return; }
  if (obj.kind === 'glowlamp') { lampTouch(); return; }
  if (obj.kind === 'groin') { groinTouch(); return; }
  if (obj.kind === 'shoestand') { shoeTouch(); return; }
  if (obj.kind === 'eggnest') { eggTouch(); return; }
  if (obj.kind === 'tgong') { tourneyTouch(); return; }
  if (obj.kind === 'podium') { medTouch(); return; }
  if (obj.kind === 'temple') { tmTouch(); return; }
  if (obj.kind === 'tletter') { tmLetterTouch(); return; }
  if (obj.kind === 'cupshelf') { cupShelfTouch(); return; }
  if (obj.kind === 'dboard') { duelTouch(); return; }
  if (obj.kind === 'fakehen') { fakeTouch(obj.fake); return; }
  if (obj.kind === 'balise') { flagTouch(obj.flag); return; }
  if (obj.kind === 'fishcrate') { palsCrateTouch(); return; }
  if (obj.kind === 'pal') { palTouch(obj.pal); return; }
  if (obj.kind === 'bonepile') { palsPileTouch(); return; }
  if (obj.kind === 'palgift') { palsGiftTouch(); return; }
  if (obj.kind === 'dyeflower') { dyeFlowerTouch(obj.col); return; }
  if (obj.kind === 'rainbowsheep') { rainbowSheepTouch(); return; }
  if (obj.kind === 'dragonstar') { dragonStarTouch(obj.star); return; }
  if (obj.kind === 'skystone') { skyStoneTouch(obj.stone); return; }
  if (obj.kind === 'skysheep') { skySheepTouch(obj.sheep); return; }
  if (obj.kind === 'skychest') { skyChestTouch(); return; }
  if (obj.kind === 'skyzephyr') { goHomeSky(); return; }
  if (obj.kind === 'sheephat') { sheepTouch(obj.sheep); return; }
  if (obj.kind === 'sled') { sledTouch(); return; }
  if (obj.kind === 'pirtrunk') { pirTrunkTouch(); return; }
  if (obj.kind === 'pirdig') { pirDigTouch(); return; }
  if (obj.kind === 'pirbell') { pirBellTouch(); return; }
  if (obj.kind === 'npc' && obj.npcId === 'mage' && storyAt('talkMage')) { playScene('mage1', () => { advanceStory('talkMage'); toast('🔮 ' + t.grimoireTitle + ' !'); }); return; }
  if (obj.kind === 'npc' && (obj.npcId === 'forester' || obj.npcId === 'fisher')) {
    const id = obj.npcId;
    if (storyAt(id)) playScene(id, () => advanceStory(id)); else playScene(`${id}Idle`);
    return;
  }
  if (obj.kind === 'book' || (obj.kind === 'npc' && obj.npcId === 'alaricTower')) {
    if (storyAt('readBook')) playScene('readBook', () => advanceStory('readBook')); else toast(t.bookLocked);
    return;
  }
  if (obj.kind === 'npc' && obj.npcId === 'alaricIsland') {
    if (storyAt('finale')) playScene('finale', () => { advanceStory('finale'); showEnding(); });
    return;
  }
  if (obj.kind === 'npc' && mailNpcTouch(obj.npcId)) return; // (a letter for this villager, J22)
  if (obj.kind === 'npc' && questNpcTouch(obj.npcId)) return; // (the quest board's parcel, J21)
  if (obj.kind === 'npc' && obj.npcId === 'merchant' && (game.materials.brochette ?? 0) > 0) { giveBrochette(); return; }
  if (obj.kind === 'npc') { openQuest(obj); return; }
  if (obj.kind === 'bed') { goToSleep(); return; }
  if (obj.kind === 'circle') {
    if (!storyPast('talkMage')) { toast(t.talkToMageFirst); return; }
    beginSpellCast(obj); return;
  }
  if (obj.kind === 'sign') { beginSign(obj); return; }
  if (obj.kind === 'mimot') { beginMimot(obj); return; }
  if (obj.kind === 'boss') { beginBoss(obj); return; }
  if (obj.kind === 'pet') { petInteract(); return; }
  if (obj.kind === 'portal') { usePortal(); return; }
  if (obj.kind === 'horse') { horseInteract(obj); return; }
  if (obj.kind === 'golem' && mailNpcTouch('fer')) return; // (a letter for Fer, J22)
  if (obj.kind === 'golem') { golemInteract(); return; }
  if (obj.kind === 'page') { scene3D.setStoryActive(obj, false); playScene(obj.scene, () => advanceStory(obj.pageId)); return; }
  if (obj.kind === 'travel') { useTravelSign(obj); return; }
  if (obj.nodeType === 'fish' && ownsTool('rod')) {
    if (game.equipped !== bestVersion('rod')) equipItem(bestVersion('rod'));
    startFishing(obj);
    return;
  }
  if (obj.requires) {
    const tool = bestVersion(obj.requires);
    if (!tool) {
      const pos = scene3D?.getPlayerScreenPosition();
      const msg = `${t.needTool} ${TOOL_NAMES[obj.requires]?.[lang] ?? obj.requires} !`;
      if (pos) showFloatingText(pos.x, pos.y - 40, msg, '#ffffff');
      speak(msg, 0.95);
      return;
    }
    if (game.equipped !== tool) equipItem(tool);
    scene3D.useItem(tool);
    setTimeout(() => beginMine(obj), 420);
    return;
  }
  beginMine(obj);
}

/* ===== MINING ===== */

function beginMine(mineObj) {
  initAudio();
  const word = pickWord(levelFor(mineObj));
  const material = mineObj.material ?? pickMaterial(mineObj.houseType);
  const emoji = MATERIAL_EMOJI[material] ?? '⛏️';
  spellContext = { type: 'mine', mineObj, word, tries: 0, material };
  const instruction = { letters: t.mineInstructionLetter, syllables: t.mineInstructionSyllable, homophones: t.mineInstructionHomophone, phrases: t.mineInstructionPhrase }[word.level] ?? t.mineInstruction;
  openSpellModal(`${emoji} ${t.mineTitle}`, instruction, emoji);
}

// The spelling window, for whatever spellContext holds (mining, a spell…).
function openSpellModal(title, instruction, emoji) {
  const word = spellContext.word;
  spellContext.startedAt = Date.now();
  playSinceWord = 0;
  // (a guest's words, the second player of a duel, J29, do not count in the child's statistics)
  const stat = spellContext.guest ? { correct: 0, seen: 0 } : wordStat(word);
  stat.seen += 1;
  stat.lastSeen = Date.now();
  saveProgress();
  $('#spell-modal').classList.toggle('is-crazy', !!spellContext.crazy); // (the duel's crazy round: the letters dance)
  // Now and then a golden word (only for the words that give materials).
  if (spellContext.type === 'mine' && spellContext.golden === undefined) spellContext.golden = Math.random() < goldChance();
  const golden = !!spellContext.golden && !spellContext.copyMode;
  $('#spell-modal .spell-modal-card')?.classList.toggle('is-golden', golden);
  $('#spell-tiles')?.classList.remove('is-cheer', 'is-oops');
  if (golden) { title = spellContext.goldTitle ?? goldTxt().title; instruction = spellContext.goldInstr ?? goldTxt().instr; setTimeout(() => [1568, 2093, 2637].forEach((f, i) => playTone(f, 0.14, 'sine', 0.06, i * 0.08)), 50); }
  $('#spell-title').textContent = title;
  hw.wordGuide = progress.traceGuide === 'auto' && Math.random() < (stat.correct === 0 ? 0.75 : stat.correct < 3 ? 0.4 : 0.15);
  setTimeout(() => { hw.strokes = []; hw.current = null; hw.misses = 0; hw.forceGuide = false; hwFeedback(); $('#hw-alts')?.replaceChildren(); setInputMode(progress.inputMode ?? 'keys'); }, 0);
  $('#spell-instruction').textContent = instruction;
  // Homophones: show the sentence with a blank where the little word goes.
  const ctxEl = $('#spell-context');
  if (word.blank) {
    const [before, after] = word.blank.split('___');
    ctxEl.replaceChildren(document.createTextNode(before), el('span', 'blank', '\u00a0'), document.createTextNode(after));
    ctxEl.hidden = false;
  } else if (word.pic && !word.phrase) {
    // Pronouns: a picture of who it is.
    ctxEl.replaceChildren(el('span', 'prog-pic', word.pic), ...(word.who ? [el('span', 'prog-who', word.who)] : []));
    ctxEl.hidden = false;
  } else if (word.verb) {
    ctxEl.replaceChildren(el('span', 'prog-verb', t.progVerb(word.verb)));
    ctxEl.hidden = false;
  } else ctxEl.hidden = true;
  $('#spell-emoji').textContent = emoji;
  $('#spell-emoji').hidden = false;
  spellContext.kept = null; spellContext.punctDone = false;
  resetSpellInput();
  spellRevealEl.hidden = true;
  spellResultEl.hidden = true;
  spellCheckBtn.hidden = false;
  spellContinueBtn.hidden = true;
  renderSpellTiles();
  updateSpellAttempts();
  $('#spell-modal').hidden = false;
  setSpellLocked(false);
  const lead = spellContext.lead ? `${spellContext.lead.trim()} ` : '';
  speak(golden ? `${goldTxt().say} ${word.say ?? word.word}` : `${lead}${word.say ?? word.word}`, 0.9);
}

/* ===== STORY ===== */
function newStory() { return { chapter: 1, step: 0, counts: {}, signs: {}, mimots: [], mimotWords: {}, travel: {}, intro: false }; }
function chapterDef() { return CHAPTERS.find((c) => c.id === game.story.chapter) ?? CHAPTERS[CHAPTERS.length - 1]; }
function currentObjective() { return chapterDef().objectives[game.story.step] ?? null; }
// Has the story gone past this objective (in this chapter or an earlier one)?
function storyPast(objId) {
  for (const ch of CHAPTERS) {
    const i = ch.objectives.findIndex((o) => o.id === objId);
    if (i < 0) continue;
    return game.story.chapter > ch.id || (game.story.chapter === ch.id && game.story.step > i);
  }
  return false;
}
function storyAt(objId) { return currentObjective()?.id === objId; }

function advanceStory(objId) {
  const obj = currentObjective();
  if (!obj || obj.id !== objId) return;
  if (obj.count) {
    game.story.counts[objId] = (game.story.counts[objId] ?? 0) + 1;
    if (game.story.counts[objId] < obj.count) { applyStoryState(); saveGame(); return; }
  }
  game.story.step += 1;
  const ch = chapterDef();
  if (game.story.step >= ch.objectives.length && CHAPTERS.some((c) => c.id === ch.id + 1)) {
    game.story.chapter += 1;
    game.story.step = 0;
    toast(`🏆 ${t.chapterDone}`);
    progress.stars += 20; game.starsEarned += 20;
  }
  applyStoryState();
  saveGame();
}

// Dialogue: lines read aloud, one tap to go on.
let dialogQueue = null;
function playScene(id, then) {
  const lines = SCENES[id];
  if (!lines) { then?.(); return; }
  dialogQueue = { lines: [...lines], then };
  showDialogLine();
}
function showDialogLine() {
  const q = dialogQueue;
  if (!q) return;
  const line = q.lines.shift();
  if (!line) {
    $('#dialog').hidden = true;
    dialogQueue = null;
    stopSpeaking();
    q.then?.();
    return;
  }
  const [who, text, choices] = line;
  const sp = SPEAKERS[who] ?? SPEAKERS.narrator;
  const box = $('#dialog-choices');
  if (who === 'choice' && choices) {
    box.replaceChildren(...choices.map((c) => {
      const b = el('button', 'btn btn-primary', c.label[lang] ?? c.label.fr);
      b.type = 'button';
      b.addEventListener('click', () => {
        box.hidden = true;
        $('#dialog-next').hidden = false;
        game.story.ending = c.scene;
        q.lines = [...(SCENES[c.scene] ?? []), ...q.lines];
        showDialogLine();
      });
      return b;
    }));
    box.hidden = false;
    $('#dialog-next').hidden = true;
  } else { box.hidden = true; $('#dialog-next').hidden = false; }
  $('#dialog-portrait').textContent = sp.emoji;
  $('#dialog-name').textContent = sp.name[lang] ?? sp.name.fr;
  $('#dialog-text').textContent = text;
  $('#dialog').hidden = false;
  speak(text, 0.92);
}

function objectivePos() {
  const nt = newsTargetPos();
  if (nt) return nt;
  const o = currentObjective();
  const it = scene3D?.interactables ?? [];
  if (!o) return null;
  if (o.id === 'talkMage') return it.find((i) => i.kind === 'npc' && i.npcId === 'mage')?.worldPos;
  if (o.id === 'signs') {
    const p = scene3D.player.position;
    return it.filter((i) => i.kind === 'sign' && !game.story.signs[i.signHouse]).sort((a, b) => a.worldPos.distanceTo(p) - b.worldPos.distanceTo(p))[0]?.worldPos;
  }
  if (o.id === 'mimot') return it.find((i) => i.kind === 'mimot' && i.mimotId === 'fontaine')?.worldPos;
  if (scene3D.pageObjs?.[o.id]) return scene3D.pageObjs[o.id].worldPos;
  const circleAt = (cid) => it.find((i) => i.kind === 'circle' && i.cid === cid)?.worldPos;
  const travelAt = (r) => it.find((i) => i.kind === 'travel' && i.region === r)?.worldPos;
  const npcAt = (id) => it.find((i) => i.kind === 'npc' && i.npcId === id)?.worldPos;
  const p = scene3D.player.position;
  const mimotIn = (r) => it.filter((i) => i.kind === 'mimot' && i.active && MIMOTS.find((m) => m.id === i.mimotId)?.region === r).sort((a, b) => a.worldPos.distanceTo(p) - b.worldPos.distanceTo(p))[0]?.worldPos;
  return ({
    forestSign: () => travelAt('forest'), forestBridge: () => circleAt('pont-foret'), forester: () => npcAt('forester'), forestMimots: () => mimotIn('forest'),
    marshSign: () => travelAt('marsh'), marshFog: () => circleAt('vent-marais'), fisher: () => npcAt('fisher'), marshFire: () => circleAt('feu-marais'), marshMimots: () => mimotIn('marsh'),
    mountainSign: () => travelAt('mountain'), mountainStairs: () => circleAt('pierre-montagne'), mountainMimots: () => mimotIn('mountain'), readBook: () => scene3D.bookObj?.worldPos,
    coastSign: () => travelAt('coast'), lighthouse: () => circleAt('lumiere-phare'), islandBridge: () => circleAt('pont-ile'), bookMimots: () => mimotIn('book'), finale: () => npcAt('alaricIsland'),
  })[o.id]?.() ?? null;
}
function updateObjectiveUI() {
  const box = $('#map-instruction');
  if (!box || !game?.story) return;
  const o = currentObjective();
  const ch = chapterDef();
  const n = o?.count ? ` (${game.story.counts[o.id] ?? 0}/${o.count})` : '';
  box.classList.add('is-objective');
  if (game.parkour?.done && !game.fountainRaised) {
    box.replaceChildren(el('span', 'obj-chapter', t.lavaQuest), document.createTextNode(t.backToFountain));
    return;
  }
  box.replaceChildren(el('span', 'obj-chapter', ch.title[lang] ?? ch.title.fr), document.createTextNode(o ? `${o.text[lang] ?? o.text.fr}${n}` : ''));
  const boss = BOSSES.find((b) => bossOpen(b));
  if (boss) box.append(el('span', 'obj-boss', t.bossWaiting(boss.emoji, boss.name[lang])));
}
function updateMapPins() {
  if (!scene3D || !game?.story) return;
  const pins = [];
  const bed = scene3D.interactables.find((i) => i.kind === 'bed');
  if (bed) pins.push({ x: bed.worldPos.x, z: bed.worldPos.z, text: t.bedPin });
  pins.push({ x: LAVA.start.x, z: LAVA.start.z, text: '🔥' });
  for (const b of BOSSES) if (bossOpen(b)) pins.push({ x: b.x, z: b.z, text: b.emoji });
  for (const pl of PLACES) if (game?.places?.includes(pl.id)) pins.push({ x: pl.x, z: pl.z, text: pl.emoji });
  const p = game.parkour?.done && !game.fountainRaised ? { x: 0, z: 0 } : objectivePos();
  if (p) pins.push({ x: p.x, z: p.z, text: '⭐', quest: true });
  scene3D.mapPins = pins;
}
// The world pauses while a word is spelled (scene.isWordOpen stops the 3D clock), and also while a window
// that locks the hero is open (story, Alaric's card, journal, quest, travel, spell book…): before, the
// hero could not move there but zombies could still reach him.
let pauseOverlays = null;
function worldPaused() {
  pauseOverlays ??= ['spell-modal', 'dialog', 'news-modal', 'journal-modal', 'quest-modal', 'travel-modal', 'grimoire-modal', 'mine-choice', 'recipe-book', 'collect-modal', 'name-modal', 'age-modal', 'end-modal', 'world-loading', 'duel-modal', 'bulletin-modal']
    .map((id) => document.getElementById(id)).filter(Boolean);
  return pauseOverlays.some((e) => !e.hidden);
}
setInterval(() => {
  updateMapPins(); checkFountain(); updateAttackButton(); renderHearts(); checkPlaces(); tickFlash(); tickParts(0.3); tickDefis(); tickFlame(); tickAlbum();
  // The game-side timers (power, copper golem, snowball fight, surprise) wait during the pause too.
  if (!worldPaused()) { tickPowers(0.3); tickCopper(0.3); tickSnow(0.3); tickSurprise(0.3); tickMine(0.3); tickMoon(); tickChrono(0.3); tickPirate(0.3); tickCandy(); tickWinter(); tickArchery(); tickDragon(); tickWool(0.3); tickGarden(0.3); tickPals(0.3); tickKitchen(0.3); tickQuests(0.3); tickMail(0.3); tickTree(0.3); tickFarce(0.3); tickLava(0.3); tickGroins(0.3); tickLd(0.3); tickTourney(0.3); tickDuel(0.3); tickMedals(0.3); tickTemple(0.3); tickBuild(0.3); tickFire(); tickMiniDefi(); }
  if (scene3D) scene3D.inputLocked = worldPaused() || chronoHold || buildOn();
  tickNews();
}, 300);

/* ===== FLASH CHALLENGE: never more than 2 minutes of play without a word ===== */
const FLASH_AFTER = 120; // seconds of play
let playSinceWord = 0, flashLast = performance.now();
function tickFlash() {
  const now = performance.now(), dt = Math.min(1, (now - flashLast) / 1000);
  flashLast = now;
  if (!game || !scene3D || scene3D.mode !== 'play' || document.hidden) return;
  if (document.body.dataset.screen !== 'game' || !$('#news-modal').hidden || !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight || !$('#sleep-fade').hidden) return;
  playSinceWord += dt;
  if (playSinceWord < (window.__se?.flashAfter ?? FLASH_AFTER)) return;
  playSinceWord = 0;
  const word = pickWord(levelAt(0));
  spellContext = { type: 'flash', word, tries: 0 };
  sfxPop();
  openSpellModal(`⚡ ${t.flashTitle}`, word.level === 'letters' ? t.reviveInstructionLetter : t.flashInstruction, '⚡');
  speak(t.flashSay, 0.95);
}

/* ===== PLACES TO DISCOVER, THE PORTAL, ANIMALS ===== */
function checkPlaces() {
  if (!game || !scene3D || scene3D.mode !== 'play') return;
  const p = scene3D.player.position;
  game.places ??= [];
  for (const pl of PLACES) {
    if (game.places.includes(pl.id) || Math.hypot(p.x - pl.x, p.z - pl.z) > DISCOVER_RADIUS) continue;
    game.places.push(pl.id);
    progress.stars += 2; game.starsEarned += 2;
    sfxCraft(); smile();
    toast(t.placeFound(pl.emoji, pl.name[lang], game.places.length, PLACES.length), 3800);
    speak(t.placeFoundSay(pl.name[lang]), 0.95);
    updateGameUI(); saveGame();
    if (game.places.length === PLACES.length) setTimeout(() => { progress.stars += 15; game.starsEarned += 15; launchConfetti(); sfxVictory(); toast(t.allPlaces, 5000); updateGameUI(); saveGame(); setTimeout(() => gainHeart('places'), 5200); }, 4200);
  }
}
// The fire portal: lit with a word, then it takes the hero to the lava course.
function usePortal() {
  if (lavaLoading || lavaWorld()) return;
  if (!game.portalLit) {
    spellContext = { type: 'portal', word: pickWord(levelAt(1), { programme: false }), tries: 0 };
    openSpellModal(`🌀 ${t.portalTitle}`, t.portalInstruction, '🌀');
    return;
  }
  // J25: the lit portal opens onto the Fire World.
  lavaPortalGo();
}
function setupFauna() {
  const f = scene3D?.fauna;
  if (!f) return;
  f.onSound = (a) => {
    const txt = a.def.sound?.[lang] ?? a.def.sound?.fr;
    if (!txt || txt === '…') return;
    const cry = ANIMAL_CRIES[a.kind];
    if (cry) cry(); else { const [freq, wave] = a.def.tone ?? [500, 'square']; playTone(freq, 0.12, wave, 0.05); }
    const pos = scene3D.worldToScreen(a.mesh.position.clone().setY(a.mesh.position.y + 1.1));
    if (pos) showFloatingText(pos.x, pos.y, txt, '#ffffff');
  };
}

/* ===== WHAT'S NEW (Alaric) AND THE JOURNAL ===== */
// Each release is presented by Alaric the first time the game is opened after it: written, read
// aloud, with "Show me!" (the golden arrow points at it) or "Later" (it waits in the journal 📜).
const newsSeen = () => progress.newsSeen ?? [];
let newsQueue = null, newsTarget = null, newsShown = null;
function tickNews() {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (newsQueue === null) {
    // A brand-new player has nothing "new": everything counts as seen, Alaric starts with the next release.
    if (!progress.newsSeen && !Object.keys(progress.wordStats ?? {}).length && !progress.save?.story) { progress.newsSeen = NEWS.filter(newsLive).map((n) => n.id); saveProgress(); }
    const seen = newsSeen();
    newsQueue = seen.includes('*') ? [] : NEWS.filter((n) => !seen.includes(n.id) && newsLive(n)).reverse().slice(0, 3);
  }
  if (!newsQueue.length || !$('#news-modal').hidden || !$('#collect-modal').hidden || !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#travel-modal').hidden || knocking || bossFight) return;
  if (newsShown && performance.now() - newsShown < 1500) return;
  showNews(newsQueue.shift(), true);
}
// A card with a "from" date (the programme of the week) waits for that day; French-only cards stay in French.
// A programme card shows only while the programme follows the calendar (or for the theme picked by hand).
function newsLive(n) {
  if (n.from && n.from > todayKey()) return false;
  if (n.only && n.only !== lang) return false;
  if (n.programme) { const set = progress.programme ?? 'auto'; if (set === 'off' || (set !== 'auto' && set !== n.programme)) return false; }
  return true;
}
function newsTitle(n) { return n.title[lang] ?? n.title.fr; }
function newsText(n) { return n.text[lang] ?? n.text.fr; }
// Alaric's riddle at the end of the card: the question is read with the card, "The answer?" reads the answer.
function newsRiddle(n) { return n.riddle ? { q: n.riddle.q[lang] ?? n.riddle.q.fr, a: n.riddle.a[lang] ?? n.riddle.a.fr } : null; }
function newsSpeech(n) { const r = newsRiddle(n); return `${childName() ? `${t.newsKickerName(childName())} ` : ''}${newsTitle(n)}. ${newsText(n)}${r ? ` ${dtx().riddle} : ${r.q}` : ''}`; }
function riddleBox(n) {
  const r = newsRiddle(n);
  if (!r) return null;
  const box = el('div', 'news-riddle');
  const ans = el('p', 'news-riddle-a', `💡 ${r.a}`);
  ans.hidden = true;
  const btn = el('button', 'btn btn-accent btn-small news-answer', dtx().answer);
  btn.type = 'button';
  btn.addEventListener('click', () => { ans.hidden = false; speak(r.a, 0.95); });
  box.append(el('p', 'news-riddle-q', `❓ ${dtx().riddle} : ${r.q}`), btn, ans);
  return box;
}
function showNews(n, fresh) {
  $('#news-kicker').textContent = `${n.emoji} ${childName() ? t.newsKickerName(childName()) : t.newsKicker}`;
  $('#news-title').textContent = newsTitle(n);
  $('#news-text').textContent = newsText(n);
  { const rb = riddleBox(n); $('#news-riddle').replaceChildren(...(rb ? [rb] : [])); $('#news-riddle').hidden = !rb; }
  $('#news-show').textContent = t.newsShow;
  $('#news-show').hidden = !n.show;
  $('#news-later').textContent = t.newsLater;
  $('#news-modal').hidden = false;
  $('#news-modal').dataset.id = n.id;
  speak(newsSpeech(n), 0.95);
  if (fresh) { progress.newsSeen = [...new Set([...newsSeen(), n.id])]; saveProgress(); }
}
function closeNews() { $('#news-modal').hidden = true; stopSpeaking(); newsShown = performance.now(); }
function newsTargetPos() {
  if (!newsTarget || performance.now() > newsTarget.until) { newsTarget = null; return null; }
  const it = scene3D?.interactables ?? [];
  const s = newsTarget.show;
  const pos = s === 'mage' ? it.find((i) => i.kind === 'npc' && i.npcId === 'mage')?.worldPos : typeof s === 'string' ? it.find((i) => i.kind === s)?.worldPos : s;
  const p = scene3D?.player.position;
  if (!pos || (p && Math.hypot(p.x - pos.x, p.z - pos.z) < 3.5)) { newsTarget = null; return null; }
  return pos;
}
function showMeNews(id) {
  const n = NEWS.find((x) => x.id === id);
  if (!n) return;
  newsTarget = { show: n.show, until: performance.now() + 4 * 60 * 1000 };
  newsQueue = [];
  toast(t.newsFollow, 3500);
  updateMapPins();
}
function renderJournal() {
  $('#journal-title').textContent = `📜 ${t.journalTitle}`;
  $('#journal-close').textContent = t.journalClose;
  $('#journal-list').replaceChildren(...NEWS.filter(newsLive).reverse().map((n) => {
    const item = el('div', 'journal-item');
    item.append(el('span', 'journal-date', `${t.newsDay(n.day)} · ${n.date.split('-').reverse().join('/')}`), el('h3', '', `${n.emoji} ${newsTitle(n)}`), el('p', '', newsText(n)));
    const rb = riddleBox(n);
    if (rb) item.append(rb);
    const actions = el('div', 'journal-actions');
    const listen = el('button', 'btn btn-ghost btn-small', '🔊');
    listen.type = 'button';
    listen.addEventListener('click', () => speak(newsSpeech(n), 0.95));
    const show = el('button', 'btn btn-accent btn-small', t.newsShow);
    show.type = 'button';
    show.addEventListener('click', () => { $('#journal-modal').hidden = true; stopSpeaking(); showMeNews(n.id); });
    actions.append(listen, show);
    item.append(actions);
    return item;
  }));
}

/* ===== FER, THE IRON GOLEM ===== */
function golemInteract() {
  const g = scene3D?.golem;
  if (!g) return;
  g.wave();
  defiEvent('golem');
  animalVoice({ type: 'square', f0: 140, f1: 110, dur: 0.35, filter: 'lowpass', freq: 500, vol: 0.1 });
  const today = new Date().toISOString().slice(0, 10);
  if (game.golemFlowerDay !== today) {
    game.golemFlowerDay = today;
    game.materials.flower = (game.materials.flower ?? 0) + 1;
    sfxCraft(); smile();
    const msg = t.golemFlower;
    toast(msg, 4500); speak(msg.replace(/^\S+ /, ''), 0.95);
    updateGameUI(); renderCraftMenu(); saveGame();
  } else {
    const msg = t.golemHello;
    toast(msg, 3500); speak(msg.replace(/^\S+ /, ''), 0.95);
  }
}

/* ===== RELEASE PARTS (two 15-minute sessions per release) ===== */
// Each release has a part 1 and a part 2. Part 2 opens the next time the game is played again at
// least 30 minutes after the last play, or after 15 minutes of play on part 1 — never later.
// releasePart(day) is reused by every release (key: one per release, or one per day for J2's
// daily challenges).
const PART_RETURN = 30 * 60 * 1000, PART_PLAY = 15 * 60;
function partState(key) { progress.parts ??= {}; return (progress.parts[key] ??= { play: 0, last: Date.now(), two: false }); }
function releasePart(day, key = `J${day}`) { return partState(key).two ? 2 : 1; }
let partsOpened = false, partsSaveT = 0;
function tickParts(dt) {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game' || document.hidden) return;
  progress.parts ??= {};
  const now = Date.now();
  // Daily keys of other days are of no use any more.
  for (const k of Object.keys(progress.parts)) if (k.startsWith('d:') && k !== `d:${today()}`) delete progress.parts[k];
  const opened = [];
  if (!partsOpened) {
    partsOpened = true;
    for (const [k, st] of Object.entries(progress.parts)) if (!st.two && now - st.last >= PART_RETURN) { st.two = true; opened.push(k); }
  }
  for (const [k, st] of Object.entries(progress.parts)) {
    st.last = now;
    if (!st.two) { st.play += dt; if (st.play >= (window.__se?.partPlay ?? PART_PLAY)) { st.two = true; opened.push(k); } }
  }
  partsSaveT += dt;
  if (opened.length || partsSaveT > 10) { partsSaveT = 0; saveProgress(); }
  for (const k of opened) onPartTwo(k);
}
function onPartTwo(key) {
  if (key === `d:${today()}`) ensureDefis();
  if (key === 'J3') onFlamePartTwo();
  if (key === 'J4') onAlbumPartTwo();
  if (key === 'J5') onPowersPartTwo();
  if (key === 'J6') onCopperPartTwo();
  if (key === 'J7') onSnowPartTwo();
  if (key === 'J8') onMinePartTwo();
  if (key === 'J9') onChronoPartTwo();
  if (key === 'J10') onPiratePartTwo();
  if (key === 'J11') onCandyPartTwo();
  if (key === 'J12') onWinterPartTwo();
  if (key === 'J13') onArchPartTwo();
  if (key === 'J14') onDragonPartTwo();
  if (key === 'J15') onWoolPartTwo();
  if (key === 'J16') onFirePartTwo();
  if (key === 'J17') onBuildPartTwo();
  if (key === 'J18') onPalsPartTwo();
  if (key === 'J19') onGardenPartTwo();
  if (key === 'J20') onKitchenPartTwo();
  if (key === 'J21') onQuestPartTwo();
  if (key === 'J22') onMailPartTwo();
  if (key === 'J23') onTreePartTwo();
  if (key === 'J24') onFarcePartTwo();
  if (key === 'J25') onLavaPartTwo();
  if (key === 'J26') onGroinPartTwo();
  if (key === 'J27') onLdPartTwo();
  if (key === 'J28') onTourPartTwo();
  if (key === 'J29') onDuelPartTwo();
  if (key === 'J30') onMedPartTwo();
  if (key === 'J31') onTmPartTwo();
}

/* ===== DAILY CHALLENGES, THE JUMPING CHEST AND COCOTTE (J2) ===== */
const dtx = () => DTX[lang] ?? DTX.fr;
const defiText = (d) => d.text[lang] ?? d.text.fr;
const latestDay = () => Math.max(...NEWS.filter((n) => !n.from).map((n) => n.day));
const henRow = () => cocotteToday(window.__se?.henDay ?? latestDay()); // henDay: tests of an older release's hiding spot
const henFound = () => { const r = henRow(); return !r || (progress.feathers ?? []).includes(r.day); };
let defiMsgs = [], defiMsgAt = 0, defisAnnounced = {};
// Challenges start once the story has begun (after the introduction).
function defisOn() { return !!game?.story?.intro && !!scene3D && !window.__se?.noDefis; }
function defisCtx() {
  return {
    pet: !!game?.pet?.tamed,
    food: ['meat', 'fish', 'brochette'].some((f) => (game?.materials[f] ?? 0) > 0),
    horse: Object.values(game?.horses ?? {}).some((h) => h.tamed),
    cocotte: (!!scene3D?.cocotte || !!henRow()?.album || !!henRow()?.world) && !henFound(),
    powers: !!game?.powers?.awake,
  };
}
function ensureDefis() {
  if (!defisOn()) return null;
  const d = today();
  if (progress.defis?.date !== d) progress.defis = { date: d, m: null, e: null };
  const st = progress.defis;
  partState(`d:${d}`);
  if (!st.m) { st.m = { ids: drawDefis('morning', d, defisCtx()), n: {}, done: false }; saveProgress(); }
  if (!st.e && releasePart(2, `d:${d}`) === 2) { st.e = { ids: drawDefis('evening', d, defisCtx()), n: {}, done: false }; defisAnnounced.e = false; saveProgress(); }
  return st;
}
function queueDefiMsg(text, say = text.replace(/^\S+ /, ''), sfx = null) { defiMsgs.push({ text, say, sfx }); }
function announceDefis(part) {
  const st = progress.defis, set = st?.[part];
  if (!set) return;
  const x = dtx(), title = part === 'm' ? x.morningTitle : x.eveningTitle;
  const list = set.ids.map((id) => defiById(id)).map((d) => `${d.emoji} ${defiText(d)}`);
  const head = part === 'e' && !defisAnnounced.eSaid ? `${x.partTwoOpen} ` : '';
  defisAnnounced.eSaid ||= part === 'e';
  queueDefiMsg(`🎯 ${head}${x.announce(title, list)}`, `${head.replace(/^\S+ /, '')}${x.announce(title, set.ids.map((id) => defiText(defiById(id))))}`, 'pop');
}
function defiEvent(ev, k = 1) {
  if (ev !== 'sheep') medalEvent(ev, k); // (the medals to win, J30: the sheep's hugs are counted on their own)
  const st = ensureDefis();
  if (!st) return;
  for (const part of ['m', 'e']) {
    const set = st[part];
    if (!set || set.done) continue;
    for (const id of set.ids) {
      const d = defiById(id);
      if (d.ev !== ev) continue;
      const before = set.n[id] ?? 0;
      if (before >= d.goal) continue;
      set.n[id] = Math.min(d.goal, before + k);
      if (set.n[id] < d.goal) continue;
      const doneN = set.ids.filter((i) => (set.n[i] ?? 0) >= defiById(i).goal).length;
      queueDefiMsg(dtx().done(`${d.emoji} ${defiText(d)}`, doneN), dtx().doneSay(defiText(d)), 'craft');
      if (doneN === 3) {
        set.done = true;
        progress.chestQueue = [...(progress.chestQueue ?? []), part];
        queueDefiMsg(part === 'e' ? dtx().allDoneEvening : dtx().allDone, undefined, 'victory');
      }
    }
  }
  saveProgress();
  updateDefisHud();
}
function tickDefis() {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  const st = ensureDefis();
  if (!st) return;
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight || (newsQueue?.length ?? 1) > 0;
  // The welcome chest (once), then the chests won with the challenges, one at a time.
  if (!progress.welcomeChest) { progress.welcomeChest = true; progress.chestQueue = ['welcome', ...(progress.chestQueue ?? [])]; saveProgress(); }
  const jc = scene3D.jumpChest;
  if (jc && !jc.out && progress.chestQueue?.length) {
    const which = progress.chestQueue[0];
    jc.spawn(which, which === 'e');
    if (!newsTarget) newsTarget = { show: 'jumpchest', until: performance.now() + 4 * 60 * 1000 };
    if (which === 'welcome' && !busy) queueDefiMsg(dtx().welcome);
  }
  // On return, the morning list is only repeated if it is not finished and the evening has not come.
  if (!defisAnnounced.m) { defisAnnounced.m = true; if (!st.m.done && !st.e) announceDefis('m'); }
  if (st.e && !defisAnnounced.e) { defisAnnounced.e = true; announceDefis('e'); }
  // Hug a sheep: walk right up to one (it stops and says "Baa!").
  if (['m', 'e'].some((p) => st[p] && !st[p].done && st[p].ids.some((id) => defiById(id).ev === 'sheep' && (st[p].n[id] ?? 0) < 1))) {
    const p = scene3D.player.position;
    const sheep = scene3D.fauna?.list.find((a) => (a.kind.startsWith('sheep') || a.kind === 'lamb') && Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) < 2.6);
    if (sheep) {
      sheep.target = null; sheep.wait = 3; sheep.flee = 3;
      ANIMAL_CRIES[sheep.kind]?.();
      for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(sheep.mesh.position.clone().setY(sheep.mesh.position.y + 1.2), '#ff7ab0', 10), i * 200);
      queueDefiMsg(dtx().hugSheep);
      defiEvent('sheep');
    }
  }
  // Messages, one at a time, never over a word or a dialogue.
  if (defiMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = defiMsgs.shift();
    toast(m.text, 4200);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'craft') sfxCraft(); else if (m.sfx === 'pop') sfxPop();
  }
  updateDefisHud();
}
function updateDefisHud() {
  const btn = $('#defis-btn');
  if (!btn) return;
  const st = progress.defis;
  const set = st?.e && !st.e.done ? st.e : st?.m;
  btn.hidden = !set || !defisOn();
  if (!set) return;
  const k = set.ids.filter((i) => (set.n[i] ?? 0) >= defiById(i).goal).length;
  const label = `🎯 ${k}/3`;
  if (btn.textContent !== label) btn.textContent = label;
  btn.classList.toggle('is-done', !!set.done);
}
// The jumping chest: hops, giggles, then a word opens it.
function setupJumpChest() {
  const jc = scene3D?.jumpChest;
  if (!jc) return;
  scene3D.setSpotMaterial(jc.obj, 'chest', lang === 'en' ? '🎁 Jumping chest' : '🎁 Coffre sauteur');
  jc.obj.iconHolder.visible = jc.out;
  jc.onHop = (n) => {
    playTone(220, 0.28, 'sine', 0.12, 0, 660); playTone(330, 0.2, 'triangle', 0.06, 0.05, 880);
    const line = dtx().hop[(n - 1) % 3];
    const pos = scene3D.worldToScreen(jc.mesh.position.clone().setY(jc.mesh.position.y + 1.4));
    if (pos) showFloatingText(pos.x, pos.y, line, '#ffe08a');
    speak(line, 1.1);
  };
  jc.onLand = (left) => {
    playNoise({ type: 'lowpass', freq: 400, q: 1, volume: 0.12, duration: 0.15 });
    scene3D.particleBurst(jc.mesh.position.clone().setY(jc.mesh.position.y + 0.2), '#d8c8a0', 10);
    if (left === 0) { toast(`🎁 ${dtx().caught}`, 4000); setTimeout(() => speak(dtx().caught, 0.95), 700); }
  };
}
function jumpChestInteract() {
  const jc = scene3D.jumpChest;
  if (!jc?.out) return;
  if (jc.hopsLeft > 0) { const n = jc.hopAway(); if (n) jc.onHop?.(n); return; }
  spellContext = { type: 'jumpchest', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`🎁 ${dtx().chestTitle}`, dtx().chestInstruction, '🎁');
}
function openJumpChest() {
  const jc = scene3D.jumpChest;
  const which = progress.chestQueue?.[0] ?? jc.which;
  progress.chestQueue = (progress.chestQueue ?? []).slice(1);
  jc.open();
  setTimeout(() => { launchConfetti(); sfxVictory(); }, 150);
  const got = [];
  const stars = which === 'e' ? 10 : which === 'm' ? 8 : 5;
  progress.stars += stars; game.starsEarned += stars;
  got.push(`${stars} ★`);
  const loot = (n) => { for (let i = 0; i < n; i++) for (const [m, k] of Object.entries(rollLoot().materials ?? {})) { game.materials[m] = (game.materials[m] ?? 0) + k; got.push(`${MATERIAL_EMOJI[m] ?? ''} ${materialName(m)} ×${k}`); } };
  let say = dtx().chestOpen;
  if (which === 'e') {
    // The big evening chest: a new outfit (something to show), or diamonds.
    const c = COSTUMES.filter((x) => x.id !== 'hero' && !costumeState().owned.includes(x.id)).sort((a, b) => a.price - b.price)[0];
    if (c) { unlockCostume(c.id); got.push(`${c.emoji} ${c.name[lang]}`); say += ' ' + dtx().costume(c.name[lang]); }
    else { game.materials.diamond = (game.materials.diamond ?? 0) + 2; got.push(`${MATERIAL_EMOJI.diamond ?? '💎'} ${materialName('diamond')} ×2`); }
  } else loot(which === 'm' ? 2 : 1);
  saveGame(); saveProgress();
  return { got, say };
}
function cocotteInteract() {
  const hen = scene3D.cocotte;
  if (!hen || !hen.obj.active) return;
  // On the highest cloud (J5): she can only be reached from up there.
  if (hen.row.cloud && scene3D.player.position.y < hen.base.y - 1.5) { const m = ptx().henHigh; toast(`🐔 ${m}`, 4000); speak(m, 0.95); return; }
  hen.flyAway();
  const p = hen.mesh.position.clone(); p.y += 0.6;
  for (let i = 0; i < 4; i++) setTimeout(() => scene3D.particleBurst(p, i % 2 ? '#ffd34a' : '#fff4c0', 18), i * 160);
  henReward(hen.row.day);
}
// "Cot cot!": a golden feather (one per day) and 3 stars, wherever she was hiding.
function henReward(day) {
  ANIMAL_CRIES.chicken();
  setTimeout(() => ANIMAL_CRIES.chicken(), 450);
  progress.feathers = [...new Set([...(progress.feathers ?? []), day])];
  progress.stars += 3; if (game) game.starsEarned += 3;
  const msg = dtx().cocotteSay;
  toast(msg, 4500); speak(msg.replace(/^\S+ /, ''), 0.95);
  sfxCraft();
  defiEvent('cocotte');
  updateGameUI(); saveProgress(); saveGame();
}
// The journal's "today" block: the two parts, the challenges and Cocotte's hint, written and read.
function partsLine() {
  const st = progress.defis, x = dtx();
  if (!st?.m) return '';
  const two = releasePart(2, `d:${st.date}`) === 2;
  const p1 = st.m.done ? x.partDone : `: ${x.partPlay}`;
  const p2 = !two ? `: ${x.partLater}` : st.e?.done ? x.partDone : `: ${x.partOpen}`;
  return x.part(p1, p2);
}
function henHint() {
  const r = henRow();
  if (!r) return '';
  return henFound() ? dtx().cocotteFound : r.hint[lang] ?? r.hint.fr;
}
function todaySpeech() { return [dtx().partSay(partsLine()), flameSpeech(), albumSpeech(), powersSpeech(), copperSpeech(), snowSpeech(), mineSpeech(), chronoSpeech(), pirateSpeech(), candySpeech(), winterSpeech(), archSpeech(), dragonSpeech(), woolSpeech(), fireSpeech(), buildSpeech(), tourSpeech(), duelSpeech(), medSpeech(), templeSpeech(), palsSpeech(), gardenSpeech(), kitchenSpeech(), questSpeech(), mailSpeech(), treeSpeech(), farceSpeech(), lavaSpeech(), groinSpeech(), ldSpeech(), funLines().join(' ').replace(/^\S+ /, '').replace('·', '.'), `${dtx().cocotteTitle} ${henHint()}`].filter((s) => s.trim()).join(' '); }
function renderToday() {
  const box = $('#journal-today');
  if (!box) return;
  const st = defisOn() ? ensureDefis() : null, x = dtx();
  const kids = [el('h3', '', x.todayTitle)];
  if (st) {
    kids.push(el('p', 'journal-parts', partsLine()));
    for (const part of ['m', 'e']) {
      const set = st[part];
      if (!set) continue;
      kids.push(el('h4', '', part === 'm' ? `☀️ ${x.morningTitle}` : `🌙 ${x.eveningTitle}`));
      const ul = el('ul', 'defis-list');
      for (const id of set.ids) {
        const d = defiById(id), n = set.n[id] ?? 0, ok = n >= d.goal;
        ul.append(el('li', ok ? 'is-done' : '', `${ok ? '✅' : '⬜'} ${d.emoji} ${defiText(d)}${d.goal > 1 ? ` (${n}/${d.goal})` : ''}`));
      }
      kids.push(ul);
    }
  }
  for (const line of flameLines()) kids.push(el('p', 'journal-flame', line));
  for (const line of albumLines()) kids.push(el('p', 'journal-album', line));
  for (const line of powersLines()) kids.push(el('p', 'journal-powers', line));
  for (const line of copperLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of snowLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of mineLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of chronoLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of pirateLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of candyLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of winterLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of archLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of dragonLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of woolLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of gardenLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of fireLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of buildLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of palsLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of kitchenLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of questLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of mailLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of treeLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of farceLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of lavaLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of groinLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of ldLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of tourLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of duelLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of medLines()) kids.push(el('p', 'journal-copper', line));
  for (const line of templeLines()) kids.push(el('p', 'journal-copper', line));
  const bph = buildPhotoEl(); if (bph) kids.push(bph);
  for (const line of funLines()) kids.push(el('p', 'journal-fun', line));
  if (henRow()) kids.push(el('p', 'journal-hen', `🐔 ${x.cocotteTitle} ${henHint()}`), el('p', 'journal-feathers', x.feathers((progress.feathers ?? []).length)));
  const listen = el('button', 'btn btn-ghost btn-small', '🔊');
  listen.type = 'button';
  listen.addEventListener('click', () => speak(todaySpeech(), 0.95));
  kids.push(listen);
  box.replaceChildren(...kids);
  box.hidden = false;
}

/* ===== FLAMMÈCHE, THE FLAME OF THE DAYS (J3) ===== */
// Session 1: spell FEU to light her, every good word gives her a log (5 sizes). Session 2 (part 2 of
// J3): big enough, every word spelled next to her makes her sneeze stars around the cottage (7 words
// = 10 stars); the 10 stars open the first box of her 7-day calendar. Each day played adds a day to
// her streak; a missed day puts her to sleep (she snores), a magic log (one a week) wakes her up.
const ftx = () => FTX[lang] ?? FTX.fr;
function flameState() { return game ? (game.flame ??= { lit: false, logs: 0, days: 0, last: null, asleep: false, magic: 0, week: null, weekFirst: 0, weekGot: false, cal: [], calDay: null, sneezes: 0, starsGot: 0 }) : null; }
const flameSize = (f = game?.flame) => (!f?.lit ? 0 : FLAME_STEPS.filter((n) => f.logs >= n).length);
const dayGap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const shiftDay = (d, k) => new Date(Date.parse(d) + k * 86400000).toISOString().slice(0, 10);
function weekKey() { const d = new Date(`${today()}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
const sneezeStars = (k) => SNEEZE_STARS.slice(0, k).reduce((a, b) => a + b, 0);
let flameMsgs = [], flamePsst = false, flameP2Said = false, flameLoaded = null, flameSnoreAt = 0;
function queueFlameMsg(text, say = text.replace(/^\S+ /, ''), sfx = null) { flameMsgs.push({ text, say, sfx }); }
function flameWord() {
  if ((progress.age ?? 6) <= 5) return { word: lang === 'en' ? 'f' : 'f', level: 'story', say: lang === 'en' ? 'The letter F… as in fire.' : 'La lettre F… comme dans feu.' };
  return { word: lang === 'en' ? 'fire' : 'feu', level: 'story', say: lang === 'en' ? 'fire.' : 'feu.' };
}
function sfxWhoosh() { playNoise({ type: 'bandpass', freq: 500, q: 0.5, volume: 0.2, duration: 0.6 }); playTone(180, 0.5, 'sawtooth', 0.05, 0, 520); }
function sfxHic() { playTone(520, 0.08, 'square', 0.07, 0, 900); }
function sfxSneeze() { playTone(300, 0.5, 'triangle', 0.07, 0, 600); playNoise({ type: 'highpass', freq: 1800, q: 0.7, volume: 0.22, duration: 0.25, delay: 0.95 }); }
function sfxSnore() { playNoise({ type: 'lowpass', freq: 260, q: 2, volume: 0.12, duration: 0.7 }); playTone(80, 0.6, 'sawtooth', 0.04); playNoise({ type: 'highpass', freq: 2500, q: 0.5, volume: 0.04, duration: 0.4, delay: 0.9 }); }
function sfxStar() { playTone(988, 0.08, 'triangle', 0.1); playTone(1319, 0.14, 'triangle', 0.1, 0.06); }
function flameLabel() {
  const fl = scene3D?.flame, f = game?.flame;
  if (!fl) return;
  const want = f?.lit ? ftx().label(f.days) : ftx().labelOff;
  if (fl.obj.labelText !== want) { fl.obj.labelText = want; scene3D.setSpotMaterial(fl.obj, 'talk', want); }
}
function applyFlameLook() {
  const fl = scene3D?.flame, f = game?.flame;
  if (!fl) return;
  fl.setState({ lit: !!f?.lit, size: flameSize(f), asleep: !!f?.asleep, rainbow: !!f?.cal?.includes('rainbow') });
  const cal = f?.cal ?? [], dog = !!game?.pet?.tamed;
  const dogAcc = [], golemAcc = [];
  if (cal.includes('glasses')) (dog ? dogAcc : golemAcc).push('glasses');
  if (cal.includes('bowtie')) golemAcc.push('bowtie');
  if (cal.includes('hat')) (dog ? dogAcc : golemAcc).push('hat');
  fl.dress({ dog: dogAcc, golem: golemAcc });
  flameLabel();
}
// Stars still on the ground (after a reload) come back where she sneezed them.
function restoreFlameStars() {
  const fl = scene3D?.flame, f = game?.flame;
  if (!fl || flameLoaded === game) return;
  flameLoaded = game;
  fl.clearStars();
  if (!f) return;
  const out = sneezeStars(f.sneezes) - f.starsGot;
  if (out > 0) for (const p of fl.starSpots(out, f.sneezes + 7)) fl.addStar(p);
}
function setupFlame() {
  const fl = scene3D?.flame;
  if (!fl) return;
  flameLabel();
  fl.onStar = onFlameStar;
}
function flameInteract() {
  const f = flameState(), x = ftx(), fl = scene3D.flame;
  if (!f) return;
  if (!f.lit) {
    spellContext = { type: 'flame', mode: 'light', word: flameWord(), tries: 0 };
    openSpellModal(`🔥 ${x.title}`, x.lightInstr, '🔥');
    return;
  }
  if (f.asleep) {
    // The gag first: she snores. Then the magic log wakes her up, or a word does.
    sfxSnore();
    const pos = scene3D.worldToScreen(fl.top);
    if (pos) showFloatingText(pos.x, pos.y, 'Zzz…', '#a8b8ff');
    if (f.magic > 0) {
      f.magic -= 1;
      setTimeout(() => wakeFlame(true), 1400);
    } else {
      speak(x.snore, 0.9);
      setTimeout(() => {
        if (!$('#spell-modal').hidden || !game) return;
        spellContext = { type: 'flame', mode: 'wake', word: flameWord(), tries: 0 };
        openSpellModal(`🔥 ${x.title}`, x.wakeInstr, '😴');
      }, 1400);
    }
    saveGame();
    return;
  }
  const sneeze = releasePart(3) === 2 && flameSize(f) >= 5 && f.sneezes < SNEEZE_STARS.length;
  spellContext = { type: 'flame', mode: sneeze ? 'sneeze' : 'log', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`🔥 ${x.title}`, sneeze ? x.sneezeInstr : x.logInstr, sneeze ? '🤧' : '🪵');
}
function wakeFlame(magic) {
  const f = flameState(), x = ftx(), fl = scene3D?.flame;
  if (!f) return;
  f.asleep = false;
  if (magic) f.last = shiftDay(today(), -1); // the streak goes on
  else { f.days = 0; f.last = null; }
  countFlameDay(f);
  fl?.light(); sfxWhoosh();
  const msg = magic ? x.wakeMagic(f.days) : x.wakeNew;
  toast(magic ? msg : `🔥 ${msg}`, 4500); speak(msg.replace(/^\S+ /, ''), 0.95);
  applyFlameLook(); saveGame();
}
// The first log of a new day adds a day to the streak (and opens the next calendar box).
function countFlameDay(f) {
  const d = today();
  if (f.last === d) return;
  const fresh = f.last !== null;
  f.days = f.last && dayGap(f.last, d) === 1 ? f.days + 1 : 1;
  f.last = d;
  if (fresh) queueFlameMsg(ftx().newDay(f.days), undefined, 'pop');
  if (f.cal.length >= 1 && f.cal.length < CALENDAR.length && f.calDay !== d) openCalendarBox();
}
// A log: she gulps, hiccups and grows.
function flameLog(n = 1) {
  const f = flameState();
  if (!f?.lit || f.asleep) return;
  countFlameDay(f);
  const before = flameSize(f);
  f.logs += n;
  const after = flameSize(f);
  applyFlameLook();
  if (after > before) {
    if (after >= 5) queueFlameMsg(releasePart(3) === 2 && f.sneezes < SNEEZE_STARS.length ? ftx().bigNow : ftx().bigLater, undefined, 'victory');
    else queueFlameMsg(ftx().grow(after), undefined, 'craft');
  }
  saveGame();
}
// Every word right first time (anywhere) gives a log; ten in a week give a magic log.
function flameFirstTry() {
  const f = game?.flame;
  if (!f?.lit) return;
  const wk = weekKey();
  if (f.week !== wk) { f.week = wk; f.weekFirst = 0; f.weekGot = false; }
  f.weekFirst += 1;
  if (!f.weekGot && f.weekFirst >= 10) { f.weekGot = true; f.magic = Math.min(2, f.magic + 1); queueFlameMsg(ftx().magicGot, undefined, 'craft'); }
}
function flameSpelled(mode) {
  const f = flameState(), x = ftx(), fl = scene3D?.flame;
  if (mode === 'light') {
    f.lit = true; f.logs = 0;
    countFlameDay(f);
    saveGame();
    return { text: `🔥 ${x.lit}`, say: x.lit, after: () => { fl?.light(); sfxWhoosh(); setTimeout(() => sfxVictory(), 300); applyFlameLook(); } };
  }
  if (mode === 'wake') return { text: `🔥 ${x.wakeNew}`, say: x.wakeNew, after: () => wakeFlame(false) };
  if (mode === 'sneeze') {
    const n = SNEEZE_STARS[f.sneezes] ?? 1;
    f.sneezes += 1;
    flameLog(1);
    saveGame();
    return {
      text: x.sneezeText(n), say: x.sneeze,
      after: () => {
        if (!fl) return;
        fl.sneeze(n, fl.starSpots(n, f.sneezes));
        sfxSneeze();
        setTimeout(() => { speak(x.sneeze, 1.05); const p = scene3D.worldToScreen(fl.top); if (p) showFloatingText(p.x, p.y, 'ATCHOUM !', '#ffe08a'); }, 100);
      },
    };
  }
  flameLog(1);
  return { text: `🪵 ${x.log}`, say: x.log, after: () => { fl?.hiccup(); setTimeout(sfxHic, 420); const p = fl && scene3D.worldToScreen(fl.top); if (p) setTimeout(() => showFloatingText(p.x, p.y, x.hips, '#ffe08a'), 400); } };
}
function onFlameStar() {
  const f = flameState(), x = ftx();
  if (!f) return;
  f.starsGot = Math.min(10, f.starsGot + 1);
  progress.stars += 1; game.starsEarned += 1;
  sfxStar();
  const p = scene3D.getPlayerScreenPosition();
  if (p) showFloatingText(p.x, p.y - 30, '+1 ★', '#ffc233');
  const msg = x.star(f.starsGot);
  toast(msg, 2200); speak(msg.replace(/^\S+ /, ''), 1);
  if (f.starsGot >= 10 && !f.cal.length) setTimeout(openCalendarBox, 1200);
  updateGameUI(); saveGame(); saveProgress();
}
function openCalendarBox() {
  const f = flameState(), x = ftx();
  if (!f || f.cal.length >= CALENDAR.length) return;
  const box = CALENDAR[f.cal.length];
  f.cal.push(box.id); f.calDay = today();
  if (box.stars) { progress.stars += box.stars; game.starsEarned += box.stars; }
  if (box.diamonds) game.materials.diamond = (game.materials.diamond ?? 0) + box.diamonds;
  const what = (!game.pet?.tamed && box.alt ? box.alt : box.text)[lang] ?? box.text.fr;
  let msg = x.calOpen(f.cal.length, `${box.emoji} ${what}`);
  if (box.id === 'hat' && game.pet?.tamed) msg += ` ${x.hatSpin}`;
  toast(msg, 5000); speak(msg.replace(/^\S+ /, ''), 0.95);
  sfxVictory(); launchConfetti();
  const pet = game.pet?.tamed ? scene3D?.pet : null;
  if (pet) { pet.joy(); pet.trick?.(); }
  applyFlameLook(); updateGameUI(); renderCraftMenu(); saveGame(); saveProgress();
}
function onFlamePartTwo() {
  const f = game?.flame;
  if (!f?.lit || flameSize(f) < 5 || f.sneezes >= SNEEZE_STARS.length || flameP2Said) return;
  flameP2Said = true;
  queueFlameMsg(ftx().partTwo, undefined, 'pop');
}
function tickFlame() {
  if (!game || !scene3D?.flame || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  const f = game.flame, fl = scene3D.flame;
  restoreFlameStars();
  if (game.story?.intro) partState('J3');
  // A missed day: she falls asleep (she is never put out).
  if (f?.lit && !f.asleep && f.last && dayGap(f.last, today()) >= 2) { f.asleep = true; queueFlameMsg(ftx().asleep); saveGame(); }
  applyFlameLook();
  if (releasePart(3) === 2) onFlamePartTwo();
  const p = scene3D.player.position, d = Math.hypot(p.x - HEARTH.x, p.z - HEARTH.z);
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
  // The unlit ember wakes up when the hero comes near: "Psst! Spell FEU!"
  if (!f?.lit && !flamePsst && d < 3.6 && !busy) { flamePsst = true; queueFlameMsg(`🔥 ${ftx().psst}`, ftx().psst, 'pop'); }
  // Asleep: she snores when the hero is near.
  if (f?.asleep && d < 6 && !busy && performance.now() - flameSnoreAt > 4000) {
    flameSnoreAt = performance.now(); sfxSnore();
    const s = scene3D.worldToScreen(fl.top); if (s) showFloatingText(s.x, s.y, 'Zzz…', '#a8b8ff');
  }
  if (flameMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = flameMsgs.shift();
    toast(m.text, 4500);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'craft') sfxCraft(); else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: Flammèche's two parts, size, streak, magic logs and calendar, written and read.
function flameLines() {
  const f = game?.flame, x = ftx(), dx = dtx();
  if (!game || !scene3D?.flame) return [];
  if (!f?.lit) return [`🔥 ${x.unlit}`];
  const two = releasePart(3) === 2;
  const p1 = flameSize(f) >= 5 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : f.cal.length ? dx.partDone : `: ${dx.partOpen}`;
  const cal = CALENDAR.map((b, i) => (i < f.cal.length ? b.emoji : '🎁')).join(' ');
  return [`🔥 ${x.name} — ${dx.part(p1, p2)}`, `${x.size(flameSize(f))} · ${x.streak(f.days)}${f.asleep ? ' · 😴' : ''} · ${x.magic(f.magic)}`, `📅 ${x.calTitle} : ${cal} (${f.cal.length}/7)`];
}
function flameSpeech() {
  const f = game?.flame, x = ftx(), dx = dtx(), l = flameLines();
  if (!l.length) return '';
  if (!f?.lit) return x.unlit;
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${x.size(flameSize(f)).replace('/', ' sur ')}. ${x.streak(f.days)}.`;
}

/* ===== THE COLLECTION ALBUM (J4) ===== */
// The album opens already filled with what the child has met (from the save). A new sticker is
// stuck by spelling its name; missing ones are "???" silhouettes with a hint read aloud. Session 1:
// animals and places (goal: 3 new stickers). Session 2 (part 2 of J4): bosses, objects, Mimots,
// Cocotte's feathers and the 6-card discovery page around the village (first outfit). Every sticker
// makes its noise when touched; golden stickers (1 in 20 when walking past an animal) shine.
const atx = () => ATX[lang] ?? ATX.fr;
const CARD_CRY = { bear: 'polarBear' };
const objectCards = () => CRAFTABLES.filter((c) => !c.repeat);
const capFirst = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// albumMeetSaidAt starts at -Infinity: performance.now() counts from page load, so 0 would silence the first 20 s.
let albumMsgs = [], albumPage = 'animals', albumP2Said = false, albumMsgAt = 0, albumMeetSaidAt = -Infinity;
function albumAddReady(a, id) { if (!a.stuck[id] && !a.ready.includes(id)) a.ready.push(id); }
function createAlbum() {
  const a = { stuck: {}, ready: [], gold: [], newStuck: 0, goal1: false, disco: false, opened: false };
  for (const id of game.places ?? []) a.stuck[`p:${id}`] = 1;
  for (const id of game.bosses ?? []) a.stuck[`b:${id}`] = 1;
  for (const id of game.crafted ?? []) if (objectCards().some((c) => c.id === id)) a.stuck[`o:${id}`] = 1;
  for (const id of game.story?.mimots ?? []) a.stuck[`m:${id}`] = 1;
  if (game.pet?.tamed) a.stuck['a:dog'] = 1;
  if (Object.values(game.horses ?? {}).some((h) => h.tamed)) a.stuck['a:horse'] = 1;
  // The animals living around the village and the places already found: met, ready to stick.
  const spots = [{ x: 0, z: 8, r: 22 }, ...PLACES.filter((p) => game.places?.includes(p.id)).map((p) => ({ x: p.x, z: p.z, r: 16 }))];
  for (const [kind, x, z] of HERDS) { const id = KIND_TO_CARD[kind]; if (id && spots.some((s) => Math.hypot(s.x - x, s.z - z) < s.r)) albumAddReady(a, `a:${id}`); }
  return a;
}
function albumState() { return game ? (game.album ??= createAlbum()) : null; }
function albumWord(w) {
  const word = w[lang] ?? w.fr;
  if ((progress.age ?? 6) <= 5) return { word: word[0], level: 'story', say: atx().letter(word[0].toUpperCase(), word) };
  return { word, level: 'story', say: `${word}.` };
}
// Every card of a page: { id, emoji, label, say, hint, word (to spell, or null if it sticks by itself), cry }.
function albumCards(page) {
  const x = atx();
  if (page === 'animals') return ALBUM_ANIMALS.map((c) => ({ id: `a:${c.id}`, emoji: c.emoji, label: capFirst(c.word[lang] ?? c.word.fr), say: `${c.sound[lang] ?? c.sound.fr} ${capFirst(c.word[lang] ?? c.word.fr)} !`.replace('… ', ''), hint: c.hint[lang] ?? c.hint.fr, word: c.word, cry: () => albumCry(c.id) }));
  if (page === 'places') return PLACES.map((p) => ({ id: `p:${p.id}`, emoji: p.emoji, label: capFirst(PLACE_WORDS[p.id][lang] ?? PLACE_WORDS[p.id].fr), say: capFirst(p.name[lang] ?? p.name.fr), hint: PLACE_HINTS[p.id][lang] ?? PLACE_HINTS[p.id].fr, word: PLACE_WORDS[p.id], cry: () => sfxPop() }));
  if (page === 'bosses') return BOSSES.map((b) => ({ id: `b:${b.id}`, emoji: b.emoji, label: capFirst(b.name[lang] ?? b.name.fr), say: capFirst(b.name[lang] ?? b.name.fr), hint: BOSS_HINTS[b.id][lang] ?? BOSS_HINTS[b.id].fr, word: null, cry: () => sfxRoar() }));
  if (page === 'objects') return objectCards().map((c) => ({ id: `o:${c.id}`, emoji: c.emoji, label: itemName(c), say: itemName(c), hint: c.parts.map((m) => MATERIAL_EMOJI[m] ?? '').join(' + '), word: null, cry: () => sfxCraft() }));
  if (page === 'mimots') return MIMOTS.map((m, i) => ({ id: `m:${m.id}`, emoji: '🐣', label: `Mimot ${i + 1}`, say: `Mimot ${i + 1} !`, hint: lang === 'en' ? 'A Mimot is hiding somewhere…' : 'Un Mimot se cache quelque part…', word: null, cry: () => { playTone(880, 0.08, 'triangle', 0.1); playTone(1175, 0.12, 'triangle', 0.1, 0.08); } }));
  if (page === 'feathers') return COCOTTE.filter((r) => r.day <= latestDay()).map((r) => ({ id: `f:${r.day}`, emoji: '🪶', label: x.feather(r.day), say: x.feather(r.day), hint: r.hint[lang] ?? r.hint.fr, word: null, cry: () => ANIMAL_CRIES.chicken() }));
  if (page === 'disco') return DISCOVERY.map((d) => ({ id: `d:${d.id}`, emoji: d.emoji, label: capFirst(d.word[lang] ?? d.word.fr), say: capFirst(d.name[lang] ?? d.name.fr), hint: d.hint[lang] ?? d.hint.fr, word: d.word, cry: () => sfxPop() }));
  return [];
}
const albumCard = (id) => albumCards(albumPageOf(id)).find((c) => c.id === id);
function albumPageOf(id) { return { a: 'animals', p: 'places', b: 'bosses', o: 'objects', m: 'mimots', f: 'feathers', d: 'disco' }[id[0]]; }
function cardState(a, id) {
  if (id.startsWith('f:')) return (progress.feathers ?? []).includes(Number(id.slice(2))) ? 'stuck' : 'unknown';
  if (a.gold.includes(id)) return 'goldReady';
  if (a.stuck[id] === 2) return 'gold';
  if (a.stuck[id]) return 'stuck';
  if (a.ready.includes(id)) return 'ready';
  return 'unknown';
}
function albumCry(id) {
  if (id === 'dog') return sfxBark();
  const cry = ANIMAL_CRIES[CARD_CRY[id] ?? id];
  if (cry) return cry();
  if (id === 'dolphin') return [0, 0.12, 0.24].forEach((d) => playTone(1600, 0.08, 'sine', 0.07, d, 2200));
  if (id === 'squid') return playTone(300, 0.25, 'sine', 0.1, 0, 120);
  playTone(1200, 0.1, 'triangle', 0.08);
}
function sfxLick() { playNoise({ type: 'bandpass', freq: 900, q: 1.5, volume: 0.12, duration: 0.35 }); playTone(300, 0.3, 'sine', 0.05, 0, 700); playTone(660, 0.07, 'triangle', 0.12, 0.45); playTone(990, 0.12, 'triangle', 0.12, 0.5); }
function sfxPage() { for (let i = 0; i < 5; i++) playNoise({ type: 'highpass', freq: 2400, q: 0.6, volume: 0.06, duration: 0.12, delay: i * 0.45 }); }
const albumPartTwo = () => releasePart(4) === 2;
const albumPages = () => [...PAGES1, ...PAGES2];
const albumCount = (a) => Object.keys(a.stuck).length + (progress.feathers ?? []).length;
// Big news (goal reached, outfit won) jumps the queue; a "go and stick it" message is dropped once the sticker is stuck.
function queueAlbumMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, card = null) { const m = { text, say, sfx, card }; if (sfx === 'victory') albumMsgs.unshift(m); else albumMsgs.push(m); }
// Something new met: its sticker is ready to stick (announced, but not too often).
function albumMeet(id, quiet = false) {
  const a = albumState();
  if (!a || a.stuck[id] || a.ready.includes(id)) return;
  a.ready.push(id);
  saveGame();
  if (quiet) return;
  const c = albumCard(id);
  if (id.startsWith('d:')) { const d = DISCOVERY.find((k) => `d:${k.id}` === id); queueAlbumMsg(atx().discoNear(c.emoji), atx().discoNearSay(d.name[lang] ?? d.name.fr), 'pop', id); return; }
  if (performance.now() - albumMeetSaidAt < 20000) return;
  albumMeetSaidAt = performance.now();
  queueAlbumMsg(atx().newCard(c.emoji), atx().newCardSay, 'pop', id);
}
function albumGold(id) {
  const a = albumState();
  if (!a || a.stuck[id] === 2 || a.gold.includes(id)) return;
  a.gold.push(id);
  saveGame();
  queueAlbumMsg(atx().goldFound(albumCard(id).emoji), atx().goldFoundSay, 'craft');
}
function discoPos(d) {
  if (typeof d.at === 'object') return d.at;
  if (d.at === 'golem') return scene3D.golem?.mesh.position;
  if (d.at === 'mage') return scene3D.interactables.find((i) => i.kind === 'npc' && i.npcId === 'mage')?.worldPos;
  const p = scene3D.player.position;
  return (scene3D.fauna?.list ?? []).filter((f) => f.kind === d.at).sort((u, v) => u.mesh.position.distanceTo(p) - v.mesh.position.distanceTo(p))[0]?.mesh.position;
}
function setupAlbum() {
  const st = scene3D?.albumStand;
  if (st) scene3D.setSpotMaterial(st.obj, 'talk', atx().standLabel);
}
function albumStandInteract() {
  const st = scene3D?.albumStand;
  st?.flip(5); sfxPage();
  setTimeout(() => { if (game && $('#spell-modal').hidden) openCollect(); }, 700);
}
function openCollect(page = null, fresh = null) {
  const a = albumState();
  if (!a) return;
  const first = !a.opened;
  if (page) albumPage = page;
  else if (first) albumPage = 'animals';
  if (!albumPartTwo() && PAGES2.includes(albumPage)) albumPage = 'animals';
  renderCollect({ reveal: first, fresh });
  $('#collect-modal').hidden = false;
  if (first) {
    // The wow moment: pages flip, fanfare, confetti, and every sticker pops in with a little sound.
    a.opened = true;
    scene3D?.albumStand?.flip(4);
    sfxVictory(); launchConfetti();
    const n = albumCount(a), k = a.ready.length;
    const cards = document.querySelectorAll('#collect-grid .collect-item');
    cards.forEach((c, i) => { if (i < 14) setTimeout(() => playTone(600 + i * 40, 0.06, 'triangle', 0.06), 250 + i * 70); });
    speak(atx().welcome(n, k), 0.95);
    saveGame();
  } else if (!fresh) {
    const cs = albumCards(albumPage), have = cs.filter((c) => ['stuck', 'gold'].includes(cardState(a, c.id))).length;
    speak(atx().pageSay(atx().pageNames[albumPage], have, cs.length), 0.95);
  }
}
function closeCollect() { $('#collect-modal').hidden = true; stopSpeaking(); }
function renderCollect({ reveal = false, fresh = null } = {}) {
  const a = albumState(), x = atx(), two = albumPartTwo();
  $('#collect-title').textContent = `📖 ${x.title}`;
  $('#collect-lede').textContent = x.lede(albumCount(a), Object.values(a.stuck).filter((v) => v === 2).length);
  $('#collect-words').textContent = x.words;
  $('#collect-close').textContent = x.close;
  const tabs = albumPages().map((pg) => {
    const locked = PAGES2.includes(pg) && !two;
    const cs = albumCards(pg), have = cs.filter((c) => ['stuck', 'gold'].includes(cardState(a, c.id))).length;
    const waiting = cs.some((c) => ['ready', 'goldReady'].includes(cardState(a, c.id)));
    const b = el('button', `collect-tab${pg === albumPage ? ' is-on' : ''}${locked ? ' is-locked' : ''}${waiting ? ' has-new' : ''}`, `${locked ? '🔒 ' : ''}${x.tabs[pg]}${locked ? '' : ` ${have}/${cs.length}`}`);
    b.type = 'button'; b.dataset.page = pg;
    b.addEventListener('click', () => {
      if (locked) { toast(x.locked, 3000); speak(x.lockedSay, 0.95); return; }
      albumPage = pg; renderCollect();
      const cs2 = albumCards(pg), h2 = cs2.filter((c) => ['stuck', 'gold'].includes(cardState(a, c.id))).length;
      speak(x.pageSay(x.pageNames[pg], h2, cs2.length), 0.95);
    });
    return b;
  });
  $('#collect-tabs').replaceChildren(...tabs);
  const items = albumCards(albumPage).map((c, i) => {
    const s = cardState(a, c.id);
    const shown = s === 'stuck' || s === 'gold' || (s === 'goldReady' && a.stuck[c.id]);
    const b = el('button', `collect-item is-${s}${shown ? ' is-shown' : ''}${reveal ? ' is-reveal' : ''}${fresh === c.id ? ' is-new' : ''}`);
    b.type = 'button'; b.dataset.id = c.id;
    b.style.setProperty('--i', i);
    const tag = s === 'ready' ? x.toStick : s === 'goldReady' ? x.goldToStick : shown ? c.label : x.unknown;
    b.append(el('span', 'collect-emoji', c.emoji), el('span', 'collect-label', tag));
    b.addEventListener('click', () => albumCardClick(c, b));
    return b;
  });
  // Cocotte hides on today's page: a sticker that winks.
  const hen = henRow();
  if (hen?.album === albumPage && !henFound()) {
    const b = el('button', `collect-item is-hen${reveal ? ' is-reveal' : ''}`);
    b.type = 'button'; b.dataset.id = 'hen';
    b.style.setProperty('--i', items.length);
    b.append(el('span', 'collect-emoji', '🐔'), el('span', 'hen-wink', x.henWink), el('span', 'collect-label', x.henCard));
    b.addEventListener('click', () => albumHenFound(b));
    items.splice(Math.min(items.length, 9), 0, b);
  }
  $('#collect-grid').replaceChildren(...items);
}
function albumCardClick(c, btn) {
  const a = albumState(), s = cardState(a, c.id), x = atx();
  btn.classList.remove('is-bounce'); void btn.offsetWidth; btn.classList.add('is-bounce');
  if (s === 'ready' || s === 'goldReady') {
    const gold = s === 'goldReady';
    closeCollect();
    spellContext = { type: 'album', cardId: c.id, gold, word: albumWord(c.word ?? { fr: c.label.toLowerCase(), en: c.label.toLowerCase() }), tries: 0 };
    openSpellModal(`${c.emoji} ${gold ? x.goldTitle : x.stickTitle}`, gold ? x.goldInstr : x.stickInstr(c.emoji), c.emoji);
    return;
  }
  if (s === 'stuck' || s === 'gold') { c.cry(); speak(c.say, 1); return; }
  toast(`❓ ${c.hint}`, 3500); speak(c.hint, 0.95);
}
// Spelled: slurp (the hero licks the sticker!), pop, stuck. Back to the album, the new sticker pops in.
function albumStick(id) {
  const a = albumState(), x = atx(), c = albumCard(id);
  const gold = a.gold.includes(id);
  const isNew = !a.stuck[id];
  a.stuck[id] = gold ? 2 : 1;
  a.ready = a.ready.filter((k) => k !== id);
  a.gold = a.gold.filter((k) => k !== id);
  if (isNew) a.newStuck += 1;
  let extra = null;
  if (!a.goal1 && a.newStuck >= ALBUM_GOAL1) {
    a.goal1 = true;
    progress.stars += 10; game.starsEarned += 10;
    extra = () => queueAlbumMsg(x.goal1, undefined, 'victory');
  }
  if (!a.disco && DISCOVERY.every((d) => a.stuck[`d:${d.id}`])) {
    a.disco = true;
    const cos = COSTUMES.find((k) => k.id === 'explorer' && !costumeState().owned.includes(k.id)) ?? COSTUMES.filter((k) => k.id !== 'hero' && !costumeState().owned.includes(k.id)).sort((u, v) => u.price - v.price)[0];
    if (cos) { unlockCostume(cos.id); a.costume = cos.id; extra = () => queueAlbumMsg(`🎉 ${x.discoDone(`${cos.emoji} ${cos.name[lang]}`)}`.replace('🎉 🎉', '🎉'), x.discoDoneSay(cos.name[lang]), 'victory'); }
    else { game.materials.diamond = (game.materials.diamond ?? 0) + 3; extra = () => queueAlbumMsg(x.discoDiamonds, undefined, 'victory'); }
  }
  saveGame(); saveProgress();
  const w = c.label;
  return {
    text: gold ? x.goldStuck(c.emoji, w) : x.stuck(c.emoji, w), say: gold ? x.goldStuckSay(w) : x.stuckSay(w),
    after: () => {
      sfxLick();
      openCollect(albumPageOf(id), id);
      setTimeout(() => c.cry(), 600);
      if (gold) launchConfetti();
      extra?.();
    },
  };
}
function albumHenFound(btn) {
  const r = henRow();
  if (!r || henFound()) return;
  btn.classList.add('is-flyaway');
  henReward(r.day);
  setTimeout(() => { if (!$('#collect-modal').hidden) renderCollect(); }, 1600);
}
// For the tests: find today's Cocotte, wherever she hides.
function findCocotte() {
  const r = henRow();
  if (!r || henFound()) return 'none';
  if (r.album) {
    openCollect(r.album);
    const b = document.querySelector('#collect-grid .is-hen');
    if (!b) return 'missing';
    b.click();
    closeCollect();
    return 'ok';
  }
  if (r.world) {
    // In a loaded world (J25: the Fire World): she can be touched from the raft.
    const w = scene3D.worlds?.current, h = w?.id === r.world ? w.henObj : null;
    if (!h) return 'missing';
    if (!h.active) return 'inactive';
    scene3D.onInteractObject(h);
    return 'ok';
  }
  const o = scene3D.cocotte?.obj;
  if (!o) return 'missing';
  if (!o.active) return 'inactive';
  scene3D.teleport(o.worldPos.x + 0.9, o.worldPos.z + 0.9, 0, r.cloud ? o.worldPos.y : undefined);
  scene3D.onInteractObject(o);
  return 'ok';
}
function onAlbumPartTwo() {
  const a = game?.album;
  if (!a || a.disco || albumP2Said) return;
  albumP2Said = true;
  queueAlbumMsg(atx().partTwo, undefined, 'pop');
}
const collectOpen = () => !$('#collect-modal').hidden;
function tickAlbum() {
  if (!game || !scene3D?.albumStand || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J4');
  const a = albumState();
  // Bosses beaten, objects crafted and Mimots tamed stick by themselves (they were won with words).
  for (const id of game.bosses ?? []) a.stuck[`b:${id}`] ??= 1;
  for (const id of game.crafted ?? []) if (objectCards().some((c) => c.id === id)) a.stuck[`o:${id}`] ??= 1;
  for (const id of game.story?.mimots ?? []) a.stuck[`m:${id}`] ??= 1;
  for (const id of game.places ?? []) albumMeet(`p:${id}`);
  if (game.pet?.tamed) albumMeet('a:dog');
  if (Object.values(game.horses ?? {}).some((h) => h.tamed)) albumMeet('a:horse');
  // Animals met on the way (and, now and then, a golden sticker).
  const p = scene3D.player.position, now = performance.now();
  for (const an of scene3D.fauna?.list ?? []) {
    if (!an.mesh.visible) continue;
    const id = KIND_TO_CARD[an.kind];
    if (!id) continue;
    const d = Math.hypot(an.mesh.position.x - p.x, an.mesh.position.z - p.z);
    if (d < 7) albumMeet(`a:${id}`);
    if (d < 4.5 && (an.goldT ?? 0) < now) { an.goldT = now + 60000; if (Math.random() < (window.__se?.albumGold ?? GOLD_CHANCE)) albumGold(`a:${id}`); }
  }
  if (albumPartTwo()) {
    onAlbumPartTwo();
    for (const d of DISCOVERY) { const q = discoPos(d); if (q && Math.hypot(q.x - p.x, q.z - p.z) < 4.5) albumMeet(`d:${d.id}`); }
  }
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#travel-modal').hidden || collectOpen() || knocking || bossFight;
  while (albumMsgs[0]?.card && a.stuck[albumMsgs[0].card]) albumMsgs.shift();
  if (albumMsgs.length && !busy && now - Math.max(defiMsgAt, albumMsgAt) > 3800) {
    albumMsgAt = now; defiMsgAt = now;
    const m = albumMsgs.shift();
    toast(m.text, 4500);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'craft') sfxCraft(); else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the album's two parts and counts, written and read.
function albumLines() {
  const a = game?.album, x = atx(), dx = dtx();
  if (!game || !scene3D?.albumStand) return [];
  if (!a?.opened) return [`📖 ${x.noAlbumYet}`];
  const two = albumPartTwo();
  const p1 = a.goal1 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : a.disco ? dx.partDone : `: ${dx.partOpen}`;
  const disco = two ? DISCOVERY.filter((d) => a.stuck[`d:${d.id}`]).length : null;
  const lines = [`📖 ${x.name} — ${dx.part(p1, p2)}`, x.journalCount(albumCount(a), Object.values(a.stuck).filter((v) => v === 2).length, disco)];
  if (!a.goal1) lines.push(x.journalGoal(a.newStuck));
  return lines;
}
function albumSpeech() {
  const l = albumLines(), dx = dtx();
  if (!l.length) return '';
  if (!game.album?.opened) return l[0].replace(/^\S+ /, '');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${l.slice(1).join('. ').replace(/·/g, '.').replace('/', ' sur ')}.`;
}

/* ===== WORD POWERS (J5) ===== */
// The power stone wakes up (wow: sparkles fly up to the five clouds) and gives a power for a hard
// word: super jump in session 1 (and speed as a bonus), giant then glide in session 2. A hard word
// spelled right the first time anywhere also gives a power. Session 1: land on each of the five
// clouds and spell its word (a star, the power recharged); all five = a little cloud that follows
// the hero. Session 2 (part 2 of J5): as a giant, make 5 animals bounce; then glide from the highest
// cloud through the five rings (a word on landing keeps them): the Cloud Hero cape.
const ptx = () => PTX[lang] ?? PTX.fr;
function powersState() { return game ? (game.powers ??= { awake: false, clouds: [], rings: [], animals: 0, bounced: [], petCloud: false, cape: false, uses: 0 }) : null; }
const powersPartTwo = () => releasePart(5) === 2;
const powersDone1 = (w = game?.powers) => (w?.clouds?.length ?? 0) >= CLOUDS.length;
const powersDone2 = (w = game?.powers) => !!w?.cape && (w?.animals ?? 0) >= ANIMALS_GOAL;
let powerMsgs = [], powersP2Said = false, powerLastCloud = -1, powerLastSec = -1, powerRingsPending = [], powerAnimalSaidAt = 0;
function queuePowerMsg(text, say = text.replace(/^\S+ /, ''), sfx = null) { powerMsgs.push({ text, say, sfx }); }
function sfxPowerUp() { playTone(330, 0.12, 'triangle', 0.1, 0, 660); playTone(495, 0.12, 'triangle', 0.1, 0.1, 990); playTone(660, 0.25, 'triangle', 0.1, 0.2, 1320); }
function sfxBoing() { playTone(180, 0.35, 'sine', 0.14, 0, 520); playTone(260, 0.2, 'triangle', 0.05, 0.05, 700); }
function sfxPouf() { playNoise({ type: 'lowpass', freq: 500, q: 0.8, volume: 0.2, duration: 0.3 }); playTone(120, 0.25, 'sine', 0.1, 0, 60); }
function sfxStomp() { playNoise({ type: 'lowpass', freq: 160, q: 1.5, volume: 0.25, duration: 0.25 }); playTone(60, 0.3, 'sine', 0.16, 0, 40); }
function sfxRing() { playTone(880, 0.1, 'triangle', 0.12); playTone(1175, 0.1, 'triangle', 0.12, 0.08); playTone(1568, 0.18, 'triangle', 0.12, 0.16); }
function powerName(kind) { return ptx().names[kind] ?? kind; }
// A hard word: above the child's age level, or a word that was tricky before.
function isHardWord(w, wasDifficult) {
  if (!w) return false;
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr, a = AGE_START[lang]?.[progress.age ?? 6] ?? 0;
  return ladder.indexOf(w.level) > a || !!wasDifficult;
}
function floatAbove(text, color = '#ffe08a', dy = 2.2) {
  const p = scene3D?.player.position;
  if (!p) return;
  const s = scene3D.worldToScreen(p.clone().setY(p.y + dy * scene3D.player.scale.y));
  if (s) showFloatingText(s.x, s.y, text, color);
}
function applyPowersLook() {
  const pw = scene3D?.powers, w = game?.powers;
  if (!pw) return;
  pw.setState({ awake: !!w?.awake, cloudsGot: w?.clouds ?? [], ringsOn: powersPartTwo() && !!w?.awake, ringsGot: w?.rings ?? [], petCloud: !!w?.petCloud });
  const want = ptx().label;
  if (pw.obj.labelText !== want) { pw.obj.labelText = want; scene3D.setSpotMaterial(pw.obj, 'talk', want); }
}
// The power the stone gives now.
function stonePower() {
  const w = powersState();
  if (forceReady() && palsNight()) return 'force'; // (J18: at night, the super force)
  if (!powersPartTwo()) return 'jump';
  if (w.animals < ANIMALS_GOAL) return 'giant';
  if (w.rings.length < RINGS.length) return 'glide';
  const kinds = ['jump', 'giant', 'glide', 'speed', ...(chronoFlyOpen() ? ['fly'] : [])]; // (J9: flying)
  return kinds[w.uses % kinds.length];
}
function setupPowers() {
  const pw = scene3D?.powers;
  if (!pw || pw.wired) return;
  pw.wired = true;
  pw.onCloudPop = (i) => { playTone(520 + i * 130, 0.12, 'triangle', 0.12); playTone(780 + i * 190, 0.16, 'triangle', 0.08, 0.06); };
  pw.onStomp = (hit) => {
    sfxStomp();
    floatAbove(ptx().stomp, '#ffd6a0', 2.6);
    if (!hit.length) return;
    const w = powersState(), list = scene3D.fauna.list;
    for (const a of hit.slice(0, 2)) ANIMAL_CRIES[a.kind]?.();
    let fresh = 0;
    for (const a of hit) { const id = list.indexOf(a); if (!w.bounced.includes(id)) { w.bounced.push(id); fresh++; } }
    if (!fresh || w.animals >= ANIMALS_GOAL) return;
    w.animals = Math.min(ANIMALS_GOAL, w.bounced.length);
    if (w.animals >= ANIMALS_GOAL) { queuePowerMsg(ptx().animalsDone, undefined, 'victory'); progress.stars += 5; game.starsEarned += 5; updateGameUI(); }
    else if (performance.now() - powerAnimalSaidAt > 2500) { powerAnimalSaidAt = performance.now(); toast(ptx().animal(w.animals), 2500); speak(ptx().animal(w.animals).replace(/^\S+ /, ''), 1); }
    saveGame();
  };
  pw.onRing = (i) => {
    sfxRing();
    if (!powerRingsPending.includes(i) && !game.powers?.rings.includes(i)) powerRingsPending.push(i);
    const n = new Set([...(game.powers?.rings ?? []), ...powerRingsPending]).size;
    floatAbove(ptx().ring(n).replace(/^\S+ /, '⭕ '), '#ffe08a');
    speak(ptx().ring(n).replace(/^\S+ /, ''), 1.05);
  };
  scene3D.onBigLanding = () => { pw.squash = 1; pw.poufs = (pw.poufs ?? 0) + 1; sfxPouf(); floatAbove(ptx().pouf, '#ffffff', 1.8); scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 0.2), '#e8e8e8', 14); };
}
function givePower(kind, word, { bonus = false } = {}) {
  const pw = scene3D?.powers;
  if (!pw) return '';
  const w = powersState();
  w.uses++;
  pw.give(kind, word?.word ?? '', kind === 'glide' ? GLIDE_TIME : POWER_TIME);
  powerLastSec = -1;
  sfxPowerUp();
  defiEvent('power');
  const x = ptx(), dog = game.pet?.tamed;
  const text = bonus ? x.hardBonus(powerName(kind)) : x.got[kind];
  const say = `${bonus ? x.hardBonus(powerName(kind)).replace(/^\S+ /, '') + ' ' : ''}${x.gotSay[kind]}${dog && kind === 'giant' ? ` ${x.dogToo}` : ''}`;
  updatePowerHud();
  saveGame();
  return { text: `${text}${dog && kind === 'giant' ? ` ${x.dogToo}` : ''}`, say };
}
function powerStoneInteract() {
  const w = powersState(), x = ptx(), pw = scene3D.powers;
  setupPowers();
  if (!w.awake) {
    // Wow: the stone wakes up, sparkles fly to the five clouds, the stars appear.
    w.awake = true;
    pw.wake();
    applyPowersLook();
    setTimeout(() => { sfxVictory(); launchConfetti(); }, 2600);
    toast(`⚡ ${x.wake}`, 6000);
    speak(x.wake, 0.95);
    saveGame();
    setTimeout(() => { if ($('#spell-modal').hidden && !spellContext) openStoneWord(); }, 5500);
    return;
  }
  openStoneWord();
}
function openStoneWord() {
  const kind = stonePower();
  const lvl = (progress.age ?? 6) <= 5 ? levelAt(0) : levelAt(1);
  spellContext = { type: 'powers', mode: 'stone', power: kind, word: pickWord(lvl, { programme: false }), tries: 0 };
  openSpellModal(`⚡ ${ptx().stone}`, ptx().stoneInstr(powerName(kind)), POWER_KINDS[kind].emoji);
}
function openPowerWord(mode, extra = {}) {
  const x = ptx();
  spellContext = { type: 'powers', mode, word: pickWord(levelAt(0)), tries: 0, ...extra };
  openSpellModal(mode === 'cloud' ? `☁️ ${x.name}` : `⭕ ${x.name}`, mode === 'cloud' ? x.cloudInstr : x.landInstr(extra.rings[0] + 1), mode === 'cloud' ? '☁️' : '⭕');
}
// After a word of the powers: the result shown in the spelling window.
function powersSpelled(ctx, copied) {
  const w = powersState(), x = ptx(), pw = scene3D.powers;
  if (ctx.mode === 'stone') return givePower(ctx.power, ctx.word);
  if (ctx.mode === 'cloud') {
    const k = ctx.cloud;
    if (!w.clouds.includes(k)) w.clouds.push(k);
    progress.stars += 2; game.starsEarned += 2;
    pw.refill();
    const c = CLOUDS[k];
    for (const col of ['#ffd34a', '#ffffff']) scene3D.particleBurst({ x: c.x, y: c.h + 0.8, z: c.z }, col, 22);
    sfxStar();
    applyPowersLook();
    let after = null;
    if (powersDone1(w) && !w.petCloud) {
      w.petCloud = true;
      progress.stars += 10; game.starsEarned += 10;
      after = () => { applyPowersLook(); queuePowerMsg(x.cloudsDone, x.cloudsDoneSay, 'victory'); if (powersPartTwo()) onPowersPartTwo(true); };
    }
    saveGame(); updateGameUI();
    return { text: x.cloudStar(k + 1), say: x.cloudStarSay(k + 1), after };
  }
  // A landing after the rings: one word per ring passed keeps it.
  const got = [...new Set([...w.rings, ...(ctx.rings ?? [])])];
  w.rings = got;
  progress.stars += 2; game.starsEarned += 2;
  applyPowersLook();
  const queue = (ctx.queue ?? []).filter((i) => !got.includes(i));
  let after = queue.length ? () => openPowerWord('land', { rings: [queue[0]], queue: queue.slice(1) }) : null, text = x.ringsKept(got.length), say = text.replace(/^\S+ /, '');
  if (got.length >= RINGS.length && !w.cape) {
    w.cape = true;
    unlockCostume('cloudhero');
    costumeState().current = 'cloudhero'; applyCostume(); saveProgress();
    text = x.ringsDone; say = x.ringsDoneSay;
    after = () => { sfxVictory(); launchConfetti(); };
  }
  saveGame(); updateGameUI();
  return { text, say, after };
}
// A hard word right the first time (anywhere): a power as a bonus.
function powersHardWord(word, wasDifficult, type) {
  const w = game?.powers, force = forceReady() && palsNight(); // (J18: at night, a hard word gives the super force)
  if ((!w?.awake && !force) || !scene3D?.powers || type === 'powers' || bossFight || scene3D.powers.power) return;
  if (!isHardWord(word, wasDifficult)) return;
  if (force) { const r = givePower('force', word, { bonus: true }); if (r) setTimeout(() => queuePowerMsg(r.text, r.say, 'pop'), 400); return; }
  const kinds = powersPartTwo() ? ['speed', 'jump', 'giant', 'glide', ...(chronoFlyOpen() ? ['fly'] : [])] : ['speed', 'jump'];
  const kind = kinds[(w.uses + 1) % kinds.length];
  const r = givePower(kind, word, { bonus: true });
  if (r) setTimeout(() => queuePowerMsg(r.text, r.say, 'pop'), 400);
}
function onPowersPartTwo(force = false) {
  const w = game?.powers;
  if (!w?.awake || powersP2Said || (powersDone2(w) && !force)) return;
  powersP2Said = true;
  applyPowersLook();
  queuePowerMsg(ptx().partTwo, undefined, 'pop');
}
function updatePowerHud() {
  const hud = $('#power-hud'), pw = scene3D?.powers?.power;
  if (!hud) return;
  hud.hidden = !pw || document.body.dataset.screen !== 'game';
  if (!pw) return;
  const label = `${POWER_KINDS[pw.kind].emoji} ${Math.max(0, Math.ceil(pw.left))} s`;
  if (hud.textContent !== label) hud.textContent = label;
  hud.classList.toggle('is-low', pw.left < 5);
}
function tickPowers(dt) {
  if (!game || !scene3D?.powers || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J5');
  setupPowers();
  const pw = scene3D.powers, w = powersState(), x = ptx();
  applyPowersLook();
  if (powersPartTwo()) onPowersPartTwo();
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
  // The power's clock (paused while a word is spelled); the glide waits for the landing.
  const cur = pw.power;
  if (cur && !busy) {
    cur.left -= dt;
    const sec = Math.ceil(cur.left);
    if (sec <= 3 && sec > 0 && sec !== powerLastSec) { powerLastSec = sec; playTone(660, 0.06, 'square', 0.05); }
    if (cur.left <= 0 && cur.kind === 'fly' && !scene3D.onGround) { cur.kind = 'glide'; scene3D.power = 'glide'; } // (flying ends: glide down)
    else if (cur.left <= 0 && (cur.kind !== 'glide' || scene3D.onGround)) { pw.stop(); queuePowerMsg(x.over(powerName(cur.kind))); }
  }
  updatePowerHud();
  // Landing on a cloud: boing! A new cloud asks for its word.
  const k = pw.onCloud();
  if (k >= 0 && k !== powerLastCloud) { sfxBoing(); pw.squash = 0.8; floatAbove(x.boing, '#ffffff', 1.9); }
  powerLastCloud = k;
  if (k >= 0 && w.awake && !w.clouds.includes(k) && !busy && !spellContext) openPowerWord('cloud', { cloud: k });
  // Back on the ground after flying through rings: a word keeps them.
  if (scene3D.onGround && k < 0 && !busy && !spellContext && powerRingsPending.length) {
    const rings = powerRingsPending; powerRingsPending = [];
    pw.ringsThisFlight.clear();
    openPowerWord('land', { rings: [rings[0]], queue: rings.slice(1) });
  } else if (scene3D.onGround) pw.ringsThisFlight.clear();
  if (powerMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = powerMsgs.shift();
    toast(m.text, 4500);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'craft') sfxCraft(); else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts of the powers and the counts, written and read.
function powersLines() {
  const w = game?.powers, x = ptx(), dx = dtx();
  if (!game || !scene3D?.powers || !w?.awake) return scene3D?.powers && game ? [`⚡ ${x.name} : ${x.notYet}`] : [];
  const two = powersPartTwo();
  const p1 = powersDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : powersDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  return [`⚡ ${x.name} — ${dx.part(p1, p2)}`, x.lines(w.clouds.length, w.rings.length, w.animals)];
}
function powersSpeech() {
  const l = powersLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${l[1].replace(/·/g, '.').replace(/(\d)\/(\d)/g, '$1 sur $2')}.`;
}


/* ===== JUMPY ANIMALS, STREAK RECORDS, THE SURPRISE CHEST (v1.24.3) ===== */
const FUN_TXT = {
  fr: { record: (n) => `🏆 Nouveau record : ${n} mots d’affilée !`, recordSay: (n) => `Nouveau record ! ${n} mots d’affilée !`, today: (b, r) => `🔥 Meilleure série aujourd’hui : ${b}${r ? ` · record : ${r}` : ''}` },
  en: { record: (n) => `🏆 New record: ${n} words in a row!`, recordSay: (n) => `New record! ${n} words in a row!`, today: (b, r) => `🔥 Best run today: ${b}${r ? ` · record: ${r}` : ''}` },
};
const funTxt = () => FUN_TXT[lang] ?? FUN_TXT.fr;
// Jump next to an animal: it jumps too, with its cry (and a "!" above its head).
let jumpScareAt = 0;
function jumpSurprise() {
  const s = scene3D, p = s?.player.position;
  if (!p || !s.fauna || performance.now() - jumpScareAt < 1200) return;
  const near = s.fauna.list.filter((a) => !a.def.swim && a.mesh.visible && !(a.bounceT > 0) && Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) < 4.5);
  if (!near.length) return;
  jumpScareAt = performance.now();
  near.forEach((a) => { a.bounceT = 0.7; });
  ANIMAL_CRIES[near[0].kind]?.();
  if (window.__se) window.__se.jumpScares = (window.__se.jumpScares ?? 0) + 1;
  const sp = s.worldToScreen(near[0].mesh.position.clone().setY(near[0].mesh.position.y + 1.4));
  if (sp) showFloatingText(sp.x, sp.y, '❗', '#ffffff');
}
// The best run of words right first time, today and ever: a new record is celebrated.
function streakRecord(n) {
  const d = today();
  if (progress.dayStreak?.date !== d) progress.dayStreak = { date: d, best: 0 };
  if (n > progress.dayStreak.best) progress.dayStreak.best = n;
  const old = progress.recordStreak ?? progress.bestStreak ?? 0;
  if (n >= 5 && n === old + 1) { progress.recordStreak = n; return true; }
  if (n > old) progress.recordStreak = n;
  return false;
}
function funLines() {
  const ds = progress.dayStreak;
  if (!ds || ds.date !== today() || !ds.best) return [];
  return [funTxt().today(ds.best, progress.recordStreak ?? progress.bestStreak ?? 0)];
}
// The surprise chest: one every few minutes of play, near the hero.
let surpriseT = 0;
function tickSurprise(dt) {
  if (!game || !scene3D?.surprise || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game' || !game.story?.intro) return;
  const sc = scene3D.surprise;
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight || scene3D.activeHouse;
  if (sc.out || sc.mesh.visible || busy) return;
  surpriseT += dt;
  if (surpriseT < (window.__se?.surpriseEvery ?? (isTestRun ? 1e9 : SURPRISE_EVERY))) return;
  const at = sc.spawn();
  if (!at) return;
  surpriseT = 0;
  const msg = (STX[lang] ?? STX.fr).appear;
  [784, 988, 1175, 1568].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.07, i * 0.09));
  toast(`🎁 ${msg}`, 5000); speak(msg, 0.95);
  newsTarget = { show: { x: at.x, z: at.z }, until: performance.now() + 3 * 60 * 1000 };
  updateMapPins();
  if (!sc.labelled) { sc.labelled = true; scene3D.setSpotMaterial(sc.obj, 'talk', (STX[lang] ?? STX.fr).label); }
}
function surpriseInteract() {
  const x = STX[lang] ?? STX.fr;
  if (!scene3D.surprise.out) return;
  spellContext = { type: 'surprise', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`🎁 ${x.title}`, x.instr, '🎁');
}
function surpriseOpened() {
  const x = STX[lang] ?? STX.fr, r = rollSurprise(window.__se?.surpriseRoll);
  scene3D.surprise.open();
  newsTarget = null; updateMapPins();
  progress.stars += r.stars; game.starsEarned += r.stars;
  for (const [m, n] of Object.entries(r.materials ?? {})) game.materials[m] = (game.materials[m] ?? 0) + n;
  defiEvent('chest');
  saveGame(); updateGameUI(); renderCraftMenu();
  const text = r.kind === 'mega' ? x.mega : r.kind === 'diamond' ? x.diamond : r.kind === 'crystal' ? x.crystal : x.stars(r.stars);
  return { text: `🎁 ${text}`, say: text, after: () => { sfxVictory(); if (r.kind === 'mega') launchConfetti(); }, emoji: r.kind === 'diamond' ? '💎' : r.kind === 'crystal' ? '🔮' : null };
}

/* ===== THE LITTLE COPPER GOLEM AND THE SECRET BUTTONS (J6) ===== */
// Session 1: the recipe at the anvil (FER, PIERRE, FEU) builds Boulon, who follows the hero for
// 3 minutes (a word winds his key every minute); two secret buttons in the village, each opening a
// secret chest with a word (the second one, bigger, has two locks and a golden key for Boulon).
// Session 2 (part 2 of J6): Boulon has gone green (spell BRILLE), then three buttons in three places;
// the last chest gives the Copper Knight outfit and Boulon stays for good.
const ctx6 = () => CTX[lang] ?? CTX.fr;
function copperState() { return game ? (game.copper ??= { made: false, step: 0, left: 0, nextWind: 0, windT: 0, flat: false, asleep: false, pressed: [], opened: [], chestAt: -1, locks: 0, green: false, shiny: false, goldKey: false, forever: false, costume: false, bongs: 0, trips: 0, fakes: 0 }) : null; }
const copperPartTwo = () => releasePart(6) === 2;
const copperDone1 = (c = game?.copper) => spotsOfPart(1).every((sp) => c?.opened?.includes(sp.id));
const copperDone2 = (c = game?.copper) => !!c?.costume;
// Part 2's buttons appear once part 2 is open and part 1 is done.
const copperPart = (c = game?.copper) => (copperPartTwo() && copperDone1(c) ? 2 : 1);
let copperMsgs = [], copperGame = null, copperP2Said = false, copperBeepAt = 0, copperGagAt = -1e9, copperTripAt = -1e9;
function queueCopperMsg(text, say = text.replace(/^\S+ /, ''), sfx = null) { copperMsgs.push({ text, say, sfx }); }
function sfxClang() { playTone(1250, 0.25, 'square', 0.06); playTone(1880, 0.35, 'triangle', 0.07, 0.01); playNoise({ type: 'highpass', freq: 3000, q: 0.6, volume: 0.08, duration: 0.12 }); }
function sfxBong() { playTone(196, 0.5, 'sine', 0.16, 0, 150); playTone(392, 0.3, 'triangle', 0.06, 0.01, 300); }
function sfxPouet() { playTone(330, 0.12, 'sawtooth', 0.07, 0, 250); playTone(250, 0.22, 'sawtooth', 0.07, 0.12, 180); }
function sfxClic() { playTone(1800, 0.04, 'square', 0.08); playTone(900, 0.06, 'square', 0.06, 0.05); playNoise({ type: 'lowpass', freq: 140, q: 1, volume: 0.2, duration: 0.6, delay: 0.15 }); }
function sfxBip(d) { playTone(d < 4 ? 1400 : 1000, 0.05, 'square', 0.03); }
function copperWord(w) {
  const word = w[lang] ?? w.fr;
  if ((progress.age ?? 6) <= 5) return { word: word[0], level: 'story', say: ctx6().letter(word[0].toUpperCase(), word) };
  return { word, level: 'story', say: `${word}.` };
}
function copperFloat(pos, text, color = '#ffe08a', dy = 1.6) {
  const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy));
  if (sp) showFloatingText(sp.x, sp.y, text, color);
}
const nextSpot = (c = game?.copper) => spotsOfPart(copperPart(c)).find((sp) => !c?.opened?.includes(sp.id)) ?? null;
const placeOf = (sp) => sp.place[lang] ?? sp.place.fr;
function applyCopperLook() {
  const cw = scene3D?.copper, c = game?.copper;
  if (!cw) return;
  const st = { part: copperPart(c), pressed: (c?.pressed ?? []).map((id) => BUTTON_SPOTS.findIndex((b) => b.id === id)), chestAt: c?.chestAt ?? -1, green: !!c?.green && !c?.shiny, goldKey: !!c?.goldKey };
  const o = cw.state;
  if (o.part !== st.part || o.chestAt !== st.chestAt || o.green !== st.green || o.goldKey !== st.goldKey || o.pressed.join() !== st.pressed.join()) cw.setState(st);
  const want = ctx6().label;
  if (cw.obj.labelText !== want) { cw.obj.labelText = want; scene3D.setSpotMaterial(cw.obj, 'talk', want); }
  const wg = ctx6().labelGolem;
  if (cw.gobj.labelText !== wg) { cw.gobj.labelText = wg; scene3D.setSpotMaterial(cw.gobj, 'talk', wg); cw.gobj.iconHolder.children.filter((c) => c.isObject3D && !c.userData.label).forEach((c) => { c.visible = false; }); }
}
function setupCopper() {
  const cw = scene3D?.copper;
  if (!cw || cw.wired) return;
  cw.wired = true;
  const x = () => ctx6();
  cw.onPiece = (i) => { sfxBong(); copperFloat(cw.golem.position, x().bong, '#ffd6a0', 0.6 + i * 0.25); };
  cw.onBorn = () => {
    sfxVictory(); launchConfetti(); animalVoice({ type: 'square', f0: 520, f1: 880, dur: 0.3, filter: 'lowpass', freq: 1800, vol: 0.08 });
    const sp = nextSpot();
    toast(`🤖 ${x().born}`, 6000);
    speak(x().born, 0.95);
    if (sp) queueCopperMsg(`📡 ${x().bornHint(placeOf(sp))}`);
  };
  cw.onTrip = () => { const c = copperState(); c.trips++; sfxPouf(); copperFloat(cw.golem.position, x().oops, '#ffffff', 1.2); if (performance.now() - copperTripAt > 15000) { copperTripAt = performance.now(); speak(x().tripSay, 1.05); } };
  cw.onBong = () => { const c = copperState(); c.bongs++; sfxBong(); copperFloat(cw.golem.position, x().bong, '#ffd6a0', 1.5); if (performance.now() - copperGagAt > 20000) { copperGagAt = performance.now(); speak(x().bongSay, 1.05); } };
  cw.onGreet = () => { sfxBong(); setTimeout(() => animalVoice({ type: 'square', f0: 140, f1: 110, dur: 0.35, filter: 'lowpass', freq: 500, vol: 0.1 }), 300); copperFloat(cw.golem.position, `👋 ${x().hello}`, '#ffffff', 1.7); speak(x().hello, 1.1); };
  cw.onBeep = (d) => { if (performance.now() - copperBeepAt > 350 && $('#spell-modal').hidden) { copperBeepAt = performance.now(); sfxBip(d); } };
  cw.onWaitChest = () => { toast(`🤖 ${x().waitChest}`, 3000); speak(x().waitChest, 1); };
  cw.onRide = () => { toast(`🪂 ${x().ride}`, 2500); };
  cw.onRideLand = () => { sfxBong(); copperFloat(cw.golem.position, x().bong, '#ffd6a0', 1.4); };
  cw.onPress = (si, real) => {
    const c = copperState(), sp = BUTTON_SPOTS[si];
    if (!real) { c.fakes++; sfxPouet(); launchConfetti(); copperFloat(cw.golem.position, x().pouet, '#ff8ab0', 1.2); if (c.fakes <= 2 || Math.random() < 0.3) speak(x().fake, 1.05); return; }
    sfxClic();
    if (!c.pressed.includes(sp.id)) c.pressed.push(sp.id);
    const big = spotsOfPart(sp.part).filter((b) => !c.opened.includes(b.id)).length === 1;
    c.chestAt = si; c.locks = big ? 2 : 1;
    applyCopperLook();
    cw.riseChest(si, big);
    toast(`🔴 ${x().real}`, 5000); speak(x().real, 0.95);
    saveGame();
  };
  cw.onChestUp = () => { sfxPop(); };
  cw.onHeroButton = () => {
    if (!$('#spell-modal').hidden || spellContext || !$('#dialog').hidden || !$('#news-modal').hidden) return;
    explainButtons();
  };
  if (scene3D.bosses) {
    scene3D.bosses.onWave = (b) => { animalVoice({ type: 'square', f0: 110, f1: 150, dur: 0.4, filter: 'lowpass', freq: 400, vol: 0.09 }); };
    scene3D.bosses.onSneeze = (b) => { sfxSneeze(); const p = b.mesh.position; copperFloat(p, lang === 'en' ? 'Atchoo!' : 'Atchoum !', '#a8e070', 4.2); speak(lang === 'en' ? 'Atchoo! The Moss Golem sneezes leaves!' : 'Atchoum ! Le golem de mousse éternue des feuilles !', 1.05); };
  }
}
// The golem's life on the screen: built, asleep by the anvil, following, run down.
function copperSync() {
  const cw = scene3D?.copper, c = game?.copper;
  if (!cw) return;
  if (copperGame !== game) {
    copperGame = game; copperP2Said = false; copperMsgs = [];
    cw.mode = 'hidden'; cw.golem.visible = false; cw.chest.visible = false; cw.cobj.active = false; cw.cobj.iconHolder.visible = false;
    cw.setRecipe(0);
    if (c?.made) {
      if (c.forever) { c.flat = false; c.asleep = false; cw.mode = 'follow'; cw.golem.visible = true; cw.catchUp(); }
      else { c.asleep = true; c.flat = false; cw.sleep(); }
    } else cw.setRecipe(c?.step ?? 0);
    applyCopperLook();
    if (c?.chestAt >= 0) cw.showChest(c.chestAt, c.locks > 1 || spotsOfPart(BUTTON_SPOTS[c.chestAt].part).filter((b) => !c.opened.includes(b.id)).length === 1);
  }
}
// The secret buttons said aloud: what they are, and what to do (no Boulon, asleep, or run down).
function explainButtons() {
  const c = copperState(), x = ctx6(), cw = scene3D.copper;
  const flat = c.made && !c.asleep && c.flat;
  const msg = !c.made ? x.heroButton : flat ? x.heroButtonFlat : x.heroButtonSleep;
  playTone(220, 0.12, 'square', 0.05); playTone(180, 0.15, 'square', 0.05, 0.12);
  for (const b of cw.buttons) if (!c.pressed.includes(BUTTON_SPOTS[b.si].id)) b.down = Math.max(b.down, 0.25);
  cw.layout();
  toast(`🔴 ${msg}`, 6000); speak(msg, 0.95);
  newsTarget = { show: flat ? 'copper' : 'anvil', until: performance.now() + 4 * 60 * 1000 };
  updateMapPins();
}
// Touching the buttons of a spot: Boulon (if he is there) runs to press them; otherwise the game explains.
function secretButtonTouch(si) {
  const c = copperState(), cw = scene3D.copper;
  setupCopper(); copperSync();
  const r = c.made && !c.asleep && !c.flat ? cw.pressSpot(si) : false;
  if (r === 'wait') return;
  if (r) { const m = ctx6().goPress; toast(`🤖 ${m}`, 2500); speak(m, 1.05); return; }
  explainButtons();
}
function anvilInteract() {
  const c = copperState(), x = ctx6(), cw = scene3D.copper;
  setupCopper(); copperSync();
  if (!c.made) { openRecipeWord(); return; }
  if (c.asleep) {
    spellContext = { type: 'copper', mode: 'wake', word: pickWord(levelAt(0)), tries: 0 };
    openSpellModal(`🤖 ${x.name}`, x.wakeInstr, '🤖');
    return;
  }
  const sp = nextSpot();
  const msg = sp ? x.bornHint(placeOf(sp)) : copperPartTwo() || copperDone2(c) ? x.happy : x.noPart2;
  cw.dance(); toast(`🤖 ${msg}`, 4000); speak(msg, 0.95);
}
function openRecipeWord() {
  const c = copperState(), x = ctx6();
  const w = x.recipe[c.step], word = copperWord({ fr: CTX.fr.recipe[c.step], en: CTX.en.recipe[c.step] });
  if (c.step === 0) word.say = `${x.recipeSay} ${word.say}`;
  spellContext = { type: 'copper', mode: 'recipe', step: c.step, word, tries: 0 };
  openSpellModal(`🔨 ${x.name}`, x.recipeInstr(w, c.step + 1), ['⚙️', '🪨', '🔥'][c.step]);
}
function copperTouch() {
  const c = copperState(), x = ctx6(), cw = scene3D.copper;
  if (cw.mode === 'sleep') { anvilInteract(); return; }
  if (c.flat) {
    spellContext = { type: 'copper', mode: 'wind', word: pickWord(levelAt(0)), tries: 0 };
    openSpellModal(`🔑 ${x.golem}`, x.windInstr, '🔑');
    return;
  }
  if (c.green && !c.shiny) {
    spellContext = { type: 'copper', mode: 'shine', word: copperWord(SHINE_WORD), tries: 0 };
    openSpellModal(`✨ ${x.golem}`, x.greenInstr, '✨');
    return;
  }
  // The gag: the robot dance.
  cw.dance(); sfxPop(); animalVoice({ type: 'square', f0: 600, f1: 900, dur: 0.25, filter: 'lowpass', freq: 2000, vol: 0.07 });
  const sp = nextSpot();
  const msg = sp ? `${x.happy} ${x.chestNext(placeOf(sp))}` : x.happy;
  toast(`🤖 ${msg}`, 3500); speak(msg, 1);
}
function secretChestInteract() {
  const c = copperState(), x = ctx6();
  if (c.chestAt < 0) return;
  spellContext = { type: 'copper', mode: 'chest', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`🎁 ${x.chestTitle}`, c.locks > 1 ? x.lockInstr(1) : c.bigOpen ? x.lockInstr(2) : x.chestInstr, '🗝️');
}
function copperLife(start = true) {
  const c = copperState();
  c.left = COPPER_LIFE; c.nextWind = COPPER_LIFE - WIND_EVERY; c.windT = 0; c.flat = false; c.asleep = false;
  if (start) scene3D.copper.wakeUp();
}
// After a word of the copper golem: the result shown in the spelling window.
function copperSpelled(ctx) {
  const c = copperState(), x = ctx6(), cw = scene3D.copper;
  if (ctx.mode === 'recipe') {
    c.step = Math.max(c.step, ctx.step + 1);
    cw.setRecipe(c.step);
    sfxClang();
    saveGame();
    if (c.step < 3) return { text: x.clang(ctx.step), say: x.clang(ctx.step), after: () => setTimeout(() => { if (!spellContext && $('#spell-modal').hidden) openRecipeWord(); }, 500) };
    c.made = true;
    copperLife(false);
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI();
    return { text: x.clang(2), say: x.clang(2), after: () => { sfxWhoosh(); cw.assemble(); } };
  }
  if (ctx.mode === 'wake') { copperLife(); saveGame(); return { text: `🤖 ${x.woke}`, say: x.woke, after: () => sfxBong() }; }
  if (ctx.mode === 'wind') {
    c.flat = false;
    if (c.forever) c.windT = 0; else c.nextWind = Math.max(-1, c.left - WIND_EVERY);
    cw.setFlat(false); saveGame();
    return { text: `🔑 ${x.wound}`, say: x.wound, after: () => { playTone(900, 0.04, 'square', 0.05); playTone(900, 0.04, 'square', 0.05, 0.15); playTone(900, 0.04, 'square', 0.05, 0.3); } };
  }
  if (ctx.mode === 'shine') {
    c.shiny = true; c.green = false;
    applyCopperLook(); saveGame();
    return { text: `✨ ${x.shine}`, say: x.shine, after: () => { cw.shine(); sfxStar(); setTimeout(sfxStar, 200); launchConfetti(); const sp = nextSpot(); if (sp) queueCopperMsg(`📡 ${x.chestNext(placeOf(sp))}`); } };
  }
  // The secret chest: one word (or two for the big one).
  if (c.locks > 1) { c.locks--; c.bigOpen = true; saveGame(); sfxClang(); return { text: `🗝️ ${x.lockOne}`, say: x.lockOne, after: () => setTimeout(() => { if (!spellContext && $('#spell-modal').hidden) secretChestInteract(); }, 500) }; }
  const sp = BUTTON_SPOTS[c.chestAt], wasBig = !!c.bigOpen;
  if (!c.opened.includes(sp.id)) c.opened.push(sp.id);
  c.chestAt = -1; c.locks = 0; c.bigOpen = false;
  cw.openChest();
  defiEvent('chest');
  const opened = spotsOfPart(sp.part).filter((b) => c.opened.includes(b.id)).length, total = spotsOfPart(sp.part).length;
  let text, say, after;
  if (wasBig && sp.part === 1 && !c.goldKey) {
    c.goldKey = true;
    progress.stars += 10; game.starsEarned += 10;
    text = `🗝️ ${x.goldKey}`; say = x.goldKeySay;
    after = () => { sfxVictory(); launchConfetti(); cw.dance(); applyCopperLook(); if (copperPartTwo()) setTimeout(() => onCopperPartTwo(true), 800); };
  } else if (wasBig && sp.part === 2 && !c.costume) {
    c.costume = true; c.forever = true; c.flat = false;
    unlockCostume('copper');
    costumeState().current = 'copper'; applyCostume(); saveProgress();
    progress.stars += 10; game.starsEarned += 10;
    text = `🛡️ ${x.costume}`; say = x.costumeSay;
    after = () => { sfxVictory(); launchConfetti(); cw.dance(); cw.shine(); };
  } else {
    game.materials.diamond = (game.materials.diamond ?? 0) + 1;
    progress.stars += 5; game.starsEarned += 5;
    const got = `+5 ★ · 💎 ${materialName('diamond')}`;
    text = `🎁 ${x.chestOpen(opened, total)} ${x.reward(got)}`; say = `${x.chestOpen(opened, total)} ${x.reward(materialName('diamond'))} !`.replace(/\(\d\/\d\) /, '');
    const nx = nextSpot();
    after = () => { sfxCraft(); if (nx) queueCopperMsg(`📡 ${x.chestNext(placeOf(nx))}`); };
  }
  applyCopperLook(); saveGame(); updateGameUI(); renderCraftMenu();
  return { text, say, after };
}
function onCopperPartTwo(force = false) {
  const c = game?.copper;
  if (!c?.made || copperP2Said || !copperDone1(c) || (copperDone2(c) && !force)) return;
  copperP2Said = true;
  if (!c.shiny) c.green = true;
  applyCopperLook(); saveGame();
  queueCopperMsg(`🟢 ${ctx6().partTwo}`, undefined, 'pop');
}
function tickCopper(dt) {
  if (!game || !scene3D?.copper || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J6');
  setupCopper(); copperSync();
  const cw = scene3D.copper, c = copperState(), x = ctx6();
  applyCopperLook();
  if (copperPartTwo()) onCopperPartTwo();
  const busy = !$('#spell-modal').hidden || !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
  // His clock: a word winds his key every minute; after 3 minutes he goes back to sleep.
  if (c.made && !busy && cw.mode === 'follow' && !c.flat) {
    if (c.forever) {
      c.windT += dt;
      if (c.windT >= WIND_EVERY * 1.5) { c.flat = true; cw.setFlat(true); queueCopperMsg(`🔑 ${x.flat}`); saveGame(); }
    } else {
      c.left -= dt;
      if (c.left <= 0) { c.asleep = true; cw.sleep(); queueCopperMsg(`💤 ${x.tired}`); saveGame(); }
      else if (c.left <= c.nextWind) { c.flat = true; cw.setFlat(true); queueCopperMsg(`🔑 ${x.flat}`); saveGame(); }
    }
  }
  if (copperMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = copperMsgs.shift();
    toast(m.text, 4500);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the buttons found and where the next one is, written and read.
function copperLines() {
  const c = game?.copper, x = ctx6(), dx = dtx();
  if (!game || !scene3D?.copper) return [];
  if (!c?.made) return [`🤖 ${x.name} : ${x.notYet}`];
  const two = copperPartTwo();
  const p1 = copperDone1(c) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : copperDone2(c) ? dx.partDone : `: ${dx.partOpen}`;
  const part = copperPart(c), spots = spotsOfPart(part), sp = nextSpot(c);
  return [`🤖 ${x.name} — ${dx.part(p1, p2)}`, x.lines(spots.filter((b) => c.opened.includes(b.id)).length, spots.length, sp ? placeOf(sp) : '')];
}
function copperSpeech() {
  const l = copperLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${l[1].replace(/^\S+ /, '').replace(/·/g, '.').replace(/(\d)\/(\d)/g, '$1 sur $2')}.`;
}

/* ===== THE SNOW GOLEM AND THE SNOWBALL FIGHT (J7) ===== */
// Session 1: on the western slope of the mountain, Flocon the snow golem wakes up for a snowball
// fight. His snowballs never hurt (the hero is a snowman for 2 s: "Brrr!"). The hero picks up snow
// from the white heaps and throws it back with the ❄️ button: a word every 3 hits, 6 hits win a
// round, 3 rounds and the word CRISTAL win an ice crystal. The dog jumps to catch snowballs.
// Session 2 (part 2 of J7): roll 3 balls in front of the cottage (they grow as the hero walks, a
// word puts each one in place), CAROTTE for the nose, a hat to choose; the snowman dances at night.
// Then a rematch against Flocon, who throws faster: 2 rounds, and a red scarf for the snowman.
const sx = () => SX[lang] ?? SX.fr;
function snowState() { return game ? (game.snow ??= { woke: false, hits: 0, rounds: 0, crystal: false, balls: 0, heroHits: 0, dog: 0, throws: 0, stack: 0, nose: false, hat: null, rev: 0, revOn: false, scarf: false }) : null; }
const snowPartTwo = () => releasePart(7) === 2;
const snowDone1 = (w = game?.snow) => !!w?.crystal;
const snowDone2 = (w = game?.snow) => !!w?.scarf;
const snowBuilt = (w = game?.snow) => !!w?.hat;
let snowMsgs = [], snowGame = null, snowP2Said = false, snowSaidAt = {}, snowLastDodge = false, snowWordOpen = false, snowPatchDwell = 0, snowPatchCool = 0;
function queueSnowMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null) { snowMsgs.push({ text, say, sfx, show }); }
function snowOnce(key, ms) { const n = performance.now(); if (n - (snowSaidAt[key] ?? -1e9) < ms) return false; snowSaidAt[key] = n; return true; }
function sfxSnowPouf() { playNoise({ type: 'lowpass', freq: 1100, q: 0.7, volume: 0.22, duration: 0.22 }); playTone(220, 0.14, 'sine', 0.08, 0, 110); }
function sfxSnowThrow() { playNoise({ type: 'highpass', freq: 1800, q: 0.5, volume: 0.06, duration: 0.2 }); playTone(500, 0.12, 'triangle', 0.04, 0, 900); }
function sfxBrrr() { for (let i = 0; i < 4; i++) playTone(300 + (i % 2) * 40, 0.07, 'square', 0.035, i * 0.07); }
function sfxCrunch() { for (let i = 0; i < 3; i++) playNoise({ type: 'bandpass', freq: 2200 - i * 300, q: 1.5, volume: 0.12, duration: 0.06, delay: i * 0.08 }); }
function snowWord(w) {
  const word = w[lang] ?? w.fr;
  if ((progress.age ?? 6) <= 5) return { word: word[0], level: 'story', say: sx().letter(word[0].toUpperCase(), word) };
  return { word, level: 'story', say: `${word}.` };
}
function snowFloat(pos, text, color = '#ffffff', dy = 2) {
  const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy));
  if (sp) showFloatingText(sp.x, sp.y, text, color);
}
// Flocon's resting phase for the saved state: a heap (asleep, or waiting for the rematch), fighting, or done.
function snowRestPhase(w = game?.snow) {
  if (!w?.woke) return 'sleep';
  if (!w.crystal || (w.revOn && !w.scarf)) return 'battle';
  if (snowPartTwo() && snowBuilt(w) && !w.scarf) return 'sleep';
  return 'idle';
}
function applySnowLook() {
  const sw = scene3D?.snow, w = game?.snow;
  if (!sw) return;
  const st = { stack: w?.stack ?? 0, nose: !!w?.nose, hat: w?.hat ?? null, scarf: !!w?.scarf };
  const o = sw.state;
  if (o.stack !== st.stack || o.nose !== st.nose || o.hat !== st.hat || o.scarf !== st.scarf) sw.setMan(st);
  sw.fast = !!w?.revOn;
  const x = sx();
  const built = snowBuilt(w);
  if (sw.pobj.active === built) { sw.pobj.active = !built; sw.pobj.iconHolder.visible = !built; }
  for (const [o2, label] of [[sw.gobj, x.label], [sw.pobj, x.patch], [sw.mobj, x.mine], ...sw.pileObjs.map((p) => [p, x.pile])]) {
    if (o2.labelText !== label) { o2.labelText = label; scene3D.setSpotMaterial(o2, 'talk', label); }
  }
}
function setupSnow() {
  const sw = scene3D?.snow;
  if (!sw || sw.wired) return;
  sw.wired = true;
  const x = () => sx();
  sw.onNear = () => { if (!snowBusy()) snowWake(); };
  sw.onAwake = () => {
    const w = snowState();
    if (w.revOn) return;
    if (w.balls <= 0) { queueSnowMsg(`❄️ ${x().howTo}`, undefined, null, { x: PILES[1].x, z: PILES[1].z }); }
  };
  sw.onThrow = () => { sfxSnowThrow(); snowState().throws++; };
  sw.onHeroHit = () => {
    const w = snowState();
    w.heroHits++;
    sfxSnowPouf(); setTimeout(sfxBrrr, 250);
    snowFloat(scene3D.player.position, x().pouf, '#cfe8ff', 2.4);
    if (snowOnce('brrr', 14000)) speak(x().brrr, 1.05); else toast(`⛄ ${x().brrr}`, 1800);
  };
  sw.onDogCatch = () => {
    const w = snowState();
    w.dog++;
    sfxBark();
    snowFloat(scene3D.pet.mesh.position, '🐶 ❄️', '#ffffff', 1.6);
    if (snowOnce('dog', 20000)) speak(x().dog, 1.05);
  };
  sw.onGolemHit = () => {
    const w = snowState();
    sfxSnowPouf();
    w.hits++;
    snowFloat(sw.golem.position, `❄️ ${x().touched}`, '#9ad0ff', 3.6);
    if (w.hits % HITS_PER_WORD === 0) { snowWordOpen = true; setTimeout(() => openSnowHitWord(), 650); }
    saveGame();
  };
  sw.onGolemMiss = () => {
    sfxPouet();
    snowFloat(sw.golem.position, x().dodgeFloat, '#ff8ab0', 3.6);
    if (snowOnce('dodge', 12000)) speak(x().dodge, 1.05);
  };
  sw.onFlop = () => { sfxPouf(); };
  sw.onRollBig = (k) => { if (!snowBusy(true)) openSnowRollWord(k); else sw.rollWait = true; };
  sw.onStacked = (k) => {
    sfxCrunch();
    if (k < 2) { sw.startRoll(k + 1); return; }
    setTimeout(() => { if (!spellContext && $('#spell-modal').hidden) openCarrotWord(); }, 600);
  };
  sw.onNightDance = () => {
    const p = scene3D.player.position;
    if (Math.hypot(p.x - SNOWMAN.x, p.z - SNOWMAN.z) < 25 && snowOnce('night', 120000)) queueSnowMsg(`⛄ ${x().snowmanNight}`);
  };
}
function snowBusy(spellOnly = false) {
  if (!$('#spell-modal').hidden || spellContext) return true;
  if (spellOnly) return false;
  return !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
}
function snowSync() {
  const sw = scene3D?.snow, w = game?.snow;
  if (!sw || snowGame === game) return;
  snowGame = game; snowP2Said = false; snowMsgs = []; snowWordOpen = false;
  sw.flying = []; sw.stopRoll();
  if (w?.nose && !w.hat) w.hat = 'top';
  sw.setPhase(snowRestPhase(w));
  applySnowLook();
}
// Flocon wakes up: the first time (the fight), or for the rematch (part 2, once the snowman is built).
function snowWake() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  if (sw.phase !== 'sleep') return;
  if (!w.woke) {
    w.woke = true; w.hits = 0;
    sw.wake();
    sfxVictory(); launchConfetti();
    animalVoice({ type: 'triangle', f0: 220, mid: 330, f1: 180, dur: 0.6, filter: 'lowpass', freq: 900, vol: 0.12 });
    toast(`⛄ ${x.wake}`, 5000); speak(x.wake, 0.95);
    saveGame();
    return;
  }
  if (snowPartTwo() && snowBuilt(w) && !w.scarf) {
    w.revOn = true; w.hits = 0;
    sw.fast = true; sw.wake();
    sfxVictory(); launchConfetti();
    toast(`⛄ ${x.revStart}`, 4500); speak(x.revStart, 0.95);
    if (w.balls <= 0) queueSnowMsg(`❄️ ${x.howTo}`, undefined, null, { x: PILES[1].x, z: PILES[1].z });
    saveGame();
  }
}
function snowGolemTouch() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  setupSnow(); snowSync();
  if (sw.phase === 'sleep') {
    if (!w.woke || (snowPartTwo() && snowBuilt(w) && !w.scarf)) { snowWake(); return; }
  }
  if (sw.phase === 'battle') { toast(`⛄ ${x.battleTouch}`, 3500); speak(x.battleTouch, 1); newsTarget = { show: { x: PILES[1].x, z: PILES[1].z }, until: performance.now() + 60000 }; updateMapPins(); return; }
  sw.wave(); animalVoice({ type: 'triangle', f0: 260, mid: 360, f1: 220, dur: 0.4, filter: 'lowpass', freq: 900, vol: 0.1 });
  const msg = !w.crystal ? x.battleTouch : w.scarf ? x.idleDone : snowPartTwo() ? x.idleBuild : x.idle;
  toast(`⛄ ${msg}`, 4500); speak(msg, 0.95);
  if (w.crystal && snowPartTwo() && !snowBuilt(w)) { newsTarget = { show: 'snowpatch', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function snowPileTouch() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  setupSnow(); snowSync();
  if (sw.phase === 'sleep' && (!w.woke || (snowPartTwo() && snowBuilt(w) && !w.scarf))) snowWake();
  if (sw.phase === 'idle') { snowGolemTouch(); return; }
  w.balls = PILE_BALLS;
  sfxCrunch(); playActionSwing();
  sw.s.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 0.5), '#ffffff', 14);
  const msg = x.pick(w.balls);
  toast(`❄️ ${msg}`, 3000);
  if (snowOnce('pick', 30000)) speak(msg, 1.0);
  newsTarget = null; updateMapPins(); updateSnowButton(); saveGame();
}
function snowThrow() {
  const w = snowState(), sw = scene3D?.snow, x = sx();
  if (!sw || $('#snow-btn').hidden || snowWordOpen || snowBusy()) return;
  initAudio();
  if (w.balls <= 0) {
    if (snowOnce('empty', 5000)) { toast(`❄️ ${x.empty}`, 3000); speak(x.empty, 1); }
    newsTarget = { show: { x: PILES[1].x, z: PILES[1].z }, until: performance.now() + 60000 }; updateMapPins();
    return;
  }
  if (sw.phase !== 'battle' || sw.flying.some((f) => f.who === 'hero')) return;
  const forced = window.__se?.snowDodge;
  const dodge = forced !== undefined ? !!forced : !snowLastDodge && Math.random() < 0.2;
  snowLastDodge = dodge;
  w.balls--;
  playActionSwing(); sfxSnowThrow();
  sw.throwBall(dodge);
  updateSnowButton(); saveGame();
}
function updateSnowButton() {
  const b = $('#snow-btn'), sw = scene3D?.snow, w = game?.snow;
  if (!b || !sw) return;
  const show = !!w?.woke && ['battle', 'down', 'wake'].includes(sw.phase) && sw.inArena();
  b.hidden = !show;
  if (!show) return;
  const n = String(w.balls ?? 0);
  if ($('#snow-count').textContent !== n) $('#snow-count').textContent = n;
  b.classList.toggle('is-empty', !w.balls);
}
function openSnowHitWord() {
  const x = sx();
  if (spellContext || !$('#spell-modal').hidden) { setTimeout(openSnowHitWord, 800); return; }
  spellContext = { type: 'snow', mode: 'hit', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`❄️ ${x.wordTitle}`, x.wordInstr, '⛄');
}
function openCrystalWord() {
  const x = sx();
  if (spellContext || !$('#spell-modal').hidden) { setTimeout(openCrystalWord, 800); return; }
  spellContext = { type: 'snow', mode: 'crystal', word: snowWord(CRYSTAL_WORD), tries: 0 };
  openSpellModal(`💎 ${x.name}`, x.crystalInstr, '🔮');
}
function openSnowRollWord(k) {
  const x = sx();
  scene3D.snow.rollWait = false;
  spellContext = { type: 'snow', mode: 'roll', k, word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`⛄ ${x.rollTitle}`, x.rollBig, '⛄');
}
function openCarrotWord() {
  const x = sx();
  spellContext = { type: 'snow', mode: 'carrot', word: snowWord(CARROT_WORD), tries: 0 };
  openSpellModal(`🥕 ${x.rollTitle}`, x.carrotInstr, '🥕');
}
function snowPatchTouch() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  setupSnow(); snowSync();
  if (!w.crystal || !snowPartTwo()) { explainSnowPatch(); return; }
  if (snowBuilt(w)) { snowmanTouch(); return; }
  if (w.stack >= 3) { if (!w.nose) openCarrotWord(); return; }
  if (sw.roll) { if (sw.roll.big) openSnowRollWord(sw.roll.k); else { toast(`⛄ ${x.rollStart}`, 3000); speak(x.rollStart, 1); } return; }
  sw.startRoll(w.stack);
  sfxCrunch();
  toast(`⛄ ${x.rollStart}`, 3500); speak(x.rollStart, 1);
  newsTarget = null; updateMapPins();
}
function explainSnowPatch() {
  const w = snowState(), x = sx();
  const msg = !w.crystal ? x.patchFight : x.patchLater;
  playTone(520, 0.1, 'triangle', 0.06); playTone(660, 0.12, 'triangle', 0.06, 0.1);
  toast(`⛄ ${msg}`, 6000); speak(msg, 0.95);
  if (!w.crystal) { newsTarget = { show: 'snowgolem', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function snowmanTouch() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  if (!snowBuilt(w)) { snowPatchTouch(); return; }
  sw.dance(2.2); sfxPop(); playTone(660, 0.1, 'triangle', 0.06, 0.12); playTone(880, 0.12, 'triangle', 0.06, 0.24);
  toast(`⛄ ${x.snowmanDance}`, 3000); speak(x.snowmanDance, 1.05);
}
function hatPicker(after) {
  const x = sx(), box = el('div', 'pet-names');
  for (const k of HATS) {
    const b = el('button', 'btn btn-accent btn-small', x.hats[k]);
    b.type = 'button';
    b.dataset.hat = k;
    b.addEventListener('click', () => {
      const w = snowState();
      w.hat = k;
      applySnowLook(); saveGame();
      box.replaceChildren(el('p', 'spell-success', `${x.hats[k]} ✓`));
      after?.();
    });
    box.append(b);
  }
  return box;
}
// The snowman is finished (a hat chosen): he dances, and Flocon wants a rematch.
function snowmanDone() {
  const w = snowState(), sw = scene3D.snow, x = sx();
  if (w.doneSaid) return;
  w.doneSaid = true;
  if (!w.hat) { w.hat = 'top'; applySnowLook(); }
  progress.stars += 5; game.starsEarned += 5;
  sw.dance(3); sfxVictory(); launchConfetti();
  toast(`⛄ ${x.hatPicked}`, 5000); speak(x.hatPicked, 0.95);
  if (sw.phase === 'idle' && !w.scarf) sw.setPhase('sleep');
  if (!w.scarf) queueSnowMsg(`⛄ ${x.revenge}`, undefined, null, 'snowgolem');
  saveGame(); updateGameUI();
}
// After a word of the snow golem: the result shown in the spelling window.
function snowSpelled(ctx) {
  const w = snowState(), x = sx(), sw = scene3D.snow;
  if (ctx.mode === 'hit') {
    snowWordOpen = false;
    if (w.hits < HITS_PER_ROUND) { saveGame(); return { text: `❄️ ${x.point}`, say: x.point, after: () => sfxStar() }; }
    w.hits = 0;
    const rev = w.revOn, n = rev ? REV_ROUNDS : ROUNDS;
    if (rev) w.rev++; else w.rounds++;
    const k = rev ? w.rev : w.rounds;
    progress.stars += 2; game.starsEarned += 2;
    if (k < n) { saveGame(); updateGameUI(); return { text: `🏆 ${x.round(k, n)}`, say: x.roundSay(k, n), after: () => { sw.afterDown = 'battle'; sw.fall(); sfxVictory(); launchConfetti(); } }; }
    if (!rev) {
      sw.afterDown = 'idle';
      saveGame(); updateGameUI();
      return { text: `🏆 ${x.round(k, n)}`, say: x.roundSay(k, n), after: () => { sw.fall(); sfxVictory(); launchConfetti(); setTimeout(() => openCrystalWord(), 3300); } };
    }
    w.scarf = true; w.revOn = false;
    progress.stars += 10; game.starsEarned += 10;
    applySnowLook(); saveGame(); updateGameUI();
    return { text: `🧣 ${x.revWon}`, say: x.revWon, after: () => { sw.afterDown = 'idle'; sw.fall(); sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 600); sw.dance(3); } };
  }
  if (ctx.mode === 'crystal') {
    w.crystal = true;
    game.materials.crystal = (game.materials.crystal ?? 0) + 1;
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI(); renderCraftMenu();
    return { text: `🔮 ${x.crystal}`, say: x.crystalSay, emoji: '🔮', after: () => { sfxVictory(); launchConfetti(); sw.wave(); for (const c of ['#9ad0ff', '#ffffff', '#d8b0ff']) sw.s.particleBurst(sw.s.player.position.clone().setY(sw.s.player.position.y + 2), c, 24); if (snowPartTwo()) setTimeout(() => onSnowPartTwo(true), 1500); } };
  }
  if (ctx.mode === 'roll') {
    w.stack = Math.max(w.stack, ctx.k + 1);
    sw.placeRoll();
    saveGame();
    return { text: `⛄ ${x.placed(ctx.k)}`, say: x.placed(ctx.k), after: () => sfxCrunch() };
  }
  // The carrot: the nose, then a hat to choose.
  w.nose = true;
  applySnowLook(); saveGame();
  return { text: `🥕 ${x.carrot}`, say: x.carrot, hats: true, after: () => snowmanDone() };
}
function onSnowPartTwo(force = false) {
  const w = game?.snow;
  if (!w?.crystal || snowP2Said || (snowBuilt(w) && !force)) return;
  snowP2Said = true;
  if (snowBuilt(w)) return;
  queueSnowMsg(`⛄ ${sx().partTwo}`, undefined, 'pop', 'snowpatch');
}
function tickSnow(dt) {
  if (!game || !scene3D?.snow || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J7');
  setupSnow(); snowSync();
  const sw = scene3D.snow, w = snowState();
  applySnowLook();
  if (snowPartTwo()) onSnowPartTwo();
  const busy = snowBusy();
  sw.paused = busy;
  updateSnowButton();
  if (sw.rollWait && !snowBusy(true) && sw.roll?.big) openSnowRollWord(sw.roll.k);
  // Rien de muet: standing on the snow patch before it can be used says what it is for.
  snowPatchCool -= dt;
  const p = scene3D.player.position;
  const onPatch = Math.hypot(p.x - PATCH.x, p.z - PATCH.z) < 2.6;
  snowPatchDwell = onPatch && !busy ? snowPatchDwell + dt : 0;
  if (snowPatchDwell > 0.8 && snowPatchCool <= 0 && !(w.crystal && snowPartTwo())) { snowPatchCool = 25; snowPatchDwell = 0; explainSnowPatch(); }
  if (snowMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = snowMsgs.shift();
    toast(m.text, 4500);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the rounds won, the snowman and the rematch, written and read.
function snowLines() {
  const w = game?.snow, x = sx(), dx = dtx();
  if (!game || !scene3D?.snow) return [];
  if (!w?.woke) return [`⛄ ${x.name} : ${x.notYet}`];
  const two = snowPartTwo();
  const p1 = snowDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : snowDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`⛄ ${x.name} — ${dx.part(p1, p2)}`, x.lines1(w.rounds, ROUNDS)];
  if (two && w.crystal) l.push(x.lines2(w.stack, w.rev, REV_ROUNDS));
  return l;
}
function snowSpeech() {
  const l = snowLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE MINE CART (J8, the mine world since v1.26.1) ===== */
// By the old mine, the cart waits at its station. Touch it: it rolls into the mouth of the mine, and the
// mine is loaded as a world of its own (worlds.js, mineworld.js) behind a "Loading…" card, written and
// read. Down there the cart rides on its own and stops at barriers: spelling the word lifts the bar
// (spelling only, the parent's request: no more choosing between two signs). Line 1: three barriers,
// the bats, the lake, the diamond cave (a word fills the cart with diamonds); three trips win the
// miner's hard hat. Line 2 (session 2): the big jump in slow motion, gold nuggets to touch, two
// barriers, the crystal cave; three trips turn the cart into gold. The lift takes the cart back up to
// the station. The dog rides along, ears in the wind; the 📯 button goes "tut-tut" (with an echo
// down in the mine).
const mx = () => MX[lang] ?? MX.fr;
function mineState() { return game ? (game.mine ??= { woke: false, rides1: 0, helmet: false, rides2: 0, gold: false, nuggets: 0, bats: 0, gates: 0, horns: 0 }) : null; }
const minePartTwo = () => releasePart(8) === 2;
const mineDone1 = (w = game?.mine) => !!w?.helmet;
const mineDone2 = (w = game?.mine) => !!w?.gold;
// The mine world, while the hero is down there.
const mineWorld = () => (scene3D?.worlds?.current?.id === 'mine' ? scene3D.worlds.current : null);
let mineMsgs = [], mineGame = null, mineP2Said = false, mineSaidAt = {}, mineRideNugs = 0, mineEndWait = 0, mineBarrierWait = 0, mineGateDwell = 0, mineGateCool = 0, mineLoading = false, mineBarrierSaid = false, mineJustDone = false;
function queueMineMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null) { mineMsgs.push({ text, say, sfx, show }); }
function mineOnce(key, ms) { const n = performance.now(); if (n - (mineSaidAt[key] ?? -1e9) < ms) return false; mineSaidAt[key] = n; return true; }
function sfxHorn(vol = 1, delay = 0) { playTone(392, 0.16, 'square', 0.06 * vol, delay); playTone(330, 0.24, 'square', 0.06 * vol, delay + 0.2); playTone(784, 0.16, 'triangle', 0.04 * vol, delay); playTone(660, 0.24, 'triangle', 0.04 * vol, delay + 0.2); }
function sfxBats() { for (let i = 0; i < 6; i++) playTone(2400 + (i % 3) * 400, 0.07, 'sine', 0.05, i * 0.11, 3200 + (i % 2) * 500); playNoise({ type: 'highpass', freq: 2500, q: 0.6, volume: 0.06, duration: 0.5 }); }
function sfxClunk() { playNoise({ type: 'lowpass', freq: 400, q: 1.2, volume: 0.18, duration: 0.12 }); playTone(1500, 0.05, 'square', 0.05, 0.08); }
function sfxDrip() { const f = 1700 + Math.random() * 900; playTone(f, 0.05, 'sine', 0.05, 0, f * 1.6); playTone(f * 0.9, 0.05, 'sine', 0.018, 0.22, f * 1.4); }
function sfxLift() { playNoise({ type: 'lowpass', freq: 300, q: 0.8, volume: 0.12, duration: 1.4 }); for (let i = 0; i < 5; i++) playTone(220 + i * 30, 0.08, 'square', 0.025, i * 0.28); }
function mineFloat(pos, text, color = '#ffffff', dy = 2) {
  const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy));
  if (sp) showFloatingText(sp.x, sp.y, text, color);
}
function applyMineLook() {
  const m = scene3D?.mine, w = game?.mine, x = mx();
  if (!m) return;
  if (m.gold !== !!w?.gold) m.setGold(!!w?.gold);
  for (const [o, label] of [[m.obj, x.label], [m.gateObj, x.gate]]) if (o.labelText !== label) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  const open = mineDone1(w) && minePartTwo();
  if (m.gateOpen !== open) m.setGate(open);
}
function mineBusy(spellOnly = false) {
  if (!$('#spell-modal').hidden || spellContext || !$('#mine-choice').hidden || $('#recipe-book')?.hidden === false || !$('#world-loading').hidden) return true;
  if (spellOnly) return false;
  return !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
}
function mineSync() {
  const m = scene3D?.mine;
  if (!m || mineGame === game) return;
  mineGame = game; mineP2Said = false; mineMsgs = []; mineLoading = false;
  $('#mine-choice').hidden = true;
  if (mineWorld()) scene3D.worlds.leave();
  m.stop();
  applyMineLook();
}
// Touch the cart: aboard! (part 2: which line?)
function mineCartTouch() {
  const w = mineState(), m = scene3D.mine;
  mineSync();
  if (m.riding || mineLoading || mineWorld()) return;
  if (mineDone1(w) && minePartTwo()) { openLinePicker(); return; }
  mineBoard(0);
}
function mineBoard(line) {
  const w = mineState(), m = scene3D.mine, x = mx();
  if (m.riding || mineLoading || mineWorld()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const first = !w.woke;
  w.woke = true;
  mineRideNugs = 0; mineJustDone = false;
  mineLoading = true;
  sfxHorn(); sfxPowerUp();
  $('#horn-btn').hidden = false;
  newsTarget = null; updateMapPins();
  playSinceWord = 0;
  const say = first ? x.wake : x.board;
  toast(`🛒 ${say}`, 3500); speak(say, 1.0);
  if (first) { launchConfetti(); scene3D.screenShake?.(0.2); }
  m.rollIn(() => enterMine(line, first));
  saveGame();
}
function openLinePicker() {
  const x = mx();
  $('#mine-choice-title').textContent = `🛒 ${x.pickLine}`;
  $('#mine-choice-instr').textContent = '';
  const opts = [[0, x.line1], [1, x.line2]].map(([line, label]) => {
    const b = el('button', 'btn btn-accent mine-opt is-line', label);
    b.type = 'button'; b.dataset.line = String(line);
    b.addEventListener('click', () => { $('#mine-choice').hidden = true; stopSpeaking(); mineBoard(line); });
    return b;
  });
  const later = el('button', 'btn btn-ghost btn-small', '✕');
  later.type = 'button'; later.setAttribute('aria-label', 'Later');
  later.addEventListener('click', () => { $('#mine-choice').hidden = true; stopSpeaking(); });
  opts.push(later);
  $('#mine-choice-opts').replaceChildren(...opts);
  $('#mine-choice').hidden = false;
  speak(x.pickSay, 0.95);
}
// The loading card between the island and a world: written and read, the world waits behind it.
let worldLoadingAt = 0;
function showWorldLoading(text, emoji) {
  $('#world-loading-emoji').textContent = emoji;
  $('#world-loading-text').textContent = text;
  $('#world-loading').hidden = false;
  worldLoadingAt = performance.now();
  speak(text, 0.95);
}
function hideWorldLoading(minMs, after) {
  setTimeout(() => { $('#world-loading').hidden = true; after?.(); }, Math.max(0, minMs - (performance.now() - worldLoadingAt)));
}
// Two frames so the card is drawn before the (quick, but all at once) building of the world.
const afterPaint = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
function enterMine(line, first) {
  const x = mx();
  showWorldLoading(x.loading, '⛏️');
  afterPaint(() => {
    if (!game || !scene3D) { mineLoading = false; $('#world-loading').hidden = true; return; }
    const mw = new MineWorld(scene3D, { line, gold: !!game.mine?.gold });
    wireMineWorld(mw);
    scene3D.worlds.enter(mw);
    scene3D.mine.park();
    mineBarrierSaid = false;
    hideWorldLoading(1500, () => {
      mineLoading = false;
      const say = first ? x.inMineFirst : line === 1 ? x.inMine2 : x.inMine;
      toast(`⛏️ ${say}`, 4500); speak(say, 1.0);
      if (scene3D.pet?.tamed && mineOnce('dog', 8 * 60 * 1000)) setTimeout(() => { sfxBark(); queueMineMsg(`🐶 ${x.dog}`); }, 2600);
      if (line === 1 && mineOnce('nughint', 5 * 60 * 1000)) queueMineMsg(`✨ ${x.nuggetHint}`);
    });
  });
}
function wireMineWorld(mw) {
  const x = mx(), sparkle = (p, cols, n = 20) => { for (const c of cols) scene3D.particleBurst(p.clone().setY(p.y + 1.2), c, n); };
  mw.onBarrier = (k) => openMineBarrier(k);
  mw.onBats = () => {
    const w = mineState();
    w.bats++;
    sfxBats(); setTimeout(sfxBats, 700);
    mineFloat(mw.cart.position, `🦇 ${x.batFloat}`, '#d8b0ff', 2.6);
    speak(x.bats, 1.05);
    if (scene3D.pet?.tamed) setTimeout(sfxBark, 900);
  };
  mw.onDescent = () => { sfxWhoosh(); speak(x.descent, 1.1); };
  mw.onLake = () => { [1319, 1568, 2093].forEach((f, i) => playTone(f, 0.18, 'sine', 0.05, i * 0.12)); speak(x.lake, 1.0); };
  mw.onJump = () => {
    sfxWhoosh(); launchConfetti();
    mineFloat(mw.cart.position, `🤩 ${x.jumpFloat}`, '#ffd34a', 3);
    sparkle(mw.cart.position, ['#c08aff', '#5af0e6', '#ffd34a']);
    speak(x.jump, 1.05);
  };
  mw.onLand = () => { sfxStomp(); scene3D.particleBurst(mw.cart.position.clone(), '#c8b090', 20); };
  mw.onEnd = (line) => openMineEndWord(line);
  mw.onLift = () => { sfxLift(); speak(x.lift, 1.0); };
  mw.onExit = () => exitMine();
  mw.onDrip = () => sfxDrip();
  // However the mine is left (the lift, the 🏠 button, a new game), the cart is back at the station.
  mw.onLeave = () => {
    mineLoading = false;
    scene3D.mine.finish();
    $('#horn-btn').hidden = true;
    if (spellContext?.type === 'minebarrier') { spellContext = null; $('#spell-modal').hidden = true; }
  };
}
function exitMine() {
  const x = mx();
  if (!mineWorld()) return;
  showWorldLoading(x.loadingBack, '🛒');
  afterPaint(() => {
    if (mineWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100, () => { if (!mineJustDone) queueMineMsg(`🛒 ${x.station}`); mineJustDone = false; });
  });
}
// A barrier: the cart stops, a word lifts the bar.
function openMineBarrier(k) {
  const x = mx();
  if (!mineWorld()) return;
  if (spellContext || !$('#spell-modal').hidden || !$('#world-loading').hidden) { setTimeout(() => openMineBarrier(k), 800); return; }
  mineBarrierWait = 0;
  sfxClunk();
  spellContext = { type: 'minebarrier', k, word: pickWord(levelAt(0)), tries: 0, lead: mineBarrierSaid ? x.barrierLeadShort : x.barrierLead };
  mineBarrierSaid = true;
  openSpellModal(`🚧 ${x.barrierTitle}`, x.barrierInstr, '🔒');
}
function mineBarrierSpelled() {
  const w = mineState(), x = mx();
  w.gates = (w.gates ?? 0) + 1;
  const say = x.open[Math.floor(Math.random() * x.open.length)];
  saveGame();
  return { text: `🔓 ${say}`, say, emoji: '🔓', after: () => { sfxClunk(); sfxStar(); mineWorld()?.openBarrier(); } };
}
function openMineEndWord(line) {
  const x = mx();
  if (!mineWorld()) return;
  if (spellContext || !$('#spell-modal').hidden || !$('#world-loading').hidden) { setTimeout(() => openMineEndWord(line), 800); return; }
  mineEndWait = 0;
  spellContext = { type: 'minecart', line, word: pickWord(levelAt(0)), tries: 0 };
  if (line === 0) openSpellModal(`💎 ${x.treasureTitle}`, x.treasureInstr, '💎');
  else openSpellModal(`🔮 ${x.crystalTitle}`, x.crystalInstr, '🔮');
}
// After the word at the cave: diamonds (line 1) or a crystal (line 2); then on to the lift.
function mineSpelled(ctx) {
  const w = mineState(), x = mx(), mw = mineWorld();
  const back = (ms = 400) => setTimeout(() => mineWorld()?.leaveEnd(), ms);
  const sparkle = (cols) => { if (!mw) return; const p = mw.cart.position.clone(); p.y += 1.4; for (const c of cols) scene3D.particleBurst(p, c, 24); };
  if (ctx.line === 0) {
    w.rides1++;
    game.materials.diamond = (game.materials.diamond ?? 0) + 1;
    progress.stars += 3; game.starsEarned += 3;
    if (w.rides1 >= RIDES1 && !w.helmet) {
      w.helmet = true; mineJustDone = true;
      progress.stars += 10; game.starsEarned += 10;
      unlockCostume('miner');
      costumeState().current = 'miner'; applyCostume();
      saveGame(); saveProgress(); updateGameUI(); renderCraftMenu();
      return { text: `⛏️ ${x.helmet}`, say: x.helmetSay, emoji: '💎', after: () => { sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500); sparkle(['#ffd34a', '#5af0e6', '#ffffff']); back(); if (minePartTwo()) setTimeout(() => onMinePartTwo(true), 9000); } };
    }
    saveGame(); updateGameUI(); renderCraftMenu();
    return { text: `💎 ${x.treasure(Math.min(w.rides1, RIDES1), RIDES1)}`, say: x.treasure(Math.min(w.rides1, RIDES1), RIDES1), emoji: '💎', after: () => { sfxVictory(); sparkle(['#5af0e6', '#9af8ff']); back(); } };
  }
  w.rides2++;
  w.nuggets += mineRideNugs;
  game.materials.crystal = (game.materials.crystal ?? 0) + 1;
  progress.stars += 3; game.starsEarned += 3;
  const k = Math.min(w.rides2, RIDES2), got = mineRideNugs;
  if (w.rides2 >= RIDES2 && !w.gold) {
    w.gold = true; mineJustDone = true;
    progress.stars += 10; game.starsEarned += 10;
    applyMineLook();
    saveGame(); updateGameUI(); renderCraftMenu();
    return { text: `✨ ${x.gold}`, say: x.gold, emoji: '🔮', after: () => { sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 600); sparkle(['#ffd34a', '#fff3a0', '#ffffff']); back(700); } };
  }
  saveGame(); updateGameUI(); renderCraftMenu();
  return { text: `🔮 ${x.crystal(k, RIDES2, got)}`, say: x.crystal(k, RIDES2, got), emoji: '🔮', after: () => { sfxVictory(); sparkle(['#ff8ae0', '#c08aff']); back(); } };
}
function nuggetTouch(obj) {
  const mw = mineWorld(), x = mx();
  if (!mw?.takeNugget(obj.nugget)) return;
  mineRideNugs++;
  progress.stars += 1; game.starsEarned += 1;
  sfxStar(); playTone(1568, 0.1, 'triangle', 0.06, 0.08);
  mineFloat(mw.nuggetPos(obj.nugget), `✨ ${x.nugget}`, '#ffd34a', 0.4);
  if (mineOnce('nug', 7000)) speak(x.nugget, 1.1);
  updateGameUI(); saveGame();
}
function mineHorn() {
  const mw = mineWorld(), r = mw ?? (scene3D?.mine?.riding ? scene3D.mine : null), w = mineState();
  if (!r) return;
  w.horns++;
  sfxHorn();
  if (mw) { sfxHorn(0.45, 0.42); sfxHorn(0.2, 0.84); } // the echo of the tunnels
  mineFloat(r.cart.position, `📯 ${mx().horn}`, '#ffd34a', 2.4);
  if (scene3D.pet?.tamed && Math.random() < 0.6) { setTimeout(sfxBark, 350); scene3D.pet.joy(); }
}
// Rien de muet: the sign of line 2 says when it opens, and where to go first.
function explainMineGate() {
  const w = mineState(), x = mx();
  const open = mineDone1(w) && minePartTwo();
  const msg = open ? x.gateOpen : x.gateLater;
  toast(`🔮 ${msg}`, 5000); speak(msg, 0.95);
  newsTarget = { show: 'minecart', until: performance.now() + 4 * 60 * 1000 }; updateMapPins();
}
function mineGateTouch() {
  mineSync();
  const w = mineState();
  if (mineDone1(w) && minePartTwo() && !scene3D.mine.riding && !mineWorld()) { mineBoard(1); return; }
  explainMineGate();
}
function onMinePartTwo(force = false) {
  const w = game?.mine;
  if (!w?.helmet || mineP2Said || (w.rides2 > 0 && !force)) return;
  mineP2Said = true;
  queueMineMsg(`🔮 ${mx().partTwo}`, undefined, 'pop', 'minecart');
}
function tickMine(dt) {
  if (!game || !scene3D?.mine || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J8');
  mineSync();
  const m = scene3D.mine, w = mineState(), mw = mineWorld();
  applyMineLook();
  if (minePartTwo()) onMinePartTwo();
  const busy = mineBusy();
  // A word at a barrier or at the cave that was left without an answer comes back.
  if (mw?.ride?.stage === 'barrier' && !busy) { mineBarrierWait += dt; if (mineBarrierWait > 6) openMineBarrier(mw.stops[mw.ride.k].k); } else mineBarrierWait = 0;
  if (mw?.ride?.stage === 'end' && !busy) { mineEndWait += dt; if (mineEndWait > 6) openMineEndWord(mw.line); } else mineEndWait = 0;
  $('#horn-btn').hidden = !(m.riding || mw);
  mineGateCool -= dt;
  const p = scene3D.player.position;
  const atGate = !mw && !m.riding && Math.hypot(p.x - MINE_GATE.x, p.z - MINE_GATE.z) < 1.8;
  mineGateDwell = atGate && !busy ? mineGateDwell + dt : 0;
  if (mineGateDwell > 0.8 && mineGateCool <= 0 && !(mineDone1(w) && minePartTwo())) { mineGateCool = 25; mineGateDwell = 0; explainMineGate(); }
  if (mineMsgs.length && !busy && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const msg = mineMsgs.shift();
    toast(msg.text, 4500);
    speak(msg.say, 0.95);
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the trips, the nuggets, written and read.
function mineLines() {
  const w = game?.mine, x = mx(), dx = dtx();
  if (!game || !scene3D?.mine) return [];
  if (!w?.woke) return [`🛒 ${x.name} : ${x.notYet}`];
  const two = minePartTwo();
  const p1 = mineDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : mineDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🛒 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(Math.min(w.rides1, RIDES1), RIDES1)];
  if (two && w.helmet) l.push(x.lines2(Math.min(w.rides2, RIDES2), RIDES2, w.nuggets));
  return l;
}
function mineSpeech() {
  const l = mineLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE MOON (v1.26.3) ===== */
// Next to the mage's tower, a rocket on its launch pad. A word lights the engines, "3, 2, 1…
// Décollage !", and the Moon is loaded as a world of its own (moon.js): low gravity (huge jumps),
// footprints, the island in the black sky. Bip the Moon robot lost three parts in three craters (a word
// each); fallen stars float here and there, some so high you must jump (a word sends each back to the
// sky); a word plants the flag on the rim of the big crater (the astronaut suit). The rocket takes the
// hero home and lands softly on its pad. Spelling only; everything said aloud.
const lx = () => LX[lang] ?? LX.fr;
function moonState() { return game ? (game.moon ??= { visits: 0, parts: [false, false, false], bip: false, flag: false, stars: 0, jumps: 0, launches: 0 }) : null; }
const moonWorld = () => (scene3D?.worlds?.current?.id === 'moon' ? scene3D.worlds.current : null);
let moonMsgs = [], moonLoading = false, moonHome = false, moonVisitStars = 0, moonSaidAt = {}, moonGame = null;
function queueMoonMsg(text, say = text.replace(/^\S+ /, ''), sfx = null) { moonMsgs.push({ text, say, sfx }); }
function moonOnce(key, ms) { const n = performance.now(); if (n - (moonSaidAt[key] ?? -1e9) < ms) return false; moonSaidAt[key] = n; return true; }
function sfxMoonBoing() { playTone(196, 0.3, 'sine', 0.09, 0, 523); playTone(294, 0.22, 'triangle', 0.04, 0.06, 784); }
function sfxShutter() { playTone(2600, 0.02, 'square', 0.05); playNoise({ type: 'highpass', freq: 3000, q: 0.7, volume: 0.12, duration: 0.07, delay: 0.03 }); playTone(1900, 0.02, 'square', 0.04, 0.09); }
function sfxCountBeep(hi) { playTone(hi ? 1320 : 880, hi ? 0.3 : 0.14, 'square', 0.05); }
function sfxLaunch() { playNoise({ type: 'lowpass', freq: 160, q: 0.7, volume: 0.22, duration: 2.6 }); playTone(55, 2.4, 'sawtooth', 0.04, 0.8, 90); }
function sfxRobot() { [1568, 2093, 1760, 2349].forEach((f, i) => playTone(f, 0.07, 'square', 0.03, i * 0.09)); }
function sfxStarUp() { [1568, 2093, 2637, 3136].forEach((f, i) => playTone(f, 0.12, 'sine', 0.05, i * 0.07)); }
function applyMoonLook() {
  const r = scene3D?.rocket, x = lx();
  if (r && r.obj.labelText !== x.rocket) { r.obj.labelText = x.rocket; scene3D.setSpotMaterial(r.obj, 'talk', x.rocket); }
}
function moonSync() {
  if (!scene3D?.rocket || moonGame === game) return;
  moonGame = game; moonMsgs = []; moonLoading = false; moonHome = false;
  if (moonWorld()) scene3D.worlds.leave();
  scene3D.rocket.stop();
  applyMoonLook();
}
// Touch the rocket: a word lights the engines.
function rocketTouch() {
  moonSync();
  const r = scene3D.rocket, x = lx(), w = moonState();
  if (r.riding || moonLoading || scene3D.worlds.current || spellContext || !$('#spell-modal').hidden) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  spellContext = { type: 'rocket', word: pickWord(levelAt(0)), tries: 0, lead: w.launches ? x.launchLeadShort : x.launchLead };
  openSpellModal(`🚀 ${x.launchTitle}`, x.launchInstr, '🚀');
}
// "3, 2, 1… Décollage !": big numbers, beeps, the rumble, said aloud.
function countdown(sayText) {
  speak(sayText, 0.85);
  sfxLaunch();
  ['3', '2', '1', `🚀 ${lx().launchTitle}`].forEach((n, i) => setTimeout(() => {
    sfxCountBeep(i === 3);
    const p = scene3D?.getPlayerScreenPosition?.();
    if (p) showFloatingText(p.x, p.y - 140, n, '#ffd34a');
  }, 400 + i * 900));
}
function startLaunch() {
  const w = moonState(), r = scene3D.rocket;
  if (r.riding || moonLoading || scene3D.worlds.current) return;
  w.launches++;
  moonLoading = true;
  newsTarget = null; updateMapPins();
  playSinceWord = 0;
  countdown(lx().countSay);
  r.launch(() => enterMoon());
  saveGame();
}
function enterMoon() {
  const x = lx(), w = moonState();
  showWorldLoading(x.loading, '🚀');
  afterPaint(() => {
    if (!game || !scene3D) { moonLoading = false; $('#world-loading').hidden = true; return; }
    const first = !w.visits;
    w.visits++;
    moonVisitStars = 0;
    const mw = new MoonWorld(scene3D, { state: w, helmet: costumeState().current !== 'astronaut' });
    scene3D.worlds.enter(mw);
    wireMoonWorld(mw);
    scene3D.rocket.park();
    saveGame();
    hideWorldLoading(1500, () => {
      moonLoading = false;
      const say = first ? x.arriveFirst : x.arrive;
      toast(`🌙 ${say}`, 5000); speak(say, 0.95);
      defiMsgAt = performance.now() + 3500;
      if (!w.bip) { const n = w.parts.filter((p) => !p).length; queueMoonMsg(`🤖 ${n === PARTS ? x.bipHello : x.bipWait(n)}`, undefined, 'bip'); }
    });
  });
}
function wireMoonWorld(mw) {
  const x = lx(), w = moonState();
  for (const [o, label] of [[mw.homeObj, x.home], [mw.bipObj, x.bip], [mw.flagObj, x.flag]]) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  mw.onJump = () => {
    w.jumps++;
    sfxMoonBoing();
    if (moonOnce('jump', 10 * 60 * 1000)) { toast(`🌙 ${x.jumpFirst}`, 3500); speak(x.jumpFirst, 1.05); }
  };
  mw.onStar = (i) => openMoonStar(i);
  mw.onBipFall = () => { sfxStomp(); mineFloat(mw.bip.position, '🤖 Oups !', '#9af8ff', 1.6); };
  mw.onEdge = () => { if (moonOnce('edge', 20000)) { toast(`🌙 ${x.hint}`, 3500); speak(x.hint, 1.0); } };
  // However the Moon is left (the rocket, the 🏠 button, a new game), the hero comes back to the pad.
  mw.onLeave = () => {
    moonLoading = false;
    if (spellContext && ['moonpart', 'moonstar', 'moonflag'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    if (moonHome) { moonHome = false; scene3D.rocket.landBack(); } else scene3D.rocket.finish();
  };
}
function goHome() {
  const mw = moonWorld();
  if (!mw || mw.lift || moonLoading) return;
  moonLoading = true;
  countdown(lx().homeSay);
  mw.liftOff(() => exitMoon());
}
function exitMoon() {
  const x = lx();
  if (!moonWorld()) return;
  showWorldLoading(x.loadingBack, '🌍');
  afterPaint(() => {
    moonHome = true;
    scene3D.rocket.onLanded = () => { scene3D.rocket.onLanded = null; toast(`🚀 ${x.landed}`, 3500); speak(x.landed, 1.0); };
    if (moonWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100);
  });
}
function bipTalk() {
  const mw = moonWorld(), w = moonState(), x = lx();
  if (!mw) return;
  sfxRobot();
  const n = w.parts.filter((p) => !p).length;
  const say = !w.bip ? (n === PARTS ? x.bipHello : x.bipWait(n)) : x.bipHappy[Math.floor(Math.random() * x.bipHappy.length)];
  toast(`🤖 ${say}`, 4500); speak(say, 1.0);
  if (w.bip) mw.bipHop += 1.5;
}
function moonBusy() { return mineBusy(true) || !!moonWorld()?.lift; }
function openMoonPart(k) {
  const x = lx(), w = moonState();
  if (!moonWorld() || w.parts[k] || moonBusy()) return;
  spellContext = { type: 'moonpart', part: k, word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`${x.partEmoji[k]} ${x.partTitle}`, x.partInstr, x.partEmoji[k]);
}
function starTap(i) {
  const mw = moonWorld(), x = lx();
  const st = mw?.starList[i];
  if (!st || st.got || st.pending) return;
  if (st.pos.y - (scene3D.player.position.y + 0.9) > 1.6) { if (moonOnce('starjump', 6000)) { toast(`⭐ ${x.starJump}`, 3500); speak(x.starJump, 1.0); } return; }
  st.pending = true;
  openMoonStar(i);
}
function openMoonStar(i) {
  const x = lx(), mw = moonWorld();
  const st = mw?.starList[i];
  if (!st || st.got) return;
  if (moonBusy()) { setTimeout(() => openMoonStar(i), 800); return; }
  spellContext = { type: 'moonstar', star: i, word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`⭐ ${x.starTitle}`, x.starInstr, '⭐');
}
function openMoonFlag() {
  const x = lx(), w = moonState();
  if (!moonWorld() || moonBusy()) return;
  if (w.flag) { toast(`🚩 ${x.flagAgain}`, 3500); speak(x.flagAgain, 1.0); return; }
  spellContext = { type: 'moonflag', word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`🚩 ${x.flagTitle}`, x.flagInstr, '🚩');
}
// After a word: the engines, a part for Bip, a star back to the sky, the flag.
function moonSpelled(ctx) {
  const x = lx(), w = moonState(), mw = moonWorld();
  if (ctx.type === 'rocket') return { text: `🚀 ${x.engines}`, say: x.engines, emoji: '🚀', after: () => startLaunch() };
  if (ctx.type === 'moonpart') {
    const k = ctx.part;
    w.parts[k] = true;
    progress.stars += 2; game.starsEarned += 2;
    const n = w.parts.filter(Boolean).length, done = n >= PARTS && !w.bip;
    if (done) w.bip = true;
    saveGame(); updateGameUI();
    const say = x.partGot(x.partNames[k], n, PARTS);
    return { text: `${x.partEmoji[k]} ${say}`, say, emoji: x.partEmoji[k], after: () => {
      sfxStar(); mw?.givePart(k);
      if (done) setTimeout(() => { mw?.fixBip(); sfxRobot(); setTimeout(sfxRobot, 400); launchConfetti(); toast(`🤖 ${x.bipFixed}`, 5000); speak(x.bipFixed, 1.0); }, 1300);
    } };
  }
  if (ctx.type === 'moonstar') {
    w.stars++; moonVisitStars++;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    const k = moonVisitStars, say = x.starGot(Math.min(k, STARS), STARS);
    return { text: `⭐ ${say}`, say, emoji: '⭐', after: () => {
      sfxStarUp(); mw?.sendStar(ctx.star);
      if (k === STARS) queueMoonMsg(`✨ ${x.starsAll}`, undefined, 'victory');
    } };
  }
  // The flag.
  w.flag = true;
  progress.stars += 10; game.starsEarned += 10;
  unlockCostume('astronaut');
  costumeState().current = 'astronaut'; applyCostume();
  saveGame(); saveProgress(); updateGameUI(); renderCraftMenu();
  return { text: `🚩 ${x.flagDone}`, say: x.flagDone, emoji: '🧑‍🚀', after: () => { mw?.plantFlag(); sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500); } };
}
function tickMoon() {
  if (!game || !scene3D?.rocket || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  moonSync();
  applyMoonLook();
  if (moonMsgs.length && !mineBusy() && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = moonMsgs.shift();
    toast(m.text, 5000);
    speak(m.say, 0.95);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'bip') sfxRobot();
  }
}

/* ===== CHRONOS ET RECORDS (J9) ===== */
// Session 1: at the start of the lava course, the big stopwatch on its chequered arch. A word wakes it
// up (wow: it rings, fireworks, Fer raises the flag at the finish), then each run: "3, 2, 1…", a starting
// word (the world is paused while it is spelled), "Partez !" and the clock runs (paused during any word)
// until the finish pillar, where Fer waves the chequered flag so hard he spins and falls on his bottom
// (Bong!). Alaric comments like on TV. A word wins the medal (bronze, silver, gold, from the time); the
// best one hangs on the hero's chest. A see-through ghost replays the best run. Three medals end part 1.
// Session 2 (part 2 of J9): the "voler" power (the jump button climbs), and the flight race from the
// take-off pad through 8 rings round the village, against your ghost and Alaric's (slower each time he
// wins). A word per ring kept on landing (as in J5), then the medal word; beating Alaric = champion outfit.
const chx = () => CHX[lang] ?? CHX.fr;
function chronoState() {
  if (!game) return null;
  const e = () => ({ runs: 0, medals: { gold: 0, silver: 0, bronze: 0 }, best: null, top: [], ghost: null });
  return (game.chrono ??= { woke: false, lava: e(), fly: { ...e(), kept: [] }, alaric: { beaten: false, losses: 0 }, falls: 0, bongs: 0 });
}
const chronoPartTwo = () => releasePart(9) === 2;
const medalCount = (c) => (c ? c.medals.gold + c.medals.silver + c.medals.bronze : 0);
const chronoDone1 = (w = game?.chrono) => medalCount(w?.lava) >= MEDALS1;
const chronoDone2 = (w = game?.chrono) => medalCount(w?.fly) >= 1 && !!w?.alaric?.beaten;
const chronoFlyOpen = () => chronoPartTwo() && chronoDone1();
let chronoMsgs = [], chronoP2Said = false, chronoHold = false, chronoSeq = null, chronoSaidAt = {}, chronoGame = null, chronoFlyPending = null, chronoHudUntil = 0, chronoPadDwell = 0, chronoPadCool = 0, chronoFinishing = false;
function queueChronoMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null) { chronoMsgs.push({ text, say, sfx, show }); }
function chronoOnce(key, ms) { const n = performance.now(); if (n - (chronoSaidAt[key] ?? -1e9) < ms) return false; chronoSaidAt[key] = n; return true; }
function sfxAlarmBell() { for (let i = 0; i < 10; i++) playTone(i % 2 ? 1760 : 1568, 0.05, 'square', 0.05, i * 0.06); }
function sfxWhistle() { playTone(2300, 0.18, 'sine', 0.09, 0, 2600); playTone(2300, 0.32, 'sine', 0.09, 0.22, 2500); }
function sfxCountTick(hi) { playTone(hi ? 1175 : 784, hi ? 0.3 : 0.14, 'square', 0.05); }
function chronoFloat(pos, text, color = '#ffd34a', dy = 2.4) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function chronoBusy(spellOnly = false) {
  if (!$('#spell-modal').hidden || spellContext) return true;
  if (spellOnly) return false;
  return worldPaused() || knocking || bossFight || !!scene3D?.worlds?.current;
}
const BEST_ORDER = ['bronze', 'silver', 'gold'];
function bestMedal(w = game?.chrono) {
  let best = null;
  for (const c of [w?.lava, w?.fly]) for (const m of BEST_ORDER) if ((c?.medals[m] ?? 0) > 0 && BEST_ORDER.indexOf(m) > BEST_ORDER.indexOf(best)) best = m;
  return best;
}
function applyChronoLook() {
  const c = scene3D?.chrono, w = game?.chrono, x = chx();
  if (!c) return;
  for (const [o, label] of [[c.gobj, x.gate], [c.bobj, x.board], [c.pobj, x.pad]]) if (o.labelText !== label) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  c.setRings(chronoFlyOpen(), w?.fly?.kept ?? []);
  const m = bestMedal(w);
  if (c.medalKind !== m) c.setMedal(m);
  const key = JSON.stringify([w?.lava?.top ?? [], w?.fly?.top ?? []]);
  if (c.boardKey !== key) { c.boardKey = key; c.drawBoard({ lava: w?.lava?.top ?? [], fly: w?.fly?.top ?? [] }); }
}
function setupChrono() {
  const c = scene3D?.chrono;
  if (!c || c.wired) return;
  c.wired = true;
  c.onTime = (tt) => { const h = $('#chrono-hud'); if (h) { h.hidden = false; h.textContent = `⏱️ ${fmtTime(tt, lang)}`; } };
  c.onBong = () => { const w = chronoState(); w.bongs++; sfxBong(); setTimeout(sfxBong, 180); chronoFloat(c.fer.position, 'Bong !', '#ffd6a0', 1.6); if (game.pet?.tamed) setTimeout(sfxBark, 400); };
  c.onRing = (i) => chronoRing(i);
  c.onAlaricIn = () => { if (!chronoFinishing) { toast(`👻 ${lang === 'en' ? 'Alaric’s ghost is in!' : 'Le fantôme d’Alaric est arrivé !'}`, 2500); playTone(392, 0.3, 'sine', 0.05, 0, 330); } };
}
function chronoSync() {
  const c = scene3D?.chrono;
  if (!c || chronoGame === game) return;
  chronoGame = game; chronoMsgs = []; chronoP2Said = false; chronoHold = false; chronoSeq = null; chronoFlyPending = null; chronoFinishing = false;
  if (c.race) c.stopRace();
  const h = $('#chrono-hud'); if (h) h.hidden = true;
  c.boardKey = null;
  applyChronoLook();
}
// Touch the big stopwatch: the first time, a word wakes it up; then a run starts.
function chronoGateTouch() {
  setupChrono(); chronoSync();
  const w = chronoState(), c = scene3D.chrono, x = chx();
  if (c.race?.course === 'lava') { if (chronoOnce('running', 4000)) { toast(`⏱️ ${x.running}`, 2500); speak(x.running, 1.05); } return; }
  if (c.race || chronoSeq || chronoFinishing || chronoBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!w.woke) {
    spellContext = { type: 'chrono', mode: 'wake', word: pickWord(levelAt(0)), tries: 0, lead: x.wakeLead };
    openSpellModal(`⏱️ ${x.wakeTitle}`, x.wakeInstr, '⏱️');
    return;
  }
  beginChronoCountdown('lava');
}
function chronoWake() {
  const c = scene3D.chrono, x = chx(), w = chronoState();
  w.woke = true;
  c.wake();
  sfxAlarmBell(); setTimeout(sfxVictory, 700); launchConfetti();
  toast(`⏱️ ${x.wake}`, 7000); speak(x.wake, 0.95);
  newsTarget = null; updateMapPins();
  saveGame();
  chronoSeq = 'wake';
  setTimeout(() => { if (chronoSeq === 'wake') { chronoSeq = null; beginChronoCountdown('lava'); } }, window.__se?.chronoFast ? 1500 : 8500);
}
// "Trois… deux… un…" (big numbers, beeps, said aloud), then the starting word.
function beginChronoCountdown(course) {
  const c = scene3D.chrono, x = chx(), g0 = game;
  chronoSeq = course; chronoHold = true; scene3D.inputLocked = true;
  newsTarget = null; updateMapPins();
  if (course === 'lava') {
    scene3D.teleport(START.x, START.z, Math.PI);
    scene3D.lavaIndex = -1; scene3D.lavaLastRole = null;
  } else scene3D.teleport(PAD.x, PAD.z, Math.atan2(FLY_RINGS[0].x - PAD.x, FLY_RINGS[0].z - PAD.z));
  scene3D.pet?.catchUp();
  speak(x.count, 0.85);
  ['3', '2', '1'].forEach((n, i) => setTimeout(() => {
    if (game !== g0) return;
    sfxCountTick(false);
    const p = scene3D?.getPlayerScreenPosition?.();
    if (p) showFloatingText(p.x, p.y - 140, n, '#ffd34a');
  }, 300 + i * 900));
  setTimeout(() => {
    if (game !== g0 || chronoSeq !== course) return;
    const open = () => {
      if (game !== g0 || chronoSeq !== course) return;
      if (chronoBusy(true)) { setTimeout(open, 600); return; }
      spellContext = { type: 'chrono', mode: 'start', course, word: pickWord(levelAt(0)), tries: 0, lead: x.startLead };
      openSpellModal(`🏁 ${x.startTitle}`, x.startInstr, course === 'fly' ? '🕊️' : '🏁');
    };
    open();
  }, window.__se?.chronoFast ? 900 : 3000);
}
function chronoStartRun(course, ctx) {
  const c = scene3D.chrono, x = chx(), w = chronoState();
  chronoSeq = null; chronoHold = false; chronoFinishing = false;
  sfxWhistle();
  const p = scene3D.getPlayerScreenPosition?.();
  if (p) showFloatingText(p.x, p.y - 140, `🏁 ${x.go}`, '#ffffff');
  const cw = w[course];
  cw.runs++;
  if (course === 'lava') {
    scene3D.lavaIndex = -1; scene3D.lavaLastRole = null;
    c.startRace('lava', { ghost: cw.ghost });
    speak(`${x.goSay}${cw.ghost?.length ? ` ${x.ghostToo}` : ''}`, 1.0);
  } else {
    const alaricTime = ALARIC_TIME + ALARIC_SLOWER * Math.min(4, w.alaric.losses);
    scene3D.powers.give('fly', ctx.word?.word ?? '', FLY_RACE_TIME);
    powerLastSec = -1; sfxPowerUp(); updatePowerHud();
    c.startRace('fly', { ghost: cw.ghost, alaricTime });
    chronoFlyPending = null;
    scene3D.jump();
    newsTarget = { show: { x: FLY_RINGS[0].x, z: FLY_RINGS[0].z }, until: performance.now() + 4 * 60 * 1000 }; updateMapPins();
    speak(`${x.goFly}${cw.ghost?.length ? ` ${x.ghostToo}` : ''} ${x.alaricToo}`, 1.0);
  }
  saveGame();
}
const chronoLavaRace = () => (scene3D?.chrono?.race?.course === 'lava' && !scene3D.chrono.race.done ? scene3D.chrono.race : null);
// A flag (or the finish) of the lava course during a run: Alaric comments like on TV.
function chronoLavaPillar(role) {
  const r = chronoLavaRace();
  if (!r) return;
  const i = LAVA_FLAGS.indexOf(role);
  if (i >= 0 && (r.cp == null || i > LAVA_FLAGS.indexOf(r.cp))) {
    r.cp = role;
    const line = chx().tv[i] ?? chx().tv[0];
    speak(line, 1.1);
    chronoFloat(scene3D.player.position, `📣 ${line}`, '#ffffff', 2.6);
  }
  if (role === 'finish') chronoFinishLava();
}
// A fall in the lava during a run: Fer hides his eyes; back to the last flag of this run.
function chronoFall() {
  const w = chronoState(), x = chx();
  w.falls++;
  scene3D.chrono.coverEyes();
  toast(`🙈 ${x.fall}`, 3500); speak(x.fall, 1.05);
}
function chronoFinishLava() {
  const c = scene3D.chrono, x = chx();
  const r = c.race;
  r.done = true;
  const t = r.t;
  const res = c.stopRace();
  chronoFinishing = true;
  chronoHudUntil = performance.now() + 9000;
  c.onTime(t);
  c.spinFall();
  sfxVictory(); launchConfetti();
  const p = scene3D.player.position;
  for (let k = 0; k < 3; k++) setTimeout(() => scene3D.particleBurst(p.clone().setY(p.y + 2), ['#ffd36a', '#ffffff', '#ff7a1e'][k], 26), k * 250);
  toast(`🏁 ${x.finish(Math.round(t))}`, 6500);
  speak(x.finish(Math.round(t)), 1.0);
  setTimeout(() => openChronoMedal('lava', t, res.rec), window.__se?.chronoFast ? 3800 : 6500);
}
function openChronoMedal(course, t, rec, extra = {}) {
  const x = chx();
  if (chronoBusy(true)) { setTimeout(() => openChronoMedal(course, t, rec, extra), 700); return; }
  const medal = medalFor(course, t);
  spellContext = { type: 'chrono', mode: 'medal', course, medal, t, rec, ...extra, word: pickWord(levelAt(0)), tries: 0, lead: x.medalLead(medal) };
  openSpellModal(`${x.medalEmoji[medal]} ${x.medalTitle(medal)}`, x.medalInstr(medal), x.medalEmoji[medal]);
}
// A ring of the flight race (in order): a word keeps it on landing (if not kept yet).
function chronoRing(i) {
  const c = scene3D.chrono, x = chx(), w = chronoState();
  sfxRing();
  const k = i + 1;
  floatAbove(x.ring(k).replace(/^\S+ /, '⭕ '), '#ffe08a');
  speak(x.ringTv[k] ?? x.ring(k).replace(/^\S+ /, ''), 1.1);
  scene3D.powers.refill(Math.min(FLY_RACE_TIME, (scene3D.powers.power?.left ?? 0) + 8));
  const r = c.race;
  if (r) { r.rings ??= []; if (!w.fly.kept.includes(i)) r.rings.push(i); }
  if (k < FLY_RINGS.length) { newsTarget = { show: { x: FLY_RINGS[k].x, z: FLY_RINGS[k].z }, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  // The last ring: the time stops; land, then the words.
  r.done = true;
  const t = r.t, alaricTime = r.alaricTime, alaricIn = !!r.alaricIn;
  const res = c.stopRace();
  chronoFinishing = true;
  chronoHudUntil = performance.now() + 9000;
  c.onTime(t);
  newsTarget = null; updateMapPins();
  chronoFlyPending = { finished: true, t, rec: res.rec, alaricTime, alaricIn, rings: res.rings ?? [] };
  const pw = scene3D.powers.power;
  if (pw) pw.left = Math.min(pw.left, 3);
  sfxVictory(); launchConfetti();
  toast(`🏁 ${x.flyFinish(Math.round(t))}`, 5000);
  setTimeout(() => speak(x.flyFinish(Math.round(t)), 1.0), 900);
}
// Landed after a flight race (finished or not): a word per ring to keep, then the medal word.
function chronoLanded() {
  const fp = chronoFlyPending;
  chronoFlyPending = null;
  const rings = [...new Set(fp.rings)].filter((i) => !chronoState().fly.kept.includes(i));
  if (rings.length) { openChronoRingWord(rings, fp); return; }
  if (fp.finished) openChronoMedal('fly', fp.t, fp.rec, { alaricTime: fp.alaricTime });
  else chronoFinishing = false;
}
function openChronoRingWord(queue, fp) {
  const x = chx();
  if (chronoBusy(true)) { setTimeout(() => openChronoRingWord(queue, fp), 700); return; }
  spellContext = { type: 'chrono', mode: 'ring', ring: queue[0], queue: queue.slice(1), fp, word: pickWord(levelAt(0)), tries: 0 };
  openSpellModal(`⭕ ${x.pad.replace(/^\S+ /, '')}`, x.landInstr(queue[0] + 1), '⭕');
}
// After a word of the stopwatch: the result shown in the spelling window.
function chronoSpelled(ctx) {
  const w = chronoState(), x = chx(), c = scene3D.chrono;
  if (ctx.mode === 'wake') return { text: `⏱️ ${lang === 'en' ? 'Ring-ring!' : 'Driiing !'}`, say: lang === 'en' ? 'Ring-ring!' : 'Driiing !', after: () => chronoWake() };
  if (ctx.mode === 'start') return { text: `🏁 ${x.go}`, say: x.go, after: () => chronoStartRun(ctx.course, ctx) };
  if (ctx.mode === 'ring') {
    if (!w.fly.kept.includes(ctx.ring)) w.fly.kept.push(ctx.ring);
    progress.stars += 2; game.starsEarned += 2;
    applyChronoLook(); saveGame(); updateGameUI();
    const text = x.ringKept(w.fly.kept.length);
    const after = ctx.queue.length ? () => openChronoRingWord(ctx.queue, ctx.fp) : ctx.fp.finished ? () => openChronoMedal('fly', ctx.fp.t, ctx.fp.rec, { alaricTime: ctx.fp.alaricTime }) : () => { chronoFinishing = false; queueChronoMsg(`🕊️ ${x.flyBack}`, undefined, null, 'flypad'); };
    return { text, say: text.replace(/^\S+ /, ''), after };
  }
  // The medal.
  const cw = w[ctx.course], m = ctx.medal, t = Math.round(ctx.t * 10) / 10;
  const wasDone1 = chronoDone1(w);
  cw.medals[m]++;
  const prev = cw.best, record = prev == null || t < prev;
  if (record) { cw.best = t; cw.ghost = ctx.rec?.length ? ctx.rec : cw.ghost; }
  cw.top = addTop(cw.top, t, m);
  const stars = { gold: 8, silver: 5, bronze: 3 }[m];
  progress.stars += stars; game.starsEarned += stars;
  const name = x.medalName[m];
  let text = x.medalGot(x.medalEmoji[m], name, fmtTime(t, lang)), say = x.medalSay(name, Math.round(t));
  if (record) { text += ` ${x.record}`; say += ` ${x.record}`; }
  if (record && prev != null) { text += ` ${x.ghostBeat}`; say += ` ${x.ghostBeat}`; }
  const tip = m !== 'gold' ? x.next[m](MEDALS[ctx.course][m === 'bronze' ? 'silver' : 'gold']) : '';
  if (tip) { text += ` ${tip}`; say += ` ${tip}`; }
  let afterExtra = null;
  if (ctx.course === 'fly') {
    if (t < ctx.alaricTime) {
      if (!w.alaric.beaten) {
        w.alaric.beaten = true;
        unlockCostume('racer');
        costumeState().current = 'racer'; applyCostume(); saveProgress();
        text += ` 👻 ${x.alaricWin}`; say += ` ${x.alaricWin}`;
      } else { text += ` 👻 ${x.alaricAgain}`; say += ` ${x.alaricAgain}`; }
    } else {
      w.alaric.losses++;
      afterExtra = () => queueChronoMsg(`👻 ${x.alaricLose}`, undefined, 'pouet');
    }
  }
  applyChronoLook(); saveGame(); updateGameUI();
  const after = () => {
    chronoFinishing = false;
    sfxVictory(); launchConfetti();
    c.cheer(2.5);
    afterExtra?.();
    if (ctx.course === 'lava') {
      // Back to the start, for another run.
      const fade = $('#sleep-fade');
      setTimeout(() => {
        if (c.race || chronoSeq) return;
        fade.hidden = false; fade.classList.remove('is-out');
        setTimeout(() => {
          scene3D.teleport(START.x, START.z + 1.2, Math.PI);
          scene3D.lavaIndex = -1; scene3D.lavaLastRole = null;
          scene3D.pet?.catchUp();
          fade.classList.add('is-out');
          setTimeout(() => { fade.hidden = true; }, 700);
        }, 600);
      }, 1400);
      if (!wasDone1 && chronoDone1(w)) { queueChronoMsg(`🏆 ${x.done1}`, undefined, 'victory'); if (chronoPartTwo()) onChronoPartTwo(true); }
      else queueChronoMsg(`⏱️ ${x.back}`);
    } else if (!afterExtra) queueChronoMsg(`🕊️ ${x.flyBack}`, undefined, null, 'flypad');
    else queueChronoMsg(`🕊️ ${x.flyBack}`, undefined, null, 'flypad');
  };
  return { text, say, emoji: x.medalEmoji[m], after };
}
function recordsTouch() {
  const w = chronoState(), x = chx();
  const list = (c) => (c.top.length ? c.top.map((e) => x.secs(Math.round(e.t))).join(', ') : x.none);
  sfxPop();
  const say = x.boardSay(list(w.lava), list(w.fly));
  toast(`🏆 ${say}`, 6000); speak(say, 0.95);
}
function flyPadTouch() {
  setupChrono(); chronoSync();
  const c = scene3D.chrono;
  if (!chronoFlyOpen()) { explainFlyPad(); return; }
  if (c.race || chronoSeq || chronoFlyPending || chronoFinishing || chronoBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  beginChronoCountdown('fly');
}
function explainFlyPad() {
  const x = chx(), done1 = chronoDone1();
  const msg = done1 ? x.padSoon : x.padLater;
  playTone(520, 0.1, 'triangle', 0.06); playTone(660, 0.12, 'triangle', 0.06, 0.1);
  toast(`🕊️ ${msg}`, 6000); speak(msg, 0.95);
  if (!done1) { newsTarget = { show: 'chrono', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function onChronoPartTwo(force = false) {
  const w = game?.chrono;
  if (!chronoDone1(w) || chronoP2Said || (chronoDone2(w) && !force)) return;
  chronoP2Said = true;
  applyChronoLook();
  if (chronoDone2(w)) return;
  queueChronoMsg(`🕊️ ${chx().partTwo}`, undefined, 'pop', 'flypad');
}
function tickChrono(dt) {
  if (!game || !scene3D?.chrono || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J9');
  setupChrono(); chronoSync();
  const c = scene3D.chrono, w = chronoState(), x = chx();
  applyChronoLook();
  if (chronoPartTwo()) onChronoPartTwo();
  const busy = chronoBusy();
  // The clock on screen: during a run, and a few seconds after the finish.
  const hud = $('#chrono-hud');
  if (hud && !c.race && performance.now() > chronoHudUntil) hud.hidden = true;
  // The flight race: the power ran out before the last ring (the race is over), or the landing.
  if (c.race?.course === 'fly' && scene3D.power !== 'fly') {
    const res = c.stopRace();
    chronoFlyPending = { finished: false, rings: res.rings ?? [] };
    chronoFinishing = true;
    newsTarget = null; updateMapPins();
    queueChronoMsg(`🕊️ ${x.flyOver(res.next)}`, undefined, null, 'flypad');
  }
  // A lava run left halfway (the hero went somewhere else, or it is really long): it stops.
  const lr = chronoLavaRace();
  if (lr && (Math.hypot(scene3D.player.position.x - (LAVA.x0 + LAVA.x1) / 2, scene3D.player.position.z - (LAVA.z0 + LAVA.z1) / 2) > 32 || lr.t > 300)) {
    c.stopRace();
    toast(`⏱️ ${x.abandon}`, 4000); speak(x.abandon, 1.0);
  }
  if (chronoFlyPending && scene3D.onGround && scene3D.power !== 'fly' && !busy && !spellContext) chronoLanded();
  // Rien de muet: standing on the take-off pad before it opens says what it is for.
  chronoPadCool -= dt;
  const p = scene3D.player.position;
  const onPad = Math.hypot(p.x - PAD.x, p.z - PAD.z) < 2.2;
  chronoPadDwell = onPad && !busy ? chronoPadDwell + dt : 0;
  if (chronoPadDwell > 0.8 && chronoPadCool <= 0 && !chronoFlyOpen()) { chronoPadCool = 25; chronoPadDwell = 0; explainFlyPad(); }
  if (chronoMsgs.length && !busy && !c.race && !chronoSeq && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = chronoMsgs.shift();
    toast(m.text, 5000);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop(); else if (m.sfx === 'pouet') sfxPouet();
  }
}
// The journal: the two parts, the medals and records, the rings kept and Alaric's ghost, written and read.
function chronoLines() {
  const w = game?.chrono, x = chx(), dx = dtx();
  if (!game || !scene3D?.chrono) return [];
  if (!w?.woke) return [`⏱️ ${x.name} : ${x.notYet}`];
  const two = chronoPartTwo();
  const p1 = chronoDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : chronoDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const best = (c) => (c.best != null ? fmtTime(c.best, lang) : x.none);
  const l = [`⏱️ ${x.name} — ${dx.part(p1, p2)}`, x.lines1(medalCount(w.lava), best(w.lava))];
  if (two && chronoDone1(w)) l.push(x.lines2(w.fly.kept.length, best(w.fly), w.alaric.beaten));
  return l;
}
function chronoSpeech() {
  const l = chronoLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2')).replace(/(\d+)[,.](\d) s\b/g, (m, a) => (lang === 'en' ? `${a} seconds` : `${a} secondes`))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== LA CHASSE AU TRÉSOR DU PIRATE (J10) ===== */
// Session 1: on the beach by the wreck, the captain's trunk. A word opens it (wow: gold, the torn treasure
// map, and Pistache the pirate parrot flies down from the mast onto the hero's shoulder). The parrot says
// each clue aloud, with the picture of the place (spelling only: nothing to read), and the golden arrow
// shows the way. At each place, a red X: a word to dig (a chest comes out of the sand), a word for its
// padlock (a piece of the map). Three pieces end part 1. The parrot shouts the word just spelled
// ("COFFRE ! COFFRE !"). Session 2 (part 2 of J10): pieces 4 and 5, then the 6th clue: the cross is under
// the sea. At the end of the pier, the diving bell goes down to the reef (a world of its own, reef.js): a
// whale over the bell, a giant turtle, three giant oysters (a word each: a pearl), the sunken chest (a
// word: gold, and a pirate eye patch for the dog). The places and the oysters change every day.
const pix = () => PX[lang] ?? PX.fr;
function pirateState() { return game ? (game.pirate ??= { woke: false, step: 0, order: null, dug: false, pieces: 0, hunts: 0, done1: false, done2: false, parrot: false, pearls: 0, dives: 0, patch: false, digs: 0, echoes: 0 }) : null; }
const pirPartTwo = () => releasePart(10) === 2;
// Waiting for part 2: three pieces found, the rest of the hunt opens at the next return.
const pirWaiting = (w = game?.pirate) => w?.step === PIECES1 + 1 && !pirPartTwo();
const reefWorld = () => (scene3D?.worlds?.current?.id === 'reef' ? scene3D.worlds.current : null);
let pirMsgs = [], pirGame = null, pirP2Said = false, pirSaidAt = {}, pirSpotKey = null, pirLoading = false, pirHome = false, pirStopWait = 0, pirBellDwell = 0, pirBellCool = 0, pirHereSaid = null, pirReefDone = null, pirHold = null;
function queuePirMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, card = null) { pirMsgs.push({ text, say, sfx, show, card }); }
function pirOnce(key, ms) { const n = performance.now(); if (n - (pirSaidAt[key] ?? -1e9) < ms) return false; pirSaidAt[key] = n; return true; }
function sfxSquawk() { playTone(1400, 0.09, 'sawtooth', 0.05, 0, 900); playTone(1700, 0.12, 'sawtooth', 0.05, 0.12, 1000); playNoise({ type: 'highpass', freq: 1800, q: 0.8, volume: 0.05, duration: 0.18 }); }
function sfxDig() { for (let i = 0; i < 3; i++) playNoise({ type: 'lowpass', freq: 700, q: 0.9, volume: 0.16, duration: 0.12, delay: i * 0.22 }); }
function sfxSplash() { playNoise({ type: 'bandpass', freq: 900, q: 0.4, volume: 0.2, duration: 0.7 }); for (let i = 0; i < 5; i++) playTone(500 + i * 140, 0.06, 'sine', 0.04, 0.3 + i * 0.09, 900 + i * 160); }
function sfxWhale() { playTone(180, 1.4, 'sine', 0.09, 0, 320); playTone(320, 1.1, 'sine', 0.06, 1.2, 150); }
function sfxCoins() { for (let i = 0; i < 8; i++) playTone(1800 + (i % 3) * 300, 0.06, 'triangle', 0.05, i * 0.07); }
function pirFloat(pos, text, color = '#ffd34a', dy = 2) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function pirBusy(spellOnly = false) {
  if (!$('#spell-modal').hidden || spellContext || !$('#world-loading').hidden) return true;
  if (spellOnly) return false;
  return !$('#dialog').hidden || !$('#news-modal').hidden || !$('#journal-modal').hidden || !$('#collect-modal').hidden || !$('#travel-modal').hidden || $('#quest-modal')?.hidden === false || knocking || bossFight;
}
// The place of the current clue (null when no clue is out: before the trunk, waiting, or at the sea).
function pirSpotId(w = game?.pirate) { return w && w.step >= 1 && w.step <= PIECES && !pirWaiting(w) ? w.order?.[w.step - 1] ?? null : null; }
function pirClueText(w = game?.pirate) {
  if (!w || w.step < 1 || pirWaiting(w)) return null;
  return w.step > PIECES ? pix().clue.sea : pix().clue[pirSpotId(w)] ?? null;
}
function pirClueEmoji(w = game?.pirate) { return w?.step > PIECES ? '🌊' : PLACES.find((p) => p.id === pirSpotId(w))?.emoji ?? '🗺️'; }
function pirClueTarget(w = game?.pirate) {
  if (!w || w.step < 1 || pirWaiting(w)) return null;
  if (w.step > PIECES) return 'pirbell';
  const p = scene3D.pirate.spotOf(pirSpotId(w));
  return { x: p.x, z: p.z };
}
// The parrot says the clue: written on a card with the picture of the place, read aloud, the arrow shows it.
function queuePirClue() {
  const w = pirateState(), x = pix(), c = pirClueText(w);
  if (!c) return;
  const n = Math.min(w.step, PIECES + 1);
  queuePirMsg(`🦜 ${x.clueLead(n)} ${c}`, `${x.clueLead(n)} ${c} ${x.clueArrow}`, 'squawk', pirClueTarget(w), { emoji: pirClueEmoji(w), text: c });
}
function sayPirClueNow() {
  const w = pirateState(), x = pix(), c = pirClueText(w);
  if (!c) { const m = pirWaiting(w) ? x.wait : w?.woke ? x.back : x.bellLockedStart; toast(`🦜 ${m}`, 4500); speak(m, 0.95); return; }
  showPirCard(pirClueEmoji(w), c);
  sfxSquawk(); scene3D.pirate.squawk();
  const say = `${x.clueLead(Math.min(w.step, PIECES + 1))} ${c} ${x.clueArrow}`;
  toast(`🦜 ${c}`, 5000); speak(say, 0.95);
  const tg = pirClueTarget(w);
  if (tg) { newsTarget = { show: tg, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
let pirCardT = 0;
function hidePirCard() { const c = $('#pirate-clue'); if (c) c.hidden = true; }
function showPirCard(emoji, text) {
  let c = $('#pirate-clue');
  if (!c) {
    c = el('div', 'pirate-clue'); c.id = 'pirate-clue';
    c.append(el('span', 'pirate-clue-parrot', '🦜'), el('span', 'pirate-clue-emoji', ''), el('p', 'pirate-clue-text', ''));
    document.body.append(c);
  }
  c.querySelector('.pirate-clue-emoji').textContent = emoji;
  c.querySelector('.pirate-clue-text').textContent = text;
  c.hidden = false;
  clearTimeout(pirCardT);
  pirCardT = setTimeout(() => { c.hidden = true; }, 9000);
}
function applyPirateLook() {
  const P = scene3D?.pirate, w = game?.pirate, x = pix();
  if (!P) return;
  for (const [o, label] of [[P.tobj, x.trunk], [P.bobj, x.bell], [P.xobj, x.dig]]) if (o.labelText !== label) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  if (P.parrotOn !== !!w?.parrot) P.setParrot(!!w?.parrot);
  if (P.patchOn !== !!w?.patch) P.setPatch(!!w?.patch);
  // (Just after the padlock word, the open chest stays at its place until the child goes on.)
  const id = pirHold ?? pirSpotId(w), key = id ? `${id}|${w.step}|${w.hunts}|${pirHold ? 'hold' : ''}` : null;
  if (key !== pirSpotKey) { pirSpotKey = key; P.setSpot(id, !!pirHold || !!w?.dug); }
  const hud = $('#pirate-hud');
  if (hud) {
    const on = !!w?.woke && w.step > 0 && !reefWorld();
    hud.hidden = !on;
    if (on) { const txt = `🦜 🗺️ ${w.pieces}/${PIECES}`; if (hud.textContent !== txt) hud.textContent = txt; }
  }
}
function pirSync() {
  const P = scene3D?.pirate;
  if (!P || pirGame === game) return;
  pirGame = game; pirMsgs = []; pirP2Said = false; pirSpotKey = undefined; pirHold = null; pirLoading = false; pirHome = false; pirHereSaid = null; pirReefDone = null;
  if (reefWorld()) scene3D.worlds.leave();
  P.stop();
  P.closeTrunk();
  applyPirateLook();
}
// Touch the trunk: a word opens it (a new hunt); during a hunt, the parrot says the clue again.
function pirTrunkTouch() {
  pirSync();
  const w = pirateState(), x = pix();
  if (pirBusy() || pirLoading || scene3D.worlds.current) return;
  if (w.step > 0) { toast(`🦜 ${x.trunkBusy}`, 3000); speak(x.trunkBusy, 1.0); setTimeout(sayPirClueNow, 1800); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  newsTarget = null; updateMapPins();
  spellContext = { type: 'pirtrunk', word: pickWord(levelAt(0)), tries: 0, lead: x.trunkLead };
  openSpellModal(`🏴‍☠️ ${x.trunkTitle}`, x.trunkInstr, '🏴‍☠️');
}
function pirDigTouch() {
  pirSync();
  const w = pirateState(), x = pix();
  if (pirBusy() || !pirSpotId(w)) return;
  if (w.dug) { openPirLock(); return; }
  spellContext = { type: 'pirdig', word: pickWord(levelAt(0)), tries: 0, lead: x.digLead };
  openSpellModal(`❌ ${x.digTitle}`, x.digInstr, '⛏️');
}
function openPirLock() {
  const x = pix();
  if (!pirSpotId()) return;
  if (pirBusy(true)) { setTimeout(openPirLock, 800); return; }
  spellContext = { type: 'pirlock', word: pickWord(levelAt(0)), tries: 0, lead: x.lockLead };
  openSpellModal(`🔒 ${x.lockTitle}`, x.lockInstr, '🧰');
}
// The parrot shouts the word just spelled, twice (the gag).
function pirEcho(word) {
  const P = scene3D?.pirate, w = pirateState();
  if (!P?.parrotOn || !word) return;
  w.echoes++;
  const W = (word.word ?? '').toUpperCase(), say = word.say ?? word.word;
  sfxSquawk(); P.squawk();
  pirFloat(scene3D.player.position, `🦜 ${W} ! ${W} !`, '#7aff8a', 2.2);
  speak(`${say} ! ${say} !`, 1.3);
  defiMsgAt = performance.now() - 1200;
}
function pirateSpelled(ctx) {
  const w = pirateState(), x = pix(), P = scene3D.pirate, type = ctx.type;
  if (type === 'pirtrunk') {
    const first = !w.parrot;
    w.woke = true; w.step = 1; w.dug = false; w.pieces = 0;
    w.order = huntOrder(todayKey(), w.hunts);
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🗺️ ${x.trunkOpen}`, say: x.trunkOpen, emoji: '🗺️', after: () => {
      P.openTrunk(); sfxCoins(); sfxVictory(); launchConfetti(); scene3D.screenShake?.(0.2);
      if (first) { w.parrot = true; P.parrotFlyIn(); setTimeout(sfxSquawk, 1500); queuePirMsg(`🦜 ${x.parrotHello}`, undefined, 'squawk'); }
      else queuePirMsg(`🦜 ${x.trunkAgain}`, undefined, 'squawk');
      defiMsgAt = performance.now() - 1500;
      queuePirClue();
      saveGame();
      setTimeout(() => scene3D?.pirate?.closeTrunk(), 6000);
    } };
  }
  if (type === 'pirdig') {
    w.dug = true; w.digs++;
    saveGame();
    return { text: `⛏️ ${x.dug}`, say: x.dug, emoji: '🧰', after: () => { sfxDig(); P.raiseChest(); pirEcho(ctx.word); setTimeout(openPirLock, 2200); } };
  }
  if (type === 'pirlock') {
    pirHold = pirSpotId(w);
    w.pieces = Math.min(PIECES, w.pieces + 1); w.step++; w.dug = false;
    progress.stars += 2; game.starsEarned += 2;
    const atSea = w.step > PIECES, end1 = w.step === PIECES1 + 1 && !w.done1;
    if (w.step >= PIECES1 + 1) w.done1 = true;
    saveGame(); updateGameUI();
    const text = atSea ? `${x.piece(w.pieces, PIECES)} ${x.mapDone}` : x.piece(w.pieces, PIECES);
    return { text: `🗺️ ${text}`, say: text, emoji: '🗺️', after: () => {
      P.openChest(); sfxCoins(); sfxStar(); pirEcho(ctx.word);
      setTimeout(() => { pirHold = null; pirSpotKey = undefined; applyPirateLook(); }, 2600);
      if (end1 && !pirPartTwo()) queuePirMsg(`🦜 ${x.part1Done}`, undefined, 'victory');
      else queuePirClue();
    } };
  }
  if (type === 'pirbell') {
    saveGame();
    return { text: `🔔 ${x.bellDown}`, say: x.bellDown, emoji: '🔔', after: () => pirDive() };
  }
  if (type === 'piroyster') {
    w.pearls++;
    progress.stars += 2; game.starsEarned += 2;
    const rw = reefWorld(), n = (rw?.oysters.filter((o) => o.opening).length ?? 0) + 1;
    saveGame(); updateGameUI();
    return { text: `⚪ ${x.pearl(n, OYSTERS)}`, say: x.pearl(n, OYSTERS), emoji: '⚪', after: () => { sfxStar(); playTone(1568, 0.2, 'sine', 0.05, 0.1); reefWorld()?.openOyster(); pirEcho(ctx.word); } };
  }
  // The sunken chest: gold, and the dog's eye patch the first time.
  w.dives++; w.done2 = true; w.hunts++; w.step = 0; w.pieces = PIECES;
  progress.stars += 10; game.starsEarned += 10;
  const firstPatch = !w.patch;
  if (firstPatch && game.pet?.tamed) w.patch = true;
  pirReefDone = firstPatch ? (game.pet?.tamed ? x.patch : x.patchNoDog) : x.treasureAgain;
  saveGame(); saveProgress(); updateGameUI();
  return { text: `💰 ${x.treasure} ${pirReefDone}`, say: `${x.treasure} ${pirReefDone}`, emoji: '💰', after: () => { sfxCoins(); sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500); reefWorld()?.openChest(); if (w.patch) scene3D.pirate.setPatch(true); if (scene3D.pet?.tamed) setTimeout(sfxBark, 700); } };
}
// The diving bell at the end of the pier.
function explainPirBell() {
  const w = pirateState(), x = pix();
  const msg = !w.woke || w.step === 0 ? x.bellLockedStart : pirWaiting(w) ? x.bellLater : x.bellLocked;
  toast(`🔔 ${msg}`, 5000); speak(msg, 0.95);
  const tg = !w.woke || w.step === 0 ? 'pirtrunk' : pirWaiting(w) ? null : pirClueTarget(w);
  if (tg) { newsTarget = { show: tg, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function pirBellTouch() {
  pirSync();
  const w = pirateState(), x = pix();
  if (pirBusy() || pirLoading || scene3D.pirate.riding || scene3D.worlds.current) return;
  if (w.step !== PIECES + 1) { explainPirBell(); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  newsTarget = null; updateMapPins();
  spellContext = { type: 'pirbell', word: pickWord(levelAt(0)), tries: 0, lead: x.bellLead };
  openSpellModal(`🔔 ${x.bellTitle}`, x.bellInstr, '🔔');
}
function pirDive() {
  const x = pix();
  if (pirLoading || scene3D.worlds.current) return;
  pirLoading = true;
  playSinceWord = 0;
  sfxSplash();
  toast(`🔔 ${x.bellDown}`, 3000);
  scene3D.pirate.bellDown(() => enterReef());
}
function enterReef() {
  const x = pix(), w = pirateState();
  showWorldLoading(x.loading, '🫧');
  afterPaint(() => {
    if (!game || !scene3D) { pirLoading = false; $('#world-loading').hidden = true; return; }
    const rw = new ReefWorld(scene3D, { day: `${todayKey()}#${w.hunts}`, dog: !!scene3D.pet?.tamed });
    wireReef(rw);
    scene3D.worlds.enter(rw);
    scene3D.pirate.park();
    scene3D.pirate.setSnorkel(true);
    hidePirCard();
    applyPirateLook();
    hideWorldLoading(1500, () => {
      pirLoading = false;
      toast(`🐠 ${x.inReef}`, 4500); speak(x.inReef, 1.0);
      if (w.parrot && pirOnce('snorkel', 5 * 60 * 1000)) queuePirMsg(`🦜 ${x.snorkel}`, undefined, 'squawk');
    });
  });
}
function wireReef(rw) {
  const x = pix();
  rw.onWhale = () => { setTimeout(() => { if (reefWorld() !== rw) return; sfxWhale(); launchConfetti(); pirFloat(rw.bell.position, `🐋 ${x.whaleFloat}`, '#bfefff', 4); queuePirMsg(`🐋 ${x.whale}`); defiMsgAt = 0; }, 1600); };
  rw.onTurtle = () => queuePirMsg(`🐢 ${x.turtle}`);
  rw.onDogBubbles = () => { if (pirOnce('dogbub', 4 * 60 * 1000)) { pirFloat(scene3D.pet.mesh.position, '🫧 Blub, blub !', '#ffffff', 1.2); queuePirMsg(`🐶 ${x.dogBubbles}`); } };
  rw.onOyster = (k) => openPirOyster(k);
  rw.onChest = () => openPirChest();
  rw.onExit = () => exitReef();
  // However the reef is left (the bell, the 🏠 button, a new game), the bell comes back to the pier.
  rw.onLeave = () => {
    pirLoading = false;
    scene3D.pirate.setSnorkel(false);
    if (spellContext && ['piroyster', 'pirchest'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    if (pirHome) {
      pirHome = false;
      scene3D.pirate.bellUp(() => { const m = pirReefDone; pirReefDone = null; if (m) queuePirMsg(`🏴‍☠️ ${m}`, undefined, 'victory'); queuePirMsg(`⚓ ${x.back}`, undefined, null, 'pirtrunk'); });
    } else scene3D.pirate.finish();
  };
}
function exitReef() {
  const x = pix();
  if (!reefWorld()) return;
  speak(x.up, 1.0);
  showWorldLoading(x.loadingBack, '🔔');
  afterPaint(() => {
    pirHome = true;
    if (reefWorld()) scene3D.worlds.leave(); else pirHome = false;
    saveGame();
    hideWorldLoading(1100);
  });
}
function openPirOyster(k) {
  const x = pix();
  if (!reefWorld()) return;
  if (spellContext || !$('#spell-modal').hidden || !$('#world-loading').hidden) { setTimeout(() => openPirOyster(k), 800); return; }
  pirStopWait = 0;
  spellContext = { type: 'piroyster', k, word: pickWord(levelAt(0)), tries: 0, lead: x.oysterLead };
  openSpellModal(`🦪 ${x.oysterTitle}`, x.oysterInstr, '🦪');
}
function openPirChest() {
  const x = pix();
  if (!reefWorld()) return;
  if (spellContext || !$('#spell-modal').hidden || !$('#world-loading').hidden) { setTimeout(openPirChest, 800); return; }
  pirStopWait = 0;
  spellContext = { type: 'pirchest', word: pickWord(levelAt(0)), tries: 0, lead: x.chestLead };
  openSpellModal(`🧰 ${x.chestTitle}`, x.chestInstr, '🧰');
}
function onPiratePartTwo(force = false) {
  const w = game?.pirate;
  if (!w?.done1 || pirP2Said || (w.step !== PIECES1 + 1 && !force)) return;
  pirP2Said = true;
  queuePirMsg(`🦜 ${pix().partTwo}`, undefined, 'pop');
  queuePirClue();
}
function tickPirate(dt) {
  if (!game || !scene3D?.pirate || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J10');
  pirSync();
  const P = scene3D.pirate, w = pirateState(), x = pix(), rw = reefWorld();
  applyPirateLook();
  if (pirPartTwo()) onPiratePartTwo();
  const busy = pirBusy();
  // A word at an oyster or at the chest left without an answer comes back.
  const st = rw?.ride?.stage;
  if ((st === 'oyster' || st === 'chest') && !busy) { pirStopWait += dt; if (pirStopWait > 6) { if (st === 'oyster') openPirOyster(rw.stop.k); else openPirChest(); } } else pirStopWait = 0;
  if (!rw && !P.riding) {
    const p = scene3D.player.position;
    // At the X: the parrot says it is here (once per place).
    const id = pirSpotId(w);
    if (id && P.spotAt && pirHereSaid !== `${id}|${w.step}` && !busy && Math.hypot(p.x - P.spotAt.x, p.z - P.spotAt.z) < 3.2) { pirHereSaid = `${id}|${w.step}`; sfxSquawk(); P.squawk(); toast(`🦜 ${x.here}`, 3500); speak(x.here, 1.0); newsTarget = null; updateMapPins(); }
    // Rien de muet: standing by the bell before the map is complete says what it is for.
    pirBellCool -= dt;
    const atBell = Math.hypot(p.x - BELL_STAND.x, p.z - BELL_STAND.z) < 1.8;
    pirBellDwell = atBell && !busy ? pirBellDwell + dt : 0;
    if (pirBellDwell > 0.8 && pirBellCool <= 0 && w.step !== PIECES + 1) { pirBellCool = 25; pirBellDwell = 0; explainPirBell(); }
  }
  if (pirMsgs.length && !busy && !pirLoading && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = pirMsgs.shift();
    toast(m.text, 5000);
    speak(m.say, 0.95);
    if (m.card) showPirCard(m.card.emoji, m.card.text);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop(); else if (m.sfx === 'squawk') { sfxSquawk(); P.squawk(); }
  }
}
// The journal: the two parts, the map pieces, the pearls and dives, the current clue, written and read.
function pirateLines() {
  const w = game?.pirate, x = pix(), dx = dtx();
  if (!game || !scene3D?.pirate) return [];
  if (!w?.woke) return [`🏴‍☠️ ${x.name} : ${x.notYet}`];
  const two = pirPartTwo();
  const p1 = w.done1 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : w.done2 ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🏴‍☠️ ${x.name} — ${dx.part(p1, p2)}`, `🗺️ ${x.lines1(w.pieces, PIECES)}`];
  if (two && w.done1) l.push(`🦪 ${x.lines2(w.pearls, w.dives, w.patch)}`);
  const c = pirClueText(w);
  if (c) l.push(`🦜 ${x.clueNow(c)}`);
  return l;
}
function pirateSpeech() {
  const l = pirateLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ 🦜/g, '').replace(/·/g, '.').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== CANDY LAND AND THE MINI-PHRASES (J11) ===== */
// In front of the tavern, a giant candy box closed by a mini-phrase. Inside, candy land (candy.js), a world
// of its own: the marshmallow roller coaster stops at 3 stations (a mini-phrase each: the ticket), then
// the chocolate fountain (the candy-cane crown, the first time) and the plaza where one walks
// (marshmallow trampolines). Part 2: the loop, and Pain-Pain the gingerbread man's 3 gumdrop buttons (a
// mini-phrase each, then a bag of treats for the dog). On the island, the mini-phrase challenge comes by
// itself at least once every 15 minutes of play: 3 sentences in a row, a big reward of stars.
const cxt = () => CX[lang] ?? CX.fr;
function candyState() { return game ? (game.candy ??= { woke: false, rides: 0, crown: false, loops: 0, buttons: [false, false, false], bag: false, bounces: 0, met: false, phrases: 0, defis: 0 }) : null; }
const candyPartTwo = () => releasePart(11) === 2;
const candyWorld = () => (scene3D?.worlds?.current?.id === 'candy' ? scene3D.worlds.current : null);
let candyMsgs = [], candyLoading = false, candyGame = null, candySaidAt = {}, candyP2Said = false, candyStationSaid = false;
function queueCandyMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null) { candyMsgs.push({ text, say, sfx, show }); }
function candyOnce(key, ms) { const n = performance.now(); if (n - (candySaidAt[key] ?? -1e9) < ms) return false; candySaidAt[key] = n; return true; }
function sfxCandyPop() { [784, 988, 1175, 1568].forEach((f, i) => playTone(f, 0.1, 'triangle', 0.05, i * 0.06)); playNoise({ type: 'highpass', freq: 1800, q: 0.7, volume: 0.07, duration: 0.25 }); }
function sfxClack() { playNoise({ type: 'bandpass', freq: 900, q: 3, volume: 0.06, duration: 0.05 }); }
function sfxBoingSoft() { playTone(220, 0.28, 'sine', 0.08, 0, 660); }
function sfxDing() { playTone(1760, 0.12, 'sine', 0.06); playTone(2349, 0.2, 'sine', 0.04, 0.1); }
// What the box, a station or a button asks: a little sentence when the rules allow one (none at 5,
// one every 10 words, learnt words only), otherwise a word.
function candyWord() { return phraseIfDue() ?? pickWord(levelAt(0)); }
function applyCandyLook() {
  const b = scene3D?.candy, x = cxt();
  if (b && b.obj.labelText !== x.box) { b.obj.labelText = x.box; scene3D.setSpotMaterial(b.obj, 'talk', x.box); }
}
function candySync() {
  if (!scene3D?.candy || candyGame === game) return;
  candyGame = game; candyMsgs = []; candyLoading = false; candyP2Said = false;
  if (candyWorld()) scene3D.worlds.leave();
  scene3D.candy.stop();
  applyCandyLook();
}
function candyBusy() { return mineBusy(true) || candyLoading; }
// The box: a mini-phrase opens it.
function candyBoxTouch() {
  candySync();
  const b = scene3D.candy, x = cxt(), w = candyState();
  if (b.riding || candyLoading || scene3D.worlds.current || candyBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const word = candyWord(), ph = !!word.phrase;
  spellContext = { type: 'candybox', word, tries: 0, lead: w.woke ? (ph ? x.boxLeadShort : x.boxLeadShortWord) : (ph ? x.boxLead : x.boxLeadWord) };
  openSpellModal(`🍭 ${x.boxTitle}`, ph ? x.boxInstr : x.boxInstrWord, '🍭');
}
function enterCandy() {
  const x = cxt(), w = candyState();
  showWorldLoading(x.loading, '🍭');
  afterPaint(() => {
    if (!game || !scene3D) { candyLoading = false; $('#world-loading').hidden = true; return; }
    const two = candyPartTwo() && w.crown;
    const first = !w.rides;
    const cw = new CandyWorld(scene3D, { state: w, loop: two, painPain: two });
    scene3D.worlds.enter(cw);
    wireCandyWorld(cw);
    scene3D.candy.park();
    candyStationSaid = false;
    saveGame();
    hideWorldLoading(1500, () => {
      candyLoading = false;
      const say = first ? x.arriveFirst : two ? x.arriveLoop : x.arrive;
      toast(`🍭 ${say}`, 5000); speak(say, 0.95);
      defiMsgAt = performance.now() + 2500;
    });
  });
}
function wireCandyWorld(cw) {
  const x = cxt(), w = candyState(), say = (t, rate = 1.05) => speak(t, rate);
  for (const [o, label] of [[cw.exitObj, x.exit], ...(cw.painObj ? [[cw.painObj, x.pain]] : [])]) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  cw.onStation = (k) => openCandyStation(k);
  cw.onEnd = () => candyFountain();
  cw.onClack = () => sfxClack();
  // The big coaster (30 Nov): the top of the lift hill, the drop and its photo, the helix, the jump, the
  // launch, the humps or the loops, the splash, the corkscrew. Short sounds; the big moments are also spoken.
  const float = (t, c = '#ffd84a', h = 2.4) => mineFloat(cw.cart.position, t, c, h);
  cw.onCrest = () => say(x.crest, 1.0);
  cw.onDrop = () => { sfxWhoosh(); say(x.drop); };
  cw.onPhoto = () => {
    sfxShutter(); float(`📸 ${x.photo}`, '#ffffff');
    const f = $('#photo-flash'); f.hidden = false; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); setTimeout(() => { f.hidden = true; }, 700);
    scene3D.snapshot((url) => { if (!url) return; if (candyPhoto?.startsWith('blob:')) URL.revokeObjectURL(candyPhoto); candyPhoto = url; });
  };
  cw.onHelix = () => float(`🍦 ${x.helix}`, '#ffffff');
  cw.onTunnel = () => float(`🖤 ${x.tunnel}`, '#ffffff');
  cw.onJumpWarn = () => say(x.jumpWarn, 1.1);
  cw.onJump = () => { sfxJump(); if (scene3D.pet?.tamed) sfxBark(); };
  cw.onLand = () => { sfxStomp(); float(`💥 ${x.land}`, '#ffd84a'); scene3D.particleBurst(cw.cart.position.clone(), '#ffd0e4', 18); };
  cw.onCount = (n) => { sfxCountBeep(); float(`${n}`, '#ff5a8a', 2.6); speak(`${n}`, 1.0); };
  cw.onLaunch = () => { sfxLaunch(); float(`🚀 ${x.launch}`, '#ffd84a', 2.6); say(x.launch, 1.1); for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(cw.cart.position.clone(), i % 2 ? '#ffd84a' : '#ff8ac0', 14), i * 120); };
  cw.onHumps = () => { sfxWhoosh(); say(x.humps, 1.1); };
  cw.onRiver = () => {};
  cw.onSplash = () => {
    sfxSplash(); say(x.splash, 1.1); chocSplats();
    for (let i = 0; i < 3; i++) setTimeout(() => cw.ride && scene3D.particleBurst(cw.cart.position.clone().setY(cw.cart.position.y + 0.4), i % 2 ? '#5a2a12' : '#8a5230', 22), i * 90);
  };
  cw.onLick = () => { if (scene3D.pet?.tamed && candyOnce('lick', 5 * 60 * 1000)) { sfxBark(); queueCandyMsg(`🐶 ${x.dogLick}`); } };
  cw.onCork = () => { sfxWhoosh(); say(x.cork, 1.1); };
  cw.onLoop = (j) => {
    w.loops++; sfxWhoosh(); saveGame();
    if (j) { float(`🎢 ${x.loop2}`); return; }
    launchConfetti(); float(`🎢 ${x.loop}`, '#ffd84a', 2.5); say(x.loop, 1.1);
  };
  cw.onBounce = () => { w.bounces++; sfxBoingSoft(); if (candyOnce('boing', 2500)) mineFloat(scene3D.player.position, `☁️ ${x.bounce}`, '#ffffff', 2.2); };
  cw.onPainFall = () => { sfxStomp(); mineFloat(cw.pain.position, '🍪 Aïe !', '#ffd84a', 2.2); };
  cw.onPainUp = () => { const n = w.buttons.filter((b) => !b).length; toast(`🍪 ${x.painHelp}`, 6000); speak(x.painHelp, 1.0); if (!n) bipHappyPain(); };
  // However candy land is left (the box, the 🏠 button, a new game), the hero pops out of the box.
  cw.onLeave = () => {
    candyLoading = false;
    if (spellContext && ['candystation', 'candybutton'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    scene3D.candy.finish();
  };
}
// The ride photo (taken half-way down the big drop): shown like a real one at the end of the ride.
let candyPhoto = null;
function showRidePhoto(url, title = cxt().photoTitle, sayIt = cxt().photoSay) {
  const card = $('#ride-photo');
  if (!card || !url) return;
  card.querySelector('img').src = url;
  card.querySelector('p').textContent = `📸 ${title}`;
  card.hidden = false; card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
  sfxShutter(); speak(sayIt, 1.0);
  clearTimeout(showRidePhoto.t); showRidePhoto.t = setTimeout(() => { card.hidden = true; }, 9000);
  card.onclick = () => { card.hidden = true; };
}
// Splatch: chocolate on the screen, dripping down (after the splash).
function chocSplats() {
  const box = $('#choc-splats');
  if (!box) return;
  box.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = document.createElement('span');
    d.className = 'splat';
    d.style.left = `${8 + Math.random() * 80}%`; d.style.top = `${5 + Math.random() * 55}%`;
    d.style.setProperty('--s', `${0.6 + Math.random() * 0.9}`); d.style.animationDelay = `${i * 40}ms`;
    return d;
  }));
  box.hidden = false; clearTimeout(chocSplats.t); chocSplats.t = setTimeout(() => { box.hidden = true; box.replaceChildren(); }, 3200);
}
function bipHappyPain() { const x = cxt(); const l = x.painHappy[Math.floor(Math.random() * x.painHappy.length)]; toast(`🍪 ${l}`, 3500); speak(l, 1.05); }
function openCandyStation(k) {
  const x = cxt();
  if (!candyWorld()) return;
  if (candyBusy() || spellContext) { setTimeout(() => openCandyStation(k), 800); return; }
  sfxDing();
  const word = candyWord(), ph = !!word.phrase, rocket = k === 1 && !ph; // (station 2: the launch)
  spellContext = { type: 'candystation', k, word, tries: 0, lead: rocket ? x.stationLeadLaunch : candyStationSaid ? x.stationLeadShort : ph ? x.stationLead : x.stationLeadWord };
  candyStationSaid = true;
  openSpellModal(rocket ? `🚀 ${x.stationTitleLaunch}` : `🎢 ${x.stationTitle}`, rocket ? x.stationInstrLaunch : ph ? x.stationInstr : x.stationInstrWord, rocket ? '🚀' : '🎟️');
}
// The chocolate fountain: the crown the first time, then the hero gets off and walks.
function candyFountain() {
  const x = cxt(), w = candyState(), cw = candyWorld();
  w.rides++;
  if (candyPhoto) setTimeout(() => showRidePhoto(candyPhoto), 3000);
  progress.stars += 3; game.starsEarned += 3;
  sfxVictory();
  if (!w.crown) {
    w.crown = true;
    progress.stars += 10; game.starsEarned += 10;
    unlockCostume('candyking');
    costumeState().current = 'candyking'; applyCostume();
    launchConfetti(); setTimeout(launchConfetti, 500);
    toast(`👑 ${x.crown}`, 6000); speak(x.crownSay, 0.95);
    saveProgress(); renderCraftMenu();
  } else { toast(`🍫 ${x.fountain}`, 4500); speak(x.fountain, 1.0); }
  updateGameUI(); saveGame();
  setTimeout(() => { candyWorld()?.getOff(); if (candyOnce('walk', 10 * 60 * 1000)) queueCandyMsg(`☁️ ${x.walk}`); }, 2600);
}
function painTouch() {
  const cw = candyWorld(), w = candyState(), x = cxt();
  if (!cw?.pain) return;
  if (!w.met) { w.met = true; cw.runAway(); toast(`🍪 ${x.painRun}`, 4000); speak(x.painRun, 1.1); saveGame(); return; }
  if (cw.painRun) return;
  const n = w.buttons.filter((b) => !b).length;
  if (n) { const l = n === BUTTONS ? x.painHelp : x.painWait(n); toast(`🍪 ${l}`, 5000); speak(l, 1.0); } else bipHappyPain();
}
function openCandyButton(k) {
  const x = cxt(), w = candyState();
  if (!candyWorld() || w.buttons[k] || candyBusy() || spellContext) return;
  const word = candyWord();
  spellContext = { type: 'candybutton', k, word, tries: 0 };
  openSpellModal(`🍬 ${x.buttonTitle}`, word.phrase ? x.buttonInstr : x.buttonInstrWord, '🍬');
}
function exitCandy() {
  const x = cxt();
  if (!candyWorld() || candyLoading) return;
  candyLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => { if (candyWorld()) scene3D.worlds.leave(); saveGame(); hideWorldLoading(1100); });
}
// The mini-phrase challenge (three sentences in a row): parked since the parent's rules of 29 Nov (one
// sentence every 10 words at most, to start with), so it no longer comes by itself; it is kept for later.
let miniDefiPlay = 0, miniDefiLast = performance.now();
const MINI_DEFI_AUTO = false;
function startMiniDefi() {
  if (!game || spellContext || scene3D?.worlds?.current) return false;
  const word = knownPhrase();
  if (!word) return false;
  sfxPop();
  spellContext = { type: 'miniphrase', k: 0, word, tries: 0, lead: lang === 'en' ? 'Mini-sentence challenge! Three little sentences. Listen: ' : 'Défi mini-phrase ! Trois petites phrases. Écoute : ' };
  openSpellModal(`💬 ${lang === 'en' ? 'Mini-sentence challenge' : 'Défi mini-phrase'} · 1/3`, lang === 'en' ? 'Write the little sentence, word by word!' : 'Écris la petite phrase, mot par mot !', '💬');
  return true;
}
function tickMiniDefi() {
  const now = performance.now(), dt = Math.min(1, (now - miniDefiLast) / 1000);
  miniDefiLast = now;
  if (!MINI_DEFI_AUTO && !window.__se?.miniDefiAuto) return;
  if (!game || !scene3D || scene3D.mode !== 'play' || document.hidden || document.body.dataset.screen !== 'game' || scene3D.worlds?.current) return;
  if (mineBusy() || worldPaused()) return;
  miniDefiPlay += dt;
  if (miniDefiPlay < (window.__se?.miniDefiAfter ?? 15 * 60)) return;
  if (startMiniDefi()) miniDefiPlay = 0;
}
// After a mini-phrase: the box opens, the coaster rides on, a button goes back, the challenge goes on.
function candySpelled(ctx) {
  const x = cxt(), w = candyState(), cw = candyWorld();
  w.phrases = (w.phrases ?? 0) + 1;
  if (ctx.type === 'candybox') {
    w.woke = true;
    candyLoading = true;
    saveGame();
    return { text: `🍭 ${x.boxOpen}`, say: x.boxOpen, emoji: '🍭', after: () => {
      sfxCandyPop(); scene3D.candy.pop(); launchConfetti();
      newsTarget = null; updateMapPins(); playSinceWord = 0;
      setTimeout(() => { if (scene3D.pet?.tamed) sfxBark(); scene3D.candy.jumpIn(() => enterCandy()); }, 900);
    } };
  }
  if (ctx.type === 'candystation') {
    progress.stars += 1; game.starsEarned += 1;
    saveGame();
    const l = ctx.k === 1 ? x.launchGo : x.stationGo[Math.floor(Math.random() * x.stationGo.length)];
    return { text: `${ctx.k === 1 ? '🚀' : '🎟️'} ${l}`, say: l, emoji: ctx.k === 1 ? '🚀' : '🎟️', after: () => { sfxDing(); cw?.go(); } };
  }
  if (ctx.type === 'candybutton') {
    w.buttons[ctx.k] = true;
    progress.stars += 2; game.starsEarned += 2;
    const n = w.buttons.filter(Boolean).length, done = n >= BUTTONS && !w.bag;
    if (done) { w.bag = true; progress.stars += 10; game.starsEarned += 10; }
    saveGame(); updateGameUI();
    const l = x.buttonGot(n, BUTTONS);
    return { text: `🍬 ${l}`, say: l, emoji: '🍬', after: () => {
      sfxStar(); cw?.giveButton(ctx.k);
      if (done) setTimeout(() => { sfxVictory(); launchConfetti(); if (scene3D.pet?.tamed) { sfxBark(); scene3D.pet.joy(); } toast(`🍪 ${x.painThanks}`, 6000); speak(x.painThanks, 1.0); }, 1500);
    } };
  }
  // The mini-phrase challenge: three sentences in a row, then the big reward.
  if (ctx.k < 2) {
    const k = ctx.k + 1;
    return { text: `💬 ${k}/3`, say: lang === 'en' ? 'Great job! Next sentence!' : 'Bravo ! Phrase suivante !', emoji: '💬', after: () => setTimeout(() => {
      if (spellContext || !game) return;
      spellContext = { type: 'miniphrase', k, word: knownPhrase() ?? pickWord(levelAt(0)), tries: 0 };
      openSpellModal(`💬 ${lang === 'en' ? 'Mini-sentence challenge' : 'Défi mini-phrase'} · ${k + 1}/3`, lang === 'en' ? 'Write the little sentence, word by word!' : 'Écris la petite phrase, mot par mot !', '💬');
    }, 500) };
  }
  w.defis = (w.defis ?? 0) + 1;
  progress.stars += 15; game.starsEarned += 15;
  saveGame(); updateGameUI();
  const l = lang === 'en' ? 'Three little sentences! Challenge won: 15 stars!' : 'Trois petites phrases ! Défi réussi : 15 étoiles !';
  return { text: `🏆 ${l}`, say: l, emoji: '🏆', after: () => { sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500); } };
}
function onCandyPartTwo(force = false) {
  const w = game?.candy;
  if (!w?.crown || candyP2Said || (w.bag && !force)) return;
  candyP2Said = true;
  queueCandyMsg(`🎢 ${cxt().partTwo}`, undefined, 'pop', 'candybox');
}
function tickCandy() {
  if (!game || !scene3D?.candy || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J11');
  candySync();
  applyCandyLook();
  if (candyPartTwo()) onCandyPartTwo();
  const cw = candyWorld();
  // A station's word left without an answer comes back.
  if (cw?.ride?.stage === 'station' && !candyBusy() && !spellContext) { cw._wait = (cw._wait ?? 0) + 0.3; if (cw._wait > 6) { cw._wait = 0; openCandyStation(cw.stops[cw.ride.k].k); } } else if (cw) cw._wait = 0;
  if (candyMsgs.length && !mineBusy() && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = candyMsgs.shift();
    toast(m.text, 5000);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'pop') sfxPop();
  }
}
function candyLines() {
  const w = game?.candy, x = cxt(), dx = dtx();
  if (!game || !scene3D?.candy) return [];
  if (!w?.woke) return [`🍭 ${x.name} : ${x.notYet}`];
  const two = candyPartTwo();
  const p1 = w.crown ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : w.bag ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🍭 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(w.rides, w.crown)];
  if (two && w.crown) l.push(x.lines2(w.loops, w.buttons.filter(Boolean).length, BUTTONS));
  return l;
}
function candySpeech() {
  const l = candyLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, '').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== WINTER AND THE ADVENT CALENDAR (J12) ===== */
// Session 1: next to the fountain, the Advent calendar. A Christmas word opens the door of the day: it
// springs open like a jack-in-the-box (Boïng!), and the first time, the snow starts falling: the ground
// turns white, footprints follow the hero and the dog. Door 1 holds six woolly hats for the farm's
// shivering sheep: a word each ("Bêêê ! Merci !"… then ATCHOUM, the hat flies off and lands back on).
// Every day until Christmas a new door: a word, and stars, a golden bauble for the village tree or one of
// Alaric's jokes. Session 2 (part 2 of J12): the letter sled at the foot of the mountain, a world of its
// own (winter.js): a word at the top, then catch the letters of that word, in order, sliding down (left,
// right); three descents, faster and faster, the big snowdrift at the bottom (pouf!), a word for the ski
// lift. The third descent gives the winter outfit (a bobble hat).
const wxt = () => WX[lang] ?? WX.fr;
function winterState() {
  if (!game) return null;
  const w = (game.winter ??= { snow: false, open: [], hats: Array(HAT_N).fill(false), sneezes: 0, waxed: false, runs: 0, letters: 0, suit: false, visits: 0, baubles: 0, jokes: 0 });
  w.hats ??= Array(HAT_N).fill(false); w.open ??= [];
  return w;
}
const winterPartTwo = () => releasePart(12) === 2;
const winterDone1 = (w = game?.winter) => !!w && w.open.includes(1) && w.hats.every(Boolean);
const winterDone2 = (w = game?.winter) => !!w && w.runs >= RUNS;
const sledOpen = () => winterPartTwo() && winterDone1();
const sledWorld = () => (scene3D?.worlds?.current?.id === 'sled' ? scene3D.worlds.current : null);
const calDay = () => window.__se?.adventDay ?? adventDay();
function nextDoor(w = game?.winter) { if (!w) return null; for (let d = 1; d <= calDay(); d++) if (!w.open.includes(d)) return d; return null; }
let winterMsgs = [], winterGame = null, winterSaidAt = {}, winterP2Said = false, winterLoading = false, sledK = 0, sledWait = 0, sledDwell = 0, sledCool = 0, winterDoorSaid = false;
function queueWinterMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) winterMsgs = winterMsgs.filter((m) => m.key !== key); winterMsgs.push({ text, say, sfx, show, key }); }
function winterOnce(key, ms) { const n = performance.now(); if (n - (winterSaidAt[key] ?? -1e9) < ms) return false; winterSaidAt[key] = n; return true; }
function sfxJackBoing() { playTone(140, 0.32, 'sine', 0.13, 0, 760); for (let i = 0; i < 4; i++) playTone(520 - i * 60, 0.09, 'triangle', 0.05, 0.3 + i * 0.1, 640 - i * 60); }
function sfxBaa() { animalVoice({ type: 'sawtooth', f0: 430, f1: 380, dur: 0.5, vib: 30, vibRate: 11, filter: 'bandpass', freq: 1300, vol: 0.09 }); }
function sfxSledPouf() { playNoise({ type: 'lowpass', freq: 900, q: 0.7, volume: 0.3, duration: 0.5 }); playTone(160, 0.4, 'sine', 0.12, 0, 70); }
function winterFloat(pos, text, color = '#ffffff', dy = 2.2) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function winterBusy() { return mineBusy(true) || winterLoading; }
// The Christmas word behind a door (by age: at 5, the first letter of the word).
function doorWord(d) {
  const { word, sentence } = noelWord(d, lang, progress.age ?? 6);
  if ((progress.age ?? 6) <= 5) return { word: word[0], level: 'story', say: `${word}.`, letterOf: word };
  return { word, level: 'story', say: sentence ? `${word}. ${sentence}` : `${word}.` };
}
// The word of a descent: one word of letters only (its letters are caught on the way down).
function sledWord() {
  for (let i = 0; i < 10; i++) {
    const w = pickWord(levelAt(0), { programme: false });
    if (w && !w.phrase && !w.prefix && !w.suffix && /^[a-zàâäéèêëîïôöùûüç]+$/i.test(w.word) && w.word.length <= 10) return w;
  }
  return { word: lang === 'en' ? 'snow' : 'neige', level: 'story', say: lang === 'en' ? 'snow.' : 'neige.' };
}
function applyWinterLook() {
  const W = scene3D?.winter, w = game?.winter, x = wxt();
  if (!W) return;
  for (const [o, label] of [[W.calObj, x.cal], [W.sledObj, x.sled], ...W.hatObjs.map((o) => [o, x.hat])]) if (o.labelText !== label) { o.labelText = label; scene3D.setSpotMaterial(o, 'talk', label); }
  W.draw(w?.open ?? [], calDay());
  if (!W.whiten && W.snowOn !== !!w?.snow) W.setSnow(!!w?.snow, true);
  W.setHats(w?.hats ?? [], !!w?.open.includes(1));
}
function winterSync() {
  if (!scene3D?.winter || winterGame === game) return;
  winterGame = game; winterMsgs = []; winterP2Said = false; winterLoading = false; winterDoorSaid = false;
  if (sledWorld()) scene3D.worlds.leave();
  scene3D.winter.setSnow(!!game?.winter?.snow, true);
  sledHud(false);
  applyWinterLook();
}
// The calendar: a Christmas word opens the next door (today's, or one left from the days before).
function calendarTouch() {
  winterSync();
  const w = winterState(), x = wxt();
  if (winterBusy()) return;
  const d = nextDoor(w);
  if (!d) { sfxPop(); toast(`🎄 ${x.doorDone}`, 4500); speak(x.doorDone, 0.95); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const word = doorWord(d);
  spellContext = { type: 'advent', door: d, word, tries: 0, lead: word.letterOf ? x.doorLetterLead(d) : x.doorLead(d) };
  openSpellModal(`🎄 ${x.doorTitle(d)}`, x.doorInstr, '🎁');
}
function sheepTouch(k) {
  winterSync();
  const w = winterState(), x = wxt();
  if (winterBusy()) return;
  if (w.hats[k]) { sfxBaa(); toast(`🐑 ${x.sheepWarm}`, 3000); speak(x.sheepWarm, 1.05); return; }
  if (!w.open.includes(1)) return;
  sfxBaa();
  spellContext = { type: 'sheephat', k, word: pickWord(levelAt(0)), tries: 0, lead: x.sheepLead };
  openSpellModal(`🧶 ${x.sheepTitle}`, x.sheepInstr, '🐑');
}
// The letter sled on the island: explains itself until part 2; a word waxes it the first time.
function sledTouch() {
  winterSync();
  const w = winterState(), x = wxt();
  if (!sledOpen()) { explainSled(); return; }
  if (winterBusy() || sledWorld()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!w.waxed) {
    spellContext = { type: 'sledwax', word: pickWord(levelAt(0)), tries: 0, lead: x.sledLead };
    openSpellModal(`🛷 ${x.sledTitle}`, x.sledInstr, '🛷');
    return;
  }
  sfxPop(); enterSled();
}
function explainSled() {
  const w = winterState(), x = wxt(), done1 = winterDone1(w);
  const msg = done1 ? x.sledSoon : x.sledLater;
  playTone(520, 0.1, 'triangle', 0.06); playTone(660, 0.12, 'triangle', 0.06, 0.1);
  toast(`🛷 ${msg}`, 6500); speak(msg, 0.95);
  if (!done1) { newsTarget = { show: !w.open.includes(1) ? 'advent' : (scene3D.winter.nextSheep(w.hats, scene3D.player.position) ?? 'advent'), until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function enterSled() {
  const x = wxt(), w = winterState();
  winterLoading = true;
  newsTarget = null; updateMapPins();
  showWorldLoading(x.loading, '🛷');
  afterPaint(() => {
    if (!game || !scene3D) { winterLoading = false; $('#world-loading').hidden = true; return; }
    const sw = new SledWorld(scene3D, { state: w });
    scene3D.worlds.enter(sw);
    wireSledWorld(sw);
    w.visits++;
    sledK = 0;
    saveGame();
    hideWorldLoading(1500, () => {
      winterLoading = false;
      toast(`🛷 ${x.arrive}`, 5000); speak(x.arrive, 0.95);
      setTimeout(() => openSledStart(0), window.__se?.sledFast ? 600 : 3500);
    });
  });
}
function wireSledWorld(sw) {
  const x = wxt(), w = winterState();
  sw.auto = !!window.__se?.sledAuto;
  const float = (t, c = '#ffffff', h = 2.2) => winterFloat(sw.sledG.position, t, c, h);
  sw.onCount = (n) => { sfxCountBeep(false); float(`${n}`, '#ffd34a', 2.6); speak(`${n}`, 1.0); };
  sw.onGo = () => { sfxCountBeep(true); float(`🛷 ${x.go}`, '#ffffff', 2.6); speak(x.goSay, 1.05); sledHud(true); };
  sw.onLetter = (ch, n, total) => {
    sfxStar(); speakLetter(ch); float(`✓ ${ch}`, '#ffe36a', 2.0);
    w.letters++;
    sledHud(true);
    if (n >= total) setTimeout(() => { const r = sw.ride; if (r) { sfxVictory(); const l = x.allLetters(r.word); toast(`🎉 ${l}`, 3500); speak(l, 1.05); } }, 700);
  };
  sw.onOops = () => { sfxPouet(); float(`❄️ ${x.pouf}`, '#cfe8ff', 2.0); if (winterOnce('oops', 6000)) speak(x.oops, 1.1); sledHud(true); };
  sw.onBump = () => { sfxJump(); float(`⬆️ ${x.bump}`, '#ffffff', 2.4); if (scene3D.pet?.tamed && Math.random() < 0.5) sfxBark(); };
  sw.onFinish = (missing) => { sledHud(true, true); if (missing > 0) { toast(`🛷 ${x.almost}`, 3000); speak(x.almost, 1.05); } };
  sw.onCrash = () => {
    sfxSledPouf(); scene3D.screenShake?.(0.25);
    const p = sw.sledG.position.clone();
    for (let i = 0; i < 4; i++) setTimeout(() => sledWorld() && scene3D.particleBurst(p.clone().setY(p.y + 0.8), '#ffffff', 30), i * 120);
    const l = scene3D.pet?.tamed ? x.crashDog : x.crash;
    toast(`❄️ ${l}`, 4500); speak(l, 1.05);
    if (scene3D.pet?.tamed) setTimeout(sfxBark, 1500);
    sledHud(false);
  };
  sw.onEnd = () => openSledEnd(sledK);
  // However the sled run is left (the end, the 🏠 button, a new game), the hero is back by the sled.
  sw.onLeave = () => {
    winterLoading = false;
    sledHud(false);
    if (spellContext && ['sledstart', 'sledend'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    scene3D.teleport(SLED_AT.x + 1.6, SLED_AT.z + 1.6, Math.PI);
    scene3D.pet?.catchUp?.();
  };
}
function openSledStart(k) {
  const x = wxt(), sw = sledWorld();
  if (!sw || sw.ride?.stage !== 'top') return;
  if (winterBusy() || spellContext) { setTimeout(() => openSledStart(k), 800); return; }
  sledK = k; sledWait = 0;
  spellContext = { type: 'sledstart', k, word: sledWord(), tries: 0, lead: x.startLead(k + 1) };
  openSpellModal(`🛷 ${x.startTitle(k + 1)}`, x.startInstr, '🛷');
}
function openSledEnd(k) {
  const x = wxt(), sw = sledWorld();
  if (!sw || sw.ride?.stage !== 'end') return;
  if (winterBusy() || spellContext) { setTimeout(() => openSledEnd(k), 800); return; }
  sledWait = 0;
  spellContext = { type: 'sledend', k, word: pickWord(levelAt(0)), tries: 0, lead: x.endLead };
  openSpellModal(`🚡 ${x.endTitle}`, x.endInstr, '🚡');
}
function exitSled() {
  const x = wxt();
  if (!sledWorld() || winterLoading) return;
  winterLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => { if (sledWorld()) scene3D.worlds.leave(); saveGame(); hideWorldLoading(1100); });
}
// The sled's controls (◀ ▶, big for small hands) and the word at the top, its caught letters filled in.
function sledHud(on, full = false) {
  let box = $('#sled-hud');
  if (!box && on) {
    box = el('div', 'sled-hud'); box.id = 'sled-hud';
    const word = el('div', 'sled-word'); word.id = 'sled-word';
    const left = el('button', 'sled-steer sled-left', '◀'), right = el('button', 'sled-steer sled-right', '▶');
    left.type = right.type = 'button'; left.id = 'sled-left'; right.id = 'sled-right';
    left.setAttribute('aria-label', 'Left'); right.setAttribute('aria-label', 'Right');
    left.addEventListener('pointerdown', (e) => { e.preventDefault(); sledWorld()?.steer(-1); });
    right.addEventListener('pointerdown', (e) => { e.preventDefault(); sledWorld()?.steer(1); });
    box.append(word, left, right);
    $('#screen-game').append(box);
  }
  if (!box) return;
  const r = sledWorld()?.ride;
  box.hidden = !on || !r;
  if (box.hidden) return;
  box.querySelectorAll('.sled-steer').forEach((b) => { b.hidden = full || r.stage !== 'go'; });
  const caught = full ? r.seq.length : r.need;
  $('#sled-word').replaceChildren(...r.seq.map((ch, i) => el('span', i < caught ? 'is-caught' : i === caught ? 'is-next' : '', i < caught ? ch : ' ')));
}
// After a word of winter: a door opens, a sheep gets its hat, the sled is waxed, a descent starts or ends.
function winterSpelled(ctx) {
  const x = wxt(), w = winterState(), W = scene3D.winter;
  if (ctx.type === 'advent') {
    const d = ctx.door, gift = doorGift(d);
    if (!w.open.includes(d)) w.open.push(d);
    progress.stars += 2; game.starsEarned += 2;
    let text = x.gifts[gift] ?? x.boing, joke = null;
    if (gift === 'hats') text = x.door1;
    if (gift === 'stars') { progress.stars += 5; game.starsEarned += 5; }
    if (gift === 'bauble') w.baubles++;
    if (gift === 'joke') { joke = x.jokes[w.jokes % x.jokes.length]; w.jokes++; }
    const firstSnow = !w.snow;
    w.snow = true;
    saveGame(); updateGameUI();
    return { text: `🎁 ${text}`, say: text, emoji: gift === 'hats' ? '🧶' : gift === 'bauble' ? '🔴' : gift === 'joke' ? '🤣' : '⭐', after: () => {
      W.boing(d); sfxJackBoing(); launchConfetti();
      newsTarget = null; updateMapPins(); playSinceWord = 0;
      applyWinterLook();
      if (firstSnow) { W.setSnow(true, false); setTimeout(() => { sfxStarUp(); }, 400); queueWinterMsg(`❄️ ${x.snow}`, undefined, 'pop'); }
      if (gift === 'hats' && !w.hats.every(Boolean)) queueWinterMsg(`🐑 ${x.hatsGo}`, undefined, null, W.nextSheep(w.hats, scene3D.player.position));
      if (joke) queueWinterMsg(`🧙 ${joke}`, joke, 'pop');
    } };
  }
  if (ctx.type === 'sheephat') {
    const wasDone = winterDone1(w);
    w.hats[ctx.k] = true;
    progress.stars += 1; game.starsEarned += 1;
    const n = w.hats.filter(Boolean).length;
    saveGame(); updateGameUI();
    return { text: `🐑 ${x.hatOn(n, HAT_N)}`, say: x.hatSay(n, HAT_N), emoji: '🧶', after: () => {
      applyWinterLook(); sfxBaa(); sfxStar();
      const a = W.sheep[ctx.k];
      if (a) for (const c of ['#ffffff', '#ffd34a']) scene3D.particleBurst(a.mesh.position.clone().setY(a.mesh.position.y + 1.3), c, 14);
      // The gag: aaa… ATCHOUM! The hat flies off… and lands right back on its head.
      setTimeout(() => {
        if (!game) return;
        W.sneeze(ctx.k); sfxSneeze(); w.sneezes++;
        if (a) winterFloat(a.mesh.position, `🤧 ${x.sneezeFloat}`, '#ffffff', 1.8);
        if (w.sneezes === 1) { toast(`🤧 ${x.sneeze}`, 5000); speak(x.sneeze, 1.05); } else speak(x.sneezeFloat, 1.1);
      }, 1300);
      if (!wasDone && winterDone1(w)) { winterMsgs = winterMsgs.filter((m) => m.key !== 'hats'); queueWinterMsg(`🏆 ${x.done1}`, undefined, 'victory'); if (winterPartTwo()) onWinterPartTwo(true); }
      else if (n < HAT_N) queueWinterMsg(`🐑 ${x.hatsLeft(HAT_N - n)}`, undefined, null, W.nextSheep(w.hats, scene3D.player.position), 'hats');
    } };
  }
  if (ctx.type === 'sledwax') {
    w.waxed = true;
    saveGame();
    return { text: `🛷 ${x.sledWaxed}`, say: x.sledWaxed, emoji: '🛷', after: () => { sfxStarUp(); scene3D.particleBurst(W.sled.position.clone().setY(W.sled.position.y + 0.6), '#ffe36a', 20); setTimeout(() => enterSled(), 900); } };
  }
  if (ctx.type === 'sledstart') {
    const word = ctx.word.word;
    return { text: `🛷 ${x.count}`, say: x.count, emoji: '🛷', after: () => { const sw = sledWorld(); if (sw) sw.start(ctx.k, word); } };
  }
  // The ski lift word, at the bottom of a descent.
  w.runs++;
  progress.stars += 3; game.starsEarned += 3;
  const last = ctx.k >= RUNS - 1;
  let text;
  if (!last) text = x.runDone(ctx.k + 1);
  else if (!w.suit) {
    w.suit = true; text = x.allDone;
    unlockCostume('winter');
    costumeState().current = 'winter'; applyCostume();
    progress.stars += 10; game.starsEarned += 10;
    saveProgress();
  } else text = x.again;
  saveGame(); updateGameUI();
  return { text: `${last ? '🏆' : '🚡'} ${text}`, say: text, emoji: last ? '🛷' : '🚡', after: () => {
    const sw = sledWorld();
    if (!sw) return;
    if (!last) {
      const fade = $('#sleep-fade');
      fade.hidden = false; fade.classList.remove('is-out');
      setTimeout(() => { sw.toTop(); fade.classList.add('is-out'); setTimeout(() => { fade.hidden = true; }, 700); setTimeout(() => openSledStart(ctx.k + 1), 900); }, 700);
      return;
    }
    sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500);
    if (scene3D.pet?.tamed) { sfxBark(); scene3D.pet.joy?.(); }
    setTimeout(() => exitSled(), window.__se?.sledFast ? 1500 : 5000);
  } };
}
function onWinterPartTwo(force = false) {
  const w = game?.winter;
  if (!winterDone1(w) || winterP2Said || (winterDone2(w) && !force)) return;
  winterP2Said = true;
  if (winterDone2(w)) return;
  queueWinterMsg(`🛷 ${wxt().partTwo}`, undefined, 'pop', 'sled');
}
function tickWinter() {
  if (!game || !scene3D?.winter || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J12');
  winterSync();
  applyWinterLook();
  if (winterPartTwo()) onWinterPartTwo();
  const w = winterState(), x = wxt(), sw = sledWorld();
  // A new day, a new door: the calendar calls (once a session, after the first door).
  const d = nextDoor(w);
  if (d && w.open.length && !winterDoorSaid && !sw) { winterDoorSaid = true; queueWinterMsg(`🎄 ${x.doorAgain(d)}`, undefined, 'pop', 'advent'); }
  // A sled word left without an answer comes back.
  if (sw?.ride && ['top', 'end'].includes(sw.ride.stage) && !winterBusy() && !spellContext) {
    sledWait += 0.3;
    if (sledWait > 7) { sledWait = 0; if (sw.ride.stage === 'top') openSledStart(sledK); else openSledEnd(sledK); }
  } else sledWait = 0;
  // Rien de muet: stopping at the sled before it opens says what it is for.
  sledCool -= 0.3;
  const p = scene3D.player.position;
  const atSled = !sw && Math.hypot(p.x - SLED_AT.x, p.z - SLED_AT.z) < 2.6;
  sledDwell = atSled && !winterBusy() ? sledDwell + 0.3 : 0;
  if (sledDwell > 0.8 && sledCool <= 0 && !sledOpen()) { sledCool = 25; sledDwell = 0; explainSled(); }
  if (winterMsgs.length && !mineBusy() && !sw && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = winterMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the doors opened, the sheep's hats, the descents, written and read.
function winterLines() {
  const w = game?.winter, x = wxt(), dx = dtx();
  if (!game || !scene3D?.winter) return [];
  if (!w?.open?.length) return [`🎄 ${x.name} : ${x.notYet}`];
  const two = winterPartTwo();
  const p1 = winterDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : winterDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🎄 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(w.open.length, w.hats.filter(Boolean).length)];
  if (two && winterDone1(w)) l.push(x.lines2(w.runs, w.letters, w.suit));
  const d = nextDoor(w);
  if (d) l.push(x.lines3(d));
  return l;
}
function winterSpeech() {
  const l = winterLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, '').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE BOW AND THE CLAC-OS (J13) ===== */
// Session 1 (by day): at the shooting range next to the forge, the smith makes the magic bow (a word).
// The 🏹 button: the hero stands still, the camera goes over his shoulder, the sight moves with the
// joystick (from 6) or a touch (it locks on the target); everything is in slow motion. "Tirer" opens the
// word window (the world is frozen); the right word and the arrow flies, filmed in slow motion. Right
// first time: a golden arrow (through two targets); a corrected word: a normal arrow; never no arrow.
// Seven arrows at the range (straw targets, balloons, the scarecrow's apple) give the golden quiver.
// Session 2 (part 2 of J13, at night): the Clac-Os come out of the wood behind the range (a word at the
// rack brings the night). Their bows glow before they shoot ("twang"), their arrows fly slowly; one in
// the bag (a hedgehog!) costs a heart. Hit, a Clac-Os falls into a heap of bones, gets up with its head
// upside down and runs off; the dog steals a bone. The chief on his rock takes three arrows and leaves
// a chest (a word): the night archer's outfit. The night lasts until the battle is won.
const axt = () => AX[lang] ?? AX.fr;
function archState() {
  if (!game) return null;
  const a = (game.archery ??= { bow: false, shots: 0, gold: 0, balloons: 0, apples: 0, clacs: 0, chiefHp: CHIEF_HP, chief: false, suit: false, hits: 0, bones: 0, nights: 0 });
  a.chiefHp ??= CHIEF_HP;
  return a;
}
const archPartTwo = () => releasePart(13) === 2;
const archDone1 = (a = game?.archery) => !!a && a.bow && a.shots >= SHOTS1;
const archDone2 = (a = game?.archery) => !!a && a.suit;
const archA = () => scene3D?.archery ?? null;
// The battle is on (part 2, the range done, Clac-Os still to beat); the chest waits on the rock.
const archFight = (a = game?.archery) => archPartTwo() && archDone1(a) && !archDone2(a) && (a.clacs < CLACS || a.chiefHp > 0);
const archChest = (a = game?.archery) => archPartTwo() && archDone1(a) && !archDone2(a) && a.clacs >= CLACS && a.chiefHp <= 0;
let archMsgs = [], archGame = null, archSaidAt = {}, archP2Said = false, archAimSaid = false, archTwangSaid = false, archHedgeSaid = false, archBoneSaid = false, archDone1Said = false, archLock = null, archDwell = 0, archCool = 0, archRaf = 0, archLast = 0, archFrom = null;
function queueArchMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) archMsgs = archMsgs.filter((m) => m.key !== key); archMsgs.push({ text, say, sfx, show, key }); }
function archOnce(key, ms) { const n = performance.now(); if (n - (archSaidAt[key] ?? -1e9) < ms) return false; archSaidAt[key] = n; return true; }
function archFloat(pos, text, color = '#ffffff', dy = 2.2) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function archBusy() { return mineBusy(true) || winterLoading || !!archA()?.shot; }
function sfxThock() { playNoise({ type: 'lowpass', freq: 600, q: 1, volume: 0.25, duration: 0.09 }); playTone(220, 0.1, 'triangle', 0.08); }
function sfxBalloon() { playNoise({ type: 'highpass', freq: 1200, q: 0.6, volume: 0.35, duration: 0.12 }); playTone(900, 0.06, 'square', 0.04); }
function sfxBones(n = 6) { for (let i = 0; i < n; i++) playTone(500 + Math.random() * 500, 0.04, 'square', 0.05, i * 0.07); }
function sfxTwang() { playTone(190, 0.35, 'triangle', 0.1, 0, 120); playTone(380, 0.18, 'sawtooth', 0.03); }
function bowRackLabel() { return axt().rack; }
// A new game (or the first tick): the range as saved; no Clac-Os, no aiming.
function archSync() {
  const A = archA();
  if (!A || archGame === game) return;
  archGame = game; archMsgs = []; archP2Said = false; archAimSaid = false; archTwangSaid = false; archHedgeSaid = false; archBoneSaid = false; archDone1Said = !!archDone1();
  stopAim();
  A.clearClacs(); A.clearSpikes();
  scene3D.holdNight = false;
  wireArchery(A);
}
function archLook() {
  const A = archA(), x = axt();
  if (!A) return;
  if (A.rackObj.labelText !== x.rack) { A.rackObj.labelText = x.rack; scene3D.setSpotMaterial(A.rackObj, 'talk', x.rack); }
  if (A.chestObj.labelText !== x.chest) { A.chestObj.labelText = x.chest; scene3D.setSpotMaterial(A.chestObj, 'talk', x.chest); }
  const chest = !!game && archChest();
  if (A.chest.visible !== chest) A.showChest(chest);
  scene3D.archeryQuiver = !!game && archDone1();
}
// The rack: the bow is made here; then it takes you to the shooting line (and at night, in part 2, a
// word brings the night and the Clac-Os).
function rackTouch() {
  archSync();
  const a = archState(), x = axt();
  if (archBusy() || spellContext) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!a.bow) {
    spellContext = { type: 'bowmake', word: pickWord(levelAt(0)), tries: 0, lead: x.makeLead };
    openSpellModal(`🏹 ${x.makeTitle}`, x.makeInstr, '🔨');
    return;
  }
  if (archFight(a) && (scene3D.night ?? 0) < 0.5) {
    spellContext = { type: 'bownight', word: pickWord(levelAt(0)), tries: 0, lead: x.nightLead };
    openSpellModal(`🌙 ${x.nightTitle}`, x.nightInstr, '🌙');
    return;
  }
  if (archDone1(a) && !archPartTwo()) { toast(`💀 ${x.soon}`, 5500); speak(x.soon, 0.95); }
  toLineAndAim();
}
// The chief's chest on his rock (after the battle): a word opens it.
function clacChestTouch() {
  archSync();
  const a = archState(), x = axt();
  if (archBusy() || spellContext || !archChest(a)) return;
  stopAim();
  spellContext = { type: 'clacchest', word: pickWord(levelAt(0)), tries: 0, lead: x.chestLead };
  openSpellModal(`🎁 ${x.chestTitle}`, x.chestInstr, '🎁');
}
function toLineAndAim() {
  scene3D.teleport(RANGE.x, RANGE.z, -Math.PI / 2);
  scene3D.pet?.catchUp?.();
  setTimeout(() => startAim(), 250);
}
// Bow mode on and off (the 🏹 button, the ✖ button).
function startAim() {
  archSync();
  const a = archState(), x = axt(), A = archA();
  if (!A || !game || A.aiming || scene3D.worlds?.current || spellContext) return;
  if (!a.bow) { toast(`🏹 ${x.noBow}`, 5500); speak(x.noBow, 0.95); newsTarget = { show: 'bowrack', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!A.enterAim()) { toast(`🏹 ${x.nothing}`, 5500); speak(x.nothing, 0.95); newsTarget = { show: 'bowrack', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  archFrom = scene3D.player.position.clone();
  A.firstPick = a.shots === 0 ? 'balloon' : null;
  bowHud(true);
  playTone(392, 0.12, 'triangle', 0.06); playTone(523, 0.16, 'triangle', 0.06, 0.1);
  if (!archAimSaid) { archAimSaid = true; const l = (progress.age ?? 6) <= 5 ? x.aimHelp5 : x.aimHelp; toast(`🎯 ${l}`, 6000); speak(l, 0.95); }
  archLast = 0;
  if (!archRaf) archRaf = requestAnimationFrame(archHudLoop);
}
function stopAim() {
  const A = archA();
  if (A?.aiming) A.exitAim();
  bowHud(false);
}
// "Tirer": the word window (the world freezes); the right word sends the arrow.
function bowFire() {
  const A = archA(), x = axt();
  if (!A?.aiming || A.shot || spellContext || !game) return;
  const target = A.pickLock() ?? archLock;
  if (!target) { toast(`🏹 ${x.nothing}`, 4000); speak(x.nothing, 0.95); return; }
  spellContext = { type: 'arrow', target, word: pickWord(levelAt(0)), tries: 0, lead: x.shotLead };
  openSpellModal(`🏹 ${x.shotTitle}`, x.shotInstr, '🏹');
}
// The aiming overlay: the sight, the ring on the chosen target, "Tirer" and the ✖ to put the bow away.
function bowHud(on) {
  let box = $('#bow-hud');
  if (!box && on) {
    box = el('div', 'bow-hud'); box.id = 'bow-hud';
    const ret = el('div', 'bow-reticle'); ret.id = 'bow-reticle';
    const lock = el('div', 'bow-lock'); lock.id = 'bow-lock';
    const fire = el('button', 'bow-fire', ''); fire.id = 'bow-fire'; fire.type = 'button';
    const exit = el('button', 'bow-exit', '✖'); exit.id = 'bow-exit'; exit.type = 'button';
    fire.addEventListener('click', (e) => { e.preventDefault(); bowFire(); });
    exit.addEventListener('click', (e) => { e.preventDefault(); stopAim(); });
    box.append(lock, ret, fire, exit);
    $('#screen-game').append(box);
  }
  document.body.classList.toggle('is-aiming', !!on);
  if (!box) return;
  box.hidden = !on;
  if (on) { $('#bow-fire').textContent = `🏹 ${axt().fire}`; $('#bow-exit').setAttribute('aria-label', axt().exit); }
}
function archHudLoop(now) {
  archRaf = 0;
  const A = archA(), s = scene3D;
  if (!A?.aiming || !game || s.mode !== 'play') { if (A?.aiming) stopAim(); else bowHud(false); return; }
  const dt = archLast ? Math.min(0.05, (now - archLast) / 1000) : 0;
  archLast = now;
  // Teleported away (a bed, a travel sign…): the bow goes back on the back.
  if (archFrom && Math.hypot(s.player.position.x - archFrom.x, s.player.position.z - archFrom.z) > 3) { stopAim(); return; }
  s.zombies.grace = Math.max(s.zombies.grace, 0.5); // (no zombie bite while aiming)
  const box = $('#bow-hud');
  box.hidden = !!spellContext || !!A.shot;
  if (!spellContext && !A.shot) {
    let jx = s.joystick.active ? s.joystick.x : 0, jy = s.joystick.active ? s.joystick.y : 0;
    if (s.keys.arrowleft || s.keys.a || s.keys.q) jx -= 1;
    if (s.keys.arrowright || s.keys.d) jx += 1;
    if (s.keys.arrowup || s.keys.w || s.keys.z) jy += 1;
    if (s.keys.arrowdown || s.keys.s) jy -= 1;
    if (jx || jy) A.moveReticle(jx * dt * 0.5, -jy * dt * 0.5); // (at every age: the parent, 2 Dec)
    const lock = A.pickLock();
    archLock = lock;
    if (lock) {
      const sp = A.screenOf(lock.pos);
      // Left alone, the sight hooks onto the chosen target.
      if (!A.reticle) A.reticle = { x: sp.x, y: sp.y };
      A.snapT = (A.snapT ?? 0) - dt;
      if (A.snapT <= 0) { const k = Math.min(1, dt * 8); A.reticle.x += (sp.x - A.reticle.x) * k; A.reticle.y += (sp.y - A.reticle.y) * k; }
      const cam = s.camera, dist = cam.position.distanceTo(lock.pos);
      const px = Math.max(34, Math.min(140, (lock.r * 2.4 / (2 * dist * Math.tan((cam.fov * Math.PI) / 360))) * box.clientHeight));
      const L = $('#bow-lock');
      L.hidden = false;
      L.style.left = `${sp.x * 100}%`; L.style.top = `${sp.y * 100}%`; L.style.width = L.style.height = `${px}px`;
      L.classList.toggle('is-clac', lock.kind === 'clac');
    } else $('#bow-lock').hidden = true;
    const R = $('#bow-reticle');
    if (A.reticle) { R.style.left = `${A.reticle.x * 100}%`; R.style.top = `${A.reticle.y * 100}%`; }
  }
  archRaf = requestAnimationFrame(archHudLoop);
}
// The scene's callbacks: what the arrows hit, what the Clac-Os do.
function wireArchery(A) {
  if (A.wired) return;
  A.wired = true;
  A.onImpact = (o, gold, first) => {
    const x = axt(), a = archState();
    if (!a) return;
    if (!first) archFloat(o.pos, '×2 ✨', '#ffd34a', 0.6);
    if (o.kind === 'balloon') { sfxBalloon(); a.balloons++; archFloat(o.pos, '💥 Pop !', '#ffffff', 0.5); if (first) speak(x.balloon, 1.05); }
    else if (o.kind === 'target') { sfxThock(); archFloat(o.pos, o.bull ? '🎯' : '✓', '#ffe36a', 1.0); if (first) speak(o.bull ? x.bull : x.target, 1.05); }
    else if (o.kind === 'apple') {
      a.apples++; sfxThock(); sfxStar();
      if (first) speak(x.apple, 1.05);
      // The gag: the scarecrow shivers, its straw hair standing on end.
      setTimeout(() => { if (!game) return; sfxPouet(); archFloat(A.scareHead.position, `😱 ${x.scareFloat}`, '#ffffff', 0.8); toast(`🎃 ${x.scare}`, 5000); speak(x.scare, 1.05); }, 1300);
    }
    saveGame();
  };
  A.onShotDone = (sh) => {
    const x = axt(), a = archState();
    if (!a || sh.target.kind === 'clac') return;
    if (archDone1(a) && !archDone1Said) {
      archDone1Said = true;
      setTimeout(() => { if (!game) return; sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 400); toast(`🏆 ${x.done1}`, 7000); speak(x.done1, 0.95); if (archPartTwo()) onArchPartTwo(true); }, 2200);
    } else if (a.shots < SHOTS1) setTimeout(() => { if (!game || spellContext) return; const l = x.shotsLeft(SHOTS1 - a.shots); toast(`🎯 ${l}`, 3500); if (archOnce('left', 2500)) speak(l, 1.05); }, 2400);
  };
  A.onRise = () => { if (archOnce('rise', 1500)) sfxBones(8); };
  A.onAim = (c) => {
    const x = axt();
    playTone(600, 0.6, 'sine', 0.04, 0, 1200);
    if (!archTwangSaid) { archTwangSaid = true; toast(`⚠️ ${x.twang}`, 5500); speak(x.twang, 1.0); }
  };
  A.onTwang = (c) => { sfxTwang(); archFloat(c.g.position, `🏹 ${axt().twangFloat}`, '#ffd34a', c.chief ? 3.4 : 2.4); };
  A.onMiss = () => { if (archOnce('miss', 9000)) { archFloat(scene3D.player.position, `😅 ${axt().miss}`, '#ffffff', 2.2); } };
  A.onHeroHit = () => {
    const a = archState();
    if (!a) return;
    a.hits++;
    archHurt();
  };
  A.onClac = (c, down) => {
    const x = axt(), a = archState();
    if (!a) return;
    if (!down) { a.chiefHp = c.hp; sfxBones(4); sfxHit(); const l = x.chiefHit(c.hp); archFloat(c.g.position, '💥', '#ffffff', 3.4); toast(`💀 ${l}`, 4500); speak(l, 1.05); saveGame(); return; }
    sfxBones(10); sfxHit();
    archFloat(c.g.position, `💀 ${x.clacFloat}`, '#ffffff', c.chief ? 3.2 : 2.4);
    if (c.chief) { a.chiefHp = 0; a.chief = true; } else a.clacs = Math.min(CLACS, a.clacs + 1);
    progress.stars += c.chief ? 5 : 2; game.starsEarned += c.chief ? 5 : 2;
    if (archOnce('down', 20000)) speak(x.clacDown, 1.05);
    // The dog steals a bone (the first time, then now and then).
    if (scene3D.pet?.tamed && (!archBoneSaid || Math.random() < 0.5)) setTimeout(() => {
      if (!game || !A.dogSteals()) return;
      a.bones++;
      sfxBark();
      if (!archBoneSaid) { archBoneSaid = true; const l = x.dogBone(game.pet?.name ?? ''); toast(`🦴 ${l}`, 4500); speak(l, 1.05); }
    }, 1400);
    updateGameUI(); saveGame();
  };
  A.onFlee = (c) => {
    const x = axt(), a = archState();
    if (!a) return;
    if (archChest(a) && c.chief) { queueArchMsg(`🎁 ${x.chiefDown}`, undefined, 'victory', { x: CHIEF_AT.x, z: CHIEF_AT.z }, 'clac'); archLook(); return; }
    if (c.chief) return;
    const left = CLACS - a.clacs;
    if (left > 0) queueArchMsg(`💀 ${x.clacsLeft(left)}`, undefined, null, null, 'clac');
    else if (a.chiefHp > 0) queueArchMsg(`👑 ${x.chiefIntro}`, undefined, 'pop', null, 'clac');
  };
}
// An arrow in the bag: a heart (like the zombies: all of them and it is back home, softly).
function archHurt() {
  const x = axt();
  if (absorbBonusHeart()) return; // (a soup's golden heart, J20)
  hearts = Math.min(hearts, maxHearts()) - 1;
  hurtAt = performance.now();
  sfxHit();
  archFloat(scene3D.player.position, `🦔 ${x.hedgeFloat}`, '#ff8a7a', 2.4);
  if (hearts <= 0) { hearts = maxHearts(); renderHearts(); stopAim(); archA()?.clearSpikes(); knockOut('clacos'); return; }
  const l = !archHedgeSaid ? `${x.hedgehog} ${x.hurt(hearts)}` : `${x.hedgeFloat} ${x.hurt(hearts)}`;
  archHedgeSaid = true;
  toast(`🦔 ${l}`, 4500); speak(l, 1.05);
  const f = $('#hurt-flash');
  if (f) { f.hidden = false; f.classList.remove('is-on'); void f.offsetWidth; f.classList.add('is-on'); setTimeout(() => { f.hidden = true; }, 600); }
  renderHearts();
}
// After a word of the range: the bow is made, an arrow flies, the night falls, the chest opens.
function archerySpelled(ctx) {
  const x = axt(), a = archState(), A = archA();
  if (ctx.type === 'bowmake') {
    a.bow = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🏹 ${x.made}`, say: x.made, emoji: '🏹', after: () => {
      sfxClang(); newsTarget = null; updateMapPins(); playSinceWord = 0;
      for (const c of ['#ffd34a', '#ff8a2a', '#ffffff']) scene3D.particleBurst(A.rackObj.worldPos.clone().setY(1.4), c, 18);
      setTimeout(() => toLineAndAim(), 700);
    } };
  }
  if (ctx.type === 'arrow') {
    const gold = !!ctx.firstTry;
    if (ctx.target?.kind !== 'clac') a.shots++;
    if (gold) a.gold++;
    saveGame();
    return { text: `${gold ? '✨' : '🏹'} ${gold ? x.gold : x.normal}`, say: gold ? x.gold : x.normal, emoji: '🏹', after: () => {
      playSinceWord = 0;
      if (!A.aiming) A.enterAim();
      if (A.shoot(ctx.target, gold)) { sfxWhoosh(); if (gold) sfxStarUp(); } else bowHud(false);
    } };
  }
  if (ctx.type === 'bownight') {
    a.nights++;
    saveGame();
    return { text: `🌙 ${x.nightFalls}`, say: x.nightFalls, emoji: '🌙', after: () => {
      scene3D.dayTime = 0.68 * 420; scene3D._skyT = 1;
      sfxBones(8); playTone(220, 0.8, 'sine', 0.06, 0, 110);
      setTimeout(() => toLineAndAim(), 900);
    } };
  }
  // The chief's chest: the night archer's outfit, and the sun comes up.
  const first = !a.suit;
  a.suit = true;
  progress.stars += 15; game.starsEarned += 15;
  if (first) { unlockCostume('archer'); costumeState().current = 'archer'; applyCostume(); saveProgress(); }
  saveGame(); updateGameUI();
  return { text: `🏆 ${x.chestOpen}`, say: x.chestOpen, emoji: '🏹', after: () => {
    sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500);
    A.showChest(false); scene3D.holdNight = false;
    scene3D.particleBurst(A.chest.position.clone().setY(A.chest.position.y + 0.8), '#ffd34a', 30);
    if (scene3D.pet?.tamed) { sfxBark(); scene3D.pet.joy?.(); }
    setTimeout(() => { scene3D.dayTime = 0.01 * 420; scene3D._skyT = 1; }, 1500);
  } };
}
function onArchPartTwo(force = false) {
  const a = game?.archery;
  if (!archDone1(a) || archP2Said || (archDone2(a) && !force)) return;
  archP2Said = true;
  if (archDone2(a)) return;
  queueArchMsg(`💀 ${axt().partTwo}`, undefined, 'pop', 'bowrack', 'p2');
}
function tickArchery() {
  const A = archA();
  if (!game || !A || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J13');
  archSync();
  archLook();
  if (archPartTwo()) onArchPartTwo();
  const a = archState(), x = axt(), world = !!scene3D.worlds?.current;
  $('#bow-btn').hidden = !a.bow || world || A.aiming || !!scene3D.horses?.riding;
  // The night of the Clac-Os: they come out of the wood, and the night lasts until they are beaten.
  const fight = archFight(a), night = (scene3D.night ?? 0) > 0.5;
  if (fight && night && !world && !A.clacs.length) {
    A.spawnWave(CLACS - a.clacs, a.chiefHp);
    queueArchMsg(`💀 ${x.wave}`, undefined, 'pop', { x: RANGE.x, z: RANGE.z }, 'wave');
  }
  if (A.clacs.length && (scene3D.night ?? 0) < 0.3) A.clearClacs(); // (the sun is up: they hide)
  if (!fight && A.clacsUp.length) for (const c of A.clacsUp) { c.state = 'flee'; c.t = 0; c.g.rotation.y = -Math.PI / 2; }
  scene3D.holdNight = fight && A.clacs.length > 0;
  A.noShoot = !!spellContext || knocking || !!window.__se?.clacPeace;
  // Rien de muet: stopping at the rack says what it is for.
  archCool -= 0.3;
  const p = scene3D.player.position;
  const atRack = !world && Math.hypot(p.x - RACK.x, p.z - RACK.z) < 2.8;
  archDwell = atRack && !archBusy() && !spellContext && !A.aiming ? archDwell + 0.3 : 0;
  if (archDwell > 0.9 && archCool <= 0) {
    archCool = 30; archDwell = 0;
    const l = !a.bow ? x.makeLead : archDone1(a) && !archPartTwo() ? x.soon : null;
    if (l) { toast(`🏹 ${l}`, 5500); speak(l, 0.95); }
  }
  if (archMsgs.length && !mineBusy() && !world && !spellContext && !A.shot && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = archMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the bow, the arrows, the Clac-Os, written and read.
function archLines() {
  const a = game?.archery, x = axt(), dx = dtx();
  if (!game || !archA()) return [];
  if (!a?.bow) return [`🏹 ${x.name} : ${x.notYet}`];
  const two = archPartTwo();
  const p1 = archDone1(a) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : archDone2(a) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🏹 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(a.bow, a.shots, a.gold)];
  if (two && archDone1(a)) l.push(x.lines2(a.clacs, a.chief, a.suit));
  return l;
}
function archSpeech() {
  const l = archLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, ' : oui').replace(/ …/g, ' : pas encore').replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE DRAGON'S NEST (J14) ===== */
// Session 1: on the mountain, east of the summit, Zéphyr the cloud dragon is asleep in his nest. A word
// wakes him (his terrible roar: "couic!"). Three words in a row, and he takes the hero for a 45-second
// flight over the island: the joystick steers, shooting stars to catch, his wings blow the leaves away.
// Back at the nest, three shooting stars have fallen around it: a word sends each one back into the sky.
// Session 2 (part 2 of J14): a word and Zéphyr climbs up to the islands in the clouds (a world of its own,
// dragon.js): a word on each rainbow stone for a bridge (3), cloud sheep that go POUF and bounce the hero
// up (a word each), the cloud chest (a word: the dragon rider outfit). Then the ride home: a looping,
// the jump, the hang-glider, "pouf" by the nest, and the dog runs over barking.
const zxt = () => ZX[lang] ?? ZX.fr;
function dragonState() {
  if (!game) return null;
  const d = (game.dragon ??= { awake: false, flights: 0, caught: 0, fallen: [false, false, false], back: 0, skyVisits: 0, bridges: 0, sheep: 0, chest: false, suit: false });
  d.fallen ??= [false, false, false];
  return d;
}
const dragonPartTwo = () => releasePart(14) === 2;
const dragonDone1 = (d = game?.dragon) => !!d && d.flights >= 1 && d.back >= FALLEN;
const dragonDone2 = (d = game?.dragon) => !!d && d.suit;
const dragonN = () => scene3D?.dragon ?? null;
const skyWorld = () => (scene3D?.worlds?.current?.id === 'sky' ? scene3D.worlds.current : null);
const dfast = () => !!window.__se?.dragonFast;
let dragonMsgs = [], dragonGame = null, dragonSaidAt = {}, dragonP2Said = false, dragonLoading = false, dragonDwell = 0, dragonCool = 0;
function queueDragonMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) dragonMsgs = dragonMsgs.filter((m) => m.key !== key); dragonMsgs.push({ text, say, sfx, show, key }); }
function dragonOnce(key, ms) { const n = performance.now(); if (n - (dragonSaidAt[key] ?? -1e9) < ms) return false; dragonSaidAt[key] = n; return true; }
function dragonFloat(pos, text, color = '#ffffff', dy = 2.2) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function dragonBusy() { return mineBusy(true) || dragonLoading || winterLoading; }
function sfxCouic() { playTone(1900, 0.09, 'square', 0.06, 0, 2600); playTone(2400, 0.12, 'triangle', 0.05, 0.08, 1700); }
function sfxWings() { for (let i = 0; i < 3; i++) playNoise({ type: 'lowpass', freq: 420, q: 0.7, volume: 0.16, duration: 0.18, delay: i * 0.22 }); }
function sfxRainbow() { [784, 988, 1175, 1319, 1568, 1976].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.06, i * 0.07)); }
const dogName = () => game?.pet?.name || (lang === 'en' ? 'Your dog' : 'Ton chien');
// A new game (or the first tick): the nest as saved, nobody in the air.
function dragonSync() {
  const N = dragonN();
  if (!N || dragonGame === game) return;
  dragonGame = game; dragonMsgs = []; dragonP2Said = false; dragonLoading = false;
  if (skyWorld()) scene3D.worlds.leave();
  if (N.riding) N._endRide(false);
  dragonHud(false);
  const d = game?.dragon;
  N.setAwake(!!d?.awake);
  N.setFallen(d?.fallen ?? [false, false, false]);
  wireDragon(N);
}
function dragonLook() {
  const N = dragonN(), x = zxt();
  if (!N) return;
  if (N.obj.labelText !== x.zephyr) { N.obj.labelText = x.zephyr; scene3D.setSpotMaterial(N.obj, 'talk', x.zephyr); }
  for (const o of N.fallObjs) if (o.labelText !== x.star) { o.labelText = x.star; scene3D.setSpotMaterial(o, 'talk', x.star); o.iconHolder.visible = false; }
  N.fallObjs.forEach((o, i) => { if (o.labelEl) o.labelEl.style.display = o.active ? '' : 'none'; void i; });
}
// Zéphyr in his nest: wakes up, the three words, the flight; part 2: up to the clouds.
function zephyrTouch() {
  dragonSync();
  const d = dragonState(), x = zxt(), N = dragonN();
  if (dragonBusy() || spellContext || N.riding || N.wakeT >= 0) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!d.awake) {
    spellContext = { type: 'zwake', word: pickWord(levelAt(0)), tries: 0, lead: x.wakeLead };
    openSpellModal(`🐉 ${x.wakeTitle}`, x.wakeInstr, '🐉');
    return;
  }
  if (d.flights === 0) { openDragonChain(0); return; }
  if (!dragonDone1(d)) { sfxCouic(); toast(`⭐ ${x.starsFirst}`, 5000); speak(x.starsFirst, 0.95); const i = d.fallen.findIndex(Boolean); if (i >= 0) { newsTarget = { show: N.fallObjs[i].worldPos, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); } return; }
  if (!dragonPartTwo()) { sfxCouic(); toast(`🐉 ${x.soon}`, 5500); speak(x.soon, 0.95); return; }
  spellContext = { type: 'zsoar', word: pickWord(levelAt(0)), tries: 0, lead: x.soarLead };
  openSpellModal(`☁️ ${x.soarTitle}`, x.soarInstr, '🐉');
}
function openDragonChain(k) {
  const x = zxt();
  if (!game || spellContext || dragonN()?.riding) return;
  spellContext = { type: 'zchain', k, word: pickWord(levelAt(0)), tries: 0, lead: x.chainLead(k + 1) };
  openSpellModal(`🐉 ${x.chainTitle(k + 1)}`, x.chainInstr, '🐉');
}
function dragonStarTouch(i) {
  dragonSync();
  const d = dragonState(), x = zxt();
  if (dragonBusy() || spellContext || !d.fallen[i]) return;
  spellContext = { type: 'zstar', star: i, word: pickWord(levelAt(0)), tries: 0, lead: x.starLead };
  openSpellModal(`⭐ ${x.starTitle}`, x.starInstr, '⭐');
}
function startDragonFlight() {
  const d = dragonState(), x = zxt(), N = dragonN();
  if (!N || N.riding) return;
  d.flights++;
  saveGame();
  newsTarget = null; updateMapPins();
  sfxWings(); sfxCouic();
  N.startFlight({ seconds: window.__se?.dragonFlight ?? FLIGHT_S, auto: !!window.__se?.dragonAuto });
  dragonHud(true);
  void x;
}
// The scene's callbacks: the leaves, the stars caught, the way home, the landing.
function wireDragon(N) {
  if (N.wired) return;
  N.wired = true;
  N.onLeaves = () => { const x = zxt(); sfxWings(); dragonFloat(N.base.clone(), `🍃 ${x.leaves}`, '#c8f0a0', 2.6); };
  N.onFly = () => { const x = zxt(); toast(`🐉 ${x.takeoff}`, 6000); speak(x.takeoff, 1.0); };
  N.onStar = (n, pos) => {
    const x = zxt(), d = dragonState();
    sfxStar(); d.caught++;
    progress.stars += 1; game.starsEarned += 1;
    dragonFloat(pos, '+1 ⭐', '#ffe36a', 0.5);
    scene3D.particleBurst(pos, '#ffe36a', 16);
    if (n === 1 || n % 3 === 0) speak(x.starGot(n), 1.05);
    updateGameUI();
  };
  N.onTen = () => speak(zxt().tenLeft, 1.05);
  N.onHome = () => { const x = zxt(); toast(`🏡 ${x.goHome}`, 3000); speak(x.goHome, 1.0); };
  N.onLanded = (caught) => {
    const x = zxt(), d = dragonState();
    dragonHud(false);
    sfxBoingSoft(); sfxWings();
    const dog = scene3D.pet?.tamed;
    const l = dog ? `${x.landed} ${x.dogWaits(dogName())}` : x.landed;
    toast(`🐉 ${l}`, 5000); speak(l, 1.0);
    if (dog) setTimeout(() => { sfxBark(); scene3D.pet?.joy?.(); }, 700);
    if (!dragonDone1(d) && d.back < FALLEN && !d.fallen.some(Boolean)) {
      d.fallen = [true, true, true];
      setTimeout(() => {
        if (!game) return;
        N.setFallen(d.fallen, true); sfxStarUp();
        queueDragonMsg(`⭐ ${x.fallen}`, undefined, 'pop', N.fallObjs[0].worldPos, 'fallen');
      }, dfast() ? 300 : 2500);
    }
    saveGame(); updateGameUI();
    void caught;
  };
}
// The flight's little display: stars caught and seconds left.
function dragonHud(on) {
  let box = $('#dragon-hud');
  if (!box && on) { box = el('div', 'dragon-hud'); box.id = 'dragon-hud'; $('#screen-game').append(box); }
  if (!box) return;
  const f = dragonN()?.fly;
  box.hidden = !on || !f || f.stage === 'soar';
  document.body.classList.toggle('is-flying', !box.hidden);
  if (!box.hidden) box.textContent = zxt().hud(f.caught ?? 0, Math.max(0, Math.ceil(f.left ?? 0)));
}
// ----- the islands in the clouds -----
function enterSky() {
  const x = zxt(), d = dragonState();
  dragonLoading = true;
  newsTarget = null; updateMapPins();
  showWorldLoading(x.loading, '☁️');
  afterPaint(() => {
    if (!game || !scene3D) { dragonLoading = false; $('#world-loading').hidden = true; return; }
    const first = !d.skyVisits;
    const sw = new SkyWorld(scene3D, { state: d, first });
    dragonN().park();
    scene3D.worlds.enter(sw);
    wireSky(sw);
    d.skyVisits++;
    saveGame();
    hideWorldLoading(1500, () => {
      dragonLoading = false;
      const l = first ? x.arrive : x.arriveAgain;
      toast(`☁️ ${l}`, 6500); speak(l, 0.95);
      skyPoint();
    });
  });
}
// The golden arrow: the next rainbow stone, or the chest.
function skyPoint() {
  const sw = skyWorld();
  if (!sw) return;
  const k = sw.open.findIndex((o) => !o);
  const pos = k >= 0 ? sw.stoneObjs[k].worldPos : sw.chestObj.active ? sw.chestObj.worldPos : null;
  newsTarget = pos ? { show: pos, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function wireSky(sw) {
  const x = zxt();
  sw.onEdge = () => { if (dragonOnce('edge', 7000)) { toast(`🌈 ${x.edge}`, 5000); speak(x.edge, 1.0); skyPoint(); } };
  sw.onCatch = () => { sfxWings(); sfxCouic(); };
  sw.onSheepBack = () => { for (const sh of sw.sheep) if (sh.pouf < 0) sh.o.active = !sw.ride; if (dragonOnce('sheepback', 15000)) speak(x.sheepBack, 1.05); sfxBaa(); };
  sw.onLeave = () => {
    dragonLoading = false;
    if (spellContext && ['skystone', 'skysheep', 'skychest'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    const N = dragonN();
    N.setAwake(true);
    if (sw.homeGlide) {
      N.glideDown(() => {
        const l = scene3D.pet?.tamed ? `${x.pouf} ${x.dogRuns(dogName())}` : x.pouf;
        sfxPouf(); toast(`🪂 ${l}`, 5000); speak(l, 1.0);
        if (scene3D.pet?.tamed) { setTimeout(sfxBark, 400); setTimeout(sfxBark, 1100); }
      });
    } else scene3D.player.position.set(LAND_AT.x, scene3D.groundAt(LAND_AT.x, LAND_AT.z), LAND_AT.z);
  };
}
function skyStoneTouch(k) {
  const sw = skyWorld(), x = zxt();
  if (!sw || dragonBusy() || spellContext || sw.ride || sw.open[k]) return;
  spellContext = { type: 'skystone', k, word: pickWord(levelAt(0)), tries: 0, lead: x.stoneLead };
  openSpellModal(`🌈 ${x.stoneTitle}`, x.stoneInstr, '🌈');
}
function skySheepTouch(k) {
  const sw = skyWorld(), x = zxt();
  if (!sw || dragonBusy() || spellContext || sw.ride || sw.sheep[k].pouf >= 0) return;
  sfxBaa();
  spellContext = { type: 'skysheep', k, word: pickWord(levelAt(0)), tries: 0, lead: x.sheepLead };
  openSpellModal(`☁️ ${x.sheepTitle}`, x.sheepInstr, '🐑');
}
function skyChestTouch() {
  const sw = skyWorld(), x = zxt();
  if (!sw || dragonBusy() || spellContext || sw.ride || !sw.chestObj.active) return;
  spellContext = { type: 'skychest', word: pickWord(levelAt(0)), tries: 0, lead: x.chestLead };
  openSpellModal(`🎁 ${x.chestTitle}`, x.chestInstr, '🎁');
}
// Home: Zéphyr comes, a looping, the jump, the hang-glider.
function goHomeSky() {
  const sw = skyWorld(), x = zxt();
  if (!sw || sw.ride || dragonBusy() || spellContext) return;
  newsTarget = null; updateMapPins();
  sfxWings(); sfxCouic();
  toast(`🐉 ${x.homeAsk}`, 3500); speak(x.homeAsk, 1.0);
  sw.rideHome(() => exitSky(true), {
    onLoop: () => { sfxWhoosh(); toast(`🎢 ${x.loop}`, 3000); speak(x.loop, 1.1); },
    onJump: () => { sfxWhoosh(); toast(`🪂 ${x.jump}`, 3500); speak(x.jump, 1.05); },
  });
}
function exitSky(glide = false) {
  const x = zxt(), sw = skyWorld();
  if (!sw || dragonLoading) return;
  sw.homeGlide = glide;
  dragonLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => { if (skyWorld()) scene3D.worlds.leave(); saveGame(); hideWorldLoading(1100, () => { dragonLoading = false; }); });
}
// After a word of the dragon: he wakes up, one of the three words, a star goes back up, the clouds.
function dragonSpelled(ctx) {
  const x = zxt(), d = dragonState(), N = dragonN(), sw = skyWorld();
  if (ctx.type === 'zwake') {
    d.awake = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🐉 ${x.woke}`, say: x.woke, emoji: '🐉', after: () => {
      newsTarget = null; updateMapPins(); playSinceWord = 0;
      sfxWings();
      N.wake(() => {
        sfxCouic(); launchConfetti(); scene3D.screenShake?.(0.08);
        const l = d.flights === 0 ? `${x.couic} ${x.chainAsk}` : x.couic;
        toast(`🐉 ${l}`, 7000); speak(l, 1.0);
        if (d.flights === 0) setTimeout(() => { if (game && !spellContext) openDragonChain(0); }, dfast() ? 1200 : 9000);
      });
    } };
  }
  if (ctx.type === 'zchain') {
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const last = ctx.k >= CHAIN - 1;
    return { text: `${last ? '🐉' : '✨'} ${x.chainOk(ctx.k + 1)}`, say: x.chainOk(ctx.k + 1), emoji: last ? '🐉' : '⭐', after: () => {
      playSinceWord = 0;
      if (!last) { sfxCouic(); setTimeout(() => openDragonChain(ctx.k + 1), 500); return; }
      launchConfetti();
      setTimeout(() => startDragonFlight(), 600);
    } };
  }
  if (ctx.type === 'zstar') {
    const wasDone = dragonDone1(d);
    d.fallen[ctx.star] = false; d.back++;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    const k = Math.min(d.back, FALLEN);
    return { text: `⭐ ${x.starBack(k, FALLEN)}`, say: x.starBack(k, FALLEN), emoji: '⭐', after: () => {
      playSinceWord = 0;
      N.sendStar(ctx.star); sfxStarUp();
      if (!wasDone && dragonDone1(d)) { dragonMsgs = dragonMsgs.filter((m) => m.key !== 'left' && m.key !== 'fallen'); queueDragonMsg(`🏆 ${x.done1}`, undefined, 'victory'); if (dragonPartTwo()) onDragonPartTwo(true); }
      else { const i = d.fallen.findIndex(Boolean); if (i >= 0) queueDragonMsg(`⭐ ${x.starsLeft(d.fallen.filter(Boolean).length)}`, undefined, null, N.fallObjs[i].worldPos, 'left'); }
    } };
  }
  if (ctx.type === 'zsoar') {
    saveGame();
    return { text: `☁️ ${x.soar}`, say: x.soar, emoji: '🐉', after: () => {
      playSinceWord = 0; newsTarget = null; updateMapPins();
      sfxWings(); sfxCouic(); launchConfetti();
      dragonLoading = true;
      N.soar(() => { dragonLoading = false; enterSky(); });
    } };
  }
  if (ctx.type === 'skystone') {
    sw?.openBridge(ctx.k);
    const n = sw ? sw.open.filter(Boolean).length : ctx.k + 1;
    d.bridges = Math.max(d.bridges, n);
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🌈 ${x.bridge(n, BRIDGES)}`, say: x.bridge(n, BRIDGES), emoji: '🌈', after: () => {
      playSinceWord = 0; sfxRainbow(); launchConfetti();
      const w = skyWorld();
      if (w) for (const c of ['#ff4a4a', '#ffe14a', '#4aa8ff', '#a86aff']) scene3D.particleBurst(w.stoneObjs[ctx.k].worldPos.clone().setY(w.stoneObjs[ctx.k].worldPos.y + 1.4), c, 14);
      skyPoint();
    } };
  }
  if (ctx.type === 'skysheep') {
    d.sheep++;
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    return { text: `☁️ ${x.sheepPouf}`, say: x.sheepPouf, emoji: '☁️', after: () => {
      playSinceWord = 0;
      const w = skyWorld();
      if (!w) return;
      w.pouf(ctx.k); w.sheep[ctx.k].o.active = false;
      sfxPouf(); sfxBaa();
      // The gag: POUF! The hero is sent up in the air (and lands back softly on the island).
      setTimeout(() => { if (skyWorld()) { sfxBoing(); scene3D.playerVY = 13; scene3D.onGround = false; } }, 200);
    } };
  }
  // The cloud chest: the dragon rider outfit (the first time), then Zéphyr comes to take the hero home.
  const first = !d.suit;
  d.chest = true; d.suit = true;
  progress.stars += first ? 15 : 5; game.starsEarned += first ? 15 : 5;
  if (first) { unlockCostume('dragon'); costumeState().current = 'dragon'; applyCostume(); saveProgress(); }
  saveGame(); updateGameUI();
  const l = first ? x.chestOpen : x.chestAgain;
  return { text: `🏆 ${l}`, say: l, emoji: '🐉', after: () => {
    sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500);
    skyWorld()?.openChest();
    if (scene3D.pet?.tamed) { sfxBark(); scene3D.pet.joy?.(); }
    setTimeout(() => goHomeSky(), dfast() ? 1200 : 4000);
  } };
}
function onDragonPartTwo(force = false) {
  const d = game?.dragon;
  if (!dragonDone1(d) || dragonP2Said || (dragonDone2(d) && !force)) return;
  dragonP2Said = true;
  if (dragonDone2(d)) return;
  queueDragonMsg(`☁️ ${zxt().partTwo}`, undefined, 'pop', 'zephyr', 'p2');
}
function tickDragon() {
  const N = dragonN();
  if (!game || !N || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J14');
  dragonSync();
  dragonLook();
  if (dragonPartTwo()) onDragonPartTwo();
  const d = dragonState(), x = zxt(), sw = skyWorld();
  if (N.fly) dragonHud(true);
  // Rien de muet: stopping by the nest says what Zéphyr needs.
  dragonCool -= 0.3;
  const p = scene3D.player.position;
  const atNest = !scene3D.worlds?.current && !N.riding && Math.hypot(p.x - NEST.x, p.z - NEST.z) < 4.6;
  dragonDwell = atNest && !dragonBusy() && !spellContext ? dragonDwell + 0.3 : 0;
  if (dragonDwell > 0.9 && dragonCool <= 0) {
    dragonCool = 30; dragonDwell = 0;
    const l = !d.awake ? x.sleep : dragonDone1(d) && !dragonPartTwo() ? x.soon : null;
    if (l) { if (!d.awake) sfxSnore(); toast(`🐉 ${l}`, 6000); speak(l, 0.95); }
  }
  if (dragonMsgs.length && !mineBusy() && !N.riding && !sw?.ride && !dragonLoading && !spellContext && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = dragonMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, Zéphyr, the flight, the stars, the bridges, the outfit, written and read.
function dragonLines() {
  const d = game?.dragon, x = zxt(), dx = dtx();
  if (!game || !dragonN()) return [];
  if (!d?.awake) return [`🐉 ${x.name} : ${x.notYet}`];
  const two = dragonPartTwo();
  const p1 = dragonDone1(d) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : dragonDone2(d) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🐉 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(d.awake, d.flights, d.caught, Math.min(d.back, FALLEN))];
  if (two && dragonDone1(d)) l.push(x.lines2(d.bridges, d.sheep, d.suit));
  return l;
}
function dragonSpeech() {
  const l = dragonLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== WOOL AND COLOURS (J15) ===== */
// Session 1: at the farm, next to the sheep, the shepherd's bench: a word and he makes the shears
// ("Clic-clac !"). A word for each of the six farm sheep: the big shears snip, the wool flies off in a
// puff of tufts (its colour goes into the bag)… and the sheep is all skinny and pink, shivering ("Brrr !")
// until its wool grows back (10 minutes of play). Six sheep shorn: the shepherd knits a jumper for the dog.
// Session 2 (part 2 of J15): the shepherd's magic flowers. Pick a flower, give it to a sheep and write its
// colour in a little sentence started in grey (« Le mouton est… rouge. », « La brebis est… verte. »); at 5,
// the first letter. Five colours = the rainbow flock, and Arc-en-ciel the magic sheep comes along (a word:
// the rainbow shepherd outfit, the dog's jumper turns rainbow). Then shear two coloured sheep (coloured
// wool, kept for building in colours, J17).
const wox = () => WOOLX[lang] ?? WOOLX.fr;
function woolState() {
  if (!game) return null;
  const w = (game.wool ??= { shears: false, sheared: Array(WOOL_N).fill(false), regrow: Array(WOOL_N).fill(0), dyed: Array(WOOL_N).fill(null), colors: [], rb: false, cshorn: 0, bag: {}, jumper: false, gags: 0, grown2: false });
  w.sheared ??= Array(WOOL_N).fill(false); w.regrow ??= Array(WOOL_N).fill(0); w.dyed ??= Array(WOOL_N).fill(null); w.colors ??= []; w.bag ??= {};
  return w;
}
const woolPartTwo = () => releasePart(15) === 2;
const woolDone1 = (w = game?.wool) => !!w && w.shears && w.sheared.every(Boolean);
const woolDone2 = (w = game?.wool) => !!w && w.colors.length >= HERD && w.rb && w.cshorn >= CSHEAR;
const woolP2 = (w = game?.wool) => woolPartTwo() && woolDone1(w);
const woolW = () => scene3D?.wool ?? null;
let woolMsgs = [], woolGame = null, woolSaidAt = {}, woolP2Said = false, benchDwell = 0, benchCool = 0, bedDwell = 0, bedCool = 0, woolSaveT = 0;
function queueWoolMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) woolMsgs = woolMsgs.filter((m) => m.key !== key); woolMsgs.push({ text, say, sfx, show, key }); }
function woolOnce(key, ms) { const n = performance.now(); if (n - (woolSaidAt[key] ?? -1e9) < ms) return false; woolSaidAt[key] = n; return true; }
function woolFloat(pos, text, color = '#ffffff', dy = 2.0) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function sfxSnip() { for (let i = 0; i < 4; i++) { playNoise({ type: 'highpass', freq: 3200, q: 1.2, volume: 0.12, duration: 0.05, delay: i * 0.16 }); playTone(2600, 0.04, 'square', 0.03, i * 0.16 + 0.02); } }
function sfxColour() { [659, 784, 988, 1319].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.06, i * 0.06)); playNoise({ type: 'lowpass', freq: 700, q: 0.8, volume: 0.12, duration: 0.25 }); }
const woolDogOn = () => !!game?.pet?.tamed && !!scene3D?.pet?.tamed;
const sheepFlags = (k) => { const w = game?.wool; return { shorn: (w?.regrow[k] ?? 0) > 0, dyed: w?.dyed[k] ?? null }; };
// A new game (or the first tick): the sheep as saved; the wool grew back while the game was closed.
function woolSync() {
  const W = woolW();
  if (!W || woolGame === game) return;
  woolGame = game; woolMsgs = []; woolP2Said = false;
  W.hold(null);
  const w = game?.wool;
  if (w && progress.save?.savedAt) { const away = Math.max(0, (Date.now() - progress.save.savedAt) / 1000); w.regrow = w.regrow.map((r) => Math.max(0, r - away)); }
  applyWoolLook();
}
function applyWoolLook() {
  const W = woolW(), w = game?.wool, x = wox();
  if (!W) return;
  if (W.benchObj.labelText !== x.bench) { W.benchObj.labelText = x.bench; scene3D.setSpotMaterial(W.benchObj, 'talk', x.bench); }
  W.flowerObjs.forEach((o, i) => { const l = x.flower(WOOL_COLORS[i]); if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } });
  for (const o of W.sheepObjs) if (o.labelText !== x.sheep) { o.labelText = x.sheep; scene3D.setSpotMaterial(o, 'talk', x.sheep); }
  if (W.rbObj.labelText !== x.rainbow) { W.rbObj.labelText = x.rainbow; scene3D.setSpotMaterial(W.rbObj, 'talk', x.rainbow); }
  W.benchMade(!!w?.shears);
  const p2 = woolP2(w);
  W.sheep.forEach((a, k) => {
    const f = sheepFlags(k);
    // (While the shears snip, the sheep keeps its wool until it flies off.)
    if (!W.snips.some((sn) => sn.k === k && !sn.burst)) W.setLook(k, f.shorn ? 'shorn' : f.dyed ?? 'natural');
    if (!w?.shears) W.setActive(k, false);
    else if (f.shorn) W.setActive(k, true, false);
    else if (p2) W.setActive(k, true, W.held !== null || !!f.dyed);
    else W.setActive(k, true, true);
  });
  W.setFlowers(p2);
  W.setRainbow(!!w && w.colors.length >= HERD);
  W.dressDog(!w?.jumper ? null : w.rb ? WOOL_COLORS.map((c) => c.hex) : [0xf4f1ea, 0xffa8cc, 0xf4f1ea, 0x8a5a32, 0xf4f1ea]);
}
const woolBusy = () => mineBusy(true) || !!spellContext || !!scene3D?.dragon?.riding;
// The bench: a word and the shepherd makes the shears.
function shearBenchTouch() {
  woolSync();
  const w = woolState(), x = wox();
  if (woolBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!w.shears) {
    spellContext = { type: 'shears', word: pickWord(levelAt(0)), tries: 0, lead: x.shearsLead };
    openSpellModal(`✂️ ${x.shearsTitle}`, x.shearsInstr, '✂️');
    return;
  }
  sfxSnip();
  const l = !woolDone1(w) ? x.shornLeft(w.sheared.filter((s) => !s).length) : !woolPartTwo() ? x.soon : woolDone2(w) ? x.done2 : woolP2Said ? x.partTwo : x.partTwo;
  toast(`✂️ ${l}`, 5000); speak(l, 0.95);
  pointNextWool();
}
// Where the arrow goes next.
function pointNextWool() {
  const w = game?.wool, W = woolW();
  if (!w || !W) return;
  const from = scene3D.player.position;
  let show = null;
  if (!w.shears) show = 'shearbench';
  else if (!woolDone1(w)) show = W.nearest((k) => !w.sheared[k] && !sheepFlags(k).shorn, from);
  else if (woolP2(w)) {
    if (w.colors.length < HERD) show = W.held !== null ? W.nearest((k) => !sheepFlags(k).shorn, from) : { x: BED.x, z: BED.z };
    else if (!w.rb) show = W.rbObj.worldPos;
    else if (w.cshorn < CSHEAR) show = W.nearest((k) => !!sheepFlags(k).dyed && !sheepFlags(k).shorn, from) ?? { x: BED.x, z: BED.z };
  }
  if (show) { newsTarget = { show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function woolSheepTouch(k) {
  woolSync();
  const w = woolState(), x = wox(), W = woolW();
  if (woolBusy() || !w.shears) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const f = sheepFlags(k);
  if (f.shorn) { sfxBaa(); sfxBrrr(); toast(`🐑 ${x.regrow}`, 3500); speak(x.regrow, 1.05); return; }
  if (woolP2(w)) {
    if (W.held !== null) {
      spellContext = { type: 'dye', k, col: W.held, word: dyeWord(k, W.held), tries: 0 };
      spellContext.lead = spellContext.word.letterOf ? x.dyeLetterLead : x.dyeLead;
      openSpellModal(`🌸 ${x.dyeTitle}`, x.dyeInstr, '🐑');
      return;
    }
    if (!f.dyed) { sfxBaa(); toast(`🌸 ${x.needFlower}`, 5000); speak(x.needFlower, 0.95); newsTarget = { show: { x: BED.x, z: BED.z }, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  }
  sfxBaa();
  spellContext = { type: 'shear', k, word: pickWord(levelAt(0)), tries: 0, lead: x.shearLead };
  openSpellModal(`✂️ ${x.shearTitle}`, x.shearInstr, '🐑');
}
// The colour to write: « Le mouton est… rouge. » (the start in grey); at 5, the first letter.
function dyeWord(k, i) {
  const W = woolW(), a = W.sheep[k], c = WOOL_COLORS[i], sub = WOOL_SUBJECT[a?.kind] ?? WOOL_SUBJECT.sheep;
  const en = lang === 'en';
  const word = en ? c.en : sub.g === 'f' ? c.f : c.m;
  const start = en ? sub.en : sub.fr;
  const sentence = `${start[0].toUpperCase()}${start.slice(1)} ${word}.`;
  if ((progress.age ?? 6) <= 5) return { word: word[0], level: 'story', say: wox().letter(word[0].toUpperCase(), word), letterOf: word, sentence };
  return { word, level: 'story', prefix: start, suffix: '.', pic: '🐑', who: '', say: sentence, sentence };
}
function dyeFlowerTouch(i) {
  woolSync();
  const W = woolW(), x = wox();
  if (woolBusy() || !woolP2()) return;
  W.hold(i);
  playTone(880, 0.08, 'triangle', 0.06); playTone(1175, 0.12, 'triangle', 0.06, 0.08);
  scene3D.particleBurst(W.flowerObjs[i].worldPos.clone().setY(W.flowerObjs[i].worldPos.y + 1), `#${WOOL_COLORS[i].hex.toString(16).padStart(6, '0')}`, 14);
  const l = x.pick(WOOL_COLORS[i]);
  toast(`🌸 ${l}`, 4500); speak(l, 1.0);
  applyWoolLook();
  pointNextWool();
}
function rainbowSheepTouch() {
  woolSync();
  const w = woolState(), x = wox(), W = woolW();
  if (woolBusy()) return;
  if (w.rb) {
    sfxBaa(); sfxColour();
    for (const c of ['#ff4a4a', '#ffe14a', '#4aa8ff', '#a86aff']) scene3D.particleBurst(W.rb.position.clone().setY(W.rb.position.y + 1.2), c, 10);
    toast(`🌈 ${x.rbHello}`, 3500); speak(x.rbHello, 1.05);
    return;
  }
  if (w.colors.length < HERD) { toast(`🌈 ${x.rbFirst}`, 4000); speak(x.rbFirst, 0.95); return; }
  sfxBaa();
  spellContext = { type: 'rainbow', word: pickWord(levelAt(0)), tries: 0, lead: x.rbLead };
  openSpellModal(`🌈 ${x.rbTitle}`, x.rbInstr, '🌈');
}
function woolSpelled(ctx) {
  const x = wox(), w = woolState(), W = woolW();
  if (ctx.type === 'shears') {
    w.shears = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `✂️ ${x.shearsMade}`, say: x.shearsMade, emoji: '✂️', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxSnip(); sfxCraft(); launchConfetti();
      const p = W.bench.position.clone().setY(W.bench.position.y + 1.4);
      for (const c of ['#ffe36a', '#ffffff', '#d8dce2']) scene3D.particleBurst(p, c, 16);
      applyWoolLook();
      pointNextWool();
    } };
  }
  if (ctx.type === 'shear') {
    const k = ctx.k, a = W.sheep[k], wasDone = woolDone1(w), wasDone2 = woolDone2(w);
    const dyed = w.dyed[k], woolId = dyed ?? WOOL_NATURAL[a?.kind ?? 'sheep'].id;
    const hex = dyed ? colorById(dyed).hex : WOOL_NATURAL[a?.kind ?? 'sheep'].hex;
    w.bag[woolId] = (w.bag[woolId] ?? 0) + 1;
    w.sheared[k] = true;
    w.regrow[k] = window.__se?.woolRegrow ?? WOOL_REGROW;
    const coloured = !!dyed && woolP2(w);
    if (coloured) w.cshorn++;
    w.dyed[k] = null;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    const n = w.sheared.filter(Boolean).length;
    const text = coloured ? x.cshorn(woolName(woolId, lang), w.cshorn) : x.shorn(woolName(woolId, lang), n, WOOL_N);
    return { text: `✂️ ${text}`, say: text, emoji: '🧶', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxSnip();
      W.snip(k, hex, () => {
        if (!game) return;
        applyWoolLook();
        sfxPouf(); sfxBaa(); setTimeout(sfxBrrr, 500);
        if (a) { woolFloat(a.mesh.position, `🧶 +1`, '#ffffff', 2.2); setTimeout(() => game && woolFloat(a.mesh.position, `🥶 ${x.brrr}`, '#cfe8ff', 1.6), 900); }
        // The gag: the sheep is all skinny without its wool, and shivers (brrr!).
        if (!w.gags) { w.gags = 1; saveGame(); setTimeout(() => { if (game) { toast(`🥶 ${x.gag}`, 6000); speak(x.gag, 1.0); defiMsgAt = performance.now(); } }, 1400); }
      });
      if (!wasDone && woolDone1(w)) {
        w.jumper = true; saveGame();
        woolMsgs = woolMsgs.filter((m) => m.key !== 'left');
        queueWoolMsg(`🧶 ${woolDogOn() ? x.done1(dogName()) : x.done1NoDog}`, undefined, 'victory', null, 'done1');
        if (woolDogOn()) queueWoolMsg(`🐶 ${x.jumperDog(dogName())}`, undefined, 'dog', null, 'dog');
        if (woolPartTwo()) onWoolPartTwo(true);
      } else if (!woolDone1(w)) {
        const left = w.sheared.filter((s) => !s).length;
        queueWoolMsg(`🐑 ${x.shornLeft(left)}`, undefined, null, 'nextsheep', 'left');
      } else if (!wasDone2 && woolDone2(w)) queueWoolMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2');
    } };
  }
  if (ctx.type === 'dye') {
    const k = ctx.k, c = WOOL_COLORS[ctx.col], wasHerd = w.colors.length >= HERD;
    w.dyed[k] = c.id;
    const isNew = !w.colors.includes(c.id);
    if (isNew) w.colors.push(c.id);
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    W.hold(null);
    const text = isNew && w.colors.length <= HERD ? x.dyed(ctx.word.sentence, w.colors.length) : x.dyedMore(ctx.word.sentence);
    return { text: `🌈 ${text}`, say: text, emoji: '🐑', after: () => {
      playSinceWord = 0; newsTarget = null;
      applyWoolLook();
      sfxColour(); sfxBaa();
      W.hop(k);
      const a = W.sheep[k];
      if (a) for (const col of [`#${c.hex.toString(16).padStart(6, '0')}`, '#ffffff', '#ffe36a']) scene3D.particleBurst(a.mesh.position.clone().setY(a.mesh.position.y + 1), col, 16);
      if (!wasHerd && w.colors.length >= HERD) { launchConfetti(); queueWoolMsg(`🌈 ${x.herdDone}`, undefined, 'victory', 'rainbowsheep', 'herd'); }
      else if (w.colors.length < HERD) queueWoolMsg(`🌸 ${x.herdLeft(HERD - w.colors.length)}`, undefined, null, { x: BED.x, z: BED.z }, 'left');
    } };
  }
  // Arc-en-ciel, the magic sheep: the rainbow shepherd outfit, the dog's jumper turns rainbow.
  const wasDone2 = woolDone2(w);
  w.rb = true;
  progress.stars += 10; game.starsEarned += 10;
  unlockCostume('shepherd'); costumeState().current = 'shepherd'; applyCostume();
  saveProgress(); saveGame(); updateGameUI();
  const l = x.rbMet(woolDogOn() && w.jumper ? dogName() : null);
  return { text: `🌈 ${l}`, say: l, emoji: '🌈', after: () => {
    playSinceWord = 0; newsTarget = null;
    sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500);
    applyWoolLook();
    if (woolDogOn()) { sfxBark(); scene3D.pet.joy?.(); }
    if (!wasDone2 && woolDone2(w)) queueWoolMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2');
    else if (w.cshorn < CSHEAR) queueWoolMsg(`✂️ ${x.cshearAsk}`, undefined, 'pop', 'nextcolour', 'cshear');
  } };
}
function onWoolPartTwo(force = false) {
  const w = game?.wool;
  // Part 2: the wool of every sheep has grown back (once).
  if (w && !w.grown2 && woolPartTwo()) { w.grown2 = true; w.regrow = w.regrow.map(() => 0); saveGame(); applyWoolLook(); }
  if (!woolDone1(w) || woolP2Said || (woolDone2(w) && !force)) return;
  woolP2Said = true;
  if (woolDone2(w)) return;
  queueWoolMsg(`🌸 ${wox().partTwo}`, undefined, 'pop', { x: BED.x, z: BED.z }, 'p2');
}
function tickWool(dt) {
  const W = woolW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J15');
  woolSync();
  const w = woolState(), x = wox();
  // The wool grows back (10 minutes of play).
  if (w.regrow.some((r) => r > 0)) {
    w.regrow = w.regrow.map((r) => Math.max(0, r - dt));
    woolSaveT += dt;
    if (woolSaveT > 10 || w.regrow.every((r) => r <= 0)) { woolSaveT = 0; saveGame(); }
  }
  if (woolPartTwo()) onWoolPartTwo();
  applyWoolLook();
  // Rien de muet: the bench and the flower bed say what they are for.
  benchCool -= dt; bedCool -= dt;
  const p = scene3D.player.position, world = !!scene3D.worlds?.current;
  const atBench = !world && Math.hypot(p.x - BENCH.x, p.z - BENCH.z) < 3.4;
  benchDwell = atBench && !woolBusy() ? benchDwell + dt : 0;
  if (benchDwell > 0.8 && benchCool <= 0) {
    benchCool = 30; benchDwell = 0;
    const l = !w.shears ? x.benchSay : woolDone1(w) && !woolPartTwo() ? x.soon : null;
    if (l) { toast(`✂️ ${l}`, 6000); speak(l, 0.95); }
  }
  const atBed = !world && Math.hypot(p.x - BED.x, p.z - BED.z) < 3.4;
  bedDwell = atBed && !woolBusy() ? bedDwell + dt : 0;
  if (bedDwell > 0.8 && bedCool <= 0 && !woolP2(w)) {
    bedCool = 30; bedDwell = 0;
    const l = woolDone1(w) ? x.bedSoon : x.bedLater;
    toast(`🌸 ${l}`, 6000); speak(l, 0.95);
    if (!woolDone1(w)) { newsTarget = { show: 'shearbench', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
  }
  if (woolMsgs.length && !mineBusy() && !spellContext && !world && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = woolMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show === 'nextsheep' || m.show === 'nextcolour') pointNextWool();
    else if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop(); else if (m.sfx === 'dog') { sfxBark(); scene3D.pet?.joy?.(); }
  }
}
// The journal: the two parts, the shears, the sheep shorn, the rainbow flock, the wool, written and read.
function woolLines() {
  const w = game?.wool, x = wox(), dx = dtx();
  if (!game || !woolW()) return [];
  if (!w?.shears) return [`🐑 ${x.name} : ${x.notYet}`];
  const two = woolPartTwo();
  const p1 = woolDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : woolDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🐑 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(w.shears, w.sheared.filter(Boolean).length, w.jumper)];
  if (two && woolDone1(w)) l.push(x.lines2(w.colors.length, w.rb, w.cshorn));
  const bag = Object.entries(w.bag).filter(([, n]) => n > 0).map(([id, n]) => `${woolName(id, lang)} ${n}`).join(' · ');
  if (bag) l.push(`🧶 ${x.bag(bag)}`);
  return l;
}
function woolSpeech() {
  const l = woolLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== BUILDING MODE (J17) ===== */
// Session 1: south of the album, the building plot and its sign. A word and the plot is yours (the wow: a crate
// falls from the sky, BOUM, it bursts open, the starter blocks fly out). Choose a block at the bottom (wood,
// stone, glass, the wool of J15 in its colours), touch the plot to put it down, touch a block to put another one
// on it (or take it away). Each block costs one from the stock; a word gives three more. Alaric's challenge: a
// tower of 5 (Fer comes to see it), then the confetti TNT block (a word lights the fuse… BOUM, everything flies
// off in confetti, a block lands on the dog's head like a little square hat: « Bonk ! »). Then build again: 18
// blocks on the plot. Session 2 (part 2 of J17): the plans (the bridge, then the house) in see-through blocks:
// fill them, write their name (PONT, MAISON) to validate; the photo button keeps the building in the journal;
// the builder outfit (with the hard hat).
const bdx = () => BUILDX[lang] ?? BUILDX.fr;
function buildState() {
  if (!game) return null;
  const b = (game.build ??= { open: false, stock: { ...BUILD_STOCK }, sel: 'wood', wool: 'blanc', blocks: [], placed: 0, tower: false, boom: 0, rebuilt: false, models: {}, photo: null, outfit: false, bonks: 0 });
  b.stock ??= { ...BUILD_STOCK }; b.blocks ??= []; b.models ??= {};
  return b;
}
const buildPartTwo = () => releasePart(17) === 2;
const buildDone1 = (b = game?.build) => !!b && b.open && b.tower && b.boom > 0 && b.rebuilt;
const buildDone2 = (b = game?.build) => !!b && BUILD_MODELS.every((m) => b.models[m.id]) && !!b.photo;
const buildP2 = (b = game?.build) => buildPartTwo() && buildDone1(b);
const buildW = () => scene3D?.build ?? null;
const buildOn = () => !!scene3D?.build?.active;
const buildModel = (b = game?.build) => (buildP2(b) ? BUILD_MODELS.find((m) => !b.models[m.id]) ?? null : null);
let buildMsgs = [], buildGame = null, buildSaidAt = 0, buildP2Said = false, signDwell = 0, signCool = 0, buildAnim = false, buildBusyT = 0;
function queueBuildMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, key = null) { if (key) buildMsgs = buildMsgs.filter((m) => m.key !== key); buildMsgs.push({ text, say, sfx, key }); }
function sayBuild(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); buildSaidAt = performance.now(); }
function sfxBlock() { playTone(330, 0.06, 'square', 0.05); playNoise({ type: 'lowpass', freq: 900, q: 0.8, volume: 0.12, duration: 0.08 }); }
function sfxUnblock() { playTone(520, 0.05, 'triangle', 0.05); playTone(390, 0.06, 'triangle', 0.05, 0.05); }
function sfxFuse() { for (let i = 0; i < 10; i++) playNoise({ type: 'highpass', freq: 4000, q: 1, volume: 0.06, duration: 0.12, delay: i * 0.22 }); }
function sfxBonk() { playTone(880, 0.06, 'square', 0.06); playTone(220, 0.18, 'sine', 0.1, 0.05, 140); }
const woolHex = (id) => colorById(id)?.hex ?? Object.values(WOOL_NATURAL).find((n) => n.id === id)?.hex ?? 0xf4f1ea;
const woolChoices = () => ['blanc', ...Object.keys(game?.wool?.bag ?? {}).filter((id) => id !== 'blanc' && (game.wool.bag[id] ?? 0) > 0)];
const blockName = (t) => bdx().names[t] ?? t;
function buildSync() {
  const W = buildW();
  if (!W || buildGame === game) return;
  buildGame = game; buildMsgs = []; buildP2Said = false;
  if (W.active) buildLeave(true);
  W.setBlocks(game?.build?.blocks ?? []);
  applyBuildLook();
}
function applyBuildLook() {
  const W = buildW(), x = bdx();
  if (!W) return;
  if (W.signObj.labelText !== x.sign) { W.signObj.labelText = x.sign; scene3D.setSpotMaterial(W.signObj, 'talk', x.sign); }
  const m = buildModel();
  const want = m ? m.id : null;
  if (W.planId !== want) { W.planId = want; W.setPlan(m ? m.cells : null); }
}
const buildBusy = () => mineBusy(true) || !!spellContext || !!scene3D?.dragon?.riding || !!scene3D?.worlds?.current;
// The sign: the first time, a word (the plot is yours); then building mode.
function buildSignTouch() {
  buildSync();
  const b = buildState(), x = bdx();
  if (buildBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!b.open) {
    spellContext = { type: 'buildopen', word: pickWord(levelAt(0)), tries: 0, lead: x.openLead };
    openSpellModal(`🧱 ${x.openTitle}`, x.openInstr, '🧱');
    return;
  }
  buildEnter();
}
function buildEnter(say = true) {
  const W = buildW(), b = buildState();
  if (!W || !b) return;
  newsTarget = null; updateMapPins();
  W.enter();
  W.mode = 'place';
  document.body.classList.add('is-building');
  buildHud(true);
  if (say) { const l = buildGoalSay(); if (l) sayBuild(`🧱 ${l}`, 6000); }
}
function buildLeave(quiet = false) {
  const W = buildW();
  if (!W?.active) return;
  W.leave();
  document.body.classList.remove('is-building');
  buildHud(false);
  if (!quiet) { const x = bdx(); toast(`🧱 ${x.exit}`, 3000); speak(x.exit, 1.0); }
}
// What to do now (said when building mode opens).
function buildGoalSay() {
  const b = game?.build, x = bdx();
  if (!b) return '';
  if (!b.tower) return `${x.howTo} ${x.towerAsk}`;
  if (!b.boom) return x.tntGift;
  if (!b.rebuilt) return x.rebuild(REBUILD);
  if (!buildPartTwo()) return x.soon;
  const m = buildModel(b);
  if (m) return x.planShow(x.modelName[m.id]);
  if (!b.photo) return x.photoAsk;
  return '';
}
function buildGoalText() {
  const b = game?.build, x = bdx(), W = buildW();
  if (!b || !W) return '';
  if (!b.tower) return x.goalTower(W.tallest());
  if (!b.boom) return '🧨 TNT !';
  if (!b.rebuilt) return x.goalRebuild(W.blocks.length);
  const m = buildModel(b);
  if (m) return x.goalPlan(m.emoji, m.cells.length - W.planLeft(), m.cells.length);
  if (buildP2(b) && !b.photo) return `📸 ${x.btn.photo} !`;
  return `🧱 ${W.blocks.length}`;
}
// The building panel: the blocks and their stock, put / take away, more blocks, turn, TNT, photo, exit.
function buildHud(on) {
  let box = $('#build-hud');
  const x = bdx();
  if (!box && on) {
    box = el('div', 'build-hud'); box.id = 'build-hud';
    const goal = el('div', 'build-goal'); goal.id = 'build-goal';
    const bar = el('div', 'build-bar');
    const btn = (id, cls, fn) => { const e = el('button', `build-btn ${cls}`, ''); e.id = id; e.type = 'button'; e.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); fn(); }); return e; };
    for (const t of BUILD_TYPES) bar.append(btn(`build-${t}`, 'is-block', () => buildSelect(t)));
    bar.append(btn('build-tnt', 'is-tnt', () => buildTntTouch()), btn('build-place', 'is-tool', () => buildTool('place')), btn('build-remove', 'is-tool', () => buildTool('remove')), btn('build-more', 'is-more', () => buildMore()));
    bar.append(btn('build-left', 'is-turn', () => buildW()?.turn(-1)), btn('build-right', 'is-turn', () => buildW()?.turn(1)), btn('build-photo', 'is-photo', () => buildPhoto()), btn('build-exit', 'is-exit', () => buildLeave()));
    box.append(goal, bar);
    $('#screen-game').append(box);
  }
  if (box) box.hidden = !on;
  if (on) refreshBuildHud();
}
function refreshBuildHud() {
  const box = $('#build-hud'), b = game?.build, W = buildW(), x = bdx();
  if (!box || !b || !W) return;
  box.hidden = !W.active || !!spellContext;
  const icons = { wood: '🪵', stone: '🪨', glass: '🧊', wool: '🧶' };
  for (const t of BUILD_TYPES) {
    const e = $(`#build-${t}`);
    const txt = `${icons[t]} ${b.stock[t] ?? 0}`;
    if (e.textContent !== txt) e.textContent = txt;
    e.classList.toggle('is-on', b.sel === t && W.mode === 'place');
    e.classList.toggle('is-empty', !(b.stock[t] > 0));
    e.style.setProperty('--sw', `#${(t === 'wool' ? woolHex(b.wool) : BUILD_HEX[t]).toString(16).padStart(6, '0')}`);
    e.setAttribute('aria-label', blockName(t));
  }
  const set = (id, txt) => { const e = $(id); if (e.textContent !== txt) e.textContent = txt; };
  set('#build-tnt', `🧨 ${x.btn.tnt}`); $('#build-tnt').classList.toggle('is-locked', !b.tower);
  set('#build-place', `➕ ${x.btn.place}`); set('#build-remove', `➖ ${x.btn.remove}`); set('#build-more', `📦 ${x.btn.more}`);
  set('#build-left', '⟲'); set('#build-right', '⟳'); set('#build-photo', `📸 ${x.btn.photo}`); set('#build-exit', `✖ ${x.btn.exit}`);
  $('#build-place').classList.toggle('is-on', W.mode === 'place'); $('#build-remove').classList.toggle('is-on', W.mode === 'remove');
  $('#build-photo').hidden = !buildP2(b);
  set('#build-goal', buildGoalText());
}
function buildSelect(t) {
  const b = buildState(), W = buildW();
  if (!b || !W) return;
  // The wool button again: the next colour of wool.
  if (t === 'wool' && b.sel === 'wool' && W.mode === 'place') { const c = woolChoices(); b.wool = c[(c.indexOf(b.wool) + 1) % c.length]; toast(`🧶 ${woolName(b.wool, lang)}`, 1500); speak(woolName(b.wool, lang), 1.0); }
  b.sel = t; W.mode = 'place';
  if (!woolChoices().includes(b.wool)) b.wool = 'blanc';
  playTone(660, 0.05, 'triangle', 0.05);
  refreshBuildHud();
}
function buildTool(mode) { const W = buildW(); if (!W) return; W.mode = mode; playTone(mode === 'place' ? 660 : 440, 0.05, 'triangle', 0.05); refreshBuildHud(); }
// "Encore des blocs !": a word, three blocks of the chosen kind.
function buildMore(empty = false) {
  const b = buildState(), x = bdx();
  if (!b || buildBusy() || buildAnim) return;
  spellContext = { type: 'buildmore', t: b.sel, word: pickWord(levelAt(0)), tries: 0, lead: empty ? `${x.empty(blockName(b.sel))} ${x.moreLead(blockName(b.sel))}` : x.moreLead(blockName(b.sel)) };
  openSpellModal(`📦 ${x.moreTitle}`, x.moreInstr, '📦');
}
// A touch on the plot while building.
function buildTap(u, v) {
  const W = buildW(), b = buildState(), x = bdx();
  if (!W?.active || !b || spellContext || buildAnim) return null;
  const r = W.pick(u, v, W.mode);
  if (W.mode === 'remove') {
    if (!r.block) return 'none';
    const [i, k, y, t] = r.block;
    W.remove(i, k, y);
    b.stock[t] = (b.stock[t] ?? 0) + 1;
    b.blocks = W.blocks.map((q) => [...q]);
    sfxUnblock();
    scene3D.particleBurst(W.cellCenter(i, k, y + 0.5), '#ffffff', 8);
    saveGame(); refreshBuildHud();
    return 'removed';
  }
  if (r.full) { if (performance.now() - buildSaidAt > 2500) sayBuild(`🧱 ${x.full}`, 2500); return 'full'; }
  if (r.outside) { if (performance.now() - buildSaidAt > 2500) sayBuild(`🧱 ${x.outside}`, 2500); return 'outside'; }
  if (!r.cell) return 'none';
  const t = b.sel;
  if (!(b.stock[t] > 0)) { buildMore(true); return 'empty'; }
  const [i, k, y] = r.cell;
  b.stock[t]--; b.placed++;
  W.add(i, k, y, t, t === 'wool' ? woolHex(b.wool) : undefined);
  b.blocks = W.blocks.map((q) => [...q]);
  sfxBlock();
  saveGame();
  buildCheck();
  refreshBuildHud();
  return 'placed';
}
// After each block: the tower, the rebuilding, the plan.
function buildCheck() {
  const b = game?.build, W = buildW(), x = bdx();
  if (!b || !W) return;
  if (!b.tower && W.tallest() >= BUILD_TOWER) {
    b.tower = true;
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI();
    sfxVictory(); launchConfetti();
    const top = W.blocks.reduce((a, q) => (q[2] > a[2] ? q : a), W.blocks[0]);
    for (const c of ['#ffd34a', '#ffffff', '#ff8a4a']) scene3D.particleBurst(W.cellCenter(top[0], top[1], top[2] + 1), c, 16);
    sayBuild(`🗼 ${x.tower}`, 6000);
    ferVisit(x.ferTower, () => queueBuildMsg(`🧨 ${x.tntGift}`, undefined, 'pop', 'tnt'));
  }
  if (b.boom > 0 && !b.rebuilt && W.blocks.length >= REBUILD) {
    b.rebuilt = true;
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI();
    queueBuildMsg(`🏆 ${x.done1}`, undefined, 'victory', 'done1');
    if (buildPartTwo()) onBuildPartTwo(true);
  }
  const m = buildModel(b);
  if (m && W.planId === m.id && W.planLeft() === 0) setTimeout(() => buildNameAsk(m), 700);
}
// Fer comes to see (and the dog jumps for joy).
function ferVisit(line, after) {
  const g = scene3D.golem, to = BUILD_FER;
  const say = () => { sayBuild(`🤖 ${line}`, 5000); if (scene3D.pet?.tamed) { sfxBark(); scene3D.pet.joy?.(); } after?.(); };
  if (g?.visit) g.visit(to, () => setTimeout(say, 300)); else setTimeout(say, 2500);
}
function buildNameAsk(m) {
  const x = bdx(), W = buildW();
  if (!W || spellContext || W.planLeft() > 0 || game?.build?.models[m.id]) return;
  if (buildBusy()) { setTimeout(() => buildNameAsk(m), 900); return; }
  const word = buildNameWord(m);
  spellContext = { type: 'buildname', model: m.id, word, tries: 0, lead: `${x.planFull(x.modelName[m.id])} ${word.letterOf ? x.nameLetterLead : x.nameLead}` };
  sfxDing();
  openSpellModal(x.nameTitle(m.emoji), x.nameInstr, m.emoji);
}
// The name to write (PONT, MAISON); at 5, its first letter.
function buildNameWord(m) {
  const x = bdx(), w = x.word[m.id];
  if ((progress.age ?? 6) <= 5) return { word: w[0], level: 'story', say: x.letter(w[0].toUpperCase(), w), letterOf: w };
  return { word: w, level: 'story', say: `${w}.`, pic: m.emoji, who: '' };
}
// The confetti TNT: a word lights the fuse.
function buildTntTouch() {
  const b = buildState(), W = buildW(), x = bdx();
  if (!b || !W || buildBusy() || buildAnim) return;
  if (!b.tower) { sayBuild(`🧨 ${x.tntLocked}`, 4500); return; }
  if (!W.blocks.length) { sayBuild(`🧨 ${x.tntEmpty}`, 3500); return; }
  spellContext = { type: 'buildtnt', word: pickWord(levelAt(0)), tries: 0, lead: x.tntLead };
  openSpellModal(`🧨 ${x.tntTitle}`, x.tntInstr, '🧨');
}
function buildBoom() {
  const b = buildState(), W = buildW(), x = bdx();
  buildAnim = true;
  sfxFuse(); sayBuild(`🧨 ${x.fuse}`, 3000);
  W.lightTnt(() => {
    sfxBoom(); launchConfetti(); setTimeout(launchConfetti, 400);
    b.boom = (b.boom ?? 0) + 1; b.blocks = [];
    saveGame();
    toast(`🎉 ${x.boom}`, 3500); speak(x.boom, 1.0); buildSaidAt = performance.now();
    // The gag: a block comes down on the dog's head (or the hero's): a little square hat.
    setTimeout(() => {
      if (!game) return;
      const cols = [BUILD_HEX.wood, 0xe0352b, 0x3a78e0, 0xf6d63a, 0xffa8cc];
      const who = W.bonk(cols[(b.bonks ?? 0) % cols.length]);
      b.bonks = (b.bonks ?? 0) + 1;
      buildAnim = false;
      if (who) { sfxBonk(); const l = who === 'dog' ? x.bonk(dogName()) : x.bonkHero; sayBuild(`🤕 ${l}`, 5500); if (who === 'dog') setTimeout(sfxBark, 600); }
      if (!b.rebuilt) queueBuildMsg(`🧱 ${x.rebuild(REBUILD)}`, undefined, 'pop', 'rebuild');
      refreshBuildHud();
    }, 1300);
    refreshBuildHud();
  });
}
// The photo: the building, kept in the journal (a small picture).
function buildPhoto() {
  const b = buildState(), x = bdx();
  if (!b || buildBusy()) return;
  scene3D.snapshot((url) => {
    if (!url || !game) return;
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 320; c.height = Math.round((img.height / img.width) * 320) || 220;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const first = !b.photo;
        b.photo = c.toDataURL('image/jpeg', 0.7);
        if (first) { progress.stars += 2; game.starsEarned += 2; updateGameUI(); }
        saveGame();
        showRidePhoto(url, x.photoTitle, x.photoSay);
        if (first && buildDone2(b)) setTimeout(buildOutfit, 4500);
      } catch { /* (the picture could not be kept) */ }
    };
    img.src = url;
  });
}
function buildOutfit() {
  const b = game?.build, x = bdx();
  if (!b || b.outfit) return;
  b.outfit = true;
  progress.stars += 10; game.starsEarned += 10;
  unlockCostume('builder'); costumeState().current = 'builder'; applyCostume();
  saveProgress(); saveGame(); updateGameUI();
  queueBuildMsg(`👷 ${x.done2}`, undefined, 'victory', 'done2');
}
function buildSpelled(ctx) {
  const x = bdx(), b = buildState(), W = buildW();
  if (ctx.type === 'buildopen') {
    b.open = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🧱 ${x.opened}`, say: x.opened, emoji: '🧱', after: () => {
      playSinceWord = 0; newsTarget = null; updateMapPins();
      buildEnter(false);
      buildAnim = true;
      playNoise({ type: 'bandpass', freq: 1400, q: 2, volume: 0.08, duration: 1.0 });
      W.dropCrate(() => { sfxBoom(); sfxCraft(); launchConfetti(); buildAnim = false; refreshBuildHud(); setTimeout(() => game && sayBuild(`🧱 ${x.howTo} ${x.towerAsk}`, 7000), 1400); });
    } };
  }
  if (ctx.type === 'buildmore') {
    b.stock[ctx.t] = (b.stock[ctx.t] ?? 0) + BUILD_MORE;
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const l = x.more(b.stock[ctx.t], blockName(ctx.t));
    return { text: `📦 ${l}`, say: l, emoji: { wood: '🪵', stone: '🪨', glass: '🧊', wool: '🧶' }[ctx.t], after: () => { playSinceWord = 0; sfxPop(); refreshBuildHud(); } };
  }
  if (ctx.type === 'buildtnt') {
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    return { text: `🧨 ${x.tntLit}`, say: x.tntLit, emoji: '🧨', after: () => { playSinceWord = 0; buildBoom(); } };
  }
  // The name of a plan: validated.
  const m = BUILD_MODELS.find((q) => q.id === ctx.model);
  b.models[m.id] = true;
  progress.stars += 5; game.starsEarned += 5;
  saveGame(); updateGameUI();
  const l = x.named[m.id];
  return { text: `${m.emoji} ${l}`, say: l, emoji: m.emoji, after: () => {
    playSinceWord = 0;
    sfxVictory(); launchConfetti();
    for (const [i, k, y] of m.cells) if (Math.random() < 0.5) scene3D.particleBurst(W.cellCenter(i, k, y + 0.5), '#ffd34a', 6);
    applyBuildLook();
    ferVisit(m.id === 'pont' ? x.ferPont : x.ferMaison, () => {
      const next = buildModel(b);
      if (next) queueBuildMsg(`${next.emoji} ${x.nextPlan}`, undefined, 'pop', 'next');
      else if (!b.photo) queueBuildMsg(`📸 ${x.photoAsk}`, undefined, 'pop', 'photo');
      else if (buildDone2(b)) buildOutfit();
    });
    refreshBuildHud();
  } };
}
function onBuildPartTwo(force = false) {
  const b = game?.build;
  if (!buildDone1(b) || buildP2Said || (buildDone2(b) && !force)) return;
  buildP2Said = true;
  applyBuildLook();
  if (buildDone2(b) || Object.keys(b.models).length) return;
  queueBuildMsg(`🗺️ ${bdx().partTwo}`, undefined, 'pop', 'p2');
  if (!buildOn()) { newsTarget = { show: 'buildsign', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function tickBuild(dt) {
  const W = buildW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') { if (W?.active) buildLeave(true); return; }
  if (game.story?.intro) partState('J17');
  buildSync();
  const b = buildState(), x = bdx();
  if (buildPartTwo()) onBuildPartTwo();
  applyBuildLook();
  // Building mode ends if the hero is taken somewhere else.
  const p = scene3D.player.position;
  if (W.active && (scene3D.worlds?.current || Math.hypot(p.x - STAND.x, p.z - STAND.z) > 3)) buildLeave(true);
  if (W.active) refreshBuildHud();
  // A plan already full (built before it was shown): its name.
  const pm = buildModel(b);
  if (W.active && pm && W.planId === pm.id && !W.planLeft() && !spellContext && !buildAnim && (buildBusyT -= dt) <= 0) { buildBusyT = 3; buildNameAsk(pm); }
  // Rien de muet: the sign says what it is for.
  signCool -= dt;
  const world = !!scene3D.worlds?.current;
  const atSign = !world && !W.active && Math.hypot(p.x - SIGN.x, p.z - SIGN.z) < 3.2;
  signDwell = atSign && !buildBusy() ? signDwell + dt : 0;
  if (signDwell > 0.8 && signCool <= 0) {
    signCool = 30; signDwell = 0;
    const l = !b.open ? x.signSay : buildDone1(b) && !buildPartTwo() ? x.soon : null;
    if (l) sayBuild(`🧱 ${l}`, 6000);
  }
  if (buildMsgs.length && !mineBusy() && !spellContext && !world && !buildAnim && performance.now() - Math.max(defiMsgAt, buildSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const m = buildMsgs.shift();
    sayBuild(m.text, 5500);
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the tower, the TNT, the building, the plans, the photo, written and read.
function buildLines() {
  const b = game?.build, x = bdx(), dx = dtx();
  if (!game || !buildW()) return [];
  if (!b?.open) return [`🧱 ${x.name} : ${x.signSay}`];
  const two = buildPartTwo();
  const p1 = buildDone1(b) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : buildDone2(b) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🧱 ${x.name} — ${dx.part(p1, p2)}`, '🗼 ' + x.lines1(b.tower, b.boom > 0, b.rebuilt ? REBUILD : b.boom > 0 ? b.blocks.length : 0)];
  if (two && buildDone1(b)) l.push('🗺️ ' + x.lines2(!!b.models.pont, !!b.models.maison, !!b.photo));
  return l;
}
function buildSpeech() {
  const l = buildLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}
function buildPhotoEl() {
  const b = game?.build;
  if (!b?.photo) return null;
  const wrap = el('div', 'journal-build-photo');
  const img = document.createElement('img'); img.src = b.photo; img.alt = bdx().photoTitle;
  wrap.append(el('p', 'journal-copper', bdx().photoLine), img);
  return wrap;
}

/* ===== THE KITCHEN (J20) ===== */
// Inside the cottage: the cauldron and the recipe book. The wow: the first touch lights the fire (fwoosh!),
// the cauldron bubbles, the lid jumps off and spins, and the book opens. A recipe: tap it to hear it (pictures,
// never words), "Cuisiner", then its three ingredients spelt in order (at 5, their first letters): each one
// flies into the pot, then ding! the dish jumps out. Session 1: three soups, each one a golden heart (the first
// hit costs it); the gag: an ingredient not right first time (once per recipe) and the dish is all green: BURP!
// Session 2: the magic cake (a surprise power), the golden carrot (a tamed horse eats it: three minutes of
// golden gallop, to try on the lava course), the dog's birthday cake (party hat, a candle blown in three puffs).
const kx = () => KX[lang] ?? KX.fr;
const kitW = () => scene3D?.kitchen ?? null;
const kitchenPartTwo = () => releasePart(20) === 2;
const SOUPS = RECIPES.filter((r) => r.part === 1), KIT2 = RECIPES.filter((r) => r.part === 2);
function kitchenState() {
  return (game.kitchen ??= { lit: false, cooked: {}, failed: {}, burps: 0, gold: 0, goldFed: 0, dogParty: false, done2Said: false });
}
const kitchenDone1 = (k = game?.kitchen) => !!k && SOUPS.every((r) => k.cooked[r.id]);
const kitchenDone2 = (k = game?.kitchen) => !!k && !!k.cooked.gateau && k.goldFed > 0 && k.dogParty;
const kitchenP2 = (k = game?.kitchen) => kitchenPartTwo() && kitchenDone1(k);
let kitMsgs = [], kitGame = null, kitP2Said = false, kitSaidAt = 0, kitCook = null, kitPick = null, potDwell = 0, potCool = 0, bonusHeart = 0, goldWas = false;
function queueKitMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) kitMsgs = kitMsgs.filter((m) => m.key !== key); kitMsgs.push({ text, say, sfx, show, key }); }
function sayKit(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); kitSaidAt = performance.now(); }
const kitBusy = () => mineBusy(true) || !$('#recipe-book').hidden || !!scene3D?.dragon?.riding;
const ingWord = (id) => ING[id][lang] ?? ING[id].fr;
function sfxBlop() { playTone(180 + Math.random() * 80, 0.09, 'sine', 0.05, 0, 90); }
function sfxBurp() { playTone(110, 0.5, 'sawtooth', 0.12, 0, 70); playNoise({ type: 'lowpass', freq: 300, q: 2, volume: 0.15, duration: 0.45 }); }
function sfxPuff() { playNoise({ type: 'highpass', freq: 900, q: 0.5, volume: 0.16, duration: 0.5 }); }
function kitchenSync() {
  const W = kitW();
  if (!W || kitGame === game) return;
  kitGame = game; kitMsgs = []; kitP2Said = false; kitCook = null; kitPick = null; bonusHeart = 0;
  W.setLit(!!game?.kitchen?.lit);
  W.endParty(scene3D.pet); W.clearDish();
  if (scene3D.pet) W.hatOn(scene3D.pet, !!game?.kitchen?.dogParty);
  applyKitchenLook();
}
function applyKitchenLook() {
  const W = kitW(), x = kx();
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  lab(W.potObj, x.pot); lab(W.bookObj, x.book);
}
function pointNextKitchen() {
  const k = game?.kitchen, W = kitW();
  if (!W) return;
  const todo = !k?.lit || (!kitchenDone1(k)) || (kitchenP2(k) && !kitchenDone2(k));
  newsTarget = todo ? { show: 'cauldron', until: performance.now() + 4 * 60 * 1000 } : null;
  if (kitchenP2(k) && k.gold > 0 && !k.goldFed) newsTarget = { show: nearestHorsePos(), until: performance.now() + 4 * 60 * 1000 };
  updateMapPins();
}
// The golden heart of a soup: the first hit costs it instead of a red heart.
function absorbBonusHeart() {
  if (bonusHeart <= 0) return false;
  bonusHeart = 0;
  hurtAt = performance.now();
  sfxHit();
  toast(kx().goldHeart, 3000);
  heartShownUntil = performance.now() + 4000;
  renderHearts();
  return true;
}
function potTouch() {
  kitchenSync();
  const k = kitchenState(), x = kx(), W = kitW();
  if (kitBusy() || kitCook || W.party) return;
  // Cocotte was having a bath in the cauldron (today's hiding spot): splash, she jumps out.
  const hen = scene3D.cocotte;
  if (hen?.row?.day === 20 && hen.obj.active && !henFound()) { cocotteInteract(); sayKit(`🐔 ${x.cocotte}`, 5000); return; }
  if (!k.lit) {
    // The wow: fwoosh, the fire lights, blop blop, the lid jumps off, then the book opens.
    partState('J20');
    k.lit = true;
    W.ignite();
    sfxPowerUp(); playNoise({ type: 'lowpass', freq: 600, q: 0.8, volume: 0.22, duration: 0.7 });
    sayKit(`🔥 ${x.wow}`, 6000);
    playSinceWord = 0;
    saveGame();
    setTimeout(() => { if (game && !kitBusy()) openRecipeBook(); }, 2600);
    return;
  }
  openRecipeBook();
}
function bookTouch() { kitchenSync(); if (kitBusy() || kitCook || kitW()?.party) return; if (!kitchenState().lit) { potTouch(); return; } openRecipeBook(); }
// The recipe book: each recipe a card (its dish, its ingredients as pictures, a sticker once cooked).
function recipeState(r) {
  const k = game.kitchen ?? {};
  if (r.part === 2 && !kitchenP2(k)) return 'soon';
  if (r.kind === 'dog' && !(game.pet?.tamed && scene3D?.pet?.tamed)) return 'nodog';
  return k.cooked?.[r.id] ? 'done' : 'open';
}
function openRecipeBook() {
  const x = kx(), box = $('#recipe-book-grid');
  kitPick = null;
  $('#recipe-book-title').textContent = x.bookTitle;
  $('#recipe-book-instr').textContent = x.bookInstr;
  const go = $('#recipe-cook');
  go.textContent = x.cook; go.disabled = true;
  $('#recipe-close').textContent = x.close;
  box.replaceChildren(...RECIPES.map((r) => {
    const st = recipeState(r);
    const card = el('button', `recipe-card is-${st}`);
    card.type = 'button';
    card.dataset.recipe = r.id;
    card.append(el('span', 'recipe-dish', r.kind === 'gold' ? '🥕✨' : r.kind === 'dog' ? '🐶🎂' : r.kind === 'cake' ? '🎂' : `🥣${r.pic}`),
      el('span', 'recipe-ings', r.ing.map((i, n) => `${n + 1}. ${ING[i].pic}`).join('  ')),
      el('span', 'recipe-state', st === 'done' ? '✅' : st === 'soon' ? `🔒 ${x.soon}` : st === 'nodog' ? `🐶 ${x.noDog}` : ''));
    card.addEventListener('click', () => {
      const title = x.titles[r.id];
      speak(st === 'soon' ? `${title}. ${x.soon}` : st === 'nodog' ? x.noDogSay : x.listen(title, r.ing.map(ingWord).join(', '), x.effects[r.kind]), 0.95);
      for (const c of box.children) c.classList.toggle('is-picked', c === card);
      kitPick = st === 'open' || st === 'done' ? r.id : null;
      go.disabled = !kitPick;
    });
    return card;
  }));
  $('#recipe-book').hidden = false;
  speak(x.bookInstr, 0.95);
}
function closeRecipeBook() { $('#recipe-book').hidden = true; stopSpeaking(); }
function startCooking(id) {
  const r = RECIPES.find((q) => q.id === id), W = kitW();
  if (!r || !W) return;
  closeRecipeBook();
  kitCook = { r, k: 0, miss: null };
  W.setSoup(r.col);
  setTimeout(() => cookNext(), 350);
}
function cookNext() {
  const c = kitCook, x = kx();
  if (!c || !game) return;
  const id = c.r.ing[c.k], pic = ING[id].pic;
  spellContext = { type: 'cook', recipe: c.r.id, k: c.k, word: fixedWord(ingWord(id), pic), tries: 0, lead: x.ingLead };
  openSpellModal(`${pic} ${x.ingTitle(c.k + 1, c.r.ing.length)}`, x.ingInstr, pic);
}
function kitchenSpelled(ctx, firstTry, copied) {
  const x = kx(), c = kitCook, W = kitW();
  if (!c) return { text: '', say: '' };
  const id = c.r.ing[c.k];
  if ((!firstTry || copied) && !c.miss) c.miss = ingWord(id);
  c.k++;
  const last = c.k >= c.r.ing.length;
  const text = x.splash(c.r.ing.length, c.k);
  return { text, say: text, emoji: ING[id].pic, after: () => {
    playSinceWord = 0;
    W.throwIn(ING[id].col);
    setTimeout(sfxBlop, 600);
    if (!last) { setTimeout(() => { if (game && kitCook === c && !spellContext) cookNext(); }, 1100); return; }
    W.boil = 2;
    setTimeout(() => cookServe(c), 1800);
  } };
}
// Ding! The dish jumps out: a good one, or (an ingredient missed, once per recipe) a green one: BURP!
function cookServe(c) {
  const x = kx(), k = kitchenState(), W = kitW(), r = c.r;
  if (!game || !W) return;
  W.boil = 1;
  const green = !!c.miss && !k.failed[r.id];
  sfxDing();
  W.serve(r.kind, r.col, green);
  W.setSoup(r.col, green);
  if (green) {
    k.failed[r.id] = true; k.burps++;
    saveGame();
    kitCook = null;
    setTimeout(() => {
      sayKit(`🤢 ${x.fail(c.miss)}`, 5000);
      setTimeout(() => {
        sfxBurp();
        const sp = scene3D.getPlayerScreenPosition?.();
        if (sp) showFloatingText(sp.x, sp.y - 120, 'BURP !', '#5ad02a');
        for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 1.6), '#8af04a', 10), i * 150);
        scene3D.pet?.tamed && setTimeout(() => { sfxBark(); scene3D.pet.joy(); }, 500);
        W.clearDish(); W.setSoup(0x6ab8ff);
        setTimeout(() => sayKit(`😄 ${x.burp}`, 5000), 900);
      }, 3800);
    }, 900);
    return;
  }
  const first = !k.cooked[r.id];
  k.cooked[r.id] = true;
  progress.stars += first ? 3 : 1; game.starsEarned += first ? 3 : 1;
  updateGameUI(); saveGame();
  kitCook = null;
  setTimeout(() => {
    if (r.kind === 'soup') {
      sfxSlurp();
      bonusHeart = 1; heartShownUntil = performance.now() + 6000; renderHearts();
      sayKit(`🥣 ${x.soupOk(x.titles[r.id])}`, 5000);
      W.clearDish();
      if (first) {
        const left = SOUPS.filter((q) => !k.cooked[q.id]).length;
        queueKitMsg(`📖 ${x.soupBook}`, undefined, 'pop', null, 'book');
        if (left) queueKitMsg(`🍲 ${x.soupsLeft(left)}`, undefined, null, null, 'left');
        else { queueKitMsg(`👩‍🍳 ${x.done1}`, undefined, 'victory', null, 'done1'); if (kitchenPartTwo()) onKitchenPartTwo(true); }
      }
    } else if (r.kind === 'cake') {
      const kinds = ['speed', 'jump', 'giant', 'glide'], kind = kinds[(k.cakes = (k.cakes ?? 0) + 1) % kinds.length];
      W.clearDish();
      const res = givePower(kind, '', { bonus: true });
      sayKit(`🎂 ${x.cakeOk(x.powers[kind])}`, 5000);
      if (res) setTimeout(() => queuePowerMsg(res.text, res.say, 'pop'), 2500);
    } else if (r.kind === 'gold') {
      k.gold++;
      W.clearDish();
      const tamed = Object.values(game.horses ?? {}).some((h) => h.tamed);
      sayKit(`✨ ${tamed ? x.goldOk : x.goldNoHorse}`, 6000);
      pointNextKitchen();
    } else if (r.kind === 'dog') {
      W.clearDish();
      const pet = scene3D.pet, name = game.pet?.name ?? '';
      if (!pet?.tamed) return;
      W.party_(pet);
      sfxBark();
      sayKit(`🎂 ${x.dogOk(name)}`, 6000);
      const b = $('#blow-btn'); b.textContent = x.blow; b.hidden = false;
    }
    if (first) kitchenCheckDone2();
  }, 900);
}
function blowCandle() {
  const W = kitW(), x = kx(), k = kitchenState(), pet = scene3D.pet, name = game?.pet?.name ?? '';
  if (!W?.party) { $('#blow-btn').hidden = true; return; }
  const n = W.puff();
  sfxPuff();
  if (n === 1) sayKit(`🕯️ ${x.puff1}`, 3500);
  else if (n === 2) sayKit(`🕯️ ${x.puff2}`, 4500);
  else if (n === 3) {
    $('#blow-btn').hidden = true;
    sfxVictory(); launchConfetti(); sfxBark(); pet?.joy();
    sayKit(`🎉 ${x.puff3(name)}`, 5000);
    k.dogParty = true;
    saveGame();
    setTimeout(() => { if (!game || !W.party) return; W.party.eat = 2.4; pet?.pat(); sayKit(`🐶 ${x.dogEats(name)}`, 4500); }, 3200);
    setTimeout(() => { W.endParty(pet); kitchenCheckDone2(); }, 6000);
  }
}
// The golden carrot: a tamed horse eats it (no word: the three ingredients were spelt).
const kitchenHorseWants = () => { const k = game?.kitchen; return !!k && k.gold > 0; };
function kitchenHorseTouch(def) {
  const k = kitchenState(), x = kx(), name = def.name[lang] ?? def.name.fr;
  k.gold--; k.goldFed++;
  scene3D.goldHorse = { id: def.id, until: scene3D.clock.elapsedTime + GOLD_SECS, name };
  scene3D.horses.hop(def.id);
  sfxNeigh(); sfxVictory();
  const h = scene3D.horses.get(def.id);
  for (let i = 0; i < 4; i++) setTimeout(() => scene3D.particleBurst(h.mesh.position.clone().setY(h.mesh.position.y + 1.4), i % 2 ? '#ffd84a' : '#ffffff', 16), i * 180);
  sayKit(`🐴 ${x.goldEat(name)}`, 8000);
  progress.stars += 2; game.starsEarned += 2; updateGameUI();
  saveGame();
  kitchenCheckDone2();
  newsTarget = null; updateMapPins();
}
function kitchenCheckDone2() {
  const k = game?.kitchen;
  if (!k || k.done2Said || !kitchenDone2(k)) return;
  k.done2Said = true;
  queueKitMsg(`🏆 ${kx().done2}`, undefined, 'victory', null, 'done2');
  saveGame();
}
function onKitchenPartTwo(force = false) {
  const k = game?.kitchen;
  if (!kitchenDone1(k) || kitP2Said || (kitchenDone2(k) && !force)) return;
  kitP2Said = true;
  if (kitchenDone2(k) || KIT2.some((r) => k.cooked[r.id])) return;
  queueKitMsg(`📖 ${kx().partTwo}`, undefined, 'pop', 'cauldron', 'p2');
}
function tickKitchen(dt) {
  const W = kitW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J20');
  kitchenSync();
  const k = kitchenState(), x = kx();
  if (kitchenPartTwo()) onKitchenPartTwo();
  // The golden gallop ends.
  const gh = scene3D.goldHorse, goldOn = !!gh && scene3D.clock.elapsedTime < gh.until;
  if (goldWas && !goldOn && gh) { queueKitMsg(`🐴 ${x.goldEnd(gh.name)}`, undefined, null, null, 'goldEnd'); scene3D.goldHorse = null; }
  goldWas = goldOn;
  // Rien de muet: the cauldron says what it is for.
  potCool -= dt;
  const p = scene3D.player.position, world = !!scene3D.worlds?.current;
  potDwell = !world && !kitBusy() && Math.hypot(p.x - W.potAt.x, p.z - W.potAt.z) < 2.6 ? potDwell + dt : 0;
  if (potDwell > 0.8 && potCool <= 0) {
    potCool = 30; potDwell = 0;
    const l = !k.lit ? x.potSay : kitchenDone1(k) && !kitchenPartTwo() ? x.soon1 : null;
    if (l) sayKit(`🍲 ${l}`, 5000);
  }
  if (kitMsgs.length && !mineBusy() && !spellContext && !kitCook && !world && $('#recipe-book').hidden && performance.now() - Math.max(defiMsgAt, kitSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const m = kitMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    kitSaidAt = performance.now();
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
function setupKitchen() {
  const W = kitW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onBlop = () => { const p = scene3D.player.position; if (Math.hypot(p.x - W.potAt.x, p.z - W.potAt.z) < 6 && Math.random() < 0.5) sfxBlop(); };
  W.onSplash = () => { playNoise({ type: 'bandpass', freq: 800, q: 1, volume: 0.15, duration: 0.25 }); };
  W.onLid = () => { playTone(520, 0.08, 'square', 0.06); playTone(390, 0.1, 'square', 0.05, 0.09); };
  $('#recipe-cook').addEventListener('click', () => { if (kitPick) startCooking(kitPick); });
  $('#recipe-close').addEventListener('click', closeRecipeBook);
  $('#blow-btn').addEventListener('click', blowCandle);
}
// The journal: the two parts, the soups, the cake, the golden carrot, the dog's cake, the green dishes.
function kitchenLines() {
  const k = game?.kitchen, x = kx(), dx = dtx();
  if (!game || !kitW()) return [];
  if (!k?.lit) return [`🍲 ${x.name} : ${x.notYet}`];
  const two = kitchenPartTwo();
  const p1 = kitchenDone1(k) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : kitchenDone2(k) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🍲 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(SOUPS.filter((r) => k.cooked[r.id]).length, SOUPS.length)];
  if (two && kitchenDone1(k)) l.push(x.lines2(!!k.cooked.gateau, k.goldFed > 0, k.dogParty));
  if (k.burps) l.push(x.burps(k.burps));
  return l;
}
function kitchenSpeech() {
  const l = kitchenLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE QUEST BOARD (J21) ===== */
// In front of the tavern, the quest board. The wow: ding ding ding! three notices fly in and pin themselves on the
// board (toc, toc, toc). A request: tap its notice to hear its story (pictures, never words to read), "J'y vais !",
// the golden arrow leads to the parcel: spell the thing (CAROTTE…), it jumps into the hero's arms; take it to the
// villager, a word, and the villager does a joy dance. Session 1: three requests; the travelling merchant and his
// two llamas arrive after the first one (three rare things for stars and a word; the llamas spit: Ptou !).
// Session 2: three requests and the mystery one (the reward is a surprise: Fer, the "Héros du village" outfit).
// The reputation grows with each request: at 10 (three new requests a day after the first seven), a statue.
const qx = () => QX[lang] ?? QX.fr;
const qbW = () => scene3D?.questBoard ?? null;
const questPartTwo = () => releasePart(21) === 2;
const QB1 = REQUESTS.filter((r) => r.part === 1), QB2 = REQUESTS.filter((r) => r.part === 2), QB3 = REQUESTS.filter((r) => r.part === 3);
const questDay = () => window.__se?.questDay ?? new Date().toISOString().slice(0, 10);
const qReq = (id) => REQUESTS.find((r) => r.id === id);
const itemWord = (k) => ITEMS[k][lang] ?? ITEMS[k].fr;
const itemThe = (k) => ITEMS[k].the[lang] ?? ITEMS[k].the.fr;
const goodWord = (g) => g[lang] ?? g.fr;
function boardState() {
  return (game.qboard ??= { woke: false, done: [], active: null, step: null, rep: 0, extra: null, extraN: 0, shop: null, peddler: false, statue: false, spits: 0, bought: 0, done2Said: false });
}
const board1Done = (b = game?.qboard) => !!b && QB1.every((r) => b.done.includes(r.id));
const board2Done = (b = game?.qboard) => !!b && QB2.every((r) => b.done.includes(r.id));
const boardP2 = (b = game?.qboard) => questPartTwo() && board1Done(b);
const qIsDone = (b, r) => (r.part === 3 ? !!b.extra?.done.includes(r.id) : b.done.includes(r.id));
let qMsgs = [], qGame = null, qP2Said = false, qSaidAt = 0, qPick = null, qMode = 'board', qDwell = { board: 0, parcel: 0, peddler: 0 }, qCool = { board: 0, parcel: 0, peddler: 0 }, qBusyUntil = 0;
function queueQMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) qMsgs = qMsgs.filter((m) => m.key !== key); qMsgs.push({ text, say, sfx, show, key }); }
function sayQ(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); qSaidAt = performance.now(); }
const qBusy = () => mineBusy(true) || !$('#quest-board').hidden || !!scene3D?.dragon?.riding || performance.now() < qBusyUntil;
const npcObj = (id) => scene3D?.interactables.find((i) => i.kind === 'npc' && i.npcId === id) ?? null;
function sfxBell() { [1568, 1319, 1568].forEach((f, i) => playTone(f, 0.18, 'sine', 0.08, i * 0.22)); }
function sfxToc() { playTone(240, 0.06, 'square', 0.08); playNoise({ type: 'lowpass', freq: 900, q: 1, volume: 0.12, duration: 0.08 }); }
function sfxPtou() { playNoise({ type: 'bandpass', freq: 1400, q: 1.5, volume: 0.18, duration: 0.18 }); playTone(500, 0.12, 'sine', 0.08, 0, 180); }
function sfxBoum() { playTone(70, 0.6, 'sine', 0.2, 0, 40); playNoise({ type: 'lowpass', freq: 400, q: 0.7, volume: 0.25, duration: 0.6 }); }
// The requests on the board now: session 1, then session 2, then three a day.
function offeredQuests(b) {
  if (!board1Done(b) || !questPartTwo()) return QB1;
  if (!board2Done(b) || !ensureExtra(b)) return QB2;
  return b.extra.ids.map(qReq);
}
function ensureExtra(b) {
  const d = questDay();
  if (b.extra?.day === d) return b.extra;
  if (b.done2Day === d) return null; // (the new requests come from the next day on)
  const first = !b.extra && !b.done2Day;
  const n = b.extraN ?? 0, ids = [0, 1, 2].map((k) => QB3[(n * 3 + k) % QB3.length].id);
  b.extra = { day: d, ids, done: [] };
  b.extraN = n + 1;
  if (!first && game.qboard === b) queueQMsg(`📋 ${qx().newDay}`, undefined, 'pop', 'questboard', 'newday');
  saveGame();
  return b.extra;
}
function boardFace() {
  const W = qbW(), b = game?.qboard;
  if (!W) return;
  const x = qx();
  const notes = b?.woke ? offeredQuests(b).map((r) => ({ who: WHO[r.who], pic: r.mystery ? '🎁' : ITEMS[r.item].pic, name: x.who[r.who], done: qIsDone(b, r), active: b.active === r.id, mystery: !!r.mystery })) : [];
  W.drawBoard({ lang, notes, rep: b?.rep ?? 0, henFound: henRow()?.day !== 21 || henFound() });
}
function questSync() {
  const W = qbW();
  if (!W || qGame === game) return;
  qGame = game; qMsgs = []; qP2Said = false; qPick = null;
  const b = game?.qboard;
  W.showPeddler(!!b?.peddler);
  W.dances = [];
  if (b?.statue) W.dropStatue(false); else { W.statue.visible = false; W.setSpot(W.statueObj, false); }
  W.setCarry(null);
  const r = b?.active ? qReq(b.active) : null;
  if (r && b.step === 'fetch') W.showParcel(SPOTS[r.spot], ITEMS[r.item].pic); else W.showParcel(null);
  if (r && b.step === 'give') W.setCarry(ITEMS[r.item].pic);
  if (b?.done.includes('q-bastien')) { const g = npcObj('guard'); if (g) W.moustache(g.npc, false); }
  applyQuestLook();
  boardFace();
}
function applyQuestLook() {
  const W = qbW(), x = qx();
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  lab(W.boardObj, x.board); lab(W.parcelObj, x.parcel); lab(W.peddlerObj, x.peddler); lab(W.statueObj, x.statueLabel);
  W.llamaObjs.forEach((o, i) => lab(o, x.llamaNames[i]));
  if (!W.parcelObj.active && W.parcelObj.labelEl) W.parcelObj.labelEl.style.display = 'none';
  for (const o of [W.peddlerObj, ...W.llamaObjs, W.statueObj]) if (!o.active && o.labelEl) o.labelEl.style.display = 'none';
}
// Where the golden arrow goes next.
function pointNextQuest() {
  const b = game?.qboard, W = qbW();
  if (!W) return;
  const r = b?.active ? qReq(b.active) : null;
  let show = null;
  if (r && b.step === 'fetch') show = W.parcelObj.worldPos.clone();
  else if (r && b.step === 'give') show = r.mystery ? 'questboard' : npcObj(r.who)?.worldPos.clone() ?? null;
  else if (!b?.woke || offeredQuests(b).some((q) => !qIsDone(b, q))) show = 'questboard';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function boardTouch() {
  questSync();
  const b = boardState(), x = qx(), W = qbW();
  if (qBusy()) return;
  // Cocotte is perched on the board, next to her wanted poster (today's hiding spot).
  const hen = scene3D.cocotte;
  if (hen?.row?.day === 21 && hen.obj.active && !henFound()) { cocotteInteract(); sayQ(`🐔 ${x.cocotte}`, 5000); boardFace(); return; }
  if (!b.woke) {
    // The wow: ding ding ding, three notices fly in and pin themselves on the board.
    partState('J21');
    b.woke = true;
    W.flyNotes();
    sfxBell();
    sayQ(`🔔 ${x.wow}`, 6000);
    playSinceWord = 0;
    qBusyUntil = performance.now() + 3300;
    saveGame();
    setTimeout(() => { boardFace(); sfxVictory(); launchConfetti(); }, 2400);
    setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden) openBoard(); }, 3400);
    return;
  }
  // The mystery request: the flower goes back to the board.
  const r = b.active ? qReq(b.active) : null;
  if (r?.mystery && b.step === 'give') { openGive(r); return; }
  openBoard();
}
function openBoard() {
  const b = boardState(), x = qx(), box = $('#quest-board-grid');
  qMode = 'board'; qPick = null;
  const list = offeredQuests(b);
  $('#quest-board-title').textContent = x.title;
  const allDone = list.every((r) => qIsDone(b, r));
  const instr = !allDone ? x.instr : !questPartTwo() ? x.soon1 : board2Done(b) ? x.noneToday : x.instr;
  $('#quest-board-instr').textContent = instr;
  const go = $('#quest-go'); go.textContent = x.go; go.disabled = true;
  $('#quest-close').textContent = x.close;
  box.replaceChildren(...list.map((r) => {
    const done = qIsDone(b, r), active = b.active === r.id, locked = !!b.active && !active;
    const card = el('button', `qb-card${done ? ' is-done' : ''}${active ? ' is-active' : ''}${locked && !done ? ' is-locked' : ''}${r.mystery ? ' is-mystery' : ''}`);
    card.type = 'button';
    card.dataset.quest = r.id;
    card.append(el('span', 'qb-pics', `${WHO[r.who]} ${r.mystery ? '🎁' : ITEMS[r.item].pic}`), el('span', 'qb-name', x.who[r.who]), el('span', 'qb-state', done ? '✅' : active ? x.doing : ''));
    card.addEventListener('click', () => {
      speak(x.story[r.id], 0.95);
      for (const c of box.children) c.classList.toggle('is-picked', c === card);
      qPick = !done && (!b.active || active) ? r.id : null;
      go.disabled = !qPick;
    });
    return card;
  }));
  $('#quest-board').hidden = false;
  speak(instr, 0.95);
}
function closeBoard() { $('#quest-board').hidden = true; stopSpeaking(); }
function acceptQuest(id) {
  const b = boardState(), r = qReq(id), W = qbW(), x = qx();
  if (!r || !W) return;
  closeBoard();
  b.active = id; b.step = b.active === id && b.step === 'give' ? 'give' : 'fetch';
  if (b.step === 'fetch') W.showParcel(SPOTS[r.spot], ITEMS[r.item].pic);
  saveGame();
  boardFace();
  pointNextQuest();
  sayQ(`🏃 ${b.step === 'fetch' ? x.going() : x.wait(x.who[r.who], itemThe(r.item))}`, 5000);
}
function parcelTouch() {
  questSync();
  const b = boardState(), r = b.active ? qReq(b.active) : null, x = qx();
  if (qBusy() || !r || b.step !== 'fetch') return;
  const pic = ITEMS[r.item].pic;
  spellContext = { type: 'qfetch', quest: r.id, word: fixedWord(itemWord(r.item), pic), tries: 0, lead: x.fetchLead };
  openSpellModal(x.fetchTitle(pic), x.fetchInstr, pic);
}
function openGive(r) {
  const x = qx(), name = x.who[r.who];
  spellContext = { type: 'qgive', quest: r.id, word: pickWord(levelAt(0)), tries: 0, lead: x.giveLead };
  openSpellModal(x.giveTitle(r.mystery ? x.board : name), r.mystery ? x.mysteryGive : x.giveInstr, '🎁');
}
// A villager touched: the parcel is for them (a word), or they are still waiting for it.
function questNpcTouch(npcId) {
  const b = game?.qboard, r = b?.active ? qReq(b.active) : null;
  if (!r || r.mystery || r.who !== npcId || !qbW()) return false;
  if (qBusy()) return true;
  const x = qx();
  if (b.step === 'give') { openGive(r); return true; }
  sayQ(`${WHO[r.who]} ${x.wait(x.who[r.who], itemThe(r.item))}`, 5000);
  pointNextQuest();
  return true;
}
function questSpelled(ctx) {
  const x = qx(), b = boardState(), W = qbW();
  if (ctx.type === 'qfetch') {
    const r = qReq(ctx.quest), pic = ITEMS[r.item].pic;
    const text = r.mystery ? x.gotBoard(itemThe(r.item), ITEMS[r.item].m) : x.got(itemThe(r.item), x.who[r.who], ITEMS[r.item].m);
    return { text, say: text, emoji: pic, after: () => {
      playSinceWord = 0;
      b.step = 'give';
      saveGame();
      W.takeParcel(pic);
      sfxPop();
      pointNextQuest();
    } };
  }
  if (ctx.type === 'qgive') {
    const r = qReq(ctx.quest);
    const text = r.mystery ? x.ferCome : x.dance(x.who[r.who]);
    return { text, say: '', emoji: '🎁', after: () => { playSinceWord = 0; deliverQuest(r); } };
  }
  if (ctx.type === 'qbuy') {
    const g = GOODS.find((q) => q.id === ctx.good);
    return { text: x.deal, say: x.deal, emoji: g.pic, after: () => { playSinceWord = 0; buyGood(g); } };
  }
  return { text: '', say: '' };
}
// The parcel is given: the villager's joy dance (or, for the mystery request, Fer comes to the board).
function deliverQuest(r) {
  const b = boardState(), x = qx(), W = qbW();
  W.setCarry(null);
  b.active = null; b.step = null;
  if (r.part === 3) ensureExtra(b).done.push(r.id); else if (!b.done.includes(r.id)) b.done.push(r.id);
  if (r.part === 2 && board2Done(b) && !b.done2Day) b.done2Day = questDay(); // (the new requests: from tomorrow)
  b.rep++;
  progress.stars += 4; game.starsEarned += 4;
  updateGameUI(); saveGame();
  boardFace();
  if (r.mystery) {
    // BIP… It was Fer! He walks to the board and gives the mystery reward.
    sayQ(`🤖 ${x.ferCome}`, 4000);
    const fer = scene3D.golem;
    qBusyUntil = performance.now() + 16000;
    const reveal = () => {
      qBusyUntil = 0;
      fer?.wave();
      animalVoice({ type: 'square', f0: 140, f1: 110, dur: 0.35, filter: 'lowpass', freq: 500, vol: 0.1 });
      sfxVictory(); launchConfetti();
      for (let i = 0; i < 4; i++) setTimeout(() => scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 1.2), ['#ffd84a', '#ff7ab0', '#7ad8ff', '#ffffff'][i], 16), i * 180);
      unlockCostume('villagehero'); costumeState().current = 'villagehero'; applyCostume(); saveProgress();
      b.mystery = true;
      sayQ(`🤖 ${x.ferReveal}`, 8000);
      saveGame();
      afterDeliver(r);
    };
    if (fer) fer.visit({ x: BOARD.x + 1.6, z: BOARD.z + 1.6 }, reveal); else reveal();
    return;
  }
  const npc = npcObj(r.who)?.npc;
  W.dance(npc, 3.2);
  sfxVictory(); launchConfetti();
  [523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.08, 0.3 + i * 0.14));
  const sp = scene3D.getPlayerScreenPosition?.();
  if (sp) showFloatingText(sp.x, sp.y - 120, lang === 'en' ? 'Hooray!' : 'Youpi !', '#ffd84a');
  sayQ(`${WHO[r.who]} ${x.thanks[r.id]}`, 5500);
  if (r.id === 'q-bastien' && npc) {
    // The gag: he puts his moustache back on… upside down.
    W.moustache(npc, true);
    qBusyUntil = performance.now() + 7000;
    setTimeout(() => { sayQ(`🥸 ${x.upside}`, 4000); }, 3200);
    setTimeout(() => { W.moustache(npc, false); W.dance(npc, 2); sfxPop(); sayQ(`🥸 ${x.rightway}`, 4500); qBusyUntil = 0; }, 6800);
  }
  afterDeliver(r);
}
function afterDeliver(r) {
  const b = boardState(), x = qx(), W = qbW();
  queueQMsg(`⭐ ${x.rep(Math.min(b.rep, REP_STATUE))}`, undefined, 'pop', null, 'rep');
  // The travelling merchant arrives after the first request.
  if (!b.peddler) {
    b.peddler = true;
    saveGame();
    setTimeout(() => { if (!game) return; W.showPeddler(true, true); sfxBell(); }, 9000);
  }
  if (r.part === 1) {
    const left = QB1.filter((q) => !b.done.includes(q.id)).length;
    if (left) queueQMsg(`📋 ${x.left(left)}`, undefined, null, 'questboard', 'left');
    else { queueQMsg(`🏆 ${x.done1}`, undefined, 'victory', null, 'done1'); if (questPartTwo()) onQuestPartTwo(true); }
  } else if (r.part === 2) {
    const left = QB2.filter((q) => !b.done.includes(q.id)).length;
    if (left) queueQMsg(`📋 ${x.left(left)}`, undefined, null, 'questboard', 'left');
    else if (!b.done2Said) { b.done2Said = true; queueQMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2'); }
  } else {
    const left = b.extra.ids.filter((id) => !b.extra.done.includes(id)).length;
    if (left) queueQMsg(`📋 ${x.left(left)}`, undefined, null, 'questboard', 'left');
  }
  // Ten requests: the statue on the square.
  if (b.rep >= REP_STATUE && !b.statue) {
    b.statue = true;
    saveGame();
    setTimeout(() => { if (!game) return; W.dropStatue(true); }, r.mystery ? 9000 : 7000);
  } else if (b.rep >= 7 && !b.statue && r.part !== 1) queueQMsg(`🗿 ${x.statueSoon(REP_STATUE - b.rep)}`, undefined, null, null, 'statuesoon');
  saveGame();
}
// The travelling merchant's shop: three rare things a day, for stars and a word.
function shopState() { const b = boardState(), d = questDay(); if (b.shop?.day !== d) b.shop = { day: d, bought: [] }; return b.shop; }
function peddlerTouch() {
  questSync();
  if (qBusy()) return;
  openShop();
}
function openShop() {
  const x = qx(), box = $('#quest-board-grid'), sh = shopState();
  qMode = 'shop'; qPick = null;
  $('#quest-board-title').textContent = x.shopTitle;
  const all = GOODS.every((g) => sh.bought.includes(g.id));
  $('#quest-board-instr').textContent = all ? x.soldOut : x.shopInstr;
  const go = $('#quest-go'); go.textContent = x.buy(SHOP_PRICE); go.disabled = true;
  $('#quest-close').textContent = x.close;
  box.replaceChildren(...GOODS.map((g) => {
    const done = sh.bought.includes(g.id);
    const card = el('button', `qb-card${done ? ' is-done' : ''}`);
    card.type = 'button';
    card.dataset.good = g.id;
    card.append(el('span', 'qb-pics', g.pic), el('span', 'qb-name', `${SHOP_PRICE} ★`), el('span', 'qb-state', done ? '✅' : ''));
    card.addEventListener('click', () => {
      speak(x.goods[g.id], 0.95);
      for (const c of box.children) c.classList.toggle('is-picked', c === card);
      qPick = done ? null : g.id;
      go.disabled = !qPick;
    });
    return card;
  }));
  $('#quest-board').hidden = false;
  speak(all ? x.soldOut : x.shopInstr, 0.95);
}
function shopBuy(id) {
  const x = qx(), g = GOODS.find((q) => q.id === id);
  if (!g) return;
  if ((progress.stars ?? 0) < SHOP_PRICE) { speak(x.noStars(SHOP_PRICE), 0.95); toast(`⭐ ${x.noStars(SHOP_PRICE)}`, 4000); return; }
  closeBoard();
  spellContext = { type: 'qbuy', good: g.id, word: fixedWord(goodWord(g), g.pic), tries: 0, lead: x.buyLead };
  openSpellModal(x.buyTitle(g.pic), x.buyInstr, g.pic);
}
function buyGood(g) {
  const b = boardState(), sh = shopState(), x = qx();
  if (sh.bought.includes(g.id)) return;
  sh.bought.push(g.id);
  b.bought++;
  progress.stars = Math.max(0, progress.stars - SHOP_PRICE);
  updateGameUI(); saveGame();
  sfxCraft();
  if (g.heart) { bonusHeart = 1; heartShownUntil = performance.now() + 6000; renderHearts(); sayQ(`${g.pic} ${x.boughtSay[g.id]}`, 4500); return; }
  const res = givePower(g.power, '', { bonus: true });
  sayQ(`${g.pic} ${x.boughtSay[g.id]}`, 4500);
  if (res) setTimeout(() => queuePowerMsg(res.text, res.say, 'pop'), 2500);
}
// The llamas spit (no word: a gag). At the hero's face, at the dog, at the merchant's hat.
function llamaTouch(i) {
  questSync();
  const b = boardState(), W = qbW(), x = qx();
  if (qBusy() || W.spit) return;
  const name = x.llamaNames[i], k = b.spits % 3, pet = scene3D.pet, dog = pet?.tamed ? game.pet?.name ?? '' : '';
  b.spits++;
  saveGame();
  animalVoice({ f0: 520, f1: 380, dur: 0.5, vib: 30, vibRate: 8, freq: 1600, q: 1.5, vol: 0.08 });
  const hat = W.peddler.position.clone().setY(W.peddler.position.y + 2.0);
  const target = k === 0 ? scene3D.player.position.clone().setY(scene3D.player.position.y + 1.6) : k === 1 && dog ? pet.mesh.position.clone().setY(pet.mesh.position.y + 0.6) : hat;
  W.spitAt(i, target);
  sfxPtou();
  W.onSplat = (at) => {
    sfxPtou();
    const sp = scene3D.getPlayerScreenPosition?.();
    if (sp) showFloatingText(sp.x, sp.y - 130, 'PTOU !', '#ffffff');
    if (k === 1 && dog) { pet.joy?.(); setTimeout(() => scene3D.particleBurst(at, '#cfe8ff', 18), 300); }
    const line = k === 0 ? x.spit[0](name) : k === 1 ? x.spit[1](name, dog) : x.spit[2](name);
    sayQ(`🦙 ${line}`, 4500);
  };
}
function statueTouch() { const x = qx(); sfxPop(); sayQ(`🗿 ${x.statueSay}`, 4500); }
function onQuestPartTwo(force = false) {
  const b = game?.qboard;
  if (!board1Done(b) || qP2Said || (board2Done(b) && !force)) return;
  qP2Said = true;
  if (board2Done(b) || QB2.some((r) => b.done.includes(r.id))) return;
  queueQMsg(`🔔 ${qx().partTwo}`, undefined, 'pop', 'questboard', 'p2');
  boardFace();
}
function tickQuests(dt) {
  const W = qbW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J21');
  questSync();
  const b = boardState(), x = qx();
  if (questPartTwo()) onQuestPartTwo();
  if (board2Done(b) && questPartTwo()) ensureExtra(b);
  boardFace();
  applyQuestLook();
  // Rien de muet: the board, the parcel and the merchant say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !qBusy() && !spellContext;
  const dwell = (key, pos, r, line) => {
    qCool[key] -= dt;
    qDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? qDwell[key] + dt : 0;
    if (qDwell[key] > 0.8 && qCool[key] <= 0) { qCool[key] = 30; qDwell[key] = 0; if (line) sayQ(line, 5000); }
  };
  const active = b.active ? qReq(b.active) : null;
  dwell('board', W.boardObj.worldPos, 2.8, !b.woke ? `📋 ${x.boardSay}` : board1Done(b) && !questPartTwo() ? `📋 ${x.soon1}` : null);
  dwell('parcel', W.parcelObj.active ? W.parcelObj.worldPos : null, 2.6, active ? `🎁 ${x.parcelSay(itemWord(active.item))}` : null);
  dwell('peddler', W.peddlerObj.active ? W.peddlerObj.worldPos : null, 2.6, b.peddlerSaid ? null : `🦙 ${x.peddlerSay}`);
  if (qDwell.peddler === 0 && qCool.peddler > 29 && !b.peddlerSaid) { b.peddlerSaid = true; saveGame(); }
  if (qMsgs.length && !mineBusy() && !spellContext && !world && $('#quest-board').hidden && performance.now() > qBusyUntil && performance.now() - Math.max(defiMsgAt, qSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const m = qMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    qSaidAt = performance.now();
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
function setupQuests() {
  const W = qbW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onNote = (at) => { sfxToc(); scene3D.particleBurst(at, '#fff4c8', 10); };
  W.onCaught = () => {
    const b = game?.qboard, r = b?.active ? qReq(b.active) : null;
    if (r) for (const c of ['#ffd84a', '#ffffff']) scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.2), c, 10);
  };
  W.onArrived = () => { const x = qx(); sfxBell(); queueQMsg(`🦙 ${x.peddlerCome}`, undefined, 'pop', 'peddler', 'peddler'); };
  W.onStatue = () => {
    const x = qx();
    sfxBoum(); scene3D.screenShake?.(0.3);
    for (const c of ['#ffd84a', '#ffffff', '#d8d4c8']) scene3D.particleBurst(W.statue.position.clone().setY(W.statue.position.y + 0.4), c, 24);
    setTimeout(() => { sfxVictory(); launchConfetti(); }, 400);
    queueQMsg(`🗿 ${x.statue}`, undefined, null, 'qstatue', 'statue');
  };
  $('#quest-go').addEventListener('click', () => { if (!qPick) return; if (qMode === 'shop') shopBuy(qPick); else acceptQuest(qPick); });
  $('#quest-close').addEventListener('click', closeBoard);
}
// The journal: the two parts, the requests, the mystery one, the reputation, the merchant.
function questLines() {
  const b = game?.qboard, x = qx(), dx = dtx();
  if (!game || !qbW()) return [];
  if (!b?.woke) return [`📋 ${x.name} : ${x.notYet}`];
  const two = questPartTwo();
  const p1 = board1Done(b) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : board2Done(b) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`📋 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(QB1.filter((r) => b.done.includes(r.id)).length, QB1.length)];
  const plain = QB2.filter((r) => !r.mystery);
  if (two && board1Done(b)) l.push(x.lines2(plain.filter((r) => b.done.includes(r.id)).length, plain.length, b.done.includes('q-mystere')));
  l.push(x.linesRep(b.rep, b.statue));
  if (b.peddler && (b.bought || b.spits)) l.push(x.linesShop(b.bought, b.spits));
  return l;
}
function questSpeech() {
  const l = questLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== LETTERS AND THE POSTMAN (J22) ===== */
// In front of the cottage, the mailbox. The wow: ding! the flag springs up, the door bursts open, a whirl of
// envelopes, and the postman's bag jumps onto the hero's side. Session 1: three letters, each written at the mailbox
// (a sentence when one may come, a word otherwise) and given with a word: Fer (he reads like a robot), Gaspard (he
// laughs), the snow golem (he answers at once with a frozen letter: a word at Flammèche and it melts). Then the
// postman outfit. Session 2: the carrier pigeon lands on the mailbox with three envelopes (a word each: Fer's robot
// letter, Gaspard's, the elf hat for the dog), then the letter to Father Christmas: the reindeer sleigh lands in the
// meadow and flies to the North Pole (northpole.js): four chimneys, four presents, Father Christmas keeps the letter.
const mlx = () => MAILX[lang] ?? MAILX.fr;
const mailW = () => scene3D?.mail ?? null;
const mailPartTwo = () => releasePart(22) === 2;
const poleWorld = () => (scene3D?.worlds?.current?.id === 'pole' ? scene3D.worlds.current : null);
function mailState() {
  return (game.mail ??= { woke: false, sent: [], letter: null, ice: false, melted: false, suit: false, pigeon: false, replies: [], hat: false, santa: false, sleigh: false, trips: 0, gifts: 0, santaGot: false, done2Said: false });
}
const mail1Done = (m = game?.mail) => !!m?.melted;
const nextLetter = (m) => LETTERS.find((l) => !m.sent.includes(l.id)) ?? null;
const letterOf = (id) => LETTERS.find((l) => l.id === id) ?? null;
let mMsgs = [], mGame = null, mP2Said = false, mSaidAt = 0, mBusyUntil = 0, mailLoading = false, poleWait = 0, polePhoto = null, mDwell = { box: 0, pigeon: 0, sleigh: 0 }, mCool = { box: 0, pigeon: 0, sleigh: 0 };
function queueMMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) mMsgs = mMsgs.filter((m) => m.key !== key); mMsgs.push({ text, say, sfx, show, key }); }
function sayM(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); mSaidAt = performance.now(); }
const mailBusy = () => mineBusy(true) || mailLoading || performance.now() < mBusyUntil;
function sfxSleighBells() { for (let i = 0; i < 10; i++) playTone(i % 2 ? 2637 : 2349, 0.07, 'triangle', 0.04, i * 0.09); }
function sfxCoo() { animalVoice({ type: 'sine', f0: 420, mid: 540, f1: 360, dur: 0.55, vib: 24, vibRate: 13, filter: 'lowpass', freq: 1400, vol: 0.09 }); }
function sfxMelt() { playNoise({ type: 'highpass', freq: 2200, q: 0.6, volume: 0.18, duration: 1.3 }); for (let i = 0; i < 4; i++) setTimeout(sfxDrip, 500 + i * 260); }
function sfxHoHo() { [0, 0.38, 0.76].forEach((d) => { playTone(160, 0.26, 'sawtooth', 0.05, d, 130); playTone(320, 0.2, 'triangle', 0.03, d); }); }
function sfxMailDing() { playTone(1568, 0.18, 'sine', 0.09); playTone(2093, 0.3, 'sine', 0.07, 0.12); }
// Who the letter is for: the name said, the place the arrow shows.
const letterName = (L) => mlx().who[L.to];
function letterTarget(L) {
  if (L.to === 'fer') return 'golem';
  if (L.to === 'snowgolem') return 'snowgolem';
  return npcObj(L.to)?.worldPos.clone() ?? null;
}
function pointNextMail() {
  const m = game?.mail, W = mailW();
  if (!W) return;
  let show = null;
  if (!m?.woke) show = 'mailbox';
  else if (m.letter && m.letter !== 'santa') show = letterTarget(letterOf(m.letter));
  else if (m.ice && !m.melted) show = 'flame';
  else if (nextLetter(m)) show = 'mailbox';
  else if (mailPartTwo() && m.pigeon && m.replies.length < REPLIES.length) show = 'pigeon';
  else if (mailPartTwo() && m.replies.length >= REPLIES.length && !m.santa) show = 'mailbox';
  else if (m.santa && W.parked && !m.santaGot) show = 'npsleigh';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function mailSync() {
  const W = mailW();
  if (!W || mGame === game) return;
  mGame = game; mMsgs = []; mP2Said = false; mailLoading = false; mBusyUntil = 0;
  if (poleWorld()) scene3D.worlds.leave();
  const m = game?.mail;
  W.setFlag(!!m?.woke && (!!nextLetter(m) || (mailPartTwo() && !m.santa)));
  W.setBag(!!m?.woke);
  W.setCarry(m?.ice && !m.melted ? '🧊' : m?.letter ? '✉️' : null);
  W.showPigeon(!!m?.pigeon);
  W.setPigeonHat(!!m?.hat && !gardenDogOn());
  W.setDogHat(scene3D.pet, !!m?.hat && gardenDogOn());
  W.showSleigh(!!m?.sleigh);
  applyMailLook();
}
function applyMailLook() {
  const W = mailW(), x = mlx();
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  lab(W.boxObj, x.mailbox); lab(W.pigeonObj, x.pigeon); lab(W.sleighObj, x.sleigh);
  for (const o of [W.pigeonObj, W.sleighObj]) if (!o.active && o.labelEl) o.labelEl.style.display = 'none';
  // (the hat follows the dog: put back if the dog's mesh was rebuilt, e.g. when it grew)
  const m = game?.mail;
  if (m?.hat && gardenDogOn() && W.dogHat && !W.dogHat.parent?.parent) W.setDogHat(scene3D.pet, true);
  if (m?.hat && gardenDogOn() && !W.dogHat) W.setDogHat(scene3D.pet, true);
}
function mailboxTouch() {
  mailSync();
  const m = mailState(), x = mlx(), W = mailW();
  if (mailBusy()) return;
  // Cocotte is hiding in the mailbox (today's spot).
  const hen = scene3D.cocotte;
  if (hen?.row?.day === 22 && hen.obj.active && !henFound()) { cocotteInteract(); sayM(`🐔 ${x.cocotte}`, 5000); return; }
  if (!m.woke) {
    // The wow: ding! the flag, the door, the whirl of envelopes, the bag jumps on the hero.
    partState('J22');
    m.woke = true;
    W.burst();
    sfxMailDing(); setTimeout(() => sfxWhoosh(), 250);
    sayM(`📬 ${x.wow}`, 6500);
    playSinceWord = 0;
    mBusyUntil = performance.now() + 3200;
    saveGame();
    setTimeout(() => { sfxVictory(); launchConfetti(); }, 900);
    setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && nextLetter(m)) openWrite(nextLetter(m)); }, 4200);
    return;
  }
  if (m.letter && m.letter !== 'santa') { sayM(`✉️ ${x.wait(letterName(letterOf(m.letter)))}`); pointNextMail(); return; }
  if (m.ice && !m.melted) { sayM(`🧊 ${x.iceSay}`); pointNextMail(); return; }
  const L = nextLetter(m);
  if (L) { openWrite(L); return; }
  if (!mailPartTwo()) { sfxPop(); sayM(`📭 ${x.soon1}`); return; }
  if (m.pigeon && m.replies.length < REPLIES.length) { sayM(`🕊️ ${x.pigeonSay}`); pointNextMail(); return; }
  if (!m.santa) { openWrite('santa'); return; }
  sayM(`🛷 ${x.sleighSay}`); pointNextMail();
}
// Writing a letter: the dictated sentence (when one may come) or the letter's word.
function openWrite(L) {
  const x = mlx(), santa = L === 'santa';
  const fixed = santa ? (SANTA_WORD[lang] ?? SANTA_WORD.fr) : (L.word[lang] ?? L.word.fr);
  spellContext = { type: 'mwrite', letter: santa ? 'santa' : L.id, word: phraseIfDue() ?? fixedWord(fixed, santa ? '🎅' : L.pic), tries: 0, lead: x.writeLead[santa ? 'santa' : L.id] };
  openSpellModal(x.writeTitle(santa ? '🎅' : L.pic), x.writeInstr, '✉️');
}
// A villager touched: the letter is for them (a word), or not.
function mailNpcTouch(who) {
  const m = game?.mail, L = m?.letter && m.letter !== 'santa' ? letterOf(m.letter) : null;
  if (!L || L.to !== who || !mailW()) return false;
  if (mailBusy()) return true;
  const x = mlx();
  spellContext = { type: 'mgive', letter: L.id, word: pickWord(levelAt(0)), tries: 0, lead: x.giveLead };
  openSpellModal(x.giveTitle(L.pic), x.giveInstr, '✉️');
  return true;
}
// Flammèche, with the frozen letter: a word, and it melts.
function mailFlameTouch() {
  const m = game?.mail;
  if (!m?.ice || m.melted || !mailW()) return false;
  if (mailBusy()) return true;
  const x = mlx();
  spellContext = { type: 'mmelt', word: pickWord(levelAt(0)), tries: 0, lead: x.meltLead };
  openSpellModal(x.meltTitle, x.meltInstr, '🧊');
  return true;
}
function pigeonTouch() {
  mailSync();
  const m = mailState(), x = mlx(), W = mailW();
  if (mailBusy()) return;
  sfxCoo(); W.flap = 0.7;
  const id = REPLIES.find((r) => !m.replies.includes(r));
  if (!id) { W.puffUp(); sayM(`🕊️ ${x.pigeonEmpty}`, 4500); return; }
  spellContext = { type: 'mreply', reply: id, word: pickWord(levelAt(0)), tries: 0, lead: x.replyLead };
  openSpellModal(x.replyTitle, x.replyInstr, '🕊️');
}
function sleighTouch() {
  mailSync();
  const m = mailState(), x = mlx();
  if (mailBusy() || poleWorld()) return;
  if (!m.santa) { sayM(`🛷 ${x.sleighLater}`); newsTarget = { show: 'mailbox', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  sfxSleighBells(); enterPole();
}
function mailSpelled(ctx) {
  const x = mlx(), m = mailState(), W = mailW();
  if (ctx.type === 'mwrite') {
    if (ctx.letter === 'santa') {
      m.santa = true; m.letter = 'santa';
      saveGame();
      return { text: `✉️ ${x.santaWritten}`, say: x.santaWritten, emoji: '✉️', after: () => {
        playSinceWord = 0;
        W.setCarry('✉️'); W.setFlag(false); sfxPop();
        // Bells in the sky: the reindeer sleigh lands in the meadow.
        setTimeout(() => { if (!game) return; m.sleigh = true; saveGame(); W.showSleigh(true, true); sfxSleighBells(); sayM(`🔔 ${x.bells}`, 6000); mBusyUntil = performance.now() + 4800; }, 1200);
      } };
    }
    const L = letterOf(ctx.letter);
    m.letter = L.id;
    saveGame();
    const text = x.written(letterName(L));
    return { text: `✉️ ${text}`, say: text, emoji: '✉️', after: () => { playSinceWord = 0; W.setCarry('✉️'); W.setFlag(!!LETTERS.find((l) => l.id !== L.id && !m.sent.includes(l.id))); sfxPop(); pointNextMail(); } };
  }
  if (ctx.type === 'mgive') {
    const L = letterOf(ctx.letter);
    return { text: `📬 ${x.given}`, say: x.given, emoji: L.pic, after: () => { playSinceWord = 0; deliverLetter(L); } };
  }
  if (ctx.type === 'mmelt') {
    return { text: `🔥 ${x.blow}`, say: x.blow, emoji: '🔥', after: () => { playSinceWord = 0; meltLetter(); } };
  }
  if (ctx.type === 'mreply') {
    const id = ctx.reply, dog = gardenDogOn() ? dogName() : null;
    const text = id === 'r-dog' ? x.replies[id](dog) : x.replies[id];
    if (!m.replies.includes(id)) m.replies.push(id);
    if (id === 'r-fer') game.materials.flower = (game.materials.flower ?? 0) + 1;
    if (id === 'r-dog') m.hat = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `💌 ${text}`, say: text, emoji: id === 'r-dog' ? '🧝' : '💌', after: () => {
      playSinceWord = 0;
      sfxPop();
      if (id === 'r-fer') sfxRobot();
      if (id === 'r-dog') {
        // The gag: ding, ding! the elf hat with its little bell, on the dog's head (or the pigeon's).
        sfxSleighBells();
        if (dog) { W.setDogHat(scene3D.pet, true); scene3D.pet.trick?.(); scene3D.pet.joy?.(); setTimeout(sfxBark, 600); }
        else W.setPigeonHat(true);
      }
      const left = REPLIES.filter((r) => !m.replies.includes(r)).length;
      if (left) queueMMsg(`🕊️ ${x.pigeonMore(left)}`, undefined, null, 'pigeon', 'more');
      else { W.setFlag(true); queueMMsg(`🎅 ${x.santaGo}`, undefined, 'pop', 'mailbox', 'santago'); }
    } };
  }
  if (ctx.type === 'pgift') {
    const i = ctx.stop, g = GIFTS[i % GIFTS.length];
    m.gifts++;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🎁 ${x.falling}`, say: x.falling, emoji: g.pic, after: () => { playSinceWord = 0; poleWorld()?.dropGift(i); sfxWhoosh(); } };
  }
  if (ctx.type === 'psanta') {
    return { text: `🎅 ${lang === 'en' ? 'Ho, ho, ho!' : 'Ho, ho, ho !'}`, say: lang === 'en' ? 'Ho, ho, ho!' : 'Ho, ho, ho !', emoji: '🎅', after: () => { playSinceWord = 0; poleWorld()?.giveLetter(); sfxPop(); } };
  }
  return { text: '', say: '' };
}
// The letter is given: each one reacts in their own way.
function deliverLetter(L) {
  const m = mailState(), x = mlx(), W = mailW();
  W.setCarry(null);
  m.letter = null;
  if (!m.sent.includes(L.id)) m.sent.push(L.id);
  progress.stars += 3; game.starsEarned += 3;
  updateGameUI(); saveGame();
  const at = scene3D.player.position.clone().setY(scene3D.player.position.y + 2);
  if (L.to === 'fer') {
    scene3D.golem?.wave(); sfxRobot();
    animalVoice({ type: 'square', f0: 140, f1: 220, dur: 0.35, filter: 'lowpass', freq: 600, vol: 0.1 });
    const g = scene3D.golem?.mesh?.position;
    if (g) for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(g.clone().setY(g.y + 3), '#ff6b9d', 12), i * 250);
  } else if (L.to === 'barkeep') {
    scene3D.questBoard?.dance(npcObj('barkeep')?.npc, 3);
    [392, 523, 392, 523].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.07, i * 0.15));
  } else {
    scene3D.snow?.wave?.(); sfxBrrr();
    animalVoice({ type: 'triangle', f0: 260, mid: 360, f1: 220, dur: 0.4, filter: 'lowpass', freq: 900, vol: 0.1 });
  }
  sfxStar(); scene3D.particleBurst(at, '#ffe36a', 14);
  sayM(`${L.pic} ${x.got[L.id]}`, 6500);
  if (L.to === 'snowgolem') {
    // He answers at once… with a letter frozen solid.
    mBusyUntil = performance.now() + 5200;
    setTimeout(() => {
      if (!game) return;
      m.ice = true; mBusyUntil = 0; saveGame();
      W.setCarry('🧊'); sfxCrunch(); sfxBrrr();
      for (const c of ['#cfeeff', '#ffffff']) scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.4), c, 16);
      sayM(`🧊 ${x.ice}`, 6500);
      pointNextMail();
    }, 4600);
    return;
  }
  const L2 = nextLetter(m);
  if (L2) queueMMsg(`📬 ${x.next(letterName(L2))}`, undefined, null, 'mailbox', 'next');
}
function meltLetter() {
  const m = mailState(), x = mlx(), W = mailW();
  m.melted = true; m.ice = false;
  W.setCarry(null);
  progress.stars += 3; game.starsEarned += 3;
  saveGame(); updateGameUI();
  scene3D.flame?.hiccup?.();
  sfxMelt();
  const p = scene3D.player.position.clone().setY(scene3D.player.position.y + 2.2);
  for (let i = 0; i < 5; i++) setTimeout(() => scene3D.particleBurst(p, i % 2 ? '#ffffff' : '#bfe8ff', 14), i * 200);
  sayM(`💧 ${x.melted}`, 10000);
  mBusyUntil = performance.now() + 9000;
  // The postman outfit (the end of session 1).
  setTimeout(() => {
    if (!game) return;
    if (!m.suit) { m.suit = true; unlockCostume('postman'); costumeState().current = 'postman'; applyCostume(); saveProgress(); saveGame(); }
    sfxVictory(); launchConfetti();
    queueMMsg(`🧢 ${x.suit}`, undefined, null, null, 'suit');
    queueMMsg(`🏆 ${x.done1}`, undefined, 'victory', null, 'done1');
    if (mailPartTwo()) onMailPartTwo(true);
  }, 8600);
}
// The North Pole by sleigh (a world of its own).
function enterPole() {
  const x = mlx(), m = mailState();
  mailLoading = true;
  newsTarget = null; updateMapPins();
  showWorldLoading(x.loading, '🛷');
  afterPaint(() => {
    if (!game || !scene3D) { mailLoading = false; $('#world-loading').hidden = true; return; }
    const pw = new PoleWorld(scene3D, { trip: m.trips });
    pw.noHat = !!mailW()?.dogHat;
    scene3D.worlds.enter(pw);
    wirePole(pw);
    saveGame();
    hideWorldLoading(1500, () => { mailLoading = false; });
  });
}
function wirePole(pw) {
  const x = mlx(), m = mailState();
  const float = (t, c = '#ffffff', h = 2.6) => winterFloat(pw.sleigh.position, t, c, h);
  pw.onTakeoff = () => { sfxSleighBells(); sfxWhoosh(); toast(`🛷 ${x.takeoff}`, 4500); speak(x.takeoff, 1.0); if (scene3D.pet?.tamed) setTimeout(sfxBark, 900); };
  pw.onMoon = () => { toast(`🌕 ${x.moon}`, 4000); speak(x.moon, 1.0); };
  pw.onPhoto = () => {
    sfxShutter(); float(`📸 ${lang === 'en' ? 'Click!' : 'Clic !'}`, '#ffffff');
    const f = $('#photo-flash'); if (f) { f.hidden = false; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); setTimeout(() => { f.hidden = true; }, 700); }
    scene3D.snapshot((url) => { if (!url) return; if (polePhoto?.startsWith('blob:')) URL.revokeObjectURL(polePhoto); polePhoto = url; });
  };
  pw.onStop = (i) => { sfxSleighBells(); toast(`🏠 ${x.chimney(i + 1)}`, 3500); setTimeout(() => openGift(i), window.__se?.poleFast ? 300 : 1200); };
  pw.onPlouf = (i) => {
    sfxPlop(); sfxStar(); setTimeout(sfxDing, 250);
    float(`🎁 ${lang === 'en' ? 'Plop!' : 'Plouf !'}`, '#ffd84a', 1.8);
    const l = x.plouf[i % x.plouf.length]; toast(`🏠 ${l}`, 3000); speak(l, 1.05);
  };
  pw.onSneeze = () => { sfxSneeze(); setTimeout(() => { scene3D.screenShake?.(0.15); float('🤧 ATCHOUM !', '#ffffff', 2.4); }, 950); toast(`🦌 ${x.sneeze}`, 5000); speak(x.sneeze, 1.05); };
  pw.onLand = () => { sfxSleighBells(); toast(`🎅 ${x.northPole}`, 4500); speak(x.northPole, 1.0); };
  pw.onSanta = () => openSantaWord();
  pw.onTaken = () => {
    sfxHoHo(); setTimeout(() => { sfxVictory(); launchConfetti(); }, 900);
    const first = !m.santaGot;
    m.santaGot = true; m.letter = null; m.trips++;
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI();
    mailW()?.setCarry(null);
    const l = first ? x.santaThanks : x.again;
    toast(`🎅 ${l}`, 8000); speak(l, 0.95);
    if (scene3D.pet?.tamed) setTimeout(sfxBark, 1500);
  };
  pw.onEnd = () => exitPole();
  // However the North Pole is left (the end, the 🏠 button, a new game), the hero is back by the sleigh.
  pw.onLeave = () => {
    mailLoading = false;
    if (spellContext && ['pgift', 'psanta'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    scene3D.teleport(SLEIGH_AT.x + 2.4, SLEIGH_AT.z - 1.6, Math.PI);
    scene3D.pet?.catchUp?.();
    const W = mailW();
    if (W) { W.showSleigh(true); W.setCarry(m.letter ? '✉️' : null); }
  };
}
function openGift(i) {
  const x = mlx(), pw = poleWorld();
  if (!pw || pw.ride?.stage !== 'stop' || pw.ride.stop !== i) return;
  if (mailBusy() || spellContext) { setTimeout(() => openGift(i), 800); return; }
  poleWait = 0;
  const g = GIFTS[i % GIFTS.length];
  spellContext = { type: 'pgift', stop: i, word: fixedWord(g[lang] ?? g.fr, g.pic), tries: 0, lead: x.giftLead(g.a[lang] ?? g.a.fr) };
  openSpellModal(x.giftTitle(g.pic), x.giftInstr, '🎁');
}
function openSantaWord() {
  const x = mlx(), pw = poleWorld();
  if (!pw || pw.ride?.stage !== 'santa') return;
  if (mailBusy() || spellContext) { setTimeout(openSantaWord, 800); return; }
  poleWait = 0;
  spellContext = { type: 'psanta', word: pickWord(levelAt(0)), tries: 0, lead: x.santaLead };
  openSpellModal(x.santaTitle, x.santaInstr, '🎅');
}
function exitPole() {
  const x = mlx(), m = mailState();
  if (!poleWorld() || mailLoading) return;
  mailLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => {
    if (poleWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100, () => {
      if (!game) return;
      if (polePhoto) setTimeout(() => showRidePhoto(polePhoto, x.photoTitle, x.photoSay), 600);
      if (!m.done2Said) { m.done2Said = true; saveGame(); queueMMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2'); }
    });
  });
}
function onMailPartTwo(force = false) {
  const m = game?.mail, W = mailW();
  if (!mail1Done(m) || mP2Said || !W) return;
  mP2Said = true;
  if (m.pigeon && !force) return;
  if (!m.pigeon) {
    // The carrier pigeon flies in and lands on the mailbox.
    m.pigeon = true; saveGame();
    setTimeout(() => { if (!game) return; W.showPigeon(true, true); sfxWings(); }, 1500);
  }
}
function tickMail(dt) {
  const W = mailW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J22');
  mailSync();
  const m = mailState(), x = mlx(), pw = poleWorld();
  if (mailPartTwo()) onMailPartTwo();
  applyMailLook();
  const hen = scene3D.cocotte;
  W.henIn = hen?.row?.day === 22 && hen.obj.active && !henFound();
  // A word left without an answer at a chimney or in front of Father Christmas comes back.
  if (pw?.ride && ['stop', 'santa'].includes(pw.ride.stage) && !mailBusy() && !spellContext && $('#spell-modal').hidden) {
    poleWait += dt;
    if (poleWait > 7) { poleWait = 0; if (pw.ride.stage === 'stop') openGift(pw.ride.stop); else openSantaWord(); }
  } else poleWait = 0;
  // Rien de muet: the mailbox, the pigeon and the sleigh say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !mailBusy() && !spellContext;
  const dwell = (key, pos, r, line) => {
    mCool[key] -= dt;
    mDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? mDwell[key] + dt : 0;
    if (mDwell[key] > 0.8 && mCool[key] <= 0) { mCool[key] = 30; mDwell[key] = 0; if (line) sayM(line, 5000); }
  };
  dwell('box', W.boxObj.worldPos, 2.4, !m.woke ? `📬 ${x.boxSay}` : mail1Done(m) && !mailPartTwo() ? `📭 ${x.soon1}` : null);
  dwell('pigeon', W.pigeonObj.active ? W.pigeonObj.worldPos : null, 1.6, m.replies.length < REPLIES.length ? `🕊️ ${x.pigeonSay}` : null);
  dwell('sleigh', W.sleighObj.active ? W.sleighObj.worldPos : null, 3.0, m.santa && !m.santaGot ? `🛷 ${x.sleighSay}` : null);
  if (mMsgs.length && !mineBusy() && !spellContext && !world && performance.now() > mBusyUntil && performance.now() - Math.max(defiMsgAt, mSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = mMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    mSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
function setupMail() {
  const W = mailW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onBag = () => { sfxPop(); for (const c of ['#ffd84a', '#ffffff']) scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 1.2), c, 12); };
  W.onPigeon = () => { const x = mlx(); sfxCoo(); W.setFlag(true); queueMMsg(`🕊️ ${x.partTwo}`, undefined, 'pop', 'pigeon', 'p2'); };
  W.onSleigh = () => { sfxSleighBells(); for (const c of ['#ffe36a', '#ffffff']) scene3D.particleBurst(W.sleigh.position.clone().setY(W.sleigh.position.y + 0.8), c, 24); queueMMsg(`🛷 ${mlx().sleighSay}`, undefined, 'pop', 'npsleigh', 'sleigh'); };
}
// The journal: the two parts, the letters, the frozen letter, the pigeon's answers, the presents, Father Christmas.
function mailLines() {
  const m = game?.mail, x = mlx(), dx = dtx();
  if (!game || !mailW()) return [];
  if (!m?.woke) return [`✉️ ${x.name} : ${x.notYet}`];
  const two = mailPartTwo();
  const p1 = mail1Done(m) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : m.santaGot ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`✉️ ${x.name} — ${dx.part(p1, p2)}`, x.lines1(m.sent.length, LETTERS.length, m.melted)];
  if (two && mail1Done(m)) { l.push(x.lines2(m.replies.length, REPLIES.length)); if (m.santa) l.push(x.lines3(m.gifts, m.santaGot)); }
  if (m.hat && gardenDogOn()) l.push(x.hat(dogName()));
  return l;
}
function mailSpeech() {
  const l = mailLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE VILLAGE CHRISTMAS TREE (J23) ===== */
// On the village square, the immense fir tree, its branches tied up. The wow: clac! the rope snaps, boïng! the
// branches spring open, the snow flies off. Session 1: decorate it, a word at a time: three baubles fly onto the
// branches (five words, five colours), the golden baubles of the Advent calendar go up too, then two garlands (a
// word each). The gag: after the third word the tree shivers and its snow falls on the hero's head; the last bauble
// bounces onto the dog's head (or Fer's). Session 2: the ladder of words (a word per rung), the star word at the
// top, the slide down into the snow; LUMIÈRE lights the tree, the whole village goes "Ooooh!", and three presents
// appear under the tree (the Christmas sweater, a shower of stars, the jack-in-the-box and its snowball).
const xtx = () => TREEX[lang] ?? TREEX.fr;
const treeW = () => scene3D?.xtree ?? null;
const treePartTwo = () => releasePart(23) === 2;
function treeState() {
  return (game.xtree ??= { woke: false, balls: [], words: 0, cal: 0, gar: 0, snowGag: false, bounce: null, done1Said: false, ladder: false, rungs: 0, star: false, lit: false, gifts: [], suit: false, done2Said: false, shakes: 0 });
}
const tree1Done = (x = game?.xtree) => !!x && x.words >= TREE_BALLS && x.gar >= GARLANDS;
let xMsgs = [], xGame = null, xP2Said = false, xSaidAt = 0, xBusyUntil = 0, xWait = 0, xDwell = { tree: 0, gift: 0 }, xCool = { tree: 0, gift: 0 };
function queueXMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) xMsgs = xMsgs.filter((m) => m.key !== key); xMsgs.push({ text, say, sfx, show, key }); }
function sayX(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); xSaidAt = performance.now(); }
const treeBusy = () => mineBusy(true) || performance.now() < xBusyUntil || !!treeW()?.climbing;
function sfxOoh() { [262, 330, 392, 494, 523].forEach((f, i) => { playTone(f, 1.7, 'sine', 0.045, i * 0.05, f * 0.93); playTone(f * 2, 1.4, 'triangle', 0.012, i * 0.05 + 0.1, f * 1.9); }); }
function sfxRopeSnap() { playNoise({ type: 'highpass', freq: 2600, q: 0.8, volume: 0.22, duration: 0.12 }); playTone(180, 0.5, 'sine', 0.12, 0.08, 620); }
function sfxSlide() { playTone(1200, 0.9, 'sine', 0.06, 0, 300); }
function sfxFirework(d = 0) { playTone(300, 0.5, 'sine', 0.05, d, 1400); playNoise({ type: 'lowpass', freq: 1400, q: 0.6, volume: 0.22, duration: 0.45, delay: d + 0.5 }); }
const treeNear = () => { const p = scene3D?.player.position, w = treeW()?.treeObj.worldPos; return !!p && !!w && Math.hypot(p.x - w.x, p.z - w.z) < 6; };
const xDog = () => (gardenDogOn() ? dogName() : null);
const treeGiftObj = (id) => treeW()?.gifts.find((g) => g.obj.gift === id)?.obj ?? null;
function pointNextTree() {
  const x = game?.xtree, W = treeW();
  if (!W) return;
  let show = null;
  if (!x?.woke || !tree1Done(x)) show = 'xtree';
  else if (treePartTwo() && x.ladder && !x.lit) show = 'xtree';
  else if (x.lit && x.gifts.length < TREE_GIFTS.length) show = treeGiftObj(TREE_GIFTS.find((g) => !x.gifts.includes(g)))?.worldPos.clone() ?? 'xgift';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
// A new game (or the first tick): the tree as saved.
function treeSync() {
  const W = treeW();
  if (!W || xGame === game) return;
  xGame = game; xMsgs = []; xP2Said = false; xBusyUntil = 0; xWait = 0;
  W.stopClimb();
  const x = game?.xtree;
  if (x?.woke) W.unfold(true); else { W.rope.visible = true; W.open = 0.34; W.spring = null; W.body.scale.set(0.34, 1, 0.34); }
  W.setBalls(x?.balls ?? []);
  W.setGarlands(x?.gar ?? 0);
  W.showLadder(!!x?.ladder && !x.star);
  W.setStar(x?.star ? 'top' : x?.ladder ? 'base' : 'none');
  W.setLights(!!x?.lit);
  if (!x?.lit) W.lights.visible = !!x?.ladder;
  TREE_GIFTS.forEach((g, i) => W.showGift(i, !!x?.lit && !x.gifts.includes(g)));
  applyTreeLook();
}
function applyTreeLook() {
  const W = treeW(), x = xtx();
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  lab(W.treeObj, x.tree);
  for (const g of W.gifts) { lab(g.obj, x.gift); if (!g.obj.active && g.obj.labelEl) g.obj.labelEl.style.display = 'none'; }
  // The bauble on the dog's head (or Fer's): put back if the mesh was rebuilt.
  const st = game?.xtree, want = st?.bounce === 'dog' && gardenDogOn() ? scene3D.pet?.mesh?.userData.parts?.head : st?.bounce === 'fer' || (st?.bounce === 'dog' && !gardenDogOn()) ? scene3D.golem?.mesh : null;
  if (!want && W.headBall) W.setHeadBall(null);
  if (want && W.headBall?.parent !== want) W.setHeadBall(want, want === scene3D.golem?.mesh ? 3.12 : (mailW()?.dogHat ? 0.62 : 0.3));
}
function treeTouch() {
  treeSync();
  const st = treeState(), x = xtx(), W = treeW();
  if (treeBusy() || W.riding) return;
  if (!st.woke) {
    // The wow: clac! the rope snaps, boïng! the branches spring open, the snow flies off.
    partState('J23');
    st.woke = true;
    W.unfold();
    sfxRopeSnap(); setTimeout(sfxBoing, 200); setTimeout(sfxSnowPouf, 450);
    sayX(`🎄 ${x.wow}`, 6500);
    playSinceWord = 0;
    xBusyUntil = performance.now() + 3000;
    saveGame();
    setTimeout(() => { sfxVictory(); launchConfetti(); }, 800);
    setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && !treeCalendar()) openTreeWord(); }, 4000);
    return;
  }
  // Cocotte is perched right at the top of the tree (today's spot).
  const hen = scene3D.cocotte;
  if (hen?.row?.day === 23 && hen.obj.active && !henFound()) { cocotteInteract(); sayX(`🐔 ${x.cocotte}`, 5000); return; }
  if (treeCalendar()) return;
  if (!tree1Done(st)) { openTreeWord(); return; }
  if (!treePartTwo() || !st.ladder) { shakeTree(); if (!treePartTwo()) setTimeout(() => { if (game) sayX(`⭐ ${x.soon1}`, 4500); }, 2600); return; }
  if (!st.star) { startClimb(); return; }
  if (!st.lit) { openLightWord(); return; }
  const left = TREE_GIFTS.filter((g) => !st.gifts.includes(g)).length;
  if (left) { sayX(`🎁 ${x.giftsMore(left)}`); pointNextTree(); return; }
  shakeTree();
}
// The golden baubles won in the Advent calendar (J12) go up onto the tree (no word needed: they were won already).
function treeCalendar() {
  const st = treeState(), W = treeW(), n = (game?.winter?.baubles ?? 0) - st.cal;
  if (n <= 0) return false;
  st.cal += n;
  for (let i = 0; i < n; i++) st.balls.push(0xf6c43a);
  saveGame();
  W.addBalls(n, 0xf6c43a, scene3D.player.position.clone().setY(scene3D.player.position.y + 1.4));
  sfxStarUp();
  sayX(`🌟 ${xtx().calendar(n)}`, 5000);
  xBusyUntil = performance.now() + 2600;
  setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && !tree1Done(st)) openTreeWord(); }, 3400);
  return true;
}
// Session 1: a word for three baubles (five times), then a word for each garland.
function openTreeWord() {
  const st = treeState(), x = xtx();
  if (tree1Done(st) || spellContext) return;
  if (st.words < TREE_BALLS) {
    spellContext = { type: 'xball', word: (st.words === 1 ? phraseIfDue() : null) ?? pickWord(levelAt(0)), tries: 0, lead: x.ballLead };
    openSpellModal(x.ballTitle, x.ballInstr, '🎄');
  } else {
    spellContext = { type: 'xgar', word: pickWord(levelAt(0)), tries: 0, lead: x.garLead };
    openSpellModal(x.garTitle, x.garInstr, '✨');
  }
}
// Shaking the tree: its snow falls on the hero's head (and now and then a surprise).
function shakeTree() {
  const st = treeState(), x = xtx(), W = treeW();
  W.shake(); W.snowOnHead();
  sfxSnowPouf(); setTimeout(sfxBrrr, 500);
  st.shakes++;
  const surprise = st.shakes % 3 === 0;
  if (surprise) { progress.stars += 2; game.starsEarned += 2; updateGameUI(); setTimeout(() => { sfxStar(); scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.4), '#ffe36a', 18); }, 600); }
  saveGame();
  sayX(`❄️ ${surprise ? x.shakeSurprise : x.shake}`, 4000);
  xBusyUntil = performance.now() + 1500;
}
// Session 2: the ladder of words. The hero climbs on (at the rung reached), a word per rung, then the star word.
function startClimb() {
  const st = treeState(), W = treeW();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const p = W.ladderPoint(0);
  scene3D.teleport(p.x, p.z, LADDER_A + Math.PI);
  W.startClimb(st.rungs);
  openRungWord();
}
function openRungWord() {
  const st = treeState(), x = xtx(), W = treeW();
  if (!W.riding || spellContext || st.star) return;
  xWait = 0;
  if (st.rungs >= TREE_RUNGS) {
    spellContext = { type: 'xstar', word: fixedWord(STAR_WORD[lang] ?? STAR_WORD.fr, '⭐'), tries: 0, lead: x.starLead };
    openSpellModal(x.starTitle, x.starInstr, '⭐');
    return;
  }
  spellContext = { type: 'xrung', word: pickWord(levelAt(0)), tries: 0, lead: x.rungLead };
  openSpellModal(x.rungTitle(st.rungs + 1, TREE_RUNGS), x.rungInstr, '🪜');
}
function openLightWord() {
  const x = xtx();
  spellContext = { type: 'xlight', word: fixedWord(LIGHT_WORD[lang] ?? LIGHT_WORD.fr, '💡'), tries: 0, lead: x.lightLead };
  openSpellModal(x.lightTitle, x.lightInstr, '💡');
}
function treeGiftTouch(id) {
  treeSync();
  const st = treeState(), x = xtx();
  if (treeBusy() || st.gifts.includes(id)) return;
  spellContext = { type: 'xgift', gift: id, word: pickWord(levelAt(0)), tries: 0, lead: x.giftLead };
  openSpellModal(x.giftTitle, x.giftInstr, '🎁');
}
function treeSpelled(ctx) {
  const x = xtx(), st = treeState(), W = treeW();
  const hands = () => scene3D.player.position.clone().setY(scene3D.player.position.y + 1.3);
  if (ctx.type === 'xball') {
    const k = st.words % TREE_BALL_COLORS.length, c = TREE_BALL_COLORS[k];
    st.words++;
    for (let i = 0; i < 3; i++) st.balls.push(c);
    saveGame();
    const text = x.balls[k];
    return { text: `🔴 ${text}`, say: text, emoji: '🔴', after: () => {
      playSinceWord = 0;
      W.addBalls(3, c, hands());
      xBusyUntil = performance.now() + 1500;
      if (st.words === 3 && !st.snowGag) {
        // The gag: the tree shivers… and all its snow falls on the hero's head.
        st.snowGag = true; saveGame();
        xBusyUntil = performance.now() + 4200;
        setTimeout(() => { if (!game) return; W.shake(); W.snowOnHead(5); sfxSnowPouf(); setTimeout(sfxBrrr, 600); sayX(`☃️ ${x.snowGag}`, 6000); }, 1300);
      }
      if (st.words === TREE_BALLS && !st.bounce) {
        // The last bauble bounces… onto the dog's head (or Fer's).
        const dog = xDog();
        st.bounce = dog ? 'dog' : 'fer'; saveGame();
        xBusyUntil = performance.now() + 5000;
        setTimeout(() => {
          if (!game) return;
          sfxBoing(); setTimeout(sfxBonk, 350);
          applyTreeLook();
          const who = dog ?? (lang === 'en' ? 'Iron' : 'Fer');
          sayX(`🔴 ${x.bounce(who)}`, 5500);
          if (dog) { scene3D.pet.trick?.(); setTimeout(() => queueXMsg(`🐶 ${x.bounceDog(dog)}`), 300); }
          else { scene3D.golem?.wave(); sfxRobot(); setTimeout(() => queueXMsg(`🤖 ${x.bounceFer}`), 300); }
          queueXMsg(`✨ ${x.garGo}`, undefined, 'pop', 'xtree', 'gargo');
        }, 1200);
      }
      setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && !treeBusy() && st.words < TREE_BALLS && treeNear()) openTreeWord(); }, st.words === 3 ? 6500 : 2000);
    } };
  }
  if (ctx.type === 'xgar') {
    const k = st.gar;
    st.gar = Math.min(GARLANDS, st.gar + 1);
    saveGame();
    const text = x.gar[k] ?? x.gar[0];
    return { text: `✨ ${text}`, say: text, emoji: '✨', after: () => {
      playSinceWord = 0;
      W.setGarlands(st.gar, true); sfxWhoosh(); setTimeout(sfxStarUp, 600);
      xBusyUntil = performance.now() + 1800;
      if (tree1Done(st)) treeDone1();
      else setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && !tree1Done(st) && treeNear()) openTreeWord(); }, 2400);
    } };
  }
  if (ctx.type === 'xrung') {
    st.rungs = Math.min(TREE_RUNGS, st.rungs + 1);
    saveGame();
    const text = x.rung[st.rungs - 1] ?? x.rung[0];
    return { text: `🪜 ${text}`, say: text, emoji: '🪜', after: () => {
      playSinceWord = 0;
      W.climbTo(st.rungs);
      sfxToc(); setTimeout(sfxToc, 350);
    } };
  }
  if (ctx.type === 'xstar') {
    st.star = true;
    progress.stars += 3; game.starsEarned += 3;
    saveGame(); updateGameUI();
    return { text: `⭐ ${x.starOn}`, say: x.starOn, emoji: '⭐', after: () => {
      playSinceWord = 0;
      W.setStar('fly', hands());
      sfxStarUp();
      xBusyUntil = performance.now() + 6000;
    } };
  }
  if (ctx.type === 'xlight') {
    st.lit = true;
    progress.stars += 5; game.starsEarned += 5;
    saveGame(); updateGameUI();
    return { text: `💡 ${x.lit}`, say: x.lit, emoji: '💡', after: () => {
      playSinceWord = 0;
      W.setLights(true, true); sfxClic(); setTimeout(sfxDing, 300);
      xBusyUntil = performance.now() + 7000;
    } };
  }
  if (ctx.type === 'xgift') {
    const id = ctx.gift;
    if (!st.gifts.includes(id)) st.gifts.push(id);
    if (id === 'stars') { progress.stars += 10; game.starsEarned += 10; }
    saveGame(); updateGameUI();
    const text = x.gifts[id];
    return { text: `🎁 ${text}`, say: text, emoji: id === 'sweater' ? '🧥' : id === 'stars' ? '⭐' : '❄️', after: () => {
      playSinceWord = 0;
      const i = TREE_GIFTS.indexOf(id), g = W.gifts[i];
      W.showGift(i, false);
      for (const c of ['#ffd84a', '#ffffff', '#ff6ab4']) scene3D.particleBurst(g.m.position.clone().setY(g.m.position.y + 0.6), c, 16);
      sfxPop();
      if (id === 'sweater' && !st.suit) { st.suit = true; unlockCostume('xmas'); costumeState().current = 'xmas'; applyCostume(); saveProgress(); saveGame(); sfxVictory(); launchConfetti(); }
      if (id === 'stars') { sfxCoins?.(); for (let k = 0; k < 5; k++) setTimeout(() => { sfxStar(); scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.5), '#ffe36a', 14); }, k * 160); }
      if (id === 'jack') { sfxJackBoing(); setTimeout(() => { W.snowOnHead(4); sfxSnowPouf(); }, 500); }
      const left = TREE_GIFTS.filter((g2) => !st.gifts.includes(g2)).length;
      if (left) queueXMsg(`🎁 ${x.giftsMore(left)}`, undefined, null, treeGiftObj(TREE_GIFTS.find((g2) => !st.gifts.includes(g2)))?.worldPos.clone() ?? null, 'more');
      else if (!st.done2Said) { st.done2Said = true; saveGame(); queueXMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2'); }
    } };
  }
  return { text: '', say: '' };
}
function treeDone1() {
  const st = treeState(), x = xtx();
  progress.stars += 5; game.starsEarned += 5;
  updateGameUI();
  if (!st.done1Said) { st.done1Said = true; saveGame(); setTimeout(() => { if (game) { sfxVictory(); launchConfetti(); } }, 1800); queueXMsg(`🏆 ${x.done1}`, undefined, null, null, 'done1'); }
  if (treePartTwo()) onTreePartTwo(true);
}
function onTreePartTwo(force = false) {
  const st = game?.xtree, W = treeW();
  if (!tree1Done(st) || xP2Said || !W) return;
  xP2Said = true;
  if (st.ladder && !force) return;
  if (!st.ladder) {
    // Clac! The ladder falls into place against the tree; the golden star waits at its foot.
    st.ladder = true; saveGame();
    setTimeout(() => { if (!game) return; W.showLadder(true, true); W.setStar('base'); W.lights.visible = true; }, 1500);
  }
}
function tickTree(dt) {
  const W = treeW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J23');
  treeSync();
  const st = treeState(), x = xtx();
  if (treePartTwo()) onTreePartTwo();
  applyTreeLook();
  // On the ladder, a word left without an answer comes back.
  if (W.riding && !W.climbing && !st.star && !treeBusy() && !spellContext && $('#spell-modal').hidden) {
    xWait += dt;
    if (xWait > 6) openRungWord();
  } else xWait = 0;
  // Rien de muet: the tree and the presents say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !treeBusy() && !spellContext && !W.riding;
  const dwell = (key, pos, r, line) => {
    xCool[key] -= dt;
    xDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? xDwell[key] + dt : 0;
    if (xDwell[key] > 0.8 && xCool[key] <= 0) { xCool[key] = 30; xDwell[key] = 0; if (line) sayX(line, 5000); }
  };
  const treeLine = !st.woke ? `🎄 ${x.treeSay}` : tree1Done(st) && !treePartTwo() ? `⭐ ${x.soon1}` : st.ladder && !st.star ? `🪜 ${x.ladderSay}` : st.star && !st.lit ? `💡 ${x.lightGo}` : !tree1Done(st) ? `🎄 ${x.next}` : st.lit ? `🎄 ${x.litSay}` : null;
  dwell('tree', W.treeObj.worldPos, 2.4, treeLine);
  const g = W.gifts.find((o) => o.obj.active && Math.hypot(p.x - o.obj.worldPos.x, p.z - o.obj.worldPos.z) < 1.4);
  dwell('gift', g?.obj.worldPos ?? null, 1.4, `🎁 ${x.giftSay}`);
  if (xMsgs.length && !mineBusy() && !spellContext && !world && !W.riding && performance.now() > xBusyUntil && performance.now() - Math.max(defiMsgAt, xSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = xMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    xSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
function setupTree() {
  const W = treeW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onBall = (i) => { if (i % 3 === 0) sfxDing(); };
  W.onLadder = () => { sfxClunk(); scene3D.particleBurst({ x: TREE_LADDER.x, y: 0.4, z: TREE_LADDER.z }, '#ffffff', 16); queueXMsg(`🪜 ${xtx().partTwo}`, undefined, 'pop', 'xtree', 'p2'); };
  // A rung reached: the next word (or the star word, at the top).
  W.onClimbed = (rung) => {
    const st = game?.xtree;
    if (!st || !W.riding) return;
    if (st.star) {
      // Down in the snow: pouf!
      W.stopClimb(); W.showLadder(false);
      const q = scene3D.player.position;
      const out = W.ladderPoint(0);
      scene3D.teleport(out.x + Math.sin(LADDER_A) * 0.9, out.z + Math.cos(LADDER_A) * 0.9, LADDER_A);
      W.snowOnHead(3.5); sfxSnowPouf(); scene3D.screenShake?.(0.12);
      for (const c of ['#ffffff', '#dfeeff']) scene3D.particleBurst(q.clone().setY(0.4), c, 26);
      scene3D.pet?.catchUp?.();
      queueXMsg(`💡 ${xtx().lightGo}`, undefined, 'pop', 'xtree', 'lightgo');
      xBusyUntil = performance.now() + 1500;
      return;
    }
    if (rung > 0) { sfxStar(); scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 0.3), '#ffe36a', 8); }
    setTimeout(openRungWord, 500);
  };
  // The star is on the top: ding! then the slide down the ladder.
  W.onStar = () => {
    sfxDing(); setTimeout(sfxVictory, 250); launchConfetti();
    for (let i = 0; i < 4; i++) setTimeout(() => scene3D.particleBurst(W.starTop.clone(), i % 2 ? '#fff4c0' : '#ffd34a', 22), i * 180);
    setTimeout(() => { if (!game || !W.riding) return; sayX(`🛝 ${xtx().slide}`, 5000); sfxSlide(); W.climbTo(0, 1.1); }, 1600);
  };
  // All the lights are on: the whole village goes "Ooooh!", fireworks, and three presents appear.
  W.onLit = () => {
    const x = xtx(), st = game?.xtree;
    sfxOoh(); setTimeout(sfxOoh, 900);
    sayX(`🌟 ${x.ooh}`, 6500);
    for (const id of ['barkeep', 'mage', 'smith', 'merchant', 'fisher']) { const n = npcObj(id)?.npc; if (n) scene3D.questBoard?.dance(n, 3); }
    scene3D.golem?.wave();
    if (scene3D.pet?.tamed) { scene3D.pet.joy?.(); setTimeout(sfxBark, 700); }
    const top = W.starTop.clone();
    for (let i = 0; i < 6; i++) setTimeout(() => { if (!game) return; sfxFirework(); const at = top.clone(); at.x += (Math.random() - 0.5) * 7; at.y += 2 + Math.random() * 3; at.z += (Math.random() - 0.5) * 7; for (const c of [['#ff5a5a', '#ffe14a'], ['#5aa0ff', '#ffffff'], ['#7aff8a', '#ff7ad8']][i % 3]) scene3D.particleBurst(at, c, 26); }, 600 + i * 450);
    setTimeout(() => { if (game) launchConfetti(); }, 1200);
    setTimeout(() => {
      if (!game || !st) return;
      TREE_GIFTS.forEach((g, i) => { if (!st.gifts.includes(g)) setTimeout(() => { W.showGift(i, true, true); sfxPop(); }, i * 350); });
      queueXMsg(`🎁 ${x.giftsGo}`, undefined, null, treeGiftObj(TREE_GIFTS.find((g) => !st.gifts.includes(g)))?.worldPos.clone() ?? null, 'gifts');
    }, 3600);
  };
}
// The journal: the two parts, the baubles and garlands, the ladder, the star, the lights, the presents.
function treeLines() {
  const st = game?.xtree, x = xtx(), dx = dtx();
  if (!game || !treeW()) return [];
  if (!st?.woke) return [`🎄 ${x.name} : ${x.notYet}`];
  const two = treePartTwo();
  const p1 = tree1Done(st) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.lit && st.gifts.length >= TREE_GIFTS.length ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🎄 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.balls.length, st.gar, GARLANDS)];
  if (two && tree1Done(st)) { l.push(x.lines2(st.rungs, TREE_RUNGS, st.star, st.lit)); if (st.lit) l.push(x.lines3(st.gifts.length, TREE_GIFTS.length)); }
  if (st.bounce) l.push(x.ballOn(st.bounce === 'dog' && gardenDogOn() ? dogName() : (lang === 'en' ? 'Iron' : 'Fer')));
  return l;
}
function treeSpeech() {
  const l = treeLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== PRANK DAY AND THE GREAT RALLY (J24) ===== */
// Alaric's prank box on the square. The wow: Alaric pops out on a spring in a zombie mask ("Grrraaah!"), laughs,
// and ten Cocottes shoot out over the village: nine are cardboard (a word each, and each one plays its trick),
// one is the real one (today's hiding spot). For 24 hours: the sheep wear glasses, Fer dances, the zombies have
// clown noses. Session 2: the great rally: the arch over the box, "3, 2, 1, go!", eight flags (a word and a stamp
// each, one hops away the first time), a last word at the finish, the diploma and the gold medal.
const frx = () => FARCEX[lang] ?? FARCEX.fr;
const farceW = () => scene3D?.farce ?? null;
const farcePartTwo = () => releasePart(24) === 2;
function farceState() {
  return (game.farce ??= { woke: false, at: 0, fakes: [], done1Said: false, rally: false, stamps: [], hopped: false, diploma: false, done2Said: false });
}
const farce1Done = (st = game?.farce) => !!st && st.fakes.length >= FARCE_FAKES.length;
const prankOn = (st = game?.farce) => !!st?.woke && Date.now() - st.at < (window.__se?.prankMs ?? PRANK_HOURS * 3600 * 1000);
let frPointT = 0, frMsgs = [], frGame = null, frP2Said = false, frSaidAt = 0, frBusyUntil = 0, frDwell = {}, frCool = {}, frPrank = null;
function queueFrMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) frMsgs = frMsgs.filter((m) => m.key !== key); frMsgs.push({ text, say, sfx, show, key }); }
function sayFr(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); frSaidAt = performance.now(); }
const farceBusy = () => mineBusy(true) || performance.now() < frBusyUntil;
function sfxLaugh() { [700, 600, 700, 600, 700, 560].forEach((f, i) => playTone(f, 0.11, 'triangle', 0.06, i * 0.13, f * 0.85)); }
function sfxGrr() { playTone(110, 0.9, 'sawtooth', 0.06, 0, 80); playNoise({ type: 'lowpass', freq: 300, q: 1, volume: 0.16, duration: 0.8 }); }
function sfxFart() { playTone(95, 0.55, 'sawtooth', 0.09, 0, 62); playTone(120, 0.3, 'square', 0.03, 0.1, 70); playNoise({ type: 'lowpass', freq: 260, q: 2, volume: 0.22, duration: 0.5 }); }
function sfxQuack() { playTone(560, 0.13, 'sawtooth', 0.06, 0, 400); playTone(560, 0.15, 'sawtooth', 0.06, 0.2, 380); }
function sfxStamp() { playNoise({ type: 'lowpass', freq: 500, q: 1, volume: 0.3, duration: 0.08 }); playTone(150, 0.12, 'square', 0.07, 0.02); }
const frFakeAt = (si) => farceW()?.fakes.find((f) => f.si === si)?.obj ?? null;
const nearest = (list) => { const p = scene3D?.player.position; return p ? list.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] ?? null : null; };
function nextFakePos() {
  const W = farceW(), st = game?.farce;
  if (!W || !st) return null;
  const left = W.fakes.filter((f) => !st.fakes.includes(f.si) && f.state === 'up').map((f) => f.obj.worldPos);
  return nearest(left)?.clone() ?? null;
}
function nextFlagPos() {
  const W = farceW(), st = game?.farce;
  if (!W || !st) return null;
  return nearest(W.flags.filter((f, i) => !st.stamps.includes(i)).map((f) => f.obj.worldPos))?.clone() ?? null;
}
function pointNextFarce() {
  const st = game?.farce, W = farceW();
  if (!W) return;
  let show = null;
  if (!st?.woke) show = 'prankbox';
  else if (!farce1Done(st)) show = nextFakePos();
  else if (!henFound() && scene3D.cocotte?.row?.day === 24 && scene3D.cocotte.obj.active && !farcePartTwo()) show = scene3D.cocotte.obj.worldPos.clone();
  else if (farcePartTwo() && !st.rally) show = 'prankbox';
  else if (st.rally && st.stamps.length < FARCE_FLAGS.length) show = nextFlagPos();
  else if (st.rally && !st.diploma) show = 'prankbox';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
// A new game (or the first tick): the box, the Cocottes and the rally as saved.
function farceSync() {
  const W = farceW();
  if (!W || frGame === game) return;
  frGame = game; frMsgs = []; frP2Said = false; frBusyUntil = 0; frPrank = null;
  const st = game?.farce;
  W.popJack(0); W.jack = 0; W.jackT = 9; W.head.visible = false; W.spring.visible = false;
  W.fakes.forEach((f, i) => { const k = st?.fakes.indexOf(f.si) ?? -1; W.setFake(i, !st?.woke ? 'none' : k >= 0 ? 'down' : 'up', FARCE_GAGS[k % FARCE_GAGS.length]); });
  W.rallyOn = !!st?.rally;
  W.showArch(!!st?.rally || (!!st?.woke && farce1Done(st) && farcePartTwo()));
  W.flags.forEach((f, i) => { f.stamped = false; f.mat.color.set(FARCE_FLAGS[i].c); f.mat.emissive?.set(0); W.moveFlag(i, i === FARCE_HOP && st?.hopped ? FARCE_HOP_TO : FARCE_FLAGS[i]); if (st?.stamps.includes(i)) W.stampFlag(i); W.showFlag(i, !!st?.rally); });
  W.diploma.visible = !!st?.diploma;
  W.setMedal(!!st?.diploma);
  applyFarceLook();
}
function applyFarceLook() {
  const W = farceW(), x = frx();
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  const st = game?.farce;
  lab(W.boxObj, st?.rally || (farce1Done(st) && farcePartTwo()) ? `🏁 ${x.start}` : `🃏 ${x.box}`);
  for (const f of W.fakes) { lab(f.obj, `🐔 ${x.fake}`); if (!f.obj.active && f.obj.labelEl) f.obj.labelEl.style.display = 'none'; }
  W.flags.forEach((f, i) => { lab(f.obj, `🚩 ${i + 1}`); if (!f.obj.active && f.obj.labelEl) f.obj.labelEl.style.display = 'none'; });
  // Prank day (24 h): on or off.
  const on = prankOn(st);
  if (frPrank !== on) { frPrank = on; W.setPranks(on); }
  if (st?.diploma && W.medal.parent !== scene3D.player) W.setMedal(true);
}
function farceTouch() {
  farceSync();
  const st = farceState(), x = frx(), W = farceW();
  if (farceBusy()) return;
  if (!st.woke) {
    // The wow: BOÏNG! Alaric pops out in a zombie mask… then laughs, and ten Cocottes fly out over the village.
    partState('J24');
    st.woke = true; st.at = Date.now();
    saveGame();
    W.popJack(1, true);
    sfxJackBoing(); setTimeout(sfxGrr, 350);
    sayFr(`🧟 ${x.zombie}`, 4000);
    playSinceWord = 0;
    frBusyUntil = performance.now() + 9000;
    setTimeout(() => {
      if (!game) return;
      W.dropMask(); sfxLaugh(); setTimeout(sfxLaugh, 800); sfxPop();
      for (const c of ['#ffd84a', '#ff6ab4', '#7ad8ff']) scene3D.particleBurst(W.headWorld(), c, 18);
      sayFr(`😂 ${x.laugh}`, 6500); launchConfetti();
    }, 2600);
    setTimeout(() => {
      if (!game) return;
      W.launchFakes(); sfxWhoosh(); W.focus(2.5, 3);
      for (let i = 0; i < 6; i++) setTimeout(() => { sfxPop(); }, i * 180);
      applyFarceLook();
      sfxVictory();
      queueFrMsg(`🐔 ${x.mission}`, undefined, null, nextFakePos(), 'mission');
      queueFrMsg(`🤡 ${x.pranks}`, undefined, null, null, 'pranks');
      W.popJack(0);
    }, 8200);
    return;
  }
  if (!farce1Done(st)) { sayFr(`🐔 ${x.more(FARCE_FAKES.length - st.fakes.length)}`, 4500); pointNextFarce(); return; }
  if (!farcePartTwo()) { sayFr(`🏁 ${x.soon1}`, 4500); W.popJack(1, false); sfxBoing(); setTimeout(sfxLaugh, 300); setTimeout(() => W.popJack(0), 2500); return; }
  if (!st.rally) { startRally(); return; }
  if (st.stamps.length < FARCE_FLAGS.length) { sayFr(`🚩 ${x.flagsMore(FARCE_FLAGS.length - st.stamps.length)}`, 4500); pointNextFarce(); return; }
  if (!st.diploma) { openFinalWord(); return; }
  W.popJack(1, false); sfxBoing(); setTimeout(sfxLaugh, 300); setTimeout(() => W.popJack(0), 2500);
  sayFr(`🏆 ${x.champSay}`, 4500);
}
function fakeTouch(si) {
  farceSync();
  const st = farceState(), x = frx();
  if (farceBusy() || st.fakes.includes(si) || spellContext) return;
  spellContext = { type: 'frfake', si, word: (st.fakes.length === 2 ? phraseIfDue() : null) ?? pickWord(levelAt(0)), tries: 0, lead: x.fakeLead };
  openSpellModal(x.fakeTitle, x.fakeInstr, '🐔');
}
// Session 2: "3, 2, 1, go!" and the eight flags pop up.
function startRally() {
  const st = farceState(), x = frx(), W = farceW();
  st.rally = true; saveGame();
  W.rallyOn = true;
  W.showArch(true);
  W.popJack(1, false); sfxBoing();
  sayFr(`🏁 ${x.go}`, 8000);
  frBusyUntil = performance.now() + 5000;
  [0, 1, 2].forEach((k) => setTimeout(() => playTone(660, 0.18, 'square', 0.05), 2600 + k * 600)); // (beeps with the voice's "3, 2, 1")
  setTimeout(() => { if (!game) return; sfxHorn(); launchConfetti(); W.popJack(0); FARCE_FLAGS.forEach((f, i) => setTimeout(() => { W.showFlag(i, true, true); sfxPop(); }, i * 220)); setTimeout(() => { if (game) { pointNextFarce(); rallyHud(); } }, 2000); }, 4600);
  rallyHud();
}
function flagTouch(i) {
  farceSync();
  const st = farceState(), x = frx(), W = farceW();
  if (farceBusy() || !st.rally || st.stamps.includes(i) || spellContext || W.flags[i].hop) return;
  if (i === FARCE_HOP && !st.hopped) {
    // The gag: this flag plays a trick and hops away (hop, hop, hop!).
    st.hopped = true; saveGame();
    W.moveFlag(i, FARCE_HOP_TO, true);
    sfxBoing(); setTimeout(sfxBoing, 530); setTimeout(sfxBoing, 1060); setTimeout(sfxLaugh, 1500);
    sayFr(`🚩 ${x.hop}`, 5500);
    frBusyUntil = performance.now() + 1800;
    newsTarget = { show: W.flags[i].obj.worldPos.clone(), until: performance.now() + 4 * 60 * 1000 }; updateMapPins();
    return;
  }
  spellContext = { type: 'frflag', flag: i, word: (st.stamps.length === 2 ? phraseIfDue() : null) ?? pickWord(levelAt(0)), tries: 0, lead: x.flagLead };
  openSpellModal(x.flagTitle(st.stamps.length + 1, FARCE_FLAGS.length), x.flagInstr, '🚩');
}
function openFinalWord() {
  const x = frx();
  if (spellContext) return;
  spellContext = { type: 'frfinal', word: pickWord(levelAt(0)), tries: 0, lead: x.finalLead };
  openSpellModal(x.finalTitle, x.finalInstr, '🏁');
}
function farceSpelled(ctx) {
  const x = frx(), st = farceState(), W = farceW();
  if (ctx.type === 'frfake') {
    const si = ctx.si, k = st.fakes.length, gag = FARCE_GAGS[k % FARCE_GAGS.length];
    if (!st.fakes.includes(si)) st.fakes.push(si);
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const text = x.gags[gag];
    return { text: `🐔 ${text}`, say: text, emoji: '🐔', after: () => {
      playSinceWord = 0;
      const i = W.fakeIndex(si), f = W.fakes[i];
      W.knock(i, gag);
      const at = f.pos.clone().setY(f.pos.y + 0.8);
      if (gag === 'flat') { sfxPouet(); setTimeout(sfxSnowPouf, 400); }
      if (gag === 'spring') { sfxJackBoing(); setTimeout(sfxSnowPouf, 1300); }
      if (gag === 'fart') { sfxFart(); for (let j = 0; j < 3; j++) setTimeout(() => scene3D.particleBurst(f.pos.clone().setY(f.pos.y + 0.2), j % 2 ? '#b8e07a' : '#e0f0b0', 14), j * 150); }
      if (gag === 'quack') { sfxQuack(); setTimeout(sfxQuack, 500); }
      if (gag === 'sneeze') { sfxSneeze(); setTimeout(() => scene3D.particleBurst(at, '#ffffff', 20), 300); }
      setTimeout(() => scene3D.particleBurst(at, '#c8a070', 12), 500);
      frBusyUntil = performance.now() + 1600;
      const left = FARCE_FAKES.length - st.fakes.length;
      if (left) queueFrMsg(`🐔 ${x.more(left)}`, undefined, null, nextFakePos(), 'more');
      else farceDone1();
    } };
  }
  if (ctx.type === 'frflag') {
    const i = ctx.flag;
    if (!st.stamps.includes(i)) st.stamps.push(i);
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const text = x.stamp(x.places[FARCE_FLAGS[i].id], st.stamps.length, FARCE_FLAGS.length);
    return { text: `🚩 ${text}`, say: text, emoji: '🚩', after: () => {
      playSinceWord = 0;
      W.stampFlag(i, true); sfxStamp(); setTimeout(sfxStar, 250);
      const f = W.flags[i];
      for (const c of ['#ffd84a', '#ffffff']) scene3D.particleBurst(f.g.position.clone().setY(f.g.position.y + 1.6), c, 16);
      rallyHud();
      frBusyUntil = performance.now() + 1200;
      const left = FARCE_FLAGS.length - st.stamps.length;
      if (left) queueFrMsg(`🚩 ${x.flagsMore(left)}`, undefined, null, nextFlagPos(), 'more');
      else { setTimeout(() => { if (game) { sfxVictory(); launchConfetti(); } }, 600); queueFrMsg(`🏁 ${x.allFlags}`, undefined, null, 'prankbox', 'all'); }
    } };
  }
  if (ctx.type === 'frfinal') {
    st.diploma = true;
    progress.stars += 10; game.starsEarned += 10;
    saveGame(); updateGameUI();
    return { text: `🏁 ${x.finished}`, say: x.finished, emoji: '🏁', after: () => {
      playSinceWord = 0;
      rallyHud();
      W.focus(5, 2.4);
      W.popJack(1, false); sfxHorn(); setTimeout(sfxVictory, 300); launchConfetti();
      const top = W.root.position.clone().setY(W.root.position.y + 3);
      for (let i = 0; i < 6; i++) setTimeout(() => { if (!game) return; sfxFirework(); const at = top.clone(); at.x += (Math.random() - 0.5) * 6; at.y += 1.5 + Math.random() * 3; at.z += (Math.random() - 0.5) * 6; for (const c of [['#ff5a5a', '#ffe14a'], ['#5aa0ff', '#ffffff'], ['#7aff8a', '#ff7ad8']][i % 3]) scene3D.particleBurst(at, c, 26); }, 400 + i * 420);
      frBusyUntil = performance.now() + 3500;
      setTimeout(() => {
        if (!game) return;
        W.diploma.visible = true; W.setMedal(true); sfxDing();
        W.popJack(0);
        showDiploma();
        if (!st.done2Said) { st.done2Said = true; saveGame(); queueFrMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2'); }
      }, 3000);
    } };
  }
  return { text: '', say: '' };
}
function farceDone1() {
  const st = farceState(), x = frx();
  progress.stars += 5; game.starsEarned += 5;
  updateGameUI();
  if (!henFound() && scene3D.cocotte?.row?.day === 24 && scene3D.cocotte.obj.active) queueFrMsg(`🐔 ${x.realLeft}`, undefined, null, scene3D.cocotte.obj.worldPos.clone(), 'real');
  if (!st.done1Said) { st.done1Said = true; saveGame(); setTimeout(() => { if (game) { sfxVictory(); launchConfetti(); } }, 1800); queueFrMsg(`🏆 ${x.done1}`, undefined, null, null, 'done1'); }
  if (farcePartTwo()) onFarcePartTwo(true);
}
function onFarcePartTwo(force = false) {
  const st = game?.farce, W = farceW();
  if (!farce1Done(st) || frP2Said || !W) return;
  frP2Said = true;
  if (st.rally && !force) return;
  if (!st.rally && !W.arch.visible) {
    // Ta-da: the rally's arch goes up over the prank box.
    setTimeout(() => { if (!game) return; W.showArch(true, true); sfxClunk(); setTimeout(sfxPop, 300); applyFarceLook(); queueFrMsg(`🏁 ${frx().partTwo}`, undefined, 'pop', 'prankbox', 'p2'); }, 1500);
  }
}
// The rally card: the stamps so far.
function rallyHud() {
  const st = game?.farce, on = !!st?.rally && !st.diploma && document.body.dataset.screen === 'game' && !scene3D?.worlds?.current;
  let box = $('#rally-hud');
  if (!box && on) { box = el('div', 'dragon-hud rally-hud'); box.id = 'rally-hud'; $('#screen-game').append(box); }
  if (!box) return;
  box.hidden = !on;
  if (on) box.textContent = `🚩 ${FARCE_FLAGS.map((f, i) => (st.stamps.includes(i) ? '✅' : '⬜')).join('')}`;
}
// The diploma: a card with the child's name and the eight stamps, written and read.
function showDiploma() {
  const x = frx(), who = childName();
  $('#diploma-card')?.remove();
  const card = el('div', 'diploma-card');
  card.id = 'diploma-card';
  const ok = el('button', 'btn btn-primary', x.diplomaOk);
  ok.addEventListener('click', () => card.remove());
  card.append(el('div', 'diploma-medal', '🥇'), el('h2', '', x.diplomaTitle), el('p', '', x.diplomaText(who)), el('p', 'diploma-stamps', FARCE_FLAGS.map(() => '🚩').join(' ')), el('p', 'diploma-date', new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR')), ok);
  $('#screen-game').append(card);
  sayFr(`📜 ${x.diploma(who)}`, 6000);
  setTimeout(() => card.remove(), 20000);
}
function tickFarce(dt) {
  const W = farceW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J24');
  farceSync();
  const st = farceState(), x = frx();
  if (farcePartTwo()) onFarcePartTwo();
  applyFarceLook();
  rallyHud();
  // During the rally, the golden arrow always shows the way (the next flag, or the start and the finish).
  frPointT -= dt;
  if (frPointT <= 0 && !newsTarget && farcePartTwo() && farce1Done(st) && !st.diploma && !spellContext && !scene3D.worlds?.current) { frPointT = 8; pointNextFarce(); }
  // Rien de muet: the box, the cardboard Cocottes and the flags say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !farceBusy() && !spellContext && $('#news-modal').hidden;
  const dwell = (key, pos, r, line, cool = 30) => {
    frCool[key] = (frCool[key] ?? 0) - dt;
    frDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? (frDwell[key] ?? 0) + dt : 0;
    if (frDwell[key] > 0.8 && frCool[key] <= 0) { frCool[key] = cool; frDwell[key] = 0; if (line) sayFr(line, 5000); }
  };
  const left1 = FARCE_FAKES.length - st.fakes.length, left2 = FARCE_FLAGS.length - st.stamps.length;
  const boxLine = !st.woke ? `🃏 ${x.boxSay}` : !farce1Done(st) ? `🐔 ${x.more(left1)}` : !farcePartTwo() ? `🏁 ${x.soon1}` : !st.rally ? `🏁 ${x.rallySay}` : left2 ? `🚩 ${x.flagsMore(left2)}` : !st.diploma ? `🏁 ${x.allFlags}` : `🏆 ${x.champSay}`;
  dwell('box', W.boxObj.worldPos, 2.4, boxLine);
  const fk = W.fakes.find((f) => f.obj.active && Math.hypot(p.x - f.obj.worldPos.x, p.z - f.obj.worldPos.z) < 1.8);
  dwell('fake', fk?.obj.worldPos ?? null, 1.8, `🐔 ${x.fakeSay}`);
  const fg = W.flags.findIndex((f) => f.obj.active && !f.hop && Math.hypot(p.x - f.obj.worldPos.x, p.z - f.obj.worldPos.z) < 1.8);
  dwell('flag', fg >= 0 ? W.flags[fg].obj.worldPos : null, 1.8, fg >= 0 ? `🚩 ${x.flagSay(x.places[FARCE_FLAGS[fg].id])}` : null);
  // Prank day: Fer dancing, the sheep's glasses, the clown-nosed zombies (now and then).
  if (prankOn(st)) {
    dwell('fer', scene3D.golem?.mesh.position ?? null, 3.6, `🤖 ${x.ferDance}`, 90);
    const sheep = (scene3D.fauna?.list ?? []).find((a) => a.kind.startsWith('sheep') && Math.hypot(p.x - a.mesh.position.x, p.z - a.mesh.position.z) < 3.5);
    dwell('sheep', sheep?.mesh.position ?? null, 3.5, `🐑 ${x.sheepSay}`, 120);
    const zb = (scene3D.zombies?.active ?? []).find((z) => Math.hypot(p.x - z.mesh.position.x, p.z - z.mesh.position.z) < 9);
    dwell('clown', zb?.mesh.position ?? null, 9, `🤡 ${x.clownSay}`, 120);
  }
  if (frMsgs.length && !mineBusy() && !spellContext && !world && performance.now() > frBusyUntil && performance.now() - Math.max(defiMsgAt, frSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = frMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    frSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
function setupFarce() {
  const W = farceW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onFakeLand = (i) => { sfxPop(); scene3D.particleBurst(W.fakes[i].pos.clone().setY(W.fakes[i].pos.y + 0.6), '#ffd84a', 10); };
  W.onFlagHopped = () => { sfxPop(); };
}
// The journal: the two parts, the cardboard Cocottes, the rally's flags, the diploma, prank day.
function farceLines() {
  const st = game?.farce, x = frx(), dx = dtx();
  if (!game || !farceW()) return [];
  if (!st?.woke) return [`🃏 ${x.name} : ${x.notYet}`];
  const two = farcePartTwo();
  const p1 = farce1Done(st) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.diploma ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🃏 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.fakes.length, FARCE_FAKES.length)];
  if (two && farce1Done(st)) l.push(x.lines2(st.stamps.length, FARCE_FLAGS.length, st.diploma));
  if (st.diploma) l.push(x.medal);
  if (prankOn(st)) l.push(x.prankLine);
  return l;
}
function farceSpeech() {
  const l = farceLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE FIRE WORLD (J25) ===== */
// The fire portal opens onto the Fire World (lavaworld.js), a world of its own. The wow: the portal swirls purple
// ("Wouuuch!"). Session 1: the basalt raft drifts down the lava river: 3 geysers (a word: they go to sleep) and
// 5 glowing stones (a word: they hop onto the raft); the gag: a magma cube bounces on the hero's head, then on the
// dog's (who wears fireproof boots). Session 2: two more geysers, then on foot: three streams of lava turned into
// obsidian, the gate, the chest (a magma cube jumps out, then the lantern), the portal home; the glowing stone lamp
// shines in the cottage. Cocotte sunbathes by the river, in sunglasses.
const lwx = () => LWX[lang] ?? LWX.fr;
const lavaPartTwo = () => releasePart(25) === 2;
const lavaWorld = () => (scene3D?.worlds?.current?.id === 'lava' ? scene3D.worlds.current : null);
function lavaState() {
  return (game.lavaw ??= { woke: false, trips: 0, geysers: 0, stones: 0, done1: false, trips2: 0, geysers2: 0, streams: 0, gate: false, chest: false, lamp: false, done1Said: false, done2Said: false, gag: false });
}
const lava1Done = (st = game?.lavaw) => !!st?.done1;
let lvMsgs = [], lvGame = null, lvP2Said = false, lvSaidAt = 0, lvBusyUntil = 0, lavaLoading = false, lvWait = 0, lvDwell = {}, lvCool = {}, lamp3D = null;
function queueLvMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) lvMsgs = lvMsgs.filter((m) => m.key !== key); lvMsgs.push({ text, say, sfx, show, key }); }
function sayLv(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); lvSaidAt = performance.now(); }
const lavaBusy = () => mineBusy(true) || lavaLoading || performance.now() < lvBusyUntil;
function sfxWouch() { playTone(220, 1.2, 'sine', 0.08, 0, 880); playTone(330, 1.1, 'triangle', 0.05, 0.1, 1320); playNoise({ type: 'bandpass', freq: 700, q: 0.6, volume: 0.16, duration: 1.2 }); }
function sfxGlou() { [0, 0.3, 0.6].forEach((d) => playTone(260 - d * 80, 0.16, 'sine', 0.1, d, 140)); }
function sfxCreak() { playTone(140, 1.1, 'sawtooth', 0.04, 0, 90); playTone(310, 0.8, 'square', 0.02, 0.2, 260); }
// The cottage lamp (session 2's reward): in the cottage, by the door, on the right.
const LAMP_L = { x: 2.45, z: 1.3 };
function setupLava() {
  if (lamp3D || !scene3D) return;
  const house = scene3D.houses?.find((h) => h.type === 'cottage');
  if (!house) return;
  lamp3D = buildGlowLamp();
  lamp3D.position.set(LAMP_L.x, 0.12, LAMP_L.z);
  lamp3D.visible = false;
  house.group.add(lamp3D);
  house.group.updateMatrixWorld(true);
  const wp = house.group.localToWorld(lamp3D.position.clone());
  lamp3D.userData.obj = scene3D._addInteractable({ kind: 'glowlamp', worldPos: wp, iconY: 2.0, reach: 2.0, hitRadius: 0.5, active: false });
}
function lavaSync() {
  if (lvGame === game) return;
  lvGame = game; lvMsgs = []; lvP2Said = false; lavaLoading = false; lvBusyUntil = 0;
  if (lavaWorld()) scene3D.worlds.leave();
  applyLavaLook();
}
function applyLavaLook() {
  const st = game?.lavaw, on = !!st?.lamp;
  if (lamp3D) {
    lamp3D.visible = on;
    const o = lamp3D.userData.obj;
    if (o && o.active !== on) { o.active = on; if (on) scene3D.setSpotMaterial(o, 'talk', `💡 ${lang === 'en' ? 'Lamp' : 'Lampe'}`); else if (o.labelEl) o.labelEl.style.display = 'none'; }
    if (on) lamp3D.userData.glow.rotation.y += 0.02;
  }
  const P = scene3D?.portalObj, x = lwx();
  if (P) { const l = game?.portalLit ? `🌀 ${x.name}` : null; if (l && P.lavaLabel !== l) { P.lavaLabel = l; scene3D.setSpotMaterial(P, 'talk', l); } }
}
function pointNextLava() {
  const st = game?.lavaw;
  let show = null;
  if (!st?.woke || (lava1Done(st) && lavaPartTwo() && !st.lamp)) show = 'portal';
  else if (st.lamp) show = 'glowlamp';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
// The island's fire portal (lit): the purple swirl, then the Fire World.
function lavaPortalGo() {
  lavaSync();
  const st = lavaState(), x = lwx();
  if (lavaBusy() || lavaWorld() || spellContext || scene3D.worlds?.current) return;
  partState('J25');
  const plan = lavaPlan();
  if (!plan) { sfxPop(); sayLv(`🌀 ${x.soon1}`); return; }
  if (plan >= 3) partState('J26');
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  st.woke = true; saveGame();
  newsTarget = null; updateMapPins();
  // The wow: Wouuuch! The portal swirls purple, sparkles everywhere, the hero spins.
  sfxWouch();
  sayLv(`🌀 ${x.swirl}`, 4500);
  lvBusyUntil = performance.now() + 2600;
  playSinceWord = 0;
  const surf = scene3D.portalSurface, P = scene3D.portalObj?.worldPos, pl = scene3D.player;
  const t0 = scene3D.clock.elapsedTime;
  if (P) for (let i = 0; i < 6; i++) setTimeout(() => scene3D?.particleBurst(P.clone().setY(P.y + 1.2 + (i % 3) * 0.6), ['#b05aff', '#e0a0ff', '#7a3aff'][i % 3], 18), i * 220);
  scene3D.tweens ??= [];
  scene3D.tweens.push((el) => {
    const k = el - t0;
    if (surf) { surf.rotation.z = k * 9; surf.scale.setScalar(1 + Math.sin(k * 12) * 0.08); }
    pl.rotation.y += 0.25;
    if (k > 2.2) { if (surf) { surf.rotation.z = 0; surf.scale.setScalar(1); } return false; }
    return true;
  });
  launchConfetti();
  window.__se && (window.__se.lavaWowAt = performance.now());
  setTimeout(() => { if (game) enterLava(); }, 2200);
}
function enterLava() {
  const x = lwx(), st = lavaState();
  if (lavaWorld() || lavaLoading) return;
  lavaLoading = true;
  showWorldLoading(x.loading, '🌋');
  afterPaint(() => {
    if (!game || !scene3D) { lavaLoading = false; $('#world-loading').hidden = true; return; }
    const part = lavaPlan() || 1, two = part === 2, gs = groinState();
    const henOn = (henRow()?.day === 25 ? part <= 2 : henRow()?.day === 26 ? (part === 3 || part === 4) : henRow()?.day === 27 ? part === 5 : false) && !henFound();
    const dl = ldState();
    const lw = new LavaWorld(scene3D, { part, trip: part === 6 ? dl.trips2 : part === 5 ? dl.trips : part === 4 ? gs.trips2 : part === 3 ? gs.trips : two ? st.trips2 : st.trips, hen: henOn });
    scene3D.worlds.enter(lw);
    wireLava(lw);
    lvWait = 0;
    saveGame();
    hideWorldLoading(1500, () => {
      lavaLoading = false;
      const gx = gwx(), lx = ldx(), say = part === 6 ? lx.arrive6 : part === 5 ? (dl.trips ? lx.arrive : lx.arriveFirst) : part === 4 ? gx.arrive4 : part === 3 ? (gs.trips ? gx.arrive : gx.arriveFirst) : two ? x.arrive2 : st.trips ? x.arrive : x.arriveFirst;
      toast(`${part >= 5 ? '🐉' : part >= 3 ? '🐷' : '🌋'} ${say}`, 5000); speak(say, 0.95);
      defiMsgAt = performance.now() + 2500;
    });
  });
}
function lavaFloat(pos, text, color = '#ffffff', dy = 2.2) { winterFloat(pos, text, color, dy); }
function wireLava(lw) {
  const x = lwx(), st = lavaState();
  const two = lw.part === 2;
  if (lw.part >= 3) wireGroins(lw);
  if (lw.part >= 5) wireLd(lw);
  lw.onGo = () => { sfxSplash(); if (lw.part === 1 && !st.trips) setTimeout(() => { if (lavaWorld() === lw && !spellContext) { toast(`🟥 ${x.cubes}`, 4500); speak(x.cubes, 1.0); sfxBoing(); } }, 4200); };
  lw.onBoots = () => { if (!gardenDogOn()) return; setTimeout(() => { if (lavaWorld() !== lw) return; sfxBark(); lavaFloat(scene3D.pet.mesh.position, '👢👢', '#ffffff', 1.4); }, 2600); };
  lw.onStop = (k, stp) => {
    lvWait = 0;
    if (lw.part >= 5) { ldStop(lw, k, stp); return; }
    if (lw.part >= 3) { groinStop(lw, k, stp); return; }
    const l = stp.kind === 'geyser' ? x.geyser : stp.kind === 'stone' ? x.stone : stp.kind === 'stream' ? x.stream : stp.kind === 'gate' ? x.gate : stp.kind === 'chest' ? x.chest : x.home;
    if (stp.kind === 'geyser') { sfxRumble(); scene3D.screenShake?.(0.15); }
    toast(`${stp.kind === 'stone' ? '💡' : stp.kind === 'geyser' ? '🌋' : stp.kind === 'stream' ? '🔥' : stp.kind === 'portal' ? '🌀' : '🏰'} ${l}`, 3500);
    setTimeout(() => openLavaWord(k), window.__se?.lavaFast ? 300 : 1300);
  };
  lw.onCalm = (g) => { sfxPschh(); setTimeout(sfxGlou, 500); lavaFloat(g.p, '💤 Glou… glou…', '#ffffff', 2.4); };
  lw.onStone = () => { sfxStar(); setTimeout(sfxDing, 200); };
  lw.onGag = (step) => {
    if (step === 'head') { st.gag = true; saveGame(); [0, 0.6, 1.2].forEach((d) => setTimeout(sfxBoing, d * 1000)); toast(`🟥 ${x.gagHead}`, 4500); speak(x.gagHead, 1.05); }
    if (step === 'dog') { sfxBoing(); setTimeout(sfxBoing, 450); const l = x.gagDog(dogName()); toast(`🐶 ${l}`, 3500); setTimeout(sfxBark, 500); }
    if (step === 'plouf') { sfxPlop(); sfxSplash(); setTimeout(sfxLaugh, 400); toast(`🟥 ${x.gagPlouf}`, 4000); speak(`${gardenDogOn() ? x.gagDog(dogName()) + ' ' : ''}${x.gagPlouf}`, 1.05); }
  };
  lw.onFortress = () => { toast(`🏰 ${x.fortress}`, 5000); speak(x.fortress, 1.0); };
  lw.onDock = () => { sfxClunk(); if (lw.part === 5) { toast(`🐷 ${ldx().quay5}`, 5000); speak(ldx().quay5, 1.0); } else if (lw.part === 4) { toast(`🪣 ${gwx().quay4}`, 5000); speak(gwx().quay4, 1.0); } else if (lw.part === 3) { toast(`🌀 ${x.quay1}`, 4000); speak(x.quay1, 1.0); } else if (!two) { toast(`🌀 ${x.quay1}`, 4000); speak(x.quay1, 1.0); } else { toast(`🪣 ${x.quay2}`, 5000); speak(x.quay2, 1.0); } };
  lw.onWalk = () => {};
  lw.onObsidian = () => { sfxSplash(); setTimeout(sfxPschh, 300); setTimeout(sfxClunk, 900); };
  lw.onGate = () => { sfxCreak(); setTimeout(sfxStomp, 1400); toast(`🏰 ${x.gateOpen}`, 3500); };
  lw.onChestCube = () => { sfxBoing(); setTimeout(sfxBoing, 500); setTimeout(sfxBoing, 1000); setTimeout(sfxLaugh, 1300); toast(`🟥 ${x.chestCube}`, 5000); speak(x.chestCube, 1.05); };
  lw.onLantern = () => { sfxDing(); };
  lw.onLampLit = () => { sfxVictory(); launchConfetti(); toast(`💡 ${x.chestLamp}`, 6000); speak(x.chestLamp, 1.0); };
  lw.onHomeLit = () => { sfxWouch(); };
  lw.onActDone = (a) => {
    if (a.st.kind === 'portal') exitLava(true);
  };
  lw.onEnd = () => {
    if (lw.part === 3) {
      // End of J26's session 1 (the market): back home by the dock's portal.
      const gs = groinState();
      gs.trips++;
      const first = !gs.done1;
      gs.done1 = gs.done1 || gs.trades >= TRADES.length;
      saveGame();
      setTimeout(() => { if (lavaWorld() === lw) { sfxWouch(); exitLava(first); } }, 2200);
    } else if (lw.part === 1) {
      // End of session 1 (the dock and its portal home).
      st.trips++;
      const first = !st.done1;
      st.done1 = st.done1 || st.stones >= STONES;
      saveGame();
      setTimeout(() => { if (lavaWorld() === lw) { sfxWouch(); exitLava(first); } }, 2200);
    }
  };
  // However the Fire World is left (the end, the 🏠 button, a new game), the hero is back by the portal.
  lw.onLeave = () => {
    lavaLoading = false;
    if (spellContext && ['lvword'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    const P = scene3D.portalObj?.worldPos;
    if (P) scene3D.teleport(P.x - 1.6, P.z + 2.6, Math.PI);
    scene3D.pet?.catchUp?.();
  };
}
function openLavaWord(k) {
  const x = lwx(), lw = lavaWorld();
  if (!lw || lw.ride?.stage !== 'stop' || lw.ride.stop !== k) return;
  if (lavaBusy() || spellContext) { setTimeout(() => openLavaWord(k), 800); return; }
  lvWait = 0;
  const stp = lw.stops[k];
  const T = { geyser: ['geyserTitle', 'geyserInstr', 'geyserLead', '🌋'], stone: ['stoneTitle', 'stoneInstr', 'stoneLead', '💡'], stream: ['streamTitle', 'streamInstr', 'streamLead', '🪣'], gate: ['gateTitle', 'gateInstr', 'gateLead', '🏰'], chest: ['chestTitle', 'chestInstr', 'chestLead', '🎁'], portal: ['homeTitle', 'homeInstr', 'homeLead', '🌀'] }[stp.kind];
  const G = { trade: ['tradeTitle', 'tradeInstr', 'tradeLead', '🪙'], bucket: ['bucketTitle', 'bucketInstr', 'bucketLead', '🪣'], flame: ['flameTitle', 'flameInstr', 'flameLead', '🔥'] }[stp.kind];
  const D = lw.part >= 5 ? { scale: ['scaleTitle', 'scaleInstr', 'scaleLead', '🛡️'], tiptoe: ['tiptoeTitle', 'tiptoeInstr', 'tiptoeLead', '🤫'], wake: ['wakeTitle', 'wakeInstr', 'wakeLead', '🐉'], hit2: [null, 'hitInstr', 'hit2Lead', '🪣'], hit3: [null, 'hitInstr', 'hit3Lead', '✨'], tooth: ['toothTitle', 'toothInstr', 'toothLead', '🦷'] }[stp.kind] : null;
  const TT = D ?? G ?? T, X = D ? ldx() : G ? gwx() : x;
  // The boss's five words (phases 2 and 3) are a little harder.
  const boss = stp.kind === 'hit2' || stp.kind === 'hit3', hitK = stp.kind === 'hit2' ? stp.i + 1 : stp.kind === 'hit3' ? HITS2 + stp.i + 1 : 0;
  spellContext = { type: 'lvword', stop: k, kind: stp.kind, word: (k === 3 && !boss ? phraseIfDue() : null) ?? pickWord(levelAt(boss ? 1 : 0)), tries: 0, lead: X[TT[2]] };
  openSpellModal(`${TT[3]} ${boss ? X.hitTitle(hitK, HITS2 + HITS3) : X[TT[0]]}`, X[TT[1]], TT[3]);
}
function lavaSpelled(ctx) {
  const x = lwx(), st = lavaState(), lw = lavaWorld(), k = ctx.stop, kind = ctx.kind;
  if ((lw?.part ?? 0) >= 5) return ldSpelled(ctx);
  if ((lw?.part ?? 0) >= 3) return groinSpelled(ctx);
  const two = lw?.part === 2;
  let text = '';
  if (kind === 'geyser') { if (two) st.geysers2 = Math.min(GEYSERS2, st.geysers2 + 1); else st.geysers = Math.min(GEYSERS1, st.geysers + 1); text = x.geyserCalm; }
  if (kind === 'stone') { st.stones = Math.min(STONES, st.stones + 1); text = x.stoneGot(lw?.stones.filter((o) => o.got).length + 1, STONES); }
  if (kind === 'stream') { st.streams = Math.min(STREAMS, st.streams + 1); text = x.streamDone; }
  if (kind === 'gate') { st.gate = true; text = x.gateOpen; }
  if (kind === 'chest') { st.chest = true; text = lang === 'en' ? 'Click! The chest opens…' : 'Clac ! Le coffre s’ouvre…'; }
  if (kind === 'portal') text = x.homeGo;
  progress.stars += 1; game.starsEarned += 1;
  saveGame(); updateGameUI();
  return { text: `${kind === 'stone' ? '💡' : kind === 'geyser' ? '💤' : kind === 'stream' ? '🟪' : kind === 'portal' ? '🌀' : '🏰'} ${text}`, say: text, emoji: kind === 'stone' ? '💡' : null, after: () => { playSinceWord = 0; lavaWorld()?.doStop(k); } };
}
function exitLava(first = false) {
  const x = lwx(), st = lavaState(), lw = lavaWorld();
  if (!lw || lavaLoading) return;
  const two = lw.part === 2, part = lw.part, gs = groinState();
  if (two) { st.trips2++; if (!st.lamp) { st.lamp = true; } }
  if (part === 4) { gs.trips2++; gs.done2 = true; gs.lair = true; }
  const dl = ldState();
  if (part === 5) { dl.trips++; dl.done1 = dl.done1 || dl.woke; }
  if (part === 6) { dl.trips2++; if (dl.tooth) { dl.done2 = true; dl.egg = true; } }
  saveGame();
  lavaLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => {
    if (lavaWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100, () => {
      lavaLoading = false;
      if (!game) return;
      applyLavaLook(); applyGroinLook(); applyLdLook();
      if (part === 5 && dl.done1 && !dl.done1Said) {
        dl.done1Said = true; saveGame();
        progress.stars += 5; game.starsEarned += 5; updateGameUI();
        queueLvMsg(`🐉 ${ldx().done1}`, undefined, 'victory', null, 'ldone1');
        if (ldPartTwo()) onLdPartTwo(true);
      }
      if (part === 6 && dl.done2 && !dl.done2Said) {
        dl.done2Said = true; saveGame();
        progress.stars += 15; game.starsEarned += 15; updateGameUI();
        queueLvMsg(`🥚 ${ldx().done2}`, undefined, 'victory', 'eggnest', 'ldone2');
      }
      if (part === 3 && gs.done1 && !gs.done1Said) {
        gs.done1Said = true; saveGame();
        progress.stars += 5; game.starsEarned += 5; updateGameUI();
        queueLvMsg(`🏆 ${gwx().done1}`, undefined, 'victory', 'shoestand', 'gdone1');
        if (groinPartTwo()) onGroinPartTwo(true);
      }
      if (part === 4 && !gs.done2Said) {
        gs.done2Said = true; saveGame();
        progress.stars += 10; game.starsEarned += 10; updateGameUI();
        queueLvMsg(`🐷 ${gwx().done2}`, undefined, 'victory', null, 'gdone2');
      }
      if (part === 1 && st.done1 && !st.done1Said) {
        st.done1Said = true; saveGame();
        progress.stars += 5; game.starsEarned += 5; updateGameUI();
        queueLvMsg(`🏆 ${x.done1(st.stones)}`, undefined, 'victory', null, 'done1');
        if (lavaPartTwo()) onLavaPartTwo(true);
      }
      if (two && !st.done2Said) {
        st.done2Said = true; saveGame();
        progress.stars += 10; game.starsEarned += 10; updateGameUI();
        queueLvMsg(`💡 ${x.done2}`, undefined, 'victory', 'glowlamp', 'done2');
      }
    });
  });
}
function onLavaPartTwo(force = false) {
  const st = game?.lavaw;
  if (!lava1Done(st) || lvP2Said || st.lamp) return;
  lvP2Said = true;
  if (!force && st.trips2) return;
  // The portal shines brighter: the fortress is waiting.
  setTimeout(() => { if (!game) return; const P = scene3D?.portalObj?.worldPos; if (P) for (let i = 0; i < 3; i++) setTimeout(() => scene3D?.particleBurst(P.clone().setY(P.y + 1.6), '#b05aff', 16), i * 250); queueLvMsg(`🌀 ${lwx().partTwo}`, undefined, 'pop', 'portal', 'p2'); }, 1500);
}
function lavaHenTouch() {
  const lw = lavaWorld(), x = lwx();
  if (!lw?.hen?.visible || henFound()) return;
  const day = henRow()?.day ?? 25, line = day === 27 ? ldx().hen : day === 26 ? gwx().hen : x.hen;
  lw.henFly();
  henReward(day);
  setTimeout(() => { if (lavaWorld()) { toast(`🐔 ${line}`, 5000); speak(line, 0.95); } }, 1800);
}
function lampTouch() {
  const x = lwx();
  sfxDing();
  if (lamp3D?.userData.obj) scene3D.particleBurst(lamp3D.userData.obj.worldPos.clone().setY(1.4), '#ffe27a', 14);
  sayLv(`💡 ${x.lamp}`, 5000);
}
function tickLava(dt) {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  setupLava();
  if (game.story?.intro) partState('J25');
  lavaSync();
  const st = lavaState(), x = lwx(), lw = lavaWorld();
  if (lavaPartTwo()) onLavaPartTwo();
  applyLavaLook();
  // A word left without an answer at a stop comes back.
  if (lw?.ride?.stage === 'stop' && !lavaBusy() && !spellContext && $('#spell-modal').hidden) {
    lvWait += dt;
    if (lvWait > 7) { lvWait = 0; openLavaWord(lw.ride.stop); }
  } else lvWait = 0;
  // Rien de muet: the portal and the lamp say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !lavaBusy() && !spellContext && $('#news-modal').hidden;
  const dwell = (key, pos, r, line, cool = 30) => {
    lvCool[key] = (lvCool[key] ?? 0) - dt;
    lvDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? (lvDwell[key] ?? 0) + dt : 0;
    if (lvDwell[key] > 0.8 && lvCool[key] <= 0) { lvCool[key] = cool; lvDwell[key] = 0; if (line) sayLv(line, 5000); }
  };
  const P = scene3D.portalObj?.worldPos;
  const portalLine = !game.portalLit ? `🌀 ${x.portalOff}` : !lavaPlan() ? `🌀 ${x.soon1}` : `🌀 ${x.portalOn}`;
  dwell('portal', P ?? null, 2.6, portalLine);
  dwell('lamp', st.lamp && lamp3D?.userData.obj ? lamp3D.userData.obj.worldPos : null, 1.8, `💡 ${x.lamp}`, 60);
  if (lvMsgs.length && !mineBusy() && !spellContext && !world && performance.now() > lvBusyUntil && performance.now() - Math.max(defiMsgAt, lvSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = lvMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    lvSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the geysers and the stones, the fortress, the lamp, the dog's boots.
function lavaLines() {
  const st = game?.lavaw, x = lwx(), dx = dtx();
  if (!game) return [];
  if (!st?.woke) return [`🌋 ${x.name} : ${x.notYet}`];
  const two = lavaPartTwo();
  const p1 = lava1Done(st) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.lamp ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🌋 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.geysers + st.geysers2, GEYSERS1 + GEYSERS2, st.stones, STONES)];
  if (two && lava1Done(st)) l.push(x.lines2(st.streams, STREAMS, st.gate, st.chest));
  if (st.lamp) l.push(x.lampLine);
  if (st.trips && gardenDogOn()) l.push(x.bootsLine(dogName()));
  return l;
}
function lavaSpeech() {
  const l = lavaLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE INHABITANTS OF THE FIRE WORLD (J26) ===== */
// Lingot the Groin d'or waits beside the fire portal. The wow: touch him, he sees the hero's gold, his eyes pop out,
// he jumps and spins in a fountain of gold coins, then hops into the portal. Session 1 (part 3 of the Fire World):
// the market of the Groins d'or along the lava river: seven trades, a word each (the word becomes a gold coin; the
// first Groin bites it: "Croc! Ouch, my tooth!"; they stare, dance and throw back odd things: a single golden shoe,
// which then stands in the cottage, a pink feather, a rubber duck, a smelly sock, a sneezing mushroom, the recipe for
// a bucket of water, two diamonds). Session 2 (part 4): the bucket of water (a word), then on foot in the fortress:
// six Flammèches to splash (a word each: they become sulky little clouds that sneeze on the walls), Lingot shows the
// door of the lava dragon's lair (a snore: J27), the portal home. Cocotte sits on a pile of gold in the market.
const gwx = () => GWX[lang] ?? GWX.fr;
const groinPartTwo = () => releasePart(26) === 2;
function groinState() {
  return (game.groins ??= { met: false, trades: 0, items: [], done1: false, trips: 0, bucket: false, flames: 0, lair: false, done2: false, trips2: 0, done1Said: false, done2Said: false, bite: false });
}
// Which part of the Fire World the portal opens onto (0: none for now, the fortress opens next time).
// J26's market comes first once Lingot was met; J25's trips come next; then J26's fortress; then replays.
function lavaPlan() {
  const st = lavaState(), gs = game?.groins;
  const p2 = lava1Done(st) && lavaPartTwo();
  const dl = game?.ldragon;
  if (gs?.met && !gs.done1) return 3;
  // J27: the Lava Dragon once Lingot came back (part 5), then his deep lair (part 6), and rematches.
  if (dl?.met && !dl.done1) return 5;
  if (dl?.done1 && ldPartTwo() && !dl.done2) return 6;
  if (!lava1Done(st)) return 1;
  if (p2 && !st.lamp) return 2;
  if (gs?.done1 && groinPartTwo() && !gs.done2) return 4;
  if (dl?.done2) return 6;
  if (gs?.done1 && groinPartTwo()) return 4;
  if (gs?.met) return 3;
  return p2 ? 2 : 0;
}
let shoe3D = null, grGame = null, grP2Said = false, grDwell = 0, grCool = 0, shoeDwell = 0, shoeCool = 0, grWowing = false;
function sfxOink() { playTone(320, 0.14, 'sawtooth', 0.06, 0, 240); playNoise({ type: 'bandpass', freq: 500, q: 2, volume: 0.1, duration: 0.14 }); playTone(300, 0.16, 'sawtooth', 0.06, 0.22, 220); playNoise({ type: 'bandpass', freq: 460, q: 2, volume: 0.1, duration: 0.16, delay: 0.22 }); }
function setupGroins() {
  if (shoe3D || !scene3D) return;
  const house = scene3D.houses?.find((h) => h.type === 'cottage');
  if (!house) return;
  shoe3D = buildShoeStand();
  shoe3D.position.set(SHOE_L.x, 0.12, SHOE_L.z);
  shoe3D.visible = false;
  house.group.add(shoe3D);
  house.group.updateMatrixWorld(true);
  const wp = house.group.localToWorld(shoe3D.position.clone());
  shoe3D.userData.obj = scene3D._addInteractable({ kind: 'shoestand', worldPos: wp, iconY: 1.6, reach: 2.0, hitRadius: 0.5, active: false });
  if (scene3D.groin) {
    scene3D.setSpotMaterial(scene3D.groin.obj, 'talk', `🐷 Lingot`);
    scene3D.groin.onGone = () => { const x = gwx(), m = game?.portalLit ? x.follow : x.followOff; grWowing = false; queueLvMsg(`🌀 ${m}`, undefined, 'pop', 'portal', 'follow'); lvSaidAt = 0; defiMsgAt = 0; };
  }
}
function applyGroinLook() {
  const gs = game?.groins;
  const W = scene3D?.groin;
  if (W && !W.hop && !grWowing) W.setShown(!gs?.met || ldLingotOn());
  if (W) applySoot(W);
  const on = !!gs?.items?.includes('shoe');
  if (shoe3D) {
    shoe3D.visible = on;
    const o = shoe3D.userData.obj;
    if (o && o.active !== on) { o.active = on; if (on) scene3D.setSpotMaterial(o, 'talk', `👟 ${lang === 'en' ? 'Golden shoe' : 'Chaussure dorée'}`); else if (o.labelEl) o.labelEl.style.display = 'none'; }
  }
}
function groinSync() {
  if (grGame === game) return;
  grGame = game; grP2Said = false; grWowing = false;
  applyGroinLook();
}
// The wow: Lingot sees the hero's gold.
function groinTouch() {
  const W = scene3D?.groin, gs = groinState(), x = gwx();
  if (!W || W.hop || grWowing || spellContext || lavaBusy()) return;
  if (gs.met) { ldTouch(); return; }
  grWowing = true;
  gs.met = true; partState('J26'); saveGame();
  newsTarget = null; updateMapPins();
  playSinceWord = 0;
  sfxOink(); setTimeout(sfxCoins, 500); setTimeout(sfxCoins, 1100);
  W.groin.play('wow');
  sayLv(`🐷 ${x.wow}`, 4500);
  const P = W.groin.g.position;
  for (let i = 0; i < 8; i++) setTimeout(() => scene3D?.particleBurst(P.clone().setY(P.y + 1.8 + (i % 3) * 0.5), i % 2 ? '#ffd34a' : '#fff4a0', 20), i * 200);
  launchConfetti();
  window.__se && (window.__se.groinWowAt = performance.now());
  setTimeout(() => { if (!game) return; W.groin.play('dance'); sfxOink(); sayLv(`🐷 ${x.hello}`, 7000); }, 2600);
  setTimeout(() => { if (!game) return; W.jumpIn(); sfxWouch(); }, window.__se?.groinFast ? 4000 : 9500);
}
function shoeTouch() {
  const x = gwx();
  sfxDing();
  if (shoe3D?.userData.obj) scene3D.particleBurst(shoe3D.userData.obj.worldPos.clone().setY(1.2), '#ffd34a', 14);
  sayLv(`👟 ${x.shoe}`, 5000);
}
function onGroinPartTwo(force = false) {
  const gs = game?.groins;
  if (!gs?.done1 || grP2Said || gs.done2) return;
  grP2Said = true;
  if (!force && gs.trips2) return;
  setTimeout(() => { if (!game) return; const P = scene3D?.portalObj?.worldPos; if (P) for (let i = 0; i < 3; i++) setTimeout(() => scene3D?.particleBurst(P.clone().setY(P.y + 1.6), '#ffd34a', 16), i * 250); queueLvMsg(`🐷 ${gwx().partTwo}`, undefined, 'pop', 'portal', 'gp2'); }, 1500);
}
// The Fire World's parts 3 and 4: what happens at each stop.
function wireGroins(lw) {
  const x = gwx(), gs = groinState();
  lw.onCatch = (o) => {
    if (o.st.i === 0) { gs.bite = true; sfxCrunch(); setTimeout(sfxOink, 400); setTimeout(sfxLaugh, 900); toast(`🐷 ${x.bite}`, 4000); speak(x.bite, 1.05); }
    else { sfxOink(); sfxCoins(); lavaFloat(o.groin.g.position, `😲 ${x.ooh}`, '#ffd34a', 2.4); speak(x.ooh, 1.05); }
  };
  lw.onThrow = () => { sfxBoingSoft(); };
  lw.onItem = (o) => {
    const it = o.item, l = x.items[it];
    gs.items = [...new Set([...(gs.items ?? []), it])];
    if (it === 'diamond') { game.materials.diamond = (game.materials.diamond ?? 0) + 2; renderCraftMenu(); }
    saveGame(); updateGameUI();
    sfxStar(); setTimeout(sfxDing, 200);
    if (it === 'duck') setTimeout(sfxQuack, 300);
    if (it === 'mushroom') setTimeout(sfxSneeze, 200);
    let say = l;
    if (it === 'sock' && gardenDogOn()) { say = `${l} ${x.dogSock(dogName())}`; setTimeout(sfxSneeze, 900); }
    toast(`🎁 ${say}`, 5000); speak(say, 1.0);
  };
  lw.onBucket = () => { gs.bucket = true; saveGame(); sfxSplash(); toast(`🪣 ${x.bucketGot}`, 4000); speak(x.bucketGot, 1.0); };
  lw.onFlameOut = (f) => {
    sfxPschh(); setTimeout(sfxSneeze, 700);
    lavaFloat(f.pos, '💨 Pschhh !', '#ffffff', 1.2);
    if (lw.flames.every((q) => q.out)) setTimeout(() => { if (lavaWorld() !== lw) return; sfxLaugh(); toast(`☁️ ${x.sulk}`, 4500); speak(x.sulk, 1.0); }, 2200);
  };
  lw.onSmokeSneeze = (f) => { if (!spellContext && lavaWorld() === lw && Math.random() < 0.5) { lavaFloat(f.smoke.position, lang === 'en' ? 'Achoo!' : 'Atchoum !', '#ffd0a0', 1); playNoise({ type: 'highpass', freq: 2200, q: 0.5, volume: 0.06, duration: 0.2 }); } };
  lw.onLair = () => { sfxOink(); toast(`🐷 ${x.lair}`, 5000); speak(x.lair, 0.95); };
  lw.onSnore = () => { sfxSnore(); setTimeout(sfxSnore, 1400); setTimeout(sfxRumble, 600); scene3D.screenShake?.(0.12); setTimeout(() => { if (lavaWorld() !== lw) return; gs.lair = true; saveGame(); toast(`🐉 ${x.snore}`, 6000); speak(x.snore, 0.95); }, 1500); };
}
function groinStop(lw, k, stp) {
  const x = gwx();
  if (stp.kind === 'lair') {
    // No word here: Lingot points the way, the dragon snores.
    setTimeout(() => { if (lavaWorld() === lw) lw.doStop(k); }, window.__se?.lavaFast ? 400 : 1200);
    return;
  }
  let l = stp.kind === 'trade' ? x.trade : stp.kind === 'bucket' ? x.bucket : x.flame;
  if (stp.kind === 'flame' && stp.i === 0) l = `${x.court} ${l}`;
  if (stp.kind === 'portal') l = lwx().home;
  if (stp.kind === 'trade') { sfxOink(); lw.stalls[stp.i]?.groin.play('wow'); }
  if (stp.kind === 'flame') sfxSneeze();
  toast(`${stp.kind === 'trade' ? '🐷' : stp.kind === 'bucket' ? '🪣' : stp.kind === 'flame' ? '🔥' : '🌀'} ${l}`, 4000);
  if (stp.kind !== 'portal') speak(l, 1.0);
  setTimeout(() => openLavaWord(k), window.__se?.lavaFast ? 300 : (stp.kind === 'flame' && stp.i === 0 ? 4200 : 2000));
}
function groinSpelled(ctx) {
  const x = gwx(), gs = groinState(), lw = lavaWorld(), k = ctx.stop, kind = ctx.kind;
  let text = '';
  if (kind === 'trade') { gs.trades = Math.min(TRADES.length, gs.trades + 1); text = x.coin; }
  if (kind === 'bucket') text = x.bucketGot;
  if (kind === 'flame') { gs.flames = Math.min(FLAMES4, gs.flames + 1); text = x.flameOut((lw?.flames.filter((f) => f.out).length ?? 0) + 1, FLAMES4); }
  if (kind === 'portal') text = lwx().homeGo;
  progress.stars += 1; game.starsEarned += 1;
  saveGame(); updateGameUI();
  return { text: `${kind === 'trade' ? '🪙' : kind === 'bucket' ? '🪣' : kind === 'flame' ? '☁️' : '🌀'} ${text}`, say: text, emoji: kind === 'trade' ? '🪙' : null, after: () => { playSinceWord = 0; lavaWorld()?.doStop(k); } };
}
function tickGroins(dt) {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  setupGroins();
  if (game.story?.intro) partState('J26');
  groinSync();
  const gs = groinState(), x = gwx();
  if (groinPartTwo()) onGroinPartTwo();
  applyGroinLook();
  // Rien de muet: Lingot and the golden shoe say what they are.
  const p = scene3D.player.position, free = !scene3D.worlds?.current && !lavaBusy() && !spellContext && $('#news-modal').hidden && !grWowing;
  const W = scene3D.groin, L = W?.obj.worldPos;
  grCool -= dt; shoeCool -= dt;
  grDwell = free && W?.shown && L && Math.hypot(p.x - L.x, p.z - L.z) < 3 ? grDwell + dt : 0;
  if (grDwell > 0.8 && grCool <= 0) { grCool = 25; grDwell = 0; sfxOink(); sayLv(`🐷 ${gs.met ? ldx().meet : x.meet}`, 5000); }
  const S = shoe3D?.userData.obj;
  shoeDwell = free && S?.active && Math.hypot(p.x - S.worldPos.x, p.z - S.worldPos.z) < 1.8 ? shoeDwell + dt : 0;
  if (shoeDwell > 0.8 && shoeCool <= 0) { shoeCool = 60; shoeDwell = 0; sayLv(`👟 ${x.shoe}`, 5000); }
}
// The journal: the two parts, the trades and what they gave, the bucket, the Flammèches, the lair, the shoe.
function groinLines() {
  const gs = game?.groins, x = gwx(), dx = dtx();
  if (!game) return [];
  if (!gs?.met) return [`🐷 ${x.name} : ${x.notYet}`];
  const two = groinPartTwo();
  const p1 = gs.done1 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : gs.done2 ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🐷 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(gs.trades, TRADES.length)];
  if (gs.items?.length) l.push(x.itemsLine(TRADES.filter((t) => gs.items.includes(t)).map((t) => x.names[t]).join(', ')));
  if (two && gs.done1) l.push(x.lines2(gs.bucket, gs.flames, FLAMES4, gs.lair));
  if (gs.items?.includes('shoe')) l.push(x.shoeLine);
  if (gs.done2) l.push(x.friendLine);
  return l;
}
function groinSpeech() {
  const l = groinLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE LAVA DRAGON (J27) ===== */
// Lingot comes back beside the fire portal, trembling. The wow: touch him, ATCHOUM! an enormous sneeze blows out of the
// portal (smoke, sparks, the ground shakes), his eyes pop out and he is all black with soot (the gag); the Lava Dragon
// woke up. Session 1 (part 5 of the Fire World): three scales of courage along the lava river (a word each: they circle
// round the hero), then on foot through the lair's door, three steps on tiptoe (a word each; a crunch, the dragon opens
// one eye… and goes back to sleep), a word wakes him up: GRRRAOU… ATCHOUM! (a little soot cloud on the hero's head) and
// he flies off to his deep lair. Session 2 (part 6): the bucket of water, the dragon flies over the raft and lands on
// his island in the lava lake: phase 2 (2 words, the bucket), phase 3 (3 words, the powers), each ends with an ATCHOUM;
// he falls on his bottom, confesses he only had a toothache, a word pulls the sore tooth out (PLOP!), and he gives his
// egg, which wobbles in the hero's bed (it will hatch at the party). Cocotte hides behind the sleeping dragon.
const ldx = () => LDX[lang] ?? LDX.fr;
const ldPartTwo = () => releasePart(27) === 2;
function ldState() {
  return (game.ldragon ??= { met: false, scales: 0, tiptoe: 0, woke: false, crunch: false, soot: false, done1: false, trips: 0, bucket: false, hits: 0, tooth: false, egg: false, done2: false, trips2: 0, done1Said: false, done2Said: false });
}
// Lingot comes back for J27 once the market of the Groins d'or is done.
const ldLingotOn = () => !!game?.groins?.done1 && !game?.ldragon?.met;
// The egg, on the bed (in the cottage's own coordinates, on the red blanket).
const EGG_L = { x: -1.6, z: -1.05, y: 0.57 };
let egg3D = null, ldGame = null, ldP2Said = false, eggDwell = 0, eggCool = 0, ldWowing = false;
function sfxAtchoum() { playTone(420, 0.5, 'triangle', 0.06, 0, 700); playNoise({ type: 'highpass', freq: 1300, q: 0.6, volume: 0.3, duration: 0.45, delay: 0.55 }); playNoise({ type: 'lowpass', freq: 300, q: 0.7, volume: 0.25, duration: 0.7, delay: 0.55 }); }
function sfxCough() { [0, 0.3].forEach((d) => playNoise({ type: 'bandpass', freq: 600, q: 1.2, volume: 0.14, duration: 0.12, delay: d })); }
function setupLd() {
  if (egg3D || !scene3D) return;
  const house = scene3D.houses?.find((h) => h.type === 'cottage');
  if (!house) return;
  egg3D = buildEggNest();
  egg3D.position.set(EGG_L.x, EGG_L.y, EGG_L.z);
  egg3D.visible = false;
  house.group.add(egg3D);
  house.group.updateMatrixWorld(true);
  const wp = house.group.localToWorld(egg3D.position.clone());
  egg3D.userData.obj = scene3D._addInteractable({ kind: 'eggnest', worldPos: wp, iconY: 1.3, reach: 2.0, hitRadius: 0.45, active: false });
  // the egg wobbles now and then (it is about to hatch… at the party)
  scene3D.tweens ??= [];
  scene3D.tweens.push((el) => { if (!egg3D) return false; if (egg3D.visible) { const e = egg3D.userData.egg, w = Math.sin(el * 0.9) > 0.4 ? 1 : 0.15; e.rotation.z = Math.sin(el * 9) * 0.14 * w; e.rotation.x = Math.cos(el * 7) * 0.06 * w; } return true; });
}
function applyLdLook() {
  const on = !!game?.ldragon?.egg;
  if (egg3D) {
    egg3D.visible = on;
    const o = egg3D.userData.obj;
    if (o && o.active !== on) { o.active = on; if (on) scene3D.setSpotMaterial(o, 'talk', `🥚 ${lang === 'en' ? 'Dragon egg' : 'Œuf de dragon'}`); else if (o.labelEl) o.labelEl.style.display = 'none'; }
  }
}
function applySoot(W) { W.setSoot?.(ldWowing && W.groin.g.visible); }
function ldSync() {
  if (ldGame === game) return;
  ldGame = game; ldP2Said = false; ldWowing = false;
  applyLdLook();
}
// The wow: ATCHOUM! out of the portal; Lingot is blown over and all black with soot.
function ldTouch() {
  const W = scene3D?.groin, dl = ldState(), x = ldx();
  if (!W || W.hop || grWowing) return;
  grWowing = true; ldWowing = true;
  dl.met = true; partState('J27'); saveGame();
  newsTarget = null; updateMapPins();
  playSinceWord = 0;
  const P = scene3D.portalObj?.worldPos, L = W.groin.g.position.clone();
  sfxRumble(); scene3D.screenShake?.(0.2);
  setTimeout(() => { if (!game) return; sfxAtchoum(); setTimeout(() => { sfxBoom(); scene3D?.screenShake?.(0.45); }, 550); }, 100);
  if (P) for (let i = 0; i < 10; i++) setTimeout(() => { if (!scene3D) return; const q = P.clone().lerp(L, i / 9); q.y = (P.y + 1.6) * (1 - i / 9) + (L.y + 1.4) * (i / 9); scene3D.particleBurst(q, i % 4 === 3 ? '#ffa040' : i % 2 ? '#6e6a66' : '#9a9692', 24); }, 650 + i * 70);
  setTimeout(() => { if (!game) return; W.groin.play('wow'); applySoot(W); }, 700);
  sayLv(`🐉 ${x.wow}`, 5000);
  launchConfetti();
  window.__se && (window.__se.ldWowAt = performance.now());
  setTimeout(() => { if (!game) return; sfxCough(); W.groin.play('bite'); sayLv(`🐷 ${x.cough}`, 9000); }, 3600);
  setTimeout(() => { if (!game) return; ldWowing = false; applySoot(W); W.jumpIn(); sfxWouch(); }, window.__se?.groinFast ? 5000 : 15000);
}
function eggTouch() {
  const x = ldx();
  sfxDing();
  if (egg3D?.userData.obj) scene3D.particleBurst(egg3D.userData.obj.worldPos.clone().setY(1.2), '#ffd34a', 14);
  sayLv(`🥚 ${x.eggLook}`, 5000);
}
function onLdPartTwo(force = false) {
  const dl = game?.ldragon;
  if (!dl?.done1 || ldP2Said || dl.done2) return;
  ldP2Said = true;
  if (!force && dl.trips2) return;
  setTimeout(() => { if (!game) return; const P = scene3D?.portalObj?.worldPos; if (P) for (let i = 0; i < 3; i++) setTimeout(() => scene3D?.particleBurst(P.clone().setY(P.y + 1.6), '#ff7a1a', 16), i * 250); queueLvMsg(`🐉 ${ldx().partTwo}`, undefined, 'pop', 'portal', 'lp2'); }, 1500);
}
// The Fire World's parts 5 and 6: what happens at each stop.
function wireLd(lw) {
  const x = ldx(), dl = ldState();
  lw.onScale = () => {
    sfxStar(); setTimeout(sfxDing, 200);
    if (lw.scales.every((o) => o.got)) setTimeout(() => { if (lavaWorld() !== lw) return; sfxStarUp(); toast(`🛡️ ${x.brave}`, 5000); speak(x.brave, 1.0); }, 1200);
  };
  lw.onCourt = () => { if (spellContext) return; sfxOink(); toast(`🐷 ${x.court5}`, 5000); speak(x.court5, 0.95); };
  lw.onTiptoe = () => { playTone(1300, 0.05, 'sine', 0.03); playTone(1100, 0.05, 'sine', 0.03, 0.35); };
  lw.onSnoreTick = () => { if (!spellContext && lavaWorld() === lw && lw.dragon?.mode === 'sleep') sfxSnore(); };
  lw.onCrunch = () => {
    dl.crunch = true; saveGame();
    sfxCrunch(); setTimeout(sfxGrr, 700);
    const l = gardenDogOn() ? x.crunch(dogName()) : x.crunchNoDog;
    toast(`👁️ ${l}`, 5500); speak(l, 1.0);
  };
  lw.onWoke = () => { sfxRoar(); setTimeout(sfxRoar, 400); scene3D.screenShake?.(0.3); toast(`🐉 ${x.woke}`, 4000); speak(x.woke, 1.0); };
  lw.onAtchoum = () => {
    sfxAtchoum(); setTimeout(() => scene3D?.screenShake?.(0.45), 550);
    lavaFloat(lw.dragon.nosePos(), `💨 ${x.atchoum}`, '#ffffff', 1.5);
    toast(`💨 ${x.atchoum}`, 2500);
    const kind = lw.ride?.act?.st.kind;
    if (lw.part === 5) { dl.soot = true; saveGame(); setTimeout(() => { if (lavaWorld() !== lw) return; sfxLaugh(); toast(`☁️ ${x.soot}`, 5000); speak(`${x.atchoum} ${x.soot}`, 1.05); }, 700); }
    else speak(kind === 'hit2' ? `${x.atchoum} ${x.phase3}` : x.atchoum, 1.05);
  };
  lw.onFlee = () => { sfxWings(); setTimeout(sfxWings, 700); setTimeout(() => { if (lavaWorld() !== lw) return; toast(`🐉 ${x.fled}`, 6000); speak(x.fled, 1.0); }, 1300); };
  lw.onFlyOver = () => { sfxRoar(); sfxWings(); setTimeout(sfxWings, 800); toast(`🐉 ${x.flyOver}`, 6000); speak(x.flyOver, 1.0); };
  lw.onLand = () => { sfxStomp(); scene3D.screenShake?.(0.25); };
  lw.onHit = (a) => {
    const water = a.st.kind === 'hit2', head = lw.dragon.headPos();
    if (water) { sfxSplash(); setTimeout(sfxPschh, 250); } else { sfxPowerUp(); setTimeout(sfxStar, 200); }
    lavaFloat(head, water ? '💦 Pschhh !' : '✨ Zing !', '#ffffff', 1.4);
    setTimeout(sfxGrr, 500);
  };
  lw.onWin = () => { sfxVictory(); launchConfetti(); scene3D.screenShake?.(0.3); toast(`🏆 ${x.win}`, 6000); speak(x.win, 1.0); };
  lw.onPlop = () => { sfxPop(); sfxPlop(); lavaFloat(lw.dragon.headPos(), 'PLOP !', '#ffffff', 1.6); };
  lw.onToothDone = () => { sfxLaugh(); toast(`🦷 ${x.plop}`, 5000); speak(x.plop, 1.0); };
  lw.onEggFly = () => { sfxWhoosh(); };
  lw.onEgg = () => { sfxDing(); setTimeout(sfxStarUp, 200); toast(`🥚 ${x.egg}`, 6000); speak(x.egg, 0.95); };
}
function ldStop(lw, k, stp) {
  const x = ldx();
  if (stp.kind === 'bucket') { groinStop(lw, k, stp); return; }
  const l = stp.kind === 'scale' ? x.scale[stp.i] : stp.kind === 'tiptoe' ? x.tiptoe : stp.kind === 'wake' ? `${x.giant} ${x.wake}` : stp.kind === 'hit2' ? (stp.i === 0 ? `${x.lake} ${x.phase2}` : '') : stp.kind === 'tooth' ? `${x.teeth} ${x.tooth}` : stp.kind === 'portal' ? x.home : '';
  if (stp.kind === 'scale') sfxDing();
  if (l) { toast(`${stp.kind === 'scale' ? '🛡️' : stp.kind === 'tiptoe' ? '🤫' : stp.kind === 'portal' ? '🌀' : '🐉'} ${l}`, 5000); if (stp.kind !== 'portal') speak(l, 1.0); }
  const wait = { wake: 5200, tooth: 8500, hit2: stp.i === 0 ? 6000 : 900, hit3: 900, tiptoe: 2400 }[stp.kind] ?? 2000;
  setTimeout(() => openLavaWord(k), window.__se?.lavaFast ? 300 : wait);
}
function ldSpelled(ctx) {
  const x = ldx(), dl = ldState(), lw = lavaWorld(), k = ctx.stop, kind = ctx.kind, stp = lw?.stops[k];
  let text = '', emoji = '🐉', stars = 1;
  if (kind === 'bucket') { dl.bucket = true; text = gwx().bucketGot; emoji = '🪣'; }
  if (kind === 'scale') { dl.scales = Math.min(SCALES, dl.scales + 1); text = x.scaleGot((lw?.scales.filter((o) => o.got).length ?? 0) + 1, SCALES); emoji = '🛡️'; }
  if (kind === 'tiptoe') { dl.tiptoe = Math.min(TIPTOES, dl.tiptoe + 1); text = x.step((stp?.i ?? 0) + 1, TIPTOES); emoji = '🤫'; }
  if (kind === 'wake') { dl.woke = true; text = x.wakeCall; }
  if (kind === 'hit2' || kind === 'hit3') { dl.hits = Math.min(HITS2 + HITS3, dl.hits + 1); text = kind === 'hit2' ? x.splash : x.zap; emoji = kind === 'hit2' ? '💦' : '✨'; stars = 2; }
  if (kind === 'tooth') { dl.tooth = true; text = x.pull; emoji = '🦷'; }
  if (kind === 'portal') { text = lwx().homeGo; emoji = '🌀'; }
  progress.stars += stars; game.starsEarned += stars;
  saveGame(); updateGameUI();
  return { text: `${emoji} ${text}`, say: text, emoji: kind === 'scale' ? '🛡️' : null, after: () => { playSinceWord = 0; lavaWorld()?.doStop(k); } };
}
function tickLd(dt) {
  if (!game || !scene3D || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  setupLd();
  if (game.story?.intro) partState('J27');
  ldSync();
  if (ldPartTwo()) onLdPartTwo();
  applyLdLook();
  // Rien de muet: the egg says what it is.
  const p = scene3D.player.position, free = !scene3D.worlds?.current && !lavaBusy() && !spellContext && $('#news-modal').hidden;
  const E = egg3D?.userData.obj;
  eggCool -= dt;
  eggDwell = free && E?.active && Math.hypot(p.x - E.worldPos.x, p.z - E.worldPos.z) < 1.6 ? eggDwell + dt : 0;
  if (eggDwell > 0.8 && eggCool <= 0) { eggCool = 60; eggDwell = 0; sayLv(`🥚 ${ldx().eggLook}`, 5000); }
}
// The journal: the two parts, the scales, the steps on tiptoe, the fight, the tooth, the egg.
function ldLines() {
  const dl = game?.ldragon, x = ldx(), dx = dtx();
  if (!game) return [];
  if (!dl?.met) return [`🐉 ${x.name} : ${game.groins?.met && !game.groins.done1 ? x.notYetMarket : x.notYet}`];
  const two = ldPartTwo();
  const p1 = dl.done1 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : dl.done2 ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🐉 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(dl.scales, SCALES, dl.tiptoe, TIPTOES, dl.woke)];
  if (two && dl.done1) l.push(x.lines2(dl.hits, HITS2 + HITS3, dl.tooth));
  if (dl.egg) l.push(x.eggLine);
  if (dl.done2) l.push(x.friendLine);
  return l;
}
function ldSpeech() {
  const l = ldLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== ALARIC'S WORD TOURNAMENT (J28) ===== */
// West of the tavern, the arena: the sand, the stage, the stands, the gong, Alaric at his presenter's desk. The wow:
// GONNNG! the flags shoot up and the stands fill with the hero's friends (pop, pop, pop), fireworks; Alaric: "Ladies
// and gentlemen…". The hero stands on the stage (nobody moves while a word is spelled) and the rounds follow one
// another by themselves: three words each, the crowd jumps and claps at every word, Alaric comments, the points add
// up (10 right first time, 5 after a try, a golden word counts twice). Session 1: rounds 1 to 3 (harder and harder,
// a golden word in round 2), the gag (Fer claps so hard that he falls over backwards, BOUM!), the bronze cup comes
// down from the sky into the hero's hands. Session 2: rounds 4 to 6 with the words missed this month (the sheep
// asleep in the stands, woken up by the gong), the silver cup, the gold cup; then a round of the day, every day.
// The cups stand on a little table in the cottage, to show off.
const tox = () => TOX[lang] ?? TOX.fr;
const tourW = () => scene3D?.tourney ?? null;
const tourPartTwo = () => releasePart(28) === 2;
function tourState() {
  return (game.tourney ??= { woke: false, rounds: 0, pts1: 0, pts2: 0, cups: [], ferGag: false, sheepGag: false, done1Said: false, done2Said: false, daily: '', best: 0 });
}
let tMsgs = [], tGame = null, tP2Said = false, tSaidAt = 0, tBusyUntil = 0, tWait = 0, tRun = null, tDwell = { gong: 0, shelf: 0 }, tCool = { gong: 0, shelf: 0 }, cupShelf3D = null;
function queueTMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) tMsgs = tMsgs.filter((m) => m.key !== key); tMsgs.push({ text, say, sfx, show, key }); }
function sayT(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); tSaidAt = performance.now(); const W = tourW(); if (W) W.talkT = 1.2; }
const tourBusy = () => mineBusy(true) || performance.now() < tBusyUntil || !!tourW()?.cupFly;
function sfxGong() { [98, 147, 196, 294].forEach((f, i) => playTone(f, 2.4 - i * 0.3, 'sine', 0.09 - i * 0.015, 0, f * 0.985)); playNoise({ type: 'bandpass', freq: 900, q: 0.8, volume: 0.12, duration: 0.5 }); }
function sfxClap() { for (let i = 0; i < 10; i++) playNoise({ type: 'highpass', freq: 1800 + (i % 3) * 400, q: 0.7, volume: 0.09, duration: 0.05, delay: i * 0.09 + (i % 2) * 0.03 }); }
function sfxFanfare() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => playTone(f, i === 7 ? 0.5 : 0.14, 'square', 0.04, i * 0.13)); }
function sfxFirework2(d = 0) { playTone(300, 0.5, 'sine', 0.05, d, 1400); playNoise({ type: 'lowpass', freq: 1400, q: 0.6, volume: 0.2, duration: 0.45, delay: d + 0.5 }); }
const gongNear = () => { const p = scene3D?.player.position; return !!p && Math.hypot(p.x - TOUR_ARENA.x, p.z - TOUR_ARENA.z) < 12; };
function pointNextTour() {
  const st = game?.tourney;
  let show = null;
  if (!st?.woke || st.rounds < 3 || (tourPartTwo() && st.rounds < T_ROUNDS)) show = 'tgong';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
// A new game (or the first tick): the arena as saved.
function tourSync() {
  const W = tourW();
  if (!W || tGame === game) return;
  tGame = game; tMsgs = []; tP2Said = false; tBusyUntil = 0; tWait = 0; tRun = null;
  if (W.riding) W.stop();
  const st = game?.tourney;
  if (st?.woke) W.fillStands(true);
  else { W.flagUp = 0; for (const f of W.fans) { f.shown = false; f.pop = 0; } }
  W.sheepSleep(false);
  applyTourLook();
}
// The cups' little table in the cottage (under the painting).
function setupCupShelf() {
  if (cupShelf3D || !scene3D) return;
  const house = scene3D.houses?.find((h) => h.type === 'cottage');
  if (!house) return;
  cupShelf3D = buildCupShelf();
  cupShelf3D.position.set(CUP_L.x, 0.12, CUP_L.z);
  cupShelf3D.visible = false;
  house.group.add(cupShelf3D);
  house.group.updateMatrixWorld(true);
  const wp = house.group.localToWorld(cupShelf3D.position.clone());
  cupShelf3D.userData.obj = scene3D._addInteractable({ kind: 'cupshelf', worldPos: wp, iconY: 1.9, reach: 2.0, hitRadius: 0.5, active: false });
}
function applyTourLook() {
  const W = tourW(), x = tox(), st = game?.tourney;
  if (!W) return;
  const lab = (o, l) => { if (o.labelText !== l) { o.labelText = l; scene3D.setSpotMaterial(o, 'talk', l); } };
  lab(W.gongObj, `🥁 ${x.gong}`);
  const cups = st?.cups ?? [];
  if (cupShelf3D) {
    cupShelf3D.visible = cups.length > 0;
    for (const k of CUPS) cupShelf3D.userData.cups[k].visible = cups.includes(k);
    const o = cupShelf3D.userData.obj;
    if (o && o.active !== cups.length > 0) { o.active = cups.length > 0; if (o.active) scene3D.setSpotMaterial(o, 'talk', `🏆 ${x.shelf}`); else if (o.labelEl) o.labelEl.style.display = 'none'; }
  }
}
function cupList() { const st = game?.tourney, x = tox(); return CUPS.filter((k) => st?.cups.includes(k)).map((k) => x.cupNames[k]).join(', '); }
function cupShelfTouch() {
  const W = tourW();
  if (!game?.tourney?.cups.length) return;
  sfxDing(); setTimeout(sfxFanfare, 200);
  if (cupShelf3D?.userData.obj) scene3D.particleBurst(cupShelf3D.userData.obj.worldPos.clone().setY(1.5), '#ffe27a', 16);
  sayT(`🏆 ${tox().shelfSay(cupList())}`, 5500);
  if (W) W.talkT = 0;
}
function tourneyTouch() {
  tourSync();
  const st = tourState(), x = tox(), W = tourW();
  if (tourBusy() || W.riding || tRun) return;
  if (!st.woke) { tourWow(); return; }
  if (st.rounds < 3) { startRound(st.rounds + 1); return; }
  if (!tourPartTwo()) { W.hitGong(); sfxGong(); sayT(`🏆 ${x.soon1}`, 5000); return; }
  if (st.rounds < T_ROUNDS) { startRound(st.rounds + 1); return; }
  if (st.daily === todayKey()) { W.hitGong(); sfxGong(); sayT(`🏆 ${x.dailyDone}`, 5000); return; }
  startRound('daily');
}
// The wow: GONNNG! the flags shoot up, the friends pop into the stands, fireworks; then the hero steps up.
function tourWow() {
  const st = tourState(), x = tox(), W = tourW();
  partState('J28');
  st.woke = true;
  saveGame();
  playSinceWord = 0;
  W.hitGong(); sfxGong(); setTimeout(sfxFanfare, 500);
  W.fillStands();
  W.focus(5.5);
  sayT(`🥁 ${x.wow}`, 7000);
  tBusyUntil = performance.now() + 6500;
  for (let i = 0; i < 5; i++) setTimeout(() => { if (!game) return; sfxFirework2(); const at = { x: TOUR_ARENA.x + (Math.random() - 0.5) * 12, y: 6 + Math.random() * 3, z: TOUR_ARENA.z + (Math.random() - 0.5) * 12 }; for (const c of [['#ff5a5a', '#ffe14a'], ['#5aa0ff', '#ffffff'], ['#7aff8a', '#ff7ad8']][i % 3]) scene3D.particleBurst(at, c, 26); }, 900 + i * 500);
  setTimeout(() => { if (game) { launchConfetti(); sfxClap(); W.cheer(2); } }, 3400);
  setTimeout(() => { if (!game || tRun) return; sayT(`🎙️ ${x.intro(childName())}`, 4500); }, 6600);
  setTimeout(() => { if (game && !tRun && !spellContext) startRound(1); }, 9800);
}
// A round: the gong, Alaric announces it, then three words in a row (the window opens by itself each time).
function startRound(r) {
  const st = tourState(), x = tox(), W = tourW();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!W.riding) W.start();
  tRun = { r, k: 0, pts: 0, used: [] };
  W.hitGong(); sfxGong();
  playSinceWord = 0;
  newsTarget = null; updateMapPins();
  // Session 2's gag: the sheep falls asleep during round 4; the gong of round 5 wakes it up (it leaps into the air).
  if (r === 5 && W.fan.sheep.sleep) {
    W.sheepLeap(); sfxBaa(); setTimeout(sfxBaa, 300); setTimeout(sfxBoing, 200);
    sayT(`🐑 ${x.sheepGag2}`, 5500);
    tBusyUntil = performance.now() + 4800;
    setTimeout(() => { if (game && tRun?.r === r) { sayT(`🏆 ${x.roundSay[r - 1]}`, 5000); tBusyUntil = performance.now() + 3200; } }, 4600);
    setTimeout(() => openTWord(), 8000);
    return;
  }
  sayT(`🏆 ${r === 'daily' ? x.dailySay : x.roundSay[r - 1]}`, 5500);
  tBusyUntil = performance.now() + 3400;
  if (r === 4 && !st.sheepGag) {
    st.sheepGag = true; saveGame();
    setTimeout(() => { if (!game || tRun?.r !== 4) return; W.sheepSleep(true); sfxSnore(); setTimeout(sfxSnore, 1400); sayT(`💤 ${x.sheepGag}`, 5000); }, 3800);
    tBusyUntil = performance.now() + 7600;
    setTimeout(() => openTWord(), 8000);
    return;
  }
  setTimeout(() => openTWord(), 3800);
}
// The words missed this month (spaced repetition): the most missed first, now and then another one.
function tourMissed(used) {
  const stats = progress.wordStats ?? {}, since = Date.now() - 31 * 864e5, key = (w) => `${lang}:${w.id ?? w.word}`;
  const list = (WORDS[lang] ?? []).filter((w) => { const s = stats[key(w)]; return s && s.wrong > 0 && (s.lastSeen ?? 0) >= since && !used.includes(w.word) && !isSentence(w); });
  list.sort((a, b) => stats[key(b)].wrong - stats[key(a)].wrong);
  return list[Math.floor(Math.random() * Math.min(4, list.length))] ?? null;
}
function openTWord() {
  const W = tourW(), x = tox(), run = tRun;
  if (!game || !run || spellContext || !$('#spell-modal').hidden || !W?.riding) return;
  tWait = 0;
  const r = run.r, k = run.k + 1;
  const golden = GOLD_AT[r] === k;
  let word = null, miss = false;
  if (r === 'daily' || r >= 4) { word = (r !== 'daily' || Math.random() < 0.6) ? tourMissed(run.used) : null; miss = !!word; }
  word ??= pickWord(levelAt(r === 1 || r === 2 ? 0 : 1));
  run.used.push(word.word);
  spellContext = { type: 'tword', word, tries: 0, lead: miss ? x.missLead : x.lead, golden, goldTitle: x.goldTitle, goldInstr: x.goldInstr };
  openSpellModal(r === 'daily' ? x.dailyTitle(k, PER_ROUND) : x.wordTitle(r, k, PER_ROUND), x.wordInstr, '🏆');
}
function tourSpelled(ctx) {
  const x = tox(), st = tourState(), W = tourW(), run = tRun;
  const copied = !!ctx.copyMode, first = ctx.tries === 1 && !copied && !ctx.hwMissed;
  let pts = copied ? POINTS.copied : first ? POINTS.first : POINTS.retry;
  if (ctx.golden) pts *= 2;
  if (run) { run.pts += pts; run.k++; }
  if (run && run.r !== 'daily') { if (run.r <= 3) st.pts1 += pts; else st.pts2 += pts; }
  saveGame();
  const total = run ? (run.r === 'daily' ? run.pts : run.r <= 3 ? st.pts1 : st.pts2) : pts;
  const comment = x.comments[Math.floor(Math.random() * x.comments.length)];
  const text = `🎙️ ${ctx.golden ? x.goldWon(pts) : comment} ${x.points(pts, total)}`;
  return { text, say: `${ctx.golden ? x.goldWon(pts).replace(/^\S+ /, '') : comment} ${x.points(pts, total)}`, emoji: '🏆', after: () => {
    playSinceWord = 0;
    W.cheer(1.6); sfxClap(); setTimeout(sfxClap, 500); W.talkT = 1.2;
    if (scene3D.pet?.tamed) setTimeout(sfxBark, 300);
    if (Math.random() < 0.5) setTimeout(sfxBaa, 400);
    if (ctx.golden) { launchConfetti(); for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.2), i % 2 ? '#fff4c0' : '#ffd34a', 22), i * 180); }
    if (!run || tRun !== run) return;
    if (run.k < PER_ROUND) { tBusyUntil = performance.now() + 1800; setTimeout(() => { if (tRun === run) openTWord(); }, 2000); return; }
    endRound(run);
  } };
}
function endRound(run) {
  const st = tourState(), x = tox(), W = tourW(), r = run.r;
  if (r === 'daily') {
    st.daily = todayKey();
    const rec = run.pts > (st.best ?? 0);
    st.best = Math.max(st.best ?? 0, run.pts);
    saveGame();
    tBusyUntil = performance.now() + 3000;
    setTimeout(() => { if (!game) return; sfxFanfare(); sayT(`🏆 ${x.dailyEnd(run.pts, st.best)}${rec ? ` ${x.record}` : ''}`, 6000); if (rec) { launchConfetti(); W.cheer(2.5); } finishRun(); }, 1500);
    return;
  }
  st.rounds = Math.max(st.rounds, r);
  progress.stars += 2; game.starsEarned += 2; updateGameUI();
  saveGame();
  const cup = CUP_AFTER[r];
  if (r === 1 && !st.ferGag) {
    // The gag: Fer claps so hard (BONG! BONG!) that he falls over backwards. BOUM! Then he gets up again.
    st.ferGag = true; saveGame();
    tBusyUntil = performance.now() + 9000;
    setTimeout(() => { if (!game) return; W.fan.fer.hop = 1.2; sfxBonk(); setTimeout(sfxBonk, 300); setTimeout(() => { W.ferFall(); sfxBoum(); scene3D.screenShake?.(0.1); scene3D.particleBurst({ x: W.fan.fer.base.x + TOUR_ARENA.x, y: W.fan.fer.base.y + W.gy + 0.4, z: W.fan.fer.base.z + TOUR_ARENA.z }, '#d8cfa8', 24); }, 700); sayT(`🤖 ${x.ferGag}`, 5500); }, 800);
    setTimeout(() => { if (!game) return; sfxRobot(); sayT(`🤖 ${x.ferGag2}`, 4500); }, 5200);
    setTimeout(() => { if (tRun === run) startRound(2); }, 9300);
    return;
  }
  if (cup) {
    tBusyUntil = performance.now() + 7500;
    setTimeout(() => { if (game && tRun === run) { W.cupCeremony(cup, 4.5); sfxStarUp(); } }, 900);
    return; // (onCupDone goes on)
  }
  tBusyUntil = performance.now() + 2500;
  setTimeout(() => { if (tRun === run) startRound(r + 1); }, 2600);
}
// The cup is in the hero's hands: fanfare, confetti, the crowd; then it goes to the cottage.
function tourCupCaught(kind) {
  const st = tourState(), x = tox(), W = tourW();
  if (!st.cups.includes(kind)) st.cups.push(kind);
  progress.stars += kind === 'gold' ? 10 : kind === 'silver' ? 6 : 4; game.starsEarned += kind === 'gold' ? 10 : kind === 'silver' ? 6 : 4;
  saveGame(); updateGameUI(); applyTourLook();
  sfxFanfare(); setTimeout(sfxVictory, 700); launchConfetti(); sfxClap(); setTimeout(sfxClap, 600);
  W.cheer(3);
  if (scene3D.pet?.tamed) { scene3D.pet.joy?.(); setTimeout(sfxBark, 400); }
  for (let i = 0; i < 4; i++) setTimeout(() => { if (!game) return; sfxFirework2(); const at = scene3D.player.position.clone(); at.x += (Math.random() - 0.5) * 8; at.y += 5 + Math.random() * 2; at.z += (Math.random() - 0.5) * 8; scene3D.particleBurst(at, ['#ffd34a', '#ff7ad8', '#5aa0ff', '#7aff8a'][i], 26); }, 300 + i * 400);
  sayT(`🏆 ${x.cupWon[kind]}`, 5500);
}
function tourCupDone(kind) {
  const st = tourState(), x = tox(), run = tRun;
  if (!run) return;
  if (kind === 'silver') { setTimeout(() => { if (tRun === run) startRound(6); }, 1200); return; }
  queueTMsg(`🏠 ${x.cupHome}`, undefined, null, null, 'home');
  if (kind === 'bronze' && !st.done1Said) { st.done1Said = true; saveGame(); queueTMsg(`🏆 ${x.done1}`, undefined, null, null, 'done1'); }
  if (kind === 'gold' && !st.done2Said) { st.done2Said = true; saveGame(); queueTMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2'); }
  finishRun();
  if (kind === 'bronze' && tourPartTwo()) onTourPartTwo(true);
}
// Off the stage: in front of it, next to the gong.
function finishRun() {
  const W = tourW();
  tRun = null;
  if (W?.riding) {
    W.stop();
    const p = W.gongObj.worldPos;
    scene3D.teleport(p.x + 0.6, p.z + 0.6, FACE_T);
    scene3D.pet?.catchUp?.();
  }
}
function onTourPartTwo(force = false) {
  const st = game?.tourney;
  if (!st || st.rounds < 3 || tP2Said) return;
  tP2Said = true;
  if (st.rounds >= T_ROUNDS && !force) return;
  if (st.rounds < T_ROUNDS) queueTMsg(`🥁 ${tox().partTwo}`, undefined, 'pop', 'tgong', 'p2');
}
function tickTourney(dt) {
  const W = tourW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J28');
  setupCupShelf();
  tourSync();
  const st = tourState(), x = tox();
  if (tourPartTwo()) onTourPartTwo();
  applyTourLook();
  // Taken off the stage (the bed, a portal…): the round is dropped, the rounds already won stay won.
  if (tRun && !W.riding && !spellContext && $('#spell-modal').hidden) tRun = null;
  // On the stage, a word left without an answer comes back.
  if (tRun && W.riding && !tourBusy() && !spellContext && $('#spell-modal').hidden && performance.now() > tBusyUntil) {
    tWait += dt;
    if (tWait > 6) openTWord();
  } else tWait = 0;
  // Rien de muet: the gong and the cups say what they are for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !tourBusy() && !spellContext && !W.riding && $('#news-modal').hidden;
  const dwell = (key, pos, r, line, cool = 30) => {
    tCool[key] -= dt;
    tDwell[key] = free && pos && Math.hypot(p.x - pos.x, p.z - pos.z) < r ? tDwell[key] + dt : 0;
    if (tDwell[key] > 0.8 && tCool[key] <= 0) { tCool[key] = cool; tDwell[key] = 0; if (line) sayT(line, 5000); }
  };
  const gongLine = !st.woke ? `🥁 ${x.gongSay}` : st.rounds < 3 ? `🥁 ${x.gongNext}` : !tourPartTwo() ? `🏆 ${x.soon1}` : st.rounds < T_ROUNDS ? `🥁 ${x.gongP2}` : st.daily === todayKey() ? `🏆 ${x.dailyDone}` : `🥁 ${x.dailyGo}`;
  dwell('gong', W.gongObj.worldPos, 2.2, gongLine);
  const so = cupShelf3D?.userData.obj;
  dwell('shelf', so?.active ? so.worldPos : null, 1.6, `🏆 ${x.shelfSay(cupList())}`, 60);
  if (tMsgs.length && !mineBusy() && !spellContext && !world && !W.riding && performance.now() > tBusyUntil && performance.now() - Math.max(defiMsgAt, tSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = tMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    tSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
function setupTourney() {
  const W = tourW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onPop = (f) => { sfxPop(); scene3D.particleBurst({ x: f.base.x + TOUR_ARENA.x, y: f.base.y + W.gy + 0.8, z: f.base.z + TOUR_ARENA.z }, ['#ffd34a', '#ff7ad8', '#5aa0ff', '#7aff8a'][Math.floor(Math.random() * 4)], 12); if (/sheep|goat/.test(f.key)) sfxBaa(); };
  W.onCupCaught = (k) => tourCupCaught(k);
  W.onCupDone = (k) => tourCupDone(k);
}
// The journal: the two parts, the rounds and the points, the cups in the cottage, the record of the day.
function tourLines() {
  const st = game?.tourney, x = tox(), dx = dtx();
  if (!game || !tourW()) return [];
  if (!st?.woke) return [`🏆 ${x.name} : ${x.notYet}`];
  const two = tourPartTwo();
  const p1 = st.rounds >= 3 ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.rounds >= T_ROUNDS ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🏆 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(Math.min(3, st.rounds), 3, st.pts1)];
  if (two && st.rounds >= 3) l.push(x.lines2(Math.max(0, st.rounds - 3), 3, st.pts2));
  if (st.cups.length) l.push(x.linesCups(cupList()));
  if (st.best) l.push(x.linesBest(st.best));
  return l;
}
function tourSpeech() {
  const l = tourLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.').replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== DUEL À DEUX (OU CONTRE LE CHIEN) (J29) ===== */
// In the tournament's arena, the duel screen. The wow: TCHAC! the screen flashes DUEL!, sparks and a fanfare. Then a
// little window: two players on the same iPad (each picks an animal, the second gives his age: his words are of his
// age, and they do not count in the child's statistics) or the duel against the dog (he barks the letters; tuned so
// that the child wins often; the gag: he writes OS). Seven rounds, a word each, the 4th is the crazy round (the
// letters dance). At the end both win something: the crown (costume « Champion du duel ») and the hat of courage.
// Session 2: the team mode at night: a wave of zombies walks to the stage, each word sends one flying (a lightning
// bolt); with the dog, he steals a sock now and then (the zombie hops away). A rematch in one button.
const dux = () => DUX[lang] ?? DUX.fr;
const duelW = () => scene3D?.duel ?? null;
const duelPartTwo = () => releasePart(29) === 2;
function duelState() {
  return (game.duel ??= { woke: false, duels: 0, wins: 0, teams: 0, prizes: [], dogHat: null, socks: 0, osGag: false, sockGag: false, done1Said: false, done2Said: false, p1: 'fox', p2: 'panda', p2age: 6 });
}
let dMsgs = [], dGame = null, dP2Said = false, dSaidAt = 0, dBusyUntil = 0, dWait = 0, dRun = null, dDwell = 0, dCool = 0, dMenuOpen = false, dogHat3D = null;
function queueDMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) dMsgs = dMsgs.filter((m) => m.key !== key); dMsgs.push({ text, say, sfx, show, key }); }
function sayD(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); dSaidAt = performance.now(); }
const duelBusy = () => mineBusy(true) || performance.now() < dBusyUntil || !!duelW()?.prizeFly || dMenuOpen;
const duelDog = () => (game?.pet?.tamed ? game.pet.name : dux().dogDefault);
const d_avatar = (k) => AVATARS.find((a) => a.k === k) ?? AVATARS[0];
function d_levelForAge(age) {
  const ladder = AGE_LADDER[lang] ?? AGE_LADDER.fr;
  return ladder[Math.min(AGE_START[lang]?.[age] ?? 0, ladder.length - 1)];
}
function d_sfxTchac() { playNoise({ type: 'highpass', freq: 1200, q: 0.6, volume: 0.22, duration: 0.25 }); playTone(110, 0.5, 'square', 0.06, 0, 55); [196, 196, 196, 262].forEach((f, i) => playTone(f, 0.12, 'square', 0.05, 0.3 + i * 0.11)); }
function d_sfxZap() { playNoise({ type: 'highpass', freq: 2200, q: 0.8, volume: 0.18, duration: 0.3 }); playTone(1400, 0.3, 'sawtooth', 0.04, 0, 200); }
function d_sfxGrr() { playTone(90, 0.5, 'sawtooth', 0.05, 0, 70); }
function duelSync() {
  const W = duelW();
  if (!W || dGame === game) return;
  dGame = game; dMsgs = []; dP2Said = false; dBusyUntil = 0; dWait = 0; dRun = null; dMenuOpen = false;
  if (W.riding) W.stop();
  W.hideOther(); W.clearWave(); W.setView({ mode: 'off', sub: '' });
  if (scene3D) { scene3D.duelNight = false; if (scene3D.zombies) scene3D.zombies.hold = false; }
  $('#duel-modal').hidden = true;
}
// The real dog keeps his prize (the hat of courage, or the crown) on his head.
function applyDogHat() {
  const pet = scene3D?.pet, kind = game?.duel?.dogHat ?? null, head = pet?.mesh?.userData.parts?.head;
  const key = `${kind}|${pet?.mesh?.uuid}`;
  if (dogHat3D?.userData.key === key) return;
  dogHat3D?.parent?.remove(dogHat3D); dogHat3D = null;
  if (!kind || !head || !game?.pet?.tamed) return;
  dogHat3D = buildPrize(kind);
  dogHat3D.userData = { dynamic: true, key };
  dogHat3D.position.set(0, scene3D.flame?.dogHat ? 0.47 : 0.18, -0.02); dogHat3D.scale.setScalar(0.85);
  head.add(dogHat3D);
}
function duelTouch() {
  duelSync();
  const st = duelState(), W = duelW();
  if (duelBusy() || W.riding || dRun) return;
  if (!st.woke) { duelWow(); return; }
  openDuelMenu();
}
// The wow: TCHAC! the screen flashes DUEL!, sparks fly from both sides, a fanfare; then the window to choose.
function duelWow() {
  const st = duelState(), x = dux(), W = duelW();
  partState('J29');
  st.woke = true;
  saveGame();
  playSinceWord = 0;
  W.wow(); W.focus(5);
  d_sfxTchac(); setTimeout(d_sfxFanfare2, 700);
  sayD(`⚡ ${x.wow}`, 7000);
  dBusyUntil = performance.now() + 6000;
  const side = (k) => ({ x: D_BOARD.x + Math.cos(FACE_T) * k * 1.8, y: W.gy + D_BOARD_Y + 0.6, z: D_BOARD.z - Math.sin(FACE_T) * k * 1.8 });
  for (let i = 0; i < 6; i++) setTimeout(() => { if (!game) return; d_sfxZap(); scene3D.particleBurst(side(i % 2 ? 1 : -1), i % 2 ? '#ff7a5a' : '#7ab8ff', 26); scene3D.particleBurst(side(i % 2 ? 1 : -1), '#ffe14a', 14); }, 300 + i * 380);
  setTimeout(() => { if (game) { launchConfetti(); sfxClap(); if (scene3D.pet?.tamed) sfxBark(); } }, 2600);
  setTimeout(() => { if (game && !dRun) openDuelMenu(); }, 6200);
}
function d_sfxFanfare2() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => playTone(f, i === 6 ? 0.45 : 0.13, 'square', 0.04, i * 0.12)); }
// The little window: buttons only (everything said aloud).
function d_duelModal(title, say, buttons, grid = false) {
  const m = $('#duel-modal');
  $('#duel-title').textContent = title;
  $('#duel-say').textContent = say;
  const box = $('#duel-buttons');
  box.className = `duel-buttons${grid ? ' is-grid' : ''}`;
  box.replaceChildren(...buttons.map(([label, fn, key]) => { const b = el('button', 'btn duel-btn', label); b.type = 'button'; if (key) b.dataset.k = key; b.addEventListener('click', () => { sfxPop(); fn(); }); return b; }));
  m.hidden = false;
  dMenuOpen = true;
  speak(say, 0.95);
}
function d_closeDuelModal() { $('#duel-modal').hidden = true; dMenuOpen = false; }
function openDuelMenu() {
  const x = dux();
  if (duelPartTwo() && game.duel?.duels) {
    d_duelModal(x.menuTitle, x.choose2, [[x.btnTeamTwo, () => d_pickAnimals(true, 'team'), 'team2'], [x.btnTeamDog, () => d_pickAnimals(false, 'team'), 'teamdog'], [x.btnDuelTwo, () => d_pickAnimals(true, 'duel'), 'duel2'], [x.btnDuelDog, () => d_pickAnimals(false, 'duel'), 'dueldog']]);
  } else d_duelModal(x.menuTitle, x.choose, [[x.btnTwo, () => d_pickAnimals(true, 'duel'), 'duel2'], [x.btnDog, () => d_pickAnimals(false, 'duel'), 'dueldog']]);
}
// Each player picks an animal; the second player gives his age.
function d_pickAnimals(two, kind) {
  const st = duelState(), x = dux();
  const animals = (skip, then) => AVATARS.filter((a) => a.k !== skip).map((a) => [`${a.e}`, () => then(a.k), a.k]);
  d_duelModal(x.menuTitle, x.pickP1(childName()), animals(null, (k1) => {
    st.p1 = k1;
    if (!two) { d_closeDuelModal(); saveGame(); startDuelRun(kind, false); return; }
    d_duelModal(x.menuTitle, x.pickP2, animals(k1, (k2) => {
      st.p2 = k2;
      d_duelModal(x.menuTitle, x.pickAge, AGES.map((a) => [String(a), () => { st.p2age = a; d_closeDuelModal(); saveGame(); startDuelRun(kind, true); }, `age${a}`]));
    }), true);
  }), true);
}
function d_playerLabel(i, run = dRun) {
  const st = duelState(), x = dux();
  if (i === 0) return `${d_avatar(st.p1).e} ${childName() || x.p1}`;
  return run?.two ? `${d_avatar(st.p2).e} ${x.p2}` : `🐶 ${duelDog()}`;
}
const d_plainName = (i, run = dRun) => d_playerLabel(i, run).replace(/^\S+ /, '');
function d_drawDuel() {
  const W = duelW(), run = dRun, st = duelState(), x = dux();
  if (!W || !run) return;
  const a = { e: d_avatar(st.p1).e, name: childName() || x.p1, sc: run.sc[0] };
  const b = run.two ? { e: d_avatar(st.p2).e, name: x.p2, sc: run.sc[1] } : { e: '🐶', name: duelDog(), sc: run.sc[1] };
  if (run.kind === 'team') W.setView({ mode: 'team', a, b, turn: run.turn, title: lang === 'fr' ? '🧟 ÉQUIPE' : '🧟 TEAM', left: run.left, dogLetters: '' });
  else W.setView({ mode: 'duel', a, b, turn: run.turn, title: run.r === D_CRAZY ? (lang === 'fr' ? '🌀 MANCHE FOLLE' : '🌀 D_CRAZY ROUND') : (lang === 'fr' ? `MANCHE ${Math.min(run.r, D_ROUNDS)}/${D_ROUNDS}` : `ROUND ${Math.min(run.r, D_ROUNDS)}/${D_ROUNDS}`), dogLetters: '' });
}
// The duel (or the team game) starts: on the stage, the hero on the left, the other player (or the dog) on the right.
function startDuelRun(kind, two) {
  const st = duelState(), x = dux(), W = duelW();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  W.start();
  W.setOther(two ? 'animal' : 'dog', st.p2);
  if (!two && scene3D.pet?.mesh) scene3D.pet.mesh.visible = false; // (the dog is on the stage)
  dRun = { kind, two, r: 1, turn: 0, sc: [0, 0], k: 0, words: 0, left: 0, dogPlan: [], total: 0 };
  newsTarget = null; updateMapPins();
  playSinceWord = 0;
  if (kind === 'team') { d_startTeam(); return; }
  // The dog's results, tuned so that the child wins often: OS in round 2 the first time (the gag), then mostly 5s.
  dRun.dogPlan = Array.from({ length: D_ROUNDS }, (_, i) => (i === 1 && !st.osGag ? 'os' : ['ok', 'retry', 'retry', 'os', 'ok', 'retry'][Math.floor(Math.random() * 6)]));
  d_drawDuel();
  d_sfxTchac();
  sayD(`⚔️ ${x.start(d_plainName(0), d_plainName(1))}`, 6000);
  dBusyUntil = performance.now() + 4500;
  setTimeout(() => { if (dRun) nextDuelTurn(); }, 4700);
}
function nextDuelTurn() {
  const run = dRun, x = dux(), W = duelW();
  if (!run || !game) return;
  d_drawDuel();
  if (run.turn === 0) {
    const crazy = run.r === D_CRAZY;
    sayD(`${crazy ? '🌀' : '⚔️'} ${x.roundSay(run.r, D_ROUNDS)} ${crazy ? `${x.crazy} ` : ''}${x.turn(d_plainName(0))}`, 5000);
    if (crazy) { sfxBoing(); setTimeout(sfxBoing, 250); }
    dBusyUntil = performance.now() + 3000;
    setTimeout(() => openDuelWord(0), crazy ? 4200 : 3000);
    return;
  }
  if (run.two) { sayD(`⚔️ ${x.turn(d_plainName(1))}`, 3500); dBusyUntil = performance.now() + 1800; setTimeout(() => openDuelWord(1), 2000); return; }
  d_dogTurn();
}
function openDuelWord(who) {
  const run = dRun, x = dux(), st = duelState();
  if (!game || !run || spellContext || !$('#spell-modal').hidden || !duelW()?.riding) return;
  dWait = 0;
  const guest = who === 1;
  const team = run.kind === 'team';
  const word = guest ? pickWord(d_levelForAge(st.p2age), { programme: false }) : pickWord(levelAt(0));
  const crazy = !team && run.r === D_CRAZY;
  const name = d_playerLabel(who);
  spellContext = { type: team ? 'dteam' : 'dword', word, tries: 0, guest, who, crazy, lead: x.lead(d_plainName(who)) };
  openSpellModal(team ? x.teamTitle(run.total - run.left + 1, run.total, name) : crazy ? x.crazyTitle(name) : x.wordTitle(run.r, D_ROUNDS, name), crazy ? x.crazyInstr : team ? x.teamInstr : x.wordInstr, team ? '🧟' : crazy ? '🌀' : '⚔️');
}
function duelSpelled(ctx) {
  const x = dux(), run = dRun, W = duelW();
  const copied = !!ctx.copyMode, first = ctx.tries === 1 && !copied && !ctx.hwMissed;
  const pts = copied ? POINTS_D.copied : first ? POINTS_D.first : POINTS_D.retry;
  if (run) { run.sc[ctx.who] += pts; run.words += ctx.who === 0 ? 1 : 0; }
  const text = x.scored(d_plainName(ctx.who), pts, run ? run.sc[ctx.who] : pts);
  return { text: `⚔️ ${text}`, say: text, emoji: '⚔️', after: () => {
    playSinceWord = 0;
    sfxClap(); d_drawDuel();
    scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2), ctx.who ? '#ff7a5a' : '#7ab8ff', 20);
    if (!run || dRun !== run) return;
    duelAdvance();
  } };
}
function duelAdvance() {
  const run = dRun;
  if (!run) return;
  if (run.turn === 0) run.turn = 1;
  else { run.turn = 0; run.r++; }
  d_drawDuel();
  dBusyUntil = performance.now() + 1600;
  if (run.r > D_ROUNDS) { setTimeout(() => { if (dRun === run) endDuel(); }, 1500); return; }
  setTimeout(() => { if (dRun === run) nextDuelTurn(); }, 1700);
}
// The dog's turn: he barks the letters (they appear on the screen), then the result. Never far ahead of the child.
function d_dogTurn() {
  const run = dRun, x = dux(), W = duelW(), st = duelState(), dog = duelDog();
  let plan = run.dogPlan[run.r - 1] ?? 'retry';
  const val = { ok: POINTS_D.first, retry: POINTS_D.retry, os: 0 };
  while (plan !== 'os' && run.sc[1] + val[plan] > run.sc[0] + (run.r === D_ROUNDS ? -1 : 5)) plan = plan === 'ok' ? 'retry' : 'os';
  const word = pickWord(levelAt(0), { programme: false });
  const letters = plan === 'os' ? (lang === 'en' ? ['b', 'o', 'n', 'e'] : ['o', 's']) : [...word.word.replace(/[^\p{L}]/gu, '')].slice(0, 9);
  sayD(`🐶 ${x.dogTurn(dog)}`, 3500);
  dBusyUntil = performance.now() + 99999;
  W.dogHop = 0.6; sfxBark();
  setTimeout(() => {
    if (dRun !== run) return;
    speak(x.dogLetters(dog, letters.map((l) => `${lang === 'fr' ? 'Ouaf' : 'Woof'}, ${l.toUpperCase()}`).join(' ; ')), 1.0);
    W.onDogDone = () => {
      if (dRun !== run) return;
      const pts = val[plan];
      run.sc[1] += pts;
      d_drawDuel();
      if (plan === 'os') {
        st.osGag = true; saveGame();
        sfxBoing(); setTimeout(sfxBark, 200); setTimeout(sfxBark, 450);
        sayD(`🦴 ${x.dogOs(dog)}`, 6500);
        W.dogHop = 1.4;
        dBusyUntil = performance.now() + 6200;
        setTimeout(() => { if (dRun === run) duelAdvance(); }, 6200);
        return;
      }
      sfxClap(); setTimeout(sfxBark, 200);
      sayD(`🐶 ${plan === 'ok' ? x.dogOk(dog, pts, run.sc[1]) : x.dogRetry(dog, pts, run.sc[1])}`, 4500);
      dBusyUntil = performance.now() + 4200;
      setTimeout(() => { if (dRun === run) duelAdvance(); }, 4200);
    };
    W.dogSpell(letters, window.__se?.dogFast ? 0.15 : 0.55);
  }, window.__se?.dogFast ? 800 : 2600);
}
// The end of the duel: the crown for the winner, the hat of courage for the other (both if a tie).
function endDuel() {
  const run = dRun, st = duelState(), x = dux(), W = duelW();
  if (!run) return;
  const [a, b] = run.sc;
  const heroWins = a >= b, tie = a === b;
  st.duels++; if (heroWins && !tie) st.wins++;
  if (tie) st.wins++;
  progress.stars += 8; game.starsEarned += 8;
  saveGame(); updateGameUI();
  d_sfxFanfare2(); setTimeout(sfxVictory, 800); launchConfetti();
  const winner = tie ? null : heroWins ? 0 : 1;
  sayD(`👑 ${x.score(d_plainName(0), a, d_plainName(1), b)} ${tie ? x.tie : x.win(d_plainName(winner))}`, 7000);
  dBusyUntil = performance.now() + 99999;
  W.setView({ title: '👑' });
  const heroPrize = heroWins ? 'crown' : 'courage', otherPrize = tie ? 'crown' : heroWins ? 'courage' : 'crown';
  setTimeout(() => { if (dRun === run) { W.dropPrize(heroPrize, 'hero'); sfxStarUp(); } }, 3500);
  W.onPrize = (kind, who) => {
    if (dRun !== run) return;
    if (who === 'hero') {
      const id = kind === 'crown' ? 'dueler' : 'courage';
      if (!st.prizes.includes(id)) st.prizes.push(id);
      unlockCostume(id); costumeState().current = id; applyCostume(); saveProgress();
      scene3D.player.userData.armsUp = true;
      sfxVictory(); launchConfetti();
      scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 2.2), '#ffd34a', 30);
      sayD(`${kind === 'crown' ? '👑' : '🎩'} ${kind === 'crown' ? x.crownYou : x.courageYou}`, 6000);
      setTimeout(() => { if (dRun === run) { scene3D.player.userData.armsUp = false; W.dropPrize(otherPrize, 'other'); sfxStarUp(); } }, 5200);
      return;
    }
    W.hatOn(kind);
    if (!run.two) { st.dogHat = kind; applyDogHat(); }
    saveGame();
    sfxBoing(); if (!run.two) { sfxBark(); W.dogHop = 1.5; }
    const other = d_plainName(1);
    sayD(`${kind === 'crown' ? '👑' : '🎩'} ${run.two ? (kind === 'crown' ? x.crownP2(other) : x.courageP2(other)) : (kind === 'crown' ? x.crownDog(other) : x.courageDog(other))}`, 5500);
    setTimeout(() => { if (dRun === run) finishDuelRun(true); }, 5200);
  };
}
// Off the stage, in front of the screen; the rematch in one button.
function finishDuelRun(rematch = false) {
  const W = duelW(), run = dRun, st = duelState(), x = dux();
  dRun = null;
  dBusyUntil = 0;
  if (scene3D) { scene3D.duelNight = false; if (scene3D.zombies) scene3D.zombies.hold = false; }
  if (W?.riding) {
    W.stop();
    const p = W.obj.worldPos;
    scene3D.teleport(p.x + 0.4, p.z + 0.4, FACE_T);
  }
  W?.hideOther(); W?.clearWave();
  if (scene3D.pet?.mesh) { scene3D.pet.mesh.visible = true; scene3D.pet.catchUp?.(); }
  W?.setView({ mode: 'off', sub: '' });
  if (run?.kind === 'duel' && !st.done1Said) { st.done1Said = true; saveGame(); queueDMsg(`⚔️ ${duelPartTwo() ? x.partTwo : x.done1}`, undefined, 'victory', duelPartTwo() ? 'dboard' : null, 'done1'); if (duelPartTwo()) dP2Said = true; }
  if (run?.kind === 'team' && !st.done2Said) { st.done2Said = true; saveGame(); queueDMsg(`🤝 ${x.done2}`, undefined, 'victory', null, 'done2'); }
  if (rematch && run) {
    // (the rematch in one button: the same game, the same players)
    d_duelModal(x.endTitle, x.endSay, [[x.btnRematch, () => { d_closeDuelModal(); startDuelRun(run.kind, run.two); }, 'rematch'], [x.btnStop, () => d_closeDuelModal(), 'stop']]);
  }
}
// Session 2: the team mode at night against a wave of zombies.
function d_startTeam() {
  const run = dRun, x = dux(), W = duelW();
  run.total = run.left = run.two ? D_WAVE.two : D_WAVE.solo;
  scene3D.dayTime = 0.68 * 420; scene3D._skyT = 1; scene3D.duelNight = true;
  if (scene3D.zombies) { scene3D.zombies.hold = true; }
  W.spawnWave(run.total);
  d_drawDuel();
  d_sfxGrr(); setTimeout(d_sfxGrr, 500); playTone(220, 0.8, 'sine', 0.06, 0, 110);
  sayD(`🧟 ${x.teamStart(run.total)}`, 6000);
  dBusyUntil = performance.now() + 4500;
  setTimeout(() => { if (dRun === run) nextTeamTurn(); }, 4700);
}
function nextTeamTurn() {
  const run = dRun, x = dux();
  if (!run || !game) return;
  run.turn = run.two ? run.k % 2 : 0;
  d_drawDuel();
  sayD(`🧟 ${x.teamTurn(d_plainName(run.turn))}`, 3500);
  dBusyUntil = performance.now() + 2000;
  setTimeout(() => openDuelWord(run.turn), 2200);
}
function d_teamSpelled(ctx) {
  const x = dux(), run = dRun;
  if (run) { run.k++; if (ctx.who === 0) run.words++; }
  const leftAfter = Math.max(0, (run?.left ?? 1) - 1);
  const text = x.zap(leftAfter);
  return { text: `⚡ ${text}`, say: text, emoji: '⚡', after: () => {
    playSinceWord = 0;
    if (!run || dRun !== run) return;
    const W = duelW();
    if (W.zap(ctx.who)) { d_sfxZap(); setTimeout(sfxWhoosh, 250); }
    run.left = leftAfter;
    d_drawDuel();
    const dogGo = !run.two && run.words % DOG_EVERY === 0 && run.left > 0;
    if (dogGo) { dBusyUntil = performance.now() + 5200; setTimeout(() => { if (dRun === run) d_dogSock(); }, 1600); return; }
    d_teamNext();
  } };
}
function d_teamNext() {
  const run = dRun;
  if (!run) return;
  if (run.left <= 0) { dBusyUntil = performance.now() + 2000; setTimeout(() => { if (dRun === run) d_endTeam(); }, 1800); return; }
  dBusyUntil = performance.now() + 1800;
  setTimeout(() => { if (dRun === run) nextTeamTurn(); }, 1900);
}
// The gag: the dog steals a zombie's sock; the zombie runs away hopping on one foot.
function d_dogSock() {
  const run = dRun, x = dux(), W = duelW(), st = duelState();
  if (!W.dogSteal()) { d_teamNext(); return; }
  sfxBark(); setTimeout(sfxBark, 250);
  W.onSock = () => {
    if (dRun !== run) return;
    sfxBoing(); setTimeout(sfxBoing, 300); d_sfxGrr();
    run.left = Math.max(0, run.left - 1);
    st.socks++; saveGame();
    d_drawDuel();
    sayD(`🧦 ${st.sockGag ? x.dogSock2(duelDog()) : x.dogSock(duelDog())}`, 5000);
    st.sockGag = true;
    dBusyUntil = performance.now() + 3800;
    setTimeout(() => { if (dRun === run) d_teamNext(); }, 3800);
  };
}
function d_endTeam() {
  const run = dRun, st = duelState(), x = dux(), W = duelW();
  st.teams++;
  progress.stars += 15; game.starsEarned += 15;
  saveGame(); updateGameUI();
  d_sfxFanfare2(); setTimeout(sfxVictory, 700); launchConfetti(); setTimeout(launchConfetti, 600);
  if (!run.two) { sfxBark(); W.dogHop = 2; }
  for (let i = 0; i < 4; i++) setTimeout(() => { if (!game) return; sfxFirework2(); const at = scene3D.player.position.clone(); at.x += (Math.random() - 0.5) * 8; at.y += 5 + Math.random() * 2; at.z += (Math.random() - 0.5) * 8; scene3D.particleBurst(at, ['#ffd34a', '#ff7ad8', '#5aa0ff', '#7aff8a'][i], 26); }, 300 + i * 400);
  sayD(`🌅 ${x.teamWin}`, 6000);
  dBusyUntil = performance.now() + 99999;
  setTimeout(() => { if (scene3D) { scene3D.dayTime = 0.01 * 420; scene3D._skyT = 1; scene3D.duelNight = false; } }, 1500);
  setTimeout(() => { if (dRun !== run) return; sayD(`⭐ ${x.teamPrize(run.two ? null : duelDog())}`, 5000); }, 5200);
  setTimeout(() => { if (dRun === run) finishDuelRun(true); }, 9800);
}
function onDuelPartTwo() {
  const st = game?.duel;
  if (!st?.duels || dP2Said || st.teams) return;
  dP2Said = true;
  queueDMsg(`🧟 ${dux().partTwo}`, undefined, 'pop', 'dboard', 'p2');
}
function tickDuel(dt) {
  const W = duelW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J29');
  duelSync();
  applyDogHat();
  const st = duelState(), x = dux();
  if (duelPartTwo()) onDuelPartTwo();
  const lab = W.obj.labelText !== `⚔️ ${x.board}`; if (lab) { W.obj.labelText = `⚔️ ${x.board}`; scene3D.setSpotMaterial(W.obj, 'talk', W.obj.labelText); }
  // Taken off the stage (the bed, a portal…): the game is dropped.
  if (dRun && !W.riding && !spellContext && $('#spell-modal').hidden) finishDuelRun(false);
  // On the stage, a word left without an answer comes back.
  if (dRun && W.riding && !duelBusy() && !W.dogBusy && !W.dogRun && !spellContext && $('#spell-modal').hidden && performance.now() > dBusyUntil) {
    dWait += dt;
    if (dWait > 6) openDuelWord(dRun.kind === 'team' ? dRun.turn : dRun.turn);
  } else dWait = 0;
  // Rien de muet: the screen says what it is for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, free = !world && !duelBusy() && !spellContext && !W.riding && $('#news-modal').hidden && !dRun;
  dCool -= dt;
  const bp = W.obj.worldPos;
  dDwell = free && Math.hypot(p.x - bp.x, p.z - bp.z) < 2.2 ? dDwell + dt : 0;
  if (dDwell > 0.8 && dCool <= 0) {
    dCool = 30; dDwell = 0;
    sayD(`⚔️ ${!st.woke ? x.boardSay : !st.duels ? x.boardSay : !duelPartTwo() ? x.soon1 : !st.teams ? x.partTwo : x.again}`, 5000);
  }
  if (dMsgs.length && !mineBusy() && !spellContext && !world && !W.riding && !dMenuOpen && performance.now() > dBusyUntil && performance.now() - Math.max(defiMsgAt, dSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = dMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    dSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
function setupDuel() {
  const W = duelW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onBark = () => { sfxBark(); };
}
// The journal: the two parts, the duels and wins, the zombie waves, the prizes, the socks.
function duelLines() {
  const st = game?.duel, x = dux(), dx = dtx();
  if (!game || !duelW()) return [];
  if (!st?.woke) return [`⚔️ ${x.name} : ${x.notYet}`];
  const two = duelPartTwo();
  const p1 = st.duels ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.teams ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`⚔️ ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.duels, st.wins)];
  if (two && st.duels) l.push(x.lines2(st.teams));
  const pr = (st.prizes ?? []).map((k) => (k === 'dueler' ? x.crownName : x.courageName));
  if (pr.length) l.push(x.linesPrize(pr.join(', ')));
  if (st.socks) l.push(x.linesSocks(duelDog(), st.socks));
  return l;
}
function duelSpeech() {
  const l = duelLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/ · \S+ /g, '. ').replace(/·/g, '.')).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE REPORT CARD AND THE MEDALS (J30) ===== */
// In the tournament's arena, the medal podium. The wow: "Rrrou, rrrou!" the carrier pigeon flies in with the report
// card, TADAAA! the friends fill the stands, Alaric reads it aloud (words learnt and written, zombies, places, stars,
// feathers, cups). Session 1: seven funny medals, one word each, the hero on the top step; the chocolate one is gobbled
// up by the dog (the gag), the pigeon brings another. Session 2: five medals to win, each with its goal in sight on the
// board and in the report card ("Kangaroo: jump 15 times"); a medal won is collected at the podium with one word; the
// podium also gives long words and lightning words for the goals that need words. The medals are worn on the outfit.
// Every Sunday, the report card of the week (and a word for the medal of the week); a summary in the parents' corner.
const mdx = () => MDX[lang] ?? MDX.fr;
const medW = () => scene3D?.medals ?? null;
const medPartTwo = () => releasePart(30) === 2;
function medState() {
  return (game.medals ??= { woke: false, got1: [], p1Done: false, ids2: null, n: {}, ready: [], got2: [], weeks: 0, week: '', sunday: false, chocoGag: false, board2: false, done1Said: false, done2Said: false });
}
let bMsgs = [], bGame = null, bP2Said = false, bSaidAt = 0, bBusyUntil = 0, bWait = 0, bRun = null, bDwell = 0, bCool = 0, bOpen = false, chest3D = null, bHugAt = new WeakMap();
function queueBMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) bMsgs = bMsgs.filter((m) => m.key !== key); bMsgs.push({ text, say, sfx, show, key }); }
function sayB(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); bSaidAt = performance.now(); }
const medBusy = () => mineBusy(true) || performance.now() < bBusyUntil || !!medW()?.fly || !!medW()?.pigeonFly || bOpen;
const medDog = () => (game?.pet?.tamed ? game.pet.name : null);
function m_sfxCoo() { [520, 470, 520, 440].forEach((f, i) => playTone(f, 0.16, 'sine', 0.06, i * 0.2, f * 0.9)); }
function m_sfxFanfare() { [523, 523, 523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => playTone(f, i >= 7 ? 0.45 : 0.13, 'square', 0.045, i * 0.13)); }
function m_sfxCrunch() { for (let i = 0; i < 5; i++) playNoise({ type: 'bandpass', freq: 1400 + i * 300, q: 1.2, volume: 0.14, duration: 0.06, delay: i * 0.12 }); }
function m_sfxClink() { playTone(2637, 0.18, 'sine', 0.06); playTone(3136, 0.25, 'sine', 0.05, 0.08); }
// The second session's medals (the dog's medal becomes the magic pen's without a tamed dog).
function med2List() {
  const st = game?.medals;
  if (st?.ids2) return st.ids2.map((id) => BULL2.find((m) => m.id === id) ?? BULL2.find((m) => m.alt?.id === id)?.alt).filter(Boolean);
  return BULL2.map((m) => (m.alt && !game?.pet?.tamed ? m.alt : m));
}
const medName = (id) => mdx().names[id] ?? id;
// Today's report card: what the child has done since the start.
function bulletinStats() {
  const stats = progress.wordStats ?? {};
  let written = 0, longest = '';
  for (const [k, s] of Object.entries(stats)) {
    if (!k.startsWith(`${lang}:`)) continue;
    written += s.correct ?? 0;
    const w = k.slice(lang.length + 1);
    if ((s.correct ?? 0) > 0 && !/\s/.test(w) && w.length > longest.length) longest = w;
  }
  let week = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; week += progress.daily?.[key]?.correct ?? 0; }
  const st = game?.medals;
  return { learnt: Object.keys(progress.mastered ?? {}).length, written, week, longest, zombies: progress.zombiesBeat ?? 0, places: (game?.places ?? []).length, placesN: PLACES.length, stars: progress.stars ?? 0, feathers: (progress.feathers ?? []).length, cups: game?.tourney?.cups?.length ?? 0, medals: (st?.got1.length ?? 0) + (st?.got2.length ?? 0) + (st?.weeks ?? 0) };
}
function statLines(b, weekly = false) {
  const s = mdx().stats;
  const l = [s.learnt(b.learnt), weekly ? s.week(b.week) : s.written(b.written), s.zombies(b.zombies), s.places(b.places, b.placesN), s.stars(b.stars), s.feathers(b.feathers)];
  if (b.cups) l.push(s.cups(b.cups));
  if (b.medals) l.push(s.medals(b.medals));
  return l;
}
function medWhy(m, b) {
  const w = mdx().why;
  if (m.id === 'words') return w.words(b.learnt);
  if (m.id === 'long') return w.long(b.longest);
  if (m.id === 'zombie') return w.zombie(b.zombies);
  if (m.id === 'explorer') return w.explorer(b.places, b.placesN);
  if (m.id === 'hen') return w.hen(b.feathers);
  return w[m.id]();
}
// The parents' corner keeps the last report card (written whenever one is read).
function keepBulletin(b) {
  const st = game?.medals;
  progress.bulletin = { date: todayKey(), lines: statLines(b), medals: [...(st?.got1 ?? []), ...(st?.got2 ?? [])].map(medName) };
  saveProgress();
}
function medSync() {
  const W = medW();
  if (!W || bGame === game) return;
  bGame = game; bMsgs = []; bP2Said = false; bBusyUntil = 0; bWait = 0; bRun = null; bOpen = false;
  if (W.riding) W.stop();
  $('#bulletin-modal').hidden = true;
  const st = game?.medals;
  W.showPigeon(!!st?.woke, false, false);
  applyMedLook();
}
function applyMedLook() {
  const W = medW(), st = game?.medals, x = mdx();
  if (!W) return;
  if (W.podiumObj.labelText !== `🏅 ${x.podium}`) { W.podiumObj.labelText = `🏅 ${x.podium}`; scene3D.setSpotMaterial(W.podiumObj, 'talk', W.podiumObj.labelText); }
  const cols = Array(12).fill(null);
  BULL1.forEach((m, i) => { if (st?.got1.includes(m.id)) cols[i] = m.col; });
  med2List().forEach((m, i) => { if (st?.got2.includes(m.id)) cols[7 + i] = m.col; });
  W.setBoard(cols);
  applyChest();
}
// The medals on the hero's outfit (to show off): the report card's, the ones won, the medals of the week.
function chestCols() {
  const st = game?.medals;
  if (!st) return [];
  return [...BULL1.filter((m) => st.got1.includes(m.id)).map((m) => m.col), ...med2List().filter((m) => st.got2.includes(m.id)).map((m) => m.col), ...Array(Math.min(st.weeks, 6)).fill(0xf6c43a)];
}
function applyChest() {
  const p = scene3D?.player, head = p?.userData.parts?.head, cols = chestCols();
  const key = `${cols.join()}|${head?.uuid}`;
  if (chest3D?.userData.key === key && chest3D.parent === p) return;
  if (chest3D) { chest3D.parent?.remove(chest3D); chest3D.geometry.dispose(); chest3D = null; }
  const g = cols.length && head ? chestGeo(cols) : null;
  if (!g) return;
  chest3D = chestMesh(g);
  chest3D.userData = { dynamic: true, key };
  chest3D.position.set(0, head.position.y - 0.2, 0.155);
  p.add(chest3D);
}
const chestPoint = () => { const p = scene3D.player.position, r = scene3D.player.rotation.y, v = p.clone(); v.x += Math.sin(r) * 0.3; v.y += 1.2; v.z += Math.cos(r) * 0.3; return v; };
function pointNextMed() {
  const st = game?.medals;
  let show = null;
  if (!st?.woke || !st.p1Done || (medPartTwo() && (st.ready.length || !st.board2))) show = 'podium';
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function medTouch() {
  medSync();
  const st = medState(), x = mdx(), W = medW();
  if (medBusy() || bRun) return;
  if (!st.woke) { medWow(); return; }
  if (!st.p1Done) { startMedals1(); return; }
  if (st.sunday) { openBulletin('week'); return; }
  if (!medPartTwo()) { openBulletin('again'); return; }
  if (!st.board2) { openBulletin('board2'); return; }
  if (st.ready.length) { receiveMedal(st.ready[0]); return; }
  const list = med2List(), left = list.filter((m) => !st.got2.includes(m.id));
  if (!left.length) { openBulletin('again'); return; }
  const giraffe = left.find((m) => m.ev === 'long'), flash = left.find((m) => m.ev === 'firstTry' || m.ev === 'word');
  if (giraffe) { openExtraWord('long'); return; }
  if (flash) { openExtraWord('flash'); return; }
  sayRemaining();
  void W;
}
// The goals still to do, said aloud; the arrow shows a sheep if hugs are missing.
function sayRemaining() {
  const st = medState(), x = mdx();
  const left = med2List().filter((m) => !st.got2.includes(m.id) && !st.ready.includes(m.id));
  sayB(`🏅 ${x.remaining(left.map((m) => `${m.emoji} ${x.goals[m.id](m.goal)}`).join(' '))}`, 7000);
  if (left.some((m) => m.ev === 'sheep')) {
    const p = scene3D.player.position;
    const sheep = (scene3D.fauna?.list ?? []).filter((a) => a.kind.startsWith('sheep') || a.kind === 'lamb').sort((a, b) => Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) - Math.hypot(b.mesh.position.x - p.x, b.mesh.position.z - p.z))[0];
    if (sheep) { newsTarget = { show: { x: sheep.mesh.position.x, y: sheep.mesh.position.y, z: sheep.mesh.position.z }, until: performance.now() + 2 * 60 * 1000 }; updateMapPins(); }
  }
}
// The wow: the pigeon flies in with the report card, drops it; TADAAA! the stands fill up; then Alaric reads it.
function medWow() {
  const st = medState(), x = mdx(), W = medW(), T = tourW();
  partState('J30');
  st.woke = true;
  saveGame();
  playSinceWord = 0;
  W.showPigeon(true, true, true);
  W.focus(6);
  m_sfxCoo();
  sayB(`🕊️ ${x.wow}`, 6000);
  bBusyUntil = performance.now() + 3200;
  W.onPigeon = () => {
    if (!game) return;
    W.dropScroll(); m_sfxCoo(); m_sfxFanfare(); launchConfetti();
    if (T) { if (!T.filled) T.fillStands(); T.cheer(2.5); sfxClap(); }
    for (let i = 0; i < 4; i++) setTimeout(() => { if (!game) return; sfxFirework2(); const at = W.perch.clone(); at.x += (Math.random() - 0.5) * 6; at.y += 2 + Math.random() * 2; at.z += (Math.random() - 0.5) * 6; scene3D.particleBurst(at, ['#ffd34a', '#ff7ad8', '#5aa0ff', '#7aff8a'][i], 24); }, 300 + i * 420);
    setTimeout(() => { if (game) openBulletin('first'); }, 2400);
  };
}
// The report card: a parchment with the numbers and the medals, read aloud by Alaric.
function openBulletin(mode) {
  const st = medState(), x = mdx(), b = bulletinStats(), who = childName();
  const weekly = mode === 'week';
  $('#bulletin-title').textContent = weekly ? x.bWeekTitle(who) : x.bTitle(who);
  const lines = statLines(b, weekly);
  $('#bulletin-stats').replaceChildren(...lines.map((l) => el('li', '', l)));
  let sub = '', items = [];
  if (mode === 'first' || (mode === 'again' && !st.p1Done)) { sub = x.bMedals1; items = BULL1.map((m) => [`${m.emoji} ${medName(m.id)} — ${medWhy(m, b)}`, st.got1.includes(m.id)]); }
  else if (mode === 'board2' || (medPartTwo() && st.board2)) { sub = x.bMedals2; items = med2List().map((m) => [x.goalLine(m.emoji, medName(m.id), x.goals[m.id](m.goal).replace(/ Touche.*| Touch.*/, ''), Math.min(m.goal, st.n[m.id] ?? 0), m.goal), st.got2.includes(m.id)]); }
  else { sub = x.bWon; items = BULL1.filter((m) => st.got1.includes(m.id)).map((m) => [`${m.emoji} ${medName(m.id)}`, true]); }
  $('#bulletin-sub').textContent = sub;
  $('#bulletin-medals').replaceChildren(...items.map(([t1, won]) => el('li', won ? 'is-won' : '', t1)));
  $('#bulletin-proud').textContent = x.proud;
  const box = $('#bulletin-buttons');
  const btn = (label, k, fn) => { const bt = el('button', 'btn duel-btn', label); bt.type = 'button'; bt.dataset.k = k; bt.addEventListener('click', () => { sfxPop(); fn(); }); return bt; };
  const listen = btn(x.btnListen, 'listen', () => speak(say, 0.95));
  const close = () => { $('#bulletin-modal').hidden = true; bOpen = false; stopSpeaking(); };
  const go = mode === 'first'
    ? btn(x.btnGo, 'go', () => { close(); sayB(`🏅 ${x.medalsIntro}`, 5500); bBusyUntil = performance.now() + 3500; setTimeout(() => { if (game) startMedals1(); }, 3600); })
    : btn(x.btnOk, 'ok', () => {
      close();
      if (mode === 'week') { sayB(`🏅 ${x.weekSay}`, 5000); bBusyUntil = performance.now() + 3000; setTimeout(() => { if (game) openExtraWord('week'); }, 3200); }
      else if (mode === 'board2') { st.board2 = true; saveGame(); sayB(`🏅 ${x.goals.giraffe(med2List().find((m) => m.ev === 'long')?.goal ?? 3)}`, 5000); }
      else if (!medPartTwo() && st.p1Done) sayB(`🏅 ${x.soon1}`, 5000);
    });
  box.replaceChildren(listen, go);
  const strip = (s) => s.replace(/^\S+ /, '');
  const say = `${x.read(who)} ${lines.map(strip).join('. ')}. ${mode === 'board2' ? `${x.board2} ${items.map(([t1]) => strip(t1)).join('. ')}.` : ''} ${x.proud}`.replace(/\s+/g, ' ').trim();
  $('#bulletin-modal').hidden = false;
  bOpen = true;
  m_sfxFanfare();
  speak(say, 0.95);
  keepBulletin(b);
  if (mode === 'board2' && !st.ids2) { st.ids2 = med2List().map((m) => m.id); saveGame(); }
}
// Session 1: the seven medals, one word each, the hero on the top step.
function startMedals1() {
  const W = medW();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!W.riding) W.start();
  bRun = { kind: 's1' };
  newsTarget = null; updateMapPins();
  nextMedal1();
}
function nextMedal1() {
  const st = medState(), x = mdx(), run = bRun;
  if (!run) return;
  const i = st.got1.length;
  if (i >= BULL1.length) { finishMedals1(); return; }
  const m = BULL1[i];
  sayB(`${m.emoji} ${x.announce(medName(m.id), medWhy(m, bulletinStats()))}`, 6000);
  tourW()?.cheer(1);
  bBusyUntil = performance.now() + 3400;
  run.wait = { kind: 'm1', i };
  setTimeout(() => { if (bRun === run) openMedWord(); }, 3600);
}
// A long word (`long`), or any word of the child's level.
function medWordPick(long) {
  const lvl = levelAt((progress.age ?? 6) <= 5 ? 2 : 1), min = longMin(progress.age);
  if (!long) return pickWord(levelAt(0));
  let best = null;
  for (let k = 0; k < 10; k++) {
    const w = pickWord(lvl);
    if (!w || isSentence(w)) continue;
    if (w.word.length >= min) return w;
    if (!best || w.word.length > best.word.length) best = w;
  }
  return best ?? pickWord(lvl);
}
function openMedWord() {
  const x = mdx(), run = bRun;
  if (!game || !run?.wait || spellContext || !$('#spell-modal').hidden) return;
  bWait = 0;
  const md = run.wait;
  if (md.kind === 'm1') {
    const m = BULL1[md.i];
    spellContext = { type: 'medword', word: medWordPick(!!m.long), tries: 0, lead: x.lead, md };
    openSpellModal(x.wordTitle(md.i + 1, BULL1.length), x.wordInstr, m.emoji);
  } else if (md.kind === 'm2') {
    const m = med2List().find((k) => k.id === md.id);
    spellContext = { type: 'medword', word: medWordPick(false), tries: 0, lead: x.lead, md };
    openSpellModal(x.receiveTitle, x.receiveInstr, m?.emoji ?? '🏅');
  }
}
// The extra words of session 2 (a long word, a lightning word) and the word of the medal of the week.
function openExtraWord(kind) {
  const x = mdx();
  if (!game || spellContext || !$('#spell-modal').hidden) return;
  playSinceWord = 0;
  if (kind === 'long') { sayB(`🦒 ${x.longSay}`, 3500); spellContext = { type: 'medword', word: medWordPick(true), tries: 0, lead: x.lead, md: { kind: 'long' } }; openSpellModal(x.longTitle, x.longInstr, '🦒'); return; }
  if (kind === 'flash') { sayB(`⚡ ${x.flashSay}`, 3500); spellContext = { type: 'medword', word: medWordPick(false), tries: 0, lead: x.lead, md: { kind: 'flash' } }; openSpellModal(x.flashTitle, x.flashInstr, '⚡'); return; }
  spellContext = { type: 'medword', word: medWordPick(false), tries: 0, lead: x.lead, md: { kind: 'week' } };
  openSpellModal(x.weekTitle, x.wordInstr, '🏅');
}
function medSpelled(ctx) {
  const x = mdx(), st = medState(), W = medW(), md = ctx.md, run = bRun;
  playSinceWord = 0;
  if (md.kind === 'm1') {
    const m = BULL1[md.i];
    if (run) run.wait = null;
    return { text: `🏅 ${x.won(medName(m.id))}`, say: x.won(medName(m.id)), after: () => {
      bBusyUntil = performance.now() + 2500;
      W.flyMedal(m.col, chestPoint, () => {
        if (!game) return;
        if (m.choco && !st.chocoGag) { chocoGag(m); return; }
        medalOn(m.id, 1);
      });
      sfxStarUp();
    } };
  }
  if (md.kind === 'm2') {
    const m = med2List().find((k) => k.id === md.id);
    if (run) run.wait = null;
    return { text: `🏅 ${x.won(medName(md.id))}`, say: x.won(medName(md.id)), after: () => {
      bBusyUntil = performance.now() + 2500;
      sfxStarUp();
      W.flyMedal(m.col, chestPoint, () => { if (game) medalOn(md.id, 2); });
    } };
  }
  if (md.kind === 'week') {
    return { text: `🏅 ${x.weekWon}`, say: x.weekWon, after: () => {
      sfxStarUp();
      W.flyMedal(0xf6c43a, chestPoint, () => { if (!game) return; st.weeks += 1; st.week = todayKey(); st.sunday = false; saveGame(); applyMedLook(); m_sfxFanfare(); launchConfetti(); m_sfxClink(); });
    } };
  }
  // A long word or a lightning word: the goals have already counted it (medalEvent); say where they stand.
  const m = med2List().find((k) => (md.kind === 'long' ? k.ev === 'long' : k.ev === 'firstTry' || k.ev === 'word'));
  const n = Math.min(m?.goal ?? 0, st.n[m?.id] ?? 0);
  const line = m ? x.progress(m.emoji, medName(m.id), n, m.goal) : '';
  return { text: `🏅 ${line}`, say: line, after: () => {} };
}
// The gag: the chocolate medal lands on the hero… the dog jumps and gobbles it (or the pigeon pecks it). Then the
// pigeon brings another one.
function chocoGag(m) {
  const st = medState(), x = mdx(), W = medW(), pet = scene3D.pet, dog = medDog();
  st.chocoGag = true; saveGame();
  bBusyUntil = performance.now() + 9000;
  const mouth = dog && pet?.mesh ? () => { const v = pet.mesh.position.clone(); v.y += 0.7; return v; } : () => { const v = W.perch.clone(); v.y += 0.6; return v; };
  if (dog) { pet.joy?.(); W.dogJump(); sfxBark(); } else W.peck = 1.6;
  W.flyMedal(m.col, mouth, () => {
    if (!game) return;
    m_sfxCrunch();
    scene3D.particleBurst(mouth(), '#6a3a1a', 18);
    sayB(`🍫 ${dog ? x.chocoDog(dog) : x.chocoBird}`, 5000);
    if (dog) { pet.joy?.(); setTimeout(sfxBark, 500); }
    setTimeout(() => {
      if (!game) return;
      W.flap = 1.4; m_sfxCoo();
      sayB(`🕊️ ${x.chocoMore}`, 5000);
      setTimeout(() => { if (game) W.flyMedal(m.col, chestPoint, () => { if (game) medalOn(m.id, 1); }, 1.6, W.perch.clone()); }, 1200);
    }, 3800);
  }, 0.9, chestPoint(), true);
}
// A medal on the hero's outfit: fanfare, the friends cheer; then the next one.
function medalOn(id, part) {
  const st = medState(), x = mdx(), T = tourW();
  if (part === 1 && !st.got1.includes(id)) st.got1.push(id);
  if (part === 2) { if (!st.got2.includes(id)) st.got2.push(id); st.ready = st.ready.filter((k) => k !== id); }
  progress.stars += 2; game.starsEarned += 2; updateGameUI();
  saveGame(); applyMedLook();
  m_sfxClink(); m_sfxFanfare(); launchConfetti();
  T?.cheer(1.6); sfxClap();
  scene3D.player.userData.armsUp = true;
  setTimeout(() => { if (scene3D?.player) scene3D.player.userData.armsUp = false; }, 1500);
  if (part === 1) { bBusyUntil = performance.now() + 1800; setTimeout(() => { if (bRun) nextMedal1(); }, 2000); return; }
  finishRun2();
  const left = med2List().filter((m) => !st.got2.includes(m.id));
  if (!left.length && !st.done2Said) { st.done2Said = true; saveGame(); queueBMsg(`🏆 ${x.allDone2}`, undefined, 'victory', null, 'done2'); }
  else if (st.got2.length === 1) queueBMsg(`🏅 ${x.wear}`, undefined, null, null, 'wear');
}
function finishMedals1() {
  const st = medState(), x = mdx();
  st.p1Done = true;
  saveGame();
  finishRun2();
  keepBulletin(bulletinStats());
  sfxVictory(); launchConfetti(); tourW()?.cheer(3);
  if (!st.done1Said) { st.done1Said = true; saveGame(); queueBMsg(`🏆 ${x.done1}`, undefined, null, null, 'done1'); }
  if (medPartTwo()) onMedPartTwo(true);
}
// Off the podium: in front of it.
function finishRun2() {
  const W = medW();
  bRun = null;
  if (W?.riding) { W.stop(); scene3D.teleport(FRONT.x, FRONT.z, PODIUM_RY); scene3D.pet?.catchUp?.(); }
}
// Session 2: a medal won is collected at the podium (one word, the hero on the top step).
function receiveMedal(id) {
  const x = mdx(), W = medW();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!W.riding) W.start();
  const m = med2List().find((k) => k.id === id);
  bRun = { kind: 's2', wait: { kind: 'm2', id } };
  sayB(`${m?.emoji ?? '🏅'} ${x.receive(medName(id))}`, 5000);
  bBusyUntil = performance.now() + 3000;
  const run = bRun;
  setTimeout(() => { if (bRun === run) openMedWord(); }, 3200);
}
// What counts for the medals to win (session 2): words right the first time, long words, hugs, jumps, pats.
function medalEvent(ev, k = 1) {
  const st = game?.medals;
  if (!st?.p1Done || !medPartTwo()) return;
  const x = mdx();
  for (const m of med2List()) {
    if (m.ev !== ev || st.got2.includes(m.id) || st.ready.includes(m.id)) continue;
    st.n[m.id] = Math.min(m.goal, (st.n[m.id] ?? 0) + k);
    if (st.n[m.id] >= m.goal) {
      st.ready.push(m.id);
      queueBMsg(`🏅 ${x.goalDone(medName(m.id))}`, undefined, 'pop', 'podium', `ready-${m.id}`);
    } else if (ev !== 'firstTry' && ev !== 'long' && ev !== 'word') {
      const line = x.progress(m.emoji, medName(m.id), st.n[m.id], m.goal);
      if (ev === 'jump' && st.n[m.id] % 5) toast(line, 1500); else sayB(line, 2500);
    }
  }
  saveGame();
}
function medalWord(word) {
  if (!word || isSentence(word)) return;
  if (word.word.replace(/[^\p{L}]/gu, '').length >= longMin(progress.age)) medalEvent('long');
}
function onMedPartTwo(force = false) {
  const st = game?.medals;
  if (!st?.p1Done || bP2Said) return;
  bP2Said = true;
  if (st.board2 && !force) return;
  if (!st.board2) queueBMsg(`🕊️ ${mdx().partTwo}`, undefined, 'pop', 'podium', 'p2');
}
const isSunday = () => (window.__se?.sunday ?? new Date().getDay() === 0);
function tickMedals(dt) {
  const W = medW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J30');
  medSync();
  const st = medState(), x = mdx();
  if (medPartTwo()) onMedPartTwo();
  applyMedLook();
  // Every Sunday, the report card of the week (not on the day of the first one).
  if (st.p1Done && !st.sunday && isSunday() && st.week !== todayKey() && progress.bulletin?.date !== todayKey()) { st.sunday = true; saveGame(); queueBMsg(`🕊️ ${x.sunday}`, undefined, 'pop', 'podium', 'sunday'); }
  // Taken off the podium (the bed, a portal…): the medals already won stay won.
  if (bRun && !W.riding && !spellContext && $('#spell-modal').hidden) bRun = null;
  // On the podium, a word left without an answer comes back.
  if (bRun?.wait && W.riding && !medBusy() && !spellContext && $('#spell-modal').hidden) {
    bWait += dt;
    if (bWait > 6) openMedWord();
  } else bWait = 0;
  // Session 2: a hug is walking right up to a sheep (each sheep counts again after a little while).
  const p = scene3D.player.position;
  if (st.p1Done && medPartTwo() && med2List().some((m) => m.ev === 'sheep' && !st.got2.includes(m.id) && !st.ready.includes(m.id))) {
    const now = performance.now();
    const sheep = scene3D.fauna?.list.find((a) => (a.kind.startsWith('sheep') || a.kind === 'lamb') && Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) < 2.6 && now - (bHugAt.get(a) ?? -1e9) > 6000);
    if (sheep) {
      bHugAt.set(sheep, now);
      sheep.target = null; sheep.wait = 3; sheep.flee = 3;
      ANIMAL_CRIES[sheep.kind]?.();
      for (let i = 0; i < 3; i++) setTimeout(() => scene3D.particleBurst(sheep.mesh.position.clone().setY(sheep.mesh.position.y + 1.2), '#ff7ab0', 10), i * 200);
      medalEvent('sheep');
    }
  }
  // Rien de muet: the podium says what it is for.
  const world = !!scene3D.worlds?.current, free = !world && !medBusy() && !spellContext && !W.riding && $('#news-modal').hidden && !bRun;
  bCool -= dt;
  const bp = W.podiumObj.worldPos;
  bDwell = free && Math.hypot(p.x - bp.x, p.z - bp.z) < 2.2 ? bDwell + dt : 0;
  if (bDwell > 0.8 && bCool <= 0) {
    bCool = 30; bDwell = 0;
    const left = med2List().filter((m) => !st.got2.includes(m.id));
    sayB(`🏅 ${!st.woke || !st.p1Done ? x.podiumSay : st.sunday ? x.sunday : !medPartTwo() ? x.soon1 : !st.board2 ? x.partTwo : st.ready.length ? x.goalDone(medName(st.ready[0])) : left.length ? x.remaining(left.map((m) => `${m.emoji} ${x.goals[m.id](m.goal)}`).join(' ')) : x.allDone2}`, 6000);
  }
  if (bMsgs.length && !mineBusy() && !spellContext && !world && !W.riding && !bOpen && performance.now() > bBusyUntil && performance.now() - Math.max(defiMsgAt, bSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = bMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    bSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (msg.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the report card's medals, the medals to win and their goals, the Sundays.
function medLines() {
  const st = game?.medals, x = mdx(), dx = dtx();
  if (!game || !medW()) return [];
  if (!st?.woke) return [`🏅 ${x.name} : ${x.notYet}`];
  const two = medPartTwo();
  const list = med2List();
  const p1 = st.p1Done ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.got2.length >= list.length ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🏅 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.got1.length, BULL1.length)];
  if (two && st.p1Done) {
    l.push(x.lines2(st.got2.length, list.length));
    for (const m of list) l.push(x.linesGoal(m.emoji, medName(m.id), Math.min(m.goal, st.n[m.id] ?? 0), m.goal, st.ready.includes(m.id), st.got2.includes(m.id)));
  }
  if (st.weeks) l.push(x.linesWeek(st.weeks));
  if (st.got1.length) l.push(`✨ ${x.linesWear}`);
  return l;
}
function medSpeech() {
  const l = medLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}
// The parents' corner: the last report card.
function renderBulletinDash() {
  const sec = $('#dash-bulletin');
  if (!sec) return;
  const b = progress.bulletin, x = mdx();
  sec.hidden = false;
  $('#dash-bulletin-title').textContent = `📜 ${x.dash}`;
  $('#dash-bulletin-date').textContent = b ? x.dashDate(b.date.split('-').reverse().join('/')) : x.dashNone;
  $('#dash-bulletin-stats').replaceChildren(...(b?.lines ?? []).map((l) => el('li', '', l)));
  $('#dash-bulletin-medals').textContent = b?.medals?.length ? `🏅 ${b.medals.join(' · ')}` : '';
}

/* ===== THE TEMPLE OF RIDDLES (J31) ===== */
// At the edge of the marsh, a bubbling pond. The wow: touch it, the ground shakes and a temple rises out of the water;
// a giant stone head laughs: "HA HA HA! Who dares to wake the temple of riddles?". Four rooms, one per flight of
// stairs, each closed by a stone gate. Session 1: room 1, three levers on the wall (a word each; the third one lets a
// frog jump out of the statue's mouth onto the hero's head, the gag); room 2, four anagrams (stone letter blocks float
// all mixed up; the statue says the word; once written they fly back into the right order). Session 2: room 3, a
// crossword of floating stones (the shared letters are there from the start); room 4, a magic word, then one letter of
// the wall glows: touch it, CLIC, the wall sinks, the secret passage; a boulder rolls behind the hero and stops just in
// time (« Ouf ! »); the treasure chest's locks (a word each) and the temple's crown (a costume, to show off).
const tpx = () => TPX[lang] ?? TPX.fr;
const tmW = () => scene3D?.temple ?? null;
const tmPartTwo = () => releasePart(31) === 2;
function templeState() {
  return (game.temple ??= { woke: false, levers: 0, ana: 0, p1Done: false, room3: false, cross: null, found: [], glow: null, passage: false, lockN: 0, locks: 0, crown: false, done1Said: false, done2Said: false, again: 0 });
}
let tmMsgs = [], tmGame = null, tmP2Said = false, tmSaidAt = 0, tmBusyUntil = 0, tmWait = 0, tmRun = null, tmDwell = 0, tmCool = 0, tmLook = '';
function queueTmMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) tmMsgs = tmMsgs.filter((m) => m.key !== key); tmMsgs.push({ text, say, sfx, show, key }); }
function sayTm(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); tmSaidAt = performance.now(); }
const tmBusy = () => { const W = tmW(); return mineBusy(true) || performance.now() < tmBusyUntil || !!W?.rising || !!W?.walk || !!W?.roll || !!W?.crownFly; };
function t_sfxRumble() { playNoise({ type: 'lowpass', freq: 120, q: 0.8, volume: 0.3, duration: 3.5 }); playTone(48, 3.2, 'sawtooth', 0.05, 0, 70); }
function t_sfxLaugh() { [0, 0.22, 0.44].forEach((d, i) => { playTone(150 - i * 8, 0.16, 'square', 0.07, d, 110); playNoise({ type: 'bandpass', freq: 600, q: 1, volume: 0.06, duration: 0.12, delay: d }); }); }
function t_sfxClonk() { sfxClunk(); playTone(90, 0.3, 'sine', 0.14, 0.05, 60); }
function t_sfxGrind() { playNoise({ type: 'lowpass', freq: 300, q: 0.9, volume: 0.18, duration: 2 }); for (let i = 0; i < 6; i++) playTone(70 + (i % 2) * 12, 0.12, 'sawtooth', 0.035, i * 0.3); }
function t_sfxCroak() { playTone(180, 0.18, 'sawtooth', 0.09, 0, 130); playTone(170, 0.22, 'sawtooth', 0.09, 0.25, 120); }
function t_sfxRoll() { playNoise({ type: 'lowpass', freq: 200, q: 1, volume: 0.28, duration: 1.7 }); for (let i = 0; i < 6; i++) playTone(60, 0.1, 'sine', 0.1, i * 0.27); }
function tmSync() {
  const W = tmW();
  if (!W || tmGame === game) return;
  tmGame = game; tmMsgs = []; tmP2Said = false; tmBusyUntil = 0; tmWait = 0; tmRun = null; tmLook = '';
  if (W.riding) W.stop();
  W.clearBlocks(); W.showCross(null);
  applyTmLook();
}
// The temple as saved: risen, levers down, gates open, the wall sunk, the chest open.
function applyTmLook() {
  const W = tmW(), st = game?.temple;
  if (!W) return;
  const label = `🏛️ ${st?.woke ? tpx().temple : tpx().pond}`;
  if (W.templeObj.labelText !== label) { W.templeObj.labelText = label; scene3D.setSpotMaterial(W.templeObj, 'talk', label); }
  if (W.letterObj.labelText !== '✨') { W.letterObj.labelText = '✨'; scene3D.setSpotMaterial(W.letterObj, 'talk', '✨'); }
  const key = st ? `${st.woke}|${st.levers}|${st.room3}|${st.found.length}|${st.cross?.words.length}|${st.passage}|${st.locks}|${st.crown}` : '';
  if (key === tmLook) return;
  tmLook = key;
  if (!st?.woke) { W.rise.visible = false; W.risenK = 0; W.rise.position.y = -7; return; }
  if (!W.rising) W.raise(true);
  W.setLevers(st.levers);
  W.closeGates();
  if (st.levers >= 3) W.openGate(0, true);
  if (st.room3) W.openGate(1, true);
  if (st.cross && st.found.length >= st.cross.words.length) W.openGate(2, true);
  if (st.passage) { W.sinkWall(true); W.boulderX = 0.62; W.boulder.position.x = 0.62; }
  if (st.lockN) W.setLocks(Array.from({ length: st.lockN }, (_, i) => i < st.locks));
  if (st.crown) W.openLid(true);
}
function pointNextTm() {
  const st = game?.temple;
  newsTarget = !st?.woke || !st.p1Done || (tmPartTwo() && !st.crown) ? { show: 'temple', until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function tmTouch() {
  tmSync();
  const st = templeState(), x = tpx(), W = tmW();
  if (tmBusy() || tmRun || !W) return;
  if (!st.woke) { tmWow(); return; }
  if (!W.risen) return;
  if (!st.p1Done) { startTmRoom(st.levers < 3 ? 1 : 2); return; }
  if (!tmPartTwo()) { W.laugh(1); t_sfxLaugh(); sayTm(`🏛️ ${x.soon1}`); return; }
  if (!st.crown) { startTmRoom(!st.cross || st.found.length < st.cross.words.length ? 3 : !st.passage ? 4 : 5); return; }
  startTmRoom(6);
}
// The wow: the ground shakes, the temple rises out of the pond, the statue's eyes light up and it laughs.
function tmWow() {
  const st = templeState(), x = tpx(), W = tmW();
  partState('J31');
  st.woke = true;
  saveGame();
  playSinceWord = 0;
  tmLook = '';
  W.raise();
  W.focus(7, 2.4, 1.5);
  scene3D.screenShake(0.35);
  t_sfxRumble();
  sayTm(`🌊 ${x.rumble}`, 4000);
  tmBusyUntil = performance.now() + 4800;
  setTimeout(() => { if (game) { sfxSplash(); scene3D.screenShake(0.25); } }, 900);
  W.onRisen = () => {
    if (!game) return;
    sfxSplash(); sfxStomp(); launchConfetti();
    for (let i = 0; i < 4; i++) setTimeout(() => { if (game) scene3D.particleBurst(W.toWorld((Math.random() - 0.5) * 6, 4 + Math.random() * 2, 0), ['#7aff9a', '#ffd34a', '#9ad8e8', '#ffffff'][i], 22); }, i * 250);
    W.laugh(3); t_sfxLaugh(); setTimeout(t_sfxLaugh, 700);
    sayTm(`🗿 ${x.wow}`, 8000);
    tmBusyUntil = performance.now() + 6500;
    setTimeout(() => { if (game && !tmRun) startTmRoom(1); }, 6800);
  };
}
// The rooms: 1 levers, 2 anagrams, 3 crossword, 4 wall of letters, 5 treasure, 6 a riddle for fun afterwards.
const ROOM_AT = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 0 };
function startTmRoom(room) {
  const W = tmW(), st = templeState(), x = tpx();
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const run = tmRun = { room, wait: null };
  newsTarget = null; updateMapPins();
  const at = ROOM_AT[room];
  if (!W.riding) { W.start(0); scene3D.pet?.catchUp?.(); }
  W.lookUp = room === 3 ? 2.2 : room === 2 ? 0.8 : 0;
  const go = () => {
    if (tmRun !== run) return;
    if (room === 1) { sayTm(`🏛️ ${x.room1}`, 5000); nextTmStep(); return; }
    if (room === 2) { sayTm(`🔤 ${x.room2}`, 6000); nextTmStep(4200); return; }
    if (room === 3) { sayTm(`✏️ ${x.room3}`, 6000); nextTmStep(4200); return; }
    if (room === 4) {
      if (st.glow) { tmGlow(); return; }
      sayTm(`✨ ${x.room4}`, 5000); nextTmStep(); return;
    }
    if (room === 5) { tmChest(); return; }
    sayTm(`🗿 ${x.again}`, 4500); W.laugh(1.2); t_sfxLaugh(); run.wait = { kind: 'ana', again: true }; tmBusyUntil = performance.now() + 3300; setTimeout(() => { if (tmRun === run) openTmWord(); }, 3500);
  };
  // Room 3: the gate of room 3 sinks first (the start of session 2), and the crossword is drawn.
  if (room === 3 && !st.room3) { st.room3 = true; saveGame(); }
  if (room === 3 && !st.cross) { st.cross = makeCross(); st.found = []; saveGame(); }
  if (room === 3 && W.gateK[1] < 1) { W.openGate(1); t_sfxGrind(); scene3D.screenShake(0.15); sayTm(`🗿 ${x.gate(2)}`, 3500); tmBusyUntil = performance.now() + 2300; setTimeout(() => { if (tmRun === run) { W.goTo(at, 1.8); W.onArrive = () => go(); } }, 2400); return; }
  if (W.at !== at || W.walk) { W.goTo(at, at === 4 ? 1.2 : 1.6); W.onArrive = () => go(); return; }
  go();
}
// The next word of the current room (after `ms`), or the room's end.
function nextTmStep(ms = 3400) {
  const st = templeState(), run = tmRun;
  if (!run) return;
  let wait = null;
  if (run.room === 1 && st.levers < 3) wait = { kind: 'lever', i: st.levers };
  else if (run.room === 2 && st.ana < ANA_N) wait = { kind: 'ana', i: st.ana };
  else if (run.room === 3 && st.found.length < st.cross.words.length) wait = { kind: 'cross', i: st.cross.words.findIndex((_, k) => !st.found.includes(k)) };
  else if (run.room === 4 && !st.glow) wait = { kind: 'letter' };
  else if (run.room === 5 && st.locks < st.lockN) wait = { kind: 'lock', i: st.locks };
  if (!wait) { endTmRoom(); return; }
  run.wait = wait;
  if (wait.kind === 'cross') tmW().showCross(st.cross, st.found, wait.i);
  tmBusyUntil = performance.now() + ms - 200;
  setTimeout(() => { if (tmRun === run) openTmWord(); }, ms);
}
const T_PLAIN = (w) => !!w && !isSentence(w) && !w.blank && !w.pic && !w.verb && !w.prefix && !w.suffix && !/[\s’'-]/.test(w.word);
// A word for an anagram: three letters at least, nothing written around it.
function anaPick() {
  for (let k = 0; k < 12; k++) { const w = pickWord(levelAt(0), { programme: false }); if (T_PLAIN(w) && [...w.word].length >= 3) return w; }
  for (let k = 0; k < 12; k++) { const w = pickWord(levelAt((progress.age ?? 6) <= 5 ? 2 : 1), { programme: false }); if (T_PLAIN(w) && [...w.word].length >= 3) return w; }
  return pickWord(levelAt(0));
}
const tmWordObj = (s) => WORDS[lang].find((w) => w.word === s && T_PLAIN(w)) ?? { word: s, level: levelAt(0) };
// The crossword: a word across (the child's level), words down that cross it (the shared letters are given).
function makeCross() {
  const base = (progress.age ?? 6) <= 5 ? 2 : 0;
  const pool = [...new Set([...wordsForLevel(levelAt(base)), ...wordsForLevel(levelAt(base + 1))].filter(T_PLAIN).map((w) => w.word))];
  let best = null;
  for (let k = 0; k < 8; k++) {
    const sp = pickWord(levelAt(base), { programme: false });
    if (!T_PLAIN(sp) || [...sp.word].length < 3 || [...sp.word].length > 7) continue;
    const cw = buildCross(sp.word, pool, 3);
    if (!best || cw.words.length > best.words.length) best = cw;
    if (cw.words.length >= 4) break;
  }
  if (!best || best.words.length < 2) best = buildCross(pool.find((w) => [...w].length >= 4) ?? 'papa', pool, 3);
  return best;
}
function openTmWord() {
  const x = tpx(), run = tmRun, st = templeState(), W = tmW();
  if (!game || !run?.wait || spellContext || !$('#spell-modal').hidden) return;
  tmWait = 0;
  const md = run.wait;
  if (md.kind === 'touch') return;
  if (md.kind === 'lever') {
    spellContext = { type: 'tmword', word: pickWord(levelAt(0)), tries: 0, lead: x.leverLead, md };
    openSpellModal(x.leverTitle(md.i + 1), x.leverInstr, '🏛️');
    return;
  }
  if (md.kind === 'ana') {
    const w = md.word ?? (md.word = anaPick());
    md.mixed ??= scramble(w.word);
    W.showBlocks(w.word, md.mixed);
    spellContext = { type: 'tmword', word: w, tries: 0, lead: x.anaLead, md };
    openSpellModal(md.again ? x.againTitle : x.anaTitle(md.i + 1, ANA_N), x.anaInstr, '🔤');
    const ctxEl = $('#spell-context');
    const chips = el('span', 'tm-chips');
    chips.append(...md.mixed.map((ch) => el('span', 'tm-chip', ch)));
    ctxEl.replaceChildren(chips);
    ctxEl.hidden = false;
    return;
  }
  if (md.kind === 'cross') {
    const cw = st.cross, w = cw.words[md.i];
    spellContext = { type: 'tmword', word: tmWordObj(w.word), tries: 0, lead: x.crossLead, md };
    openSpellModal(x.crossTitle(st.found.length + 1, cw.words.length), x.crossInstr, '✏️');
    const ctxEl = $('#spell-context');
    ctxEl.replaceChildren(crossGridEl(cw, st.found, md.i));
    ctxEl.hidden = false;
    return;
  }
  if (md.kind === 'letter') {
    spellContext = { type: 'tmword', word: pickWord(levelAt(0)), tries: 0, lead: x.letterLead, md };
    openSpellModal(x.letterTitle, x.letterInstr, '✨');
    return;
  }
  spellContext = { type: 'tmword', word: pickWord(levelAt(0)), tries: 0, lead: x.lockLead, md };
  openSpellModal(x.lockTitle(md.i + 1, st.lockN), x.lockInstr, '🔒');
}
// The crossword in the spelling window: the words found, the shared letters, the boxes of the word being written.
function crossGridEl(cw, found, cur) {
  const grid = el('span', 'tm-grid');
  grid.style.gridTemplateColumns = `repeat(${cw.cols}, 1.6em)`;
  const cells = new Map(), count = new Map();
  cw.words.forEach((w, wi) => { for (const c of cellsOf(w)) { const k = `${c.x},${c.y}`; count.set(k, (count.get(k) ?? 0) + 1); const p = cells.get(k) ?? { ch: c.ch, show: false, cur: false }; if (found.includes(wi)) p.show = true; if (wi === cur) p.cur = true; cells.set(k, p); } });
  for (let y = 0; y < cw.rows; y++) for (let xx = 0; xx < cw.cols; xx++) {
    const k = `${xx},${y}`, c = cells.get(k);
    if (!c) { grid.append(el('span', 'tm-cell is-empty', '')); continue; }
    const show = c.show || count.get(k) > 1;
    grid.append(el('span', `tm-cell${c.cur ? ' is-cur' : ''}${show ? ' is-shown' : ''}`, show ? c.ch : ''));
  }
  return grid;
}
const tmHead = () => { const p = scene3D.player.position.clone(); p.y += 2.05; return p; };
function tmSpelled(ctx) {
  const x = tpx(), st = templeState(), W = tmW(), md = ctx.md, run = tmRun;
  playSinceWord = 0;
  if (run) run.wait = null;
  if (md.kind === 'lever') {
    st.levers = Math.min(3, st.levers + 1); saveGame();
    const k = st.levers;
    return { text: `🏛️ ${x.leverDone(k)}`, say: x.leverDone(k), after: () => {
      W.pullLever(k - 1); t_sfxClonk(); scene3D.particleBurst(W.toWorld(LEVERS[k - 1], 1.0, 3.2), '#c8c0a0', 12);
      tmLook = `${tmLook}*`;
      if (k < 3) { nextTmStep(2200); return; }
      // The gag: a frog jumps out of the statue's mouth onto the hero's head.
      tmBusyUntil = performance.now() + 9000;
      setTimeout(() => {
        if (!game || tmRun !== run) return;
        W.laugh(1.2); W.frogHead = tmHead; W.frogHop(tmHead); t_sfxCroak();
        setTimeout(() => { if (!game) return; sfxBoing(); t_sfxCroak(); sayTm(`🐸 ${x.frog}`, 5000); scene3D.player.userData.armsUp = true; }, 900);
        setTimeout(() => { if (!game) return; scene3D.player.userData.armsUp = false; W.frogOn = 0; W.frogHome(); sfxSplash(); sayTm(`🐸 ${x.frogBye}`, 3000); }, 5200);
        setTimeout(() => { if (game && tmRun === run) endTmRoom(); }, 8000);
      }, 900);
    } };
  }
  if (md.kind === 'ana') {
    if (!md.again) { st.ana = Math.min(ANA_N, st.ana + 1); saveGame(); }
    else { st.again = (st.again ?? 0) + 1; saveGame(); }
    const laugh = x.laughs[(st.ana + st.again) % x.laughs.length];
    return { text: `🔤 ${x.anaDone}`, say: x.anaDone, after: () => {
      W.solveBlocks(); sfxStarUp(); W.laugh(1.6); t_sfxLaugh();
      for (const m of W.blocks) scene3D.particleBurst(m.position.clone(), '#ffd34a', 6);
      sayTm(`🗿 ${laugh}`, 3000);
      tmBusyUntil = performance.now() + 2600;
      setTimeout(() => { if (!game) return; W.clearBlocks(); if (md.again) { endTmRoom(); return; } nextTmStep(1200); }, 2400);
    } };
  }
  if (md.kind === 'cross') {
    if (!st.found.includes(md.i)) st.found.push(md.i);
    saveGame();
    const all = st.found.length >= st.cross.words.length;
    const laugh = x.laughs[st.found.length % x.laughs.length];
    return { text: `✏️ ${all ? x.crossDone : laugh}`, say: all ? x.crossDone : laugh, after: () => {
      W.showCross(st.cross, st.found, -1); sfxStarUp(); W.laugh(1.4); t_sfxLaugh();
      scene3D.particleBurst(W.toWorld(0, LANDINGS[2].y + 4, LANDINGS[2].z + 0.7), '#ffe9a0', 18);
      tmLook = `${tmLook}*`;
      nextTmStep(2200);
    } };
  }
  if (md.kind === 'letter') {
    const first = [...ctx.word.word][0];
    const pool = [...'ABCDEFGILMNOPRSTUV'].filter((c) => c !== first.toLocaleUpperCase('fr-FR'));
    const letters = [first.toLocaleUpperCase('fr-FR'), ...pool.sort(() => Math.random() - 0.5).slice(0, 4)].sort(() => Math.random() - 0.5);
    st.glow = { letters, i: letters.indexOf(first.toLocaleUpperCase('fr-FR')) };
    saveGame();
    return { text: `🗿 ${x.laughs[0]}`, say: x.laughs[0], after: () => { W.laugh(1.4); t_sfxLaugh(); tmGlow(); } };
  }
  // A lock of the chest.
  st.locks = Math.min(st.lockN, st.locks + 1); saveGame();
  const k = st.locks;
  return { text: `🔒 ${x.lockDone(k, st.lockN)}`, say: x.lockDone(k, st.lockN), after: () => {
    W.setLocks(Array.from({ length: st.lockN }, (_, i) => i < st.locks)); sfxClic(); sfxDing();
    scene3D.particleBurst(W.toWorld(0, 3.9, -0.95), '#ffe06a', 10);
    if (k < st.lockN) { nextTmStep(2000); return; }
    setTimeout(() => { if (game) tmCrown(); }, 900);
  } };
}
// Room 4: the wall shows five letters, the first letter of the magic word glows; touch it.
function tmGlow() {
  const st = templeState(), x = tpx(), W = tmW(), run = tmRun;
  if (!st.glow || !run) return;
  W.setWall(st.glow.letters);
  W.glowAt(st.glow.i);
  sfxStarUp();
  run.wait = { kind: 'touch' };
  sayTm(`✨ ${x.letterGlow(st.glow.letters[st.glow.i])}`, 7000);
}
function tmLetterTouch() {
  const st = game?.temple, x = tpx(), W = tmW(), run = tmRun;
  if (!st?.glow || st.passage || !W) return;
  if (!run || run.room !== 4 || run.wait?.kind !== 'touch') { if (!tmRun && !tmBusy()) startTmRoom(4); return; }
  run.wait = null;
  st.passage = true; st.glow = null;
  saveGame();
  playSinceWord = 0;
  sfxClic(); t_sfxGrind(); scene3D.screenShake(0.18);
  W.sinkWall();
  W.laugh(2); t_sfxLaugh();
  sayTm(`🗝️ ${x.letterPush}`, 4000);
  tmBusyUntil = performance.now() + 3000;
  setTimeout(() => {
    if (!game || tmRun !== run) return;
    sayTm(`🏛️ ${x.walk}`, 3000);
    W.goTo(4, 2.2);
    // The last corridor: a boulder rolls behind the hero… and stops just in time.
    W.onArrive = () => {
      if (tmRun !== run) return;
      W.rollBoulder(); t_sfxRoll(); scene3D.screenShake(0.2);
      sayTm(`🪨 ${x.boulder}`, 2500);
      W.onBoulder = () => {
        if (!game || tmRun !== run) return;
        sfxStomp(); scene3D.player.userData.armsUp = true;
        sayTm(`😅 ${x.ouf}`, 3500);
        if (game?.pet?.tamed) setTimeout(sfxBark, 500);
        setTimeout(() => { if (scene3D?.player) scene3D.player.userData.armsUp = false; }, 1500);
        tmBusyUntil = performance.now() + 3600;
        setTimeout(() => { if (game && tmRun === run) { run.room = 5; tmChest(); } }, 3800);
      };
    };
  }, 3100);
}
// The treasure chest: a word for each lock.
function tmChest() {
  const st = templeState(), x = tpx(), W = tmW(), run = tmRun;
  if (!st.lockN) { st.lockN = Math.max(LOCKS_MIN, WORDS2_MIN - (st.cross?.words.length ?? 0) - 1); saveGame(); }
  W.setLocks(Array.from({ length: st.lockN }, (_, i) => i < st.locks));
  W.boulderX = 0.62; W.boulder.position.x = 0.62;
  sayTm(`💎 ${x.chest(st.lockN)}`, 5000);
  sfxCoins();
  if (run) run.room = 5;
  nextTmStep(3600);
}
function tmCrown() {
  const st = templeState(), x = tpx(), W = tmW(), run = tmRun;
  W.openLid(); m_sfxFanfare(); sfxCoins();
  scene3D.particleBurst(W.toWorld(0, 4.3, -1.25), '#ffd34a', 30);
  sayTm(`👑 ${x.crown}`, 5000);
  tmBusyUntil = performance.now() + 9000;
  setTimeout(() => {
    if (!game) return;
    W.flyCrown(tmHead, () => {
      if (!game) return;
      st.crown = true; saveGame();
      unlockCostume('templeking'); costumeState().current = 'templeking'; applyCostume(); saveProgress();
      progress.stars += 5; game.starsEarned += 5; updateGameUI();
      sfxVictory(); launchConfetti(); scene3D.player.userData.armsUp = true;
      scene3D.particleBurst(tmHead(), '#7aff9a', 30);
      W.laugh(3); t_sfxLaugh(); setTimeout(t_sfxLaugh, 800);
      if (!st.done2Said) { st.done2Said = true; saveGame(); }
      sayTm(`🗿 ${x.done2}`, 7000);
      setTimeout(() => { if (scene3D?.player) scene3D.player.userData.armsUp = false; if (tmRun === run) endTmRoom(); }, 6500);
    });
  }, 1800);
}
// The end of a room: the gate sinks and up to the next room, or the session's end.
function endTmRoom() {
  const st = templeState(), x = tpx(), W = tmW(), run = tmRun;
  if (!run) return;
  W.showCross(null);
  if (run.room === 1) {
    W.openGate(0); t_sfxGrind(); scene3D.screenShake(0.15);
    sayTm(`🗿 ${x.gate(1)}`, 3500);
    tmBusyUntil = performance.now() + 2600;
    setTimeout(() => { if (tmRun === run) { run.room = 2; W.lookUp = 0.8; W.goTo(1, 1.6); W.onArrive = () => { if (tmRun === run) { sayTm(`🔤 ${x.room2}`, 6000); nextTmStep(4200); } }; } }, 2600);
    return;
  }
  if (run.room === 2) {
    st.p1Done = true; saveGame();
    sfxVictory(); launchConfetti(); W.laugh(2.5); t_sfxLaugh();
    if (!st.done1Said) { st.done1Said = true; saveGame(); sayTm(`🏆 ${x.done1}`, 7000); }
    finishTmRun(true);
    tmCool = 30;
    if (tmPartTwo()) onTmPartTwo(true);
    return;
  }
  if (run.room === 3) {
    W.openGate(2); t_sfxGrind(); scene3D.screenShake(0.15);
    sayTm(`🗿 ${x.gate(3)}`, 3500);
    tmBusyUntil = performance.now() + 2600;
    setTimeout(() => { if (tmRun === run) { run.room = 4; W.lookUp = 0; W.goTo(3, 1.6); W.onArrive = () => { if (tmRun === run) { sayTm(`✨ ${x.room4}`, 5000); nextTmStep(); } }; } }, 2600);
    return;
  }
  finishTmRun(true);
}
// Down the stairs, in front of the temple.
function finishTmRun(teleport) {
  const W = tmW();
  tmRun = null; tmCool = 30;
  if (W) { W.lookUp = 0; W.clearBlocks(); }
  if (W?.riding) { W.stop(); if (teleport) { scene3D.teleport(T_FRONT.x, T_FRONT.z + 0.6, 0); scene3D.pet?.catchUp?.(); } }
}
function onTmPartTwo(force = false) {
  const st = game?.temple;
  if (!st?.p1Done || tmP2Said || st.crown) return;
  tmP2Said = true;
  if (st.room3 && !force) return;
  queueTmMsg(`🗿 ${tpx().partTwo}`, undefined, 'pop', 'temple', 'p2');
}
function tickTemple(dt) {
  const W = tmW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J31');
  tmSync();
  const st = templeState(), x = tpx();
  if (tmPartTwo()) onTmPartTwo();
  applyTmLook();
  // Taken off the stairs (the bed, a portal…): what is done stays done.
  if (tmRun && !W.riding && !spellContext && $('#spell-modal').hidden) { tmRun = null; W.clearBlocks(); W.showCross(null); W.lookUp = 0; if (st.glow && !st.passage) W.glowAt(null); }
  // On the stairs, a word left without an answer comes back.
  if (tmRun?.wait && tmRun.wait.kind !== 'touch' && W.riding && !tmBusy() && !spellContext && $('#spell-modal').hidden) {
    tmWait += dt;
    if (tmWait > 6) openTmWord();
  } else tmWait = 0;
  // Rien de muet: the pond, then the temple, says what it is for.
  const p = scene3D.player.position, world = !!scene3D.worlds?.current;
  const free = !world && !tmBusy() && !spellContext && !W.riding && $('#news-modal').hidden && !tmRun;
  tmCool -= dt;
  const tp = W.templeObj.worldPos;
  tmDwell = free && Math.hypot(p.x - tp.x, p.z - tp.z) < 2.6 ? tmDwell + dt : 0;
  if (tmDwell > 0.8 && tmCool <= 0) {
    tmCool = 30; tmDwell = 0;
    sayTm(`🏛️ ${!st.woke ? x.pondSay : !st.p1Done ? `${x.name} ! ${st.levers < 3 ? x.room1 : x.room2}` : !tmPartTwo() ? x.soon1 : !st.crown ? x.partTwo : x.again}`, 6000);
  }
  if (tmMsgs.length && !mineBusy() && !spellContext && !world && !W.riding && performance.now() > tmBusyUntil && performance.now() - Math.max(defiMsgAt, tmSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const msg = tmMsgs.shift();
    toast(msg.text, 5500);
    speak(msg.say, 0.95);
    tmSaidAt = performance.now();
    if (msg.show) { newsTarget = { show: msg.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (msg.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the rooms, the crown.
function templeLines() {
  const st = game?.temple, x = tpx(), dx = dtx();
  if (!game || !tmW()) return [];
  if (!st?.woke) return [`🏛️ ${x.name} : ${x.notYet}`];
  const two = tmPartTwo();
  const p1 = st.p1Done ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : st.crown ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🏛️ ${x.name} — ${dx.part(p1, p2)}`, x.lines1(st.levers, st.ana)];
  if (two && st.p1Done) l.push(x.lines2(st.found.length, st.cross?.words.length ?? 4, st.passage));
  if (st.crown) l.push(x.linesCrown);
  return l;
}
function templeSpeech() {
  const l = templeLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== CATS AND WOLVES (J18) ===== */
// Session 1: east of the cottage, the cats' basket. The wow: touch it and three kittens leap out (miaou !).
// A word at the fishmonger's crate: three fish. A fish and a word: the cat eats, purrs and becomes your
// friend; choose its name (tap a name: it is read out), then spell it (at 5, its first letter). Touch a
// tamed cat: it purrs… and the first time (then now and then) it jumps on the hero's head (the gag).
// Session 2: the wolves' den in the forest: a word at the pile, three bones; a bone and a word: a wolf
// friend (and its name). Then choose who comes along (touch a cat or a wolf: it follows, with the dog);
// a wolf companion hunts zombies at night, the wolves howl at the moon, and each morning a cat leaves a
// present in front of the basket (a fish… or an old boot). The super force (at night: the power stone, or a
// hard word right the first time): one punch and pof! the zombie spins away; five for the night challenge.
const CAT_I = PALS.map((d, i) => (d.kind === 'cat' ? i : -1)).filter((i) => i >= 0);
const WOLF_I = PALS.map((d, i) => (d.kind === 'wolf' ? i : -1)).filter((i) => i >= 0);
const NAME_EMOJI = { miel: '🍯', lune: '🌙', plume: '🪶', neige: '❄️', pompon: '🧶', moka: '☕', nuit: '🌑', vent: '🌬️', roc: '🪨', orage: '⛈️', flocon: '❄️', tonnerre: '⚡', honey: '🍯', moon: '🌙', feather: '🪶', snow: '❄️', button: '🔘', mocha: '☕', night: '🌑', wind: '🌬️', rock: '🪨', storm: '⛈️', flake: '❄️', thunder: '⚡' };
const palx = () => PALX[lang] ?? PALX.fr;
const palsW = () => scene3D?.pals ?? null;
const palEmoji = (i) => (PALS[i].kind === 'cat' ? '🐱' : '🐺');
function palsState() {
  const w = (game.pals ??= { open: false, fish: 0, bone: 0, tamed: PALS.map(() => false), names: PALS.map(() => null), companion: null, gift: null, giftFrom: null, giftF: 0, giftB: 0, pof: 0, pofDone: false, rides: 0, done2Said: false });
  return w;
}
const palsPartTwo = () => releasePart(18) === 2;
const palsDone1 = (w = game?.pals) => !!w && CAT_I.every((i) => w.tamed[i] && w.names[i]);
const palsDone2 = (w = game?.pals) => !!w && WOLF_I.every((i) => w.tamed[i] && w.names[i]) && w.pof >= POF_GOAL;
const palsP2 = (w = game?.pals) => palsPartTwo() && palsDone1(w);
const forceReady = () => palsP2();
const palsNight = () => (scene3D?.night ?? 0) > 0.5;
let palsMsgs = [], palsGame = null, palsP2Said = false, palsSaidAt = 0, palsWasNight = null, basketDwell = 0, basketCool = 0, crateDwell = 0, crateCool = 0, denDwell = 0, denCool = 0, palPick = null;
function queuePalsMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) palsMsgs = palsMsgs.filter((m) => m.key !== key); palsMsgs.push({ text, say, sfx, show, key }); }
function sayPals(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); palsSaidAt = performance.now(); }
const palsBusy = () => mineBusy(true) || !!spellContext || !!scene3D?.dragon?.riding;
function sfxPurr() { for (let k = 0; k < 8; k++) playNoise({ type: 'lowpass', freq: 150, q: 1.2, volume: 0.09, duration: 0.09, delay: k * 0.12 }); }
function sfxPof() { playNoise({ type: 'bandpass', freq: 520, q: 0.7, volume: 0.22, duration: 0.14 }); playTone(880, 0.08, 'square', 0.06); playTone(1320, 0.12, 'triangle', 0.07, 0.06); }
function palFloat(i, text) { const a = palsW()?.pals[i]; if (!a) return; const sp = scene3D.worldToScreen(a.g.position.clone().setY(a.g.position.y + (PALS[i].kind === 'cat' ? 0.9 : 1.5))); if (sp) showFloatingText(sp.x, sp.y, text, '#ffffff'); }
// A new game (or the first tick): the animals as saved.
function palsSync() {
  const W = palsW();
  if (!W || palsGame === game) return;
  palsGame = game; palsMsgs = []; palsP2Said = false; palsWasNight = null; palPick = null;
  W.endRide();
  applyPalsLook();
}
function applyPalsLook() {
  const W = palsW(), w = game?.pals, x = palx();
  if (!W) return;
  // A name over a friend (shown up close, like the scenery's); no label over a wild animal, just its icon.
  const lab = (o, l) => { if (o.labelText === l) return; o.labelText = l; if (l) scene3D.setSpotMaterial(o, 'talk', l); else { o.labelEl?.remove(); o.labelEl = null; scene3D.setSpotMaterial(o, 'talk'); } };
  lab(W.basketObj, x.basket); lab(W.crateObj, x.crate); lab(W.pileObj, x.pile); lab(W.giftObj, x.gift);
  W.pals.forEach((a, i) => { const nm = w?.tamed?.[i] && w?.names?.[i] ? cap(w.names[i]) : ''; lab(a.obj, nm); a.obj.decor = !!nm; });
  W.setState({ open: !!w?.open, p2: palsP2(w), tamed: w?.tamed ?? PALS.map(() => false), names: w?.names ?? PALS.map(() => null), companion: palsP2(w) ? w?.companion ?? null : null, gift: w?.gift ?? null, food: { cat: w?.fish ?? 0, wolf: w?.bone ?? 0 } });
}
// Where the arrow points next.
function pointNextPal() {
  const w = game?.pals, W = palsW();
  if (!W || !w) return;
  let show = null;
  const nearest = (idx) => { const p = scene3D.player.position; let b = null, bd = 1e9; for (const i of idx) { const m = W.pals[i].g.position, d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; b = { x: m.x, z: m.z }; } } return b; };
  if (!w.open) show = 'catbasket';
  else if (!palsDone1(w)) { const left = CAT_I.filter((i) => !w.tamed[i]); show = left.length ? (w.fish > 0 ? nearest(left) : 'fishcrate') : null; }
  else if (palsP2(w)) { const left = WOLF_I.filter((i) => !w.tamed[i]); show = left.length ? (w.bone > 0 ? nearest(left) : 'bonepile') : null; }
  newsTarget = show ? { show, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
function palsBasketTouch() {
  palsSync();
  const w = palsState(), x = palx(), W = palsW();
  if (palsBusy() || w.open) return;
  // The wow: miaou! the three kittens leap out of the basket.
  partState('J18');
  W.wake();
  w.open = true;
  applyPalsLook();
  [0, 550, 1100].forEach((ms, k) => setTimeout(() => { ANIMAL_CRIES.cat(); scene3D.particleBurst(W.basket.position.clone().setY(W.basket.position.y + 0.8), ['#ff7ab0', '#ffd34a', '#ffffff'][k], 14); }, 350 + ms));
  setTimeout(() => { sfxVictory(); launchConfetti(); }, 1900);
  sayPals(`🐱 ${x.wake}`, 7000);
  playSinceWord = 0;
  newsTarget = { show: 'fishcrate', until: performance.now() + 4 * 60 * 1000 }; updateMapPins();
  saveGame();
}
function palsCrateTouch() {
  palsSync();
  const w = palsState(), x = palx();
  if (palsBusy()) return;
  if (!w.open) { sayPals(`🐟 ${x.crateFirst}`, 4000); newsTarget = { show: 'catbasket', until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); return; }
  spellContext = { type: 'palcrate', word: pickWord(levelAt(0)), tries: 0, lead: x.crateLead };
  openSpellModal(`🐟 ${x.crateTitle}`, x.crateInstr, '🐟');
}
function palsPileTouch() {
  palsSync();
  const w = palsState(), x = palx();
  if (palsBusy()) return;
  if (!palsP2(w)) { sayPals(`🦴 ${x.denLater}`, 4000); return; }
  spellContext = { type: 'palpile', word: pickWord(levelAt(0)), tries: 0, lead: x.pileLead };
  openSpellModal(`🦴 ${x.pileTitle}`, x.pileInstr, '🦴');
}
// The names to choose from: three not taken yet (the shortest first at 6 and under).
function palOffers(i) {
  const kind = PALS[i].kind, used = new Set((game.pals?.names ?? []).filter(Boolean));
  let pool = (NAMES[kind][lang] ?? NAMES[kind].fr).filter((n) => !used.has(n));
  if ((progress.age ?? 6) <= 6) pool = [...pool].sort((a, b) => a.length - b.length);
  return pool.slice(0, 3);
}
// Tap a name: it is read out and chosen (no reading needed); Continue to spell it.
function palNamePicker(i, offers) {
  const box = el('div', 'pet-names pal-names');
  for (const n of offers) {
    const b = el('button', 'btn btn-accent btn-small', `${NAME_EMOJI[n] ?? ''} ${cap(n)}`);
    b.type = 'button';
    b.dataset.name = n;
    b.addEventListener('click', () => {
      palPick = { i, name: n };
      for (const o of box.children) o.classList.toggle('is-picked', o === b);
      speak(cap(n), 0.95);
      playTone(880, 0.06, 'triangle', 0.05);
    });
    box.append(b);
  }
  return box;
}
function palNameWord(name) {
  if ((progress.age ?? 6) <= 5) return { word: name[0], level: 'story', say: palx().letter(name[0].toUpperCase(), name), letterOf: name };
  return { word: name, level: 'story', say: `${cap(name)}.` };
}
function openPalName(i, name) {
  const x = palx(), word = palNameWord(name), kind = PALS[i].kind;
  spellContext = { type: 'palname', i, name, word, tries: 0, lead: word.letterOf ? x.nameLetterLead : x.nameLead };
  openSpellModal(`${palEmoji(i)} ${x.nameTitle[kind]}`, `${word.letterOf ? x.nameLetterInstr : x.nameInstr} ${NAME_EMOJI[name] ?? ''}`.trim(), NAME_EMOJI[name] ?? palEmoji(i));
}
function palTouch(i) {
  palsSync();
  const w = palsState(), x = palx(), W = palsW(), d = PALS[i];
  if (palsBusy() || !W) return;
  if (d.kind === 'wolf' && !palsP2(w)) { sayPals(`🐺 ${x.denLater}`, 4000); return; }
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  const cry = () => (d.kind === 'cat' ? ANIMAL_CRIES.cat() : ANIMAL_CRIES.wolf());
  if (!w.tamed[i]) {
    const food = d.kind === 'cat' ? 'fish' : 'bone';
    cry();
    if ((w[food] ?? 0) <= 0) {
      sayPals(`${palEmoji(i)} ${d.kind === 'cat' ? x.needFish : x.needBone}`, 5000);
      newsTarget = { show: d.kind === 'cat' ? 'fishcrate' : 'bonepile', until: performance.now() + 4 * 60 * 1000 }; updateMapPins();
      return;
    }
    spellContext = { type: 'paltame', i, word: pickWord(levelAt(0)), tries: 0, lead: x.tameLead[d.kind] };
    openSpellModal(`${palEmoji(i)} ${x.tameTitle[d.kind]}`, x.tameInstr[d.kind], palEmoji(i));
    return;
  }
  if (!w.names[i]) { openPalName(i, palOffers(i)[0]); return; }
  const name = w.names[i];
  // Session 2: touch a friend who is not with you: it comes on the adventure (instead of the other one).
  if (palsP2(w) && w.companion !== i) {
    w.companion = i;
    const hunter = d.kind === 'wolf' && !w.hunterSaid;
    if (hunter) w.hunterSaid = true;
    saveGame(); applyPalsLook();
    cry(); W.joy(i);
    sayPals(`🐾 ${x.comes(name, !!game.pet?.tamed)}`, 5000);
    if (hunter) queuePalsMsg(`🐺 ${x.hunter}`, undefined, null, null, 'hunter');
    return;
  }
  // Stroke it: it purrs (or wags); a cat sometimes jumps on the hero's head.
  W.joy(i);
  if (d.kind === 'cat') {
    sfxPurr();
    if ((w.rides === 0 || Math.random() < 0.35) && !W.ride && !scene3D.horses?.riding && W.headRide(i)) {
      w.rides++; saveGame();
      setTimeout(sfxBoing, 250);
      sayPals(`🐱 ${x.onHead(name)}`, 5000);
      return;
    }
    palFloat(i, 'Ronron…');
    sayPals(`🐱 ${x.purr(name)}`, 3000);
  } else {
    cry();
    sayPals(`🐺 ${x.wag(name)}`, 3000);
  }
}
function palsGiftTouch() {
  palsSync();
  const w = palsState(), x = palx(), W = palsW();
  if (palsBusy() || !w.gift) return;
  const name = w.names[w.giftFrom] ?? w.names[CAT_I.find((i) => w.names[i])] ?? '';
  const boot = w.gift === 'boot';
  scene3D.particleBurst(W.gift.position.clone().setY(W.gift.position.y + 0.5), boot ? '#a8743a' : '#7ae8ff', 16);
  if (boot) { w.giftB++; sfxBoing(); progress.stars += 1; game.starsEarned += 1; }
  else { w.giftF++; w.fish += 1; sfxPop(); progress.stars += 2; game.starsEarned += 2; }
  w.gift = null;
  updateGameUI(); saveGame(); applyPalsLook();
  sayPals(`🎁 ${boot ? x.giftBoot(name) : x.giftFish(name)}`, 5500);
}
// The morning present (session 2): one tamed cat leaves a fish… or, every third morning, an old boot.
function palsMorning() {
  const w = game?.pals;
  if (!w || !palsP2(w) || w.gift) return false;
  const cats = CAT_I.filter((i) => w.tamed[i] && w.names[i]);
  if (!cats.length) return false;
  w.giftFrom = cats[(w.giftF + w.giftB) % cats.length];
  w.gift = (w.giftF + w.giftB) % 3 === 1 ? 'boot' : 'fish';
  saveGame(); applyPalsLook();
  queuePalsMsg(`🎁 ${palx().giftMorning(w.names[w.giftFrom])}`, undefined, 'pop', 'palgift', 'gift');
  return true;
}
// Super force: each zombie sent flying (pof!) counts for the night challenge (session 2).
function palsPof(n) {
  const x = palx(), p = scene3D.player.position;
  sfxPof();
  const sp = scene3D.worldToScreen(p.clone().setY(p.y + 2.4));
  if (sp) showFloatingText(sp.x, sp.y, `💪 ${x.pof}`, '#ffd34a');
  const w = game?.pals;
  if (!w || !palsP2(w) || w.pofDone) return;
  w.pof += n;
  if (w.pof >= POF_GOAL) {
    w.pofDone = true;
    progress.stars += 5; game.starsEarned += 5; updateGameUI();
    queuePalsMsg(`💪 ${x.pofDone}`, undefined, 'victory', null, 'pof');
    palsCheckDone2();
  } else toast(`💪 ${x.pofCount(w.pof)}`, 2500);
  saveGame();
}
function palsCheckDone2() {
  const w = game?.pals;
  if (!w || w.done2Said || !palsDone2(w)) return;
  w.done2Said = true;
  queuePalsMsg(`🏆 ${palx().done2}`, undefined, 'victory', null, 'done2');
  saveGame();
}
function palsSpelled(ctx) {
  const x = palx(), w = palsState(), W = palsW();
  if (ctx.type === 'palcrate' || ctx.type === 'palpile') {
    const fish = ctx.type === 'palcrate';
    if (fish) w.fish += 3; else w.bone += 3;
    saveGame(); applyPalsLook();
    const text = fish ? x.gotFish(3) : x.gotBones(3);
    return { text, say: text.replace(/^\S+ /, ''), emoji: fish ? '🐟' : '🦴', after: () => { playSinceWord = 0; pointNextPal(); } };
  }
  if (ctx.type === 'paltame') {
    const i = ctx.i, kind = PALS[i].kind;
    if (kind === 'cat') w.fish = Math.max(0, w.fish - 1); else w.bone = Math.max(0, w.bone - 1);
    w.tamed[i] = true;
    saveGame();
    const offers = palOffers(i);
    palPick = null;
    return { text: x.tamed[kind], say: x.tamed[kind], node: palNamePicker(i, offers), after: () => {
      playSinceWord = 0;
      applyPalsLook();
      W.eat(i);
      if (kind === 'cat') { sfxPurr(); palFloat(i, 'Miam !'); } else { ANIMAL_CRIES.wolf(); palFloat(i, 'Crac !'); }
      setTimeout(() => W.joy(i), 1500);
      const name = palPick?.i === i ? palPick.name : offers[0];
      setTimeout(() => { if (game && !spellContext && $('#spell-modal').hidden && !w.names[i]) openPalName(i, name); }, 1900);
    } };
  }
  if (ctx.type === 'palname') {
    const i = ctx.i, kind = PALS[i].kind, was1 = palsDone1(w);
    w.names[i] = ctx.name;
    saveGame();
    const text = x.named[kind](ctx.name);
    return { text, say: text, emoji: palEmoji(i), after: () => {
      playSinceWord = 0;
      applyPalsLook();
      W.joy(i);
      if (kind === 'cat') sfxPurr(); else ANIMAL_CRIES.wolf();
      if (kind === 'cat') {
        const left = CAT_I.filter((k) => !(w.tamed[k] && w.names[k])).length;
        if (left) queuePalsMsg(`🐱 ${x.catsLeft(left)}`, undefined, null, 'next', 'left');
        else if (!was1) { queuePalsMsg(`🐱 ${x.done1}`, undefined, 'victory', null, 'done1'); if (palsPartTwo()) onPalsPartTwo(true); }
      } else {
        const left = WOLF_I.filter((k) => !(w.tamed[k] && w.names[k])).length;
        if (left) queuePalsMsg(`🐺 ${x.wolvesLeft(left)}`, undefined, null, 'next', 'left');
        else { queuePalsMsg(`🐺 ${x.wolvesDone}`, undefined, 'howl', null, 'wolves'); if (w.companion === null) queuePalsMsg(`🐾 ${x.choose}`, undefined, null, null, 'choose'); palsCheckDone2(); }
        if (WOLF_I.filter((k) => w.names[k]).length === 1 && w.companion === null) queuePalsMsg(`🐾 ${x.choose}`, undefined, null, null, 'choose');
      }
      pointNextPal();
    } };
  }
  return { text: '', say: '' };
}
function onPalsPartTwo(force = false) {
  const w = game?.pals;
  if (!palsDone1(w) || palsP2Said || (palsDone2(w) && !force)) return;
  palsP2Said = true;
  applyPalsLook();
  if (palsDone2(w) || WOLF_I.some((i) => w.tamed[i])) return;
  queuePalsMsg(`🐺 ${palx().partTwo}`, undefined, 'pop', 'bonepile', 'p2');
}
function tickPals(dt) {
  const W = palsW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J18');
  palsSync();
  const w = palsState(), x = palx();
  if (palsPartTwo()) onPalsPartTwo();
  applyPalsLook();
  // Night and morning (session 2): the super force message at nightfall, the present at dawn.
  const night = palsNight();
  if (palsWasNight !== null && night !== palsWasNight && palsP2(w)) {
    if (night && !w.pofDone) queuePalsMsg(`🌙 ${x.night}`, undefined, 'pop', null, 'night');
    if (!night) palsMorning();
  }
  palsWasNight = night;
  // Rien de muet: the basket, the crate and the den say what they are for.
  basketCool -= dt; crateCool -= dt; denCool -= dt;
  const p = scene3D.player.position, world = !!scene3D.worlds?.current, busy = palsBusy();
  const at = (q, r = 3.2) => !world && Math.hypot(p.x - q.x, p.z - q.z) < r;
  basketDwell = at(BASKET) && !busy ? basketDwell + dt : 0;
  if (basketDwell > 0.8 && basketCool <= 0) {
    basketCool = 30; basketDwell = 0;
    const l = !w.open ? x.basketSay : palsDone1(w) && !palsPartTwo() ? x.soon : null;
    if (l) sayPals(`🐱 ${l}`, 6000);
  }
  crateDwell = at(FISH, 2.8) && !busy ? crateDwell + dt : 0;
  if (crateDwell > 0.8 && crateCool <= 0) {
    crateCool = 30; crateDwell = 0;
    const l = !w.open ? x.crateFirst : w.fish <= 0 && CAT_I.some((i) => !w.tamed[i]) ? x.crateSay : null;
    if (l) sayPals(`🐟 ${l}`, 6000);
  }
  denDwell = at(DEN, 4.5) && !busy ? denDwell + dt : 0;
  if (denDwell > 0.8 && denCool <= 0) {
    denCool = 30; denDwell = 0;
    const l = !palsP2(w) ? x.denLater : w.bone <= 0 && WOLF_I.some((i) => !w.tamed[i]) ? x.pileSay : null;
    if (l) sayPals(`🐺 ${l}`, 6000);
  }
  if (palsMsgs.length && !mineBusy() && !spellContext && !world && performance.now() - Math.max(defiMsgAt, palsSaidAt) > 3800) {
    defiMsgAt = performance.now();
    const m = palsMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    palsSaidAt = performance.now();
    if (m.show === 'next') pointNextPal();
    else if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop(); else if (m.sfx === 'howl') { ANIMAL_CRIES.wolf(); for (const i of WOLF_I) W.howl(i); }
  }
}
function setupPals() {
  const W = palsW();
  if (!W || W.wired) return;
  W.wired = true;
  W.onOut = (i) => { palFloat(i, 'Miaou !'); W.joy(i); };
  W.onHowl = (i) => {
    const a = W.pals[i], p = scene3D.player.position;
    if (Math.hypot(a.g.position.x - p.x, a.g.position.z - p.z) >= 25) return;
    ANIMAL_CRIES.wolf(); palFloat(i, 'Aouuuh !');
    // The dog howls at the moon with the wolf who goes on the adventure.
    const dog = scene3D.pet;
    if (i === game?.pals?.companion && game.pet?.tamed && dog?.tamed) setTimeout(() => { if (!game) return; sfxBark(); dog.joy?.(); const sp = scene3D.worldToScreen(dog.mesh.position.clone().setY(dog.mesh.position.y + 1.1)); if (sp) showFloatingText(sp.x, sp.y, 'Ouaouh !', '#ffffff'); }, 700);
  };
  W.onHunt = (i) => {
    if (!game) return;
    sfxHit(); ANIMAL_CRIES.wolf();
    progress.stars += 1; game.starsEarned += 1; updateGameUI(); saveGame();
    const n = game.pals?.names?.[i];
    palFloat(i, 'Aouh !');
    if (n) toast(`🐺 ${palx().hunt(n)}`, 2500);
  };
}
// The journal: the two parts, the cats, the wolves, the super force, the friend with you, the presents.
function palsLines() {
  const w = game?.pals, x = palx(), dx = dtx();
  if (!game || !palsW()) return [];
  if (!w?.open) return [`🐱 ${x.name} : ${x.notYet}`];
  const two = palsPartTwo();
  const p1 = palsDone1(w) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : palsDone2(w) ? dx.partDone : `: ${dx.partOpen}`;
  const names = (idx) => idx.filter((i) => w.names[i]).map((i) => cap(w.names[i])).join(', ');
  const l = [`🐱 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(CAT_I.filter((i) => w.tamed[i]).length, names(CAT_I))];
  if (two && palsDone1(w)) l.push(x.lines2(WOLF_I.filter((i) => w.tamed[i]).length, names(WOLF_I), w.pof));
  if (w.companion !== null && w.names[w.companion] && palsP2(w)) l.push(x.buddy(w.names[w.companion]));
  if (w.giftF + w.giftB) l.push(x.gifts(w.giftF, w.giftB));
  return l;
}
function palsSpeech() {
  const l = palsLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d+)\/(\d+)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE VOLCANO ROLLER COASTER AND THE FLAMMÈCHES (J16) ===== */
// Session 1: in front of the fire portal, a lava wagon (open to everyone). A word and it dives into the Fire World
// (volcano.js), ridden as a roller coaster: the eruption throws the wagon into the air (slow motion), then the
// Flammèches. At each one the coaster stops, everything goes into slow motion, the sight and "Arroser": a word per
// jet of water; right first time = a golden jet; never no jet. A Flammèche put out turns into a little cloud that
// sulks and sneezes. A fireball that hits costs nothing: a black face and smoking hair (the gag), the dog sneezes
// ash. Seven Flammèches a ride (8 words with the wagon); a star each, two with the golden jet (at most 10 a ride);
// the record of golden jets to beat. The first ride gives the firefighter's helmet (the outfit, to show).
// Session 2 (part 2 of J16): the lift up the volcano, the Queen of the Flammèches at the top (three jets), the drop
// through the lava tunnel and the ride photo (taken in the eruption, in slow motion). 5 Flammèches + the queen.
const vxt = () => VX[lang] ?? VX.fr;
function fireState() { return game ? (game.fire ??= { woke: false, rides: 0, out: 0, gold: 0, best: 0, helmet: false, queen: false, soots: 0 }) : null; }
const firePartTwo = () => releasePart(16) === 2;
const fireDone1 = (f = game?.fire) => !!f && f.rides >= 1;
const fireDone2 = (f = game?.fire) => !!f && f.queen;
const fireWorld = () => (scene3D?.worlds?.current?.id === 'fire' ? scene3D.worlds.current : null);
let fireMsgs = [], fireGame = null, fireSaidAt = {}, fireP2Said = false, fireLoading = false, fireDwell = 0, fireCool = 0, fireWowDone = false, firePhoto = null, fireRaf = 0, fireLast = 0, fireAimSaid = false, fireIdle = 0, fireEndT = null;
function queueFireMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) fireMsgs = fireMsgs.filter((m) => m.key !== key); fireMsgs.push({ text, say, sfx, show, key }); }
function fireOnce(key, ms) { const n = performance.now(); if (n - (fireSaidAt[key] ?? -1e9) < ms) return false; fireSaidAt[key] = n; return true; }
function fireBusy() { return mineBusy(true) || fireLoading; }
function sfxBoom() { playNoise({ type: 'lowpass', freq: 220, q: 0.7, volume: 0.35, duration: 0.9 }); playTone(90, 0.8, 'sine', 0.12, 0, 40); }
function sfxRumble() { for (let i = 0; i < 4; i++) playNoise({ type: 'lowpass', freq: 160, q: 0.6, volume: 0.16, duration: 0.3, delay: i * 0.22 }); }
function sfxPschh() { playNoise({ type: 'highpass', freq: 2400, q: 0.5, volume: 0.22, duration: 0.6 }); }
function sfxFireball() { playNoise({ type: 'bandpass', freq: 500, q: 0.6, volume: 0.12, duration: 0.5 }); playTone(300, 0.4, 'triangle', 0.04, 0, 200); }
function fireSync() {
  const W = scene3D?.fireWagon;
  if (!W || fireGame === game) return;
  fireGame = game; fireMsgs = []; fireLoading = false; fireP2Said = false; fireEndT = null;
  if (fireWorld()) scene3D.worlds.leave();
  W.stop();
  fireHud(false);
}
function fireLook() {
  const W = scene3D?.fireWagon, x = vxt();
  if (W && W.obj.labelText !== x.label) { W.obj.labelText = x.label; scene3D.setSpotMaterial(W.obj, 'talk', x.label); }
}
// The wagon: a word, and it dives into the Fire World.
function fireWagonTouch() {
  fireSync();
  const W = scene3D.fireWagon, x = vxt(), f = fireState();
  if (W.riding || fireLoading || scene3D.worlds.current || fireBusy() || spellContext) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  spellContext = { type: 'fireboard', word: pickWord(levelAt(0)), tries: 0, lead: f.woke ? x.boardLeadShort : x.boardLead };
  openSpellModal(`🌋 ${x.boardTitle}`, x.boardInstr, '🌋');
}
function enterFire() {
  const x = vxt(), f = fireState();
  showWorldLoading(x.loading, '🌋');
  afterPaint(() => {
    if (!game || !scene3D) { fireLoading = false; $('#world-loading').hidden = true; return; }
    const two = firePartTwo() && fireDone1(f), first = !f.rides;
    const fw = new FireWorld(scene3D, { state: f, queen: two });
    fw.firstThrow = first;
    scene3D.worlds.enter(fw);
    wireFire(fw);
    scene3D.fireWagon.park();
    fireIdle = 0; fireEndT = null;
    saveGame();
    hideWorldLoading(1500, () => {
      fireLoading = false;
      const say = first ? x.arriveFirst : two ? x.arriveQueen : x.arrive;
      toast(`🌋 ${say}`, 5000); speak(say, 0.95);
      defiMsgAt = performance.now() + 2500;
    });
  });
}
function fireFloat(pos, text, color = '#ffffff', dy = 2.2) { mineFloat(pos, text, color, dy); }
function wireFire(fw) {
  const x = vxt(), f = fireState(), say = (t, rate = 1.05) => speak(t, rate);
  fw.onClack = () => sfxClack();
  fw.onRumble = () => { sfxRumble(); scene3D.screenShake?.(0.25); say(x.rumble, 1.05); };
  fw.onErupt = () => {
    sfxBoom(); launchConfetti(); scene3D.screenShake?.(0.5); say(x.erupt, 1.1);
    fireFloat(fw.cart.position, `🌋 ${x.erupt.split('!')[0]} !`, '#ffc23a', 2.6);
    for (let i = 0; i < 3; i++) setTimeout(() => fw.ride && scene3D.particleBurst(fw.cart.position.clone(), i % 2 ? '#ffc23a' : '#ff5a12', 18), i * 140);
  };
  // Part 2: the ride photo, at the top of the eruption (in slow motion).
  fw.onApex = () => {
    if (!fw.queenOn) return;
    sfxShutter(); fireFloat(fw.cart.position, `📸 ${x.photo}`, '#ffffff');
    const fl = $('#photo-flash'); fl.hidden = false; fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); setTimeout(() => { fl.hidden = true; }, 700);
    scene3D.snapshot((url) => { if (!url) return; if (firePhoto?.startsWith('blob:')) URL.revokeObjectURL(firePhoto); firePhoto = url; });
  };
  fw.onLand = () => { sfxStomp(); fireFloat(fw.cart.position, `💥 ${x.land}`, '#ffd84a'); scene3D.particleBurst(fw.cart.position.clone(), '#ff8a2a', 16); };
  fw.onRiver = () => fireFloat(fw.cart.position, `🔥 ${x.river}`, '#ffc23a');
  fw.onMushrooms = () => fireFloat(fw.cart.position, `🍄 ${x.mushrooms}`, '#ffffff');
  fw.onTunnel = () => { sfxWhoosh(); say(x.tunnel, 1.1); };
  fw.onAttack = (t, scripted) => {
    sfxGrr(); fireIdle = 0;
    fireFloat(t.pos, `😠 ${x.grr}`, '#ffc23a', t.queen ? 3.6 : 1.4);
    if (t.queen) { toast(`👑 ${x.queenIntro}`, 5500); say(x.queenIntro, 1.0); }
    else if (!scripted) { const l = fireAimSaid ? x.aimHelpShort : x.aimHelp; fireAimSaid = true; toast(`💦 ${l}`, 5000); say(l, 1.0); }
    else say(x.flame, 1.05);
    fireHud(true);
    if (!fireRaf) { fireLast = 0; fireRaf = requestAnimationFrame(fireHudLoop); }
  };
  fw.onThrow = () => sfxFireball();
  fw.onSoot = (t, scripted) => {
    f.soots = (f.soots ?? 0) + 1;
    sfxPouf(); fireFloat(scene3D.player.position, `💨 ${x.sootFloat}`, '#ffffff', 2.4);
    const first = f.soots === 1, dog = !!scene3D.pet?.tamed && (first || fireOnce('ash', 60000));
    const l = first ? x.sootFirst : x.soot;
    toast(`😵 ${l}`, 5000); speak(dog ? `${l} ${x.dogAsh(dogName())}` : l, 1.05); // (one sentence: speak() cuts the one before)
    setTimeout(() => { if (!fireWorld()) return; sfxHic(); fireFloat(t.pos, `😆 ${x.giggle}`, '#ffc23a', t.queen ? 3.6 : 1.4); }, 900);
    if (scene3D.pet?.tamed) setTimeout(() => {
      if (!fireWorld()) return;
      sfxSneeze(); scene3D.particleBurst(scene3D.pet.mesh.position.clone().setY(scene3D.pet.mesh.position.y + 0.5), '#5a5654', 14);
      fireFloat(scene3D.pet.mesh.position, '🐶 Atchoum !', '#ffffff', 1.4);
    }, 3000);
    // After the very first fireball (the gag), it is the child's turn: the sight and the water cannon.
    if (scripted) {
      fw.holdAim = true;
      setTimeout(() => { if (!fireWorld()) return; fw.holdAim = false; fireAimSaid = true; toast(`💦 ${x.aimHelp}`, 6000); speak(x.aimHelp, 1.0); }, dog ? 7600 : 5200);
    }
    saveGame();
  };
  fw.onSteam = () => sfxPschh();
  fw.onHit = (t, gold, down) => {
    sfxPschh(); if (gold) sfxStarUp();
    if (!down) { const l = x.queenHit(t.hp); fireFloat(t.pos, `💦 ${x.puffFloat}`, '#bfefff', 3.6); toast(`👑 ${l}`, 4000); speak(l, 1.05); return; }
    if (t.queen) {
      launchConfetti(); setTimeout(launchConfetti, 500); sfxVictory();
      toast(`👑 ${x.queenDown}`, 6500); speak(x.queenDown, 0.95);
      return;
    }
    const r = fw.ride, n = fw.flameS.length;
    fireFloat(t.pos, `💦 ${x.puffFloat}`, '#bfefff', 1.4);
    if (r.out === 1 && fireOnce('puff', 20 * 60 * 1000)) { toast(`☁️ ${x.puff}`, 5000); speak(x.puff, 1.05); }
    else { const l = x.count(r.out, n); toast(`🔥 ${l}`, 3500); speak(l, 1.05); }
  };
  fw.onSneeze = (t) => { sfxSneeze(); setTimeout(() => fireWorld() && fireFloat(t.smoke.position, `🤧 ${vxt().sneeze}`, '#ffffff', t.queen ? 2.6 : 1.0), 900); };
  fw.onEnd = () => fireEnd();
  // However the Fire World is left (the end, the 🏠 button, a new game), the hero is back by the wagon.
  fw.onLeave = () => {
    fireLoading = false; fireEndT = null;
    if (spellContext && ['firejet', 'firequeen'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    fireHud(false);
    scene3D.fireWagon.finish();
  };
}
// "Arroser": the word window (the world freezes); the right word sends the jet.
function fireShoot() {
  const fw = fireWorld(), x = vxt();
  if (!fw?.aiming || spellContext || !game) return;
  const q = fw.target.queen;
  spellContext = { type: q ? 'firequeen' : 'firejet', word: pickWord(levelAt(0)), tries: 0, lead: q ? x.queenLead : x.jetLead };
  openSpellModal(q ? `👑 ${x.queenTitle}` : `💦 ${x.jetTitle}`, q ? x.queenInstr : x.jetInstr, '💦');
}
// The aiming overlay (like the bow's): the sight, the ring on the Flammèche, "Arroser", and the count.
function fireHud(on) {
  let box = $('#fire-hud');
  if (!box && on) {
    box = el('div', 'bow-hud fire-hud'); box.id = 'fire-hud';
    const ret = el('div', 'bow-reticle'); ret.id = 'fire-reticle';
    const lock = el('div', 'bow-lock is-fire'); lock.id = 'fire-lock';
    const fire = el('button', 'bow-fire fire-fire', ''); fire.id = 'fire-fire'; fire.type = 'button';
    fire.addEventListener('click', (e) => { e.preventDefault(); fireShoot(); });
    box.append(lock, ret, fire);
    $('#screen-game').append(box);
  }
  document.body.classList.toggle('is-aiming', !!on);
  if (box) { box.hidden = !on; if (on) $('#fire-fire').textContent = `💦 ${vxt().fire}`; }
  let cnt = $('#fire-count');
  if (!cnt && on) { cnt = el('div', 'dragon-hud fire-count'); cnt.id = 'fire-count'; $('#screen-game').append(cnt); }
  if (cnt) cnt.hidden = !fireWorld()?.ride;
}
function fireHudLoop(now) {
  fireRaf = 0;
  const fw = fireWorld(), s = scene3D;
  if (!fw?.ride || !game || s.mode !== 'play') { fireHud(false); return; }
  const dt = fireLast ? Math.min(0.05, (now - fireLast) / 1000) : 0;
  fireLast = now;
  const r = fw.ride, cnt = $('#fire-count');
  if (cnt) { cnt.hidden = false; cnt.textContent = fw.queenOn && r.k >= fw.flameS.length ? `👑 ${fw.queen.hp > 0 ? '🔥'.repeat(fw.queen.hp) : '☁️'}` : `🔥 ${r.out}/${fw.flameS.length} · ⭐ ${r.stars}`; }
  const aim = fw.aiming && !spellContext;
  if (!$('#fire-hud')) fireHud(true);
  const box = $('#fire-hud');
  if (box) box.hidden = !aim;
  document.body.classList.toggle('is-aiming', aim);
  if (aim) {
    let jx = s.joystick.active ? s.joystick.x : 0, jy = s.joystick.active ? s.joystick.y : 0;
    if (s.keys.arrowleft || s.keys.a || s.keys.q) jx -= 1;
    if (s.keys.arrowright || s.keys.d) jx += 1;
    if (s.keys.arrowup || s.keys.w || s.keys.z) jy += 1;
    if (s.keys.arrowdown || s.keys.s) jy -= 1;
    if (jx || jy) fw.moveReticle(jx * dt * 0.5, -jy * dt * 0.5);
    const t = fw.target, sp = fw.screenOf(t.pos.clone().setY(t.pos.y + (t.queen ? 1.0 : 0.3)));
    // Left alone, the sight hooks onto the Flammèche (the aim always helps).
    if (!fw.reticle) fw.reticle = { x: 0.5, y: 0.5 };
    fw.snapT = (fw.snapT ?? 0) - dt;
    if (fw.snapT <= 0) { const k = Math.min(1, dt * 6); fw.reticle.x += (sp.x - fw.reticle.x) * k; fw.reticle.y += (sp.y - fw.reticle.y) * k; }
    const L = $('#fire-lock'), R = $('#fire-reticle');
    const cam = s.camera, dist = cam.position.distanceTo(t.pos);
    const px = Math.max(40, Math.min(160, (t.r * 2.6 / (2 * dist * Math.tan((cam.fov * Math.PI) / 360))) * box.clientHeight));
    L.style.left = `${sp.x * 100}%`; L.style.top = `${sp.y * 100}%`; L.style.width = L.style.height = `${px}px`;
    R.style.left = `${fw.reticle.x * 100}%`; R.style.top = `${fw.reticle.y * 100}%`;
    fw.locked = Math.hypot(fw.reticle.x - sp.x, fw.reticle.y - sp.y) < 0.08;
    L.classList.toggle('is-locked', fw.locked);
  }
  fireRaf = requestAnimationFrame(fireHudLoop);
}
// The end of the ride: the count, the record, the helmet (first ride), the queen (part 2), the photo; then home.
function fireEnd() {
  const fw = fireWorld(), x = vxt(), f = fireState();
  if (!fw || !f) return;
  const r = fw.ride, first = !f.rides;
  f.rides++; f.out += r.out; f.gold += r.gold;
  const best0 = f.best ?? 0, rec = r.gold > best0;
  if (rec) f.best = r.gold;
  progress.stars += 3; game.starsEarned += 3;
  sfxVictory(); launchConfetti();
  let l = x.end(r.out, r.gold);
  l += ` ${rec && f.rides > 1 ? x.record(r.gold) : best0 && !rec ? x.toBeat(best0) : ''}`;
  toast(`🏁 ${l.trim()}`, 6000); speak(l.trim(), 0.95);
  if (first) {
    f.helmet = true;
    progress.stars += 10; game.starsEarned += 10;
    unlockCostume('firefighter'); costumeState().current = 'firefighter'; applyCostume();
    saveProgress(); renderCraftMenu();
    setTimeout(() => { if (!game) return; launchConfetti(); sfxStarUp(); toast(`🚒 ${x.helmet}`, 7000); speak(x.helmetSay, 0.95); }, 4200);
  }
  if (fw.queenOn && !f.queen && fw.queen?.hp <= 0) {
    f.queen = true;
    progress.stars += 15; game.starsEarned += 15;
  }
  if (fw.queenOn && firePhoto) setTimeout(() => showRidePhoto(firePhoto, x.photoTitle, x.photoSay), first ? 9000 : 4200);
  updateGameUI(); saveGame();
  fireEndT = performance.now() + (first ? 13000 : fw.queenOn ? 11000 : 6500);
}
function exitFire() {
  const x = vxt();
  if (!fireWorld() || fireLoading) return;
  fireLoading = true;
  showWorldLoading(x.loadingBack, '🏡');
  afterPaint(() => {
    if (fireWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100, () => { const f = game?.fire; if (f && !fireOnce('again', 20 * 60 * 1000)) return; queueFireMsg(`🌋 ${vxt().again}`); });
  });
}
// After a word: the wagon leaves, a jet of water flies.
function fireSpelled(ctx) {
  const x = vxt(), f = fireState(), fw = fireWorld();
  if (ctx.type === 'fireboard') {
    f.woke = true;
    fireLoading = true;
    saveGame();
    return { text: `🌋 ${x.board}`, say: x.board, emoji: '🌋', after: () => {
      sfxBoom(); scene3D.fireWagon.puff(); launchConfetti();
      newsTarget = null; updateMapPins(); playSinceWord = 0;
      setTimeout(() => { if (scene3D.pet?.tamed) sfxBark(); scene3D.fireWagon.jumpIn(() => enterFire()); }, 900);
    } };
  }
  // A jet: golden when right first time; never no jet. A star per Flammèche, two with the golden jet (capped).
  const gold = !!ctx.firstTry, r = fw?.ride;
  if (r) {
    if (gold) r.gold++;
    const add = Math.max(0, Math.min(gold ? 2 : 1, STAR_CAP - r.stars));
    r.stars += add; progress.stars += add; game.starsEarned += add;
  }
  saveGame(); updateGameUI();
  return { text: `${gold ? '✨' : '💦'} ${gold ? x.jetGold : x.jetNormal}`, say: gold ? x.jetGold : x.jetNormal, emoji: '💦', after: () => { playSinceWord = 0; fireIdle = 0; fw?.shoot(gold); } };
}
function onFirePartTwo(force = false) {
  const f = game?.fire;
  if (!fireDone1(f) || fireP2Said || (fireDone2(f) && !force)) return;
  fireP2Said = true;
  if (fireDone2(f)) return;
  queueFireMsg(`👑 ${vxt().partTwo}`, undefined, 'pop', 'lavawagon', 'p2');
}
function tickFire() {
  const W = scene3D?.fireWagon;
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J16');
  fireSync();
  fireLook();
  if (firePartTwo()) onFirePartTwo();
  const f = fireState(), x = vxt(), fw = fireWorld();
  // At a Flammèche, a word comes by itself if the child waits a long time (never more than 2 minutes without one).
  if (fw?.aiming && !spellContext && !fireBusy()) { fireIdle += 0.3; if (fireIdle > (window.__se?.fireIdle ?? 25)) { fireIdle = 0; fireShoot(); } } else fireIdle = 0;
  if (fw && fireEndT && performance.now() > fireEndT && !spellContext) { fireEndT = null; exitFire(); }
  // Rien de muet: stopping at the wagon says what it is for (the first time with the wow: it spits sparks and hops).
  fireCool -= 0.3;
  const p = scene3D.player.position;
  const atWagon = !fw && !W.riding && Math.hypot(p.x - W.base.x, p.z - W.base.z) < 3.6;
  fireDwell = atWagon && !fireBusy() && !spellContext ? fireDwell + 0.3 : 0;
  if (fireDwell > 0.6 && fireCool <= 0) {
    fireCool = 30; fireDwell = 0;
    if (!fireWowDone) { fireWowDone = true; W.puff(); sfxBoom(); launchConfetti(); toast(`🌋 ${x.wow}`, 4000); speak(`${x.wow} ${x.lead}`, 0.95); }
    else { toast(`🌋 ${x.lead}`, 5000); speak(x.lead, 0.95); }
  }
  if (fireMsgs.length && !mineBusy() && !fw && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = fireMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the rides, the Flammèches, the record, the queen, written and read.
function fireLines() {
  const f = game?.fire, x = vxt(), dx = dtx();
  if (!game || !scene3D?.fireWagon) return [];
  if (!f?.woke) return [`🌋 ${x.name} : ${x.notYet}`];
  const two = firePartTwo();
  const p1 = fireDone1(f) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : fireDone2(f) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🌋 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(f.rides, f.out, f.best ?? 0, f.helmet)];
  if (two && fireDone1(f)) l.push(x.lines2(f.queen));
  return l;
}
function fireSpeech() {
  const l = fireLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== THE VEGETABLE GARDEN (J19) ===== */
// Session 1: in front of the cottage, the garden bench (a word: three packets of magic seeds jump out, the
// wow) and six squares: a word to plant (carrots, potatoes, pumpkins), then water by writing EAU (every
// other time; a word otherwise): the can pours, a little rainbow, a sprout. They grow while one plays
// (about 10 minutes). After the third watering, the greedy rabbit nibbles a sprout: write OUSTE (the gag).
// Session 2 (part 2 of J19): the vegetables are ripe: a word per square to harvest (the third of the first
// harvest, then one in ten, is GIANT: kept by the garden to show off); a carrot for the horse (a word); the
// greedy rabbit comes back once. Then Alaric's shrinking potion on the bench: the hero becomes tiny and
// goes into the giant garden (garden.js): the giant dog licks his head (the wow), three seeds the ants
// lost (a word each; the last on top of the pumpkin: the snail takes him up, very slowly), the gardener
// outfit, and the potion to grow back. Then the squares can be planted again (a new harvest, maybe giant).
const gx = () => GX[lang] ?? GX.fr;
function gardenState() {
  if (!game) return null;
  const g = (game.garden ??= { seeds: false, plots: PLOTS.map(() => ({ st: 'empty', left: 0, nib: false })), planted: 0, watered: 0, waterN: 0, shoo: 0, rabbit2: false, harvested: 0, harvestN: 0, bag: {}, giants: 0, trophy: null, horse: false, visits: 0, back: [false, false, false], hat: false, grown2: false, home: 0 });
  g.plots ??= PLOTS.map(() => ({ st: 'empty', left: 0, nib: false })); g.bag ??= {}; g.back ??= [false, false, false];
  return g;
}
const gardenPartTwo = () => releasePart(19) === 2;
const gardenDone1 = (g = game?.garden) => !!g && g.seeds && g.watered >= PLOT_N && g.shoo >= 1;
const gardenDone2 = (g = game?.garden) => !!g && g.harvested >= PLOT_N && g.horse && g.back.every(Boolean) && g.hat;
const gardenP2 = (g = game?.garden) => gardenPartTwo() && gardenDone1(g);
const gardenW = () => scene3D?.garden ?? null;
const giantWorld = () => (scene3D?.worlds?.current?.id === 'giantgarden' ? scene3D.worlds.current : null);
let gardenMsgs = [], gardenGame = null, gardenSaidAt = {}, gardenP2Said = false, gBenchDwell = 0, gBenchCool = 0, gardenSaveT = 0, gardenLoading = false, rabbitWait = -1;
function queueGardenMsg(text, say = text.replace(/^\S+ /, ''), sfx = null, show = null, key = null) { if (key) gardenMsgs = gardenMsgs.filter((m) => m.key !== key); gardenMsgs.push({ text, say, sfx, show, key }); }
function gardenOnce(key, ms) { const n = performance.now(); if (n - (gardenSaidAt[key] ?? -1e9) < ms) return false; gardenSaidAt[key] = n; return true; }
function gardenFloat(pos, text, color = '#ffffff', dy = 1.6) { const sp = scene3D?.worldToScreen(pos.clone().setY(pos.y + dy)); if (sp) showFloatingText(sp.x, sp.y, text, color); }
function sayGarden(text, ms = 5000) { toast(text, ms); speak(text.replace(/^\S+ /, ''), 0.95); }
function sfxPlop() { playTone(320, 0.12, 'sine', 0.12, 0, 140); playNoise({ type: 'lowpass', freq: 600, q: 0.7, volume: 0.1, duration: 0.15 }); }
function sfxPour() { playNoise({ type: 'bandpass', freq: 1800, q: 0.6, volume: 0.12, duration: 1.2 }); [988, 1175, 1319, 1568].forEach((f, i) => playTone(f, 0.1, 'triangle', 0.04, 0.9 + i * 0.08)); }
function sfxSlurp() { playNoise({ type: 'bandpass', freq: 700, q: 2, volume: 0.18, duration: 0.35 }); playTone(260, 0.3, 'sine', 0.08, 0, 520); }
function sfxPouic() { playTone(900, 0.25, 'sine', 0.1, 0, 2400); playTone(1600, 0.15, 'triangle', 0.05, 0.2, 2800); }
function sfxNeigh() { ANIMAL_CRIES.horse(); }
const gardenDogOn = () => !!game?.pet?.tamed && !!scene3D?.pet?.tamed;
// The words: EAU (the whole word; at 5, its first letter), OUSTE.
function fixedWord(w, pic) {
  if ((progress.age ?? 6) <= 5) return { word: w[0], level: 'story', say: gx().letter(w[0].toUpperCase(), w), letterOf: w };
  return { word: w, level: 'story', say: `${w}.`, pic, who: '' };
}
const eauWord = () => fixedWord(lang === 'en' ? 'water' : 'eau', '💧');
const ousteWord = () => fixedWord(lang === 'en' ? 'shoo' : 'ouste', '🐰');
// A new game (or the first tick): the garden as saved; it grew while the game was closed (part 2 only).
function gardenSync() {
  const W = gardenW();
  if (!W || gardenGame === game) return;
  gardenGame = game; gardenMsgs = []; gardenP2Said = false; gardenLoading = false; rabbitWait = -1;
  if (giantWorld()) scene3D.worlds.leave();
  scene3D.playerShrink = 1;
  W.rb = null; W.rabbit.visible = false; W.setRabbitSpot(false);
  W.onArrive = () => { const x = gx(); if (gardenOnce('rabbit', 20000)) queueGardenMsg(`🐰 ${x.rabbitCome}`, undefined, 'pop', 'rabbit', 'rabbit'); };
  W.onCrunch = (pos) => { sfxCrunch(); gardenFloat(pos, `🥕 ${gx().crunch}`, '#ffe08a', 1.1); };
  W.onPacket = (i, pos) => { sfxPouf(); for (const c of ['#ffe36a', '#ffffff', '#8ae05a']) scene3D.particleBurst(pos, c, 12); };
  const g = game?.garden;
  if (g && gardenPartTwo() && progress.save?.savedAt) { const away = Math.max(0, (Date.now() - progress.save.savedAt) / 1000); for (const p of g.plots) if (p.st === 'grow') p.left = Math.max(0, p.left - away); }
  applyGardenLook();
}
function applyGardenLook() {
  const W = gardenW(), g = game?.garden, x = gx();
  if (!W) return;
  if (W.benchObj.labelText !== x.bench) { W.benchObj.labelText = x.bench; scene3D.setSpotMaterial(W.benchObj, 'talk', x.bench); }
  for (const o of W.plotObjs) if (o.labelText !== x.plot) { o.labelText = x.plot; scene3D.setSpotMaterial(o, 'talk', x.plot); }
  if (W.rabbitObj.labelText !== x.rabbit) { W.rabbitObj.labelText = x.rabbit; scene3D.setSpotMaterial(W.rabbitObj, 'talk', x.rabbit); }
  if (W.trophyObj.labelText !== x.trophy) { W.trophyObj.labelText = x.trophy; scene3D.setSpotMaterial(W.trophyObj, 'talk', x.trophy); }
  const two = gardenPartTwo();
  W.setLooks(PLOTS.map((pl, k) => {
    const p = g?.plots[k];
    if (!p || p.st === 'empty') return null;
    if (p.st === 'seed') return { stage: 'seed' };
    if (p.st === 'ripe') return { stage: 'ripe', nib: !!p.nib };
    return { stage: 'grow', k: p.left <= 0 ? 4 : Math.min(4, Math.floor((1 - p.left / GROW_S) * 5)), nib: !!p.nib };
  }));
  PLOTS.forEach((pl, k) => {
    const p = g?.plots[k];
    if (!g?.seeds) { W.setPlot(k, false); return; }
    const act = p.st === 'empty' || p.st === 'seed' || (p.st === 'ripe' && two);
    W.setPlot(k, true, act);
  });
  W.setPotion(!!g && two && g.harvested >= PLOT_N && !giantWorld());
  W.setTrophy(g?.trophy ?? null);
}
const gardenBusy = () => mineBusy(true) || gardenLoading || !!scene3D?.dragon?.riding || !!scene3D?.build?.active;
// The arrow: what to do next.
function pointNextGarden() {
  const g = game?.garden, W = gardenW();
  if (!g || !W) return;
  const from = scene3D.player.position, near = (pred) => {
    let best = null, bd = 1e9;
    PLOTS.forEach((p, k) => { if (!pred(g.plots[k], k)) return; const d = Math.hypot(p.x - from.x, p.z - from.z); if (d < bd) { bd = d; best = { x: p.x, z: p.z }; } });
    return best;
  };
  let show = null;
  if (!g.seeds) show = 'gardenbench';
  else if (W.rabbitNibbling) show = W.rabbitObj.worldPos.clone();
  else if (!gardenDone1(g) || !gardenPartTwo()) show = near((p) => p.st === 'seed') ?? (g.watered < PLOT_N ? near((p) => p.st === 'empty') : null);
  else if (g.plots.some((p) => p.st === 'ripe')) show = near((p) => p.st === 'ripe');
  else if ((g.bag.carrot ?? 0) > 0 && !g.horse) show = nearestHorsePos();
  else if (g.harvested >= PLOT_N && !g.hat) show = 'gardenbench';
  if (show) { newsTarget = { show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
}
function nearestHorsePos() {
  const list = scene3D?.horses?.list ?? [], p = scene3D.player.position;
  const h = [...list].sort((a, b) => (Number(!!game?.horses?.[b.def.id]?.tamed) - Number(!!game?.horses?.[a.def.id]?.tamed)) || (Math.hypot(a.mesh.position.x - p.x, a.mesh.position.z - p.z) - Math.hypot(b.mesh.position.x - p.x, b.mesh.position.z - p.z)))[0];
  return h ? { x: h.mesh.position.x, z: h.mesh.position.z } : null;
}
// The bench: the seeds; in part 2 (all harvested), the shrinking potion.
function gardenBenchTouch() {
  gardenSync();
  const g = gardenState(), x = gx();
  if (gardenBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!g.seeds) {
    spellContext = { type: 'gseeds', word: pickWord(levelAt(0)), tries: 0, lead: x.seedsLead };
    openSpellModal(`🌱 ${x.seedsTitle}`, x.seedsInstr, '🌱');
    return;
  }
  if (gardenP2(g) && g.harvested >= PLOT_N) {
    spellContext = { type: 'gpotion', word: pickWord(levelAt(0)), tries: 0, lead: x.potionLead };
    openSpellModal(`🧪 ${x.potionTitle}`, x.potionInstr, '🧪');
    return;
  }
  const l = !gardenDone1(g) ? (g.planted < PLOT_N ? x.toPlant(PLOT_N - g.plots.filter((p) => p.st !== 'empty').length || 1) : x.toWater(Math.max(1, g.plots.filter((p) => p.st === 'seed').length))) : !gardenPartTwo() ? x.soon : gardenP2(g) && g.harvested < PLOT_N ? x.potionLater : x.benchAgain;
  sayGarden(`🌱 ${l}`);
  pointNextGarden();
}
function gardenPlotTouch(k) {
  gardenSync();
  const g = gardenState(), x = gx(), W = gardenW(), p = g.plots[k], veg = PLOTS[k].veg, n = vegName(veg, lang);
  if (gardenBusy()) return;
  if (scene3D.horses?.riding) { scene3D.horses.dismount(); scene3D.onDismount?.(); }
  if (!g.seeds) { sayGarden(`🌱 ${x.benchSay}`); pointNextGarden(); return; }
  if (W.rabbitNibbling && W.rb.k === k) { sayGarden(`🐰 ${x.rabbitCome}`); return; }
  if (p.st === 'empty') {
    spellContext = { type: 'gplant', k, word: pickWord(levelAt(0)), tries: 0, lead: x.plantLead(n.of) };
    openSpellModal(`🌱 ${x.plantTitle}`, x.plantInstr, veg === 'carrot' ? '🥕' : veg === 'potato' ? '🥔' : '🎃');
    return;
  }
  if (p.st === 'seed') {
    const eau = g.waterN % 2 === 0;
    const word = eau ? eauWord() : pickWord(levelAt(0));
    spellContext = { type: 'gwater', k, word, tries: 0, lead: eau ? (word.letterOf ? x.eauLetterLead : x.eauLead) : x.waterLead };
    openSpellModal(`💧 ${x.waterTitle}`, x.waterInstr, '💧');
    return;
  }
  if (p.st === 'ripe' && gardenPartTwo()) {
    spellContext = { type: 'gharvest', k, word: pickWord(levelAt(0)), tries: 0, lead: x.harvestLead(n.the) };
    openSpellModal(`🧺 ${x.harvestTitle}`, x.harvestInstr, veg === 'carrot' ? '🥕' : veg === 'potato' ? '🥔' : '🎃');
    return;
  }
  sfxPop();
  sayGarden(`🌱 ${gardenPartTwo() ? x.growing2 : x.growing}`, 4000);
}
function gardenRabbitTouch() {
  const W = gardenW(), x = gx();
  if (gardenBusy() || !W?.rabbitNibbling) return;
  const word = ousteWord();
  spellContext = { type: 'grabbit', word, tries: 0, lead: word.letterOf ? x.rabbitLetterLead : x.rabbitLead };
  openSpellModal(`🐰 ${x.rabbitTitle}`, x.rabbitInstr, '🐰');
}
function gardenTrophyTouch() {
  const g = game?.garden, W = gardenW();
  if (!g?.trophy || gardenBusy()) return;
  sfxBoing();
  scene3D.particleBurst(W.trophy.position.clone().setY(W.trophy.position.y + 1.4), '#ffe36a', 14);
  sayGarden(`🏆 ${gx().trophySay(vegName(g.trophy, lang).giant)}`, 4500);
}
// The horse eats a carrot (a word), before being ridden.
const gardenHorseWants = () => { const g = game?.garden; return !!g && gardenPartTwo() && !g.horse && (g.bag.carrot ?? 0) > 0; };
function gardenHorseTouch(def) {
  const x = gx();
  spellContext = { type: 'ghorse', horseId: def.id, word: pickWord(levelAt(0)), tries: 0, lead: x.horseLead };
  openSpellModal(`🥕 ${x.horseTitle}`, x.horseInstr, '🐴');
}
// The greedy rabbit comes to a square (part 1: after the third watering; part 2: once, to a ripe square).
function sendRabbit() {
  const g = game?.garden, W = gardenW();
  if (!g || !W || W.rb) return;
  const list = g.plots.map((p, k) => [p, k]).filter(([p]) => p.st === 'grow' || p.st === 'ripe');
  if (!list.length) return;
  const k = list.sort((a, b) => PLOTS[b[1]].x - PLOTS[a[1]].x)[0][1]; // (the square nearest to the field it comes from)
  g.plots[k].nib = true;
  W.rabbitCome(k);
  saveGame();
}
function gardenSpelled(ctx) {
  const x = gx(), g = gardenState(), W = gardenW();
  if (ctx.type === 'gseeds') {
    g.seeds = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🌱 ${x.seedsGot}`, say: x.seedsGot, emoji: '🌱', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxCraft(); sfxVictory(); launchConfetti();
      W.seedsBurst();
      for (const c of ['#ffe36a', '#ff8a2a', '#8ae05a']) scene3D.particleBurst(W.bench.position.clone().setY(W.bench.position.y + 1.4), c, 16);
      applyGardenLook();
      pointNextGarden();
    } };
  }
  if (ctx.type === 'gplant') {
    const k = ctx.k, veg = PLOTS[k].veg;
    g.plots[k] = { st: 'seed', left: 0, nib: false };
    g.planted++;
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const l = x.planted(vegName(veg, lang).of);
    return { text: `🌱 ${l}`, say: l, emoji: '🌰', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxPlop();
      scene3D.particleBurst(W.plotObjs[k].worldPos.clone().setY(W.baseY[k] + 0.5), '#6a4a2e', 14);
      applyGardenLook();
      pointNextGarden();
    } };
  }
  if (ctx.type === 'gwater') {
    const k = ctx.k, first = g.watered < PLOT_N;
    g.plots[k] = { st: 'grow', left: window.__se?.gardenGrow ?? GROW_S, nib: false };
    g.waterN++;
    if (first) g.watered++;
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    const n = g.watered, l = first ? x.watered(n) : x.watered(n).replace(/ (Carré|Square) .*$/, '');
    return { text: `💧 ${l}`, say: l, emoji: '💧', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxPour();
      W.pour(k, () => { if (!game) return; applyGardenLook(); sfxRainbow(); scene3D.particleBurst(W.plotObjs[k].worldPos.clone().setY(W.baseY[k] + 0.6), '#8ae05a', 12); });
      // After the third watering, the greedy rabbit hops in.
      if (first && n === 3 && !g.shoo) rabbitWait = dfastG() ? 1.5 : 4.5;
      if (first && n >= PLOT_N && g.shoo) queueGardenMsg(`🌱 ${x.done1}`, undefined, 'victory', null, 'done1');
      else if (!W.rabbitNibbling && rabbitWait < 0) {
        const left = g.plots.filter((p) => p.st === 'seed').length, toPlant = g.planted < PLOT_N ? g.plots.filter((p) => p.st === 'empty').length : 0;
        if (toPlant) queueGardenMsg(`🌱 ${x.toPlant(toPlant)}`, undefined, null, 'next', 'left');
        else if (left) queueGardenMsg(`💧 ${x.toWater(left)}`, undefined, null, 'next', 'left');
      }
      setTimeout(() => game && pointNextGarden(), 2800);
    } };
  }
  if (ctx.type === 'grabbit') {
    const wasDone = gardenDone1(g);
    g.shoo++;
    if (gardenPartTwo()) g.rabbit2 = true;
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🐰 ${x.shoo}`, say: x.shoo, emoji: '🐰', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxBoing(); setTimeout(sfxBoing, 450); setTimeout(sfxBoing, 900);
      W.rabbitFlee();
      gardenMsgs = gardenMsgs.filter((m) => m.key !== 'rabbit');
      if (gardenDogOn()) { setTimeout(sfxBark, 300); scene3D.pet.joy?.(); }
      if (!wasDone && gardenDone1(g)) queueGardenMsg(`🌱 ${x.done1}`, undefined, 'victory', null, 'done1');
      else if (!gardenDone1(g)) { const left = g.plots.filter((p) => p.st === 'seed').length + (g.planted < PLOT_N ? g.plots.filter((p) => p.st === 'empty').length : 0); if (left) queueGardenMsg(`💧 ${g.planted < PLOT_N ? x.toPlant(g.plots.filter((p) => p.st === 'empty').length) : x.toWater(left)}`, undefined, null, 'next', 'left'); }
      setTimeout(() => game && pointNextGarden(), 2500);
    } };
  }
  if (ctx.type === 'gharvest') {
    const k = ctx.k, veg = PLOTS[k].veg, first = g.harvested < PLOT_N;
    g.harvestN++;
    const giant = (first && g.harvestN === 3 && !g.giants) || (!!window.__se?.gardenGiant) || (!first && Math.random() < 1 / GIANT_EVERY);
    g.plots[k] = { st: 'empty', left: 0, nib: false };
    if (first) g.harvested++;
    g.bag[veg] = (g.bag[veg] ?? 0) + 1;
    if (giant) { g.giants++; g.trophy = veg; }
    progress.stars += giant ? 4 : 2; game.starsEarned += giant ? 4 : 2;
    saveGame(); updateGameUI();
    const nm = vegName(veg, lang), l = giant ? x.giant(nm.giant) : first ? x.harvested(nm.a, g.harvested) : x.harvestedMore(nm.a);
    return { text: `🧺 ${l}`, say: l, emoji: veg === 'carrot' ? '🥕' : veg === 'potato' ? '🥔' : '🎃', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxPop();
      W.popOut(k, veg, giant);
      applyGardenLook();
      if (giant) {
        W.setTrophy(null);
        sfxBoing(); launchConfetti();
        setTimeout(() => { if (!game) return; W.setTrophy(g.trophy); sfxStomp(); scene3D.particleBurst(W.trophy.position.clone().setY(W.trophy.position.y + 0.6), '#ffe36a', 24); }, 1900);
      }
      if (veg === 'carrot' && !g.horse && gardenOnce('horse', 60000)) queueGardenMsg(`🐴 ${x.horseHint}`, undefined, 'pop', 'horse', 'horse');
      if (first && g.harvested >= PLOT_N) { queueGardenMsg(`🧪 ${x.harvestDone}`, undefined, 'victory', 'gardenbench', 'potion'); }
      else if (first) setTimeout(() => game && pointNextGarden(), 2500);
    } };
  }
  if (ctx.type === 'ghorse') {
    const def = HORSES.find((d) => d.id === ctx.horseId);
    g.horse = true;
    g.bag.carrot = Math.max(0, (g.bag.carrot ?? 1) - 1);
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    const l = x.horseFed(def?.name?.[lang] ?? def?.name?.fr ?? '');
    return { text: `🐴 ${l}`, say: l, emoji: '🥕', after: () => {
      playSinceWord = 0; newsTarget = null;
      sfxCrunch(); setTimeout(sfxCrunch, 350); setTimeout(sfxNeigh, 800);
      scene3D.horses?.hop(ctx.horseId);
      const h = scene3D.horses?.get(ctx.horseId);
      if (h) { scene3D.particleBurst(h.mesh.position.clone().setY(h.mesh.position.y + 2.2), '#ff6b9d', 18); gardenFloat(h.mesh.position, '❤️', '#ff6b9d', 2.6); }
      if (g.harvested >= PLOT_N && !g.hat) queueGardenMsg(`🧪 ${x.potionSay}`, undefined, 'pop', 'gardenbench', 'potion');
      else setTimeout(() => game && pointNextGarden(), 2500);
    } };
  }
  if (ctx.type === 'gpotion') {
    progress.stars += 2; game.starsEarned += 2;
    saveGame(); updateGameUI();
    return { text: `🧪 ${x.shrink}`, say: x.shrink, emoji: '🧪', after: () => { playSinceWord = 0; newsTarget = null; enterGiantGarden(); } };
  }
  const gw = giantWorld();
  if (ctx.type === 'gsnail') {
    progress.stars += 1; game.starsEarned += 1;
    saveGame(); updateGameUI();
    return { text: `🐌 ${x.snailGo}`, say: x.snailGo, emoji: '🐌', after: () => {
      playSinceWord = 0; newsTarget = null;
      if (!gw) return;
      gw.rideSnail(() => { if (!game || !giantWorld()) return; sfxPop(); sayGarden(`🐌 ${x.snailTop}`, 4500); giantPoint(); }, () => { if (!game || !giantWorld()) return; sayGarden(`😆 ${x.snailGag(gardenDogOn() ? dogName() : null)}`, 4000); if (gardenDogOn()) sfxBark(); });
    } };
  }
  if (ctx.type === 'gseed') {
    const k = ctx.k;
    g.back[k] = true;
    const n = g.back.filter(Boolean).length, all = n >= SEEDS_N && !g.hat;
    progress.stars += 2; game.starsEarned += 2;
    if (all) { g.hat = true; progress.stars += 8; game.starsEarned += 8; unlockCostume('gardener'); costumeState().current = 'gardener'; applyCostume(); saveProgress(); }
    saveGame(); updateGameUI();
    const l = x.seedBack(n);
    return { text: `🌰 ${l}`, say: l, emoji: '🌰', after: () => {
      playSinceWord = 0; newsTarget = null;
      if (!gw) return;
      sfxStar();
      gw.carrySeed(k, () => {
        if (!game || !giantWorld()) return;
        sfxPop();
        if (all) {
          sfxVictory(); launchConfetti(); setTimeout(launchConfetti, 500);
          if (gardenDogOn()) gw.dressDog();
          sayGarden(`🎩 ${x.seedsDone(gardenDogOn() ? dogName() : null)}`, 7000);
        }
        giantPoint();
      });
      if (!all && n === 2 && !g.back[2] && gardenOnce('seedtop', 30000)) setTimeout(() => { if (game && giantWorld()) { sayGarden(`🐌 ${x.seedTop}`, 6500); giantPoint(); } }, 2600);
    } };
  }
  // The potion to grow back.
  progress.stars += 1; game.starsEarned += 1;
  g.home++;
  saveGame(); updateGameUI();
  return { text: `🧪 ${x.growBack}`, say: x.growBack, emoji: '🧪', after: () => { playSinceWord = 0; newsTarget = null; exitGiantGarden(); } };
}
const dfastG = () => !!window.__se?.gardenFast;
// ----- the giant garden -----
function enterGiantGarden() {
  const x = gx(), g = gardenState();
  if (gardenLoading || giantWorld()) return;
  gardenLoading = true;
  newsTarget = null; updateMapPins();
  // The wow on the island: the hero shrinks, tiny, tiny… (the power stone's scale follows playerShrink).
  sfxPouic();
  scene3D.playerShrink = 0.12;
  for (const c of ['#ff6ab0', '#ffffff', '#ffe36a']) scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 0.8), c, 16);
  setTimeout(() => {
    if (!game || !scene3D) { gardenLoading = false; return; }
    showWorldLoading(x.loading, '🐜');
    afterPaint(() => {
      if (!game || !scene3D) { gardenLoading = false; $('#world-loading').hidden = true; return; }
      const first = !g.visits;
      const gw = new GiantGarden(scene3D, { state: g, first, fast: dfastG() });
      scene3D.worlds.enter(gw);
      scene3D.playerShrink = 1; scene3D.player.scale.setScalar(1);
      wireGiant(gw);
      g.visits++;
      saveGame();
      hideWorldLoading(1500, () => {
        gardenLoading = false;
        if (!giantWorld()) return;
        const l = first ? x.arrive : x.arriveAgain;
        sayGarden(`🐜 ${l}`, 6000);
        if (gardenDogOn()) setTimeout(() => { if (game && giantWorld()) gw.startLick(); }, dfastG() ? 600 : 2600);
        else if (!g.back.every(Boolean)) setTimeout(() => { if (game && giantWorld()) { sayGarden(`🌰 ${x.seedsLost}`, 6000); giantPoint(); } }, 3000);
        giantPoint();
      });
    });
  }, dfastG() ? 500 : 1400);
}
function wireGiant(gw) {
  const x = gx();
  gw.onEdge = () => { if (gardenOnce('edge', 8000)) sayGarden(`🌿 ${x.edge}`, 3500); };
  gw.onTooHigh = () => { if (!gw.state.back[2] && gardenOnce('high', 9000)) { sayGarden(`🎃 ${x.tooHigh}`, 4000); newsTarget = { show: gw.snailObj.worldPos, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); } };
  gw.onDew = (i, pos) => { playTone(330, 0.18, 'sine', 0.1, 0, 620); gardenFloat(pos, '💧 Bloup !', '#bfe8ff', 0.2); if (gardenOnce('dew', 25000)) speak(x.dew, 1.0); };
  gw.onSlurp = () => {
    const g = game?.garden;
    sfxSlurp(); setTimeout(sfxSlurp, 600); setTimeout(sfxBark, 1300);
    const p = scene3D.player.position;
    for (const c of ['#bfe8ff', '#ff9cb8', '#ffffff']) scene3D.particleBurst(p.clone().setY(p.y + 2), c, 14);
    gardenFloat(p, `👅 ${x.slurp}`, '#ff9cb8', 2.4);
    sayGarden(`🐶 ${x.lick(dogName())}`, 5500);
    if (g) g.licks = (g.licks ?? 0) + 1;
    if (g && !g.back.every(Boolean)) setTimeout(() => { if (game && giantWorld()) { sayGarden(`🌰 ${x.seedsLost}`, 6000); giantPoint(); } }, 5200);
  };
  gw.onLeave = () => {
    gardenLoading = false;
    if (spellContext && ['gseed', 'gsnail', 'ggrow'].includes(spellContext.type)) { spellContext = null; $('#spell-modal').hidden = true; }
    const at = { x: 4.4, z: 24.4 };
    scene3D.player.position.set(at.x, scene3D.groundAt(at.x, at.z), at.z);
    scene3D.player.scale.setScalar(0.12);
    scene3D.playerShrink = 1; // (and back to his size: the power stone's lerp)
  };
}
// The arrow in the giant garden: the next seed (the snail for the one on the pumpkin), then the potion.
function giantPoint() {
  const gw = giantWorld(), g = game?.garden;
  if (!gw || !g) return;
  const k = [0, 1, 2].find((i) => !g.back[i] && !(gw.carry?.k === i));
  let pos = null;
  if (k === undefined) pos = gw.potionObj.worldPos;
  else if (k === 2 && scene3D.player.position.y - GARDEN_ORIGIN_Y < 3) pos = gw.snailObj.active ? gw.snailObj.worldPos : gw.seedObjs[2].worldPos;
  else pos = gw.seedObjs[k].worldPos;
  newsTarget = pos ? { show: pos, until: performance.now() + 4 * 60 * 1000 } : null;
  updateMapPins();
}
const GARDEN_ORIGIN_Y = 0;
function gSeedTouch(k) {
  const gw = giantWorld(), g = game?.garden, x = gx();
  if (!gw || !g || gardenBusy() || g.back[k] || gw.snail || gw.carry) return;
  spellContext = { type: 'gseed', k, word: pickWord(levelAt(0)), tries: 0, lead: x.seedLead };
  openSpellModal(`🌰 ${x.seedTitle}`, x.seedInstr, '🌰');
}
function gSnailTouch() {
  const gw = giantWorld(), g = game?.garden, x = gx();
  if (!gw || !g || gardenBusy() || gw.snail) return;
  spellContext = { type: 'gsnail', word: pickWord(levelAt(0)), tries: 0, lead: x.snailLead };
  openSpellModal(`🐌 ${x.snailTitle}`, x.snailInstr, '🐌');
}
function gPotionTouch() {
  const gw = giantWorld(), g = game?.garden, x = gx();
  if (!gw || !g || gardenBusy() || gw.snail) return;
  const left = g.back.filter((b) => !b).length;
  if (left && gardenOnce('early', 20000)) { sayGarden(`🌰 ${x.growEarly(left)}`, 5000); return; }
  spellContext = { type: 'ggrow', word: pickWord(levelAt(0)), tries: 0, lead: x.growLead };
  openSpellModal(`🧪 ${x.growTitle}`, x.growInstr, '🧪');
}
function exitGiantGarden() {
  const x = gx(), g = game?.garden;
  if (!giantWorld() || gardenLoading) return;
  gardenLoading = true;
  showWorldLoading(x.loadingBack, '🌱');
  afterPaint(() => {
    if (giantWorld()) scene3D.worlds.leave();
    saveGame();
    hideWorldLoading(1100, () => {
      gardenLoading = false;
      sfxBoing(); setTimeout(sfxBoingSoft, 300);
      for (const c of ['#5ad86a', '#ffffff', '#ffe36a']) scene3D.particleBurst(scene3D.player.position.clone().setY(scene3D.player.position.y + 0.8), c, 16);
      sayGarden(`🌱 ${x.growBack}`, 5000);
      if (g && gardenDone2(g) && gardenOnce('done2', 600000)) queueGardenMsg(`🏆 ${x.done2}`, undefined, 'victory', null, 'done2');
      applyGardenLook();
    });
  });
}
function onGardenPartTwo(force = false) {
  const g = game?.garden;
  // Part 2: everything that was growing is ripe (once).
  if (g && !g.grown2 && gardenPartTwo()) { g.grown2 = true; for (const p of g.plots) if (p.st === 'grow') p.left = 0; saveGame(); }
  if (!gardenDone1(g) || gardenP2Said || (gardenDone2(g) && !force)) return;
  gardenP2Said = true;
  if (gardenDone2(g)) return;
  if (g.harvested < PLOT_N) queueGardenMsg(`🧺 ${gx().partTwo}`, undefined, 'pop', 'next', 'p2');
}
function tickGarden(dt) {
  const W = gardenW();
  if (!game || !W || scene3D.mode !== 'play' || document.body.dataset.screen !== 'game') return;
  if (game.story?.intro) partState('J19');
  gardenSync();
  const g = gardenState(), x = gx(), gw = giantWorld();
  // The vegetables grow while one plays; in part 2 they ripen.
  let changed = false;
  for (const p of g.plots) {
    if (p.st !== 'grow') continue;
    if (p.left > 0) { p.left = Math.max(0, p.left - dt); changed = true; }
    if (p.left <= 0 && gardenPartTwo()) { p.st = 'ripe'; changed = true; }
  }
  if (changed) { gardenSaveT += dt; if (gardenSaveT > 10) { gardenSaveT = 0; saveGame(); } }
  if (gardenPartTwo()) onGardenPartTwo();
  applyGardenLook();
  if (gw) return;
  // The greedy rabbit: after the third watering (part 1), and once in part 2 at a ripe square.
  if (rabbitWait >= 0) { rabbitWait -= dt; if (rabbitWait < 0) sendRabbit(); }
  const p = scene3D.player.position, atGarden = Math.hypot(p.x - 5.5, p.z - 21.5) < 9;
  if (!W.rb && rabbitWait < 0 && atGarden && !gardenBusy()) {
    if (!g.shoo && g.watered >= 3) sendRabbit();
    else if (gardenPartTwo() && gardenDone1(g) && !g.rabbit2 && g.harvested >= 1 && g.plots.some((q) => q.st === 'ripe')) sendRabbit();
  }
  // Rien de muet: the bench says what it is for.
  gBenchCool -= dt;
  const atBench = Math.hypot(p.x - GBENCH.x, p.z - GBENCH.z) < 3.2;
  gBenchDwell = atBench && !gardenBusy() ? gBenchDwell + dt : 0;
  if (gBenchDwell > 0.8 && gBenchCool <= 0) {
    gBenchCool = 30; gBenchDwell = 0;
    const l = !g.seeds ? x.benchSay : gardenDone1(g) && !gardenPartTwo() ? x.soon : gardenP2(g) && g.harvested >= PLOT_N ? x.potionSay : null;
    if (l) sayGarden(`🌱 ${l}`, 6000);
  }
  if (gardenMsgs.length && !mineBusy() && !spellContext && performance.now() - defiMsgAt > 3800) {
    defiMsgAt = performance.now();
    const m = gardenMsgs.shift();
    toast(m.text, 5500);
    speak(m.say, 0.95);
    if (m.show === 'next') pointNextGarden();
    else if (m.show === 'rabbit') { if (W.rb) { newsTarget = { show: W.rabbitObj.worldPos.clone(), until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); } }
    else if (m.show === 'horse') { const h = nearestHorsePos(); if (h) { newsTarget = { show: h, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); } }
    else if (m.show) { newsTarget = { show: m.show, until: performance.now() + 4 * 60 * 1000 }; updateMapPins(); }
    if (m.sfx === 'victory') { sfxVictory(); launchConfetti(); } else if (m.sfx === 'pop') sfxPop();
  }
}
// The journal: the two parts, the squares, the rabbit, the harvest, the giant garden, written and read.
function gardenLines() {
  const g = game?.garden, x = gx(), dx = dtx();
  if (!game || !gardenW()) return [];
  if (!g?.seeds) return [`🥕 ${x.name} : ${x.notYet}`];
  const two = gardenPartTwo();
  const p1 = gardenDone1(g) ? dx.partDone : `: ${dx.partPlay}`;
  const p2 = !two ? `: ${dx.partLater}` : gardenDone2(g) ? dx.partDone : `: ${dx.partOpen}`;
  const l = [`🥕 ${x.name} — ${dx.part(p1, p2)}`, x.lines1(g.seeds, Math.min(g.planted, PLOT_N), Math.min(g.watered, PLOT_N), g.shoo > 0)];
  if (two && gardenDone1(g)) l.push(x.lines2(g.harvested, g.horse, g.visits > 0, g.back.filter(Boolean).length));
  const bag = ['carrot', 'potato', 'pumpkin'].filter((v) => (g.bag[v] ?? 0) > 0).map((v) => `${vegName(v, lang).pl} ${g.bag[v]}`);
  if (g.giants) bag.push(x.giants(g.giants));
  if (bag.length) l.push(`🧺 ${x.bag(bag.join(' · '))}`);
  return l;
}
function gardenSpeech() {
  const l = gardenLines(), dx = dtx();
  if (!l.length) return '';
  if (l.length === 1) return l[0].replace(/^\S+ /, '');
  const rest = l.slice(1).map((s) => s.replace(/^\S+ /, '').replace(/·/g, '.').replace(/ ✓/g, (lang === 'en' ? ' yes' : ' oui')).replace(/ …/g, (lang === 'en' ? ' not yet' : ' pas encore')).replace(/(\d)\/(\d)/g, (lang === 'en' ? '$1 of $2' : '$1 sur $2'))).join('. ');
  return `${dx.partSay(l[0].replace(/^\S+ /, '').replace('—', '.'))} ${rest}.`;
}

/* ===== HORSES ===== */
const horseArmorKind = () => (game?.crafted?.includes('horse_armor_diamond') ? 'diamond' : game?.crafted?.includes('horse_armor_iron') ? 'iron' : null);
function applyHorses() {
  const hm = scene3D?.horses;
  if (!hm) return;
  for (const h of hm.list) {
    const st = game?.horses?.[h.def.id];
    h.tamed = !!st?.tamed;
    hm.setArmor(h.def.id, h.tamed ? horseArmorKind() : null);
    const want = h.tamed ? `🐴 ${h.def.name[lang]}` : '🐴 ?';
    if (h.obj.labelText !== want) { h.obj.labelText = want; scene3D.setSpotMaterial(h.obj, 'talk', want); }
  }
  $('#dismount-btn').hidden = !hm.riding;
}
function horseInteract(obj) {
  const def = HORSES.find((d) => d.id === obj.horseId);
  game.horses ??= {};
  if (!game.horses[def.id]?.tamed) {
    spellContext = { type: 'horse', horseId: def.id, word: pickWord(levelAt(0)), tries: 0 };
    openSpellModal(`🐴 ${t.horseTitle}`, t.horseInstruction, '🐴');
    return;
  }
  if (gardenHorseWants()) { gardenHorseTouch(def); return; } // (a carrot from the garden first, J19)
  if (kitchenHorseWants()) { kitchenHorseTouch(def); return; } // (the golden carrot, J20)
  if (scene3D.horses.mount(def.id)) {
    ANIMAL_CRIES.horse();
    $('#dismount-btn').hidden = false;
    if (!progress.rideExplained) { progress.rideExplained = true; saveProgress(); const msg = t.horseRide(def.name[lang]); toast(msg, 5000); speak(msg.replace(/^\S+ /, ''), 0.95); }
  }
}
function dismountHorse() {
  const h = scene3D?.horses?.riding;
  if (!h) return;
  scene3D.horses.dismount();
  h.leftAt = { x: h.mesh.position.x, z: h.mesh.position.z };
  $('#dismount-btn').hidden = true;
}

/* ===== BOSSES, THE PUPPY, THE COTTAGE DECORATIONS ===== */
const bossDone = (b) => !!game?.bosses?.includes(b.id);
const bossOpen = (b) => !bossDone(b) && !!game?.story && (storyPast(b.after) || game.story.chapter >= 6);
function applyExtras() {
  for (const b of BOSSES) {
    const o = scene3D.interactables.find((i) => i.kind === 'boss' && i.bossId === b.id);
    if (bossDone(b)) { scene3D.bosses.setDefeated(b.id); continue; }
    // Always touchable: asleep, it explains how to wake it up.
    scene3D.setStoryActive(o, true);
    game.bossesAnnounced ??= [];
    if (bossOpen(b) && !game.bossesAnnounced.includes(b.id)) {
      game.bossesAnnounced.push(b.id);
      setTimeout(() => { const msg = t.bossAwake(b.emoji, b.name[lang]); toast(msg, 6000); speak(msg.replace(/[^\p{L}\p{N}\s.,:!?'’«»()-]/gu, ''), 0.95); sfxRoar(); }, 2500);
      saveGame();
    }
    const want = bossOpen(b) ? 'open' : 'asleep';
    if (o && o.labelSet !== want) { o.labelSet = want; scene3D.setSpotMaterial(o, 'talk', `${want === 'open' ? '⚔️' : '💤'} ${b.name[lang].replace(/^(le|la|the) /i, '')}`); }
  }
  const pet = scene3D.pet, po = pet?.obj;
  if (pet && game.pet?.tamed && !pet.tamed) { pet.tamed = true; pet.catchUp(); }
  applyPetLook();
  if (po && !po.labelSet) { po.labelSet = true; scene3D.setSpotMaterial(po, 'talk', game.pet?.tamed ? `🐶 ${game.pet.name}` : '🐶 ?'); }
  if (po && game.pet?.tamed && po.labelText !== game.pet.name) { po.labelText = game.pet.name; scene3D.setSpotMaterial(po, 'talk', `${['🐶', '🐕', '🐕‍🦺', '🐺', '🗿'][petStage()]} ${game.pet.name}${petHungry() ? ' 🍖' : ''}`); }
  // The puppy shows only its name (no spinning icon hiding it).
  if (po) po.iconHolder.children.filter((c) => !c.isCSS2DObject && c.isObject3D && !c.userData.label).forEach((c) => { c.visible = false; });
  for (const id of progress.decor ?? []) scene3D.placeDecor(id);
  applyHorses();
  scene3D.lightPortal(!!game.portalLit);
  const pobj = scene3D.portalObj;
  if (pobj && pobj.portalLabel !== !!game.portalLit) { pobj.portalLabel = !!game.portalLit; scene3D.setSpotMaterial(pobj, 'talk', game.portalLit ? `🌀 ${t.portalLabelOn}` : `🌀 ${t.portalLabelOff}`); }
}

function beginBoss(obj) {
  const b = BOSSES.find((x) => x.id === obj.bossId);
  if (!b || bossDone(b)) return;
  if (!bossOpen(b)) {
    // Asleep: say what wakes it up, and what to do now.
    const need = CHAPTERS.flatMap((c) => c.objectives.map((o) => ({ o, ch: c.id }))).find((x) => x.o.id === b.after);
    const now = currentObjective();
    const msg = t.bossSleeps(b.emoji, b.name[lang], need ? need.o.text[lang] ?? need.o.text.fr : '', need?.ch ?? 6, now ? now.text[lang] ?? now.text.fr : '');
    scene3D.bosses.stir(b.id);
    toast(msg, 7000);
    speak(msg.replace(/[^\p{L}\p{N}\s.,:!?'’«»()-]/gu, ''), 0.95);
    return;
  }
  bossFight = { id: b.id, hp: b.hp, max: b.hp };
  scene3D.bosses.wake(b.id);
  sfxRoar();
  renderBossBar();
  toast(t.bossIntro(b.name[lang]), 3000);
  speak(t.bossIntroSay(b.name[lang]), 0.95);
  setTimeout(nextBossWord, 1400);
}
let bossFight = null;
function nextBossWord() {
  if (!bossFight) return;
  const b = BOSSES.find((x) => x.id === bossFight.id);
  spellContext = { type: 'boss', bossId: b.id, word: pickWord(levelAt(1), { programme: false }), tries: 0 };
  openSpellModal(`${b.emoji} ${t.bossTitle(b.name[lang])}`, t.bossInstruction(bossFight.hp), b.emoji);
}
function renderBossBar() {
  const bar = $('#boss-bar');
  if (!bar) return;
  bar.hidden = !bossFight;
  if (!bossFight) return;
  const b = BOSSES.find((x) => x.id === bossFight.id);
  bar.replaceChildren(el('span', 'boss-name', `${b.emoji} ${b.name[lang]}`), el('span', 'boss-hp', '💚'.repeat(bossFight.hp) + '🖤'.repeat(bossFight.max - bossFight.hp)));
}
function sfxRoar() { playNoise({ freq: 160, q: 0.6, volume: 0.22, duration: 0.7 }); playTone(90, 0.6, 'sawtooth', 0.08); }
function winBoss() {
  const b = BOSSES.find((x) => x.id === bossFight?.id);
  if (!b) return;
  bossFight = null;
  renderBossBar();
  scene3D.bosses.defeat(b.id);
  game.bosses ??= [];
  game.bosses.push(b.id);
  progress.stars += 20; game.starsEarned += 20;
  setTimeout(() => gainHeart(`boss:${b.id}`), 3500);
  setTimeout(() => { sfxVictory(); launchConfetti(); smile(); }, 900);
  toast(t.bossWon(b.name[lang]), 4500);
  speak(t.bossWonSay, 0.95);
  updateGameUI(); updateObjectiveUI(); saveGame();
}

// The puppy.
const today = () => new Date().toISOString().slice(0, 10);
const petHungry = () => !!game?.pet?.tamed && game.pet.fedDay !== today();
// Meals make the puppy grow through 5 levels: puppy, dog, big dog, giant dog and, at the end,
// a dog golem. A dog can only eat so much: a few meals (more when it is bigger) every 10 minutes.
// The first meal of the day (when it is hungry) also gives 2 stars.
const PET_STAGES = [0, 3, 7, 12, 18];
const PET_MEALS_MAX = [2, 3, 3, 4, 5], PET_MEAL_WINDOW = 10 * 60 * 1000;
const petStage = (meals = game?.pet?.meals ?? 0) => PET_STAGES.reduce((st, need, i) => (meals >= need ? i : st), 0);
function applyPetLook() {
  const pet = scene3D?.pet;
  if (!pet || !game?.pet?.tamed) return;
  pet.setStage(petStage());
  pet.setArmor(!!game.crafted?.includes('dog_armor'));
}
function petInteract() {
  if (!game.pet?.tamed) {
    spellContext = { type: 'pet', word: pickWord(levelAt(0)), tries: 0 };
    openSpellModal(`🐶 ${t.petTitle}`, t.petInstruction, '🐶');
    return;
  }
  const pet = scene3D.pet;
  const food = ['meat', 'fish', 'brochette'].find((f) => (game.materials[f] ?? 0) > 0);
  const now = Date.now();
  game.pet.mealTimes = (game.pet.mealTimes ?? []).filter((at) => now - at < PET_MEAL_WINDOW);
  if (food && game.pet.mealTimes.length >= PET_MEALS_MAX[petStage()]) {
    const wait = Math.ceil((PET_MEAL_WINDOW - (now - game.pet.mealTimes[0])) / 60000);
    pet.trick();
    toast(t.petFull(game.pet.name, wait), 3600);
    speak(t.petFull(game.pet.name, wait).replace(/^\S+ /, ''), 0.95);
    return;
  }
  if (food) {
    game.pet.mealTimes.push(now);
    const hungry = petHungry();
    const before = petStage();
    game.materials[food] -= 1;
    if (!game.materials[food]) delete game.materials[food];
    game.pet.meals = (game.pet.meals ?? 0) + 1;
    game.pet.fedDay = today();
    pet.joy();
    defiEvent('feed');
    sfxCraft(); smile();
    if (hungry) { progress.stars += 2; game.starsEarned += 2; }
    const stage = petStage();
    if (stage > before) {
      applyPetLook();
      launchConfetti(); sfxVictory();
      toast(t.petGrew(game.pet.name, stage), 4500);
      speak(t.petGrew(game.pet.name, stage).replace(/^\S+ /, ''), 0.95);
    } else {
      const next = PET_STAGES[stage + 1];
      toast(hungry ? t.petFed(game.pet.name) : t.petFedMore(game.pet.name, next ? next - game.pet.meals : 0), 3600);
    }
    scene3D.pet.obj.labelText = null;
    updateGameUI(); renderCraftMenu(); applyExtras(); saveGame();
    return;
  }
  // No food: a cuddle (hearts, a happy little whine, the dog rolls over).
  pet.pat();
  defiEvent('pat');
  animalVoice({ type: 'sine', f0: 700, mid: 1100, f1: 800, dur: 0.35, filter: 'lowpass', freq: 2000, vol: 0.06 });
  smile();
  toast(petHungry() ? t.petHungry(game.pet.name) : t.petPat(game.pet.name), 3000);
}
// A dog bark: a breathy noise burst and a voice that drops quickly ("wouf"), twice. The bigger
// the dog, the deeper the bark; the golem's bark has a stony rumble.
function sfxBark() {
  const st = game?.pet?.tamed ? petStage() : 0;
  const base = [620, 520, 440, 360, 300][st] * (0.95 + Math.random() * 0.1);
  for (const at of [0, 0.26]) {
    playNoise({ freq: 1100, q: 0.8, volume: 0.09, duration: 0.05, delay: at });
    animalVoice({ type: 'sawtooth', f0: base, f1: base * 0.55, dur: 0.16, filter: 'bandpass', freq: 900, q: 0.9, vol: 0.16, delay: at });
    animalVoice({ type: 'square', f0: base / 2, f1: base * 0.28, dur: 0.14, filter: 'lowpass', freq: 700, vol: 0.06, delay: at });
    if (st === 4) playNoise({ type: 'lowpass', freq: 180, q: 1, volume: 0.1, duration: 0.25, delay: at });
  }
}
function petNamePicker(after) {
  const box = el('div', 'pet-names');
  for (const n of PET_NAMES[lang] ?? PET_NAMES.fr) {
    const b = el('button', 'btn btn-accent btn-small', n);
    b.type = 'button';
    b.addEventListener('click', () => {
      game.pet = { tamed: true, name: n, fedDay: null };
      scene3D.pet.tame();
      scene3D.pet.obj.labelText = null;
      box.replaceChildren(el('p', 'spell-success', t.petNamed(n)));
      speak(t.petNamed(n), 0.95);
      spellContext && (spellContext.finished = true);
      applyExtras(); saveGame();
      after?.();
    });
    box.append(b);
  }
  return box;
}
function setupPet() {
  const pet = scene3D?.pet;
  if (!pet) return;
  pet.onBark = () => {
    if (!game?.pet?.tamed) return;
    sfxBark();
    // The first time: say what it means, written and out loud.
    if (!progress.petBarkExplained) {
      progress.petBarkExplained = true;
      saveProgress();
      toast(t.petBarkExplain(game.pet.name), 5000);
      speak(t.petBarkExplain(game.pet.name).replace(/^🐶 /, ''), 0.95);
    }
    const pos = scene3D.worldToScreen?.(pet.mesh.position.clone().setY(pet.mesh.position.y + 1.2));
    if (pos) showFloatingText(pos.x, pos.y, t.petBark, '#ffffff');
  };
  let guardSaid = false;
  pet.onGuard = () => { sfxBark(); if (!guardSaid) { guardSaid = true; toast(t.petGuard(game.pet.name), 3200); } };
  pet.onBite = (armed) => {
    if (!game?.pet?.tamed) return;
    sfxBark(); sfxHit();
    if (!armed) { progress.stars += 1; game.starsEarned += 1; updateGameUI(); saveGame(); }
    if (!progress.petBiteExplained) { progress.petBiteExplained = true; saveProgress(); toast(t.petBite(game.pet.name), 4000); speak(t.petBite(game.pet.name).replace(/^\S+ /, ''), 0.95); }
  };
  pet.onDig = () => {
    if (!game?.pet?.tamed) return;
    const found = ['wood', 'stone', 'iron', 'flower', 'wheat', 'water'][Math.floor(Math.random() * 6)];
    game.materials[found] = (game.materials[found] ?? 0) + 1;
    sfxCraft();
    toast(t.petDug(game.pet.name, `${MATERIAL_EMOJI[found] ?? ''} ${materialName(found)}`), 3600);
    updateGameUI(); renderCraftMenu(); saveGame();
  };
}

// Show / hide the story things to match where the child is in the story.
// A step already done ahead of time (the bridge cast before the forest sign was fixed, a sign
// repaired early…): when the story reaches it, it plays and moves on by itself instead of waiting.
const SPELL_HOOKS = { forestBridge: 'pont-foret', marshFog: 'vent-marais', marshFire: 'feu-marais', mountainStairs: 'pierre-montagne', lighthouse: 'lumiere-phare', islandBridge: 'pont-ile' };
let catchingUp = false;
function catchUpStory() {
  const o = currentObjective();
  if (!o || catchingUp) return;
  const cid = SPELL_HOOKS[o.id];
  const region = o.id.endsWith('Sign') ? o.id.slice(0, -4) : null;
  const done = (cid && game.spells?.[cid]) || (region && TRAVEL[region] && game.story.travel?.[region]);
  if (!done) return;
  catchingUp = true;
  setTimeout(() => {
    catchingUp = false;
    if (currentObjective()?.id !== o.id || !$('#spell-modal').hidden || !$('#dialog').hidden) { setTimeout(catchUpStory, 1500); return; }
    playScene(o.id, () => { advanceStory(o.id); saveGame(); });
  }, 900);
}
function applyStoryState() {
  if (!scene3D || !game?.story) return;
  const st = game.story;
  applyExtras();
  catchUpStory();
  $('#grimoire-btn').hidden = !storyPast('talkMage');
  for (const sg of SIGNS) {
    const o = scene3D.setSignWord(sg.house, st.signs[sg.house] ? sg.word[6] : null);
    if (!o) continue;
    const open = !st.signs[sg.house];
    scene3D.setStoryActive(o, open);
    o.block.visible = true;
    if (open) scene3D.setSpotMaterial(o, 'talk', '🪧 ?');
  }
  for (const m of MIMOTS) {
    const o = scene3D.interactables.find((i) => i.kind === 'mimot' && i.mimotId === m.id);
    if (!o) continue;
    const tamed = st.mimots.includes(m.id);
    const show = !tamed && (m.story ? storyAt(m.story) : m.after ? storyPast(m.after) : storyPast('talkMage'));
    if (show && !st.mimotWords[m.id]) {
      st.mimotWords[m.id] = pickWord(levelAt(1), { programme: false })?.word;
    }
    if (show && o._letter !== st.mimotWords[m.id]?.[0]) { o._letter = st.mimotWords[m.id]?.[0] ?? '?'; o.active = true; scene3D.setMimotLetter(m.id, o._letter); }
    scene3D.setStoryActive(o, show);
    if (show) scene3D.setSpotMaterial(o, 'talk', '🐣 Mimot');
  }
  for (const page of Object.values(scene3D.pageObjs ?? {})) {
    scene3D.setStoryActive(page, storyAt(page.pageId));
    if (storyAt(page.pageId)) scene3D.setSpotMaterial(page, 'talk', '📄 ?');
  }
  for (const o of scene3D.interactables.filter((i) => i.kind === 'travel')) {
    const fixed = o.region === 'village' || st.travel?.[o.region];
    setTravelSignText(o, fixed);
    scene3D.setSpotMaterial(o, fixed ? 'talk' : 'talk', fixed ? '🧭 ' + (t.placeNames[o.region] ?? o.region) : '🪧 ?');
  }
  // Alaric: gone from the village once he is found out, at his tower, then on the paper island.
  scene3D.setNpcVisible('mage', !storyPast('page3') || storyPast('finale'));
  scene3D.setNpcVisible('alaricTower', storyAt('readBook'));
  scene3D.setNpcVisible('alaricIsland', storyPast('islandBridge') && !storyPast('finale'));
  if (scene3D.bookObj) { scene3D.setStoryActive(scene3D.bookObj, storyAt('readBook')); if (storyAt('readBook')) scene3D.setSpotMaterial(scene3D.bookObj, 'talk', '📖 ?'); }
  for (const id of ['alaricTower', 'alaricIsland']) { const o = scene3D.interactables.find((i) => i.kind === 'npc' && i.npcId === id); if (o?.active) scene3D.setSpotMaterial(o, 'talk', NPC_INFO[id]?.name[lang] ?? 'Alaric'); }
  refreshCircles();
  updateObjectiveUI();
  updateMapPins();
}

function showEnding() {
  const st = game.story;
  playScene('ending', () => {
    $('#end-title').textContent = t.theEnd;
    $('#end-stats').textContent = t.endStats(Object.keys(progress.wordStats ?? {}).length, st.mimots.length, progress.stars);
    $('#end-modal').hidden = false;
    for (let i = 0; i < 6; i++) setTimeout(() => { const p = scene3D.player.position; scene3D.particleBurst({ x: p.x + (Math.random() - 0.5) * 6, y: p.y + 3 + Math.random() * 2, z: p.z + (Math.random() - 0.5) * 6 }, ['#ffd36a', '#b08aff', '#6ad0ff', '#ff7ab0'][i % 4], 30); }, i * 350);
    sfxVictory();
  });
}

function beginSign(obj) {
  if (!storyPast('talkMage')) { toast(t.talkToMageFirst); return; }
  const sg = SIGNS.find((x) => x.house === obj.signHouse);
  const word = signWord(sg, progress.age ?? 6);
  spellContext = { type: 'sign', sign: sg, obj, word, tries: 0 };
  openSpellModal(`🪧 ${t.signTitle}`, t.signInstruction, '🪧');
}
function beginMimot(obj) {
  const w = game.story.mimotWords[obj.mimotId];
  const word = WORDS[lang].find((x) => x.word === w) ?? pickWord(levelAt(1), { programme: false });
  spellContext = { type: 'mimot', mimotId: obj.mimotId, obj, word, tries: 0 };
  openSpellModal(`🐣 ${t.mimotTitle}`, t.mimotInstruction, '🐣');
}

/* ===== TRAVEL SIGNPOSTS ===== */
function setTravelSignText(o, fixed) {
  const T = TRAVEL[o.region];
  setSignText(o.sign, o.region === 'village' ? 'Voyage' : fixed ? T.word[7] : null);
}
function travelWord(region) {
  const T = TRAVEL[region], age = progress.age ?? 6;
  const w = age <= 5 ? T.word[5] : age === 6 ? T.word[6] : T.word[7];
  const names = { f: 'èfe', m: 'ème', p: 'pé' };
  return w.length === 1 ? { word: w, level: 'story', say: `La lettre ${names[w] ?? w}… comme dans ${T.word[7]}.` } : { word: w, level: 'story', say: `${w}.` };
}
function useTravelSign(o) {
  const fixed = o.region === 'village' || game.story.travel?.[o.region];
  if (!fixed) {
    if (!storyPast('talkMage')) { toast(t.talkToMageFirst); return; }
    spellContext = { type: 'travel', region: o.region, obj: o, word: travelWord(o.region), tries: 0 };
    openSpellModal(`🪧 ${t.travelSignTitle}`, t.travelSignInstruction, '🪧');
    return;
  }
  const places = Object.keys(TRAVEL).filter((r) => r === 'village' || game.story.travel?.[r]);
  $('#travel-buttons').replaceChildren(...places.map((r) => {
    const b = el('button', `btn ${r === o.region ? 'btn-ghost' : 'btn-primary'}`, t.placeNames[r] ?? r);
    b.type = 'button';
    b.addEventListener('click', () => {
      if (r === o.region) { toast(t.notThere); return; }
      $('#travel-modal').hidden = true;
      const fade = $('#sleep-fade');
      fade.hidden = false; fade.classList.remove('is-out');
      setTimeout(() => {
        const back = TRAVEL[r].back;
        scene3D.teleport(back.x, back.z);
        setTimeout(() => { fade.classList.add('is-out'); setTimeout(() => { fade.hidden = true; }, 700); }, 300);
      }, 650);
    });
    return b;
  }));
  $('#travel-modal').hidden = false;
}

/* ===== KNOCK-OUT (lava, zombies): "Ouch!", fade, back to the last flag or the cottage bed ===== */
let knocking = false;
const lavaFallsAt = {};
function knockOut(reason) {
  if (knocking || !scene3D) return;
  knocking = true;
  sfxError();
  toast(reason === 'clacos' ? `🦔 ${axt().ko}` : t.ouch[reason] ?? t.ouch.lava);
  speak(t.ouchSay, 1);
  const fade = $('#sleep-fade');
  fade.hidden = false; fade.classList.remove('is-out');
  setTimeout(() => {
    let to = null;
    if (reason === 'lava') {
      game.parkour ??= { cp: null, done: false, falls: 0 };
      game.parkour.falls = (game.parkour.falls ?? 0) + 1;
      // Three falls on the same jump: a footbridge appears.
      const at = scene3D.lavaFailAt ?? -1;
      lavaFallsAt[at] = (lavaFallsAt[at] ?? 0) + 1;
      if (lavaFallsAt[at] >= 3 && scene3D.addLavaHelp(at)) setTimeout(() => toast(t.lavaHelp, 4000), 1600);
      // During a timed run (J9): back to the last flag of this run, not of the quest.
      const run = chronoLavaRace();
      const role = run ? run.cp : game.parkour?.cp;
      const cp = role && scene3D.lavaPillar(role);
      to = cp ?? { x: LAVA.start.x, z: LAVA.start.z };
      scene3D.lavaIndex = cp ? LAVA.pillars.findIndex((pp) => pp[4] === role) : -1;
      if (run) { scene3D.lavaLastRole = role ?? null; chronoFall(); }
    } else {
      const bed = scene3D.interactables.find((i) => i.kind === 'bed');
      to = bed ? { x: bed.worldPos.x + 1.0, z: bed.worldPos.z + 0.6 } : { x: 0, z: 6 };
    }
    scene3D.teleport(to.x, to.z);
    scene3D.lavaBurnt = false;
    scene3D.onKnockOut?.(reason);
    setTimeout(() => {
      fade.classList.add('is-out');
      setTimeout(() => { fade.hidden = true; knocking = false; if (reason === 'lava' && Math.random() < reviveChance()) beginRevive(); }, 700);
    }, 350);
  }, 650);
}

// After a fall in the lava: spell a word (from the child's easiest list) to set off again.
// A spelling word after a fall in the lava, one time in five (always in tests that ask for it).
function reviveChance() { return window.__se?.reviveAlways ? 1 : 0.2; }
// After a zombie victory, one time in four: a bonus word to spell (+2 ★ more).
const ZOMBIE_WORD_CHANCE = 0.25;
function beginZombieWord() {
  if (!game || !$('#spell-modal').hidden) return;
  const word = pickWord(levelAt(0));
  spellContext = { type: 'zombieWord', word, tries: 0 };
  openSpellModal(`🧟 ${t.zombieWordTitle}`, word.level === 'letters' ? t.reviveInstructionLetter : t.zombieWordInstruction, '🧟');
}
function beginRevive() {
  if (!game || !$('#spell-modal').hidden) return;
  const word = pickWord(levelAt(0));
  spellContext = { type: 'revive', word, tries: 0 };
  const instruction = { letters: t.reviveInstructionLetter }[word.level] ?? t.reviveInstruction;
  openSpellModal(`🔥 ${t.reviveTitle}`, instruction, '🔥');
}

/* ===== LAVA COURSE (side quest) ===== */
function restoreLava() {
  if (!scene3D) return;
  const pk = game.parkour;
  const reached = pk?.done ? LAVA_FLAGS.length : LAVA_FLAGS.indexOf(pk?.cp) + 1;
  LAVA_FLAGS.forEach((role, i) => scene3D.setLavaFlag(role, i < reached));
  if (pk?.done) scene3D.openLavaExit();
  if (game.fountainRaised) scene3D.raiseFountain(true);
}
function onLavaPillar(role) {
  chronoLavaPillar(role);
  game.parkour ??= { cp: null, done: false, falls: 0 };
  const pk = game.parkour;
  const i = LAVA_FLAGS.indexOf(role), cur = LAVA_FLAGS.indexOf(pk.cp);
  if (i >= 0 && i > cur) {
    pk.cp = role;
    LAVA_FLAGS.forEach((r, k) => scene3D.setLavaFlag(r, k <= i));
    toast(t.flagReached); sfxCraft(); saveGame();
  }
  if (role === 'finish' && !pk.done && LAVA_FLAGS.indexOf(pk.cp) === LAVA_FLAGS.length - 1) {
    pk.done = true;
    pk.doneAt = Date.now();
    scene3D.openLavaExit();
    const p = scene3D.player.position;
    for (let k = 0; k < 4; k++) setTimeout(() => scene3D.particleBurst({ x: p.x, y: p.y + 2, z: p.z }, ['#ffd36a', '#ff7a1e', '#ffffff'][k % 3], 28), k * 300);
    sfxVictory();
    toast(t.lavaDone(pk.falls ?? 0));
    speak(t.lavaDoneSay, 0.95);
    progress.stars += 10; game.starsEarned += 10;
    updateGameUI();
    updateObjectiveUI();
    saveGame();
  }
}
// Back at the fountain after winning the course: it rises.
function checkFountain() {
  if (!scene3D || !game?.parkour?.done || game.fountainRaised) return;
  const p = scene3D.player.position;
  if (Math.hypot(p.x, p.z) > 4.5) return;
  game.fountainRaised = true;
  scene3D.raiseFountain();
  sfxVictory();
  toast(t.fountainUp);
  speak(t.fountainUp, 0.95);
  updateObjectiveUI();
  saveGame();
}

/* ===== WORD MAGIC ===== */
function refreshCircle(obj) {
  const sp = spellById(obj.spellId);
  const ch = !spellUnlocked(sp) && sp.story && CHAPTERS.find((c) => c.objectives.some((o) => o.id === sp.story));
  scene3D.setSpotMaterial(obj, 'spell', spellUnlocked(sp) ? `${sp.emoji} ${spellName(sp)}` : `🔒 ${spellName(sp)}${ch ? ` · ${t.chapterShort(ch.id)}` : ''}`);
}
function refreshCircles() { for (const o of scene3D?.interactables ?? []) if (o.kind === 'circle') refreshCircle(o); }
function spellUnlocked(sp) { return !!sp && ((sp.unlock !== null && (progress.stars ?? 0) >= sp.unlock) || (!!sp.story && !!game?.story && storyPast(sp.story))); }
function spellName(sp) { return sp.name[lang] ?? sp.name.fr; }
function beginSpellCast(circle) {
  initAudio();
  const sp = spellById(circle.spellId);
  if (!spellUnlocked(sp)) {
    const ch = sp.story && CHAPTERS.find((c) => c.objectives.some((o) => o.id === sp.story));
    toast(ch ? t.spellLockedChapter(spellName(sp), ch.id) : sp.unlock === null ? (sp.soon?.[lang] ?? t.spellSoon) : t.spellLocked(spellName(sp), sp.unlock));
    return;
  }
  if (scene3D.spellObjects?.[circle.cid ?? sp.id]?.node?.active) { toast(t.spellAlready); return; }
  const word = spellWord(sp, progress.age ?? 6, lang);
  spellContext = { type: 'spell', spell: sp, circle, word, tries: 0 };
  openSpellModal(`${sp.emoji} ${t.spellTitle} : ${spellName(sp)}`, t.spellInstruction, sp.emoji);
}
function renderGrimoire() {
  const age = progress.age ?? 6;
  $('#grimoire-grid').replaceChildren(...SPELLS.map((sp) => {
    const open = spellUnlocked(sp);
    const cast = !!game?.spells?.[sp.id];
    const card = el('button', `spell-card${open ? '' : ' is-locked'}${cast ? ' is-cast' : ''}`);
    card.type = 'button';
    const w = spellWord(sp, age, lang);
    card.append(
      el('span', 'spell-emoji-big', sp.emoji),
      el('span', 'spell-name', spellName(sp)),
      el('span', 'spell-word', open ? showWord(w.word) : '• • •'),
      el('span', 'spell-effect', sp.effect[lang] ?? sp.effect.fr),
      el('span', 'spell-state', sp.unlock === null ? (sp.soon?.[lang] ?? t.spellSoon) : !open ? `🔒 ${sp.unlock} ★` : cast ? `✓ ${t.spellUsed}` : t.spellReady),
    );
    if (open) card.addEventListener('click', () => speak(w.say ?? w.word, 0.85));
    return card;
  }));
}

/* ===== CRAFTING ===== */

function hasParts(item) {
  const need = {};
  for (const p of item.parts) need[p] = (need[p] ?? 0) + 1;
  return Object.entries(need).every(([p, n]) => (game?.materials[p] ?? 0) >= n);
}

function renderCraftMenu() {
  const container = $('#craft-list');
  if (!container) return;
  const ready = FINITE_CRAFTS.filter((item) => !game?.crafted.includes(item.id) && (item.requires ?? []).every((r) => game?.crafted.includes(r)) && hasParts(item)).length;
  const badge = $('#craft-badge');
  if (badge) { badge.hidden = ready === 0; badge.textContent = ready; }
  $('#craft-open-btn')?.classList.toggle('has-ready', ready > 0);
  container.replaceChildren(...CRAFTABLES.filter((item) => (!item.needsPet || game?.pet?.tamed) && (!item.needsHorse || Object.values(game?.horses ?? {}).some((h) => h.tamed))).map((item) => {
    const already = !item.repeat && game?.crafted.includes(item.id);
    const reqOk = (item.requires ?? []).every((r) => game?.crafted.includes(r));
    const canCraft = !already && reqOk && hasParts(item);
    const node = el('div', `craft-card ${canCraft ? 'is-available' : ''} ${already ? 'is-done' : ''} ${reqOk ? '' : 'is-locked'}`);
    const partsDisplay = item.parts.map((p) => `${MATERIAL_EMOJI[p] ?? ''} ${materialName(p)}`).join(' + ');
    node.append(el('span', 'craft-emoji', item.emoji), el('span', 'craft-name', itemName(item)), el('span', 'craft-parts', partsDisplay));
    if (item.requires) {
      node.append(el('span', 'craft-requires', `${t.requires} ${item.requires.map((r) => craftable(r)?.emoji ?? r).join(' + ')}`));
    }
    const have = item.repeat ? game?.materials[item.id] ?? 0 : 0;
    node.append(el('span', 'craft-status', already ? '✓' : canCraft ? '→' : have ? `×${have}` : ''));
    if (canCraft) {
      node.addEventListener('click', () => beginCraft(item));
      node.classList.add('is-clickable');
    }
    return node;
  }));
}

function beginCraft(item) {
  initAudio();
  $('#craft-drawer').hidden = true;
  // Materials were earned by spelling list words; crafting itself just builds the object.
  spellContext = { type: 'craft', item };
  finishCrafting();
}

function item_emoji(item) { return item.emoji; }

function finishCrafting() {
  const item = spellContext.item;
  const info = { name: itemName(item), parts: item.parts };
  // Consume materials
  for (const part of info.parts) {
    game.materials[part] = Math.max(0, (game.materials[part] ?? 1) - 1);
    if (game.materials[part] === 0) delete game.materials[part];
  }
  const base = item.id.split('_')[0];
  if (item.repeat) game.materials[item.id] = (game.materials[item.id] ?? 0) + 1;
  else {
    game.crafted.push(item.id);
    if (HOLDABLE_IDS.includes(base)) { game.equipped = null; equipItem(bestVersion(base)); }
    else if (item.id.startsWith('horse_armor')) { applyHorses(); setTimeout(() => toast(t.horseArmor(item.id.endsWith('diamond')), 4000), 1200); }
    else if (item.id === 'heart_pie') { if (!gainHeart('pie')) setTimeout(() => toast(t.pieYum, 3000), 1200); }
    else if (item.id === 'dog_armor') { scene3D?.pet?.setArmor(true); setTimeout(() => toast(t.petArmor(game.pet?.name ?? ''), 4000), 1200); }
    else scene3D?.spawnTrophy(item.id);
  }
  saveGame();
  progress.victories += 1;
  const earned = item.repeat ? 2 : 10;
  progress.stars += earned;
  game.starsEarned += earned;
  sfxCraft();
  sfxVictory();
  launchConfetti();

  const pos = scene3D?.getPlayerScreenPosition();
  if (pos) showFloatingText(pos.x, pos.y - 40, `${item.emoji} +${earned} ★`, '#ffc233');

  spellContext = null;
  $('#spell-modal').hidden = true;
  saveProgress();
  updateGameUI();
  renderCraftMenu();

  speak(`${t.craftedText} ${info.name}!`, 0.9);

  // Check if all items crafted
  if (FINITE_CRAFTS.every((c) => game.crafted.includes(c.id))) {
    setTimeout(() => finishGame(true), 1500);
  }
}

/* ===== SPELLING ===== */

function setSpellLocked(locked) {
  isLocked = locked;
  spellInput.readOnly = locked || progress.keyboard;
  spellCheckBtn.hidden = locked;
  spellContinueBtn.hidden = !locked;
}

// Letters as the child sees them on the keyboard, in the boxes and on the writing pad:
// a capital for the first letter of the word, small letters after (é → É keeps its accent).
function showLetter(ch, i) {
  // With a pronoun written before the verb ("Nous" + sommes), the capital is on the pronoun.
  return i === 0 && !spellContext?.word?.prefix ? ch.toLocaleUpperCase(lang === 'fr' ? 'fr-FR' : 'en-US') : ch.toLocaleLowerCase();
}
function showPrefix(p) { return p[0].toLocaleUpperCase('fr-FR') + p.slice(1); }
const showWord = (w) => [...w].map(showLetter).join('');
// The keyboard shows capitals for the first letter only, then small letters.
function refreshKeyCase() {
  const first = spellInput.value.length === 0 && !spellContext?.word?.prefix;
  spellKeyboard.classList.toggle('is-caps', first);
  for (const k of spellKeyboard.querySelectorAll('.key[data-letter]')) k.textContent = first ? showLetter(k.dataset.letter, 0) : k.dataset.letter;
}

// A mini-phrase (J11): each word on its own group of boxes (the line only breaks between words), the
// apostrophes in place, the optional "e" of a sentence about the child, and the final "." or "?".
function phraseTiles(guess, scored) {
  const w = spellContext.word, target = w.word, states = scored ? scoreGuess(guess, target) : null;
  const groups = [];
  let cur = el('div', 'tile-word');
  const kept = spellContext.kept;
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === ' ') { groups.push(cur); cur = el('div', 'tile-word'); continue; }
    let tile;
    if (isAuto(ch)) tile = el('div', 'tile tile-punct', '’');
    else {
      tile = el('div', `tile${states ? ` tile-${states[i]?.state ?? 'absent'}` : ''}`, showLetter(guess[i] ?? '', i));
      if (kept?.has(i)) tile.classList.add('is-kept');
      if (!scored && i === guess.length && !isLocked) tile.classList.add('is-next');
    }
    cur.append(tile);
  }
  if (w.optE) {
    const opt = el('div', `tile tile-opt${scored && guess.length > target.length ? ' tile-correct' : ''}`, guess[target.length] ?? '');
    if (!scored && guess.length === target.length && !isLocked) opt.classList.add('is-next');
    cur.append(opt);
  }
  cur.append(el('div', `tile-end${spellContext.punctDone ? ' is-done' : ''}`, spellContext.punctDone ? w.punct : '…'));
  groups.push(cur);
  // Words still wrong after a try are marked (only those are written again).
  if (scored && !sentenceOk(guess, target, w.optE)) {
    const ok = keptLetters(guess, target, w.optE);
    let k = 0;
    for (let i = 0; i < target.length; i++) { if (target[i] === ' ') { k++; continue; } if (!ok.has(i)) groups[k].classList.add('is-wrong'); }
  }
  return groups;
}

function renderSpellTiles() {
  const target = spellContext?.word?.word ?? '';
  if (spellContext?.word?.phrase) {
    spellTilesEl.classList.add('is-phrase');
    spellTilesEl.replaceChildren(...phraseTiles(spellInput.value, false));
    refreshKeyCase();
    const n = spellInput.value.length;
    spellCheckBtn.disabled = isLocked || !(n === target.length || (spellContext.word.optE && n === target.length + 1));
    return;
  }
  spellTilesEl.classList.remove('is-phrase');
  const length = Math.max(target.length, spellInput.value.length);
  const tiles = Array.from({ length }, (_, i) => {
    if (target[i] === ' ') return el('div', 'tile tile-space', '');
    const tile = el('div', 'tile', showLetter(spellInput.value[i] ?? '', i));
    if (i === spellInput.value.length && !isLocked) tile.classList.add('is-next');
    return tile;
  });
  const prefix = spellContext?.word?.prefix, suffix = spellContext?.word?.suffix;
  if (prefix) tiles.unshift(el('div', `tile-prefix${prefix.endsWith('’') ? ' is-elided' : ''}`, showPrefix(prefix)));
  if (suffix) tiles.push(el('div', `tile-suffix${suffix.startsWith('’') ? ' is-elided' : ''}`, suffix));
  spellTilesEl.replaceChildren(...tiles);
  refreshKeyCase();
  // "Check" only works once every letter is filled in (no quick empty guesses).
  spellCheckBtn.disabled = isLocked || spellInput.value.length !== target.length;
}

function scoreGuess(guess, target) {
  const result = [...guess].map((letter) => ({ letter, state: 'absent' }));
  const unmatched = {};
  for (let i = 0; i < target.length; i += 1) {
    if (guess[i] === target[i]) result[i].state = 'correct';
    else unmatched[target[i]] = (unmatched[target[i]] ?? 0) + 1;
  }
  result.forEach((item) => {
    if (item.state !== 'correct' && unmatched[item.letter] > 0) {
      item.state = 'present'; unmatched[item.letter] -= 1;
    }
  });
  return result;
}

function scoredTiles(guess, target) {
  if (spellContext?.word?.phrase) return phraseTiles(guess, true);
  const prefix = spellContext?.word?.prefix, suffix = spellContext?.word?.suffix;
  const tiles = scoredTilesOnly(guess, target);
  if (prefix) tiles.unshift(el('div', `tile-prefix${prefix.endsWith('’') ? ' is-elided' : ''}`, showPrefix(prefix)));
  if (suffix) tiles.push(el('div', `tile-suffix${suffix.startsWith('’') ? ' is-elided' : ''}`, suffix));
  return tiles;
}
function scoredTilesOnly(guess, target) {
  return scoreGuess(guess, target).map(({ letter, state }, i) => el('div', `tile tile-${state}`, showLetter(letter, i)));
}

function updateSpellAttempts() {
  const remaining = MAX_TRIES - (spellContext?.tries ?? 0);
  $('#spell-attempts').textContent = `${remaining} ${remaining === 1 ? t.tryLeft : t.triesLeft}`;
}

function checkSpelling() {
  if (!spellContext || isLocked) return;
  const guess = spellInput.value.trim().toLowerCase();
  const target = spellContext.word.word;
  if (spellContext.word.phrase) { checkPhrase(guess); return; }
  if (guess.length !== target.length) return;
  // After three misses the word is shown and must be copied out to close the window.
  if (spellContext.copyMode) {
    if (guess === target) {
      setSpellLocked(true);
      spellTilesEl.replaceChildren(...scoredTiles(guess, target));
      handleSpellSuccess();
    } else {
      sfxError();
      setSpellLocked(true);
      spellTilesEl.replaceChildren(...scoredTiles(guess, target));
      setTimeout(() => { setSpellLocked(false); spellInput.value = ''; renderSpellTiles(); }, 1200);
    }
    return;
  }
  spellContext.tries += 1;
  setSpellLocked(true);
  spellTilesEl.replaceChildren(...scoredTiles(guess, target));
  updateSpellAttempts();
  if (!spellContext.guest) recordAttempt(spellContext.word, guess, guess === target, spellContext.tries + (spellContext.hwMissed ? 1 : 0));
  if (guess === target) handleSpellSuccess();
  else handleSpellFailure(target);
  saveProgress();
}

// A mini-phrase (J11): the letters, then "." or "?" chosen by ear.
function checkPhrase(guess) {
  const w = spellContext.word, target = w.word;
  if (!(guess.length === target.length || (w.optE && guess.length === target.length + 1))) return;
  const ok = sentenceOk(guess, target, w.optE);
  if (spellContext.copyMode) {
    setSpellLocked(true);
    spellTilesEl.replaceChildren(...scoredTiles(guess, target));
    if (ok) openPunctStep();
    else { sfxError(); setTimeout(() => { setSpellLocked(false); resetSpellInput(); renderSpellTiles(); }, 1200); }
    return;
  }
  spellContext.tries += 1;
  setSpellLocked(true);
  spellTilesEl.replaceChildren(...scoredTiles(guess, target));
  updateSpellAttempts();
  if (!spellContext.guest) recordAttempt(w, guess, ok, spellContext.tries + (spellContext.hwMissed ? 1 : 0));
  if (ok) openPunctStep();
  else {
    // Keep the right words: only the wrong ones are written again.
    spellContext.kept = keptLetters(guess, target, w.optE);
    handleSpellFailure(target);
    if (spellContext.tries < MAX_TRIES) {
      const n = wrongWords(guess, target, w.optE).length;
      spellResultEl.append(el('p', 'spell-hint', (PHX[lang] ?? PHX.fr).fixWords(n)));
    } else spellContext.kept = null;
  }
  saveProgress();
}
function openPunctStep() {
  const ctx = spellContext, w = ctx.word, x = PHX[lang] ?? PHX.fr;
  ctx.punctTries = 0;
  spellCheckBtn.hidden = true; spellContinueBtn.hidden = true;
  spellRevealEl.hidden = true;
  const pick = (p) => {
    if (spellContext !== ctx || ctx.punctDone) return;
    if (p === w.punct) {
      ctx.punctDone = true;
      sfxType(); playTone(1568, 0.08, 'triangle', 0.05);
      spellTilesEl.replaceChildren(...phraseTiles(spellInput.value.trim().toLowerCase(), true));
      handleSpellSuccess();
      // The punctuation step hid "Continue": bring it back, or the window can never close.
      setSpellLocked(true);
      return;
    }
    ctx.punctTries++;
    sfxError();
    if (ctx.punctTries >= 2) {
      // The second miss: the right sign is shown and said (no frustration).
      speak(`${x.punctWas(w.punct === '?')} ${w.say}`, 0.9);
      setTimeout(() => pick(w.punct), 1600);
      return;
    }
    speak(`${x.punctAgain} ${w.say}`, 0.85);
  };
  const dot = el('button', 'btn punct-btn', '.'), q = el('button', 'btn punct-btn', '?');
  dot.type = 'button'; q.type = 'button';
  dot.setAttribute('aria-label', x.dot); q.setAttribute('aria-label', x.question);
  dot.dataset.punct = '.'; q.dataset.punct = '?';
  dot.addEventListener('click', () => pick('.')); q.addEventListener('click', () => pick('?'));
  const again = el('button', 'btn btn-ghost btn-small', '🔊');
  again.type = 'button'; again.addEventListener('click', () => speak(w.say, 0.85));
  const row = el('div', 'punct-row');
  row.append(dot, q, again);
  spellResultEl.replaceChildren(el('p', 'spell-hint', x.punctAsk), row);
  spellResultEl.hidden = false;
  speak(`${w.say} ${x.punctAsk}`, 0.9);
}

function handleSpellSuccess() {
  const { word, tries, type } = spellContext;
  spellContext.finished = true;
  const copied = !!spellContext.copyMode;
  const firstTry = tries === 1 && !copied && !spellContext.hwMissed;
  const wordStr = word.word;
  const cardKey = word.id ?? word.word;
  const wasDifficult = !!progress.difficult[cardKey];
  const guest = !!spellContext.guest; // (the second player of a duel, J29: the child's progress does not move)

  if (guest) {
    // nothing: the streak, the cards and the challenges are the child's
  } else if (copied) {
    streak = 0;
  } else if (firstTry) {
    if (game?.pet?.tamed) scene3D?.pet?.joy();
    streak += 1;
    if (streak >= 10) gainHeart('streak10');
  } else { streak = 0; }
  const record = firstTry && !copied && !guest ? streakRecord(streak) : false;
  // Sentence rules: words since the last sentence, sentences written.
  if (guest) { /* (not the child's) */ } else if (isSentence(word)) progress.phrasesDone = (progress.phrasesDone ?? 0) + 1;
  else progress.sincePhrase = (progress.sincePhrase ?? 0) + 1;
  if (streak > (progress.bestStreak || 0)) progress.bestStreak = streak;

  const streakBonus = streak >= 2 ? Math.min(streak - 1, 3) : 0;
  const baseEarned = firstTry ? FIRST_TRY_STARS : RETRY_STARS;
  // Copying the shown word gives the material but no stars.
  const golden = !!spellContext.golden && firstTry;
  const earned = (copied || guest ? 0 : baseEarned + streakBonus) * (golden ? 3 : 1);
  progress.stars += earned;
  game.starsEarned += earned;
  if (!copied && !guest) game.wordsSpelled += 1;
  if (guest) { /* (not the child's cards) */ } else if (firstTry) {
    if (!progress.mastered[cardKey]) setTimeout(() => toast(`🃏 ${t.newCard} : ${word.pic ?? WORD_EMOJI[lang]?.[wordStr] ?? ''} ${cardKey}`), 600);
    progress.mastered[cardKey] = true;
    delete progress.difficult[cardKey];
  }
  else if (!copied) { progress.difficult[cardKey] = (progress.difficult[cardKey] ?? 0) + 1; }

  sfxMine();
  if (streak >= 2) sfxStreak(streak);
  cheerSuccess({ firstTry, copied, earned, golden, record });
  if (!copied && !guest) {
    defiEvent('word');
    if (firstTry) defiEvent('firstTry');
    if (firstTry) flameFirstTry();
    if (firstTry && type !== 'flame') flameLog(1);
    if (scene3D?.horses?.riding) defiEvent('horseWord');
    if (firstTry) powersHardWord(word, wasDifficult, type);
    medalWord(word); // (the word giraffe's long words, J30)
  }
  if (type === 'mine') {
    defiEvent('mine');
    if (spellContext.material === 'chest') defiEvent('chest');
    if (spellContext.material === 'flower') defiEvent('flower');
  }

  const pos = scene3D?.getPlayerScreenPosition();
  if (pos) {
    if (earned > 0) showFloatingText(pos.x, pos.y - 30, `+${earned} ★${streakBonus > 0 ? ` STREAK ${streak}x!` : ''}`, '#ffc233');
  }

  // 3D particle burst at mine object or player
  if (scene3D && spellContext.mineObj) {
    scene3D.particleBurst(spellContext.mineObj.worldPos, '#ffaa00', 20);
  } else if (scene3D) {
    const p = scene3D.player.position.clone(); p.y = 1;
    scene3D.particleBurst(p, '#ffaa00', 20);
  }

  if (type === 'mine') {
    let material = spellContext.material;
    const obj = spellContext.mineObj;
    let lootText = '';
    if (material === 'chest') {
      // Treasure: something random inside.
      const loot = rollLoot();
      game.chests = (game.chests ?? 0) + 1;
      scene3D?.openChest(obj);
      for (const [m, n] of Object.entries(loot.materials ?? {})) game.materials[m] = (game.materials[m] ?? 0) + n;
      if (loot.stars) { progress.stars += loot.stars; game.starsEarned += loot.stars; }
      lootText = [...Object.entries(loot.materials ?? {}).map(([m, n]) => `${MATERIAL_EMOJI[m]} ${materialName(m)} ×${n}`), loot.stars ? `${loot.stars} ★` : ''].filter(Boolean).join(' · ');
      material = Object.keys(loot.materials ?? {})[0] ?? null;
    }
    if (obj?.nodeType === 'fish') game.fish = (game.fish ?? 0) + 1;
    // Diamond and obsidian tools gather twice as much.
    const tool = obj?.requires ? bestVersion(obj.requires) : null;
    const amount = tool && tool.includes('_') ? 2 : 1;
    if (!lootText) game.materials[material] = (game.materials[material] ?? 0) + amount;
    if (obj?.kind === 'node') {
      if (obj.nodeType === 'chest') setTimeout(() => scene3D?.depleteNode(obj), 1400);
      else scene3D?.depleteNode(obj);
    }
    else if (obj) {
      const others = (scene3D?.interactables ?? []).filter((o) => o !== obj && o.name === obj.name).map((o) => o.material);
      const next = pickMaterial(obj.houseType, others);
      scene3D?.setSpotMaterial(obj, next, spotLabel(obj, next));
    }
    sfxBreak();
    saveGame();
    const sentence = spellContext.word.sentence ?? buildSentence(wordStr, lang);
    const bravo = copied ? t.copiedWell : praise(firstTry);
    spellResultEl.replaceChildren(
      el('p', 'spell-success', bravo),
      ...(golden ? [el('p', 'spell-golden', goldTxt().won)] : []),
      el('p', 'spell-sentence', sentence),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
      el('p', 'spell-material', lootText ? `🎁 ${t.treasureFound} ${lootText}` : `${MATERIAL_EMOJI[material] ?? ''} ${t.gotMaterial}${lang === 'fr' ? ' :' : ':'} ${materialName(material)}${amount > 1 ? ` ×${amount}` : ''}`),
    );
    if (streak >= 2) spellResultEl.appendChild(el('p', 'spell-streak-badge', lang === 'fr' ? `🔥 ${streak} d’affilée ! +${streakBonus} ★ bonus` : `🔥 ${streak} in a row! +${streakBonus} ★ bonus`));
    spellResultEl.hidden = false;
    // The praise is said too (a 5-year-old cannot read it yet), then the word's little sentence.
    speak(copied ? sentence : `${record ? funTxt().recordSay(streak) : bravo} ${sentence}`, 0.9);
    flyItem(lootText ? '🎁' : MATERIAL_EMOJI[material]);
  } else if (type === 'sign') {
    const sg = spellContext.sign;
    game.story.signs[sg.house] = true;
    { const w = spellContext.obj.worldPos; scene3D?.particleBurst({ x: w.x, y: w.y + 1.6, z: w.z }, '#ffe08a', 26); }
    sfxCraft();
    const name = sg.word[6];
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🪧 ${t.signBack(name.toUpperCase())}`),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(t.signBack(name), 0.9);
    const ctxDone = () => { advanceStory('signs'); if (storyAt('mimot')) playScene('signsDone'); };
    spellContext.after = ctxDone;
  } else if (type === 'boss') {
    const b = BOSSES.find((x) => x.id === spellContext.bossId);
    bossFight.hp -= 1;
    scene3D?.bosses.hit(b.id);
    sfxHit();
    renderBossBar();
    const won = bossFight.hp <= 0;
    spellResultEl.replaceChildren(
      el('p', 'spell-success', won ? `🏆 ${t.bossWon(b.name[lang])}` : `💥 ${t.bossHit(bossFight.hp)}`),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned + (won ? 20 : 0)} ${t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(won ? t.bossWonSay : t.bossHitSay, 0.95);
    spellContext.after = won ? winBoss : () => { scene3D?.bosses.attack(b.id); sfxRoar(); setTimeout(nextBossWord, 1100); };
  } else if (type === 'horse') {
    const def = HORSES.find((d) => d.id === spellContext.horseId);
    game.horses ??= {};
    game.horses[def.id] = { tamed: true };
    ANIMAL_CRIES.horse(); sfxVictory();
    spellResultEl.replaceChildren(el('p', 'spell-success', `🐴 ${t.horseTamed(def.name[lang])}`), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${t.stars}`));
    spellResultEl.hidden = false;
    speak(t.horseTamed(def.name[lang]), 0.95);
    applyHorses(); renderCraftMenu(); saveGame();
  } else if (type === 'portal') {
    game.portalLit = true;
    scene3D?.lightPortal(true);
    sfxVictory(); launchConfetti();
    spellResultEl.replaceChildren(el('p', 'spell-success', `🌀 ${t.portalLit}`), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${t.stars}`));
    spellResultEl.hidden = false;
    speak(t.portalLit, 0.95);
    applyExtras(); saveGame();
    spellContext.after = () => { if (game) setTimeout(lavaPortalGo, 300); }; // (J25: and through it, the Fire World)
  } else if (type === 'pet') {
    sfxVictory();
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🐶 ${t.petTamed}`),
      el('p', 'spell-sentence', t.petChooseName),
      petNamePicker(),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(t.petTamed + ' ' + t.petChooseName, 0.95);
    // A name must be chosen before going on (a default one if the child just taps Continue).
    spellContext.after = () => { if (!game.pet?.tamed) { game.pet = { tamed: true, name: (PET_NAMES[lang] ?? PET_NAMES.fr)[0], fedDay: null }; scene3D.pet.tame(); scene3D.pet.obj.labelText = null; applyExtras(); saveGame(); } };
  } else if (type === 'flame') {
    const r = flameSpelled(spellContext.mode);
    spellResultEl.replaceChildren(el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    spellContext.after = r.after;
  } else if (type === 'surprise') {
    const r = surpriseOpened();
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'snow') {
    const r = snowSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', r.text), ...(r.hats ? [hatPicker()] : []), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'chrono') {
    const r = chronoSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['rocket', 'moonpart', 'moonstar', 'moonflag', 'candybox', 'candystation', 'candybutton', 'miniphrase'].includes(type)) {
    const r = type.startsWith('moon') || type === 'rocket' ? moonSpelled(spellContext) : candySpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['bowmake', 'arrow', 'bownight', 'clacchest'].includes(type)) {
    spellContext.firstTry = firstTry;
    const r = archerySpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['zwake', 'zchain', 'zstar', 'zsoar', 'skystone', 'skysheep', 'skychest'].includes(type)) {
    const r = dragonSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['fireboard', 'firejet', 'firequeen'].includes(type)) {
    spellContext.firstTry = firstTry;
    const r = fireSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['buildopen', 'buildmore', 'buildtnt', 'buildname'].includes(type)) {
    const r = buildSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['gseeds', 'gplant', 'gwater', 'grabbit', 'gharvest', 'ghorse', 'gpotion', 'gsnail', 'gseed', 'ggrow'].includes(type)) {
    const r = gardenSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['mwrite', 'mgive', 'mmelt', 'mreply', 'pgift', 'psanta'].includes(type)) {
    const r = mailSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'lvword') {
    const r = lavaSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['frfake', 'frflag', 'frfinal'].includes(type)) {
    const r = farceSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'dword' || type === 'dteam') {
    const r = type === 'dword' ? duelSpelled(spellContext) : d_teamSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), ...(spellContext.guest ? [] : [el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`)]));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    spellContext.after = r.after;
  } else if (type === 'tmword') {
    const r = tmSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text.replace(/^\S+ /, ''), 0.95);
    spellContext.after = r.after;
  } else if (type === 'medword') {
    const r = medSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    spellContext.after = r.after;
  } else if (type === 'tword') {
    const r = tourSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    spellContext.after = r.after;
  } else if (['xball', 'xgar', 'xrung', 'xstar', 'xlight', 'xgift'].includes(type)) {
    const r = treeSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['qfetch', 'qgive', 'qbuy'].includes(type)) {
    const r = questSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say || r.text, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'cook') {
    const r = kitchenSpelled(spellContext, firstTry, copied);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['palcrate', 'palpile', 'paltame', 'palname'].includes(type)) {
    const r = palsSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), ...(r.node ? [r.node] : []), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['shears', 'shear', 'dye', 'rainbow'].includes(type)) {
    const r = woolSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['advent', 'sheephat', 'sledwax', 'sledstart', 'sledend'].includes(type)) {
    const r = winterSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (['pirtrunk', 'pirdig', 'pirlock', 'pirbell', 'piroyster', 'pirchest'].includes(type)) {
    const r = pirateSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'minebarrier') {
    const r = mineBarrierSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'minecart') {
    const r = mineSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', praise(firstTry)), el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    if (r.emoji) flyItem(r.emoji);
    spellContext.after = r.after;
  } else if (type === 'copper') {
    const r = copperSpelled(spellContext);
    spellResultEl.replaceChildren(el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    spellContext.after = r.after;
  } else if (type === 'powers') {
    const r = powersSpelled(spellContext, copied);
    spellResultEl.replaceChildren(el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    spellContext.after = r.after;
  } else if (type === 'album') {
    const r = albumStick(spellContext.cardId);
    spellResultEl.replaceChildren(el('p', 'spell-success', r.text), el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`));
    spellResultEl.hidden = false;
    speak(r.say, 0.95);
    spellContext.after = r.after;
  } else if (type === 'jumpchest') {
    const { got, say } = openJumpChest();
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🎉 ${dtx().chestOpen}`),
      el('p', 'spell-material', `🎁 ${got.join(' · ')}`),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(say, 0.95);
  } else if (type === 'flash') {
    sfxCraft();
    if (!copied) { progress.stars += 2; game.starsEarned += 2; }
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `⚡ ${t.flashDone}`),
      el('p', 'spell-sentence', spellContext.word.sentence ?? buildSentence(wordStr, lang)),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned + 2} ${t.stars}`),
    );
    spellResultEl.hidden = false;
    if (game?.pet?.tamed) scene3D?.pet?.joy();
    speak(t.flashDone, 0.95);
  } else if (type === 'zombieWord') {
    sfxCraft();
    if (!copied) { progress.stars += 2; game.starsEarned += 2; }
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🧟 ${t.zombieWordDone}`),
      el('p', 'spell-sentence', spellContext.word.sentence ?? buildSentence(wordStr, lang)),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned + 2} ${t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(t.zombieWordDone, 0.95);
  } else if (type === 'revive') {
    sfxCraft();
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🔥 ${t.reviveDone}`),
      el('p', 'spell-sentence', spellContext.word.sentence ?? buildSentence(wordStr, lang)),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(t.reviveDone, 0.95);
  } else if (type === 'travel') {
    const region = spellContext.region;
    game.story.travel ??= {};
    game.story.travel[region] = true;
    setTravelSignText(spellContext.obj, true);
    { const w = spellContext.obj.worldPos; scene3D?.particleBurst({ x: w.x, y: w.y + 1.6, z: w.z }, '#ffe08a', 26); }
    sfxCraft();
    const name = TRAVEL[region].word[7];
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🪧 ${t.travelFixed(name.toUpperCase())}`),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(t.travelFixed(name), 0.9);
    const hook = `${region}Sign`;
    spellContext.after = () => { applyStoryState(); if (storyAt(hook)) playScene(hook, () => advanceStory(hook)); saveGame(); };
  } else if (type === 'mimot') {
    const id = spellContext.mimotId;
    game.story.mimots.push(id);
    scene3D?.tameMimot(id);
    sfxVictory();
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `🐣 ${t.mimotTamed}`),
      el('p', 'spell-sentence', word.sentence ?? buildSentence(wordStr, lang)),
      el('p', 'spell-stars', copied ? t.copyNoStars : `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
    speak(word.sentence ?? buildSentence(wordStr, lang), 0.9);
    spellContext.after = () => {
      const def = MIMOTS.find((m) => m.id === id);
      const o = currentObjective();
      if (id === 'fontaine' && storyAt('mimot')) playScene('mimot1', () => advanceStory('mimot'));
      else if (def?.region && o?.countFrom === def.region) {
        const n = game.story.mimots.filter((mid) => MIMOTS.find((m) => m.id === mid)?.region === def.region).length;
        game.story.counts[o.id] = n;
        if (n >= o.count) { game.story.counts[o.id] = n - 1; playScene(o.id, () => advanceStory(o.id)); } else applyStoryState();
      } else applyStoryState();
      saveGame();
    };
  } else if (type === 'spell') {
    const sp = spellContext.spell;
    const power = copied ? 'weak' : firstTry ? 'strong' : 'wobbly';
    scene3D?.castSpell(sp.id, spellContext.circle, power);
    game.spells ??= {};
    const key = spellContext.circle?.cid ?? sp.id;
    game.spells[key] = power;
    const hook = Object.keys(SPELL_HOOKS).find((h) => SPELL_HOOKS[h] === key);
    if (hook) spellContext.after = () => { if (storyAt(hook)) playScene(hook, () => advanceStory(hook)); };
    let extra = '';
    if (sp.id === 'pluie') { game.materials.wheat = (game.materials.wheat ?? 0) + 1; extra = `${MATERIAL_EMOJI.wheat} ${t.gotMaterial}: ${materialName('wheat')}`; }
    sfxCraft();
    saveGame();
    const line = power === 'strong' ? t.powerStrong : power === 'wobbly' ? t.powerWobbly : t.powerWeak;
    spellResultEl.replaceChildren(
      el('p', 'spell-success', `${sp.emoji} ${t.spellCast(spellName(sp))}`),
      el('p', 'spell-sentence', sp.effect[lang] ?? sp.effect.fr),
      el('p', 'spell-stars', `${line}${copied ? '' : `  +${earned} ${earned === 1 ? t.star : t.stars}`}`),
      ...(extra ? [el('p', 'spell-material', extra)] : []),
    );
    spellResultEl.hidden = false;
    speak(`${t.spellCast(spellName(sp))} ${line}`, 0.9);
  } else if (type === 'craft') {
    spellContext.partResults.push({ part: spellContext.currentPart, success: true });
    spellResultEl.replaceChildren(
      el('p', 'spell-success', praise(firstTry)),
      el('p', 'spell-stars', `+${earned} ${earned === 1 ? t.star : t.stars}`),
    );
    spellResultEl.hidden = false;
  }

  updateStreakDisplay();
  updateGameUI();
  renderCraftMenu();
  refreshCircles();
}

function handleSpellFailure(target) {
  const wordStr = spellContext.word.id ?? spellContext.word.word;
  if (!spellContext.guest) { progress.difficult[wordStr] = (progress.difficult[wordStr] ?? 0) + 1; streak = 0; } // (a guest's miss is not the child's)
  updateStreakDisplay();
  sfxError();

  // Keep the coloured tiles on screen for a moment so the child sees which letters were right,
  // and so "Check" cannot be hammered.
  spellCheckBtn.hidden = false;
  spellContinueBtn.hidden = true;
  spellCheckBtn.disabled = true;
  const ctx = spellContext;
  if (spellContext.tries < MAX_TRIES) {
    spellRevealEl.hidden = true;
    // A different little word of comfort each time, said aloud with the word again; the letters wobble.
    const oops = (OOPS[lang] ?? OOPS.fr)[Math.floor(Math.random() * 4)];
    spellResultEl.replaceChildren(el('p', 'spell-hint', `${oops} ${lang === 'fr' ? 'Écoute encore et réessaie.' : 'Listen again and try once more.'}`));
    spellResultEl.hidden = false;
    spellTilesEl.classList.remove('is-oops'); void spellTilesEl.offsetWidth; spellTilesEl.classList.add('is-oops');
    speak(`${oops} ${ctx.word.say ?? ctx.word.word}`, 0.85);
    setTimeout(() => {
      if (spellContext !== ctx) return;
      setSpellLocked(false);
      resetSpellInput();
      spellTilesEl.classList.remove('is-oops');
      renderSpellTiles();
    }, 1400);
  } else {
    spellContext.copyMode = true;
    spellRevealEl.hidden = false;
    if (spellContext.word.phrase) revealTiles.replaceChildren(el('div', 'phrase-reveal', spellContext.word.say));
    else revealTiles.replaceChildren(...(spellContext.word.prefix ? [el('div', 'tile-prefix', showPrefix(spellContext.word.prefix))] : []), ...[...target].map((l, i) => el('div', 'tile tile-correct', showLetter(l, i))), ...(spellContext.word.suffix ? [el('div', 'tile-suffix', spellContext.word.suffix)] : []));
    spellResultEl.replaceChildren(
      el('p', 'spell-fail', t.wordWas(spellContext.word.phrase ? spellContext.word.say : target)),
      el('p', 'spell-fail-detail', t.copyIt),
    );
    spellResultEl.hidden = false;
    speak(spellContext.word.phrase ? spellContext.word.say : target, 0.8);
    setTimeout(() => {
      if (spellContext !== ctx) return;
      setSpellLocked(false);
      resetSpellInput();
      renderSpellTiles();
    }, 1400);
    if (spellContext.type === 'craft') {
      spellContext.partResults.push({ part: spellContext.currentPart, success: false });
    }
  }
  saveProgress();
}

function onSpellContinue() {
  const ctx = spellContext;
  if (ctx && !ctx.finished) return;
  $('#spell-modal').hidden = true;
  spellResultEl.hidden = true;
  spellRevealEl.hidden = true;
  isLocked = false;

  if (!ctx) return;

  if (ctx.type !== 'craft') {
    spellContext = null;
    updateGameUI();
    renderCraftMenu();
    ctx.after?.();
  } else if (ctx.type === 'craft') {
    // Check if last part failed max times
    const lastResult = ctx.partResults[ctx.partResults.length - 1];
    if (lastResult && !lastResult.success && ctx.tries >= MAX_TRIES) {
      // Part failed — abort crafting
      spellContext = null;
      updateGameUI();
      renderCraftMenu();
    } else {
      spellContext = null;
    }
  }
}

function updateStreakDisplay() {
  const el2 = $('#streak-display');
  if (!el2) return;
  if (streak >= 2) {
    el2.textContent = `${streak}x ${t.streakLabel}!`;
    el2.classList.remove('is-hidden');
    void el2.offsetWidth;
    el2.classList.add('is-pop');
    setTimeout(() => el2.classList.remove('is-pop'), 300);
    if (streak >= 3) el2.classList.add('is-fire'); else el2.classList.remove('is-fire');
  } else {
    el2.classList.add('is-hidden');
    el2.classList.remove('is-fire');
  }
}

/* ===== WIN/LOSE ===== */

function finishGame(won) {
  const finished = game;
  delete progress.save;
  game = null;
  if (won) { progress.victories += 1; sfxVictory(); launchConfetti(); }
  saveProgress();
  $('#results-title').textContent = won ? t.victory : t.defeated;
  $('#results-title').classList.toggle('is-win', won);
  $('#results-title').classList.toggle('is-lose', !won);
  $('#results-subtitle').textContent = won ? t.allCrafted : t.tilesCaptured;
  $('#res-stars').textContent = finished.starsEarned;
  $('#res-words').textContent = finished.wordsSpelled;
  $('#res-moves').textContent = finished.crafted.length;
  const streakEl = $('#res-streak');
  if (streakEl) streakEl.textContent = `${t.bestStreak}: ${progress.bestStreak || 0}x`;
  showScreen('results');
}

/* ===== MENU & TROPHY ===== */

function renderMenu() {
  $('#total-stars').textContent = progress.stars;
  if ($('#hud-stars')) $('#hud-stars').textContent = progress.stars;
  const newBtn = $('#new-game-btn');
  if (newBtn) {
    newBtn.textContent = progress.save ? t.newGame : t.play;
    newBtn.classList.toggle('btn-primary', !progress.save);
    newBtn.classList.toggle('btn-ghost', !!progress.save);
  }
  const cont = $('#continue-btn');
  if (cont) {
    const s = progress.save;
    cont.hidden = !s;
    if (s) {
      cont.textContent = `${t.continueGame} · ${s.crafted.length}/${FINITE_CRAFTS.length} ${t.objectsCrafted}`;
    }
  }
  const cards = LEVELS[lang].map((level) => {
    const card = el('button', 'difficulty-card');
    card.type = 'button'; card.dataset.level = level.id;
    const words = wordsForLevel(level.id);
    const done = words.filter((w) => progress.mastered[w.word]).length;
    card.append(
      el('span', 'diff-tag', level.name),
      el('span', 'diff-blurb', level.blurb),
      el('span', 'diff-count', `${done} ${t.of} ${words.length} ${t.mastered}`),
      progressBar((done / words.length) * 100),
    );
    card.addEventListener('click', () => newGame(level.id));
    return card;
  });
  $('#difficulty-cards').replaceChildren(...cards);
}

function progressBar(percent) {
  const bar = el('div', 'progress');
  const fill = el('div', 'progress-fill');
  fill.style.width = `${Math.round(percent)}%`;
  bar.append(fill);
  return bar;
}

function renderHelp() {
  const container = $('#help-content');
  if (!container) return;
  container.replaceChildren(
    ...t.helpSteps.map((text, i) => {
      const step = el('div', 'help-step');
      step.append(el('span', 'help-step-num', String(i + 1)), el('p', null, text));
      return step;
    }),
  );
}

function renderTrophy() {
  $('#total-stars').textContent = progress.stars;
  if ($('#hud-stars')) $('#hud-stars').textContent = progress.stars;
  $('#trophy-stars').textContent = progress.stars;
  $('#trophy-victories').textContent = progress.victories;
  $('#trophy-mastered').textContent = Object.keys(progress.mastered).length;
  const badges = getBadges();
  $('#badges').replaceChildren(...badges.map((badge) => {
    const earned = badge.earned(progress);
    const node = el('div', `badge ${earned ? 'badge-earned' : 'badge-locked'}`);
    node.append(el('span', 'badge-name', earned ? badge.name : t.locked), el('span', 'badge-text', badge.text));
    return node;
  }));
  const tricky = WORDS[lang].filter((w) => progress.difficult[w.word]);
  const chips = tricky.length ? tricky.map((w) => el('span', 'chip', w.word)) : [el('p', 'empty-text', t.noTricky)];
  $('#trophy-difficult').replaceChildren(...chips);
}

function resetProgress() {
  if (!window.confirm(t.resetConfirm)) return;
  progress = defaultProgress(); saveProgress(); renderTrophy();
}

/* ===== KEYBOARD ===== */

// Boxes that fill in by themselves: spaces and apostrophes, and in a mini-phrase the words already
// written right at the last try (J11: only the wrong words are written again).
function autoAt(i) {
  const target = spellContext?.word?.word ?? '';
  return i < target.length && (isAuto(target[i]) || !!spellContext?.kept?.has(i));
}
const spellMax = () => { const w = spellContext?.word; return (w?.word?.length ?? 0) + (w?.optE ? 1 : 0); };
// An empty answer, with what places itself at the start already there.
function resetSpellInput() {
  const target = spellContext?.word?.word ?? '';
  let v = '';
  while (autoAt(v.length)) v += target[v.length];
  spellInput.value = v;
}
function typeLetter(letter) {
  const target = spellContext?.word?.word ?? '';
  const max = spellMax() || MAX_GUESS_LENGTH;
  if (isLocked || spellInput.value.length >= max) return;
  spellInput.value += letter;
  // Short phrases: the space between two words (and kept words) fill in by themselves.
  while (autoAt(spellInput.value.length)) spellInput.value += target[spellInput.value.length];
  sfxType(); renderSpellTiles();
}
function deleteLetter() {
  if (isLocked) return;
  const target = spellContext?.word?.word ?? '';
  let v = spellInput.value;
  while (v.length && autoAt(v.length - 1)) v = v.slice(0, -1);
  v = v.slice(0, -1);
  while (v.length && autoAt(v.length - 1)) v = v.slice(0, -1);
  while (autoAt(v.length)) v += target[v.length];
  spellInput.value = v; sfxType(); renderSpellTiles();
}

function buildSpellKeyboard() {
  const rows = LANGUAGES[lang].keyRows.map((letters) => {
    const row = el('div', 'key-row');
    for (const letter of letters) {
      const key = el('button', `key${/[aeiouyàâäéèêëîïôöùûü]/.test(letter) ? ' key-vowel' : ''}`, letter);
      key.type = 'button'; key.setAttribute('aria-label', letter); key.dataset.letter = letter;
      key.addEventListener('click', () => typeLetter(letter));
      row.append(key);
    }
    return row;
  });
  const bottom = el('div', 'key-row');
  const del = el('button', 'key key-wide', t.delete);
  del.type = 'button'; del.addEventListener('click', deleteLetter);
  bottom.append(del);
  spellKeyboard.replaceChildren(...rows, bottom);
  refreshKeyCase();
}

/* ===== JOYSTICK ===== */

function initJoystick() {
  const stick = $('#joystick');
  const knob = $('#joystick-knob');
  if (!stick || !knob) return;
  let active = false;
  let rect = null;

  const start = (e) => {
    active = true; rect = stick.getBoundingClientRect();
    e.preventDefault();
  };
  const move = (e) => {
    if (!active || !rect) return;
    const touch = e.touches ? e.touches[0] : e;
    const dx = touch.clientX - rect.left - rect.width / 2;
    const dy = touch.clientY - rect.top - rect.height / 2;
    const max = rect.width / 2;
    const len = Math.hypot(dx, dy);
    const clampedLen = Math.min(len, max);
    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * clampedLen;
    const ny = Math.sin(angle) * clampedLen;
    knob.style.transform = `translate(${nx}px, ${ny}px)`;
    scene3D?.setJoystick(nx / max, -(ny / max));
  };
  const end = () => {
    active = false; knob.style.transform = 'translate(0, 0)';
    scene3D?.setJoystick(0, 0);
  };

  stick.addEventListener('touchstart', start, { passive: false });
  stick.addEventListener('touchmove', move, { passive: false });
  stick.addEventListener('touchend', end);
  stick.addEventListener('mousedown', start);
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
}

/* ===== INTERACT BUTTON ===== */

function initInteractButton() {
  const btn = $('#interact-btn');
  if (!btn) return;
  btn.addEventListener('click', () => tryInteract());
}

/* ===== EVENTS ===== */

function bindEvents() {
  $('#brand-btn').addEventListener('click', () => showScreen('menu'));
  // One "Play" button: no level to pick, difficulty grows as you explore.
  let newGameArmed = false;
  $('#new-game-btn').addEventListener('click', () => {
    initAudio();
    const btn = $('#new-game-btn');
    if (progress.save && !newGameArmed) {
      newGameArmed = true;
      btn.textContent = t.newGameConfirm;
      setTimeout(() => { newGameArmed = false; renderMenu(); }, 3500);
      return;
    }
    newGameArmed = false;
    beforePlay(() => newGame());
  });
  $('#reset-pos-btn')?.addEventListener('click', () => scene3D?.resetPosition());
  $('#dismount-btn')?.addEventListener('click', () => dismountHorse());
  $('#dialog-next')?.addEventListener('click', () => showDialogLine());
  $('#travel-close')?.addEventListener('click', () => { $('#travel-modal').hidden = true; });
  $('#end-close')?.addEventListener('click', () => { $('#end-modal').hidden = true; });
  $('#dialog-repeat')?.addEventListener('click', () => speak($('#dialog-text').textContent, 0.85));
  $('#grimoire-btn')?.addEventListener('click', () => { renderGrimoire(); $('#grimoire-modal').hidden = false; });
  $('#grimoire-close')?.addEventListener('click', () => { $('#grimoire-modal').hidden = true; });
  $('#grimoire-modal')?.addEventListener('click', (e) => { if (e.target.id === 'grimoire-modal') $('#grimoire-modal').hidden = true; });
  $('#craft-open-btn')?.addEventListener('click', () => { renderCraftMenu(); $('#craft-drawer').hidden = false; });
  $('#craft-close-btn')?.addEventListener('click', () => { $('#craft-drawer').hidden = true; });
  $('#craft-drawer')?.addEventListener('click', (e) => { if (e.target.id === 'craft-drawer') $('#craft-drawer').hidden = true; });
  $('#trophy-btn').addEventListener('click', () => showScreen('trophy'));
  $('#trophy-back-btn').addEventListener('click', () => showScreen('menu'));
  $('#help-btn').addEventListener('click', () => showScreen('help'));
  $('#parents-btn').addEventListener('click', () => showScreen('parents'));
  $('#parents-back-btn').addEventListener('click', () => showScreen('menu'));
  initDashboard();
  $('#help-back-btn').addEventListener('click', () => showScreen('menu'));
  $('#lang-btn').addEventListener('click', toggleLanguage);
  $('#quit-btn').addEventListener('click', () => showScreen('menu'));
  $('#again-btn').addEventListener('click', () => showScreen('menu'));
  $('#res-menu-btn').addEventListener('click', () => showScreen('menu'));
  $('#reset-btn').addEventListener('click', resetProgress);
  $('#spell-check-btn').addEventListener('click', checkSpelling);
  $('#spell-continue-btn').addEventListener('click', onSpellContinue);
  $('#spell-listen-btn').addEventListener('click', () => { if (spellContext) speak(spellContext.word.say ?? spellContext.word.word, 0.9); });
  $('#spell-slow-btn').addEventListener('click', () => { if (spellContext) speak(spellContext.word.say ?? spellContext.word.word, 0.6); });
  spellInput.addEventListener('input', renderSpellTiles);

  document.addEventListener('keydown', (event) => {
    if (!spellContext || $('#spell-modal').hidden) {
      if (game && $('#spell-modal').hidden && document.body.dataset.screen === 'game') {
        if (event.key === 'Enter') { event.preventDefault(); tryInteract(); }
        else if (event.key === ' ') { event.preventDefault(); scene3D?.jump(); }
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      // Enter closes the window only once the word was spelled (or copied) correctly.
      if (spellContext?.finished) onSpellContinue(); else if (!isLocked) checkSpelling();
      return;
    }
    if (!progress.keyboard || isLocked) return;
    const key = event.key.toLowerCase();
    if (/^[a-zàâäéèêëîïôöùûüç]$/i.test(key)) typeLetter(key);
    else if (event.key === 'Backspace') { event.preventDefault(); deleteLetter(); }
  });

  window.addEventListener('resize', () => scene3D?.resize());
  if (synth) { chooseVoice(); synth.addEventListener('voiceschanged', chooseVoice); }
  else $('#speech-note').hidden = false;

  initJoystick();
  initInteractButton();
}

// Interaction hint loop
function updateInteractHint() {
  const btn = $('#interact-btn');
  const hint = $('#interact-hint');
  if (!btn || !hint || !scene3D || !game) return;
  const obj = scene3D.getNearbyInteractable();
  btn.hidden = !obj;
  if (obj) {
    const icon = obj.kind === 'npc' ? '💬' : obj.kind === 'bed' ? '🛏️' : obj.kind === 'circle' ? '🔮' : obj.kind === 'sign' || obj.kind === 'travel' ? '🪧' : obj.kind === 'mimot' ? '🐣' : obj.kind === 'book' ? '📖' : obj.kind === 'boss' ? '⚔️' : obj.kind === 'pet' ? '🐶' : obj.kind === 'portal' ? '🌀' : obj.kind === 'horse' ? '🐴' : obj.kind === 'golem' ? '👋' : obj.kind === 'jumpchest' ? '🎁' : obj.kind === 'cocotte' ? '🐔' : obj.kind === 'flame' ? '🔥' : obj.kind === 'albumstand' ? '📖' : obj.kind === 'powerstone' ? '⚡' : obj.kind === 'anvil' ? '🔨' : obj.kind === 'copper' ? '🤖' : obj.kind === 'secretchest' || obj.kind === 'surprisechest' ? '🎁' : obj.kind === 'secretbutton' ? '🔴' : obj.kind === 'snowgolem' || obj.kind === 'snowman' || obj.kind === 'snowpatch' ? '⛄' : obj.kind === 'snowpile' ? '❄️' : obj.kind === 'minecart' ? '🛒' : obj.kind === 'minegate' ? '🔮' : obj.kind === 'nugget' ? '✨' : obj.kind === 'rocket' || obj.kind === 'moonrocket' ? '🚀' : obj.kind === 'bip' ? '🤖' : obj.kind === 'moonpart' ? '🔧' : obj.kind === 'moonstar' ? '⭐' : obj.kind === 'moonflag' ? '🚩' : obj.kind === 'chrono' ? '⏱️' : obj.kind === 'records' ? '🏆' : obj.kind === 'flypad' ? '🕊️' : obj.kind === 'pirtrunk' ? '🏴‍☠️' : obj.kind === 'pirdig' ? '⛏️' : obj.kind === 'pirbell' ? '🔔' : obj.kind === 'candybox' || obj.kind === 'candyexit' ? '🍭' : obj.kind === 'painpain' ? '🍪' : obj.kind === 'candybutton' ? '🍬' : obj.kind === 'advent' ? '🎄' : obj.kind === 'sled' ? '🛷' : obj.kind === 'sheephat' ? '🧶' : obj.kind === 'bowrack' ? '🏹' : obj.kind === 'clacchest' || obj.kind === 'skychest' ? '🎁' : obj.kind === 'zephyr' || obj.kind === 'skyzephyr' ? '🐉' : obj.kind === 'dragonstar' ? '⭐' : obj.kind === 'skystone' ? '🌈' : obj.kind === 'skysheep' ? '🐑' : obj.kind === 'shearbench' ? '✂️' : obj.kind === 'woolsheep' ? '🐑' : obj.kind === 'dyeflower' ? '🌸' : obj.kind === 'rainbowsheep' ? '🌈' : obj.kind === 'lavawagon' ? '🌋' : obj.kind === 'buildsign' ? '🧱' : obj.kind === 'catbasket' ? '🧺' : obj.kind === 'fishcrate' ? '🐟' : obj.kind === 'pal' ? (obj.wolf ? '🐺' : '🐱') : obj.kind === 'bonepile' ? '🦴' : obj.kind === 'palgift' ? '🎁' : obj.kind === 'gardenbench' || obj.kind === 'gardenplot' ? '🌱' : obj.kind === 'gardenrabbit' ? '🐰' : obj.kind === 'gardentrophy' ? '🏆' : obj.kind === 'gseed' ? '🌰' : obj.kind === 'gsnail' ? '🐌' : obj.kind === 'gpotion' ? '🧪' : obj.kind === 'cauldron' ? '🍲' : obj.kind === 'recipebook' ? '📖' : obj.kind === 'questboard' ? '📋' : obj.kind === 'qparcel' ? '🎁' : obj.kind === 'peddler' ? '🛒' : obj.kind === 'llama' ? '🦙' : obj.kind === 'qstatue' ? '🗿' : obj.kind === 'mailbox' ? '📬' : obj.kind === 'pigeon' ? '🕊️' : obj.kind === 'npsleigh' ? '🛷' : obj.kind === 'xtree' ? '🎄' : obj.kind === 'xgift' ? '🎁' : obj.kind === 'prankbox' ? '🃏' : obj.kind === 'fakehen' ? '🐔' : obj.kind === 'balise' ? '🚩' : obj.kind === 'lavahen' ? '🐔' : obj.kind === 'glowlamp' ? '💡' : obj.kind === 'groin' ? '🐷' : obj.kind === 'shoestand' ? '👟' : obj.kind === 'eggnest' ? '🥚' : obj.kind === 'tgong' ? '🥁' : obj.kind === 'cupshelf' ? '🏆' : obj.kind === 'podium' ? '🏅' : obj.kind === 'dboard' ? '⚔️' : obj.kind === 'temple' ? '🏛️' : obj.kind === 'tletter' ? '✨' : '⛏️';
    const ic = btn.querySelector('.interact-icon');
    if (ic && ic.textContent !== icon) ic.textContent = icon;
    btn.classList.add('is-active');
    hint.classList.add('is-visible');
    hint.textContent = `${t.mineHint} ${obj.name}!`;
  } else {
    btn.classList.remove('is-active');
    hint.classList.remove('is-visible');
  }
  requestAnimationFrame(updateInteractHint);
}

function init() {
  // On touch screens the built-in on-screen keyboard is used; stop the iPad keyboard from popping up.
  if (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) {
    spellInput.readOnly = true;
    spellInput.setAttribute('inputmode', 'none');
  }
  // Lift the touch controls out of the animated screen so position:fixed pins them to the viewport.
  const touch = document.querySelector(".touch-controls");
  if (touch) document.body.appendChild(touch);
  if (progress.lang) lang = progress.lang;
  t = UI[lang] ?? UI.en;
  document.documentElement.lang = lang === 'fr' ? 'fr' : 'en-US';
  buildSpellKeyboard();
  bindEvents();
  chooseVoice();
  applyUIText();
  updateInteractHint();
  // Show the loading screen first, then build the village (the heavy part) once it has painted.
  $('#loading-text').textContent = t.loadingVillage;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    init3DScene();
    showScreen('menu');
    setTimeout(() => $('#loading').classList.add('is-done'), 250);
    let fresh = false;
    try { fresh = sessionStorage.getItem('se-new-game') === '1'; sessionStorage.removeItem('se-new-game'); } catch { /* ignore */ }
    if (fresh) setTimeout(() => newGame('mixed', { afterReload: true }), 300);
  }));
}

init();


/* ===== PARENTS' DASHBOARD ===== */

let dashResetArmed = false;

function dashMessage(text) {
  const msg = $('#dash-msg');
  msg.textContent = text;
  msg.hidden = !text;
}

// Mastery per sound family: how often words with that pattern were spelled right.
const FAMILIES = [
  ['ch', /ch/, 'chat, vache'], ['ou', /ou/, 'loup, mouton'], ['on / om', /o[nm]/, 'cochon, bonbon'],
  ['an / en', /[ae][nm]/, 'maman, enfant'], ['in / ain / ein', /[aei]?i[nm]/, 'lapin, pain'], ['au / eau', /au/, 'auto, bateau'],
  ['oi', /oi/, 'roi, étoile'], ['gn', /gn/, 'montagne'], ['e muet final', /e$/, 'tomate, école'],
  ['lettres muettes', /[stdxp]$/, 'loup, escargot'], ['consonnes doubles', /(ss|ll|tt|mm|nn|pp|rr|ff)/, 'poisson, ballon'],
  ['accents', /[éèêàùâîôûç]/, 'vélo, forêt, garçon'],
];
function renderFamilies(stats) {
  const box = $('#dash-families');
  if (!box) return;
  const ch = game?.story ? chapterDef() : progress.save?.story ? CHAPTERS.find((c) => c.id === progress.save.story.chapter) : null;
  const now = Date.now();
  const cards = stats.filter((st) => st.lang === lang).map((st) => ensureCard(st));
  const due = cards.filter((st) => st.state !== 'new' && st.due <= now + 3600000 * 6).length;
  const learned = cards.filter((st) => st.state === 'review').length;
  const newToday = progress.daily?.[todayKey()]?.newCards ?? 0;
  $('#dash-chapter').textContent = `${ch ? t.chapterNow(ch.title[lang] ?? ch.title.fr) + ' · ' : ''}${t.dueToday(due)} ${t.srsSummary(learned, newToday, progress.newPerDay ?? SRS.newPerDay)}`;
  const fr = stats.filter((s) => s.lang === 'fr' && s.word.length > 2 && s.correct + s.wrong > 0);
  box.replaceChildren(...FAMILIES.map(([name, re, ex]) => {
    const ws = fr.filter((s) => re.test(s.word));
    const tries = ws.reduce((n, s) => n + s.correct + s.wrong, 0);
    const ok = ws.reduce((n, s) => n + s.firstTry, 0);
    const pct = tries ? Math.round((ok / tries) * 100) : null;
    const row = el('div', 'fam-row');
    const label = el('div', '', name); label.append(el('span', 'fam-ex', ex));
    const bar = el('div', 'fam-bar'); const fill = el('span'); fill.style.width = `${pct ?? 0}%`; bar.append(fill);
    row.append(label, bar, el('div', 'fam-val', pct === null ? t.familyNone : `${pct} % · ${t.familyWords(ws.length)}`));
    return row;
  }));
}

// Three word lists for the parents (learned, learning, coming next), 24 words a page.
const LIST_PAGE = 24;
let dashList = 'learned', dashPage = 0;
function wordLists() {
  const levels = (AGE_LADDER[lang] ?? AGE_LADDER.fr).slice(AGE_START[lang]?.[progress.age ?? 6] ?? 0);
  const seen = new Set();
  const learned = [], learning = [], next = [];
  for (const lvl of levels) {
    for (const w of wordsForLevel(lvl)) {
      if (seen.has(w.word)) continue;
      seen.add(w.word);
      const st = progress.wordStats?.[`${lang}:${w.word}`];
      const card = st ? ensureCard(st) : null;
      if (!card || card.state === 'new') next.push({ w });
      else if (card.state === 'review') learned.push({ w, st: card });
      else learning.push({ w, st: card });
    }
  }
  learned.sort((a, b) => (b.st.interval ?? 0) - (a.st.interval ?? 0));
  learning.sort((a, b) => (a.st.due ?? 0) - (b.st.due ?? 0));
  return { learned, learning, next };
}
function renderWordLists() {
  const box = $('#dash-words');
  if (!box) return;
  const lists = wordLists();
  for (const tab of document.querySelectorAll('#dash-tabs .dash-tab')) {
    const k = tab.dataset.list;
    tab.textContent = { learned: t.listLearned, learning: t.listLearning, next: t.listNext }[k](lists[k].length);
    tab.classList.toggle('is-on', k === dashList);
    tab.onclick = () => { dashList = k; dashPage = 0; renderWordLists(); };
  }
  $('#dash-list-note').textContent = { learned: t.listLearnedNote, learning: t.listLearningNote, next: t.listNextNote }[dashList];
  const items = lists[dashList];
  const pages = Math.max(1, Math.ceil(items.length / LIST_PAGE));
  dashPage = Math.min(dashPage, pages - 1);
  const levelName = (id) => LEVELS[lang].find((l) => l.id === id)?.name ?? id;
  const slice = items.slice(dashPage * LIST_PAGE, (dashPage + 1) * LIST_PAGE);
  box.replaceChildren(...(slice.length ? slice.map(({ w, st }) => {
    const card = el('div', `dash-word${dashList === 'learned' ? ' is-learned' : dashList === 'learning' ? ' is-learning' : ''}`);
    card.append(el('b', '', w.word));
    const info = dashList === 'next' ? levelName(w.level) : `${nextReviewLabel(st, true)} · ${t.wordMisses(st.wrong ?? 0)}`;
    card.append(el('small', '', info));
    return card;
  }) : [el('p', 'note', t.listEmpty)]));
  $('#dash-page').textContent = t.pageOf(dashPage + 1, pages);
  $('#dash-prev').disabled = dashPage === 0;
  $('#dash-next').disabled = dashPage >= pages - 1;
  $('#dash-prev').onclick = () => { dashPage = Math.max(0, dashPage - 1); renderWordLists(); };
  $('#dash-next').onclick = () => { dashPage = Math.min(pages - 1, dashPage + 1); renderWordLists(); };
}

function renderDashboard() {
  ageButtons($('#dash-age'), (a) => { setAge(a); renderDashboard(); });
  renderProgrammeCard();
  renderBulletinDash();
  const nm = $('#dash-name');
  if (nm) {
    nm.value = childName();
    nm.placeholder = t.namePlaceholder;
    $('#dash-name-saved').hidden = true;
    nm.onchange = () => {
      setChildName(nm.value);
      nm.value = childName();
      const ok = $('#dash-name-saved'); ok.textContent = t.nameSaved; ok.hidden = false;
    };
  }
  const zb = $('#dash-zombies');
  if (zb) {
    zb.checked = progress.zombies !== false;
    zb.onchange = () => { progress.zombies = zb.checked; if (scene3D?.zombies) { scene3D.zombies.enabled = zb.checked; if (!zb.checked) scene3D.zombies.clear(); } saveProgress(); };
  }
  const npd = $('#dash-newperday');
  if (npd) {
    npd.value = String(progress.newPerDay ?? SRS.newPerDay);
    npd.onchange = () => { progress.newPerDay = Number(npd.value); saveProgress(); renderDashboard(); };
  }
  const startLevel = LEVELS[lang].find((l) => l.id === levelAt(0));
  $('#dash-age-note').textContent = progress.age ? t.ageNote(progress.age, startLevel?.name ?? '') : '';
  const stats = Object.values(progress.wordStats ?? {});
  renderFamilies(stats);
  renderWordLists();
  const seen = stats.filter((s) => s.seen > 0 || s.correct + s.wrong > 0);
  const attempts = stats.reduce((n, s) => n + s.correct + s.wrong, 0);
  const correct = stats.reduce((n, s) => n + s.correct, 0);
  const firstTry = stats.reduce((n, s) => n + s.firstTry, 0);
  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : '—');
  const tile = (value, label) => {
    const d = el('div', 'stat');
    d.append(el('span', 'stat-value', String(value)), el('span', 'stat-label', label));
    return d;
  };
  $('#dash-summary').replaceChildren(
    tile(seen.length, t.statWordsSeen),
    tile(attempts, t.statAttempts),
    tile(pct(correct, attempts), t.statSuccess),
    tile(firstTry, t.statFirstTry),
  );

  // Activity bars for the last 14 days.
  const days = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push({ d, ...(progress.daily?.[key] ?? { attempts: 0, correct: 0 }) });
  }
  const max = Math.max(1, ...days.map((d) => d.attempts));
  $('#dash-activity').replaceChildren(...days.map((day) => {
    const col = el('div', 'dash-day');
    const bar = el('div', 'dash-bar');
    bar.style.height = `${(day.attempts / max) * 100}%`;
    const ok = el('div', 'dash-bar-ok');
    ok.style.height = day.attempts ? `${(day.correct / day.attempts) * 100}%` : '0';
    bar.append(ok);
    bar.title = `${day.correct}/${day.attempts}`;
    const num = el('span', 'dash-day-num', day.attempts ? String(day.attempts) : '');
    const label = el('span', 'dash-day-label', day.d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'narrow', day: 'numeric' }));
    col.append(num, bar, label);
    return col;
  }));

  renderDashboardTable();
}

function renderDashboardTable() {
  const level = $('#dash-level').value || 'all';
  const sort = $('#dash-sort').value || 'hardest';
  const showUnseen = $('#dash-unseen').checked;
  const rows = [];
  const listed = new Set();
  for (const w of WORDS[lang]) {
    if (level !== 'all' && w.level !== level) continue;
    if (listed.has(w.word)) continue;
    listed.add(w.word);
    const s = progress.wordStats?.[`${lang}:${w.word}`];
    const met = s && (s.seen > 0 || s.correct + s.wrong > 0);
    if (!met && !showUnseen) continue;
    rows.push({ w, s: s ?? { seen: 0, correct: 0, wrong: 0, misspellings: [], lastSeen: 0 }, met });
  }
  const rate = (r) => (r.s.correct + r.s.wrong ? r.s.correct / (r.s.correct + r.s.wrong) : 2);
  if (sort === 'hardest') rows.sort((a, b) => rate(a) - rate(b) || b.s.wrong - a.s.wrong);
  else if (sort === 'recent') rows.sort((a, b) => (b.s.lastSeen || 0) - (a.s.lastSeen || 0));
  else rows.sort((a, b) => a.w.word.localeCompare(b.w.word, lang));

  const table = $('#dash-table');
  if (!rows.length) {
    const tr = el('tr');
    const td = el('td', 'dash-empty', t.noData);
    td.colSpan = 9;
    tr.append(td);
    table.replaceChildren(tr);
    return;
  }
  const head = el('tr');
  for (const k of ['colWord', 'colLevel', 'colSeen', 'colRight', 'colWrong', 'colRate', 'colMistakes', 'colLast', 'colNext']) head.append(el('th', '', t[k]));
  const thead = el('thead'); thead.append(head);
  const tbody = el('tbody');
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' }) : '—');
  for (const { w, s, met } of rows) {
    const tr = el('tr', met ? '' : 'dash-unseen-row');
    const attempts = s.correct + s.wrong;
    const r = attempts ? Math.round((s.correct / attempts) * 100) : null;
    const rateCell = el('td', `dash-rate ${r === null ? '' : r >= 80 ? 'good' : r >= 50 ? 'mid' : 'bad'}`, r === null ? '—' : `${r} %`);
    tr.append(
      el('td', 'dash-word', w.word),
      el('td', '', t.levelNames?.[w.level] ?? w.level),
      el('td', 'num', met ? String(s.seen) : t.notSeenYet),
      el('td', 'num ok', String(s.correct)),
      el('td', 'num ko', String(s.wrong)),
      rateCell,
      el('td', 'dash-mistakes', s.misspellings.join(', ')),
      el('td', '', fmtDate(s.lastSeen)),
      el('td', 'dash-next', nextReviewLabel(s, met)),
    );
    tbody.append(tr);
  }
  table.replaceChildren(thead, tbody);
}

// When the word comes back: "now", "in 10 min", "tomorrow", "in 6 days"…
function nextReviewLabel(s, met) {
  if (!met || !s.state || s.state === 'new') return '—';
  const d = s.due - Date.now();
  if (d <= 0) return t.nextNow;
  if (d < 3600000) return t.nextMinutes(Math.max(1, Math.round(d / 60000)));
  const days = Math.round(d / 86400000);
  return days <= 1 ? t.nextTomorrow : t.nextDays(days);
}

function backupJson() {
  return JSON.stringify({ app: 'spelling-empires', version: 1, exportedAt: new Date().toISOString(), progress }, null, 2);
}

function initDashboard() {
  const levelSel = $('#dash-level');
  const sortSel = $('#dash-sort');
  const fillSelects = () => {
    const lv = levelSel.value || 'all';
    const so = sortSel.value || 'hardest';
    levelSel.replaceChildren(...[['all', t.filterAll], ...LEVELS[lang].map((l) => [l.id, l.name])].map(([v, label]) => {
      const o = el('option', '', label); o.value = v; return o;
    }));
    sortSel.replaceChildren(...[['hardest', t.sortHardest], ['recent', t.sortRecent], ['alpha', t.sortAlpha]].map(([v, label]) => {
      const o = el('option', '', label); o.value = v; return o;
    }));
    levelSel.value = lv; sortSel.value = so;
  };
  fillSelects();
  $('#parents-btn').addEventListener('click', fillSelects);
  levelSel.addEventListener('change', renderDashboardTable);
  sortSel.addEventListener('change', renderDashboardTable);
  $('#dash-unseen').addEventListener('change', renderDashboardTable);

  $('#dash-export').addEventListener('click', () => {
    const blob = new Blob([backupJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `spelling-empires-${todayKey()}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  $('#dash-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(backupJson()); dashMessage(t.copied); } catch { dashMessage(''); }
  });
  $('#dash-import').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data?.app !== 'spelling-empires' || !data.progress) throw new Error('bad');
      progress = { ...defaultProgress(), ...data.progress };
      saveProgress();
      renderDashboard();
      dashMessage(t.imported);
    } catch { dashMessage(t.importError); }
    event.target.value = '';
  });
  $('#dash-reset').addEventListener('click', () => {
    const btn = $('#dash-reset');
    if (!dashResetArmed) {
      dashResetArmed = true;
      btn.textContent = t.resetConfirm;
      btn.classList.add('is-armed');
      setTimeout(() => { dashResetArmed = false; btn.textContent = t.resetStats; btn.classList.remove('is-armed'); }, 4000);
      return;
    }
    progress.wordStats = {};
    progress.daily = {};
    progress.mastered = {};
    progress.difficult = {};
    saveProgress();
    dashResetArmed = false;
    btn.textContent = t.resetStats;
    btn.classList.remove('is-armed');
    renderDashboard();
  });
}


/* ===== EQUIPMENT: carry crafted objects and use them ===== */

function equipItem(id) {
  if (!game) return;
  game.equipped = game.equipped === id ? null : id;
  scene3D?.setHeldItem(game.equipped);
  renderEquipBar();
  saveGame();
}

/* ===== ZOMBIES: the attack button swings the best sword the child owns ===== */
function swordPower() {
  const owned = (game?.crafted ?? []);
  if (owned.includes('sword_diamond')) return { power: 'diamond', id: 'sword_diamond' };
  const sw = owned.find((id) => id.startsWith('sword'));
  return sw ? { power: 'sword', id: sw } : { power: 'hand', id: null };
}
let swordHintShown = false;
let horseBlockSaid = false;
// A happy face pops up above the hero.
function smile() {
  const pos = scene3D?.getPlayerScreenPosition();
  if (pos) showFloatingText(pos.x, pos.y - 70, '😄', '#ffd34a');
}
function sfxHit() { playNoise({ freq: 300, q: 0.7, volume: 0.12, duration: 0.12 }); playTone(180, 0.12, 'square', 0.06); }
function sfxPop() { playTone(660, 0.07, 'triangle', 0.12); playTone(990, 0.12, 'triangle', 0.12, 0.06); }
function zombieAttack(power = swordPower().power) {
  if (!scene3D?.zombies) return;
  if (scene3D.power === 'force') power = 'force'; // (super force, J18: pof!)
  const res = scene3D.zombies.hit(power);
  if (power === 'force' && res.defeated) palsPof(res.defeated);
  if (res.touched) sfxHit();
  if (res.disarmed) { playTone(1200, 0.08, 'square', 0.08); playTone(800, 0.14, 'square', 0.06, 0.05); toast(t.zombieDisarmed, 3200); }
  if (res.defeated) {
    progress.zombiesBeat = (progress.zombiesBeat ?? 0) + res.defeated; // (for the report card, J30)
    progress.stars += res.defeated; game.starsEarned += res.defeated;
    toast(t.zombieDefeated); smile(); updateGameUI(); saveGame();
    setTimeout(sfxPop, 450);
    if (Math.random() < (window.__se?.zombieWordAlways ?? ZOMBIE_WORD_CHANCE)) setTimeout(beginZombieWord, 1300);
  } else if (res.touched && power === 'hand' && !swordHintShown) { swordHintShown = true; toast(t.zombieNeedSword, 4200); }
}
// Hearts: 2 at the start, up to 5 won by playing well (a boss, 10 words in a row, every place
// found, the heart pie). Losing them all sends the hero back to bed; they come back with time.
const HEART_REGEN = 20000, HEARTS_MAX = 5;
const maxHearts = () => Math.min(HEARTS_MAX, game?.maxHearts ?? 2);
let hearts = 2, hurtAt = 0;
function zombieTouch() {
  if (absorbBonusHeart()) return 'hurt'; // (a soup's golden heart, J20)
  hearts = Math.min(hearts, maxHearts()) - 1;
  hurtAt = performance.now();
  if (hearts <= 0) { hearts = maxHearts(); renderHearts(); knockOut('zombie'); return 'ko'; }
  sfxHit(); sfxError();
  toast(t.zombieHurt(hearts));
  speak(t.ouchSay, 1);
  const f = $('#hurt-flash');
  if (f) { f.hidden = false; f.classList.remove('is-on'); void f.offsetWidth; f.classList.add('is-on'); setTimeout(() => { f.hidden = true; }, 600); }
  renderHearts();
  return 'hurt';
}
let heartShownUntil = 0;
function gainHeart(reason) {
  if (!game) return false;
  game.heartsFrom ??= [];
  if (game.heartsFrom.includes(reason) || maxHearts() >= HEARTS_MAX) return false;
  game.heartsFrom.push(reason);
  game.maxHearts = maxHearts() + 1;
  hearts = game.maxHearts;
  heartShownUntil = performance.now() + 6000;
  renderHearts();
  setTimeout(() => {
    sfxVictory(); launchConfetti();
    toast(t.heartGained(game.maxHearts), 4500);
    speak(t.heartGained(game.maxHearts).replace(/^\S+ /, ''), 0.95);
  }, 1200);
  saveGame();
  return true;
}
function renderHearts() {
  const h = $('#hearts');
  if (!h || !scene3D?.zombies) return;
  const max = maxHearts();
  if (hearts > max || (hearts < max && performance.now() - hurtAt > HEART_REGEN)) hearts = max;
  h.hidden = !(hearts < max || performance.now() < heartShownUntil || (scene3D.zombies.active.length && scene3D.zombies.nearest() < 14));
  if (bonusHeart > 0 && performance.now() < heartShownUntil) h.hidden = false;
  h.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(max - hearts) + '💛'.repeat(bonusHeart);
}
function onMeatPickup() {
  game.materials.meat = (game.materials.meat ?? 0) + 1;
  sfxCraft(); smile();
  toast(game.pet?.tamed ? t.meatPickedPet(game.materials.meat, game.pet.name) : t.meatPicked(game.materials.meat));
  updateGameUI(); renderCraftMenu(); saveGame();
}
function onZombieBurnt() {
  progress.stars += 1; game.starsEarned += 1;
  toast(t.zombieBurnt); smile(); updateGameUI(); saveGame();
}
function giveBrochette() {
  game.materials.brochette -= 1;
  if (!game.materials.brochette) delete game.materials.brochette;
  progress.stars += 5; game.starsEarned += 5;
  sfxVictory(); smile(); launchConfetti();
  toast(t.rosaThanks); speak(t.rosaThanksSay, 0.95);
  updateGameUI(); renderCraftMenu(); saveGame();
}
// The lava bucket refills in 30 seconds.
const BUCKET_RECHARGE = 30;
let bucketReadyAt = 0;
function attackButton() {
  if (!game || !scene3D) return;
  initAudio();
  const sw = swordPower();
  if (sw.id && game.equipped !== sw.id) equipItem(sw.id);
  if (sw.id) scene3D.useItem(sw.id); else playActionSwing();
  zombieAttack(sw.power);
}
function playActionSwing() { if (!scene3D.player.userData.action) playAction(scene3D.player, 'swing', 0.35); }
function updateAttackButton() {
  const b = $('#attack-btn');
  if (!b || !scene3D?.zombies) return;
  b.hidden = !(scene3D.zombies.active.length && scene3D.zombies.nearest() < 9);
}

function useEquipped() {
  if (!game?.equipped || !scene3D) return;
  if (!$('#spell-modal').hidden) return;
  initAudio();
  if (game.equipped === 'bucket') {
    const wait = Math.ceil((bucketReadyAt - performance.now()) / 1000);
    if (wait > 0) { toast(t.bucketWait(wait)); return; }
  }
  if (scene3D.useItem(game.equipped)) {
    sfxMine();
    if (game.equipped === 'bucket') {
      bucketReadyAt = performance.now() + BUCKET_RECHARGE * 1000;
      setTimeout(() => { if (game) toast(t.bucketReady); }, BUCKET_RECHARGE * 1000);
    }
    if (game.equipped.startsWith('sword')) zombieAttack(game.equipped === 'sword_diamond' ? 'diamond' : 'sword');
    // Swinging the pickaxe at a glowing spot starts mining there.
    if (game.equipped.startsWith('pickaxe')) setTimeout(() => { if (scene3D.getNearbyInteractable()) tryInteract(); }, 450);
  }
}

function renderEquipBar() {
  const bar = $('#equip-bar');
  const useBtn = $('#use-btn');
  if (!bar || !game) return;
  const owned = HOLDABLE_IDS.map(bestVersion).filter(Boolean);
  bar.hidden = owned.length === 0;
  bar.replaceChildren(...owned.map((id) => {
    const item = craftable(id);
    const b = el('button', `equip-slot${game.equipped === id ? ' is-equipped' : ''}`);
    b.type = 'button';
    b.append(el('span', 'equip-emoji', craftable(id.split('_')[0])?.emoji ?? item.emoji), el('span', 'equip-name', itemName(item)));
    b.addEventListener('click', () => equipItem(id));
    return b;
  }));
  if (useBtn) {
    const item = game.equipped ? craftable(game.equipped) : null;
    useBtn.hidden = !item;
    if (item) {
      useBtn.querySelector('.use-icon').textContent = craftable(game.equipped.split('_')[0])?.emoji ?? item.emoji;
      useBtn.setAttribute('aria-label', `${t.useItem ?? 'Use'} ${itemName(item)}`);
    }
  }
}

document.addEventListener('keydown', (event) => {
  if (!game || document.body.dataset.screen !== 'game' || !$('#spell-modal').hidden) return;
  if ((event.key === 'f' || event.key === 'F') && !$('#attack-btn').hidden) { attackButton(); return; }
  if ((event.key === 'f' || event.key === 'F') && !$('#snow-btn').hidden) { snowThrow(); return; }
  if (event.key === 'f' || event.key === 'F' || event.key === 'e' || event.key === 'E') useEquipped();
});
$('#use-btn')?.addEventListener('click', useEquipped);
$('#attack-btn')?.addEventListener('click', (e) => { e.preventDefault(); attackButton(); });
$('#snow-btn')?.addEventListener('pointerdown', (e) => { e.preventDefault(); snowThrow(); });
$('#horn-btn')?.addEventListener('pointerdown', (e) => { e.preventDefault(); mineHorn(); });
$('#bow-btn')?.addEventListener('pointerdown', (e) => { e.preventDefault(); startAim(); });
$('#pirate-hud')?.addEventListener('click', (e) => { e.preventDefault(); sayPirClueNow(); });
$('#jump-btn')?.addEventListener('pointerdown', (e) => { e.preventDefault(); scene3D?.jump(); });
$('#continue-btn')?.addEventListener('click', () => { initAudio(); beforePlay(() => continueGame()); });


/* ===== MESSAGES ===== */
function toast(text, ms = 3200) {
  const el2 = $('#toast');
  if (!el2) return;
  el2.textContent = text;
  el2.hidden = false;
  el2.classList.remove('is-in'); void el2.offsetWidth; el2.classList.add('is-in');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el2.hidden = true; }, ms);
}

/* ===== VILLAGER QUESTS ===== */
function questFor(npcId) {
  const list = QUESTS[npcId];
  if (!list) return null;
  const i = game?.quests?.[npcId] ?? 0;
  return list[i] ?? null;
}

function questReady(q) {
  if (q.need.materials) return Object.entries(q.need.materials).every(([m, n]) => (game.materials[m] ?? 0) >= n);
  if (q.need.crafted) return game.crafted.includes(q.need.crafted);
  if (q.need.stat?.chests) return (game.chests ?? 0) >= q.need.stat.chests;
  return false;
}

let questNpc = null;
function openQuest(obj) {
  questNpc = obj.npcId;
  const info = NPC_INFO[obj.npcId];
  const q = questFor(obj.npcId);
  $('#quest-portrait').textContent = info?.emoji ?? '🙂';
  $('#quest-name').textContent = info?.name[lang] ?? obj.npcId;
  const need = $('#quest-need');
  const reward = $('#quest-reward');
  if (!q) {
    $('#quest-text').textContent = t.allQuestsDone;
    need.replaceChildren(); reward.replaceChildren();
    $('#quest-give-btn').hidden = true;
  } else {
    $('#quest-text').textContent = q.text[lang];
    const chips = [];
    if (q.need.materials) {
      chips.push(el('span', 'quest-label', t.youNeed));
      for (const [m, n] of Object.entries(q.need.materials)) {
        const have = game.materials[m] ?? 0;
        chips.push(el('span', `quest-chip ${have >= n ? 'ok' : ''}`, `${MATERIAL_EMOJI[m]} ${materialName(m)} ${Math.min(have, n)}/${n}`));
      }
    } else if (q.need.crafted) {
      const it = craftable(q.need.crafted);
      chips.push(el('span', 'quest-label', t.craftedNeed), el('span', `quest-chip ${game.crafted.includes(q.need.crafted) ? 'ok' : ''}`, `${it.emoji} ${itemName(it)}`));
    } else if (q.need.stat?.chests) {
      chips.push(el('span', 'quest-label', t.doneNeed), el('span', `quest-chip ${(game.chests ?? 0) >= q.need.stat.chests ? 'ok' : ''}`, `🎁 ${t.chestsNeed(q.need.stat.chests)}`));
    }
    need.replaceChildren(...chips);
    const r = [el('span', 'quest-label', t.rewardLabel)];
    if (q.reward.stars) r.push(el('span', 'quest-chip gold', `${q.reward.stars} ★`));
    for (const [m, n] of Object.entries(q.reward.materials ?? {})) r.push(el('span', 'quest-chip gold', `${MATERIAL_EMOJI[m]} ${materialName(m)} ×${n}`));
    if (q.reward.costume) { const c = COSTUMES.find((x) => x.id === q.reward.costume); r.push(el('span', 'quest-chip gold', `${c.emoji} ${c.name[lang]}`)); }
    reward.replaceChildren(...r);
    $('#quest-give-btn').hidden = !questReady(q);
  }
  $('#quest-modal').hidden = false;
  speak($('#quest-text').textContent, 0.95);
}

function completeQuest() {
  const q = questFor(questNpc);
  if (!q || !questReady(q)) return;
  for (const [m, n] of Object.entries(q.need.materials ?? {})) {
    game.materials[m] -= n;
    if (game.materials[m] <= 0) delete game.materials[m];
  }
  if (q.reward.stars) { progress.stars += q.reward.stars; game.starsEarned += q.reward.stars; }
  for (const [m, n] of Object.entries(q.reward.materials ?? {})) game.materials[m] = (game.materials[m] ?? 0) + n;
  if (q.reward.costume) unlockCostume(q.reward.costume);
  game.quests ??= {};
  game.quests[questNpc] = (game.quests[questNpc] ?? 0) + 1;
  sfxVictory();
  launchConfetti();
  $('#quest-text').textContent = q.thanks[lang];
  speak(q.thanks[lang], 0.95);
  $('#quest-need').replaceChildren();
  $('#quest-give-btn').hidden = true;
  saveGame();
  updateGameUI();
  renderCraftMenu();
  refreshSpots();
}

/* ===== FISHING ===== */
let fishing = null;
function startFishing(obj) {
  initAudio();
  scene3D.castLine();
  sfxJump();
  const prompt = $('#fish-prompt');
  $('#fish-text').textContent = t.fishWait;
  $('#fish-pull-btn').hidden = true;
  prompt.hidden = false;
  const biteIn = 1500 + Math.random() * 2500;
  fishing = { obj, state: 'waiting' };
  fishing.timer = setTimeout(() => {
    if (!fishing) return;
    fishing.state = 'bite';
    scene3D.bobberBite();
    sfxBreak();
    $('#fish-text').textContent = t.fishBite;
    $('#fish-pull-btn').hidden = false;
    // Too slow: the fish swims away.
    fishing.timer = setTimeout(() => {
      if (!fishing || fishing.state !== 'bite') return;
      $('#fish-text').textContent = t.fishMissed;
      $('#fish-pull-btn').hidden = true;
      scene3D.endFishing();
      fishing = null;
      setTimeout(() => { if (!fishing) prompt.hidden = true; }, 1500);
    }, 2600);
  }, biteIn);
}
function pullFish() {
  if (!fishing || fishing.state !== 'bite') return;
  clearTimeout(fishing.timer);
  const obj = fishing.obj;
  fishing = null;
  $('#fish-prompt').hidden = true;
  scene3D.endFishing();
  beginMine(obj);
}

/* ===== COSTUMES ===== */
function costumeState() {
  progress.costumes ??= { owned: ['hero'], current: 'hero' };
  return progress.costumes;
}
function applyCostume() {
  const c = COSTUMES.find((x) => x.id === costumeState().current) ?? COSTUMES[0];
  if (c.id !== 'hero' || scene3D?.player?.userData.costume) scene3D?.setHeroCostume(c.spec);
  if (scene3D?.player) scene3D.player.userData.costume = c.id;
}
function unlockCostume(id) {
  const s = costumeState();
  if (!s.owned.includes(id)) s.owned.push(id);
  const c = COSTUMES.find((x) => x.id === id);
  setTimeout(() => toast(`${c.emoji} ${t.costumeUnlocked} : ${c.name[lang]} !`), 900);
  saveProgress();
}
function renderWardrobe() {
  const s = costumeState();
  $('#wardrobe-lede').textContent = t.wardrobeLede(progress.stars);
  const questCostumes = new Set(Object.values(QUESTS).flat().map((q) => q.reward.costume).filter(Boolean));
  $('#wardrobe-grid').replaceChildren(...COSTUMES.map((c) => {
    const owned = s.owned.includes(c.id);
    const card = el('div', `wardrobe-card ${s.current === c.id ? 'is-current' : ''} ${owned ? '' : 'is-locked'}`);
    card.append(el('span', 'wardrobe-emoji', c.emoji), el('span', 'wardrobe-name', c.name[lang]));
    const btn = el('button', 'btn btn-small');
    btn.type = 'button';
    if (s.current === c.id) { btn.textContent = t.wearing; btn.disabled = true; btn.classList.add('btn-ghost'); }
    else if (owned) { btn.textContent = t.wear; btn.classList.add('btn-primary'); btn.addEventListener('click', () => { s.current = c.id; saveProgress(); applyCostume(); renderWardrobe(); }); }
    else {
      btn.textContent = `${t.buy} · ${c.price} ★`;
      btn.classList.add('btn-accent');
      btn.disabled = progress.stars < c.price;
      btn.addEventListener('click', () => {
        if (progress.stars < c.price) return;
        progress.stars -= c.price;
        s.owned.push(c.id); s.current = c.id;
        saveProgress(); applyCostume(); sfxCraft(); renderWardrobe();
        $('#total-stars').textContent = progress.stars;
      });
    }
    card.append(btn);
    if (!owned && questCostumes.has(c.id)) card.append(el('span', 'wardrobe-note', `🎖️ ${t.questReward}`));
    return card;
  }));
  renderDecor();
}

// Decorations for the cottage (kept with the stars, like outfits).
function renderDecor() {
  progress.decor ??= [];
  $('#decor-title').textContent = `🏠 ${t.decorTitle}`;
  $('#decor-lede').textContent = t.decorLede;
  $('#decor-grid').replaceChildren(...DECOR.map((d) => {
    const owned = progress.decor.includes(d.id);
    const card = el('div', `wardrobe-card ${owned ? 'is-current' : 'is-locked'}`);
    card.append(el('span', 'wardrobe-emoji', d.emoji), el('span', 'wardrobe-name', d.name[lang]));
    const btn = el('button', 'btn btn-small');
    btn.type = 'button';
    if (owned) { btn.textContent = `✓ ${t.decorPlaced}`; btn.disabled = true; btn.classList.add('btn-ghost'); }
    else {
      btn.textContent = `${t.buy} · ${d.cost} ★`;
      btn.classList.add('btn-accent');
      btn.disabled = progress.stars < d.cost;
      btn.addEventListener('click', () => {
        if (progress.stars < d.cost || progress.decor.includes(d.id)) return;
        progress.stars -= d.cost;
        progress.decor.push(d.id);
        saveProgress(); sfxCraft();
        scene3D?.placeDecor(d.id);
        toast(t.decorBought(d.name[lang]), 3000);
        renderWardrobe();
        $('#total-stars').textContent = progress.stars;
      });
    }
    card.append(btn);
    return card;
  }));
}

/* ===== WORD ALBUM ===== */
function renderAlbum() {
  const levels = childLevels();
  const words = WORDS[lang].filter((w) => levels.includes(w.level));
  const unique = [...new Set(words.map((w) => w.word))];
  const got = unique.filter((w) => progress.mastered[w]).length;
  $('#album-lede').textContent = t.albumLede(got, unique.length);
  const tamed = progress.save?.story?.mimots?.length ?? game?.story?.mimots?.length ?? 0;
  $('#album-lede').append(el('div', 'album-mimots', t.mimotsTamed(tamed, MIMOTS.length)));
  const sections = levels.map((lvl) => {
    const list = words.filter((w) => w.level === lvl);
    const sec = el('section', 'card section');
    const n = list.filter((w) => progress.mastered[w.word]).length;
    const name = LEVELS[lang].find((l) => l.id === lvl)?.name ?? t.levelNames?.[lvl] ?? lvl;
    sec.append(el('h2', '', `${name} · ${n}/${list.length}`));
    const grid = el('div', 'album-grid');
    for (const w of list) {
      const has = progress.mastered[w.word];
      const card = el('div', `album-card ${has ? 'is-got' : ''}`);
      card.append(el('span', 'album-emoji', has ? (WORD_EMOJI[lang]?.[w.word] ?? '⭐') : '?'), el('span', 'album-word', has ? w.word : '• '.repeat(w.word.length).trim()));
      if (has) card.addEventListener('click', () => speak(`${w.word}. ${buildSentence(w.word, lang)}`, 0.9));
      grid.append(card);
    }
    sec.append(grid);
    return sec;
  });
  $('#album-content').replaceChildren(...sections);
}

// Navigation for the new pages; they return to wherever you came from.
let returnScreen = 'menu';
function openPage(name) { returnScreen = document.body.dataset.screen === 'game' ? 'game' : 'menu'; showScreen(name); }
$('#album-btn')?.addEventListener('click', () => { if (document.body.dataset.screen === 'game' && game && scene3D?.albumStand) openCollect(); else openPage('album'); });
$('#collect-close')?.addEventListener('click', closeCollect);
$('#collect-say')?.addEventListener('click', () => { const a = albumState(); if (!a) return; const cs = albumCards(albumPage), h = cs.filter((c) => ['stuck', 'gold'].includes(cardState(a, c.id))).length; speak(atx().pageSay(atx().pageNames[albumPage], h, cs.length), 0.95); });
$('#collect-words')?.addEventListener('click', () => { closeCollect(); openPage('album'); });
$('#wardrobe-btn')?.addEventListener('click', () => openPage('wardrobe'));
function openJournal() { renderJournal(); renderToday(); $('#journal-modal').hidden = false; const say = todaySpeech(); if (say) speak(say, 0.95); }
$('#news-btn')?.addEventListener('click', openJournal);
$('#defis-btn')?.addEventListener('click', openJournal);
$('#journal-close')?.addEventListener('click', () => { $('#journal-modal').hidden = true; stopSpeaking(); });
$('#news-later')?.addEventListener('click', () => closeNews());
$('#news-show')?.addEventListener('click', () => { const id = $('#news-modal').dataset.id; closeNews(); showMeNews(id); });
$('#news-repeat')?.addEventListener('click', () => { const n = NEWS.find((x) => x.id === $('#news-modal').dataset.id); if (n) speak(newsSpeech(n), 0.95); });
$('#menu-album-btn')?.addEventListener('click', () => openPage('album'));
$('#menu-wardrobe-btn')?.addEventListener('click', () => openPage('wardrobe'));
$('#album-back-btn')?.addEventListener('click', () => showScreen(returnScreen));
$('#wardrobe-back-btn')?.addEventListener('click', () => showScreen(returnScreen));
$('#quest-give-btn')?.addEventListener('click', completeQuest);
$('#quest-close-btn')?.addEventListener('click', () => { $('#quest-modal').hidden = true; });
$('#fish-pull-btn')?.addEventListener('click', pullFish);


/* ===== HANDWRITING MODE ===== */
// Draw one letter at a time; the on-device neural network turns it into a typed letter.
const hw = { strokes: [], current: null, timer: null, ready: false, misses: 0, forceGuide: false };
const hwCanvas = $('#hw-canvas');

function setInputMode(mode) {
  progress.inputMode = mode;
  saveProgress();
  const drawing = mode === 'draw';
  $('#hw-panel').hidden = !drawing;
  $('#spell-keyboard').hidden = drawing;
  $('#hw-toggle').textContent = drawing ? '⌨️' : '✏️';
  $('#hw-guide').classList.toggle('is-off', progress.traceGuide === false);
  if (drawing) {
    sizeHwCanvas();
    if (!hw.ready) {
      $('#hw-hint').textContent = t.loadingModel;
      loadModel().then(() => { hw.ready = true; $('#hw-hint').textContent = t.drawHint; });
    }
  }
}

function sizeHwCanvas() {
  requestAnimationFrame(() => {
    const r = hwCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    hwCanvas.width = Math.round(r.width * dpr);
    hwCanvas.height = Math.round(r.height * dpr);
    redrawHw();
  });
}

function redrawHw() {
  const g = hwCanvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, hwCanvas.width, hwCanvas.height);
  // Grey model letter to trace over (for younger children). It shows the next letter of the word.
  const expected = spellContext?.word?.word[spellInput.value.length];
  if (expected && (progress.traceGuide === true || (progress.traceGuide === 'auto' && hw.wordGuide) || hw.forceGuide) && !isLocked) {
    const w = hwCanvas.width / dpr, h = hwCanvas.height / dpr;
    g.save();
    g.fillStyle = 'rgba(31, 42, 68, 0.2)';
    g.font = `600 ${Math.round(h * 0.6)}px "Chalkboard SE", "Comic Sans MS", "Segoe Print", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillText(showLetter(expected, spellInput.value.length), w / 2, h * 0.78);
    g.restore();
  }
  g.strokeStyle = '#1f2a44'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [...hw.strokes, ...(hw.current ? [hw.current] : [])]) {
    g.beginPath();
    g.moveTo(s[0][0], s[0][1]);
    for (const [x, y] of s.slice(1)) g.lineTo(x, y);
    if (s.length === 1) g.lineTo(s[0][0] + 0.5, s[0][1]);
    g.stroke();
  }
  $('#hw-hint').hidden = hw.strokes.length > 0 || !!hw.current || ((progress.traceGuide === true || hw.wordGuide) && !!spellContext);
}

function hwPoint(e) {
  const r = hwCanvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}

hwCanvas?.addEventListener('pointerdown', (e) => {
  if (isLocked || !hw.ready) return;
  e.preventDefault();
  hwCanvas.setPointerCapture(e.pointerId);
  clearTimeout(hw.timer);
  hw.current = [hwPoint(e)];
  redrawHw();
});
hwCanvas?.addEventListener('pointermove', (e) => {
  if (!hw.current) return;
  e.preventDefault();
  const p = hwPoint(e);
  const last = hw.current[hw.current.length - 1];
  if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 1.5) { hw.current.push(p); redrawHw(); }
});
const endStroke = () => {
  if (!hw.current) return;
  hw.strokes.push(hw.current);
  hw.current = null;
  redrawHw();
  // Recognise once the child pauses (time to add a dot or an accent first).
  // A lone upright stick may become an i: leave more time for the dot.
  clearTimeout(hw.timer);
  const only = hw.strokes.length === 1 ? inkBox(hw.strokes) : null;
  const stick = only && only.h > only.w * 3;
  hw.timer = setTimeout(recognizeDrawing, stick ? 1500 : 850);
};
hwCanvas?.addEventListener('pointerup', endStroke);
hwCanvas?.addEventListener('pointercancel', endStroke);

// The letter is only written once it is the right one: a wrong letter is not typed, the child
// tries again on the same letter. Letters that just miss a dot or an accent stay on the pad.
function hwFeedback(text, kind = '') {
  const label = $('#hw-label');
  label.textContent = text ?? t.didYouMean;
  label.classList.toggle('is-wrong', kind === 'wrong');
  label.classList.toggle('is-close', kind === 'close');
}
function acceptHwLetter(letter) {
  hw.strokes = [];
  hw.misses = 0;
  hw.forceGuide = false;
  typeLetter(letter);
  speakLetter(letter);
  spellTilesEl.children[spellInput.value.length - 1]?.classList.add('tile-good');
  hwFeedback();
  // Every drawn letter is already checked: a finished word validates itself.
  if (spellContext?.word && spellInput.value.length === spellContext.word.word.length) setTimeout(() => checkSpelling(), 1300);
}
// The drawing lacks only a mark the expected letter needs (e for é, a stick for i).
function needsMark(got, expected) {
  const base = expected.normalize('NFD')[0];
  if (got === base && base !== expected) return true;
  return (base === 'i' || base === 'j') && (got === 'l' || got === 'i');
}

async function recognizeDrawing() {
  if (!hw.strokes.length || isLocked) return;
  const strokes = hw.strokes;
  const expected = spellContext?.word?.word[spellInput.value.length];
  const res = await recognize(strokes, lang, expected);
  if (!expected) { hw.strokes = []; typeLetter(res.letter); redrawHw(); return; }
  // After a few tries, a near miss of the network is enough (it may be reading a fine letter badly).
  const lenient = hw.misses >= 3 && [res.letter, ...res.alternatives.slice(0, 2)].includes(expected);
  if (res.letter === expected || lenient) {
    acceptHwLetter(expected);
  } else if (needsMark(res.letter, expected) && strokes.length <= 2) {
    // Keep the ink: the dot or accent drawn next is added to it.
    hwFeedback(t.hwAddMark, 'close');
  } else {
    hw.strokes = [];
    hw.misses = (hw.misses ?? 0) + 1;
    if (hw.misses >= 3) hw.forceGuide = true; // show the grey model even if it was turned off
    if (spellContext && !spellContext.hwMissed) {
      // Counted once per word in the parents' stats (as a misspelling, not a failed word).
      spellContext.hwMissed = true;
      const st = wordStat(spellContext.word);
      st.misspellings = [`${spellInput.value}${res.letter}…`, ...st.misspellings].slice(0, 5);
      saveProgress();
    }
    sfxError();
    hwFeedback(t.hwTryAgain(showLetter(res.letter, spellInput.value.length)), 'wrong');
    const tile = spellTilesEl.children[spellInput.value.length];
    if (tile) { tile.classList.remove('tile-shake'); void tile.offsetWidth; tile.classList.add('tile-shake'); }
  }
  redrawHw();
}

$('#hw-toggle')?.addEventListener('click', () => setInputMode(progress.inputMode === 'draw' ? 'keys' : 'draw'));
$('#hw-clear')?.addEventListener('click', () => { hwFeedback(); hw.strokes = []; hw.current = null; clearTimeout(hw.timer); redrawHw(); });
$('#hw-back')?.addEventListener('click', () => { hwFeedback(); deleteLetter(); $('#hw-alts').replaceChildren(); redrawHw(); });
$('#hw-keyboard')?.addEventListener('click', () => setInputMode('keys'));
$('#hw-guide')?.addEventListener('click', () => {
  progress.traceGuide = progress.traceGuide === false ? ((progress.age ?? 6) === 6 ? 'auto' : true) : false;
  saveProgress();
  $('#hw-guide').classList.toggle('is-off', progress.traceGuide === false);
  redrawHw();
});


/* ===== SLEEPING IN THE COTTAGE BED ===== */
function refreshBed(obj = scene3D?.interactables.find((i) => i.kind === 'bed')) {
  if (!obj) return;
  const night = (scene3D.night ?? 0) > 0.5;
  scene3D.setSpotMaterial(obj, night ? 'wake' : 'sleep', night ? t.wakeLabel : t.sleepLabel);
}
function goToSleep() {
  const fade = $('#sleep-fade');
  fade.hidden = false;
  fade.classList.remove('is-out');
  setTimeout(() => {
    const phase = scene3D.sleep();
    refreshBed();
    setTimeout(() => {
      fade.classList.add('is-out');
      toast(phase === 'night' ? t.goodNight : t.goodMorning);
      setTimeout(() => { fade.hidden = true; }, 700);
    }, 700);
  }, 700);
}

/* ===== LETTER NAMES AND SOUNDS (said when a drawn letter is right) ===== */
const LETTER_SPEECH = {
  fr: {
    a: ['a', 'a'], b: ['bé', 'beu'], c: ['cé', 'keu'], d: ['dé', 'deu'], e: ['e', 'eu'], f: ['èfe', 'feu'], g: ['gé', 'gueu'],
    h: ['ache', 'le h ne fait pas de bruit'], i: ['i', 'i'], j: ['ji', 'jeu'], k: ['ka', 'keu'], l: ['èle', 'leu'], m: ['ème', 'meu'],
    n: ['ène', 'neu'], o: ['o', 'o'], p: ['pé', 'peu'], q: ['ku', 'keu'], r: ['èr', 'reu'], s: ['èsse', 'seu'], t: ['té', 'teu'],
    u: ['u', 'u'], v: ['vé', 'veu'], w: ['double vé', 'oua'], x: ['iks', 'ks'], y: ['i grec', 'i'], z: ['zèd', 'zeu'],
    é: ['e accent aigu', 'é'], è: ['e accent grave', 'è'], ê: ['e accent circonflexe', 'è'], ë: ['e tréma', 'è'],
    à: ['a accent grave', 'a'], â: ['a accent circonflexe', 'a'], ù: ['u accent grave', 'u'], û: ['u accent circonflexe', 'u'],
    î: ['i accent circonflexe', 'i'], ï: ['i tréma', 'i'], ô: ['o accent circonflexe', 'o'], ç: ['cé cédille', 'seu'],
  },
  en: {
    a: ['A', 'a, as in apple'], b: ['B', 'buh'], c: ['C', 'kuh'], d: ['D', 'duh'], e: ['E', 'eh'], f: ['F', 'fff'], g: ['G', 'guh'],
    h: ['H', 'huh'], i: ['I', 'ih'], j: ['J', 'juh'], k: ['K', 'kuh'], l: ['L', 'lll'], m: ['M', 'mmm'], n: ['N', 'nnn'],
    o: ['O', 'o, as in octopus'], p: ['P', 'puh'], q: ['Q', 'kwuh'], r: ['R', 'rrr'], s: ['S', 'sss'], t: ['T', 'tuh'],
    u: ['U', 'uh'], v: ['V', 'vvv'], w: ['W', 'wuh'], x: ['X', 'ks'], y: ['Y', 'yuh'], z: ['Z', 'zzz'],
  },
};
function speakLetter(ch) {
  const s = LETTER_SPEECH[lang]?.[ch];
  if (!s) return;
  speak(s[0] === s[1] ? s[0] : `${s[0]}… ${s[1]}`, 0.85);
}
