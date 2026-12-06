// Mini-phrases (J11): a short sentence is written word by word in the same window as a word.
// Each word sits on its own boxes and the line only breaks between words; spaces and apostrophes
// place themselves; the capital of the first word is already there (showLetter). At the end, Alaric
// says the sentence with its tune and the child picks "." or "?" by ear (nothing to read). A sentence
// with mistakes keeps its right words: only the wrong ones are written again. When the sentence is
// about the child ("Je suis content.", "Es-tu énervé ?"), both endings are fine (content / contente).

// Characters that place themselves (never typed).
export const isAuto = (ch) => ch === ' ' || ch === '’' || ch === "'" || ch === '-';

// Last words that may take an "e" when they speak about the child (je / tu).
const AGREE = /^(?:je|tu|es-tu|suis-je)\s(?:.*\s)?(?:content|énervé|fatigué|prêt|petit|grand|fâché|perdu|seul|sûr|désolé|malade|fort|occupé)$/;

// 'Es-tu énervé ?' → { word: 'es-tu énervé', punct: '?', say: 'Es-tu énervé ?', optE: true }
export function parseSentence(text) {
  const t = text.trim().replace(/'/g, '’');
  const punct = /[?!.]$/.test(t) ? t.slice(-1) : '.';
  const word = t.replace(/\s*[?!.]$/, '').toLocaleLowerCase('fr-FR');
  return { word, punct, say: t, optE: AGREE.test(word), phrase: true };
}

// The written words of a sentence, as the child knows them ("J’ai un chat." → je, ai, un, chat):
// an elided little word counts as the word it stands for (j’ → je, l’ → le / la is checked as "l").
const ELIDED = { j: 'je', d: 'de', n: 'ne', c: 'ce', s: 'se', m: 'me', t: 'te', qu: 'que' };
export function phraseWords(text) {
  return text.toLocaleLowerCase('fr-FR').replace(/'/g, '’').replace(/[?!.,]/g, ' ').split(/[\s-]+/).filter(Boolean)
    .flatMap((w) => { const m = w.match(/^([a-z]+)’(.+)$/); return m ? [ELIDED[m[1]] ?? m[1], m[2]] : [w]; });
}
// The parent's rule (29 Nov): a sentence only with words the child has already learnt.
export function onlyKnownWords(text, known) {
  return phraseWords(text).every((w) => known.has(w));
}

// The words of a sentence as index ranges [a, b) (spaces left out, apostrophes inside the word).
export function wordSpans(target) {
  const spans = [];
  let a = -1;
  for (let i = 0; i <= target.length; i++) {
    const ch = target[i];
    if (i === target.length || ch === ' ') { if (a >= 0) spans.push([a, i]); a = -1; } else if (a < 0) a = i;
  }
  return spans;
}

// Is the guess right? (The optional "e" at the end is fine for a sentence about the child.)
export function sentenceOk(guess, target, optE = false) {
  return guess === target || (optE && guess === `${target}e`);
}

// After a try: the indices of the letters of every word written right (they are kept for the next
// try). The last word may carry the optional "e".
export function keptLetters(guess, target, optE = false) {
  const kept = new Set();
  const spans = wordSpans(target);
  spans.forEach(([a, b], k) => {
    const last = k === spans.length - 1;
    const got = guess.slice(a, last ? undefined : b), want = target.slice(a, b);
    if (got === want || (last && optE && got === `${want}e`)) for (let i = a; i < b; i++) kept.add(i);
  });
  return kept;
}

// The words still to correct (for the hint said aloud).
export function wrongWords(guess, target, optE = false) {
  const kept = keptLetters(guess, target, optE);
  return wordSpans(target).filter(([a]) => !kept.has(a)).map(([a, b]) => target.slice(a, b));
}

export const SX = {
  fr: {
    punctAsk: 'Écoute bien : un point, ou un point d’interrogation ?',
    punctAgain: 'Écoute encore la voix…',
    punctWas: (q) => (q ? 'C’est une question : un point d’interrogation !' : 'Ce n’est pas une question : un point !'),
    fixWords: (n) => (n > 1 ? 'Corrige seulement les mots en rouge.' : 'Corrige seulement le mot en rouge.'),
    dot: 'un point', question: 'un point d’interrogation',
  },
  en: {
    punctAsk: 'Listen: a full stop, or a question mark?',
    punctAgain: 'Listen to the voice again…',
    punctWas: (q) => (q ? 'It is a question: a question mark!' : 'It is not a question: a full stop!'),
    fixWords: (n) => (n > 1 ? 'Only fix the words in red.' : 'Only fix the word in red.'),
    dot: 'a full stop', question: 'a question mark',
  },
};
