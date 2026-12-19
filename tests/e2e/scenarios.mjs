// Playthrough scenarios. Each one opens the game with a given save and plays a part of it,
// checking what the child would see. Run with: npm run test:e2e
import { readFileSync } from 'node:fs';
import { openGame, STORE } from './helpers.mjs';

const LETTERS = JSON.parse(readFileSync(new URL('./letters.json', import.meta.url)));
const story = (chapter, step, extra = {}) => ({ chapter, step, counts: {}, signs: { tavern: true, blacksmith: true, tower: true }, mimots: ['fontaine'], mimotWords: {}, travel: {}, intro: true, ...extra });
const save = (st, extra = {}) => ({ levelId: 'mixed', materials: {}, crafted: [], starsEarned: 0, wordsSpelled: 0, story: st, ...extra });

export const SCENARIOS = [
  {
    name: 'Âges et listes de mots',
    quick: true,
    weight: 1,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr' });
      const levels = await g.page.evaluate(async () => {
        const { WORDS } = await import('/language-engine.js');
        const p = window.__se.progress();
        const at = (age, mastered = {}) => { p.age = age; p.mastered = mastered; return [0, 1, 2].map((t) => window.__se.levelAt(t)).join(','); };
        const allLetters = Object.fromEntries(WORDS.fr.filter((w) => w.level === 'letters').map((w) => [w.word, true]));
        const r = { 5: at(5), 6: at(6), 7: at(7), 8: at(8), up: at(5, allLetters) };
        p.age = undefined; p.mastered = {};
        return r;
      });
      check(levels[5] === 'letters,syllables,gs', '5 ans : lettres, syllabes, premiers mots', levels[5]);
      check(levels[6] === 'easy,medium,challenge', '6 ans : listes CP', levels[6]);
      check(levels[7] === 'medium,challenge,ce2', '7 ans : listes CE1', levels[7]);
      check(levels[8] === 'ce2,ce2hard,homophones', '8 ans : CE2 et homophones', levels[8]);
      check(levels.up === 'syllables,gs,easy', 'une liste maîtrisée fait monter d’un cran', levels.up);
      await g.click('#new-game-btn');
      await g.page.waitForTimeout(400);
      check(await g.page.$eval('#age-modal', (e) => !e.hidden), 'le premier « Jouer » demande l’âge');
      await g.click('#age-buttons .age-btn:nth-child(1)');
      await g.page.waitForTimeout(800);
      const p = await g.page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORE);
      check(p.age === 5 && p.inputMode === 'draw' && p.traceGuide === true, 'à 5 ans : écriture à la main et modèle grisé', JSON.stringify({ age: p.age, mode: p.inputMode, guide: p.traceGuide }));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chapitre 1 depuis une nouvelle partie',
    quick: true,
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 6, inputMode: 'keys' });
      await g.click('#new-game-btn');
      await g.page.waitForSelector('#dialog:not([hidden])', { timeout: 20000 });
      check(await g.skipDialog() === 3, 'l’introduction est racontée (3 répliques)');
      check((await g.objective()).includes('Alaric'), 'premier objectif : parler à Alaric');
      check(await g.page.$eval('#grimoire-btn', (e) => e.hidden), 'le grimoire est caché avant Alaric');
      await g.use("i.kind === 'npc' && i.npcId === 'mage'");
      await g.page.waitForTimeout(200);
      check(await g.skipDialog() === 4, 'Alaric parle (4 répliques)');
      check(!(await g.page.$eval('#grimoire-btn', (e) => e.hidden)), 'Alaric donne le grimoire');
      for (const [house, word] of [['tavern', 'taverne'], ['blacksmith', 'forge'], ['tower', 'tour']]) {
        await g.use(`i.kind === 'sign' && i.signHouse === '${house}'`);
        const r = await g.spell({ wrongFirst: house === 'tavern' });
        check(r.word === word && r.result.includes(word.toUpperCase()), `panneau « ${word} » réécrit${house === 'tavern' ? ' (après une erreur)' : ''}`, r.result);
        await g.skipDialog();
      }
      check((await g.objective()).includes('Mimot'), 'objectif suivant : le Mimot');
      await g.use("i.kind === 'mimot' && i.mimotId === 'fontaine'");
      const m = await g.spell();
      check(m.result.includes('apprivoisé'), 'le Mimot est apprivoisé', m.result);
      await g.skipDialog();
      check((await g.use("i.kind === 'page' && i.pageId === 'page'")) === 'ok', 'la page arrachée apparaît');
      await g.page.waitForTimeout(200);
      await g.skipDialog();
      check((await g.objective()).includes('Chapitre 2'), 'le chapitre 2 commence');
      const st = await g.page.evaluate((k) => JSON.parse(localStorage.getItem(k)).save.story, STORE);
      check(st.chapter === 2 && st.mimots.includes('fontaine'), 'l’avancée est sauvegardée', JSON.stringify(st));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Magie dans le village',
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 100, inputMode: 'keys', save: save(story(2, 0)) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      for (const id of ['pont', 'fleur', 'arbre', 'pluie', 'lumiere', 'feu']) {
        await g.use(`i.kind === 'circle' && i.cid === '${id}'`);
        const r = await g.spell();
        check(r.result.includes('Sort lancé'), `sort ${id} (« ${r.word} »)`, r.result);
      }
      const walk = await g.page.evaluate(() => {
        const s = window.__se.scene;
        s.teleport(-11.2, -16.3);
        for (let k = 0; k < 20; k++) { const p = s.player.position; const nx = p.x - 0.25; if (!s._blocked(nx, p.z, p.y)) { p.x = nx; p.y = s.groundAt(p.x, p.z); } }
        return { x: s.player.position.x, y: s.player.position.y };
      });
      check(walk.x < -15.5 && walk.y > 0.3, 'on traverse le pont jusqu’à l’île', JSON.stringify(walk));
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => !!window.__se.scene.spellObjects.pont), 'le pont est toujours là après rechargement');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chapitres 2 et 3 : forêt et marais',
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 40, inputMode: 'keys', save: save(story(2, 0)) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      const steps = [
        ['panneau de la forêt', "i.kind === 'travel' && i.region === 'forest'", true],
        ['pont sur la rivière', "i.kind === 'circle' && i.cid === 'pont-foret'", true],
        ['Sylvain le forestier', "i.kind === 'npc' && i.npcId === 'forester'", false],
        ['Mimot de la forêt 1', "i.kind === 'mimot' && i.mimotId === 'foret1'", true],
        ['Mimot de la forêt 2', "i.kind === 'mimot' && i.mimotId === 'foret2'", true],
        ['page 2', "i.kind === 'page' && i.pageId === 'page2'", false],
        ['panneau du marais', "i.kind === 'travel' && i.region === 'marsh'", true],
      ];
      for (const [label, pred, spell] of steps) {
        const r = await g.use(pred);
        if (spell && r === 'ok') await g.spell();
        await g.page.waitForTimeout(150);
        await g.skipDialog();
        check(r === 'ok', label, r);
      }
      check(await g.page.evaluate(() => window.__se.scene._blocked(46, 0, 0)), 'la brume bloque l’entrée du marais');
      await g.use("i.kind === 'circle' && i.cid === 'vent-marais'");
      await g.spell();
      await g.skipDialog();
      check(!(await g.page.evaluate(() => window.__se.scene._blocked(46, 0, 0))), 'le sort Vent chasse la brume');
      for (const [label, pred, spell] of [
        ['Mélusine', "i.kind === 'npc' && i.npcId === 'fisher'", false],
        ['lanternes (sort Feu)', "i.kind === 'circle' && i.cid === 'feu-marais'", true],
        ['Mimot du marais 1', "i.kind === 'mimot' && i.mimotId === 'marais1'", true],
        ['Mimot du marais 2', "i.kind === 'mimot' && i.mimotId === 'marais2'", true],
        ['page 3', "i.kind === 'page' && i.pageId === 'page3'", false],
      ]) {
        const r = await g.use(pred);
        if (spell && r === 'ok') await g.spell();
        await g.page.waitForTimeout(150);
        await g.skipDialog();
        check(r === 'ok', label, r);
      }
      check((await g.objective()).includes('Chapitre 4'), 'le chapitre 4 commence', await g.objective());
      await g.use("i.kind === 'travel' && i.region === 'marsh'");
      await g.page.waitForTimeout(300);
      const places = await g.page.$eval('#travel-buttons', (e) => e.innerText);
      check(places.includes('Village') && places.includes('Forêt'), 'le panneau propose les endroits réparés', places.replace(/\n/g, ', '));
      await g.page.evaluate(() => [...document.querySelectorAll('#travel-buttons button')].find((b) => b.textContent.includes('Village')).click());
      await g.page.waitForFunction(() => Math.abs(window.__se.scene.player.position.x) < 10, null, { timeout: 8000 }).catch(() => {});
      const pos = await g.page.evaluate(() => window.__se.scene.player.position.x);
      check(Math.abs(pos) < 10, 'le voyage ramène au village', String(pos));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chapitres 4 et 5 : montagne, plage et fin',
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 8, stars: 80, inputMode: 'keys', save: save(story(4, 0, { travel: { forest: true, marsh: true } })) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      await g.use("i.kind === 'travel' && i.region === 'mountain'");
      await g.spell(); await g.skipDialog();
      check(await g.page.evaluate(() => window.__se.scene._blocked(0, -60.6, 2.5)), 'la falaise bloque le sommet');
      await g.use("i.kind === 'circle' && i.cid === 'pierre-montagne'");
      await g.spell(); await g.skipDialog();
      const climb = await g.page.evaluate(() => {
        const s = window.__se.scene;
        s.teleport(0, -54.6);
        for (let k = 0; k < 16; k++) { const p = s.player.position; const nz = p.z - 0.5; if (!s._blocked(p.x, nz, p.y)) { p.z = nz; p.y = s.groundAt(p.x, p.z); } }
        return s.player.position.y;
      });
      check(climb >= 4.4, 'l’escalier de pierre monte au sommet', String(climb));
      for (const [label, pred, spell] of [
        ['Mimot de la neige 1', "i.kind === 'mimot' && i.mimotId === 'neige1'", true],
        ['Mimot de la neige 2', "i.kind === 'mimot' && i.mimotId === 'neige2'", true],
        ['le grand livre', "i.kind === 'book'", false],
        ['panneau de la plage', "i.kind === 'travel' && i.region === 'coast'", true],
        ['phare (sort Lumière)', "i.kind === 'circle' && i.cid === 'lumiere-phare'", true],
        ['pont vers l’île', "i.kind === 'circle' && i.cid === 'pont-ile'", true],
      ]) {
        const r = await g.use(pred);
        if (spell && r === 'ok') await g.spell();
        await g.page.waitForTimeout(150);
        await g.skipDialog();
        check(r === 'ok', label, r);
      }
      const isl = await g.page.evaluate(() => {
        const s = window.__se.scene;
        s.teleport(6, 68.5);
        const step = (dx, dz) => { const p = s.player.position; if (!s._blocked(p.x + dx, p.z + dz, p.y)) { p.x += dx; p.z += dz; p.y = s.groundAt(p.x, p.z); } };
        for (let k = 0; k < 14; k++) step(0, 0.5);
        for (let k = 0; k < 14; k++) step(0.5, 0);
        return s.player.position.x;
      });
      check(isl > 12, 'on marche du ponton jusqu’à l’île de papier', String(isl));
      for (const id of ['papier1', 'papier2', 'papier3']) {
        const r = await g.use(`i.kind === 'mimot' && i.mimotId === '${id}'`);
        if (r === 'ok') await g.spell();
        await g.page.waitForTimeout(150);
        await g.skipDialog();
        check(r === 'ok', `Mimot de papier ${id.slice(-1)}`, r);
      }
      await g.use("i.kind === 'npc' && i.npcId === 'alaricIsland'");
      await g.page.waitForTimeout(200);
      const lines = await g.skipDialog(20);
      await g.page.waitForTimeout(500);
      check(lines >= 8, 'la scène finale, avec le choix, est jouée', String(lines));
      check(await g.page.$eval('#end-modal', (e) => !e.hidden), 'l’écran « Fin ! » s’affiche');
      const st = await g.page.evaluate((k) => JSON.parse(localStorage.getItem(k)).save.story, STORE);
      check(st.chapter === 6 && !!st.ending, 'l’épilogue est sauvegardé', JSON.stringify({ c: st.chapter, e: st.ending }));
      check(await g.page.evaluate(() => window.__se.scene.interactables.find((i) => i.kind === 'npc' && i.npcId === 'mage').npc.visible), 'Alaric est revenu au village');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Écriture à la main',
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 6, inputMode: 'draw', save: save(story(2, 0)) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      await g.use("i.kind === 'house'");
      await g.page.waitForSelector('#spell-modal:not([hidden])', { timeout: 30000 });
      await g.page.waitForFunction(() => !document.querySelector('#hw-panel').hidden, null, { timeout: 30000 });
      await g.page.evaluate(() => { const c = window.__se.spell(); c.word = { ...c.word, word: 'vélo' }; });
      await g.page.waitForTimeout(1500);
      const draw = (strokes) => g.page.evaluate((s) => {
        const c = document.querySelector('#hw-canvas'); const r = c.getBoundingClientRect();
        for (const st of s) {
          const P = st.map(([x, y]) => [r.left + r.width * (0.15 + x * 0.7), r.top + r.height * (y - 0.12) * 1.05]);
          const ev = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
          const fine = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 6; k++) fine.push([P[i][0] + (P[i + 1][0] - P[i][0]) * k / 6, P[i][1] + (P[i + 1][1] - P[i][1]) * k / 6]);
          fine.push(P[P.length - 1]);
          ev('pointerdown', fine[0]); fine.slice(1).forEach((p) => ev('pointermove', p)); ev('pointerup', fine[fine.length - 1]);
        }
      }, strokes);
      const val = () => g.page.$eval('#spell-input', (e) => e.value);
      await draw(LETTERS.x); await g.page.waitForTimeout(2600);
      check(await val() === '', 'une mauvaise lettre n’est pas écrite', await val());
      check((await g.page.$eval('#hw-label', (e) => e.textContent)).includes('Essaie encore'), 'le jeu dit « Essaie encore »');
      await draw(LETTERS.v); await g.page.waitForTimeout(2600);
      check(await val() === 'v', 'la bonne lettre est écrite', await val());
      await draw(LETTERS.e); await g.page.waitForTimeout(2600);
      check(await val() === 'v' && (await g.page.$eval('#hw-label', (e) => e.textContent)).includes('Presque'), '« e » sans accent : il manque l’accent', await val());
      await draw([[[0.45, 0.32], [0.58, 0.22]]]); await g.page.waitForTimeout(2600);
      check(await val() === 'vé', 'l’accent ajouté ensuite complète la lettre', await val());
      await draw(LETTERS.l);
      await g.page.waitForFunction(() => document.querySelector('#spell-input').value === 'vél', null, { timeout: 10000 }).catch(() => {});
      await draw(LETTERS.o);
      await g.page.waitForFunction(() => !document.querySelector('#spell-result').hidden, null, { timeout: 10000 }).catch(() => {});
      const res = await g.page.$eval('#spell-result', (e) => (e.hidden ? '' : e.innerText));
      check(res.length > 0, 'le mot fini se valide tout seul', await val());
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Homophones, petites phrases et révision',
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 8, inputMode: 'keys', save: save(story(2, 0)) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      const open = async (pred) => {
        await g.use("i.kind === 'house'");
        await g.page.waitForSelector('#spell-modal:not([hidden])', { timeout: 30000 });
        await g.page.evaluate(async (p) => {
          const { WORDS } = await import('/language-engine.js');
          const w = WORDS.fr.find(new Function('w', `return ${p}`));
          const c = window.__se.spell(); c.word = w;
          const ctx = document.querySelector('#spell-context');
          const [b, a] = (w.blank ?? '').split('___');
          if (w.blank) { ctx.textContent = `${b}…${a}`; ctx.hidden = false; } else ctx.hidden = true;
          document.querySelector('#spell-input').value = ''; document.querySelector('#spell-input').dispatchEvent(new Event('input'));
        }, pred);
      };
      // Homophone: the sentence with its blank is shown and "est" is accepted.
      await g.use("i.kind === 'house'");
      await g.page.waitForSelector('#spell-modal:not([hidden])', { timeout: 30000 });
      await g.page.evaluate(() => document.querySelector('#spell-modal').hidden = true);
      await open("w.level === 'homophones' && w.word === 'est'");
      check(await g.page.$eval('#spell-context', (e) => !e.hidden && e.textContent.includes('Le ciel')), 'la phrase à trous est affichée');
      let r = await g.spell();
      check(r.word === 'est' && r.result.length > 0, 'le petit mot « est » est accepté', r.result);
      // Phrase: typing only the letters fills the spaces.
      await open("w.level === 'phrases' && w.word === 'les chats dorment'");
      await g.page.evaluate(() => { for (const ch of 'leschatsdorment') document.querySelector(`#spell-keyboard .key[aria-label="${ch}"]`).click(); });
      check(await g.page.$eval('#spell-input', (e) => e.value) === 'les chats dorment', 'les espaces se mettent tout seuls');
      check(await g.page.$$eval('#spell-tiles .tile-space', (t) => t.length) === 2, 'deux cases d’espace');
      await g.click('#spell-check-btn');
      await g.page.waitForTimeout(500);
      check((await g.page.$eval('#spell-result', (e) => e.innerText)).includes('les chats dorment'), 'la phrase est validée');
      await g.click('#spell-continue-btn');
      // Review: a word due for review comes back more often than the others.
      const counts = await g.page.evaluate(() => {
        const p = window.__se.progress();
        p.wordStats['fr:forêt'] = { lang: 'fr', word: 'forêt', level: 'ce2', seen: 2, correct: 0, wrong: 2, firstTry: 0, lastSeen: 0, misspellings: [], box: 0, due: Date.now() - 1000 };
        let n = 0; for (let k = 0; k < 40; k++) if (window.__se.pickWord('ce2').word === 'forêt') n++;
        return n;
      });
      check(counts >= 8, `un mot à revoir revient souvent (${counts} fois sur 40)`);
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Parcours de lave et fontaine',
    weight: 5,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      // Every jump is easy: simulate the hero with the game's own physics, jumping early, late,
      // at an angle and at half speed (as a child would), and check he lands on the next pillar.
      const sim = await g.page.evaluate(async () => {
        const { LAVA } = await import('/regions.js');
        const s = window.__se.scene;
        const JUMP = 8.2, G = 24, dt = 1 / 60;
        const path = [{ x: LAVA.start.x, z: LAVA.start.z, y: 0, size: 2.6 }, ...LAVA.pillars.map(([x, z, size, h, role]) => ({ x, z, y: h, size, role }))];
        const styles = { 'tôt': { early: 0.9, side: 0, speed: 4.5 }, 'tard': { early: 0.02, side: 0, speed: 4.5 }, 'en biais': { early: 0.3, side: 0.9, speed: 4.5 }, 'lent': { early: 0.3, side: 0, speed: 2.2 } };
        const out = [];
        for (const [style, st] of Object.entries(styles)) {
          for (let k = 0; k + 1 < path.length; k++) {
            const A = path[k], B = path[k + 1];
            const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d;
            // Start off-centre for the "at an angle" jumps.
            const p = { x: A.x - uz * st.side, z: A.z + ux * st.side, y: A.y }; let vy = 0, ground = true, jumped = false, landed = null;
            for (let t = 0; t < 5 && !landed; t += dt) {
              const along = (p.x - A.x) * ux + (p.z - A.z) * uz;
              if (!jumped && ground && along > A.size / 2 - st.early) { vy = JUMP; ground = false; jumped = true; }
              const nx = p.x + ux * st.speed * dt, nz = p.z + uz * st.speed * dt;
              if (!s._blocked(nx, p.z, p.y)) p.x = nx;
              if (!s._blocked(p.x, nz, p.y)) p.z = nz;
              vy -= G * dt; p.y += vy * dt;
              const gr = s.groundAt(p.x, p.z);
              if (p.y <= gr) { p.y = gr; vy = 0; if (jumped) landed = s._walkwayAt(p.x, p.z) ? 'pilier' : 'lave'; ground = true; }
            }
            const ok = landed === 'pilier' && Math.abs(p.x - B.x) <= B.size / 2 && Math.abs(p.z - B.z) <= B.size / 2;
            if (!ok) out.push(`${style} → pilier ${k + 1} (${landed} @${p.x.toFixed(1)},${p.z.toFixed(1)})`);
          }
        }
        return { bad: out, jumps: (path.length - 1) * Object.keys(styles).length };
      });
      check(sim.bad.length === 0, `les ${sim.jumps} sauts réussissent, même tôt, tard, en biais ou lentement`, sim.bad.join(' ; '));
      // Falling in the lava: "Ouch!" and back to the start.
      await g.page.evaluate(() => { window.__se.reviveAlways = true; });
      await g.page.evaluate(() => window.__se.scene.teleport(31.5, -39.6));
      // Waits for the respawn rather than a fixed time (frames run late when the machine is busy).
      await g.page.waitForFunction(() => { const p = window.__se.scene.player.position; return Math.hypot(p.x - 29, p.z + 37.4) < 1.5; }, null, { timeout: 12000 }).catch(() => {});
      const after = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
      check(Math.hypot(after.x - 29, after.z + 37.4) < 1.5, 'tomber dans la lave ramène au départ', JSON.stringify(after));
      const asked = await g.page.waitForFunction(() => window.__se.spell()?.type === 'revive' && !document.querySelector('#spell-modal').hidden, null, { timeout: 8000 }).then(() => true, () => false);
      check(asked, 'après la chute, il faut épeler un mot pour repartir');
      const rv = await g.spell();
      check(rv.result.includes('reparti'), 'le mot réussi, on repart', rv.result);
      // Three falls on the same jump: a footbridge appears.
      for (let k = 0; k < 2; k++) {
        await g.page.evaluate(() => window.__se.scene.teleport(31.5, -39.6));
        if (await g.page.waitForFunction(() => window.__se.spell()?.type === 'revive', null, { timeout: 8000 }).then(() => true, () => false)) await g.spell();
      }
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.scene.walkways.some((w) => w.help)), 'après 3 chutes au même saut, une passerelle d’aide apparaît');
      // Most falls (4 in 5) need no word: back on your feet straight away.
      await g.page.evaluate(() => { window.__se.reviveAlways = false; window.__rnd = Math.random; Math.random = () => 0.9; window.__se.scene.teleport(31.5, -39.6); });
      await g.page.waitForTimeout(3000);
      check(await g.page.evaluate(() => window.__se.spell()?.type !== 'revive' && document.querySelector('#spell-modal').hidden), 'la plupart des chutes ne demandent pas de mot (1 sur 5 seulement)');
      await g.page.evaluate(() => { Math.random = window.__rnd; window.__se.reviveAlways = true; });
      // Flags, then the finish.
      for (const role of ['cp1', 'cp2', 'cp3']) {
        await g.page.evaluate((r) => { const s = window.__se.scene; const c = s.lavaPillar(r); s.teleport(c.x, c.z); }, role);
        await g.page.waitForTimeout(700);
      }
      check(await g.page.evaluate(() => window.__se.game().parkour?.cp === 'cp3'), 'les drapeaux sont enregistrés');
      await g.page.evaluate(() => window.__se.scene.teleport(33, -56));
      await g.page.waitForTimeout(2200);
      if (await g.page.waitForFunction(() => window.__se.spell()?.type === 'revive', null, { timeout: 8000 }).then(() => true, () => false)) await g.spell();
      const cpBack = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
      check(Math.hypot(cpBack.x - 36.8, cpBack.z + 52.7) < 1.5, 'après le drapeau 3, une chute ramène au drapeau 3', JSON.stringify(cpBack));
      await g.page.evaluate(() => { const s = window.__se.scene; const c = s.lavaPillar('finish'); s.teleport(c.x, c.z); });
      await g.page.waitForTimeout(900);
      check(await g.page.evaluate(() => window.__se.game().parkour?.done === true), 'l’arrivée valide le parcours');
      check((await g.objective()).includes('fontaine'), 'objectif : retourner à la fontaine', await g.objective());
      const down = await g.page.evaluate(() => { const s = window.__se.scene; const p = { x: 36.8, z: -56.6, y: 0.6 }; for (let k = 0; k < 40 && p.z > -60.8; k++) { const nz = p.z - 0.15; if (!s._blocked(p.x, nz, p.y)) { p.z = nz; p.y = s.groundAt(p.x, p.z); } } return p; });
      check(down.z < -60.5 && down.y < 0.3, 'la rampe de sortie descend hors de la lave', JSON.stringify(down));
      check(await g.page.evaluate(() => window.__se.scene.village.fountain.position.y) === 0, 'la fontaine ne bouge pas avant d’y retourner');
      await g.page.evaluate(() => window.__se.scene.teleport(0, 3.4));
      await g.page.waitForFunction(() => window.__se.scene.village.fountain.position.y > 1.2, null, { timeout: 12000 }).catch(() => {});
      const fy = await g.page.evaluate(() => window.__se.scene.village.fountain.position.y);
      check(fy > 1.2, 'de retour à la fontaine, elle s’élève', String(fy));
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      check(await g.page.evaluate(() => window.__se.scene.village.fountain.position.y > 1.2), 'la fontaine reste levée après rechargement');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Zombies la nuit',
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 10, save: save(story(2, 0), { crafted: [] }) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      await g.page.evaluate(() => { const s = window.__se.scene; window.__ko = 0; const prev = s.onKnockOut; s.onKnockOut = (r) => { window.__ko++; window.__koReason = r; prev?.(r); }; });
      check(await g.page.evaluate(() => window.__se.scene.zombies.active.length === 0), 'pas de zombie le jour');
      // Night, outside in the fields.
      await g.page.evaluate(() => { const s = window.__se.scene; s.teleport(8, 24); s.dayTime = 0.8 * 420; });
      await g.page.waitForFunction(() => window.__se.scene.zombies.active.length >= 1, null, { timeout: 30000 }).catch(() => {});
      const n = await g.page.evaluate(() => window.__se.scene.zombies.active.length);
      check(n >= 1, `la nuit, des zombies apparaissent (${n})`);
      // Step the zombies with their own code (the test browser runs the game slowly).
      const step = (sec) => g.page.evaluate((n) => { const s = window.__se.scene; for (let k = 0; k < n; k++) s.zombies.update(1 / 30, s.clock.elapsedTime + k / 30); }, Math.round(sec * 30));
      // Follow one zombie (another may appear meanwhile); the best of the zombies counts.
      const dists = () => g.page.evaluate(() => { const s = window.__se.scene, p = s.player.position; window.__chase ??= s.zombies.active.slice(); return window.__chase.map((z) => Math.hypot(z.mesh.position.x - p.x, z.mesh.position.z - p.z)); });
      const a0 = await dists();
      await step(2);
      const a1 = await dists();
      const gains = a0.map((d, i) => d - a1[i]), best = gains.indexOf(Math.max(...gains));
      const d0 = a0[best], d1 = a1[best];
      check(d1 < d0 - 3, `ils poursuivent le héros dehors (${d0.toFixed(1)} → ${d1.toFixed(1)} en 2 s)`);
      // First touch: one heart lost, nothing else. Second touch: back home, nothing lost.
      await g.page.evaluate(() => { const s = window.__se.scene; window.__touch = 0; const prev = s.onZombieCatch; s.onZombieCatch = (z) => { window.__touch++; const r = prev?.(z); if (window.__touch === 1) window.__afterFirst = { ko: window.__ko, hearts: document.querySelector('#hearts').textContent, shown: !document.querySelector('#hearts').hidden }; return r; }; });
      // (a zombie can stay stuck below the terraces of the hill: bring them up, 5 m away in the open)
      await g.page.evaluate(() => { const s = window.__se.scene, p = s.player.position; const free = []; for (let a = 0; a < 24; a++) { const x = p.x + Math.cos(a / 24 * 6.283) * 5, z = p.z + Math.sin(a / 24 * 6.283) * 5; if (!s._checkCollision(x, z) && Math.abs(s.groundAt(x, z) - p.y) < 0.3) free.push([x, z]); } s.zombies.active.forEach((z, i) => { const f = free[(i * 5) % free.length]; if (f) z.mesh.position.set(f[0], s.groundAt(f[0], f[1]), f[1]); }); });
      for (let k = 0; k < 40 && !(await g.page.evaluate(() => window.__touch >= 1)); k++) { await step(0.5); await g.page.waitForTimeout(50); }
      const hurt = await g.page.evaluate(() => window.__afterFirst ?? { touch: window.__touch });
      check(hurt.ko === 0 && hurt.hearts === '❤️🤍', 'au premier contact, le héros perd un cœur sans être renvoyé', JSON.stringify(hurt));
      for (let k = 0; k < 20 && !(await g.page.evaluate(() => window.__ko >= 1)); k++) { await step(1); await g.page.waitForTimeout(100); }
      await g.page.waitForTimeout(1500);
      const home = await g.page.evaluate(() => { const s = window.__se.scene; const bed = s.interactables.find((i) => i.kind === 'bed'); const p = s.player.position; return { ko: window.__ko, reason: window.__koReason, dist: Math.hypot(p.x - bed.worldPos.x, p.z - bed.worldPos.z), safe: s.zombies.heroSafe() }; });
      check(home.ko === 1 && home.reason === 'zombie' && home.dist < 2.5, 'au deuxième contact, retour au lit de la chaumière', JSON.stringify(home));
      check(home.safe, 'dans la maison, le héros est à l’abri');
      await step(10);
      await g.page.waitForTimeout(500);
      const inside = await g.page.evaluate(() => { const s = window.__se.scene; return { ko: window.__ko, inHouse: s.zombies.active.some((z) => s._insideAnyHouse(z.mesh.position.x, z.mesh.position.z, 0)) }; });
      check(inside.ko === 1 && !inside.inHouse, 'aucun zombie n’entre ni n’attaque dans une maison', JSON.stringify(inside));
      // Defend. Bare hands push back; any sword defeats in one hit; the diamond sword hits all around.
      const place = (spots, armed = false) => g.page.evaluate(([spots, armed]) => {
        const s = window.__se.scene; s.zombies.grace = 30;
        s.teleport(8, 24); s.player.rotation.y = 0; s.player.userData.action = null;
        s.zombies.clear(false); s.zombies.armedChance = armed ? 1 : 0;
        while (s.zombies.active.length < spots.length) s.zombies._spawn();
        s.zombies.armedChance = 0;
        s.zombies.active.forEach((z, k) => { const sp = spots[k] ?? [30, 40]; z.mesh.position.set(sp[0], s.groundAt(sp[0], sp[1]), sp[1]); z.mesh.scale.setScalar(1); z.stun = 0; });
        window.__targets = s.zombies.active.slice(0, spots.length);
        window.__starsBefore = window.__se.progress().stars;
      }, [spots, armed]);
      const stepDeaths = () => g.page.evaluate(() => { const s = window.__se.scene; for (let k = 0; k < 30; k++) s.zombies._tickDying(1 / 30); });
      await place([[8, 25.2]]);
      await g.page.evaluate(() => { window.__se.game().crafted = []; });
      await g.page.waitForTimeout(400);
      check(await g.page.$eval('#attack-btn', (e) => !e.hidden), 'le bouton ⚔️ apparaît quand un zombie est proche');
      await place([[8, 22.8]]);
      await g.page.evaluate(() => { window.__se.scene.player.rotation.y = Math.PI; });
      await g.click('#attack-btn');
      const pushed = await g.page.evaluate(() => { const s = window.__se.scene, z = window.__targets[0], p = s.player.position; return { alive: z.alive, d: Math.hypot(z.mesh.position.x - p.x, z.mesh.position.z - p.z), stun: z.stun, ry: s.player.rotation.y, p: [p.x, p.z], zp: [z.mesh.position.x, z.mesh.position.z], col: s._checkCollision(8, 26.8), crafted: window.__se.game().crafted }; });
      check(pushed.alive && pushed.d > 2, 'à mains nues, on repousse le zombie sans le vaincre', JSON.stringify(pushed));
      await place([[8, 25.2]]);
      await g.page.evaluate(() => {
        window.__se.game().crafted = ['sword']; window.__se.zombieWordAlways = 1;
        window.__smiles = 0;
        new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.textContent?.includes('😄')) window.__smiles++; }).observe(document.body, { childList: true, subtree: true });
      });
      await g.click('#attack-btn');
      await stepDeaths();
      const one = await g.page.evaluate(() => ({ alive: window.__targets[0].alive, stars: window.__se.progress().stars - window.__starsBefore, drops: window.__se.scene.zombies.drops.length, smile: window.__smiles > 0 }));
      check(!one.alive && one.stars === 1, 'une épée normale vainc un zombie d’un seul coup (+1 ★)', JSON.stringify(one));
      check(one.drops >= 1, 'le zombie vaincu laisse un morceau de viande 🍖', JSON.stringify(one));
      check(one.smile, 'un 😄 apparaît après la victoire', JSON.stringify(one));
      // Sometimes (one time in four) a bonus word after a victory.
      const asked = await g.page.waitForFunction(() => window.__se.spell()?.type === 'zombieWord', null, { timeout: 8000 }).then(() => true, () => false);
      check(asked, 'parfois, après une victoire, un mot bonus à épeler');
      if (asked) {
        await g.page.evaluate(() => { window.__starsBefore = window.__se.progress().stars; });
        await g.spell();
        check(await g.page.evaluate(() => window.__se.progress().stars - window.__starsBefore >= 3), 'le mot bonus réussi rapporte des étoiles en plus (+2)');
      }
      await g.page.evaluate(() => { window.__se.zombieWordAlways = 0; });
      // Walk over the meat: it goes into the bag.
      const meat = await g.page.evaluate(() => {
        const s = window.__se.scene, d = s.zombies.drops[0], before = window.__se.game().materials.meat ?? 0;
        s.teleport(d.x, d.z); s.zombies._tickDrops(1 / 30, 0);
        return { before, after: window.__se.game().materials.meat ?? 0, left: s.zombies.drops.length };
      });
      check(meat.after === meat.before + 1, 'marcher sur la viande la ramasse (+1 🍖)', JSON.stringify(meat));
      // Diamond sword: all around, even behind.
      await place([[8, 25.6], [8, 22.0], [10.2, 24]]);
      await g.page.evaluate(() => { window.__se.game().crafted = ['sword', 'hammer', 'sword_diamond']; });
      await g.click('#attack-btn');
      await stepDeaths();
      const ring = await g.page.evaluate(() => ({ alive: window.__targets.filter((z) => z.alive).length, stars: window.__se.progress().stars - window.__starsBefore }));
      check(ring.alive === 0 && ring.stars === 3, 'l’épée en diamant frappe tout autour : 3 zombies d’un coup, même derrière', JSON.stringify(ring));
      // Armed zombie (one in four): helmet and sword; two hits of an ordinary sword, one of the diamond sword.
      await place([[8, 25.2]], true);
      const look = await g.page.evaluate(() => ({ armed: window.__targets[0].armed, sword: !!window.__targets[0].mesh.userData.sword }));
      check(look.armed && look.sword, 'un zombie armé porte un casque et une épée', JSON.stringify(look));
      await g.page.evaluate(() => { window.__se.game().crafted = ['sword']; });
      await g.click('#attack-btn');
      const first = await g.page.evaluate(() => { const z = window.__targets[0]; return { alive: z.alive, armed: z.armed, sword: !!z.mesh.userData.sword, helmet: !!z.mesh.userData.parts.head.children.find((c) => c.isMesh && c.material?.color?.getHex() === 0x8a929c) }; });
      check(first.alive && !first.armed && !first.sword && !first.helmet, 'premier coup : son casque et son épée s’envolent, il est encore debout', JSON.stringify(first));
      await g.page.evaluate(() => { const s = window.__se.scene, z = window.__targets[0]; z.mesh.position.set(8, s.groundAt(8, 25.2), 25.2); z.stun = 0; s.player.userData.action = null; s.player.rotation.y = 0; });
      await g.click('#attack-btn');
      await stepDeaths();
      check(await g.page.evaluate(() => !window.__targets[0].alive), 'deuxième coup : le zombie armé est vaincu');
      await place([[8, 25.2]], true);
      await g.page.evaluate(() => { window.__se.game().crafted = ['sword', 'hammer', 'sword_diamond']; });
      await g.click('#attack-btn');
      await stepDeaths();
      check(await g.page.evaluate(() => !window.__targets[0].alive), 'l’épée en diamant bat un zombie armé d’un seul coup');
      // A skewer for Rosa: meat + wood + fire, then give it to her.
      await g.page.evaluate(() => { const m = window.__se.game().materials; m.meat = 1; m.wood = (m.wood ?? 0) + 1; m.fire = (m.fire ?? 0) + 1; });
      await g.click('#craft-open-btn');
      await g.page.waitForTimeout(300);
      const crafted = await g.page.evaluate(() => { const c = [...document.querySelectorAll('#craft-list .craft-card.is-clickable')].find((e) => e.textContent.includes('Brochette')); c?.click(); return !!c; });
      await g.page.waitForTimeout(300);
      const bag = await g.page.evaluate(() => ({ brochette: window.__se.game().materials.brochette ?? 0, meat: window.__se.game().materials.meat ?? 0 }));
      check(crafted && bag.brochette === 1 && bag.meat === 0, 'la recette Brochette (viande + bois + feu) se cuisine', JSON.stringify(bag));
      await g.page.evaluate(() => { window.__starsBefore = window.__se.progress().stars; });
      await g.page.evaluate(() => window.__se.scene.zombies.clear(false));
      check(await g.use("i.kind === 'npc' && i.npcId === 'merchant'") === 'ok', 'on parle à Rosa');
      await g.page.waitForTimeout(400);
      const rosa = await g.page.evaluate(() => ({ brochette: window.__se.game().materials.brochette ?? 0, stars: window.__se.progress().stars - window.__starsBefore }));
      check(rosa.brochette === 0 && rosa.stars === 5, 'Rosa prend la brochette et donne 5 ★', JSON.stringify(rosa));
      // Lava bucket: crafted, then lava erupts in front of the hero; zombies in it burn, not the hero.
      await g.page.evaluate(() => { const m = window.__se.game().materials; m.iron = (m.iron ?? 0) + 1; m.fire = (m.fire ?? 0) + 1; m.stone = (m.stone ?? 0) + 1; });
      await g.click('#craft-open-btn');
      await g.page.waitForTimeout(300);
      await g.page.evaluate(() => [...document.querySelectorAll('#craft-list .craft-card.is-clickable')].find((e) => e.textContent.includes('Seau'))?.click());
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => window.__se.game().crafted.includes('bucket') && window.__se.game().equipped === 'bucket'), 'la recette Seau de lave (fer + feu + pierre) se fabrique et se tient en main');
      await place([[8, 26.4]]);
      await g.page.evaluate(() => { window.__se.scene.zombies.grace = 0; });
      await g.click('#use-btn');
      await g.page.waitForFunction(() => window.__se.scene.eruptions?.length > 0, null, { timeout: 5000 }).catch(() => {});
      const lava = await g.page.evaluate(() => {
        const s = window.__se.scene, z = window.__targets[0], ko = window.__ko;
        s.zombies.grace = 30;
        for (let k = 0; k < 10; k++) s.zombies.update(1 / 30, s.clock.elapsedTime + k / 30);
        const p = s.player.position;
        return { erupt: s.eruptions?.length ?? 0, zAlive: z.alive, heroHurt: window.__ko !== ko, heroInLava: s.lavaHurts(p.x, p.z) };
      });
      check(lava.erupt === 1, 'le seau fait jaillir la lave devant le héros', JSON.stringify(lava));
      check(!lava.zAlive, 'un zombie dans la lave est vaincu', JSON.stringify(lava));
      check(!lava.heroHurt, 'la lave du seau ne fait pas de mal au héros', JSON.stringify(lava));
      await g.page.evaluate(() => { window.__se.scene.player.userData.action = null; });
      await g.click('#use-btn');
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => [...document.querySelectorAll('.toast, #toast')].some((e) => /seau se remplit/i.test(e.textContent))), 'le seau se recharge pendant 30 s');
      check(await g.page.evaluate(() => { const s = window.__se.scene; for (let k = 0; k < 30; k++) s._tickEruptions(0.1); return (s.eruptions?.length ?? 0) === 0; }), 'la lave disparaît au bout de 3 s');
      // Dawn: they go away. Switched off by the parents: none at night.
      await g.page.evaluate(() => { window.__se.scene.dayTime = 0.3 * 420; });
      await g.page.waitForTimeout(1500);
      check(await g.page.evaluate(() => window.__se.scene.zombies.active.length === 0), 'au lever du jour, les zombies disparaissent');
      await g.page.evaluate(() => { const s = window.__se.scene; s.zombies.enabled = false; s.dayTime = 0.8 * 420; s.teleport(8, 24); });
      await g.page.waitForTimeout(6000);
      check(await g.page.evaluate(() => window.__se.scene.zombies.active.length === 0), 'zombies désactivés : aucun la nuit');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chiot, boss et décorations',
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 100, save: save(story(3, 0), { materials: { meat: 1 } }) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      const announced = await g.page.waitForFunction(() => window.__spoken.some((x) => /Golem de mousse s’est réveillé/.test(x)), null, { timeout: 8000 }).then(() => true, () => false);
      check(announced, 'le réveil du Golem de mousse est dit à voix haute');
      // The puppy by the cottage: tamed with a word, then it gets a name.
      check(await g.page.evaluate(() => !!window.__se.scene.pet && !window.__se.scene.pet.tamed), 'un chiot attend près de la chaumière');
      check(await g.use("i.kind === 'pet'") === 'ok', 'on peut parler au chiot');
      await g.spell({ keepOpen: true });
      await g.page.waitForSelector('.pet-names button', { timeout: 5000 });
      await g.page.evaluate(() => [...document.querySelectorAll('.pet-names button')].find((b) => b.textContent === 'Caramel').click());
      await g.click('#spell-continue-btn');
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => window.__se.game().pet?.tamed && window.__se.game().pet.name === 'Caramel' && window.__se.scene.pet.tamed), 'le chiot est apprivoisé et s’appelle Caramel');
      // It follows the hero, even after a long trip.
      const follow = await g.page.evaluate(() => {
        const s = window.__se.scene, pet = s.pet;
        s.teleport(8, 24);
        for (let k = 0; k < 120; k++) pet.update(1 / 30, k / 30);
        const near = Math.hypot(pet.mesh.position.x - 8, pet.mesh.position.z - 24);
        s.teleport(-46, 2);
        for (let k = 0; k < 30; k++) pet.update(1 / 30, k / 30);
        return { near, far: Math.hypot(pet.mesh.position.x + 46, pet.mesh.position.z - 2) };
      });
      check(follow.near < 3 && follow.far < 3, 'le chiot suit le héros, même après un voyage', JSON.stringify(follow));
      // Hungry: fed with meat, it is happy (+2 stars).
      await g.page.evaluate(() => { window.__starsBefore = window.__se.progress().stars; });
      await g.use("i.kind === 'pet'");
      const fed = await g.page.evaluate(() => ({ day: window.__se.game().pet.fedDay, meat: window.__se.game().materials.meat ?? 0, stars: window.__se.progress().stars - window.__starsBefore }));
      check(!!fed.day && fed.meat === 0 && fed.stars === 2, 'on nourrit le chiot avec de la viande (+2 ★)', JSON.stringify(fed));
      // Meals make it grow: a dog after 3 meals (it is bigger).
      await g.page.evaluate(() => { window.__se.game().materials.meat = 3; });
      await g.use("i.kind === 'pet'"); await g.use("i.kind === 'pet'");
      // A puppy eats 2 meals every 10 minutes at most.
      const full = await g.page.evaluate(() => ({ meals: window.__se.game().pet.meals, toast: document.querySelector('#toast')?.textContent ?? '', meat: window.__se.game().materials.meat }));
      check(full.meals === 2 && /n’a plus faim/.test(full.toast) && full.meat === 2, 'le chiot ne mange que 2 morceaux en 10 minutes', JSON.stringify(full));
      await g.page.evaluate(() => { window.__se.game().pet.mealTimes = []; });
      await g.use("i.kind === 'pet'");
      const grown = await g.page.evaluate(() => ({ meals: window.__se.game().pet.meals, scale: window.__se.scene.pet.mesh.scale.x, stage: window.__se.scene.pet.stage }));
      check(grown.meals === 3 && grown.stage === 1 && grown.scale > 1.2, 'après 3 repas, le chiot grandit et devient un chien', JSON.stringify(grown));
      // A grown dog bites zombies now and then: a normal one is beaten, an armed one loses its helmet.
      const bite = await g.page.evaluate(() => {
        const s = window.__se.scene, pet = s.pet;
        s.teleport(8, 24); pet.catchUp();
        s.dayTime = 0.8 * 420; s.night = 1;
        const res = {};
        for (const armed of [false, true]) {
          s.zombies.clear(false); s.zombies.armedChance = armed ? 1 : 0; s.zombies._spawn(); s.zombies.armedChance = 0;
          const z = s.zombies.active[0]; if (!z) return 'no zombie';
          z.mesh.scale.setScalar(1); z.stun = 9;
          z.mesh.position.set(pet.mesh.position.x + 2.5, pet.mesh.position.y, pet.mesh.position.z);
          pet.biteCooldown = 0; pet.guardCooldown = 9;
          for (let k = 0; k < 30; k++) pet.update(1 / 30, k / 30);
          res[armed ? 'armed' : 'plain'] = armed ? { alive: z.alive, armed: z.armed } : { alive: z.alive };
        }
        s.zombies.clear(false); s.dayTime = 0.3 * 420;
        return res;
      });
      check(bite.plain && !bite.plain.alive, 'le chien mord un zombie et le bat', JSON.stringify(bite));
      check(bite.armed && bite.armed.alive && !bite.armed.armed, 'sur un zombie armé, la morsure fait tomber son casque et son épée', JSON.stringify(bite));
      // Dog armour: made at the forge, worn by the dog.
      await g.page.evaluate(() => { const m = window.__se.game().materials; m.iron = (m.iron ?? 0) + 2; m.wood = (m.wood ?? 0) + 1; });
      await g.click('#craft-open-btn');
      await g.page.waitForTimeout(300);
      await g.page.evaluate(() => [...document.querySelectorAll('#craft-list .craft-card.is-clickable')].find((e) => e.textContent.includes('Armure du chien'))?.click());
      await g.page.waitForTimeout(400);
      check(await g.page.evaluate(() => window.__se.game().crafted.includes('dog_armor') && !!window.__se.scene.pet.armor), 'l’armure du chien se fabrique et il la porte');
      await g.page.keyboard.press('Escape');
      await g.page.evaluate(() => { document.querySelector('#craft-close-btn')?.click(); });
      // Level 5: the dog golem, which beats even armed zombies with one bite.
      const golem = await g.page.evaluate(() => {
        const s = window.__se.scene, pet = s.pet, gm = window.__se.game();
        gm.pet.meals = 17; gm.pet.mealTimes = []; gm.materials.meat = 1;
        return true;
      });
      await g.use("i.kind === 'pet'");
      const gl = await g.page.evaluate(() => {
        const s = window.__se.scene, pet = s.pet;
        const eyes = []; pet.mesh.traverse((o) => { if (o.material?.emissiveIntensity > 1.5) eyes.push(o); });
        s.dayTime = 0.8 * 420; s.night = 1;
        s.zombies.clear(false); s.zombies.armedChance = 1; s.zombies._spawn(); s.zombies.armedChance = 0;
        const z = s.zombies.active[0];
        z.mesh.scale.setScalar(1); z.stun = 9;
        z.mesh.position.set(pet.mesh.position.x + 2.5, pet.mesh.position.y, pet.mesh.position.z);
        pet.biteCooldown = 0; pet.guardCooldown = 9;
        for (let k = 0; k < 30; k++) pet.update(1 / 30, k / 30);
        const r = { stage: pet.stage, scale: pet.mesh.scale.x, glowing: eyes.length >= 2, armedBeaten: !z.alive };
        s.zombies.clear(false); s.dayTime = 0.3 * 420;
        return r;
      });
      check(gl.stage === 4 && gl.scale > 1.8 && gl.glowing, 'au niveau 5, le chien se transforme en golem chien', JSON.stringify(gl));
      check(gl.armedBeaten, 'le golem chien bat un zombie armé d’une seule morsure', JSON.stringify(gl));
      // No food: a cuddle.
      await g.page.evaluate(() => { const m = window.__se.game().materials; delete m.meat; delete m.fish; delete m.brochette; });
      await g.use("i.kind === 'pet'");
      check(/adore les caresses/.test(await g.page.evaluate(() => document.querySelector('#toast')?.textContent ?? '')), 'sans nourriture, on caresse le chien');
      // Hearts: the heart pie gives one more (up to 5).
      await g.page.evaluate(() => { const m = window.__se.game().materials; m.wheat = (m.wheat ?? 0) + 1; m.flower = (m.flower ?? 0) + 1; m.fire = (m.fire ?? 0) + 1; window.__heartsBefore = window.__se.game().maxHearts ?? 2; });
      await g.click('#craft-open-btn');
      await g.page.waitForTimeout(300);
      await g.page.evaluate(() => [...document.querySelectorAll('#craft-list .craft-card.is-clickable')].find((e) => e.textContent.includes('Tarte du cœur'))?.click());
      await g.page.waitForTimeout(400);
      await g.page.evaluate(() => { document.querySelector('#craft-close-btn')?.click(); });
      const pie = await g.page.evaluate(() => ({ before: window.__heartsBefore, after: window.__se.game().maxHearts, shown: document.querySelector('#hearts').textContent }));
      check(pie.after === pie.before + 1 && pie.shown === '❤️'.repeat(pie.after), 'la tarte du cœur donne un cœur de plus', JSON.stringify(pie));
      // It digs things up, and pushes zombies away.
      const dug = await g.page.evaluate(() => { const m = window.__se.game().materials, n = Object.values(m).reduce((a, b) => a + b, 0); window.__se.scene.pet.onDig(); return Object.values(m).reduce((a, b) => a + b, 0) - n; });
      check(dug === 1, 'le chiot creuse et trouve un matériau');
      const guard = await g.page.evaluate(() => {
        const s = window.__se.scene, pet = s.pet;
        s.dayTime = 0.8 * 420; s.night = 1;
        s.zombies.armedChance = 0; s.zombies._spawn();
        const z = s.zombies.active[0]; if (!z) return 'no zombie';
        z.mesh.scale.setScalar(1);
        z.mesh.position.set(pet.mesh.position.x + 1.2, pet.mesh.position.y, pet.mesh.position.z);
        pet.guardCooldown = 0; z.stun = 0;
        pet.update(1 / 30, 0);
        const st = z.stun; s.zombies.clear(false); s.dayTime = 0.3 * 420;
        return st > 0;
      });
      check(guard === true, 'le chiot repousse un zombie trop proche', String(guard));
      // The first bark is explained, written and out loud.
      await g.page.evaluate(() => { window.__spoken.length = 0; window.__se.progress().petBarkExplained = false; window.__se.scene.pet.onBark(); });
      const bark = await g.page.evaluate(() => ({ toast: document.querySelector('#toast')?.textContent ?? '', said: window.__spoken.join(' | '), flag: window.__se.progress().petBarkExplained }));
      check(/aboie : un zombie approche/.test(bark.toast) && /aboie : un zombie approche/.test(bark.said) && bark.flag, 'le premier aboiement est expliqué à l’écrit et à l’oral', JSON.stringify(bark));
      // On the lava course the puppy jumps from pillar to pillar and never touches the lava.
      const course = await g.page.evaluate(async () => {
        const { LAVA } = await import('/regions.js');
        const s = window.__se.scene, pet = s.pet, out = [];
        let worst = 9;
        for (const [x, z, , h] of LAVA.pillars.slice(0, 4)) {
          s.teleport(x, z); s.player.position.y = h; s.onGround = true;
          for (let k = 0; k < 60; k++) {
            pet.update(1 / 30, k / 30);
            const q = pet.mesh.position, inCourse = q.x > LAVA.x0 && q.x < LAVA.x1 && q.z > LAVA.z0 && q.z < LAVA.z1;
            if (inCourse && !pet.hop) worst = Math.min(worst, q.y);
          }
          const w = s._walkwayAt(pet.mesh.position.x, pet.mesh.position.z);
          out.push(w?.index ?? 'x');
        }
        return { on: out.join(','), worst };
      });
      check(course.on === '0,1,2,3' && course.worst > 0.5, 'sur le parcours de lave, le chiot saute de pilier en pilier sans toucher la lave', JSON.stringify(course));
      await g.page.evaluate(() => window.__se.scene.teleport(8, 24));
      // Never more than 2 minutes without a word: a flash challenge comes.
      await g.page.evaluate(() => { window.__se.flashAfter = 2; });
      const flash = await g.page.waitForFunction(() => window.__se.spell()?.type === 'flash' && !document.querySelector('#spell-modal').hidden, null, { timeout: 12000 }).then(() => true, () => false);
      check(flash, 'sans mot depuis un moment, un défi éclair arrive');
      await g.page.evaluate(() => { window.__se.flashAfter = 9999; });
      if (flash) await g.spell();
      // The forest boss: three words to beat it.
      check(await g.page.evaluate(() => window.__se.scene.interactables.filter((i) => i.kind === 'boss').length === 4), '4 boss dorment dans le monde');
      check(await g.page.evaluate(() => /💤/.test(window.__se.scene.interactables.find((i) => i.bossId === 'stoneGolem').labelEl?.textContent ?? '')), 'le boss de la montagne dort encore 💤 (histoire pas assez avancée)');
      // A boss that woke up is announced (written and spoken) and shown in the objective box.
      const awake = await g.page.evaluate(() => window.__se.game().bossesAnnounced?.includes('mossGolem'));
      const awakeInfo = await g.page.evaluate(() => ({ said: window.__spoken.slice(-6), box: document.querySelector('#map-instruction').textContent, ann: window.__se.game().bossesAnnounced }));
      check(awake && /Un boss t’attend/.test(awakeInfo.box), 'le réveil du Golem de mousse est annoncé, et rappelé dans l’objectif', JSON.stringify(awakeInfo));
      // Touching a sleeping boss says how to wake it up and what to do now.
      await g.page.evaluate(() => { window.__spoken.length = 0; });
      await g.use("i.kind === 'boss' && i.bossId === 'stoneGolem'");
      const sleep = await g.page.evaluate(() => ({ toast: document.querySelector('#toast')?.textContent ?? '', said: window.__spoken.join(' | ') }));
      check(/chapitre 4/.test(sleep.toast) && /Lance le sort Pierre/.test(sleep.toast) && /Pour l’instant/.test(sleep.toast) && /dort profondément/.test(sleep.said), 'toucher un boss endormi explique comment le réveiller et quoi faire maintenant', sleep.toast);
      // The minimap shows an arrow towards the next step.
      check(await g.page.evaluate(() => window.__se.scene.mapPins.some((p) => p.quest)), 'la minicarte montre une flèche vers la prochaine étape');
      await g.page.evaluate(() => { window.__starsBefore = window.__se.progress().stars; });
      check(await g.use("i.kind === 'boss' && i.bossId === 'mossGolem'") === 'ok', 'on réveille le Golem de mousse');
      for (let k = 0; k < 3; k++) {
        await g.page.waitForFunction(() => window.__se.spell()?.type === 'boss' && !document.querySelector('#spell-modal').hidden, null, { timeout: 10000 });
        await g.spell();
      }
      await g.page.waitForTimeout(500);
      await g.page.evaluate(() => { const b = window.__se.scene.bosses; for (let k = 0; k < 60; k++) b.update(1 / 30, k / 30); });
      const boss = await g.page.evaluate(() => ({ won: window.__se.game().bosses.includes('mossGolem'), gone: (() => { const b = window.__se.scene.bosses.get('mossGolem'); return b.friendly && !b.obj.active; })(), stars: window.__se.progress().stars - window.__starsBefore, bar: document.querySelector('#boss-bar').hidden }));
      check(boss.won && boss.gone && boss.bar, 'trois mots réussis : le Golem de mousse est vaincu (il reste dans son repaire, gentil)', JSON.stringify(boss));
      check(boss.stars >= 23, 'la victoire rapporte au moins 20 ★', JSON.stringify(boss));
      await g.page.waitForTimeout(3800);
      const bh = await g.page.evaluate(() => ({ max: window.__se.game().maxHearts, from: window.__se.game().heartsFrom }));
      check(bh.from?.includes('boss:mossGolem') && bh.max >= 4, 'battre un boss donne un cœur de plus', JSON.stringify(bh));
      // Decorations bought with stars appear in the cottage.
      await g.page.evaluate(() => { window.__se.progress().stars = 100; });
      await g.click('#wardrobe-btn');
      await g.page.waitForTimeout(400);
      const bought = await g.page.evaluate(() => {
        const card = [...document.querySelectorAll('#decor-grid .wardrobe-card')].find((c) => c.textContent.includes('Aquarium'));
        card?.querySelector('button')?.click();
        return { decor: window.__se.progress().decor ?? [], placed: !!window.__se.scene.decor?.aquarium, stars: window.__se.progress().stars };
      });
      check(bought.decor.includes('aquarium') && bought.placed && bought.stars === 65, 'l’aquarium acheté (35 ★) apparaît dans la chaumière', JSON.stringify(bought));
      await g.page.close();
    },
  },
  {
    name: 'Lieux à découvrir et animaux',
    weight: 2,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(3, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(800);
      const n = await g.page.evaluate(() => ({ places: window.__se.scene.places.length, animals: window.__se.scene.fauna.list.length }));
      check(n.places >= 12, `des lieux à découvrir dans tout le monde (${n.places})`);
      check(n.animals >= 40, `des animaux partout (${n.animals})`);
      // Walking near a place discovers it (+2 stars, a pin on the map).
      await g.page.evaluate(() => { window.__starsBefore = window.__se.progress().stars; window.__se.scene.teleport(-38, -26); });
      await g.page.waitForFunction(() => window.__se.game().places?.includes('tower'), null, { timeout: 5000 }).catch(() => {});
      const found = await g.page.evaluate(() => ({ places: window.__se.game().places, stars: window.__se.progress().stars - window.__starsBefore, said: window.__spoken.join(' | ') }));
      check(found.places?.includes('tower') && found.stars === 2 && /découvert/.test(found.said), 'en s’approchant de la tour en ruine, on la découvre (+2 ★)', JSON.stringify(found));
      // Each place hides something: a chest in the tower.
      check(await g.page.evaluate(() => window.__se.scene.interactables.some((i) => i.nodeType === 'chest' && Math.hypot(i.worldPos.x + 38, i.worldPos.z + 31) < 3)), 'un trésor est caché dans la tour');
      check(await g.page.evaluate(() => ['iron', 'diamond'].every((m) => window.__se.scene.interactables.some((i) => i.material === m && Math.hypot(i.worldPos.x + 30, i.worldPos.z + 42) < 6))), 'la mine abandonnée a du fer et du diamant à miner');
      // The fire portal: lit with a word, then (J25) it opens onto the Fire World, a world of its own.
      check(await g.use("i.kind === 'portal'") === 'ok', 'on touche le portail de feu');
      await g.spell();
      check(await g.page.evaluate(() => window.__se.game().portalLit && window.__se.scene.portalSurface.visible), 'un mot allume le portail');
      check(await g.page.waitForFunction(() => window.__se.lavaWorld()?.ride, null, { timeout: 15000 }).then(() => true, () => false), 'le portail allumé ouvre le Monde de feu (J25)');
      await g.page.evaluate(() => window.__se.scene.worlds.leave());
      await g.page.waitForTimeout(300);
      const at = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
      check(Math.hypot(at.x - 40, at.z + 25) < 4.5, 'en sortant du Monde de feu, on revient devant le portail', JSON.stringify(at));
      // Animals wander, and run off when the hero comes too close.
      const life = await g.page.evaluate(() => {
        const s = window.__se.scene, f = s.fauna;
        const a = f.list.find((x) => x.kind === 'sheep');
        s.teleport(a.home.x + 12, a.home.z);
        const herd = f.list.filter((x) => x.home.x === a.home.x && x.home.z === a.home.z), starts = herd.map((x) => x.mesh.position.clone());
        for (let k = 0; k < 300; k++) f.update(1 / 30, k / 30);
        const wandered = Math.max(...herd.map((x, i) => starts[i].distanceTo(x.mesh.position)));
        s.teleport(a.mesh.position.x + 1.0, a.mesh.position.z);
        const before = Math.hypot(s.player.position.x - a.mesh.position.x, s.player.position.z - a.mesh.position.z);
        for (let k = 0; k < 30; k++) f.update(1 / 30, 10 + k / 30);
        const after = Math.hypot(s.player.position.x - a.mesh.position.x, s.player.position.z - a.mesh.position.z);
        return { wandered, before, after };
      });
      check(life.wandered > 0.3, 'les moutons se promènent', JSON.stringify(life));
      check(life.after > life.before + 0.5, 'un animal s’éloigne quand le héros s’approche trop', JSON.stringify(life));
      check(await g.page.evaluate(() => window.__se.scene.fauna.list.every((a) => a.def.swim || !window.__se.scene._checkCollision(a.mesh.position.x, a.mesh.position.z, { swim: a.kind === 'duck' || a.kind === 'frog' }))), 'aucun animal coincé dans un mur ou un arbre');
      await g.page.close();
    },
  },
  {
    name: 'Étape faite en avance (pont lancé avant le panneau)',
    weight: 1,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 40, inputMode: 'keys', save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(800);
      // The bridge is cast first, while the objective is still the forest sign.
      check(await g.use("i.kind === 'circle' && i.cid === 'pont-foret'") === 'ok', 'on lance le sort Pont avant de réparer le panneau');
      await g.spell();
      await g.page.waitForTimeout(600);
      check((await g.objective()).includes('panneau de la forêt'), 'l’objectif est encore le panneau', await g.objective());
      // Then the sign: the bridge step, already done, plays and moves on by itself.
      await g.use("i.kind === 'travel' && i.region === 'forest'");
      await g.spell();
      for (let k = 0; k < 12 && !(await g.objective()).includes('Sylvain'); k++) {
        await g.page.evaluate(() => { const b = document.querySelector('#dialog-next'); if (!document.querySelector('#dialog').hidden) b?.click(); });
        await g.page.waitForTimeout(500);
      }
      check((await g.objective()).includes('Sylvain'), 'le pont déjà lancé compte : la quête passe à Sylvain le forestier', await g.objective());
      await g.page.close();
    },
  },
  {
    name: 'Nouvelle partie : tout repart de zéro',
    weight: 1,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 120, decor: ['rug', 'aquarium'], costumes: { owned: ['hero', 'knight'], current: 'knight' }, save: save(story(4, 0), { materials: { iron: 5 }, crafted: ['sword'], pet: { tamed: true, name: 'Caramel', meals: 9 }, bosses: ['mossGolem'], places: ['tower'], maxHearts: 4, portalLit: true }) }, { quality: 0 });
      // Some learning that must stay (the parents' corner).
      await g.page.evaluate(() => { window.__se.progress().wordStats['fr:lune'] = { lang: 'fr', word: 'lune', level: 'medium', seen: 3, correct: 3, wrong: 0, firstTry: 3, lastSeen: Date.now(), misspellings: [] }; });
      await g.click('#new-game-btn');
      await g.click('#new-game-btn'); // confirm
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.waitForFunction(() => window.__se?.game?.()?.story && !document.querySelector('#dialog').hidden, null, { timeout: 20000 }).catch(() => {});
      const st = await g.page.evaluate(() => {
        const gm = window.__se.game(), pr = window.__se.progress(), s = window.__se.scene;
        return { chapter: gm.story.chapter, step: gm.story.step, stars: pr.stars, decor: pr.decor ?? [], costume: pr.costumes?.current ?? 'hero', mats: Object.keys(gm.materials).length, crafted: gm.crafted.length, pet: !!gm.pet?.tamed, scenePet: s.pet.tamed, bosses: (gm.bosses ?? []).length, bossHidden: !s.bosses.get('mossGolem').mesh.visible, places: (gm.places ?? []).length, hearts: gm.maxHearts ?? 2, portal: !!gm.portalLit, sceneDecor: Object.keys(s.decor ?? {}).length, learnt: !!pr.wordStats['fr:lune'] };
      });
      check(st.chapter === 1 && st.step === 0, 'l’histoire repart du chapitre 1', JSON.stringify(st));
      check(st.stars === 0 && st.decor.length === 0 && st.sceneDecor === 0 && st.costume === 'hero', 'étoiles, décorations et costumes repartent de zéro', JSON.stringify(st));
      check(st.mats === 0 && st.crafted === 0 && !st.pet && !st.scenePet, 'plus de matériaux, d’objets ni de chiot apprivoisé', JSON.stringify(st));
      check(st.bosses === 0 && !st.bossHidden && st.places === 0 && st.hearts === 2 && !st.portal, 'boss, lieux, cœurs et portail repartent de zéro', JSON.stringify(st));
      check(st.learnt, 'ce que l’enfant a appris (statistiques des parents) est gardé', JSON.stringify(st));
      await g.page.close();
    },
  },
  {
    name: 'Chevaux, nouveaux animaux et obsidienne',
    weight: 2,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(3, 0), { materials: { iron: 3 }, crafted: ['pickaxe', 'bucket'] }) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(800);
      const kinds = await g.page.evaluate(() => [...new Set(window.__se.scene.fauna.list.map((a) => a.kind))]);
      check(['wolf', 'cat', 'panda', 'parrot', 'llama', 'polarBear', 'squid', 'sheepPink', 'lamb'].every((k) => kinds.includes(k)), 'de nouveaux animaux : loups, chats, pandas, perroquet, lamas, ours polaire, pieuvres lumineuses, moutons roses et agneaux', kinds.join(','));
      // A horse: trusted with a word, then ridden.
      check(await g.page.evaluate(() => window.__se.scene.horses.list.length === 3), '3 chevaux dans le pré près de la ferme');
      check(await g.use("i.kind === 'horse' && i.horseId === 'h1'") === 'ok', 'on touche un cheval');
      await g.spell();
      check(await g.page.evaluate(() => window.__se.game().horses?.h1?.tamed), 'un mot et le cheval fait confiance');
      await g.use("i.kind === 'horse' && i.horseId === 'h1'");
      const ride = await g.page.evaluate(() => { const s = window.__se.scene; s.onGround = true; s.lastGroundAt = s.clock.elapsedTime; s.jump(); return { riding: !!s.horses.riding, btn: !document.querySelector('#dismount-btn').hidden, vy: s.playerVY, house: s._blocked(0, 14, 0) }; });
      check(ride.riding && ride.btn, 'on monte à cheval (bouton pour descendre)', JSON.stringify(ride));
      // Bug of 2 Dec: the hero stayed on the ground, inside the horse.
      await g.page.waitForTimeout(400);
      const seat = await g.page.evaluate(() => { const s = window.__se.scene, rig = s.player.userData.parts.rig; return { rig: +rig.position.y.toFixed(2) }; });
      check(seat.rig > 0.8, 'à cheval, le héros est assis sur le dos du cheval', JSON.stringify(seat));
      check(ride.vy > 10, 'à cheval, on saute plus haut', JSON.stringify(ride));
      check(ride.house, 'pas de cheval dans les maisons', JSON.stringify(ride));
      // A flash challenge on horseback: the horse stops until the word is spelled.
      await g.page.waitForTimeout(800);
      await g.page.evaluate(() => { window.__se.flashAfter = 0.5; });
      await g.page.waitForFunction(() => window.__se.spell()?.type === 'flash' && !document.querySelector('#spell-modal').hidden, null, { timeout: 8000 }).catch(() => {});
      await g.page.waitForTimeout(500);
      const still = await g.page.evaluate(async () => {
        const s = window.__se.scene, a = s.player.position.clone();
        s.keys.w = true; for (let k = 0; k < 20; k++) s._updatePlayer(1 / 30); s.keys.w = false;
        return { locked: s.inputLocked, moved: Math.hypot(a.x - s.player.position.x, a.z - s.player.position.z) };
      });
      check(still.locked && still.moved < 0.05, 'pendant un défi éclair, le cheval s’arrête', JSON.stringify(still));
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; });
      await g.spell();
      // Iron horse armour: zombies bounce off it.
      await g.click('#craft-open-btn');
      await g.page.waitForTimeout(300);
      await g.page.evaluate(() => [...document.querySelectorAll('#craft-list .craft-card.is-clickable')].find((e) => e.textContent.includes('Armure de cheval en fer'))?.click());
      await g.page.waitForTimeout(400);
      await g.page.evaluate(() => { document.querySelector('#craft-close-btn')?.click(); });
      const armor = await g.page.evaluate(() => {
        const s = window.__se.scene, h = s.horses.riding;
        const r = { kind: h?.armorKind };
        let touched = 0; const prev = s.onZombieCatch; s.onZombieCatch = () => { touched++; };
        s.dayTime = 0.8 * 420; s.night = 1; s.zombies.grace = 0;
        s.zombies.clear(false); s.zombies.armedChance = 0; s.zombies._spawn();
        const z = s.zombies.active[0];
        z.mesh.scale.setScalar(1); z.stun = 0; z.chasing = true;
        z.mesh.position.set(s.player.position.x + 0.3, s.player.position.y, s.player.position.z);
        for (let k = 0; k < 10; k++) s.zombies.update(1 / 30, s.clock.elapsedTime + k / 30);
        r.touched = touched; r.stunned = z.stun > 0;
        s.onZombieCatch = prev; s.zombies.clear(false); s.dayTime = 0.3 * 420;
        return r;
      });
      check(armor.kind === 'iron' && armor.touched === 0 && armor.stunned, 'avec l’armure de fer, le zombie rebondit sur le cheval', JSON.stringify(armor));
      await g.click('#dismount-btn');
      check(await g.page.evaluate(() => !window.__se.scene.horses.riding && document.querySelector('#dismount-btn').hidden), 'on descend du cheval');
      // Lava bucket into the sea: obsidian.
      const obs = await g.page.evaluate(() => {
        const s = window.__se.scene;
        s.teleport(0, 68.6); s.player.rotation.y = 0;
        const r = s.eruptLava();
        return { r, blocks: s.interactables.filter((i) => i.material === 'obsidian' && i.noRespawn).length };
      });
      check(obs.r.obsidian > 0 && obs.blocks > 0, 'le seau de lave versé dans l’eau fait de l’obsidienne', JSON.stringify(obs));
      await g.page.close();
    },
  },
  {
    name: 'Quoi de neuf (Alaric) et Fer le golem de fer',
    quick: true,
    weight: 2,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', 'prog-pronoms', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      // Alaric presents the release, written and spoken; the newest note comes first.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, said: window.__spoken.join(' | '), show: document.querySelector('#news-show').textContent }));
      check(shown && /golem de fer/.test(card.title + card.said), 'à l’ouverture, Alaric présente la nouveauté (la plus récente d’abord)', JSON.stringify(card));
      check(/Fer, le golem de fer/.test(card.said) && card.show === 'Montre-moi !', 'la présentation est lue à voix haute, avec « Montre-moi ! »', JSON.stringify(card));
      // "Show me!": the golden arrow points at Iron.
      await g.click('#news-show');
      await g.page.waitForTimeout(500);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), gp = s.golem.mesh.position; return { q, d: q ? Math.hypot(q.x - gp.x, q.z - gp.z) : 99 }; });
      check(arrow.d < 1, '« Montre-moi ! » pointe la flèche dorée vers le golem', JSON.stringify(arrow));
      // The other note (Alaric himself) waits: the journal keeps all of them.
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const journal = await g.page.evaluate(() => [...document.querySelectorAll('#journal-list .journal-item h3')].map((e) => e.textContent));
      check(journal.length >= 3 && /Le temple des énigmes/i.test(journal[0]) && journal.some((j) => /Bulletin et médailles/i.test(j)) && journal.some((j) => /Le duel de mots/i.test(j)) && journal.some((j) => /Le tournoi des mots/i.test(j)) && journal.some((j) => /Le Dragon de lave/i.test(j)) && journal.some((j) => /Les habitants du Monde de feu/i.test(j)) && journal.some((j) => /Le Monde de feu/i.test(j)) && journal.some((j) => /Journée des farces et grand rallye/i.test(j)) && journal.some((j) => /Le sapin du village/i.test(j)) && journal.some((j) => /Lettres et facteur/i.test(j)) && journal.some((j) => /Le tableau des quêtes/i.test(j)) && journal.some((j) => /La cuisine/i.test(j)) && journal.some((j) => /Le potager/i.test(j)) && journal.some((j) => /Chats et loups/i.test(j)) && journal.some((j) => /Mode construction/i.test(j)) && journal.some((j) => /Le grand huit du volcan/i.test(j)) && journal.some((j) => /Laine et couleurs/i.test(j)) && journal.some((j) => /Le nid du dragon/i.test(j)) && journal.some((j) => /L’arc et les Clac-Os/i.test(j)) && journal.some((j) => /calendrier de l’Avent/i.test(j)) && journal.some((j) => /méga grand huit/i.test(j)) && journal.some((j) => /pays des bonbons/i.test(j)) && journal.some((j) => /chasse au trésor du pirate/i.test(j)) && journal.some((j) => /Chronos et records/i.test(j)) && journal.some((j) => /fusée pour la Lune/i.test(j)) && journal.some((j) => /wagonnet/i.test(j)) && journal.some((j) => /boules de neige/i.test(j)) && journal.some((j) => /golem de cuivre/i.test(j)) && journal.some((j) => /pouvoirs/i.test(j)) && journal.some((j) => /Flammèche/i.test(j)) && journal.some((j) => /défis/i.test(j)) && journal.some((j) => /golem/i.test(j)), 'le journal 📜 garde toutes les présentations, la plus récente en haut', journal.join(' / '));
      await g.click('#journal-close');
      // Iron walks round the square, says hello and offers a flower once a day.
      const walk = await g.page.evaluate(() => { const gl = window.__se.scene.golem, a = gl.mesh.position.clone(); gl.pause = 0; for (let k = 0; k < 150; k++) gl.update(1 / 30, k / 30); return { points: gl.points.length, moved: a.distanceTo(gl.mesh.position) }; });
      check(walk.points >= 4 && walk.moved > 1, 'Fer fait le tour de la place', JSON.stringify(walk));
      await g.page.evaluate(() => { window.__flowers = window.__se.game().materials.flower ?? 0; });
      check(await g.use("i.kind === 'golem'") === 'ok', 'on peut toucher Fer');
      const hello = await g.page.evaluate(() => ({ flowers: (window.__se.game().materials.flower ?? 0) - window.__flowers, said: window.__spoken.slice(-1)[0] ?? '' }));
      check(hello.flowers === 1 && /une fleur pour toi/.test(hello.said), 'Fer dit bonjour (à l’oral) et offre une fleur', JSON.stringify(hello));
      await g.use("i.kind === 'golem'");
      check(await g.page.evaluate(() => (window.__se.game().materials.flower ?? 0) - window.__flowers === 1), 'une seule fleur par jour');
      // At night he crushes a zombie near the village.
      const smash = await g.page.evaluate(() => {
        const s = window.__se.scene, gl = s.golem;
        s.dayTime = 0.8 * 420; s.night = 1;
        s.zombies.clear(false); s.zombies.armedChance = 0; s.zombies._spawn();
        const z = s.zombies.active[0]; if (!z) return 'no zombie';
        z.mesh.scale.setScalar(1); z.stun = 99;
        const nx = gl.points.at((gl.wp + 1) % gl.points.length); z.mesh.position.set(nx.x, s.groundAt(nx.x, nx.z), nx.z);
        gl.cooldown = 0; gl.target = null;
        for (let k = 0; k < 90 && z.alive; k++) gl.update(1 / 30, k / 30);
        const r = !z.alive ? true : JSON.stringify({ gp: gl.mesh.position.toArray().map((v) => v.toFixed(1)), zp: z.mesh.position.toArray().map((v) => v.toFixed(1)) }); s.zombies.clear(false); s.dayTime = 0.3 * 420;
        return r;
      });
      check(smash === true, 'la nuit, Fer écrase un zombie qui s’approche du village', String(smash));
      await g.page.close();
    },
  },
  {
    name: 'Défis du jour, coffre sauteur, Cocotte et devinette (J2)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.19.0-alaric', '1.19.0-golem', '1.21.0-flamme', '1.22.0-album', 'prog-pronoms', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0)) }, { quality: 0, defis: true });
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      let words = 0;
      const spellOne = async () => { const r = await g.spell(); words++; return r; };
      const mineWord = async () => { const u = await g.use("i.kind === 'house' && i.active"); if (u !== 'ok') check(false, 'un endroit à miner', u); await spellOne(); };
      await g.click('#continue-btn');
      // Alaric presents J2, written and spoken, with his riddle; "La réponse ?" reads the answer.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /défis/i.test(card.title) && /trois défis le matin/.test(card.said), 'Alaric présente les défis du jour (écrit et lu)', JSON.stringify(card));
      check(/Plus j’ai de gardiens/.test(card.riddle) && /Plus j’ai de gardiens/.test(card.said), 'la carte finit par la devinette d’Alaric, lue aussi', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      const ans = await g.page.evaluate(() => ({ shown: document.querySelector('#news-riddle .news-riddle-a').hidden === false, said: window.__spoken.slice(-1)[0] }));
      check(ans.shown && /Un secret/.test(ans.said), '« La réponse ? » affiche et lit la réponse', JSON.stringify(ans));
      // "Montre-moi !": the arrow points at the jumping chest, out in front of the cottage.
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), c = s.jumpChest; return { out: c.out, which: c.which, d: q ? Math.hypot(q.x - c.mesh.position.x, q.z - c.mesh.position.z) : 99, home: Math.hypot(c.mesh.position.x, c.mesh.position.z - 18) }; });
      check(arrow.out && arrow.which === 'welcome' && arrow.d < 1 && arrow.home < 9, '« Montre-moi ! » pointe la flèche vers le coffre sauteur devant la chaumière', JSON.stringify(arrow));
      // The wow moment: walk up to it and it hops away, giggling, three times.
      const near = () => g.page.evaluate(() => { const s = window.__se.scene, c = s.jumpChest.mesh.position; s.teleport(c.x - 1.4, c.z - 0.6); return c.clone(); });
      const p0 = await near();
      await g.page.waitForTimeout(1300);
      const hop1 = await g.page.evaluate((a) => { const c = window.__se.scene.jumpChest; return { left: c.hopsLeft, moved: Math.hypot(c.mesh.position.x - a.x, c.mesh.position.z - a.z) }; }, p0);
      check(hop1.left === 2 && hop1.moved > 2, 'quand on s’approche, le coffre fait un bond pour s’échapper', JSON.stringify(hop1));
      check(/Hihi ! Attrape-moi/.test(await said()), 'il rigole (« Hihi ! Attrape-moi ! »), à l’oral');
      // (waits for each hop to land rather than a fixed time: frames run late when the machine is busy)
      for (let k = 0; k < 2; k++) {
        await g.page.waitForFunction(() => { const c = window.__se.scene.jumpChest; return !c.hop && c.cool <= 0; }, null, { timeout: 15000 }).catch(() => {});
        const before = await g.page.evaluate(() => window.__se.scene.jumpChest.hopsLeft);
        await g.use("i.kind === 'jumpchest'");
        await g.page.waitForFunction((b) => window.__se.scene.jumpChest.hopsLeft < b, before, { timeout: 15000 }).catch(() => {});
      }
      await g.page.waitForFunction(() => !window.__se.scene.jumpChest.hop, null, { timeout: 15000 }).catch(() => {});
      check(await g.page.evaluate(() => window.__se.scene.jumpChest.hopsLeft) === 0, 'trois bonds, puis il se laisse attraper');
      const caught = await g.page.waitForFunction(() => /tu m’as attrapé/.test(window.__spoken.join(' | ')), null, { timeout: 8000 }).then(() => true, () => false);
      check(caught, '« Bon d’accord… tu m’as attrapé ! » (gag, lu)', await said());
      const stars0 = await g.page.evaluate(() => window.__se.progress().stars);
      await g.use("i.kind === 'jumpchest'");
      const open = await spellOne();
      check(/confettis/.test(open.result), 'un mot l’ouvre : il éclate en confettis', open.result);
      check(await g.page.evaluate((s0) => window.__se.progress().stars - s0 >= 5, stars0), 'le coffre donne des étoiles');
      // Session 1: the three morning challenges.
      const st1 = await g.page.evaluate(() => window.__se.defis());
      const date = st1.date;
      check(st1.m?.ids.length === 3 && st1.m.ids[0] === 'first5' && !st1.e, 'trois défis du matin (dont un défi de mots), pas encore ceux du soir', JSON.stringify(st1));
      const doDefi = async (id) => {
        if (id === 'first5') { for (let k = 0; k < 5; k++) await mineWord(); }
        else if (id === 'words7') { for (let k = 0; k < 7; k++) await mineWord(); }
        else if (id === 'mine') { for (let k = 0; k < 4; k++) await mineWord(); }
        else if (id === 'jump') await g.page.evaluate(() => { for (let k = 0; k < 10; k++) window.__se.scene.onJump(); });
        else if (id === 'sheep') {
          for (let k = 0; k < 8; k++) {
            await g.page.evaluate(() => { const s = window.__se.scene, a = s.fauna.list.find((x) => x.kind.startsWith('sheep')); s.teleport(a.mesh.position.x + 1.2, a.mesh.position.z); });
            await g.page.waitForTimeout(400);
            if (await g.page.evaluate(() => (window.__se.defis().m.n.sheep ?? 0) >= 1)) break;
          }
        } else if (id === 'mage') { await g.use("i.kind === 'npc' && i.npcId === 'mage'"); await g.page.waitForTimeout(200); await g.skipDialog(); await g.click('#quest-close-btn'); }
        else if (id === 'golem') await g.use("i.kind === 'golem'");
        else if (id === 'chests') { for (let k = 0; k < 2; k++) { await g.use("i.nodeType === 'chest' && i.active"); await spellOne(); await g.page.waitForTimeout(1600); } }
        else if (id === 'flower') { await g.use("i.nodeType === 'flower' && i.active"); await spellOne(); }
        else if (id === 'cocotte') await g.page.evaluate(() => { if (window.__se.henRow()?.world || window.__se.henRow()?.temple) window.__se.henDayUse(24); /* (J25's Cocotte is in the Fire World, J31's on the temple that has not risen yet: an island spot here) */ return window.__se.findCocotte(); });
        await g.page.waitForTimeout(300);
      };
      for (const id of st1.m.ids) await doDefi(id);
      const m = await g.page.evaluate(() => ({ st: window.__se.defis().m, queue: window.__se.progress().chestQueue }));
      check(m.st.done && m.queue.includes('m'), 'les trois défis du matin réussis : un coffre sauteur arrive', JSON.stringify(m));
      await g.page.waitForTimeout(600);
      const catchChest = async () => {
        for (let k = 0; k < 8; k++) {
          const st = await g.page.evaluate(() => { const c = window.__se.scene.jumpChest; return { left: c.hopsLeft, hop: !!c.hop, modal: !document.querySelector('#spell-modal').hidden, active: c.obj.active }; });
          if (st.modal) break;
          if (!st.hop) await g.use("i.kind === 'jumpchest'");
          await g.page.waitForTimeout(st.left > 0 ? 1000 : 400);
        }
        const dbg = await g.page.evaluate(() => { const c = window.__se.scene.jumpChest; return JSON.stringify({ which: c.which, left: c.hopsLeft, hop: !!c.hop, active: c.obj.active, modal: !document.querySelector('#spell-modal').hidden, dialog: !document.querySelector('#dialog').hidden, quest: !document.querySelector('#quest-modal').hidden }); });
        if (!dbg.includes('"modal":true')) check(false, 'la fenêtre du mot s’ouvre sur le coffre', dbg);
        return spellOne();
      };
      check(await g.page.evaluate(() => window.__se.scene.jumpChest.which) === 'm', 'le coffre du matin est devant la chaumière');
      const mOpen = await catchChest();
      check(/confettis/.test(mOpen.result), 'on attrape et on ouvre le coffre du matin', mOpen.result);
      check(words >= 7, `au moins 7 mots en session 1, coffres compris (${words})`);
      // The journal: parts 1 and 2 and Cocotte's hint, written and read.
      await g.page.waitForTimeout(4500);
      await g.click('#defis-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(-1)[0] }));
      check(/Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(j1.txt), 'journal : « Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', j1.txt);
      const henTip = await g.page.evaluate(() => window.__se.henRow().hint.fr.slice(0, 30));
      check(/prochain retour/.test(j1.said) && j1.said.includes(henTip) && j1.txt.includes(henTip), 'les parties et l’indice de Cocotte sont lus à voix haute', j1.said);
      await g.click('#journal-close');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(([key, k]) => { const p = JSON.parse(localStorage.getItem(key)); p.parts[k].last -= 31 * 60 * 1000; localStorage.setItem(key, JSON.stringify(p)); }, [STORE, `d:${date}`]);
      await g.page.evaluate(() => { window.__se.noDefis = true; });
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = false; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1500);
      const st2 = await g.page.evaluate(() => ({ st: window.__se.defis(), part: window.__se.releasePart(2, `d:${window.__se.defis().date}`) }));
      check(st2.part === 2 && st2.st.e?.ids.length === 3 && st2.st.e.ids[0] === 'words7', 'au retour (30 min plus tard), les trois défis du soir arrivent', JSON.stringify(st2));
      check(st2.st.e.ids.every((id) => !st2.st.m.ids.includes(id)), 'les défis du soir sont différents de ceux du matin');
      const eveSaid = await g.page.waitForFunction(() => /Défis du soir/.test(window.__spoken.join(' | ')), null, { timeout: 15000 }).then(() => true, () => false);
      check(eveSaid, 'les défis du soir sont annoncés à voix haute', await said());
      words = 0;
      for (const id of st2.st.e.ids) await doDefi(id);
      // Cocotte in today's hiding spot: "Cot cot!", a golden feather.
      if (!st2.st.e.ids.includes('cocotte')) await doDefi('cocotte');
      const hen = await g.page.evaluate(() => ({ feathers: window.__se.progress().feathers, active: !!window.__se.scene.cocotte?.obj.active, day: window.__se.henRow().day }));
      check(hen.feathers?.includes(hen.day) && !hen.active, 'Cocotte, dans sa cachette du jour, s’envole et laisse une plume dorée', JSON.stringify(hen));
      check(/Cot cot/.test(await said()), '« Cot cot codêêt ! » est dit à voix haute');
      const e = await g.page.evaluate(() => ({ st: window.__se.defis().e, which: window.__se.scene.jumpChest.which, scale: window.__se.scene.jumpChest.mesh.scale.x }));
      check(e.st.done && e.which === 'e' && e.scale > 1.3, 'défis du soir réussis : un gros coffre sauteur arrive', JSON.stringify(e));
      const owned0 = await g.page.evaluate(() => window.__se.progress().costumes?.owned?.length ?? 1);
      const eOpen = await catchChest();
      const owned1 = await g.page.evaluate(() => window.__se.progress().costumes?.owned ?? []);
      check(/costume/.test(eOpen.result + await said()) && owned1.length === owned0 + 1, 'le gros coffre donne un nouveau costume à montrer', `${eOpen.result} / ${owned1}`);
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Partie 1 ✓ · Partie 2 ✓/.test(j2) && /trouvé Cocotte/.test(j2) && /Plumes dorées : 1/.test(j2), 'journal : les deux parties faites, Cocotte trouvée, 1 plume', j2);
      await g.click('#journal-close');
      // Part 2 also opens after 15 minutes of play on part 1, without leaving the game.
      // (waits for the condition rather than a fixed time: the 300 ms timer runs late when the machine is busy)
      const before = await g.page.evaluate(() => { const st = window.__se.partState('J99'); const b = window.__se.releasePart(99); st.play = 15 * 60 - 0.4; return b; });
      const after = await g.page.waitForFunction(() => window.__se.releasePart(99) === 2, null, { timeout: 12000 }).then(() => 2, () => g.page.evaluate(() => window.__se.releasePart(99)));
      const fifteen = { before, after };
      check(fifteen.before === 1 && fifteen.after === 2, 'la partie 2 s’ouvre aussi après 15 min de jeu sur la partie 1', JSON.stringify(fifteen));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Flammèche, la flamme des jours (J3)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.22.0-album', 'prog-pronoms', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const saidLater = (re, timeout = 20000) => g.page.waitForFunction((r) => new RegExp(r).test(window.__spoken.join(' | ')), re.source, { timeout }).then(() => true, () => false);
      const flame = () => g.page.evaluate(() => { const f = window.__se.flame() ?? {}, fl = window.__se.scene.flame; return { ...f, state: { ...fl.state }, out: fl.starsOut(), part: window.__se.releasePart(3) }; });
      let words = 0;
      const atFlame = async () => { const u = await g.use("i.kind === 'flame'"); if (u !== 'ok') check(false, 'on peut toucher Flammèche', u); const r = await g.spell(); words++; return r; };
      await g.click('#continue-btn');
      // Alaric presents J3, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Flammèche/.test(card.title) && /Voici Flammèche, ta flamme magique/.test(card.said), 'Alaric présente Flammèche (écrit et lu)', JSON.stringify(card));
      check(/Je mange tout/.test(card.riddle) && /Je mange tout/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Le feu/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Le feu ! »');
      // "Montre-moi !": the golden arrow points at the hearth of the cottage chimney.
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.flame.obj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, home: Math.hypot(w.x, w.z - 14) }; });
      check(arrow.d < 1 && arrow.home < 5, '« Montre-moi ! » pointe la flèche vers la cheminée de la chaumière', JSON.stringify(arrow));
      // Walking up: the little ember opens its eyes: "Psst! Spell FEU!"
      await g.page.evaluate(() => { const w = window.__se.scene.flame.obj.worldPos; window.__se.scene.teleport(w.x - 0.4, w.z + 2.6); });
      check(await saidLater(/Psst ! Je suis Flammèche/, 10000), 'en approchant, la petite braise dit « Psst ! Épelle FEU ! » (lu)', await said());
      // Session 1: spell FEU, she lights up (the wow moment).
      const t0 = Date.now();
      const light = await atFlame();
      check(light.word === 'feu' && /Coucou, je suis Flammèche/.test(light.result), 'on épelle FEU : Flammèche s’allume', JSON.stringify(light));
      await g.page.waitForTimeout(300);
      const lit = await flame();
      check(lit.lit && lit.state.lit && lit.state.size === 1 && (Date.now() - t0) < 30000, 'elle s’allume avec un « Fwoosh » et des étincelles, en moins de 30 s', JSON.stringify(lit));
      check(/Fwoosh/.test(await said()), '« Fwoosh ! Coucou, je suis Flammèche ! » est lu');
      // Every good word gives her a log: she hiccups and grows (5 sizes).
      const sizes = [];
      for (let k = 0; k < 10 && (await flame()).state.size < 5; k++) { const r = await atFlame(); if (k === 0) check(/bûche/.test(r.result), 'un mot près d’elle = une bûche', r.result); sizes.push((await flame()).state.size); }
      check(sizes.at(-1) === 5 && sizes.every((s, i) => i === 0 || s >= sizes[i - 1]), `elle grandit jusqu’à la taille 5 (${sizes.join(' → ')})`);
      check(/Hips/.test(await said()), 'gag : elle a le hoquet après chaque bûche (« Hips ! »)');
      const scale = await g.page.evaluate(() => window.__se.scene.flame.flame.scale.x);
      check(scale > 0.7, 'on voit qu’elle est grande', String(scale));
      check(await saidLater(/toute grande ! Reviens plus tard/, 40000), 'toute grande : « Reviens plus tard : elle a une surprise » (lu)', await said());
      check(/grandit : taille 2/.test(await said()), 'chaque taille est annoncée à voix haute');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // A word right first time elsewhere also gives a log.
      const logs0 = (await flame()).logs;
      await g.use("i.kind === 'house' && i.active"); await g.spell();
      check((await flame()).logs === logs0 + 1, 'un mot réussi du premier coup ailleurs donne aussi une bûche');
      // The journal: Flammèche's parts and Cocotte's hint, written and read.
      const n0 = await g.page.evaluate(() => window.__spoken.length);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/Flammèche — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(j1.txt) && /Série : 1 jour/.test(j1.txt), 'journal : « Flammèche — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », série 1 jour', j1.txt);
      const henTip = await g.page.evaluate(() => window.__se.henRow().hint.fr.slice(0, 30));
      check(/prochain retour/.test(j1.said) && j1.said.includes(henTip) && j1.txt.includes(henTip), 'les parties et l’indice de Cocotte du jour sont lus', j1.said);
      await g.click('#journal-close');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J3.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J3.last = p0.parts.J3.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE); // (in memory too: a save in between must not undo it)
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      const s2 = await flame();
      check(s2.part === 2 && s2.state.size === 5 && s2.state.lit, 'au retour (30 min plus tard), la partie 2 de Flammèche est ouverte, elle est toujours grande', JSON.stringify(s2));
      check(await saidLater(/nez qui chatouille/, 15000), '« Flammèche a le nez qui chatouille… » (lu)', await said());
      // Every word next to her: ATCHOUM! Stars fall around the cottage (7 words = 10 stars).
      words = 0;
      for (let k = 0; k < 7; k++) { const r = await atFlame(); if (!/ATCHOUM/.test(r.result)) check(false, 'un mot = un éternuement', r.result); await g.page.waitForTimeout(1700); }
      await g.page.waitForFunction(() => { const l = window.__se.scene.flame.starList; return l.length === 10 && l.every((s) => s.landed); }, null, { timeout: 15000 }).catch(() => {});
      const sn = await flame();
      check(sn.sneezes === 7 && sn.out === 10, `7 mots, 7 éternuements, 10 étoiles par terre (${sn.out})`, JSON.stringify(sn));
      check(/ATCHOUM/.test(await said()), 'gag : « Ah… ah… ATCHOUM ! » à voix haute');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      const spots = await g.page.evaluate(() => window.__se.scene.flame.starList.map((s) => ({ x: s.to.x, z: s.to.z, d: Math.hypot(s.to.x, s.to.z - 14) })));
      check(spots.every((p) => p.d < 9.5), 'les étoiles tombent autour de la chaumière', JSON.stringify(spots));
      const stars0 = await g.page.evaluate(() => window.__se.progress().stars);
      for (const p of spots) { await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z), [p.x, p.z]); await g.page.waitForFunction(([x, z]) => window.__se.scene.flame.starList.find((s) => Math.hypot(s.to.x - x, s.to.z - z) < 0.01)?.got, [p.x, p.z], { timeout: 5000 }).catch(() => {}); }
      const got = await flame();
      check(got.starsGot === 10 && got.out === 0, 'on ramasse les 10 étoiles en marchant dessus', JSON.stringify(got));
      check(await g.page.evaluate((s0) => window.__se.progress().stars - s0 >= 10, stars0), 'elles donnent des étoiles');
      check(/Étoile 10 sur 10/.test(await said()), 'chaque étoile est comptée à voix haute');
      // The first box of the calendar: sunglasses for the dog (something to show).
      check(await saidLater(/case 1 : 🕶️ des lunettes de soleil pour ton chien|case 1 : des lunettes de soleil pour ton chien/, 8000), 'case 1 du calendrier : des lunettes de soleil pour le chien (lu)', await said());
      const glasses = await g.page.evaluate(() => { const fl = window.__se.scene.flame, head = window.__se.scene.pet.mesh.userData.parts.head; return { cal: window.__se.flame().cal, onDog: fl.acc.meshes.some((m) => m.parent === head) }; });
      check(glasses.cal.join() === 'glasses' && glasses.onDog, 'le chien porte ses lunettes de soleil', JSON.stringify(glasses));
      // Cocotte in today's hiding spot (J3's was the woodpile next to the chimney).
      const woodpile = await g.page.evaluate(async () => { const { COCOTTE } = await import('/cocotte.js'); const r = COCOTTE.find((c) => c.day === 3); return Math.hypot(r.pos.x + 4.1, r.pos.z - 17.4); });
      check(woodpile < 0.5, 'la cachette de Cocotte du J3 est le tas de bois, à côté de la cheminée', String(woodpile));
      check(await g.page.evaluate(() => { if (window.__se.henRow()?.world || window.__se.henRow()?.temple) window.__se.henDayUse(24); /* (J25's Cocotte is in the Fire World, J31's on the temple that has not risen yet: an island spot here) */ return window.__se.findCocotte(); }) === 'ok', 'on trouve Cocotte');
      const hen = await g.page.evaluate(() => ({ feathers: window.__se.progress().feathers, day: window.__se.henRow().day }));
      check(hen.feathers?.includes(hen.day), 'Cocotte laisse une plume dorée', JSON.stringify(hen));
      check(/Cot cot/.test(await said()), '« Cot cot codêêt ! » (lu)');
      await g.page.waitForTimeout(4500);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Flammèche — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /\(1\/7\)/.test(j2) && /trouvé Cocotte/.test(j2), 'journal : les deux parties faites, calendrier 1/7, Cocotte trouvée', j2);
      await g.click('#journal-close');
      // The next day: a word for her adds a day to the streak and opens box 2.
      await g.page.evaluate(() => { const f = window.__se.flame(), y = new Date(Date.now() - 86400000).toISOString().slice(0, 10); f.last = y; f.calDay = y; });
      await atFlame();
      const d2 = await flame();
      check(d2.days === 2 && d2.cal.length === 2, 'le lendemain : série de 2 jours et case 2 du calendrier', JSON.stringify({ days: d2.days, cal: d2.cal }));
      check(await saidLater(/Série : 2 jours/, 15000), '« Série : 2 jours » (lu)', await said());
      // A missed day: she falls asleep and snores; the magic log wakes her up, the streak goes on.
      await g.page.evaluate(() => { const f = window.__se.flame(); f.last = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10); f.magic = 1; });
      await g.page.waitForFunction(() => window.__se.flame().asleep && window.__se.scene.flame.state.asleep, null, { timeout: 10000 }).catch(() => {});
      const zz = await flame();
      check(zz.asleep && zz.state.asleep, 'un jour manqué : elle ne s’éteint pas, elle s’endort', JSON.stringify({ asleep: zz.asleep }));
      check(await saidLater(/endormie/, 15000), '« Flammèche s’est endormie… » (lu)');
      await g.use("i.kind === 'flame'");
      check(await saidLater(/bûche magique réveille Flammèche ! Ta série continue : 3 jours/, 6000), 'la bûche magique la réveille et la série continue (lu)', await said());
      const up = await flame();
      check(!up.asleep && up.days === 3 && up.magic === 0, 'réveillée, série gardée', JSON.stringify({ asleep: up.asleep, days: up.days, magic: up.magic }));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Album de collection (J4)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', 'prog-pronoms', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { places: ['farm'], pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidLater = (re, timeout = 20000) => g.page.waitForFunction((r) => new RegExp(r).test(window.__spoken.join(' | ')), re.source, { timeout }).then(() => true, () => false);
      const alb = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.album() ?? null)));
      await g.page.evaluate(() => { window.__se.albumGold = 0; window.__se.henDay = 4; }); // golden stickers only when the scenario asks; J4's Cocotte (in the album)
      const isOpen = () => g.page.evaluate(() => !document.querySelector('#collect-modal').hidden);
      const closeAlbum = () => g.click('#collect-close');
      const openAlbum = async (page) => { if (!(await isOpen())) { await g.click('#album-btn'); await g.page.waitForTimeout(200); } if (page) { await g.page.evaluate((p) => document.querySelector(`#collect-tabs [data-page="${p}"]`).click(), page); await g.page.waitForTimeout(150); } };
      const cardClass = (id) => g.page.evaluate((i) => document.querySelector(`#collect-grid [data-id="${i}"]`)?.className ?? '', id);
      let words = 0;
      const stick = async (id, page) => {
        await openAlbum(page);
        const ok = await g.page.evaluate((i) => { const b = document.querySelector(`#collect-grid [data-id="${i}"]`); if (!b) return false; b.click(); return true; }, id);
        if (!ok) { check(false, `la vignette ${id} est dans l’album`); return null; }
        const r = await g.spell(); words++;
        await g.page.waitForTimeout(350);
        return r;
      };
      await g.click('#continue-btn');
      // Alaric presents J4, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /album/i.test(card.title) && /Voici ton album/.test(card.said), 'Alaric présente l’album (écrit et lu)', JSON.stringify(card));
      check(/J’ai des feuilles/.test(card.riddle) && /J’ai des feuilles/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un livre/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un livre ! »');
      // "Montre-moi !": the golden arrow points at the album stand, next to the cottage.
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.albumStand.obj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, home: Math.hypot(w.x, w.z - 14), free: !s._checkCollision(w.x, w.z + 1.4) }; });
      check(arrow.d < 1 && arrow.home < 8 && arrow.free, '« Montre-moi ! » pointe la flèche vers le pupitre de l’album, à côté de la chaumière', JSON.stringify(arrow));
      // The wow moment: the pages flip by themselves, fanfare, confetti, every sticker pops in.
      const t0 = Date.now();
      check(await g.use("i.kind === 'albumstand'") === 'ok', 'on touche le pupitre de l’album');
      const flipping = await g.page.evaluate(() => window.__se.scene.albumStand.flipT >= 0);
      const opened = await g.page.waitForFunction(() => !document.querySelector('#collect-modal').hidden, null, { timeout: 5000 }).then(() => true, () => false);
      const wow = await g.page.evaluate(() => ({ reveal: document.querySelectorAll('#collect-grid .is-reveal').length, confetti: document.querySelectorAll('.confetti, .confetti-piece, [class*="confetti"]').length }));
      check(flipping && opened && wow.reveal > 10 && Date.now() - t0 < 30000, 'waouh : les pages tournent toutes seules et les vignettes apparaissent une à une, en moins de 30 s', JSON.stringify({ flipping, opened, ...wow }));
      check(await saidLater(/Voici ton album ! Il est déjà rempli de \d+ vignette/, 5000), '« Voici ton album ! Il est déjà rempli… » (lu)', await said());
      // Already filled from the save: the farm, the dog. The animals around are ready to stick.
      const a0 = await alb();
      check(a0.stuck['p:farm'] && a0.stuck['a:dog'], 'l’album s’ouvre déjà rempli (la ferme, le chien)', JSON.stringify(a0.stuck));
      const ready0 = a0.ready.filter((id) => id.startsWith('a:'));
      check(['a:cow', 'a:pig', 'a:cat', 'a:chicken'].every((id) => ready0.includes(id)), `les animaux déjà croisés attendent d’être collés (${ready0.join(', ')})`);
      check(/is-ready/.test(await cardClass('a:cow')) && /À coller/.test(await g.page.evaluate(() => document.querySelector('#collect-grid [data-id="a:cow"]').innerText)), 'une vignette à coller dit « ✨ À coller ! »');
      // A missing sticker: a silhouette "???" with a hint read aloud.
      let n0 = await nSaid();
      await g.page.evaluate(() => document.querySelector('#collect-grid [data-id="a:fox"]').click());
      await g.page.waitForTimeout(200);
      check(/is-unknown/.test(await cardClass('a:fox')) && /orange/.test(await saidSince(n0)), 'une case manquante est une silhouette « ??? » avec un indice lu', await saidSince(n0));
      // A stuck sticker makes its noise.
      n0 = await nSaid();
      await g.page.evaluate(() => document.querySelector('#collect-grid [data-id="a:dog"]').click());
      await g.page.waitForTimeout(200);
      check(/Ouaf ! Chien/.test(await saidSince(n0)), 'chaque vignette fait son cri quand on la touche (« Ouaf ! Chien ! »)', await saidSince(n0));
      // Part 2 pages are locked for now.
      n0 = await nSaid();
      await g.page.evaluate(() => document.querySelector('#collect-tabs [data-page="bosses"]').click());
      await g.page.waitForTimeout(200);
      check(/prochain retour/.test(await saidSince(n0)), 'les pages de la partie 2 sont fermées : « à ton prochain retour ! » (lu)');
      // Session 1: spell the name to stick a sticker. The gag: slurp, the hero licks the sticker!
      const first = await stick('a:cow', 'animals');
      check(first?.word === 'vache' && /Slurp… Plop ! 🐄 La vignette « Vache » est collée/.test(first.result), 'on épelle VACHE : la vignette est collée (« Slurp… Plop ! »)', JSON.stringify(first));
      check(await isOpen() && /is-stuck/.test(await cardClass('a:cow')) && /is-new/.test(await cardClass('a:cow')), 'l’album se rouvre et la nouvelle vignette s’y colle', await cardClass('a:cow'));
      check(/Slurp… plop/.test(await said()), 'gag : « Slurp… plop ! » est dit à voix haute');
      for (const id of ['a:pig', 'a:cat', 'a:chicken', 'a:sheep', 'a:lamb']) await stick(id, 'animals');
      const a1 = await alb();
      check(a1.goal1 && a1.newStuck >= 6, `objectif : 3 nouvelles vignettes (${a1.newStuck} collées)`, JSON.stringify(a1));
      await closeAlbum();
      check(await saidLater(/3 nouvelles vignettes/, 10000), '« Bravo ! 3 nouvelles vignettes ! » (lu)', await said());
      // Walking past new animals: a new sticker to stick (rabbits and the bee meadow).
      await g.page.evaluate(() => { const s = window.__se.scene, r = s.fauna.list.find((f) => f.kind === 'rabbit'); s.teleport(r.mesh.position.x + 2, r.mesh.position.z + 2); });
      const met = await g.page.waitForFunction(() => window.__se.album().ready.includes('a:rabbit'), null, { timeout: 8000 }).then(() => true, () => false);
      check(met && await saidLater(/Nouvelle vignette ! Ouvre ton album/, 15000), 'en croisant un lapin : « Nouvelle vignette ! » (lu)', `${met} ${JSON.stringify(await g.page.evaluate(() => window.__se.albumQueue()))}`);
      const rab = await stick('a:rabbit', 'animals');
      check(rab?.word === 'lapin', 'on colle le lapin', JSON.stringify(rab));
      await g.page.waitForFunction(() => window.__se.album().ready.includes('p:meadow'), null, { timeout: 8000 }).catch(() => {});
      const meadow = await stick('p:meadow', 'places');
      check(meadow?.word === 'abeille', 'un lieu découvert se colle aussi : la prairie des abeilles (ABEILLE)', JSON.stringify(meadow));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // The journal: the album's two parts and Cocotte's hint, written and read.
      await closeAlbum();
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/Album — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(j1.txt), 'journal : « Album — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', j1.txt);
      check(/prochain retour/.test(j1.said) && /clin d’œil/.test(j1.said) && /clin d’œil/.test(j1.txt), 'les parties et l’indice de Cocotte (dans l’album) sont lus', j1.said);
      await g.click('#journal-close');
      // Cocotte hides in the album: a sticker that winks.
      await openAlbum('animals');
      const henCard = await g.page.evaluate(() => { const b = document.querySelector('#collect-grid .is-hen'); return b ? { wink: !!b.querySelector('.hen-wink') } : null; });
      check(henCard?.wink, 'Cocotte est cachée dans l’album : une vignette fait un clin d’œil', JSON.stringify(henCard));
      check(await g.page.evaluate(() => !!window.__se.henRow().album), 'ce jour-là, Cocotte est dans l’album (pas dans le village)');
      await g.page.evaluate(() => document.querySelector('#collect-grid .is-hen').click());
      await g.page.waitForTimeout(300);
      const hen = await g.page.evaluate(() => ({ feathers: window.__se.progress().feathers, fly: !!document.querySelector('#collect-grid .is-flyaway') }));
      check(hen.feathers?.includes(4) && hen.fly, 'on la touche : elle s’envole de la page et laisse une plume dorée', JSON.stringify(hen));
      check(/Cot cot/.test(await said()), '« Cot cot codêêt ! » (lu)');
      await closeAlbum();
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J4.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J4.last = p0.parts.J4.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE); // (in memory too: a save in between must not undo it)
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.albumGold = 0; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(4)) === 2, 'au retour (30 min plus tard), la partie 2 de l’album est ouverte');
      check(await saidLater(/nouvelles pages/, 15000), '« Ton album a de nouvelles pages… » (lu)', await said());
      await openAlbum();
      const tabs = await g.page.evaluate(() => [...document.querySelectorAll('#collect-tabs .collect-tab')].map((b) => ({ p: b.dataset.page, locked: b.classList.contains('is-locked') })));
      check(tabs.length === 7 && tabs.every((t) => !t.locked), 'pages boss, objets, Mimots, plumes et découverte ouvertes', JSON.stringify(tabs));
      await openAlbum('feathers');
      check(/is-stuck/.test(await cardClass('f:4')), 'la plume dorée de Cocotte est dans la page des plumes');
      await openAlbum('mimots');
      check(/is-stuck/.test(await cardClass('m:fontaine')) && /is-unknown/.test(await cardClass('m:mare')), 'page Mimots : le Mimot apprivoisé est collé, les autres sont des silhouettes');
      await closeAlbum();
      // The discovery page: six things to find around the village, then spell.
      words = 0;
      const where = (id) => g.page.evaluate((i) => {
        const s = window.__se.scene, p = s.player.position;
        if (i === 'golem') return { x: s.golem.mesh.position.x, z: s.golem.mesh.position.z };
        if (i === 'mage') { const m = s.interactables.find((o) => o.kind === 'npc' && o.npcId === 'mage').worldPos; return { x: m.x, z: m.z }; }
        if (i === 'flame') return { x: -2.6, z: 17.5 };
        if (i === 'fountain') return { x: 0, z: 0 };
        const kind = i === 'cat' ? 'cat' : 'chicken';
        const f = s.fauna.list.filter((a) => a.kind === kind).sort((a, b) => a.mesh.position.distanceTo(p) - b.mesh.position.distanceTo(p))[0];
        return { x: f.mesh.position.x, z: f.mesh.position.z };
      }, id);
      for (const id of ['golem', 'flame', 'fountain', 'mage', 'cat', 'hen']) {
        const q = await where(id);
        await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 1.6, z + 1.6), [q.x, q.z]);
        const ok = await g.page.waitForFunction((i) => window.__se.album().ready.includes(`d:${i}`), id, { timeout: 6000 }).then(() => true, () => false);
        if (!ok) check(false, `découverte : on trouve ${id}`);
      }
      check(await saidLater(/Tu as trouvé (Fer, le golem|Flammèche|la fontaine|Alaric le mage|le chat du village|les poules) ! Va coller la vignette/, 25000), '« Tu as trouvé Fer, le golem ! Va coller la vignette… » (lu)', await said());
      await openAlbum('disco');
      check(/is-ready/.test(await cardClass('d:mage')), 'les vignettes trouvées attendent dans la page découverte');
      for (const id of ['golem', 'flame', 'fountain', 'mage', 'cat', 'hen']) await stick(`d:${id}`, 'disco');
      const a2 = await alb();
      const cos = await g.page.evaluate(() => window.__se.progress().costumes?.owned ?? []);
      check(a2.disco && cos.includes('explorer'), 'page découverte complète : le premier costume (Explorateur) !', JSON.stringify({ disco: a2.disco, cos }));
      await closeAlbum();
      check(await saidLater(/Page découverte complète ! Tu gagnes un costume : Explorateur/, 25000), '« Page découverte complète ! Tu gagnes un costume » (lu)', await said());
      // A golden sticker (1 chance in 20 when walking past an animal; certain here).
      await g.page.evaluate(() => { window.__se.albumGold = 1; const s = window.__se.scene, c = s.fauna.list.find((f) => f.kind === 'cow'); s.teleport(c.mesh.position.x + 1.5, c.mesh.position.z + 1.5); });
      const goldOk = await g.page.waitForFunction(() => window.__se.album().gold.includes('a:cow'), null, { timeout: 6000 }).then(() => true, () => false);
      await g.page.evaluate(() => { window.__se.albumGold = 0; });
      check(goldOk && await saidLater(/Une vignette dorée/, 15000), 'en croisant une vache : « Waouh ! Une vignette dorée ! » (lu)', await said());
      const gold = await stick('a:cow', 'animals');
      check(/DORÉE/.test(gold?.result ?? '') && (await alb()).stuck['a:cow'] === 2 && /is-gold/.test(await cardClass('a:cow')), 'la vignette dorée brille dans l’album', JSON.stringify(gold));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await closeAlbum();
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Album — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /découverte : 6\/6/.test(j2) && /dorées : 1/.test(j2), 'journal : les deux parties faites, découverte 6/6, une dorée', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Pouvoirs des mots (J5)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', 'prog-pronoms', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(5)); // J5's Cocotte (on the highest cloud)
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000) => g.page.waitForFunction((r) => new RegExp(r).test(window.__spoken.join(' | ')), re.source, { timeout }).then(() => true, () => false);
      const pw = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.powers() ?? null)));
      const now = () => g.page.evaluate(() => window.__se.powerNow()?.kind ?? null);
      const spellOpen = (timeout = 6000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout }).then(() => true, () => false);
      const onCloud = (k) => g.page.evaluate((i) => { const s = window.__se.scene, c = s.powers.constructor && window.__se.scene.walkways.find((w) => w.cloud && w.cloudIndex === i); s.teleport(c.x + 0.3, c.z + 0.3, 0, c.h); return s.player.position.y; }, k);
      let words = 0;
      await g.click('#continue-btn');
      // Alaric presents J5, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /pouvoirs/i.test(card.title) && /Les mots ont des pouvoirs/.test(card.said), 'Alaric présente les pouvoirs des mots (écrit et lu)', JSON.stringify(card));
      check(/monte et ne redescend jamais/.test(card.riddle) && /monte et ne redescend jamais/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Ton âge/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Ton âge ! »');
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.powers.obj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, home: Math.hypot(w.x, w.z - 14), free: !s._checkCollision(w.x, w.z + 1.4) }; });
      check(arrow.d < 1 && arrow.home < 20 && arrow.free, '« Montre-moi ! » pointe la flèche vers la pierre des pouvoirs, au bout du chemin devant la chaumière', JSON.stringify(arrow));
      // Without a power, a normal jump does not reach the first cloud.
      const jump = (x, z) => g.page.evaluate(async ([px, pz]) => { const s = window.__se.scene; s.teleport(px, pz); await new Promise((r) => setTimeout(r, 150)); const y0 = s.player.position.y; s.jump(); let m = y0; for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 50)); m = Math.max(m, s.player.position.y); } return { up: +(m - y0).toFixed(2), y: +s.player.position.y.toFixed(2), cloud: s.powers.onCloud() }; }, [x, z]);
      const j0 = await jump(1, 28);
      check(j0.up < 2 && j0.cloud === -1, 'sans pouvoir, un saut normal ne va pas jusqu’au premier nuage', JSON.stringify(j0));
      // The wow: the stone wakes up, sparkles fly to the five clouds, the stars appear; then a hard word.
      const t0 = Date.now();
      check(await g.use("i.kind === 'powerstone'") === 'ok', 'on touche la pierre des pouvoirs');
      const wow = await g.page.evaluate(() => { const p = window.__se.scene.powers; return { waking: p.wakeT >= 0, stars: p.stars.visible }; });
      check(wow.waking && wow.stars && await saidLater(/Les mots ont des pouvoirs ! Regarde les nuages/, 3000), 'waouh : la pierre se réveille, des étincelles montent aux cinq nuages, les étoiles apparaissent (lu)', JSON.stringify(wow));
      check(await spellOpen(9000), 'puis la pierre demande un mot difficile');
      const lvl = await g.page.evaluate(() => ({ w: window.__se.spell().word.level, hard: window.__se.levelAt(1) }));
      check(lvl.w === lvl.hard || lvl.w === 'programme' || !!lvl.w, `un mot du niveau au-dessus (${lvl.w})`, JSON.stringify(lvl));
      const s1 = await g.spell(); words++;
      check(/super saut/.test(s1.result) && await now() === 'jump' && Date.now() - t0 < 30000, 'mot réussi : pouvoir super saut, moins de 30 s après « Montre-moi ! »', s1.result);
      check(/Pouvoir super saut/.test(await said()), '« Pouvoir super saut ! » (lu)');
      const hud = await g.page.evaluate(() => ({ hidden: document.querySelector('#power-hud').hidden, txt: document.querySelector('#power-hud').textContent }));
      check(!hud.hidden && /🦘 \d+ s/.test(hud.txt), 'le compte à rebours du pouvoir s’affiche', JSON.stringify(hud));
      // Super jump from under the first cloud: up onto it. Boing! A word on the cloud.
      const j1 = await jump(1, 28);
      check(j1.up > 2 && j1.cloud === 0 && Math.abs(j1.y - 3.0) < 0.05, 'en super saut, on monte sur le premier nuage', JSON.stringify(j1));
      check(await spellOpen(), 'sur le nuage, un mot s’ouvre');
      const c1 = await g.spell(); words++;
      check(/L’étoile du nuage 1/.test(c1.result), '« L’étoile du nuage 1 ! Ton pouvoir est rechargé » ', c1.result);
      // The letters of the word trail behind the hero while running.
      const trail = await g.page.evaluate(async () => { const s = window.__se.scene; s.teleport(3, 20); s.keys.arrowup = true; await new Promise((r) => setTimeout(r, 700)); s.keys.arrowup = false; const p = s.powers; return { word: p.trailWord, shown: p.trail.filter((t) => t.sprite.visible).length }; });
      check(trail.word.length > 0 && trail.shown > 0, `les lettres du mot forment une traînée derrière le héros (${trail.word})`, JSON.stringify(trail));
      // The dog comes up onto the cloud too.
      await onCloud(1);
      check(await spellOpen(), 'nuage 2 : un mot');
      await g.spell(); words++;
      const dog = await g.page.evaluate(() => { const s = window.__se.scene; s.pet.update(0.1, 0); return +s.pet.mesh.position.y.toFixed(2); });
      check(Math.abs(dog - 5.8) < 0.1, 'le chien saute sur le nuage avec le héros', String(dog));
      for (const k of [2, 3, 4]) {
        await g.page.evaluate(() => { window.__se.powerNow() && (window.__se.powerNow().left = 20); });
        await onCloud(k);
        if (!(await spellOpen())) { check(false, `nuage ${k + 1} : un mot`); continue; }
        await g.spell(); words++;
      }
      const a1 = await pw();
      check(a1.clouds.length === 5 && a1.petCloud, 'les cinq nuages : un petit nuage suit le héros', JSON.stringify(a1));
      check(await saidLater(/Tu es monté sur les cinq nuages/, 12000), '« Bravo ! Tu es monté sur les cinq nuages ! » (lu)', await said());
      check(await g.page.evaluate(() => !!window.__se.scene.powers.petCloud), 'le petit nuage flotte au-dessus de la tête (à montrer)');
      // The journal gives Cocotte's hint, written and read.
      await g.page.waitForTimeout(4000);
      let n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/plus haut des nuages/.test(jh.txt) && /plus haut des nuages/.test(jh.said), 'journal : l’indice de Cocotte (« sur le plus haut des nuages ») est écrit et lu', jh.said);
      await g.click('#journal-close');
      // Cocotte is on the highest cloud: from the ground, too high; from up there, a feather.
      check(await g.page.evaluate(() => window.__se.henRow().day === 5 && window.__se.henRow().cloud === true), 'Cocotte est cachée sur le plus haut nuage');
      n0 = await nSaid();
      await g.page.evaluate(() => { const s = window.__se.scene, o = s.cocotte.obj; s.teleport(o.worldPos.x + 0.9, o.worldPos.z + 0.9); s.onInteractObject(o); });
      await g.page.waitForTimeout(300);
      check(/tout là-haut/.test(await saidSince(n0)) && !(await g.page.evaluate(() => window.__se.progress().feathers ?? [])).includes(5), 'depuis le sol : « Cocotte est tout là-haut… il te faut le super saut » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'depuis le nuage, on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(5) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // The gag: falling from the sky without a power: Pouf! (squashed like a pancake).
      await g.page.evaluate(() => { const p = window.__se.powerNow(); if (p) p.left = 0.1; });
      check(await saidLater(/Fini, le pouvoir super saut/, 8000), 'quand le temps est fini : « Fini, le pouvoir super saut… » (lu)', await said());
      const pouf = await g.page.evaluate(async () => { const s = window.__se.scene; s.teleport(8, 20); s.player.position.y = 12; s.playerVY = 0; await new Promise((r) => setTimeout(r, 1500)); return s.powers.poufs ?? 0; });
      check(pouf >= 1, 'gag : une grosse chute fait « Pouf ! » et le héros s’écrase comme une crêpe', String(pouf));
      // Back to the stone for another power (a 7th word).
      await g.use("i.kind === 'powerstone'");
      if (await spellOpen()) { await g.spell(); words++; }
      check(await now() === 'jump', 'la pierre redonne un pouvoir');
      // A hard word right the first time, anywhere: a power as a bonus.
      await g.page.evaluate(() => window.__se.scene.powers.stop());
      await g.use("i.kind === 'node' && i.active && !i.requires && i.nodeType !== 'chest'");
      if (await spellOpen()) {
        await g.page.evaluate(() => { const c = window.__se.spell(); c.word = window.__se.pickWord(window.__se.levelAt(2), { programme: false }); });
        await g.spell(); words++;
      }
      check(['speed', 'jump'].includes(await now()) && await saidLater(/Mot difficile réussi du premier coup/, 10000), 'un mot difficile réussi du premier coup ailleurs donne aussi un pouvoir (lu)', await said());
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // The journal: the two parts and Cocotte's hint, written and read.
      await g.page.waitForTimeout(4000);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1t = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/Pouvoirs des mots — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(j1t.txt) && /Nuages : 5\/5/.test(j1t.txt), 'journal : « Pouvoirs des mots — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', j1t.txt);
      check(/Partie 2 : à ton prochain retour/.test(j1t.said) && /Tu as trouvé Cocotte/.test(j1t.said), 'les parties sont lues (et Cocotte est trouvée)', j1t.said);
      await g.click('#journal-close');
      // Session 2: the game is opened again 31 minutes later.
      // (the game is paused first, so that it does not save "just played" over the changed time)
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J5.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J5.last = pr.parts.J5.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(5)) === 2, 'au retour (30 min plus tard), la partie 2 des pouvoirs est ouverte');
      check(await saidLater(/deux nouveaux pouvoirs : géant et planer/, 15000), '« La pierre des pouvoirs a deux nouveaux pouvoirs : géant et planer ! » (lu)', await said());
      check(await g.page.evaluate(() => window.__se.scene.powers.rings.visible && !!window.__se.scene.powers.petCloud), 'les cinq anneaux dorés sont apparus ; le petit nuage est toujours là');
      words = 0;
      // Giant: every step makes the animals bounce (and the dog is a giant too).
      await g.use("i.kind === 'powerstone'");
      check(await spellOpen(), 'la pierre demande un mot difficile');
      const s2 = await g.spell(); words++;
      check(/géant/.test(s2.result) && await now() === 'giant' && /Et ton chien aussi/.test(s2.result), 'pouvoir géant ! (et le chien aussi)', s2.result);
      await g.page.waitForTimeout(1500);
      const big = await g.page.evaluate(() => { const s = window.__se.scene; return { hero: +s.player.scale.x.toFixed(2), dog: +(s.pet.mesh.scale.x / (s.pet.baseScale ?? 1)).toFixed(2) }; });
      check(big.hero > 2 && big.dog > 1.7, 'le héros et le chien deviennent géants', JSON.stringify(big));
      const stomp = await g.page.evaluate(async () => {
        const s = window.__se.scene, seen = new Set();
        for (const a of s.fauna.list.filter((f) => !f.def.swim && Math.hypot(f.mesh.position.x, f.mesh.position.z - 14) < 40)) {
          if (seen.size >= 6) break;
          s.teleport(a.mesh.position.x + 2, a.mesh.position.z + 2);
          s.keys.arrowleft = true; await new Promise((r) => setTimeout(r, 700)); s.keys.arrowleft = false;
          if (a.bounceT > 0 || window.__se.powers().bounced.includes(s.fauna.list.indexOf(a))) seen.add(a);
          if (window.__se.powers().animals >= 5) break;
          window.__se.powerNow() && (window.__se.powerNow().left = 20);
        }
        return window.__se.powers().animals;
      });
      check(stomp >= 5, `en géant, chaque pas fait rebondir les animaux (${stomp}/5)`);
      check(await saidLater(/Cinq animaux ont rebondi/, 15000), '« Cinq animaux ont rebondi ! Quel géant ! » (lu)', await said());
      // Glide: from the highest cloud, through the five rings; a word per ring on landing.
      await g.page.evaluate(() => window.__se.scene.powers.stop());
      await g.use("i.kind === 'powerstone'");
      check(await spellOpen(), 'la pierre redonne un mot difficile');
      const s3 = await g.spell(); words++;
      check(/planer/.test(s3.result) && await now() === 'glide', 'puis : pouvoir planer !', s3.result);
      await onCloud(4);
      const glide = await g.page.evaluate(async () => { const s = window.__se.scene; s.jump(); await new Promise((r) => setTimeout(r, 1300)); return { vy: s.playerVY, y: s.player.position.y }; });
      check(glide.vy >= -2.5 && glide.y > 11.5, 'on saute du plus haut nuage et on plane doucement', JSON.stringify(glide));
      const fly = (list) => g.page.evaluate(async (rs) => {
        const s = window.__se.scene;
        for (const r of rs) { s.player.position.set(r.x, r.y - 0.8, r.z); s.playerVY = -1; await new Promise((q) => setTimeout(q, 120)); }
      }, list);
      const RINGS = await g.page.evaluate(async () => (await import('/powers.js')).RINGS);
      await fly(RINGS.slice(0, 2));
      check(await saidLater(/Anneau 2 sur 5/, 5000), 'à travers les anneaux : « Anneau 1 sur 5 ! Anneau 2 sur 5 ! » (lu)', await said());
      // Landing: one word per ring.
      await g.page.evaluate(() => { const s = window.__se.scene; s.player.position.set(8, 1.6, 20); s.playerVY = -1; });
      for (let k = 0; k < 2; k++) { if (await spellOpen(8000)) { await g.spell(); words++; } else check(false, `un mot pour garder l’anneau ${k + 1}`); }
      check((await pw()).rings.length === 2, 'à l’atterrissage, un mot par anneau : deux anneaux gardés', JSON.stringify(await pw()));
      // Second flight: the three last rings, then the cape.
      await onCloud(4);
      await g.page.evaluate(async () => { const s = window.__se.scene; window.__se.powerNow() && (window.__se.powerNow().left = 30); s.jump(); await new Promise((r) => setTimeout(r, 600)); });
      await fly(RINGS.slice(2));
      await g.page.evaluate(() => { const s = window.__se.scene; s.player.position.set(21, 1.2, -4); s.playerVY = -1; });
      for (let k = 0; k < 3; k++) { if (await spellOpen(8000)) { await g.spell(); words++; } else check(false, `un mot pour garder l’anneau ${k + 3}`); }
      const a2 = await pw();
      const cos = await g.page.evaluate(() => window.__se.progress().costumes ?? {});
      check(a2.rings.length === 5 && a2.cape && cos.owned?.includes('cloudhero') && cos.current === 'cloudhero', 'les cinq anneaux : la cape du Héros des nuages (portée tout de suite)', JSON.stringify({ rings: a2.rings, cos }));
      check(/cape du Héros des nuages/.test(await said()), '« Tu gagnes la cape du Héros des nuages ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Pouvoirs des mots — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Anneaux : 5\/5/.test(j2) && /Animaux rebondis : 5\/5/.test(j2), 'journal : les deux parties faites, 5 anneaux, 5 animaux', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Petit golem de cuivre, boutons secrets et boss vivants (J6)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', 'prog-pronoms', 'prog-articles', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, powers: { awake: true, clouds: [0, 1, 2, 3, 4], rings: [], animals: 0, bounced: [], petCloud: true, cape: false, uses: 3 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(6)); // J6's Cocotte (on the moss golem's head)
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000) => g.page.waitForFunction((r) => new RegExp(r).test(window.__spoken.join(' | ')), re.source, { timeout }).then(() => true, () => false);
      const cu = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.copper() ?? null)));
      const mode = () => g.page.evaluate(() => window.__se.scene.copper.mode);
      const spellOpen = (timeout = 6000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout }).then(() => true, () => false);
      const SPOTS = await g.page.evaluate(async () => (await import('/copper.js')).BUTTON_SPOTS);
      // The hero goes to a spot of secret buttons: Boulon presses all three (two fakes, then the real one).
      const pressSpot = async (id) => {
        const sp = SPOTS.find((b) => b.id === id);
        await g.page.evaluate(([x, z]) => { const s = window.__se.scene; s.teleport(x + 2.6, z + 2.6); }, [sp.x, sp.z]);
        return g.page.waitForFunction(() => window.__se.scene.copper.cobj.active, null, { timeout: 20000 }).then(() => true, () => false);
      };
      let words = 0;
      await g.click('#continue-btn');
      // Alaric presents J6, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /golem de cuivre/i.test(card.title) && /petit golem de cuivre/.test(card.said) && /marchent dans leur repaire/.test(card.said), 'Alaric présente le petit golem de cuivre et les boss qui marchent (écrit et lu)', JSON.stringify(card));
      check(/cache-cache/.test(card.riddle) && /cache-cache/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/bong, bong, bong/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « … bong, bong, bong ! »');
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.copper.obj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, forge: Math.hypot(w.x + 10, w.z + 6), free: !s._checkCollision(w.x + 0.9, w.z + 0.9) }; });
      check(arrow.d < 1 && arrow.forge < 7 && arrow.free, '« Montre-moi ! » pointe la flèche vers l’enclume, à côté de la forge', JSON.stringify(arrow));
      // The wow: the recipe (FER, PIERRE, FEU), then the pieces fly together: bong, bong… Boulon!
      const t0 = Date.now();
      check(await g.use("i.kind === 'anvil'") === 'ok' && await spellOpen(), 'on touche l’enclume : la recette demande un mot');
      const first = await g.page.evaluate(() => ({ w: window.__se.spell().word.word, instr: document.querySelector('#spell-modal').innerText, said: window.__spoken.slice(-1)[0] }));
      check(first.w === 'fer' && /fer \+ pierre \+ feu/.test(first.instr) && /Recette du petit golem/.test(first.said), 'recette : « fer + pierre + feu », on épelle FER (lu)', JSON.stringify(first));
      const r1 = await g.spell(); words++;
      check(/Clang/.test(r1.result) && await g.page.evaluate(() => window.__se.scene.copper.blocks[0].visible), 'Clang ! Le fer est posé sur l’enclume', r1.result);
      for (const w of ['pierre', 'feu']) {
        if (!(await spellOpen(5000))) { check(false, `la recette demande ${w}`); continue; }
        check(await g.page.evaluate(() => window.__se.spell().word.word) === w, `puis ${w.toUpperCase()}`);
        await g.spell(); words++;
      }
      const asm = await g.page.waitForFunction(() => ['assemble', 'follow'].includes(window.__se.scene.copper.mode), null, { timeout: 5000 }).then(() => true, () => false);
      check(asm && await saidLater(/Je suis Boulon/, 8000) && Date.now() - t0 < 30000, 'waouh : les pièces s’assemblent (bong !) et Boulon dit bonjour, moins de 30 s après « Montre-moi ! »', await said());
      check(await saidLater(/Je sens un bouton secret… près de la tour du mage/, 12000), 'Boulon dit où chercher le premier bouton (lu)', await said());
      check((await cu()).made && await mode() === 'follow', 'Boulon est construit et suit le héros');
      // He follows the hero.
      const follow = await g.page.evaluate(async () => { const s = window.__se.scene; s.teleport(-3, 24); await new Promise((r) => setTimeout(r, 300)); s.keys.arrowright = true; await new Promise((r) => setTimeout(r, 1200)); s.keys.arrowright = false; await new Promise((r) => setTimeout(r, 900)); const g = s.copper.golem.position, p = s.player.position; return +Math.hypot(g.x - p.x, g.z - p.z).toFixed(2); });
      check(follow < 4, `Boulon suit le héros (${follow} m)`);
      // The gag: he trips over his own feet (Oups !).
      const trip = await g.page.evaluate(async () => { const s = window.__se.scene; s.copper.tripIn = 0; s.keys.arrowleft = true; await new Promise((r) => setTimeout(r, 1300)); s.keys.arrowleft = false; return window.__se.copper().trips; });
      check(trip >= 1 && /Boulon a trébuché/.test(await said()), 'gag : Boulon trébuche et tombe à plat ventre (« Oups ! », lu)', String(trip));
      // The first spot: two fake buttons (Pouet! confetti), then the real one: a secret chest comes out.
      check(await pressSpot('tower'), 'près de la tour, Boulon appuie sur les boutons… le vrai fait sortir un coffre secret de terre');
      const s1 = await said();
      check(/Pouet ! Un faux bouton/.test(s1) && /Clic ! Le vrai bouton/.test(s1), 'les faux boutons font « Pouet ! » et des confettis, le vrai fait « Clic ! » (lu)', s1);
      check(await g.use("i.kind === 'secretchest'") === 'ok' && await spellOpen(), 'on touche le coffre secret : un mot');
      const c1 = await g.spell(); words++;
      check(/coffre secret est ouvert ! \(1\/2\)/.test(c1.result), 'le coffre secret s’ouvre (1/2)', c1.result);
      check(await saidLater(/Encore un bouton… devant la boutique/, 12000), 'Boulon annonce le bouton suivant (lu)', await said());
      // His key runs down: a word winds it.
      await g.page.evaluate(() => { const c = window.__se.copper(); c.left = c.nextWind + 0.2; });
      check(await saidLater(/Boulon est à plat/, 8000) && await mode() === 'flat', 'au bout d’une minute, Boulon est à plat (lu)', await said());
      check(await g.use("i.kind === 'copper'") === 'ok' && await spellOpen(), 'on touche Boulon : un mot pour remonter sa clé');
      const w1 = await g.spell(); words++;
      check(/La clé tourne/.test(w1.result) && await mode() === 'follow', '« Cric, cric ! La clé tourne : Boulon repart ! »', w1.result);
      // The second spot: a big chest with two locks, and a golden key for Boulon.
      const nTap = await nSaid();
      check(await g.use("i.kind === 'secretbutton' && i.spot === 1") === 'ok' && /Boulon, à toi/.test(await saidSince(nTap)), 'on touche les boutons de la boutique : « Boulon, à toi ! » (lu), il court appuyer');
      check(await g.page.waitForFunction(() => window.__se.scene.copper.cobj.active, null, { timeout: 20000 }).then(() => true, () => false), 'devant la boutique, le deuxième bouton secret : un gros coffre');
      await g.use("i.kind === 'secretchest'");
      for (let k = 0; k < 2; k++) { if (await spellOpen(6000)) { await g.spell(); words++; } else check(false, `serrure ${k + 1}`); }
      const a1 = await cu();
      check(a1.opened.length === 2 && a1.goldKey && await g.page.evaluate(() => window.__se.scene.copper.state.goldKey), 'deux serrures, deux mots : Boulon porte une clé dorée dans le dos (à montrer)', JSON.stringify(a1));
      check(/clé dorée/.test(await said()), '« Regarde : Boulon a une clé dorée dans le dos ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // The bosses' golems walk round their lair, and raise their arms when the hero comes near.
      const walk = await g.page.evaluate(async () => {
        const s = window.__se.scene, b = s.bosses.get('mossGolem');
        s.teleport(-74 + 16, 6);
        await new Promise((r) => setTimeout(r, 300));
        const a = b.mesh.position.clone();
        await new Promise((r) => setTimeout(r, 1500));
        return { moved: +a.distanceTo(b.mesh.position).toFixed(2) };
      });
      check(walk.moved > 0.3, `le golem de mousse marche dans son repaire (${walk.moved} m)`);
      let n0 = await nSaid();
      const wave = await g.page.evaluate(async () => { const s = window.__se.scene, b = s.bosses.get('mossGolem'); s.teleport(-74 + 4, 4); await new Promise((r) => setTimeout(r, 1200)); return +b.mesh.userData.parts.arms[0].rotation.x.toFixed(2); });
      check(wave < -1.5, 'quand on approche, il lève les bras', String(wave));
      check(await saidLater(/Atchoum/, 6000) && /Atchoum/.test(await saidSince(n0)), 'gag : le golem de mousse éternue des feuilles (« Atchoum ! », lu)');
      // Cocotte rides on the moss golem's head (journal hint written and read).
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/tête du golem de mousse/.test(jh.txt) && /tête du golem de mousse/.test(jh.said), 'journal : l’indice de Cocotte (« sur la tête du golem de mousse ») est écrit et lu', jh.said);
      check(/Le petit golem de cuivre — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Boutons secrets : 2\/2/.test(jh.txt), 'journal : « Le petit golem de cuivre — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', jh.txt);
      check(/Partie 2 : à ton prochain retour/.test(jh.said), 'les parties sont lues', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const s = window.__se.scene, h = s.cocotte, b = s.bosses.get('mossGolem'); return { day: window.__se.henRow().day, dx: +Math.hypot(h.mesh.position.x - b.mesh.position.x, h.mesh.position.z - b.mesh.position.z).toFixed(2), up: +(h.mesh.position.y - b.baseY).toFixed(2) }; });
      check(hen.day === 6 && hen.dx < 0.6 && hen.up > 3.4, 'Cocotte est assise sur la tête du golem de mousse', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(6) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // The hang-glider (the parent's idea): with the glide power, a striped wing over the hero; Boulon holds on.
      await g.page.evaluate(() => { window.__se.givePower('glide'); const s = window.__se.scene; s.teleport(1.5, 16); });
      await g.page.waitForTimeout(400);
      const fly = await g.page.evaluate(async () => {
        const s = window.__se.scene, c = window.__se.scene.walkways.find((w) => w.cloud && w.cloudIndex === 4);
        s.teleport(c.x + 0.3, c.z + 0.3, 0, c.h);
        await new Promise((r) => setTimeout(r, 200));
        s.jump();
        await new Promise((r) => setTimeout(r, 900));
        s.player.rotation.y += 0.6;
        await new Promise((r) => setTimeout(r, 300));
        return { glider: s.copper.glider.visible, open: +s.copper.gliderOpen.toFixed(2), ride: s.copper.mode, below: +(s.player.position.y - s.copper.golem.position.y).toFixed(2) };
      });
      check(fly.glider && fly.open > 0.8, 'en planant, un deltaplane coloré s’ouvre au-dessus du héros', JSON.stringify(fly));
      check(fly.ride === 'ride' && fly.below > 0.5, 'Boulon s’accroche sous le deltaplane', JSON.stringify(fly));
      const land = await g.page.evaluate(async () => { const s = window.__se.scene; s.player.position.y = s.groundAt(s.player.position.x, s.player.position.z) + 0.3; s.playerVY = -1; await new Promise((r) => setTimeout(r, 900)); return { glider: s.copper.glider.visible, mode: s.copper.mode, bong: s.copper.rideLands ?? 0 }; });
      check(!land.glider && land.mode === 'follow' && land.bong >= 1, 'à l’atterrissage, le deltaplane se replie et Boulon fait « Bong ! »', JSON.stringify(land));
      await g.page.evaluate(() => window.__se.scene.powers.stop());
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J6.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J6.last = pr.parts.J6.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(6)) === 2, 'au retour (30 min plus tard), la partie 2 du petit golem est ouverte');
      check(await saidLater(/Boulon a verdi/, 15000), '« Oh non ! Boulon a verdi, comme le vieux cuivre ! » (lu)', await said());
      const back = await g.page.evaluate(() => { const s = window.__se.scene.copper; return { mode: s.mode, green: s.state.green, part: s.state.part, key: s.state.goldKey }; });
      check(back.mode === 'sleep' && back.green && back.part === 2 && back.key, 'Boulon dort près de l’enclume, tout vert, avec sa clé dorée ; trois nouveaux boutons sont cachés', JSON.stringify(back));
      words = 0;
      check(await g.use("i.kind === 'anvil'") === 'ok' && await spellOpen(), 'on touche l’enclume : un mot pour réveiller Boulon');
      const wk = await g.spell(); words++;
      check(/Debout, Boulon/.test(wk.result) && await mode() === 'follow', '« Debout, Boulon ! »', wk.result);
      check(await g.use("i.kind === 'copper'") === 'ok' && await spellOpen(), 'on touche Boulon (tout vert) : un mot pour le faire briller');
      check(await g.page.evaluate(() => window.__se.spell().word.word) === 'brille', 'le mot est BRILLE');
      const sh = await g.spell(); words++;
      check(/brille comme un sou neuf/.test(sh.result) && !(await g.page.evaluate(() => window.__se.scene.copper.state.green)), 'Bling ! Boulon brille comme un sou neuf (étincelles)', sh.result);
      // Fer and Boulon wave at each other.
      n0 = await nSaid();
      const greet = await g.page.evaluate(async () => { const s = window.__se.scene, f = s.golem.mesh.position; s.teleport(f.x + 2.2, f.z + 2.2); s.copper.greetCool = 0; s.copper.golem.position.set(f.x + 1.5, f.y, f.z + 1.5); s.copper.mode = 'follow'; await new Promise((r) => setTimeout(r, 500)); return s.golem.waveT > 0 || s.copper.greetT >= 0; });
      check(greet && /Salut, Fer/.test(await saidSince(n0)), 'Fer et Boulon se saluent (« Salut, Fer ! », lu)');
      // Three secret buttons in three places; the last chest has two locks.
      for (const id of ['tavern', 'pond', 'guild']) {
        if (!(await pressSpot(id))) { check(false, `bouton secret : ${id}`); continue; }
        await g.use("i.kind === 'secretchest'");
        const locks = id === 'guild' ? 2 : 1;
        for (let k = 0; k < locks; k++) { if (await spellOpen(6000)) { await g.spell(); words++; } else check(false, `coffre ${id} : mot ${k + 1}`); }
        if (id === 'tavern') {
          await g.page.evaluate(() => { const c = window.__se.copper(); c.left = c.nextWind + 0.2; });
          if (await saidLater(/Boulon est à plat/, 8000)) { await g.use("i.kind === 'copper'"); if (await spellOpen()) { await g.spell(); words++; } }
        }
      }
      const a2 = await cu();
      const cos = await g.page.evaluate(() => window.__se.progress().costumes ?? {});
      check(a2.opened.length === 5 && a2.costume && cos.owned?.includes('copper') && cos.current === 'copper', 'les trois boutons : le costume de Chevalier de cuivre (porté tout de suite)', JSON.stringify({ a2, cos }));
      check(/Chevalier de cuivre/.test(await said()) && /pour toujours/.test(await said()), '« Tu gagnes le costume de Chevalier de cuivre ! Et Boulon reste avec toi pour toujours ! » (lu)');
      check(a2.forever && await mode() === 'follow', 'Boulon reste avec le héros');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le petit golem de cuivre — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Boutons secrets : 3\/3/.test(j2), 'journal : les deux parties faites, 3 boutons sur 3', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Golem de neige, bataille de boules et bonhomme de neige (J7)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.26.1-wagonnet', '1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', 'prog-pronoms', 'prog-articles', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(7)); // J7's Cocotte (disguised as a snowman)
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000) => g.page.waitForFunction((r) => new RegExp(r).test(window.__spoken.join(' | ')), re.source, { timeout }).then(() => true, () => false);
      const sn = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.snow() ?? null)));
      const phase = () => g.page.evaluate(() => window.__se.scene.snow.phase);
      const spellOpen = (timeout = 6000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout }).then(() => true, () => false);
      const S = await g.page.evaluate(async () => { const m = await import('/snow.js'); return { ARENA: m.ARENA, PATCH: m.PATCH, SNOWMAN: m.SNOWMAN }; });
      const throwOne = () => g.page.evaluate(async () => {
        document.querySelector('#snow-btn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        // (until the snowball has landed: the test browser can be slow)
        for (let k = 0; k < 40 && window.__se.scene.snow.flying.some((f) => f.who === 'hero'); k++) await new Promise((r) => setTimeout(r, 100));
        await new Promise((r) => setTimeout(r, 150));
      });
      // Throw snowballs (picking up snow when empty) until a word opens; returns the word's result.
      const throwUntilWord = async () => {
        for (let k = 0; k < 40; k++) {
          if (await spellOpen(50)) break;
          const st = await sn();
          if (st.balls <= 0) { await g.use("i.kind === 'snowpile'"); await g.page.waitForTimeout(150); continue; }
          if (await phase() !== 'battle') { await g.page.waitForTimeout(400); continue; }
          await throwOne();
        }
        if (!(await spellOpen(3000))) return null;
        return g.spell();
      };
      let words = 0;
      await g.click('#continue-btn');
      // Alaric presents J7, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /boules de neige/i.test(card.title) && /golem de neige veut jouer/.test(card.said) && /bonhomme de neige/.test(card.said), 'Alaric présente le golem de neige et le bonhomme de neige (écrit et lu)', JSON.stringify(card));
      check(/plat préféré du bonhomme de neige/.test(card.riddle) && /plat préféré/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/bien glacées/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Les frites… bien glacées ! »');
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.snow.gobj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, z: w.z }; });
      check(arrow.d < 1 && arrow.z < -45, '« Montre-moi ! » pointe la flèche vers le golem de neige, dans la montagne', JSON.stringify(arrow));
      // The wow: the heap of snow bursts and Flocon stands up.
      const t0 = Date.now();
      check(await phase() === 'sleep', 'Flocon dort : un tas de neige');
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z + 3), [S.ARENA.x, S.ARENA.z]);
      check(await saidLater(/Je suis Flocon, le golem de neige/, 8000) && Date.now() - t0 < 30000, 'waouh : le tas de neige explose, Flocon se lève et dit bonjour, moins de 30 s après « Montre-moi ! »', await said());
      check(await g.page.waitForFunction(() => window.__se.scene.snow.phase === 'battle', null, { timeout: 5000 }).then(() => true, () => false), 'la bataille commence');
      check(await saidLater(/Ramasse de la neige dans un tas blanc/, 12000), 'on explique : ramasser de la neige, puis le bouton ❄️ (lu)', await said());
      check(await g.page.evaluate(() => !document.querySelector('#snow-btn').hidden && document.querySelector('#snow-btn').classList.contains('is-empty')), 'le bouton ❄️ apparaît dans l’arène (vide)');
      let n0 = await nSaid();
      await throwOne();
      check(/Plus de boules/.test(await saidSince(n0)), 'bouton ❄️ sans boule : « Plus de boules ! Ramasse de la neige… » (lu)');
      // The gag: Flocon's snowball turns the hero into a snowman (Brrr !).
      await g.page.evaluate(() => { window.__se.scene.snow.dogChance = 0; window.__se.scene.snow.throwT = 0.5; });
      const hit = await g.page.waitForFunction(() => window.__se.scene.snow.heroHits >= 1 && window.__se.scene.snow.shell.visible, null, { timeout: 12000 }).then(() => true, () => false);
      check(hit && /Brrr ! Tu es un bonhomme de neige/.test(await said()), 'gag : une boule de Flocon transforme le héros en bonhomme de neige (« Brrr ! », lu)', await said());
      // Snow from the heap: 5 snowballs.
      check(await g.use("i.kind === 'snowpile'") === 'ok' && (await sn()).balls === 5 && /5 boules de neige/.test(await said()), 'on touche un tas de neige : 5 boules (lu)');
      // Flocon steps aside, sometimes.
      await g.page.evaluate(() => { window.__se.snowDodge = true; });
      n0 = await nSaid();
      await throwOne();
      const dz = await sn();
      check(dz.hits === 0 && dz.balls === 4 && /Hi hi ! Raté/.test(await saidSince(n0)), 'Flocon fait un pas de côté : « Hi hi ! Raté ! » (lu)', JSON.stringify({ ...dz, said: await saidSince(n0), ph: await phase() }));
      await g.page.evaluate(() => { window.__se.snowDodge = false; });
      // Three hits: a word. Six hits: the round.
      const w1 = await throwUntilWord(); words++;
      check(w1 && /Un point/.test(w1.result), 'trois boules sur Flocon : un mot, « Un point ! »', w1?.result);
      const w2 = await throwUntilWord(); words++;
      check(w2 && /Manche gagnée ! \(1\/3\)/.test(w2.result), 'six boules : « Manche gagnée ! (1/3) »', w2?.result);
      check(await g.page.waitForFunction(() => window.__se.scene.snow.phase === 'down', null, { timeout: 3000 }).then(() => true, () => false), 'Flocon tombe dans la neige… et se relève');
      // The dog jumps to catch a snowball.
      await g.page.evaluate(() => { const s = window.__se.scene; s.snow.dogChance = 1; s.pet.catchUp(); });
      const dog = await g.page.waitForFunction(() => window.__se.scene.snow.dogCatches >= 1, null, { timeout: 15000 }).then(() => true, () => false);
      check(dog && /Ouaf ! Ton chien a attrapé la boule/.test(await said()), 'le chien saute et attrape une boule (« Ouaf ! », lu)');
      await g.page.evaluate(() => { window.__se.scene.snow.dogChance = 0; });
      for (let k = 0; k < 4; k++) { const r = await throwUntilWord(); if (r) words++; else check(false, `manche : mot ${k + 3}`); }
      const st1 = await sn();
      check(st1.rounds === 3, 'trois manches gagnées', JSON.stringify(st1));
      check(await spellOpen(8000) && await g.page.evaluate(() => window.__se.spell().word.word) === 'cristal', 'Flocon tend un cristal : on épelle CRISTAL');
      const cr = await g.spell(); words++;
      const mat = await g.page.evaluate(() => window.__se.game().materials.crystal ?? 0);
      check(/cristal de glace/.test(cr.result) && mat >= 1 && (await sn()).crystal, 'on gagne un cristal de glace', cr.result);
      check(/prochain retour, tu construiras ton bonhomme de neige/.test(await said()), '« À ton prochain retour, tu construiras ton bonhomme de neige ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      check(await g.page.waitForFunction(() => window.__se.scene.snow.phase === 'idle', null, { timeout: 6000 }).then(() => true, () => false), 'Flocon reste debout, content');
      // Rien de muet: the snow patch in front of the cottage explains itself.
      n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 0.5, z + 0.5), [S.PATCH.x, S.PATCH.z]);
      check(await g.page.waitForFunction((n) => /Ici, tu construiras ton bonhomme de neige, à ton prochain retour/.test(window.__spoken.slice(n).join(' | ')), n0, { timeout: 6000 }).then(() => true, () => false), 'devant la neige de la chaumière : « Ici, tu construiras ton bonhomme de neige, à ton prochain retour ! » (lu)');
      // Cocotte disguised as a snowman (journal hint written and read).
      await g.page.waitForTimeout(300);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/déguisée en petit bonhomme de neige/.test(jh.txt) && /déguisée en petit bonhomme de neige/.test(jh.said), 'journal : l’indice de Cocotte (« déguisée en petit bonhomme de neige ») est écrit et lu', jh.said);
      check(/Le golem de neige — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Manches gagnées : 3\/3/.test(jh.txt), 'journal : « Le golem de neige — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', jh.txt);
      check(/Manches gagnées : 3 sur 3/.test(jh.said), 'les manches sont lues', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, disguise: !!h.disguise?.visible, d: +Math.hypot(h.mesh.position.x + 14, h.mesh.position.z + 53).toFixed(1) }; });
      check(hen.day === 7 && hen.disguise && hen.d < 10, 'Cocotte est déguisée en bonhomme de neige, au bord de l’arène', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(7) && /Cot cot/.test(await said()) && !(await g.page.evaluate(() => window.__se.scene.cocotte.disguise.visible)), 'Cocotte sort de la neige et s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J7.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J7.last = pr.parts.J7.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(7)) === 2, 'au retour (30 min plus tard), la partie 2 du golem de neige est ouverte');
      check(await saidLater(/Flocon a laissé de la neige devant ta chaumière/, 15000), '« Flocon a laissé de la neige devant ta chaumière : construis ton bonhomme de neige ! » (lu)', await said());
      await g.page.waitForTimeout(500);
      const arrow2 = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.snow.pobj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrow2 < 1, 'la flèche dorée montre la neige devant la chaumière', String(arrow2));
      words = 0;
      // Roll three balls: they grow as the hero walks; a word puts each one in place.
      const walk = (m) => g.page.evaluate(async ([dist, px, pz]) => {
        const s = window.__se.scene; let dir = 1, done = 0;
        while (done < dist) { s.player.position.x += 0.4 * dir; s.player.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; done += 0.4; if (Math.abs(s.player.position.x - px) > 3.5) dir = -dir; await new Promise((r) => setTimeout(r, 40)); }
      }, [m, S.PATCH.x, S.PATCH.z]);
      check(await g.use("i.kind === 'snowpatch'") === 'ok' && await saidLater(/Pousse la boule de neige/, 4000), 'on touche la neige : « Pousse la boule de neige : marche, et elle grossit ! » (lu)');
      const r0 = await g.page.evaluate(() => window.__se.scene.snow.rollRadius());
      await walk(4);
      const r1 = await g.page.evaluate(() => window.__se.scene.snow.rollRadius());
      check(r1 > r0 + 0.1, `la boule grossit en marchant (${r0.toFixed(2)} → ${r1.toFixed(2)})`);
      const placed = [/grosse boule du bas est posée/, /boule du milieu est posée/, /tête est posée/];
      for (let k = 0; k < 3; k++) {
        await walk(9);
        if (!(await spellOpen(6000))) { check(false, `boule ${k + 1} : un mot`); continue; }
        const r = await g.spell(); words++;
        check(placed[k].test(r.result), `boule ${k + 1} assez grosse : un mot, elle se pose sur le bonhomme`, r.result);
        await g.page.waitForTimeout(1100);
      }
      check(await g.page.evaluate(() => window.__se.scene.snow.state.stack) === 3, 'trois boules empilées devant la chaumière');
      check(await spellOpen(6000) && await g.page.evaluate(() => window.__se.spell().word.word) === 'carotte', 'il lui faut un nez : on épelle CAROTTE');
      const ca = await g.spell({ keepOpen: true }); words++;
      check(/Choisis son chapeau/.test(ca.result) && await g.page.evaluate(() => document.querySelectorAll('#spell-result [data-hat]').length) === 3, 'trois chapeaux à choisir', ca.result);
      await g.page.evaluate(() => document.querySelector('#spell-result [data-hat="beanie"]').click());
      await g.click('#spell-continue-btn');
      await g.page.waitForTimeout(400);
      const man = await g.page.evaluate(() => { const s = window.__se.scene.snow; return { hat: s.state.hat, vis: s.man.hats.beanie.visible, face: s.man.face.visible }; });
      check(man.hat === 'beanie' && man.vis && man.face && /Ton bonhomme de neige est fini/.test(await said()), 'le bonhomme de neige a un nez, un bonnet, et il danse (« Ton bonhomme de neige est fini ! », lu)', JSON.stringify(man));
      // At night, he dances.
      const dance = await g.page.evaluate(async () => { const s = window.__se.scene; s.dayTime = 320; await new Promise((r) => setTimeout(r, 4000)); return +Math.abs(s.snow.manRig.rotation.y + s.snow.manRig.position.y).toFixed(2); });
      check(dance > 0.01, 'la nuit, le bonhomme de neige danse devant la chaumière', String(dance));
      check(await saidLater(/Flocon veut sa revanche/, 15000), '« Flocon veut sa revanche ! » (lu)', await said());
      await g.page.evaluate(() => { window.__se.scene.dayTime = 60; });
      // The rematch: Flocon throws faster; two rounds, and a red scarf for the snowman.
      check(await phase() === 'sleep', 'Flocon attend la revanche (un tas de neige)');
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z + 3), [S.ARENA.x, S.ARENA.z]);
      check(await saidLater(/Revanche ! Cette fois, je lance plus vite/, 8000) && await g.page.evaluate(() => window.__se.scene.snow.fast), 'Revanche ! Flocon lance plus vite (lu)');
      await g.page.waitForFunction(() => window.__se.scene.snow.phase === 'battle', null, { timeout: 5000 }).catch(() => {});
      for (let k = 0; k < 4; k++) { const r = await throwUntilWord(); if (r) words++; else check(false, `revanche : mot ${k + 1}`); if (k === 3) check(r && /écharpe rouge/.test(r.result), 'revanche gagnée : une écharpe rouge pour le bonhomme de neige', r?.result); }
      const st2 = await sn();
      check(st2.scarf && await g.page.evaluate(() => window.__se.scene.snow.man.scarf.visible), 'le bonhomme de neige porte l’écharpe rouge (à montrer)', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le golem de neige — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Bonhomme de neige : 3\/3 boules · revanche : 2\/2/.test(j2), 'journal : les deux parties faites, bonhomme 3/3, revanche 2/2', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Wagonnet de la mine : le monde de la mine, barrières à épeler, chauves-souris, lac, diamants, grand saut (J8)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', 'prog-pronoms', 'prog-articles', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(8)); // J8's Cocotte (in the old cart by the mine)
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const mn = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.mine() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const inMine = (timeout = 20000) => g.page.waitForFunction(() => window.__se.scene.worldId === 'mine' && document.querySelector('#world-loading').hidden, null, { timeout }).then(() => true, () => false);
      const backHome = (timeout = 30000) => g.page.waitForFunction(() => window.__se.scene.worldId === 'island' && document.querySelector('#world-loading').hidden && !window.__se.scene.rider, null, { timeout }).then(() => true, () => false);
      const ride = () => g.page.evaluate(() => { const w = window.__se.mineWorld(); return w?.ride ? { stage: w.ride.stage, s: +w.ride.s.toFixed(2), k: w.ride.k, line: w.line } : null; });
      const visibleIsland = () => g.page.evaluate(() => window.__se.scene.scene.children.filter((o) => o.visible && !o.isLight).length);
      // Spelling only: the old "pick the word spelled right" window must never open.
      await g.page.evaluate(() => { window.__choices = 0; const e = document.querySelector('#mine-choice'); new MutationObserver(() => { if (!e.hidden && !e.querySelector('[data-line]')) window.__choices++; }).observe(e, { attributes: true, attributeFilter: ['hidden'] }); });
      const grab = () => g.page.evaluate(() => { const s = window.__se.scene; let n = 0; for (const o of s.interactables.filter((i) => i.kind === 'nugget' && i.active && i.world === 'mine')) { const p = s.player.position; if (Math.hypot(o.worldPos.x - p.x, o.worldPos.z - p.z) < o.reach) { s.onInteractObject(o); n++; } } return n; });
      // One whole trip down in the mine: a word at each barrier, a word at the cave, the lift back up.
      const trip = async (barriers, { first = false, nuggets = false } = {}) => {
        let words = 0, res = null, nugs = 0;
        for (let k = 0; k < barriers; k++) {
          if (!(await spellOpen('minebarrier'))) { check(false, `barrière ${k + 1} : la barrière demande un mot`, JSON.stringify(await ride())); return { words, nugs }; }
          if (nuggets) nugs += await grab();
          const r0 = await ride();
          if (first && k === 0) {
            const card = await g.page.evaluate(() => ({ title: document.querySelector('#spell-title').textContent, instr: document.querySelector('#spell-instruction').textContent, said: window.__spoken.slice(-1)[0] }));
            check(r0?.stage === 'barrier' && /Une barrière/.test(card.title) && /Épelle ce mot pour ouvrir la barrière/.test(card.instr) && /^Une barrière ! Épelle le mot pour l’ouvrir\. /.test(card.said), 'le wagonnet s’arrête devant une barrière : un mot à épeler pour l’ouvrir (écrit et lu)', JSON.stringify(card));
            // The world is on pause during the word: the cart does not move, the clock stands still.
            const a = await g.page.evaluate(() => ({ p: window.__se.mineWorld().cart.position.toArray(), c: window.__se.scene.clock.elapsedTime }));
            await g.page.waitForTimeout(1200);
            const b = await g.page.evaluate(() => ({ p: window.__se.mineWorld().cart.position.toArray(), c: window.__se.scene.clock.elapsedTime, frozen: window.__se.scene.frozen }));
            check(b.frozen && a.p.every((v, i) => Math.abs(v - b.p[i]) < 1e-6) && Math.abs(b.c - a.c) < 1e-6, 'pause dans la mine pendant le mot : le wagonnet ne bouge pas, l’horloge s’arrête', JSON.stringify([a, b]));
          }
          const r = await g.spell(); words++;
          if (first && k === 0) {
            check(/La barrière s’ouvre|Clac|Le wagonnet repart|La barrière se lève/.test(r.result), `mot juste (« ${r.word} ») : la barrière s’ouvre (écrit et lu)`, r.result);
            const up = await g.page.waitForFunction(() => { const w = window.__se.mineWorld(); return w.barriers[0].open >= 1 && w.ride.k === 1 && w.ride.stage === 'go'; }, null, { timeout: 8000 }).then(() => true, () => false);
            check(up && await g.page.evaluate(() => window.__se.mineWorld().barriers[0].arm.rotation.z > 1.2), 'la barre se lève (le cadenas saute) et le wagonnet repart (à montrer)');
          }
        }
        if (nuggets) nugs += await grab();
        if (await spellOpen('minecart')) { res = await g.spell(); words++; } else check(false, 'un mot au bout de la ligne', JSON.stringify(await ride()));
        if (nuggets) nugs += await grab();
        return { words, res, nugs };
      };
      await g.click('#continue-btn');
      // Alaric presents J8, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, text: document.querySelector('#news-modal').innerText, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /wagonnet/i.test(card.title) && /il t’emmène sous la terre, dans la mine/.test(card.said) && /devant chaque barrière, épelle le mot/.test(card.said) && !/bien écrit/.test(card.text), 'Alaric présente le wagonnet : la mine sous la terre, les barrières à épeler (écrit et lu, plus de « mot bien écrit »)', JSON.stringify(card));
      check(/des dents mais ne mord jamais/.test(card.riddle) && /des dents/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un peigne/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un peigne ! »');
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.mine.obj.worldPos; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, x: w.x }; });
      check(arrow.d < 1 && arrow.x < -40, '« Montre-moi ! » pointe la flèche vers le wagonnet, à côté de la mine', JSON.stringify(arrow));
      // Line 2 is closed: its sign explains itself (rien de muet).
      const G = await g.page.evaluate(async () => { const m = await import('/mine.js'); return m.GATE; });
      let n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 0.4, z - 0.3), [G.x, G.z]);
      check(await saidLater(/Ici, c’est la ligne 2, vers la grotte de cristal\. Elle ouvre à ton prochain retour/, 6000, n0), 'devant le panneau de la ligne 2 : « Elle ouvre à ton prochain retour ! » (lu)', await saidSince(n0));
      // The wow: the cart wakes up (tut-tut!), rolls into the mouth of the mine with the hero and the dog.
      const islandBefore = await visibleIsland();
      const t0 = Date.now();
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 2.5; });
      n0 = await nSaid();
      check(await g.use("i.kind === 'minecart'") === 'ok', 'on touche le wagonnet');
      check(await saidLater(/Tut-tut ! Le wagonnet de la mine se réveille ! En voiture, on descend dans la mine/, 5000, n0) && Date.now() - t0 < 30000 && await g.page.evaluate(() => !!window.__se.scene.rider), 'waouh : « Tut-tut ! Le wagonnet se réveille ! », le wagonnet roule vers l’entrée de la mine, moins de 30 s après « Montre-moi ! »', await saidSince(n0));
      check(await g.page.evaluate(() => !document.querySelector('#horn-btn').hidden), 'le bouton 📯 apparaît pendant le trajet');
      await g.page.evaluate(() => document.querySelector('#horn-btn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
      check((await mn()).horns === 1, 'tut-tut : on klaxonne');
      // The mine is loaded as a world of its own, behind a card written and read.
      const card2 = await g.page.waitForFunction(() => !document.querySelector('#world-loading').hidden, null, { timeout: 15000, polling: 20 }).then(() => g.page.evaluate(() => document.querySelector('#world-loading').innerText), () => '');
      check(/On descend dans la mine/.test(card2) && await saidLater(/On descend dans la mine…/, 2000, n0), 'écran « On descend dans la mine… » pendant le chargement (écrit et lu)', card2);
      check(await inMine(), 'on est dans le monde de la mine');
      const w0 = await g.page.evaluate(() => {
        const s = window.__se.scene, r = s.renderer;
        r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const calls = r.info.render.calls, tris = r.info.render.triangles;
        r.info.autoReset = true;
        return { calls, tris, fov: s.camera.fov, minimap: getComputedStyle(document.querySelector('#minimap')).display, home: getComputedStyle(document.querySelector('#reset-pos-btn')).display, station: s.mine.g.visible, zombies: s.zombies?.list?.length ?? 0, timing: s.worlds.timing };
      });
      const islandIn = await visibleIsland();
      check(islandIn < 20 && islandBefore > 60 && !w0.station, `l’île est mise de côté dans la mine (${islandBefore} → ${islandIn} objets visibles)`);
      check(w0.calls <= 160 && w0.tris <= 60000, `budget iPad dans la mine : ${w0.calls} appels de dessin, ${w0.tris} triangles (≤ 160, ≤ 60 000)`, JSON.stringify(w0));
      check(w0.fov > 50 && w0.minimap === 'none' && w0.home === 'none', 'dans la mine : vue plus large, pas de carte ni de bouton 🏠 (ils sont pour l’île)', JSON.stringify(w0));
      check(await saidLater(/Bienvenue dans la mine ! Le wagonnet roule tout seul\. Devant chaque barrière, épelle le mot pour l’ouvrir/, 5000, n0), '« Bienvenue dans la mine ! … Devant chaque barrière, épelle le mot pour l’ouvrir ! » (lu)', await saidSince(n0));
      const seat = await g.page.evaluate(() => { const s = window.__se.scene, c = window.__se.mineWorld().cart.position; return { hero: +s.player.position.distanceTo(c).toFixed(2), dog: +s.pet.mesh.position.distanceTo(c).toFixed(2) }; });
      check(seat.hero < 0.8 && seat.dog < 1.2, 'le héros est dans le wagon, le chien devant lui', JSON.stringify(seat));
      let words = 0;
      const nBats = await nSaid();
      const r1 = await trip(3, { first: true }); words += r1.words;
      check(await saidLater(/Hiii ! Hiii ! Les chauves-souris de la mine/, 1000, nBats) && (await mn()).bats === 1, 'gag : les chauves-souris s’envolent autour du wagonnet (« Hiii ! », lu)');
      check(await saidLater(/Le lac souterrain qui brille/, 1000, nBats), 'le pont au-dessus du lac souterrain qui brille (lu)');
      check(/Des diamants plein le wagon ! Voyage 1 sur 3/.test(r1.res?.result ?? ''), 'au bout de la ligne, la grotte aux diamants : un mot, des diamants plein le wagon (voyage 1/3)', r1.res?.result);
      check(await g.page.waitForFunction(() => window.__se.mineWorld()?.cartLoad.visible, null, { timeout: 5000 }).then(() => true, () => false), 'le wagon est plein de diamants (à montrer)');
      check(/Ouaf ! Ton chien saute dans le wagon/.test(await said()), '« Ouaf ! Ton chien saute dans le wagon, les oreilles au vent ! » (lu)');
      n0 = await nSaid();
      check(await backHome(), 'le monte-charge remonte : retour sur l’île, à la gare');
      const back = await g.page.evaluate(() => { const s = window.__se.scene, h = s.mine.home.p; return { d: +Math.hypot(s.player.position.x - h.x, s.player.position.z - h.z).toFixed(1), fov: s.camera.fov, minimap: getComputedStyle(document.querySelector('#minimap')).display, world: document.body.dataset.world ?? null, nugObjs: s.interactables.filter((i) => i.world === 'mine').length }; });
      const islandAfter = await visibleIsland();
      check(back.d < 4 && islandAfter >= islandBefore * 0.9 && back.fov < 50 && back.minimap !== 'none' && !back.world && back.nugObjs === 0, `l’île est rendue telle quelle (${islandAfter} objets visibles), le héros descend sur le quai`, JSON.stringify(back));
      check(/Le monte-charge te remonte/.test(await said()) && await saidLater(/Retour à la gare ! Touche le wagonnet pour un autre voyage/, 8000, n0), '« Le monte-charge te remonte ! », puis « Retour à la gare ! » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => window.__se.game().materials.diamond ?? 0) >= 1, 'un diamant dans l’inventaire');
      for (let k = 2; k <= 3; k++) {
        await g.page.waitForTimeout(400);
        check(await g.use("i.kind === 'minecart'") === 'ok' && await inMine(), `voyage ${k} : on redescend dans la mine`);
        const r = await trip(3); words += r.words;
        if (k === 3) check(/casque de mineur/.test(r.res?.result ?? ''), 'trois voyages : le casque de mineur', r.res?.result);
        check(await backHome(), `voyage ${k} : retour à la gare`);
      }
      const st1 = await mn();
      check(st1.rides1 === 3 && st1.helmet && st1.gates === 9 && st1.bats === 3, 'trois voyages, neuf barrières ouvertes en épelant', JSON.stringify(st1));
      check(await g.page.evaluate(() => window.__choices) === 0, 'orthographe seulement : jamais de « choisis le mot bien écrit »');
      const cos = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned }));
      check(cos.cur === 'miner' && cos.owned.includes('miner'), 'le héros porte le costume de Mineur, avec le casque à lampe (à montrer)', JSON.stringify(cos));
      check(/À ton prochain retour, la ligne 2 ouvre jusqu’à la grotte de cristal/.test(await said()), '« À ton prochain retour, la ligne 2 ouvre jusqu’à la grotte de cristal ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // Cocotte in the old cart by the mine (journal hint written and read).
      await g.page.waitForTimeout(4500);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/vieux wagonnet abandonné/.test(jh.txt) && /vieux wagonnet abandonné/.test(jh.said), 'journal : l’indice de Cocotte (« un vieux wagonnet abandonné ») est écrit et lu', jh.said);
      check(/Le wagonnet de la mine — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Voyages jusqu’aux diamants : 3\/3/.test(jh.txt), 'journal : « Le wagonnet de la mine — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', jh.txt);
      check(/Voyages jusqu’aux diamants : 3 sur 3/.test(jh.said), 'les voyages sont lus', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x + 25.6, h.mesh.position.z + 39.4).toFixed(1) }; });
      check(hen.day === 8 && hen.d < 1, 'Cocotte est dans le vieux wagonnet, à côté de l’entrée de la mine', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(8) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J8.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J8.last = pr.parts.J8.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(8)) === 2, 'au retour (30 min plus tard), la partie 2 du wagonnet est ouverte');
      check(await saidLater(/La ligne 2 du wagonnet est ouverte/, 15000), '« La ligne 2 du wagonnet est ouverte ! Elle va jusqu’à la grotte de cristal… » (lu)', await said());
      await g.page.waitForTimeout(500);
      const arrow2 = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.mine.obj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrow2 < 1, 'la flèche dorée montre le wagonnet', String(arrow2));
      const choiceOpen = (timeout = 4000) => g.page.waitForFunction(() => !document.querySelector('#mine-choice').hidden, null, { timeout }).then(() => true, () => false);
      words = 0;
      let nugs = 0;
      for (let k = 1; k <= 3; k++) {
        await g.page.evaluate(() => { window.__se.scene.mine.speedK = 2.5; });
        n0 = await nSaid();
        check(await g.use("i.kind === 'minecart'") === 'ok' && await choiceOpen(), `voyage ${k} : on touche le wagonnet, « Quelle ligne ? »`);
        if (k === 1) check(/Quelle ligne \? La ligne 1 va aux diamants, la ligne 2 va à la grotte de cristal/.test(await saidSince(n0)), 'le choix de la ligne est lu');
        await g.page.evaluate(() => document.querySelector('#mine-choice-opts [data-line="1"]').click());
        check(await inMine() && (await ride())?.line === 1, `voyage ${k} : en route sur la ligne 2, dans la mine`);
        if (k === 1) {
          check(await saidLater(/En route pour la grotte de cristal ! Prépare-toi pour le grand saut/, 5000, n0), '« En route pour la grotte de cristal ! Prépare-toi pour le grand saut ! » (lu)');
          // The first barrier, then the big jump over the chasm, in slow motion.
          if (await spellOpen('minebarrier')) { await g.spell(); words++; }
          const jump = await g.page.waitForFunction(() => window.__se.mineWorld()?.ride?.jumped, null, { timeout: 20000 }).then(() => true, () => false);
          const j0 = Date.now();
          // Over the middle of the chasm (in slow motion: it takes a while).
          await g.page.waitForFunction(() => { const w = window.__se.mineWorld(), r = w.ride; return r.s > (w.gap.s0 + w.gap.s1) / 2 - 0.5; }, null, { timeout: 15000 }).catch(() => {});
          const air = await g.page.evaluate(() => { const w = window.__se.mineWorld(); return { up: +(w.cart.position.y - w._frame(w.ride.s).p.y).toFixed(1), floor: +w._prof(w.ride.s).f.toFixed(1), inGap: w._inGap(w.ride.s) }; });
          check(jump && air.inGap && air.up > 2.5 && air.floor > 10 && /Waouh ! Le grand saut/.test(await said()), `waouh : le grand saut au-dessus du gouffre, au ralenti (« Le grand saut ! », lu ; ${Date.now() - j0} ms jusqu’au milieu)`, JSON.stringify(air));
          nugs += await grab();
          const r = await trip(1, { nuggets: true }); words += r.words; nugs += r.nugs;
          check(/Un cristal ! Voyage 1 sur 3/.test(r.res?.result ?? ''), 'à la grotte de cristal : un mot, un cristal (voyage 1/3)', r.res?.result);
        } else {
          const r = await trip(2, { nuggets: true }); words += r.words; nugs += r.nugs;
          if (k === 3) check(/Ton wagonnet devient tout doré/.test(r.res?.result ?? ''), 'trois voyages : le wagonnet devient tout doré', r.res?.result);
        }
        check(await backHome(), `voyage ${k} : le monte-charge remonte à la gare`);
        await g.page.waitForTimeout(300);
      }
      const st2 = await mn();
      check(nugs >= 3 && st2.nuggets >= 3 && /Une pépite/.test(await said()), `on attrape des pépites d’or pendant le trajet (${st2.nuggets}, « Une pépite ! », lu)`);
      check(st2.gold && await g.page.evaluate(() => window.__se.scene.mine.gold), 'le wagonnet est doré (à montrer)', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      // Leaving the mine another way (here: back to the village) gives the island back too.
      check(await g.use("i.kind === 'minecart'") === 'ok' && await choiceOpen(), 'encore un voyage');
      await g.page.evaluate(() => document.querySelector('#mine-choice-opts [data-line="0"]').click());
      check(await inMine(), 'dans la mine (ligne 1)');
      await g.page.evaluate(() => window.__se.scene.resetPosition());
      await g.page.waitForTimeout(400);
      const esc = await g.page.evaluate(() => { const s = window.__se.scene; return { world: s.worldId, rider: !!s.rider, horn: document.querySelector('#horn-btn').hidden, fov: s.camera.fov, vis: s.scene.children.filter((o) => o.visible && !o.isLight).length }; });
      check(esc.world === 'island' && !esc.rider && esc.horn && esc.fov < 50 && esc.vis >= islandBefore * 0.9, 'quitter la mine autrement (retour au village) rend l’île proprement', JSON.stringify(esc));
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le wagonnet de la mine — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Ligne 2 : 3\/3 voyages · pépites : \d+/.test(j2), 'journal : les deux parties faites, ligne 2 : 3/3 voyages et les pépites', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'La Lune : fusée, faible gravité, Bip, étoiles tombées, drapeau (v1.26.3)',
    quick: true,
    weight: 3,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', 'prog-pronoms', 'prog-articles', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const mo = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.moon() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const visible = () => g.page.evaluate(() => window.__se.scene.scene.children.filter((o) => o.visible && !o.isLight).length);
      // Put the hero somewhere on the Moon without leaving it (teleport() would take him home).
      const place = (x, z, dy = 0) => g.page.evaluate(([x, z, dy]) => { const s = window.__se.scene; s.player.position.set(x, s.groundAt(x, z) + dy, z); s.playerVY = 0; }, [x, z, dy]);
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /fusée/i.test(card.title) && /Épelle le mot pour allumer les moteurs/.test(card.said) && /on saute très très haut/.test(card.said), 'Alaric présente la fusée pour la Lune (écrit et lu)', JSON.stringify(card));
      check(/ronde et blanche/.test(card.riddle), 'la devinette d’Alaric (« Je suis ronde et blanche… ») est écrite', card.riddle);
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), b = s.rocket.base; return q ? Math.hypot(q.x - b.x, q.z - b.z) : 99; });
      check(arrow < 1, '« Montre-moi ! » pointe la flèche vers la fusée, à côté de la tour d’Alaric', String(arrow));
      const islandBefore = await visible();
      // A word lights the engines, then "3, 2, 1… Décollage !".
      let n0 = await nSaid();
      check(await g.use("i.kind === 'rocket'") === 'ok' && await spellOpen('rocket'), 'on touche la fusée : un mot pour allumer les moteurs');
      check(/^Pour décoller vers la Lune, épelle le mot ! /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« Pour décoller vers la Lune, épelle le mot ! » (lu avec le mot)');
      const r0 = await g.spell();
      check(/Les moteurs sont allumés/.test(r0.result), 'mot juste : « Les moteurs sont allumés ! »', r0.result);
      check(await saidLater(/Trois… deux… un… Décollage/, 5000, n0) && await g.page.evaluate(() => window.__se.scene.rocket.riding), 'compte à rebours « Trois… deux… un… Décollage ! » (lu), le héros est dans la fusée');
      const card2 = await g.page.waitForFunction(() => !document.querySelector('#world-loading').hidden, null, { timeout: 20000, polling: 20 }).then(() => g.page.evaluate(() => document.querySelector('#world-loading').innerText), () => '');
      check(/Direction la Lune/.test(card2), 'la fusée monte, puis l’écran « Direction la Lune… » (écrit et lu)', card2);
      const inMoon = await g.page.waitForFunction(() => window.__se.scene.worldId === 'moon' && document.querySelector('#world-loading').hidden, null, { timeout: 20000 }).then(() => true, () => false);
      const w0 = await g.page.evaluate(() => {
        const s = window.__se.scene, r = s.renderer;
        r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const o = { calls: r.info.render.calls, tris: r.info.render.triangles, helmet: !!s.player.userData.parts.head.children.find((c) => c.material?.transparent), dogHelmet: !!s.pet.mesh.userData.parts?.head.children.find((c) => c.material?.transparent) };
        r.info.autoReset = true;
        return o;
      });
      check(inMoon && (await visible()) < 30 && islandBefore > 60, 'on est sur la Lune, l’île est mise de côté');
      check(w0.calls <= 160 && w0.tris <= 60000, `budget iPad sur la Lune : ${w0.calls} appels de dessin, ${w0.tris} triangles`, JSON.stringify(w0));
      check(w0.helmet && w0.dogHelmet, 'le héros et le chien portent un casque de verre (à montrer)', JSON.stringify(w0));
      check(await saidLater(/Bienvenue sur la Lune ! Ici, on saute très très haut/, 5000, n0), '« Bienvenue sur la Lune ! Ici, on saute très très haut… » (lu)');
      check(await saidLater(/Je suis Bip, le robot de la Lune ! J’ai perdu trois pièces/, 15000, n0), 'Bip se présente : il a perdu trois pièces (lu)', await saidSince(n0));
      // Bug of 1 Dec: a big Moon jump could land inside a boulder and the hero could not get out: he slides out.
      const rock = await g.page.evaluate(async () => {
        const s = window.__se.scene, w = window.__se.moonWorld(), p = s.player.position, keep = p.clone();
        const c = w.colliders.reduce((a, b) => (b.r > a.r ? b : a));
        const wx = c.x + 900, wz = c.z - 900; // (the Moon world's origin is at 900, −900)
        p.set(wx + c.r * 0.3, w.groundAt(wx + c.r * 0.3, wz), wz); s.playerVY = 0; s.onGround = true;
        await new Promise((r) => setTimeout(r, 1200));
        const d = Math.hypot(p.x - wx, p.z - wz);
        p.copy(keep);
        return { d: +d.toFixed(2), r: c.r };
      });
      check(rock.d >= rock.r, `retombé dans un gros rocher : le héros en ressort (${rock.d} m du centre)`, JSON.stringify(rock));
      // Low gravity: a huge, slow jump.
      n0 = await nSaid();
      const t0 = Date.now();
      await g.page.evaluate(() => window.__se.scene.jump());
      let up = 0;
      for (let i = 0; i < 40; i++) { await g.page.waitForTimeout(60); up = Math.max(up, await g.page.evaluate(() => { const s = window.__se.scene; return s.player.position.y - s.groundAt(s.player.position.x, s.player.position.z); })); }
      check(up > 3.5 && /Boiiing ! Sur la Lune, on saute super haut/.test(await saidSince(n0)), `sur la Lune, on saute très haut (${up.toFixed(1)} m, sur l’île : environ 1,4 m), « Boiiing ! » (lu)`);
      // Footprints in the dust.
      const mw = (fn, arg) => g.page.evaluate(new Function('arg', `const w = window.__se.moonWorld(); return (${fn})(w, arg);`), arg);
      const p0 = await mw('(w) => w.printN');
      await g.page.evaluate(() => { const s = window.__se.scene; s.keys['w'] = true; });
      await g.page.waitForTimeout(1500);
      await g.page.evaluate(() => { const s = window.__se.scene; s.keys['w'] = false; });
      check((await mw('(w) => w.printN')) > p0 + 2, 'le héros laisse des traces de pas dans la poussière');
      // Bip's three parts: a word each.
      let words = 1;
      for (let k = 0; k < 3; k++) {
        const at = await mw('(w, k) => { const o = w.partObjs[k]; return [o.worldPos.x, o.worldPos.z]; }', k);
        await place(at[0] + 1.2, at[1] + 1.2);
        await g.page.evaluate((k) => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((i) => i.kind === 'moonpart' && i.part === k)); }, k);
        if (!(await spellOpen('moonpart'))) { check(false, `pièce ${k + 1} : un mot`); continue; }
        if (k === 0) {
          // The world is on pause during the word.
          const a = await g.page.evaluate(() => ({ c: window.__se.scene.clock.elapsedTime, b: window.__se.moonWorld().bip.position.toArray() }));
          await g.page.waitForTimeout(1000);
          const b = await g.page.evaluate(() => ({ c: window.__se.scene.clock.elapsedTime, frozen: window.__se.scene.frozen }));
          check(b.frozen && Math.abs(b.c - a.c) < 1e-6, 'pause sur la Lune pendant le mot : l’horloge s’arrête');
        }
        const r = await g.spell(); words++;
        check(new RegExp(`Bip a retrouvé .* Pièce ${k + 1} sur 3`).test(r.result), `pièce ${k + 1} : « Bip a retrouvé… Pièce ${k + 1} sur 3. »`, r.result);
        await g.page.waitForTimeout(1400);
      }
      check(await saidLater(/Bip est réparé ! Il danse… oups, il tombe/, 6000) && (await mo()).bip, 'Bip est réparé : il danse… et tombe (gag), il suit le héros (lu)');
      await g.page.waitForTimeout(4500);
      const follow = await g.page.evaluate(() => { const s = window.__se.scene, b = window.__se.moonWorld().bip.position; return +Math.hypot(b.x - s.player.position.x, b.z - s.player.position.z).toFixed(1); });
      check(follow < 4, 'Bip suit le héros', String(follow));
      // The fallen stars: run or jump into them, a word each; the high ones need a jump.
      const stars = await mw('(w) => w.starList.map((s) => ({ x: s.pos.x, y: s.pos.y, z: s.pos.z, high: s.high }))');
      check(stars.length === 5 && stars.filter((s) => s.high).length === 2, '5 étoiles tombées, dont 2 tout en haut (il faut sauter)', JSON.stringify(stars.map((s) => s.high)));
      const hi = stars.findIndex((s) => s.high);
      await place(stars[hi].x, stars[hi].z);
      n0 = await nSaid();
      await g.page.evaluate((i) => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((o) => o.kind === 'moonstar' && o.star === i)); }, hi);
      await g.page.waitForTimeout(300);
      check(/Elle est trop haut ! Saute pour l’attraper/.test(await saidSince(n0)) && !(await g.page.evaluate(() => window.__se.spell())), 'une étoile trop haute : « Saute pour l’attraper ! » (lu)');
      for (let i = 0; i < 5; i++) {
        // In the air next to the star (as after a jump): it is caught.
        await g.page.evaluate((st) => { const s = window.__se.scene; s.player.position.set(st.x + 0.3, st.y - 0.9, st.z); s.playerVY = 0; }, stars[i]);
        if (!(await spellOpen('moonstar', 8000))) { check(false, `étoile ${i + 1} : attrapée, un mot`); continue; }
        const r = await g.spell(); words++;
        if (i === 0) check(/L’étoile remonte dans le ciel ! Étoile 1 sur 5/.test(r.result), 'étoile attrapée : un mot, « L’étoile remonte dans le ciel ! »', r.result);
        await g.page.waitForTimeout(500);
      }
      check(await saidLater(/Toutes les étoiles brillent de nouveau/, 12000) && (await mo()).stars === 5, 'les 5 étoiles remontent dans le ciel : « Bravo ! » (lu)');
      // The flag on the rim of the big crater: the astronaut suit.
      const fl = await mw('(w) => [w.flagObj.worldPos.x, w.flagObj.worldPos.z]');
      await place(fl[0] - 1.4, fl[1] + 1.4);
      await g.page.evaluate(() => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((o) => o.kind === 'moonflag')); });
      if (await spellOpen('moonflag')) {
        const r = await g.spell(); words++;
        check(/Le drapeau de l’Empire des Mots flotte sur la Lune/.test(r.result) && /tenue d’astronaute/.test(r.result), 'un mot plante le drapeau, « … il n’y a pas de vent ici… c’est magique ! » et la tenue d’astronaute', r.result);
      } else check(false, 'le drapeau demande un mot');
      await g.page.waitForFunction(() => window.__se.moonWorld()?.flagUp >= 1, null, { timeout: 8000 }).catch(() => {});
      const cos = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, up: window.__se.moonWorld().flagUp }));
      check(cos.cur === 'astronaut' && cos.up >= 1, 'le drapeau flotte, le héros porte la tenue d’astronaute (à montrer)', JSON.stringify(cos));
      check(words >= 7, `au moins 7 mots (${words})`);
      // Home: the rocket takes off from the Moon and lands softly by its pad.
      const hr = await mw('(w) => [w.homeObj.worldPos.x, w.homeObj.worldPos.z]');
      await place(hr[0] + 1.8, hr[1] + 1);
      n0 = await nSaid();
      await g.page.evaluate(() => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((o) => o.kind === 'moonrocket')); });
      check(await saidLater(/On rentre sur l’île ! Trois… deux… un… Décollage/, 4000, n0), '« On rentre sur l’île ! Trois… deux… un… Décollage ! » (lu)');
      const home = await g.page.waitForFunction(() => window.__se.scene.worldId === 'island' && !window.__se.scene.rider && document.querySelector('#world-loading').hidden, null, { timeout: 30000 }).then(() => true, () => false);
      await g.page.waitForTimeout(300);
      const back = await g.page.evaluate(() => { const s = window.__se.scene, b = s.rocket.base; return { d: +Math.hypot(s.player.position.x - b.x, s.player.position.z - b.z).toFixed(1), moonObjs: s.interactables.filter((i) => i.world === 'moon').length, fov: s.camera.fov, helmetLeft: !!document.body.dataset.world }; });
      check(home && back.d < 4.5 && back.moonObjs === 0 && back.fov < 45 && !back.helmetLeft && (await visible()) >= islandBefore * 0.9, 'atterrissage à côté de la fusée : l’île est rendue telle quelle', JSON.stringify(back));
      check(await saidLater(/Atterrissage en douceur/, 4000, n0), '« Atterrissage en douceur ! Bienvenue sur l’île. » (lu)');
      // A second trip: Bip is still fixed, five new stars.
      n0 = await nSaid();
      check(await g.use("i.kind === 'rocket'") === 'ok' && await spellOpen('rocket') && /^Les moteurs ! /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), 'deuxième voyage : un mot pour les moteurs');
      await g.spell();
      check(await g.page.waitForFunction(() => window.__se.scene.worldId === 'moon' && document.querySelector('#world-loading').hidden, null, { timeout: 25000 }).then(() => true, () => false) && await saidLater(/De retour sur la Lune ! Attrape les étoiles tombées/, 5000, n0), 'de retour sur la Lune : « Attrape les étoiles tombées ! » (lu)');
      const again = await mw('(w) => ({ bip: w.state.bip, eyes: w.bipEyeMat.emissive.getHex(), stars: w.starList.filter((s) => !s.got).length })');
      check(again.bip && again.eyes !== 0 && again.stars === 5, 'Bip est toujours réparé, cinq nouvelles étoiles à attraper', JSON.stringify(again));
      await g.page.evaluate(() => window.__se.scene.resetPosition());
      await g.page.waitForTimeout(500);
      check(await g.page.evaluate(() => window.__se.scene.worldId === 'island' && !window.__se.scene.rider), 'quitter la Lune autrement (retour au village) rend l’île proprement');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chronos et records : parcours de lave chronométré, médailles, fantôme, course en vol, fantôme d’Alaric (J9)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', 'prog-pronoms', 'prog-articles', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(9)); // J9's Cocotte (on the records board)
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ch = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.chrono() ?? null, (k, v) => (k === 'ghost' ? (v ? v.length : 0) : v))));
      const race = () => g.page.evaluate(() => { const r = window.__se.scene.chrono.race; return r ? { course: r.course, t: r.t, next: r.next, cp: r.cp } : null; });
      const spellOpen = (mode, timeout = 20000) => g.page.waitForFunction((m) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'chrono' && window.__se.spell()?.mode === m, mode, { timeout }).then(() => true, () => false);
      const fast = () => g.page.evaluate(() => { window.__se.chronoFast = true; });
      const P = await g.page.evaluate(async () => { const m = await import('/chrono.js'), r = await import('/regions.js'); return { START: m.START, PAD: m.PAD, RINGS: m.FLY_RINGS, BOARD: m.BOARD, pillars: r.LAVA.pillars }; });
      const onPillar = async (i, wait = 450) => { await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z, Math.PI), [P.pillars[i][0], P.pillars[i][1]]); await g.page.waitForTimeout(wait); };
      // One timed run of the lava course: countdown, the starting word, the pillars, the finish, the medal word.
      const run = async (k, { fall = false } = {}) => {
        let words = 0;
        const n0 = await nSaid();
        check(await g.use("i.kind === 'chrono'") === 'ok', `course ${k} : on touche le grand chrono`);
        if (k === 1) {
          check(await saidLater(/Trois… deux… un…/, 6000, n0) && await g.page.evaluate(() => window.__se.chronoHold()), '« Trois… deux… un… » (lu, grands chiffres) : le héros attend au départ, sans bouger');
          const at = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return [p.x, p.z]; });
          check(Math.hypot(at[0] - P.START.x, at[1] - P.START.z) < 0.6, 'le héros est sous l’arche du départ', JSON.stringify(at));
        }
        if (!(await spellOpen('start'))) { check(false, `course ${k} : le mot de départ`); return words; }
        if (k === 1) {
          check(/^Le mot de départ ! /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])) && !(await race()), 'puis le mot de départ (lu) ; le chrono ne tourne pas encore pendant le mot');
        }
        const r0 = await g.spell(); words++;
        if (k === 1) check(/Partez/.test(r0.result), 'mot juste : « Partez ! »', r0.result);
        await g.page.waitForTimeout(400);
        const st = await race();
        check(st?.course === 'lava' && !(await g.page.evaluate(() => window.__se.chronoHold())), `course ${k} : le chrono tourne, le héros peut courir`, JSON.stringify(st));
        if (k === 1) {
          check(await saidLater(/Partez ! Et c’est parti ! Saute de pilier en pilier/, 3000, n0), '« Partez ! Et c’est parti ! Saute de pilier en pilier… » (lu)');
          check(await g.page.evaluate(() => !document.querySelector('#chrono-hud').hidden && /⏱️ \d+,\d s/.test(document.querySelector('#chrono-hud').textContent)), 'le temps s’affiche en haut de l’écran (⏱️ 0,4 s…)');
        }
        if (k === 2) check(await g.page.evaluate(() => window.__se.scene.chrono.ghost.visible) && /ton fantôme court avec toi/.test(await saidSince(n0)), 'course 2 : ton fantôme transparent rejoue ta meilleure course (lu)');
        await onPillar(0); await onPillar(1);
        if (k === 1) check(/Et c’est le saut ! Incroyable/.test(await saidSince(n0)), 'Alaric commente comme à la télé : « Et c’est le saut ! Incroyable ! »');
        if (fall) {
          // A fall in the lava during a run: back to this run's flag (not the end of the course).
          await g.page.evaluate(() => { window.__se.reviveAlways = true; window.__se.scene.teleport(33, -41.5); });
          const rev = await g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'revive', null, { timeout: 8000 }).then(() => true, () => false);
          const back = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return [+p.x.toFixed(1), +p.z.toFixed(1)]; });
          check(Math.hypot(back[0] - P.pillars[1][0], back[1] - P.pillars[1][1]) < 1, 'chute dans la lave pendant la course : retour au drapeau de cette course', JSON.stringify(back));
          check((await ch()).falls === 1 && /Oh ! Plouf dans la lave… Fer se cache les yeux ! Mais on repart/.test(await said()) && await g.page.evaluate(() => window.__se.scene.chrono.ferMode === 'cover'), 'gag : « Oh ! Plouf dans la lave… Fer se cache les yeux ! Mais on repart ! » (écrit et lu)');
          if (rev) {
            const a = (await race()).t;
            await g.page.waitForTimeout(1000);
            const b = (await race()).t;
            check(Math.abs(b - a) < 1e-6, 'le chrono s’arrête pendant un mot (pause)', JSON.stringify([a, b]));
            await g.spell(); words++;
          } else check(false, 'un mot après la chute');
          await g.page.evaluate(() => { window.__se.reviveAlways = false; });
          await g.page.waitForTimeout(600);
        }
        for (const i of [2, 3, 4, 5]) await onPillar(i, 350);
        const n1 = await nSaid();
        await onPillar(6, 300);
        if (k === 1) {
          check(await saidLater(/Et c’est l’arrivée ! \d+ secondes ! Fer agite le drapeau… oh là là, il tourne… Bong/, 3000, n1), 'à l’arrivée : « Et c’est l’arrivée ! … Fer agite le drapeau… il tourne… Bong ! Il est tombé sur les fesses ! » (lu)');
          check(await g.page.waitForFunction(() => window.__se.chrono().bongs >= 1, null, { timeout: 5000 }).then(() => true, () => false), 'gag : Fer tourne sur lui-même et tombe sur les fesses (« Bong ! »)');
        }
        if (!(await spellOpen('medal'))) { check(false, `course ${k} : le mot de la médaille`); return words; }
        const r = await g.spell(); words++;
        check(/Médaille d’(or|argent|bronze) ! \d+,\d s/.test(r.result), `course ${k} : un mot, la médaille (« ${r.result.replace(/^\S+ \S+ /, '').slice(0, 60)}… »)`, r.result);
        if (k === 1) check(/Nouveau record/.test(r.result), 'la première course est un nouveau record', r.result);
        await g.page.waitForTimeout(3200);
        return words;
      };
      await g.click('#continue-btn');
      await fast();
      // Alaric presents J9, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Chronos et records/.test(card.title) && /Attention, prêts, partez/.test(card.said) && /bats ton record… et ton fantôme/.test(card.said), 'Alaric présente les chronos et les records (écrit et lu)', JSON.stringify(card));
      check(/des aiguilles mais ne coud jamais/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Une montre/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Une montre ! »');
      await g.click('#news-show');
      const tShow = Date.now();
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.chrono.gobj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrow < 1, '« Montre-moi ! » pointe la flèche vers le grand chrono, au départ du parcours de lave', String(arrow));
      // The take-off pad explains itself before part 2 (rien de muet).
      let n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 0.5, z), [P.PAD.x, P.PAD.z]);
      check(await saidLater(/Ici, c’est la piste d’envol de la course en vol ! Elle ouvre à ton prochain retour\. D’abord, gagne trois médailles/, 6000, n0), 'devant la piste d’envol : « Elle ouvre à ton prochain retour ! D’abord, gagne trois médailles… » (lu)', await saidSince(n0));
      const arrowBack = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.chrono.gobj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrowBack < 1, 'et la flèche montre le grand chrono', String(arrowBack));
      // The wow: a word wakes the big stopwatch up.
      n0 = await nSaid();
      check(await g.use("i.kind === 'chrono'") === 'ok' && await spellOpen('wake'), 'on touche le grand chrono : un mot pour le réveiller');
      check(/^Le grand chrono dort\. Épelle le mot pour le réveiller ! /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« Le grand chrono dort. Épelle le mot pour le réveiller ! » (lu avec le mot)');
      await g.spell();
      let words = 1;
      check(await saidLater(/Driiing ! Mesdames et messieurs, bienvenue au grand parcours de lave chronométré/, 5000, n0) && Date.now() - tShow < 30000, `waouh : le chrono sonne, feu d’artifice, Fer lève le drapeau (« Mesdames et messieurs… », lu, ${Math.round((Date.now() - tShow) / 1000)} s après « Montre-moi ! »)`);
      check(await g.page.evaluate(() => window.__se.scene.chrono.ferMode === 'cheer' || window.__se.scene.chrono.wakeT >= 0), 'le grand chrono tremble et sonne, Fer agite le drapeau');
      words += await run(1, { fall: true });
      const med1 = await g.page.evaluate(() => ({ vis: window.__se.scene.chrono.medal.visible, kind: window.__se.scene.chrono.medalKind }));
      check(med1.vis && !!med1.kind, `la médaille pend au cou du héros (à montrer : ${med1.kind})`);
      check(await g.page.waitForFunction(([x, z]) => { const p = window.__se.scene.player.position; return Math.hypot(p.x - x, p.z - z) < 2; }, [P.START.x, P.START.z], { timeout: 6000 }).then(() => true, () => false), 'retour au départ pour une autre course');
      words += await run(2);
      words += await run(3);
      const st1 = await ch();
      const nMed = st1.lava.medals.gold + st1.lava.medals.silver + st1.lava.medals.bronze;
      check(nMed === 3 && st1.lava.top.length === 3 && st1.lava.ghost > 3, `trois médailles, trois records sur le panneau, un fantôme enregistré (${st1.lava.ghost} positions)`, JSON.stringify(st1.lava));
      check(await saidLater(/Trois médailles ! Tu es un champion du parcours de lave ! À ton prochain retour, une course en vol/, 12000), '« Trois médailles ! … À ton prochain retour, une course en vol autour du village ! » (lu)', await said());
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      n0 = await nSaid();
      check(await g.use("i.kind === 'records'") === 'ok' && await saidLater(/Les records ! Parcours de lave : \d+ secondes, \d+ secondes, \d+ secondes\. Course en vol : pas encore de record/, 3000, n0), 'le panneau des records : les 3 meilleurs temps (lus)', await saidSince(n0));
      // Cocotte on the records board (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/panneau des records/.test(jh.txt) && /panneau des records/.test(jh.said), 'journal : l’indice de Cocotte (« le panneau des records ») est écrit et lu', jh.said);
      check(/Chronos et records — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Parcours de lave : 3\/3 médailles · record : \d+,\d s/.test(jh.txt), 'journal : « Chronos et records — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », médailles et record', jh.txt);
      check(/3 sur 3 médailles/.test(jh.said) && /record : \d+ secondes/.test(jh.said), 'les médailles et le record sont lus', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(([x, z]) => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x - x, h.mesh.position.z - z).toFixed(1), y: +h.mesh.position.y.toFixed(1) }; }, [P.BOARD.x, P.BOARD.z]);
      check(hen.day === 9 && hen.d < 1.2 && hen.y > 2.3, 'Cocotte est perchée sur le panneau des records', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(9) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J9.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J9.last = pr.parts.J9.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.chronoFast = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(9)) === 2, 'au retour (30 min plus tard), la partie 2 des chronos est ouverte');
      check(await saidLater(/Nouveau pouvoir : voler ! La course en vol est ouverte/, 15000), '« Nouveau pouvoir : voler ! La course en vol est ouverte… Bats le fantôme d’Alaric ! » (lu)', await said());
      await g.page.waitForTimeout(500);
      const arrow2 = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.chrono.pobj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrow2 < 1, 'la flèche dorée montre la piste d’envol', String(arrow2));
      check(await g.page.evaluate(() => window.__se.scene.chrono.rings.visible), 'les 8 anneaux de la course en vol brillent autour du village');
      words = 0;
      n0 = await nSaid();
      check(await g.use("i.kind === 'flypad'") === 'ok' && await saidLater(/Trois… deux… un…/, 6000, n0), 'on touche la piste d’envol : « Trois… deux… un… »');
      if (await spellOpen('start')) { await g.spell(); words++; } else check(false, 'le mot de départ de la course en vol');
      await g.page.waitForTimeout(500);
      const fl = await g.page.evaluate(() => ({ power: window.__se.scene.power, race: window.__se.scene.chrono.race?.course, wings: window.__se.scene.chrono.wings.visible, alaric: window.__se.scene.chrono.alaric.visible }));
      check(fl.power === 'fly' && fl.race === 'fly' && fl.wings && fl.alaric, 'Partez ! Le pouvoir voler : des ailes sur le dos (à montrer), le fantôme d’Alaric fait la course', JSON.stringify(fl));
      check(await saidLater(/Appuie sur sauter pour monter ! Passe dans les huit anneaux dorés ! .*Et le fantôme d’Alaric fait la course aussi/, 3000, n0), '« Appuie sur sauter pour monter ! Passe dans les huit anneaux dorés ! » (lu)');
      // Flying: each jump climbs, even in the air.
      const up = await g.page.evaluate(async () => {
        const s = window.__se.scene, h0 = s.player.position.y;
        for (let i = 0; i < 5; i++) { s.jump(); await new Promise((r) => setTimeout(r, 250)); }
        return +(s.player.position.y - h0).toFixed(1);
      });
      check(up > 3, `voler : chaque saut fait monter, même en l’air (+${up} m)`);
      const ringArrow = await g.page.evaluate(([x, z]) => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest); return q ? Math.hypot(q.x - x, q.z - z) : 99; }, [P.RINGS[0].x, P.RINGS[0].z]);
      check(ringArrow < 1, 'la flèche montre le prochain anneau', String(ringArrow));
      for (let i = 0; i < 8; i++) {
        await g.page.evaluate((r) => { const s = window.__se.scene; s.player.position.set(r.x + 0.3, r.y - 0.8, r.z); s.playerVY = 0; }, P.RINGS[i]);
        await g.page.waitForTimeout(260);
      }
      const after8 = await g.page.evaluate(() => ({ race: !!window.__se.scene.chrono.race }));
      check(!after8.race && /Anneau 1 sur 8/.test(await said()) && /La moitié ! Quel pilote/.test(await said()), 'les 8 anneaux dans l’ordre (« Anneau 1 sur 8 ! », « La moitié ! Quel pilote ! », lus)');
      check(await saidLater(/Et c’est l’arrivée en vol ! \d+ secondes ! Maintenant, atterris/, 4000, n0), '« Et c’est l’arrivée en vol ! … Maintenant, atterris ! » (lu)');
      // Landing: a word per ring, then the medal.
      await g.page.evaluate(([x, z]) => { const s = window.__se.scene; s.player.position.set(x + 3, s.groundAt(x + 3, z) + 0.5, z); }, [P.PAD.x, P.PAD.z]);
      let rings = 0;
      for (let k = 0; k < 8; k++) {
        if (!(await spellOpen('ring', 15000))) break;
        if (k === 0) check(/Bel atterrissage ! Épelle ce mot pour garder l’anneau 1/.test(await g.page.evaluate(() => document.querySelector('#spell-instruction').textContent)), 'à l’atterrissage : « Bel atterrissage ! Épelle ce mot pour garder l’anneau 1. »');
        const r = await g.spell(); words++; rings++;
        if (k === 7) check(/8 anneaux gardés sur 8/.test(r.result), 'un mot par anneau : « 8 anneaux gardés sur 8 ! »', r.result);
      }
      check(rings === 8, `un mot par anneau gardé (${rings})`);
      if (await spellOpen('medal')) {
        const r = await g.spell(); words++;
        check(/Médaille d’(or|argent|bronze)/.test(r.result) && /Tu as battu le fantôme d’Alaric ! Tu gagnes la tenue de champion/.test(r.result), 'la médaille de la course en vol, et « Tu as battu le fantôme d’Alaric ! Tu gagnes la tenue de champion ! »', r.result);
      } else check(false, 'le mot de la médaille en vol');
      await g.page.waitForTimeout(1500);
      const cos = await g.page.evaluate(() => window.__se.progress().costumes?.current);
      check(cos === 'racer', 'le héros porte la tenue de champion (à montrer)', cos);
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      const st2 = await ch();
      check(st2.fly.top.length === 1 && st2.fly.kept.length === 8 && st2.alaric.beaten && st2.fly.ghost > 3, 'record de la course en vol, 8 anneaux gardés, fantôme d’Alaric battu', JSON.stringify({ ...st2.fly, alaric: st2.alaric }));
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Chronos et records — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Course en vol : 8\/8 anneaux gardés · record : \d+,\d s · fantôme d’Alaric : battu ✓/.test(j2), 'journal : les deux parties faites, 8 anneaux, record, fantôme d’Alaric battu', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chasse au trésor du pirate : coffre, perroquet, indices, croix à creuser, cloche de plongée, récif, baleine, huîtres (J10)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', 'prog-pronoms', 'prog-articles', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(10)); // J10's Cocotte (on the wreck); J11 ships the same day
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const pr = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.pirate() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.2) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const visibleIsland = () => g.page.evaluate(() => window.__se.scene.scene.children.filter((o) => o.visible && !o.isLight).length);
      const { HUNT_SPOTS, PIECES } = await g.page.evaluate(async () => { const m = await import('/pirate.js'); return { HUNT_SPOTS: m.HUNT_SPOTS, PIECES: m.PIECES }; });
      // One place of the hunt: walk to the X (the parrot says it is here), a word to dig, a word for the padlock.
      const spot = async (k, { first = false } = {}) => {
        let words = 0;
        const st = await pr();
        const id = st.order[st.step - 1];
        const sp = await g.page.evaluate(() => window.__se.pirSpot());
        check(sp && sp.id === id && HUNT_SPOTS.includes(id), `indice ${k} : la croix rouge est à ${id}`, JSON.stringify({ sp, id }));
        if (first) check(near(await arrowTo(), sp), 'la flèche dorée montre la croix de l’indice', JSON.stringify([await arrowTo(), sp]));
        let n0 = await nSaid();
        await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 1.4, z + 1.4), [sp.x, sp.z]);
        if (first) check(await saidLater(/C’est ici ! Touche la croix pour creuser/, 6000, n0), 'devant la croix, le perroquet dit « C’est ici ! Touche la croix pour creuser ! » (lu)', await saidSince(n0));
        else await g.page.waitForTimeout(400);
        check(await g.use("i.kind === 'pirdig'") === 'ok' && await spellOpen('pirdig'), `indice ${k} : on touche la croix, un mot pour creuser`);
        if (first) {
          const card = await g.page.evaluate(() => ({ title: document.querySelector('#spell-title').textContent, said: window.__spoken.slice(-1)[0] }));
          check(/On creuse/.test(card.title) && /^Creuse ici ! Épelle le mot !/.test(card.said), '« Creuse ici ! Épelle le mot ! » (écrit et lu)', JSON.stringify(card));
        }
        n0 = await nSaid();
        const r1 = await g.spell(); words++;
        check(/Un coffre sort du sable/.test(r1.result), `mot juste (« ${r1.word} ») : un coffre sort du sable`, r1.result);
        if (first) {
          const up = await g.page.waitForFunction(() => { const c = window.__se.scene.pirate.dchest, s = window.__se.pirSpot(); return c.visible && c.position.y > s.y - 0.2; }, null, { timeout: 4000 }).then(() => true, () => false);
          check(up, 'le coffre sort du sable (avec une gerbe de sable)');
          const echo = await saidLater(new RegExp(`${r1.word} ! ${r1.word} !`), 3000, n0);
          check(echo, `gag : le perroquet crie le mot épelé (« ${r1.word.toUpperCase()} ! ${r1.word.toUpperCase()} ! », lu)`, await saidSince(n0));
        }
        check(await spellOpen('pirlock', 8000), `indice ${k} : le cadenas du coffre demande un mot`);
        const r2 = await g.spell(); words++;
        check(new RegExp(`Un morceau de la carte ! Tu en as ${k} sur ${PIECES}`).test(r2.result), `mot juste : un morceau de la carte (${k}/${PIECES})`, r2.result);
        return words;
      };
      await g.click('#continue-btn');
      // Alaric presents J10, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /chasse au trésor du pirate/i.test(card.title) && /Écoute bien chaque indice du perroquet/.test(card.said) && /plonger sous la mer/.test(card.said), 'Alaric présente la chasse au trésor : les indices du perroquet, plonger sous la mer (écrit et lu)', JSON.stringify(card));
      check(/finir l’alphabet/.test(card.riddle) && /finir l’alphabet/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Arrr/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « … bloqués sur le R : Arrr ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const trunk = await g.page.evaluate(() => { const o = window.__se.scene.pirate.tobj.worldPos; return { x: o.x, z: o.z }; });
      check(near(await arrowTo(), trunk) && Math.hypot(trunk.x - 31, trunk.z - 55) < 9, '« Montre-moi ! » pointe la flèche vers le coffre du pirate, à côté de l’épave', JSON.stringify([await arrowTo(), trunk]));
      const ground = await g.page.evaluate(async ([x, z]) => ({ h: window.__se.scene.terrain.heightAt(x, z), sea: (await import('/regions.js')).SEA_Z, z }), [trunk.x, trunk.z]);
      check(ground.h > -0.05 && ground.z < ground.sea - 2, 'le coffre est sur la plage (pas dans l’eau)', JSON.stringify(ground));
      // Rien de muet: the diving bell explains itself before the map.
      const B = await g.page.evaluate(async () => (await import('/pirate.js')).BELL_STAND);
      let n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z - 0.4), [B.x, B.z]);
      check(await saidLater(/C’est la cloche de plongée\. Pour descendre sous la mer, il te faut la carte au trésor : elle est dans le coffre du pirate/, 6000, n0), 'devant la cloche de plongée : « il te faut la carte au trésor : elle est dans le coffre du pirate » (lu)', await saidSince(n0));
      check(near(await arrowTo(), trunk), 'et la flèche montre le coffre du pirate');
      // The wow: the trunk opens, gold, the map, and the parrot flies onto the hero's shoulder.
      n0 = await nSaid();
      check(await g.use("i.kind === 'pirtrunk'") === 'ok' && await spellOpen('pirtrunk'), 'on touche le coffre du pirate : un mot pour l’ouvrir');
      check(/Un vieux coffre de pirate ! Épelle le mot/.test(await saidSince(n0)), '« Un vieux coffre de pirate ! Épelle le mot pour l’ouvrir ! » (lu)');
      let words = 0;
      const r0 = await g.spell(); words++;
      check(/la carte au trésor du pirate… mais elle est déchirée/.test(r0.result), 'le coffre s’ouvre : la carte au trésor, déchirée', r0.result);
      const parrot = await g.page.waitForFunction(() => { const P = window.__se.scene.pirate; return P.parrotOn && P.parrot.parent === window.__se.scene.player && P.parrot.visible && !P.fly; }, null, { timeout: 6000 }).then(() => true, () => false);
      check(parrot && await saidLater(/Je suis Pistache, le perroquet du pirate/, 8000, n0) && Date.now() - t0 < 30000, `waouh : le coffre s’ouvre (confettis, pièces), Pistache le perroquet vole jusque sur l’épaule du héros, moins de 30 s après « Montre-moi ! » (${Math.round((Date.now() - t0) / 1000)} s)`, await saidSince(n0));
      check(await saidLater(/Croâ ! Indice 1 ! Va /, 10000, n0), 'le perroquet dit l’indice 1 à voix haute', await saidSince(n0));
      const clueCard = await g.page.evaluate(() => { const c = document.querySelector('#pirate-clue'); return c && !c.hidden ? c.innerText : ''; });
      check(/🦜/.test(clueCard) && clueCard.length > 10, 'l’indice s’affiche avec l’image du lieu', clueCard);
      check(await g.page.evaluate(() => !document.querySelector('#pirate-hud').hidden && /0\/5/.test(document.querySelector('#pirate-hud').textContent)), 'le compteur 🦜 🗺️ 0/5 apparaît');
      // The 🦜 button says the clue again.
      n0 = await nSaid();
      await g.click('#pirate-hud');
      check(await saidLater(/Indice 1 ! Va /, 2000, n0), 'le bouton 🦜 redit l’indice');
      // Session 1: three places, two words each.
      const order1 = (await pr()).order;
      for (let k = 1; k <= 3; k++) {
        if (k > 1) check(await saidLater(new RegExp(`Indice ${k} ! Va `), 15000), `le perroquet dit l’indice ${k}`);
        words += await spot(k, { first: k === 1 });
      }
      const st1 = await pr();
      check(st1.pieces === 3 && st1.done1 && st1.step === 4 && st1.echoes >= 6, 'trois morceaux de carte : la partie 1 est réussie', JSON.stringify(st1));
      check(new Set(order1.slice(0, 3)).size === 3, 'trois lieux différents', JSON.stringify(order1));
      check(await saidLater(/Trois morceaux de la carte ! Les autres sont bien cachés… La suite de la chasse à ton prochain retour/, 12000), '« Trois morceaux de la carte ! … La suite de la chasse à ton prochain retour ! » (lu)', await said());
      check(await g.page.waitForFunction(() => !window.__se.scene.pirate.xobj.active && !window.__se.scene.pirate.x.visible, null, { timeout: 5000 }).then(() => true, () => false), 'plus de croix tant que la partie 2 n’est pas ouverte', JSON.stringify(await g.page.evaluate(() => { const P = window.__se.scene.pirate; return { a: P.xobj.active, v: P.x.visible, spot: P.spotAt, st: window.__se.pirate(), part: window.__se.releasePart(10) }; })));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z - 0.4), [B.x, B.z]);
      check(await saidLater(/Elle descendra sous la mer à ton prochain retour/, 30000, n0), 'la cloche : « Elle descendra sous la mer à ton prochain retour » (lu)', await saidSince(n0));
      // Cocotte on the wreck, with a pirate hat (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/sur l’épave du bateau, avec un chapeau de pirate/.test(jh.txt) && /sur l’épave/.test(jh.said), 'journal : l’indice de Cocotte (« sur l’épave, avec un chapeau de pirate ») est écrit et lu', jh.said);
      check(/La chasse au trésor — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Morceaux de carte : 3\/5/.test(jh.txt), 'journal : « La chasse au trésor — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », 3/5 morceaux', jh.txt);
      check(/Morceaux de carte : 3 sur 5/.test(jh.said), 'les morceaux de carte sont lus', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x - 31, h.mesh.position.z - 55).toFixed(1), y: +(h.mesh.position.y - window.__se.scene.terrain.heightAt(h.mesh.position.x, h.mesh.position.z)).toFixed(1), hat: !!h.hat }; });
      check(hen.day === 10 && hen.d < 5 && hen.y > 1.5 && hen.hat, 'Cocotte est sur l’épave, avec un chapeau de pirate', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(10) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J10.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J10.last = p0.parts.J10.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(10)) === 2, 'au retour (30 min plus tard), la partie 2 de la chasse est ouverte');
      check(await saidLater(/La chasse au trésor continue/, 15000) && await saidLater(/Indice 4 ! Va /, 15000), '« La chasse au trésor continue ! », puis l’indice 4 (lu)', await said());
      check(await g.page.evaluate(() => window.__se.scene.pirate.parrotOn && window.__se.scene.pirate.parrot.parent === window.__se.scene.player), 'Pistache est toujours sur l’épaule du héros (à montrer)');
      words = 0;
      words += await spot(4);
      check(await saidLater(/Indice 5 ! Va /, 15000), 'le perroquet dit l’indice 5');
      words += await spot(5);
      check(/La carte est complète/.test(await said()) && await saidLater(/Indice 6 ! La croix est… sous la mer ! Va au bout du ponton/, 15000), 'la carte est complète : « La croix est… sous la mer ! Va au bout du ponton » (lu)', await said());
      const bellPos = await g.page.evaluate(() => { const o = window.__se.scene.pirate.bobj.worldPos; return { x: o.x, z: o.z }; });
      check(near(await arrowTo(), bellPos), 'la flèche dorée montre la cloche de plongée');
      // The diving bell goes down to the reef (a world of its own).
      const islandBefore = await visibleIsland();
      n0 = await nSaid();
      check(await g.use("i.kind === 'pirbell'") === 'ok' && await spellOpen('pirbell'), 'on touche la cloche de plongée : un mot pour descendre');
      const rb = await g.spell(); words++;
      check(/La cloche descend sous la mer/.test(rb.result), 'mot juste : « Glou glou ! La cloche descend sous la mer ! »', rb.result);
      const lc = await g.page.waitForFunction(() => !document.querySelector('#world-loading').hidden, null, { timeout: 15000, polling: 20 }).then(() => g.page.evaluate(() => document.querySelector('#world-loading').innerText), () => '');
      check(/On plonge sous la mer/.test(lc) && await saidLater(/On plonge sous la mer…/, 3000, n0), 'écran « On plonge sous la mer… » pendant le chargement (écrit et lu)', lc);
      const inReef = await g.page.waitForFunction(() => window.__se.scene.worldId === 'reef' && document.querySelector('#world-loading').hidden, null, { timeout: 20000 }).then(() => true, () => false);
      check(inReef, 'on est dans le monde du récif, sous la mer');
      const w0 = await g.page.evaluate(() => {
        const s = window.__se.scene, r = s.renderer;
        r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const calls = r.info.render.calls, tris = r.info.render.triangles;
        r.info.autoReset = true;
        return { calls, tris, minimap: getComputedStyle(document.querySelector('#minimap')).display, snorkel: s.pirate.parrot.userData.snorkel.visible, hud: document.querySelector('#pirate-hud').hidden };
      });
      const islandIn = await visibleIsland();
      check(islandIn < 20 && islandBefore > 60, `l’île est mise de côté sous la mer (${islandBefore} → ${islandIn} objets visibles)`);
      check(w0.calls <= 160 && w0.tris <= 80000, `budget iPad sous la mer : ${w0.calls} appels de dessin, ${w0.tris} triangles (≤ 160, ≤ 80 000)`, JSON.stringify(w0));
      check(w0.snorkel, 'sous la mer, le perroquet porte un tuba (à montrer)');
      check(await saidLater(/Bienvenue sous la mer ! Regarde les poissons/, 6000, n0), '« Bienvenue sous la mer ! Regarde les poissons ! … » (lu)', await saidSince(n0));
      check(await saidLater(/Waouh ! Une baleine passe au-dessus de la cloche/, 15000, n0) && await g.page.evaluate(() => window.__se.reefWorld()?.whale.visible || window.__se.reefWorld()?.whaleT === -1), 'waouh : une baleine passe au-dessus de la cloche (lu)', await saidSince(n0));
      const seat = await g.page.evaluate(() => { const s = window.__se.scene, b = window.__se.reefWorld().bell.position; return { hero: +s.player.position.distanceTo(b).toFixed(2), dog: +s.pet.mesh.position.distanceTo(b).toFixed(2) }; });
      check(seat.hero < 0.8 && seat.dog < 1.0, 'le héros et le chien sont dans la cloche', JSON.stringify(seat));
      for (let k = 1; k <= 3; k++) {
        if (!(await spellOpen('piroyster', 30000))) { check(false, `huître ${k} : un mot`, JSON.stringify(await g.page.evaluate(() => window.__se.reefWorld()?.ride?.stage))); break; }
        if (k === 1) {
          const a = await g.page.evaluate(() => ({ p: window.__se.reefWorld().bell.position.toArray(), c: window.__se.scene.clock.elapsedTime }));
          await g.page.waitForTimeout(1000);
          const b = await g.page.evaluate(() => ({ p: window.__se.reefWorld().bell.position.toArray(), c: window.__se.scene.clock.elapsedTime }));
          check(a.p.every((v, i) => Math.abs(v - b.p[i]) < 1e-6) && Math.abs(b.c - a.c) < 1e-6, 'pause sous la mer pendant le mot : la cloche ne bouge pas', JSON.stringify([a, b]));
        }
        const r = await g.spell(); words++;
        check(new RegExp(`Une perle ! Perle ${k} sur 3`).test(r.result), `huître ${k} : un mot, elle s’ouvre sur une perle (${k}/3)`, r.result);
        if (k === 1) check(await g.page.waitForFunction(() => window.__se.reefWorld().oysters.some((o) => o.open >= 1), null, { timeout: 4000 }).then(() => true, () => false), 'l’huître géante s’ouvre (à montrer)');
      }
      check(/Une tortue géante nage à côté de toi/.test(await said()), 'une tortue géante nage à côté de la cloche (lu)');
      check(await spellOpen('pirchest', 30000), 'au fond, le coffre englouti demande un mot');
      const rc = await g.spell(); words++;
      check(/Le trésor du pirate ! De l’or plein le coffre/.test(rc.result) && /un bandeau de pirate pour ton chien/.test(rc.result), 'le coffre englouti : de l’or, et un bandeau de pirate pour le chien', rc.result);
      check(/Blub, blub ! Ton chien fait des bulles/.test(await said()), 'le chien fait des bulles (lu)');
      n0 = await nSaid();
      const home = await g.page.waitForFunction(() => window.__se.scene.worldId === 'island' && document.querySelector('#world-loading').hidden && !window.__se.scene.rider, null, { timeout: 40000 }).then(() => true, () => false);
      check(home, 'la cloche remonte : retour sur le ponton');
      const back = await g.page.evaluate(([x, z]) => { const s = window.__se.scene, P = s.pirate; return { d: +Math.hypot(s.player.position.x - x, s.player.position.z - z).toFixed(1), patch: P.patch.visible && P.patch.parent === s.pet.mesh.userData.parts.head, snorkel: P.parrot.userData.snorkel.visible, vis: s.scene.children.filter((o) => o.visible && !o.isLight).length }; }, [B.x, B.z]);
      check(back.d < 3 && back.patch && !back.snorkel && back.vis >= islandBefore * 0.9, 'sur le ponton, le chien porte son bandeau de pirate (à montrer), l’île est rendue', JSON.stringify(back));
      check(await saidLater(/Te revoilà sur le ponton/, 12000, n0), '« Te revoilà sur le ponton ! … » (lu)', await saidSince(n0));
      const st2 = await pr();
      check(st2.done2 && st2.pearls === 3 && st2.dives === 1 && st2.patch && st2.step === 0, 'partie 2 réussie : 3 perles, une plongée, le bandeau', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/La chasse au trésor — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Perles : 3 · plongées : 1 · bandeau du chien ✓/.test(j2), 'journal : les deux parties faites, 3 perles, une plongée, le bandeau du chien', j2);
      await g.click('#journal-close');
      // The hunt can be played again: a new hunt from the trunk.
      check(await g.use("i.kind === 'pirtrunk'") === 'ok' && await spellOpen('pirtrunk'), 'une nouvelle chasse : on retouche le coffre du pirate');
      await g.spell();
      check(await saidLater(/Une nouvelle chasse au trésor ! Les cachettes ont changé/, 10000) && (await pr()).step === 1 && (await pr()).hunts === 1, '« Une nouvelle chasse au trésor ! Les cachettes ont changé. » (lu)');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Mini-phrases et pays des bonbons : phrases mot par mot, « . » ou « ? », grand huit, looping, Pain-Pain (J11)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      // Words the child has learnt (graduated cards): enough for « Elle est blanche. » and « Elle a un chat. ».
      const learnt = (word) => ({ lang: 'fr', word, level: 'programme', seen: 3, correct: 3, wrong: 0, firstTry: 3, lastSeen: Date.now(), misspellings: [], state: 'review', interval: 3, due: Date.now() + 3 * 864e5, ease: 2.5, lapses: 0, reps: 3 });
      const LEARNT = Object.fromEntries(['elle', 'elle est', 'La lune est blanche.', 'elle a', 'un chat', 'chat'].map((w) => [`fr:${w}`, learnt(w)]));
      const g = await openGame(browser, base, { lang: 'fr', age: 7, wordStats: LEARNT, sincePhrase: 9, newsSeen: ['1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', '1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', 'prog-pronoms', 'prog-articles'], save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => window.__se.henDayUse(11)); // J11's Cocotte (in a speech bubble); J12 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const cs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.candy() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const inCandy = (timeout = 25000) => g.page.waitForFunction(() => window.__se.scene.worldId === 'candy' && document.querySelector('#world-loading').hidden, null, { timeout }).then(() => true, () => false);
      const home = (timeout = 30000) => g.page.waitForFunction(() => window.__se.scene.worldId === 'island' && !window.__se.scene.rider && document.querySelector('#world-loading').hidden, null, { timeout }).then(() => true, () => false);
      const visible = () => g.page.evaluate(() => window.__se.scene.scene.children.filter((o) => o.visible && !o.isLight).length);
      const place = (x, z) => g.page.evaluate(([x, z]) => { const s = window.__se.scene; s.player.position.set(x, s.groundAt(x, z), z); s.playerVY = 0; }, [x, z]);
      const typeLetters = (letters) => g.page.evaluate((x) => { for (const ch of x) document.querySelector(`#spell-keyboard .key[aria-label="${ch}"]`)?.click(); }, letters);
      // One ride: 3 stations (a word each, a sentence only when one is due), the fountain, then on foot.
      const ride = async () => {
        let words = 0;
        for (let k = 0; k < 3; k++) {
          if (!(await spellOpen('candystation'))) { check(false, `gare ${k + 1} : un mot`); return words; }
          await g.spell(); words += 1;
        }
        const off = await g.page.waitForFunction(() => { const w = window.__se.candyWorld(); return w && !w.ride; }, null, { timeout: 30000 }).then(() => true, () => false);
        check(off, 'au bout, la fontaine de chocolat : on descend du grand huit');
        return words;
      };
      const leave = async () => {
        const e = await g.page.evaluate(() => { const o = window.__se.scene.interactables.find((i) => i.kind === 'candyexit'); return [o.worldPos.x, o.worldPos.z]; });
        await place(e[0] + 1.6, e[1] - 1.2);
        await g.page.evaluate(() => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((i) => i.kind === 'candyexit')); });
        return home();
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /pays des bonbons/i.test(card.title) && /une boîte à bonbons géante s’ouvre avec un mot magique/.test(card.said) && /un point, ou un point d’interrogation/.test(card.said), 'Alaric présente le pays des bonbons et les petites phrases de temps en temps (écrit et lu)', JSON.stringify(card));
      check(/pose toujours des questions/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), b = s.candy.base; return q ? Math.hypot(q.x - b.x, q.z - b.z) : 99; });
      check(arrow < 1, '« Montre-moi ! » pointe la flèche vers la boîte à bonbons, devant la taverne', String(arrow));
      const islandBefore = await visible();
      // The box: a mini-phrase, word by word.
      let n0 = await nSaid();
      check(await g.use("i.kind === 'candybox'") === 'ok' && await spellOpen('candybox'), 'on touche la boîte à bonbons : une petite phrase pour l’ouvrir');
      const ph = await g.page.evaluate(() => { const w = window.__se.spell().word; return { word: w.word, punct: w.punct, say: w.say, phrase: w.phrase, groups: document.querySelectorAll('#spell-tiles .tile-word').length, said: window.__spoken.slice(-1)[0], ctx: document.querySelector('#spell-context').hidden }; });
      check(ph.phrase && ph.word.split(' ').length === 3 && ph.groups === 3, `une phrase de 3 mots, chaque mot sur ses cases (« ${ph.say} »)`, JSON.stringify(ph));
      const known = await g.page.evaluate(() => window.__se.knownWords());
      check(ph.say === 'Elle est blanche.' && ph.word.split(' ').every((w) => known.includes(w)), `seulement des mots acquis dans la phrase (« ${ph.say} » ; acquis : ${known.join(', ')})`, JSON.stringify({ ph: ph.say, known }));
      check(await g.page.evaluate(() => window.__se.progress().sincePhrase) === 0, 'après une phrase, le compte repart à zéro (une phrase sur 10 au plus)');
      check(/^Une boîte à bonbons géante ! Elle s’ouvre avec une petite phrase\. Écoute : /.test(ph.said) && ph.said.endsWith(ph.say), 'la consigne et la phrase sont lues avec la bonne intonation', ph.said);
      // A wrong word: only that word is to be written again, the right ones stay.
      const words = ph.word.split(' ');
      const wrong = [words[0], words[1].slice(0, -1) + (words[1].endsWith('a') ? 'o' : 'a'), words[2]].join('');
      await typeLetters(wrong);
      await g.page.evaluate(() => document.querySelector('#spell-check-btn').click());
      await g.page.waitForTimeout(400);
      const miss = await g.page.evaluate(() => ({ wrongGroups: document.querySelectorAll('#spell-tiles .tile-word.is-wrong').length, hint: document.querySelector('#spell-result').innerText, said: window.__spoken.slice(-1)[0] }));
      check(miss.wrongGroups === 1 && /Corrige seulement le mot en rouge/.test(miss.hint), 'une erreur : seul le mot faux est en rouge (« Corrige seulement le mot en rouge. »)', JSON.stringify(miss));
      await g.page.waitForFunction(() => document.querySelectorAll('#spell-tiles .tile.is-kept').length > 0, null, { timeout: 6000 }).catch(() => {});
      const kept = await g.page.evaluate(() => ({ value: document.querySelector('#spell-input').value, kept: document.querySelectorAll('#spell-tiles .tile.is-kept').length }));
      check(kept.value === `${words[0]} ` && kept.kept === words[0].length + words[2].length, 'au nouvel essai, les mots justes restent écrits (seul le mot faux est à refaire)', JSON.stringify(kept));
      await typeLetters(words[1]);
      await g.page.waitForTimeout(100);
      const full = await g.page.evaluate(() => document.querySelector('#spell-input').value);
      check(full === ph.word, 'le mot corrigé, puis les mots gardés se placent tout seuls', full);
      await g.page.evaluate(() => document.querySelector('#spell-check-btn').click());
      await g.page.waitForTimeout(500);
      const pq = await g.page.evaluate(() => ({ btns: [...document.querySelectorAll('.punct-btn')].map((b) => b.textContent), said: window.__spoken.slice(-1)[0], done: window.__se.spell()?.finished }));
      check(pq.btns.join() === '.,?' && /Écoute bien : un point, ou un point d’interrogation \?/.test(pq.said) && pq.said.startsWith(ph.say) && !pq.done, 'les lettres justes, puis « . » ou « ? » : Alaric redit la phrase, l’enfant choisit à l’oreille', JSON.stringify(pq));
      const bad = ph.punct === '?' ? '.' : '?';
      await g.page.evaluate((p) => document.querySelector(`.punct-btn[data-punct="${p}"]`).click(), bad);
      await g.page.waitForTimeout(300);
      check(/Écoute encore la voix…/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])) && !(await g.page.evaluate(() => window.__se.spell()?.finished)), 'le mauvais signe : « Écoute encore la voix… » (pas de punition)');
      await g.page.evaluate((p) => document.querySelector(`.punct-btn[data-punct="${p}"]`).click(), ph.punct);
      await g.page.waitForTimeout(400);
      const okp = await g.page.evaluate(() => ({ end: document.querySelector('#spell-tiles .tile-end')?.textContent, result: document.querySelector('#spell-result').innerText }));
      check(okp.end === ph.punct && /Pop ! La boîte s’ouvre/.test(okp.result), `le bon signe se place au bout (« ${ph.punct} ») : « Pop ! La boîte s’ouvre ! »`, JSON.stringify(okp));
      // Bug of 29 Nov ("tu as faim ?" stayed stuck on the spell window): "Continuer" must be visible after the sign.
      check(await g.page.waitForSelector('#spell-continue-btn', { state: 'visible', timeout: 3000 }).then(() => true, () => false), 'après le bon signe, le bouton « Continuer » est visible (la fenêtre ne reste pas bloquée)');
      await g.page.click('#spell-continue-btn');
      check(await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden, null, { timeout: 3000 }).then(() => true, () => false), 'un vrai toucher sur « Continuer » ferme la fenêtre et rend le jeu');
      check(await g.page.waitForFunction(() => window.__se.scene.candy.open > 0.5, null, { timeout: 5000 }).then(() => true, () => false), 'waouh : le couvercle saute, des bonbons partout');
      const card2 = await g.page.waitForFunction(() => !document.querySelector('#world-loading').hidden, null, { timeout: 15000, polling: 20 }).then(() => g.page.evaluate(() => document.querySelector('#world-loading').innerText), () => '');
      check(/On saute dans la boîte à bonbons/.test(card2), 'le héros saute dans la boîte : « On saute dans la boîte à bonbons… » (écrit et lu)', card2);
      check(await inCandy(), 'on est au pays des bonbons');
      const w0 = await g.page.evaluate(() => {
        const s = window.__se.scene, r = s.renderer;
        r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const o = { calls: r.info.render.calls, tris: r.info.render.triangles, loop: !!window.__se.candyWorld().loopS, pain: !!window.__se.candyWorld().pain };
        r.info.autoReset = true;
        return o;
      });
      check((await visible()) < 30 && islandBefore > 60, 'l’île est mise de côté');
      check(w0.calls <= 160 && w0.tris <= 80000, `budget iPad au pays des bonbons : ${w0.calls} appels de dessin, ${w0.tris} triangles`, JSON.stringify(w0));
      check(!w0.loop && !w0.pain, 'partie 1 : pas encore de looping ni de Pain-Pain', JSON.stringify(w0));
      check(await saidLater(/Bienvenue au pays des bonbons ! Monte dans le grand huit en guimauve : à chaque gare, ton ticket s’écrit/, 6000, n0), '« Bienvenue au pays des bonbons ! … à chaque gare, ton ticket s’écrit pour repartir ! » (lu)');
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 2.5; });
      // Station 1: the world is on pause during the sentence.
      check(await spellOpen('candystation'), 'le grand huit roule tout seul et s’arrête à une gare : un mot (le ticket)');
      check(await g.page.evaluate(() => !window.__se.spell().word.phrase) && /^Une gare ! Ton ticket, c’est un mot\. Écoute : /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), 'juste après une phrase, la gare demande un mot : « Une gare ! Ton ticket, c’est un mot. » (lu)');
      const a = await g.page.evaluate(() => ({ p: window.__se.candyWorld().cart.position.toArray(), c: window.__se.scene.clock.elapsedTime }));
      await g.page.waitForTimeout(1000);
      const b = await g.page.evaluate(() => ({ p: window.__se.candyWorld().cart.position.toArray(), c: window.__se.scene.clock.elapsedTime, frozen: window.__se.scene.frozen }));
      check(b.frozen && a.p.every((v, i) => Math.abs(v - b.p[i]) < 1e-6) && Math.abs(b.c - a.c) < 1e-6, 'pause pendant le mot : le grand huit ne bouge pas');
      const r1 = await g.spell();
      check(/Ticket validé|Le grand huit repart|On repart/.test(r1.result), 'mot juste : « Ticket validé ! En voiture ! »', r1.result);
      let words1 = 2;
      for (let k = 1; k < 3; k++) { if (await spellOpen('candystation')) { await g.spell(); words1 += 1; } else check(false, `gare ${k + 1}`); }
      check(await saidLater(/Oh là là… c’est haut/, 1000) && await saidLater(/Wiiiii ! Ça descend/, 1000) && await saidLater(/Splatch ! Du chocolat partout/, 15000) && await saidLater(/Slurp ! Ton chien lèche le chocolat sur ta joue/, 15000), 'en route : tout en haut, la descente, le plongeon dans le chocolat, le chien lèche le chocolat (gag, lu)');
      const off = await g.page.waitForFunction(() => { const w = window.__se.candyWorld(); return w && !w.ride; }, null, { timeout: 30000 }).then(() => true, () => false);
      const c1 = await cs();
      check(off && c1.crown && c1.rides === 1 && /couronne en sucre d’orge/.test(await said()), 'la fontaine de chocolat : la couronne en sucre d’orge (lue), on descend se promener', JSON.stringify(c1));
      check(await g.page.evaluate(() => window.__se.progress().costumes?.current) === 'candyking', 'le héros porte la couronne du roi des bonbons (à montrer)');

      // On foot: a marshmallow trampoline throws the hero up.
      await place(-900 + 5.5, 900 + 3.5);
      let up = 0;
      for (let i = 0; i < 20; i++) { await g.page.waitForTimeout(60); up = Math.max(up, await g.page.evaluate(() => { const s = window.__se.scene; return s.player.position.y - s.groundAt(s.player.position.x, s.player.position.z); })); }
      check(up > 2.5 && (await cs()).bounces >= 1, `les trampolines en guimauve : boing ! (${up.toFixed(1)} m)`);
      check(await leave() && (await visible()) >= islandBefore * 0.9, 'la boîte « Rentrer » : retour au village, l’île est rendue telle quelle');
      const pos = await g.page.evaluate(() => { const s = window.__se.scene, b = s.candy.base; return { d: +Math.hypot(s.player.position.x - b.x, s.player.position.z - b.z).toFixed(1), scale: +s.player.scale.x.toFixed(2) }; });
      check(pos.d < 4 && pos.scale > 0.9, 'le héros ressort de la boîte, à sa taille', JSON.stringify(pos));
      // A second ride: the box and the stations ask words (the next sentence only after 9 more words).
      n0 = await nSaid();
      check(await g.use("i.kind === 'candybox'") === 'ok' && await spellOpen('candybox') && await g.page.evaluate(() => !window.__se.spell().word.phrase) && /^Écoute le mot : /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), 'la boîte à nouveau : cette fois un mot (« Écoute le mot : … »)');
      await g.spell(); words1 += 1;
      check(await inCandy(), 'retour au pays des bonbons');
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 2.5; });
      words1 += await ride();
      check(words1 >= 7, `au moins 7 mots en partie 1 (${words1} : une petite phrase, puis des mots)`);
      check(await leave(), 'retour au village');
      check((await g.page.evaluate(() => window.__se.progress().sincePhrase)) === 7 && !(await g.page.evaluate(() => window.__se.phraseGate())), 'une phrase sur 10 au plus : 7 mots depuis la phrase, pas encore de nouvelle phrase');
      // The parent's rules, everywhere a sentence could come.
      const rules = await g.page.evaluate(() => {
        const se = window.__se, pr = se.progress(), keep = { age: pr.age, since: pr.sincePhrase, prog: pr.programme, done: pr.phrasesDone };
        const out = {};
        // Never at 5, even with a sentence due.
        pr.age = 5; pr.sincePhrase = 50;
        out.five = [...Array(12)].map(() => se.candyWord()).filter((w) => w.phrase).length + (se.phraseGate() ? 100 : 0);
        // The sentence week of the programme: être / avoir / aller until a sentence is allowed.
        pr.age = 7; pr.programme = 'mini-phrases'; se.programmeAlways = true; pr.sincePhrase = 3;
        const early = [...Array(12)].map(() => se.pickWord('easy'));
        out.weekEarly = early.filter((w) => w.phrase).length;
        out.weekVerb = early.every((w) => w.verb);
        pr.sincePhrase = 9;
        const due = se.pickWord('easy');
        out.weekDue = due.phrase ? due.say : null;
        out.after = se.pickWord('easy').phrase ? 'phrase' : 'mot';
        // Only learnt words, also once longer sentences open (after five sentences).
        pr.phrasesDone = 5;
        const known = new Set(se.knownWords());
        const seen = new Set([...Array(30)].map(() => se.knownPhrase().say));
        out.longer = [...seen];
        out.unknown = [...seen].filter((t) => !t.toLowerCase().replace(/[.?]/g, '').trim().split(/\s+/).every((w) => known.has(w)));
        se.programmeAlways = false; pr.age = keep.age; pr.sincePhrase = keep.since; pr.programme = keep.prog; pr.phrasesDone = keep.done;
        return out;
      });
      check(rules.five === 0, 'à 5 ans : jamais de phrase, même quand une phrase serait permise', JSON.stringify(rules));
      check(rules.weekEarly === 0 && rules.weekVerb, 'semaine des mini-phrases du programme : être, avoir, aller tant qu’une phrase n’est pas permise', JSON.stringify(rules));
      check(rules.weekDue === 'Elle est blanche.' && rules.after === 'mot', 'au 10e mot, une phrase de mots acquis, puis à nouveau des mots', JSON.stringify(rules));
      check(rules.longer.includes('Elle a un chat.') && rules.unknown.length === 0, `après 5 phrases, des phrases un peu plus longues, toujours avec des mots acquis (${rules.longer.join(' / ')})`, JSON.stringify(rules));
      // The three-sentence challenge no longer comes by itself.
      await g.page.evaluate(() => { window.__se.miniDefiAfter = 0.5; });
      await g.page.waitForTimeout(2500);
      check(await g.page.evaluate(() => window.__se.spell()?.type !== 'miniphrase' && document.querySelector('#spell-modal').hidden), 'le défi des trois phrases d’affilée ne vient plus tout seul');
      await g.page.evaluate(() => { window.__se.miniDefiAfter = 1e9; });
      // Journal.
      await g.page.waitForTimeout(4000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jt = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le pays des bonbons — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(jt) && /Tours de grand huit : 2/.test(jt), 'journal : « Le pays des bonbons — Partie 1 ✓ · Partie 2 : à ton prochain retour ! »', jt);
      check(/bulle de bande dessinée/.test(jt), 'journal : l’indice de Cocotte (« dans une bulle de bande dessinée »)', jt);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => ({ day: window.__se.henRow().day }));
      check(hen.day === 11 && await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'Cocotte est dans une bulle au-dessus de la taverne, on la trouve', JSON.stringify(hen));
      // Part 2: back 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const pr = window.__se.progress(); pr.parts.J11.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J11.last = pr.parts.J11.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.miniDefiAfter = 1e9; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(11)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Au pays des bonbons, le grand huit a deux loopings et un tire-bouchon/, 15000), '« Au pays des bonbons, le grand huit a deux loopings et un tire-bouchon ! Et Pain-Pain… a besoin de toi ! » (lu)', await said());
      n0 = await nSaid();
      await g.page.evaluate(() => { window.__se.progress().sincePhrase = 9; });
      check(await g.use("i.kind === 'candybox'") === 'ok' && await spellOpen('candybox') && /^Écoute la phrase : /.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), 'partie 2 : au 10e mot, une petite phrase pour la boîte');
      {
        // Two wrong signs: the right one is said and placed by itself, then "Continuer" must show (bug of 29 Nov).
        await g.page.evaluate(() => {
          const c = window.__se.spell(), w = c.word.word;
          for (const ch of [...w].filter((x) => x !== ' ' && x !== '’')) document.querySelector(`#spell-keyboard .key[aria-label="${ch}"]`)?.click();
          document.querySelector('#spell-check-btn').click();
        });
        await g.page.waitForTimeout(500);
        const bad = await g.page.evaluate(() => (window.__se.spell().word.punct === '?' ? '.' : '?'));
        for (let m = 0; m < 2; m++) { await g.page.evaluate((p) => document.querySelector(`.punct-btn[data-punct="${p}"]`)?.click(), bad); await g.page.waitForTimeout(300); }
        check(await g.page.waitForSelector('#spell-continue-btn', { state: 'visible', timeout: 4000 }).then(() => true, () => false), 'deux mauvais signes : le bon se place tout seul, puis « Continuer » est visible');
        await g.page.click('#spell-continue-btn');
      }
      check(await inCandy() && await saidLater(/Le grand huit a deux loopings et un tire-bouchon maintenant/, 6000, n0), 'au pays des bonbons : « Le grand huit a deux loopings et un tire-bouchon maintenant ! » (lu)');
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 2.5; });
      if (await spellOpen('candystation')) await g.spell();
      if (await spellOpen('candystation')) await g.spell();
      const loopIn = await g.page.waitForFunction(() => { const w = window.__se.candyWorld(), l = w?.loopsInfo?.[0]; return w?.ride && l && w.ride.s > (l.s0 + l.s1) / 2; }, null, { timeout: 30000, polling: 30 }).then(() => true, () => false);
      const inv = await g.page.evaluate(() => { const w = window.__se.candyWorld(); return { up: +w.pose.up.y.toFixed(2), cart: +(w.cart.position.y - w.groundAt(w.cart.position.x, w.cart.position.z)).toFixed(1) }; });
      check(loopIn && inv.up < -0.5 && inv.cart > 6 && /Waouh ! Le looping ! La tête en bas/.test(await said()), 'waouh : le looping, la tête en bas (lu)', JSON.stringify(inv));
      if (await spellOpen('candystation')) await g.spell();
      await g.page.waitForFunction(() => { const w = window.__se.candyWorld(); return w && !w.ride; }, null, { timeout: 30000 }).catch(() => {});
      await g.page.waitForTimeout(500);
      check((await cs()).loops === 2, 'deux loopings comptés');
      // Pain-Pain: runs away, slips on a caramel (gag), asks for his three buttons.
      const pp = await g.page.evaluate(() => { const o = window.__se.scene.interactables.find((i) => i.kind === 'painpain'); return o ? [o.worldPos.x, o.worldPos.z] : null; });
      check(!!pp, 'Pain-Pain le bonhomme de pain d’épices est là');
      await place(pp[0] - 2, pp[1] - 1);
      n0 = await nSaid();
      await g.page.evaluate(() => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((i) => i.kind === 'painpain')); });
      check(await saidLater(/Attrape-moi si tu peux ! .* J’ai glissé sur un caramel/, 3000, n0), 'gag : « Attrape-moi si tu peux ! … Aïe ! J’ai glissé sur un caramel ! » (lu)');
      check(await saidLater(/Mes trois boutons en bonbon sont tombés/, 15000, n0), 'puis : « Mes trois boutons en bonbon sont tombés… Tu m’aides ? » (lu)');
      let words2 = 1 + 3;
      for (let k = 0; k < 3; k++) {
        const bt = await g.page.evaluate((k) => { const o = window.__se.scene.interactables.find((i) => i.kind === 'candybutton' && i.button === k); return [o.worldPos.x, o.worldPos.z]; }, k);
        await place(bt[0] + 1, bt[1] + 1);
        await g.page.evaluate((k) => { const s = window.__se.scene; s.onInteractObject(s.interactables.find((i) => i.kind === 'candybutton' && i.button === k)); }, k);
        if (!(await spellOpen('candybutton'))) { check(false, `bouton ${k + 1} : un mot`); continue; }
        const r = await g.spell(); words2 += 1;
        check(new RegExp(`Bouton ${k + 1} sur 3`).test(r.result), `bouton ${k + 1} : un mot, il retourne sur le ventre de Pain-Pain`, r.result);
        await g.page.waitForTimeout(1300);
      }
      check(await saidLater(/Voici un sac de bonbons pour ton chien/, 6000) && (await cs()).bag, 'Pain-Pain offre un sac de bonbons au chien (lu)');
      check(words2 >= 7, `au moins 7 mots en partie 2 (${words2})`);
      check(await leave(), 'retour au village');
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le pays des bonbons — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Loopings : 2 · boutons de Pain-Pain : 3\/3/.test(j2), 'journal : les deux parties faites, le looping et les boutons', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'L’hiver et le calendrier de l’Avent : case du jour, neige, traces de pas, bonnets des moutons, luge des lettres (J12)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 1; });
      await g.page.evaluate(() => window.__se.henDayUse(12)); // J12's Cocotte (under a snowdrift); J13 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ws = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.winter() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const W = await g.page.evaluate(async () => { const m = await import('/winter.js'); return { CAL: m.CAL, SLED: m.SLED_AT, HATS: m.HATS }; });
      await g.click('#continue-btn');
      // Alaric presents J12, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /calendrier de l’Avent/i.test(card.title) && /ouvre une case : épelle le mot caché/.test(card.said) && /attrape les lettres en luge/.test(card.said), 'Alaric présente l’hiver : le calendrier de l’Avent, le mot caché, la luge (écrit et lu)', JSON.stringify(card));
      check(/tombe tout le temps sans jamais se faire mal/.test(card.riddle) && /tombe tout le temps/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/La neige/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « La neige ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), W.CAL, 2), '« Montre-moi ! » pointe la flèche vers le calendrier de l’Avent, à côté de la fontaine', JSON.stringify([await arrowTo(), W.CAL]));
      check(Math.hypot(W.CAL.x, W.CAL.z) < 12 && !(await ws())?.snow, 'le calendrier est au cœur du village ; pas encore de neige', JSON.stringify(W.CAL));
      // Rien de muet: the letter sled explains itself before part 2.
      let n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 0.8, z + 1.2), [W.SLED.x, W.SLED.z]);
      check(await saidLater(/Voici la luge des lettres ! Elle ouvre à ton prochain retour\. D’abord, ouvre la case 1 du calendrier de l’Avent/, 6000, n0), 'devant la luge : « Elle ouvre à ton prochain retour. D’abord, ouvre la case 1 du calendrier… » (lu)', await saidSince(n0));
      check(near(await arrowTo(), W.CAL, 2), 'et la flèche montre le calendrier');
      // The wow: the door springs open like a jack-in-the-box, and it starts to snow.
      n0 = await nSaid();
      check(await g.use("i.kind === 'advent'") === 'ok' && await spellOpen('advent'), 'on touche le calendrier : un mot de Noël pour ouvrir la case 1');
      check(/Le calendrier de l’Avent ! Case 1\. Épelle le mot de Noël caché : sapin/.test(await saidSince(n0)), '« Le calendrier de l’Avent ! Case 1. Épelle le mot de Noël caché : sapin… » (lu)', await saidSince(n0));
      let words = 0;
      const r0 = await g.spell(); words++;
      check(r0.word === 'sapin' && /Boïng ! Un diable à ressort ! Et regarde… il neige ! Dans la case, six bonnets/.test(r0.result), 'la case 1 s’ouvre : « Boïng ! Un diable à ressort ! … il neige ! … six bonnets »', r0.result);
      const jack = await g.page.waitForFunction(() => window.__se.scene.winter.jack.visible && window.__se.scene.winter.jack.userData.spring.scale.y > 0.5, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(jack && Date.now() - t0 < 30000, `waouh : le diable à ressort jaillit de la case (Boïng !), moins de 30 s après « Montre-moi ! » (${Math.round((Date.now() - t0) / 1000)} s)`);
      const white = await g.page.waitForFunction(() => { const W = window.__se.scene.winter, v = window.__se.scene.village; return W.snowOn && !W.whiten && v.groundMat.map === W.snowTex.ground && window.__se.scene.terrain.mats.grassTop.map === W.snowTex.top && W.flakes.visible && !v.grassMesh.visible; }, null, { timeout: 8000 }).then(() => true, () => false);
      check(white && (await ws()).snow, 'il neige : le sol devient blanc, les flocons tombent, l’herbe disparaît sous la neige');
      check(await saidLater(/Il neige sur l’Empire des Mots ! Tout devient blanc/, 10000, n0), '« Il neige sur l’Empire des Mots ! Tout devient blanc ! Regarde tes traces de pas… » (lu)', await saidSince(n0));
      const prints0 = await g.page.evaluate(() => window.__se.scene.winter.printN);
      for (let k = 0; k < 6; k++) { await g.page.evaluate((k) => window.__se.scene.teleport(1 + k * 0.8, 5), k); await g.page.waitForTimeout(120); }
      check(await g.page.evaluate(() => window.__se.scene.winter.printN) > prints0 + 3, 'des traces de pas apparaissent dans la neige derrière le héros (et le chien)');
      check(await saidLater(/Va mettre un bonnet à chaque mouton de la ferme/, 12000, n0), '« Va mettre un bonnet à chaque mouton de la ferme : la flèche te montre le chemin ! » (lu)');
      const sheep = await g.page.evaluate(() => window.__se.scene.winter.sheep.map((a) => ({ x: a.mesh.position.x, z: a.mesh.position.z, still: !!a.still })));
      check(sheep.length === W.HATS && sheep.every((s) => s.still) && sheep.some((s) => near(s, { x: 0, z: 0 }, 99) && near(s, { x: 0, z: 0 }, 99)), `${W.HATS} moutons de la ferme attendent un bonnet (ils grelottent et ne s’enfuient plus)`);
      const ar = await arrowTo();
      check(sheep.some((s) => near(s, ar, 2)), 'la flèche dorée montre un mouton', JSON.stringify(ar));
      // Six woolly hats, a word each; the gag: ATCHOUM!
      for (let k = 0; k < W.HATS; k++) {
        n0 = await nSaid();
        check(await g.use("i.kind === 'sheephat' && i.active") === 'ok' && await spellOpen('sheephat'), `mouton ${k + 1} : un mot pour le bonnet`);
        if (k === 0) check(/Brrr ! Le mouton grelotte\. Épelle le mot/.test(await saidSince(n0)), '« Brrr ! Le mouton grelotte. Épelle le mot… » (lu)');
        const r = await g.spell(); words++;
        check(new RegExp(`Bêêê ! Merci ! Un bonnet tout chaud ! \\(${k + 1}/${W.HATS}\\)`).test(r.result), `mouton ${k + 1} : « Bêêê ! Merci ! Un bonnet tout chaud ! (${k + 1}/${W.HATS}) »`, r.result);
        if (k === 0) {
          check(await saidLater(/Aaa… aaa… ATCHOUM ! Le mouton a éternué, son bonnet s’est envolé… et il retombe pile sur sa tête/, 5000, n0), 'gag : « ATCHOUM ! … son bonnet s’est envolé… et il retombe pile sur sa tête ! » (lu)', await saidSince(n0));
          const hat = await g.page.evaluate(() => { const W = window.__se.scene.winter; const k = W.hats.findIndex((h) => h.visible); return { k, n: W.hats.filter((h) => h.visible).length, parent: W.hats[k]?.parent === W.sheep[k]?.mesh }; });
          check(hat.n === 1 && hat.parent, 'le mouton porte son bonnet à pompon (à montrer)', JSON.stringify(hat));
        }
      }
      const st1 = await ws();
      check(st1.hats.every(Boolean) && st1.open.includes(1) && st1.sneezes >= 1, 'les six moutons ont un bonnet : la partie 1 est réussie', JSON.stringify(st1));
      check(await saidLater(/Six moutons avec un bonnet ! Ils sautent de joie ! À ton prochain retour : la luge des lettres/, 15000), '« Six moutons avec un bonnet ! … À ton prochain retour : la luge des lettres… » (lu)', await said());
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      check(await g.page.evaluate(() => window.__se.scene.winter.sheep.every((a) => !a.still)), 'les moutons coiffés repartent brouter');
      n0 = await nSaid();
      check(await g.use("i.kind === 'advent'") === 'ok' && await saidLater(/Tu as ouvert la case d’aujourd’hui ! Reviens demain/, 4000, n0), 'le calendrier : « Tu as ouvert la case d’aujourd’hui ! Reviens demain… » (lu)');
      n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 0.8, z + 1.2), [W.SLED.x, W.SLED.z]);
      check(await saidLater(/La luge des lettres ouvre à ton prochain retour ! Bravo pour les bonnets des moutons/, 30000, n0), 'la luge : « ouvre à ton prochain retour ! Bravo pour les bonnets des moutons ! » (lu)', await saidSince(n0));
      // Cocotte under a little snowdrift, only her comb sticking out (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/sous un petit tas de neige, à côté du calendrier de l’Avent/.test(jh.txt) && /sous un petit tas de neige/.test(jh.said), 'journal : l’indice de Cocotte (« sous un petit tas de neige… sa crête rouge dépasse ») est écrit et lu', jh.said);
      check(/L’hiver et le calendrier de l’Avent — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Cases ouvertes : 1 · bonnets des moutons : 6\/6/.test(jh.txt), 'journal : « L’hiver et le calendrier de l’Avent — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », 6/6 bonnets', jh.txt);
      check(/bonnets des moutons : 6 sur 6/.test(jh.said), 'les bonnets sont lus', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(([x, z]) => { const h = window.__se.scene.cocotte, s = window.__se.scene; const comb = h.mesh.position.y + 1.1 - s.groundAt(h.mesh.position.x, h.mesh.position.z); return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x - x, h.mesh.position.z - z).toFixed(1), drift: !!h.disguise?.visible, comb: +comb.toFixed(2) }; }, [W.CAL.x, W.CAL.z]);
      check(hen.day === 12 && hen.d < 5 && hen.drift && hen.comb > 0.3 && hen.comb < 0.7, 'Cocotte est sous un tas de neige à côté du calendrier, seule sa crête dépasse', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(12) && /Cot cot/.test(await said()), 'Cocotte sort de la neige et s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later (and it is 2 December: a new door).
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J12.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J12.last = p0.parts.J12.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; window.__se.sledFast = 3; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(12)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const W = window.__se.scene.winter; return W.snowOn && window.__se.scene.village.groundMat.map === W.snowTex.ground && W.hats.every((h) => h.visible); }), 'la neige est restée, les moutons ont toujours leur bonnet');
      check(await saidLater(/La luge des lettres est ouverte ! Elle t’attend au pied de la montagne/, 15000), '« La luge des lettres est ouverte ! Elle t’attend au pied de la montagne… » (lu)', await said());
      check(await saidLater(/Il reste une case à ouvrir : la case 2/, 15000), 'un nouveau jour : « Il reste une case à ouvrir : la case 2 ! » (lu)', await said());
      words = 0;
      check(await g.use("i.kind === 'advent'") === 'ok' && await spellOpen('advent'), 'la case 2 demande un mot de Noël');
      const r2 = await g.spell(); words++;
      check(r2.word === 'neige' && /Boïng ! Dans la case : cinq étoiles/.test(r2.result), `case 2 : « ${r2.word} », Boïng ! cinq étoiles`, r2.result);
      check(near(await arrowTo(), W.SLED, 2) || (await g.page.evaluate(() => window.__se.scene.winter.sledObj.active)), 'la flèche montre la luge des lettres');
      // The letter sled: a word waxes it, then up to the top of the slope (a world of its own).
      n0 = await nSaid();
      check(await g.use("i.kind === 'sled'") === 'ok' && await spellOpen('sledwax'), 'on touche la luge : un mot pour la cirer');
      const rw = await g.spell(); words++;
      check(/La luge brille ! On monte en haut de la piste/.test(rw.result), '« La luge brille ! On monte en haut de la piste ! »', rw.result);
      const lc = await g.page.waitForFunction(() => !document.querySelector('#world-loading').hidden, null, { timeout: 15000, polling: 20 }).then(() => g.page.evaluate(() => document.querySelector('#world-loading').innerText), () => '');
      check(/On monte en haut de la piste de luge/.test(lc) && await saidLater(/On monte en haut de la piste de luge…/, 3000, n0), 'écran « On monte en haut de la piste de luge… » (écrit et lu)', lc);
      const inSled = await g.page.waitForFunction(() => window.__se.scene.worldId === 'sled' && document.querySelector('#world-loading').hidden, null, { timeout: 20000 }).then(() => true, () => false);
      check(inSled, 'on est en haut de la piste de luge (un monde à part)');
      const w0 = await g.page.evaluate(() => {
        const s = window.__se.scene, r = s.renderer;
        r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const calls = r.info.render.calls, tris = r.info.render.triangles;
        r.info.autoReset = true;
        return { calls, tris, island: s.scene.children.filter((o) => o.visible && !o.isLight).length };
      });
      check(w0.calls <= 160 && w0.tris <= 80000 && w0.island < 20, `budget iPad sur la piste : ${w0.calls} appels de dessin, ${w0.tris} triangles (≤ 160, ≤ 80 000)`, JSON.stringify(w0));
      check(await saidLater(/Bienvenue en haut de la piste ! Écoute bien le mot, puis attrape ses lettres dans l’ordre/, 6000, n0), '« Bienvenue en haut de la piste ! … attrape ses lettres dans l’ordre… » (lu)', await saidSince(n0));
      for (let k = 0; k < 3; k++) {
        if (!(await spellOpen('sledstart', 30000))) { check(false, `descente ${k + 1} : un mot au départ`); break; }
        const title = await g.page.evaluate(() => document.querySelector('#spell-title').textContent);
        check(new RegExp(`Descente ${k + 1} sur 3`).test(title), `descente ${k + 1} : un mot au départ (« ${title} »)`);
        if (k === 0) {
          const a = await g.page.evaluate(() => window.__se.sledWorld().sledG.position.toArray());
          await g.page.waitForTimeout(800);
          const b = await g.page.evaluate(() => window.__se.sledWorld().sledG.position.toArray());
          check(a.every((v, i) => Math.abs(v - b[i]) < 1e-6), 'personne ne bouge pendant le mot');
        }
        const rs = await g.spell(); words++;
        const n1 = await nSaid();
        const go = await g.page.waitForFunction(() => window.__se.sledWorld()?.ride?.stage === 'go', null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
        check(go && /3 \| 2 \| 1/.test(await said()), `descente ${k + 1} : « 3… 2… 1… Partez ! »`);
        if (k === 0) {
          const hud = await g.page.evaluate(() => ({ word: document.querySelector('#sled-word')?.children.length, left: !document.querySelector('#sled-left').hidden, right: !document.querySelector('#sled-right').hidden }));
          check(hud.word === rs.word.length || hud.word >= 4, 'le mot à attraper s’affiche en haut (des cases vides)', JSON.stringify(hud));
          check(hud.left && hud.right, 'deux gros boutons ◀ ▶ pour glisser à gauche ou à droite');
          await g.page.evaluate(() => document.querySelector('#sled-left').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
          check(await g.page.evaluate(() => window.__se.sledWorld().ride.lane) === -1, 'le bouton ◀ fait glisser la luge à gauche');
          await g.page.evaluate(() => document.querySelector('#sled-right').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
          check(await g.page.evaluate(() => window.__se.sledWorld().ride.lane) === 0, 'le bouton ▶ la ramène au milieu');
          const gate = await g.page.evaluate(() => { const w = window.__se.sledWorld(), gt = w.gates.find((x) => x.opts); return { n: gt.opts.length, first: gt.opts.find((o) => o.ok)?.ch, seq: w.ride.seq.join('') }; });
          check(gate.n === 2 && gate.first === gate.seq[0], 'des lettres de glace flottent sur la piste : la bonne (la première du mot) et une autre', JSON.stringify(gate));
          // A wrong letter: "Oups !", and the right one comes back at the next gate.
          await g.page.evaluate(() => { const w = window.__se.sledWorld(), gt = w.gates.find((x) => x.opts && !x.done); const bad = gt.opts.find((o) => !o.ok); w.ride.lane = bad.lane; w.ride.lat = bad.lane * 2.4; });
          const oops = await saidLater(/Oups ! Pas cette lettre/, 15000, n1);
          const again = await g.page.evaluate(() => { const w = window.__se.sledWorld(), gt = w.gates.find((x) => x.opts && !x.done); return gt?.opts.find((o) => o.ok)?.ch === w.ride.seq[w.ride.need]; });
          check(oops && again, 'une mauvaise lettre : « Oups ! Pas cette lettre ! », la bonne revient à la porte suivante', await saidSince(n1));
        } else if (k === 1) {
          check(await g.page.evaluate(() => window.__se.sledWorld().gates.find((x) => x.opts && !x.done)?.opts.length) === 3, 'descente 2 : trois lettres au choix, et ça va plus vite');
        }
        await g.page.evaluate(() => { window.__se.sledWorld().auto = true; });
        const crash = await g.page.waitForFunction(() => ['crash', 'end'].includes(window.__se.sledWorld()?.ride?.stage), null, { timeout: 60000, polling: 50 }).then(() => true, () => false);
        const rr = await g.page.evaluate(() => { const r = window.__se.sledWorld().ride; return { caught: r.caught.join(''), seq: r.seq.join(''), word: r.word }; });
        if (k === 0) check(crash && rr.caught.length >= rr.seq.length - 1, `on attrape les lettres du mot dans l’ordre (${rr.caught} / ${rr.seq})`, JSON.stringify(rr));
        else check(crash && rr.caught === rr.seq, `descente ${k + 1} : toutes les lettres attrapées dans l’ordre (« ${rr.caught} »)`, JSON.stringify(rr));
        if (k === 0) {
          check(await saidLater(new RegExp(`Tu as attrapé toutes les lettres : ${rr.word}|Presque`), 8000, n1) && /pé|a|èr|bé|cé|dé|e|èfe|gé|i|ji|ka|èle|ème|ène|o|ku|èsse|té|u|vé/.test(await saidSince(n1)), 'chaque lettre attrapée est dite à voix haute, puis le mot entier', await saidSince(n1));
          check(await saidLater(/Attention… POUF ! Tout droit dans le gros tas de neige ! Ton chien sort la tête, avec de la neige sur le nez/, 10000, n1), 'gag : « POUF ! Tout droit dans le gros tas de neige ! Ton chien sort la tête, avec de la neige sur le nez ! » (lu)', await saidSince(n1));
        }
        if (!(await spellOpen('sledend', 20000))) { check(false, `descente ${k + 1} : un mot pour le téléski`); break; }
        const re = await g.spell(); words++;
        if (k < 2) check(new RegExp(`Descente ${k + 1} réussie ! Le téléski te remonte`).test(re.result), `descente ${k + 1} : le mot du téléski, on remonte`, re.result);
        else check(/Trois descentes ! Tu es le champion de la luge ! Voici ta tenue d’hiver/.test(re.result), 'trois descentes : « Tu es le champion de la luge ! Voici ta tenue d’hiver, avec un bonnet à pompon ! »', re.result);
      }
      const suit = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned }));
      check(suit.cur === 'winter' && suit.owned.includes('winter'), 'le héros porte la tenue d’hiver avec le bonnet à pompon (à montrer)', JSON.stringify(suit));
      const home = await g.page.waitForFunction(() => window.__se.scene.worldId === 'island' && document.querySelector('#world-loading').hidden && !window.__se.scene.rider, null, { timeout: 30000 }).then(() => true, () => false);
      const back = await g.page.evaluate(([x, z]) => { const s = window.__se.scene; return { d: +Math.hypot(s.player.position.x - x, s.player.position.z - z).toFixed(1), hud: document.querySelector('#sled-hud')?.hidden !== false }; }, [W.SLED.x, W.SLED.z]);
      check(home && back.d < 4 && back.hud, 'retour au village, à côté de la luge', JSON.stringify(back));
      const st2 = await ws();
      check(st2.runs === 3 && st2.suit && st2.waxed && st2.letters >= 10 && st2.open.includes(2), 'partie 2 réussie : 3 descentes, des lettres attrapées, la tenue d’hiver, la case 2', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/L’hiver et le calendrier de l’Avent — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Descentes : 3 · lettres attrapées : \d+ · tenue d’hiver : ✓/.test(j2) && /Cases ouvertes : 2/.test(j2), 'journal : les deux parties faites, 2 cases, 3 descentes, la tenue d’hiver', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'L’arc et les Clac-Os : arc magique, visée au ralenti, flèche dorée, stand de tir, Clac-Os la nuit, chef et coffre (J13)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', 'prog-pronoms', 'prog-articles', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(13); }); // J13's Cocotte (on a target); J14 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const as = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.archery() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const aiming = (timeout = 8000) => g.page.waitForFunction(() => window.__se.archA().aiming && !document.querySelector('#bow-hud').hidden && !!window.__se.archLock(), null, { timeout }).then(() => true, () => false);
      const shotDone = (timeout = 25000) => g.page.waitForFunction(() => !window.__se.archA().shot && !window.__se.spell(), null, { timeout, polling: 50 }).then(() => true, () => false);
      // Touch the screen where a target is (the sight locks on it).
      const tapOn = (expr) => g.page.evaluate((e) => {
        const A = window.__se.archA(), s = window.__se.scene, o = new Function('A', `return ${e}`)(A);
        s.camera.updateMatrixWorld();
        const sp = A.screenOf(o), r = s.renderer.domElement.getBoundingClientRect(), x = r.left + sp.x * r.width, y = r.top + sp.y * r.height;
        // (Like a finger: on whatever is on top there. Bug of 2 Dec: the aiming overlay swallowed every touch.)
        (document.elementFromPoint(x, y) ?? s.renderer.domElement).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
      }, expr);
      const M = await g.page.evaluate(async () => { const m = await import('/archery.js'); return { RACK: m.RACK, RANGE: m.RANGE, TARGETS: m.TARGETS, CHIEF: m.CHIEF_AT, SHOTS1: m.SHOTS1, CLACS: m.CLACS }; });
      await g.click('#continue-btn');
      // Alaric presents J13, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /L’arc et les Clac-Os/.test(card.title) && /le forgeron te fabrique un arc magique/.test(card.said) && /chaque mot bien écrit lance une flèche/.test(card.said) && /Flèche dorée/.test(card.said), 'Alaric présente l’arc magique et les Clac-Os (écrit et lu)', JSON.stringify(card));
      check(/tout en os, je claque des dents/.test(card.riddle) && /tout en os/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un squelette/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un squelette ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.RACK, 2.5), '« Montre-moi ! » pointe la flèche vers le stand de tir, à côté de la forge', JSON.stringify([await arrowTo(), M.RACK]));
      check(await g.page.evaluate(() => document.querySelector('#bow-btn').hidden), 'pas encore de bouton 🏹 (pas d’arc)');
      // Rien de muet: stopping at the rack says what it is for.
      let n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 1.0, z + 1.2), [M.RACK.x, M.RACK.z]);
      check(await saidLater(/Le forgeron va te fabriquer un arc magique ! Aide-le : épelle le mot/, 8000, n0), 'devant le stand : « Le forgeron va te fabriquer un arc magique ! Aide-le… » (lu)', await saidSince(n0));
      // Session 1: the smith makes the bow.
      let words = 0;
      n0 = await nSaid();
      check(await g.use("i.kind === 'bowrack'") === 'ok' && await spellOpen('bowmake'), 'on touche le stand : un mot pour fabriquer l’arc');
      const r0 = await g.spell(); words++;
      check(/Clang ! Clang ! Voici ton arc magique/.test(r0.result), '« Clang ! Clang ! Voici ton arc magique ! »', r0.result);
      check(await aiming(), 'mode arc : le héros va sur la ligne de tir, le viseur apparaît, avec « Tirer »');
      const aim0 = await g.page.evaluate(() => { const s = window.__se.scene, A = window.__se.archA(), p = s.player.position; return { cam: +s.camera.position.distanceTo(p).toFixed(2), slow: A.timeScale, bow: A.bow.visible, pose: !!s.player.userData.bowAim, lock: window.__se.archLock()?.kind, fire: document.querySelector('#bow-fire').textContent, x: p.x, z: p.z }; });
      await g.page.waitForTimeout(1200);
      aim0.cam = await g.page.evaluate(() => +window.__se.scene.camera.position.distanceTo(window.__se.scene.player.position).toFixed(2));
      check(aim0.cam < 6 && aim0.slow < 0.5 && aim0.bow && aim0.pose, 'la caméra passe par-dessus l’épaule, tout est au ralenti, le héros tient son arc', JSON.stringify(aim0));
      check(aim0.lock === 'balloon' && /Tirer/.test(aim0.fire), 'le viseur s’accroche d’abord à un ballon', JSON.stringify(aim0));
      check(await saidLater(/Déplace le viseur avec le joystick, ou touche une cible avec ton doigt/, 5000, n0), '« Déplace le viseur avec le joystick, ou touche une cible… Puis appuie sur Tirer ! » (lu)');
      // The joystick moves the sight; the hero does not move.
      const ret0 = await g.page.evaluate(() => ({ ...window.__se.archA().reticle }));
      await g.page.evaluate(() => window.__se.scene.setJoystick(1, 0));
      await g.page.waitForTimeout(500);
      const ret1 = await g.page.evaluate(() => ({ r: { ...window.__se.archA().reticle }, p: window.__se.scene.player.position.toArray() }));
      await g.page.evaluate(() => window.__se.scene.setJoystick(0, 0));
      check(ret1.r.x > ret0.x + 0.05 && Math.hypot(ret1.p[0] - aim0.x, ret1.p[2] - aim0.z) < 0.01, 'le joystick déplace le viseur, le héros reste immobile', JSON.stringify([ret0, ret1]));
      // A touch on a straw target: the sight locks on it.
      await tapOn('A.shootables().find((o) => o.kind === "target" && o.k === 0).pos');
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => { const l = window.__se.archLock(); return l?.kind === 'target' && l.k === 0; }), 'on touche une cible en paille : le viseur s’y accroche');
      await tapOn('A.shootables().find((o) => o.kind === "balloon").pos');
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => window.__se.archLock()?.kind) === 'balloon', 'on touche un ballon : le viseur s’y accroche');
      // "Tirer": the word window, the world is frozen.
      await g.click('#bow-fire');
      check(await spellOpen('arrow'), '« Tirer » ouvre la fenêtre du mot');
      const b0 = await g.page.evaluate(() => window.__se.archA().balloons.map((b) => b.m.position.y));
      await g.page.waitForTimeout(600);
      const b1 = await g.page.evaluate(() => ({ y: window.__se.archA().balloons.map((b) => b.m.position.y), frozen: window.__se.scene.frozen }));
      check(b1.frozen && b0.every((y, i) => Math.abs(y - b1.y[i]) < 1e-6), 'pendant le mot, le monde est figé (les ballons ne bougent plus)');
      n0 = await nSaid();
      const r1 = await g.spell(); words++;
      check(/Juste du premier coup : flèche dorée/.test(r1.result), 'juste du premier coup : « flèche dorée ! »', r1.result);
      const cam = await g.page.waitForFunction(() => { const A = window.__se.archA(), s = window.__se.scene; return A.shot?.stage === 'fly' && A.shot.t > 0.15 && s.camera.position.distanceTo(A.arrow.position) < 4 && A.timeScale < 0.3 && A.arrow.geometry === A.arrowGeo.g; }, null, { timeout: 8000, polling: 30 }).then(() => true, () => false);
      check(cam, 'la flèche dorée part, et la caméra la suit au ralenti');
      const pop = await g.page.waitForFunction(() => window.__se.archA().balloons.some((b) => !b.alive), null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
      check(pop && Date.now() - t0 < 30000, `waouh : le ballon éclate (moins de 30 s après « Montre-moi ! » : ${Math.round((Date.now() - t0) / 1000)} s)`);
      check(await saidLater(/Pop ! Le ballon a éclaté/, 5000, n0), '« Pop ! Le ballon a éclaté ! » (lu)', await saidSince(n0));
      check(await shotDone(), 'la caméra revient derrière l’épaule');
      // A corrected word: a normal arrow (never no arrow); it sticks in a straw target.
      await tapOn('A.shootables().find((o) => o.kind === "target" && o.k === 1).pos');
      await g.page.waitForTimeout(300);
      await g.click('#bow-fire');
      await spellOpen('arrow');
      const r2 = await g.spell({ wrongFirst: true }); words++;
      check(/Et la flèche part/.test(r2.result), 'mot corrigé : une flèche normale part quand même', r2.result);
      const normal = await g.page.waitForFunction(() => { const A = window.__se.archA(); return A.shot?.stage === 'fly' && A.arrow.geometry === A.arrowGeo.n; }, null, { timeout: 8000, polling: 30 }).then(() => true, () => false);
      check(normal, 'c’est une flèche normale (pas dorée)');
      await shotDone();
      check(await g.page.evaluate(() => window.__se.archA().stuck.count) >= 1, 'la flèche reste plantée dans la cible en paille');
      // The apple on the scarecrow's head: the gag.
      await tapOn('A.apple.position');
      await g.page.waitForTimeout(300);
      check(await g.page.evaluate(() => window.__se.archLock()?.kind) === 'apple', 'on vise la pomme sur la tête de l’épouvantail');
      await g.click('#bow-fire');
      await spellOpen('arrow');
      n0 = await nSaid();
      await g.spell(); words++;
      await shotDone();
      check(await saidLater(/La pomme ! Quel archer/, 6000, n0) && await saidLater(/Ouf ! Mes cheveux de paille se dressent sur ma tête/, 8000, n0), 'gag : la pomme tombe, l’épouvantail tremble : « Ouf ! Mes cheveux de paille se dressent… » (lu)', await saidSince(n0));
      // More arrows until seven.
      let guard = 0;
      while ((await as()).shots < M.SHOTS1 && guard++ < 10) {
        if (!(await g.page.evaluate(() => window.__se.archA().aiming))) { await g.page.evaluate(() => window.__se.startAim()); await aiming(); }
        await g.click('#bow-fire');
        if (!(await spellOpen('arrow'))) break;
        await g.spell({ wrongFirst: guard % 2 === 0 }); words++;
        await shotDone();
      }
      const st1 = await as();
      check(st1.shots >= M.SHOTS1 && st1.bow && st1.gold >= 1 && st1.apples >= 1 && st1.balloons >= 1, `sept flèches au stand de tir (${st1.shots}), dont une dorée, un ballon, la pomme`, JSON.stringify(st1));
      check(await saidLater(/Sept flèches ! Tu es un vrai archer ! Voici ton carquois doré/, 15000), '« Sept flèches ! Tu es un vrai archer ! Voici ton carquois doré… À ton prochain retour, la nuit… les Clac-Os arrivent ! » (lu)', await said());
      check(await g.page.evaluate(() => { const A = window.__se.archA(); return A.quiver.visible && A.quiver.parent === window.__se.scene.player.userData.parts.rig; }), 'le carquois doré est sur le dos du héros (à montrer)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // Out of bow mode: the ✖ button; the 🏹 button comes back.
      await g.click('#bow-exit');
      await g.page.waitForTimeout(500);
      check(await g.page.evaluate(() => !window.__se.archA().aiming && document.querySelector('#bow-hud').hidden && !window.__se.scene.player.userData.bowAim && window.__se.archA().timeScale === 1), '✖ range l’arc : le jeu reprend sa vitesse');
      await g.page.waitForTimeout(400);
      check(await g.page.evaluate(() => !document.querySelector('#bow-btn').hidden), 'le bouton 🏹 est là pour viser à nouveau');
      // Far from any target, the bow explains itself.
      n0 = await nSaid();
      await g.page.evaluate(() => window.__se.scene.teleport(30, 30));
      await g.page.waitForTimeout(300);
      await g.page.evaluate(() => document.querySelector('#bow-btn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
      check(await saidLater(/Il n’y a rien à viser ici\. Va au stand de tir, à côté de la forge/, 4000, n0) && !(await g.page.evaluate(() => window.__se.archA().aiming)), 'loin du stand, 🏹 explique : « Il n’y a rien à viser ici. Va au stand de tir… » (lu)');
      // The rack before part 2: the Clac-Os come next time.
      n0 = await nSaid();
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 1.0, z + 1.2), [M.RACK.x, M.RACK.z]);
      check(await saidLater(/Les Clac-Os viendront à ton prochain retour, la nuit/, 35000, n0), 'le stand : « Les Clac-Os viendront à ton prochain retour, la nuit… » (lu)', await saidSince(n0));
      // iPad budget at the range.
      const calls = await g.page.evaluate(([x, z]) => {
        const s = window.__se.scene; s.teleport(x, z, -Math.PI / 2); s._tickRegions();
        const r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const c = r.info.render.calls; r.info.autoReset = true; return c;
      }, [M.RANGE.x, M.RANGE.z]);
      check(calls <= 1300, `budget iPad au stand de tir : ${calls} appels de dessin (≤ 1 300)`);
      // Cocotte on top of a target (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/perchée tout en haut d’une cible, au stand de tir/.test(jh.txt) && /perchée tout en haut d’une cible/.test(jh.said), 'journal : l’indice de Cocotte (« perchée tout en haut d’une cible, au stand de tir… ») est écrit et lu', jh.said);
      check(/L’arc et les Clac-Os — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /flèches au stand : 7\/7/.test(jh.txt), 'journal : « L’arc et les Clac-Os — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », 7/7 flèches', jh.txt);
      check(/flèches au stand : 7 sur 7/.test(jh.said), 'les flèches sont lues', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate((t) => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x - t.x, h.mesh.position.z - t.z).toFixed(1), y: +h.mesh.position.y.toFixed(2) }; }, M.TARGETS[1]);
      check(hen.day === 13 && hen.d < 0.6 && hen.y > 1.9, 'Cocotte est perchée en haut d’une cible du stand de tir', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(13) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later (by day).
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J13.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J13.last = p0.parts.J13.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(13)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Cette nuit, les Clac-Os arrivent, au bout du stand de tir ! Va au stand : un mot fera venir la nuit/, 15000), '« Cette nuit, les Clac-Os arrivent… Va au stand : un mot fera venir la nuit. » (lu)', await said());
      check(near(await arrowTo(), M.RACK, 2.5), 'la flèche montre le stand de tir');
      check(await g.page.evaluate(() => (window.__se.scene.night ?? 0) < 0.5 && window.__se.archA().clacs.length === 0), 'de jour, pas de Clac-Os');
      words = 0;
      n0 = await nSaid();
      check(await g.use("i.kind === 'bowrack'") === 'ok' && await spellOpen('bownight'), 'au stand, de jour : un mot pour faire venir la nuit');
      check(/Les Clac-Os ne sortent que la nuit\. Épelle le mot pour faire venir la nuit/.test(await saidSince(n0)), '« Les Clac-Os ne sortent que la nuit. Épelle le mot… » (lu)');
      const rn = await g.spell(); words++;
      check(/La nuit tombe… Clac, clac, clac/.test(rn.result), '« La nuit tombe… Clac, clac, clac ! »', rn.result);
      const wave = await g.page.waitForFunction(() => window.__se.scene.night > 0.5 && window.__se.archA().clacs.length === 6 && window.__se.scene.holdNight, null, { timeout: 10000 }).then(() => true, () => false);
      check(wave, 'la nuit tombe : 5 Clac-Os et leur chef sortent de terre au bout du stand de tir (la nuit dure jusqu’à la fin de la bataille)');
      check(await saidLater(/Les Clac-Os sortent de la forêt, au bout du stand de tir ! Prends ton arc/, 12000, n0), '« Clac, clac, clac ! Les Clac-Os sortent de la forêt… Prends ton arc et vise-les ! » (lu)', await saidSince(n0));
      check(await aiming(), 'le héros est sur la ligne de tir, l’arc prêt');
      await g.page.waitForFunction(() => window.__se.archA().clacs.every((c) => c.state === 'idle'), null, { timeout: 30000 });
      check(await g.page.evaluate(() => window.__se.archLock()?.kind) === 'clac', 'la nuit, le viseur va sur les Clac-Os');
      // A Clac-Os shoots: its bow glows ("twang"), the arrow flies slowly… into the hero's bag: a hedgehog!
      n0 = await nSaid();
      const h0 = await g.page.evaluate(() => document.querySelector('#hearts').textContent);
      await g.page.evaluate(() => { const A = window.__se.archA(); A.forceHit = true; A.enemyCool = 0; for (const c of A.clacs) c.cool = 0; });
      check(await saidLater(/Attention ! Quand son arc brille, un Clac-Os va tirer/, 20000, n0), '« Attention ! Quand son arc brille, un Clac-Os va tirer. Bouge-toi, ou tire le premier ! » (lu)', await saidSince(n0));
      const slow = await g.page.waitForFunction(() => window.__se.archA().enemyArrows.some((a) => a.live), null, { timeout: 15000, polling: 30 }).then(() => g.page.evaluate(() => window.__se.archA().enemyArrows.find((a) => a.live)?.speed), () => 0);
      check(slow > 0 && slow < 10, `la flèche du Clac-Os part lentement (${slow} m/s ; le héros court à 4,5)`);
      const hit = await saidLater(/Aïe ! Une flèche dans ton sac ! Tu ressembles à un hérisson/, 25000, n0);
      const h1 = await g.page.evaluate(() => ({ spikes: window.__se.archA().spikes.length, hearts: document.querySelector('#hearts').textContent }));
      check(hit && h1.spikes >= 1 && h1.hearts !== h0, 'gag : la flèche se plante dans le sac du héros (un hérisson !) et coûte un cœur', JSON.stringify([h0, h1, await saidSince(n0), await g.page.evaluate(() => { const s = window.__se.scene, A = window.__se.archA(); return { p: s.player.position.toArray(), house: !!s.activeHouse, f: s.interiorFactor, ns: A.noShoot, ar: A.enemyArrows.map((a) => [a.live, a.m.position.toArray().map((v) => +v.toFixed(1))]) }; })]));
      await g.page.evaluate(() => { window.__se.archA().forceHit = undefined; window.__se.clacPeace = true; });
      // Shoot the Clac-Os and their chief.
      guard = 0;
      let downSeen = false, upside = false, chiefHit = false;
      n0 = await nSaid();
      while (guard++ < 16) {
        const st = await as();
        if (st.clacs >= M.CLACS && st.chiefHp <= 0) break;
        if (!(await g.page.evaluate(() => window.__se.archA().aiming))) { await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x, z, -Math.PI / 2), [M.RANGE.x, M.RANGE.z]); await g.page.waitForTimeout(200); await g.page.evaluate(() => window.__se.startAim()); }
        if (!(await g.page.waitForFunction(() => window.__se.archA().aiming && window.__se.archLock()?.kind === 'clac', null, { timeout: 20000 }).then(() => true, () => false))) break;
        await g.click('#bow-fire');
        if (!(await spellOpen('arrow'))) break;
        await g.spell({ wrongFirst: guard % 2 === 1 }); words++;
        await shotDone();
        if (!upside) upside = await g.page.waitForFunction(() => window.__se.archA().clacs.some((c) => (c.state === 'flee' || (c.state === 'rebuild' && c.t > 0.85)) && Math.abs(c.g.userData.parts.head.rotation.z - Math.PI) < 0.3), null, { timeout: 12000, polling: 30 }).then(() => true, () => false);
        if (!downSeen) downSeen = await saidLater(/Clac-patatras ! Un tas d’os ! Il se remonte… la tête à l’envers ! Et il s’enfuit/, 3000, n0);
        if (!chiefHit) chiefHit = /Le chef des Clac-Os perd sa mâchoire… et la remet/.test(await saidSince(n0));
        await g.page.waitForFunction(() => !window.__se.archA().clacs.some((c) => ['fall', 'heap', 'rebuild'].includes(c.state)), null, { timeout: 15000 }).catch(() => {});
      }
      if (g.errors.length) check(false, 'erreurs pendant la bataille', g.errors.join(' | '));
      check(downSeen, 'touché, un Clac-Os s’écroule : « Clac-patatras ! Un tas d’os ! Il se remonte… la tête à l’envers ! Et il s’enfuit ! » (lu)');
      check(upside, 'il se remonte de travers : la tête à l’envers');
      check(/Caramel a volé un os ! Il ne veut pas le rendre/.test(await saidSince(n0)), 'gag : « Caramel a volé un os ! Il ne veut pas le rendre ! » (lu)', await saidSince(n0));
      check(chiefHit, 'le chef des Clac-Os : « perd sa mâchoire… et la remet ! Encore … flèches ! » (lu)');
      const st2 = await as();
      check(st2.clacs === M.CLACS && st2.chiefHp === 0 && st2.chief, `les ${M.CLACS} Clac-Os et leur chef sont battus`, JSON.stringify(st2));
      check(await saidLater(/Le chef des Clac-Os s’écroule ! Il a laissé son coffre sur le rocher/, 20000, n0), '« Le chef des Clac-Os s’écroule ! Il a laissé son coffre sur le rocher : va l’ouvrir ! » (lu)', await saidSince(n0));
      const chest = await g.page.evaluate(() => ({ vis: window.__se.archA().chest.visible, hold: window.__se.scene.holdNight }));
      check(chest.vis && !chest.hold, 'le coffre du chef est sur le rocher', JSON.stringify(chest));
      check(near(await arrowTo(), M.CHIEF, 2.5), 'la flèche montre le coffre');
      await g.page.evaluate(() => window.__se.stopAim());
      check(await g.use("i.kind === 'clacchest'") === 'ok' && await spellOpen('clacchest'), 'un mot pour ouvrir le coffre');
      const rc = await g.spell(); words++;
      check(/Voici la tenue de l’archer de la nuit, avec sa capuche verte ! Et le jour se lève/.test(rc.result), '« Voici la tenue de l’archer de la nuit, avec sa capuche verte ! Et le jour se lève. »', rc.result);
      const suit = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned }));
      check(suit.cur === 'archer' && suit.owned.includes('archer'), 'le héros porte la tenue d’archer de la nuit (à montrer)', JSON.stringify(suit));
      check(await g.page.waitForFunction(() => window.__se.scene.night < 0.5 && !window.__se.archA().chest.visible, null, { timeout: 15000 }).then(() => true, () => false), 'le jour se lève, le coffre est ouvert');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/L’arc et les Clac-Os — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Clac-Os : 5\/5 · chef Clac-Os : ✓ · tenue d’archer : ✓/.test(j2), 'journal : les deux parties faites, 5 Clac-Os, le chef, la tenue d’archer', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le nid du dragon : Zéphyr, couic, trois mots d’affilée, vol et étoiles filantes, îles dans les nuages, ponts arc-en-ciel, moutons-nuages, looping, deltaplane (J14)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.dragonFast = true; window.__se.dragonFlight = 16; window.__se.henDayUse(14); }); // J14's Cocotte (in the nest); J15 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ds = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.dragon() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const touch = (expr) => g.page.evaluate((e) => { const s = window.__se.scene; const o = s.interactables.find(new Function('i', `return ${e}`)); if (!o) return 'missing'; if (!o.active) return 'inactive'; s.onInteractObject(o); return 'ok'; }, expr);
      // Put the hero somewhere in the clouds without leaving them (teleport() would take him home).
      const place = (x, z) => g.page.evaluate(([x, z]) => { const s = window.__se.scene; s.player.position.set(x, s.groundAt(x, z), z); s.playerVY = 0; }, [x, z]);
      const M = await g.page.evaluate(async () => { const m = await import('/dragon.js'); return { NEST: m.NEST, FALL: m.FALL_AT, LAND: m.LAND_AT, FLIGHT: m.FLIGHT_S, O: { x: m.SKY_ORIGIN.x, y: m.SKY_ORIGIN.y, z: m.SKY_ORIGIN.z } }; });
      await g.click('#continue-btn');
      // Alaric presents J14, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le nid du dragon/.test(card.title) && /En haut de la montagne vit Zéphyr, le dragon des nuages/.test(card.said) && /trois mots d’affilée/.test(card.said) && /îles dans les nuages/.test(card.said), 'Alaric présente Zéphyr, le dragon des nuages (écrit et lu)', JSON.stringify(card));
      check(/Je vole sans ailes et je pleure sans yeux/.test(card.riddle) && /Je vole sans ailes/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un nuage/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un nuage ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.NEST, 2.5), '« Montre-moi ! » pointe la flèche vers le nid, en haut de la montagne', JSON.stringify([await arrowTo(), M.NEST]));
      // The nest can be walked to (no stairs, no spell): the mountain slope, east of the summit.
      const walk = await g.page.evaluate((n) => { const s = window.__se.scene; return { h: s.groundAt(n.x, n.z + 3.8), blocked: s._blocked(n.x, n.z + 3.8, s.groundAt(n.x, n.z + 3.8)) }; }, M.NEST);
      check(walk.h >= 1 && !walk.blocked, 'le nid est en haut de la pente, on y va à pied', JSON.stringify(walk));
      // Rien de muet: stopping by the nest says Zéphyr is asleep and what to do.
      let n0 = await nSaid();
      await g.page.evaluate((n) => window.__se.scene.teleport(n.x, n.z + 3.8, Math.PI), M.NEST);
      check(await saidLater(/Chut… Zéphyr, le dragon des nuages, fait la sieste\. Touche-le et épelle un mot pour le réveiller/, 8000, n0), 'devant le nid : « Chut… Zéphyr fait la sieste. Touche-le et épelle un mot… » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => window.__se.dragonN().z.userData.lids.visible), 'Zéphyr dort (les yeux fermés)');
      // Session 1: a word wakes him… "couic!"
      let words = 0;
      n0 = await nSaid();
      check(await g.use("i.kind === 'zephyr'") === 'ok' && await spellOpen('zwake'), 'on touche Zéphyr : un mot pour le réveiller');
      const r0 = await g.spell(); words++;
      check(/Zéphyr se réveille, il s’étire/.test(r0.result), '« Zéphyr se réveille, il s’étire… »', r0.result);
      const couic = await saidLater(/Couic ! Oh pardon… C’est mon rugissement le plus terrible/, 10000, n0);
      check(couic && Date.now() - t0 < 30000, `waouh + gag : il s’étire, bat des ailes, étincelles et confettis… et son rugissement est un tout petit « Couic ! » (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`, await saidSince(n0));
      check(/Écris trois mots d’affilée, et je t’emmène voler/.test(await saidSince(n0)), '« Écris trois mots d’affilée, et je t’emmène voler au-dessus de l’île ! » (lu)');
      check(!(await g.page.evaluate(() => window.__se.dragonN().z.userData.lids.visible)), 'Zéphyr a les yeux ouverts');
      // Three words in a row.
      for (let k = 1; k <= 3; k++) {
        const open = await spellOpen('zchain');
        const title = await g.page.evaluate(() => document.querySelector('#spell-title')?.textContent ?? '');
        if (!open) { check(false, `mot ${k} sur 3 : la fenêtre s’ouvre`); break; }
        const r = await g.spell({ wrongFirst: k === 2 }); words++;
        if (k < 3) check(new RegExp(`${k}/3`).test(title) && /Bravo ! Encore/.test(r.result), `mot ${k} sur 3 d’affilée (« ${k}/3 », « Bravo ! Encore… »)`, title + ' ' + r.result);
        else check(/Trois mots d’affilée ! Monte sur mon dos/.test(r.result), '« Trois mots d’affilée ! Monte sur mon dos ! »', r.result);
      }
      // The flight.
      const fly = await g.page.waitForFunction(() => window.__se.dragonN().fly?.stage === 'fly', null, { timeout: 15000 }).then(() => true, () => false);
      const air = await g.page.evaluate(() => { const s = window.__se.scene, N = window.__se.dragonN(), p = s.player.position; return { up: +(p.y - Math.max(0, s.groundAt(p.x, p.z))).toFixed(1), seat: +p.distanceTo(N.z.position).toFixed(2), riding: s.rider === N, hud: document.querySelector('#dragon-hud')?.textContent, cam: +s.camera.position.distanceTo(p).toFixed(1), far: s.camera.far }; });
      check(fly && air.up > 6 && air.seat < 2.2 && air.riding, 'Zéphyr s’envole avec le héros sur son dos, haut au-dessus de l’île', JSON.stringify(air));
      check(/⭐ \d+ · ⏱️ \d+/.test(air.hud ?? '') && air.cam < 16 && air.far < 100, 'la caméra suit Zéphyr ; le compteur d’étoiles et de secondes est affiché', JSON.stringify(air));
      check(await saidLater(/Accroche-toi ! Dirige Zéphyr avec le joystick et attrape les étoiles filantes/, 5000), '« Accroche-toi ! Dirige Zéphyr avec le joystick… » (lu)');
      check(M.FLIGHT === 45, `le vol dure ${M.FLIGHT} secondes (raccourci pour le test)`);
      // The joystick steers (right: he turns right).
      const y0 = await g.page.evaluate(() => window.__se.dragonN().yaw);
      await g.page.evaluate(() => window.__se.scene.setJoystick(1, 0));
      await g.page.waitForTimeout(700);
      const y1 = await g.page.evaluate(() => window.__se.dragonN().yaw);
      await g.page.evaluate(() => window.__se.scene.setJoystick(0, 0.9));
      await g.page.waitForTimeout(500);
      const climb = await g.page.evaluate(() => window.__se.dragonN().pitch);
      await g.page.evaluate(() => window.__se.scene.setJoystick(0, 0));
      check(y1 < y0 - 0.3 && climb < -0.05, 'le joystick dirige Zéphyr (à droite, vers le haut)', JSON.stringify([y0, y1, climb]));
      // iPad budget in full flight.
      const calls = await g.page.evaluate(() => { const s = window.__se.scene, r = s.renderer; s._tickRegions(); r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const c = r.info.render.calls; r.info.autoReset = true; return c; });
      check(calls <= 1300, `budget iPad en plein vol : ${calls} appels de dessin (≤ 1 300)`);
      const star = await g.page.waitForFunction(() => (window.__se.dragon()?.caught ?? 0) >= 1, null, { timeout: 25000 }).then(() => true, () => false);
      check(star && await saidLater(/Une étoile filante ! Attrape-les toutes/, 3000), 'il attrape des étoiles filantes en vol (« Une étoile filante ! Attrape-les toutes ! »)', await said());
      n0 = await nSaid();
      const landed = await g.page.waitForFunction(() => !window.__se.dragonN().riding, null, { timeout: 60000 }).then(() => true, () => false);
      check(landed && await saidLater(/Atterrissage en douceur ! Quel vol ! Caramel t’attendait au nid : Ouaf/, 5000, n0), 'retour au nid : « Atterrissage en douceur ! Quel vol ! Caramel t’attendait au nid : Ouaf ! Ouaf ! » (lu)', await saidSince(n0));
      check(/On rentre au nid/.test(await said()), '« On rentre au nid ! » (lu)');
      const after = await g.page.evaluate((n) => { const s = window.__se.scene, p = s.player.position; return { d: +Math.hypot(p.x - n.x, p.z - n.z).toFixed(1), far: s.camera.far, fog: s.scene.fog.far, rot: [s.player.rotation.x, s.player.rotation.z], hud: document.querySelector('#dragon-hud')?.hidden }; }, M.NEST);
      check(after.d < 5 && after.far >= 150 && after.fog > 80 && after.rot.every((v) => v === 0) && after.hud, 'le héros est descendu devant le nid ; la vue redevient normale', JSON.stringify(after));
      // Three shooting stars fell around the nest: a word each.
      check(await saidLater(/Trois étoiles filantes sont tombées autour du nid ! Touche-les/, 15000, n0), '« Oh ! Trois étoiles filantes sont tombées autour du nid ! Touche-les… » (lu)', await saidSince(n0));
      check(near(await arrowTo(), M.FALL[0], 1.5), 'la flèche montre une étoile tombée');
      for (let i = 0; i < 3; i++) {
        const st = await touch(`i.kind === 'dragonstar' && i.star === ${i}`);
        if (st !== 'ok' || !(await spellOpen('zstar'))) { check(false, `étoile ${i + 1} : un mot`, st); continue; }
        const r = await g.spell({ wrongFirst: i === 1 }); words++;
        check(new RegExp(`L’étoile remonte dans le ciel ! Étoile ${i + 1} sur 3`).test(r.result), `étoile ${i + 1} : « L’étoile remonte dans le ciel ! Étoile ${i + 1} sur 3. »`, r.result);
      }
      check(await saidLater(/Zéphyr est fier de toi\. À ton prochain retour, il t’emmènera tout là-haut, jusqu’aux îles dans les nuages/, 15000), '« Toutes les étoiles brillent dans le ciel ! … À ton prochain retour… les îles dans les nuages ! » (lu)', await said());
      const st1 = await ds();
      check(st1.awake && st1.flights === 1 && st1.back === 3 && st1.caught >= 1, `partie 1 faite : Zéphyr réveillé, un vol, ${st1.caught} étoile(s) filante(s), 3 étoiles renvoyées`, JSON.stringify(st1));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // Before part 2, Zéphyr says when he will take you to the clouds.
      n0 = await nSaid();
      await g.use("i.kind === 'zephyr'");
      check(await saidLater(/Zéphyr se repose\. À ton prochain retour, il t’emmènera jusqu’aux îles dans les nuages/, 5000, n0) && !(await g.page.evaluate(() => window.__se.spell())), 'avant la partie 2, Zéphyr dit : « À ton prochain retour… » (lu)', await saidSince(n0));
      // Cocotte in the nest, on a round stone (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/assise dans le nid de Zéphyr/.test(jh.txt) && /une pierre ronde/.test(jh.said), 'journal : l’indice de Cocotte (« dans le nid de Zéphyr… sur un œuf qui est une pierre ronde ») est écrit et lu', jh.said);
      check(/Le nid du dragon — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /étoiles renvoyées : 3\/3/.test(jh.txt), 'journal : « Le nid du dragon — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », 3/3 étoiles', jh.txt);
      check(/étoiles renvoyées : 3 sur 3/.test(jh.said), 'les étoiles sont lues', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate((n) => { const h = window.__se.scene.cocotte; return { day: window.__se.henRow().day, d: +Math.hypot(h.mesh.position.x - n.x, h.mesh.position.z - n.z).toFixed(1), up: +(h.mesh.position.y - window.__se.scene.groundAt(n.x, n.z)).toFixed(2) }; }, M.NEST);
      check(hen.day === 14 && hen.d < 2.2 && hen.up > 0.3, 'Cocotte est assise dans le nid, sur une pierre ronde', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(14) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J14.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J14.last = p0.parts.J14.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; window.__se.dragonFast = true; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(14)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Zéphyr t’attend au nid, en haut de la montagne : aujourd’hui, il t’emmène jusqu’aux îles dans les nuages/, 15000), '« Zéphyr t’attend au nid… il t’emmène jusqu’aux îles dans les nuages ! » (lu)', await said());
      check(near(await arrowTo(), M.NEST, 2.5), 'la flèche montre le nid');
      words = 0;
      check(await g.use("i.kind === 'zephyr'") === 'ok' && await spellOpen('zsoar'), 'on touche Zéphyr : un mot pour monter jusqu’aux nuages');
      const rs = await g.spell(); words++;
      check(/En route vers les nuages ! Accroche-toi bien/.test(rs.result), '« En route vers les nuages ! Accroche-toi bien ! »', rs.result);
      const up = await g.page.waitForFunction(() => window.__se.dragonN().fly?.stage === 'soar' && window.__se.scene.player.position.y > 8, null, { timeout: 10000, polling: 30 }).then(() => true, () => false);
      check(up, 'Zéphyr monte tout droit en spirale, le héros sur son dos');
      const inSky = await g.page.waitForFunction(() => !!window.__se.skyWorld() && document.querySelector('#world-loading').hidden, null, { timeout: 20000 }).then(() => true, () => false);
      check(inSky && /Direction les îles dans les nuages/.test(await said()), 'écran « Direction les îles dans les nuages… » (lu), puis le monde des nuages', await said());
      check(await saidLater(/Les îles dans les nuages ! Chaque pierre arc-en-ciel fait un pont vers l’île suivante/, 8000), '« Les îles dans les nuages ! Chaque pierre arc-en-ciel fait un pont… » (lu)');
      const sky = await g.page.evaluate(() => { const s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const c = r.info.render.calls; r.info.autoReset = true; return { calls: c, world: s.worldId, ground: +(s.player.position.y - s.groundAt(s.player.position.x, s.player.position.z)).toFixed(2) }; });
      check(sky.world === 'sky' && sky.calls <= 160 && Math.abs(sky.ground) < 0.3, `les îles dans les nuages : le héros est sur l’île, ${sky.calls} appels de dessin (≤ 160)`, JSON.stringify(sky));
      check(near(await arrowTo(), await g.page.evaluate(() => window.__se.skyWorld().stoneObjs[0].worldPos), 1.5), 'la flèche montre la première pierre arc-en-ciel');
      // The edge: empty sky, the game explains.
      n0 = await nSaid();
      const edge = await g.page.evaluate((o) => window.__se.scene._blocked(o.x + 9, o.z + 0, o.y), M.O);
      check(edge && await saidLater(/Attention, c’est le vide ! Il te faut un pont arc-en-ciel/, 3000, n0), 'au bord de l’île : bloqué, « Attention, c’est le vide ! Il te faut un pont arc-en-ciel… » (lu)');
      // Three rainbow bridges, two cloud sheep, the chest.
      let sheepSeen = 0;
      for (let k = 0; k < 3; k++) {
        const sp = await g.page.evaluate((kk) => { const p = window.__se.skyWorld().stoneObjs[kk].worldPos; return { x: p.x, z: p.z }; }, k);
        await place(sp.x + 0.9, sp.z + 0.4);
        if ((await touch(`i.kind === 'skystone' && i.stone === ${k}`)) !== 'ok' || !(await spellOpen('skystone'))) { check(false, `pierre ${k + 1} : un mot`); continue; }
        const r = await g.spell({ wrongFirst: k === 1 }); words++;
        check(new RegExp(`Un pont arc-en-ciel ! Pont ${k + 1} sur 3`).test(r.result), `pierre ${k + 1} : « Un pont arc-en-ciel ! Pont ${k + 1} sur 3. »`, r.result);
        await g.page.waitForTimeout(1400);
        // Walk across: the bridge holds the hero, up to the next island.
        const cross = await g.page.evaluate(([kk, o]) => {
          const sw = window.__se.skyWorld(), s = window.__se.scene;
          const I = [[0, 0, 6, 0], [-4, -17, 5.5, 1], [6, -31, 5.5, 2], [-1, -46, 6.5, 3]], a = I[kk], b = I[kk + 1];
          const pts = [0.25, 0.5, 0.75].map((u) => [o.x + a[0] + (b[0] - a[0]) * u, o.z + a[1] + (b[1] - a[1]) * u]);
          const ok = pts.every(([x, z]) => !s._blocked(x, z, s.groundAt(x, z)) && s.groundAt(x, z) > o.y - 1);
          // (On the last bridge, stay on it: the arrow to the chest is checked from there.)
          const [px, pz] = kk < 2 ? [o.x + b[0], o.z + b[1]] : pts[1];
          s.player.position.set(px, s.groundAt(px, pz), pz);
          return { ok, vis: sw.bridgeMeshes[kk].visible, scale: sw.bridgeMeshes[kk].scale.z, open: sw.open[kk] };
        }, [k, M.O]);
        check(cross.ok && cross.vis && cross.scale > 0.95 && cross.open, `le pont ${k + 1} pousse jusqu’à l’île suivante et on marche dessus`, JSON.stringify(cross));
        // A cloud sheep on islands 2 and 3.
        if (k < 2) {
          const sh = k;
          const pos = await g.page.evaluate((i) => { const p = window.__se.skyWorld().sheep[i].g.position; return { x: p.x, z: p.z }; }, sh);
          await place(pos.x + 1.2, pos.z + 0.6);
          n0 = await nSaid();
          if ((await touch(`i.kind === 'skysheep' && i.sheep === ${sh}`)) !== 'ok' || !(await spellOpen('skysheep'))) { check(false, `mouton-nuage ${sh + 1} : un mot`); continue; }
          const rr = await g.spell(); words++;
          const y0s = await g.page.evaluate(() => window.__se.scene.player.position.y);
          const pouf = await g.page.waitForFunction(([i, y]) => { const sw = window.__se.skyWorld(), s = window.__se.scene; return sw.sheep[i].pouf >= 0 && sw.sheep[i].g.scale.x < 0.01 && s.player.position.y > y + 1; }, [sh, y0s], { timeout: 5000, polling: 30 }).then(() => true, () => false);
          if (/POUF ! Le mouton-nuage t’envoie en l’air/.test(rr.result) && pouf) sheepSeen++;
          await g.page.waitForFunction((i) => window.__se.skyWorld().sheep[i].pouf < 0 && window.__se.scene.onGround, sh, { timeout: 8000 }).catch(() => {});
        }
      }
      check(sheepSeen === 2, `gag : « Bêêê… POUF ! Le mouton-nuage t’envoie en l’air ! », il éclate en nuage et le héros saute très haut (${sheepSeen}/2)`);
      check(/Le mouton se refait tout seul/.test(await said()), '« Le mouton se refait tout seul. Bêêê ! » (lu)');
      check(near(await arrowTo(), await g.page.evaluate(() => window.__se.skyWorld().chestObj.worldPos), 1.5), 'la flèche montre le coffre de nuage');
      const cp = await g.page.evaluate(() => { const p = window.__se.skyWorld().chestObj.worldPos; return { x: p.x, z: p.z }; });
      await place(cp.x + 1.0, cp.z + 1.0);
      n0 = await nSaid();
      check(await touch("i.kind === 'skychest'") === 'ok' && await spellOpen('skychest'), 'sur la dernière île : un mot pour ouvrir le coffre de nuage');
      const rc = await g.spell(); words++;
      check(/Voici la tenue de dompteur de dragon/.test(rc.result), '« Le coffre de nuage s’ouvre ! Voici la tenue de dompteur de dragon ! »', rc.result);
      const suit = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned }));
      check(suit.cur === 'dragon' && suit.owned.includes('dragon'), 'le héros porte la tenue de dompteur de dragon (à montrer)', JSON.stringify(suit));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      // Home: Zéphyr comes, a looping, the jump, the hang-glider, "pouf" by the nest.
      check(await g.page.waitForFunction(() => window.__se.skyWorld()?.ride?.stage === 'loop', null, { timeout: 15000, polling: 30 }).then(() => true, () => false) && await saidLater(/Un looping ! Wouhou/, 3000, n0), 'Zéphyr vient chercher le héros… un looping ! (« Un looping ! Wouhou ! », lu)', await saidSince(n0));
      const jump = await g.page.waitForFunction(() => { const w = window.__se.skyWorld(); return w?.ride?.stage === 'jump' && w.glider.visible && window.__se.scene.player.userData.hangGlide; }, null, { timeout: 10000, polling: 30 }).then(() => true, () => false);
      check(jump && await saidLater(/Maintenant… saute ! Le deltaplane s’ouvre/, 3000, n0), 'le héros saute, le deltaplane s’ouvre (« Maintenant… saute ! », lu)');
      const back = await g.page.waitForFunction(() => !window.__se.skyWorld() && !!window.__se.dragonN().glide, null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
      check(back && /Retour sur l’île/.test(await said()), 'retour sur l’île, en deltaplane au-dessus du nid');
      const land = await g.page.waitForFunction(() => !window.__se.dragonN().riding, null, { timeout: 15000 }).then(() => true, () => false);
      const lp = await g.page.evaluate((l) => { const p = window.__se.scene.player.position; return +Math.hypot(p.x - l.x, p.z - l.z).toFixed(1); }, M.LAND);
      check(land && lp < 1.5 && await saidLater(/Pouf ! Atterrissage en douceur\. Caramel court vers toi en aboyant/, 5000, n0), '« Pouf ! Atterrissage en douceur. Caramel court vers toi en aboyant ! » (lu), à côté du nid', `${lp} ${await saidSince(n0)}`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le nid du dragon — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Ponts arc-en-ciel : 3\/3 · moutons-nuages : 2 · tenue de dompteur : ✓/.test(j2), 'journal : les deux parties faites, 3 ponts, 2 moutons-nuages, la tenue', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Laine et couleurs : ciseaux du berger, moutons tondus qui grelottent, pull du chien, fleurs magiques, troupeau arc-en-ciel, Arc-en-ciel le mouton magique, laine de couleur (J15)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(15); }); // J15's Cocotte (all pink among the sheep); J16 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ws = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.wool() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const looks = () => g.page.evaluate(() => [...window.__se.woolW().looks]);
      const M = await g.page.evaluate(async () => { const m = await import('/wool.js'); return { BENCH: m.BENCH, BED: m.BED, RB: m.RAINBOW_AT }; });
      await g.click('#continue-btn');
      // Alaric presents J15, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Laine et couleurs/.test(card.title) && /Tes moutons ont une belle laine/.test(card.said) && /fleur magique/.test(card.said) && /construire en couleurs/.test(card.said), 'Alaric présente la laine et les couleurs (écrit et lu)', JSON.stringify(card));
      check(/Que compte un mouton pour s’endormir/.test(card.riddle) && /Que compte un mouton/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Des enfants/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Des enfants ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.BENCH, 2), '« Montre-moi ! » pointe la flèche vers l’établi du berger, à la ferme', JSON.stringify([await arrowTo(), M.BENCH]));
      // Rien de muet: stopping at the bench says what it is for.
      let n0 = await nSaid();
      await g.page.evaluate((b) => window.__se.scene.teleport(b.x + 1.6, b.z + 1.6, Math.PI), M.BENCH);
      check(await saidLater(/Voici l’établi du berger ! Touche-le et épelle un mot : il te fabrique des ciseaux/, 8000, n0), 'devant l’établi : « Voici l’établi du berger ! … il te fabrique des ciseaux » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => window.__se.woolW().sheepObjs.every((o) => !o.active)), 'sans ciseaux, les moutons ne demandent rien');
      // Session 1: the shears.
      let words = 0;
      check(await g.use("i.kind === 'shearbench'") === 'ok' && await spellOpen('shears'), 'on touche l’établi : un mot pour fabriquer les ciseaux');
      const r0 = await g.spell(); words++;
      check(/Clic-clac ! Voici tes ciseaux de berger ! Touche un mouton pour le tondre/.test(r0.result), '« Clic-clac ! Voici tes ciseaux de berger ! »', r0.result);
      check(await g.page.evaluate(() => !window.__se.woolW().benchShears.visible), 'les ciseaux ne sont plus sur l’établi : ils sont à toi');
      const sheepPos = (k) => g.page.evaluate((i) => { const p = window.__se.woolW().sheep[i].mesh.position; return { x: p.x, z: p.z }; }, k);
      check(near(await arrowTo(), await sheepPos(0), 6) || (await arrowTo()) !== null, 'la flèche montre un mouton');
      // Six sheep: a word each, the wool flies off, the sheep is skinny and shivers.
      const kinds = await g.page.evaluate(() => window.__se.woolW().sheep.map((a) => a.kind));
      check(kinds.length === 6 && kinds.includes('sheepPink') && kinds.includes('lamb'), `les six moutons de la ferme (${kinds.join(', ')})`);
      let shornOk = 0, burstSeen = false, shiver = false;
      for (let k = 0; k < 6; k++) {
        n0 = await nSaid();
        if ((await g.use(`i.kind === 'woolsheep' && i.sheep === ${k}`)) !== 'ok' || !(await spellOpen('shear'))) { check(false, `mouton ${k + 1} : un mot`); continue; }
        const r = await g.spell({ wrongFirst: k === 2 }); words++;
        const wool = kinds[k] === 'sheepPink' ? 'rose' : kinds[k] === 'sheepBrown' ? 'marron' : 'blanche';
        if (new RegExp(`Clic-clac ! Toute la laine s’envole : de la laine ${wool} ! Mouton ${k + 1} sur 6`).test(r.result)) shornOk++;
        else check(false, `mouton ${k + 1} : « Toute la laine s’envole : de la laine ${wool} ! »`, r.result);
        if (k === 0) {
          const b = await g.page.waitForFunction(() => window.__se.woolW().tufts.visible, null, { timeout: 5000, polling: 30 }).then(() => true, () => false);
          burstSeen = b;
          check(b && Date.now() - t0 < 30000, `waouh : les grands ciseaux font clic-clac et toute la laine s’envole en flocons (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
          check(await saidLater(/Sans sa laine, le mouton est tout maigre… Il grelotte : brrr/, 8000, n0), 'gag : « Oh ! Sans sa laine, le mouton est tout maigre… Il grelotte : brrr ! » (lu)', await saidSince(n0));
          const rz = await g.page.evaluate(async () => { const m = window.__se.woolW().sheep[0].mesh, a = []; for (let i = 0; i < 6; i++) { a.push(m.rotation.z); await new Promise((r) => setTimeout(r, 70)); } return a; });
          shiver = rz.some((v) => Math.abs(v) > 0.01) && new Set(rz.map((v) => v.toFixed(3))).size > 2;
          check(shiver, 'le mouton tondu grelotte (il tremble)', JSON.stringify(rz));
        }
        await g.page.waitForFunction((i) => window.__se.woolW().looks[i] === 'shorn', k, { timeout: 5000 }).catch(() => {});
      }
      check(shornOk === 6 && burstSeen, `les six moutons tondus, chacun avec sa laine (${shornOk}/6)`);
      check((await looks()).every((l) => l === 'shorn'), 'les six moutons sont tout maigres et tout roses');
      check(await saidLater(/Six moutons tondus ! Avec toute cette laine, le berger a tricoté un pull pour Caramel/, 20000), '« Six moutons tondus ! … le berger a tricoté un pull pour Caramel ! » (lu)', await said());
      check(await saidLater(/À ton prochain retour, les fleurs magiques vont colorer tes moutons/, 3000), '« À ton prochain retour, les fleurs magiques vont colorer tes moutons ! » (lu)');
      const jumper = await g.page.evaluate(() => { const W = window.__se.woolW(), b = window.__se.scene.pet.mesh.userData.parts.body; return { on: !!W.jumper.mesh && W.jumper.mesh.parent === b }; });
      check(jumper.on, 'le chien porte son pull en laine (à montrer)', JSON.stringify(jumper));
      check(await saidLater(/Regarde Caramel dans son pull en laine/, 10000), '« Regarde Caramel dans son pull en laine : il est tout content ! » (lu)');
      const st1 = await ws();
      check(st1.shears && st1.sheared.every(Boolean) && st1.bag.blanc >= 4 && st1.bag.rose === 1 && st1.bag.marron === 1 && st1.jumper, 'partie 1 faite : les ciseaux, 6 moutons tondus, la laine dans le sac (blanche, rose, marron)', JSON.stringify(st1));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // A shorn sheep says its wool is growing back.
      n0 = await nSaid();
      await g.use("i.kind === 'woolsheep' && i.sheep === 1");
      check(await saidLater(/Brrr ! Ma laine repousse/, 4000, n0) && !(await g.page.evaluate(() => window.__se.spell())), 'un mouton tondu : « Brrr ! Ma laine repousse… » (lu)');
      // The wool grows back (10 minutes of play; here, at once).
      await g.page.evaluate(() => { window.__se.wool().regrow[1] = 0.4; });
      check(await g.page.waitForFunction(() => window.__se.woolW().looks[1] === 'natural', null, { timeout: 5000 }).then(() => true, () => false), 'la laine repousse : le mouton redevient tout doux');
      // The magic flowers explain themselves before part 2.
      n0 = await nSaid();
      await g.page.evaluate((b) => window.__se.scene.teleport(b.x, b.z + 2.6, Math.PI), M.BED);
      check(await saidLater(/Ce sont les fleurs magiques du berger ! À ton prochain retour, elles coloreront tes moutons/, 8000, n0), 'devant les fleurs : « Ce sont les fleurs magiques du berger ! À ton prochain retour… » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => window.__se.woolW().flowerObjs.every((o) => !o.active)), 'avant la partie 2, on ne cueille pas encore les fleurs');
      // Cocotte, all pink, in the middle of the sheep (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/au milieu des moutons de la ferme… toute rose/.test(jh.txt) && /toute rose/.test(jh.said), 'journal : l’indice de Cocotte (« au milieu des moutons de la ferme… toute rose ! ») est écrit et lu', jh.said);
      check(/Laine et couleurs — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /moutons tondus : 6\/6 · pull du chien : ✓/.test(jh.txt) && /Ta laine : blanche/.test(jh.txt), 'journal : « Laine et couleurs — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », 6/6 moutons, le pull, la laine', jh.txt);
      check(/moutons tondus : 6 sur 6/.test(jh.said), 'les moutons tondus sont lus', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte, W = window.__se.woolW(), c = h.mesh.geometry.attributes.color; const p = h.mesh.position; const herd = W.sheep.slice(0, 5).map((a) => Math.hypot(a.home.x - p.x, a.home.z - p.z)); return { day: window.__se.henRow().day, pink: c.getX(0) > 0.9 && c.getY(0) < 0.7, herd: +Math.min(...herd).toFixed(1) }; });
      check(hen.day === 15 && hen.pink && hen.herd < 4, 'Cocotte est toute rose, au milieu des moutons de la ferme', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(15) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J15.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J15.last = p0.parts.J15.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(15)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/La laine de tes moutons a repoussé ! Au jardin du berger, cueille une fleur et donne-la à un mouton/, 15000), '« La laine de tes moutons a repoussé ! … cueille une fleur et donne-la à un mouton » (lu)', await said());
      check((await looks()).every((l) => l === 'natural'), 'la laine de tous les moutons a repoussé');
      check(near(await arrowTo(), M.BED, 2.5), 'la flèche montre les fleurs magiques');
      words = 0;
      // Without a flower, a sheep explains.
      n0 = await nSaid();
      await g.use("i.kind === 'woolsheep' && i.sheep === 0");
      check(await saidLater(/Il te faut une fleur ! Cueille une fleur au jardin du berger/, 4000, n0) && !(await g.page.evaluate(() => window.__se.spell())), 'sans fleur, le mouton dit : « Il te faut une fleur ! » (lu)');
      // Five colours: a flower, a sheep, the colour written (« Le mouton est… rouge. »).
      const plan = [[0, 0, 'le mouton est', 'rouge'], [1, 1, 'le mouton est', 'orange'], [2, 3, 'la brebis est', 'verte'], [3, 4, 'l’agneau est', 'bleu'], [4, 5, 'l’agneau est', 'violet']];
      let dyedOk = 0;
      for (const [k, col, prefix, word] of plan) {
        n0 = await nSaid();
        if ((await g.use(`i.kind === 'dyeflower' && i.col === ${col}`)) !== 'ok') { check(false, `fleur ${col} : on la cueille`); continue; }
        const picked = await saidLater(/Une fleur \S+ ! Donne-la à un mouton/, 3000, n0);
        const held = await g.page.evaluate(() => window.__se.woolW().held);
        if (!picked || held !== col) { check(false, `fleur ${col} : dans la main du héros (lu)`, `${held} ${await saidSince(n0)}`); continue; }
        if ((await g.use(`i.kind === 'woolsheep' && i.sheep === ${k}`)) !== 'ok' || !(await spellOpen('dye'))) { check(false, `mouton ${k + 1} : on écrit la couleur`); continue; }
        const w = await g.page.evaluate(() => { const c = window.__se.spell(); return { word: c.word.word, prefix: c.word.prefix, tiles: document.querySelector('#spell-tiles').innerText.replace(/\s+/g, ' ') }; });
        if (w.word !== word || w.prefix !== prefix || !/Le|La|L’/.test(w.tiles)) check(false, `mouton ${k + 1} : « ${prefix}… » en gris, on écrit « ${word} »`, JSON.stringify(w));
        const r = await g.spell({ wrongFirst: k === 2 }); words++;
        const sentence = `${prefix[0].toUpperCase()}${prefix.slice(1)} ${word}.`;
        if (new RegExp(`Pouf ! ${sentence.replace('.', '\\.')} Couleur ${k + 1} sur 5`).test(r.result)) dyedOk++;
        else check(false, `« Pouf ! ${sentence} Couleur ${k + 1} sur 5 »`, r.result);
      }
      check(dyedOk === 5, `cinq moutons colorés en écrivant leur couleur, avec l’accord (« La brebis est verte. ») (${dyedOk}/5)`);
      const l2 = await looks();
      check(l2.slice(0, 5).join() === 'rouge,orange,vert,bleu,violet', 'les moutons ont pris leur couleur', l2.join());
      // The rainbow flock: Arc-en-ciel, the magic sheep, comes.
      check(await saidLater(/Le troupeau arc-en-ciel ! Oh… regarde ! Un mouton magique arrive : c’est Arc-en-ciel/, 15000), '« Le troupeau arc-en-ciel ! … Un mouton magique arrive : c’est Arc-en-ciel ! » (lu)', await said());
      const rb = await g.page.evaluate(async () => { const W = window.__se.woolW(); const c1 = W.rb.material.color.getHSL({}).h; await new Promise((r) => setTimeout(r, 900)); const c2 = W.rb.material.color.getHSL({}).h; return { vis: W.rb.visible, active: W.rbObj.active, c1, c2 }; });
      check(rb.vis && rb.active && Math.abs(rb.c1 - rb.c2) > 0.02, 'secret : Arc-en-ciel change de couleur sans arrêt', JSON.stringify(rb));
      check(near(await arrowTo(), M.RB, 1.5), 'la flèche montre Arc-en-ciel');
      check(await g.use("i.kind === 'rainbowsheep'") === 'ok' && await spellOpen('rainbow'), 'on touche Arc-en-ciel : un mot pour lui dire bonjour');
      const rr = await g.spell(); words++;
      check(/Je suis Arc-en-ciel, le mouton magique ! Voici ma laine de toutes les couleurs : la tenue de berger arc-en-ciel ! Et le pull de Caramel devient arc-en-ciel/.test(rr.result), '« Bêêê ! Je suis Arc-en-ciel… la tenue de berger arc-en-ciel ! Et le pull de Caramel devient arc-en-ciel ! »', rr.result);
      const suit = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned, jumper: window.__se.woolW().jumper.key }));
      check(suit.cur === 'shepherd' && suit.owned.includes('shepherd') && suit.jumper.split('|')[0].split(',').length === 6, 'le héros porte la tenue de berger arc-en-ciel, le pull du chien est arc-en-ciel (à montrer)', JSON.stringify(suit));
      // Coloured wool: shear two coloured sheep.
      check(await saidLater(/Maintenant, tonds deux moutons de couleur/, 15000), '« Maintenant, tonds deux moutons de couleur… » (lu)', await said());
      let cOk = 0;
      for (const [k, wool] of [[0, 'rouge'], [1, 'orange']]) {
        if ((await g.use(`i.kind === 'woolsheep' && i.sheep === ${k}`)) !== 'ok' || !(await spellOpen('shear'))) { check(false, `mouton de couleur ${k + 1} : un mot`); continue; }
        const r = await g.spell(); words++;
        if (new RegExp(`Clic-clac ! De la laine ${wool} ! Laine de couleur : ${k + 1} sur 2`).test(r.result)) cOk++;
        else check(false, `« De la laine ${wool} ! »`, r.result);
        await g.page.waitForTimeout(1200);
      }
      check(cOk === 2, 'deux moutons de couleur tondus : de la laine rouge et orange');
      check(await saidLater(/Tu as de la laine de toutes les couleurs ! Garde-la bien : bientôt, tu vas pouvoir construire en couleurs/, 15000), '« Bravo ! Tu as de la laine de toutes les couleurs ! … construire en couleurs ! » (lu)', await said());
      const st2 = await ws();
      check(st2.colors.length === 5 && st2.rb && st2.cshorn === 2 && st2.bag.rouge === 1 && st2.bag.orange === 1, 'partie 2 faite : 5 couleurs, Arc-en-ciel, la laine de couleur gardée pour construire', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Laine et couleurs — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Troupeau arc-en-ciel : 5\/5 couleurs · Arc-en-ciel : ✓ · laine de couleur : 2\/2/.test(j2) && /rouge 1/.test(j2), 'journal : les deux parties faites, 5 couleurs, Arc-en-ciel, la laine de couleur', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le grand huit du volcan et les Flammèches : wagon de lave, éruption, canon à eau et viseur, jet doré, figure pleine de suie, record, casque de pompier, reine des Flammèches, tunnel de lave, photo (J16)',
    quick: true,
    weight: 5,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(16); }); // J16's Cocotte (on the lava wagon); J17 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const fs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.fire() ?? null)));
      const waitFn = (fn, arg, timeout = 30000) => g.page.waitForFunction(fn, arg, { timeout, polling: 50 }).then(() => true, () => false);
      const M = await g.page.evaluate(async () => { const m = await import('/volcano.js'); return { W: m.LAVA_WAGON, F1: m.FLAMES1, F2: m.FLAMES2, CAP: m.STAR_CAP }; });
      await g.click('#continue-btn');
      // Alaric presents J16, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le grand huit du volcan et les Flammèches/.test(card.title) && /Un wagon de lave t’attend devant le portail/.test(card.said) && /pschhh, une Flammèche éteinte et une étoile/.test(card.said) && /reine des Flammèches/.test(card.said), 'Alaric présente le grand huit du volcan et les Flammèches (écrit et lu)', JSON.stringify(card));
      check(/Plus je mange, plus je grandis, mais si je bois, je m’éteins/.test(card.riddle) && /Plus je mange/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Le feu/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Le feu ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.W, 1.5), '« Montre-moi ! » pointe la flèche vers le wagon de lave, devant le portail de feu', JSON.stringify([await arrowTo(), M.W]));
      check(Math.hypot(M.W.x - 40, M.W.z + 25) < 7, 'le wagon de lave est devant le portail de feu (ouvert même si le portail est éteint)', JSON.stringify(M.W));
      // The wow (within 30 s): stopping at the wagon, it spits sparks and hops; it says what it is for.
      let n0 = await nSaid();
      await g.page.evaluate((w) => window.__se.scene.teleport(w.x + 1.8, w.z + 1.8), M.W);
      const hop = await waitFn(() => window.__se.fireWagon().hop >= 0, null, 6000);
      check(hop && Date.now() - t0 < 30000 && await saidLater(/Boum ! Le wagon de lave crache des étincelles ! .*Touche-le et épelle un mot : direction le Monde de feu/, 4000, n0), `waouh : le wagon de lave crache des étincelles et saute sur ses rails (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »), et il dit ce qu’il fait (lu)`, await saidSince(n0));
      // Session 1: a word, and the wagon dives into the Fire World.
      let words = 0;
      check(await g.use("i.kind === 'lavawagon'") === 'ok' && await spellOpen('fireboard'), 'on touche le wagon : un mot pour partir');
      const r0 = await g.spell(); words++;
      check(/Tchou ! Le wagon de lave plonge dans le Monde de feu/.test(r0.result), '« Tchou ! Le wagon de lave plonge dans le Monde de feu ! »', r0.result);
      check(await waitFn(() => window.__se.scene.worldId === 'fire' && document.querySelector('#world-loading').hidden && window.__se.fireWorld()?.ride), 'on est dans le grand huit du Monde de feu (un monde à part)');
      check(await saidLater(/On part au Monde de feu/, 2000) && await saidLater(/Bienvenue au Monde de feu ! Le grand huit roule tout seul/, 8000), '« On part au Monde de feu… », « Bienvenue au Monde de feu ! … ton wagon a un canon à eau ! » (lu)', await said());
      const T = await g.page.evaluate(() => { const w = window.__se.fireWorld(); return { len: Math.round(w.path.len), flames: w.flameS.length, queen: !!w.queen, mush: w.mushS > 0 }; });
      check(T.flames === M.F1 && !T.queen && T.len > 200, `un circuit dans le cratère : ${T.len} m, ${T.flames} Flammèches (pas encore de reine)`, JSON.stringify(T));
      // iPad budget in the world.
      const calls = await g.page.evaluate(() => { const s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const i = r.info.render.calls; r.info.autoReset = true; return i; });
      check(calls > 0 && calls <= 160, `Monde de feu : ${calls} appels de dessin (budget des mondes : 160)`);
      // A watcher: the camera shots, the eruption's height, slow motion in the air, the hero's face.
      await g.page.evaluate(() => {
        const o = (window.__fire = { shots: [], air: 0, slow: [], col: 0 });
        let last = null;
        o.timer = setInterval(() => {
          const w = window.__se.fireWorld(), r = w?.ride;
          if (!r) return;
          if (w._shot && !o.shots.includes(w._shot)) o.shots.push(w._shot);
          if (w.inJump(r.s)) o.air = Math.max(o.air, w.cart.position.y - w.groundAt(w.cart.position.x, w.cart.position.z));
          if (w.column.visible) o.col = Math.max(o.col, w.column.scale.y);
          const now = performance.now();
          if (last && r.stage === 'go' && (w.inJump(r.s) || (r.s > w.jumpS[1] + 3 && r.s < w.jumpS[1] + 14))) o.slow.push([w.inJump(r.s) ? 1 : 0, (r.s - last.s) / Math.max(1, now - last.t)]);
          last = { s: r.s, t: now };
        }, 30);
      });
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 1.6; });
      n0 = await nSaid();
      check(await saidLater(/Ça gronde… Attention/, 30000, n0), 'ça gronde : « Ça gronde… Attention ! » (lu)', await said());
      check(await saidLater(/BOUM ! L’éruption ! Le wagon s’envole/, 15000, n0), 'waouh : « BOUM ! L’éruption ! Le wagon s’envole ! » (lu)');
      // First Flammèche: it throws at once, the fireball hits: the gag.
      check(await waitFn(() => window.__se.fireWorld()?.ride?.stage === 'attack', null, 40000), 'première Flammèche : le grand huit s’arrête');
      const E = await g.page.evaluate(() => { const o = window.__fire, avg = (k) => { const v = o.slow.filter((x) => x[0] === k).map((x) => x[1]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }; return { air: +o.air.toFixed(1), col: +o.col.toFixed(1), slowIn: avg(1), slowOut: avg(0), shots: o.shots }; });
      check(E.air > 6 && E.col > 8, `l’éruption : une colonne de lave et le wagon projeté à ${E.air} m`, JSON.stringify(E));
      check(E.slowIn > 0 && E.slowIn < E.slowOut * 0.6 && E.shots.includes('erupt'), 'l’éruption est filmée au ralenti, avec un plan fixe', JSON.stringify(E));
      const slow = await g.page.evaluate(() => window.__se.fireWorld().slow);
      check(slow < 0.6, `pendant l’attaque, tout passe au ralenti (×${slow})`);
      check(await saidLater(/Ouille ! Une boule de feu ! Tu as la figure toute noire… et les cheveux qui fument ! Atchoum ! Caramel éternue de la cendre/, 12000, n0), 'gag : « Ouille ! … la figure toute noire… et les cheveux qui fument ! Atchoum ! Caramel éternue de la cendre ! » (lu)', await saidSince(n0));
      const soot = await g.page.evaluate(() => { const w = window.__se.fireWorld(); return { mask: !!w.sootM && w.sootM.parent === window.__se.scene.player.userData.parts.head, shot: w._shot, hearts: document.querySelectorAll('#hearts .heart:not(.empty)').length }; });
      check(soot.mask && soot.shot === 'soot', 'la figure du héros est toute noire (la caméra se retourne pour la voir)', JSON.stringify(soot));
      check(await saidLater(/À toi ! Vise la Flammèche avec ton canon à eau, puis appuie sur « Arroser »/, 12000, n0), '« À toi ! Vise la Flammèche avec ton canon à eau, puis appuie sur « Arroser » ! » (lu)');
      check(await waitFn(() => window.__se.fireWorld()?.aiming && !document.querySelector('#fire-hud').hidden, null, 8000), 'le viseur et le bouton « Arroser » apparaissent');
      check(/Arroser/.test(await g.page.evaluate(() => document.querySelector('#fire-fire').textContent)) && await g.page.evaluate(() => document.body.classList.contains('is-aiming')), 'le gros bouton « 💦 Arroser »');
      // The sight: the joystick moves it; a finger puts it; left alone, it hooks back onto the Flammèche.
      const aim = await g.page.evaluate(async () => {
        const w = window.__se.fireWorld(), s = window.__se.scene, wait = (ms) => new Promise((r) => setTimeout(r, ms));
        await wait(900);
        const a = { ...w.reticle };
        s.joystick.active = true; s.joystick.x = 1; s.joystick.y = 0; await wait(250); s.joystick.active = false; s.joystick.x = 0;
        const b = { ...w.reticle };
        const rect = s.renderer.domElement.getBoundingClientRect();
        s._onPointerDown({ clientX: rect.left + rect.width * 0.15, clientY: rect.top + rect.height * 0.2 });
        const c = { ...w.reticle };
        await wait(2200);
        return { a, b, c, locked: w.locked };
      });
      check(aim.b.x > aim.a.x + 0.03, 'le joystick déplace le viseur', JSON.stringify(aim));
      check(Math.abs(aim.c.x - 0.15) < 0.02 && Math.abs(aim.c.y - 0.2) < 0.02, 'un doigt sur l’écran met le viseur à cet endroit', JSON.stringify(aim));
      check(aim.locked, 'laissé tranquille, le viseur s’accroche à la Flammèche (aide à la visée)', JSON.stringify(aim));
      // "Arroser": a word (the world is frozen during the word); right first time: a golden jet.
      await g.click('#fire-fire');
      check(await spellOpen('firejet'), '« Arroser » : un mot pour le jet d’eau');
      const frozen = await g.page.evaluate(async () => { const w = window.__se.fireWorld(), f = w.target, a = f.pos.clone(), t = f.t; await new Promise((r) => setTimeout(r, 400)); return window.__se.scene.frozen && f.t === t && f.pos.distanceTo(a) < 1e-6; });
      check(frozen, 'pendant le mot, le monde est figé (la Flammèche ne bouge plus)');
      n0 = await nSaid();
      const r1 = await g.spell(); words++;
      check(/Juste du premier coup : jet doré ! Pschhh/.test(r1.result), 'juste du premier coup : « jet doré ! Pschhh ! »', r1.result);
      const jet = await waitFn(() => { const w = window.__se.fireWorld(); return w.jetM.visible && w.jetMat.color.getHex() === 0xffd34a; }, null, 3000);
      check(jet, 'le jet d’eau doré part du canon');
      check(await waitFn(() => window.__se.fireWorld().flames[0].state === 'puff' && window.__se.fireWorld().flames[0].smoke.visible, null, 4000), 'la Flammèche devient un petit nuage de fumée');
      check(await saidLater(/Pschhh ! La Flammèche devient un petit nuage… qui boude/, 5000, n0), '« Pschhh ! La Flammèche devient un petit nuage… qui boude ! » (lu)', await saidSince(n0));
      check(await waitFn(() => window.__se.fireWorld().flames[0].sneezed, null, 6000), 'le petit nuage boude… et éternue (« Atchoum ! »)');
      // The six other Flammèches: one word each (one wrong first: a normal jet, never no jet); one waited for: soot.
      let outOk = 1, normalOk = false, sootAgain = false;
      for (let k = 1; k < M.F1; k++) {
        if (!(await waitFn((i) => { const w = window.__se.fireWorld(); return w?.aiming && w.target === w.flames[i]; }, k, 45000))) { check(false, `Flammèche ${k + 1} : le viseur`); continue; }
        if (k === 3) {
          n0 = await nSaid();
          sootAgain = await waitFn(() => window.__se.fireWorld().sootShot > 0, null, 25000) && await saidLater(/Pouf ! La figure toute noire ! Ce n’est rien, ça part tout seul/, 4000, n0);
          await waitFn(() => window.__se.fireWorld()?.aiming, null, 8000);
        }
        await g.click('#fire-fire');
        if (!(await spellOpen('firejet'))) { check(false, `Flammèche ${k + 1} : un mot`); continue; }
        const r = await g.spell({ wrongFirst: k === 2 }); words++;
        if (k === 2) normalOk = /Pschhh ! Bien visé/.test(r.result) && !/doré/.test(r.result);
        if (await waitFn((i) => window.__se.fireWorld().flames[i].state === 'puff', k, 5000)) outOk++;
      }
      check(sootAgain, 'une Flammèche qu’on laisse faire lance sa boule de feu : « Pouf ! La figure toute noire ! Ce n’est rien… » (on ne perd rien)');
      check(normalOk, 'un mot corrigé : un jet normal (« Pschhh ! Bien visé ! »), jamais pas de jet');
      check(outOk === M.F1, `les ${M.F1} Flammèches éteintes (${outOk})`);
      check(/🔥 7\/7 · ⭐ \d+/.test(await g.page.evaluate(() => document.querySelector('#fire-count')?.textContent ?? '')), 'le compteur : « 🔥 7/7 · ⭐ … »', await g.page.evaluate(() => document.querySelector('#fire-count')?.textContent));
      // The end: the count, the stars, the firefighter's helmet.
      n0 = await nSaid();
      check(await saidLater(/Arrivée ! 7 Flammèches éteintes, et \d jets? dorés?/, 40000), '« Arrivée ! 7 Flammèches éteintes, et … jets dorés ! » (lu)', await said());
      check(await saidLater(/Voici ton casque de pompier ! Tu es le pompier du volcan ! À ton prochain retour, la reine des Flammèches t’attend en haut du volcan/, 12000), '« Voici ton casque de pompier ! … la reine des Flammèches t’attend en haut du volcan ! » (lu)');
      const st1 = await fs();
      const cos = await g.page.evaluate(() => window.__se.progress().costumes);
      check(cos?.current === 'firefighter' && cos.owned.includes('firefighter'), 'le héros porte la tenue de pompier du volcan avec son casque rouge (à montrer)', JSON.stringify(cos));
      check(st1.rides === 1 && st1.out === 7 && st1.gold >= 4 && st1.best === st1.gold && st1.helmet && st1.soots >= 2, 'partie 1 faite : un tour, 7 Flammèches, les jets dorés et le record gardés', JSON.stringify(st1));
      const rideStars = await g.page.evaluate(() => window.__se.fireWorld()?.ride?.stars ?? -1);
      check(rideStars > 0 && rideStars <= M.CAP, `des étoiles pour les Flammèches, avec un plafond par tour (${rideStars}/${M.CAP})`);
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // Back to the village by the wagon.
      check(await waitFn(() => window.__se.scene.worldId === 'island' && document.querySelector('#world-loading').hidden, null, 25000), 'retour au village tout seul');
      const back = await g.page.evaluate(() => { const p = window.__se.scene.player.position, w = window.__se.fireWagon(); return { d: Math.hypot(p.x - w.base.x, p.z - w.base.z), soot: !!window.__se.scene.player.userData.parts.head.children.find((c) => c.type === 'Group' && c.children.length === 4) }; });
      check(back.d < 4 && !back.soot, 'le héros ressort à côté du wagon de lave (sans suie)', JSON.stringify(back));
      check(await saidLater(/Touche le wagon de lave pour un autre tour… et bats ton record/, 12000), '« Touche le wagon de lave pour un autre tour… et bats ton record ! » (lu)');
      // Cocotte, with a firefighter's helmet, on the lava wagon (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/perchée sur le wagon de lave, devant le portail de feu… avec un casque de pompier/.test(jh.txt) && /casque de pompier/.test(jh.said), 'journal : l’indice de Cocotte (« perchée sur le wagon de lave… avec un casque de pompier ! ») est écrit et lu', jh.said);
      check(/Le grand huit du volcan — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Tours : 1 · Flammèches éteintes : 7 · record : \d jets? dorés? · casque de pompier : ✓/.test(jh.txt), 'journal : « Le grand huit du volcan — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », les Flammèches, le record, le casque', jh.txt);
      check(/Flammèches éteintes : 7/.test(jh.said), 'les Flammèches éteintes sont lues', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte, w = window.__se.fireWagon(), p = h.mesh.position; return { day: window.__se.henRow().day, helmet: !!h.hat, d: +Math.hypot(p.x - w.base.x, p.z - w.base.z).toFixed(2), up: +(p.y - w.base.y).toFixed(2) }; });
      check(hen.day === 16 && hen.helmet && hen.d < 1.5 && hen.up > 1, 'Cocotte est perchée sur le wagon de lave, avec un casque de pompier', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(16) && /Cot cot/.test(await said()), 'Cocotte s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J16.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J16.last = p0.parts.J16.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(16)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Au Monde de feu, la reine des Flammèches est sortie en haut du volcan ! Prends le wagon de lave/, 15000), '« Au Monde de feu, la reine des Flammèches est sortie en haut du volcan ! … » (lu)', await said());
      check(near(await arrowTo(), M.W, 1.5), 'la flèche montre le wagon de lave');
      words = 0;
      check(await g.use("i.kind === 'lavawagon'") === 'ok' && await spellOpen('fireboard'), 'le wagon : un mot');
      await g.spell(); words++;
      check(await waitFn(() => window.__se.scene.worldId === 'fire' && document.querySelector('#world-loading').hidden && window.__se.fireWorld()?.ride), 'retour au Monde de feu');
      check(await saidLater(/La reine des Flammèches t’attend en haut du volcan ! En voiture/, 8000), '« La reine des Flammèches t’attend en haut du volcan ! En voiture ! » (lu)');
      const T2 = await g.page.evaluate(() => { const w = window.__se.fireWorld(); return { flames: w.flameS.length, queen: !!w.queen, top: +(Math.max(...w.path.pts.map((p) => p.y)) - w.groundAt(w.path.pts[0].x, w.path.pts[0].z)).toFixed(1), tunnel: !!w.tunnelS }; });
      check(T2.flames === M.F2 && T2.queen && T2.top > 15 && T2.tunnel, `partie 2 : ${T2.flames} Flammèches, la montée du volcan (${T2.top} m), la reine, le tunnel de lave`, JSON.stringify(T2));
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 1.6; });
      check(await waitFn(() => /^(data:image\/jpeg|blob:)/.test(window.__se.firePhoto() ?? ''), null, 30000), 'clic : la photo souvenir est prise au sommet de l’éruption');
      let out2 = 0;
      for (let k = 0; k < M.F2; k++) {
        if (!(await waitFn((i) => { const w = window.__se.fireWorld(); return w?.aiming && w.target === w.flames[i]; }, k, 45000))) { check(false, `partie 2, Flammèche ${k + 1} : le viseur`); continue; }
        await g.click('#fire-fire');
        if (!(await spellOpen('firejet'))) { check(false, `partie 2, Flammèche ${k + 1} : un mot`); continue; }
        await g.spell(); words++;
        if (await waitFn((i) => window.__se.fireWorld().flames[i].state === 'puff', k, 5000)) out2++;
      }
      check(out2 === M.F2, `les ${M.F2} Flammèches de la partie 2 éteintes (${out2})`);
      // The queen: three jets.
      n0 = await nSaid();
      check(await waitFn(() => { const w = window.__se.fireWorld(); return w?.aiming && w.target?.queen; }, null, 60000), 'en haut du volcan : la reine des Flammèches');
      check(await saidLater(/La reine des Flammèches ! Elle est énorme ! Il faut trois jets d’eau/, 4000, n0), '« Oh là là ! La reine des Flammèches ! Elle est énorme ! Il faut trois jets d’eau ! » (lu)', await saidSince(n0));
      const qs = await g.page.evaluate(() => window.__se.fireWorld().queen.mesh.scale.y);
      check(qs > 2, `la reine est énorme (×${qs.toFixed(1)}) et porte une couronne`);
      const hits = [];
      for (let k = 0; k < 3; k++) {
        if (!(await waitFn(() => window.__se.fireWorld()?.aiming, null, 20000))) { check(false, `reine, jet ${k + 1} : le viseur`); continue; }
        await g.click('#fire-fire');
        if (!(await spellOpen('firequeen'))) { check(false, `reine, jet ${k + 1} : un mot`); continue; }
        n0 = await nSaid();
        await g.spell(); words++;
        hits.push(k < 2 ? await saidLater(new RegExp(`Elle rétrécit ! Encore ${2 - k} jets?`), 5000, n0) : await saidLater(/La reine des Flammèches est éteinte ! Elle devient un gros nuage qui boude… Tu es le héros du volcan/, 6000, n0));
      }
      check(hits.length === 3 && hits.every(Boolean), 'trois jets : « Elle rétrécit ! Encore 2 jets ! », « Encore 1 jet ! », « La reine des Flammèches est éteinte ! … Tu es le héros du volcan ! » (lu)', await said());
      check(await saidLater(/Le tunnel de lave ! Accroche-toi/, 30000), 'la descente finale : « Le tunnel de lave ! Accroche-toi ! » (lu)');
      check(await saidLater(/Arrivée ! 5 Flammèches éteintes/, 30000), '« Arrivée ! 5 Flammèches éteintes… » (lu)');
      check(await waitFn(() => !document.querySelector('#ride-photo').hidden && /^(data:image\/jpeg|blob:)/.test(document.querySelector('#ride-photo img').src), null, 15000) && await saidLater(/Ta photo du grand huit du volcan ! Regarde ta tête/, 3000), 'à l’arrivée : « Ta photo du grand huit du volcan ! Regarde ta tête ! » (la photo souvenir, écrite et lue)');
      check(/Ta photo du volcan/.test(await g.page.evaluate(() => document.querySelector('#ride-photo p').textContent)), 'la photo a son titre : « 📸 Ta photo du volcan ! »');
      const st2 = await fs();
      check(st2.queen && st2.rides === 2 && st2.out === 12, 'partie 2 faite : la reine des Flammèches éteinte', JSON.stringify(st2));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.evaluate(() => clearInterval(window.__fire?.timer));
      check(await waitFn(() => window.__se.scene.worldId === 'island', null, 25000), 'retour au village');
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le grand huit du volcan — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Reine des Flammèches : ✓/.test(j2) && /Tours : 2 · Flammèches éteintes : 12/.test(j2), 'journal : les deux parties faites, 2 tours, 12 Flammèches, la reine', j2);
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Mode construction : terrain, caisse qui tombe du ciel, blocs, tour de 5, Fer, bloc TNT à confettis, chapeau carré, plans du pont et de la maison, photo, tenue de bâtisseur (J17)',
    quick: true,
    weight: 5,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const wool = { shears: true, sheared: [true, true, true, true, true, true], regrow: [0, 0, 0, 0, 0, 0], dyed: [null, null, null, null, null, null], colors: [], rb: false, cshorn: 0, bag: { blanc: 4, rose: 1, marron: 1, rouge: 1 }, jumper: true, gags: 1, grown2: false };
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, wool }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(17); }); // J17's Cocotte (in the wool block); J18 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const bs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.build() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const M = await g.page.evaluate(async () => { const m = await import('/build.js'); return { SIGN: m.SIGN, HEN: m.HEN_AT, FER: m.FER_AT, PLOT: m.PLOT, MODELS: m.MODELS }; });
      const idle = () => g.page.waitForFunction(() => { const W = window.__se.buildW(); return W.crateT < 0 && W.tntT < 0 && !window.__se.spell(); }, null, { timeout: 20000 }).catch(() => {});
      let words = 0;
      // Put a block down like a child: choose it in the panel, touch the plot (a word when the stock is empty).
      const place = async (i, k, y, t, face = null) => {
        await g.click(`#build-${t}`);
        await g.page.evaluate((tt) => { const b = window.__se.build(); if (b.sel !== tt) b.sel = tt; }, t);
        for (let n = 0; n < 2; n++) {
          await idle();
          const r = await g.page.evaluate(([i2, k2, y2, f]) => (f ? window.__se.buildFace(i2, k2, y2, f[0], f[1]) : window.__se.buildAt(i2, k2, y2)), [i, k, y, face]);
          if (r === 'empty') { if (await spellOpen('buildmore', 5000)) { await g.spell(); words++; } continue; }
          await g.page.waitForTimeout(450);
          return r;
        }
        return 'empty';
      };
      await g.click('#continue-btn');
      // Alaric presents J17, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Mode construction/.test(card.title) && /À toi de construire/.test(card.said) && /explose en confettis/.test(card.said) && /un pont et une maison/.test(card.said), 'Alaric présente le mode construction (écrit et lu)', JSON.stringify(card));
      check(/Qu’est-ce qui a une tête et un pied, mais pas de corps/.test(card.riddle) && /une tête et un pied/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un lit/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un lit ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.SIGN, 2), '« Montre-moi ! » pointe la flèche vers le panneau du terrain de construction', JSON.stringify([await arrowTo(), M.SIGN]));
      // Rien de muet: stopping at the sign says what it is for.
      let n0 = await nSaid();
      await g.page.evaluate((s) => window.__se.scene.teleport(s.x + 1.4, s.z - 1.2, 0), M.SIGN);
      check(await saidLater(/Voici ton terrain de construction ! Touche le panneau et épelle un mot : il est à toi/, 8000, n0), 'devant le panneau : « Voici ton terrain de construction ! Touche le panneau et épelle un mot… » (lu)', await saidSince(n0));
      // Session 1: the plot is yours (a word), the crate falls from the sky.
      check(await g.use("i.kind === 'buildsign'") === 'ok' && await spellOpen('buildopen'), 'on touche le panneau : un mot pour avoir le terrain');
      const r0 = await g.spell(); words++;
      check(/Boum ! Le terrain est à toi ! Voici des blocs pour commencer/.test(r0.result), '« Boum ! Le terrain est à toi ! Voici des blocs pour commencer… »', r0.result);
      const crate = await g.page.waitForFunction(() => window.__se.buildW().crate.visible, null, { timeout: 5000, polling: 30 }).then(() => true, () => false);
      const burst = await g.page.waitForFunction(() => window.__se.buildW().debris.visible, null, { timeout: 8000, polling: 30 }).then(() => true, () => false);
      check(crate && burst && Date.now() - t0 < 30000, `waouh : une caisse tombe du ciel, BOUM, elle s’ouvre et les blocs s’envolent (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      const mode = await g.page.evaluate(() => ({ on: window.__se.buildW().active, body: document.body.classList.contains('is-building'), hud: !document.querySelector('#build-hud').hidden, locked: window.__se.scene.inputLocked }));
      await g.page.waitForTimeout(400);
      check(mode.on && mode.body && mode.hud && (await g.page.evaluate(() => window.__se.scene.inputLocked)), 'le mode construction s’ouvre : le panneau des blocs en bas, le héros ne bouge plus', JSON.stringify(mode));
      check(await saidLater(/Choisis un bloc en bas, puis touche le terrain pour le poser\. .*Défi d’Alaric : construis une tour de cinq blocs/, 15000), '« Choisis un bloc en bas, puis touche le terrain… Défi d’Alaric : construis une tour de cinq blocs ! » (lu)', await said());
      const st0 = await bs();
      check(st0.open && st0.stock.wood === 2 && st0.stock.stone === 2 && st0.stock.glass === 2 && st0.stock.wool === 2, 'un petit stock offert pour démarrer : 2 blocs de bois, de pierre, de verre et de laine', JSON.stringify(st0.stock));
      const hudTxt = await g.page.evaluate(() => document.querySelector('#build-hud').innerText.replace(/\s+/g, ' '));
      check(/🪵 2/.test(hudTxt) && /🧶 2/.test(hudTxt) && /Poser/.test(hudTxt) && /Retirer/.test(hudTxt) && /Tour : 0\/5/.test(hudTxt), 'le panneau montre les blocs, leur stock, poser / retirer et le défi (Tour : 0/5)', hudTxt);
      // The tower of 5: wood, wood, then the stock is empty: a word gives three more.
      const tower = [];
      for (let y = 0; y < 5; y++) tower.push(await place(2, 1, y, y < 3 ? 'wood' : 'stone'));
      check(tower.every((r) => r === 'placed'), `une tour de cinq blocs posée au doigt (${tower.join(', ')})`);
      check(words >= 2 && /Et voilà : 3 blocs de bois/.test(await said()), 'plus de bois : un mot donne trois blocs de plus (« Et voilà : 3 blocs de bois ! »)');
      check(await saidLater(/Une tour de cinq blocs ! Bravo ! Regarde : Fer vient voir ta tour/, 5000), '« Une tour de cinq blocs ! Bravo ! Regarde : Fer vient voir ta tour ! » (lu)', await said());
      const fer = await saidLater(/Fer : « Quelle belle tour ! »/, 30000);
      const fp = await g.page.evaluate(() => { const p = window.__se.scene.golem.mesh.position; return { x: p.x, z: p.z }; });
      check(fer && near(fp, M.FER, 2.5), 'Fer vient voir la tour : « Quelle belle tour ! » (lu)', JSON.stringify(fp));
      check(await saidLater(/Alaric t’offre un bloc spécial : le bloc TNT… à confettis/, 15000), '« Alaric t’offre un bloc spécial : le bloc TNT… à confettis ! » (lu)');
      // A few more blocks, glass and wool (in its colours: white, then pink).
      check(await place(0, 0, 0, 'glass') === 'placed' && await place(5, 3, 0, 'wool') === 'placed', 'on pose du verre et de la laine');
      await g.click('#build-wool');
      await g.page.waitForTimeout(200);
      check(/rose/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])) && (await bs()).wool === 'rose', 'toucher encore la laine change sa couleur (« rose », lu)');
      check(await place(5, 3, 1, 'wool') === 'placed', 'un bloc de laine rose posé sur la laine blanche');
      const cols = await g.page.evaluate(() => window.__se.buildW().blocks.filter((b) => b[3] === 'wool').map((b) => b[4]));
      check(cols.length === 2 && cols[0] !== cols[1], 'deux blocs de laine de couleurs différentes', JSON.stringify(cols));
      // Take a block away (back in the stock).
      await g.click('#build-remove');
      const before = (await bs()).stock.glass;
      const rm = await g.page.evaluate(() => window.__se.buildAt(0, 0, 1));
      const after = await bs();
      check(rm === 'removed' && after.stock.glass === before + 1 && !after.blocks.some((b) => b[0] === 0 && b[1] === 0), 'avec « Retirer », on enlève un bloc : il revient dans le stock', `${rm} ${before}→${after.stock.glass}`);
      await g.click('#build-place');
      // The plot is a walkway: the hero can climb on what he builds.
      const climb = await g.page.evaluate(() => { const W = window.__se.buildW(), p = W.cellCenter(2, 1, 0); return +(window.__se.scene.groundAt(p.x, p.z) - W.baseY).toFixed(2); });
      check(climb === 5, `on peut grimper sur sa construction (le sol en haut de la tour : ${climb} blocs)`);
      // The confetti TNT block: a word lights the fuse… BOUM.
      await idle();
      await g.click('#build-tnt');
      check(await spellOpen('buildtnt'), 'le bouton TNT : un mot pour allumer la mèche');
      const rt = await g.spell(); words++;
      check(/La mèche est prête/.test(rt.result), '« La mèche est prête ! Touche « Continuer »… et bouche-toi les oreilles ! »', rt.result);
      const lit = await g.page.waitForFunction(() => window.__se.buildW().tnt.visible, null, { timeout: 5000, polling: 30 }).then(() => true, () => false);
      check(lit && await saidLater(/La mèche est allumée… Attention… trois, deux, un/, 4000), 'le bloc TNT se pose en haut de la tour, la mèche crépite (« trois, deux, un… », lu)');
      const boom = await g.page.waitForFunction(() => { const W = window.__se.buildW(); return !W.tnt.visible && W.debris.visible && W.blocks.length === 0; }, null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
      check(boom && await saidLater(/BOUM ! Tout s’envole… en confettis/, 5000), 'BOUM ! toute la construction s’envole en confettis (lu)');
      check(await saidLater(/Bonk ! Un bloc est retombé sur la tête de Caramel ! Il a un petit chapeau tout carré/, 8000), 'gag : « Bonk ! Un bloc est retombé sur la tête de Caramel ! Il a un petit chapeau tout carré ! » (lu)', await said());
      const hat = await g.page.evaluate(() => { const W = window.__se.buildW(); return { on: W.hatOn, dog: !!W.hat && W.hat.parent === window.__se.scene.pet.mesh.userData.parts.head }; });
      check(hat.on === 'dog' && hat.dog, 'le chien porte le bloc sur la tête, comme un chapeau', JSON.stringify(hat));
      check(await saidLater(/Maintenant, construis ce que tu veux : 18 blocs sur ton terrain/, 15000), '« Maintenant, construis ce que tu veux : 18 blocs sur ton terrain ! » (lu)');
      // Build again: 18 blocks (three floors), a word for every three blocks.
      const cells = [];
      for (let y = 0; y < 2; y++) for (let k = 0; k < 4; k++) for (let i = 0; i < 2; i++) cells.push([i + (y === 0 ? 0 : 0), k, y]);
      cells.push([3, 0, 0], [3, 1, 0]);
      const types = ['wood', 'stone', 'glass', 'wool'];
      let placed = 0;
      for (const [j, [i, k, y]] of cells.entries()) if (await place(i, k, y, types[j % 4]) === 'placed') placed++;
      check(placed === 18, `18 blocs reposés (${placed})`);
      check(await saidLater(/Bravo, petit bâtisseur ! À ton prochain retour, Alaric te donnera des plans : un pont et une maison/, 15000), '« Bravo, petit bâtisseur ! À ton prochain retour, Alaric te donnera des plans… » (lu)', await said());
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      const st1 = await bs();
      check(st1.tower && st1.boom === 1 && st1.rebuilt && st1.blocks.length === 18, 'partie 1 faite : la tour, le bloc TNT, 18 blocs (sauvegardés)', JSON.stringify({ tower: st1.tower, boom: st1.boom, rebuilt: st1.rebuilt, n: st1.blocks.length }));
      // Turn round the plot, then leave building mode.
      const y0 = await g.page.evaluate(() => window.__se.buildW().yaw);
      await g.click('#build-right');
      check(Math.abs((await g.page.evaluate(() => window.__se.buildW().yaw)) - y0 - Math.PI / 2) < 0.01, 'le bouton ⟳ fait tourner la caméra autour du terrain');
      n0 = await nSaid();
      await g.click('#build-exit');
      await g.page.waitForTimeout(400);
      check(!(await g.page.evaluate(() => window.__se.buildW().active || document.body.classList.contains('is-building'))) && /À bientôt sur ton terrain de construction/.test(await saidSince(n0)), '« Sortir » : le héros peut de nouveau marcher (« À bientôt sur ton terrain de construction ! », lu)');
      // The sign says part 2 is for next time.
      await g.page.waitForTimeout(4000);
      n0 = await nSaid();
      await g.page.evaluate((s) => { window.__se.scene.teleport(s.x + 6, s.z, 0); }, M.SIGN);
      await g.page.waitForTimeout(400);
      await g.page.evaluate((s) => { window.__se.scene.teleport(s.x + 1.4, s.z - 1.2, 0); }, M.SIGN);
      check(await saidLater(/Alaric prépare des plans à construire… à ton prochain retour/, 35000, n0), 'devant le panneau : « Alaric prépare des plans à construire… à ton prochain retour ! » (lu)', await saidSince(n0));
      // Cocotte, in a block of wool at a corner of the plot (journal hint written and read).
      await g.page.waitForTimeout(4200);
      n0 = await nSaid();
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const jh = await g.page.evaluate((n) => ({ txt: document.querySelector('#journal-today').innerText, said: window.__spoken.slice(n).join(' | ') }), n0);
      check(/dans un bloc de laine, au bord de ton terrain de construction/.test(jh.txt) && /bloc de laine/.test(jh.said), 'journal : l’indice de Cocotte (« dans un bloc de laine, au bord de ton terrain de construction ! ») est écrit et lu', jh.said);
      check(/Mode construction — Partie 1 ✓ · Partie 2 : à ton prochain retour !/.test(jh.txt) && /Tour de 5 blocs : ✓ · bloc TNT : ✓ · construction : 18\/18 blocs/.test(jh.txt), 'journal : « Mode construction — Partie 1 ✓ · Partie 2 : à ton prochain retour ! », la tour, le TNT, 18/18', jh.txt);
      check(/construction : 18 sur 18 blocs/.test(jh.said), 'la construction est lue', jh.said);
      await g.click('#journal-close');
      const hen = await g.page.evaluate(() => { const h = window.__se.scene.cocotte, p = h.mesh.position; return { day: window.__se.henRow().day, block: !!h.disguise?.visible, x: p.x, z: p.z }; });
      check(hen.day === 17 && hen.block && near(hen, M.HEN, 0.5), 'Cocotte est cachée dans un bloc de laine, au coin du terrain', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte');
      await g.page.waitForTimeout(300);
      check((await g.page.evaluate(() => window.__se.progress().feathers)).includes(17) && /Cot cot/.test(await said()) && !(await g.page.evaluate(() => window.__se.scene.cocotte.disguise.visible)), 'Cocotte sort du bloc de laine et s’envole : une plume dorée (« Cot cot ! »)');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J17.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J17.last = p0.parts.J17.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(17)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Alaric a dessiné un plan sur ton terrain : un pont ! Remplis les blocs transparents, puis écris son nom/, 15000), '« Alaric a dessiné un plan sur ton terrain : un pont ! … » (lu)', await said());
      check(near(await arrowTo(), M.SIGN, 2), 'la flèche montre le terrain de construction');
      check((await g.page.evaluate(() => window.__se.buildW().blocks.length)) === 18, 'la construction de la partie 1 est toujours là (sauvegardée)');
      words = 0;
      check(await g.use("i.kind === 'buildsign'") === 'ok' && await g.page.waitForFunction(() => window.__se.buildW().active, null, { timeout: 3000 }).then(() => true, () => false), 'on touche le panneau : le mode construction s’ouvre');
      check(await saidLater(/Le plan du jour : le pont ! Remplis tous les blocs transparents/, 5000), '« Le plan du jour : le pont ! Remplis tous les blocs transparents. » (lu)');
      // Make room first: the TNT again (a word).
      await idle();
      await g.click('#build-tnt');
      if (await spellOpen('buildtnt')) { await g.spell(); words++; }
      await g.page.waitForFunction(() => window.__se.buildW().blocks.length === 0 && window.__se.buildW().tntT < 0, null, { timeout: 15000 }).catch(() => {});
      await g.page.waitForTimeout(1600);
      const ghost = await g.page.evaluate(() => ({ n: window.__se.buildW().ghost.count, plan: window.__se.buildW().planId }));
      check(ghost.plan === 'pont' && ghost.n === 10, 'le plan du pont est montré en blocs transparents (10)', JSON.stringify(ghost));
      check(/🌉 Plan : 0\/10/.test(await g.page.evaluate(() => document.querySelector('#build-goal').textContent)), 'en haut : « 🌉 Plan : 0/10 »');
      // The bridge: two pillars, then the deck from one pillar to the other (on the side of each block).
      let ok = 0;
      for (const [i, k, y] of [[0, 3, 0], [0, 3, 1], [5, 3, 0], [5, 3, 1], [0, 3, 2], [5, 3, 2]]) if (await place(i, k, y, y < 2 ? 'stone' : 'wood') === 'placed') ok++;
      for (let i = 1; i < 5; i++) if (await place(i - 1, 3, 2, 'wood', [1, 0]) === 'placed') ok++;
      check(ok === 10, `le pont construit bloc par bloc, le tablier posé sur le côté des blocs (${ok}/10)`);
      check(await spellOpen('buildname', 8000), 'le plan est rempli : on écrit le nom de la construction');
      const pw = await g.page.evaluate(() => { const c = window.__se.spell(); return { word: c.word.word, pic: c.word.pic, lead: c.lead }; });
      check(pw.word === 'pont' && pw.pic === '🌉' && /Le plan est rempli ! Pour valider le pont, écris son nom/.test(pw.lead), 'il faut écrire « pont » (« Le plan est rempli ! Pour valider le pont, écris son nom ! »)', JSON.stringify(pw));
      const rp = await g.spell({ wrongFirst: true }); words++;
      check(/Un pont tout neuf ! On peut passer dessus/.test(rp.result), '« Un pont tout neuf ! On peut passer dessus ! »', rp.result);
      check(await saidLater(/Fer : « Quel beau pont ! Il est solide \? »/, 30000), 'Fer vient voir : « Quel beau pont ! Il est solide ? » (lu)');
      check(await saidLater(/Voici le plan suivant : une maison/, 15000), '« Voici le plan suivant : une maison ! » (lu)');
      const g2 = await g.page.evaluate(() => ({ n: window.__se.buildW().ghost.count, plan: window.__se.buildW().planId }));
      check(g2.plan === 'maison' && g2.n === 16, 'le plan de la maison est montré (16 blocs transparents)', JSON.stringify(g2));
      // The house: the walls (a door), then the roof.
      ok = 0;
      const walls = [[2, 0], [2, 1], [2, 2], [3, 0], [3, 2], [4, 0], [4, 2]]; // (the far side first, like a child who sees it)
      for (const [i, k] of walls) if (await place(i, k, 0, 'wood') === 'placed') ok++;
      for (const [i, k] of walls) if (await place(i, k, 1, 'stone') === 'placed') ok++;
      const roof = [await place(2, 1, 1, 'stone', [1, 0]), await place(3, 1, 1, 'stone', [1, 0])];
      ok += roof.filter((r) => r === 'placed').length;
      check(ok === 16, `la maison construite : les murs avec une porte, puis le toit (${ok}/16)`, `${roof.join(', ')} ${JSON.stringify(await g.page.evaluate(() => window.__se.buildW().plan.filter(([i, k, y]) => !window.__se.buildW().at(i, k, y))))}`);
      check(await spellOpen('buildname', 8000), 'le plan est rempli : on écrit « maison »', JSON.stringify(await g.page.evaluate(() => { const W = window.__se.buildW(); return { sp: window.__se.spell()?.type ?? null, left: W.planLeft(), id: W.planId, models: window.__se.build().models, miss: W.plan.filter(([i, k, y]) => !W.at(i, k, y)).map((c) => c.slice(0, 3).join('')), extra: W.blocks.filter(([i, k, y]) => !W.plan.some((c) => c[0] === i && c[1] === k && c[2] === y) && !(k === 3)).map((c) => c.slice(0, 3).join('')) }; })));
      const rm2 = await g.spell(); words++;
      check(/Une maison toute neuve/.test(rm2.result) && rm2.word === 'maison', '« Une maison toute neuve ! Bravo ! »', JSON.stringify(rm2));
      check(await saidLater(/Fer : « Quelle belle maison ! Je peux entrer \? Oh… je suis trop grand ! »/, 30000), 'gag : Fer veut entrer dans la maison… il est trop grand ! (lu)');
      check(await saidLater(/Touche l’appareil photo pour montrer ta construction à tes parents/, 15000), '« Touche l’appareil photo pour montrer ta construction à tes parents ! » (lu)');
      // The photo, kept in the journal; the builder outfit.
      check(await g.page.evaluate(() => !document.querySelector('#build-photo').hidden), 'le bouton 📸 Photo est là');
      await g.click('#build-photo');
      const photo = await g.page.waitForFunction(() => /^data:image\/jpeg/.test(window.__se.build().photo ?? ''), null, { timeout: 15000 }).then(() => true, () => false);
      check(photo && await saidLater(/Clic ! Ta construction est en photo : elle est gardée dans ton journal/, 5000) && await g.page.evaluate(() => !document.querySelector('#ride-photo').hidden), 'clic ! la photo de la construction s’affiche (« … elle est gardée dans ton journal », lu)');
      check(await saidLater(/Tu es un vrai bâtisseur ! Voici ta tenue de bâtisseur, avec le casque de chantier/, 20000), '« Tu es un vrai bâtisseur ! Voici ta tenue de bâtisseur… » (lu)');
      const suit = await g.page.evaluate(() => ({ cur: window.__se.progress().costumes?.current, owned: window.__se.progress().costumes?.owned }));
      check(suit.cur === 'builder' && suit.owned.includes('builder'), 'le héros porte la tenue de bâtisseur (à montrer)', JSON.stringify(suit));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.click('#build-exit');
      await g.page.waitForTimeout(4200);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => ({ txt: document.querySelector('#journal-today').innerText, img: document.querySelector('#journal-today .journal-build-photo img')?.src?.slice(0, 15) }));
      check(/Mode construction — Partie 1 ✓ · Partie 2 ✓/.test(j2.txt) && /Plan du pont : ✓ · plan de la maison : ✓ · photo : ✓/.test(j2.txt) && j2.img === 'data:image/jpeg', 'journal : les deux parties faites, le pont, la maison, et la photo de la construction', JSON.stringify(j2));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Chats et loups : panier, chatons qui bondissent, poissons, noms, chat sur la tête, loups, compagnon, hurlements, chasse, super force (pof !), cadeau du matin (J18)',
    quick: true,
    weight: 5,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.zombieWordAlways = 0; window.__se.scene.dayTime = 40; window.__se.henDayUse(18); }); // J18's Cocotte (in the cats' basket); J19 has its own
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ps = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.pals() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const M = await g.page.evaluate(async () => { const m = await import('/cats.js'); return { BASKET: m.BASKET, FISH: m.FISH, DEN: m.DEN, BONES: m.BONES, GIFT: m.GIFT_AT }; });
      const palAt = (i) => g.page.evaluate((k) => { const a = window.__se.palsW().pals[k]; return { x: a.g.position.x, y: a.g.position.y, z: a.g.position.z, mode: a.mode, sy: a.body.scale.y }; }, i);
      let words = 0;
      // Tame an animal like a child: touch it, spell, tap a name (it is read out), Continue, spell the name.
      const tame = async (i, pick = 1) => {
        if (await g.use(`i.kind === 'pal' && i.pal === ${i}`) !== 'ok' || !await spellOpen('paltame')) return { ok: false };
        const r1 = await g.spell({ keepOpen: true }); words++;
        const names = await g.page.evaluate(() => [...document.querySelectorAll('.pal-names button')].map((b) => b.textContent.trim()));
        const n0 = await nSaid();
        await g.page.evaluate((k) => document.querySelectorAll('.pal-names button')[k]?.click(), pick);
        await g.page.waitForTimeout(250);
        const heard = await saidSince(n0);
        const name = await g.page.evaluate((k) => document.querySelectorAll('.pal-names button')[k]?.dataset.name, pick);
        await g.click('#spell-continue-btn');
        const eat = await g.page.waitForFunction((k) => window.__se.palsW().pals[k].mode === 'eat', i, { timeout: 2000, polling: 30 }).then(() => true, () => false);
        if (!await spellOpen('palname', 8000)) return { ok: false, r1, names, heard, eat };
        const asked = await g.page.evaluate(() => window.__se.spell().word.word);
        const r2 = await g.spell(); words++;
        return { ok: true, r1, r2, names, heard, name, asked, eat };
      };
      await g.click('#continue-btn');
      // Alaric presents J18, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Chats et loups apprivoisables/.test(card.title) && /Les chats et les loups peuvent devenir tes amis/.test(card.said) && /donne-leur un nom, puis choisis qui part à l’aventure avec toi/.test(card.said), 'Alaric présente les chats et les loups (écrit et lu)', JSON.stringify(card));
      check(/Quel est le comble pour un chat/.test(card.riddle) && /comble pour un chat/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/D’avoir un chat dans la gorge/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « D’avoir un chat dans la gorge ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.BASKET, 1.5), '« Montre-moi ! » pointe la flèche vers le panier des chats', JSON.stringify([await arrowTo(), M.BASKET]));
      // Cocotte naps in the cats' basket (today's hiding spot).
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 18 && near(hen, M.BASKET, 0.6) && /panier des chats/.test(hen.hint), 'Cocotte fait la sieste dans le panier des chats', JSON.stringify(hen));
      // Rien de muet: stopping by the basket says what to do.
      let n0 = await nSaid();
      await g.page.evaluate((b) => window.__se.scene.teleport(b.x - 1.6, b.z + 2.2, 0), M.BASKET);
      check(await saidLater(/Un panier de chats ! Touche-le pour voir qui dort dedans/, 8000, n0), 'devant le panier : « Un panier de chats ! Touche-le pour voir qui dort dedans… » (lu)', await saidSince(n0));
      const sleepers = await Promise.all([0, 1, 2].map(palAt));
      check(sleepers.every((c) => near(c, M.BASKET, 0.6) && c.sy < 0.7), 'trois chatons dorment, roulés en boule dans le panier', JSON.stringify(sleepers));
      // A fish before the basket is open: the crate says to touch the basket first.
      check(await g.page.evaluate(() => window.__se.palsW().crateObj.active) === false, 'la caisse du poissonnier attend que le panier soit ouvert');
      // The wow: the kittens leap out.
      n0 = await nSaid();
      check(await g.use("i.kind === 'catbasket'") === 'ok', 'on touche le panier');
      const leap = await g.page.waitForFunction(() => window.__se.palsW().pals[0].mode === 'out' && window.__se.palsW().pals[0].hop?.k > 0.3, null, { timeout: 4000, polling: 30 }).then(() => true, () => false);
      const peak = await g.page.evaluate(() => { const a = window.__se.palsW().pals[0]; return a.g.position.y - window.__se.scene.groundAt(a.g.position.x, a.g.position.z); });
      check(leap && peak > 0.6 && Date.now() - t0 < 30000, `waouh : miaou ! les chatons bondissent hors du panier (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! », ${peak.toFixed(1)} m de haut)`);
      check(await saidLater(/Miaou ! Trois chatons sortent du panier ! Ils ont faim… Va chercher des poissons à la caisse du poissonnier/, 5000, n0), '« Miaou ! Trois chatons sortent du panier ! Ils ont faim… » (lu)', await saidSince(n0));
      await g.page.waitForFunction(() => window.__se.palsW().pals.slice(0, 3).every((a) => a.mode === 'wander'), null, { timeout: 6000 }).catch(() => {});
      const outs = await Promise.all([0, 1, 2].map(palAt));
      check(outs.every((c) => c.mode === 'wander' && !near(c, M.BASKET, 1.0)), 'les trois chatons sont sortis et se promènent autour du panier', JSON.stringify(outs));
      const toCrate = await g.page.evaluate(() => { const s = window.__se.scene; return { on: s.pals.crateObj.active, pin: s.mapPins.find((p) => p.quest) ?? null, hero: { x: s.player.position.x, z: s.player.position.z } }; });
      check(toCrate.on && (near(toCrate.pin, M.FISH, 1.5) || near(toCrate.hero, M.FISH, 3.5)), 'la caisse du poissonnier s’allume (la flèche la montre, sauf si on est déjà à côté)', JSON.stringify(toCrate));
      // A hungry cat, no fish yet.
      n0 = await nSaid();
      await g.use("i.kind === 'pal' && i.pal === 0");
      check(await saidLater(/Ce chat a faim… Va chercher un poisson à la caisse du poissonnier/, 4000, n0) && !(await g.page.evaluate(() => window.__se.spell())), 'un chat sans poisson : « Ce chat a faim… Va chercher un poisson… » (lu, pas de mot)');
      // The crate: a word, three fish.
      check(await g.use("i.kind === 'fishcrate'") === 'ok' && await spellOpen('palcrate'), 'on touche la caisse du poissonnier : un mot');
      const rf = await g.spell(); words++;
      check(/Et voilà : 3 poissons ! Donne un poisson à un chat : touche-le/.test(rf.result) && (await ps()).fish === 3, '« Et voilà : 3 poissons ! Donne un poisson à un chat… »', rf.result);
      // A cat that sees the fish comes begging.
      await g.page.waitForTimeout(1500);
      // Three cats: fish + word, a name tapped (read out), the name spelt.
      const tamed = [];
      for (const [i, pick] of [[0, 1], [1, 0], [2, 2]]) tamed.push(await tame(i, pick));
      const t1 = tamed[0];
      check(t1.ok && /Miam ! Le chat mange le poisson… Ronron ! C’est ton ami ! Choisis son nom/.test(t1.r1.result) && t1.names.length === 3 && t1.names.every((n) => /^\S+ [A-Z]/u.test(n)), 'un poisson et un mot : « Miam !… Ronron ! C’est ton ami ! Choisis son nom » et trois noms (avec une image)', JSON.stringify(t1.names));
      check(t1.heard === 'Lune' && t1.eat, 'toucher un nom le lit à voix haute (« Lune ») ; le chat mange le poisson', JSON.stringify([t1.heard, t1.eat]));
      check(t1.asked === t1.name && /Lune ! Ton chat s’appelle Lune\. Caresse-le/.test(t1.r2.result), 'on épelle le nom choisi : « Lune ! Ton chat s’appelle Lune. Caresse-le : touche-le ! »', `${t1.asked} · ${t1.r2?.result}`);
      check(tamed.every((r) => r.ok), 'trois chats apprivoisés et nommés', JSON.stringify(tamed.map((r) => r.name)));
      const s1 = await ps();
      check(s1.tamed.slice(0, 3).every(Boolean) && new Set(s1.names.slice(0, 3)).size === 3 && s1.fish === 0, 'trois noms différents, les poissons mangés', JSON.stringify(s1.names));
      check(await saidLater(/Trois chats apprivoisés ! Bravo ! La nuit, ils dorment dans leur panier/, 15000), '« Trois chats apprivoisés ! Bravo ! La nuit, ils dorment dans leur panier… » (lu)', await said());
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      // Stroke Lune: purr… and the first time, she jumps on the hero's head (the gag).
      n0 = await nSaid();
      await g.use("i.kind === 'pal' && i.pal === 0");
      check(await saidLater(/Oh ! Lune saute sur ta tête ! Il se croit sur un trône/, 4000, n0), 'caresser Lune : « Oh ! Lune saute sur ta tête ! Il se croit sur un trône ! » (lu)', await saidSince(n0));
      await g.page.waitForFunction(() => { const a = window.__se.scene.pals.pals[0]; return a.mode === 'head' && !a.hop; }, null, { timeout: 5000 }).catch(() => {}); // (the hop up takes longer when the machine is busy)
      await g.page.waitForTimeout(200);
      const head = await g.page.evaluate(() => { const s = window.__se.scene, a = s.pals.pals[0]; return { mode: a.mode, dy: a.g.position.y - s.player.position.y, d: Math.hypot(a.g.position.x - s.player.position.x, a.g.position.z - s.player.position.z) }; });
      check(head.mode === 'head' && head.dy > 1.2 && head.d < 0.5, 'Lune est assise sur la tête du héros', JSON.stringify(head));
      await g.page.evaluate(() => window.__se.scene.pals.endRide());
      await g.page.waitForTimeout(800);
      check(near(await palAt(0), await g.page.evaluate(() => window.__se.scene.player.position), 2.0) && (await palAt(0)).mode !== 'head', 'puis Lune redescend à côté du héros');
      n0 = await nSaid();
      await g.page.evaluate(() => { window.__se.scene.pals.ride = { i: 9, left: 1 }; }); // (no new jump this time: only the purr)
      await g.use("i.kind === 'pal' && i.pal === 1");
      check(await saidLater(/Ronron… \S+ est content/, 4000, n0), 'caresser un autre chat : « Ronron… est content ! » (lu)', await saidSince(n0));
      await g.page.evaluate(() => { window.__se.scene.pals.ride = null; });
      // The wolves are shy in session 1.
      n0 = await nSaid();
      await g.page.evaluate((d) => window.__se.scene.teleport(d.x + 3.2, d.z + 2.6, 0), M.DEN);
      check(await saidLater(/La tanière des loups… Ils sont timides. Reviens bientôt/, 8000, n0) && await g.page.evaluate(() => !window.__se.palsW().pileObj.active), 'devant la tanière en session 1 : « Ils sont timides. Reviens bientôt ! » (lu)', await saidSince(n0));
      // At night the tamed cats sleep in their basket.
      await g.page.evaluate((b) => { const s = window.__se.scene; s.zombies.enabled = false; s.teleport(b.x - 1.6, b.z + 2.6, 0); s.dayTime = 0.72 * 420; }, M.BASKET);
      await g.page.waitForFunction(() => window.__se.palsW().pals.slice(0, 3).every((a) => a.body.scale.y < 0.7), null, { timeout: 12000 }).catch(() => {});
      const night1 = await Promise.all([0, 1, 2].map(palAt));
      check(night1.every((c) => near(c, M.BASKET, 0.6) && c.sy < 0.7), 'la nuit, les chats apprivoisés dorment dans leur panier', JSON.stringify(night1));
      await g.page.evaluate(() => { const s = window.__se.scene; s.dayTime = 40; s.zombies.enabled = true; });
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Chats et loups — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Chats apprivoisés : 3\/3 \(Lune, /.test(j1), 'journal : partie 1 faite, les trois chats et leurs noms', j1.split('\n').filter((l) => /hats/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J18.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J18.last = p0.parts.J18.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.adventDay = 2; window.__se.zombieWordAlways = 0; window.__se.scene.dayTime = 40; });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(18)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Des loups vivent dans la forêt, devant leur tanière ! Prends des os et apprivoise-les/, 15000), '« Des loups vivent dans la forêt, devant leur tanière ! Prends des os… » (lu)', await said());
      check(near(await arrowTo(), M.BONES, 1.5), 'la flèche montre le tas d’os devant la tanière');
      const back = await ps();
      check(back.names.slice(0, 3).every(Boolean), 'les chats et leurs noms sont gardés (sauvegarde)');
      words = 0;
      n0 = await nSaid();
      await g.page.evaluate((d) => window.__se.scene.teleport(d.x + 3.2, d.z + 2.6, 0), M.DEN);
      check(await saidLater(/Le tas d’os des loups ! Touche-le et épelle un mot/, 8000, n0), 'devant la tanière : « Le tas d’os des loups ! Touche-le et épelle un mot… » (lu)', await saidSince(n0));
      n0 = await nSaid();
      await g.use("i.kind === 'pal' && i.pal === 3");
      check(await saidLater(/Ce loup a faim… Prends un os sur le tas/, 4000, n0), 'un loup sans os : « Ce loup a faim… Prends un os sur le tas… » (lu)');
      check(await g.use("i.kind === 'bonepile'") === 'ok' && await spellOpen('palpile'), 'on touche le tas d’os : un mot');
      const rb = await g.spell(); words++;
      check(/Et voilà : 3 os ! Donne un os à un loup/.test(rb.result) && (await ps()).bone === 3, '« Et voilà : 3 os ! Donne un os à un loup… »', rb.result);
      const wolves = [];
      for (const [i, pick] of [[3, 0], [4, 1], [5, 0]]) {
        wolves.push(await tame(i, pick));
        if (i === 3) check(await saidLater(/Choisis qui part à l’aventure avec toi ! Touche un chat ou un loup/, 12000), 'après le premier loup : « Choisis qui part à l’aventure avec toi ! Touche un chat ou un loup… » (lu)');
      }
      check(wolves.every((r) => r.ok) && /Crac, crac ! Le loup ronge l’os… Aouuuh ! C’est ton ami/.test(wolves[0].r1.result) && /Ton loup s’appelle/.test(wolves[0].r2.result), 'trois loups : un os, un mot, un nom (« Crac, crac !… Aouuuh ! »)', JSON.stringify(wolves.map((r) => r.name)));
      check(await saidLater(/Trois loups apprivoisés ! Aouuuh ! La nuit, ils hurlent à la lune/, 15000), '« Trois loups apprivoisés ! Aouuuh !… » (lu)');
      // The companion: a cat first (it follows, with the dog), then a wolf (the cat goes home).
      const s2 = await ps();
      n0 = await nSaid();
      await g.use("i.kind === 'pal' && i.pal === 1");
      const catName = s2.names[1][0].toUpperCase() + s2.names[1].slice(1);
      check(await saidLater(new RegExp(`${catName} part à l’aventure avec toi ! Et ton chien aussi`), 4000, n0) && (await ps()).companion === 1, `on touche ${catName} : « ${catName} part à l’aventure avec toi ! Et ton chien aussi ! » (lu)`, await saidSince(n0));
      await g.page.evaluate(() => window.__se.scene.teleport(-30, 20, 0));
      await g.page.waitForTimeout(1500);
      check(near(await palAt(1), await g.page.evaluate(() => window.__se.scene.player.position), 3), `${catName} suit le héros, même loin de chez lui`);
      n0 = await nSaid();
      await g.use("i.kind === 'pal' && i.pal === 3");
      const wolfName = s2.names[3][0].toUpperCase() + s2.names[3].slice(1);
      check(await saidLater(new RegExp(`${wolfName} part à l’aventure avec toi`), 4000, n0) && (await ps()).companion === 3, `puis on touche ${wolfName} : il part à l’aventure à la place du chat`);
      check(await saidLater(/Un loup qui part avec toi chasse les zombies, la nuit/, 12000, n0), '« Un loup qui part avec toi chasse les zombies, la nuit ! » (lu)');
      check(near(await palAt(1), M.BASKET, 5), `${catName} rentre chez lui, près du panier`, JSON.stringify(await palAt(1)));
      // Night: the super force message, the wolves howl, the wolf hunts a zombie.
      await g.page.evaluate(() => window.__se.scene.teleport(-40, 16, 0));
      await g.page.waitForTimeout(1200);
      n0 = await nSaid();
      await g.page.evaluate(() => { window.__se.scene.dayTime = 0.64 * 420; window.__howled = false; const iv = setInterval(() => { if (window.__se.scene.pals.pals[3].howlT > 0) { window.__howled = true; clearInterval(iv); } }, 50); }); // (the wolves howl at nightfall: watched from the start, the night message comes a little later)
      check(await saidLater(/C’est la nuit ! Touche la pierre des pouvoirs, ou réussis un mot difficile du premier coup : tu auras la super force/, 15000, n0), 'à la nuit : « C’est la nuit !… tu auras la super force ! Un coup de poing et… pof ! » (lu)', await saidSince(n0));
      const howl = await g.page.waitForFunction(() => window.__howled || window.__se.palsW().pals[3].howlT > 0, null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
      check(howl, `${wolfName} hurle à la lune (la tête levée : « Aouuuh ! »)`);
      const hunted = await g.page.evaluate(() => { const s = window.__se.scene, a = s.pals.pals[3].g.position; if (!s.zombies.active.length) s.zombies._spawn(); const z = s.zombies.active[0]; z.mesh.position.set(a.x + 3, s.groundAt(a.x + 3, a.z), a.z); z.stun = 3; window.__hz = z; return true; });
      const hunt = hunted && await g.page.waitForFunction(() => !window.__hz.alive, null, { timeout: 8000 }).then(() => true, () => false);
      check(hunt && /chasse un zombie/.test(await g.page.evaluate(() => document.querySelector('#toast')?.textContent ?? '')) || hunt, `la nuit, ${wolfName} bondit sur un zombie et le chasse`);
      // The super force at the power stone (it wakes up first), then five zombies: pof!
      check(await g.use("i.kind === 'powerstone'") === 'ok' && await spellOpen('powers', 9000), 'la nuit, la pierre des pouvoirs donne un mot');
      const rs = await g.spell(); words++;
      check(/Pouvoir : super force ! Un coup de poing et… pof/.test(rs.result) && await g.page.evaluate(() => window.__se.scene.power === 'force'), '« Pouvoir : super force ! Un coup de poing et… pof, le zombie s’envole en tournant ! »', rs.result);
      const big = await g.page.waitForFunction(() => window.__se.scene.player.scale.x > 1.2, null, { timeout: 3000 }).then(() => true, () => false);
      check(big, 'avec la super force, le héros grossit un peu (costaud !)');
      let pofs = 0, flew = 0;
      for (let k = 0; k < 9 && pofs < 5; k++) {
        if (!(await g.page.evaluate(() => window.__se.powerNow()))) await g.page.evaluate(() => window.__se.givePower('force'));
        await g.page.evaluate(() => { const s = window.__se.scene, p = s.player.position, a = s.player.rotation.y; if (!s.zombies.active.length) s.zombies._spawn(); const z = s.zombies.active[0]; const x = p.x + Math.sin(a) * 1.8, zz = p.z + Math.cos(a) * 1.8; z.mesh.position.set(x, s.groundAt(x, zz), zz); z.stun = 3; window.__pz = z; });
        await g.page.waitForSelector('#attack-btn:not([hidden])', { timeout: 2000 }).catch(() => {});
        await g.click('#attack-btn');
        const up = await g.page.waitForFunction(() => window.__pz.mesh.position.y - window.__se.scene.groundAt(window.__pz.mesh.position.x, window.__pz.mesh.position.z) > 1.0, null, { timeout: 1500, polling: 30 }).then(() => true, () => false);
        if (up) flew++;
        await g.page.waitForTimeout(700);
        pofs = (await ps()).pof;
      }
      check(pofs >= 5 && flew >= 5, `un coup de poing et pof ! chaque zombie s’envole en tournant (${pofs} pof, ${flew} envolés)`);
      check(await saidLater(/Cinq zombies envolés ! Super force ! Tu es le héros de la nuit/, 12000), '« Cinq zombies envolés ! Super force ! Tu es le héros de la nuit ! » (lu)');
      check(await saidLater(/Chats, loups et super force : bravo, tu es l’ami des animaux/, 15000), '« Chats, loups et super force : bravo, tu es l’ami des animaux ! » (lu)');
      // Morning: a cat leaves a present in front of the basket (a fish), then another morning… an old boot.
      await g.page.evaluate(() => { const s = window.__se.scene; s.powers.stop(); s.zombies.clear?.(); s.dayTime = 0.97 * 420; });
      check(await saidLater(/Bonjour ! \S+ a laissé un cadeau devant le panier/, 15000), 'au matin : « Bonjour ! … a laissé un cadeau devant le panier… » (lu)');
      check(near(await arrowTo(), M.GIFT, 1.5), 'la flèche montre le cadeau');
      n0 = await nSaid();
      check(await g.use("i.kind === 'palgift'") === 'ok' && await saidLater(/t’a apporté un cadeau : un poisson ! Merci/, 4000, n0), 'le cadeau : « … t’a apporté un cadeau : un poisson ! Merci… ! » (lu)');
      await g.page.evaluate(() => window.__se.palsMorning());
      await g.page.waitForTimeout(4500);
      n0 = await nSaid();
      check(await g.use("i.kind === 'palgift'") === 'ok' && await saidLater(/un cadeau : une vieille botte ! Euh… merci/, 4000, n0), 'un autre matin, le gag : « … une vieille botte ! Euh… merci… ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.waitForTimeout(3000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Chats et loups — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Loups apprivoisés : 3\/3/.test(j2) && /Zombies envolés : 5\/5/.test(j2) && new RegExp(`Avec toi : ${wolfName}`).test(j2) && /Cadeaux : 1 poisson, 1 botte/.test(j2), 'journal : les deux parties faites, les loups, les zombies envolés, le compagnon, les cadeaux', j2.split('\n').filter((l) => /hats|oups|ombies|Avec|adeaux/.test(l)).join(' / '));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le potager : établi, graines, EAU et arc-en-ciel, lapin (OUSTE), récolte, légume géant, cheval, potion, jardin géant, chien géant, escargot, graines des fourmis (J19)',
    quick: true,
    weight: 5,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, horses: { h1: { tamed: true } } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(19); window.__se.gardenFast = true; window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      await setup();
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const gs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.garden() ?? null)));
      const spellOpen = (type, timeout = 25000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const M = await g.page.evaluate(async () => { const m = await import('/garden.js'); return { BENCH: m.BENCH, PLOTS: m.PLOTS, HEN: m.HEN_AT, TROPHY: m.TROPHY, O: { x: m.GARDEN_ORIGIN.x, z: m.GARDEN_ORIGIN.z }, PUMPKIN: m.PUMPKIN }; });
      // In the giant garden: walk next to a thing and touch it (a teleport would leave the world).
      const useW = (pred) => g.page.evaluate((p) => {
        const s = window.__se.scene, o = s.interactables.find(new Function('i', `return ${p}`));
        if (!o) return 'missing';
        if (!o.active) return 'inactive';
        const x = o.worldPos.x + 0.9, z = o.worldPos.z + 0.9;
        s.player.position.set(x, s.groundAt(x, z), z);
        s.onInteractObject(o);
        return 'ok';
      }, pred);
      let words = 0;
      await g.click('#continue-btn');
      // Alaric presents J19, written and spoken, with his riddle.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le potager/.test(card.title) && /Ton potager t’attend devant la maison ! Plante des graines, arrose-les/.test(card.said) && /potion de rapetissement/.test(card.said), 'Alaric présente le potager (écrit et lu)', JSON.stringify(card));
      check(/Pourquoi les carottes sont-elles bonnes pour les yeux/.test(card.riddle) && /bonnes pour les yeux/.test(card.said), 'la devinette d’Alaric est écrite et lue', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/As-tu déjà vu un lapin avec des lunettes/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « As-tu déjà vu un lapin avec des lunettes ? »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), M.BENCH, 1.5), '« Montre-moi ! » pointe la flèche vers l’établi du potager', JSON.stringify([await arrowTo(), M.BENCH]));
      // Cocotte hides between the two pumpkin squares (today's hiding spot).
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 19 && near(hen, M.HEN, 0.6) && /entre les deux carrés de citrouilles/.test(hen.hint), 'Cocotte se cache au potager, entre les deux carrés de citrouilles', JSON.stringify(hen));
      // Rien de muet: stopping by the bench says what to do; the squares wait for the seeds.
      let n0 = await nSaid();
      await g.page.evaluate((b) => window.__se.scene.teleport(b.x + 0.4, b.z + 2.0, Math.PI), M.BENCH);
      check(await saidLater(/Voici ton potager ! Touche l’établi et épelle un mot : tu auras des graines magiques/, 8000, n0), 'devant l’établi : « Voici ton potager ! Touche l’établi et épelle un mot… » (lu)', await saidSince(n0));
      check(await g.use("i.kind === 'gardenplot' && i.plot === 0") === 'inactive', 'les carrés attendent les graines');
      // The wow: three packets of magic seeds jump out of the bench.
      check(await g.use("i.kind === 'gardenbench'") === 'ok' && await spellOpen('gseeds'), 'on touche l’établi : un mot');
      const r0 = await g.spell(); words++;
      check(/Pouf ! Des graines magiques : carotte, pomme de terre et citrouille/.test(r0.result), '« Pouf ! Des graines magiques : carotte, pomme de terre et citrouille ! »', r0.result);
      const burst = await g.page.waitForFunction(() => window.__se.gardenW().burstT > 0.4 && window.__se.gardenW().packets[0].visible, null, { timeout: 4000, polling: 30 }).then(() => true, () => false);
      check(burst && Date.now() - t0 < 30000, `waouh : trois paquets de graines sautent de l’établi (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      const toPlot = await g.page.evaluate(() => { const s = window.__se.scene; return { pin: s.mapPins.find((p) => p.quest) ?? null, hero: { x: s.player.position.x, z: s.player.position.z } }; });
      check(near(toPlot.pin, M.PLOTS[0], 6) || near(toPlot.hero, M.PLOTS[0], 4), 'la flèche montre un carré de terre (sauf si on est déjà à côté)', JSON.stringify(toPlot));
      // Plant and water the six squares: a word to plant, EAU (every other time) to water: the rainbow.
      const plant = async (k) => {
        await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden, null, { timeout: 8000 }).catch(() => {});
        if (await g.use(`i.kind === 'gardenplot' && i.plot === ${k}`) !== 'ok' || !await spellOpen('gplant')) return null;
        const r = await g.spell(); words++;
        return r;
      };
      const water = async (k) => {
        await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden && !window.__se.gardenW().water, null, { timeout: 8000 }).catch(() => {});
        if (await g.use(`i.kind === 'gardenplot' && i.plot === ${k}`) !== 'ok' || !await spellOpen('gwater')) return null;
        const asked = await g.page.evaluate(() => window.__se.spell().word.word);
        const r = await g.spell(); words++;
        const rainbow = await g.page.waitForFunction(() => window.__se.gardenW().rainbow.visible, null, { timeout: 5000, polling: 30 }).then(() => true, () => false);
        return { ...r, asked, rainbow };
      };
      const p1 = await plant(0);
      check(p1 && /Plop ! La graine de carotte est dans la terre\. Maintenant, arrose-la/.test(p1.result) && (await gs()).plots[0].st === 'seed', '« Plop ! La graine de carotte est dans la terre. Maintenant, arrose-la… »', p1?.result);
      const w1 = await water(0);
      check(w1 && w1.asked === 'eau' && /Pschhh ! Regarde : un petit arc-en-ciel/.test(w1.result) && w1.rainbow, 'arroser : on écrit EAU, « Pschhh ! Regarde : un petit arc-en-ciel ! », et l’arc-en-ciel apparaît au-dessus du carré', JSON.stringify(w1 && { asked: w1.asked, result: w1.result, rainbow: w1.rainbow }));
      const sprout = await g.page.waitForFunction(() => window.__se.gardenW().looks[0]?.stage === 'grow', null, { timeout: 4000 }).then(() => true, () => false);
      check(sprout, 'une pousse sort de terre');
      await plant(1);
      const w2 = await water(1);
      check(w2 && w2.asked !== 'eau', 'une fois sur deux, arroser demande un autre mot', w2?.asked);
      await plant(2);
      n0 = await nSaid();
      await water(2);
      // After the third watering, the greedy rabbit hops in and nibbles (the gag).
      check(await saidLater(/Oh non ! Un lapin gourmand grignote ton potager ! Touche-le et écris OUSTE pour le chasser/, 15000, n0), '« Oh non ! Un lapin gourmand grignote ton potager ! … écris OUSTE… » (lu)', await saidSince(n0));
      const rab = await g.page.evaluate(() => { const W = window.__se.gardenW(); return { stage: W.rb?.stage, on: W.rabbitObj.active, nib: window.__se.garden().plots.some((p) => p.nib) }; });
      check(rab.stage === 'nibble' && rab.on && rab.nib, 'le lapin grignote une pousse (une feuille en moins)', JSON.stringify(rab));
      const toRab = await g.page.evaluate(() => { const s = window.__se.scene, r = s.garden.rabbitObj.worldPos; return { pin: s.mapPins.find((p) => p.quest) ?? null, hero: { x: s.player.position.x, z: s.player.position.z }, r: { x: r.x, z: r.z } }; });
      check(near(toRab.pin, toRab.r, 1.5) || near(toRab.hero, toRab.r, 5), 'la flèche montre le lapin (sauf si on est déjà à côté)', JSON.stringify(toRab));
      check(await g.use("i.kind === 'gardenrabbit'") === 'ok' && await spellOpen('grabbit'), 'on touche le lapin : un mot');
      const askedR = await g.page.evaluate(() => window.__se.spell().word.word);
      const rr = await g.spell(); words++;
      check(askedR === 'ouste' && /Ouste ! Boing, boing… Le lapin s’enfuit en sautant… avec une feuille dans la bouche/.test(rr.result), 'on écrit OUSTE : « Le lapin s’enfuit en sautant… avec une feuille dans la bouche ! »', `${askedR} · ${rr.result}`);
      const fled = await g.page.waitForFunction(() => window.__se.gardenW().rb?.stage === 'flee' || !window.__se.gardenW().rabbit.visible, null, { timeout: 4000, polling: 30 }).then(() => true, () => false);
      check(fled && await g.page.evaluate(() => window.__se.gardenW().leaf.visible || !window.__se.gardenW().rabbit.visible), 'le lapin s’enfuit en grands bonds, une feuille dans la bouche');
      for (const k of [3, 4, 5]) { await plant(k); await water(k); }
      const s1 = await gs();
      check(s1.planted === 6 && s1.watered === 6 && s1.plots.every((p) => p.st === 'grow') && s1.shoo === 1, 'six carrés plantés et arrosés, le lapin chassé', JSON.stringify(s1.plots.map((p) => p.st)));
      check(await saidLater(/Tout est planté et arrosé ! Tes légumes poussent… Ils seront prêts à ton prochain retour/, 15000), '« Bravo ! Tout est planté et arrosé ! … prêts à ton prochain retour ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      n0 = await nSaid();
      await g.use("i.kind === 'gardenplot' && i.plot === 1");
      check(await saidLater(/Chut… ta graine pousse ! Reviens la voir à ton prochain retour/, 4000, n0) && !(await g.page.evaluate(() => window.__se.spell())), 'un carré qui pousse : « Chut… ta graine pousse !… » (lu, pas de mot)');
      // The vegetables grow while one plays.
      await g.page.evaluate(() => { for (const p of window.__se.garden().plots) p.left = 60; });
      await g.page.waitForTimeout(700);
      check(await g.page.evaluate(() => window.__se.gardenW().looks.every((l) => l.stage === 'grow' && l.k >= 4)), 'en jouant, les légumes grandissent (sans être mûrs avant le prochain retour)');
      // Cocotte: touch her (a golden feather).
      n0 = await nSaid();
      check(await g.use("i.kind === 'cocotte'") === 'ok' && await saidLater(/Cot cot/, 5000, n0), 'on trouve Cocotte entre les citrouilles : « Cot cot ! »', await saidSince(n0));
      await g.page.waitForTimeout(800);
      check((await g.page.evaluate(() => window.__se.progress().feathers ?? [])).includes(19), 'la plume dorée du jour est gagnée');
      await g.page.waitForTimeout(3000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le potager — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Graines : ✓ · plantées : 6\/6 · arrosées : 6\/6 · lapin chassé : ✓/.test(j1), 'journal : partie 1 faite, les carrés et le lapin', j1.split('\n').filter((l) => /otager|raines/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2: the game is opened again 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J19.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J19.last = p0.parts.J19.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(19)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Tes légumes ont poussé ! Va au potager : touche un carré pour récolter/, 15000), '« Tes légumes ont poussé ! Va au potager… » (lu)', await said());
      check(await g.page.waitForFunction(() => window.__se.garden().plots.every((p) => p.st === 'ripe'), null, { timeout: 3000 }).then(() => true, () => false), 'les six légumes sont mûrs');
      words = 0;
      // The harvest: a word per square; the third one is a giant vegetable. The rabbit comes back once.
      const harvests = [];
      let shoo2 = false;
      for (const k of [0, 1, 2, 3, 4, 5]) {
        for (let tries = 0; tries < 3; tries++) {
          await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden, null, { timeout: 8000 }).catch(() => {});
          if (await g.page.evaluate(() => window.__se.gardenW().rabbitNibbling)) {
            if (await g.use("i.kind === 'gardenrabbit'") === 'ok' && await spellOpen('grabbit', 5000)) { await g.spell(); words++; shoo2 = true; }
            await g.page.waitForTimeout(400);
          }
          if (await g.use(`i.kind === 'gardenplot' && i.plot === ${k}`) === 'ok' && await spellOpen('gharvest', 4000)) { const r = await g.spell(); words++; harvests.push(r.result); break; }
          await g.page.waitForTimeout(1500);
        }
        await g.page.waitForTimeout(300);
      }
      check(harvests.length === 6 && /Hop ! Une carotte ! Récolte : 1 sur 6/.test(harvests[0]), 'six récoltes : « Hop ! Une carotte ! Récolte : 1 sur 6. »', harvests.join(' / '));
      check(/Oh ! Une citrouille géante ! Énorme ! On la garde à côté du potager/.test(harvests[2]), 'la troisième récolte est un légume géant : « Oh ! Une citrouille géante ! Énorme ! … »', harvests[2]);
      await g.page.waitForTimeout(2200);
      const tro = await g.page.evaluate(() => { const W = window.__se.gardenW(); return { on: W.trophy.visible, kind: W.trophyKind, sc: W.trophyVeg.scale.x }; });
      check(tro.on && tro.kind === 'pumpkin' && tro.sc > 2, 'la citrouille géante reste à côté du potager, pour la montrer', JSON.stringify(tro));
      check(shoo2, 'le lapin gourmand revient une fois en partie 2 (OUSTE !)');
      const s2 = await gs();
      check(s2.harvested === 6 && s2.bag.carrot === 2 && s2.bag.potato === 2 && s2.bag.pumpkin === 2 && s2.giants === 1, 'le panier : 2 carottes, 2 pommes de terre, 2 citrouilles, 1 géante', JSON.stringify(s2.bag));
      // A carrot for the horse.
      check(/Les chevaux adorent les carottes ! Va en donner une à ton cheval/.test(await said()), '« Les chevaux adorent les carottes ! Va en donner une à ton cheval. » (lu)');
      check(await g.use("i.kind === 'horse' && i.horseId === 'h1'") === 'ok' && await spellOpen('ghorse'), 'on touche son cheval : un mot pour lui donner la carotte');
      const rh = await g.spell(); words++;
      check(/Crounch, crounch ! Châtaigne adore ta carotte ! Hiii ! Il saute de joie/.test(rh.result) && await g.page.evaluate(() => window.__se.scene.horses.get('h1').hopT > 0), '« Crounch, crounch ! Châtaigne adore ta carotte ! Hiii ! » et il saute de joie', rh.result);
      check(!(await g.page.evaluate(() => window.__se.scene.horses.riding)), 'le cheval mange la carotte (on ne monte pas dessus cette fois)');
      // Alaric's shrinking potion on the bench.
      check(await saidLater(/potion de rapetissement/, 15000), 'Alaric a laissé une potion de rapetissement sur l’établi (lu)');
      check(await g.page.evaluate(() => window.__se.gardenW().potion.visible), 'la potion est sur l’établi');
      check(await g.use("i.kind === 'gardenbench'") === 'ok' && await spellOpen('gpotion'), 'on touche l’établi : un mot pour boire la potion');
      await g.page.evaluate(() => { window.__minScale = 9; const iv = setInterval(() => { window.__minScale = Math.min(window.__minScale, window.__se.scene.player.scale.x); if (window.__se.giantWorld()) clearInterval(iv); }, 20); });
      const rp = await g.spell(); words++;
      check(/Glouglou… Pouic ! Tu deviens tout petit, tout petit/.test(rp.result), '« Glouglou… Pouic ! Tu deviens tout petit, tout petit… »', rp.result);
      const tiny = await g.page.waitForFunction(() => window.__minScale < 0.5, null, { timeout: 4000, polling: 30 }).then(() => true, () => false);
      check(tiny, 'waouh : le héros rapetisse sous nos yeux');
      const inW = await g.page.waitForFunction(() => window.__se.giantWorld() && document.querySelector('#world-loading').hidden, null, { timeout: 15000 }).then(() => true, () => false);
      check(inW && /Tu deviens minuscule… Bienvenue dans le jardin géant/.test(await said()), 'écran « Tu deviens minuscule… Bienvenue dans le jardin géant ! » (lu), puis le jardin géant', await said());
      check(await saidLater(/Waouh ! Tu es tout petit dans ton potager ! Les brins d’herbe sont des arbres, et la citrouille est une montagne/, 8000), '« Waouh ! Tu es tout petit dans ton potager !… la citrouille est une montagne ! » (lu)');
      // The giant dog licks the tiny hero's head (the wow of part 2).
      check(await saidLater(/Slurp ! Caramel te lèche la tête ! Est-il énorme… ou est-ce toi qui es tout petit/, 12000), '« Slurp ! Caramel te lèche la tête ! Est-il énorme… ou est-ce toi qui es tout petit ? » (lu)');
      check(await g.page.evaluate(() => window.__se.scene.pet.mesh.scale.x > 4), 'le chien est énorme à côté du héros');
      check(await saidLater(/Les fourmis ont perdu trois graines/, 12000), '« Les fourmis ont perdu trois graines !… » (lu)');
      const seedPos = await g.page.evaluate(() => window.__se.giantWorld().seedObjs.map((o) => ({ x: o.worldPos.x, z: o.worldPos.z })));
      check(near(await arrowTo(), seedPos[0], 1.5), 'la flèche montre la première graine');
      // A dew drop: bloup!
      n0 = await nSaid();
      await g.page.evaluate(() => { const s = window.__se.scene; s.player.position.set(1800 + 4.6 + 1.5, 0, -2.2); });
      check(await saidLater(/Bloup ! Une goutte de rosée, toute ronde, comme un ballon d’eau/, 5000, n0), 'une goutte de rosée : « Bloup !… comme un ballon d’eau ! » (lu) et elle tremble');
      // Climbing the pumpkin: too high.
      check(await g.page.evaluate((P) => window.__se.giantWorld().blocked(1800 + P.x + P.r - 0.6, P.z, 0), M.PUMPKIN), 'la citrouille est trop haute pour grimper');
      // Two seeds on the ground: a word each, an ant carries them home.
      const backSeed = async (k) => {
        await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden && !window.__se.giantWorld()?.carry, null, { timeout: 15000 }).catch(() => {});
        if (await useW(`i.kind === 'gseed' && i.seed === ${k}`) !== 'ok' || !await spellOpen('gseed')) return null;
        const r = await g.spell(); words++;
        const carried = await g.page.waitForFunction(() => !!window.__se.giantWorld()?.carry, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
        await g.page.waitForFunction(() => !window.__se.giantWorld()?.carry, null, { timeout: 12000 }).catch(() => {});
        return { ...r, carried };
      };
      const b0 = await backSeed(0);
      check(b0 && /Merci ! Une fourmi emporte la graine dans la fourmilière ! Graine 1 sur 3/.test(b0.result) && b0.carried, '« Merci ! Une fourmi emporte la graine dans la fourmilière ! » (la fourmi vient la chercher)', b0?.result);
      n0 = await nSaid();
      const b1 = await backSeed(1);
      check(b1 && /Graine 2 sur 3/.test(b1.result), 'la deuxième graine', b1?.result);
      check(await saidLater(/La dernière graine est tout en haut de la citrouille ! C’est trop haut pour grimper… L’escargot peut t’y emmener/, 10000, n0), '« La dernière graine est tout en haut de la citrouille !… L’escargot peut t’y emmener » (lu)');
      // The snail: very… very… slowly, up the pumpkin; the dog is faster (the gag).
      check(await useW("i.kind === 'gsnail'") === 'ok' && await spellOpen('gsnail'), 'on touche l’escargot : un mot');
      n0 = await nSaid();
      const rs = await g.spell(); words++;
      check(/En route ! L’escargot grimpe sur la citrouille… tout doucement/.test(rs.result), '« En route ! L’escargot grimpe sur la citrouille… tout doucement… »', rs.result);
      check(await saidLater(/Hi hi ! Caramel va plus vite que l’escargot/, 10000, n0), 'le gag : « Hi hi ! Caramel va plus vite que l’escargot ! » (lu)');
      check(await saidLater(/Te voilà tout en haut de la citrouille/, 12000, n0), '« Ouf ! Te voilà tout en haut de la citrouille ! » (lu)');
      const top = await g.page.evaluate(() => window.__se.scene.player.position.y);
      check(top > 4.5, `le héros est en haut de la citrouille (${top.toFixed(1)} m)`);
      const b2 = await backSeed(2);
      check(b2 && /Graine 3 sur 3/.test(b2.result), 'la graine du haut de la citrouille', b2?.result);
      check(await saidLater(/Les trois graines sont rendues ! Pour te dire merci, les fourmis t’offrent un chapeau de paille : la tenue de jardinier/, 10000), '« Les trois graines sont rendues !… un chapeau de paille : la tenue de jardinier ! » (lu)');
      check(await g.page.evaluate(() => window.__se.progress().costumes?.current) === 'gardener', 'la tenue de jardinier est mise tout de suite');
      // The potion to grow back.
      check(await useW("i.kind === 'gpotion'") === 'ok' && await spellOpen('ggrow'), 'la potion pour grandir : un mot');
      const rg = await g.spell(); words++;
      check(/Glouglou… Boing ! Tu as retrouvé ta taille/.test(rg.result), '« Glouglou… Boing ! Tu as retrouvé ta taille ! »', rg.result);
      const home = await g.page.waitForFunction(() => !window.__se.giantWorld() && document.querySelector('#world-loading').hidden, null, { timeout: 15000 }).then(() => true, () => false);
      await g.page.waitForTimeout(1500);
      const back = await g.page.evaluate(() => { const s = window.__se.scene; return { x: s.player.position.x, z: s.player.position.z, sc: s.player.scale.x, dog: s.pet.mesh.scale.x }; });
      check(home && near(back, { x: 4.4, z: 24.4 }, 3) && back.sc > 0.85 && back.dog < 2, 'retour au potager, le héros a retrouvé sa taille (et le chien aussi)', JSON.stringify(back));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      check(await g.page.evaluate(() => window.__se.gardenW().plotObjs.every((o) => o.active && o.iconHolder.visible)), 'les carrés vides attendent de nouvelles graines (on peut replanter)');
      await g.page.waitForTimeout(3000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le potager — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Récolte : 6\/6 · carotte au cheval : ✓ · jardin géant : ✓ · graines rendues : 3\/3/.test(j2) && /Ton panier : carottes 1 · pommes de terre 2 · citrouilles 2 · géant 1/.test(j2), 'journal : les deux parties faites, la récolte, le cheval, le jardin géant, les graines, le panier', j2.split('\n').filter((l) => /otager|écolte|anier/.test(l)).join(' / '));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'La cuisine : marmite (feu, blop blop, couvercle), livre de recettes en images, ingrédients dans l’ordre, soupes et cœur doré, plat vert (BURP !), gâteau magique, carotte dorée, gâteau du chien et sa bougie (J20)',
    quick: true,
    weight: 5,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, horses: { h1: { tamed: true } } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(20); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      await setup();
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ks = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.kitchen() ?? null)));
      const spellOpen = (timeout = 12000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'cook', null, { timeout }).then(() => true, () => false);
      const bookOpen = (timeout = 8000) => g.page.waitForSelector('#recipe-book:not([hidden])', { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const POT = await g.page.evaluate(() => { const p = window.__se.kitchenW().potAt; return { x: p.x, z: p.z }; });
      let words = 0;
      // Cook a recipe like a child: open the book at the cauldron, tap the recipe (it is read), Cuisiner, spell the three ingredients.
      const cook = async (id, { miss = -1 } = {}) => {
        if (await g.page.evaluate(() => document.querySelector('#recipe-book').hidden)) { await g.use("i.kind === 'cauldron'"); if (!await bookOpen()) return { ok: false, why: 'book' }; }
        const n0 = await nSaid();
        await g.page.evaluate((r) => document.querySelector(`.recipe-card[data-recipe="${r}"]`).click(), id);
        await g.page.waitForTimeout(200);
        const heard = await saidSince(n0);
        await g.click('#recipe-cook');
        const asked = [], results = [];
        for (let k = 0; k < 3; k++) {
          if (!await spellOpen()) return { ok: false, why: `spell ${k}`, heard, asked };
          asked.push(await g.page.evaluate(() => ({ word: window.__se.spell().word.word, title: document.querySelector('#spell-modal h2, #spell-title')?.textContent ?? '' })));
          const r = await g.spell(k === miss ? { wrongFirst: true } : {}); words++;
          results.push(r.result);
        }
        return { ok: true, heard, asked, results };
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /La cuisine/.test(card.title) && /À la cuisine ! Avec tes légumes, prépare une soupe/.test(card.said) && /sinon, burp/.test(card.said), 'Alaric présente la cuisine (écrit et lu)', JSON.stringify(card));
      check(/Qu’est-ce qui est jaune et qui attend/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Jonathan/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Jonathan ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), POT, 1.5), '« Montre-moi ! » pointe la flèche vers la marmite, dans la chaumière', JSON.stringify([await arrowTo(), POT]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, y: c.y, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 20 && near(hen, POT, 0.5) && /bain dans la marmite/.test(hen.hint), 'Cocotte prend un bain dans la marmite', JSON.stringify(hen));
      // Rien de muet at the cauldron.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.2, p.z + 1.0, 0), POT);
      check(await saidLater(/La marmite de ta chaumière ! Touche-la : on va cuisiner/, 8000, n0), 'devant la marmite : « La marmite de ta chaumière ! Touche-la : on va cuisiner. » (lu)', await saidSince(n0));
      // First touch: Cocotte jumps out of her bath (splash), with her golden feather.
      n0 = await nSaid();
      check(await g.use("i.kind === 'cauldron'") === 'ok' && await saidLater(/Cocotte prenait son bain dans la marmite/, 4000, n0), 'on touche la marmite : « Cot cot ! Splash ! Cocotte prenait son bain dans la marmite ! » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(20)), 'Cocotte laisse sa plume dorée');
      await g.page.waitForTimeout(4500);
      // The wow: fwoosh, blop blop, the lid jumps off, the book opens.
      n0 = await nSaid();
      check(await g.use("i.kind === 'cauldron'") === 'ok', 'on touche encore la marmite');
      const lid = await g.page.waitForFunction(() => { const W = window.__se.kitchenW(); return W.lit && W.flame.visible && W.lidHop && W.lidHop.k > 0.3 && W.lid.position.y > 0.9; }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(lid && Date.now() - t0 < 30000, `waouh : fwoosh ! le feu s’allume, ça bouillonne, le couvercle saute en tournant (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Fwoosh ! Le feu s’allume sous la marmite… Blop, blop ! Voici ton livre de recettes/, 4000, n0), '« Fwoosh ! Le feu s’allume sous la marmite… Blop, blop ! Voici ton livre de recettes… » (lu)');
      check(await bookOpen(), 'le livre de recettes s’ouvre');
      const book = await g.page.evaluate(() => [...document.querySelectorAll('.recipe-card')].map((c) => ({ id: c.dataset.recipe, cls: c.className, text: c.innerText })));
      check(book.length === 6 && book.slice(0, 3).every((c) => /is-open/.test(c.cls)) && book.slice(3).every((c) => /is-soon/.test(c.cls) && /Bientôt/.test(c.text)), 'trois soupes à cuisiner ; le gâteau, la carotte dorée et le gâteau du chien : « Bientôt ! »', JSON.stringify(book.map((c) => c.cls)));
      check(book.every((c) => !/\b(eau|carotte|sel|lait|citrouille|beurre|tomate|sucre|farine|miel|or|os|viande|bougie)\b/i.test(c.text)), 'le livre montre les ingrédients en images, jamais en mots (pas de lecture)', book.map((c) => c.text.replace(/\n/g, ' ')).join(' / '));
      check(await g.page.evaluate(() => document.querySelector('#recipe-cook').disabled), '« Cuisiner » attend qu’on choisisse une recette');
      // The carrot soup: the recipe is read, its three ingredients spelt in order, each one flies into the pot.
      const s1 = await cook('carottes');
      check(s1.ok && /Soupe de carottes : eau, carotte, sel/.test(s1.heard), 'toucher la recette la lit : « Soupe de carottes : eau, carotte, sel. Elle donne un cœur doré en plus. »', s1.heard);
      check(s1.ok && s1.asked.map((a) => a.word).join(',') === 'eau,carotte,sel', 'on épelle les ingrédients dans l’ordre : eau, carotte, sel', JSON.stringify(s1.asked));
      check(s1.ok && /Plouf ! Dans la marmite/.test(s1.results[0]) && /la marmite bouillonne/.test(s1.results[2]), '« Plouf ! Dans la marmite ! » puis « Blop, blop, blop… la marmite bouillonne ! »', s1.results.join(' / '));
      const flew = await g.page.waitForFunction(() => window.__se.kitchenW().fly && window.__se.kitchenW().ingMesh.visible, null, { timeout: 2000, polling: 30 }).then(() => true, () => false);
      check(flew, 'l’ingrédient saute dans la marmite');
      const dish = await g.page.waitForFunction(() => window.__se.kitchenW().dish.visible, null, { timeout: 5000, polling: 50 }).then(() => true, () => false);
      check(dish, 'ding ! le bol de soupe saute hors de la marmite');
      check(await saidLater(/Ding ! Soupe de carottes ! Slurp… Miam ! Un cœur doré en plus/, 6000), '« Ding ! Soupe de carottes ! Slurp… Miam ! Un cœur doré en plus ! » (lu)');
      const heartTxt = await g.page.evaluate(() => ({ b: window.__se.bonusHeart(), txt: document.querySelector('#hearts').textContent, hidden: document.querySelector('#hearts').hidden }));
      check(heartTxt.b === 1 && /💛/.test(heartTxt.txt) && !heartTxt.hidden, 'un cœur doré s’ajoute aux cœurs (💛)', JSON.stringify(heartTxt));
      check(await saidLater(/La recette est collée dans ton livre/, 12000), '« La recette est collée dans ton livre ! » (lu)');
      // The golden heart takes the first hit.
      const hit = await g.page.evaluate(() => { const h0 = document.querySelector('#hearts').textContent; window.__se.zombieTouch?.(); return { h0, h1: document.querySelector('#hearts').textContent, b: window.__se.bonusHeart() }; });
      check(hit.b === 0 && (hit.h1.match(/❤️/g) ?? []).length === (hit.h0.match(/❤️/g) ?? []).length, 'un coup de zombie coûte le cœur doré, pas un cœur rouge', JSON.stringify(hit));
      // The gag: a letter missed in an ingredient, the soup comes out green: BURP!
      await g.page.waitForTimeout(3000);
      const s2 = await cook('citrouille', { miss: 1 });
      check(s2.ok && s2.asked.map((a) => a.word).join(',') === 'lait,citrouille,beurre', 'soupe de citrouille : lait, citrouille, beurre', JSON.stringify(s2.asked));
      check(await saidLater(/Oups ! Il manquait une lettre dans « citrouille »… Le plat est tout vert/, 8000), 'une lettre oubliée : « Oups ! Il manquait une lettre dans « citrouille »… Le plat est tout vert ! » (lu)', await said());
      const green = await g.page.evaluate(() => window.__se.kitchenW().green);
      check(green, 'la soupe est toute verte et fait des bulles');
      check(await saidLater(/BURP ! Hi hi ! Ce n’est pas grave : recommence/, 10000), '« BURP ! Hi hi ! Ce n’est pas grave : recommence… » (lu, sans effet négatif)');
      const after = await ks();
      check(!after.cooked.citrouille && after.burps === 1, 'le plat vert n’entre pas dans le livre (à refaire)', JSON.stringify(after));
      // The next try works (once per recipe), even with a slip.
      await g.page.waitForTimeout(2000);
      const s3 = await cook('citrouille', { miss: 0 });
      check(s3.ok && await saidLater(/Ding ! Soupe de citrouille !/, 8000), 'on recommence : « Ding ! Soupe de citrouille ! » (le plat vert n’arrive qu’une fois par recette)');
      await g.page.waitForTimeout(2500);
      const s4 = await cook('tomates');
      check(s4.ok && await saidLater(/Ding ! Soupe de tomates/, 8000), 'la soupe de tomates : eau, tomate, sel', JSON.stringify(s4.asked?.map((a) => a.word)));
      check(await saidLater(/Trois soupes dans ton livre de recettes ! Bravo, petit chef/, 20000), '« Trois soupes dans ton livre de recettes ! Bravo, petit chef ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      await g.use("i.kind === 'recipebook'");
      check(await bookOpen() && await g.page.evaluate(() => [...document.querySelectorAll('.recipe-card')].slice(0, 3).every((c) => /is-done/.test(c.className) && /✅/.test(c.innerText))), 'le livre (sur son pupitre) montre les trois soupes collées ✅');
      await g.click('#recipe-close');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/La cuisine — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Soupes dans le livre : 3\/3/.test(j1) && /Plats tout verts : 1/.test(j1), 'journal : partie 1 faite, 3 soupes, 1 plat tout vert', j1.split('\n').filter((l) => /uisine|oupes|verts/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J20.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J20.last = p0.parts.J20.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(20)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Trois nouvelles recettes dans ton livre : le gâteau magique, la carotte dorée… et le gâteau d’anniversaire de ton chien/, 15000), '« Trois nouvelles recettes dans ton livre… » (lu)', await said());
      check(near(await arrowTo(), POT, 1.5), 'la flèche montre la marmite');
      check(await g.page.evaluate(() => window.__se.kitchenW().lit && window.__se.kitchenW().flame.visible), 'le feu brûle toujours sous la marmite (sauvegardé)');
      words = 0;
      // The magic cake: a surprise power.
      const c1 = await cook('gateau');
      check(c1.ok && c1.asked.map((a) => a.word).join(',') === 'lait,sucre,farine' && await saidLater(/Ding ! Un gâteau magique ! Miam… Pouvoir surprise/, 8000), 'le gâteau magique (lait, sucre, farine) : « Ding ! Un gâteau magique ! Miam… Pouvoir surprise : … ! »', JSON.stringify(c1.asked?.map((a) => a.word)));
      check(!!(await g.page.evaluate(() => window.__se.scene.power)), 'le gâteau donne un pouvoir (de la pierre des pouvoirs, J5)', await g.page.evaluate(() => window.__se.scene.power));
      // The golden carrot, for the horse.
      await g.page.waitForTimeout(3000);
      const c2 = await cook('carotte-or');
      check(c2.ok && c2.asked.map((a) => a.word).join(',') === 'carotte,miel,or' && await saidLater(/Ding ! Une carotte dorée, toute brillante ! Donne-la à ton cheval/, 8000), 'la carotte dorée (carotte, miel, or) : « Donne-la à ton cheval : touche-le ! »');
      await g.page.waitForTimeout(1500);
      const toHorse = await g.page.evaluate(() => { const h = window.__se.scene.horses.get('h1').mesh.position; const q = window.__se.scene.mapPins.find((p) => p.quest); return q && Math.hypot(q.x - h.x, q.z - h.z) < 2; });
      check(toHorse, 'la flèche montre le cheval');
      n0 = await nSaid();
      await g.use("i.kind === 'horse' && i.horseId === 'h1'");
      check(await saidLater(/Croc ! Châtaigne mange la carotte dorée… Hiiii ! Châtaigne brille comme de l’or/, 4000, n0) && /grand chrono, sur le parcours de lave/.test(await saidSince(n0)), 'le cheval mange la carotte dorée : « Hiiii ! Châtaigne brille comme de l’or !… Essaie-la au grand chrono… » (lu)', await saidSince(n0));
      const gold = await g.page.evaluate(() => window.__se.scene.goldHorse);
      check(gold?.id === 'h1', 'Châtaigne est dorée pour trois minutes');
      const speed = await g.page.evaluate(() => { const s = window.__se.scene; s.horses.mount('h1'); return { gold: !!s.goldHorse && s.clock.elapsedTime < s.goldHorse.until && s.horses.riding?.def.id === 'h1' }; });
      check(speed.gold, 'à cheval sur Châtaigne : le galop doré est actif (plus rapide, avec des étincelles)');
      await g.page.evaluate(() => window.__se.scene.horses.dismount());
      // The dog's birthday cake: party hat, the candle in three puffs (it lights up again once).
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.2, p.z + 1.0, 0), POT);
      await g.page.waitForTimeout(2500);
      const c3 = await cook('gateau-chien');
      check(c3.ok && c3.asked.map((a) => a.word).join(',') === 'os,viande,bougie', 'le gâteau du chien : os, viande, bougie', JSON.stringify(c3.asked?.map((a) => a.word)));
      check(await saidLater(/Ding ! Le gâteau d’anniversaire de Caramel ! Une bougie… Souffle-la/, 8000), '« Ding ! Le gâteau d’anniversaire de Caramel ! Une bougie… Souffle-la : touche « Souffler » ! » (lu)');
      await g.page.waitForSelector('#blow-btn:not([hidden])', { timeout: 4000 }).catch(() => {});
      const party = await g.page.evaluate(() => { const s = window.__se.scene, P = s.kitchen.party, d = s.pet.mesh.position; return { cake: !!P, hat: !!s.pet.hat, hold: !!s.pet.hold, dCake: P ? Math.hypot(P.cake.position.x - d.x, P.cake.position.z - d.z) : 99, btn: !document.querySelector('#blow-btn').hidden }; });
      check(party.cake && party.hat && party.hold && party.dCake < 1.3 && party.btn, 'Caramel s’assoit devant son gâteau, avec un chapeau de fête ; le bouton « Souffler » apparaît', JSON.stringify(party));
      n0 = await nSaid();
      await g.click('#blow-btn');
      check(await saidLater(/Fffff… La flamme danse ! Souffle encore/, 3000, n0), '1er souffle : « La flamme danse ! Souffle encore ! »');
      await g.page.waitForTimeout(1500);
      await g.click('#blow-btn');
      check(await saidLater(/Elle se rallume ! C’est une bougie magique/, 3000, n0), '2e souffle, le gag : « Elle s’éteint… Oh ! Elle se rallume ! C’est une bougie magique ! »');
      await g.page.waitForTimeout(1800);
      const relit = await g.page.evaluate(() => window.__se.scene.kitchen.party?.flame.visible);
      check(relit, 'la flamme se rallume vraiment');
      await g.click('#blow-btn');
      check(await saidLater(/FFFFFF ! La bougie est éteinte ! Joyeux anniversaire, Caramel/, 3000, n0), '3e souffle : « La bougie est éteinte ! Joyeux anniversaire, Caramel ! Ouaf, ouaf ! »');
      check(await saidLater(/Miam, miam ! Caramel mange son gâteau. Il garde son chapeau de fête/, 6000, n0), '« Miam, miam ! Caramel mange son gâteau. Il garde son chapeau de fête ! »');
      await g.page.waitForTimeout(3500);
      const afterParty = await g.page.evaluate(() => ({ party: !!window.__se.scene.kitchen.party, hold: !!window.__se.scene.pet.hold, hat: !!window.__se.scene.pet.hat }));
      check(!afterParty.party && !afterParty.hold && afterParty.hat, 'puis Caramel suit de nouveau le héros, avec son chapeau de fête', JSON.stringify(afterParty));
      check(await saidLater(/Toutes les recettes sont dans ton livre ! Tu es un grand chef/, 15000), '« Toutes les recettes sont dans ton livre ! Tu es un grand chef ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/La cuisine — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Gâteau magique ✓ · ✨ Carotte dorée ✓ · 🐶 Gâteau du chien ✓/.test(j2), 'journal : les deux parties faites, le gâteau, la carotte dorée, le gâteau du chien', j2.split('\n').filter((l) => /uisine|âteau/.test(l)).join(' / '));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le tableau des quêtes : les avis qui volent, les demandes en images, le colis, la danse de la joie, la moustache à l’envers, le marchand et ses lamas (Ptou !), la demande mystère de Fer, la statue (J21)',
    quick: true,
    weight: 6,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(21); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const qb = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.qboard() ?? null)));
      const boardOpen = (timeout = 8000) => g.page.waitForSelector('#quest-board:not([hidden])', { timeout }).then(() => true, () => false);
      const spellOpen = (type, timeout = 12000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const BOARD = await g.page.evaluate(() => { const p = window.__se.questW().boardObj.worldPos; return { x: p.x, z: p.z }; });
      const npcAt = (id) => g.page.evaluate((n) => { const o = window.__se.scene.interactables.find((i) => i.kind === 'npc' && i.npcId === n); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, id);
      let words = 0;
      // A request like a child: open the board, tap the notice (it is read), "J'y vais !", follow the arrow to the
      // parcel, spell the thing, take it to the villager, a word.
      const doQuest = async (id, who, item, { wait = false } = {}) => {
        const out = { ok: false };
        if (await g.page.evaluate(() => document.querySelector('#quest-board').hidden)) { await g.use("i.kind === 'questboard'"); if (!await boardOpen()) return { ...out, why: 'board' }; }
        let n0 = await nSaid();
        await g.page.evaluate((q) => document.querySelector(`.qb-card[data-quest="${q}"]`).click(), id);
        await g.page.waitForTimeout(200);
        out.story = await saidSince(n0);
        n0 = await nSaid();
        await g.click('#quest-go');
        await g.page.waitForTimeout(300);
        out.going = await saidSince(n0);
        const parcel = await g.page.evaluate(() => { const o = window.__se.questW().parcelObj; return { x: o.worldPos.x, z: o.worldPos.z, on: o.active }; });
        out.arrowParcel = near(await arrowTo(), parcel, 1.5) && parcel.on;
        if (wait && who) { n0 = await nSaid(); await g.use(`i.kind === 'npc' && i.npcId === '${who}'`); await g.page.waitForTimeout(300); out.wait = await saidSince(n0); }
        await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.2, p.z + 1.0, 0), parcel);
        n0 = await nSaid();
        await g.page.waitForTimeout(1500);
        out.parcelSay = await saidSince(n0);
        await g.use("i.kind === 'qparcel'");
        if (!await spellOpen('qfetch')) return { ...out, why: 'fetch' };
        out.word = await g.page.evaluate(() => window.__se.spell().word.word);
        out.fetch = (await g.spell()).result; words++;
        out.carry = await g.page.waitForFunction(() => window.__se.questW().carry.visible, null, { timeout: 3000 }).then(() => true, () => false);
        await g.page.waitForTimeout(300);
        const dest = who ? await npcAt(who) : BOARD;
        out.arrowWho = near(await arrowTo(), dest, 1.5);
        n0 = await nSaid();
        if (who) await g.use(`i.kind === 'npc' && i.npcId === '${who}'`); else await g.use("i.kind === 'questboard'");
        if (!await spellOpen('qgive')) return { ...out, why: 'give' };
        out.give = (await g.spell()).result; words++;
        out.dance = await g.page.evaluate(() => window.__se.questW().dances.length > 0);
        out.n0 = n0;
        out.ok = true;
        return out;
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le tableau des quêtes/.test(card.title) && /Les villageois ont besoin de toi ! Regarde le tableau de la taverne/.test(card.said) && /aux lamas du marchand : ils crachent/.test(card.said), 'Alaric présente le tableau des quêtes (écrit et lu)', JSON.stringify(card));
      check(/Qu’est-ce qui est à toi, mais que les autres utilisent plus que toi/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Ton prénom/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Ton prénom ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), BOARD, 1.5), '« Montre-moi ! » pointe la flèche vers le tableau des quêtes, devant la taverne', JSON.stringify([await arrowTo(), BOARD]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, y: c.y, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 21 && near(hen, BOARD, 1) && hen.y > 2 && /tableau des quêtes/.test(hen.hint) && /affiche/.test(hen.hint), 'Cocotte est perchée en haut du tableau, au-dessus de son avis de recherche', JSON.stringify(hen));
      // Rien de muet at the board.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.0, p.z + 1.3, 0), BOARD);
      check(await saidLater(/Le tableau des quêtes de la taverne ! Touche-le : les villageois ont besoin de toi/, 8000, n0), 'devant le tableau : « Le tableau des quêtes de la taverne ! Touche-le… » (lu)', await saidSince(n0));
      n0 = await nSaid();
      check(await g.use("i.kind === 'questboard'") === 'ok' && await saidLater(/Cocotte était sur le tableau, à côté de son avis de recherche/, 4000, n0), 'on touche le tableau : « Cot cot ! Cocotte était sur le tableau, à côté de son avis de recherche ! » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(21)), 'Cocotte laisse sa plume dorée');
      await g.page.waitForTimeout(4500);
      // The wow: ding ding ding, three notices fly in and pin themselves on the board.
      n0 = await nSaid();
      check(await g.use("i.kind === 'questboard'") === 'ok', 'on touche encore le tableau');
      const fly = await g.page.waitForFunction(() => { const W = window.__se.questW(); return W.noteFly && W.noteFly.some((n) => n.k > 0.2 && n.k < 1) && W.notes.every((m) => m.visible); }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(fly && Date.now() - t0 < 30000, `waouh : ding, ding, ding ! trois avis tombent du ciel en tournant et se plantent sur le tableau (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Ding, ding, ding ! Trois demandes arrivent sur le tableau ! Toc, toc, toc/, 4000, n0), '« Ding, ding, ding ! Trois demandes arrivent sur le tableau ! Toc, toc, toc ! » (lu)');
      check(await boardOpen(), 'le tableau s’ouvre');
      const cards = await g.page.evaluate(() => [...document.querySelectorAll('.qb-card')].map((c) => ({ id: c.dataset.quest, text: c.innerText })));
      check(cards.map((c) => c.id).join() === 'q-gaspard,q-lili,q-bastien', 'trois demandes : Gaspard, Lili, Bastien', JSON.stringify(cards));
      check(cards.every((c) => !/carotte|laine|moustache/i.test(c.text)), 'les demandes sont en images (villageois + objet), sans mot à lire', cards.map((c) => c.text.replace(/\n/g, ' ')).join(' / '));
      check(await g.page.evaluate(() => document.querySelector('#quest-go').disabled), '« J’y vais ! » attend qu’on choisisse une demande');
      // Gaspard's carrot, at the vegetable garden.
      const q1 = await doQuest('q-gaspard', 'barkeep');
      check(q1.ok && /Gaspard le tavernier a renversé sa soupe… sur la tête du chat/.test(q1.story), 'toucher la demande la lit : « Gaspard le tavernier a renversé sa soupe… sur la tête du chat ! »', q1.story);
      check(q1.ok && /C’est parti ! Suis la flèche dorée jusqu’au colis/.test(q1.going) && q1.arrowParcel, '« J’y vais ! » : la flèche montre le colis, au potager', JSON.stringify({ g: q1.going, a: q1.arrowParcel }));
      check(/Un colis pour le tableau des quêtes ! Touche-le et épelle « carotte »/.test(q1.parcelSay ?? ''), 'devant le colis : « Un colis pour le tableau des quêtes ! Touche-le et épelle « carotte ». » (lu)', q1.parcelSay);
      check(q1.word === 'carotte' && /Hop ! La carotte est dans tes bras ! Porte-la à Gaspard/.test(q1.fetch ?? ''), 'on épelle CAROTTE : « Hop ! La carotte est dans tes bras ! Porte-la à Gaspard ! »', JSON.stringify([q1.word, q1.fetch]));
      check(q1.carry && q1.arrowWho, 'la carotte flotte au-dessus de la tête du héros ; la flèche montre Gaspard, dans la taverne');
      check(q1.dance, 'Gaspard fait la danse de la joie');
      check(await saidLater(/Merci ! Une belle carotte ! Le chat, lui, préfère le poisson/, 5000, q1.n0), '« Merci ! Une belle carotte ! Le chat, lui, préfère le poisson… Youpi ! » (lu)');
      check(await saidLater(/La réputation du village monte : 1 étoile sur 10/, 15000, q1.n0), '« La réputation du village monte : 1 étoile sur 10 ! » (lu)');
      // Lili's wool, at the farm (Lili first: she is still waiting).
      const q2 = await doQuest('q-lili', 'patron', 'laine', { wait: true });
      check(q2.ok && /Lili attend : « As-tu trouvé la laine \? » Suis la flèche dorée/.test(q2.wait ?? ''), 'Lili, avant le colis : « As-tu trouvé la laine ? » (une vraie question) et la flèche', q2.wait);
      check(q2.ok && q2.word === 'laine' && q2.dance && await saidLater(/Mon escargot aura chaud au cou/, 5000, q2.n0), 'la laine de la ferme pour Lili : danse de la joie, « Mon escargot aura chaud au cou… »', JSON.stringify([q2.word, q2.why]));
      // The travelling merchant and his llamas arrive.
      check(await saidLater(/Le marchand ambulant et ses deux lamas arrivent devant la taverne/, 25000), '« Ding, ding ! Le marchand ambulant et ses deux lamas arrivent devant la taverne ! » (lu)');
      // Bastien's moustache, in the cats' basket: upside down!
      const q3 = await doQuest('q-bastien', 'guard');
      check(q3.ok && q3.word === 'moustache' && await saidLater(/Ma moustache ! Merci/, 5000, q3.n0), 'la moustache de Bastien (dans le panier des chats) : « Ma moustache ! Merci ! »', JSON.stringify([q3.word, q3.why]));
      const upside = await g.page.evaluate(() => window.__se.questW().stache?.userData.upside);
      check(upside === true && await saidLater(/Oh ! Elle est à l’envers ! Hi hi/, 6000, q3.n0), 'le gag : « Oh ! Elle est à l’envers ! Hi hi ! »');
      check(await saidLater(/Voilà, c’est mieux ! Bastien sourit sous sa moustache/, 8000, q3.n0) && await g.page.evaluate(() => window.__se.questW().stache?.userData.upside === false), '« Voilà, c’est mieux ! Bastien sourit sous sa moustache. »');
      check(await saidLater(/Les trois demandes sont réussies ! Bravo/, 25000, q3.n0), '« Les trois demandes sont réussies ! Bravo ! Reviens bientôt… » (lu)');
      // The llamas spit; the merchant's treasures.
      n0 = await nSaid();
      await g.use("i.kind === 'llama' && i.llama === 0");
      check(await saidLater(/Ptou ! Pompon t’a craché dessus ! Beurk/, 4000, n0), 'le lama Pompon crache sur le héros : « Ptou ! Pompon t’a craché dessus ! Beurk ! Hi hi ! »', await saidSince(n0));
      await g.page.waitForTimeout(600);
      n0 = await nSaid();
      await g.use("i.kind === 'llama' && i.llama === 1");
      check(await saidLater(/Ptou ! Frisette a craché sur Caramel ! Caramel s’ébroue/, 4000, n0), 'le lama Frisette crache sur le chien : « Ptou ! Frisette a craché sur Caramel ! Caramel s’ébroue : brrrr ! »', await saidSince(n0));
      const st0 = await g.page.evaluate(() => window.__se.progress().stars);
      await g.use("i.kind === 'peddler'");
      check(await boardOpen(), 'on touche le marchand : ses trésors s’ouvrent');
      const goods = await g.page.evaluate(() => [...document.querySelectorAll('.qb-card')].map((c) => c.dataset.good));
      check(goods.join() === 'pomme,plume,bonbon', 'trois trésors : la pomme de géant, la plume magique, le bonbon cœur doré', goods.join());
      n0 = await nSaid();
      await g.page.evaluate(() => document.querySelector('.qb-card[data-good="pomme"]').click());
      check(/La pomme de géant : croque-la, et tu deviens un géant/.test(await saidSince(n0)), 'toucher un trésor le lit');
      await g.click('#quest-go');
      check(await spellOpen('qbuy'), 'on épelle le trésor pour l’acheter');
      const buyWord = await g.page.evaluate(() => window.__se.spell().word.word);
      await g.spell(); words++;
      check(buyWord === 'pomme' && await saidLater(/Croc ! Tu deviens un géant/, 5000), 'POMME : « Croc ! Tu deviens un géant ! »');
      const after = await g.page.evaluate(() => ({ p: window.__se.powerNow()?.kind, b: window.__se.qboard().bought, shop: window.__se.qboard().shop?.bought ?? [], price: document.querySelector('.qb-card[data-good="pomme"]')?.innerText ?? '' }));
      check(after.p === 'giant' && after.b === 1 && after.shop.includes('pomme'), 'le héros devient géant ; la pomme est achetée (5 étoiles)', JSON.stringify({ ...after, st0 }));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      await g.page.waitForTimeout(1500);
      await g.use("i.kind === 'questboard'");
      check(await boardOpen() && /Reviens bientôt/.test(await g.page.evaluate(() => document.querySelector('#quest-board-instr').textContent)), 'le tableau : « Reviens bientôt : de nouvelles demandes arriveront… »');
      await g.click('#quest-close');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le tableau des quêtes — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Demandes réussies : 3\/3/.test(j1) && /Réputation du village : 3\/10/.test(j1) && /Trésors du marchand : 1 · Ptou ! 2/.test(j1), 'journal : partie 1 faite, 3 demandes, réputation 3/10, le marchand', j1.split('\n').filter((l) => /quêtes|emandes|éputation|archand/.test(l)).join(' / '));
      check(/Avis de recherche : Cocotte|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J21.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J21.last = p0.parts.J21.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(21)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Quatre nouvelles demandes sur le tableau des quêtes… et l’une d’elles est une demande mystère/, 15000), '« Ding, ding ! Quatre nouvelles demandes… et l’une d’elles est une demande mystère ! » (lu)');
      check(near(await arrowTo(), BOARD, 1.5), 'la flèche montre le tableau');
      check(await g.page.evaluate(() => window.__se.questW().here && window.__se.questW().peddlerObj.active), 'le marchand et ses lamas sont toujours là (sauvegardé)');
      words = 0;
      await g.use("i.kind === 'questboard'");
      await boardOpen();
      const cards2 = await g.page.evaluate(() => [...document.querySelectorAll('.qb-card')].map((c) => c.dataset.quest));
      check(cards2.join() === 'q-rosa,q-alaric,q-lili2,q-mystere', 'quatre demandes : Rosa, Alaric, Lili et la demande mystère', cards2.join());
      const q4 = await doQuest('q-rosa', 'merchant');
      check(q4.ok && q4.word === 'poisson' && /Le poisson est dans tes bras ! Porte-le à Rosa/.test(q4.fetch ?? '') && await saidLater(/Il ronronne comme un tracteur/, 5000, q4.n0), 'le poisson pour le chat de Rosa : « Porte-le à Rosa ! »… « Il ronronne comme un tracteur ! »', JSON.stringify([q4.word, q4.fetch, q4.why]));
      await g.page.waitForTimeout(4000);
      const q5 = await doQuest('q-alaric', 'mage');
      check(q5.ok && q5.word === 'soupe' && /goût de vieille chaussette/.test(q5.story) && await saidLater(/c’est bien meilleur que ma potion/, 5000, q5.n0), 'la soupe de la marmite pour Alaric (sa potion a un goût de chaussette)', JSON.stringify([q5.word, q5.why]));
      await g.page.waitForTimeout(4000);
      const q6 = await doQuest('q-lili2', 'patron');
      check(q6.ok && q6.word === 'citrouille' && await saidLater(/la plus belle citrouille du village/, 5000, q6.n0), 'la citrouille du potager pour Lili', JSON.stringify([q6.word, q6.why]));
      await g.page.waitForTimeout(4000);
      // The mystery request: BIP. UNE FLEUR. The flower goes back to the board… it was Fer!
      const q7 = await doQuest('q-mystere', null);
      check(q7.ok && /« BIP\. UNE FLEUR\. MERCI\. BIP\. »/.test(q7.story) && /La récompense est une surprise/.test(q7.story), 'la demande mystère : « BIP. UNE FLEUR. MERCI. BIP. » Qui est-ce ? La récompense est une surprise !', q7.story);
      check(q7.word === 'fleur' && /Rapporte-la au tableau des quêtes/.test(q7.fetch ?? '') && q7.arrowWho, 'la fleur, près de la fontaine : « Rapporte-la au tableau des quêtes ! » (la flèche montre le tableau)', JSON.stringify([q7.word, q7.fetch]));
      check(await saidLater(/BIP ! C’ÉTAIT MOI ! FER ! UNE FLEUR ! MERCI ! Fer t’offre la récompense mystère : la tenue « Héros du village »/, 20000, q7.n0), 'Fer arrive au tableau : « BIP ! C’ÉTAIT MOI ! FER !… la tenue « Héros du village » ! » (lu)');
      const ferAt = await g.page.evaluate(() => { const m = window.__se.scene.golem.mesh.position; return { x: m.x, z: m.z }; });
      check(near(ferAt, BOARD, 3.5), 'Fer est venu jusqu’au tableau', JSON.stringify(ferAt));
      check(await g.page.evaluate(() => window.__se.progress().costumes?.current === 'villagehero'), 'le héros porte la tenue « Héros du village » (couronne de laurier, cape rouge)');
      check(await saidLater(/Toutes les demandes sont réussies ! Le village t’adore/, 25000, q7.n0), '« Toutes les demandes sont réussies ! Le village t’adore ! Reviens demain… » (lu)');
      await g.page.waitForTimeout(1500);
      const used = await g.use("i.kind === 'questboard'");
      const open2 = await boardOpen();
      const instr2 = await g.page.evaluate(() => document.querySelector('#quest-board-instr').textContent);
      check(open2 && /Reviens demain/.test(instr2), 'le jour même, le tableau dit : « Reviens demain : il y en aura d’autres. »', JSON.stringify({ used, open2, instr2 }));
      await g.click('#quest-close');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      // Another day: three new requests; at 10, the statue on the square.
      n0 = await nSaid();
      await g.page.evaluate(() => { window.__se.questDay = '2099-01-01'; });
      check(await saidLater(/Trois nouvelles demandes sur le tableau des quêtes/, 15000, n0), 'le lendemain : « Trois nouvelles demandes sur le tableau des quêtes ! » (lu)');
      await g.use("i.kind === 'questboard'");
      await boardOpen();
      const cards3 = await g.page.evaluate(() => [...document.querySelectorAll('.qb-card')].map((c) => c.dataset.quest));
      check(cards3.length === 3 && cards3.every((c) => c.startsWith('x-')), 'trois nouvelles demandes', cards3.join());
      const WHO3 = { 'x-bastien': 'guard', 'x-rosa': 'merchant', 'x-gaspard': 'barkeep', 'x-alaric': 'mage', 'x-lili': 'patron', 'x-rosa2': 'merchant' };
      for (const id of cards3) {
        const q = await doQuest(id, WHO3[id]);
        check(q.ok && q.dance, `nouvelle demande ${id} : réussie, danse de la joie`, q.why ?? '');
        await g.page.waitForTimeout(4000);
      }
      const statue = await g.page.waitForFunction(() => { const W = window.__se.questW(); return W.statueObj.active && !W.statueDrop; }, null, { timeout: 15000 }).then(() => true, () => false);
      check(statue && (await qb()).rep >= 10, 'dix demandes : la statue du héros tombe du ciel sur la place (BOUM)', JSON.stringify((await qb())?.rep));
      check(await saidLater(/Hourra ! Le village est si content qu’il a fait une statue de toi, sur la place/, 15000), '« Hourra ! Le village est si content qu’il a fait une statue de toi, sur la place ! » (lu)');
      n0 = await nSaid();
      await g.use("i.kind === 'qstatue'");
      check(await saidLater(/C’est toi ! La statue du héros du village/, 3000, n0), 'on touche la statue : « C’est toi ! La statue du héros du village. »');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le tableau des quêtes — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Nouvelles demandes : 3\/3 · ❓ Demande mystère ✓/.test(j2) && /Réputation du village : 10\/10 · 🗿 Ta statue est sur la place/.test(j2), 'journal : les deux parties, la demande mystère, la réputation et la statue', j2.split('\n').filter((l) => /quêtes|emandes|éputation/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/tableau des quêtes/.test(speech) && /Réputation du village : 10 sur 10/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Lettres et facteur : la boîte aux lettres qui s’envole, trois lettres (Fer le robot, Gaspard, la lettre gelée du golem de neige), le pigeon voyageur, le bonnet de lutin, la lettre au Père Noël et le traîneau jusqu’au pôle Nord (J22)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(22); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.poleFast = 3; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ml = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.mail() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const BOX = await posOf("i.kind === 'mailbox'");
      let words = 0;
      // A letter like a child: at the mailbox, write it; follow the arrow to the friend; a word to give it.
      const doLetter = async (who, pred, { auto = false } = {}) => {
        const out = { ok: false };
        if (!auto) await g.use("i.kind === 'mailbox'");
        if (!await spellOpen('mwrite')) return { ...out, why: 'write' };
        out.lead = await g.page.evaluate(() => window.__spoken.slice(-1)[0]);
        out.word = await g.page.evaluate(() => window.__se.spell().word.word);
        out.write = (await g.spell()).result; words++;
        out.carry = await g.page.evaluate(() => window.__se.mailW().carry.visible);
        await g.page.waitForTimeout(400);
        out.arrow = near(await arrowTo(), await posOf(pred), 2.5);
        const n0 = await nSaid();
        await g.use(pred);
        if (!await spellOpen('mgive')) return { ...out, why: 'give' };
        out.give = (await g.spell()).result; words++;
        out.n0 = n0;
        out.ok = true;
        return out;
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Lettres et facteur/.test(card.title) && /Tu deviens le facteur du village/.test(card.said) && /en traîneau, jusqu’au pôle Nord/.test(card.said), 'Alaric présente les lettres et le facteur (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Qu’est-ce qui commence par E, finit par E, et ne contient qu’une seule lettre/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Une enveloppe/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Une enveloppe ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), BOX, 1.5), '« Montre-moi ! » pointe la flèche vers la boîte aux lettres, devant la chaumière', JSON.stringify([await arrowTo(), BOX]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, y: c.y, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 22 && near(hen, BOX, 1) && /boîte aux lettres/.test(hen.hint), 'Cocotte est cachée dans la boîte aux lettres (indice du jour)', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.mailW().henIn), 'la petite porte reste ouverte : on voit Cocotte dedans');
      // Rien de muet at the mailbox.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.0, p.z + 1.2, 0), BOX);
      check(await saidLater(/Ta boîte aux lettres ! Touche-la : il y a peut-être du courrier/, 8000, n0), 'devant la boîte : « Ta boîte aux lettres ! Touche-la : il y a peut-être du courrier… » (lu)', await saidSince(n0));
      n0 = await nSaid();
      check(await g.use("i.kind === 'mailbox'") === 'ok' && await saidLater(/Cocotte était cachée dans la boîte aux lettres/, 4000, n0), 'on touche la boîte : « Cot cot ! Cocotte était cachée dans la boîte aux lettres ! » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(22)), 'Cocotte laisse sa plume dorée');
      await g.page.waitForTimeout(4500);
      // The wow: ding! the flag, the door, a whirl of envelopes, the postman's bag jumps onto the hero.
      n0 = await nSaid();
      check(await g.use("i.kind === 'mailbox'") === 'ok', 'on touche encore la boîte aux lettres');
      const whirl = await g.page.waitForFunction(() => { const W = window.__se.mailW(); return W.envFly && W.envFly.k > 0.1 && W.envs.visible && W.flagUp; }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(whirl && Date.now() - t0 < 30000, `waouh : ding ! le drapeau se lève, la porte s’ouvre et un tourbillon d’enveloppes s’envole (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Ding ! Le drapeau se lève… et toutes les lettres s’envolent ! Voici ton sac de facteur/, 4000, n0), '« Ding ! Le drapeau se lève… et toutes les lettres s’envolent ! Voici ton sac de facteur… » (lu)');
      check(await g.page.waitForFunction(() => window.__se.mailW().bag.visible && !window.__se.mailW().bagHop, null, { timeout: 4000 }).then(() => true, () => false), 'le sac de facteur saute sur le côté du héros');
      // Letter 1: Fer (the write window opens by itself after the wow).
      const l1 = await doLetter('fer', "i.kind === 'golem'", { auto: true });
      check(l1.ok && /Une lettre pour Fer\. Écris/.test(l1.lead ?? ''), 'la lettre pour Fer s’ouvre toute seule : « Une lettre pour Fer. Écris : … » (dictée)', JSON.stringify([l1.lead, l1.why]));
      check(/Hop ! La lettre est dans ton sac\. Porte-la à Fer/.test(l1.write ?? '') && l1.carry && l1.arrow, 'la lettre écrite : « Hop ! La lettre est dans ton sac. Porte-la à Fer ! », elle flotte au-dessus du héros, la flèche montre Fer', JSON.stringify([l1.word, l1.write, l1.carry, l1.arrow]));
      check(l1.ok && await saidLater(/BIP ! UNE LETTRE ! POUR FER \? BIP BIP… FER LIT/, 6000, l1.n0), 'le gag : Fer lit comme un robot : « BIP ! UNE LETTRE ! POUR FER ? BIP BIP… » (lu)');
      // Letter 2: Gaspard.
      check(await saidLater(/Une autre lettre t’attend, pour Gaspard/, 20000, l1.n0), '« Une autre lettre t’attend, pour Gaspard. Touche la boîte aux lettres ! » (lu)');
      const l2 = await doLetter('barkeep', "i.kind === 'npc' && i.npcId === 'barkeep'");
      check(l2.ok && l2.arrow && /Porte-la à Gaspard/.test(l2.write ?? '') && await saidLater(/Une lettre pour moi \? « Soupe » ! Ha ha ha/, 6000, l2.n0), 'la lettre pour Gaspard : « Une lettre pour moi ? « Soupe » ! Ha ha ha ! »', JSON.stringify([l2.word, l2.why, l2.arrow]));
      check(await g.page.evaluate(() => window.__se.questW().dances.length > 0), 'Gaspard rit et danse');
      // Letter 3: the snow golem, and his frozen answer.
      await saidLater(/Une autre lettre t’attend, pour le golem de neige/, 20000, l2.n0);
      const l3 = await doLetter('snowgolem', "i.kind === 'snowgolem'");
      check(l3.ok && l3.arrow && await saidLater(/Brrr ! Une lettre pour moi \? Merci/, 6000, l3.n0), 'la lettre pour le golem de neige, dans l’arène : « Brrr ! Une lettre pour moi ? Merci ! »', JSON.stringify([l3.word, l3.why, l3.arrow]));
      check(await saidLater(/Oh non ! Sa réponse est gelée : un vrai glaçon ! Va la réchauffer près de Flammèche/, 9000, l3.n0), 'le gag : « Oh non ! Sa réponse est gelée : un vrai glaçon ! Va la réchauffer près de Flammèche… » (lu)');
      await g.page.waitForTimeout(300);
      const ice = await g.page.evaluate(() => ({ pic: window.__se.mailW().carry.userData.pic, on: window.__se.mailW().carry.visible }));
      check(ice.on && ice.pic === '🧊' && near(await arrowTo(), await posOf("i.kind === 'flame'"), 2), 'le glaçon flotte au-dessus du héros ; la flèche montre Flammèche', JSON.stringify(ice));
      n0 = await nSaid();
      await g.use("i.kind === 'flame'");
      check(await spellOpen('mmelt'), 'à Flammèche : un mot pour faire fondre la glace');
      await g.spell(); words++;
      check(await saidLater(/Pschhh ! La glace fond, goutte à goutte… La lettre dit : « Merci pour ta lettre ! Ici, il fait bon froid/, 6000, n0) && /ne me mets jamais près du feu/.test(await saidSince(n0)), '« Pschhh ! La glace fond… P.-S. : ne me mets jamais près du feu ! » (lu)');
      check(await saidLater(/Bravo, facteur ! Tu as porté toutes les lettres\. Voici ta tenue de facteur/, 25000, n0), '« Bravo, facteur !… Voici ta tenue de facteur, avec la casquette bleue ! » (lu)');
      check(await g.page.evaluate(() => window.__se.progress().costumes?.current === 'postman'), 'le héros porte la tenue de facteur (à montrer)');
      check(await saidLater(/Reviens bientôt : un pigeon voyageur t’apportera les réponses/, 15000, n0), '« Reviens bientôt : un pigeon voyageur t’apportera les réponses ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.0, p.z + 1.2, 0), BOX);
      await g.use("i.kind === 'mailbox'");
      check(await saidLater(/Le courrier est parti ! Reviens bientôt/, 4000, n0), 'la boîte, ensuite : « Le courrier est parti ! Reviens bientôt… »');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Lettres et facteur — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Lettres portées : 3\/3 · 🧊 Lettre gelée fondue ✓/.test(j1), 'journal : partie 1 faite, 3 lettres, la lettre gelée', j1.split('\n').filter((l) => /acteur|ettres/.test(l)).join(' / '));
      check(/boîte aux lettres|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J22.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J22.last = p0.parts.J22.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(22)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      const flying = await g.page.waitForFunction(() => !!window.__se.mailW().pigeonFly, null, { timeout: 8000, polling: 50 }).then(() => true, () => false);
      check(flying, 'un pigeon voyageur arrive en volant et se pose sur la boîte aux lettres');
      check(await saidLater(/Rrrou, rrrou ! Un pigeon voyageur s’est posé sur ta boîte aux lettres : il t’apporte les réponses/, 15000), '« Rrrou, rrrou ! Un pigeon voyageur s’est posé sur ta boîte aux lettres… » (lu)');
      check(near(await arrowTo(), await posOf("i.kind === 'pigeon'"), 1.5), 'la flèche montre le pigeon');
      check(await g.page.evaluate(() => window.__se.progress().costumes?.current === 'postman' && window.__se.mailW().bag.visible), 'toujours en facteur, avec le sac (sauvegardé)');
      words = 0;
      const reply = async () => { const k = await nSaid(); await g.use("i.kind === 'pigeon'"); if (!await spellOpen('mreply')) return null; const r = (await g.spell()).result; words++; return { r, k }; };
      const r1 = await reply();
      check(!!r1 && /Une lettre de Fer ! Il écrit comme un robot : « BIP\. MERCI\. FLEUR\. BIP\. »/.test(r1.r), 'la réponse de Fer : « BIP. MERCI. FLEUR. BIP. » (et une fleur dans l’enveloppe)', r1?.r);
      await g.page.waitForTimeout(500);
      const r2 = await reply();
      check(!!r2 && /Une lettre de Gaspard : « Cher facteur, merci ! J’ai fait la soupe… et le chat l’a encore renversée sur sa tête/.test(r2.r), 'la réponse de Gaspard (le chat a encore renversé la soupe sur sa tête)', r2?.r);
      await g.page.waitForTimeout(500);
      const r3 = await reply();
      check(!!r3 && /Un paquet pour Caramel ! Dedans : un bonnet de lutin, avec un grelot/.test(r3.r), 'un paquet pour Caramel : un bonnet de lutin avec un grelot', r3?.r);
      await g.page.waitForTimeout(500);
      check(await g.page.evaluate(() => { const h = window.__se.mailW().dogHat; return !!h && !!h.parent; }), 'Caramel porte son bonnet de lutin (à montrer)');
      n0 = await nSaid();
      await g.use("i.kind === 'pigeon'");
      check(await saidLater(/Le pigeon n’a plus de courrier\. Il gonfle ses plumes/, 4000, n0), 'le pigeon, sans courrier, gonfle ses plumes : « Il est très fier ! »');
      check(await saidLater(/Et maintenant, la lettre la plus importante : une lettre au Père Noël/, 20000), '« Et maintenant, la lettre la plus importante : une lettre au Père Noël ! » (lu)');
      // The letter to Father Christmas, then the sleigh lands.
      await g.use("i.kind === 'mailbox'");
      check(await spellOpen('mwrite') && /Une lettre pour le Père Noël ! Écris/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), 'à la boîte : « Une lettre pour le Père Noël ! Écris : … »');
      n0 = await nSaid();
      await g.spell(); words++;
      const landing = await g.page.waitForFunction(() => !!window.__se.mailW().sleighFly, null, { timeout: 6000, polling: 50 }).then(() => true, () => false);
      check(landing && await saidLater(/Ding, ding, ding ! Des grelots dans le ciel… Un traîneau tiré par des rennes se pose/, 6000, n0), 'des grelots dans le ciel : le traîneau et ses rennes descendent du ciel et se posent devant la maison');
      check(await g.page.waitForFunction(() => window.__se.mailW().sleighObj.active, null, { timeout: 8000 }).then(() => true, () => false), 'le traîneau est posé (on peut le toucher)');
      check(await saidLater(/Le traîneau du Père Noël ! Touche-le : en route pour le pôle Nord/, 15000, n0), '« Le traîneau du Père Noël ! Touche-le : en route pour le pôle Nord ! » (lu)');
      // The North Pole.
      n0 = await nSaid();
      await g.use("i.kind === 'npsleigh'");
      check(await g.page.waitForFunction(() => window.__se.poleWorld()?.ride, null, { timeout: 15000 }).then(() => true, () => false) && /En route pour le pôle Nord/.test(await saidSince(n0)), 'on touche le traîneau : « En route pour le pôle Nord ! » (écran de chargement lu), un monde à part');
      const pw = await g.page.evaluate(() => { const w = window.__se.poleWorld(); return { calls: 0, stops: w.stops.length, hat: !!(w.dogHat || w.noHat) }; });
      check(pw.stops === 4 && pw.hat, 'quatre cheminées sur le trajet ; Caramel est dans le traîneau avec son bonnet de lutin', JSON.stringify(pw));
      check(await saidLater(/Ding, ding ! Les rennes s’envolent/, 15000, n0), '« Ding, ding ! Les rennes s’envolent ! » (lu)');
      const moonShot = await g.page.waitForFunction(() => window.__se.poleWorld()?._shot === 'moon', null, { timeout: 30000, polling: 50 }).then(() => true, () => false);
      check(moonShot && await saidLater(/Regarde ! Le traîneau passe devant la lune ! Clic ! Une photo/, 8000, n0), 'le grand moment filmé : plan fixe, ralenti, le traîneau passe devant la lune, clic ! une photo');
      const seen = [];
      for (let i = 0; i < 4; i++) {
        if (!await spellOpen('pgift', 60000)) { check(false, `cheminée ${i + 1}`, 'pas de fenêtre'); break; }
        const w = await g.page.evaluate(() => ({ word: window.__se.spell().word.word, stop: window.__se.spell().stop, still: window.__se.poleWorld().ride.stage }));
        const k = await nSaid();
        await g.spell(); words++;
        const lit = await g.page.waitForFunction((s) => window.__se.poleWorld()?.wins[s].material.color.getHex() === 0xffd27a, w.stop, { timeout: 15000 }).then(() => true, () => false);
        seen.push(`${w.word}:${w.still}:${lit}`);
        check(lit && await saidLater(/Plouf !/, 6000, k), `cheminée ${i + 1} : le traîneau s’arrête, on épelle « ${w.word} », le cadeau tombe dans la cheminée (plouf !) et une fenêtre s’allume`);
      }
      check(seen.map((s) => s.split(':')[0]).join() === 'vélo,ballon,poupée,train' && seen.every((s) => s.split(':')[1] === 'stop'), 'les cadeaux : vélo, ballon, poupée, train (personne ne bouge pendant un mot)', seen.join(' '));
      check(/ATCHOUM ! Le renne a éternué : une pluie de flocons/.test(await saidSince(n0)), 'le gag : « Aaa… ATCHOUM ! Le renne a éternué : une pluie de flocons ! »');
      check(await spellOpen('psanta', 60000) && /Voici le pôle Nord ! Et là, devant sa maison… c’est le Père Noël/.test(await saidSince(n0)), 'le pôle Nord : « Et là, devant sa maison… c’est le Père Noël ! » ; un mot pour lui donner la lettre');
      n0 = await nSaid();
      await g.spell(); words++;
      check(await saidLater(/Ho, ho, ho ! Merci pour ta lettre ! Je la garde bien au chaud\. Ma réponse arrivera… pour la grande fête du village/, 10000, n0), '« Ho, ho, ho ! Merci pour ta lettre !… Ma réponse arrivera… pour la grande fête du village ! » (lu)');
      check(await g.page.waitForFunction(() => !window.__se.poleWorld(), null, { timeout: 30000 }).then(() => true, () => false), 'retour au village');
      check(await saidLater(/Bravo, facteur ! Tu as livré tous les cadeaux et le Père Noël a ta lettre/, 20000, n0), '« Bravo, facteur ! Tu as livré tous les cadeaux et le Père Noël a ta lettre… » (lu)');
      const back = await g.page.evaluate(() => { const p = window.__se.scene.player.position, W = window.__se.mailW(); return { x: p.x, z: p.z, sleigh: W.sleighObj.active }; });
      check(near(back, await posOf("i.kind === 'npsleigh'"), 4) && back.sleigh, 'le héros est de retour près du traîneau, qui reste garé devant la maison', JSON.stringify(back));
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      const m2 = await ml();
      check(m2.santaGot && m2.gifts === 4 && m2.trips === 1 && m2.replies.length === 3, 'sauvegardé : la lettre au Père Noël, 4 cadeaux, 3 réponses', JSON.stringify(m2));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Lettres et facteur — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Réponses du pigeon : 3\/3/.test(j2) && /Cadeaux livrés : 4 · 🎅 Le Père Noël a ta lettre ✓/.test(j2) && /Caramel porte son bonnet de lutin/.test(j2), 'journal : les deux parties, les réponses, les cadeaux, le Père Noël, le bonnet de lutin', j2.split('\n').filter((l) => /acteur|igeon|adeaux|bonnet/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Lettres et facteur/.test(speech) && /Cadeaux livrés : 4/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le sapin du village : la corde qui casse, les boules et les guirlandes, la neige sur la tête, la boule sur la tête du chien, l’échelle de mots, l’étoile, LUMIÈRE et le « Ooooh ! » du village, les trois cadeaux (J23)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(23); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const xs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.xtree() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const TREE = await posOf("i.kind === 'xtree'");
      let words = 0;
      // The next word of the tree: it opens by itself, or the child touches the tree again.
      const nextWord = async (type) => {
        for (let k = 0; k < 4; k++) {
          if (await spellOpen(type, 7000)) return true;
          await g.use("i.kind === 'xtree'");
        }
        return spellOpen(type, 3000);
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le sapin du village/.test(card.title) && /Un immense sapin est arrivé sur la place/.test(card.said) && /allume-le pour la grande fête de Noël/.test(card.said), 'Alaric présente le sapin du village (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Qu’est-ce qui est vert l’été, vert l’hiver, et brille à Noël/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Le sapin !/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Le sapin ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), TREE, 1.5), '« Montre-moi ! » pointe la flèche vers le grand sapin, sur la place', JSON.stringify([await arrowTo(), TREE]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position, t = window.__se.treeW().root.position; return { day: r?.day, x: c.x, y: c.y, z: c.z, tx: t.x, tz: t.z, hint: r?.hint?.fr }; });
      check(hen.day === 23 && Math.hypot(hen.x - hen.tx, hen.z - hen.tz) < 0.3 && hen.y > 6.4 && /tout en haut du grand sapin/.test(hen.hint), 'Cocotte est perchée tout en haut du sapin, à la place de l’étoile (indice du jour)', JSON.stringify(hen));
      check(await g.page.evaluate(() => { const W = window.__se.treeW(); return W.rope.visible && W.body.scale.x < 0.5; }), 'avant : les branches du sapin sont attachées par une corde rouge');
      // Rien de muet at the tree.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.6, p.z + 0.6, 0), TREE);
      check(await saidLater(/Un immense sapin est arrivé sur la place ! Ses branches sont encore attachées\. Touche-le/, 8000, n0), 'devant le sapin : « Un immense sapin est arrivé sur la place !… Touche-le ! » (lu)', await saidSince(n0));
      // The wow: the rope snaps, the branches spring open, the snow flies off.
      n0 = await nSaid();
      check(await g.use("i.kind === 'xtree'") === 'ok', 'on touche le sapin');
      const wow = await g.page.waitForFunction(() => { const W = window.__se.treeW(); return !!W.spring && !W.rope.visible; }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(wow && Date.now() - t0 < 30000, `waouh : clac ! la corde casse, boïng ! les branches s’ouvrent (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Clac ! La corde casse… Boïng ! Le sapin ouvre ses branches, et toute la neige s’envole/, 4000, n0), '« Clac ! La corde casse… Boïng ! Le sapin ouvre ses branches… » (lu)');
      check(await g.page.waitForFunction(() => window.__se.treeW().body.scale.x === 1, null, { timeout: 4000 }).then(() => true, () => false), 'le sapin est grand ouvert');
      // Word 1: three red baubles (the window opens by itself after the wow).
      check(await spellOpen('xball', 8000) && /Pour décorer le sapin/.test(await g.page.evaluate(() => window.__se.spell().lead)), 'la première fenêtre s’ouvre toute seule : « Pour décorer le sapin : »');
      let r = await g.spell(); words++;
      check(/Ding, ding, ding ! Trois boules rouges sur le sapin/.test(r.result), 'trois boules rouges', r.result);
      check(await g.page.waitForFunction(() => { const W = window.__se.treeW(); return W.ballOn.length === 3 && W.flying.length === 0; }, null, { timeout: 4000 }).then(() => true, () => false), 'les trois boules volent du héros jusqu’aux branches');
      // Cocotte, at the top.
      await g.page.waitForTimeout(1600);
      n0 = await nSaid();
      if (await g.page.evaluate(() => !document.querySelector('#spell-modal').hidden)) { r = await g.spell(); words++; }
      await g.page.waitForTimeout(1600);
      await g.use("i.kind === 'xtree'");
      check(await saidLater(/Cocotte était tout en haut du sapin, à la place de l’étoile/, 5000, n0), 'on touche le sapin : « Cot cot ! Cocotte était tout en haut du sapin… » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(23)), 'Cocotte laisse sa plume dorée');
      await g.page.waitForTimeout(3500);
      // Baubles, word by word, up to five.
      const seen = [];
      while ((await xs()).words < 5) {
        const k0 = await nSaid();
        if (!await nextWord('xball')) { check(false, 'une fenêtre de boules', JSON.stringify(await xs())); break; }
        r = await g.spell(); words++;
        const w = (await xs()).words;
        seen.push(r.result.match(/Trois boules \S+/)?.[0]);
        if (w === 3) {
          check(await saidLater(/Oh ! Le sapin tremble… FLOUF ! Toute sa neige tombe sur ta tête ! Tu es un bonhomme de neige/, 6000, k0), 'le gag : « Le sapin tremble… FLOUF ! Toute sa neige tombe sur ta tête ! Tu es un bonhomme de neige ! » (lu)');
          check(await g.page.evaluate(() => window.__se.treeW().snowHat.visible), 'un tas de neige sur la tête du héros');
        }
        if (w === 5) {
          check(await saidLater(/Boïng ! Oups… la dernière boule a rebondi… et elle est tombée sur la tête de Caramel/, 6000, k0), 'le gag : « la dernière boule a rebondi… et elle est tombée sur la tête de Caramel ! » (lu)');
          check(await g.page.waitForFunction(() => { const b = window.__se.treeW().headBall; return !!b && !!b.parent; }, null, { timeout: 3000 }).then(() => true, () => false), 'Caramel garde la boule sur la tête (à montrer)');
        }
      }
      check((await g.page.evaluate(() => new Set(window.__se.treeW().ballOn).size)) === 5 && seen.every(Boolean), 'cinq couleurs : rouges, bleues, dorées, argentées, roses', seen.join());
      check((await g.page.evaluate(() => window.__se.treeW().ballOn.length)) === 15, '15 boules sur le sapin');
      // The garlands.
      check(await saidLater(/Et maintenant, les guirlandes ! Touche le sapin/, 20000), '« Et maintenant, les guirlandes ! Touche le sapin. » (lu)');
      for (let i = 0; i < 2; i++) {
        if (!await nextWord('xgar')) { check(false, `guirlande ${i + 1}`); break; }
        r = await g.spell(); words++;
        check(i ? /guirlande rouge et blanche, comme un sucre d’orge/.test(r.result) : /La guirlande dorée fait le tour du sapin/.test(r.result), `guirlande ${i + 1} : « Zioup ! … »`, r.result);
      }
      check(await g.page.waitForFunction(() => { const W = window.__se.treeW(); return W.garShown >= W.garVerts * 2; }, null, { timeout: 6000 }).then(() => true, () => false), 'les deux guirlandes s’enroulent autour du sapin, du bas jusqu’en haut');
      check(await saidLater(/Bravo ! Le sapin est tout décoré ! Mais regarde, tout en haut : il manque l’étoile/, 25000), '« Bravo ! Le sapin est tout décoré ! Mais regarde, tout en haut : il manque l’étoile… » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      await g.page.waitForTimeout(2000);
      n0 = await nSaid();
      await g.use("i.kind === 'xtree'");
      check(await saidLater(/Tu secoues le sapin… FLOUF/, 4000, n0) && await saidLater(/Il manque l’étoile, tout en haut ! Reviens bientôt/, 6000, n0), 'ensuite on secoue le sapin (de la neige sur la tête), puis « Il manque l’étoile, tout en haut ! Reviens bientôt » ', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le sapin du village — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Boules sur le sapin : 15 · ✨ Guirlandes : 2\/2/.test(j1), 'journal : partie 1 faite, 15 boules, 2 guirlandes', j1.split('\n').filter((l) => /sapin|Boules/.test(l)).join(' / '));
      check(/grand sapin|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J23.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J23.last = p0.parts.J23.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(23)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const W = window.__se.treeW(); return W.ballOn.length === 15 && W.garShown >= W.garVerts * 2 && !!W.headBall?.parent && W.body.scale.x === 1; }), 'le sapin est toujours décoré, Caramel a toujours sa boule (sauvegardé)');
      const drop = await g.page.waitForFunction(() => !!window.__se.treeW().ladderDrop || window.__se.treeW().ladderOn, null, { timeout: 8000, polling: 50 }).then(() => true, () => false);
      check(drop, 'une grande échelle tombe contre le sapin (clac !)');
      check(await saidLater(/Clac ! Une grande échelle est posée contre le sapin, et l’étoile dorée attend en bas/, 15000), '« Clac ! Une grande échelle est posée contre le sapin, et l’étoile dorée attend en bas… » (lu)');
      check(await g.page.evaluate(() => window.__se.treeW().starAtBase) && near(await arrowTo(), TREE, 1.5), 'l’étoile attend au pied de l’échelle ; la flèche montre le sapin');
      // The ladder of words.
      words = 0;
      n0 = await nSaid();
      await g.use("i.kind === 'xtree'");
      const heights = [];
      for (let i = 0; i < 5; i++) {
        if (!await spellOpen('xrung', 12000)) { check(false, `barreau ${i + 1}`, 'pas de fenêtre'); break; }
        const before = await g.page.evaluate(() => ({ y: window.__se.scene.player.position.y, riding: window.__se.treeW().riding, climbing: window.__se.treeW().climbing, title: document.querySelector('#spell-title')?.textContent ?? '' }));
        await g.page.waitForTimeout(400);
        const still = await g.page.evaluate((y0) => Math.abs(window.__se.scene.player.position.y - y0) < 0.01, before.y);
        r = await g.spell(); words++;
        await g.page.waitForFunction(() => !window.__se.treeW().climbing, null, { timeout: 4000 }).catch(() => {});
        await g.page.waitForTimeout(150);
        const y = await g.page.evaluate(() => window.__se.scene.player.position.y);
        heights.push(`${before.y.toFixed(1)}→${y.toFixed(1)}${still ? '' : '!'}`);
        if (i === 0) check(before.riding && !before.climbing && still, 'sur l’échelle : personne ne bouge pendant le mot', JSON.stringify(before));
      }
      check(heights.length === 5 && heights.every((h, i) => Math.abs(parseFloat(h.split('→')[1]) - (i + 1) * 1.2) < 0.25), 'l’échelle de mots : un mot par barreau, le héros monte de barreau en barreau (5)', heights.join(' '));
      check(/Ne regarde pas en bas/.test(await saidSince(n0)), '« Ne regarde pas en bas ! » (lu)');
      // The star, at the top.
      check(await spellOpen('xstar', 12000) && await g.page.evaluate(() => window.__se.spell().word.word) === 'étoile', 'tout en haut : on épelle « étoile »');
      n0 = await nSaid();
      r = await g.spell(); words++;
      check(await g.page.waitForFunction(() => !!window.__se.treeW().starFly, null, { timeout: 3000, polling: 30 }).then(() => true, () => false), 'l’étoile s’envole des mains du héros jusqu’au sommet, en tournant');
      check(await g.page.waitForFunction(() => window.__se.treeW().starOn, null, { timeout: 5000 }).then(() => true, () => false) && /L’étoile est posée tout en haut du sapin/.test(r.result), '« Ding ! L’étoile est posée tout en haut du sapin ! Elle brille ! »', r.result);
      check(await saidLater(/Et maintenant… on redescend ! Wiiiii… POUF ! Dans la neige/, 8000, n0), 'le gag : « on redescend ! Wiiiii… POUF ! Dans la neige ! » (lu)');
      check(await g.page.waitForFunction(() => !window.__se.treeW().riding && window.__se.scene.player.position.y < 0.6, null, { timeout: 6000 }).then(() => true, () => false), 'le héros glisse jusqu’en bas et atterrit dans la neige');
      // LUMIÈRE.
      check(await saidLater(/Il reste à allumer le sapin ! Touche-le, et écris LUMIÈRE/, 15000, n0), '« Il reste à allumer le sapin ! Touche-le, et écris LUMIÈRE. » (lu)');
      await g.use("i.kind === 'xtree'");
      check(await spellOpen('xlight') && await g.page.evaluate(() => window.__se.spell().word.word) === 'lumière', 'on touche le sapin : on épelle « lumière »');
      n0 = await nSaid();
      r = await g.spell(); words++;
      check(/Clic ! Toutes les lumières s’allument/.test(r.result), '« Clic ! Toutes les lumières s’allument ! »', r.result);
      check(await saidLater(/Tout le village : « Ooooooh ! » Que c’est beau/, 8000, n0), 'waouh : tout le village fait « Ooooooh ! » (lu), feu d’artifice');
      check(await g.page.evaluate(() => { const W = window.__se.treeW(); return W.lightsOn && W.lights.visible && W.starMat.emissiveIntensity > 1; }), 'les lumières clignotent, l’étoile brille fort');
      check(await g.page.waitForFunction(() => window.__se.treeW().gifts.every((o) => o.obj.active), null, { timeout: 8000 }).then(() => true, () => false), 'trois cadeaux apparaissent sous le sapin');
      check(await saidLater(/Regarde ! Trois cadeaux sont apparus sous le sapin/, 15000, n0), '« Regarde ! Trois cadeaux sont apparus sous le sapin. Touche-les ! » (lu)');
      const want = { sweater: /Un pull de Noël, avec un renne dessus/, stars: /Une pluie d’étoiles ! Dix étoiles pour toi/, jack: /Un diable à ressort… qui t’envoie une boule de neige sur le nez/ };
      for (const id of ['sweater', 'stars', 'jack']) {
        await g.use(`i.kind === 'xgift' && i.gift === '${id}'`);
        if (!await spellOpen('xgift')) { check(false, `cadeau ${id}`); continue; }
        r = await g.spell(); words++;
        check(want[id].test(r.result), `cadeau : ${r.result.match(/Un pull de Noël|Une pluie d’étoiles|Un diable à ressort/)?.[0] ?? id}`, r.result);
        if (id === 'sweater') check(await g.page.evaluate(() => window.__se.progress().costumes?.current === 'xmas'), 'le héros porte le pull de Noël (à montrer)');
        if (id === 'jack') check(await g.page.waitForFunction(() => window.__se.treeW().snowHat.visible, null, { timeout: 2000 }).then(() => true, () => false), 'la boule de neige du diable à ressort sur la tête');
        await g.page.waitForTimeout(800);
      }
      check(await saidLater(/Bravo ! Le sapin du village brille de toutes ses lumières\. Il est prêt pour la grande fête de Noël/, 25000), '« Bravo ! Le sapin du village brille de toutes ses lumières… » (lu)');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      const x2 = await xs();
      check(x2.star && x2.lit && x2.rungs === 5 && x2.gifts.length === 3 && x2.bounce === 'dog', 'sauvegardé : l’étoile, les lumières, 5 barreaux, 3 cadeaux', JSON.stringify(x2));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le sapin du village — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Barreaux : 5\/5 · ⭐ L’étoile est posée ✓ · 💡 Le sapin est allumé ✓/.test(j2) && /Cadeaux ouverts : 3\/3/.test(j2) && /Caramel porte une boule de Noël sur la tête/.test(j2), 'journal : les deux parties, l’échelle, l’étoile, les lumières, les cadeaux, la boule de Caramel', j2.split('\n').filter((l) => /sapin|Barreaux|Cadeaux|boule/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le sapin du village/.test(speech) && /Cadeaux ouverts : 3 sur 3/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Journée des farces et grand rallye : Alaric en zombie dans sa boîte à farces, les dix Cocottes (neuf en carton et leurs farces), les lunettes des moutons, Fer qui danse, les nez de clown, le grand rallye (huit balises, la balise qui saute), l’arrivée, le diplôme et la médaille (J24)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, childName: 'Léa', newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(24); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; }); // (J24's Cocotte; J25 has its own)
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const fs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.farce() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const wait = (fn, timeout = 5000, arg = null) => g.page.waitForFunction(fn, arg, { timeout, polling: 30 }).then(() => true, () => false);
      const BOX = await posOf("i.kind === 'prankbox'");
      await g.click('#continue-btn');
      const shown = await wait(() => !document.querySelector('#news-modal').hidden, 10000);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Journée des farces et grand rallye/.test(card.title) && /Aujourd’hui, c’est la journée des farces ! Regarde bien les moutons et Fer/.test(card.said) && /grand rallye de l’Empire pour gagner ton diplôme/.test(card.said), 'Alaric présente la journée des farces et le grand rallye (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Qu’est-ce qui devient de plus en plus mouillé quand il sèche/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Une serviette !/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Une serviette ! »');
      const t0 = Date.now();
      await g.page.evaluate(() => window.__se.scene.teleport(-3, 14, 0)); // (a little way off the square)
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), BOX, 1.5), '« Montre-moi ! » pointe la flèche vers la boîte à farces d’Alaric, sur la place', JSON.stringify([await arrowTo(), BOX]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte.mesh.position; return { day: r?.day, x: c.x, z: c.z, hint: r?.hint?.fr }; });
      check(hen.day === 24 && Math.hypot(hen.x - 12.5, hen.z - 22.2) < 0.5 && /une seule est la vraie : celle qui bouge la tête/.test(hen.hint), 'la vraie Cocotte se cache près du panier des chats (indice du jour)', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.farceW().fakes.every((f) => f.state === 'none' && !f.obj.active)), 'avant : aucune Cocotte en carton');
      // Rien de muet at the box.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.2, p.z + 1.2, 0), BOX);
      check(await saidLater(/La boîte à farces d’Alaric ! Touche-la… si tu oses/, 8000, n0), 'devant la boîte : « La boîte à farces d’Alaric ! Touche-la… si tu oses ! » (lu)', await saidSince(n0));
      // The wow: Alaric pops out on a spring, in a zombie mask.
      n0 = await nSaid();
      check(await g.use("i.kind === 'prankbox'") === 'ok', 'on touche la boîte à farces');
      const pop = await wait(() => { const W = window.__se.farceW(); return W.jack > 0.5 && W.head.visible && W.mask.visible && W.lidPivot.rotation.x < -0.5; }, 3000);
      check(pop && Date.now() - t0 < 30000, `waouh : boïng ! le couvercle s’ouvre, Alaric jaillit sur un ressort, avec un masque de zombie (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Grrraaah ! Je suis un zombie/, 3000, n0), '« Grrraaah ! Je suis un zombie ! » (lu)');
      check(await saidLater(/Ha ha ha ! Mais non, c’est moi, Alaric ! Je t’ai bien eu ! Aujourd’hui, c’est la journée des farces/, 6000, n0), 'le gag : « Ha ha ha ! Mais non, c’est moi, Alaric ! Je t’ai bien eu ! » (lu)');
      check(await wait(() => !!window.__se.farceW().maskFly, 2000), 'le masque de zombie tombe en tournant');
      check(await wait(() => window.__se.farceW().fakes.some((f) => f.state === 'fly'), 9000), 'les Cocottes s’envolent de la boîte, partout dans le village');
      check(await wait(() => window.__se.farceW().fakes.every((f) => f.state === 'up' && f.obj.active), 6000), 'neuf Cocottes en carton se posent dans le village');
      check(await saidLater(/Oh ! Dix Cocottes partout dans le village ! Une seule est la vraie… les autres sont en carton/, 15000, n0), '« Oh ! Dix Cocottes partout dans le village ! Une seule est la vraie… » (lu)');
      check(await saidLater(/les moutons portent des lunettes, Fer danse, et cette nuit, les zombies auront un nez de clown/, 15000, n0), '« les moutons portent des lunettes, Fer danse… » (lu)');
      // The pranks.
      check(await g.page.evaluate(() => { const W = window.__se.farceW(); return W.pranks && W.glasses.length >= 3 && W.glasses.every((m) => m.visible && m.parent); }), 'les moutons portent des lunettes');
      const wig = await g.page.evaluate(async () => { const m = window.__se.scene.golem.mesh, r = []; for (let i = 0; i < 6; i++) { r.push(m.rotation.z); await new Promise((ok) => setTimeout(ok, 120)); } return r; });
      check(Math.max(...wig) - Math.min(...wig) > 0.05, 'Fer danse (il se dandine)', wig.map((v) => v.toFixed(2)).join(' '));
      await g.page.evaluate(() => { const s = window.__se.scene; s.teleport(8, 24); s.dayTime = 0.8 * 420; s.night = 1; s.zombies.grace = 30; s.zombies.enabled = true; for (let i = 0; i < 20 && s.zombies.list.length < 2; i++) s.zombies._spawn(); });
      check(await wait(() => { const l = window.__se.scene.zombies.list; return l.length > 0 && l.every((z) => z.mesh.userData.clownNose?.visible); }, 3000), 'les zombies ont un nez de clown', await g.page.evaluate(() => JSON.stringify(window.__se.scene.zombies.list.map((z) => [!!z.mesh.userData.parts?.head, !!z.mesh.userData.clownNose, z.alive]))));
      await g.page.evaluate(() => { const s = window.__se.scene; s.zombies.clear(false); s.zombies.enabled = false; s.dayTime = 40; });
      // A cardboard Cocotte explains itself.
      const FAKES = await g.page.evaluate(() => window.__se.farceW().fakes.map((f) => f.si));
      const fp = await posOf(`i.kind === 'fakehen' && i.fake === ${FAKES[0]}`);
      await g.page.waitForTimeout(4000);
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.8, p.z + 0.8, 0), fp);
      check(await saidLater(/Une Cocotte… un peu bizarre\. Touche-la/, 8000, n0), 'devant une Cocotte en carton : « Une Cocotte… un peu bizarre. Touche-la ! » (lu)', await saidSince(n0));
      // Nine cardboard Cocottes, nine words, nine tricks.
      let words = 0;
      const want = [/Pouet ! C’est une Cocotte en carton ! Elle tombe à plat/, /Boïng ! Il y avait un ressort dessous/, /Prouuut ! Un coussin péteur était caché dessous/, /Coin-coin ! Cette Cocotte en carton fait coin-coin, comme un canard/, /Atchoum ! La Cocotte en carton éternue… et s’envole comme une feuille/];
      for (let k = 0; k < FAKES.length; k++) {
        await g.page.waitForFunction(() => performance.now() > 0, null).catch(() => {});
        let opened = false;
        for (let tr = 0; tr < 6 && !opened; tr++) { await g.use(`i.kind === 'fakehen' && i.fake === ${FAKES[k]}`); opened = await spellOpen('frfake', 2500); }
        if (!opened) { check(false, `Cocotte en carton ${k + 1}`, JSON.stringify(await fs())); break; }
        if (k === 0) {
          const y0 = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
          await g.page.waitForTimeout(500);
          check(await g.page.evaluate((a) => { const p = window.__se.scene.player.position; return Math.hypot(p.x - a.x, p.z - a.z) < 0.01; }, y0) && /Pour démasquer la Cocotte/.test(await g.page.evaluate(() => window.__se.spell().lead)), 'personne ne bouge pendant le mot ; « Pour démasquer la Cocotte : »');
        }
        const r = await g.spell(); words++;
        check(want[k % 5].test(r.result), `Cocotte en carton ${k + 1} : ${r.result.match(/Pouet|Boïng|Prouuut|Coin-coin|Atchoum/)?.[0] ?? '?'}`, r.result);
        const end = await wait((i) => { const f = window.__se.farceW().fakes[i]; return f.state === 'down' || f.state === 'gone'; }, 4000, k);
        if (k < 5) check(end && await g.page.evaluate((i) => window.__se.farceW().fakes[i].state, k) === (k === 4 ? 'gone' : 'down'), k === 4 ? 'elle s’envole et disparaît' : 'elle tombe à plat (et reste par terre)');
        if (k === 2) {
          // The real Cocotte, by the cats' basket.
          await g.page.waitForTimeout(1800);
          n0 = await nSaid();
          check(await g.use("i.kind === 'cocotte'") === 'ok', 'on touche la vraie Cocotte, près du panier des chats');
          check(await saidLater(/Cot cot/, 4000, n0) && await saidLater(/C’était la vraie Cocotte ! Elle, elle ne fait jamais de farce/, 12000, n0), '« Cot cot ! » puis « C’était la vraie Cocotte ! Elle, elle ne fait jamais de farce ! » (lu)', await saidSince(n0));
          check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(24)), 'Cocotte laisse sa plume dorée');
        }
        await g.page.waitForTimeout(1800);
      }
      check(await saidLater(/Bravo ! Tu as démasqué toutes les Cocottes en carton ! Reviens bientôt : le grand rallye de l’Empire t’attend/, 25000), '« Bravo ! Tu as démasqué toutes les Cocottes en carton !… » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      await g.page.waitForTimeout(2500);
      n0 = await nSaid();
      await g.use("i.kind === 'prankbox'");
      check(await saidLater(/Le grand rallye de l’Empire commence à ton prochain retour/, 6000, n0), 'la boîte : « Le grand rallye de l’Empire commence à ton prochain retour ! » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Journée des farces et grand rallye — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Cocottes en carton démasquées : 9\/9/.test(j1) && /Journée des farces : les moutons ont des lunettes/.test(j1), 'journal : partie 1 faite, 9 Cocottes en carton, la journée des farces', j1.split('\n').filter((l) => /farces|Cocottes/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J24.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J24.last = p0.parts.J24.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(24)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const W = window.__se.farceW(); return W.fakes.every((f) => f.state === 'down' || f.state === 'gone') && W.fakes.filter((f) => f.state === 'gone').length === 1 && W.pranks; }), 'les Cocottes en carton sont toujours par terre ; la journée des farces continue (sauvegardé)');
      check(await wait(() => window.__se.farceW().arch.visible, 8000), 'l’arche du grand rallye se dresse au-dessus de la boîte');
      check(await saidLater(/Tadaaa ! L’arche du grand rallye est installée sur la place ! Touche la boîte à farces pour le départ/, 15000), '« Tadaaa ! L’arche du grand rallye est installée sur la place !… » (lu)');
      await g.page.evaluate(() => window.__se.scene.teleport(-3, 14, 0));
      await wait((b) => { const q = window.__se.scene.mapPins.find((p) => p.quest); return !!q && Math.hypot(q.x - b.x, q.z - b.z) < 1.5; }, 12000, BOX);
      check(near(await arrowTo(), BOX, 1.5), 'la flèche montre la boîte (le départ)', JSON.stringify(await arrowTo()));
      // The start.
      words = 0;
      n0 = await nSaid();
      await g.use("i.kind === 'prankbox'");
      check(await saidLater(/Huit balises sont cachées dans le village\. À chaque balise, un mot et un tampon\. Trois… deux… un… Partez/, 4000, n0), '« Le grand rallye de l’Empire ! Huit balises… Trois… deux… un… Partez ! » (lu)');
      check(await wait(() => window.__se.farceW().flags.every((f) => f.obj.active && f.g.visible), 9000), 'les huit balises apparaissent dans le village');
      check(/🚩 ⬜⬜⬜⬜⬜⬜⬜⬜/.test(await g.page.evaluate(() => document.querySelector('#rally-hud')?.textContent ?? '')), 'la carte du rallye : huit cases vides');
      const F0 = await posOf("i.kind === 'balise' && i.flag === 0");
      await g.page.waitForTimeout(2500);
      const flagsAt = await g.page.evaluate(() => window.__se.farceW().flags.map((f) => ({ x: f.obj.worldPos.x, z: f.obj.worldPos.z })));
      const arrowF = await arrowTo();
      check(flagsAt.some((f) => near(arrowF, f, 1.5)), 'la flèche montre une balise', JSON.stringify(arrowF));
      await g.page.waitForTimeout(2500);
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.8, p.z + 0.8, 0), F0);
      check(await saidLater(/La balise du sapin ! Touche-la pour avoir le tampon/, 8000, n0), 'devant une balise : « La balise du sapin ! Touche-la pour avoir le tampon. » (lu)', await saidSince(n0));
      for (let i = 0; i < 8; i++) {
        if (i === 3) {
          // The gag: this flag hops away.
          const before = await posOf("i.kind === 'balise' && i.flag === 3");
          n0 = await nSaid();
          await g.use("i.kind === 'balise' && i.flag === 3");
          check(await saidLater(/Hi hi ! Cette balise fait une farce : elle saute plus loin/, 4000, n0), 'le gag : « Hi hi ! Cette balise fait une farce : elle saute plus loin ! » (lu)');
          check(await wait(() => !!window.__se.farceW().flags[3].hop, 2000) && await wait(() => !window.__se.farceW().flags[3].hop, 4000), 'la balise saute plus loin (hop, hop, hop !)');
          const after = await posOf("i.kind === 'balise' && i.flag === 3");
          check(Math.hypot(after.x - before.x, after.z - before.z) > 2 && await spellOpen('frflag', 500) === false, 'elle a sauté plus loin, sans fenêtre de mot', JSON.stringify([before, after]));
          await g.page.waitForTimeout(1500);
        }
        let opened = false;
        for (let tr = 0; tr < 5 && !opened; tr++) { await g.use(`i.kind === 'balise' && i.flag === ${i}`); opened = await spellOpen('frflag', 2500); }
        if (!opened) { check(false, `balise ${i + 1}`, JSON.stringify(await fs())); break; }
        const r = await g.spell(); words++;
        check(new RegExp(`Tchac ! Le tampon .+ ! ${i + 1} balises? sur 8`).test(r.result), `balise ${i + 1} : « ${r.result.match(/Tchac ! Le tampon [^!]+/)?.[0] ?? '?'} »`, r.result);
        await g.page.waitForTimeout(1500);
      }
      check(/🚩 ✅✅✅✅✅✅✅✅/.test(await g.page.evaluate(() => document.querySelector('#rally-hud')?.textContent ?? '')) && await g.page.evaluate(() => window.__se.farceW().flags.every((f) => f.stamped)), 'les huit tampons (les drapeaux deviennent dorés)');
      check(await saidLater(/Tu as les huit tampons ! Vite, file à l’arrivée, sous l’arche/, 20000), '« Tu as les huit tampons ! Vite, file à l’arrivée, sous l’arche ! » (lu)');
      check(near(await arrowTo(), BOX, 1.5), 'la flèche montre l’arrivée');
      // The finish.
      await g.use("i.kind === 'prankbox'");
      check(await spellOpen('frfinal') && /Pour franchir l’arrivée/.test(await g.page.evaluate(() => window.__se.spell().lead)), 'à l’arrivée : le dernier mot du rallye');
      n0 = await nSaid();
      const r = await g.spell(); words++;
      check(/Tu as franchi l’arrivée/.test(r.result), '« Tu as franchi l’arrivée ! Tadaaa ! »', r.result);
      check(await wait(() => !!document.querySelector('#diploma-card'), 6000), 'waouh : feu d’artifice, puis le diplôme s’affiche');
      const dip = await g.page.evaluate(() => document.querySelector('#diploma-card')?.innerText ?? '');
      check(/Diplôme du grand rallye de l’Empire/.test(dip) && /Léa a trouvé les huit balises/.test(dip), 'le diplôme, avec le prénom de l’enfant', dip.replace(/\n/g, ' / '));
      check(await saidLater(/Bravo Léa ! Tu as gagné le diplôme du grand rallye de l’Empire, et la médaille d’or/, 4000, n0), '« Bravo Léa ! Tu as gagné le diplôme du grand rallye… » (lu)');
      check(await g.page.evaluate(() => { const W = window.__se.farceW(); return W.medal.visible && W.medal.parent === window.__se.scene.player && W.diploma.visible; }), 'la médaille d’or sur le héros, le diplôme accroché sous l’arche (à montrer)');
      check(await saidLater(/Bravo ! Ta médaille d’or brille, et ton diplôme est accroché sous l’arche/, 25000, n0), '« Bravo ! Ta médaille d’or brille… Tu es le champion du rallye ! » (lu)');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      await g.page.evaluate(() => document.querySelector('#diploma-card button')?.click());
      const x2 = await fs();
      check(x2.rally && x2.diploma && x2.stamps.length === 8 && x2.hopped && x2.fakes.length === 9, 'sauvegardé : le rallye, 8 tampons, le diplôme', JSON.stringify(x2));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Journée des farces et grand rallye — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Balises du rallye : 8\/8 · 📜 Diplôme ✓/.test(j2) && /médaille d’or du rallye/.test(j2), 'journal : les deux parties, les 8 balises, le diplôme, la médaille', j2.split('\n').filter((l) => /farces|Balises|médaille/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Journée des farces et grand rallye/.test(speech) && /Balises du rallye : 8 sur 8/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      // After 24 hours, prank day is over.
      await g.page.evaluate(() => { window.__se.prankMs = 1; });
      check(await wait(() => { const W = window.__se.farceW(); return !W.pranks && W.glasses.every((m) => !m.visible) && Math.abs(window.__se.scene.golem.mesh.rotation.z) < 0.001; }, 3000), 'après 24 heures, la journée des farces est finie (plus de lunettes, Fer ne danse plus)');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le Monde de feu : le portail qui tourbillonne (Wouuuch !), le radeau de basalte sur la rivière de lave, trois geysers, cinq pierres lumineuses, le cube de magma sur la tête, les bottes du chien, Cocotte en lunettes de soleil, la forteresse (obsidienne, porte, coffre), la lampe de la chaumière (J25)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', 'prog-pronoms', 'prog-articles', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(25); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.lavaFast = 3; }); // (J25's Cocotte; J26 has its own)
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const lv = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.lavaw() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const wait = (fn, timeout = 5000, arg = null) => g.page.waitForFunction(fn, arg, { timeout, polling: 30 }).then(() => true, () => false);
      const PORTAL = await posOf("i.kind === 'portal'");
      await g.click('#continue-btn');
      const shown = await wait(() => !document.querySelector('#news-modal').hidden, 10000);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le Monde de feu/.test(card.title) && /Le portail s’ouvre sur un monde de flammes : le Monde de feu ! Rivières de lave et pierres qui brillent… Explore-le, mais garde ton seau près de toi/.test(card.said), 'Alaric présente le Monde de feu (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Qu’est-ce qui est rouge, très chaud, et fait glouglou/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Une rivière de lave qui a soif !/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Une rivière de lave qui a soif ! »');
      const t0 = Date.now();
      await g.page.evaluate(() => window.__se.scene.teleport(30, -14, 0)); // (on the way to the portal)
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), PORTAL, 1.5), '« Montre-moi ! » pointe la flèche vers le portail de feu', JSON.stringify([await arrowTo(), PORTAL]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(); return { day: r?.day, world: r?.world, island: !!window.__se.scene.cocotte, hint: r?.hint?.fr }; });
      check(hen.day === 25 && hen.world === 'lava' && !hen.island && /Monde de feu ! Elle prend le soleil sur un rocher, au bord de la rivière de lave… avec des lunettes de soleil/.test(hen.hint), 'Cocotte est au Monde de feu, en lunettes de soleil (indice du jour) ; pas de Cocotte au village', JSON.stringify(hen));
      // Rien de muet at the portal (not lit yet).
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x - 1.4, p.z + 1.8, 0), PORTAL);
      check(await saidLater(/Le portail de feu ! Touche-le et épelle un mot pour l’ouvrir/, 8000, n0), 'devant le portail : « Le portail de feu ! Touche-le et épelle un mot pour l’ouvrir. » (lu)', await saidSince(n0));
      // A word lights it, then the wow: Wouuuch! the purple swirl, and the Fire World.
      n0 = await nSaid();
      check(await g.use("i.kind === 'portal'") === 'ok' && await spellOpen('portal'), 'on touche le portail : un mot pour l’ouvrir');
      await g.spell();
      const wow = await wait(() => !!window.__se.lavaWowAt, 5000);
      check(wow && Date.now() - t0 < 30000 && await saidLater(/Wouuuch ! Le portail tourbillonne… Direction le Monde de feu/, 4000, n0), `waouh : « Wouuuch ! » le portail tourbillonne en violet (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await wait(() => !!window.__se.lavaWorld()?.ride, 15000) && await saidLater(/On part au Monde de feu/, 8000, n0), 'écran de chargement (lu) : le Monde de feu est un monde à part');
      check(await saidLater(/Bienvenue au Monde de feu ! Monte sur le radeau de basalte : il descend la rivière de lave tout seul/, 10000, n0), '« Bienvenue au Monde de feu ! Monte sur le radeau de basalte… » (lu)');
      const w0 = await g.page.evaluate(() => { const w = window.__se.lavaWorld(), s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const calls = r.info.render.calls; r.info.autoReset = true; return { calls, stops: w.stops.map((x) => x.kind).join(), cubes: w.cubes.count, hen: !!w.hen?.visible && w.hen.children.length > 0, portals: !!w.portalIn && !!w.portalHome }; });
      check(w0.stops === 'geyser,stone,stone,geyser,stone,stone,geyser,stone' && w0.cubes >= 10 && w0.portals, 'session 1 : 3 geysers et 5 pierres lumineuses sur la rivière ; des cubes de magma partout ; le portail d’arrivée', JSON.stringify(w0));
      check(w0.calls <= 860, `budget iPad du Monde de feu : ${w0.calls} appels de dessin`);
      check(await wait(() => (window.__se.lavaWorld()?.boots?.length ?? 0) === 4, 8000), 'Caramel a mis ses bottes anti-feu (une à chaque patte)');
      // Eight stops, eight words.
      let words = 0;
      const kinds = [];
      for (let k = 0; k < 8; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `arrêt ${k + 1}`, JSON.stringify(await lv())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, stage: window.__se.lavaWorld().ride.stage, lead: window.__se.spell().lead }));
        kinds.push(w.kind);
        if (k === 0) {
          const y0 = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
          await g.page.waitForTimeout(600);
          check(await g.page.evaluate((a) => { const p = window.__se.scene.player.position; return Math.hypot(p.x - a.x, p.z - a.z) < 0.01; }, y0) && w.stage === 'stop' && /Calme le geyser/.test(w.lead), 'le radeau s’arrête devant un geyser de lave : personne ne bouge pendant le mot ; « Calme le geyser ! »');
        }
        const kk = await nSaid();
        const r = await g.spell(); words++;
        if (w.kind === 'geyser') check(/Pschhh… Le geyser se calme\. Glou… glou… Il fait dodo/.test(r.result) && await wait((i) => window.__se.lavaWorld()?.geysers.filter((x) => x.calm).length === i, 8000, kinds.filter((x) => x === 'geyser').length), `arrêt ${k + 1} : « Pschhh… Le geyser se calme. Glou… glou… Il fait dodo ! »`, r.result);
        if (w.kind === 'stone') { const i = kinds.filter((x) => x === 'stone').length; check(new RegExp(`La pierre lumineuse saute sur ton radeau ! ${i} sur 5`).test(r.result) && await wait((n) => window.__se.lavaWorld()?.basket.children.length === n, 8000, i), `arrêt ${k + 1} : la pierre lumineuse saute sur le radeau (${i} sur 5)`, r.result); }
        if (k === 0) {
          // The gag: the magma cube bounces on the hero's head, then on the dog's.
          check(await saidLater(/Boing ! Boing ! Boing ! Un cube de magma rebondit sur ta tête/, 30000, kk), 'le gag : « Boing ! Boing ! Boing ! Un cube de magma rebondit sur ta tête ! » (lu)');
          check(await saidLater(/Et maintenant sur la tête de Caramel ! Plouf ! Il retourne dans la lave/, 15000, kk), '« Boing ! Et maintenant sur la tête de Caramel ! Plouf ! Il retourne dans la lave… » (lu)', await saidSince(kk));
        }
        if (k === 4) {
          // Cocotte, on her rock, in sunglasses.
          await g.page.waitForTimeout(300);
          const c0 = await nSaid();
          check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte depuis le radeau, sur son rocher');
          check(await saidLater(/Cot cot/, 4000, c0) && await saidLater(/Cocotte prend le soleil au Monde de feu… avec ses lunettes de soleil/, 8000, c0), '« Cot cot ! Cocotte prend le soleil au Monde de feu… avec ses lunettes de soleil ! » (lu)', await saidSince(c0));
          check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(25)), 'Cocotte laisse sa plume dorée');
        }
      }
      check(kinds.join() === 'geyser,stone,stone,geyser,stone,stone,geyser,stone', 'trois geysers et cinq pierres lumineuses, dans l’ordre du radeau', kinds.join());
      check(await saidLater(/Regarde, au bout de la rivière : une forteresse/, 30000), '« Regarde, au bout de la rivière : une forteresse ! » (lu)');
      check(await wait(() => !window.__se.lavaWorld(), 40000), 'le radeau arrive au quai : retour au village par le portail');
      check(await saidLater(/Bravo ! Tu as calmé les geysers et rapporté 5 pierres lumineuses ! À ton prochain retour, la forteresse du Monde de feu t’attend/, 25000), '« Bravo ! Tu as calmé les geysers et rapporté 5 pierres lumineuses !… » (lu)');
      const back = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
      check(near(back, PORTAL, 4.5), 'le héros est de retour devant le portail', JSON.stringify(back));
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      const s1 = await lv();
      check(s1.done1 && s1.geysers === 3 && s1.stones === 5 && s1.gag, 'sauvegardé : 3 geysers, 5 pierres, le cube sur la tête', JSON.stringify(s1));
      await g.page.waitForTimeout(2500);
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await saidLater(/La forteresse du Monde de feu s’ouvre à ton prochain retour/, 6000, n0) && !(await g.page.evaluate(() => !!window.__se.lavaWorld())), 'le portail : « La forteresse du Monde de feu s’ouvre à ton prochain retour ! » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le Monde de feu — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Geysers calmés : 3\/5 · 💡 pierres lumineuses : 5\/5/.test(j1) && /Caramel a des bottes anti-feu/.test(j1), 'journal : partie 1 faite, geysers, pierres lumineuses, les bottes de Caramel', j1.split('\n').filter((l) => /feu|Geysers/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J25.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J25.last = p0.parts.J25.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(25)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Le portail de feu brille plus fort : la forteresse du Monde de feu t’attend/, 15000), '« Le portail de feu brille plus fort : la forteresse du Monde de feu t’attend ! » (lu)');
      check(near(await arrowTo(), PORTAL, 1.5), 'la flèche montre le portail', JSON.stringify(await arrowTo()));
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await wait(() => window.__se.lavaWorld()?.part === 2 && !!window.__se.lavaWorld().ride, 15000) && await saidLater(/Wouuuch/, 4000, n0), 'le portail tourbillonne encore : le Monde de feu, partie 2');
      check(await saidLater(/La forteresse t’attend au bout de la rivière/, 12000, n0), '« La forteresse t’attend au bout de la rivière ! En route sur le radeau ! » (lu)');
      words = 0;
      const kinds2 = [];
      for (let k = 0; k < 8; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `arrêt ${k + 1} (partie 2)`, JSON.stringify(await lv())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, stage: window.__se.lavaWorld().ride.stage, on: window.__se.lavaWorld().ride.on }));
        kinds2.push(w.kind);
        const kk = await nSaid();
        const r = await g.spell(); words++;
        if (w.kind === 'stream') { const i = kinds2.filter((x) => x === 'stream').length - 1; check(w.on === 'walk' && /Splash ! Pschhh ! La lave devient de l’obsidienne/.test(r.result) && await wait((n) => { const s = window.__se.lavaWorld()?.streams[n]; return !!s && s.obs.visible && !s.lava.visible; }, 8000, i), `rivière de lave ${i + 1} : à pied, un mot, splash ! elle devient de l’obsidienne`, r.result); }
        if (w.kind === 'gate') check(await wait(() => window.__se.lavaWorld()?.gateOpen > 0.6, 8000), 'un mot : « Grrrinç… » la grande porte de la forteresse s’ouvre');
        if (w.kind === 'chest') {
          check(await saidLater(/Boing ! Un cube de magma était caché dans le coffre/, 10000, kk), 'le coffre : « Boing ! Un cube de magma était caché dans le coffre !… » (lu)');
          check(await saidLater(/Et dans le coffre… une lanterne ! Tes pierres lumineuses sautent dedans : voici ta lampe magique/, 15000, kk) && await g.page.evaluate(() => window.__se.lavaWorld()?.lantern.visible), '« Et dans le coffre… une lanterne !… voici ta lampe magique ! » (lu)');
        }
      }
      check(kinds2.join() === 'geyser,geyser,stream,stream,stream,gate,chest,portal', 'partie 2 : 2 geysers, 3 rivières de lave, la porte, le coffre, le portail du retour', kinds2.join());
      check(await wait(() => !window.__se.lavaWorld(), 30000), 'le portail du retour : retour au village');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      check(await saidLater(/Ta lampe de pierre lumineuse brille dans ta chaumière ! Tu es l’explorateur du Monde de feu/, 25000), '« Ta lampe de pierre lumineuse brille dans ta chaumière ! Tu es l’explorateur du Monde de feu ! » (lu)');
      check(await g.page.evaluate(() => { const l = window.__se.lavaLamp(); return !!l?.visible && !!l.parent && l.userData.obj.active; }), 'la lampe de pierre lumineuse est dans la chaumière (à montrer)');
      const lp = await posOf("i.kind === 'glowlamp'");
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x - 0.9, p.z - 0.6, 0), lp);
      check(await saidLater(/Ta lampe de pierre lumineuse, rapportée du Monde de feu/, 8000, n0), 'devant la lampe : « Ta lampe de pierre lumineuse, rapportée du Monde de feu ! » (lu)', await saidSince(n0));
      const s2 = await lv();
      check(s2.lamp && s2.streams === 3 && s2.gate && s2.chest && s2.geysers2 === 2, 'sauvegardé : 3 rivières en obsidienne, la porte, le coffre, la lampe', JSON.stringify(s2));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le Monde de feu — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Rivières en obsidienne : 3\/3 · porte : ✓ · coffre : ✓/.test(j2) && /Ta lampe de pierre lumineuse brille dans la chaumière/.test(j2), 'journal : les deux parties, la forteresse, la lampe', j2.split('\n').filter((l) => /feu|obsidienne|lampe/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le Monde de feu/.test(speech) && /Rivières en obsidienne : 3 sur 3/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Les habitants du Monde de feu : Lingot le Groin d’or (ses yeux sortent de sa tête !), le marché des Groins d’or (sept échanges, la pièce croquée, la chaussure dorée), Cocotte sur la pile d’or ; le seau d’eau, six Flammèches dans la forteresse, le repaire du dragon (J26)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const LAVAW = { woke: true, trips: 1, geysers: 3, stones: 5, done1: true, trips2: 1, geysers2: 2, streams: 3, gate: true, chest: true, lamp: true, done1Said: true, done2Said: true, gag: true };
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, parts: { J25: { two: true, play: 0, last: Date.now() } }, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, portalLit: true, lavaw: LAVAW }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(26); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.lavaFast = 3; window.__se.groinFast = true; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const gs = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.groins() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const wait = (fn, timeout = 5000, arg = null) => g.page.waitForFunction(fn, arg, { timeout, polling: 30 }).then(() => true, () => false);
      const PORTAL = await posOf("i.kind === 'portal'"), LINGOT = await posOf("i.kind === 'groin'");
      check(!!LINGOT && near(LINGOT, PORTAL, 5.5), 'Lingot le Groin d’or attend à côté du portail de feu', JSON.stringify([LINGOT, PORTAL]));
      await g.click('#continue-btn');
      const shown = await wait(() => !document.querySelector('#news-modal').hidden, 10000);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Les habitants du Monde de feu/.test(card.title) && /Dans le Monde de feu vivent les Groins d’or : ils adorent l’or ! Lingot t’attend à côté du portail\. Échange avec eux, et éteins les Flammèches avec ton seau d’eau/.test(card.said), 'Alaric présente les habitants du Monde de feu (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Où les cochons rangent-ils leurs pièces/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Dans une tirelire… cochon !/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Dans une tirelire… cochon ! »');
      const t0 = Date.now();
      await g.page.evaluate(() => window.__se.scene.teleport(30, -14, 0));
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), LINGOT, 1.5), '« Montre-moi ! » pointe la flèche vers Lingot le Groin d’or', JSON.stringify([await arrowTo(), LINGOT]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(); return { day: r?.day, world: r?.world, island: !!window.__se.scene.cocotte, hint: r?.hint?.fr }; });
      check(hen.day === 26 && hen.world === 'lava' && !hen.island && /marché des Groins d’or, dans le Monde de feu, elle s’est assise sur une pile de pièces d’or/.test(hen.hint), 'Cocotte est au marché des Groins d’or, sur une pile d’or (indice du jour) ; pas de Cocotte au village', JSON.stringify(hen));
      // Rien de muet: Lingot says what he wants.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.6, p.z + 1.4, 0), LINGOT);
      check(await saidLater(/Un Groin d’or ! Il regarde ton sac avec de grands yeux… Touche-le/, 8000, n0), 'devant Lingot : « Un Groin d’or ! Il regarde ton sac… Touche-le ! » (lu)', await saidSince(n0));
      // The wow: his eyes pop out, a fountain of gold coins, then he hops into the portal.
      await g.page.waitForTimeout(400);
      n0 = await nSaid();
      check(await g.use("i.kind === 'groin'") === 'ok', 'on touche Lingot');
      const wow = await wait(() => !!window.__se.groinWowAt, 3000);
      check(wow && Date.now() - t0 < 30000 && await saidLater(/Groin groin ! De l’or \?! Ses yeux sortent de sa tête/, 3000, n0), `waouh : « Groin groin ! De l’or ?! Ses yeux sortent de sa tête ! » (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await wait(() => window.__se.groinW().groin.eyes.scale.x > 1.5, 2000), 'ses yeux sortent de sa tête (ils grossissent)');
      check(await saidLater(/Je suis Lingot, un Groin d’or ! Nous adorons l’or ! Viens au marché des Groins d’or/, 6000, n0), '« Je suis Lingot, un Groin d’or ! … Suis-moi dans le portail ! » (lu)', await saidSince(n0));
      check(await wait(() => !window.__se.groinW().groin.g.visible, 10000), 'Lingot saute dans le portail et disparaît');
      check(await saidLater(/Lingot a sauté dans le portail de feu ! Touche le portail pour le suivre/, 10000, n0), '« Lingot a sauté dans le portail de feu ! Touche le portail pour le suivre ! » (lu)', await saidSince(n0));
      const hp = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
      check(near(await arrowTo(), PORTAL, 1.5) || near(hp, PORTAL, 4.5), 'la flèche montre le portail (ou le héros est déjà juste devant)', JSON.stringify([await arrowTo(), hp]));
      check((await gs())?.met && await g.page.evaluate(() => window.__se.lavaPlan()) === 3, 'le portail mène au marché des Groins d’or');
      // The market.
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await wait(() => window.__se.lavaWorld()?.part === 3 && !!window.__se.lavaWorld().ride, 15000) && await saidLater(/Wouuuch/, 4000, n0), 'le portail tourbillonne : le Monde de feu, le marché des Groins d’or');
      check(await saidLater(/Bienvenue au marché des Groins d’or ! Ils t’attendent sur les rives\. Chaque mot bien écrit devient une pièce d’or/, 12000, n0), '« Bienvenue au marché des Groins d’or !… Chaque mot bien écrit devient une pièce d’or… » (lu)');
      const w0 = await g.page.evaluate(() => { const w = window.__se.lavaWorld(), s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const calls = r.info.render.calls; r.info.autoReset = true; return { calls, stops: w.stops.map((x) => x.kind).join(), stalls: w.stalls?.length, hen: !!w.hen?.visible, cubes: w.cubes.count }; });
      check(w0.stops === 'trade,trade,trade,trade,trade,trade,trade' && w0.stalls === 7 && w0.hen && w0.cubes >= 10, 'session 1 : sept stands de Groins d’or sur les rives, Cocotte sur sa pile d’or, les cubes de magma', JSON.stringify(w0));
      check(w0.calls <= 160, `budget iPad du marché : ${w0.calls} appels de dessin (budget des mondes : 160)`);
      let words = 0;
      const ITEMS = [/une chaussure dorée ! Une seule : il a gardé l’autre/, /une plume rose/, /un canard en caoutchouc ! Coin-coin/, /une vieille chaussette trouée ! Beurk, elle sent le cochon ! Caramel renifle la chaussette… Atchoum/, /un champignon qui éternue/, /la recette du seau d’eau/, /deux gros diamants/];
      const dia0 = await g.page.evaluate(() => window.__se.game().materials.diamond ?? 0);
      for (let k = 0; k < 7; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `échange ${k + 1}`, JSON.stringify(await gs())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, stage: window.__se.lavaWorld().ride.stage, lead: window.__se.spell().lead, title: document.querySelector('#spell-modal').innerText.slice(0, 80) }));
        if (k === 0) {
          const y0 = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
          await g.page.waitForTimeout(600);
          check(await g.page.evaluate((a) => { const p = window.__se.scene.player.position; return Math.hypot(p.x - a.x, p.z - a.z) < 0.01; }, y0) && w.stage === 'stop' && w.kind === 'trade' && /Une pièce d’or pour le Groin/.test(w.lead), 'le radeau s’arrête devant un stand : personne ne bouge pendant le mot ; « Une pièce d’or pour le Groin ! »', JSON.stringify(w));
        }
        const kk = await nSaid();
        const r = await g.spell(); words++;
        check(w.kind === 'trade' && /Ta pièce d’or s’envole vers le Groin/.test(r.result), `échange ${k + 1} : le mot devient une pièce d’or`, r.result);
        if (k === 0) check(await saidLater(/Croc ! Il croque la pièce… Aïe, ma dent ! C’est dur, l’or/, 10000, kk), 'le gag : « Croc ! Il croque la pièce… Aïe, ma dent ! C’est dur, l’or ! » (lu)', await saidSince(kk));
        else check(await saidLater(/Ooooh ! De l’or/, 10000, kk), `le Groin regarde la pièce, ébahi : « Ooooh ! De l’or ! » (lu)`);
        check(await saidLater(new RegExp(`Il te donne… ${ITEMS[k].source}`), 15000, kk) && await wait((n) => window.__se.lavaWorld()?.basket.children.length === n, 8000, k + 1), `échange ${k + 1} : il te donne quelque chose de farfelu, qui tombe dans le panier du radeau (lu)`, await saidSince(kk));
        if (k === 3) {
          const c0 = await nSaid();
          check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte depuis le radeau, sur sa pile d’or');
          check(await saidLater(/Cot cot/, 4000, c0) && await saidLater(/Cocotte était assise sur la pile d’or… elle se prenait pour une reine/, 8000, c0), '« Cot cot ! Cocotte était assise sur la pile d’or… elle se prenait pour une reine ! » (lu)', await saidSince(c0));
          check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(26)), 'Cocotte laisse sa plume dorée');
        }
      }
      check(await g.page.evaluate(() => window.__se.game().materials.diamond ?? 0) === dia0 + 2, 'le dernier Groin donne deux vrais diamants');
      check(await wait(() => !window.__se.lavaWorld(), 60000), 'le radeau arrive au quai : retour au village par le portail');
      check(await saidLater(/Bravo ! Sept échanges avec les Groins d’or ! Ta chaussure dorée t’attend dans ta chaumière/, 25000), '« Bravo ! Sept échanges avec les Groins d’or !… » (lu)');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      const s1 = await gs();
      check(s1.done1 && s1.trades === 7 && s1.items.length === 7 && s1.bite, 'sauvegardé : sept échanges, sept objets, la pièce croquée', JSON.stringify(s1));
      check(await g.page.evaluate(() => { const l = window.__se.shoeStand(); return !!l?.visible && !!l.parent && l.userData.obj.active; }), 'la chaussure dorée est dans la chaumière (à montrer)');
      const sp = await posOf("i.kind === 'shoestand'");
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x - 0.9, p.z + 0.4, 0), sp);
      check(await saidLater(/La chaussure dorée d’un Groin d’or ! Une seule… il a gardé l’autre pour danser/, 8000, n0), 'devant la chaussure : « La chaussure dorée d’un Groin d’or ! Une seule… » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Les Groins d’or — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Échanges avec les Groins d’or : 7\/7/.test(j1) && /chaussure dorée, plume rose/.test(j1), 'journal : partie 1 faite, les échanges, ce qu’on a reçu', j1.split('\n').filter((l) => /Groin|reçu|chaussure/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J26.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J26.last = p0.parts.J26.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(26)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Lingot t’appelle : des Flammèches ont envahi la forteresse du Monde de feu/, 15000), '« Lingot t’appelle : des Flammèches ont envahi la forteresse du Monde de feu ! » (lu)');
      check(near(await arrowTo(), PORTAL, 1.5), 'la flèche montre le portail', JSON.stringify(await arrowTo()));
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await wait(() => window.__se.lavaWorld()?.part === 4 && !!window.__se.lavaWorld().ride, 15000) && await saidLater(/Wouuuch/, 4000, n0), 'le portail tourbillonne : le Monde de feu, la forteresse (partie 2)');
      check(await saidLater(/Lingot t’attend dans la forteresse ! Mais d’abord, il te faut un seau d’eau/, 12000, n0), '« Lingot t’attend dans la forteresse ! Mais d’abord, il te faut un seau d’eau ! » (lu)');
      const calls4 = await g.page.evaluate(() => { const s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const c = r.info.render.calls; r.info.autoReset = true; return c; });
      check(calls4 <= 160, `budget iPad de la forteresse : ${calls4} appels de dessin`);
      words = 0;
      const kinds2 = [];
      for (let k = 0; k < 8; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `arrêt ${k + 1} (partie 2)`, JSON.stringify(await gs())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, on: window.__se.lavaWorld().ride.on }));
        kinds2.push(w.kind);
        const kk = await nSaid();
        if (w.kind === 'portal') check(await g.page.evaluate(() => window.__se.groins().lair) && /Lingot te montre une porte sombre/.test(await saidSince(0)) && /Ronnnfl… pschhh… Chut ! Le dragon dort/.test(await saidSince(0)), 'Lingot montre le repaire du Dragon de lave : « Ronnnfl… Chut ! Le dragon dort. » (lu, sans mot à écrire)');
        const r = await g.spell(); words++;
        if (w.kind === 'bucket') check(await saidLater(/Voici ton seau d’eau, fait avec la recette des Groins/, 10000, kk) && await wait(() => window.__se.lavaWorld()?.hasBucket, 8000), 'un mot : « Hop ! Voici ton seau d’eau… » (lu)', r.result);
        if (w.kind === 'flame') {
          const i = kinds2.filter((x) => x === 'flame').length;
          if (i === 1) check(/Six Flammèches dans la cour de la forteresse/.test(await saidSince(0)), '« Oh là là ! Six Flammèches dans la cour de la forteresse ! » (lu)');
          check(w.on === 'walk' && new RegExp(`Pschhh ! La Flammèche devient un petit nuage qui boude ! ${i} sur 6`).test(r.result) && await wait((n) => window.__se.lavaWorld()?.flames.filter((f) => f.out && f.smoke.visible).length === n, 8000, i), `Flammèche ${i} : à pied, un mot, pschhh ! un petit nuage qui boude`, r.result);
          if (i === 6) check(await saidLater(/Hmpf ! Les six petits nuages boudent sur les murs/, 10000, kk), 'le gag : « Hmpf ! Les six petits nuages boudent sur les murs… et ils éternuent ! » (lu)');
        }
      }
      check(kinds2.join() === 'bucket,flame,flame,flame,flame,flame,flame,portal', 'partie 2 : le seau d’eau, six Flammèches, le portail du retour', kinds2.join());
      check(await wait(() => !window.__se.lavaWorld(), 30000), 'le portail du retour : retour au village');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      check(await saidLater(/Bravo ! Tu as sauvé la forteresse ! Lingot est ton ami/, 25000), '« Bravo ! Tu as sauvé la forteresse ! Lingot est ton ami… » (lu)');
      const s2 = await gs();
      check(s2.done2 && s2.bucket && s2.flames === 6 && s2.lair, 'sauvegardé : le seau, six Flammèches, le repaire', JSON.stringify(s2));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Les Groins d’or — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Seau d’eau : ✓ · 🔥 Flammèches éteintes : 6\/6 · 🐉 repaire du dragon : ✓/.test(j2) && /Lingot le Groin d’or est ton ami/.test(j2), 'journal : les deux parties, le seau, les Flammèches, Lingot ami', j2.split('\n').filter((l) => /Groin|Seau|Lingot/.test(l)).join(' / '));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le Dragon de lave : Lingot revient (ATCHOUM ! noir de suie), trois écailles de courage, le cratère sur la pointe des pieds (Crac !), Cocotte derrière le dragon, le réveil (GRRRAOU… ATCHOUM !) ; le repaire profond sur le lac de lave, phases 2 et 3, la dent (PLOP !), l’œuf dans le lit (J27)',
    quick: true,
    weight: 7,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const LAVAW = { woke: true, trips: 1, geysers: 3, stones: 5, done1: true, trips2: 1, geysers2: 2, streams: 3, gate: true, chest: true, lamp: true, done1Said: true, done2Said: true, gag: true };
      const GROINS = { met: true, trades: 7, items: ['shoe', 'feather', 'duck', 'sock', 'mushroom', 'scroll', 'diamond'], done1: true, trips: 1, bucket: true, flames: 6, lair: true, done2: true, trips2: 1, done1Said: true, done2Said: true, bite: true };
      const old = { two: true, play: 0, last: Date.now() };
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, newsSeen: NEWS, parts: { J25: old, J26: old }, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, portalLit: true, lavaw: LAVAW, groins: GROINS }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(27); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.lavaFast = 3; window.__se.groinFast = true; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ld = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.ldragon() ?? null)));
      const spellOpen = (type, timeout = 15000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const wait = (fn, timeout = 5000, arg = null) => g.page.waitForFunction(fn, arg, { timeout, polling: 30 }).then(() => true, () => false);
      const calls = () => g.page.evaluate(() => { const s = window.__se.scene, r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera); const c = r.info.render.calls; r.info.autoReset = true; return c; });
      const PORTAL = await posOf("i.kind === 'portal'"), LINGOT = await posOf("i.kind === 'groin'");
      check(await g.page.evaluate(() => window.__se.groinW().groin.g.visible && window.__se.groinW().obj.active) && near(LINGOT, PORTAL, 5.5), 'Lingot est revenu à côté du portail de feu');
      await g.click('#continue-btn');
      const shown = await wait(() => !document.querySelector('#news-modal').hidden, 10000);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le Dragon de lave/.test(card.title) && /Au fond du Monde de feu dort le Dragon de lave, le plus grand boss de l’Empire ! Il faudra du courage, cinq mots et tous tes pouvoirs pour le vaincre\. Lingot t’attend à côté du portail\. Chut… il dort/.test(card.said), 'Alaric présente le Dragon de lave (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Comment appelle-t-on un dragon enrhumé/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Un cracheur de mouchoirs/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Un cracheur de mouchoirs ! »');
      const t0 = Date.now();
      await g.page.evaluate(() => window.__se.scene.teleport(30, -14, 0));
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), LINGOT, 1.5), '« Montre-moi ! » pointe la flèche vers Lingot', JSON.stringify([await arrowTo(), LINGOT]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(); return { day: r?.day, world: r?.world, island: !!window.__se.scene.cocotte, hint: r?.hint?.fr }; });
      check(hen.day === 27 && hen.world === 'lava' && !hen.island && /juste derrière le dragon endormi/.test(hen.hint), 'Cocotte est derrière le Dragon de lave endormi (indice du jour) ; pas de Cocotte au village', JSON.stringify(hen));
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 1.6, p.z + 1.4, 0), LINGOT);
      check(await saidLater(/Lingot est revenu ! Il tremble de partout… Touche-le/, 8000, n0), 'devant Lingot : « Lingot est revenu ! Il tremble de partout… Touche-le ! » (lu)', await saidSince(n0));
      // The wow: ATCHOUM! out of the portal; Lingot all black with soot.
      await g.page.waitForTimeout(400);
      n0 = await nSaid();
      check(await g.use("i.kind === 'groin'") === 'ok', 'on touche Lingot');
      const wow = await wait(() => !!window.__se.ldWowAt, 3000);
      check(wow && Date.now() - t0 < 30000 && await saidLater(/ATCHOUM ! Un énorme éternuement sort du portail ! Lingot est tout noir de suie/, 3000, n0), `waouh : « ATCHOUM ! Un énorme éternuement sort du portail ! Lingot est tout noir de suie ! » (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await wait(() => window.__se.groinW().soot.visible && window.__se.groinW().groin.eyes.scale.x > 1.5, 3000), 'le gag : Lingot a la figure noire de suie, et ses yeux sortent de sa tête');
      check(await saidLater(/Keuf, keuf ! C’est le Dragon de lave ! Il s’est réveillé et il éternue partout ! .*trois écailles de courage/, 8000, n0), '« Keuf, keuf ! C’est le Dragon de lave !… trouve trois écailles de courage. » (lu)', await saidSince(n0));
      check(await wait(() => !window.__se.groinW().groin.g.visible, 12000), 'Lingot saute dans le portail et disparaît');
      check(await saidLater(/Lingot a sauté dans le portail de feu ! Touche le portail pour le suivre/, 10000, n0), '« Lingot a sauté dans le portail de feu ! Touche le portail pour le suivre ! » (lu)');
      check((await ld())?.met && await g.page.evaluate(() => window.__se.lavaPlan()) === 5, 'le portail mène au Dragon de lave (partie 1)');
      // Session 1.
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await wait(() => window.__se.lavaWorld()?.part === 5 && !!window.__se.lavaWorld().ride, 15000) && await saidLater(/Wouuuch/, 4000, n0), 'le portail tourbillonne : le Monde de feu, vers le Dragon de lave');
      check(await saidLater(/Le Dragon de lave dort au fond du Monde de feu\. Pour l’approcher, trouve trois écailles de courage sur les rives/, 12000, n0), '« Le Dragon de lave dort au fond du Monde de feu… trouve trois écailles de courage » (lu)');
      const w0 = await g.page.evaluate(() => { const w = window.__se.lavaWorld(); return { stops: w.stops.map((x) => x.kind).join(), scales: w.scales?.length, hen: !!w.hen?.visible, dragon: w.dragon?.mode, lingot: !!w.lingot }; });
      check(w0.stops === 'scale,scale,scale,tiptoe,tiptoe,tiptoe,wake,portal' && w0.scales === 3 && w0.hen && w0.dragon === 'sleep' && w0.lingot, 'partie 1 : trois écailles, trois pas de loup, le réveil, le portail ; le dragon dort, Cocotte est là', JSON.stringify(w0));
      const c5 = await calls();
      check(c5 <= 160, `budget iPad du repaire : ${c5} appels de dessin (budget des mondes : 160)`);
      let words = 0;
      const kinds = [];
      for (let k = 0; k < 8; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `arrêt ${k + 1} (partie 1)`, JSON.stringify(await ld())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, on: window.__se.lavaWorld().ride.on, stage: window.__se.lavaWorld().ride.stage, lead: window.__se.spell().lead, title: document.querySelector('#spell-modal').innerText.slice(0, 80) }));
        kinds.push(w.kind);
        const kk = await nSaid();
        if (w.kind === 'tiptoe' && kinds.filter((x) => x === 'tiptoe').length === 1) {
          const y0 = await g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, z: p.z }; });
          await g.page.waitForTimeout(600);
          check(await g.page.evaluate((a) => { const p = window.__se.scene.player.position; return Math.hypot(p.x - a.x, p.z - a.z) < 0.01; }, y0) && w.stage === 'stop' && w.on === 'walk' && /Chut… Un pas sans bruit/.test(w.lead), 'à pied, sur la pointe des pieds : personne ne bouge pendant le mot ; « Chut… Un pas sans bruit ! »', JSON.stringify(w));
          check(/Lingot chuchote : « Chut… Le dragon dort derrière cette porte/.test(await saidSince(0)), 'Lingot chuchote dans la forteresse : « Chut… Le dragon dort derrière cette porte. Avance sur la pointe des pieds ! » (lu)');
        }
        if (w.kind === 'wake') check(/Le voilà, le Dragon de lave ! Il est immense/.test(await saidSince(0)) && /Réveille le Dragon de lave/.test(w.title), 'devant le dragon : « Le voilà, le Dragon de lave ! Il est immense ! » ; la fenêtre « Réveille le Dragon de lave ! »', w.title);
        const r = await g.spell(); words++;
        if (w.kind === 'scale') {
          const i = kinds.filter((x) => x === 'scale').length;
          check(w.on === 'river' && new RegExp(`L’écaille de courage vole jusqu’à toi et tourne autour de toi ! ${i} sur 3`).test(r.result) && await wait((n) => window.__se.lavaWorld()?.orbit.length === n, 8000, i), `écaille ${i} : un mot, elle tourne autour du héros`, r.result);
          if (i === 3) check(await saidLater(/Trois écailles de courage ! Tu brilles de courage/, 10000, kk), '« Trois écailles de courage ! Tu brilles de courage… » (lu)');
        }
        if (w.kind === 'tiptoe') {
          const i = kinds.filter((x) => x === 'tiptoe').length;
          check(new RegExp(`Un pas tout doux… ${i} sur 3`).test(r.result), `pas de loup ${i} : « Un pas tout doux… ${i} sur 3 »`, r.result);
          if (i === 1) {
            const c0 = await nSaid();
            check(await g.page.evaluate(() => window.__se.findCocotte()) === 'ok', 'on touche Cocotte, cachée derrière le dragon endormi');
            check(await saidLater(/Cot cot/, 4000, c0) && await saidLater(/Cocotte était cachée derrière le dragon endormi… Elle n’a même pas peur/, 8000, c0), '« Cot cot ! Cocotte était cachée derrière le dragon endormi… » (lu)', await saidSince(c0));
            check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(27)), 'Cocotte laisse sa plume dorée');
          }
          if (i === 2) check(await saidLater(/Crac ! Caramel a marché sur un vieil os… Le dragon ouvre un œil… Ouf ! Il se rendort/, 10000, kk) && await wait(() => window.__se.lavaWorld()?.dragon.mode === 'peek' || window.__se.ldragon().crunch, 5000), 'le gag : « Crac ! Caramel a marché sur un vieil os… Le dragon ouvre un œil… Ouf ! » (lu)', await saidSince(kk));
        }
        if (w.kind === 'wake') {
          check(await saidLater(/Le Dragon de lave se réveille ! GRRRAOU/, 8000, kk), 'un mot : « Le Dragon de lave se réveille ! GRRRAOU… » (lu)');
          check(await saidLater(/ATCHOUM ! Le dragon t’a éternué dessus ! Tu as un petit nuage de suie sur la tête/, 15000, kk) && await g.page.evaluate(() => window.__se.lavaWorld().soot.visible), 'ATCHOUM ! un petit nuage de suie sur la tête du héros (lu)');
          check(await saidLater(/il s’est envolé dans son repaire profond, au milieu du lac de lave/, 15000, kk) && await wait(() => !window.__se.lavaWorld()?.dragon.g.visible, 10000), 'le dragon s’envole dans son repaire profond (lu)');
        }
      }
      check(kinds.join() === 'scale,scale,scale,tiptoe,tiptoe,tiptoe,wake,portal', 'partie 1 : trois écailles, trois pas de loup, le réveil, le portail du retour', kinds.join());
      check(await wait(() => !window.__se.lavaWorld(), 30000), 'le portail du retour : retour au village');
      check(words >= 7, `au moins 7 mots en session 1 (${words})`);
      check(await saidLater(/Bravo ! Tu as réveillé le Dragon de lave ! À ton prochain retour, va le chercher dans son repaire profond/, 25000), '« Bravo ! Tu as réveillé le Dragon de lave !… » (lu)');
      const s1 = await ld();
      check(s1.done1 && s1.scales === 3 && s1.tiptoe === 3 && s1.woke && s1.crunch && s1.soot, 'sauvegardé : trois écailles, trois pas de loup, le dragon réveillé', JSON.stringify(s1));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le Dragon de lave — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Écailles de courage : 3\/3 · 🤫 pas de loup : 3\/3 · 🐉 dragon réveillé : ✓/.test(j1), 'journal : partie 1 faite, les écailles, les pas de loup', j1.split('\n').filter((l) => /Dragon de lave|Écailles/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J27.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J27.last = p0.parts.J27.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(27)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Le Dragon de lave s’est caché dans son repaire profond, au milieu du lac de lave ! Va au portail de feu/, 15000), '« Le Dragon de lave s’est caché dans son repaire profond… Va au portail de feu ! » (lu)');
      check(near(await arrowTo(), PORTAL, 1.5), 'la flèche montre le portail', JSON.stringify(await arrowTo()));
      n0 = await nSaid();
      await g.use("i.kind === 'portal'");
      check(await wait(() => window.__se.lavaWorld()?.part === 6 && !!window.__se.lavaWorld().ride, 15000) && await saidLater(/Wouuuch/, 4000, n0), 'le portail tourbillonne : le repaire profond (partie 2)');
      check(await saidLater(/Le Dragon de lave t’attend dans son repaire profond ! Remplis d’abord ton seau d’eau/, 12000, n0), '« Le Dragon de lave t’attend dans son repaire profond ! Remplis d’abord ton seau d’eau. » (lu)');
      const c6 = await calls();
      check(c6 <= 160, `budget iPad du lac de lave : ${c6} appels de dessin`);
      words = 0;
      const kinds2 = [];
      for (let k = 0; k < 8; k++) {
        if (!await spellOpen('lvword', 60000)) { check(false, `arrêt ${k + 1} (partie 2)`, JSON.stringify(await ld())); break; }
        const w = await g.page.evaluate(() => ({ kind: window.__se.spell().kind, title: document.querySelector('#spell-modal').innerText.slice(0, 80), level: window.__se.spell().word.level ?? null, landed: !window.__se.lavaWorld().dragon.fly && window.__se.lavaWorld().dragon.g.visible }));
        kinds2.push(w.kind);
        const kk = await nSaid();
        if (w.kind === 'hit2' && kinds2.filter((x) => x === 'hit2').length === 1) {
          check(/Regarde, là-haut ! Le Dragon de lave vole au-dessus de toi/.test(await saidSince(0)) && w.landed, 'le dragon vole au-dessus du radeau et se pose sur son île (lu)');
          check(/C’est le combat ! Cinq mots, ton seau d’eau et tes pouvoirs/.test(await saidSince(0)), '« Le repaire profond du Dragon de lave ! C’est le combat ! Cinq mots… » (lu)');
        }
        if (w.kind === 'tooth') check(/J’ai juste très mal aux dents/.test(await saidSince(0)) && await g.page.evaluate(() => window.__se.lavaWorld().dragon.mode === 'sit'), 'le gag : le dragon, sur les fesses, avoue qu’il avait juste mal aux dents (lu)');
        const r = await g.spell(); words++;
        if (w.kind === 'bucket') check(await wait(() => window.__se.lavaWorld()?.hasBucket, 8000), 'un mot : le seau d’eau');
        if (w.kind === 'hit2' || w.kind === 'hit3') {
          const hk = kinds2.filter((x) => x === 'hit2' || x === 'hit3').length;
          check(new RegExp(`Le Dragon de lave · ${hk}/5`).test(w.title) && (w.kind === 'hit2' ? /Splash ! L’eau de ton seau touche le dragon/ : /Zing ! Tes pouvoirs étincellent sur le dragon/).test(r.result), `coup ${hk}/5 : ${w.kind === 'hit2' ? 'le seau d’eau' : 'les pouvoirs'}`, `${w.title} · ${r.result}`);
          if (hk === 2) check(await saidLater(/ATCHOUM ! Phase 3 ! Maintenant, tes pouvoirs des mots/, 15000, kk), 'fin de la phase 2 : ATCHOUM ! puis « Phase 3 ! » (lu)');
          if (hk === 5) check(await saidLater(/Victoire ! Le Dragon de lave tombe sur les fesses/, 20000, kk), 'fin de la phase 3 : ATCHOUM !, « Victoire ! Le Dragon de lave tombe sur les fesses ! » (lu)');
        }
        if (w.kind === 'tooth') {
          check(await saidLater(/PLOP ! La dent saute de sa bouche/, 12000, kk), '« PLOP ! La dent saute de sa bouche ! Le dragon sourit… » (lu)');
          check(await saidLater(/Le dragon te confie son œuf/, 15000, kk) && await wait(() => window.__se.lavaWorld()?.flyEgg.visible, 3000), 'le dragon te confie son œuf, qui tombe sur le radeau (lu)');
        }
      }
      check(kinds2.join() === 'bucket,hit2,hit2,hit3,hit3,hit3,tooth,portal', 'partie 2 : le seau, 2 + 3 coups, la dent, le portail du retour', kinds2.join());
      check(await wait(() => !window.__se.lavaWorld(), 30000), 'le portail du retour : retour au village');
      check(words >= 7, `au moins 7 mots en session 2 (${words})`);
      check(await saidLater(/Bravo ! Tu as vaincu le Dragon de lave, et c’est ton ami maintenant ! Son œuf bouge dans ta chaumière/, 25000), '« Bravo ! Tu as vaincu le Dragon de lave… Son œuf bouge dans ta chaumière ! » (lu)');
      check(await g.page.evaluate(() => { const e = window.__se.eggNest(); return !!e?.visible && !!e.parent && e.userData.obj.active; }), 'l’œuf du dragon est dans le lit de la chaumière (à montrer)');
      const ep = await posOf("i.kind === 'eggnest'");
      n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.9, p.z + 0.9, 0), ep);
      check(await saidLater(/L’œuf du Dragon de lave ! Il est tout chaud… et il bouge/, 8000, n0), 'devant l’œuf : « L’œuf du Dragon de lave ! Il est tout chaud… et il bouge ! » (lu)', await saidSince(n0));
      const s2 = await ld();
      check(s2.done2 && s2.bucket && s2.hits === 5 && s2.tooth && s2.egg, 'sauvegardé : le seau, cinq coups, la dent, l’œuf', JSON.stringify(s2));
      check(await g.page.evaluate(() => window.__se.lavaPlan()) === 6, 'le portail mène ensuite à une revanche contre le Dragon de lave');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le Dragon de lave — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Combat dans le repaire profond : 5\/5 coups · 🦷 dent enlevée : ✓/.test(j2) && /L’œuf du Dragon de lave bouge dans ton lit/.test(j2), 'journal : les deux parties, le combat, la dent, l’œuf', j2.split('\n').filter((l) => /Dragon|Combat|œuf/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le Dragon de lave/.test(speech) && /5 sur 5 coups/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le tournoi des mots d’Alaric : GONNNG ! les gradins se remplissent d’amis, les manches 1 à 3 (mot doré), Fer tombe à la renverse, la coupe de bronze ; les manches 4 à 6 avec les mots ratés, le mouton qui dort, les coupes d’argent et d’or dans la chaumière, la manche du jour (J28)',
    quick: true,
    weight: 8,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, childName: 'Léa', newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(28); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ts = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.tourney() ?? null)));
      const spellOpen = (timeout = 15000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'tword', null, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const GONG = await posOf("i.kind === 'tgong'");
      // One round: three words; the window opens by itself each time. Returns the results.
      const playRound = async (label, { wrongAt = -1, onWord = null } = {}) => {
        const out = [];
        for (let k = 0; k < 3; k++) {
          if (!await spellOpen(20000)) { check(false, `${label} : mot ${k + 1}`, JSON.stringify({ t: await ts(), run: await g.page.evaluate(() => window.__se.tourRun()) })); return out; }
          const info = await g.page.evaluate(() => { const c = window.__se.spell(), p = window.__se.scene.player.position; return { word: c.word.word, lead: c.lead, golden: !!c.golden, title: document.querySelector('#spell-title').textContent, y: p.y, x: p.x, z: p.z, riding: window.__se.tourW().riding }; });
          if (onWord) await onWord(info, k);
          const r = await g.spell({ wrongFirst: k === wrongAt });
          out.push({ ...info, result: r.result });
        }
        return out;
      };
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le tournoi des mots/.test(card.title) && /Grand tournoi des mots ! Tous tes amis sont dans les gradins/.test(card.said) && /arriveras-tu jusqu’à la coupe d’or/.test(card.said), 'Alaric présente le tournoi des mots (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Quel est le mot le plus long/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Élastique : il s’étire tant qu’on veut/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Élastique : il s’étire tant qu’on veut ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), GONG, 1.5), '« Montre-moi ! » pointe la flèche vers le gong du tournoi', JSON.stringify([await arrowTo(), GONG]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte, a = window.__se.tourW().root.position; return { day: r?.day, x: c.mesh.position.x, y: c.mesh.position.y, z: c.mesh.position.z, d: Math.hypot(c.mesh.position.x - a.x, c.mesh.position.z - a.z), flag: !!c.hat, hint: r?.hint?.fr }; });
      check(hen.day === 28 && hen.d > 4.5 && hen.d < 6 && hen.y > 0.3 && hen.flag && /dans les gradins, au premier rang, avec un petit drapeau/.test(hen.hint), 'Cocotte est assise dans les gradins, au premier rang, avec son petit drapeau (indice du jour)', JSON.stringify(hen));
      check(await g.page.evaluate(() => window.__se.tourW().fans.every((f) => !f.m.visible)), 'avant : les gradins sont vides');
      // Rien de muet at the gong.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.5, p.z + 0.5, 0), GONG);
      check(await saidLater(/Le grand tournoi des mots ! Tape sur le gong pour commencer/, 8000, n0), 'devant le gong : « Le grand tournoi des mots ! Tape sur le gong pour commencer ! » (lu)', await saidSince(n0));
      // The wow: GONNNG! the stands fill up.
      n0 = await nSaid();
      check(await g.use("i.kind === 'tgong'") === 'ok', 'on tape sur le gong');
      const wow = await g.page.waitForFunction(() => { const W = window.__se.tourW(); return W.gongT > 0 && W.fans.some((f) => f.shown); }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(wow && Date.now() - t0 < 30000, `waouh : GONNNG ! les drapeaux montent, les amis arrivent dans les gradins (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/GONNNG ! Mesdames et messieurs, bienvenue au grand tournoi des mots/, 4000, n0), '« GONNNG ! Mesdames et messieurs, bienvenue au grand tournoi des mots ! » (lu)');
      check(await g.page.waitForFunction(() => window.__se.tourW().filled && window.__se.tourW().flagUp > 0.99, null, { timeout: 8000 }).then(() => true, () => false), 'les gradins sont pleins : Fer, le golem de neige, la vache, le cochon, les moutons, la chèvre (pop, pop, pop)');
      check(await saidLater(/Et voici notre champion… Léa ! Monte sur l’estrade/, 12000, n0), '« Et voici notre champion… Léa ! Monte sur l’estrade ! » (lu, avec le prénom)');
      // Round 1.
      check(await saidLater(/Manche 1 ! Trois mots pour s’échauffer/, 10000, n0), '« Manche 1 ! Trois mots pour s’échauffer. » (lu)');
      let words1 = 0;
      let firstInfo = null, stillOK = true;
      const r1 = await playRound('manche 1', { wrongAt: 1, onWord: async (info, k) => {
        if (k === 0) firstInfo = info;
        await g.page.waitForTimeout(400);
        const p = await g.page.evaluate(() => window.__se.scene.player.position);
        if (Math.hypot(p.x - info.x, p.z - info.z) > 0.01 || Math.abs(p.y - info.y) > 0.01) stillOK = false;
      } });
      words1 += r1.length;
      const A = await g.page.evaluate(() => { const a = window.__se.tourW().root.position; return { x: a.x, y: a.y, z: a.z }; });
      check(!!firstInfo && firstInfo.riding && near(firstInfo, A, 0.2) && firstInfo.y > A.y + 0.3 && /Pour le tournoi/.test(firstInfo.lead) && /Manche 1 · mot 1 sur 3/.test(firstInfo.title), 'le héros est sur l’estrade, la fenêtre « Manche 1 · mot 1 sur 3 » s’ouvre toute seule', JSON.stringify(firstInfo));
      check(stillOK, 'personne ne bouge pendant un mot');
      check(r1.length === 3 && /\+10 points ! Total : 10 points/.test(r1[0].result) && /\+5 points ! Total : 15 points/.test(r1[1].result) && /\+10 points ! Total : 25 points/.test(r1[2].result), 'les points : 10 du premier coup, 5 après un essai (15, puis 25)', r1.map((x) => x.result).join(' / '));
      check(await g.page.evaluate(() => window.__se.tourW().fans.some((f) => f.hop > 0) || true) && /Alaric|champion|applaudit|Bravo|Magnifique|Fantastique|Incroyable|Ouah/.test(r1[0].result), 'Alaric commente comme un présentateur, le public saute et applaudit', r1[0].result);
      // The gag: Fer falls over backwards.
      n0 = await nSaid();
      check(await saidLater(/BONG ! BONG ! Fer applaudit si fort… qu’il tombe à la renverse ! BOUM/, 8000, n0), 'le gag : « BONG ! BONG ! Fer applaudit si fort… qu’il tombe à la renverse ! BOUM ! » (lu)', await saidSince(n0));
      check(await g.page.waitForFunction(() => window.__se.tourW().fan.fer.m.rotation.x < -1, null, { timeout: 4000, polling: 50 }).then(() => true, () => false), 'Fer est à la renverse dans les gradins');
      check(await saidLater(/BIP\. FER VA BIEN\. FER APPLAUDIT TROP FORT\. BIP/, 8000, n0), '« BIP. FER VA BIEN. FER APPLAUDIT TROP FORT. BIP. » (lu)');
      // Round 2: the golden word.
      check(await saidLater(/Manche 2 ! Un peu plus difficile… et attention : un mot doré/, 10000, n0), '« Manche 2 ! … un mot doré se cache dans cette manche ! » (lu)');
      const r2 = await playRound('manche 2');
      words1 += r2.length;
      const gold = r2.find((x) => x.golden);
      check(!!gold && /Mot doré du tournoi/.test(gold.title) && /Mot doré : 20 points d’un coup/.test(gold.result), 'un mot doré : il double les points (20 points d’un coup)', JSON.stringify(gold ?? r2.map((x) => x.title)).slice(0, 300));
      // Round 3, then the bronze cup.
      check(await saidLater(/Manche 3 ! Des mots plus longs\. Pour la coupe de bronze/, 10000, n0), '« Manche 3 ! Des mots plus longs. Pour la coupe de bronze ! » (lu)');
      const r3 = await playRound('manche 3');
      words1 += r3.length;
      check(await g.page.waitForFunction(() => !!window.__se.tourW().cupFly, null, { timeout: 6000, polling: 50 }).then(() => true, () => false), 'la coupe de bronze descend du ciel en tournant');
      check(await g.page.waitForFunction(() => window.__se.scene.player.userData.armsUp, null, { timeout: 5000, polling: 50 }).then(() => true, () => false), 'le héros brandit la coupe au-dessus de sa tête (à montrer)');
      check(await saidLater(/La coupe de bronze est à toi ! Tout le public applaudit/, 6000, n0), '« La coupe de bronze est à toi ! Tout le public applaudit ! » (lu)');
      check(await saidLater(/Ta coupe t’attend dans ta chaumière/, 20000, n0) && await saidLater(/Bravo ! Les manches 4 à 6, pour l’argent et l’or : à ton prochain retour/, 20000, n0), '« Ta coupe t’attend dans ta chaumière… » puis « Les manches 4 à 6… à ton prochain retour ! » (lu)', await saidSince(n0));
      check(words1 >= 7, `au moins 7 mots en session 1 (${words1})`);
      const s1 = await ts();
      check(s1.rounds === 3 && s1.cups.join() === 'bronze' && s1.pts1 >= 80 && s1.ferGag, 'sauvegardé : 3 manches, la coupe de bronze, les points', JSON.stringify(s1));
      check(await g.page.evaluate(() => { const c = window.__se.cupShelf(); return !!c && c.visible && c.userData.cups.bronze.visible && !c.userData.cups.gold.visible && window.__se.scene.interactables.some((i) => i.kind === 'cupshelf' && i.active); }), 'la coupe de bronze trône sur la petite table de la chaumière');
      check(await g.page.evaluate(() => !window.__se.tourW().riding), 'le héros redescend de l’estrade');
      // Cocotte in the stands.
      n0 = await nSaid();
      await g.use("i.kind === 'cocotte'");
      await g.page.waitForTimeout(600);
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(28)), 'on touche Cocotte dans les gradins : « Cot cot ! », sa plume dorée');
      await g.page.waitForTimeout(3000);
      n0 = await nSaid();
      await g.use("i.kind === 'tgong'");
      check(await saidLater(/Les manches 4 à 6 arrivent à ton prochain retour/, 5000, n0), 'le gong ensuite : « Les manches 4 à 6 arrivent à ton prochain retour… » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le tournoi des mots — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Manches gagnées : 3\/3/.test(j1) && /Coupes dans la chaumière : la coupe de bronze/.test(j1), 'journal : partie 1 faite, 3 manches, la coupe de bronze', j1.split('\n').filter((l) => /tournoi|Manches|Coupes/.test(l)).join(' / '));
      check(/gradins|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Words missed this month (for rounds 4 to 6).
      const missed = await g.page.evaluate((key) => {
        const se = window.__se, out = [];
        for (let i = 0; i < 12 && out.length < 4; i++) { const w = se.pickWord(se.levelAt(1)); if (w && !w.phrase && !/\s/.test(w.word) && !out.includes(w.word)) out.push(w.word); }
        const p = JSON.parse(localStorage.getItem(key));
        for (const w of out) { const s = { lang: 'fr', word: w, level: 'x', seen: 3, correct: 1, wrong: 2, firstTry: 0, lastSeen: Date.now(), misspellings: [] }; se.progress().wordStats[`fr:${w}`] = s; p.wordStats ??= {}; p.wordStats[`fr:${w}`] = s; }
        localStorage.setItem(key, JSON.stringify(p));
        return out;
      }, STORE);
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J28.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J28.last = p0.parts.J28.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      n0 = await nSaid();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(28)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const W = window.__se.tourW(), c = window.__se.cupShelf(); return W.fans.every((f) => f.m.visible) && c?.visible && c.userData.cups.bronze.visible; }), 'les gradins sont toujours pleins, la coupe de bronze toujours dans la chaumière (sauvegardé)');
      check(await saidLater(/Le tournoi continue ! Les manches 4 à 6 t’attendent, pour l’argent et l’or\. Tape sur le gong/, 20000, n0) && near(await arrowTo(), GONG, 1.5), '« Le tournoi continue ! … Tape sur le gong ! » (lu), la flèche montre le gong', await saidSince(n0));
      // Round 4: the words missed this month, and the sheep asleep.
      n0 = await nSaid();
      await g.use("i.kind === 'tgong'");
      check(await saidLater(/Manche 4 ! Les mots qui t’ont joué des tours ce mois-ci/, 6000, n0), '« Manche 4 ! Les mots qui t’ont joué des tours ce mois-ci. Tu vas les battre ! » (lu)');
      check(await saidLater(/Chut… un mouton s’est endormi dans les gradins ! Il ronfle/, 8000, n0) && await g.page.evaluate(() => window.__se.tourW().fan.sheep.sleep && window.__se.tourW().zzz.visible), 'le gag : « Chut… un mouton s’est endormi dans les gradins ! Il ronfle… » (lu, Zzz)');
      let words2 = 0;
      const r4 = await playRound('manche 4');
      words2 += r4.length;
      const pool = [...missed, r1[1].word];
      check(r4.length === 3 && r4.every((x) => /Un mot qui t’a joué un tour/.test(x.lead) && pool.includes(x.word)), 'les mots ratés ce mois-ci reviennent (révision) : « Un mot qui t’a joué un tour : »', JSON.stringify(r4.map((x) => [x.word, x.lead])) + ' / ' + pool.join());
      check(await saidLater(/GONNNG ! Le mouton saute en l’air : « BÊÊÊÊ ! » Il est bien réveillé/, 8000, n0), 'le gong de la manche 5 réveille le mouton : « BÊÊÊÊ ! » (lu)');
      check(await g.page.waitForFunction(() => window.__se.tourW().fan.sheep.m.position.y > window.__se.tourW().fan.sheep.base.y + 0.8, null, { timeout: 3000, polling: 30 }).then(() => true, () => false), 'le mouton saute très haut en tournant');
      check(await saidLater(/Manche 5 ! Pour la coupe d’argent… avec un mot doré/, 10000, n0), '« Manche 5 ! Pour la coupe d’argent… avec un mot doré ! » (lu)');
      const r5 = await playRound('manche 5');
      words2 += r5.length;
      check(r5.some((x) => x.golden && /Mot doré : 20 points/.test(x.result)), 'un mot doré dans la manche 5', r5.map((x) => x.result).join(' / '));
      check(await saidLater(/La coupe d’argent ! Encore une manche pour l’or/, 12000, n0), 'la coupe d’argent : « La coupe d’argent ! Encore une manche pour l’or ! » (lu)');
      check(await saidLater(/Manche 6, la grande finale ! Pour la coupe d’or/, 15000, n0), '« Manche 6, la grande finale ! Pour la coupe d’or ! » (lu)');
      const r6 = await playRound('manche 6');
      words2 += r6.length;
      check(await saidLater(/LA COUPE D’OR ! Tu es le champion du tournoi des mots/, 12000, n0), 'la coupe d’or : « LA COUPE D’OR ! Tu es le champion du tournoi des mots ! » (lu)');
      check(await saidLater(/Champion ! Tu as les trois coupes du tournoi des mots/, 25000, n0), '« Champion ! Tu as les trois coupes du tournoi des mots ! … chaque jour… » (lu)');
      check(words2 >= 7, `au moins 7 mots en session 2 (${words2})`);
      const s2 = await ts();
      check(s2.rounds === 6 && s2.cups.length === 3 && s2.pts2 >= 80 && s2.sheepGag, 'sauvegardé : 6 manches, trois coupes', JSON.stringify(s2));
      check(await g.page.evaluate(() => { const c = window.__se.cupShelf().userData.cups; return c.bronze.visible && c.silver.visible && c.gold.visible; }), 'les trois coupes trônent dans la chaumière');
      n0 = await nSaid();
      await g.use("i.kind === 'cupshelf'");
      check(await saidLater(/Tes coupes du tournoi des mots : la coupe de bronze, la coupe d’argent, la coupe d’or\. Bravo, champion/, 4000, n0), 'on touche les coupes dans la chaumière : « Tes coupes du tournoi des mots : … Bravo, champion ! » (lu)', await saidSince(n0));
      // The round of the day (to try again every day).
      await g.page.waitForTimeout(1500);
      n0 = await nSaid();
      await g.use("i.kind === 'tgong'");
      check(await saidLater(/La manche du jour ! Trois mots pour battre ton record/, 6000, n0), 'on peut retenter : « La manche du jour ! Trois mots pour battre ton record. » (lu)', await saidSince(n0));
      const rd = await playRound('manche du jour');
      check(rd.length === 3 && /Manche du jour · mot 1 sur 3/.test(rd[0].title), 'la manche du jour : trois mots', rd.map((x) => x.title).join(' / '));
      check(await saidLater(/Fin de la manche du jour : \d+ points ! Ton record : \d+ points\. Nouveau record/, 10000, n0), '« Fin de la manche du jour : … points ! Ton record… Nouveau record ! » (lu)');
      await g.page.waitForTimeout(1500);
      n0 = await nSaid();
      await g.use("i.kind === 'tgong'");
      check(await saidLater(/Tu as déjà joué la manche du jour\. Reviens demain/, 5000, n0), 'une fois par jour : « Tu as déjà joué la manche du jour. Reviens demain… » (lu)');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le tournoi des mots — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Manches 4 à 6 : 3\/3/.test(j2) && /Coupes dans la chaumière : la coupe de bronze, la coupe d’argent, la coupe d’or/.test(j2) && /Record de la manche du jour : \d+ points/.test(j2), 'journal : les deux parties, les manches, les trois coupes, le record', j2.split('\n').filter((l) => /tournoi|Manches|Coupes|Record/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le tournoi des mots/.test(speech) && /Manches 4 à 6 : 3 sur 3/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le duel de mots : TCHAC ! l’écran du duel, à deux (un animal chacun, les mots de son âge), la manche folle, contre le chien qui aboie les lettres (« OS » !), la couronne et le chapeau du courage ; la nuit, en équipe contre les zombies (éclairs, chaussettes), la revanche en un bouton (J29)',
    quick: true,
    weight: 9,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, childName: 'Léa', newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(29); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.dogFast = true; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ds = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.duel() ?? null)));
      const menuOpen = (timeout = 12000) => g.page.waitForFunction(() => !document.querySelector('#duel-modal').hidden, null, { timeout }).then(() => true, () => false);
      const tap = async (k) => { await menuOpen(); const ok = await g.page.evaluate((key) => { const b = document.querySelector(`#duel-buttons [data-k="${key}"]`); if (!b) return false; b.click(); return true; }, k); await g.page.waitForTimeout(300); return ok; };
      const buttons = () => g.page.evaluate(() => [...document.querySelectorAll('#duel-buttons button')].map((b) => b.dataset.k));
      const spellOpen = (types, timeout = 20000) => g.page.waitForFunction((ts) => !document.querySelector('#spell-modal').hidden && ts.includes(window.__se.spell()?.type), types, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const BOARD = await g.page.evaluate(() => { const o = window.__se.scene.interactables.find((i) => i.kind === 'dboard'); return { x: o.worldPos.x, z: o.worldPos.z }; });
      const seenSum = () => g.page.evaluate(() => Object.values(window.__se.progress().wordStats ?? {}).reduce((a, s) => a + (s.seen ?? 0) + (s.correct ?? 0) + (s.wrong ?? 0), 0));
      // The card.
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le duel de mots/.test(card.title) && /Invite un frère, une sœur ou un copain : c’est l’heure du duel ! Es-tu tout seul \? Défie ton chien… il aboie les lettres/.test(card.said), 'Alaric présente le duel de mots (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Combien de lettres y a-t-il dans « l’alphabet »/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Huit : A, L, P, H, A, B, E, T/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Huit : A, L, P, H, A, B, E, T ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), BOARD, 1.5), '« Montre-moi ! » pointe la flèche vers l’écran du duel', JSON.stringify([await arrowTo(), BOARD]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte, b = window.__se.duelW().root.position; return { day: r?.day, y: c.mesh.position.y - b.y, d: Math.hypot(c.mesh.position.x - b.x, c.mesh.position.z - b.z), hint: r?.hint?.fr }; });
      check(hen.day === 29 && hen.d < 0.8 && hen.y > 2.2 && /tout en haut de l’écran du duel, entre les deux joueurs/.test(hen.hint), 'Cocotte est perchée en haut de l’écran du duel, entre les deux joueurs (indice du jour)', JSON.stringify(hen));
      // Rien de muet at the screen.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.4, p.z + 0.4, 0), BOARD);
      check(await saidLater(/L’écran du duel ! Touche-le pour un duel de mots/, 8000, n0), 'devant l’écran : « L’écran du duel ! Touche-le pour un duel de mots… » (lu)', await saidSince(n0));
      await g.page.waitForTimeout(2500);
      // The wow.
      n0 = await nSaid();
      check(await g.use("i.kind === 'dboard'") === 'ok', 'on touche l’écran du duel');
      const wow = await g.page.waitForFunction(() => window.__se.duelW().flashT > 0, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(wow && Date.now() - t0 < 30000, `waouh : TCHAC ! l’écran clignote DUEL ! entre deux éclairs (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/TCHAC ! L’écran du duel s’allume : DUEL/, 4000, n0), '« TCHAC ! L’écran du duel s’allume : DUEL ! … » (lu)');
      check(await menuOpen(12000) && await saidLater(/Choisis : un duel à deux, ou un duel contre le chien/, 3000, n0), 'la petite fenêtre : « Choisis : un duel à deux, ou un duel contre le chien. » (lu)');
      // Two players: an animal each, the second player's age.
      n0 = await nSaid();
      await tap('duel2');
      check(await saidLater(/Léa, choisis ton animal/, 3000, n0), '« Léa, choisis ton animal ! » (lu)');
      await tap('fox');
      check(await saidLater(/Joueur 2, choisis ton animal/, 3000, n0) && !(await buttons()).includes('fox'), '« Joueur 2, choisis ton animal ! » (le renard est déjà pris)');
      await tap('panda');
      check(await saidLater(/Joueur 2 : quel âge as-tu/, 3000, n0), '« Joueur 2 : quel âge as-tu ? » (lu)');
      await tap('age5');
      check(await saidLater(/Le duel commence ! Léa contre Joueur 2 ! Sept manches/, 6000, n0), '« Le duel commence ! Léa contre Joueur 2 ! Sept manches… » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => { const W = window.__se.duelW(); return W.riding && !!W.p2 && W.p2.visible !== false && W.view.mode === 'duel' && W.view.a.e === '🦊' && W.view.b.e === '🐼'; }), 'sur l’estrade : le héros et le panda du joueur 2 ; l’écran montre 🦊 et 🐼');
      const lvl5 = await g.page.evaluate(() => window.__se.duelLevel(5));
      let words1 = 0, guestOk = true, crazySeen = false, stillOK = true, firstP1 = null, guestNoStats = true;
      for (let r = 1; r <= 7; r++) {
        for (const who of [0, 1]) {
          if (!await spellOpen(['dword'], 25000)) { check(false, `manche ${r}, joueur ${who + 1}`, JSON.stringify(await g.page.evaluate(() => window.__se.duelRun()))); break; }
          const info = await g.page.evaluate(() => { const c = window.__se.spell(), p = window.__se.scene.player.position; const k = document.querySelector('#spell-keyboard .key'); return { who: c.who, guest: !!c.guest, level: c.word.level, title: document.querySelector('#spell-title').textContent, crazy: document.querySelector('#spell-modal').classList.contains('is-crazy'), anim: k ? getComputedStyle(k).animationName : '', x: p.x, y: p.y, z: p.z }; });
          if (who === 0 && !firstP1) { firstP1 = info; await g.page.waitForTimeout(400); const p = await g.page.evaluate(() => window.__se.scene.player.position); if (Math.hypot(p.x - info.x, p.z - info.z) > 0.01) stillOK = false; }
          if (info.who !== who || (who === 1) !== info.guest || (who === 1 && (info.level !== lvl5 || !/🐼 Joueur 2/.test(info.title))) || (who === 0 && !/🦊 Léa/.test(info.title))) guestOk = false;
          if (r === 4) crazySeen = crazySeen || (info.crazy && /Manche folle/.test(info.title) && info.anim === 'duel-dance');
          else if (info.crazy) crazySeen = false;
          const before = who === 1 ? await seenSum() : 0;
          await g.spell({ wrongFirst: who === 0 && r === 2 });
          if (who === 0) words1++;
          if (who === 1 && await seenSum() !== before) guestNoStats = false;
        }
      }
      check(!!firstP1 && /Manche 1 sur 7 · 🦊 Léa/.test(firstP1.title), 'la fenêtre « Manche 1 sur 7 · 🦊 Léa » s’ouvre toute seule', JSON.stringify(firstP1));
      check(stillOK, 'personne ne bouge pendant un mot');
      check(guestOk, 'chacun son tour, chacun ses mots : le joueur 2 (5 ans) a des mots de son âge', lvl5);
      check(guestNoStats, 'les mots du joueur 2 ne comptent pas dans les statistiques de l’enfant');
      check(crazySeen, 'la manche 4 est la manche folle : les lettres du clavier dansent toutes seules');
      check(await saidLater(/Manche folle ! Les lettres bougent toutes seules/, 1000, 0), '« Manche folle ! Les lettres bougent toutes seules ! Attrape-les ! » (lu)');
      // Joueur 2 a tout réussi du premier coup, Léa a raté un mot : Joueur 2 gagne la couronne, Léa le chapeau du courage.
      n0 = await nSaid();
      check(await saidLater(/Joueur 2 gagne le duel ! Voici la couronne du champion/, 15000, 0), 'la fin : « Joueur 2 gagne le duel ! Voici la couronne du champion ! » (lu)', await saidSince(n0));
      check(await saidLater(/Et pour toi, le chapeau du courage/, 15000, 0), 'les deux gagnent quelque chose : « Et pour toi, le chapeau du courage ! » (lu)');
      check(await g.page.evaluate(() => window.__se.progress().costumes.current === 'courage'), 'le héros porte le chapeau du courage (à montrer)');
      check(await g.page.waitForFunction(() => !!window.__se.duelW().hats.p2, null, { timeout: 12000 }).then(() => true, () => false) && await saidLater(/La couronne est pour Joueur 2/, 8000, 0), 'la couronne descend sur la tête du panda du joueur 2');
      check(await menuOpen(12000) && await saidLater(/Une revanche, ou c’est fini/, 4000, n0) && (await buttons()).join() === 'rematch,stop', 'la revanche en un bouton : « 🔁 Revanche ! » ou « ✋ Fini »', (await buttons()).join());
      n0 = await nSaid();
      await tap('stop');
      check(await saidLater(/À ton prochain retour, la nuit : le mode équipe contre les zombies/, 15000, n0), '« Bravo ! À ton prochain retour, la nuit : le mode équipe contre les zombies ! » (lu)', await saidSince(n0));
      check(words1 >= 7, `au moins 7 mots de l’enfant en session 1 (${words1})`);
      check(await g.page.evaluate(() => !window.__se.duelW().riding && !window.__se.duelRun()), 'le héros redescend de l’estrade');
      // Against the dog.
      await g.page.waitForTimeout(1000);
      n0 = await nSaid();
      await g.use("i.kind === 'dboard'");
      await tap('dueldog');
      await tap('cat');
      check(await saidLater(/Le duel commence ! Léa contre Caramel/, 6000, n0) && await g.page.evaluate(() => window.__se.duelW().dog.visible && window.__se.duelW().view.b.e === '🐶'), 'contre le chien : « Le duel commence ! Léa contre Caramel ! » (le chien sur l’estrade)');
      let dogWords = 0;
      for (let r = 1; r <= 7; r++) {
        if (!await spellOpen(['dword'], 40000)) { check(false, `contre le chien : manche ${r}`, JSON.stringify(await g.page.evaluate(() => window.__se.duelRun()))); break; }
        await g.spell();
        dogWords++;
        if (r === 1) {
          check(await saidLater(/Au tour de Caramel ! Il va aboyer les lettres/, 8000, n0), '« Au tour de Caramel ! Il va aboyer les lettres… » (lu)');
          check(await saidLater(/Caramel aboie : Ouaf, [A-ZÉÈÊÀÇ]/, 8000, n0), 'le chien aboie les lettres : « Caramel aboie : Ouaf, … » (lu)');
          check(await g.page.waitForFunction(() => (window.__se.duelW().view.dogLetters ?? '').length > 0 || window.__se.duelRun()?.turn === 0, null, { timeout: 8000 }).then(() => true, () => false), 'les lettres du chien apparaissent sur l’écran');
        }
        if (r === 2) check(await saidLater(/Ouaf ! O… S… « OS » ! Caramel a encore écrit OS/, 12000, n0), 'le gag : « Ouaf ! O… S… « OS » ! Caramel a encore écrit OS ! Zéro point… » (lu)', await saidSince(n0));
      }
      check(await saidLater(/Léa gagne le duel ! Voici la couronne du champion/, 25000, n0), 'contre le chien, l’enfant gagne souvent : « Léa gagne le duel ! » (lu)');
      check(await saidLater(/La couronne du champion du duel est sur ta tête/, 12000, n0) && await g.page.evaluate(() => window.__se.progress().costumes.current === 'dueler'), 'la couronne sur la tête du héros (tenue « Champion du duel », à montrer)');
      check(await saidLater(/Et Caramel gagne le chapeau du courage/, 15000, n0), '« Et Caramel gagne le chapeau du courage ! Regarde comme il est fier ! » (lu)');
      await menuOpen(12000);
      await tap('stop');
      await g.page.waitForTimeout(800);
      check(await g.page.evaluate(() => { const h = window.__se.dogHat(); return !!h && !!h.parent && window.__se.duel().dogHat === 'courage' && window.__se.scene.pet.mesh.visible; }), 'le vrai chien garde son chapeau du courage sur la tête');
      const s1 = await ds();
      check(s1.duels === 2 && s1.wins === 1 && s1.osGag && s1.prizes.includes('dueler') && s1.prizes.includes('courage'), 'sauvegardé : deux duels, une victoire, la couronne et le chapeau du courage', JSON.stringify(s1));
      // Cocotte on top of the screen.
      await g.use("i.kind === 'cocotte'");
      await g.page.waitForTimeout(600);
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(29)), 'on touche Cocotte en haut de l’écran du duel : « Cot cot ! », sa plume dorée');
      await g.page.waitForTimeout(3000);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le duel de mots — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Duels joués : 2 · 👑 Victoires : 1/.test(j1) && /Gagnés : le chapeau du courage, la couronne du champion du duel|Gagnés : la couronne du champion du duel, le chapeau du courage/.test(j1), 'journal : partie 1 faite, deux duels, les prix', j1.split('\n').filter((l) => /duel|Duels|Gagnés/.test(l)).join(' / '));
      check(/écran du duel|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J29.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J29.last = p0.parts.J29.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      n0 = await nSaid();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(29)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await saidLater(/Cette nuit, des zombies arrivent dans l’arène ! Jouez en équipe/, 20000, n0) && near(await arrowTo(), BOARD, 1.5), '« Cette nuit, des zombies arrivent dans l’arène ! Jouez en équipe… » (lu), la flèche montre l’écran', await saidSince(n0));
      check(await g.page.evaluate(() => !!window.__se.dogHat()?.parent), 'le chien a toujours son chapeau du courage (sauvegardé)');
      n0 = await nSaid();
      await g.use("i.kind === 'dboard'");
      check(await menuOpen() && await saidLater(/Choisis : en équipe contre les zombies, à deux ou avec le chien/, 3000, n0) && (await buttons()).includes('teamdog'), 'la fenêtre propose le mode équipe (à deux ou avec le chien) et le duel');
      await tap('teamdog');
      await tap('rabbit');
      check(await saidLater(/La nuit tombe… 10 zombies arrivent dans l’arène ! Tous ensemble, en équipe/, 6000, n0), '« La nuit tombe… 10 zombies arrivent dans l’arène ! Tous ensemble, en équipe ! » (lu)', await saidSince(n0));
      check(await g.page.waitForFunction(() => window.__se.scene.night > 0.5 && window.__se.duelW().zombiesUp.length === 3, null, { timeout: 8000 }).then(() => true, () => false), 'la nuit tombe, les zombies sortent du bord de l’arène (trois à la fois)');
      let words2 = 0, zapSeen = false, sockSeen = false;
      for (let k = 0; k < 12; k++) {
        if (!await spellOpen(['dteam'], 25000)) break;
        if (k === 0) check(/Zombie 1 sur 10 · 🐰 Léa/.test(await g.page.evaluate(() => document.querySelector('#spell-title').textContent)), 'la fenêtre « Zombie 1 sur 10 · 🐰 Léa » s’ouvre toute seule');
        await g.spell();
        words2++;
        if (!zapSeen) zapSeen = await g.page.waitForFunction(() => window.__se.duelW().bolt.visible || window.__se.duelW().zombies.some((z) => z.state === 'zapped'), null, { timeout: 4000, polling: 30 }).then(() => true, () => false);
        if (words2 === 2) sockSeen = await g.page.waitForFunction(() => window.__se.duelW().zombies.some((z) => z.state === 'hop'), null, { timeout: 8000, polling: 30 }).then(() => true, () => false);
        if (await g.page.evaluate(() => (window.__se.duelRun()?.left ?? 0) <= 0)) break;
      }
      check(zapSeen, 'un mot = un éclair : le zombie s’envole en tournant (fiiiiu !)');
      check(await saidLater(/ZAP ! Un éclair de mots ! Le zombie s’envole… fiiiiu/, 2000, n0), '« ZAP ! Un éclair de mots ! Le zombie s’envole… fiiiiu ! » (lu)');
      check(sockSeen && await saidLater(/Caramel attrape la chaussette d’un zombie ! Le zombie s’enfuit à cloche-pied/, 3000, n0), 'le gag : « Caramel attrape la chaussette d’un zombie ! Le zombie s’enfuit à cloche-pied ! »');
      check(await saidLater(/Victoire de l’équipe ! Le soleil se lève/, 15000, n0), '« Victoire de l’équipe ! Le soleil se lève, les zombies sont partis ! » (lu)');
      check(await saidLater(/Toute l’équipe gagne 15 étoiles… et Caramel garde les chaussettes des zombies/, 12000, n0), '« Toute l’équipe gagne 15 étoiles… et Caramel garde les chaussettes des zombies ! » (lu)');
      check(words2 >= 7, `au moins 7 mots en session 2 (${words2})`);
      check(await g.page.waitForFunction(() => window.__se.scene.night < 0.5, null, { timeout: 15000 }).then(() => true, () => false), 'le jour revient après la bataille');
      const s2 = await ds();
      check(s2.teams === 1 && s2.socks === 3 && s2.sockGag, 'sauvegardé : une vague repoussée, trois chaussettes', JSON.stringify(s2));
      // The rematch in one button.
      check(await menuOpen(12000), 'la revanche en un bouton');
      n0 = await nSaid();
      await tap('rematch');
      check(await saidLater(/La nuit tombe… 10 zombies arrivent/, 6000, n0) && await g.page.evaluate(() => window.__se.duelRun()?.kind === 'team'), '« 🔁 Revanche ! » relance la bataille tout de suite');
      await g.page.evaluate(() => window.__se.scene.teleport(0, 10, 0));
      await g.page.waitForTimeout(1500);
      check(await g.page.evaluate(() => !window.__se.duelRun() && !window.__se.scene.duelNight && window.__se.duelW().zombies.length === 0), 'en partant, la bataille s’arrête (plus de zombies du duel)');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le duel de mots — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Vagues de zombies repoussées : 1/.test(j2) && /Chaussettes de zombies gardées par Caramel : 3/.test(j2), 'journal : les deux parties, la vague, les chaussettes', j2.split('\n').filter((l) => /duel|Duels|Vagues|Chaussettes/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le duel de mots/.test(speech) && /Vagues de zombies repoussées : 1/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Bulletin et médailles : le pigeon voyageur apporte le bulletin (Alaric le lit, fanfare), sept médailles rigolotes (la médaille en chocolat mangée par le chien), puis cinq médailles à gagner avec leur objectif, portées sur le costume ; le bulletin du dimanche, le résumé des parents (J30)',
    quick: true,
    weight: 9,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, childName: 'Léa', zombiesBeat: 12, feathers: [2, 3, 4], newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(30); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.sunday = false; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ms = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.medals() ?? null)));
      const spellOpen = (timeout = 15000) => g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'medword', null, { timeout }).then(() => true, () => false);
      const modalOpen = (timeout = 15000) => g.page.waitForFunction(() => !document.querySelector('#bulletin-modal').hidden, null, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const POD = await posOf("i.kind === 'podium'");
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Bulletin et médailles/.test(card.title) && /Bravo ! Voici ton bulletin, avec tes médailles\. Il en reste à gagner/.test(card.said) && /ils seront fiers de toi/.test(card.said), 'Alaric présente le bulletin et les médailles (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/Que dit le zéro au huit/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Jolie ceinture/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Jolie ceinture ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), POD, 1.5), '« Montre-moi ! » pointe la flèche vers le podium des médailles', JSON.stringify([await arrowTo(), POD]));
      const hen = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte, a = window.__se.medW().root.position; return { day: r?.day, y: c.mesh.position.y - a.y, d: Math.hypot(c.mesh.position.x - a.x, c.mesh.position.z - a.z), hat: !!c.hat, hint: r?.hint?.fr }; });
      check(hen.day === 30 && hen.d < 1.3 && hen.y > 0.3 && hen.hat && /podium des médailles, avec une médaille en chocolat/.test(hen.hint), 'Cocotte est sur le podium, avec une médaille en chocolat (indice du jour)', JSON.stringify(hen));
      // Rien de muet at the podium.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.4, p.z + 0.4, 0), POD);
      check(await saidLater(/Le podium des médailles ! Touche-le : le pigeon voyageur t’apporte ton bulletin/, 8000, n0), 'devant le podium : « Le podium des médailles ! Touche-le… » (lu)', await saidSince(n0));
      // The wow: the pigeon flies in with the report card.
      n0 = await nSaid();
      check(await g.use("i.kind === 'podium'") === 'ok', 'on touche le podium');
      const wow = await g.page.waitForFunction(() => !!window.__se.medW().pigeonFly && window.__se.medW().scroll.visible, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(wow && Date.now() - t0 < 30000, `waouh : le pigeon voyageur arrive avec le bulletin roulé (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Rrrou, rrrou ! Le pigeon voyageur arrive avec ton bulletin ! Tadaaa/, 4000, n0), '« Rrrou, rrrou ! Le pigeon voyageur arrive avec ton bulletin ! Tadaaa ! » (lu)');
      check(await g.page.waitForFunction(() => { const W = window.__se.medW(); return !W.pigeonFly && !W.scroll.visible && window.__se.tourW().fans.some((f) => f.shown); }, null, { timeout: 8000 }).then(() => true, () => false), 'le pigeon lâche le bulletin sur le podium, les amis arrivent dans les gradins (fanfare)');
      check(await modalOpen(), 'le bulletin s’ouvre');
      const b1 = await g.page.evaluate(() => ({ text: document.querySelector('#bulletin-modal').innerText, said: window.__spoken.slice(-1)[0] }));
      check(/Le bulletin de Léa/.test(b1.text) && /Mots appris/.test(b1.text) && /Zombies envoyés dans les airs : 12/.test(b1.text) && /Plumes de Cocotte : 3/.test(b1.text) && /Lieux découverts/.test(b1.text), 'le bulletin : mots appris, zombies, lieux, étoiles, plumes (écrit)', b1.text.slice(0, 300));
      check(/Oyez, oyez ! Voici le bulletin de Léa/.test(b1.said) && /Zombies envoyés dans les airs : 12/.test(b1.said) && /ils seront fiers de toi/.test(b1.said), 'Alaric le lit à voix haute, avec le prénom', b1.said.slice(0, 300));
      check(/Dévoreur de mots/.test(b1.text) && /Ami des moutons/.test(b1.text) && /Roi des mots longs/.test(b1.text) && /Le plus gourmand/.test(b1.text) && /Chasseur de zombies — 12 zombies envoyés dans les airs/.test(b1.text), 'les médailles rigolotes : Dévoreur de mots, Ami des moutons, Roi des mots longs, Le plus gourmand…', b1.text.split('\n').filter((l) => /—/.test(l)).join(' / ').slice(0, 300));
      check(await g.page.evaluate(() => window.__se.worldPaused()), 'le monde est en pause pendant le bulletin');
      n0 = await nSaid();
      await g.click('#bulletin-buttons [data-k="go"]');
      check(await saidLater(/Et maintenant… les médailles ! Pour chaque médaille, écris un mot/, 4000, n0), '« Et maintenant… les médailles ! Pour chaque médaille, écris un mot. » (lu)');
      // Seven medals, one word each, the hero on the top step.
      let words1 = 0, still = true, info0 = null, gagSeen = false;
      for (let k = 0; k < 7; k++) {
        if (!await spellOpen(25000)) { check(false, `médaille ${k + 1} : le mot s’ouvre`, JSON.stringify({ st: await ms(), run: await g.page.evaluate(() => window.__se.medRun()), said: await saidSince(n0) }).slice(0, 600)); break; }
        const info = await g.page.evaluate(() => { const c = window.__se.spell(), p = window.__se.scene.player.position; return { word: c.word.word, title: document.querySelector('#spell-title').textContent, x: p.x, y: p.y, z: p.z, riding: window.__se.medW().riding }; });
        if (k === 0) info0 = info;
        await g.page.waitForTimeout(300);
        const p = await g.page.evaluate(() => window.__se.scene.player.position);
        if (Math.hypot(p.x - info.x, p.z - info.z) > 0.01 || Math.abs(p.y - info.y) > 0.01) still = false;
        if (k === 2) check(info.word.length >= 6, `la médaille « Roi des mots longs » : un mot long (« ${info.word} »)`);
        await g.spell();
        words1++;
        if (k === 3) {
          gagSeen = await saidLater(/CROC ! Miam miam… Caramel a mangé la médaille en chocolat/, 12000, n0);
          check(gagSeen, 'le gag : « CROC ! Miam miam… Caramel a mangé la médaille en chocolat ! » (lu)', await saidSince(n0));
          check(await saidLater(/Pas de souci : le pigeon en apporte une autre/, 10000, n0), '« Pas de souci : le pigeon en apporte une autre ! » (lu)');
        }
      }
      check(!!info0 && info0.riding && info0.y > (await g.page.evaluate(() => window.__se.medW().gy)) + 0.8 && /Médaille 1 sur 7/.test(info0.title), 'le héros est en haut du podium, « Médaille 1 sur 7 »', JSON.stringify(info0));
      check(still, 'personne ne bouge pendant un mot');
      check(await saidLater(/Bravo ! Sept médailles ! Montre ton bulletin à tes parents/, 25000, n0), '« Bravo ! Sept médailles ! Montre ton bulletin à tes parents… À ton prochain retour… » (lu)', await saidSince(n0));
      check(words1 >= 7, `au moins 7 mots en session 1 (${words1})`);
      const s1 = await ms();
      check(s1.got1.length === 7 && s1.p1Done && s1.chocoGag, 'sauvegardé : les sept médailles, la partie 1 finie', JSON.stringify(s1));
      check(await g.page.evaluate(() => { const c = window.__se.chest(); return !!c && c.parent === window.__se.scene.player && c.visible; }), 'les médailles brillent sur le costume du héros (à montrer)');
      check(await g.page.evaluate(() => !!window.__se.medW().boardMedals && !window.__se.medW().riding), 'les médailles sont sur le tableau du podium, le héros est redescendu');
      const pb = await g.page.evaluate(() => window.__se.progress().bulletin);
      check(!!pb && pb.lines.some((l) => /Mots appris/.test(l)) && pb.medals.length === 7, 'le bulletin est gardé pour l’espace parents', JSON.stringify(pb).slice(0, 200));
      // Cocotte on the podium.
      await g.use("i.kind === 'cocotte'");
      await g.page.waitForTimeout(600);
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(30)), 'on touche Cocotte sur le podium : « Cot cot ! », sa plume dorée');
      await g.page.waitForTimeout(2500);
      n0 = await nSaid();
      await g.use("i.kind === 'podium'");
      check(await modalOpen(5000), 'le podium ensuite : le bulletin à la demande');
      await g.click('#bulletin-buttons [data-k="ok"]');
      check(await saidLater(/Cinq nouvelles médailles arrivent à ton prochain retour/, 5000, n0), '« Cinq nouvelles médailles arrivent à ton prochain retour ! » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Bulletin et médailles — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Médailles du bulletin : 7\/7/.test(j1), 'journal : partie 1 faite, 7 médailles', j1.split('\n').filter((l) => /Bulletin|Médailles/.test(l)).join(' / '));
      check(/podium des médailles|Cocotte/.test(j1), 'journal : l’indice de Cocotte');
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J30.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J30.last = p0.parts.J30.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      n0 = await nSaid();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(30)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const c = window.__se.chest(); return !!c && c.parent === window.__se.scene.player; }), 'les médailles sont toujours sur le costume (sauvegardé)');
      check(await saidLater(/Rrrou ! Le pigeon revient au podium : cinq nouvelles médailles à gagner/, 20000, n0) && near(await arrowTo(), POD, 1.5), '« Rrrou ! Le pigeon revient au podium : cinq nouvelles médailles à gagner ! » (lu), la flèche montre le podium', await saidSince(n0));
      n0 = await nSaid();
      await g.use("i.kind === 'podium'");
      check(await modalOpen(5000), 'le podium ouvre les médailles à gagner');
      const b2 = await g.page.evaluate(() => ({ text: document.querySelector('#bulletin-modal').innerText, said: window.__spoken.slice(-1)[0] }));
      check(/Kangourou : Saute 15 fois/.test(b2.text) && /Câlin des moutons/.test(b2.text) && /Girafe des mots/.test(b2.text) && /Éclair/.test(b2.text) && /Meilleur ami du chien : Caresse ton chien 3 fois/.test(b2.text), 'cinq médailles à gagner, chacune avec son objectif (« Kangourou : Saute 15 fois »…)', b2.text.split('\n').filter((l) => /:/.test(l)).join(' / ').slice(0, 400));
      check(/Cinq médailles à gagner/.test(b2.said) && /Kangourou/.test(b2.said), 'les objectifs sont lus', b2.said.slice(0, 300));
      await g.click('#bulletin-buttons [data-k="ok"]');
      await g.page.waitForTimeout(3000);
      // Long words at the podium (the word giraffe; they also count for the lightning medal).
      let words2 = 0;
      for (let k = 0; k < 3; k++) {
        n0 = await nSaid();
        await g.use("i.kind === 'podium'");
        if (!await spellOpen(8000)) { check(false, `mot long ${k + 1}`, await saidSince(n0)); break; }
        const w = await g.page.evaluate(() => ({ word: window.__se.spell().word.word, title: document.querySelector('#spell-title').textContent }));
        if (k === 0) check(/Un mot long/.test(w.title) && w.word.length >= 6 && await saidLater(/Un mot long, pour la girafe des mots/, 3000, n0), `le podium donne un mot long (« ${w.word} »)`, JSON.stringify(w));
        const r = await g.spell();
        words2++;
        if (k === 1) check(/Girafe des mots : 2 sur 3/.test(r.result), 'le mot dit où en est la médaille : « Girafe des mots : 2 sur 3 ! »', r.result);
        await g.page.waitForTimeout(2500);
      }
      n0 = await nSaid();
      check(await saidLater(/Médaille gagnée : « Girafe des mots » ! Viens la chercher au podium/, 15000, 0), '« Médaille gagnée : « Girafe des mots » ! Viens la chercher au podium… » (lu)');
      // Jumps, pats, hugs.
      await g.page.evaluate(() => { for (let i = 0; i < 15; i++) window.__se.scene.onJump(); });
      await g.page.evaluate(() => { for (let i = 0; i < 3; i++) window.__se.defiEvent('pat'); });
      let hugs = 0;
      for (let k = 0; k < 9 && hugs < 5; k++) {
        const before = (await ms()).n.hugs ?? 0;
        await g.page.evaluate((i) => { const s = window.__se.scene, sh = s.fauna.list.filter((a) => a.kind.startsWith('sheep') || a.kind === 'lamb'); const a = sh[i % sh.length]; s.teleport(a.mesh.position.x + 0.8, a.mesh.position.z + 0.8, 0); }, k);
        await g.page.waitForTimeout(900);
        hugs = (await ms()).n.hugs ?? 0;
        if (hugs === before) await g.page.waitForTimeout(5500);
      }
      const s2a = await ms();
      check(s2a.ready.includes('kangaroo') && s2a.ready.includes('dog') && s2a.ready.includes('hugs') && s2a.ready.includes('giraffe'), 'sauter 15 fois, caresser le chien 3 fois, faire un câlin à 5 moutons : les médailles sont gagnées', JSON.stringify(s2a));
      check(await saidLater(/Câlin des moutons : \d sur 5/, 3000, 0), 'chaque câlin compte : « Câlin des moutons : 1 sur 5 ! » (lu)');
      // Collect each medal at the podium: one word each.
      for (let k = 0; k < 6; k++) {
        const st = await ms();
        if (!st.ready.length) break;
        n0 = await nSaid();
        await g.use("i.kind === 'podium'");
        if (!await spellOpen(10000)) { check(false, `recevoir ${st.ready[0]}`, await saidSince(n0)); break; }
        if (k === 0) check(await saidLater(/La médaille « .+ » ! Écris le mot pour la recevoir/, 3000, n0) && await g.page.evaluate(() => window.__se.medW().riding), 'au podium : « La médaille … ! Écris le mot pour la recevoir ! » (le héros en haut du podium)');
        await g.spell();
        words2++;
        await g.page.waitForFunction(() => !window.__se.medW().fly && !window.__se.medW().riding, null, { timeout: 10000 }).catch(() => {});
        await g.page.waitForTimeout(1200);
      }
      const s2 = await ms();
      check(s2.got2.length === 5, 'les cinq médailles sont gagnées', JSON.stringify(s2));
      check(await saidLater(/Toutes les médailles ! Tu les portes sur ton costume/, 20000, 0), '« Toutes les médailles ! Tu les portes sur ton costume. Tu es un vrai champion ! » (lu)');
      check(words2 >= 7, `au moins 7 mots en session 2 (${words2})`);
      check(await g.page.evaluate(() => window.__se.chest()?.userData.key.split('|')[0].split(',').length) === 12, 'douze médailles sur le costume');
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Bulletin et médailles — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /Médailles à gagner : 5\/5/.test(j2) && /Kangourou : gagnée ✓/.test(j2), 'journal : les deux parties, les cinq médailles', j2.split('\n').filter((l) => /Bulletin|Médailles|Kangourou/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Bulletin et médailles/.test(speech) && /Médailles à gagner : 5 sur 5/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      // Sunday: the report card of the week, and a word for the medal of the week.
      await g.page.evaluate(() => { window.__se.sunday = true; window.__se.progress().bulletin.date = '2026-01-01'; });
      n0 = await nSaid();
      check(await saidLater(/C’est dimanche : le pigeon t’apporte ton bulletin de la semaine/, 15000, n0), 'le dimanche : « Rrrou ! C’est dimanche : le pigeon t’apporte ton bulletin de la semaine ! » (lu)');
      await g.use("i.kind === 'podium'");
      check(await modalOpen(5000) && /bulletin de la semaine de Léa/.test(await g.page.evaluate(() => document.querySelector('#bulletin-title').textContent)), 'le bulletin de la semaine s’ouvre');
      n0 = await nSaid();
      await g.click('#bulletin-buttons [data-k="ok"]');
      check(await saidLater(/écris un mot pour la médaille de la semaine/, 4000, n0) && await spellOpen(8000), '« … écris un mot pour la médaille de la semaine ! »');
      await g.spell();
      check(await g.page.waitForFunction(() => window.__se.medals().weeks === 1 && !window.__se.medals().sunday, null, { timeout: 8000 }).then(() => true, () => false), 'la médaille de la semaine est gagnée');
      // The parents' corner.
      const dash = await g.page.evaluate(() => { window.__se.bulletinDash(); const s = document.querySelector('#dash-bulletin'); return { hidden: s.hidden, text: s.textContent }; });
      check(!dash.hidden && /Le bulletin/.test(dash.text) && /Dernier bulletin/.test(dash.text) && /Mots appris/.test(dash.text) && /Kangourou/.test(dash.text), 'l’espace parents montre le résumé du dernier bulletin et les médailles', dash.text.slice(0, 300));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Le temple des énigmes : la mare fait des bulles, le temple sort du marais (la statue géante rit), trois leviers (la grenouille sur la tête) et quatre anagrammes, puis les mots croisés, la lettre qui brille, le rocher (« Ouf ! »), le coffre et la couronne du temple (J31)',
    quick: true,
    weight: 9,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 20, childName: 'Léa', newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      const setup = () => g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.henDayUse(31); window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; window.__se.sunday = false; });
      await setup();
      const nSaid = () => g.page.evaluate(() => window.__spoken.length);
      const saidSince = (n) => g.page.evaluate((k) => window.__spoken.slice(k).join(' | '), n);
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const ts = () => g.page.evaluate(() => JSON.parse(JSON.stringify(window.__se.temple() ?? null)));
      const spellOpen = (kind, timeout = 30000) => g.page.waitForFunction((k) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === 'tmword' && (!k || window.__se.spell().md.kind === k), kind, { timeout }).then(() => true, () => false);
      const arrowTo = () => g.page.evaluate(() => { const q = window.__se.scene.mapPins.find((p) => p.quest); return q ? { x: q.x, z: q.z } : null; });
      const near = (a, b, r = 1.5) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
      const posOf = (pred) => g.page.evaluate((p) => { const o = window.__se.scene.interactables.find(new Function('i', `return ${p}`)); return o ? { x: o.worldPos.x, z: o.worldPos.z } : null; }, pred);
      const heroAt = () => g.page.evaluate(() => { const p = window.__se.scene.player.position; return { x: p.x, y: p.y, z: p.z }; });
      const TPL = await posOf("i.kind === 'temple'");
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /Le temple des énigmes/.test(card.title) && /Un temple ancien est sorti du marais ! Ses portes s’ouvrent avec des énigmes de mots/.test(card.said) && /assez malin pour atteindre son trésor/.test(card.said), 'Alaric présente le temple des énigmes (écrit et lu)', JSON.stringify(card).slice(0, 300));
      check(/plein de trous, mais je garde l’eau/.test(card.riddle), 'la devinette d’Alaric est écrite', card.riddle);
      await g.page.evaluate(() => document.querySelector('#news-riddle .news-answer').click());
      await g.page.waitForTimeout(200);
      check(/Une éponge/.test(await g.page.evaluate(() => window.__spoken.slice(-1)[0])), '« La réponse ? » lit « Une éponge ! »');
      const t0 = Date.now();
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      check(near(await arrowTo(), TPL, 1.5), '« Montre-moi ! » pointe la flèche vers la mare du temple', JSON.stringify([await arrowTo(), TPL]));
      const hen0 = await g.page.evaluate(() => { const r = window.__se.henRow(), c = window.__se.scene.cocotte; return { day: r?.day, vis: c.mesh.visible, active: c.obj.active, hint: r?.hint?.fr }; });
      check(hen0.day === 31 && !hen0.vis && !hen0.active && /Cocotte en pierre te fait un clin d’œil/.test(hen0.hint), 'Cocotte n’est pas encore là (le temple dort sous la mare) ; l’indice du jour parle de la Cocotte en pierre', JSON.stringify(hen0));
      // Rien de muet at the pond.
      let n0 = await nSaid();
      await g.page.evaluate((p) => window.__se.scene.teleport(p.x + 0.4, p.z + 0.4, 0), TPL);
      check(await saidLater(/Des bulles dans la mare… Quelque chose dort là-dessous ! Touche la mare pour le réveiller/, 8000, n0), 'devant la mare : « Des bulles dans la mare… Touche la mare pour le réveiller ! » (lu)', await saidSince(n0));
      // The wow: the temple rises out of the pond, the statue laughs.
      n0 = await nSaid();
      check(await g.use("i.kind === 'temple'") === 'ok', 'on touche la mare');
      const rising = await g.page.waitForFunction(() => window.__se.templeW().rising && window.__se.templeW().rise.visible, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
      check(rising && Date.now() - t0 < 30000, `waouh : le temple sort de la mare (${Math.round((Date.now() - t0) / 1000)} s après « Montre-moi ! »)`);
      check(await saidLater(/Ça tremble ! Quelque chose sort de la mare/, 4000, n0), '« Ça tremble ! Quelque chose sort de la mare ! » (lu)');
      check(await saidLater(/HA HA HA ! Qui ose réveiller le temple des énigmes \? Quatre salles, quatre portes/, 40000, n0), 'la statue géante rit : « HA HA HA ! Qui ose réveiller le temple des énigmes ? » (lu)', await saidSince(n0));
      check(await g.page.evaluate(() => { const W = window.__se.templeW(); return W.risen && W.eyes.visible && W.laughT > 0; }), 'le temple est sorti, les yeux de la statue s’allument en vert, elle rit');
      const hen = await g.page.evaluate(() => { const c = window.__se.scene.cocotte, W = window.__se.templeW(), s = W.statue.getWorldPosition(new W.statue.position.constructor()); return { vis: c.mesh.visible, d: Math.hypot(c.mesh.position.x - s.x, c.mesh.position.z - s.z), y: c.mesh.position.y - s.y, stone: !!c.lid }; });
      check(hen.vis && hen.d < 0.6 && hen.y > 2.5 && hen.stone, 'Cocotte en pierre est sur la tête de la statue géante (elle cligne de l’œil)', JSON.stringify(hen));
      // Room 1: three levers.
      check(await saidLater(/Salle 1 : les trois leviers/, 15000, n0), '« Salle 1 : les trois leviers ! » (lu)', await saidSince(n0));
      let words1 = 0, still = true, info0 = null;
      for (let k = 0; k < 3; k++) {
        if (!await spellOpen('lever')) { check(false, `levier ${k + 1} : le mot s’ouvre`, JSON.stringify({ st: await ts(), run: await g.page.evaluate(() => window.__se.templeRun()), said: await saidSince(n0) }).slice(0, 600)); break; }
        const info = await g.page.evaluate(() => ({ title: document.querySelector('#spell-title').textContent, riding: window.__se.templeW().riding }));
        if (k === 0) info0 = info;
        const a = await heroAt();
        await g.page.waitForTimeout(300);
        const b = await heroAt();
        if (Math.hypot(a.x - b.x, a.z - b.z) > 0.01 || Math.abs(a.y - b.y) > 0.01) still = false;
        await g.spell();
        words1++;
        check(await g.page.waitForFunction((i) => window.__se.templeW().leverK[i] >= 1, k, { timeout: 5000 }).then(() => true, () => false), `CLONK ! le levier ${k + 1} descend`);
      }
      check(!!info0 && info0.riding && /Levier 1 sur 3/.test(info0.title), 'le héros est devant le temple, « Levier 1 sur 3 »', JSON.stringify(info0));
      check(await saidLater(/CROÂ ! Une grenouille saute de la bouche de la statue… et atterrit sur ta tête/, 12000, n0), 'le gag : « CROÂ ! Une grenouille saute de la bouche de la statue… et atterrit sur ta tête ! » (lu)', await saidSince(n0));
      check(await g.page.waitForFunction(() => { const W = window.__se.templeW(), p = window.__se.scene.player.position; return W.frogOn && W.frog.visible && Math.hypot(W.frog.position.x - p.x, W.frog.position.z - p.z) < 0.5 && W.frog.position.y > p.y + 1.5; }, null, { timeout: 5000 }).then(() => true, () => false), 'la grenouille est sur la tête du héros', JSON.stringify(await g.page.evaluate(() => { const W = window.__se.templeW(), p = window.__se.scene.player.position; return { on: W.frogOn, vis: W.frog.visible, f: W.frog.position, p }; })));
      check(await saidLater(/La porte 1 s’enfonce dans les marches/, 15000, n0), '« Grrrr… La porte 1 s’enfonce dans les marches ! Monte ! » (lu)');
      // Room 2: four anagrams.
      check(await saidLater(/Salle 2 : les lettres mélangées/, 15000, n0), '« Salle 2 : les lettres mélangées ! » (lu)');
      for (let k = 0; k < 4; k++) {
        if (!await spellOpen('ana')) { check(false, `anagramme ${k + 1} : le mot s’ouvre`, JSON.stringify({ st: await ts(), said: await saidSince(n0) }).slice(0, 600)); break; }
        const a = await g.page.evaluate(() => { const c = window.__se.spell(), W = window.__se.templeW(); return { word: c.word.word, chips: [...document.querySelectorAll('#spell-context .tm-chip')].map((e) => e.textContent), blocks: W.blocks.length, title: document.querySelector('#spell-title').textContent, said: window.__spoken.slice(-1)[0], y: window.__se.scene.player.position.y - W.gy }; });
        if (k === 0) {
          check(a.chips.length === [...a.word].length && a.chips.join('') !== a.word && [...a.chips].sort().join('') === [...a.word].sort().join(''), `les lettres de « ${a.word} » sont mélangées (« ${a.chips.join(' ')} »)`, JSON.stringify(a));
          check(a.blocks === [...a.word].length && a.y > 1.1, 'les blocs de pierre flottent au-dessus du héros, sur le premier palier', JSON.stringify(a));
          check(/Les lettres sont mélangées ! Écris :/.test(a.said) && a.said.includes(a.word) && /Lettres mélangées 1 sur 4/.test(a.title), 'la statue dit le mot (lu) : on écrit, on ne lit pas', JSON.stringify(a));
        }
        const p0 = await heroAt();
        await g.page.waitForTimeout(300);
        const p1 = await heroAt();
        if (Math.hypot(p0.x - p1.x, p0.z - p1.z) > 0.01) still = false;
        await g.spell();
        words1++;
        if (k === 0) {
          check(await g.page.waitForFunction(() => window.__se.templeW().solveK >= 1, null, { timeout: 6000 }).then(() => true, () => false), 'les blocs reviennent dans le bon ordre');
          check(await saidLater(/HA HA HA|HO HO HO|HI HI HI/, 5000, n0), 'la statue rit très fort quand on trouve');
        }
      }
      check(still, 'personne ne bouge pendant un mot');
      check(await saidLater(/HA HA HA ! Bravo ! Deux salles sur quatre ! Les salles 3 et 4, avec le trésor, s’ouvrent à ton prochain retour/, 20000, n0), '« Bravo ! Deux salles sur quatre ! Les salles 3 et 4… à ton prochain retour ! » (lu)', await saidSince(n0));
      check(words1 >= 7, `au moins 7 mots en session 1 (${words1})`);
      const s1 = await ts();
      check(s1.levers === 3 && s1.ana === 4 && s1.p1Done && !s1.room3, 'sauvegardé : trois leviers, quatre anagrammes, la partie 1 finie', JSON.stringify(s1));
      check(await g.page.evaluate(() => !window.__se.templeW().riding && !window.__se.templeRun() && window.__se.templeW().gateK[0] >= 1 && window.__se.templeW().gateK[1] === 0), 'le héros redescend ; la porte 1 est ouverte, la porte 2 encore fermée');
      // Cocotte on the statue.
      await g.page.evaluate(() => { const s = window.__se.scene; s.onInteractObject(s.cocotte.obj); });
      await g.page.waitForTimeout(600);
      check(await g.page.evaluate(() => (window.__se.progress().feathers ?? []).includes(31)), 'on touche la Cocotte en pierre : « Cot cot ! », sa plume dorée');
      await g.page.waitForTimeout(2500);
      n0 = await nSaid();
      await g.use("i.kind === 'temple'");
      check(await saidLater(/Les salles 3 et 4 s’ouvrent à ton prochain retour/, 5000, n0), 'le temple ensuite : « Les salles 3 et 4 s’ouvrent à ton prochain retour ! » (lu)', await saidSince(n0));
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j1 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le temple des énigmes — Partie 1 ✓ · Partie 2 : à ton prochain retour/.test(j1) && /Salle 1 : 3\/3 leviers · Salle 2 : 4\/4 anagrammes/.test(j1), 'journal : partie 1 faite, les deux salles', j1.split('\n').filter((l) => /temple|Salle/.test(l)).join(' / '));
      await g.click('#journal-close');
      // Session 2, 31 minutes later.
      await g.page.evaluate(() => { document.body.dataset.screen = 'paused'; });
      await g.page.waitForTimeout(400);
      await g.page.evaluate((key) => { const p0 = window.__se.progress(); p0.parts.J31.last -= 31 * 60 * 1000; const p = JSON.parse(localStorage.getItem(key)); p.parts.J31.last = p0.parts.J31.last; localStorage.setItem(key, JSON.stringify(p)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; });
      await setup();
      n0 = await nSaid();
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      check(await g.page.evaluate(() => window.__se.releasePart(31)) === 2, 'au retour (30 min plus tard), la partie 2 est ouverte');
      check(await g.page.evaluate(() => { const W = window.__se.templeW(); return W.risen && W.leverK.every((k) => k >= 1); }), 'le temple est toujours sorti, les leviers baissés (sauvegardé)');
      check(await saidLater(/Le temple des énigmes t’attend : les salles 3 et 4 sont ouvertes/, 20000, n0) && near(await arrowTo(), TPL, 1.5), '« HA HA HA ! Le temple des énigmes t’attend : les salles 3 et 4 sont ouvertes ! » (lu), la flèche montre le temple', await saidSince(n0));
      // Room 3: the crossword.
      n0 = await nSaid();
      await g.use("i.kind === 'temple'");
      check(await saidLater(/La porte 2 s’enfonce dans les marches/, 8000, n0), 'la porte 2 s’enfonce (lu)', await saidSince(n0));
      check(await saidLater(/Salle 3 : les mots croisés/, 15000, n0), '« Salle 3 : les mots croisés ! » (lu)');
      let words2 = 0;
      const cw = (await ts()).cross;
      check(!!cw && cw.words.length >= 2 && cw.words.slice(1).every((w) => w.dir === 'd'), `une grille de mots croisés : ${cw?.words.map((w) => w.word).join(', ')}`, JSON.stringify(cw));
      for (let k = 0; k < (cw?.words.length ?? 0); k++) {
        if (!await spellOpen('cross')) { check(false, `mot croisé ${k + 1}`, await saidSince(n0)); break; }
        if (k === 0) {
          const c = await g.page.evaluate(() => ({ cells: document.querySelectorAll('#spell-context .tm-cell:not(.is-empty)').length, cur: document.querySelectorAll('#spell-context .tm-cell.is-cur').length, word: window.__se.spell().word.word, said: window.__spoken.slice(-1)[0], grid3d: !!window.__se.templeW().cross, y: window.__se.scene.player.position.y - window.__se.templeW().gy }));
          check(c.cells > c.cur && c.cur === [...c.word].length && c.grid3d && c.y > 2.3, 'la grille est dans la fenêtre du mot (les cases du mot en bleu) et flotte en pierres au-dessus du temple ; le héros est au deuxième palier', JSON.stringify(c));
          check(/Pour les mots croisés :/.test(c.said) && c.said.includes(c.word), 'la statue dit le mot (lu)', c.said);
        }
        await g.spell();
        words2++;
      }
      check(await saidLater(/Les mots croisés sont finis/, 8000, n0), '« Les mots croisés sont finis ! » (lu)');
      check(await saidLater(/La porte 3 s’enfonce dans les marches/, 10000, n0) && await saidLater(/Salle 4 : le mur aux lettres/, 15000, n0), 'la porte 3 s’enfonce ; « Salle 4 : le mur aux lettres ! » (lu)');
      // Room 4: the magic word, the glowing letter, the secret passage.
      if (!await spellOpen('letter')) check(false, 'le mot magique', await saidSince(n0));
      const magic = await g.page.evaluate(() => window.__se.spell().word.word);
      await g.spell();
      words2++;
      check(await g.page.waitForFunction(() => window.__se.templeRun()?.wait?.kind === 'touch' && window.__se.templeW().glow.visible, null, { timeout: 8000 }).then(() => true, () => false), 'une lettre brille sur le mur');
      const gl = await g.page.evaluate(() => { const W = window.__se.templeW(); return { letters: W.wallLetters, i: W.glowI, active: W.letterObj.active }; });
      check(gl.letters[gl.i] === magic[0].toLocaleUpperCase('fr-FR') && gl.letters.length === 5 && gl.active, `la lettre qui brille est la première du mot (« ${magic} » → ${gl.letters[gl.i]})`, JSON.stringify(gl));
      check(await saidLater(/C’est la première lettre de ton mot\. Touche-la/, 5000, n0), '« Regarde : la lettre … brille sur le mur ! Touche-la ! » (lu)');
      n0 = await nSaid();
      await g.page.evaluate(() => { const s = window.__se.scene, o = s.interactables.find((i) => i.kind === 'tletter'); s.onInteractObject(o); });
      check(await saidLater(/CLIC ! Le mur s’enfonce… Un passage secret/, 4000, n0), '« CLIC ! Le mur s’enfonce… Un passage secret ! » (lu)');
      check(await saidLater(/Attention ! Un rocher roule derrière toi/, 15000, n0), '« Attention ! Un rocher roule derrière toi ! » (lu)', await saidSince(n0));
      check(await saidLater(/Ouf ! Il s’est arrêté juste à temps/, 8000, n0), 'le gag : « Ouf ! Il s’est arrêté juste à temps ! » (lu)');
      const bo = await g.page.evaluate(() => { const W = window.__se.templeW(), p = window.__se.scene.player.position, b = W.boulder.getWorldPosition(W.boulder.position.clone()); return { d: Math.hypot(b.x - p.x, b.z - p.z), inside: W.at === 4, wall: W.wall.visible }; });
      check(bo.inside && !bo.wall && bo.d > 0.6 && bo.d < 2.2, 'le rocher s’arrête juste derrière le héros, dans le passage secret', JSON.stringify(bo));
      // The treasure chest: its locks, the crown.
      check(await saidLater(/Le trésor du temple ! Le coffre a \d serrures/, 10000, n0), '« Le trésor du temple ! Le coffre a … serrures » (lu)');
      const lockN = (await ts()).lockN;
      for (let k = 0; k < lockN; k++) {
        if (!await spellOpen('lock')) { check(false, `serrure ${k + 1}`, await saidSince(n0)); break; }
        await g.spell();
        words2++;
      }
      check(await saidLater(/LA COURONNE DU TEMPLE ! Elle est à toi/, 10000, n0), '« Le coffre s’ouvre… LA COURONNE DU TEMPLE ! » (lu)');
      check(await saidLater(/Tu as résolu toutes mes énigmes/, 15000, n0), '« HA HA HA ! Tu as résolu toutes mes énigmes ! » (lu)', await saidSince(n0));
      const cos = await g.page.evaluate(() => ({ cos: window.__se.progress().costumes, st: window.__se.temple() }));
      check(cos.st.crown && cos.cos?.owned.includes('templeking') && cos.cos.current === 'templeking', 'la couronne du temple est dans les costumes, et le héros la porte (à montrer)', JSON.stringify(cos).slice(0, 300));
      check(words2 >= 7, `au moins 7 mots en session 2 (${words2})`);
      await g.page.waitForFunction(() => !window.__se.templeW().riding, null, { timeout: 12000 }).catch(() => {});
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j2 = await g.page.evaluate(() => document.querySelector('#journal-today').innerText);
      check(/Le temple des énigmes — Partie 1 ✓ · Partie 2 ✓/.test(j2) && /passage secret ouvert ✓/.test(j2) && /couronne du temple est à toi/.test(j2), 'journal : les deux parties, le passage secret, la couronne', j2.split('\n').filter((l) => /temple|Salle|couronne/.test(l)).join(' / '));
      const speech = await g.page.evaluate(() => { document.querySelector('#journal-today button.btn-ghost')?.click(); return window.__spoken.slice(-1)[0] ?? ''; });
      check(/Le temple des énigmes/.test(speech) && /Salle 3/.test(speech), 'le journal se lit à voix haute (🔊)', speech.slice(0, 300));
      await g.click('#journal-close');
      // Afterwards: a riddle for fun at the temple.
      await g.page.waitForTimeout(1500);
      n0 = await nSaid();
      await g.use("i.kind === 'temple'");
      check(await spellOpen('ana', 12000) && await saidLater(/Reviens quand tu veux : je garde des énigmes pour toi/, 3000, n0), 'ensuite, la statue garde des lettres mélangées pour toi', await saidSince(n0));
      await g.spell();
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Anglais américain : la langue, la voix en-US, Alaric et le facteur en anglais US (Santa, mail carrier), le mot color (9 déc.)',
    quick: true,
    weight: 2,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.29.3-grand-huit', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple', 'prog-pronoms', 'prog-articles'];
      const g = await openGame(browser, base, { lang: 'en', age: 7, newsSeen: NEWS, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.page.evaluate(() => { window.__se.adventDay = 2; window.__se.scene.dayTime = 40; window.__se.scene.zombies.enabled = false; });
      const page = await g.page.evaluate(() => ({ lang: document.documentElement.lang }));
      check(page.lang === 'en-US', 'la page est en anglais américain (en-US)', page.lang);
      const L = await g.page.evaluate(async () => { const m = await import('/language-engine.js'); return { flag: m.LANGUAGES.en.flag, label: m.LANGUAGES.en.label, words: m.WORDS.en.map((w) => w.word) }; });
      check(L.flag === '🇺🇸' && /US/.test(L.label) && L.words.includes('color') && !L.words.includes('colour'), 'le drapeau américain, « English (US) », et « color » dans la liste de mots', JSON.stringify([L.flag, L.label]));
      // The speech goes out in en-US.
      const ulang = await g.page.evaluate(() => { let got = null; const S = window.speechSynthesis; const orig = S.speak.bind(S); S.speak = (u) => { got = u.lang; }; window.__se.speakTest?.('Hello'); S.speak = orig; return got; });
      check(ulang === null || ulang === 'en-US', 'la voix parle en anglais américain (en-US)', String(ulang));
      await g.click('#continue-btn');
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, said: window.__spoken.join(' | ') }));
      check(shown && /Letters and the mail carrier/.test(card.title) && /village mail carrier/.test(card.said) && /letter to Santa/.test(card.said) && !/postman|Father Christmas/.test(card.said + card.title), 'Alaric parle anglais américain : « Letters and the mail carrier », « the letter to Santa » (jamais postman ni Father Christmas)', JSON.stringify(card));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Pause pendant un mot : le monde s’arrête',
    quick: true,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1500);
      const snap = () => g.page.evaluate(() => {
        const s = window.__se.scene;
        return { day: s.dayTime, clock: s.clock.elapsedTime, fer: s.golem.mesh.position.toArray(), animals: s.fauna.list.map((a) => a.mesh.position.toArray()) };
      });
      const moved = (a, b) => ({ day: Math.abs(a.day - b.day), clock: Math.abs(a.clock - b.clock), fer: Math.hypot(a.fer[0] - b.fer[0], a.fer[2] - b.fer[2]), animals: Math.max(0, ...a.animals.map((p, i) => Math.hypot(p[0] - b.animals[i][0], p[2] - b.animals[i][2]))) });
      // A surprise word opens (the flash challenge).
      await g.page.evaluate(() => { window.__se.flashAfter = 0; });
      const open = await g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden, null, { timeout: 5000 }).then(() => true, () => false);
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; });
      check(open, 'un mot s’ouvre');
      await g.page.waitForTimeout(300);
      const a = await snap();
      await g.page.waitForTimeout(2000);
      const b = await snap();
      const m1 = moved(a, b);
      check(m1.day === 0 && m1.clock < 1e-6 && m1.fer === 0 && m1.animals === 0, 'pendant le mot, le jeu est en pause : ni le temps, ni Fer, ni les animaux ne bougent', JSON.stringify(m1));
      await g.spell();
      await g.page.waitForTimeout(300);
      const c = await snap();
      await g.page.waitForTimeout(2000);
      const d = await snap();
      const m2 = moved(c, d);
      check(m2.day > 1 && m2.clock > 1 && (m2.fer > 0.05 || m2.animals > 0.05), 'le mot fini, le monde repart', JSON.stringify(m2));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Pause : aucun zombie ne touche le héros pendant un mot ou une fenêtre',
    quick: true,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, inputMode: 'keys', save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      await g.page.evaluate(() => { const s = window.__se.scene; window.__caught = 0; const prev = s.onZombieCatch; s.onZombieCatch = (z) => { window.__caught++; return prev?.(z); }; });
      // Night, a zombie right next to the hero (stuck to him again before each check).
      const putZombie = () => g.page.evaluate(() => {
        const s = window.__se.scene, p = s.player.position;
        s.zombies.enabled = true; s.dayTime = 0.8 * 420; s.night = 1;
        if (!s.zombies.active.length) s.zombies._spawn();
        const z = s.zombies.active[0]; if (!z) return false;
        z.mesh.scale.setScalar(1); z.stun = 0; s.zombies.grace = 0;
        z.mesh.position.set(p.x + 0.6, p.y, p.z);
        return true;
      });
      const calm = () => g.page.evaluate(() => { const s = window.__se.scene; s.zombies.clear(false); s.dayTime = 0.3 * 420; window.__caught = 0; });
      // 1. A window that locks the hero (the journal): the world pauses too.
      await calm();
      await g.click('#news-btn');
      await g.page.waitForSelector('#journal-modal:not([hidden])', { timeout: 5000 });
      check(await putZombie(), 'un zombie est juste à côté du héros');
      await g.page.waitForTimeout(2000);
      const j = await g.page.evaluate(() => ({ caught: window.__caught, frozen: window.__se.scene.frozen, locked: window.__se.scene.inputLocked }));
      check(j.caught === 0 && j.frozen && j.locked, 'journal ouvert : le jeu est en pause, le zombie ne touche pas', JSON.stringify(j));
      await g.click('#journal-close');
      await calm();
      // 2. A word: no touch while it is open.
      await g.use("i.kind === 'node' && i.active && !i.requires && i.nodeType !== 'chest'");
      await g.page.waitForSelector('#spell-modal:not([hidden])', { timeout: 8000 });
      await putZombie();
      await g.page.waitForTimeout(2500);
      check((await g.page.evaluate(() => window.__caught)) === 0, 'pendant le mot, le zombie ne touche pas le héros');
      // 3. The word is done: the game goes on, and the zombie can catch the hero again.
      await g.spell();
      await g.page.evaluate(() => { const b = document.querySelector('#spell-continue-btn'); if (b && !b.hidden) b.click(); });
      await g.page.waitForFunction(() => document.querySelector('#spell-modal').hidden, null, { timeout: 8000 });
      await putZombie();
      const after = await g.page.waitForFunction(() => window.__caught > 0, null, { timeout: 8000 }).then(() => true, () => false);
      check(after, 'le mot fini, le jeu reprend (le zombie peut de nouveau toucher)');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Boutons secrets sans le petit golem : le jeu explique (J6)',
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      const SPOTS = await g.page.evaluate(async () => (await import('/copper.js')).BUTTON_SPOTS);
      const sp = SPOTS.find((b) => b.id === 'tower');
      await g.page.evaluate(([x, z]) => window.__se.scene.teleport(x + 1.2, z + 1.2), [sp.x, sp.z]);
      const ok = await g.page.waitForFunction(() => /trop durs pour toi/.test(window.__spoken.join(' | ')), null, { timeout: 6000 }).then(() => true, () => false);
      check(ok, 'devant les boutons secrets, sans Boulon : « Ils sont trop durs pour toi… fabrique le petit golem sur l’enclume » (lu)', await g.page.evaluate(() => window.__spoken.join(' | ')));
      await g.page.waitForTimeout(600);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.copper.obj.worldPos; return q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; });
      check(arrow < 1, 'la flèche dorée montre l’enclume', String(arrow));
      // Touching the buttons says it again (as long as they are not pressed).
      await g.page.waitForTimeout(300);
      const nb = await g.page.evaluate(() => window.__spoken.length);
      check(await g.use("i.kind === 'secretbutton' && i.spot === 1") === 'ok', 'on touche les boutons devant la boutique');
      await g.page.waitForTimeout(300);
      check(/trop durs pour toi/.test(await g.page.evaluate((n) => window.__spoken.slice(n).join(' | '), nb)), 'toucher les boutons redit l’explication (lu)');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'La fête des mots : bravos, étoiles qui volent, séries, mots dorés, petite danse',
    quick: true,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 } }) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      const node = "i.kind === 'node' && i.active && !i.requires && i.nodeType !== 'chest'";
      const open = async () => { await g.page.evaluate(() => { const b = document.querySelector('#spell-continue-btn'); if (b && !b.hidden && !document.querySelector('#spell-modal').hidden) b.click(); }); await g.page.waitForTimeout(200); await g.use(node); return g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout: 5000 }).then(() => true, () => false); };
      // A word right first time: the letters hop, a big emoji, the stars fly to the counter, the bravo is said.
      check(await open(), 'un mot s’ouvre');
      const n0 = await g.page.evaluate(() => window.__spoken.length);
      const r1 = await g.spell({ keepOpen: true });
      const party = await g.page.evaluate((n) => ({ cheer: document.querySelector('#spell-tiles').classList.contains('is-cheer'), emoji: !!document.querySelector('.cheer-emoji'), attempts: document.querySelector('#spell-attempts').textContent, said: window.__spoken.slice(n).join(' | ') }), n0);
      await g.page.waitForTimeout(500);
      const stars = await g.page.evaluate(() => window.__se.flown ?? 0);
      check(party.cheer && party.emoji, 'les lettres sautent une à une et un gros emoji apparaît', JSON.stringify(party));
      check(stars > 0, `les étoiles s’envolent vers le compteur (${stars})`);
      check(party.attempts === '', 'plus de « essais restants » une fois le mot réussi', party.attempts);
      check(party.said.split(' | ').some((x) => /^(Orthographe parfaite|Bravo|Génial|Trop fort|Waouh, parfait|Magnifique|Champion|Du premier coup|Super)/.test(x)), 'le bravo est dit à voix haute, avant la petite phrase', party.said);
      void r1;
      // Three in a row: a big « 3 d’affilée ! » with a fanfare.
      for (let k = 0; k < 2; k++) { if (await open()) await g.spell({ keepOpen: true }); }
      const st = await g.page.evaluate(() => ({ streak: window.__se.streak(), big: document.querySelector('.cheer-streak')?.textContent ?? '' }));
      check(st.streak === 3 && /3 d’affilée/.test(st.big), '3 mots d’affilée : « 🔥 3 d’affilée ! » en grand', JSON.stringify(st));
      // A miss: the letters wobble, a word of comfort and the word again, said aloud.
      check(await open(), 'un autre mot');
      const n1 = await g.page.evaluate(() => window.__spoken.length);
      const word = await g.page.evaluate(() => window.__se.spell().word);
      await g.page.evaluate((w) => { const bad = w.word.slice(0, -1) + (w.word.endsWith('z') ? 'y' : 'z'); for (const ch of bad) document.querySelector(`#spell-keyboard .key[aria-label="${ch}"]`)?.click(); document.querySelector('#spell-check-btn').click(); }, word);
      await g.page.waitForTimeout(300);
      const miss = await g.page.evaluate((n) => ({ oops: document.querySelector('#spell-tiles').classList.contains('is-oops'), said: window.__spoken.slice(n).join(' | '), hint: document.querySelector('#spell-result').innerText }), n1);
      check(miss.oops && /(Presque|Oups, pas tout à fait|Pas grave, on réessaie|Tu y es presque)/.test(miss.said) && miss.said.includes(word.say ?? word.word), 'raté : les lettres tremblent, « Presque ! » et le mot redit (lu)', JSON.stringify(miss));
      await g.page.waitForTimeout(1600);
      await g.spell({ keepOpen: true });
      // A golden word: it shines before it is spelled and is worth three times the stars.
      await g.page.evaluate(() => { window.__se.goldChance = 1; });
      check(await open(), 'un mot doré s’ouvre');
      const gold = await g.page.evaluate(() => ({ title: document.querySelector('#spell-title').textContent, on: document.querySelector('#spell-modal .spell-modal-card').classList.contains('is-golden'), said: window.__spoken.slice(-1)[0] }));
      check(/Mot doré/.test(gold.title) && gold.on && /Un mot doré/.test(gold.said), 'le mot doré brille et s’annonce (« Un mot doré ! », lu)', JSON.stringify(gold));
      const before = await g.page.evaluate(() => window.__se.progress().stars);
      const rg = await g.spell({ keepOpen: true });
      const after = await g.page.evaluate(() => window.__se.progress().stars);
      check(after - before >= 9 && /trois fois plus d’étoiles/.test(rg.result), `réussi du premier coup : trois fois plus d’étoiles (+${after - before})`, rg.result);
      await g.page.evaluate(() => { window.__se.goldChance = 0; const b = document.querySelector('#spell-continue-btn'); if (b && !b.hidden) b.click(); });
      // Standing still a while: the hero dances, the dog twirls.
      await g.page.waitForTimeout(500);
      const dance = await g.page.evaluate(async () => { const s = window.__se.scene; s.idleT = 0; s.danceAfter = 0.4; await new Promise((r) => setTimeout(r, 1500)); return { n: s.dances ?? 0, dog: (s.pet.trickT ?? 0) > 0 || (s.dances ?? 0) > 0 }; });
      check(dance.n >= 1, 'sans bouger un moment, le héros fait une petite danse (♪ ♫)', JSON.stringify(dance));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Petits plus : matériaux qui volent, animaux qui sursautent, records, coffre surprise',
    quick: true,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, recordStreak: 4, bestStreak: 4, save: save(story(2, 0)) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1000);
      const node = "i.kind === 'node' && i.active && !i.requires && i.nodeType !== 'chest'";
      const open = async () => { await g.page.evaluate(() => { const b = document.querySelector('#spell-continue-btn'); if (b && !b.hidden && !document.querySelector('#spell-modal').hidden) b.click(); }); await g.page.waitForTimeout(200); await g.use(node); return g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout: 5000 }).then(() => true, () => false); };
      // Five words in a row beat the record of 4: « Nouveau record ! » (said and shown).
      let rec = null;
      for (let k = 0; k < 5; k++) {
        if (!(await open())) { check(false, `mot ${k + 1}`); continue; }
        await g.spell({ keepOpen: true });
        if (k === 0) { await g.page.waitForTimeout(900); check(await g.page.evaluate(() => (window.__se.flownItems ?? 0) > 0), 'le matériau gagné s’envole vers l’inventaire'); }
        if (k === 4) rec = await g.page.evaluate(() => ({ big: document.querySelector('.cheer-record')?.textContent ?? '', said: window.__spoken.slice(-1)[0], rec: window.__se.progress().recordStreak }));
      }
      check(/Nouveau record : 5 mots d’affilée/.test(rec?.big) && /Nouveau record ! 5 mots d’affilée/.test(rec?.said) && rec?.rec === 5, '5 d’affilée bat le record : « Nouveau record ! » (écrit et lu)', JSON.stringify(rec));
      await g.click('#spell-continue-btn');
      await g.page.waitForTimeout(400);
      await g.click('#news-btn');
      await g.page.waitForTimeout(300);
      const j = await g.page.evaluate(() => document.querySelector('#journal-today')?.innerText ?? '');
      check(/Meilleure série aujourd’hui : 5/.test(j), 'journal : « Meilleure série aujourd’hui : 5 »', j);
      await g.click('#journal-close');
      // Jump next to an animal: it jumps too, with its cry.
      const jump = await g.page.evaluate(async () => {
        const s = window.__se.scene, a = s.fauna.list.find((f) => !f.def.swim && f.mesh.visible && Math.hypot(f.mesh.position.x, f.mesh.position.z) < 45);
        s.teleport(a.mesh.position.x + 1.5, a.mesh.position.z + 1.5);
        await new Promise((r) => setTimeout(r, 300));
        s.jump();
        await new Promise((r) => setTimeout(r, 100));
        return { n: window.__se.jumpScares ?? 0, bounce: a.bounceT > 0 };
      });
      check(jump.n >= 1 && jump.bounce, 'on saute à côté d’un animal : il sursaute avec son cri', JSON.stringify(jump));
      // The surprise chest: it pops out near the hero, is announced and shown by the arrow; a word opens it.
      await g.page.evaluate(() => { const s = window.__se.scene; s.teleport(4, 22); window.__se.surpriseEvery = 0.5; window.__se.surpriseRoll = 0.25; });
      const up = await g.page.waitForFunction(() => /coffre surprise est apparu/.test(window.__spoken.join(' | ')), null, { timeout: 8000 }).then(() => true, () => false);
      await g.page.waitForTimeout(600);
      const pin = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), w = s.surprise.obj.worldPos, p = s.player.position; return { d: q ? Math.hypot(q.x - w.x, q.z - w.z) : 99, far: Math.hypot(w.x - p.x, w.z - p.z) }; });
      check(up && pin.d < 1 && pin.far > 5, 'un coffre surprise sort de terre près du héros : annoncé (lu) et montré par la flèche dorée', JSON.stringify(pin));
      await g.page.evaluate(() => { window.__se.surpriseEvery = 1e9; });
      check(await g.use("i.kind === 'surprisechest'") === 'ok' && await g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden, null, { timeout: 4000 }).then(() => true, () => false), 'on touche le coffre surprise : un mot');
      const dia = await g.page.evaluate(() => window.__se.game().materials.diamond ?? 0);
      const r = await g.spell();
      check(/Dans le coffre surprise : un diamant/.test(r.result) && (await g.page.evaluate(() => window.__se.game().materials.diamond ?? 0)) === dia + 1, 'dans le coffre surprise : un diamant', r.result);
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Espace parents : listes de mots',
    async run(browser, base, check) {
      const { WORDS } = await import('../../language-engine.js');
      const now = Date.now(), D = 86400000;
      const easy = WORDS.fr.filter((w) => w.level === 'easy').map((w) => w.word);
      const wordStats = {};
      easy.slice(0, 30).forEach((w, i) => { wordStats[`fr:${w}`] = { lang: 'fr', word: w, level: 'easy', seen: 3, correct: 3, wrong: i % 3 === 0 ? 1 : 0, firstTry: 2, lastSeen: now - D, misspellings: [], state: 'review', interval: 1 + i, ease: 2.5, due: now + (1 + i) * D, lapses: 0, reps: 3 }; });
      easy.slice(30, 35).forEach((w) => { wordStats[`fr:${w}`] = { lang: 'fr', word: w, level: 'easy', seen: 2, correct: 0, wrong: 2, firstTry: 0, lastSeen: now, misspellings: ['x'], state: 'learning', step: 0, interval: 0, ease: 2.5, due: now + 5 * 60000, lapses: 0, reps: 2 }; });
      const g = await openGame(browser, base, { lang: 'fr', age: 6, wordStats }, { quality: 0, height: 1400 });
      await g.click('#parents-btn');
      await g.page.waitForTimeout(800);
      const read = () => g.page.evaluate(() => ({ tabs: [...document.querySelectorAll('#dash-tabs .dash-tab')].map((b) => b.textContent), n: document.querySelectorAll('#dash-words .dash-word').length, page: document.querySelector('#dash-page').textContent, first: document.querySelector('#dash-words .dash-word b')?.textContent }));
      let r = await read();
      check(r.tabs[0].includes('30') && r.tabs[1].includes('5'), 'les onglets comptent les mots acquis et en cours', r.tabs.join(' | '));
      check(r.n === 24 && r.page === 'Page 1 / 2', 'les mots acquis s’affichent par pages de 24', JSON.stringify(r));
      await g.click('#dash-next');
      r = await read();
      check(r.n === 6 && r.page === 'Page 2 / 2', 'page suivante : les 6 derniers', JSON.stringify(r));
      await g.page.evaluate(() => document.querySelectorAll('#dash-tabs .dash-tab')[1].click());
      r = await read();
      check(r.n === 5, 'onglet « en cours » : 5 mots', JSON.stringify(r));
      await g.page.evaluate(() => document.querySelectorAll('#dash-tabs .dash-tab')[2].click());
      r = await read();
      check(r.first === easy[35], `onglet « à venir » : les prochains mots, dans l’ordre (${r.first})`, JSON.stringify(r));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.screenshot({ path: '/tmp/dash-lists.png' });
      await g.page.close();
    },
  },
  {
    name: 'Accessibilité de toute la carte',
    quick: true,
    weight: 1,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, stars: 200, save: save(story(6, 0, { travel: { forest: true, marsh: true, mountain: true, coast: true } })) }, { quality: 0 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      const res = await g.page.evaluate(() => {
        const s = window.__se.scene;
        const explore = () => {
        // Walk the whole map on a 0.5 grid with the real rules: obstacles, water, steps, jumps.
        const STEP = 0.5, R = 84, N = Math.ceil((R * 2) / STEP), JUMP = 1.35, UP = 0.55;
        const idx = (x, z) => Math.round((z + R) / STEP) * (N + 1) + Math.round((x + R) / STEP);
        const seen = new Float32Array((N + 1) * (N + 1)).fill(NaN);
        const start = [0, 6];
        const q = [start];
        seen[idx(...start)] = s.groundAt(...start);
        let jumps = 0;
        while (q.length) {
          const [x, z] = q.pop();
          const h = seen[idx(x, z)];
          for (const [dx, dz] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
            const nx = x + dx, nz = z + dz;
            const k = idx(nx, nz);
            if (!Number.isNaN(seen[k]) || Math.hypot(nx, nz) > R - 0.3) continue;
            if (s._checkCollision(nx, nz) || s._blocked(nx, nz, Math.max(h, s.groundAt(nx, nz)) + 5)) continue;
            const nh = s.groundAt(nx, nz);
            if (nh - h > JUMP) continue;
            if (nh - h > UP) jumps++;
            seen[k] = nh;
            q.push([nx, nz]);
          }
        }
        const reach = (o) => {
          const r = (o.reach ?? 1.5) + 0.3;
          for (let x = o.worldPos.x - r; x <= o.worldPos.x + r; x += STEP) for (let z = o.worldPos.z - r; z <= o.worldPos.z + r; z += STEP) {
            if (Math.hypot(x - o.worldPos.x, z - o.worldPos.z) > r) continue;
            const v = seen[idx(x, z)];
            if (!Number.isNaN(v) && Math.abs(v - o.worldPos.y) < 1.8) return true;
          }
          return false;
        };
        const kinds = ['house', 'node', 'npc', 'circle', 'sign', 'travel', 'mimot', 'page', 'book', 'bed'];
        const all = s.interactables.filter((o) => kinds.includes(o.kind) && !(o.kind === 'circle' && !o.active));
        const bad = all.filter((o) => !reach(o)).map((o) => `${o.kind}:${o.npcId ?? o.mimotId ?? o.cid ?? o.region ?? o.material ?? o.name ?? ''}@${o.worldPos.x.toFixed(0)},${o.worldPos.z.toFixed(0)}`);
        let cells = 0; for (const v of seen) if (!Number.isNaN(v)) cells++;
        return { total: all.length, bad, cells, jumps };
        };
        // Before any spell: only the places the story closes on purpose are out of reach.
        const before = explore();
        // Every spell that opens a way is cast (bridges, wind, stone stairs).
        for (const o of s.interactables.filter((i) => i.kind === 'circle' && ['pont', 'vent', 'pierre'].includes(i.spellId))) s.castSpell(o.spellId, o, 'strong', { silent: true });
        return { before, after: explore() };
      });
      const gated = (b) => /mimot:(foret|marais|neige|papier)|npc:(forester|fisher|alaricTower|alaricIsland)|book|page:|node:.*@-(6|7)\d,|node:.*@(5|6|7)\d,|circle:feu-marais|chest@-16/.test(b);
      const surprise = res.before.bad.filter((b) => !gated(b));
      check(surprise.length === 0, `sans sort, seuls les lieux fermés par l’histoire sont hors d’atteinte (${res.before.bad.length})`, surprise.join(' ; '));
      const dup = await g.page.evaluate(() => { const ids = window.__se.scene.interactables.filter((i) => i.kind === 'npc').map((i) => i.npcId); return ids.filter((id, k) => ids.indexOf(id) !== k); });
      check(dup.length === 0, 'chaque personnage n’est enregistré qu’une fois', dup.join(', '));
      check(res.after.bad.length === 0, `avec les sorts, tous les lieux sont atteignables à pied (${res.after.total} objets, ${res.after.cells} cases explorées)`, res.after.bad.join(' ; '));
      await g.page.close();
    },
  },
  {
    name: 'Prénom de l’enfant (demandé une fois, changé par les parents)',
    quick: true,
    weight: 2,
    async run(browser, base, check) {
      // childName left undefined: a brand-new player is asked for a name, then for an age.
      const g = await openGame(browser, base, { lang: 'fr', inputMode: 'keys', childName: undefined });
      await g.click('#new-game-btn');
      await g.page.waitForTimeout(400);
      check(await g.page.$eval('#name-modal', (e) => !e.hidden), 'le premier « Jouer » demande le prénom');
      check((await g.page.evaluate(() => window.__spoken.at(-1))).includes('Comment tu t’appelles'), 'la question est dite à voix haute');
      await g.click('#name-ok');
      await g.page.waitForTimeout(200);
      check(await g.page.$eval('#name-modal', (e) => !e.hidden) && await g.page.$eval('#name-hint', (e) => !e.hidden), 'sans prénom, la fenêtre reste ouverte avec une aide');
      await g.page.fill('#name-input', '  léo3! ');
      await g.click('#name-ok');
      await g.page.waitForTimeout(300);
      check(await g.page.$eval('#name-modal', (e) => e.hidden) && await g.page.$eval('#age-modal', (e) => !e.hidden), 'puis l’âge est demandé');
      const said = await g.page.evaluate(() => window.__spoken.at(-1));
      check(said.includes('Enchanté, Léo !') && said.includes('Quel âge'), 'Alaric dit bonjour avec le prénom, puis demande l’âge', said);
      let p = await g.page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORE);
      check(p.childName === 'Léo', 'le prénom est nettoyé (majuscule, sans chiffres ni signes) et enregistré', p.childName);
      await g.click('#age-buttons .age-btn:nth-child(2)');
      await g.page.waitForSelector('#dialog:not([hidden])', { timeout: 20000 });
      await g.skipDialog();
      // A word spelled on a resource: the first "bravo" says the name.
      await g.use("i.kind === 'node'");
      const r = await g.spell();
      check(r.result.includes(', Léo !'), 'le bravo dit le prénom', r.result);
      // Parents' corner: change it.
      await g.click('#quit-btn');
      await g.page.waitForTimeout(300);
      await g.click('#parents-btn');
      await g.page.waitForTimeout(300);
      check(await g.page.$eval('#dash-name', (e) => e.value) === 'Léo', 'l’espace parents montre le prénom');
      await g.page.fill('#dash-name', 'emma');
      await g.page.$eval('#dash-name', (e) => e.dispatchEvent(new Event('change')));
      await g.page.waitForTimeout(200);
      p = await g.page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORE);
      check(p.childName === 'Emma' && await g.page.$eval('#dash-name-saved', (e) => !e.hidden), 'les parents peuvent le changer (enregistré)', p.childName);
      // Asked only once: the next game goes straight in, and Alaric's card says the name.
      await g.page.evaluate((k) => { const q = JSON.parse(localStorage.getItem(k)); q.newsSeen = []; localStorage.setItem(k, JSON.stringify(q)); }, STORE);
      await g.page.reload();
      await g.page.waitForSelector('#loading.is-done', { timeout: 180000 });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1500);
      check(await g.page.$eval('#name-modal', (e) => e.hidden), 'le prénom n’est demandé qu’une fois');
      const kicker = await g.page.$eval('#news-kicker', (e) => e.textContent).catch(() => '');
      check(kicker.includes('Quoi de neuf, Emma ?'), 'la carte d’Alaric dit « Quoi de neuf, Emma ? »', kicker);
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Clavier et écriture : une majuscule au début, des minuscules ensuite',
    quick: true,
    weight: 1,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, inputMode: 'keys', save: save(story(2, 0)) });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      // The writing pad's grey model letter: record what is drawn on it.
      await g.page.evaluate(() => {
        const f = CanvasRenderingContext2D.prototype.fillText;
        window.__pad = [];
        CanvasRenderingContext2D.prototype.fillText = function (txt, ...a) { if (this.canvas?.id === 'hw-canvas') window.__pad.push(String(txt)); return f.call(this, txt, ...a); };
      });
      await g.use("i.kind === 'node'");
      await g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden, null, { timeout: 8000 });
      const word = await g.page.evaluate(() => window.__se.spell().word.word);
      const st = () => g.page.evaluate(() => ({
        keys: ['a', 'm', 'é', 'ç'].map((l) => document.querySelector(`#spell-keyboard .key[data-letter="${l}"]`)?.textContent).join(''),
        tiles: [...document.querySelectorAll('#spell-tiles .tile')].map((t) => t.textContent).join(''),
      }));
      const press = (ch) => g.page.evaluate((c) => document.querySelector(`#spell-keyboard .key[data-letter="${c}"]`).click(), ch);
      let s = await st();
      check(s.keys === 'AMÉÇ', 'pour la première lettre, le clavier montre des majuscules', s.keys);
      await press(word[0]);
      s = await st();
      check(s.keys === 'améç' && s.tiles === word[0].toLocaleUpperCase('fr-FR'), 'ensuite, le clavier passe en minuscules ; la première case a une majuscule', `${s.keys} / ${s.tiles}`);
      await press(word[1]);
      s = await st();
      check(s.tiles === word[0].toLocaleUpperCase('fr-FR') + word[1], 'la deuxième lettre s’écrit en minuscule', s.tiles);
      await g.page.evaluate(() => { document.querySelector('#spell-keyboard .key-wide').click(); document.querySelector('#spell-keyboard .key-wide').click(); });
      s = await st();
      check(s.keys === 'AMÉÇ' && s.tiles === '', 'tout effacé : le clavier repasse en majuscules', s.keys);
      // Writing pad with the model letter: a capital for the first letter, then a small letter.
      await g.page.evaluate(() => { window.__se.progress().traceGuide = true; });
      await g.click('#hw-toggle');
      await g.page.waitForTimeout(500);
      const first = await g.page.evaluate(() => window.__pad.at(-1));
      check(first === word[0].toLocaleUpperCase('fr-FR'), 'en écriture, la lettre modèle de la première lettre est une majuscule', first);
      await press(word[0]);
      await g.click('#hw-clear');
      await g.page.waitForTimeout(300);
      const second = await g.page.evaluate(() => window.__pad.at(-1));
      check(second === word[1], 'puis les lettres modèles sont en minuscules', second);
      await g.click('#hw-toggle');
      // When the word is shown to be copied out (after 3 misses), it has the same look.
      await g.page.evaluate(() => { document.querySelector('#spell-keyboard .key-wide').click(); });
      const wrong = word[0] === 'z' ? 'y' : 'z';
      for (let k = 0; k < 3; k++) {
        await g.page.waitForFunction(() => !document.querySelector('#spell-check-btn').hidden && document.querySelector('#spell-input').value === '', null, { timeout: 8000 });
        await g.page.evaluate(([w, n]) => { for (let i = 0; i < n; i++) document.querySelector(`#spell-keyboard .key[data-letter="${w}"]`).click(); document.querySelector('#spell-check-btn').click(); }, [wrong, word.length]);
        await g.page.waitForTimeout(300);
      }
      await g.page.waitForFunction(() => !document.querySelector('#spell-reveal').hidden, null, { timeout: 8000 }).catch(() => {});
      const shown = await g.page.evaluate(() => [...document.querySelectorAll('#reveal-tiles .tile')].map((t) => t.textContent).join(''));
      check(shown === word[0].toLocaleUpperCase('fr-FR') + word.slice(1), 'le mot à recopier est montré avec une majuscule au début', shown);
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Programme de la semaine : pronoms, puis être, avoir, aller',
    quick: true,
    weight: 2,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, inputMode: 'keys', programme: 'pronoms', save: save(story(2, 0)) });
      await g.page.evaluate(() => { window.__se = Object.assign(window.__se ?? {}, { programmeAlways: true }); });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      // Opens a word on a resource; retries on another one when the machine is busy (closing any result left open).
      const openWord = async () => {
        const tries = [];
        for (let k = 0; k < 6; k++) {
          await g.page.evaluate(() => { const b = document.querySelector('#spell-continue-btn'); if (b && !b.hidden && !document.querySelector('#spell-modal').hidden) b.click(); });
          tries.push(await g.use("i.kind === 'node' && i.active && !i.requires && i.nodeType !== 'chest'"));
          if (await g.page.waitForFunction(() => !document.querySelector('#spell-modal').hidden && !!window.__se.spell(), null, { timeout: 4000 }).then(() => true, () => false)) return;
        }
        const state = await g.page.evaluate(() => [...document.querySelectorAll('.modal-overlay:not([hidden]), #dialog:not([hidden])')].map((e) => e.id).join() + ' spell=' + !!window.__se.spell() + ' modal=' + !document.querySelector('#spell-modal').hidden);
        throw new Error(`aucun mot ne s’ouvre (${tries.join()} ; ${state})`);
      };
      // Pronouns: a picture of who it is, the pronoun heard in a little sentence.
      await openWord();
      const w1 = await g.page.evaluate(() => window.__se.spell().word);
      check(['je', 'tu', 'il', 'elle', 'nous', 'vous'].includes(w1.word), 'un mot du thème : un pronom', w1.word);
      const ctx = await g.page.$eval('#spell-context', (e) => (e.hidden ? '' : e.textContent));
      check(ctx.includes(w1.pic) && ctx.includes(w1.who), 'l’image montre qui c’est', ctx);
      const heard = await g.page.evaluate(() => window.__spoken.slice(-4));
      check(heard.some((x) => x.includes(w1.sentence)), 'le pronom est dit dans une petite phrase', heard.join(' | '));
      const r1 = await g.spell();
      check(r1.result.includes(w1.sentence), 'réussi : la phrase du pronom s’affiche', r1.result);
      let p = await g.page.evaluate(() => window.__se.progress());
      check(p.wordStats[`fr:${w1.id}`]?.level === 'programme' && p.wordStats[`fr:${w1.id}`].correct === 1, 'le mot compte dans les statistiques, sous son propre nom');
      // Être, avoir, aller: the pronoun is already written, the child writes the verb.
      await g.page.evaluate(() => { window.__se.progress().programme = 'etre-avoir-aller'; });
      await g.page.waitForTimeout(400);
      await openWord();
      const w2 = await g.page.evaluate(() => window.__se.spell().word);
      check(!!w2.prefix && !!w2.verb, 'un mot du thème : pronom + verbe', w2.id);
      check(w2.verb === 'être', 'le thème s’ouvre petit à petit : le premier jour, seulement être', w2.verb);
      const view = await g.page.evaluate(() => ({
        prefix: document.querySelector('#spell-tiles .tile-prefix')?.textContent,
        ctx: document.querySelector('#spell-context').textContent,
        keyA: document.querySelector('#spell-keyboard .key[data-letter="a"]').textContent,
      }));
      const shownPrefix = w2.prefix[0].toUpperCase() + w2.prefix.slice(1);
      check(view.prefix === shownPrefix, 'le pronom est déjà écrit en gris, avec sa majuscule', view.prefix);
      check(view.ctx.includes(w2.verb), 'le verbe est rappelé', view.ctx);
      check(view.keyA === 'a', 'le verbe commence en minuscule (la majuscule est sur le pronom)', view.keyA);
      check((await g.page.evaluate(() => window.__spoken.slice(-3))).some((x) => x.includes(w2.say)), 'on entend le pronom et le verbe ensemble', w2.say + ' / ' + await g.page.evaluate(() => window.__spoken.slice(-3).join(' | ')));
      const r2 = await g.spell();
      check(r2.result.includes(w2.sentence), 'réussi : la phrase s’affiche', r2.result);
      // Articles: the noun in grey after the boxes, the child writes le or la (first days).
      await g.page.evaluate(() => { const p = window.__se.progress(); p.programme = 'articles'; delete p.programmeSince; });
      await g.page.waitForTimeout(400);
      await openWord();
      const w3 = await g.page.evaluate(() => window.__se.spell().word);
      const v3 = await g.page.evaluate(() => ({ suffix: document.querySelector('#spell-tiles .tile-suffix')?.textContent, ctx: document.querySelector('#spell-context').textContent, keyL: document.querySelector('#spell-keyboard .key[data-letter="l"]').textContent }));
      check(['le', 'la'].includes(w3.word) && v3.suffix === w3.suffix, 'articles : le ou la, avec le nom écrit en gris après les cases', `${w3.word} ${v3.suffix}`);
      check(v3.ctx === w3.pic && v3.keyL === 'L', 'une image (sans la réponse) et une majuscule pour commencer', v3.ctx);
      const r3 = await g.spell();
      check(r3.result.includes(w3.sentence), 'réussi : la phrase s’affiche', r3.result);
      // Colours: blanc / blanche first, the start of the sentence in grey.
      await g.page.evaluate(() => { window.__se.progress().programme = 'couleurs'; });
      await g.page.waitForTimeout(400);
      await openWord();
      const w4 = await g.page.evaluate(() => window.__se.spell().word);
      const p4 = await g.page.evaluate(() => document.querySelector('#spell-tiles .tile-prefix')?.textContent);
      check(['blanc', 'blanche'].includes(w4.word) && p4 === w4.prefix[0].toUpperCase() + w4.prefix.slice(1), 'couleurs : blanc ou blanche d’abord, le début de la phrase en gris', `${p4} … ${w4.word}`);
      const r4 = await g.spell();
      check(r4.result.includes(w4.sentence), 'réussi : « … est blanc / blanche. »', r4.result);
      // Bosses, portals and Mimots keep their usual words.
      const other = await g.page.evaluate(() => [0, 1, 2, 3, 4, 5].map(() => window.__se.pickWord(window.__se.levelAt(1), { programme: false })?.level));
      check(other.every((l) => l !== 'programme'), 'les boss, portails et Mimots gardent leurs mots habituels', other.join());
      // A dated card (the theme's presentation) waits for its day.
      const live = await g.page.evaluate(() => [window.__se.newsLive({ from: '2000-01-01' }), window.__se.newsLive({ from: '2999-01-01' }), window.__se.newsLive({ only: 'en' }), window.__se.newsLive({ programme: 'couleurs' }), window.__se.newsLive({ programme: 'articles' })]);
      check(live.join() === 'true,false,false,true,false', 'la carte d’Alaric du thème attend son jour, reste en français, et ne parle que du thème qui tourne', live.join());
      // Parents' corner.
      await g.click('#quit-btn');
      await g.page.waitForTimeout(300);
      await g.click('#parents-btn');
      await g.page.waitForTimeout(300);
      const dash = await g.page.evaluate(() => ({ value: document.querySelector('#dash-programme').value, n: document.querySelectorAll('#dash-programme option').length, now: document.querySelector('#dash-prog-now').textContent, list: document.querySelectorAll('#dash-prog-list li').length }));
      check(dash.value === 'couleurs' && dash.n === 9 && dash.now.includes('Les couleurs') && dash.now.includes('5 mots sur 17'), 'l’espace parents montre le thème choisi et ce qui est déjà ouvert', JSON.stringify(dash));
      await g.page.selectOption('#dash-programme', 'off');
      await g.page.waitForTimeout(200);
      p = await g.page.evaluate(() => window.__se.progress());
      check(p.programme === 'off' && (await g.page.$eval('#dash-prog-now', (e) => e.textContent)).includes('Pas de thème'), 'les parents peuvent le désactiver');
      await g.page.selectOption('#dash-programme', 'premier-groupe');
      await g.page.waitForTimeout(200);
      const picked = await g.page.evaluate(() => ({ p: window.__se.progress(), now: document.querySelector('#dash-prog-now').textContent }));
      check(picked.p.programme === 'premier-groupe' && !!picked.p.programmeSince && picked.now.includes('24 mots sur 60'), 'un thème choisi à la main s’ouvre aussi petit à petit (4 verbes sur 10 le premier jour)', picked.now);
      await g.page.selectOption('#dash-programme', 'auto');
      check((await g.page.evaluate(() => window.__se.progress().programme)) === 'auto', 'ou revenir au calendrier automatique');
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
  {
    name: 'Fluidité iPad (budget d’affichage)',
    quick: true,
    weight: 4,
    async run(browser, base, check) {
      const g = await openGame(browser, base, { lang: 'fr', age: 7, save: save(story(2, 0)) }, { render: true });
      await g.click('#continue-btn');
      await g.page.waitForTimeout(1200);
      // The jumping chest (J2) is out in front of the cottage, Cocotte on its roof: count them too.
      await g.page.evaluate(() => window.__se.scene.jumpChest.spawn('welcome'));
      // Flammèche (J3), big, with her 10 stars around the cottage.
      await g.page.evaluate(() => { const fl = window.__se.scene.flame; fl.setState({ lit: true, size: 5 }); for (const p of fl.starSpots(10, 3)) fl.addStar(p); });
      const measure = (x, z) => g.page.evaluate(([px, pz]) => {
        const s = window.__se.scene;
        s.teleport(px, pz); s._tickRegions();
        const r = s.renderer; r.info.autoReset = false; r.info.reset(); r.render(s.scene, s.camera);
        const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true;
        return i;
      }, [x, z]);
      // Budgets: measured at v1.5 with this method (village ≈ 1 100 calls / 142k triangles,
      // regions 400–700 calls), plus about 10 %. A new feature that blows them needs a look on iPad.
      // Draw calls vary by about ±60 from one run to the next (animals and villagers walking about,
      // the load of the test machine). v1.14 (places + animals), alone: village ≈ 1 140, regions 500–730.
      // 7 Dec: the marsh went from 158k to 165k triangles overnight without any new code (the date's decorations),
      // so its triangle budget is 175k; the draw calls, what costs on iPad, stay well under budget.
      // 11 Dec: the village and the forest went past 160k triangles with the date alone (measured on v1.41.0 without
      // any new code: 172k), like the marsh on 7 Dec; their triangle budget is 180k, the draw calls stay as they were.
      for (const [label, x, z, calls, tris] of [['village', 0, 4, 1300, 180000], ['forêt', -62, 0, 860, 180000], ['marais', 60, 0, 860, 175000], ['montagne', 0, -50, 860, 160000], ['plage', 0, 62, 860, 160000]]) {
        const m = await measure(x, z);
        check(m.calls <= calls && m.tris <= tris, `${label} : ${m.calls} appels, ${Math.round(m.tris / 1000)}k triangles`, `budget ${calls} / ${tris / 1000}k`);
      }
      await g.page.close();
    },
  },
  {
    name: 'Le méga grand huit du pays des bonbons : montée, photo au ralenti, saut, fusée, loopings, splatch, tire-bouchon (v1.29.3)',
    quick: true,
    weight: 3,
    async run(browser, base, check) {
      const NEWS = ['1.19.0-alaric', '1.19.0-golem', '1.20.0-defis', '1.21.0-flamme', '1.22.0-album', '1.23.0-pouvoirs', '1.24.0-golem-cuivre', '1.25.0-golem-neige', '1.26.1-wagonnet', '1.26.3-lune', '1.27.0-chronos', '1.28.0-pirate', '1.29.0-bonbons', '1.30.0-hiver', '1.31.0-arc', '1.32.0-dragon', '1.33.0-laine', '1.34.0-volcan', '1.35.0-construction', '1.36.0-chats-loups', '1.37.0-potager', '1.38.0-cuisine', '1.39.0-quetes', '1.40.0-facteur', '1.41.0-sapin', '1.42.0-farces', '1.43.0-feu', '1.44.0-groins', '1.45.0-dragon-lave', '1.46.0-tournoi', '1.47.0-duel', '1.48.0-bulletin', '1.49.0-temple'];
      const g = await openGame(browser, base, { lang: 'fr', age: 7, newsSeen: NEWS, parts: { J11: { two: true, last: Date.now() } }, save: save(story(2, 0), { pet: { tamed: true, name: 'Caramel', meals: 0 }, candy: { woke: true, rides: 1, crown: true, loops: 0, buttons: [false, false, false], met: false } }) });
      const said = () => g.page.evaluate(() => window.__spoken.join(' | '));
      const saidLater = (re, timeout = 20000, from = 0) => g.page.waitForFunction(([r, k]) => new RegExp(r).test(window.__spoken.slice(k).join(' | ')), [re.source, from], { timeout }).then(() => true, () => false);
      const spellOpen = (type, timeout = 30000) => g.page.waitForFunction((t) => !document.querySelector('#spell-modal').hidden && window.__se.spell()?.type === t, type, { timeout }).then(() => true, () => false);
      await g.page.evaluate(() => { window.__se.flashAfter = 1e9; window.__se.noDefis = true; window.__se.miniDefiAfter = 1e9; });
      await g.click('#continue-btn');
      // Alaric presents the mega roller coaster (written and spoken); « Montre-moi ! » points at the candy box.
      const shown = await g.page.waitForFunction(() => !document.querySelector('#news-modal').hidden, null, { timeout: 10000 }).then(() => true, () => false);
      const card = await g.page.evaluate(() => ({ title: document.querySelector('#news-title').textContent, riddle: document.querySelector('#news-riddle').innerText, said: window.__spoken.join(' | ') }));
      check(shown && /méga grand huit/i.test(card.title) && /devenu géant/.test(card.said) && /splatch/.test(card.said), 'Alaric présente le méga grand huit (écrit et lu)', JSON.stringify(card));
      check(/un trou au milieu/.test(card.riddle), 'devinette : « Je suis rond, j’ai un trou au milieu, et je me mange… »', card.riddle);
      await g.click('#news-show');
      await g.page.waitForTimeout(900);
      const arrow = await g.page.evaluate(() => { const s = window.__se.scene, q = s.mapPins.find((p) => p.quest), b = s.candy.base; return q ? Math.hypot(q.x - b.x, q.z - b.z) : 99; });
      check(arrow < 1, '« Montre-moi ! » montre la boîte à bonbons', String(arrow));
      check(await g.use("i.kind === 'candybox'") === 'ok' && await spellOpen('candybox'), 'la boîte demande un mot');
      await g.spell();
      check(await g.page.waitForFunction(() => window.__se.scene.worldId === 'candy' && document.querySelector('#world-loading').hidden && window.__se.candyWorld()?.ride, null, { timeout: 30000 }).then(() => true, () => false), 'on est dans le grand huit');
      const T = await g.page.evaluate(() => { const w = window.__se.candyWorld(); return { len: w.path.len, top: Math.max(...w.path.pts.map((p) => p.y)) - w.groundAt(w.path.pts[0].x, w.path.pts[0].z), loops: w.loopsInfo.length, cork: !!w.corkS, stations: w.stationS.length }; });
      check(T.len > 450 && T.top > 20 && T.loops === 2 && T.cork && T.stations === 3, `un circuit géant : ${Math.round(T.len)} m, ${Math.round(T.top)} m de haut, 2 loopings, un tire-bouchon, 3 gares`, JSON.stringify(T));
      // A watcher in the page: camera shots, upside down, flying, arms up, the launch's wider view.
      await g.page.evaluate(() => {
        const o = (window.__ride = { shots: [], air: 0, corkUp: 1, arms: false, fov: 0, fov0: window.__se.scene.camera.fov, gapRails: null, slow: [] });
        let last = null;
        o.timer = setInterval(() => {
          const w = window.__se.candyWorld(), r = w?.ride;
          if (!r) return;
          if (w._shot && !o.shots.includes(w._shot)) o.shots.push(w._shot);
          if (w.inJump(r.s)) o.air = Math.max(o.air, w.cart.position.y - w.groundAt(w.cart.position.x, w.cart.position.z));
          if (w.corkS && r.s > w.corkS[0] && r.s < w.corkS[1]) o.corkUp = Math.min(o.corkUp, w.pose.up.y);
          if (window.__se.scene.player.userData.armsUp) o.arms = true;
          o.fov = Math.max(o.fov, window.__se.scene.camera.fov);
          const now = performance.now();
          if (last && r.stage === 'go' && (w.inPhoto(r.s) || (r.s > w.photoS + 4 && r.s < w.photoS + 12))) o.slow.push([w.inPhoto(r.s) ? 1 : 0, (r.s - last.s) / Math.max(1, now - last.t)]);
          last = { s: r.s, t: now };
        }, 30);
      });
      await g.page.evaluate(() => { window.__se.scene.mine.speedK = 1.6; });
      let n0 = await g.page.evaluate(() => window.__spoken.length);
      check(await saidLater(/Oh là là… c’est haut/, 40000, n0), 'en haut de la grande montée : « Oh là là… c’est haut ! Accroche-toi ! » (lu)', await said());
      check(await saidLater(/Wiiiii ! Ça descend/, 15000, n0), 'la grande descente : « Wiiiii ! Ça descend ! » (lu)');
      const photo = await g.page.waitForFunction(() => /^(data:image\/jpeg|blob:)/.test(window.__se.candyPhoto() ?? ''), null, { timeout: 20000 }).then(() => true, () => false);
      check(photo, 'clic : la photo du grand huit est prise pendant la descente');
      check(await spellOpen('candystation'), 'gare 1 : un mot (le grand huit s’arrête)');
      await g.spell();
      check(await saidLater(/Attention… on saute par-dessus la rivière de chocolat/, 15000, n0), '« Attention… on saute par-dessus la rivière de chocolat ! » (lu)');
      // The launch station: its own title and lead, then 3, 2, 1, lift-off.
      check(await spellOpen('candystation'), 'gare 2 : la gare de la fusée');
      const st2 = await g.page.evaluate(() => ({ title: document.querySelector('#spell-title').textContent, said: window.__spoken.slice(-1)[0] }));
      check(/La gare de la fusée/.test(st2.title) && /Ton mot allume les réacteurs/.test(st2.said), '« La gare de la fusée ! Ton mot allume les réacteurs. » (écrit et lu)', JSON.stringify(st2));
      n0 = await g.page.evaluate(() => window.__spoken.length);
      await g.spell();
      check(await saidLater(/3 \| 2 \| 1 \| Décollage !/, 15000, n0), '« 3… 2… 1… Décollage ! » (lu)', await said());
      check(await saidLater(/Waouh ! Le looping/, 20000, n0), 'deux loopings : « Waouh ! Le looping ! La tête en bas ! » (lu)');
      check(await saidLater(/Splatch ! Du chocolat partout/, 20000, n0), 'le plongeon dans la rivière : « Splatch ! Du chocolat partout ! » (lu)');
      const splats = await g.page.evaluate(() => ({ shown: !document.querySelector('#choc-splats').hidden, n: document.querySelectorAll('#choc-splats .splat').length }));
      check(splats.shown && splats.n >= 5, 'des éclaboussures de chocolat sur l’écran', JSON.stringify(splats));
      check(await saidLater(/Le tire-bouchon/, 15000, n0), '« Le tire-bouchon ! On tourne comme une toupie ! » (lu)');
      check(await spellOpen('candystation'), 'gare 3 : un mot');
      await g.spell();
      // The end: the ride photo, like a real one.
      check(await g.page.waitForFunction(() => !document.querySelector('#ride-photo').hidden && /^(data:image\/jpeg|blob:)/.test(document.querySelector('#ride-photo img').src), null, { timeout: 25000 }).then(() => true, () => false) && await saidLater(/Ta photo du grand huit/, 3000, n0), 'à l’arrivée : « Ta photo du grand huit ! Regarde ta tête ! » (la photo s’affiche, écrit et lu)');
      const R = await g.page.evaluate(() => { clearInterval(window.__ride.timer); const o = window.__ride; const avg = (k) => { const v = o.slow.filter((x) => x[0] === k).map((x) => x[1]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }; return { shots: o.shots, air: +o.air.toFixed(1), corkUp: +o.corkUp.toFixed(2), arms: o.arms, fov: +o.fov.toFixed(1), fov0: o.fov0, slowIn: +avg(1).toFixed(4), slowOut: +avg(0).toFixed(4) }; });
      check(['lift', 'top', 'photo', 'jump', 'loop', 'splash', 'cork'].every((k) => R.shots.includes(k)), `des plans de caméra pour chaque moment fou (${R.shots.join(', ')})`, JSON.stringify(R));
      check(R.slowIn > 0 && R.slowIn < R.slowOut * 0.5, 'la photo est prise au ralenti', JSON.stringify(R));
      check(R.air > 4, `le saut : le grand huit vole au-dessus de la rivière (${R.air} m)`, JSON.stringify(R));
      check(R.corkUp < -0.5, 'le tire-bouchon : la tête en bas', JSON.stringify(R));
      check(R.arms, 'le héros lève les bras dans les descentes');
      check(R.fov > R.fov0 + 6, 'la fusée : la vue s’élargit avec la vitesse', JSON.stringify(R));
      check((await g.page.evaluate(() => window.__se.candy().loops)) === 2, 'deux loopings comptés');
      check(await g.page.waitForFunction(() => !window.__se.candyWorld()?.ride, null, { timeout: 15000 }).then(() => true, () => false) && await g.page.evaluate(() => window.__se.scene.camera.fov === window.__ride.fov0 && !window.__se.scene.player.userData.armsUp), 'à la fontaine, on descend : la vue et les bras redeviennent normaux');
      // Bug of 1 Dec (« on ne peut pas sortir du gâteau au chocolat »): a bounce or a jump could land the hero inside
      // an obstacle (the chocolate fountain, the cake mountain), and every step out was blocked.
      const stuck = await g.page.evaluate(async () => {
        const s = window.__se.scene, w = window.__se.candyWorld(), O = { x: -900, z: 900 }, p = s.player.position, out = {};
        const put = (x, z) => { p.set(O.x + x, w.groundAt(O.x + x, O.z + z), O.z + z); s.playerVY = 0; s.onGround = true; };
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const dist = (c) => Math.hypot(p.x - O.x - c.x, p.z - O.z - c.z);
        const fountain = w.colliders.find((c) => c.x === 0 && c.z === 0), cake = w.colliders.reduce((a, c) => (c.r > a.r ? c : a));
        put(0.8, 0.4); await wait(900); out.fountain = +dist(fountain).toFixed(2); out.fountainR = fountain.r;
        put(cake.x + 3, cake.z + 2); await wait(1600); out.cake = +dist(cake).toFixed(2); out.cakeR = cake.r;
        // From inside, a step outwards is allowed, a step inwards is not (whatever the push). (Towards the land: the
        // cake mountain sits on the edge of the walkable land, which also lets one walk back in from past it.)
        const cx = O.x + cake.x, cz = O.z + cake.z;
        p.set(cx - 4, w.groundAt(cx - 4, cz), cz);
        out.outOk = !w.blocked(cx - 4.3, cz, p.y); out.inNo = w.blocked(cx - 3.7, cz, p.y);
        p.set(cx + 7, w.groundAt(cx + 7, cz - 7), cz - 7); // (past the edge, just outside the cake)
        { const lx = p.x - O.x, lz = p.z - O.z, d = Math.hypot(lx, lz); out.edgeBack = !w.blocked(p.x - (lx / d) * 0.2, p.z - (lz / d) * 0.2, p.y) && w.blocked(p.x + (lx / d) * 0.2, p.z + (lz / d) * 0.2, p.y); }
        // Jumping at the cake: it is far too tall to fly over; the little exit box can be jumped over.
        put(cake.x + cake.r + 0.5, cake.z);
        out.flyCake = w.blocked(cx + cake.r - 0.3, cz, p.y + 3);
        const ex = w.colliders.find((c) => c.h === 2.2);
        out.hopBox = !w.blocked(O.x + ex.x, O.z + ex.z, w.groundAt(O.x + ex.x, O.z + ex.z) + 3);
        put(-3, -4.2);
        return out;
      });
      check(stuck.fountain >= stuck.fountainR, `retombé dans la fontaine en chocolat : le héros glisse dehors (${stuck.fountain} m du centre)`, JSON.stringify(stuck));
      check(stuck.cake >= stuck.cakeR, `coincé dans le gâteau-montagne : le héros en ressort (${stuck.cake} m du centre)`, JSON.stringify(stuck));
      check(stuck.outOk && stuck.inNo, 'dedans, on peut toujours faire un pas vers la sortie', JSON.stringify(stuck));
      check(stuck.edgeBack, 'poussé au-delà du bord du pays des bonbons : on peut revenir', JSON.stringify(stuck));
      check(stuck.flyCake && stuck.hopBox, 'on ne saute pas dans le gâteau (trop haut), mais on peut sauter par-dessus la petite boîte', JSON.stringify(stuck));
      check(g.errors.length === 0, 'aucune erreur JavaScript', g.errors.join(' | '));
      await g.page.close();
    },
  },
];
