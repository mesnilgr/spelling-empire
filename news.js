// "Quoi de neuf ?": every release is presented to the child by Alaric, written and read aloud, the
// first time the game is opened after it. The notes stay in the journal 📜 (newest first).
// show: what the "Show me!" button points the golden arrow at ('mage', 'golem', 'jumpchest', … or {x, z}).
// riddle: Alaric's riddle at the end of the card ({ q: {fr, en}, a: {fr, en} }); "The answer?" reads a.
// Add one entry (or two) per release, at the END of the list.
export const NEWS = [
  {
    id: '1.19.0-alaric', day: 1, date: '2026-11-20', emoji: '🧙', show: 'mage',
    title: { fr: 'Alaric te raconte les nouveautés', en: 'Alaric tells you what is new' },
    text: {
      fr: 'Bonjour ! C’est moi, Alaric. Chaque fois que l’Empire des Mots grandit, je viendrai te raconter la nouveauté. Touche « Montre-moi » pour y aller, ou retrouve tout dans le journal 📜.',
      en: 'Hello! It’s me, Alaric. Every time the Empire of Words grows, I’ll come and tell you what’s new. Touch “Show me” to go there, or find everything in the journal 📜.',
    },
  },
  {
    id: '1.19.0-golem', day: 1, date: '2026-11-20', emoji: '🤖', show: 'golem',
    title: { fr: 'Fer, le golem de fer', en: 'Iron, the iron golem' },
    text: {
      fr: 'Un gardien est arrivé au village : Fer, le golem de fer ! Il fait le tour de la place, et la nuit il écrase les zombies qui s’approchent des maisons. Va lui dire bonjour : il a peut-être une fleur pour toi.',
      en: 'A guardian has come to the village: Iron, the iron golem! He walks round the square, and at night he crushes the zombies that come near the houses. Go and say hello: he may have a flower for you.',
    },
  },
  {
    id: '1.20.0-defis', day: 2, date: '2026-11-21', emoji: '🎯', show: 'jumpchest',
    title: { fr: 'Les défis du jour et le coffre sauteur', en: 'Daily challenges and the jumping chest' },
    text: {
      fr: 'Nouveau ! Chaque jour, trois défis le matin et trois défis le soir. Réussis-les et attrape le coffre sauteur… s’il se laisse faire ! Et regarde bien : Cocotte la poule s’est cachée quelque part.',
      en: 'New! Every day, three challenges in the morning and three in the evening. Do them and catch the jumping chest… if it lets you! And look carefully: Cocotte the hen is hiding somewhere.',
    },
    riddle: {
      q: { fr: 'Plus j’ai de gardiens, moins je suis gardé. Qui suis-je ?', en: 'The more people keep me, the less I am kept. What am I?' },
      a: { fr: 'Un secret !', en: 'A secret!' },
    },
  },
  {
    id: '1.21.0-flamme', day: 3, date: '2026-11-22', emoji: '🔥', show: 'flame',
    title: { fr: 'Flammèche, la flamme des jours', en: 'Flammèche, the flame of the days' },
    text: {
      fr: 'Voici Flammèche, ta flamme magique ! Elle t’attend dans la cheminée de ta chaumière : épelle FEU pour l’allumer, et chaque mot réussi la fait grandir. Reviens chaque jour : au septième jour, une grosse surprise pour ton chien !',
      en: 'Meet Flammèche, your magic flame! She is waiting in your cottage chimney: spell FIRE to light her, and every good word makes her grow. Come back every day: on the seventh day, a big surprise for your dog!',
    },
    riddle: {
      q: { fr: 'Je mange tout, mais si je bois, je m’éteins. Qui suis-je ?', en: 'I eat everything, but if I drink, I go out. What am I?' },
      a: { fr: 'Le feu !', en: 'Fire!' },
    },
  },
  // Programme de la semaine (programme.js): dated cards, shown from their day on, in French only.
  {
    id: 'prog-pronoms', programme: 'pronoms', day: 4, date: '2026-11-23', from: '2026-11-23', only: 'fr', emoji: '🙋', show: null,
    title: { fr: 'Le programme de la semaine : les pronoms', en: 'This week: pronouns' },
    text: {
      fr: 'Cette semaine, on apprend les petits mots qui disent qui fait l’action : je, tu, il, elle, nous, vous. Regarde bien l’image : elle te montre qui parle !',
      en: 'This week: the little words that tell who does the action.',
    },
    riddle: {
      q: { fr: 'Quel petit mot dis-tu pour parler de toi ?', en: 'Which little word do you say to talk about yourself?' },
      a: { fr: 'Je !', en: 'I!' },
    },
  },
  {
    id: 'prog-etre-avoir-aller', programme: 'etre-avoir-aller', day: 7, date: '2026-11-26', from: '2026-11-26', only: 'fr', emoji: '🏃', show: null,
    title: { fr: 'Le programme de la semaine : être, avoir, aller', en: 'This week: to be, to have, to go' },
    text: {
      fr: 'Nouveau défi : les verbes être, avoir et aller ! Le petit mot est déjà écrit, à toi d’écrire le verbe : nous… sommes, tu… as, il… va.',
      en: 'New challenge: the verbs to be, to have and to go.',
    },
    riddle: {
      q: { fr: 'Je suis, tu es, il… ?', en: 'I am, you are, he… ?' },
      a: { fr: 'Il est !', en: 'He is!' },
    },
  },
  {
    id: 'prog-premier-groupe', programme: 'premier-groupe', day: 18, date: '2026-12-07', from: '2026-12-07', only: 'fr', emoji: '🎵', show: null,
    title: { fr: 'Le programme de la semaine : les verbes en -er', en: 'This week: -er verbs' },
    text: {
      fr: 'Cette semaine, les verbes qui finissent par -er : je joue, tu joues, nous jouons ! Attention aux lettres qu’on n’entend pas à la fin. Chaque jour, de nouveaux verbes arrivent.',
      en: 'This week: French verbs ending in -er, a few more each day.',
    },
    riddle: {
      q: { fr: 'Je joue, tu joues… Quelle lettre se cache à la fin de « tu joues » ?', en: 'Which silent letter ends “tu joues”?' },
      a: { fr: 'Un S, qu’on n’entend pas !', en: 'An S, which you can’t hear!' },
    },
  },
  {
    id: 'prog-faire-dire-venir', programme: 'faire-dire-venir', day: 25, date: '2026-12-14', from: '2026-12-14', only: 'fr', emoji: '🛠️', show: null,
    title: { fr: 'Le programme de la semaine : faire, dire, venir', en: 'This week: faire, dire, venir' },
    text: {
      fr: 'Cette semaine, trois verbes qu’on dit tout le temps : faire, dire et venir. Je fais, tu dis, il vient : écoute bien, la dernière lettre ne s’entend pas !',
      en: 'This week: three verbs we use all the time.',
    },
    riddle: {
      q: { fr: 'Je fais, tu fais, il… ?', en: 'Je fais, tu fais, il… ?' },
      a: { fr: 'Il fait, avec un T !', en: 'Il fait, with a T!' },
    },
  },
  {
    id: '1.22.0-album', day: 4, date: '2026-11-23', emoji: '📖', show: 'albumstand',
    title: { fr: 'Ton album de collection', en: 'Your collection album' },
    text: {
      fr: 'Voici ton album ! Il t’attend à côté de ta chaumière. Chaque animal, chaque lieu, chaque boss va s’y coller : épelle son nom pour coller la vignette. Remplis la page découverte pour gagner un costume !',
      en: 'Here is your album! It is waiting next to your cottage. Every animal, every place, every boss goes in it: spell its name to stick the sticker. Fill the discovery page to win an outfit!',
    },
    riddle: {
      q: { fr: 'J’ai des feuilles, mais je ne suis pas un arbre. Qui suis-je ?', en: 'I have leaves, but I am not a tree. What am I?' },
      a: { fr: 'Un livre !', en: 'A book!' },
    },
  },
  {
    id: '1.23.0-pouvoirs', day: 5, date: '2026-11-24', emoji: '⚡', show: 'powerstone',
    title: { fr: 'Les pouvoirs des mots', en: 'Word powers' },
    text: {
      fr: 'Les mots ont des pouvoirs ! Touche la pierre des pouvoirs, au bout du chemin, devant ta chaumière. Réussis un mot difficile et tu pourras courir comme le vent, sauter jusqu’aux nuages… et plus tard devenir géant et planer !',
      en: 'Words have powers! Touch the power stone, at the end of the path, in front of your cottage. Get a hard word right and you can run like the wind, jump up to the clouds… and later become a giant and glide!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui monte et ne redescend jamais ?', en: 'What goes up and never comes down?' },
      a: { fr: 'Ton âge !', en: 'Your age!' },
    },
  },
  {
    id: 'prog-articles', programme: 'articles', day: 5, date: '2026-11-24', from: '2026-11-24', only: 'fr', emoji: '🔤', show: null,
    title: { fr: 'Le programme : les articles', en: 'Program: articles' },
    text: {
      fr: 'Nouveau : les petits mots qui vont devant les noms ! La maison, le chat… Regarde l’image et écoute bien : le ou la ?',
      en: 'New: the little words that go before nouns.',
    },
    riddle: {
      q: { fr: 'Le chat, la maison… Et pour la lune, on dit le ou la ?', en: 'Le chat, la maison… and for the moon?' },
      a: { fr: 'La lune !', en: 'La lune!' },
    },
  },
  {
    id: 'prog-couleurs', programme: 'couleurs', day: 12, date: '2026-12-01', from: '2026-12-01', only: 'fr', emoji: '🎨', show: null,
    title: { fr: 'Le programme : les couleurs', en: 'Program: colors' },
    text: {
      fr: 'Cette semaine, les couleurs ! Le mouton est blanc, la lune est blanche : avec « la », la couleur prend souvent un e à la fin.',
      en: 'This week: colors, and how they change with “la”.',
    },
    riddle: {
      q: { fr: 'Le mouton est blanc. Et la neige ?', en: 'The sheep is “blanc”. And the snow?' },
      a: { fr: 'La neige est blanche !', en: 'La neige est blanche!' },
    },
  },
  {
    id: '1.24.0-golem-cuivre', day: 6, date: '2026-11-25', emoji: '🤖', show: 'anvil',
    title: { fr: 'Ton petit golem de cuivre', en: 'Your little copper golem' },
    text: {
      fr: 'Les golems des boss se réveillent un peu : ils marchent dans leur repaire ! Et tu peux fabriquer ton propre petit golem de cuivre, sur l’enclume à côté de la forge. Il est un peu maladroit… mais il connaît des coffres secrets ! Et quand tu planes : un deltaplane !',
      en: 'The bosses’ golems are waking up a little: they walk around their lair! And you can build your own little copper golem, on the anvil next to the forge. He is a little clumsy… but he knows about secret chests! And when you glide: a hang-glider!',
    },
    riddle: {
      q: { fr: 'Pourquoi les golems ne gagnent jamais à cache-cache ?', en: 'Why do golems never win at hide-and-seek?' },
      a: { fr: 'Parce qu’on les entend venir : bong, bong, bong !', en: 'Because you can hear them coming: bong, bong, bong!' },
    },
  },
  {
    id: '1.25.0-golem-neige', day: 7, date: '2026-11-26', emoji: '⛄', show: 'snowgolem',
    title: { fr: 'Bataille de boules de neige !', en: 'Snowball fight!' },
    text: {
      fr: 'Dans la montagne, un golem de neige veut jouer : il s’appelle Flocon ! Évite ses boules de neige et renvoie-lui les tiennes avec le bouton ❄️. Ensuite, construis ton propre bonhomme de neige !',
      en: 'On the mountain, a snow golem wants to play: his name is Flake! Dodge his snowballs and throw yours back with the ❄️ button. Then, build your very own snowman!',
    },
    riddle: {
      q: { fr: 'Quel est le plat préféré du bonhomme de neige ?', en: 'What is a snowman’s favorite food?' },
      a: { fr: 'Les frites… bien glacées !', en: 'Chilli… very, very chilly!' },
    },
  },
  {
    // (v1.26.1: the mine became a world of its own, with barriers to spell; a new id so the card shows again.)
    id: '1.26.1-wagonnet', day: 8, date: '2026-11-27', emoji: '🛒', show: 'minecart',
    title: { fr: 'Le wagonnet de la mine', en: 'The mine cart' },
    text: {
      fr: 'Monte dans le wagonnet : il t’emmène sous la terre, dans la mine ! Il roule tout seul ; devant chaque barrière, épelle le mot pour l’ouvrir. Au bout, le trésor de diamants ! Attention aux chauves-souris… et accroche-toi bien !',
      en: 'Get in the mine cart: it takes you down under the ground, into the mine! It rides on its own; at each barrier, spell the word to open it. At the end, the diamond treasure! Watch out for the bats… and hold on tight!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui a des dents mais ne mord jamais ?', en: 'What has teeth but never bites?' },
      a: { fr: 'Un peigne !', en: 'A comb!' },
    },
  },
  {
    // v1.26.3: a bonus world, the parent's pick (the Moon).
    id: '1.26.3-lune', day: 8, date: '2026-11-27', emoji: '🚀', show: 'rocket',
    title: { fr: 'La fusée pour la Lune', en: 'The rocket to the Moon' },
    text: {
      fr: 'À côté de la tour d’Alaric, une fusée attend ! Épelle le mot pour allumer les moteurs : trois, deux, un… Décollage ! Sur la Lune, on saute très très haut. Aide Bip, le petit robot, attrape les étoiles tombées et plante le drapeau de l’Empire !',
      en: 'Next to Alaric’s tower, a rocket is waiting! Spell the word to start the engines: three, two, one… Lift-off! On the Moon, you jump really, really high. Help Bip the little robot, catch the fallen stars and plant the flag of the Empire!',
    },
    riddle: {
      q: { fr: 'Je suis ronde et blanche, je brille la nuit, mais je ne suis pas une lampe. Qui suis-je ?', en: 'I am round and white, I shine at night, but I am not a lamp. What am I?' },
      a: { fr: 'La Lune !', en: 'The Moon!' },
    },
  },
  {
    id: '1.27.0-chronos', day: 9, date: '2026-11-28', emoji: '⏱️', show: 'chrono',
    title: { fr: 'Chronos et records', en: 'Stopwatches and records' },
    text: {
      fr: 'Attention, prêts, partez ! Au départ du parcours de lave, un grand chrono t’attend, et Fer tient le drapeau d’arrivée. Gagne des médailles, bats ton record… et ton fantôme ! Bientôt : une course en vol autour du village !',
      en: 'Ready, steady, go! At the start of the lava course, a big stopwatch is waiting for you, and Iron holds the finish flag. Win medals, beat your record… and your ghost! Coming soon: a flying race round the village!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui a des aiguilles mais ne coud jamais ?', en: 'What has hands but can never clap?' },
      a: { fr: 'Une montre !', en: 'A clock!' },
    },
  },
  {
    id: '1.28.0-pirate', day: 10, date: '2026-11-29', emoji: '🏴‍☠️', show: 'pirtrunk',
    title: { fr: 'La chasse au trésor du pirate', en: 'The pirate treasure hunt' },
    text: {
      fr: 'Le pirate a laissé une carte au trésor ! Son coffre t’attend sur la plage, à côté de l’épave. Écoute bien chaque indice du perroquet : il te dira où aller ensuite. Au bout… il faudra plonger sous la mer pour trouver le coffre !',
      en: 'The pirate left a treasure map! His chest is waiting for you on the beach, next to the wreck. Listen carefully to each of the parrot’s clues: he will tell you where to go next. At the end… you will have to dive under the sea to find the treasure chest!',
    },
    riddle: {
      q: { fr: 'Pourquoi les pirates ont-ils du mal à finir l’alphabet ?', en: 'Why do pirates find it hard to finish the alphabet?' },
      a: { fr: 'Parce qu’ils restent bloqués sur le R : Arrr !', en: 'Because they always get stuck on the R: Arrr!' },
    },
  },
  {
    // J11 (v1.29.0, played a day early at the parent's request): the mini-phrases and candy land.
    id: '1.29.0-bonbons', day: 11, date: '2026-11-29', emoji: '🍭', show: 'candybox',
    title: { fr: 'Le pays des bonbons', en: 'Candy land' },
    // (29 Nov, the parent's rules: sentences are rare now, none at 5; the box usually asks a word.)
    text: {
      fr: 'Devant la taverne, une boîte à bonbons géante s’ouvre avec un mot magique. Saute dedans : le grand huit en guimauve t’attend ! Et de temps en temps, une petite phrase avec des mots que tu connais : à la fin, choisis à l’oreille, un point, ou un point d’interrogation ?',
      en: 'In front of the tavern, a giant candy box opens with a magic word. Jump in: the marshmallow roller coaster is waiting! And now and then, a little sentence with words you know: at the end, choose by ear, a period, or a question mark?',
    },
    riddle: {
      q: { fr: 'Quel signe pose toujours des questions ?', en: 'Which sign always asks questions?' },
      a: { fr: 'Le point d’interrogation !', en: 'The question mark!' },
    },
  },
  {
    // (30 Nov, the parent: « agrandis le grand huit, rends-le encore plus fou et fun ! »)
    id: '1.29.3-grand-huit', day: 11, date: '2026-11-30', emoji: '🎢', show: 'candybox',
    title: { fr: 'Le méga grand huit !', en: 'The mega roller coaster!' },
    text: {
      fr: 'Le grand huit du pays des bonbons est devenu géant ! Il monte tout en haut, à côté du gâteau-montagne… puis il descend à pic, et clic, une photo ! Il saute par-dessus la rivière de chocolat, il décolle comme une fusée, trois, deux, un… et splatch ! Va vite devant la taverne !',
      en: 'The candy land roller coaster is now giant! It climbs right to the top, next to the cake mountain… then it drops down, and click, a photo! It jumps over the chocolate river, it takes off like a rocket, three, two, one… and splash! Hurry to the tavern!',
    },
    riddle: {
      q: { fr: 'Je suis rond, j’ai un trou au milieu, et je me mange. Qui suis-je ?', en: 'I am round, I have a hole in the middle, and you can eat me. What am I?' },
      a: { fr: 'Un beignet, un donut !', en: 'A doughnut!' },
    },
  },
  {
    // J12 (v1.30.0): winter, the Advent calendar and the letter sled.
    id: '1.30.0-hiver', day: 12, date: '2026-12-01', emoji: '❄️', show: 'advent',
    title: { fr: 'L’hiver et le calendrier de l’Avent', en: 'Winter and the Advent calendar' },
    text: {
      fr: 'Bientôt Noël ! À côté de la fontaine, un grand calendrier de l’Avent t’attend. Chaque jour jusqu’à Noël, ouvre une case : épelle le mot caché et découvre ton cadeau. Et à ton prochain retour, attrape les lettres en luge !',
      en: 'Christmas is coming! Next to the fountain, a big Advent calendar is waiting for you. Every day until Christmas, open a door: spell the hidden word and find your present. And next time you come back, catch the letters on a sled!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui tombe tout le temps sans jamais se faire mal ?', en: 'What falls all the time but never gets hurt?' },
      a: { fr: 'La neige !', en: 'The snow!' },
    },
  },
  {
    // J13 (v1.31.0, asked for by the parent on 1 Dec): the bow and the Clac-Os.
    id: '1.31.0-arc', day: 13, date: '2026-12-02', emoji: '🏹', show: 'bowrack',
    title: { fr: 'L’arc et les Clac-Os', en: 'The bow and the Clackbones' },
    text: {
      fr: 'Au stand de tir, à côté de la forge, le forgeron te fabrique un arc magique ! Appuie sur l’arc, vise, et chaque mot bien écrit lance une flèche. Juste du premier coup ? Flèche dorée ! Entraîne-toi bien… car à ton prochain retour, la nuit, les Clac-Os arrivent !',
      en: 'At the shooting range, next to the forge, the smith makes you a magic bow! Press the bow, aim, and every word you spell right shoots an arrow. Right first time? A golden arrow! Practice well… because next time you come back, at night, the Clackbones are coming!',
    },
    riddle: {
      q: { fr: 'Je suis tout en os, je claque des dents, mais je n’ai jamais froid. Qui suis-je ?', en: 'I am all bones, my teeth go clack, but I am never cold. What am I?' },
      a: { fr: 'Un squelette !', en: 'A skeleton!' },
    },
  },
  {
    // J14 (v1.32.0): the dragon's nest, the flight on Zéphyr, the islands in the clouds.
    id: '1.32.0-dragon', day: 14, date: '2026-12-03', emoji: '🐉', show: 'zephyr',
    title: { fr: 'Le nid du dragon', en: 'The dragon’s nest' },
    text: {
      fr: 'En haut de la montagne vit Zéphyr, le dragon des nuages ! Réveille-le avec un mot, puis écris trois mots d’affilée : il t’emmènera voler au-dessus de l’île… Et à ton prochain retour, jusqu’aux îles dans les nuages ! Accroche-toi : à la fin, il faut sauter !',
      en: 'At the top of the mountain lives Zephyr, the cloud dragon! Wake him up with a word, then write three words in a row: he will take you flying over the island… And next time you come back, right up to the islands in the clouds! Hold on tight: at the end, you have to jump!',
    },
    riddle: {
      q: { fr: 'Je vole sans ailes et je pleure sans yeux. Qui suis-je ?', en: 'I fly without wings and I cry without eyes. What am I?' },
      a: { fr: 'Un nuage !', en: 'A cloud!' },
    },
  },
  {
    // J15 (v1.33.0): wool and colours: the shears, the shorn sheep, the magic flowers, Arc-en-ciel.
    id: '1.33.0-laine', day: 15, date: '2026-12-04', emoji: '🐑', show: 'shearbench',
    title: { fr: 'Laine et couleurs', en: 'Wool and colors' },
    text: {
      fr: 'Tes moutons ont une belle laine ! À la ferme, le berger te fabrique des ciseaux : tonds les moutons… attention, sans leur laine, ils ont un peu froid ! À ton prochain retour, donne-leur une fleur magique et écris sa couleur pour les colorer. Tu vas pouvoir construire en couleurs !',
      en: 'Your sheep have beautiful wool! At the farm, the shepherd makes you shears: shear the sheep… careful, without their wool they get a little cold! Next time you come back, give them a magic flower and write its color to color them. You will be able to build in colors!',
    },
    riddle: {
      q: { fr: 'Que compte un mouton pour s’endormir ?', en: 'What does a sheep count to fall asleep?' },
      a: { fr: 'Des enfants !', en: 'Children!' },
    },
  },
  {
    // J16 (v1.34.0, asked for by the parent on 4 Dec): the volcano roller coaster and the Flammèches.
    id: '1.34.0-volcan', day: 16, date: '2026-12-05', emoji: '🌋', show: 'lavawagon',
    title: { fr: 'Le grand huit du volcan et les Flammèches', en: 'The volcano roller coaster and the Flammèches' },
    text: {
      fr: 'Un wagon de lave t’attend devant le portail : direction le Monde de feu ! Attention, les Flammèches lancent des boules de feu… Vise avec ton canon à eau : chaque mot bien écrit, pschhh, une Flammèche éteinte et une étoile ! Et à ton prochain retour, la reine des Flammèches t’attend en haut du volcan !',
      en: 'A lava wagon is waiting for you in front of the portal: off to the Fire World! Watch out, the Flammèches throw fireballs… Aim with your water cannon: every word you spell right, pshhh, a Flammèche put out and a star! And next time you come back, the Queen of the Flammèches is waiting at the top of the volcano!',
    },
    riddle: {
      q: { fr: 'Plus je mange, plus je grandis, mais si je bois, je m’éteins. Qui suis-je ?', en: 'The more I eat, the bigger I grow, but if I drink, I go out. What am I?' },
      a: { fr: 'Le feu !', en: 'Fire!' },
    },
  },
  {
    // J17 (v1.35.0): building mode: the plot by the cottage, the blocks, the tower, the confetti TNT, the plans.
    id: '1.35.0-construction', day: 17, date: '2026-12-06', emoji: '🧱', show: 'buildsign',
    title: { fr: 'Mode construction', en: 'Building mode' },
    text: {
      fr: 'À toi de construire ! Pose des blocs de bois, de pierre, de verre ou de laine sur ton terrain, à côté du champ de blé. Tour, château ou cabane : tout est possible… même le bloc qui explose en confettis ! Et à ton prochain retour, Alaric te donnera des plans : un pont et une maison.',
      en: 'Time to build! Put blocks of wood, stone, glass or wool on your plot, next to the wheat field. A tower, a castle or a hut: anything is possible… even the block that blows up in confetti! And next time you come back, Alaric will give you plans: a bridge and a house.',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui a une tête et un pied, mais pas de corps ?', en: 'What has a head and a foot, but no body?' },
      a: { fr: 'Un lit !', en: 'A bed!' },
    },
  },
  {
    // J18 (v1.36.0): cats and wolves to tame (the basket, the fish, the names), the companion, the super force.
    id: '1.36.0-chats-loups', day: 18, date: '2026-12-06', emoji: '🐱', show: 'catbasket',
    title: { fr: 'Chats et loups apprivoisables', en: 'Cats and wolves to tame' },
    text: {
      fr: 'Les chats et les loups peuvent devenir tes amis ! Épelle un mot pour les apprivoiser, donne-leur un nom, puis choisis qui part à l’aventure avec toi.',
      en: 'Cats and wolves can become your friends! Spell a word to tame them, give them a name, then choose who comes on the adventure with you.',
    },
    riddle: {
      q: { fr: 'Quel est le comble pour un chat ?', en: 'Why did the cat sit on the computer?' },
      a: { fr: 'D’avoir un chat dans la gorge !', en: 'To keep an eye on the mouse!' },
    },
  },
  {
    // J19 (v1.37.0): the vegetable garden: seeds, EAU and the rainbow, the greedy rabbit, the harvest, the giant garden.
    id: '1.37.0-potager', day: 19, date: '2026-12-07', emoji: '🥕', show: 'gardenbench',
    title: { fr: 'Le potager', en: 'The vegetable garden' },
    text: {
      fr: 'Ton potager t’attend devant la maison ! Plante des graines, arrose-les, et reviens les récolter. Attention au lapin gourmand ! Et avec la potion de rapetissement, tu pourras te promener dans ton jardin… tout petit !',
      en: 'Your vegetable garden is waiting in front of the house! Plant seeds, water them, and come back to harvest them. Watch out for the greedy rabbit! And with the shrinking potion, you will be able to walk around your garden… tiny!',
    },
    riddle: {
      q: { fr: 'Pourquoi les carottes sont-elles bonnes pour les yeux ?', en: 'Why are carrots good for your eyes?' },
      a: { fr: 'As-tu déjà vu un lapin avec des lunettes ?', en: 'Have you ever seen a rabbit wearing glasses?' },
    },
  },
  {
    // J20 (v1.38.0): the kitchen in the cottage: the cauldron, the recipe book, soups, the magic cake, the golden carrot, the dog's cake.
    id: '1.38.0-cuisine', day: 20, date: '2026-12-07', emoji: '🍲', show: 'cauldron',
    title: { fr: 'La cuisine', en: 'The kitchen' },
    text: {
      fr: 'À la cuisine ! Avec tes légumes, prépare une soupe qui donne des forces ou un gâteau magique plein de pouvoirs. Épelle bien chaque ingrédient… sinon, burp !',
      en: 'To the kitchen! With your vegetables, make a soup that gives you strength or a magic cake full of powers. Spell each ingredient well… or else, burp!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui est jaune et qui attend ?', en: 'Why did the cookie go to the doctor?' },
      a: { fr: 'Jonathan !', en: 'Because it felt crummy!' },
    },
  },
  {
    // J21 (v1.39.0): the quest board at the tavern: requests, joy dances, the travelling merchant and his llamas, the mystery request, the statue.
    id: '1.39.0-quetes', day: 21, date: '2026-12-08', emoji: '📋', show: 'questboard',
    title: { fr: 'Le tableau des quêtes', en: 'The quest board' },
    text: {
      fr: 'Les villageois ont besoin de toi ! Regarde le tableau de la taverne : chaque demande réussie rapporte des étoiles et des surprises. Et attention aux lamas du marchand : ils crachent !',
      en: 'The villagers need you! Look at the tavern’s board: every request you complete brings stars and surprises. And watch out for the merchant’s llamas: they spit!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui est à toi, mais que les autres utilisent plus que toi ?', en: 'What belongs to you, but other people use it more than you do?' },
      a: { fr: 'Ton prénom !', en: 'Your name!' },
    },
  },
  {
    // J22 (v1.40.0): letters and the postman: the mailbox, three letters (Fer the robot, Gaspard, the snow golem's frozen answer), the carrier pigeon, the elf hat, the letter to Father Christmas and the sleigh to the North Pole.
    id: '1.40.0-facteur', day: 22, date: '2026-12-09', emoji: '✉️', show: 'mailbox',
    title: { fr: 'Lettres et facteur', en: 'Letters and the mail carrier' },
    text: {
      fr: 'Tu deviens le facteur du village ! Écris une petite lettre, porte-la à son destinataire… et la lettre au Père Noël, tu la porteras en traîneau, jusqu’au pôle Nord !',
      en: 'You become the village mail carrier! Write a little letter, take it to the right friend… and the letter to Santa, you will take it by sleigh, all the way to the North Pole!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui commence par E, finit par E, et ne contient qu’une seule lettre ?', en: 'What starts with E, ends with E, and has only one letter in it?' },
      a: { fr: 'Une enveloppe !', en: 'An envelope!' },
    },
  },
  {
    // J23 (v1.41.0): the village Christmas tree: the rope snaps and the branches spring open, baubles and garlands, the snow on the hero's head, the ladder of words, the star, LUMIÈRE and the village's "Ooooh!", three presents.
    id: '1.41.0-sapin', day: 23, date: '2026-12-10', emoji: '🎄', show: 'xtree',
    title: { fr: 'Le sapin du village', en: 'The village tree' },
    text: {
      fr: 'Un immense sapin est arrivé sur la place ! Gagne des boules et des guirlandes en épelant, décore-le, puis allume-le pour la grande fête de Noël.',
      en: 'A huge Christmas tree has arrived on the square! Win baubles and garlands by spelling, decorate it, then light it up for the big Christmas party.',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui est vert l’été, vert l’hiver, et brille à Noël ?', en: 'What is green in summer, green in winter, and shines at Christmas?' },
      a: { fr: 'Le sapin !', en: 'The Christmas tree!' },
    },
  },
  {
    // J24 (v1.42.0): prank day (Alaric's zombie prank in his prank box, ten Cocottes but nine are cardboard, the sheep's glasses, Fer dances, clown-nosed zombies) and the great Empire rally (eight flags, a stamp each, the diploma and the gold medal).
    id: '1.42.0-farces', day: 24, date: '2026-12-11', emoji: '🤡', show: 'prankbox',
    title: { fr: 'Journée des farces et grand rallye', en: 'Prank day and the great rally' },
    text: {
      fr: 'Aujourd’hui, c’est la journée des farces ! Regarde bien les moutons et Fer… Et lance-toi dans le grand rallye de l’Empire pour gagner ton diplôme !',
      en: 'Today is prank day! Look closely at the sheep and Iron… And join the great Empire rally to win your diploma!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui devient de plus en plus mouillé quand il sèche ?', en: 'What gets wetter and wetter the more it dries?' },
      a: { fr: 'Une serviette !', en: 'A towel!' },
    },
  },
  {
    // J25 (v1.43.0): the Fire World through the portal (the purple swirl): the basalt raft on the lava river, the geysers to calm, the glowing stones, the magma cubes (boing!), the dog's fireproof boots; then the fortress (lava into obsidian, the gate, the chest) and the glowing stone lamp in the cottage.
    id: '1.43.0-feu', day: 25, date: '2026-12-12', emoji: '🌋', show: 'portal',
    title: { fr: 'Le Monde de feu', en: 'The Fire World' },
    text: {
      fr: 'Le portail s’ouvre sur un monde de flammes : le Monde de feu ! Rivières de lave et pierres qui brillent… Explore-le, mais garde ton seau près de toi !',
      en: 'The portal opens onto a world of flames: the Fire World! Rivers of lava and stones that shine… Explore it, but keep your bucket close!',
    },
    riddle: {
      q: { fr: 'Qu’est-ce qui est rouge, très chaud, et fait glouglou ?', en: 'What is red, very hot, and goes glug glug?' },
      a: { fr: 'Une rivière de lave qui a soif !', en: 'A thirsty lava river!' },
    },
  },
  {
    // J26 (v1.44.0): the inhabitants of the Fire World: Lingot the Groin d'or by the portal (his eyes pop out at the sight of gold), the market of the Groins d'or along the lava river (seven odd trades, the golden shoe in the cottage); then the bucket of water and six Flammèches to put out in the fortress, and the door of the lava dragon's lair.
    id: '1.44.0-groins', day: 26, date: '2026-12-13', emoji: '🐷', show: 'groin',
    title: { fr: 'Les habitants du Monde de feu', en: 'The people of the Fire World' },
    text: {
      fr: 'Dans le Monde de feu vivent les Groins d’or : ils adorent l’or ! Lingot t’attend à côté du portail. Échange avec eux, et éteins les Flammèches avec ton seau d’eau.',
      en: 'In the Fire World live the Groins d’or: they love gold! Lingot is waiting for you next to the portal. Trade with them, and put out the Flammèches with your bucket of water.',
    },
    riddle: {
      q: { fr: 'Où les cochons rangent-ils leurs pièces ?', en: 'Where do pigs keep their coins?' },
      a: { fr: 'Dans une tirelire… cochon !', en: 'In a piggy bank, of course!' },
    },
  },
  {
    // J27 (v1.45.0): the Lava Dragon: Lingot back by the portal (ATCHOUM! he is black with soot), three scales of courage on the lava river, the crater on tiptoe, the dragon wakes up and flies off (ATCHOUM!); then his deep lair on the lava lake: phases 2 and 3 (the bucket, the powers), the sore tooth, the dragon's egg in the hero's bed.
    id: '1.45.0-dragon-lave', day: 27, date: '2026-12-15', emoji: '🐉', show: 'groin',
    title: { fr: 'Le Dragon de lave', en: 'The Lava Dragon' },
    text: {
      fr: 'Au fond du Monde de feu dort le Dragon de lave, le plus grand boss de l’Empire ! Il faudra du courage, cinq mots et tous tes pouvoirs pour le vaincre. Lingot t’attend à côté du portail. Chut… il dort !',
      en: 'Deep in the Fire World sleeps the Lava Dragon, the biggest boss of the Empire! You will need courage, five words and all your powers to beat him. Lingot is waiting for you next to the portal. Shh… he is asleep!',
    },
    riddle: {
      q: { fr: 'Comment appelle-t-on un dragon enrhumé ?', en: 'What do you call a dragon with a cold?' },
      a: { fr: 'Un cracheur de mouchoirs !', en: 'A tissue-breathing dragon!' },
    },
  },
  {
    // J28 (v1.46.0): Alaric's word tournament: the arena west of the tavern, GONNNG! the stands fill with the hero's friends; rounds 1 to 3 (a golden word), Fer falls over backwards, the bronze cup; rounds 4 to 6 with the words missed this month, the sleeping sheep, the silver and gold cups in the cottage; a round of the day.
    id: '1.46.0-tournoi', day: 28, date: '2026-12-16', emoji: '🏆', show: 'tgong',
    title: { fr: 'Le tournoi des mots', en: 'The word tournament' },
    text: {
      fr: 'Grand tournoi des mots ! Tous tes amis sont dans les gradins. Chaque manche est un peu plus difficile : arriveras-tu jusqu’à la coupe d’or ? Tape sur le gong, à l’ouest de la taverne !',
      en: 'The great word tournament! All your friends are in the stands. Each round is a little harder: will you make it all the way to the gold cup? Hit the gong, west of the tavern!',
    },
    riddle: {
      q: { fr: 'Quel est le mot le plus long ?', en: 'What is the longest word?' },
      a: { fr: 'Élastique : il s’étire tant qu’on veut !', en: 'Smiles: there is a mile between its first and last letters!' },
    },
  },
  {
    // J29 (v1.47.0): the word duel: the duel screen in the tournament's arena, TCHAC! DUEL!; two players on the same iPad (an animal each, words of each one's age) or against the dog, who barks the letters (and writes OS); the crazy round; the crown and the hat of courage; at night, the team mode against a wave of zombies (lightning bolts, the dog steals socks); a rematch in one button.
    id: '1.47.0-duel', day: 29, date: '2026-12-17', emoji: '⚔️', show: 'dboard',
    title: { fr: 'Le duel de mots', en: 'The word duel' },
    text: {
      fr: 'Invite un frère, une sœur ou un copain : c’est l’heure du duel ! Es-tu tout seul ? Défie ton chien… il aboie les lettres ! Touche l’écran du duel, dans l’arène du tournoi.',
      en: 'Invite a brother, a sister or a friend: it is time for a duel! All alone? Challenge your dog… he barks the letters! Touch the duel screen, in the tournament arena.',
    },
    riddle: {
      q: { fr: 'Combien de lettres y a-t-il dans « l’alphabet » ?', en: 'How many letters are there in "the alphabet"?' },
      a: { fr: 'Huit : A, L, P, H, A, B, E, T !', en: 'Eleven: T, H, E, A, L, P, H, A, B, E, T!' },
    },
  },
  {
    // J30 (v1.48.0): the report card and the medals: the medal podium in the tournament's arena, the carrier pigeon brings the report card (Alaric reads it, fanfare), seven funny medals (one word each; the dog eats the chocolate one); then five medals to win with their goals in sight, worn on the outfit; a report card every Sunday, a summary in the parents' corner.
    id: '1.48.0-bulletin', day: 30, date: '2026-12-18', emoji: '🏅', show: 'podium',
    title: { fr: 'Bulletin et médailles', en: 'Report card and medals' },
    text: {
      fr: 'Bravo ! Voici ton bulletin, avec tes médailles. Il en reste à gagner : à toi de jouer ! Montre-le à tes parents : ils seront fiers de toi ! Touche le podium des médailles, dans l’arène du tournoi.',
      en: 'Great job! Here is your report card, with your medals. There are more to win: your turn to play! Show it to your parents: they will be proud of you! Touch the medal podium, in the tournament arena.',
    },
    riddle: {
      q: { fr: 'Que dit le zéro au huit ?', en: 'What did the zero say to the eight?' },
      a: { fr: 'Jolie ceinture !', en: 'Nice belt!' },
    },
  },
  {
    // J31 (v1.49.0): the temple of riddles: the bubbling pond at the edge of the marsh, the temple rises out of it (the giant statue laughs); session 1: three levers (the frog jumps on the hero's head) and four anagrams; session 2: a crossword of floating stones, the wall of letters (the glowing letter, the secret passage), the boulder that stops just in time, the treasure chest and the temple's crown; a stone Cocotte who winks.
    id: '1.49.0-temple', day: 31, date: '2026-12-19', emoji: '🏛️', show: 'temple',
    title: { fr: 'Le temple des énigmes', en: 'The temple of riddles' },
    text: {
      fr: 'Un temple ancien est sorti du marais ! Ses portes s’ouvrent avec des énigmes de mots. Seras-tu assez malin pour atteindre son trésor ? Touche la mare qui fait des bulles, près du marais.',
      en: 'An ancient temple has come out of the marsh! Its doors open with word riddles. Are you clever enough to reach its treasure? Touch the bubbling pond, near the marsh.',
    },
    riddle: {
      q: { fr: 'Je suis plein de trous, mais je garde l’eau. Qui suis-je ?', en: 'I am full of holes, but I still hold water. What am I?' },
      a: { fr: 'Une éponge !', en: 'A sponge!' },
    },
  },
];
