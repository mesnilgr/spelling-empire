import { parseSentence, wordSpans, sentenceOk, keptLetters, wrongWords, isAuto, phraseWords, onlyKnownWords } from './sentence.js';
import { LANGUAGES, LEVELS, WORDS, UI, buildSentence, AGE_LADDER, AGE_START, AGES, frComplexity } from './language-engine.js';
import { SRS, ensureCard, grade, gradeFromAttempt, chooseWord } from './srs.js';
import { PROGRAMME, PROGRAMME_WORDS, MINI_PHRASES, PHRASE_CANDIDATES, SENTENCES_READY, themeFor, themesFor, themeWords, themeDay, upcomingThemes } from './programme.js';

let pass = 0;
let fail = 0;
function assert(cond, msg) {
  if (cond) { pass += 1; }
  else { fail += 1; console.error(`FAIL: ${msg}`); }
}

// --- Constants (must match game.js) ---
const MAP_W = 6;
const MAP_H = 5;
const MAX_TRIES = 3;
const FIRST_TRY_STARS = 3;
const RETRY_STARS = 1;

// --- Map generation (replicated from game.js) ---
function generateMap() {
  const tiles = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      tiles.push({ x, y, owner: null, id: `${x},${y}` });
    }
  }
  const halfW = Math.ceil(MAP_W / 2);
  const thirdH = Math.floor(MAP_H / 3);
  const twoThirdsH = Math.floor((MAP_H * 2) / 3);
  for (const tile of tiles) {
    if (tile.x < halfW) tile.owner = 'player';
    else if (tile.y < thirdH) tile.owner = 'red';
    else if (tile.y < twoThirdsH) tile.owner = 'orange';
    else tile.owner = 'green';
  }
  return tiles;
}

function getTile(tiles, x, y) {
  return tiles.find(t => t.x === x && t.y === y) || null;
}

function neighbors(tiles, tile) {
  const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
  return dirs.map(([dx,dy]) => getTile(tiles, tile.x+dx, tile.y+dy)).filter(t => t !== null);
}

function ownedTiles(tiles, tribeId) { return tiles.filter(t => t.owner === tribeId); }
function countTiles(tiles, tribeId) { return ownedTiles(tiles, tribeId).length; }

function isAttackable(tiles, tile) {
  if (tile.owner === 'player' || tile.owner === null) return false;
  return neighbors(tiles, tile).some(n => n.owner === 'player');
}

function getAttackable(tiles) { return tiles.filter(t => isAttackable(tiles, t)); }

function checkAlive(tiles, alive) {
  const newAlive = [];
  for (const id of alive) {
    if (countTiles(tiles, id) > 0) newAlive.push(id);
  }
  return newAlive;
}

// --- Streak logic (replicated) ---
function computeStreakBonus(streak) {
  return streak >= 2 ? Math.min(streak - 1, 3) : 0;
}

function computeStars(firstTry, streak) {
  const base = firstTry ? FIRST_TRY_STARS : RETRY_STARS;
  return base + computeStreakBonus(streak);
}

// --- Tests ---

// 1. Map generation: all tribes get tiles
for (const lang of ['en', 'fr']) {
  const tiles = generateMap();
  const counts = ['player','red','orange','green'].map(id => countTiles(tiles, id));
  assert(counts[0] > 0, `${lang}: player has tiles`);
  assert(counts[1] > 0, `${lang}: red has tiles`);
  assert(counts[2] > 0, `${lang}: orange has tiles`);
  assert(counts[3] > 0, `${lang}: green has tiles`);
  assert(tiles.length === MAP_W * MAP_H, `${lang}: total tiles = ${MAP_W*MAP_H}`);
}

// 2. Streak bonus logic
assert(computeStreakBonus(0) === 0, 'streak 0: no bonus');
assert(computeStreakBonus(1) === 0, 'streak 1: no bonus');
assert(computeStreakBonus(2) === 1, 'streak 2: +1 bonus');
assert(computeStreakBonus(3) === 2, 'streak 3: +2 bonus');
assert(computeStreakBonus(4) === 3, 'streak 4: +3 bonus');
assert(computeStreakBonus(5) === 3, 'streak 5: capped at +3');
assert(computeStreakBonus(10) === 3, 'streak 10: capped at +3');

// 3. Star computation
assert(computeStars(true, 0) === 3, 'first try, no streak: 3 stars');
assert(computeStars(true, 1) === 3, 'first try, streak 1: 3 stars');
assert(computeStars(true, 2) === 4, 'first try, streak 2: 4 stars');
assert(computeStars(true, 3) === 5, 'first try, streak 3: 5 stars');
assert(computeStars(true, 5) === 6, 'first try, streak 5: 6 stars');
assert(computeStars(false, 0) === 1, 'retry, no streak: 1 star');
// Note: streak is reset to 0 in game logic before computeStars is called on retry

// 4. Full game simulation with streak tracking
function simulateGame(levelId, lang, maxTurns = 200) {
  const wordPool = shuffle(WORDS[lang].filter(w => w.level === levelId));
  let wordIdx = 0;
  const tiles = generateMap();
  let alive = ['player','red','green','orange'];
  let moves = 0;
  let starsEarned = 0;
  let wordsSpelled = 0;
  let streak = 0;
  let bestStreak = 0;

  function nextWord() {
    if (wordIdx >= wordPool.length) { wordIdx = 0; }
    return wordPool[wordIdx++];
  }

  for (let turn = 0; turn < maxTurns; turn++) {
    const attackable = getAttackable(tiles);
    if (attackable.length === 0) break;

    const tile = attackable[Math.floor(Math.random() * attackable.length)];
    const word = nextWord();
    // Simulate: 70% first try, 20% retry, 10% fail
    const roll = Math.random();
    let firstTry, success;
    if (roll < 0.7) { firstTry = true; success = true; }
    else if (roll < 0.9) { firstTry = false; success = true; }
    else { success = false; }

    if (success) {
      if (firstTry) {
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      starsEarned += computeStars(firstTry, streak);
      wordsSpelled += 1;
      tile.owner = 'player';
    } else {
      streak = 0;
    }
    moves += 1;

    alive = checkAlive(tiles, alive);
    if (alive.length === 1 && alive[0] === 'player') return { won: true, moves, starsEarned, wordsSpelled, bestStreak };
    if (!alive.includes('player')) return { won: false, moves, starsEarned, wordsSpelled, bestStreak };

    // Enemy turn: 50% skip
    if (Math.random() <= 0.5) {
      const enemies = alive.filter(id => id !== 'player');
      if (enemies.length > 0) {
        const attacker = enemies[Math.floor(Math.random() * enemies.length)];
        const enemyTiles = ownedTiles(tiles, attacker);
        const targets = [];
        for (const t of enemyTiles) {
          for (const n of neighbors(tiles, t)) {
            if (n.owner === 'player') targets.push(n);
          }
        }
        if (targets.length > 0) {
          targets[Math.floor(Math.random() * targets.length)].owner = attacker;
        }
      }
    }

    alive = checkAlive(tiles, alive);
    if (alive.length === 1 && alive[0] === 'player') return { won: true, moves, starsEarned, wordsSpelled, bestStreak };
    if (!alive.includes('player')) return { won: false, moves, starsEarned, wordsSpelled, bestStreak };
  }
  return { won: null, moves, starsEarned, wordsSpelled, bestStreak, stuck: true };
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Run 20 games for each language/level
for (const lang of ['en', 'fr']) {
  for (const level of ['easy', 'medium', 'challenge']) {
    let wins = 0, losses = 0, stuck = 0;
    let totalStars = 0, totalWords = 0, maxStreak = 0;
    for (let i = 0; i < 20; i++) {
      const result = simulateGame(level, lang);
      if (result.won) wins++;
      else if (result.won === false) losses++;
      else stuck++;
      totalStars += result.starsEarned;
      totalWords += result.wordsSpelled;
      if (result.bestStreak > maxStreak) maxStreak = result.bestStreak;
      assert(result.won !== null, `${lang}/${level} game ${i}: not stuck`);
    }
    console.log(`${lang}/${level}: ${wins}W ${losses}L ${stuck}S | avg stars: ${(totalStars/20).toFixed(1)} | avg words: ${(totalWords/20).toFixed(1)} | max streak: ${maxStreak}x`);
    assert(stuck === 0, `${lang}/${level}: no stuck games`);
  }
}

// 5. Words typeable and no spaces
for (const lang of ['en', 'fr']) {
  const keys = new Set(LANGUAGES[lang].keyRows.join(''));
  for (const entry of WORDS[lang]) {
    // Only short phrases have spaces (filled in automatically); never two in a row or at the ends.
    if (entry.level === 'phrases') assert(/^[^ ]+( [^ ]+)+$/.test(entry.word), `${lang}: phrase "${entry.word}" has single spaces between words`);
    else assert(!entry.word.includes(' '), `${lang}: word "${entry.word}" has no space`);
    for (const letter of entry.word.toLowerCase().replace(/ /g, '')) {
      assert(keys.has(letter), `${lang}: word "${entry.word}" letter "${letter}" is typeable`);
    }
  }
}

// 6. No duplicate words within a level
for (const lang of ['en', 'fr']) {
  for (const level of ['easy', 'medium', 'challenge']) {
    const words = WORDS[lang].filter(w => w.level === level).map(w => w.word);
    const unique = new Set(words);
    assert(unique.size === words.length, `${lang}/${level}: no duplicates (${words.length} words)`);
  }
}

// 7. UI keys exist in both languages
const enKeys = Object.keys(UI.en);
const frKeys = Object.keys(UI.fr);
for (const key of enKeys) {
  assert(frKeys.includes(key), `UI key "${key}" exists in French`);
}
for (const key of frKeys) {
  assert(enKeys.includes(key), `UI key "${key}" exists in English`);
}

// 8. New streak keys exist
assert(UI.en.streakLabel !== undefined, 'en: streakLabel exists');
assert(UI.fr.streakLabel !== undefined, 'fr: streakLabel exists');
assert(UI.en.bonusStars !== undefined, 'en: bonusStars exists');
assert(UI.fr.bonusStars !== undefined, 'fr: bonusStars exists');
assert(UI.en.bestStreak !== undefined, 'en: bestStreak exists');
assert(UI.fr.bestStreak !== undefined, 'fr: bestStreak exists');
assert(UI.en.streakMaster !== undefined, 'en: streakMaster exists');
assert(UI.fr.streakMaster !== undefined, 'fr: streakMaster exists');
assert(UI.en.streakText !== undefined, 'en: streakText exists');
assert(UI.fr.streakText !== undefined, 'fr: streakText exists');

// 9. Example sentences are real sentences: capital letter, final punctuation, no placeholders
for (const l of ['en', 'fr']) {
  for (const w of WORDS[l]) {
    const s = buildSentence(w.word, l);
    assert(/^[A-ZÀ-Ý]/.test(s), `${l} "${w.word}": sentence starts with a capital`);
    assert(/[.!?]$/.test(s), `${l} "${w.word}": sentence ends with punctuation`);
  }
}

// 10. Enemy taunts exist in both languages
const ENEMY_TAUNTS = {
  en: ['Your tiles will be mine!', 'You cannot spell!', 'I am coming for you!', 'Pathetic!', 'Easy target!', 'Give up now!'],
  fr: ['Tes cases seront à moi !', 'Tu ne sais pas écrire !', 'Je vais te battre !', 'Pathétique !', 'Cible facile !', 'Abandonne !'],
};
assert(ENEMY_TAUNTS.en.length >= 4, 'en: enough taunts');
assert(ENEMY_TAUNTS.fr.length >= 4, 'fr: enough taunts');

// 10b. Word lists follow the level rules the parents asked for
// Nasal vowels only count before a consonant or at the end ("a-mi" is simple, "lapin" is not).
const FR_COMPLEX = /((on|om|an|am|en|em|in|im|un|um)([^aeiouéèêy]|$)|ou|oi|au|eau|ch|gn|ph|qu|ai|ei|eu|ill|ss|ll|tt|mm|nn|pp|rr)/;
const frEasy = WORDS.fr.filter(w => w.level === 'easy').map(w => w.word);
const frMedium = WORDS.fr.filter(w => w.level === 'medium').map(w => w.word);
for (const w of frEasy) {
  assert(!w.endsWith('e'), `fr/easy "${w}": no final mute e`);
  assert(!/[stdxpgz]$/.test(w), `fr/easy "${w}": no silent final consonant`);
  assert(!FR_COMPLEX.test(w), `fr/easy "${w}": only simple one-letter sounds`);
  assert(!/[cg][eéiy]/.test(w), `fr/easy "${w}": no soft c/g`);
}
// Complex spellings (frComplexity): level 1 none, level 2 exactly one, level 3 at least two.
// "balançoire" counts four (an, ç, oi, final e).
assert(frComplexity('balançoire').length === 4, 'frComplexity: balançoire = an + ç + oi + e');
assert(frComplexity('tomate').length === 1 && frComplexity('lapin').length === 1 && frComplexity('chat').length === 2, 'frComplexity: tomate 1, lapin 1, chat 2');
for (const w of frEasy) assert(frComplexity(w).length === 0, `fr/easy "${w}": no complex spelling (${frComplexity(w)})`);
for (const w of frMedium) assert(frComplexity(w).length === 1, `fr/medium "${w}": exactly one complex spelling (${frComplexity(w)})`);
for (const w of WORDS.fr.filter(x => x.level === 'challenge').map(x => x.word)) assert(frComplexity(w).length >= 2, `fr/challenge "${w}": at least two complex spellings (${frComplexity(w)})`);
assert(frMedium.length >= 45, `fr/medium: enough words (${frMedium.length})`);
// v1.20.1: « cinéma » asked by a parent (one complex spelling: the soft c), with its sentence and album picture.
assert(frMedium.includes('cinéma') && buildSentence('cinéma', 'fr').startsWith('Ce soir'), 'fr/medium: cinéma, with its own sentence');

// --- Programme de la semaine (v1.21.1): pronouns 23–25 Nov, être / avoir / aller 26–29 Nov,
// mini-sentences 30 Nov – 6 Dec (until their layout exists: être / avoir / aller), -er verbs 7–13 Dec.
{
  const at = (d, set) => themeFor(d, set)?.id ?? null;
  assert(at('2026-11-22') === null && at('2026-11-23') === 'pronoms' && at('2026-11-25') === 'pronoms', 'programme: pronouns from Monday 23 to Wednesday 25 November');
  assert(at('2026-11-26') === 'etre-avoir-aller' && at('2026-11-29') === 'etre-avoir-aller', 'programme: être, avoir, aller from Thursday 26 to Sunday 29');
  assert(at('2026-11-30') === 'mini-phrases' && at('2026-12-07') === 'premier-groupe' && at('2026-12-13') === 'premier-groupe', 'programme: mini-sentences week, then -er verbs');
  assert(at('2026-12-14') === 'faire-dire-venir' && at('2026-12-20') === 'faire-dire-venir' && at('2026-12-21') === null, 'programme: then faire, dire, venir (14–20 Dec), then nothing');
  assert(at('2026-11-24', 'off') === null && at('2026-12-20', 'pronoms') === 'pronoms' && at('2026-11-24', 'auto') === 'pronoms', 'programme: parents can turn it off or pick a theme');
  if (!SENTENCES_READY) assert(themeWords(themeFor('2026-12-01')) === PROGRAMME_WORDS['etre-avoir-aller'], 'programme: until the sentence layout exists, the mini-sentence week serves être / avoir / aller');
  if (SENTENCES_READY) {
    const mp = themeWords(themeFor('2026-12-01'));
    assert(mp === PROGRAMME_WORDS['mini-phrases'] && mp.length === MINI_PHRASES.length && mp.every((w) => w.phrase && w.punct && w.say), 'programme: the mini-sentence week serves the sentences (J11)');
    assert(themeWords(themeFor('2026-11-30'), { day: 0 }).every((w) => w.word.split(/[\s-]+/).length === 3), 'programme: three-word sentences on the first days');
    assert(mp.every((w) => w.pic === '💬'), 'programme: no ❓ picture (the ending is chosen by ear)');
  }
  // Mini-phrases (J11): parsing, words kept after a try, the optional e.
  const ps = parseSentence('Es-tu énervé ?');
  assert(ps.word === 'es-tu énervé' && ps.punct === '?' && ps.say === 'Es-tu énervé ?' && ps.optE && ps.phrase, 'sentence: « Tu es énervé ? » → letters, « ? », optional e');
  assert(!parseSentence('Il est là.').optE && parseSentence('Je suis content.').optE && !parseSentence('Elle va bien.').optE, 'sentence: the optional e only when the sentence speaks about the child (je, tu)');
  assert(JSON.stringify(wordSpans('je vais au cinéma')) === '[[0,2],[3,7],[8,10],[11,17]]', 'sentence: word spans');
  assert(sentenceOk('tu es énervé', 'tu es énervé', true) && sentenceOk('tu es énervée', 'tu es énervé', true) && !sentenceOk('tu es énervée', 'tu es énervé', false) && !sentenceOk('tu ai énervé', 'tu es énervé', true), 'sentence: both endings when the sentence is about the child');
  const kept = keptLetters('je vaix au cinema', 'je vais au cinéma');
  assert(kept.has(0) && kept.has(1) && !kept.has(3) && kept.has(8) && kept.has(9) && !kept.has(11), 'sentence: the right words are kept, only the wrong ones are written again');
  assert(wrongWords('je vaix au cinema', 'je vais au cinéma').join() === 'vais,cinéma', 'sentence: the words to fix');
  assert(isAuto(' ') && isAuto('’') && !isAuto('e'), 'sentence: spaces and apostrophes place themselves');
  for (const strand of new Set(PROGRAMME.map((p) => p.strand))) {
    const th = PROGRAMME.filter((p) => p.strand === strand);
    assert(th.every((p, i) => p.from <= p.to && (i === 0 || th[i - 1].to < p.from)), `programme/${strand}: themes in order, no overlap within the strand`);
  }
  assert(PROGRAMME.every((p) => ['verbes', 'articles', 'couleurs'].includes(p.strand)), 'programme: every theme is on a strand');
  assert(themesFor('2026-11-24').map((p) => p.id).join() === 'pronoms,articles' && themesFor('2026-12-02').map((p) => p.id).join() === 'mini-phrases,articles,couleurs' && themesFor('2026-12-08').map((p) => p.id).join() === 'premier-groupe,couleurs', 'programme: strands run side by side (verbs + articles, then + colours)');
  assert(themesFor('2026-11-24', 'couleurs').map((p) => p.id).join() === 'couleurs' && themesFor('2026-11-24', 'off').length === 0, 'programme: a theme picked by hand runs alone');
  assert(upcomingThemes('2026-11-27').map((p) => p.id).join() === 'articles,etre-avoir-aller,mini-phrases,couleurs,premier-groupe,faire-dire-venir', 'programme: upcoming themes for the parents, by date');
  // Progressive: nothing all at once.
  const T = (id) => PROGRAMME.find((p) => p.id === id);
  const n = (id, day) => themeWords(T(id), { day }).length;
  assert(n('etre-avoir-aller', 0) === 6 && n('etre-avoir-aller', 1) === 12 && n('etre-avoir-aller', 2) === 18 && themeWords(T('etre-avoir-aller'), { day: 0 }).every((w) => w.verb === 'être'), 'programme: être on day 1, avoir added on day 2, aller on day 3');
  assert(n('premier-groupe', 0) === 24 && n('premier-groupe', 2) === 42 && n('premier-groupe', 4) === 60, 'programme: -er verbs open 4, then 7, then 10');
  assert(n('faire-dire-venir', 0) === 12 && n('faire-dire-venir', 2) === 12 && n('faire-dire-venir', 3) === 18 && themeWords(T('faire-dire-venir'), { day: 0 }).every((w) => !['nous', 'vous'].includes(w.prefix)), 'programme: faire, dire, venir with je, tu, il, elle first, nous and vous from day 4');
  assert(themeDay(T('premier-groupe'), '2026-12-09') === 2 && themeDay(T('premier-groupe'), '2026-12-01') === 0 && themeDay(T('pronoms'), '2026-12-09', '2026-12-08') === 1, 'programme: day of a theme, from its start or from when the parents picked it');
  // Articles: le / la, then un / une, les / des, l’ (the noun in grey after the boxes).
  assert(n('articles', 0) === 12 && themeWords(T('articles'), { day: 0 }).every((w) => ['le', 'la'].includes(w.word) && w.suffix && w.pic), 'programme: articles start with le / la, a picture and the noun in grey');
  assert(n('articles', 3) === 21 && n('articles', 6) === 35 && n('articles', 9) === 39, 'programme: then un / une (day 4), les / des (day 7), l’ (day 10)');
  const art = Object.fromEntries(PROGRAMME_WORDS.articles.map((w) => [w.id, w]));
  assert(art['la maison']?.word === 'la' && art['la maison'].suffix === 'maison' && art['une maison']?.word === 'une' && art['les maisons']?.word === 'les' && art['l’arbre']?.word === 'l' && art['l’arbre'].suffix === '’arbre', 'programme: la maison, une maison, les maisons, l’arbre');
  assert(!art['une neige'] && !art['une lune'] && !art['un soleil'], 'programme: no « un » / « une » with the moon, the sun or snow');
  // Colours: blanc / blanche first.
  assert(themeWords(T('couleurs'), { day: 0 }).every((w) => ['blanc', 'blanche'].includes(w.word)) && n('couleurs', 0) === 5, 'programme: colours start with blanc and blanche (the parent’s priority)');
  const col = Object.fromEntries(PROGRAMME_WORDS.couleurs.map((w) => [w.id, w]));
  assert(col['La lune est blanche.']?.prefix === 'la lune est' && col['La lune est blanche.'].word === 'blanche' && col['Le mouton est blanc.']?.word === 'blanc' && col['La maison est blanche.'], 'programme: « La lune est blanche. », « Le mouton est blanc. », « La maison est blanche. »');
  assert(n('couleurs', 2) === 9 && n('couleurs', 4) === 13 && n('couleurs', 6) === 17, 'programme: then noir / vert, bleu / gris, rouge / jaune / rose');
  assert(MINI_PHRASES.some((p) => p.text === 'La lune est blanche.'), 'programme: « La lune est blanche. » is also a mini-sentence');
  assert(MINI_PHRASES.filter((p) => p.day === 0).every((p) => p.text.replace(/[.?!]/g, '').trim().split(/[\s-]+/).length === 3), 'programme: mini-sentences start with three words (« As-tu faim ? » counts as, tu, faim)');
  const keys = new Set([...LANGUAGES.fr.keyRows.join('')]);
  for (const [id, items] of Object.entries(PROGRAMME_WORDS)) {
    const ids = new Set(items.map((w) => w.id));
    assert(ids.size === items.length, `programme/${id}: each item has its own id`);
    for (const w of items) {
      assert([...w.word].every((c) => keys.has(c) || (w.phrase && isAuto(c))), `programme/${id}: « ${w.word} » can be typed on the keyboard`);
      assert(/^[A-ZÀ-Ý]/.test(w.sentence) && /[.!?]$/.test(w.sentence) && w.sentence.toLowerCase().includes(w.word), `programme/${id}: « ${w.id} » has a sentence that uses it`, w.sentence);
      assert(w.level === 'programme', `programme/${id}: « ${w.id} » is counted under the programme`);
    }
  }
  assert(PROGRAMME_WORDS.pronoms.map((w) => w.word).join() === 'je,tu,il,elle,nous,vous' && PROGRAMME_WORDS.pronoms.every((w) => w.pic && w.who), 'programme: the six pronouns asked, each with a picture of who');
  const eaa = Object.fromEntries(PROGRAMME_WORDS['etre-avoir-aller'].map((w) => [w.id, w]));
  assert(eaa['nous sommes']?.prefix === 'nous' && eaa['nous sommes'].word === 'sommes' && eaa['j’ai']?.prefix === 'j’' && eaa['j’ai'].word === 'ai' && eaa['il est'].word === 'est' && eaa['tu es'].word === 'es', 'programme: pronoun written, verb to spell (nous… sommes, j’… ai, il… est, tu… es)');
  assert(PROGRAMME_WORDS['etre-avoir-aller'].length === 18, 'programme: être, avoir, aller with je, tu, il, elle, nous, vous');
  const pg = Object.fromEntries(PROGRAMME_WORDS['premier-groupe'].map((w) => [w.id, w]));
  assert(PROGRAMME_WORDS['premier-groupe'].length === 60 && pg['je joue'] && pg['tu joues'] && pg['nous jouons'] && pg['vous jouez'] && pg['j’aime'] && pg['j’arrive'] && pg['tu arrives'] && pg['nous donnons'], 'programme: -er verbs in the present (je joue… vous jouez, j’aime, j’arrive)');
  const ERV = [...new Set(PROGRAMME_WORDS['premier-groupe'].map((w) => w.verb))];
  assert(ERV.join() === 'jouer,aimer,regarder,donner,parler,trouver,chercher,demander,arriver,tomber' && ERV.every((v) => !/(ger|cer|yer|eler|eter)$/.test(v) && !/e[^aeiouyéèê]er$/.test(v.slice(-4)) ), 'programme: the ten frequent regular -er verbs, no spelling trap');
  const fdv = Object.fromEntries(PROGRAMME_WORDS['faire-dire-venir'].map((w) => [w.id, w]));
  assert(fdv['il fait'] && fdv['nous faisons'] && fdv['vous faites'] && fdv['vous dites'] && fdv['tu viens'] && fdv['nous venons'], 'programme: faire, dire, venir in the present');
  const MP = MINI_PHRASES.map((p) => p.text);
  assert(MP.includes('Je vais au cinéma.') && MP.includes('Es-tu énervé ?') && MP.includes('Nous avons une maison.'), 'programme: the parent’s example sentences are in the mini-sentence list');
  // Sentences with learnt words only (the parent's rule, 29 Nov).
  assert(phraseWords('J’ai un chat.').join() === 'je,ai,un,chat' && phraseWords('Il va à l’école.').join() === 'il,va,à,l,école' && phraseWords('As-tu faim ?').join() === 'as,tu,faim', 'sentences: the written words of a sentence (j’ counts as je)');
  const kn = new Set(['elle', 'est', 'blanche', 'a', 'un', 'chat']);
  assert(onlyKnownWords('Elle est blanche.', kn) && onlyKnownWords('Elle a un chat.', kn) && !onlyKnownWords('As-tu faim ?', kn) && !onlyKnownWords('Elle a une pomme.', kn), 'sentences: only those whose every word is learnt');
  assert(PHRASE_CANDIDATES.length === new Set(PHRASE_CANDIDATES).size && MP.every((t) => PHRASE_CANDIDATES.includes(t)), 'sentences: the list holds the mini-sentences once each');
  for (const t of ['Il est blanc.', 'Elle est blanche.', 'Elle est rouge.', 'Il est rouge.', 'J’ai un chat.', 'As-tu une pomme ?', 'Nous avons une maison.', 'Avez-vous un cheval ?', 'La lune est blanche.']) assert(PHRASE_CANDIDATES.includes(t), `sentences: « ${t} » can be asked`);
  assert(!PHRASE_CANDIDATES.includes('Il est blanche.') && !PHRASE_CANDIDATES.includes('Elle est blanc.') && !PHRASE_CANDIDATES.some((t) => /une? (lune|soleil|neige)\b/.test(t)), 'sentences: built ones agree (il / elle, un / une, no « un soleil »)');
  const keysP = new Set([...LANGUAGES.fr.keyRows.join('')]);
  for (const t of PHRASE_CANDIDATES) {
    const p = parseSentence(t);
    assert(/^[A-ZÀ-Ý]/.test(t) && /[.?]$/.test(t) && [...p.word].every((c) => keysP.has(c) || isAuto(c)), `sentences: « ${t} » starts with a capital, ends with . or ?, can be typed`);
  }
  // Questions have a real question shape (the parent, 6 Dec): the verb first, « As-tu… ? », never « Tu as… ? ».
  const QS = PHRASE_CANDIDATES.filter((t) => t.endsWith('?'));
  assert(QS.length >= 10 && QS.every((t) => /^[A-ZÀ-Ý][a-zà-ÿ]*-(tu|vous|je) /.test(t)) && !PHRASE_CANDIDATES.some((t) => /^(Tu|Vous) .*\?$/.test(t)), `sentences: every question puts the verb first (${QS.slice(0, 4).join(' / ')})`);
  assert(parseSentence('Es-tu énervé ?').optE && phraseWords('Avez-vous un cheval ?').join() === 'avez,vous,un,cheval', 'sentences: « Es-tu énervé ? » keeps the optional e; « Avez-vous » counts avez and vous');
}
// American English (9 Dec): every English text uses US spelling and words (color, favorite, mom, Santa, mail carrier,
// sweater, soccer, period…), never the British ones. A rough scan of the English string literals of every module.
{
  const fs = await import('node:fs');
  const files = fs.readdirSync('.').filter((f) => f.endsWith('.js') && f !== 'vite.config.js');
  const STR = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
  const FRW = /\b(le|la|les|un|une|des|du|de|et|tu|ton|ta|tes|est|pour|avec|dans|au|aux|il|elle|sur|pas|ne|qui|que|mot|mots|ou|où|à|ce|cette|mon|ma|mes|son|sa|ses|nous|vous|bravo|voici|encore)\b/gi;
  const ENW = /\b(the|you|your|and|is|it|of|to|with|in|on|for|a|are|this|that|my|i|me|he|she|we|they|can|will|be|no|yes|what|how|go|come|back|here|there|now|more|next|time|his|her|its|has|have|all|from|at|by|an|up|out)\b/gi;
  const UK = /\b(colour\w*|favourite\w*|neighbour\w*|armour\w*|honour\w*|grey|centre|theatre|travell\w+|pyjamas?|aeroplane|moustache|programme|practis\w+|(recogn|real|organ|apolog|memor)is\w+|learnt|spelt|burnt|mum|mums|Father Christmas|postman|postmen|jumper\w*|football|full stop|well done|lovely|Hop!)\b/i;
  const bad = [];
  for (const f of files) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      if (/^\s*\/\//.test(line)) return;
      for (const m of line.matchAll(STR)) {
        const b = m[0].slice(1, -1).replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, ' ');
        if (!/\s/.test(b)) continue;
        const en = (b.match(ENW) ?? []).length, fr = (b.match(FRW) ?? []).length;
        if (en > fr && UK.test(b)) bad.push(`${f}:${i + 1}: ${b.slice(0, 80)}`);
      }
    });
  }
  assert(bad.length === 0, `English texts are American English (no colour, mum, Father Christmas, postman, jumper…)${bad.length ? ` — ${bad.slice(0, 5).join(' | ')}` : ''}`);
  const { LANGUAGES, WORDS } = await import('./language-engine.js');
  assert(LANGUAGES.en.flag === '🇺🇸' && WORDS.en.some((w) => w.word === 'color') && !WORDS.en.some((w) => w.word === 'colour'), 'English is American English: the US flag, “color” in the word list');
}
// The kitchen (J20): texts in both languages, three ingredients per recipe, each one a word in both languages.
{
  const { KX, RECIPES, ING } = await import('./kitchen.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(KX.fr) === keys(KX.en) && keys(KX.fr.titles) === keys(KX.en.titles), 'kitchen: the French and English texts have the same keys');
  assert(RECIPES.length === 6 && RECIPES.every((r) => r.ing.length === 3 && r.ing.every((i) => ING[i]?.fr && ING[i]?.en && ING[i].pic) && KX.fr.titles[r.id]), 'kitchen: six recipes of three known ingredients, each with a title');
  assert(Object.values(ING).every((i) => /^[a-zà-ÿ]+$/.test(i.fr) && /^[a-z]+$/.test(i.en)), 'kitchen: every ingredient is one word in small letters');
  assert(RECIPES.filter((r) => r.part === 1).length === 3 && RECIPES.filter((r) => r.part === 2).length === 3, 'kitchen: three recipes per session (9 words each)');
  const texts = Object.values(KX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('x', 'y', 'z'))] : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'kitchen: no question asked by intonation alone');
}
// The quest board (J21): texts in both languages, a story and a thank-you for each request, one-word items and treasures.
{
  const { QX, REQUESTS, ITEMS, GOODS, SPOTS, WHO } = await import('./quests.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(QX.fr) === keys(QX.en) && keys(QX.fr.story) === keys(QX.en.story) && keys(QX.fr.thanks) === keys(QX.en.thanks), 'quest board: the French and English texts have the same keys');
  assert(REQUESTS.every((r) => QX.fr.story[r.id] && QX.en.story[r.id] && (r.mystery || QX.fr.thanks[r.id]) && ITEMS[r.item] && SPOTS[r.spot] && WHO[r.who]), 'quest board: every request has its story, its thank-you, its item, its spot and its villager');
  assert(Object.values(ITEMS).every((i) => /^[a-zà-ÿ]+$/.test(i.fr) && /^[a-z]+$/.test(i.en) && i.pic) && GOODS.every((g) => /^[a-z]+$/.test(g.fr) && /^[a-z]+$/.test(g.en)), 'quest board: every item and treasure is one word in small letters');
  assert(REQUESTS.filter((r) => r.part === 1).length === 3 && REQUESTS.filter((r) => r.part === 2).length === 4 && REQUESTS.filter((r) => r.part === 2 && r.mystery).length === 1 && REQUESTS.filter((r) => r.part === 3).length >= 6, 'quest board: three requests in session 1 (6 words), three and the mystery one in session 2 (8 words), extras after');
  const texts = Object.values(QX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('x', 'y', 'z'))] : Array.isArray(v) ? v.map((f) => (typeof f === 'function' ? f('x', 'y') : f)) : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'quest board: no question asked by intonation alone');
}
// Letters and the postman (J22): texts in both languages, three letters and three answers, one-word letters and presents.
{
  const { MX, LETTERS, REPLIES, GIFTS, SANTA_WORD } = await import('./mail.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(MX.fr) === keys(MX.en) && keys(MX.fr.got) === keys(MX.en.got) && keys(MX.fr.replies) === keys(MX.en.replies) && keys(MX.fr.writeLead) === keys(MX.en.writeLead), 'letters: the French and English texts have the same keys');
  assert(LETTERS.length === 3 && LETTERS.every((l) => MX.fr.got[l.id] && MX.en.got[l.id] && MX.fr.writeLead[l.id] && MX.fr.who[l.to] && MX.en.who[l.to]), 'letters: three letters (6 words + the frozen one = 7 in session 1), each with its reaction and its reader');
  assert(REPLIES.length === 3 && REPLIES.every((r) => MX.fr.replies[r] && MX.en.replies[r]) && GIFTS.length === 4, 'letters: three answers, four chimneys (+ the letter to Father Christmas and his word = 9 in session 2)');
  assert([...LETTERS.map((l) => l.word), ...GIFTS, SANTA_WORD].every((w) => /^[a-zà-ÿ]+$/.test(w.fr) && /^[a-z]+$/.test(w.en)), 'letters: every letter, present and the letter to Father Christmas is one word in small letters');
  assert(MX.fr.replies['r-fer'].includes('BIP. MERCI. FLEUR. BIP.'), 'letters: Fer writes like a robot');
  const texts = Object.values(MX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('x', 'y', 'z'))] : Array.isArray(v) ? v : Object.values(v).map((f) => (typeof f === 'function' ? f('Caramel') : f))));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'letters: no question asked by intonation alone');
}
// The village Christmas tree (J23): texts in both languages, 7 words in session 1, 10 in session 2, one-word star and light.
{
  const { TX, BALL_WORDS, BALL_COLORS, GARLANDS, RUNGS, GIFTS, STAR_WORD, LIGHT_WORD, TREE } = await import('./tree.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(TX.fr) === keys(TX.en) && keys(TX.fr.gifts) === keys(TX.en.gifts), 'tree: the French and English texts have the same keys');
  assert(BALL_WORDS + GARLANDS >= 7 && TX.fr.balls.length === BALL_WORDS && BALL_COLORS.length === BALL_WORDS && TX.fr.gar.length === GARLANDS, 'tree: five words of baubles and two garlands (7 words in session 1), a line for each');
  assert(RUNGS + 2 + GIFTS.length >= 7 && TX.fr.rung.length === RUNGS && GIFTS.every((g) => TX.fr.gifts[g] && TX.en.gifts[g]), 'tree: five rungs, the star, the light and three presents (10 words in session 2)');
  assert([STAR_WORD, LIGHT_WORD].every((w) => /^[a-zà-ÿ]+$/.test(w.fr) && /^[a-z]+$/.test(w.en)) && LIGHT_WORD.fr === 'lumière', 'tree: the star and LUMIÈRE are one word in small letters');
  assert(Math.hypot(TREE.x, TREE.z) > 4.5 && Math.hypot(TREE.x, TREE.z) < 7, 'tree: on the village square, next to the fountain');
  const texts = Object.values(TX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Caramel', 2, true, true))] : Array.isArray(v) ? v : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'tree: no question asked by intonation alone');
}
// Prank day and the great rally (J24): texts in both languages, 9 cardboard Cocottes (session 1), 8 flags + the finish (session 2).
{
  const { FX, SPOTS, REAL, FAKES, GAGS, FLAGS, HOP, HOP_TO, BOX } = await import('./farces.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(FX.fr) === keys(FX.en) && keys(FX.fr.gags) === keys(FX.en.gags) && keys(FX.fr.places) === keys(FX.en.places), 'farces: the French and English texts have the same keys');
  assert(SPOTS.length === 10 && FAKES.length === 9 && !FAKES.includes(REAL) && FAKES.length >= 7, 'farces: ten Cocottes, nine of cardboard (9 words in session 1), one real');
  assert(GAGS.every((g) => FX.fr.gags[g] && FX.en.gags[g]), 'farces: a line for each trick of the cardboard Cocottes');
  assert(FLAGS.length === 8 && FLAGS.length + 1 >= 7 && FLAGS.every((f) => FX.fr.places[f.id] && FX.en.places[f.id]), 'farces: eight flags and the finish (9 words in session 2), a place name for each');
  const pts = [BOX, ...SPOTS, ...FLAGS, HOP_TO];
  const close = pts.flatMap((a, i) => pts.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < 2.3).map((b) => `${a.x},${a.z}~${b.x},${b.z}`));
  assert(!close.length && HOP >= 0 && HOP < FLAGS.length, 'farces: the box, the Cocottes and the flags are far enough apart to touch one at a time', close.join(' '));
  assert(pts.every((q) => Math.hypot(q.x, q.z) < 32), 'farces: everything is in the village (no long walk between two words)');
  const texts = Object.values(FX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('du sapin', 2, 8))] : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'farces: no question asked by intonation alone');
}
// The Fire World (J25): texts in both languages, 8 stops a session (≥ 7 words each), no question by intonation alone.
{
  const { LWX, STOPS1, STOPS2, GEYSERS1, GEYSERS2, STONES, STREAMS } = await import('./lavaworld.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(LWX.fr) === keys(LWX.en), 'fire world: the French and English texts have the same keys');
  assert(STOPS1.length >= 7 && STOPS1.filter((k) => k === 'geyser').length === GEYSERS1 && STOPS1.filter((k) => k === 'stone').length === STONES, 'fire world: session 1 = 3 geysers + 5 glowing stones (8 words)');
  assert(STOPS2.length >= 7 && STOPS2.filter((k) => k === 'geyser').length === GEYSERS2 && STOPS2.filter((k) => k === 'stream').length === STREAMS && ['gate', 'chest', 'portal'].every((k) => STOPS2.includes(k)), 'fire world: session 2 = 2 geysers, 3 lava streams, the gate, the chest, the portal home (8 words)');
  const texts = Object.values(LWX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Caramel', 2, 3, 5))] : []));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'fire world: no question asked by intonation alone');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 25);
  assert(hen?.world === 'lava' && /lunettes de soleil/.test(hen.hint.fr) && /sunglasses/.test(hen.hint.en), 'fire world: Cocotte hides in the Fire World, in sunglasses');
}
// The inhabitants of the Fire World (J26): texts in both languages, 7 trades in session 1, the bucket + 6 Flammèches +
// the portal in session 2 (≥ 7 words each), no question by intonation alone, Cocotte on the pile of gold.
{
  const { GWX, TRADES, FLAMES4 } = await import('./groins.js');
  const { STOPS3, STOPS4 } = await import('./lavaworld.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(GWX.fr) === keys(GWX.en) && keys(GWX.fr.items) === keys(GWX.en.items) && TRADES.every((t) => GWX.fr.items[t] && GWX.en.items[t] && GWX.fr.names[t] && GWX.en.names[t]), 'groins: the French and English texts have the same keys, one line per trade');
  assert(STOPS3.length === TRADES.length && TRADES.length >= 7 && STOPS3.every((k) => k === 'trade'), 'groins: session 1 = 7 trades (7 words)');
  const words4 = STOPS4.filter((k) => k !== 'lair').length;
  assert(words4 >= 7 && STOPS4.filter((k) => k === 'flame').length === FLAMES4 && FLAMES4 === 6 && STOPS4[0] === 'bucket' && STOPS4.includes('lair') && STOPS4.at(-1) === 'portal', 'groins: session 2 = the bucket, 6 Flammèches, the lair, the portal home (8 words)');
  const texts = Object.values(GWX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Caramel', 2, 6, true))] : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'groins: no question asked by intonation alone');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 26);
  assert(hen?.world === 'lava' && /pile de pièces d’or/.test(hen.hint.fr) && /pile of gold/.test(hen.hint.en), 'groins: Cocotte sits on a pile of gold at the market');
}
// The Lava Dragon (J27): texts in both languages, session 1 = 3 scales + 3 steps on tiptoe + the wake-up + the portal,
// session 2 = the bucket + 5 boss words (2 + 3) + the tooth + the portal (≥ 7 words each), Cocotte behind the dragon.
{
  const { LDX } = await import('./lavadragon.js');
  const { STOPS5, STOPS6, SCALES, TIPTOES, HITS2, HITS3 } = await import('./lavaworld.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(LDX.fr) === keys(LDX.en) && LDX.fr.scale.length === SCALES && LDX.en.scale.length === SCALES, 'lava dragon: the French and English texts have the same keys, one line per scale');
  assert(STOPS5.length >= 7 && STOPS5.filter((k) => k === 'scale').length === SCALES && SCALES === 3 && STOPS5.filter((k) => k === 'tiptoe').length === TIPTOES && STOPS5.includes('wake') && STOPS5.at(-1) === 'portal', 'lava dragon: session 1 = 3 scales, 3 steps on tiptoe, the wake-up, the portal home (8 words)');
  assert(STOPS6.length >= 7 && STOPS6[0] === 'bucket' && HITS2 + HITS3 === 5 && STOPS6.filter((k) => k === 'hit2' || k === 'hit3').length === 5 && STOPS6.includes('tooth') && STOPS6.at(-1) === 'portal', 'lava dragon: session 2 = the bucket, the boss in 5 words (2 + 3), the tooth, the portal home (8 words)');
  const texts = Object.values(LDX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Caramel', 2, 3, 3, true))] : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'lava dragon: no question asked by intonation alone');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 27);
  assert(hen?.world === 'lava' && /derrière le dragon endormi/.test(hen.hint.fr) && /behind the sleeping dragon/.test(hen.hint.en), 'lava dragon: Cocotte hides behind the sleeping dragon');
  const { NEWS } = await import('./news.js');
  const n = NEWS.find((x) => x.day === 27);
  assert(n?.riddle?.q.fr && n.riddle.a.fr && n.show === 'groin' && /Chut… il dort/.test(n.text.fr), 'lava dragon: Alaric’s card (text, riddle, Montre-moi → Lingot)');
}
// Alaric's word tournament (J28): texts in both languages, 6 rounds of 3 words (9 words per session), golden words,
// three cups, the arena west of the tavern, Cocotte in the stands with her flag, the card.
{
  const { TOX, ROUNDS, PER_ROUND, GOLD_AT, CUP_AFTER, CUPS, POINTS, ARENA, HEN_SEAT } = await import('./tourney.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(TOX.fr) === keys(TOX.en) && keys(TOX.fr.cupWon) === keys(TOX.en.cupWon) && TOX.fr.roundSay.length === ROUNDS && TOX.en.roundSay.length === ROUNDS, 'tournament: the French and English texts have the same keys, a line per round');
  assert(ROUNDS === 6 && (ROUNDS / 2) * PER_ROUND >= 7, 'tournament: three rounds of three words per session (9 words)');
  assert(GOLD_AT[2] && GOLD_AT[5] && GOLD_AT[2] <= PER_ROUND && GOLD_AT[5] <= PER_ROUND && POINTS.first === 10, 'tournament: a golden word in each session (rounds 2 and 5)');
  assert(CUP_AFTER[3] === 'bronze' && CUP_AFTER[5] === 'silver' && CUP_AFTER[6] === 'gold' && CUPS.length === 3, 'tournament: bronze after round 3, silver after 5, gold after 6');
  assert(Math.hypot(ARENA.x, ARENA.z) > 30 && ARENA.x < -20, 'tournament: the arena is west of the tavern, out of the village');
  const texts = Object.values(TOX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Léa', 2, 3))] : Array.isArray(v) ? v : Object.values(v)));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'tournament: no question asked by intonation alone');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 28);
  assert(hen?.flag && Math.hypot(hen.pos.x - HEN_SEAT.x, hen.pos.z - HEN_SEAT.z) < 0.01 && /dans les gradins/.test(hen.hint.fr) && /in the stands/.test(hen.hint.en), 'tournament: Cocotte sits in the stands with a little flag');
  const { NEWS } = await import('./news.js');
  const n = NEWS.find((x) => x.day === 28);
  assert(n?.riddle?.q.fr && /Élastique/.test(n.riddle.a.fr) && n.show === 'tgong' && /Grand tournoi des mots/.test(n.text.fr), 'tournament: Alaric’s card (text, riddle, Montre-moi → the gong)');
}
// The word duel (J29): texts in both languages, seven rounds (a word each), the crazy round, the zombie wave (at
// least 7 of the child's words), the duel screen in the arena, Cocotte on top of it, the two prizes, the card.
{
  const { DUX, ROUNDS, CRAZY, WAVE, DOG_EVERY, AVATARS, BOARD, HEN_AT, POINTS } = await import('./duel.js');
  const { ARENA, CLEAR_R } = await import('./tourney.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(DUX.fr) === keys(DUX.en), 'duel: the French and English texts have the same keys');
  assert(ROUNDS >= 7 && CRAZY > 1 && CRAZY < ROUNDS && POINTS.first === 10, 'duel: seven rounds (7 of the child’s words), a crazy round in the middle');
  const soloWords = Math.ceil(WAVE.solo / (1 + 1 / DOG_EVERY));
  assert(soloWords >= 7 && WAVE.two / 2 >= 7, `duel: the zombie wave asks at least 7 words of each child (${soloWords} alone with the dog)`);
  assert(AVATARS.length >= 4 && new Set(AVATARS.map((a) => a.e)).size === AVATARS.length, 'duel: animals to choose, all different');
  assert(Math.hypot(BOARD.x - ARENA.x, BOARD.z - ARENA.z) + 1.7 < CLEAR_R, 'duel: the duel screen stands in the tournament’s clearing');
  const texts = Object.values(DUX.fr).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Léa', 2, 'Caramel', 3))] : []));
  assert(!texts.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'duel: no question asked by intonation alone');
  const { COSTUMES } = await import('./characters.js');
  assert(COSTUMES.some((c) => c.id === 'dueler' && c.spec.hat?.type === 'crown') && COSTUMES.some((c) => c.id === 'courage' && c.spec.hat?.type === 'courage'), 'duel: the crown and the hat of courage are outfits to show off');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 29);
  assert(hen && Math.hypot(hen.pos.x - HEN_AT.x, hen.pos.z - HEN_AT.z) < 0.01 && hen.lift > 2.2 && /écran du duel/.test(hen.hint.fr) && /duel screen/.test(hen.hint.en), 'duel: Cocotte is perched on top of the duel screen');
  const { NEWS } = await import('./news.js');
  const n = NEWS.find((x) => x.day === 29);
  assert(n?.riddle?.q.fr && /Huit : A, L, P, H, A, B, E, T/.test(n.riddle.a.fr) && n.show === 'dboard' && /c’est l’heure du duel/.test(n.text.fr) && !/Tu es seul \?/.test(n.text.fr), 'duel: Alaric’s card (text, riddle, Montre-moi → the duel screen)');
}
// The report card and the medals (J30): texts in both languages, seven medals then five with a goal (at least 7
// words per session), the podium in the tournament's arena, Cocotte on the podium with a chocolate medal, the card.
{
  const { MDX, MEDALS1, MEDALS2, CHOCO_AT, PODIUM, HEN_AT, longMin } = await import('./medals.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(MDX.fr) === keys(MDX.en) && keys(MDX.fr.names) === keys(MDX.en.names) && keys(MDX.fr.goals) === keys(MDX.en.goals) && keys(MDX.fr.why) === keys(MDX.en.why) && keys(MDX.fr.stats) === keys(MDX.en.stats), 'medals: the French and English texts have the same keys');
  assert(MEDALS1.length >= 7 && MEDALS1[CHOCO_AT].choco && MEDALS1.every((m) => MDX.fr.names[m.id] && MDX.fr.why[m.id]), 'medals: seven funny medals in session 1 (a word each), the chocolate one');
  const m2 = MEDALS2.flatMap((m) => [m, ...(m.alt ? [m.alt] : [])]);
  assert(MEDALS2.length === 5 && m2.every((m) => MDX.fr.names[m.id] && MDX.fr.goals[m.id] && m.goal > 0), 'medals: five medals to win in session 2, each with its goal');
  assert(MEDALS2.length + MEDALS2.find((m) => m.ev === 'long').goal >= 7, 'medals: at least 7 words in session 2 (a word per medal, the long words)');
  assert(longMin(5) === 4 && longMin(7) === 6, 'medals: a long word has 6 letters or more (4 at 5)');
  const { ARENA } = await import('./tourney.js');
  assert(Math.hypot(PODIUM.x - ARENA.x, PODIUM.z - ARENA.z) < 6, 'medals: the podium is in the tournament’s arena');
  const flat = (o) => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('Léa', 2, 3))] : Array.isArray(v) ? v : flat(v)));
  assert(!flat(MDX.fr).some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'medals: no question asked by intonation alone');
  assert(!flat(MDX.en).some((t) => /colour|favourite|\bmum\b|well done|jumper|postman/i.test(t)), 'medals: American English');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 30);
  assert(hen?.choco && Math.hypot(hen.pos.x - HEN_AT.x, hen.pos.z - HEN_AT.z) < 0.01 && /podium des médailles/.test(hen.hint.fr) && /chocolat/.test(hen.hint.fr) && /medal podium/.test(hen.hint.en), 'medals: Cocotte is on the podium with a chocolate medal');
  const { NEWS } = await import('./news.js');
  const n = NEWS.find((x) => x.day === 30);
  assert(n?.riddle?.q.fr && /Jolie ceinture/.test(n.riddle.a.fr) && n.show === 'podium' && /Voici ton bulletin/.test(n.text.fr) && /ils seront fiers de toi/.test(n.text.fr), 'medals: Alaric’s card (text, riddle, Montre-moi → the podium)');
}
// The temple of riddles (J31): texts in both languages, at least 7 words per session, the anagrams are mixed up, the
// crossword's words really cross, the temple at the edge of the marsh, the stone Cocotte on the statue, the card.
{
  const { TPX, ANA_N, LOCKS_MIN, WORDS2_MIN, TEMPLE, FRONT, HEN_AT, scramble, buildCross, cellsOf } = await import('./temple.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(TPX.fr) === keys(TPX.en) && TPX.fr.laughs.length === TPX.en.laughs.length, 'temple: the French and English texts have the same keys');
  assert(3 + ANA_N >= 7, 'temple: at least 7 words in session 1 (three levers, the anagrams)');
  for (const n of [2, 3, 4]) assert(n + 1 + Math.max(LOCKS_MIN, WORDS2_MIN - n - 1) >= 7, `temple: at least 7 words in session 2 (a crossword of ${n} words, the magic word, the locks)`);
  for (const w of ['chat', 'tomate', 'école', 'papa']) { const m = scramble(w); assert(m.join('') !== w && [...m].sort().join('') === [...w].sort().join(''), `temple: the letters of « ${w} » are mixed up (${m.join('')})`); }
  const { WORDS } = await import('./language-engine.js');
  const pool = WORDS.fr.filter((w) => w.level === 'medium' || w.level === 'challenge').map((w) => w.word).filter((w) => !/[\s’'-]/.test(w));
  const cw = buildCross('tomate', pool, 3);
  const grid = new Map();
  let ok = cw.words.length >= 3;
  for (const w of cw.words) for (const c of cellsOf(w)) { const k = `${c.x},${c.y}`; if (grid.has(k) && grid.get(k) !== c.ch) ok = false; grid.set(k, c.ch); if (c.x < 0 || c.y < 0 || c.x >= cw.cols || c.y >= cw.rows) ok = false; }
  assert(ok && cw.words.slice(1).every((w) => cellsOf(w).some((c) => c.y === cw.words[0].y)), `temple: the crossword's words cross on the same letters (${cw.words.map((w) => w.word).join(', ')})`);
  assert(TEMPLE.x > 30 && TEMPLE.x < 44 && FRONT.x < 44.3, 'temple: at the edge of the marsh, before its mist');
  const flat = (o) => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v(1, 3, true))] : Array.isArray(v) ? v : flat(v)));
  assert(!flat(TPX.fr).some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'temple: no question asked by intonation alone');
  assert(!flat(TPX.en).some((t) => /colour|favourite|\bmum\b|well done|jumper|postman/i.test(t)), 'temple: American English');
  const { COCOTTE } = await import('./cocotte.js');
  const hen = COCOTTE.find((c) => c.day === 31);
  assert(hen?.stone && hen.temple && Math.hypot(hen.pos.x - HEN_AT.x, hen.pos.z - HEN_AT.z) < 0.01 && /Cocotte en pierre/.test(hen.hint.fr) && /clin d’œil/.test(hen.hint.fr) && /stone Cocotte/.test(hen.hint.en), 'temple: a stone Cocotte on the statue, who winks');
  const { NEWS } = await import('./news.js');
  const n = NEWS.find((x) => x.day === 31);
  assert(n?.riddle?.q.fr && /Une éponge/.test(n.riddle.a.fr) && n.show === 'temple' && /Un temple ancien est sorti du marais/.test(n.text.fr), 'temple: Alaric’s card (text, riddle, Montre-moi → the pond)');
  const { COSTUMES } = await import('./characters.js');
  assert(COSTUMES.some((c) => c.id === 'templeking' && c.spec.hat?.type === 'templecrown'), 'temple: the temple crown is a costume');
}
// Cats and wolves (J18): texts in both languages, names to spell, no question by intonation alone.
{
  const { PALX, NAMES, PALS } = await import('./cats.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(PALX.fr) === keys(PALX.en), 'cats: the French and English texts have the same keys');
  for (const kind of ['cat', 'wolf']) for (const l of ['fr', 'en']) {
    const n = NAMES[kind][l];
    assert(n.length >= 6 && new Set(n).size === n.length && n.every((w) => /^[a-zà-ÿ]+$/.test(w)), `cats: ${kind} names (${l}) are six different words in small letters`);
  }
  assert(PALS.filter((d) => d.kind === 'cat').length === 3 && PALS.filter((d) => d.kind === 'wolf').length === 3, 'cats: three cats and three wolves');
  const texts = (o) => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('miel', true))] : Object.values(v).map((x) => (typeof x === 'function' ? x('miel') : x))));
  const fr = texts(PALX.fr);
  assert(fr.length > 60 && !fr.some((t) => /(^|[.!] )(Tu|Vous|Il|Elle) [^.!?]*\?/.test(t)), 'cats: no question asked by intonation alone');
}
// The vegetable garden (J19): texts in both languages, no question by intonation alone, the layout.
{
  const { GX, PLOTS, vegName, PUMPKIN, G_SEEDS, ANTHILL } = await import('./garden.js');
  const keys = (o) => Object.keys(o).sort().join();
  assert(keys(GX.fr) === keys(GX.en), 'garden: the French and English texts have the same keys');
  const texts = (o) => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v('une carotte', 2, true, 1))] : []));
  const fr = texts(GX.fr);
  assert(fr.length > 70 && !fr.some((t) => /(^|[.!…] )(Tu|Vous|Il|Elle|C’est|Ça) [^.!?]*\?/.test(t)), 'garden: no question asked by intonation alone');
  assert(PLOTS.length === 6 && ['carrot', 'potato', 'pumpkin'].every((v) => PLOTS.filter((p) => p.veg === v).length === 2), 'garden: six squares, two of each vegetable');
  assert(['carrot', 'potato', 'pumpkin'].every((v) => /^une /.test(vegName(v, 'fr').a) && /géante$/.test(vegName(v, 'fr').giant)), 'garden: the vegetables are feminine (« une carotte géante »)');
  assert(G_SEEDS.filter(Boolean).every(([x, z]) => Math.hypot(x - PUMPKIN.x, z - PUMPKIN.z) > PUMPKIN.r + 1 && Math.hypot(x - ANTHILL.x, z - ANTHILL.z) > ANTHILL.r + 1), 'garden: the seeds on the ground are away from the pumpkin and the anthill');
}
for (const w of WORDS.en.filter(x => x.level === 'easy').map(x => x.word)) {
  assert(/^[^aeiou][aeiou][^aeiouwy]$/.test(w) || w === 'yes', `en/easy "${w}": consonant-vowel-consonant`);
}
for (const w of WORDS.en.filter(x => x.level === 'medium').map(x => x.word)) {
  assert(/[aeiou][^aeiou]e$/.test(w), `en/medium "${w}": magic e`);
}

// 10d. Age lists: 5 ans = single letters, consonant+vowel syllables, short simple words
for (const w of WORDS.fr.filter((x) => x.level === 'letters')) {
  assert(w.word.length === 1 && w.say, `fr/letters "${w.word}": one letter with a spoken prompt`);
}
for (const w of WORDS.fr.filter((x) => x.level === 'syllables')) {
  assert(/^[bcdfjklmnprstvz][aeiouy]$/.test(w.word) && w.say, `fr/syllables "${w.word}": consonant + vowel with a prompt`);
}
for (const w of WORDS.fr.filter((x) => x.level === 'gs').map((x) => x.word)) {
  assert(!w.endsWith('e') && !/[stdxpgz]$/.test(w) && !FR_COMPLEX.test(w), `fr/gs "${w}": short, every letter heard`);
  assert(!/[éèêàùçâîôû]/.test(w), `fr/gs "${w}": no accent for 5-year-olds`);
}
for (const l of ['fr', 'en']) {
  for (const lvl of AGE_LADDER[l]) assert(LEVELS[l].some((x) => x.id === lvl), `${l}: ladder level ${lvl} is described`);
  for (const a of AGES) {
    const i = AGE_START[l][a];
    assert(i >= 0 && i + 2 < AGE_LADDER[l].length + 1, `${l}: age ${a} starts on the ladder`);
  }
}
assert(AGE_START.fr[5] < AGE_START.fr[6] && AGE_START.fr[6] < AGE_START.fr[7] && AGE_START.fr[7] < AGE_START.fr[8], 'fr: older children start higher');

// 10e. Homophones: the sentence with a blank, once filled with the word, is the spoken sentence
for (const w of WORDS.fr.filter((x) => x.level === 'homophones')) {
  assert(w.blank?.includes('___') && w.say, `fr/homophones "${w.word}": a sentence with a blank`);
  assert(w.blank.replace('___', w.word).toLowerCase() === w.say.toLowerCase(), `fr/homophones "${w.word}": the blank is filled by the word`, w.blank);
}

// 10f. Spaced repetition (Anki-style)
{
  const MIN = 60000, DAY = 86400000, t0 = Date.UTC(2026, 0, 1);
  const noFuzz = () => 0.5;
  let c = { word: 'lapin' };
  grade(c, 'good', t0, noFuzz);
  assert(c.state === 'learning' && c.due === t0 + 10 * MIN, 'srs: a new word right first time comes back 10 min later');
  grade(c, 'good', t0 + 11 * MIN, noFuzz);
  assert(c.state === 'review' && c.interval === 1, 'srs: right again → learned, back tomorrow', JSON.stringify(c));
  grade(c, 'good', t0 + 11 * MIN + DAY, noFuzz);
  assert(c.interval === 3, 'srs: review good → interval × ease (1 → 3 days)', String(c.interval));
  const before = c.interval;
  grade(c, 'good', t0 + 11 * MIN + 4 * DAY, noFuzz);
  assert(c.interval > before * 2, 'srs: intervals keep growing', String(c.interval));
  const iv = c.interval;
  grade(c, 'again', t0 + 30 * DAY, noFuzz);
  assert(c.state === 'relearning' && c.lapses === 1 && Math.abs(c.ease - 2.3) < 1e-9 && c.due === t0 + 30 * DAY + 10 * MIN, 'srs: a lapse → relearning in 10 min, ease − 0.2');
  assert(c.interval === Math.max(1, Math.round(iv * SRS.lapseFactor)), 'srs: a lapse halves the interval');
  grade(c, 'good', t0 + 30 * DAY + 12 * MIN, noFuzz);
  assert(c.state === 'review' && c.due > t0 + 31 * DAY - MIN, 'srs: relearned → back to review');
  const e = grade({ word: 'chat' }, 'easy', t0, noFuzz);
  assert(e.state === 'review' && e.interval === SRS.easyDays, 'srs: easy first time → 4 days');
  const h = grade({ word: 'vache' }, 'hard', t0, noFuzz);
  assert(h.state === 'learning' && h.due === t0 + 10 * MIN, 'srs: right after a miss → stays in learning');
  for (let k = 0; k < 10; k++) grade(c, 'again', t0 + (40 + k) * DAY, noFuzz);
  assert(c.ease >= SRS.minEase, 'srs: ease never drops below 1.3');
  const old = ensureCard({ word: 'loup', box: 3, correct: 3, wrong: 0, due: t0 });
  assert(old.state === 'review' && old.interval === 7, 'srs: old box stats become review cards');
  assert(gradeFromAttempt({ ok: false }) === 'again' && gradeFromAttempt({ ok: true, firstTry: false }) === 'hard' && gradeFromAttempt({ ok: true, firstTry: true, ms: 2000, length: 4 }) === 'easy' && gradeFromAttempt({ ok: true, firstTry: true, ms: 60000, length: 4 }) === 'good', 'srs: grades from what the child did');
  // Choosing: learning due → review due → new (daily limit) → practice.
  const words = ['a1', 'b2', 'c3', 'd4', 'n5'].map((w) => ({ word: w }));
  const stats = {
    a1: { word: 'a1', state: 'review', interval: 3, ease: 2.5, due: t0 - DAY, lapses: 0, reps: 2 },
    b2: { word: 'b2', state: 'learning', step: 0, interval: 0, ease: 2.5, due: t0 - MIN, lapses: 0, reps: 1 },
    c3: { word: 'c3', state: 'review', interval: 10, ease: 2.0, due: t0 + 5 * DAY, lapses: 1, reps: 4 },
    d4: { word: 'd4', state: 'review', interval: 1, ease: 2.6, due: t0 + DAY, lapses: 0, reps: 1 },
  };
  const key = (w) => w.word;
  assert(chooseWord(words, stats, key, { now: t0 }).w.word === 'b2', 'srs: a learning card due comes first');
  assert(chooseWord(words, stats, key, { now: t0, avoid: 'b2' }).w.word === 'a1', 'srs: then a review card due');
  assert(chooseWord(words, stats, key, { now: t0, avoid: 'b2', newToday: 0 }).why !== 'new', 'srs: due reviews before new words');
  delete stats.a1; delete stats.b2;
  assert(chooseWord(words, stats, key, { now: t0, newToday: 0, rnd: () => 0 }).why === 'new', 'srs: new words when nothing is due');
  const pr = chooseWord(words, stats, key, { now: t0, newToday: SRS.newPerDay, rnd: () => 0 });
  assert(pr.why === 'practice' && pr.w.word === 'c3', 'srs: daily new limit reached → practise the hardest known word', JSON.stringify(pr));
}

// 10c. Every word has a real example sentence that uses it
for (const l of ['en', 'fr']) {
  for (const w of WORDS[l]) {
    const sentence = buildSentence(w.word, l);
    assert(sentence.toLowerCase().includes(w.word.slice(0, -1).toLowerCase()), `${l} "${w.word}" has an example sentence using it`);
  }
}

// 11. Level word counts
for (const lang of ['en', 'fr']) {
  for (const level of LEVELS[lang]) {
    const count = WORDS[lang].filter(w => w.level === level.id).length;
    assert(count >= 10, `${lang}/${level.id}: has at least 10 words (${count})`);
  }
}

// 12. Keyboard key completeness for French
const frKeySet = new Set(LANGUAGES.fr.keyRows.join(''));
const frAccents = ['é','à','è','ù','ç','â','ê','î','ô','û'];
for (const accent of frAccents) {
  assert(frKeySet.has(accent), `fr: accent "${accent}" is on keyboard`);
}

// 13. Score guess correctness (Wordle-style)
function scoreGuess(guess, target) {
  const result = [...guess].map(letter => ({ letter, state: 'absent' }));
  const unmatched = {};
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) result[i].state = 'correct';
    else unmatched[target[i]] = (unmatched[target[i]] ?? 0) + 1;
  }
  result.forEach(item => {
    if (item.state !== 'correct' && unmatched[item.letter] > 0) {
      item.state = 'present';
      unmatched[item.letter] -= 1;
    }
  });
  return result;
}
let sg = scoreGuess('castle', 'castle');
assert(sg.every(r => r.state === 'correct'), 'scoreGuess: exact match all correct');
sg = scoreGuess('abcdef', 'ghijkl');
assert(sg.every(r => r.state === 'absent'), 'scoreGuess: no match all absent');
sg = scoreGuess('aab', 'aba');
assert(sg[0].state === 'correct' && sg[1].state === 'present' && sg[2].state === 'present', 'scoreGuess: partial match');

// --- Summary ---
console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
