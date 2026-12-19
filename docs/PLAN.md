# Plan des 33 releases (20 novembre → 20 décembre 2026)

Source de vérité pour la release automatique quotidienne. Une release par jour, week-ends compris.
Doc partagé (lecture) : https://claude.ai/artifact/PnaoyWSEkRoXXHy4r5sTeb

## Règles pour chaque release

1. Chaque release s'appuie sur les précédentes (réutiliser chien, chevaux, boss, lieux, fabrication…).
2. Les mots restent au centre : chaque nouveauté contient un moment d'orthographe. Ne jamais
   contourner « un mot au moins toutes les 2 minutes » ni « personne ne bouge pendant un mot ».
   **Orthographe seulement** (demande du parent, 27 nov.) : pas de mécanique de lecture comme « choisir le mot
   bien écrit entre deux panneaux » ou « lire un indice » ; l'enfant **écrit** le mot. Les consignes, les indices
   et les histoires sont dits à voix haute (et écrits pour les parents), jamais à déchiffrer pour avancer.
3. **Présentation à l'écrit et à l'oral** : ajouter à la fin de `news.js` une entrée par nouveauté
   (`id` = version + suffixe, `day`, `date`, `emoji`, `show` = ce que vise « Montre-moi ! », `title` et `text`
   en fr et en). Le texte = le « texte lu » ci-dessous (2–3 phrases simples pour 5–8 ans).
4. Une release tient en une journée ; si elle déborde, publier la **version réduite**.
5. iPad 9,7" 2018 : le test « Fluidité iPad » doit passer (village ≤ 1 300 appels, régions ≤ 860).
   Préférer les meshes fusionnés (couleurs dans les sommets, voir `fauna.js`, `golem.js`).
6. Tout ce qui compte est aussi dit à voix haute (`speak`) ; textes courts ; aucune frustration sans aide.
7. Ajouter un scénario e2e qui joue la nouveauté ; ne jamais publier avec un test rouge.
8. **Deux sessions de 15 minutes.** Chaque release donne de quoi jouer deux fois 15 minutes : la **session 1**
   (découverte et premier objectif) et la **session 2** (suite qui utilise ce qu'on a gagné, fait grandir ou
   débloqué en session 1). La partie 2 se débloque au **retour suivant** (jeu rouvert au moins 30 min après la
   dernière partie) **ou après 15 min de jeu** sur la partie 1 — elle n'est jamais bloquée plus longtemps.
   Le journal 📜 montre « Partie 1 ✓ · Partie 2 : à ton prochain retour ! », écrit et lu. Chaque session
   contient au moins 7 mots. Le système de parties est construit en J2 (`releasePart(day)` dans `game.js`) et
   réutilisé ensuite ; le scénario e2e joue les deux parties (avance du temps via `window.__se`).
   La version réduite garde les deux sessions (moins de variété, mais autant de jeu : plus d'exemplaires,
   tirage au sort).
9. **Chaque release est fun**, pas seulement utile. Elle a :
   - un **moment waouh** dans les 30 s après « Montre-moi ! » (animation + bruitage + confettis ou étincelles) ;
   - un **gag** qui fait rire un enfant de 6 ans (réaction d'animal, bruit rigolo, maladresse d'un golem…),
     jamais moqueur envers l'enfant ;
   - un **secret** : la cachette du jour de Cocotte la poule (voir « Fils rouges ») ;
   - quelque chose à **montrer** (objet, costume, trophée visible dans la chaumière ou sur le chien) ;
   - la **devinette d'Alaric** à la fin de la carte « Quoi de neuf ».
   Bruitages courts et petites fanfares permis ; **pas de musique de fond**. La version réduite garde au moins
   le moment waouh et le gag.

10. **Rien de muet.** Tout nouvel objet du décor qui demande quelque chose que l'enfant n'a pas encore (un outil,
   un compagnon, une partie pas encore ouverte…) s'explique tout seul quand le héros s'arrête devant : une phrase
   écrite **et** lue (« Il te faut… »), et la flèche dorée montre où aller. Jamais un objet qui brille sans que rien
   ne se passe (retour du parent du 25 nov. sur les boutons secrets). Le scénario e2e le vérifie.

## Fils rouges (construits en J2, enrichis chaque jour)

- **Cocotte la poule** se cache chaque jour à un endroit lié à la nouveauté (ligne « Cocotte » de chaque
  release). La toucher : « Cot cot ! », elle s'envole en tournant et laisse une **plume dorée** (une par jour).
  Le journal 📜 donne l'indice du jour, écrit et lu. Les plumes vont dans l'album (J4) ; à la fête (J32),
  Cocotte vient quoi qu'il arrive et porte un chapeau avec une plume par plume trouvée. Code : `cocotte.js`
  (table `{ day, pos, hint, pose }`, une ligne ajoutée par release).
- **La devinette d'Alaric** : chaque carte « Quoi de neuf » finit par une devinette (champ `riddle` fr/en dans
  `news.js`) ; bouton « La réponse ? » qui l'affiche et la lit. Ajouté en J2.
- **Le journal 📜** garde les cartes, les deux parties du jour et l'indice de Cocotte.
- **Les mondes** (v1.26.1, `worlds.js`) : un lieu peut ouvrir un monde à part, chargé derrière un écran
  « Chargement… » (lu à voix haute) : l'île est cachée et figée, le monde a sa lumière, son brouillard et ses
  bruitages (jamais de musique), et il est libéré en sortant (mémoire de l'iPad).
  Un monde garde le budget iPad (≤ 860 appels de dessin, viser ≤ 160), la pause pendant un mot, et
  l'orthographe seulement. Un monde où l'on marche donne son sol, ses murs et sa gravité (`groundAt`, `blocked`,
  `gravity`) et peut demander une caméra plus basse. Les mondes, choisis par le parent le 27 nov. :
  1. **La mine** (J8, v1.26.1) : le wagonnet, les barrières à épeler.
  2. **La Lune** (bonus v1.26.3, fait) : fusée, faible gravité, Bip le robot, étoiles tombées, drapeau.
  3. **Le récif sous la mer** (J10, partie 2, fait) : la cloche de plongée, les huîtres à perles, le coffre englouti.
  4. **Les îles dans les nuages** (J14, partie 2) : Zéphyr y emmène l'enfant, ponts arc-en-ciel, deltaplane.
  5. **Le jardin géant** (J19, partie 2) : une potion rétrécit le héros dans son propre potager.
  6. **Le pôle Nord en traîneau** (J22, partie 2) : porter la lettre au Père Noël, des cadeaux dans les cheminées.
  7. **Le monde de lave** (J25–J27, le Monde de feu) : radeau de basalte sur la rivière de lave, forteresse, dragon.
  8. **Le pays des bonbons** (J11, demandé le 29 nov.) : on y entre par une boîte à bonbons ; grand huit en
     guimauve dont chaque gare demande une mini-phrase, trampolines en guimauve, Pain-Pain le bonhomme de pain
     d'épices.

## Retours du parent (à intégrer dans les releases indiquées)

- **24 nov., après J5 (pouvoirs des mots)** : « La release était super. » Ce qui a le plus plu : **sauter de nuage
  en nuage** en gagnant des étoiles, et **planer à travers les anneaux**. Idées du parent, réparties ci-dessous :
  - **Deltaplane** pour le pouvoir planer → petit plus de J6 ;
  - **Pouvoir voler** (monter et descendre librement) → session 2 de J9 (course en vol à travers des anneaux) ;
  - **Super force : battre les zombies à mains nues** → session 2 de J18 (la nuit, avec le loup et le chien).
  - Toujours ouverts du plan J5 : le pouvoir « tout petit » et la pièce secrète de la taverne (à placer si une
    release a de la marge).
  - Leçon pour la suite : les **parcours en hauteur avec étoiles et anneaux** marchent très bien ; en remettre
    quand une release s'y prête (jamais sans mots : un mot par nuage, un mot par anneau).

- **26 nov., après J7** : « au moment où l’enfant écrit ou épelle un mot, il faut que le jeu se mette en pause » →
  fait en v1.25.1 : la fenêtre du mot ouverte, le monde 3D est figé (horloge arrêtée, `scene.isWordOpen`). À garder
  pour toute nouveauté : ne pas utiliser `performance.now()` ni `setTimeout` pour faire bouger le monde, mais `dt`
  et `clock.elapsedTime` (le test « Pause pendant un mot » le vérifie).
  v1.25.2 : la pause vaut aussi pour les fenêtres qui bloquent le héros (`worldPaused()` dans game.js) ; tout ce
  qui peut toucher le héros (zombies, boss, boules de neige, et tout nouveau danger) se met à jour dans le bloc
  `if (!frozen)` de `_animate`, pas seulement avec `dt` ; les minuteries côté jeu attendent `!worldPaused()`.

- **29 nov., après J11 (pays des bonbons)** : bug signalé : après « Tu as faim ? », la fenêtre des mots restait
  bloquée (le bouton « Continuer » ne revenait pas après le « . » ou le « ? ») → corrigé en v1.29.1 ; les tests
  ne touchent plus un bouton invisible. Puis : « Tu vas trop fort » → **règles des petites phrases**, en v1.29.2,
  à respecter dans toutes les releases suivantes :
  - **aucune phrase à 5 ans** (un mot à la place, partout) ;
  - **à partir de 6 ans, une phrase sur 10 au plus** pour commencer (`PHRASE_EVERY` dans game.js : 9 mots entre
    deux phrases) ; on pourra accélérer plus tard, avec l'accord du parent ;
  - **seulement des mots acquis** dans les phrases : chaque mot de la phrase doit être une carte apprise par
    l'enfant (révision Anki : juste du premier coup, puis encore juste quand il est revenu, sans erreur depuis) ;
    les phrases possibles (`PHRASE_CANDIDATES` dans programme.js) sont filtrées par `onlyKnownWords` ;
  - les phrases de 3 mots d'abord, des phrases un peu plus longues après 5 phrases écrites ;
  - le défi « trois phrases d'affilée » ne vient plus tout seul (gardé pour plus tard).
  Toute nouvelle source de phrases passe par `phraseIfDue()` (sinon un mot, via `pickWord`).

- **9 déc., après J22** : « On peut travailler sur une adaptation en anglais US ? Je crois qu'il y a anglais mais c'est
  très UK centric » → en v1.40.1, **l'anglais du jeu est l'anglais américain** : la voix en-US (Samantha sur iPad),
  le drapeau 🇺🇸, l'orthographe US (color, favorite, armor, mustache, practice, traveling), les mots US (mom, Santa,
  mail carrier, mail, sweater, soccer, elevator, period pour le point), « Great job! » au lieu de « Well done! », les
  dates à l'américaine. Règle pour toutes les releases suivantes : **tout texte anglais est écrit en anglais
  américain** ; un test unitaire refuse colour, favourite, mum, Father Christmas, postman, jumper, full stop, well
  done… dans les textes anglais.

- **6 déc., après J17** : « il est difficile de deviner si c'est une question… l'intonation de la voix. Tu as un cheval ?
  ou Tu as un cheval. est compliqué à distinguer » → en v1.36.0, **les questions ont une vraie forme de question** :
  le verbe d'abord, avec un trait d'union (« As-tu un cheval ? », « Es-tu énervé ? », « Avez-vous faim ? »), jamais
  « Tu as… ? ». Règle pour toutes les releases suivantes : une question écrite ou lue se reconnaît sans l'intonation
  (inversion, ou un mot interrogatif : « Quel… ? », « Où… ? ») ; le test unitaire le vérifie pour les phrases du
  programme et les textes des chats et des loups.

- **30 nov., après J11** : « Wow trop bien le grand huit du monde des bonbons ! Tu peux l'agrandir et le rendre encore
  plus fou et FUN ? » → v1.29.3, le méga grand huit (candy.js) : grande montée et photo au ralenti, spirale autour
  d'une glace géante, saut par-dessus la rivière de chocolat, gare-fusée 3-2-1 à travers un donut, deux loopings et
  un tire-bouchon (partie 2), plongeon dans le chocolat avec éclaboussures à l'écran. Leçon : les **grands moments
  filmés** (plans fixes, ralenti, photo souvenir) plaisent ; en remettre dans les mondes qui roulent (traîneau J22).

## Programme de la semaine (contenu choisi par le parent, en parallèle des releases)

`programme.js` (v1.21.1) sert les thèmes aux dates prévues : environ un mot sur deux (pas pour les boss, les
portails ni les Mimots), avec une carte d'Alaric datée dans `news.js` (`from`, `only: 'fr'`) et la carte
« Programme de la semaine » de l'espace parents (automatique, thème au choix, ou désactivé).

**Progressif, pour ne pas créer de frustration** (choix du parent, on pourra accélérer plus tard) : chaque
thème s'ouvre par étapes (champ `day` des mots, compté depuis le début du thème ou depuis le jour où les
parents l'ont choisi), et l'espace parents affiche ce qui est déjà ouvert.

- 23–25 nov. : les pronoms (je, tu, il, elle, nous, vous), avec une image de qui parle.
- 26–29 nov. : être (jeudi), puis avoir (vendredi), puis aller (samedi) ; pronom écrit en gris, l'enfant écrit le verbe.
- 30 nov. – 6 déc. : mini-phrases, avec les règles du parent du 29 nov. (voir plus haut) : une phrase de mots
  acquis au plus tous les 10 mots, aucune à 5 ans ; le reste du temps, révision d'être, avoir, aller.
- 7–13 déc. : les 10 verbes en -er réguliers les plus fréquents (liste de fréquence Éduscol, sans les verbes
  abstraits) : jouer, aimer, regarder, donner (lundi) ; + parler, trouver, chercher (mercredi) ; + demander,
  arriver, tomber (vendredi). Pas de -ger, -cer, -yer, -eler, -eter ni e → è.
- 14–20 déc. : faire, dire, venir (les verbes irréguliers du CE1) : je, tu, il, elle d'abord, nous et vous
  à partir du jeudi.

Trois **fils** avancent en parallèle (champ `strand`) ; dans un même fil, les thèmes se suivent :

- **Verbes** : les thèmes ci-dessus.
- **Articles (24 nov. – 6 déc.)** : le nom est écrit en gris après les cases (`suffix`), l'enfant écrit
  l'article : le / la d'abord, puis un / une (27 nov.), les / des (30 nov.), l' (3 déc.). Pas de « une neige »
  ni « une lune ». Exemple : 🏠 « la maison », « une maison », « les maisons ».
- **Couleurs (1er – 13 déc.)** : le début de la phrase en gris, l'enfant écrit la couleur ; **blanc / blanche
  d'abord** (priorité du parent : avec « la », la couleur prend souvent un e), puis noir / noire et
  vert / verte (3 déc.), bleu / bleue et gris / grise (5 déc.), rouge, jaune, rose (7 déc.). Exemples :
  « La lune est blanche. », « Le mouton est blanc. », « La maison est blanche. »

Environ un mot sur deux vient du programme, tous fils confondus.
- Ensuite, à décider avec le parent : pouvoir, vouloir, voir, prendre ; puis, en CE2, les verbes à piège dans
  l'ordre de fréquence (appeler, jeter, commencer, lever, manger) ; ils et elles.

Une release ne change le programme que si sa ligne le demande (J11). Un nouveau thème = une entrée dans
`PROGRAMME`, ses mots dans `PROGRAMME_WORDS`, sa carte datée dans `news.js`, et un test.

## Processus

`npm test` → `CHROME_PATH=/usr/bin/google-chrome node tests/e2e/run.mjs` (suite complète ~3–4 min) →
`npx vite build` → CHANGELOG.md (section en tête, en français, pour les parents) → commit (auteur
`mesnilgr <gregoire@incalia.fr>`) → `git push origin HEAD:main` → publier `dist/` sur l'artifact
`272c1d81-9603-4155-88c3-832920e17093` (mode replace, label = version) → cocher la ligne ci-dessous.

## Les 33 releases

> **Plan avancé d'un jour le 29 nov., reculé d'un jour le 30 nov., puis deux releases ajoutées** (le 29 : J11
> sort un jour plus tôt, à la demande du parent ; le 30 : la release automatique J12 n'a pas tourné, limite
> d'utilisation atteinte, et le parent accepte de glisser d'un jour ; le 1er déc. : l'arc et les Clac-Os, placée
> en J13 ; le 4 déc. : le grand huit du volcan et les Flammèches, placée en J16 ; à chaque ajout, les suivantes
> prennent un numéro et un jour de plus). J16 sort le sam. 5 déc. **Le 6 déc. au soir, le parent demande la
> release du lendemain tout de suite : J18 sort le même jour que J17, le plan avance d'un jour** (la tâche du
> lendemain matin fait J19). **Le 7 déc. à 11 h, il demande encore la release suivante tout de suite : J20 sort le
> même jour que J19, le plan avance encore d'un jour.** Puis une release par jour jusqu'à J33 le dim. 20 déc. Le
> calendrier du programme de la semaine ne bouge pas.

Statut : `[x]` publiée · `[ ]` à faire. Version : J1 = v1.19.0, puis +1 en mineure par jour (J2 = v1.20.0…).
Les dates sont celles de la publication (la tâche tourne chaque matin à 6 h 17).

### Semaine 1 — Revenir chaque jour

- [x] **J1 · ven. 20 nov. · v1.19.0 — Quoi de neuf, journal et Fer le golem de fer.**
  Carte d'Alaric écrite + lue à chaque release (Montre-moi / Plus tard), journal 📜 ; Fer patrouille la place,
  écrase les zombies la nuit, offre une fleur par jour.

- [x] **J2 · sam. 21 nov. · v1.20.0 — Défis du jour, Cocotte et devinettes.**
  - Session 1 : trois **défis du matin** adaptés à ce que l'enfant possède (« Nourris ton chien », « Fais un câlin
    à un mouton », « Épelle 5 mots du premier coup »…) ; quand les trois sont faits, un **coffre sauteur**
    apparaît devant la chaumière.
  - Session 2 : trois **défis du soir**, différents (« Trouve 2 coffres », « Dis bonjour à Fer », « Épelle un mot
    sur ton cheval »…) ; un deuxième coffre, plus gros, avec un objet rare ou un costume.
  - Plus fun : le coffre sauteur fait trois bonds pour s'échapper avant de se laisser attraper, puis éclate en
    confettis ; défis rigolos ; mise en place des fils rouges (Cocotte, devinette d'Alaric, parties 1 et 2).
  - Cocotte : sur le toit de la chaumière, à côté du coffre.
  - Réduite : défis tirés d'une liste fixe ; coffre normal à confettis.
  - S'appuie sur : J1, chien, coffres, zombies, lieux.
  - Texte lu : « Nouveau ! Chaque jour, trois défis le matin et trois défis le soir. Réussis-les et attrape le coffre sauteur… s'il se laisse faire ! Et regarde bien : Cocotte la poule s'est cachée quelque part. »
  - Devinette : « Plus j'ai de gardiens, moins je suis gardé. Qui suis-je ? » — « Un secret ! »

- [x] **J3 · dim. 22 nov. · v1.21.0 — Flammèche, la flamme des jours 🔥.** (complète ; la cheminée de Flammèche est devant la chaumière, du côté que voit la caméra)
  - Session 1 : **Flammèche**, une petite flamme avec des yeux, s'allume dans la cheminée de la chaumière quand on
    épelle FEU ; chaque mot réussi du premier coup lui donne une bûche : elle grandit (5 tailles) et danse.
  - Session 2 : devenue grande, elle éternue des étincelles qui retombent en **10 étoiles** autour de la chaumière
    à ramasser ; première case du calendrier de 7 jours : des lunettes de soleil pour le chien.
  - Série : chaque jour joué ajoute un jour. Un jour manqué ne l'éteint pas : elle s'endort et ronfle (« zzz »),
    et une **bûche magique** (gagnée en épelant, une par semaine) la rallume sans perdre la série.
  - Plus fun : yeux, danse, ronflements ; calendrier de récompenses rigolotes (lunettes pour le chien, nœud
    papillon pour Fer, chapeau pour le chien au 7e jour, qu'il fait tourner).
  - Cocotte : dans le tas de bois à côté de la cheminée.
  - Réduite : Flammèche qui grandit + étoiles ; récompense au 7e jour seulement.
  - S'appuie sur : J2.
  - Texte lu : « Voici Flammèche, ta flamme magique ! Chaque mot réussi la fait grandir. Reviens chaque jour : au septième jour, une grosse surprise pour ton chien ! »
  - Devinette : « Je mange tout, mais si je bois, je m'éteins. Qui suis-je ? » — « Le feu ! »

- [x] **J4 · lun. 23 nov. · v1.22.0 — Album de collection.** (complète ; le pupitre de l'album est à côté de la chaumière, le bouton 📖 l'ouvre aussi ; l'album des mots reste dans l'onglet « 📝 Mots »)
  - Session 1 : l'album s'ouvre déjà rempli de ce que l'enfant a vu (pages **animaux** et **lieux**, depuis la
    sauvegarde). Pour coller une nouvelle vignette, on **épelle son nom** (MOUTON, CHEVAL…). Les cases manquantes
    sont des silhouettes « ??? » avec un indice lu ; objectif : 3 nouvelles vignettes.
  - Session 2 : pages **boss**, **objets fabriqués**, **Mimots** et **plumes de Cocotte** ; une « page découverte »
    de 6 cases près du village, faisable en une session, donne le premier **costume**.
  - Plus fun : chaque vignette fait son cri quand on la touche (`animalVoice`) ; **vignettes dorées** rares
    (1 chance sur 20 en croisant un animal) qui brillent.
  - Cocotte : cachée dans une page de l'album (une vignette qui cligne de l'œil).
  - Réduite : pages animaux, lieux et découverte.
  - S'appuie sur : J2, J3, `fauna.js`, `landmarks.js`.
  - Texte lu : « Voici ton album ! Chaque animal, chaque lieu, chaque boss va s'y coller : épelle son nom pour coller la vignette. Remplis une page entière pour gagner un costume ! »
  - Devinette : « J'ai des feuilles, mais je ne suis pas un arbre. Qui suis-je ? » — « Un livre ! »

- [x] **J5 · mar. 24 nov. · v1.23.0 — Pouvoirs des mots.** (réduite, avec géant en plus : vitesse, super saut et 5 nuages en partie 1 ; géant et planer à travers 5 anneaux en partie 2 ; « tout petit » et la pièce secrète de la taverne pas encore faits. La pierre des pouvoirs est au bout du chemin, devant la chaumière, les nuages montent jusqu'au-dessus de la chaumière)
  - Session 1 : un mot difficile (niveau au-dessus de l'âge ou mot « en cours ») réussi du premier coup donne un
    pouvoir de 20 s : **vitesse** ou **super saut** (icône + compte à rebours). Parcours « Saute jusqu'aux
    nuages » : 5 nuages au-dessus du village, avec des étoiles, atteignables seulement en super saut.
  - Session 2 : pouvoirs **géant** et **planer** ; descendre de la montagne en planant à travers 5 anneaux ;
    pouvoir **tout petit** pour entrer par le trou de souris de la taverne dans une pièce secrète.
  - Plus fun : les lettres du mot réussi forment une traînée derrière le héros quand il court ; en géant, chaque
    pas fait rebondir les moutons ; le chien reçoit le même pouvoir (chien géant !).
  - Cocotte : sur le plus haut nuage (super saut obligatoire).
  - Réduite : vitesse et super saut + nuages ; planer en session 2.
  - S'appuie sur : J2 (défi « gagne un pouvoir »).
  - Texte lu : « Les mots ont des pouvoirs ! Réussis un mot difficile et tu pourras courir comme le vent, sauter jusqu'aux nuages ou devenir géant ! »
  - Devinette : « Qu'est-ce qui monte et ne redescend jamais ? » — « Ton âge ! »

- [x] **J6 · mer. 25 nov. · v1.24.0 — Boss vivants et golem de cuivre.** (complète : l'enclume est à côté de la forge, le petit golem s'appelle Boulon ; 2 boutons secrets en partie 1 (tour, boutique), 3 en partie 2 (taverne, mare, guilde) ; dernier coffre = costume Chevalier de cuivre et Boulon reste pour toujours ; les golems battus restent dans leur repaire, gentils ; deltaplane fait)
  - Session 1 : les golems des boss (mousse, pierre) marchent dans leur repaire et lèvent les bras quand on
    approche ; nouvelle recette « petit golem de cuivre » (fer + pierre + feu) qui suit le héros 3 minutes.
  - Session 2 : chasse aux **3 boutons secrets** cachés dans 3 lieux ; le petit golem appuie dessus et un coffre
    secret sort de terre (un mot pour l'ouvrir). Avec le temps il verdit : on épelle BRILLE pour le faire briller.
  - Plus fun : le petit golem est maladroit (il trébuche, fait « bong » contre les arbres, appuie sur tous les
    boutons, même les faux, qui lâchent des confettis) ; le golem de mousse éternue des feuilles ; Fer et le
    petit golem se saluent.
  - Cocotte : sur la tête du golem de mousse.
  - **Petit plus (retour du parent du 24 nov.) : le deltaplane.** Avec le pouvoir planer (J5), le héros tient un
    **deltaplane coloré** (aile triangulaire au-dessus de lui, un seul mesh fusionné) qui penche dans les virages ;
    il se replie en sautant sur un nuage ou en atterrissant. Le petit golem de cuivre peut monter dessus avec le
    héros (« Bong ! » à l'atterrissage). Gardé même en version réduite.
  - Réduite : boss qui marchent + golem de cuivre qui suit + 1 bouton secret par session.
  - S'appuie sur : J1 (Fer), boss, fabrication.
  - Texte lu : « Les golems des boss se réveillent un peu : ils marchent dans leur repaire ! Et tu peux fabriquer ton propre petit golem de cuivre. Il est un peu maladroit… mais il connaît des coffres secrets ! »
  - Devinette : « Pourquoi les golems ne gagnent jamais à cache-cache ? » — « Parce qu'on les entend venir : bong, bong, bong ! »

- [x] **J7 · jeu. 26 nov. · v1.25.0 — Golem de neige et bataille de boules.** (complète : le golem de neige s’appelle Flocon, son arène est sur le versant ouest de la montagne (x −14, z −53) ; bouton ❄️ ; 3 manches de 6 touches (un mot toutes les 3) + CRISTAL ; partie 2 : la neige et le bonhomme sont devant la chaumière, côté gauche ; revanche en 2 manches, récompense = écharpe rouge pour le bonhomme)
  - Session 1 : dans la montagne, un golem de neige lance des boules (pas de dégâts, juste « Pouf ! ») ; on
    ramasse des boules dans la neige et on les renvoie avec un bouton ; un mot toutes les 3 touches ; 3 manches
    gagnées = un **cristal**.
  - Session 2 : construire **son propre bonhomme de neige** : rouler 3 boules qui grossissent en avançant, épeler
    CAROTTE pour le nez, choisir un chapeau ; il reste devant la chaumière et danse la nuit. Revanche contre le
    golem, plus rapide.
  - Plus fun : une boule reçue transforme le héros en bonhomme de neige pendant 2 s (« Brrr ! ») ; le chien saute
    pour attraper les boules.
  - Cocotte : déguisée en bonhomme de neige dans la montagne.
  - **Point de contrôle joueurs.** Réduite : bataille simple + bonhomme de neige à 3 boules toutes faites.
  - S'appuie sur : J6, montagne.
  - Texte lu : « Dans la montagne, un golem de neige veut jouer ! Évite ses boules de neige et renvoie-lui les tiennes. Ensuite, construis ton propre bonhomme de neige ! »
  - Devinette : « Quel est le plat préféré du bonhomme de neige ? » — « Les frites… bien glacées ! »

### Semaine 2 — Aventures, phrases et hiver

- [x] **J8 · ven. 27 nov. · v1.26.0 → v1.26.1 — Wagonnet de la mine.** *Refaite en v1.26.1 (demande du parent) :
  la gare est l'entrée d'un vrai **monde de la mine**, chargé à part (système de mondes) ; le wagonnet roule dans
  les tunnels et s'arrête devant des **barrières qu'on ouvre en épelant un mot** (plus de choix entre deux
  panneaux).* (complète : gare à côté de la mine, côté campement (x −45, z −41), le wagonnet roule dans l'entrée
  de la mine puis écran « On descend dans la mine… » (écrit et lu) ; ligne 1 : 3 barrières + mot des diamants,
  chauves-souris, descente, pont sur le lac souterrain, monte-charge du retour ; 3 voyages = costume Mineur
  (casque à lampe) ; partie 2 : ligne 2 avec barrière, grand saut au ralenti **au-dessus d'un gouffre**, pépites
  à toucher, 2e barrière, mot de la grotte de cristal ; 3 voyages = wagonnet doré ; bouton 📯 avec écho)
  - Session 1 : la gare près de la mine abandonnée ; le wagonnet descend dans la mine (monde chargé à part) ;
    devant chaque barrière, épeler le mot pour l'ouvrir ; au bout, la grotte aux diamants.
  - Session 2 : une deuxième ligne s'ouvre vers la **grotte de cristal**, avec un grand saut au-dessus d'un
    gouffre ; on attrape des pépites en les touchant pendant le trajet.
  - Plus fun : les chauves-souris crient « Hiii ! » autour du wagonnet (un gag, pas une punition) ; le lac
    souterrain qui brille ; ralenti pendant le grand saut ; le wagon se remplit de diamants ; le chien monte dans
    le wagon, oreilles au vent ; klaxon « tut-tut » (avec l'écho des tunnels).
  - Cocotte : dans un vieux wagonnet abandonné à côté de l'entrée de la mine.
  - Réduite : ligne 1 seule (3 barrières) ; la ligne 2 est la même avec d'autres mots et des pépites.
  - S'appuie sur : mine abandonnée, diamants, chien, système de mondes (`worlds.js`, `mineworld.js`).
  - Texte lu : « Monte dans le wagonnet : il t'emmène sous la terre, dans la mine ! Il roule tout seul ; devant chaque barrière, épelle le mot pour l'ouvrir. Au bout, le trésor de diamants ! Attention aux chauves-souris… et accroche-toi bien ! »
  - Devinette : « Qu'est-ce qui a des dents mais ne mord jamais ? » — « Un peigne ! »

- [x] **Bonus · ven. 27 nov. · v1.26.3 — La Lune 🌙.** (demande du parent, premier monde où l'on marche : la fusée
  sur son pas de tir à côté de la tour d'Alaric (x 19,5, z −0,5) ; un mot allume les moteurs, « 3, 2, 1…
  Décollage ! », écran « Direction la Lune… » ; sur la Lune : faible gravité (sauts d'environ 4,5 m), traces de
  pas, ciel noir étoilé, notre planète au-dessus de l'horizon, casques de verre pour le héros et le chien ; Bip le
  robot a perdu 3 pièces au fond de 3 cratères (un mot chacune), il danse, tombe (gag) puis suit le héros ;
  5 étoiles tombées par voyage dont 2 tout en haut (il faut sauter), un mot chacune ; le drapeau de l'Empire au
  bord du grand cratère (un mot, tenue d'astronaute) ; retour en fusée, atterrissage en douceur. 10 mots au
  premier voyage, 6 aux suivants.)

- [x] **J9 · sam. 28 nov. · v1.27.0 — Chronos et records.** (sans la course à cheval : le grand chrono est sur une arche au départ du parcours de lave (x 29, z −37,9), le panneau des records à côté (x 24,4, z −36,9), Fer tient le drapeau à l'arrivée (x 41,4, z −56,6) ; un mot réveille le chrono, puis 2 mots par course (départ, médaille) ; or < 20 s, argent < 32 s ; 3 médailles en partie 1 ; partie 2 : piste d'envol à côté de la pierre des pouvoirs (x 8,5, z 31), pouvoir voler (le saut fait monter), 8 anneaux autour du village, un mot par anneau gardé, fantôme d'Alaric en 48 s (+7 s à chaque défaite), le battre = tenue de champion ; la course à cheval reste à placer si une release a de la marge)
  - Session 1 : parcours de lave chronométré (le wagonnet de la mine roule tout seul : pas de chrono dessus) ;
    départ « 3, 2, 1… » puis un mot de départ (personne ne bouge pendant le mot) ; médailles bronze / argent / or
    selon le temps ; un **fantôme** transparent rejoue ton meilleur parcours.
  - Session 2 : **course à cheval** à travers des anneaux ; panneau des records (3 meilleurs temps par parcours) ;
    défi « bats le fantôme d'Alaric » (temps fixé). **Retour du parent (24 nov.) : le pouvoir voler** — nouveau
    pouvoir de la pierre (J5) : on monte et on descend librement (bouton sauter = monter) pendant 20 s ; une
    **course en vol chronométrée** à travers 8 anneaux autour du village (un mot par anneau gardé à l'atterrissage,
    comme en J5), avec médaille et record.
  - Plus fun : Alaric commente comme à la télé (« Et c'est le saut ! Incroyable ! ») ; Fer tient le drapeau
    d'arrivée et applaudit.
  - Cocotte : perchée sur le panneau des records.
  - Réduite : lave en session 1, cheval **ou vol** en session 2, sans fantôme (garder le vol en priorité).
  - S'appuie sur : J8, parcours de lave, chevaux.
  - Texte lu : « Attention, prêts, partez ! Le parcours de lave, la course à cheval et la course en vol ont un chrono. Bats ton record… et ton fantôme ! »
  - Devinette : « Qu'est-ce qui a des aiguilles mais ne coud jamais ? » — « Une montre ! »

- [x] **J10 · dim. 29 nov. · v1.28.0 — Chasse au trésor du pirate.** (complète : le coffre du pirate est sur la plage devant l’épave, le perroquet s’appelle Pistache et reste sur l’épaule du héros ; 6 lieux possibles (ferme, moulin, cercle de pierres, puits, cabane de la sorcière, prairie des abeilles), 5 tirés par chasse dans un ordre qui change chaque jour ; à chaque lieu, une croix rouge : un mot pour creuser, un mot pour le cadenas ; partie 1 = le coffre + 3 lieux (7 mots) ; partie 2 = 2 lieux, puis la cloche de plongée au bout du ponton, le récif (`reef.js`) avec baleine, tortue, tuba du perroquet, bulles du chien, 3 huîtres et le coffre englouti (9 mots) ; bouton 🦜 🗺️ pour réentendre l’indice)
  - Session 1 : dans l'épave, la carte du pirate ; indices 1 à 3 **dits à voix haute par le perroquet**, avec
    l'image du lieu (orthographe seulement : rien à lire pour avancer), qui mènent de lieu en lieu ; à chaque lieu,
    épeler le mot de l'indice pour trouver le morceau de carte suivant.
  - Session 2 : indices 4 à 6 ; le dernier dit que la croix est… **sous la mer**. Depuis le ponton, une **cloche de
    plongée** descend dans le monde **du récif** (chargé à part, `worlds.js`) : poissons, coraux, une tortue
    géante qui nage à côté ; chaque **huître géante** s'ouvre sur une perle quand on épelle son mot (3 huîtres) ;
    au fond, le **coffre englouti** (un mot) : de l'or et un **bandeau de pirate pour le chien**. La cloche
    remonte. L'ordre des lieux et des huîtres change chaque jour : la chasse se rejoue.
  - Plus fun : un **perroquet pirate** se pose sur ton épaule et répète en criant le dernier mot épelé
    (« COFFRE ! COFFRE ! ») ; sous la mer, **une baleine passe au-dessus de la cloche** (le moment waouh) et le
    perroquet porte un tuba ; le chien fait des bulles.
  - Cocotte : sur l'épave, avec un chapeau de pirate.
  - Réduite : 3 indices en session 1 ; en session 2, la cloche descend tout droit vers 3 huîtres et le coffre
    (sans tortue ni baleine), perroquet en option.
  - S'appuie sur : épave, ponton, lieux, chien, système de mondes (comme la mine et la Lune).
  - Texte lu : « Le pirate a laissé une carte au trésor ! Écoute bien chaque indice du perroquet : il te dira où aller ensuite. Au bout… il faudra plonger sous la mer pour trouver le coffre ! »
  - Devinette : « Pourquoi les pirates ont-ils du mal à finir l'alphabet ? » — « Parce qu'ils restent bloqués sur le R : Arrr ! »

- [x] **J11 · dim. 29 nov. · v1.29.0 — Mini-phrases défi et le pays des bonbons 🍭.** (monde ajouté à la demande
  du parent le 29 nov. : « associer cette release à un nouveau monde super fun » ; sortie un jour plus tôt.
  Complète : `sentence.js` (mots groupés, espaces et apostrophes automatiques, mots justes gardés d'un essai à
  l'autre, « e » facultatif pour « content(e) », « énervé(e) », « . » ou « ? » à l'oreille, deuxième erreur de
  signe = le bon signe dit et posé) ; `SENTENCES_READY = true`, 20 mini-phrases dans le programme ; la boîte à
  bonbons devant la taverne (x −9, z 21) ; `candy.js` : le pays des bonbons (grand huit avec 3 gares, descente,
  tunnel de réglisse, rivière de chocolat, fontaine, trampolines), couronne en sucre d'orge (costume « Roi des
  bonbons ») ; partie 2 : looping (vu de côté) et Pain-Pain (fuite, glissade, 3 boutons, sac de bonbons) ; défi
  mini-phrase au hasard après 15 min de jeu sur l'île (3 phrases, 15 étoiles) ; Cocotte dans une bulle de BD
  au-dessus de la porte de la taverne. Partie 1 : 4 petites phrases (12 mots), partie 2 : 7 phrases.)
  - Mise en page des phrases (pour les deux sessions) : la phrase s'écrit mot par mot, chaque mot sur ses cases,
    avec retour à la ligne entre les mots (jamais au milieu d'un mot) ; la majuscule du début est déjà là
    (v1.20.2), l'apostrophe se place toute seule ; à la fin, Alaric dit la phrase avec son intonation et l'enfant
    choisit « . » ou « ? » à l'oreille (rien à lire). Une phrase ratée montre seulement les mots à corriger.
    Accords : accepter les deux formes quand la phrase parle de l'enfant (« énervé » ou « énervée »).
  - Session 1 : devant la taverne, **une grande boîte à bonbons** rayée rose et blanc (la flèche de « Montre-moi ! »
    y mène). Son cadenas s'ouvre avec **une mini-phrase** (la première, 3 mots) : le couvercle saute, des bonbons
    giclent partout, le héros et le chien sautent dedans… écran « On saute dans la boîte à bonbons… » (écrit et
    lu) et c'est **le pays des bonbons**, un monde chargé à part (`worlds.js`) : sol en chocolat et glaçage rose,
    arbres-sucettes, barrières en sucre d'orge, maisons en guimauve, une rivière de chocolat. On monte dans
    **le grand huit en guimauve** (le trajet du wagonnet de la mine, `mineworld.js`, avec un autre décor) : il
    roule tout seul, descend, tourne, passe dans un tunnel de réglisse, et s'arrête à **3 gares** ; à chaque
    gare, **une mini-phrase** pour repartir (le ticket). Au bout, **la fontaine de chocolat** : la **couronne en
    sucre d'orge** (à montrer). Le **défi mini-phrase** au hasard continue sur l'île, au moins une fois par
    tranche de 15 minutes de jeu (3 phrases, grosse récompense d'étoiles).
  - Session 2 : la **semaine des mini-phrases** du programme : dans `programme.js`, passer `SENTENCES_READY` à
    `true` et remplir `PROGRAMME_WORDS['mini-phrases']` depuis `MINI_PHRASES` (en gardant le champ `day` :
    3 mots les deux premiers jours, puis 4–5 mots ; le défi au hasard suit la même règle) ; environ un mot sur deux
    est alors une petite phrase faite des pronoms et d'être, avoir, aller (« Je vais au cinéma. », « Tu es
    énervé ? », « Nous avons une maison. »). Dans le pays des bonbons, **le grand huit gagne son looping** et on
    peut descendre se promener (comme sur la Lune) : **trampolines en guimauve** (on rebondit très haut) et
    **Pain-Pain**, le bonhomme de pain d'épices, a perdu ses 3 boutons en bonbon : une mini-phrase par bouton
    retrouvé ; à la fin, il offre un sac de bonbons pour le chien.
  - Plus fun : chaque mot réussi tombe en place avec un petit bruit de bloc ; pendant le « ? », le chien penche la
    tête ; **le looping du grand huit** (le moment waouh de la partie 2) ; Pain-Pain s'enfuit en criant
    « Attrape-moi si tu peux ! »… et glisse sur un caramel (gag) ; le chien lèche une sucette et sa langue
    devient rose.
  - Cocotte : dans une bulle de bande dessinée au-dessus de la taverne.
  - iPad : le pays des bonbons garde le budget des mondes (viser ≤ 160 appels de dessin) ; décor fusionné en
    couleurs de sommets, comme la mine.
  - Réduite : le point final est mis tout seul (pas de choix) ; le pays des bonbons seulement en grand huit
    (3 gares, sans promenade ni Pain-Pain) ; le looping en partie 2 ; défi de 2 phrases.
  - S'appuie sur : programme de la semaine (v1.21.1), majuscule au début (v1.20.2), défis éclair, système de mondes
    (`worlds.js`), le trajet du wagonnet (`mineworld.js`) et la marche sur la Lune (`moon.js`).
  - Texte lu : « Nouveau défi : les mini-phrases ! Devant la taverne, une boîte à bonbons géante est fermée par une petite phrase. Écris-la mot par mot, puis choisis : un point, ou un point d'interrogation ? Et saute dans le pays des bonbons ! »
  - Devinette : « Quel signe pose toujours des questions ? » — « Le point d'interrogation ! »

- [x] **J12 · mar. 1er déc. · v1.30.0 — L'hiver et le calendrier de l'Avent.** (complète : le calendrier est à côté de la fontaine (x 5, z 9,2), la neige tombe à l'ouverture de la case 1 et reste (sol blanc, flocons, traces de pas du héros et du chien) ; la case 1 donne 6 bonnets pour les moutons de la ferme (un mot chacun, gag de l'éternuement) ; une case par jour jusqu'au 24 (mot de Noël selon l'âge ; étoiles, boule de Noël dorée gardée pour J23, ou blague d'Alaric) ; partie 2 : la luge des lettres au pied de la montagne (x 4, z −41), un monde à part (`winter.js`) : 3 descentes, un mot en haut, on attrape ses lettres dans l'ordre en glissant sur 3 couloirs (◀ ▶), tas de neige « POUF ! » en bas, un mot pour le téléski ; tenue « Champion de luge » avec bonnet à pompon ; Cocotte sous un tas de neige à côté du calendrier ; les moutons portent leur bonnet pour de bon. Pour J23 : `game.winter.baubles` compte les boules de Noël trouvées)
  - Session 1 : la neige tombe sur le monde (sol blanc, traces de pas du héros et du chien) ; **case 1 du
    calendrier** : un mot de Noël à épeler et un cadeau (boules de sapin pour J23, décorations, étoiles).
  - Session 2 : **luge des lettres** sur la pente de la montagne : en glissant, on attrape les lettres du mot dans
    l'ordre ; 3 descentes de plus en plus rapides.
  - Plus fun : chaque case s'ouvre comme une boîte à ressort (« Boïng ! ») ; les moutons portent un bonnet ;
    certains jours, la case contient une blague de Noël lue par Alaric.
  - Cocotte : juste sa crête qui dépasse de la neige.
  - Réduite : calendrier + neige ; luge sur une piste droite.
  - S'appuie sur : J7 (montagne enneigée).
  - Texte lu : « Il neige sur l'Empire des Mots ! Chaque jour jusqu'à Noël, ouvre une case du calendrier : épelle le mot caché et découvre ton cadeau. Et attrape les lettres en luge ! »
  - Devinette : « Qu'est-ce qui tombe tout le temps sans jamais se faire mal ? » — « La neige ! »

- [x] **J13 · mer. 2 déc. · v1.31.0 — L'arc et les Clac-Os 🏹💀.** (complète : le stand de tir est à l’ouest de la forge (ligne de tir x −16,4, z 0 ; le stand x −14,3, z −2,7), on tire vers l’ouest ; partie 1 = l’arc (1 mot) + 7 flèches (cibles, ballons, pomme de l’épouvantail), carquois doré ; partie 2 = 5 Clac-Os + le chef sur son rocher (3 flèches) + le coffre, tenue « Archer de la nuit » ; de jour, un mot au stand fait venir la nuit, la nuit dure jusqu’à la fin de la bataille ; à 5 ans on vise seulement en touchant ; l’arbre fixe (−22, −2) du village déplacé en (−30, 8) pour dégager l’allée) (release ajoutée à la demande du parent le
  1er déc. : « des squelettes qui tirent à distance, un mode arc avec une visée comme dans Astro's Playroom :
  le joueur s'immobilise, on vise avec le joystick, 1 mot à chaque flèche, si le mot est bon ça part »)
  - Session 1 (de jour) : le forgeron fabrique **l'arc magique**. **Mode arc** : un gros bouton 🏹 ; le héros
    s'immobilise, la caméra passe par-dessus son épaule, un **viseur** apparaît et le joystick le déplace (à 5 ans :
    on vise en touchant la cible sur l'écran, le viseur s'y accroche ; joystick à partir de 6 ans). Pendant la
    visée, tout passe **au ralenti**. Le bouton « Tirer » ouvre la fenêtre du mot (le monde est figé, comme
    toujours) ; mot juste : la flèche part, et la **caméra suit la flèche au ralenti** jusqu'à la cible. Juste du
    premier coup : **flèche dorée** (plus forte, traverse deux cibles) ; mot corrigé ou recopié : flèche normale ;
    **jamais « pas de flèche »**. **Aide à la visée** : la flèche s'incurve vers la cible la plus proche du viseur,
    cibles grosses. Entraînement au **stand de tir** à côté de la forge : cibles en paille, ballons qui éclatent,
    et une pomme sur la tête d'un épouvantail (au moins 7 mots).
  - Session 2 (la nuit, avec les zombies) : les **Clac-Os**, squelettes archers (dessin à nous : os ronds,
    grosses têtes, un peu ridicules), à la lisière de la forêt. Leurs tirs se voient venir (l'arc brille,
    « twang ») et partent lentement ; une flèche reçue se plante dans le sac du héros (il finit en **hérisson**)
    et coûte un cœur (mort douce, comme les zombies). Touché, un Clac-Os s'écroule en **tas d'os qui claquent**,
    se remonte de travers (la tête à l'envers) et s'enfuit ; le chien lui vole un os. Pour finir, le **chef
    Clac-Os** sur un rocher (3 flèches) garde un coffre (au moins 7 mots).
  - Règles : la visée est en temps réel (ralentie), mais tout s'arrête pendant le mot ; les Clac-Os ne sortent
    que la nuit ; l'arc s'ajoute à l'épée (l'épée reste) ; tout ce qui peut toucher le héros (flèches des Clac-Os)
    se met à jour dans le bloc `if (!frozen)`.
  - iPad : Clac-Os en maillages fusionnés à couleurs de sommets (6 au plus à la fois), flèches réutilisées ;
    gros boutons (🏹, « Tirer », sortie du mode arc).
  - Plus fun : la caméra-flèche au ralenti (le wow de « Montre-moi ! » : le premier tir fait éclater un ballon) ;
    le héros-hérisson ; le chien qui s'enfuit avec un os ; la pomme de l'épouvantail ; la flèche dorée à montrer.
  - Cocotte : perchée en haut d'une cible du stand de tir.
  - Réduite : visée seulement en touchant la cible (pas de joystick), sans caméra-flèche ; session 2 avec 3
    Clac-Os, sans le chef.
  - S'appuie sur : zombies la nuit, épée, forge, cœurs et mort douce, fenêtre du mot (pause), joystick, les plans
    filmés et le ralenti du méga grand huit (v1.29.3).
  - Texte lu : « Le forgeron t'a fabriqué un arc magique ! Appuie sur l'arc, vise, et chaque mot bien écrit lance une flèche. Juste du premier coup ? Flèche dorée ! Entraîne-toi au stand de tir… car cette nuit, les Clac-Os arrivent ! »
  - Devinette : « Je suis tout en os, je claque des dents, mais je n'ai jamais froid. Qui suis-je ? » — « Un squelette ! »

- [x] **J14 · jeu. 3 déc. · v1.32.0 — Le nid du dragon.** (réduite pour la partie 2 : pas d’anneaux en deltaplane entre les îles, le deltaplane sert à la descente finale ; le vol de la partie 1 est complet, au joystick, avec pilote automatique vers l’étoile suivante si l’enfant ne dirige pas. Le nid est sur la pente à l’est du sommet (x 15, z −65,3), accessible à pied sans le sort de la pierre ; partie 1 = réveil (1 mot, « Couic ! ») + 3 mots d’affilée + vol de 45 s + 3 étoiles filantes tombées autour du nid (3 mots) ; partie 2 = 1 mot pour monter, 3 ponts arc-en-ciel, 2 moutons-nuages (gag « POUF ! »), coffre de nuage = tenue « Dompteur de dragon », puis looping, saut, deltaplane et « pouf » à côté du nid (`dragon.js`))
  - Session 1 : au sommet de la montagne, le **nid de Zéphyr**, un dragon des nuages (dessin à nous : bleu-vert,
    petites ailes rondes, très gentil ; pas une copie d'un dragon connu). Défi : 3 mots d'affilée
    (personne ne bouge pendant les mots ; pas de mini-phrases : règles du parent du 29 nov.). Récompense : **45 secondes de vol** sur le dos de Zéphyr, l'enfant
    dirige avec le joystick, et attrape des **étoiles filantes** en vol.
  - Session 2 : Zéphyr monte plus haut, jusqu'aux **îles dans les nuages** (un monde chargé à part, `worlds.js`) :
    des îles flottantes, de l'herbe très verte, des moutons-nuages. On y saute du dos de Zéphyr et on vole d'île
    en île **en deltaplane** à travers des anneaux ; sur chaque île, un mot fait apparaître un **pont
    arc-en-ciel** vers la suivante (3 ponts), et la dernière île garde un coffre de nuage. Retour : Zéphyr
    redescend, looping, l'enfant saute, le deltaplane s'ouvre, atterrissage en douceur avec un « pouf ». Le vol
    reste une **méga récompense, une fois par session** (les petites phrases restent rares : une sur 10 au plus, jamais à 5 ans).
  - iPad : vol à hauteur moyenne, brume au loin et distance d'affichage réduite pendant le vol ; le test
    « Fluidité iPad » mesure aussi une image en plein vol.
  - Plus fun : le rugissement de Zéphyr est un tout petit « couic » ; ses ailes soufflent les feuilles des arbres ;
    le chien court vers le point d'atterrissage en aboyant.
  - Cocotte : dans le nid, assise sur un « œuf »… qui est une pierre ronde.
  - Réduite : vol sur un parcours fixe (sans joystick), saut avec atterrissage automatique ; les îles dans les
    nuages en session 2 avec 2 ponts arc-en-ciel et sans anneaux.
  - S'appuie sur : J11 (mots d'affilée du défi), montagne, J5 (planer), le deltaplane (v1.26.2), système de mondes.
  - Texte lu : « Au sommet de la montagne vit Zéphyr, le dragon des nuages ! Écris trois mots d'affilée et il t'emmènera voler au-dessus de l'île… et même jusqu'aux îles dans les nuages ! Accroche-toi : à la fin, il faut sauter ! »
  - Devinette : « Je vole sans ailes et je pleure sans yeux. Qui suis-je ? » — « Un nuage ! »

- [x] **J15 · ven. 4 déc. · v1.33.0 — Laine et couleurs.** (complète : l’établi du berger est à côté des moutons de la ferme (x 29,6, z 47,6) ; les ciseaux sont fabriqués par le berger à l’établi (un mot) plutôt que par une recette de la fabrication ; partie 1 = ciseaux + les 6 moutons de la ferme (ceux des bonnets de J12), flocons de laine, mouton tout maigre qui grelotte, laine qui repousse en 10 min de jeu, pull du chien (7 mots) ; partie 2 = toute la laine a repoussé, les fleurs magiques (x 40,6, z 51,2), 6 couleurs, la couleur écrite dans une phrase commencée en gris avec l’accord (« La brebis est… verte. », première lettre à 5 ans), 5 couleurs = troupeau arc-en-ciel et Arc-en-ciel le mouton magique (un mot, tenue « Berger arc-en-ciel », pull arc-en-ciel), puis 2 moutons de couleur tondus (8 mots). Pour J17 : `game.wool.bag` compte la laine de chaque couleur (blanc, rose, marron, rouge, orange, jaune, vert, bleu, violet))
  - Session 1 : recette des ciseaux ; **tondre les moutons** (laine de leur couleur) ; la laine repousse en 10 min.
  - Session 2 : **teindre** : donner une fleur à un mouton lui donne sa couleur, en épelant la couleur (ROUGE,
    BLEU, JAUNE…), avec les phrases du fil « couleurs » du programme quand il tourne (« Le mouton est blanc. »,
    « La brebis est blanche. ») ; mission « troupeau arc-en-ciel » de 5 couleurs ; tondre à nouveau pour avoir de la laine
    colorée.
  - Plus fun : un mouton tondu est tout maigre et grelotte drôlement en attendant sa laine ; secret : un mouton
    nommé « Arc-en-ciel » change de couleur sans arrêt.
  - Cocotte : au milieu des moutons, toute rose.
  - Réduite : tonte + teinture en 3 couleurs.
  - S'appuie sur : moutons, fleurs, fabrication.
  - Texte lu : « Tes moutons ont une belle laine ! Tonds-les avec des ciseaux, puis donne-leur une fleur pour les colorer. Tu vas pouvoir construire en couleurs ! »
  - Devinette : « Que compte un mouton pour s'endormir ? » — « Des enfants ! »

### Semaine 3 — Mes amis, ma maison, mon village

- [x] **J16 · sam. 5 déc. · v1.34.0 — Le grand huit du volcan et les Flammèches 🌋🔥.** (release ajoutée à la
  demande du parent le 4 déc. : « un univers avec des créatures qui volent et envoient des boules de feu ; un
  nouveau roller coaster avec une façon de gagner des étoiles ? ») (complète : `volcano.js` ; le wagon de lave est devant le portail, à sa droite (x 40,4, z −19,6) ; partie 1 = le wagon (1 mot) + 7 Flammèches (7 mots), le record = les jets dorés d’un tour, plafond de 10 étoiles par tour, le premier tour donne la tenue « Pompier du volcan » (casque rouge) ; la première Flammèche du premier tour lance sa boule tout de suite (le gag montre que ce n’est pas grave) ; partie 2 = le wagon + 5 Flammèches + la reine (3 jets) = 9 mots, la photo est prise au sommet de l’éruption ; le Monde de feu de J25–J27 pourra reprendre ce cratère)
  - Le monde : le **Monde de feu** arrive en avance, comme un monde chargé (`worlds.js`), parcouru en **grand huit**
    (reprendre le moteur du méga grand huit, `candy.js` v1.29.3 : vitesse par l'énergie, plans de caméra fixes,
    ralenti, photo souvenir) : montée à l'intérieur du cratère, rivières et cascades de lave, une **éruption qui
    projette le wagon**, champignons géants. Entrée sur l'île : un **wagon de lave** devant le portail, ouvert à
    tous (même si le portail n'est pas encore allumé).
  - Session 1 : les **Flammèches** (dessin à nous : petites flammes volantes, gros yeux, air grognon ; nom à nous,
    jamais celui d'un autre jeu) tournent autour du circuit et lancent des **boules de feu** lentes, qui se voient
    venir. À chaque attaque, une à la fois : **ralenti**, un **viseur** (comme l'arc de J13 : joystick ou doigt, à
    tout âge, aide à la visée) et le **canon à eau** ; **un mot par jet d'eau** (le monde est figé pendant le mot) ;
    mot juste : « Pschhh ! », la Flammèche devient un petit nuage de fumée qui boude et éternue. Juste du premier
    coup : **jet doré**. Jamais « pas de jet ». 6 à 8 Flammèches par tour (au moins 7 mots par session).
  - **Étoiles** : une par Flammèche éteinte, deux avec le jet doré ; en fin de tour, « 7 Flammèches éteintes ! » et
    le **record à battre** (comme le panneau des records de J9) ; un plafond d'étoiles par tour (pas trop de
    récompenses).
  - Session 2 : la **reine des Flammèches** en haut du volcan (trois jets d'eau), puis la descente finale dans un
    tunnel de lave ; la **photo souvenir** du tour, comme au méga grand huit.
  - Doux : une boule de feu qui touche ne fait rien perdre : le héros ressort la figure noire de suie et les
    cheveux qui fument (un gag), le chien éternue de la cendre. Tout ce qui peut toucher le héros se met à jour
    dans le bloc `if (!frozen)`.
  - iPad : Flammèches et boules de feu en maillages fusionnés à couleurs de sommets, réutilisés ; particules
    comptées ; budget des mondes.
  - Plus fun : l'éruption qui projette le wagon (le wow de « Montre-moi ! » dès le premier tour), le petit nuage
    qui boude, la figure pleine de suie, le record à battre.
  - Cocotte : sur le wagon de lave devant le portail, avec un casque de pompier.
  - Réduite : un circuit plus court, 4 Flammèches, viseur au doigt seulement ; la reine en session 2, sans photo.
  - S'appuie sur : le méga grand huit (`candy.js`), l'arc et sa visée (`archery.js`), le système de mondes, les
    records (J9).
  - Texte lu : « Un wagon de lave t'attend devant le portail : direction le Monde de feu ! Attention, les Flammèches lancent des boules de feu… Vise avec ton canon à eau : chaque mot bien écrit, pschhh, une Flammèche éteinte et une étoile ! »
  - Devinette : « Plus je mange, plus je grandis, mais si je bois, je m'éteins. Qui suis-je ? » — « Le feu ! »

- [x] **J17 · dim. 6 déc. · v1.35.0 — Mode construction.** (complète ; le terrain est à côté du champ de blé, devant la tour du mage : sous la chaumière, il y avait le premier nuage des pouvoirs)
  - Session 1 : terrain près de la chaumière ; poser, empiler, retirer des blocs (bois, pierre, verre, laine colorée
    de J15) ; chaque bloc coûte un matériau (un petit stock offert pour démarrer) ; sauvegardé. Défi d'Alaric :
    « Construis une tour de 5 blocs ».
  - Session 2 : **défi du plan** : reproduire un petit modèle montré en transparence (maison, pont), puis épeler
    son nom (MAISON) pour le valider ; **bouton photo** pour montrer sa construction aux parents (gardée dans le
    journal).
  - Plus fun : **bloc TNT à confettis** qui fait exploser (en confettis !) ce qu'on a construit ; Fer et le chien
    viennent visiter et commentent (« Quelle belle tour ! »).
  - Cocotte : dans un bloc de laine sur le terrain de construction.
  - **Point de contrôle joueurs.** Réduite : un niveau, 3 sortes de blocs, un modèle par session.
  - S'appuie sur : J15, fabrication, chaumière.
  - Texte lu : « À toi de construire ! Pose des blocs de bois, de pierre, de verre ou de laine sur ton terrain. Tour, château ou cabane : tout est possible… même le bloc qui explose en confettis ! »
  - Devinette : « Qu'est-ce qui a une tête et un pied, mais pas de corps ? » — « Un lit ! »

- [x] **J18 · dim. 6 déc. · v1.36.0 — Chats et loups apprivoisables.** (complète ; faite le soir même de J17, à la demande du parent ; le panier des chats est à l'est de la chaumière, la tanière des loups dans une clairière de la forêt, près des loups sauvages ; avec les questions en vraie forme de question)
  - Session 1 : des chats au village ; on les apprivoise avec un poisson + un mot ; on donne un **nom** à son chat
    en l'épelant (3 noms au choix) ; il ronronne quand on le caresse.
  - Session 2 : des loups dans la forêt ; on les apprivoise avec un os + un mot ; on choisit qui accompagne (le
    chien + un autre) ; la nuit, le loup chasse les zombies avec le chien ; le lendemain matin, le chat a déposé un
    « cadeau » devant la porte. **Retour du parent (24 nov.) : la super force** — nouveau pouvoir de la pierre (J5),
    un mot difficile = 20 s de super force : un coup de poing envoie le zombie valser en tournant (« Pof ! », il
    disparaît dans un nuage de fumée, jamais de sang), le loup et le chien aident ; objectif de la nuit : 5 zombies.
  - Plus fun : le chat s'assoit parfois sur la tête du héros ; son cadeau est un poisson… ou une vieille botte ;
    la nuit, le loup et le chien hurlent à la lune.
  - Cocotte : dans le panier du chat, qui la regarde d'un drôle d'air.
  - Réduite : le chat seulement ; en session 2, le choix du compagnon, le cadeau du chat et la super force contre les
    zombies.
  - S'appuie sur : chien (`PetManager`), zombies, poissons.
  - Texte lu : « Les chats et les loups peuvent devenir tes amis ! Épelle un mot pour les apprivoiser, donne-leur un nom, puis choisis qui part à l'aventure avec toi. »
  - Devinette : « Quel est le comble pour un chat ? » — « D'avoir un chat dans la gorge ! »

- [x] **J19 · lun. 7 déc. · v1.37.0 — Le potager.** (complète ; les six carrés sont devant la chaumière, à droite, sur la pente (x 3,8–7,2, z 20,6–22,3), l’établi à l’ouest (x 2, z 22,6) ; EAU une fois sur deux (un autre mot sinon) ; le premier waouh : trois paquets de graines qui sautent de l’établi ; le lapin revient une fois en partie 2 ; la troisième récolte est géante (puis une sur dix), gardée sur un socle à côté du potager ; la dernière graine des fourmis est en haut de la citrouille, l’escargot y monte ; les gouttes de rosée sont des ballons d’eau qui tremblent (pas de reflet) ; tenue « Jardinier » au chapeau de paille ; pour J20 : `game.garden.bag` compte les légumes (carrot, potato, pumpkin))
  - Session 1 : des carrés de potager devant la chaumière ; graines de carotte, pomme de terre et citrouille ;
    planter, puis arroser en épelant EAU ; les légumes poussent pendant le jeu (environ 10 min).
  - Session 2 : la **récolte** ; une graine sur dix donne un **légume géant** ; donner une carotte au cheval. Puis
    une **potion de rapetissement** (un mot) : le héros devient minuscule et entre dans **le jardin géant** (un
    monde chargé à part, `worlds.js`) : les brins d'herbe sont des arbres, les gouttes de rosée des bulles où l'on
    se voit, une fourmi porte une miette ; on monte sur **un escargot** (monture lente et rigolote) ; 3 graines
    perdues à rendre aux fourmis (un mot chacune) ; la potion inverse pour grandir (un mot).
  - Plus fun : un **lapin gourmand** vient grignoter : on le chasse en épelant OUSTE ; arroser fait un petit
    arc-en-ciel ; dans le jardin géant, le chien est énorme à côté du héros minuscule et lui lèche la tête
    (le moment waouh) ; la citrouille est une montagne.
  - Cocotte : entre les citrouilles.
  - Réduite : carottes seulement (géantes possibles) ; en session 2, le jardin géant avec 3 graines et sans
    escargot ; lapin en option.
  - S'appuie sur : chaumière, chevaux, J12, système de mondes (marche comme sur la Lune).
  - Texte lu : « Ton potager t'attend devant la maison ! Plante des graines, arrose-les, et reviens les récolter. Et avec la potion de rapetissement, tu pourras te promener dans ton jardin… tout petit ! »
  - Devinette : « Pourquoi les carottes sont-elles bonnes pour les yeux ? » — « As-tu déjà vu un lapin avec des lunettes ? »

- [x] **J20 · lun. 7 déc. · v1.38.0 — La cuisine.** (complète ; faite le même jour que J19, à la demande du parent ; la marmite est dans la chaumière, contre le mur de la cheminée ; les ingrédients sont des images dans le livre, jamais des mots)
  - Session 1 : une marmite dans la chaumière ; on cuisine en **épelant les ingrédients dans l'ordre** ; soupe
    (+1 cœur temporaire) ; un livre de recettes à remplir.
  - Session 2 : gâteau (donne un pouvoir de J5), **carotte dorée** (cheval plus rapide, à essayer sur la course
    de J9), et le **gâteau d'anniversaire du chien** avec une bougie à souffler.
  - Plus fun : la marmite fait « blop blop » ; un ingrédient oublié donne un plat raté rigolo (soupe verte qui fait
    roter « Burp ! », sans effet négatif).
  - Cocotte : dans la marmite (sans danger : elle prend un bain !).
  - Réduite : soupe en session 1, carotte dorée et gâteau du chien en session 2.
  - S'appuie sur : J19, J5, J9.
  - Texte lu : « À la cuisine ! Avec tes légumes, prépare une soupe qui donne des forces ou un gâteau magique plein de pouvoirs. Épelle bien chaque ingrédient… sinon, burp ! »
  - Devinette : « Qu'est-ce qui est jaune et qui attend ? » — « Jonathan ! »

- [x] **J21 · mar. 8 déc. · v1.39.0 — Tableau des quêtes.** (complète ; le tableau est devant la taverne, à droite de la porte (x −8,8, z 13,1), tourné vers la caméra ; une demande à la fois : un mot pour le colis (l'objet épelé, près du potager, de la ferme, du panier des chats, du poissonnier, de la marmite ou de la fontaine), un mot pour le donner ; les villageois sont Gaspard, Lili, Bastien, Rosa et Alaric ; le marchand ambulant et ses lamas Pompon et Frisette arrivent après la première demande, à gauche de la porte (l'arbre qui était là est déplacé en x −14, z 25) ; trois trésors par jour à 5 étoiles + un mot (pomme de géant, plume magique, bonbon cœur doré) ; la demande mystère vient de Fer (« BIP. UNE FLEUR. »), récompense : tenue « Héros du village » ; trois nouvelles demandes par jour dès le lendemain de la partie 2, statue sur la place (x −3,1, z 4,7) à 10 de réputation ; pour J24/J28 : `game.qboard.rep` compte les demandes réussies)
  - Session 1 : à la taverne, un tableau avec 3 demandes de villageois, chacune avec une petite histoire drôle
    (« Le boulanger a perdu sa moustache ! ») : légumes, laine, poissons, plats.
  - Session 2 : 3 nouvelles demandes + une **demande mystère** dont on ne découvre la récompense qu'à la fin ;
    chaque demande réussie fait monter la **réputation du village** (une statue du héros sur la place après
    10 demandes, sur plusieurs jours).
  - Aussi : le **marchand ambulant** et ses deux lamas passent devant la taverne (3 objets rares contre des étoiles
    + un mot) ; les lamas crachent (« Ptou ! ») quand on les touche.
  - Plus fun : le villageois content fait une danse de la joie.
  - Cocotte : sur le tableau, en affiche « Avis de recherche : Cocotte ».
  - Réduite : 3 demandes par session, sans statue.
  - S'appuie sur : J15, J18, J19, J20.
  - Texte lu : « Les villageois ont besoin de toi ! Regarde le tableau de la taverne : chaque demande réussie rapporte des étoiles et des surprises. »
  - Devinette : « Qu'est-ce qui est à toi, mais que les autres utilisent plus que toi ? » — « Ton prénom ! »

- [x] **J22 · mer. 9 déc. · v1.40.0 — Lettres et facteur.** (complète ; la boîte aux lettres est devant la chaumière, au bord du chemin (x 1,9, z 19), le traîneau se pose dans le pré devant la maison (x −1,3, z 23) ; le boulanger n'existant pas, la deuxième lettre va à Gaspard le tavernier ; la lettre gelée vient du golem de neige de l'arène et fond à Flammèche ; le pigeon apporte aussi le bonnet de lutin du chien ; le pôle Nord est `northpole.js` (4 cheminées : vélo, ballon, poupée, train ; photo devant la lune) ; tenue « Facteur » ; pour J32 : `game.mail.santaGot` dit que le Père Noël a la lettre)
  - Session 1 : un sac de facteur ; écrire une courte lettre (phrase dictée, niveau adapté à l'âge) et la porter à
    Fer, au boulanger ou au golem de neige.
  - Session 2 : un **pigeon voyageur** apporte les réponses (chacun répond avec sa personnalité) ; on écrit une
    **lettre au Père Noël** et on la lui porte **en traîneau au pôle Nord** (un monde chargé à part, `worlds.js`,
    comme le wagonnet : le traîneau tiré par des rennes avance tout seul au-dessus des villages enneigés) ; à
    chaque cheminée, épeler le cadeau à livrer (vélo, ballon, poupée… avec l'image : 4 cheminées) ; le Père Noël
    garde la lettre (sa réponse arrive à la fête, J32).
  - Plus fun : Fer écrit comme un robot (« BIP. MERCI. FLEUR. BIP. ») ; le golem de neige envoie une lettre gelée
    qu'il faut réchauffer près de Flammèche ; un renne éternue des flocons ; le chien porte un bonnet de lutin.
  - Cocotte : dans la boîte aux lettres.
  - Réduite : une lettre par session, réponse au retour ; le traîneau avec 3 cheminées sur un trajet court.
  - S'appuie sur : J1, J3, J7, J8 (trajet du wagonnet), système de mondes.
  - Texte lu : « Tu deviens le facteur du village ! Écris une petite lettre, porte-la à son destinataire… et la lettre au Père Noël, tu la porteras en traîneau, jusqu'au pôle Nord ! »
  - Devinette : « Qu'est-ce qui commence par E, finit par E, et ne contient qu'une seule lettre ? » — « Une enveloppe ! »

- [x] **J23 · jeu. 10 déc. · v1.41.0 — Le sapin du village.** (complète ; le sapin est sur la place, au nord-est de la fontaine, devant la boutique (x 4,9, z −2,9), ses branches attachées jusqu'au waouh ; 5 mots de boules (3 boules par mot, cinq couleurs) + les boules dorées du calendrier + 2 guirlandes ; la neige tombe sur la tête au 3e mot ; la dernière boule rebondit sur la tête du chien (ou de Fer) ; en partie 2, l'échelle de 5 barreaux, ÉTOILE, la glissade dans la neige, LUMIÈRE et le « Ooooh ! », puis 3 cadeaux (pull de Noël, pluie d'étoiles, diable à ressort) ; pour J24/J32 : `game.xtree.lit` dit que le sapin est allumé)
  - Session 1 : un immense sapin arrive sur la place ; on y accroche les boules et guirlandes gagnées en épelant
    et dans le calendrier ; secouer le sapin fait tomber la neige.
  - Session 2 : poser l'**étoile** au sommet en montant une échelle de mots (un mot par barreau) ; allumer le sapin
    en épelant LUMIÈRE.
  - Plus fun : quand le sapin s'allume, tout le village fait « Ooooh ! » ; la neige du sapin tombe sur la tête du
    héros (et parfois une surprise) ; des boules à la tête du chien, de Fer ou de Cocotte.
  - Cocotte : tout en haut du sapin, à la place de l'étoile (jusqu'à ce qu'on la trouve).
  - Réduite : boules seulement ; étoile + allumage en session 2.
  - S'appuie sur : J12 (calendrier), place du village.
  - Texte lu : « Un immense sapin est arrivé sur la place ! Gagne des boules et des guirlandes en épelant, décore-le, puis allume-le pour la grande fête de Noël. »
  - Devinette : « Qu'est-ce qui est vert l'été, vert l'hiver, et brille à Noël ? » — « Le sapin ! »

### Semaine 4 — Le Monde de feu et le grand final

- [x] **J24 · ven. 11 déc. · v1.42.0 — Grand rallye et journée des farces.** (complète ; la boîte à farces d’Alaric sur la place (x 0,2, z 5,2) : Alaric en zombie sur un ressort, puis 9 Cocottes en carton (une farce chacune : pouet, ressort, coussin péteur, coin-coin, atchoum) + la vraie près du panier des chats ; 24 h de farces (lunettes des moutons, Fer danse, nez de clown des zombies) ; en partie 2, l’arche, 8 balises (sapin, boîte aux lettres, potager, chats, pierre des pouvoirs, tableau des quêtes, bonbons, fusée), la balise des chats qui saute, un mot à l’arrivée, le diplôme et la médaille d’or ; `game.farce.diploma` pour J30/J32)
  - Session 1 : **journée des farces** (24 h) : les moutons portent des lunettes, Fer danse, les zombies ont un nez
    de clown la nuit ; trouver 10 fausses Cocottes en carton (une seule est la vraie).
  - Session 2 : **grand rallye de l'Empire** : 8 balises dans les nouveautés des semaines 1 à 3 (wagonnet, album,
    potager, sapin…), un mot à chaque balise, un diplôme à la fin.
  - En coulisses : corrections des retours, réglage des récompenses et des prix, performance iPad.
  - Plus fun : les farces elles-mêmes ; Alaric fait semblant d'être un zombie, puis rit.
  - Cocotte : la vraie, parmi les 10 en carton.
  - **Point de contrôle joueurs.** Réduite : farces + rallye à 5 balises.
  - S'appuie sur : J1 à J23.
  - Texte lu : « Aujourd'hui, c'est la journée des farces ! Regarde bien les moutons et Fer… Et lance-toi dans le grand rallye de l'Empire pour gagner ton diplôme ! »
  - Devinette : « Qu'est-ce qui devient de plus en plus mouillé quand il sèche ? » — « Une serviette ! »

- [x] **J25 · sam. 12 déc. · v1.43.0 — Le Monde de feu (le monde de lave).** (complète ; le portail allumé ouvre maintenant le Monde de feu (`lavaworld.js`, un monde porté comme le traîneau du pôle Nord : le radeau de basalte, puis le chemin à pied) au lieu du parcours de lave, toujours là à pied à côté du portail ; partie 1 = 3 geysers + 5 pierres lumineuses (8 mots), les cubes de magma qui rebondissent, le cube sur la tête du héros puis du chien, les bottes anti-feu du chien ; partie 2 = 2 geysers, le quai, puis à pied : 3 rivières de lave changées en obsidienne avec le seau, la porte, le coffre (un cube de magma en sort, puis la lanterne), le portail du retour (8 mots) ; la lampe de pierre lumineuse est dans la chaumière, près de la porte à droite ; Cocotte prend le soleil en lunettes sur un rocher au bord de la rivière (ligne `world: 'lava'` de `cocotte.js` : une Cocotte dans un monde chargé) ; pour J26–J27 : `game.lavaw` (`gate`, `chest`, `lamp`) et `LavaWorld` (`part: 2` = la forteresse et sa cour))
  - (Le Monde de feu existe depuis J16, avec le grand huit du volcan et les Flammèches : J25 réutilise ce monde
    et y ajoute l'arrivée à pied par le portail, le radeau, les geysers et les pierres lumineuses.)
  - Session 1 : le portail mène au **monde de lave**, un **monde séparé, chargé avec le système de mondes**
    (`worlds.js`, comme la mine et la Lune ; le 6e monde demandé par le parent) : sol rouge, rivières et
    cascades de lave, volcans qui crachent des étincelles, pierre lumineuse, champignons géants ; un **radeau de
    basalte** descend la grande rivière de lave tout seul (comme le wagonnet) et s'arrête devant des **geysers de
    lave** qu'on calme en épelant un mot ; puis ramasser 5 pierres lumineuses (un mot chacune).
  - Session 2 : la **forteresse** et son coffre ; traverser des rivières de lave en les transformant en obsidienne ;
    portail de retour ; la pierre lumineuse devient une lampe dans la chaumière.
  - Plus fun : le passage du portail fait un tourbillon violet (« Wouuuch ! ») ; de petits **cubes de magma**
    rebondissent partout comme des balles (« Boing ! ») ; le chien porte des petites bottes anti-feu.
  - Cocotte : dans le Monde de feu, avec des lunettes de soleil.
  - Réduite : une île rouge + le radeau (3 geysers) + coffre en session 1, forteresse simple en session 2.
  - S'appuie sur : portail, seau de lave, obsidienne, système de mondes, J8 (trajet du wagonnet).
  - Texte lu : « Le portail s'ouvre sur un monde de flammes : le Monde de feu ! Rivières de lave et pierres qui brillent… Explore-le, mais garde ton seau près de toi ! »
  - Devinette : « Qu'est-ce qui est rouge, très chaud, et fait glouglou ? » — « Une rivière de lave qui a soif ! »

- [x] **J26 · dim. 13 déc. · v1.44.0 — Les habitants du Monde de feu.** (complète ; Lingot le Groin d’or attend à côté du portail (`groins.js`, `LINGOT`) : le waouh (yeux qui sortent, fontaine d’or), puis il saute dans le portail ; le Monde de feu gagne deux parties (`LavaWorld` `part: 3` = le marché, 7 stands le long de la rivière, un mot = une pièce d’or, 7 objets farfelus, la chaussure dorée dans la chaumière, la pièce croquée en gag ; `part: 4` = le stand de l’eau fraîche (le seau), puis à pied 6 Flammèches dans la cour, Lingot montre la porte du repaire du dragon dans le mur ouest (x −13,2, z −141 du monde), le portail du retour) ; `lavaPlan()` choisit la partie ; Cocotte sur la pile d’or du 4e stand ; pour J27 : `game.groins.lair`, `LAIR` et la porte du repaire)
  - Session 1 : les **Groins d’or** marchands : on leur donne de l'or et ils l'échangent contre des objets rares ; un mot
    pour chaque échange.
  - Session 2 : recette du seau d'eau ; mission « éteins les 6 Flammèches de la forteresse » (à pied, avec le seau d'eau ; on les connaît depuis J16) ; un Groin d’or
    devenu ami montre le chemin du repaire du dragon (annonce de J27).
  - Plus fun : un Groin d’or qui reçoit de l'or le regarde, ébahi, puis danse ; ses échanges sont parfois farfelus
    (une chaussure dorée, une plume) ; les monstres de feu éternuent des étincelles et, une fois éteints,
    deviennent de petits nuages de fumée qui boudent.
  - Cocotte : chez un Groin d’or, sur une pile d'or.
  - Réduite : Groins d’or en session 1, 3 monstres de feu en session 2.
  - S'appuie sur : J25, or, fabrication.
  - Texte lu : « Dans le Monde de feu vivent les Groins d’or : ils adorent l'or ! Échange avec eux, et éteins les petits monstres de feu avec ton seau d'eau. »
  - Devinette : « Où les cochons rangent-ils leurs pièces ? » — « Dans une tirelire… cochon ! »

- [x] **J27 · lun. 14 déc. · v1.45.0 — Le Dragon de lave.** (complète, publiée le mar. 15 déc. ; Lingot revient à côté du portail une fois le marché fini : le waouh « ATCHOUM ! » sort du portail, Lingot noir de suie ; `LavaWorld` `part: 5` = 3 écailles de courage sur la rivière (rocher, champignon géant, cube de magma), puis à pied par la porte du repaire (ouverte dans le mur ouest) jusqu’au cratère (`LAIRC`) : 3 pas de loup (le « Crac ! » de l’os, le dragon ouvre un œil), un mot pour le réveiller (ATCHOUM, nuage de suie sur la tête), il s’envole, le portail (8 mots) ; `part: 6` = le seau, le dragon vole au-dessus du radeau et se pose sur son île du lac de lave, phases 2 (2 mots, le seau) et 3 (3 mots, les pouvoirs, `levelAt(1)`), victoire, la dent (PLOP !), l’œuf, le portail (8 mots) ; `lavadragon.js` (`LavaDragon`, `LDX`) ; l’œuf est dans le lit de la chaumière (`game.ldragon.egg`, `egg3D`) : **pour J32, le faire éclore** ; Cocotte derrière le dragon endormi)
  - Session 1 : préparer le combat : trouver 3 **écailles de courage** dans le Monde de feu (un mot chacune) ;
    approcher du dragon endormi sur la pointe des pieds ; phase 1 : il se réveille et s'enfuit plus loin.
  - Session 2 : son repaire profond ; phases 2 et 3, 5 mots plus difficiles, pouvoirs + seau d'eau ; victoire.
  - Plus fun : chaque phase finit par un énorme « ATCHOUM » de fumée ; après la victoire, le dragon avoue qu'il
    avait juste mal aux dents ; il laisse un **œuf de dragon** qui bouge dans la chaumière… et éclora à la fête
    (J32).
  - Cocotte : derrière le dragon endormi.
  - Réduite : boss à 5 mots ; écailles en session 1, combat en session 2.
  - S'appuie sur : J5, J25, J26, boss.
  - Texte lu : « Au fond du Monde de feu dort le Dragon de lave, le plus grand boss de l'Empire ! Il faudra du courage, cinq mots et tous tes pouvoirs pour le vaincre. Chut… il dort ! »
  - Devinette : « Comment appelle-t-on un dragon enrhumé ? » — « Un cracheur de mouchoirs ! »

- [x] **J28 · mar. 15 déc. · v1.46.0 — Le tournoi des mots d'Alaric.** (complète, publiée le mer. 16 déc. ; l’arène à l’ouest de la taverne (`tourney.js`, `ARENA` x −41, z 27, une clairière : `clearFootprint` enlève les arbres, fleurs et bouts de sentier qui étaient là) : le gong (waouh : GONNNG ! les gradins se remplissent : Fer, le golem de neige, vache, cochon, trois moutons, chèvre, le chien au premier rang), Alaric présentateur ; le héros reste sur l’estrade (un « rider » : personne ne bouge pendant un mot) ; 6 manches de 3 mots, 10 points du premier coup, 5 après un essai, un mot doré (points doublés) en manches 2 et 5 ; partie 1 = manches 1 à 3, Fer à la renverse, la coupe de bronze descend du ciel ; partie 2 = manches 4 à 6 avec les mots ratés depuis 31 jours (`tourMissed`), le mouton qui dort réveillé par le gong, coupes d’argent et d’or ; les coupes sur une petite table de la chaumière (`CUP_L`) ; ensuite une manche du jour (record) ; Cocotte au premier rang avec un petit drapeau (`flag`) ; pour J30/J32 : `game.tourney` (`cups`, `best`, `pts1`, `pts2`))
  - Session 1 : manches 1 à 3 (coupe de bronze), de plus en plus difficiles ; un **mot doré** bonus qui double
    les points.
  - Session 2 : manches 4 à 6 (argent, puis or) avec les mots ratés ce mois-ci (révision espacée) ; la coupe
    trône dans la chaumière ; on peut retenter chaque jour.
  - Plus fun : les gradins se remplissent de tes amis (chien, golems, moutons, Cocotte) qui applaudissent à chaque
    mot ; Alaric commente comme un présentateur.
  - Cocotte : dans les gradins, avec un petit drapeau.
  - Réduite : 3 manches par session, une coupe.
  - S'appuie sur : révision espacée, J9.
  - Texte lu : « Grand tournoi des mots ! Tous tes amis sont dans les gradins. Chaque manche est un peu plus difficile : arriveras-tu jusqu'à la coupe d'or ? »
  - Devinette : « Quel est le mot le plus long ? » — « Élastique : il s'étire tant qu'on veut ! »

- [x] **J29 · mer. 16 déc. · v1.47.0 — Duel à deux (ou contre le chien).** (complète, publiée le jeu. 17 déc. ; l’écran du duel est dans l’arène du tournoi, à gauche de l’estrade (`duel.js`, `BOARD`), penché vers la caméra : le waouh TCHAC ! DUEL ! ; une fenêtre à gros boutons (`#duel-modal`) : à deux (un animal chacun, l’âge du joueur 2 : `levelForAge`, ses mots hors statistiques avec `spellContext.guest`) ou contre le chien (il aboie les lettres, l’écran les affiche ; jamais loin devant l’enfant ; le gag « OS ») ; 7 manches, la manche 4 est la manche folle (`is-crazy` : les touches dansent) ; couronne (tenue « Champion du duel ») et chapeau du courage (tenue « Chapeau du courage ») ; le chien garde son prix sur la tête (`game.duel.dogHat`) ; partie 2 = le mode équipe la nuit (`scene3D.duelNight`, les zombies normaux en `hold`) : 10 zombies seul avec le chien (7 mots + 3 chaussettes volées), 14 à deux ; la revanche en un bouton ; Cocotte en haut de l’écran ; pour J30/J33 : `game.duel` (`duels`, `wins`, `teams`, `socks`, `prizes`))
  - Session 1 : **duel sur le même iPad** : chacun son animal-avatar, tour à tour, chacun avec les mots de son âge.
    Seul ? **Duel contre le chien**, qui « épelle » en aboyant (niveau réglé pour que l'enfant gagne souvent).
  - Session 2 : **mode équipe** : à deux (ou avec le chien), ensemble contre une vague de zombies de nuit, chacun
    ses mots ; revanche en un bouton.
  - Plus fun : une « manche folle » où les lettres bougent toutes seules ; à la fin les deux gagnent quelque chose
    (couronne pour le gagnant, chapeau du courage pour l'autre).
  - Cocotte : sur l'écran du duel, entre les deux joueurs.
  - Réduite : mêmes mots pour les deux joueurs ; duel contre le chien ; équipe en session 2.
  - S'appuie sur : chien, zombies, J28.
  - Texte lu : « Invite un frère, une sœur ou un copain : c'est l'heure du duel ! Tu es seul ? Défie ton chien… il aboie les lettres ! »
  - Devinette : « Combien de lettres y a-t-il dans "l'alphabet" ? » — « Huit : A, L, P, H, A, B, E, T ! »

- [x] **J30 · jeu. 17 déc. · v1.48.0 — Bulletin et médailles.** (complète, publiée le ven. 18 déc. ; le podium des médailles est dans l’arène du tournoi, sur le sable à droite de l’estrade (`medals.js`, `PODIUM`), avec le tableau des médailles derrière ; le waouh : le pigeon voyageur (celui de J22) apporte le bulletin roulé, les gradins se remplissent, Alaric lit le bulletin (`#bulletin-modal`) ; partie 1 = 7 médailles rigolotes, un mot chacune, le héros en haut du podium (un « rider ») ; le gag : le chien mange la médaille en chocolat (le pigeon la picore sans chien) ; partie 2 = 5 médailles avec leur objectif (Éclair, Girafe des mots, Câlin des moutons, Kangourou, Meilleur ami du chien ou Plume magique), le podium donne les mots longs, chaque médaille gagnée se reçoit au podium avec un mot ; les médailles se portent sur la poitrine du héros avec toutes les tenues ; le bulletin de la semaine chaque dimanche (un mot pour la médaille de la semaine) ; carte « Le bulletin » dans l’espace parents (`progress.bulletin`) ; `progress.zombiesBeat` compte les zombies ; Cocotte sur la marche de bronze avec une médaille en chocolat (`choco`) ; pour J32/J33 : `game.medals` (`got1`, `got2`, `weeks`))
  - Session 1 : le **bulletin** arrive par le pigeon voyageur (mots appris, zombies, lieux) ; Alaric le lit avec une
    petite fanfare ; médailles rigolotes (« Ami des moutons », « Roi des mots longs », « Le plus gourmand ») ;
    résumé dans l'espace parents. Ensuite, chaque dimanche.
  - Session 2 : **5 médailles à gagner** avec leur objectif visible (« Ami des moutons : caresse 10 moutons ») ;
    les médailles se portent sur le costume.
  - Plus fun : la fanfare ; les noms des médailles.
  - Cocotte : sur le podium, avec une médaille en chocolat.
  - Réduite : bilan à la demande ; 3 médailles à gagner.
  - S'appuie sur : J4, J22, statistiques.
  - Texte lu : « Bravo ! Voici ton bulletin, avec tes médailles. Il en reste à gagner : à toi de jouer ! Montre-le à tes parents : ils seront fiers de toi ! »
  - Devinette : « Que dit le zéro au huit ? » — « Jolie ceinture ! »

- [x] **J31 · ven. 18 déc. · v1.49.0 — Le temple des énigmes.** (complète, publiée le sam. 19 déc. ; la mare et le temple au bord du marais, au sud du chemin, avant la brume (`temple.js`, `TEMPLE` x 38,5, z 9,5, tourné vers la caméra) : le waouh (le temple sort de la mare, la statue géante rit, yeux verts) ; partie 1 = salle 1 (3 leviers, la grenouille sur la tête) et salle 2 (4 anagrammes, blocs de lettres qui se remettent en ordre) ; partie 2 = salle 3 (mots croisés flottants, `buildCross`), salle 4 (mot magique, sa première lettre brille sur le mur, on la touche : passage secret), le rocher « Ouf ! », le coffre à serrures (au moins 7 mots), la tenue « Couronne du temple » (`templeking`) ; ensuite une anagramme pour le plaisir ; Cocotte en pierre sur la statue, qui cligne de l’œil ; pour J32/J33 : `game.temple` (`crown`, `ana`, `found`))
  - Session 1 : un temple englouti sort du marais ; salles 1 et 2 : leviers et anagrammes posées par une statue
    géante.
  - Session 2 : salles 3 et 4 : mots croisés simples, passage secret derrière une lettre à toucher, le trésor
    (couronne du temple).
  - Plus fun : la statue rit très fort quand on trouve ; dans le dernier couloir, un rocher roule derrière toi et
    s'arrête juste avant (« Ouf ! »).
  - Cocotte : sur une statue, une Cocotte en pierre qui cligne de l'œil.
  - **Point de contrôle joueurs.** Réduite : 3 anagrammes par session.
  - S'appuie sur : marais, J5.
  - Texte lu : « Un temple ancien est sorti du marais ! Ses portes s'ouvrent avec des énigmes de mots. Seras-tu assez malin pour atteindre son trésor ? »
  - Devinette : « Je suis plein de trous, mais je garde l'eau. Qui suis-je ? » — « Une éponge ! »

- [ ] **J32 · sam. 19 déc. · v1.50.0 — La grande fête de Noël.**
  - Session 1 : les préparatifs : le pigeon distribue les invitations, l'**œuf de dragon éclot** (un bébé dragon
    devient compagnon), Cocotte arrive avec son chapeau de plumes, le sapin s'illumine.
  - Session 2 : la fête : **feux d'artifice qui écrivent dans le ciel** les mots appris (chaque fusée = un mot
    épelé) ; **photo de groupe** avec tous les amis, à garder ; la réponse du Père Noël (J22).
  - Plus fun : tout le village danse ; le bébé dragon éternue de petites flammes.
  - Cocotte : elle ne se cache plus, elle est l'invitée d'honneur.
  - Réduite : feux d'artifice + amis sur la place en session 2 ; éclosion en session 1.
  - S'appuie sur : J22, J23, J27, fils rouges.
  - Texte lu : « C'est la grande fête de l'Empire des Mots ! Tous tes amis t'attendent sur la place, et quelqu'un sort de son œuf… Joyeux Noël, champion des mots ! »
  - Devinette : « Que fait le Père Noël quand il fait une roulade ? » — « Ho ho ho… à l'envers : oh oh oh ! »

- [ ] **J33 · dim. 20 déc. · v1.51.0 — Mode Légende.**
  - Session 1 : **cérémonie** : Alaric te sacre « Légende des mots » devant tout le village, avec ton bilan du mois.
  - Session 2 : le **mode Légende**, une deuxième sauvegarde (la partie actuelle continue) : on garde le chien, le
    bébé dragon, la maison et les costumes ; mots plus durs ; nouveaux défis ; **modes farfelus** à choisir (tout
    le monde géant, moutons arc-en-ciel, zombies en pyjama la nuit).
  - Plus fun : les modes farfelus ; Cocotte se cache désormais chaque jour dans une de ses anciennes cachettes, au hasard.
  - Cocotte : nouvelle cachette chaque jour.
  - Réduite : cérémonie + mode Légende qui garde le chien.
  - S'appuie sur : tout.
  - Texte lu : « Tu as terminé l'aventure… mais une légende ne s'arrête jamais ! Le mode Légende t'attend, avec tes amis, ta maison et des mots encore plus forts. »
  - Devinette : « Qu'est-ce qui n'a ni début ni fin ? » — « Un cercle… comme ta légende ! »
