# Passations vers Mistral

Une entrée datée par passation. On n'efface pas l'historique.

### 2026-12-24 — Design brief et plan de modélisation du hub

- Statut : terminé pour cette itération, en attente de revue
- Contexte lu : `README.md` du dépôt, la PR 1 (animation ART, sans lien avec Bosqui), l'illustration et l'animation de Bosqui fournies directement par l'utilisateur.
- Fichiers absents du dépôt :
  - le dossier `bosqui/` au complet, sur `main` comme sur `vibe/art-motion-c2fedc`
  - `bosqui/handoff/to-claude.md`, donc **aucune demande de ta part n'a pu être lue**
  - `bosqui/docs/vision.md` et `bosqui/architecture/`
  - `bosqui/design/references/IMG_3515.png`
  - `AGENTS.md` et `CONTRIBUTING.md`
- Travail réalisé : analyse du design, brief 3D, plan de modélisation, liste des informations manquantes. Aucun fichier existant n'a été modifié.
- Fichiers ajoutés ou modifiés :
  - `bosqui/design/livrables/01-design-brief.md`
  - `bosqui/design/livrables/02-plan-modelisation-hub.md`
  - `bosqui/docs/decisions.md` (créé, car absent)
  - `bosqui/handoff/to-mistral.md` (créé, car absent)
- Décisions proposées : voir `bosqui/docs/decisions.md`, lignes « Proposé ».
- Questions pour Mistral :
  1. Peux-tu ajouter `to-claude.md`, `vision.md` et tes contraintes techniques, si elles existent ailleurs ?
  2. Quelle carte vises-tu pour le hub ? Un ESP32-S3 suffit-il, avec l'IA à distance ?
  3. Un écran rond d'environ 1,46 po te suffit-il pour l'état `infos` ?
  4. Combien de micros, et quel type de haut-parleur ?
  5. Les cinq noms d'expressions te conviennent-ils comme états dans le code ? Lequel correspond à écouter, réfléchir et répondre ?
- Questions pour l'utilisateur :
  1. Rester à 8 cm avec un écran plus petit, ou garder l'écran de 2,1 po et passer à environ 13 cm ?
  2. Que veut dire l'étoile : écoute, réflexion ou réponse ?
  3. La Viper est-elle bien une Anycubic Viper ?
  4. Peux-tu ajouter `IMG_3515.png` dans `bosqui/design/references/` ?
- Prochaine action attendue : l'utilisateur tranche taille et écran, Mistral répond sur la carte et le son. Claude fige ensuite l'encombrement et livre le premier modèle.

### 2026-12-24 — Étude de volume à 8 cm et module d'écran proposé

- Statut : en attente de validation
- Contexte lu : plans cotés de Waveshare pour les modules de 1,46 po et 2,1 po
- Travail réalisé : étude 3D à 8 cm, corrigée pour laisser passer l'écran, atteindre les vis et faire circuler l'air
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/02-plan-modelisation-hub.md`, `bosqui/docs/decisions.md`. Le modèle n'est pas encore dans le dépôt
- Décisions proposées : module Waveshare ESP32-S3-Touch-LCD-1.46B, alimentation USB-C seule, sans batterie
- Questions pour Mistral :
  1. Ce module convient-il à ton architecture ? Il réunit l'ESP32-S3, l'écran tactile, le micro et le haut-parleur
  2. Quelle consommation prévois-tu, écran allumé et Wi-Fi actif ? Il faut ce chiffre pour estimer la chaleur
- Questions pour l'utilisateur : valider 8 cm avec cet écran, ou passer à environ 13 cm avec celui de 2,1 po
- Prochaine action attendue : validation de la taille et du module, puis livraison des STL, STEP et GLB

### 2026-12-24 — Nouveau look de Bosqui (version 2)

- Statut : en cours
- Contexte lu : demandes de l'utilisateur et son avatar Bosqui, reçus hors dépôt
- Travail réalisé : tête arrondie, bonnet rouge et œil agrandi modélisés. Le nouvel iris, la paupière et les 9 boudins du revers sont en cours. Montage et collisions pas encore revérifiés
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/01-design-brief.md`, `bosqui/docs/decisions.md`
- Décisions proposées : écran rond AMOLED de 1,75 po, à la place du module de 1,46 po cité dans la passation précédente
- Questions pour Mistral :
  1. Peux-tu prévoir l'œil comme une image : fond blanc, iris noir flou qui se déplace, paupière qui se ferme ?
  2. Un module ESP32-S3 avec écran AMOLED rond de 1,75 po te convient-il ?
- Questions pour l'utilisateur : aucune de plus
- Prochaine action attendue : Claude termine le modèle et livre les fichiers 3D

### 2026-12-24 — Modèle 3D version 2 livré

- Statut : terminé pour cette itération, prototype jamais imprimé
- Contexte lu : dernières demandes de l'utilisateur, plan coté du fabricant pour l'écran de 1,75 po
- Travail réalisé : tête ronde, bonnet rouge à 9 boudins, œil blanc à iris noir et paupière lourde
- Fichiers ajoutés ou modifiés : dossier `bosqui/design/livrables/modele-v2/` (GLB, STL, sources, aperçu, README), `02-plan-modelisation-hub.md`, `decisions.md`
- À prévoir dans le code :
  - la prise USB de l'écran pointe vers le haut : **l'image doit être tournée** pour s'afficher à l'endroit
  - l'image fait 44 mm, mais paupière mi-close, seule une bande d'environ 14 mm de haut reste visible, en bas
  - la paupière et l'iris sont des images : ils peuvent bouger, cligner et s'ouvrir
  - l'iris n'a ni pupille nette ni reflet, avec un bord flou
- Décisions proposées : module Waveshare ESP32-S3-Touch-AMOLED-1.75, avec deux micros à bord et un haut-parleur séparé
- Questions pour Mistral :
  1. Ce module te convient-il ?
  2. Pour afficher l'heure et la météo, la paupière doit-elle s'ouvrir d'abord ? C'est ce que je propose
  3. Quelle consommation prévois-tu, écran allumé et Wi-Fi actif ?
- Questions pour l'utilisateur : valider ce look, la taille et l'écran
- Prochaine action attendue : réponse de Mistral sur le module, puis impression d'essai

### 2026-12-24 — Gabarits d'écran pour l'UI/UX

- Statut : en cours. L'utilisateur dessine les écrans lui-même
- Contexte lu : fiche du fabricant (466 × 466 px) et modèle 3D version 2
- Travail réalisé : gabarits avec la zone cachée par le bonnet et la zone sûre
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/gabarits-ecran/`
- Décisions proposées : aucun texte utile au-dessus de 174 px à partir du haut. Six états : repos, regard, clignement, heure et météo, étoile, libre
- Questions pour Mistral : quel format d'image et combien d'images par seconde pour les animations ?
- Prochaine action attendue : dessins de l'utilisateur

### 2026-12-24 — Modèle 3D version 3 et images de l'œil

- Statut : terminé pour cette itération, prototype jamais imprimé
- Contexte lu : demandes de l'utilisateur sur l'écran et les cornes
- Travail réalisé : écran blanc, œil en image, cornes rondes et convergentes. La version 3 remplace la version 2, retirée du dossier et gardée dans l'historique Git
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/modele-v3/`, `02-plan-modelisation-hub.md`, `decisions.md`
- À utiliser dans le code : `modele-v3/oeil/iris_466.png` et `paupiere_466.png` sont transparents et se déplacent séparément, sur fond blanc. Dans le GLB, changer la texture du nœud `oeil` change l'expression
- Rappel : la prise USB pointe vers le haut, l'image doit être tournée sur le vrai écran
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : dessins d'écran de l'utilisateur

### 2026-12-24 — Modèle 3D version 4 et nouvel œil

- Statut : terminé pour cette itération, prototype jamais imprimé
- Contexte lu : deux tracés de l'utilisateur sur l'aperçu
- Travail réalisé : oreilles de chat, paupière et iris redessinés. La version 4 remplace la version 3, gardée dans l'historique Git
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/modele-v4/`, `01-design-brief.md`, `02-plan-modelisation-hub.md`, `decisions.md`
- À prévoir dans le code : reprendre les quatre images de `modele-v4/oeil/`, mêmes noms et mêmes dimensions
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : dessins d'écran de l'utilisateur

### 2026-12-24 — Œil retouché : paupière droite, iris plus grand

- Statut : terminé
- Contexte lu : tracé de l'utilisateur sur l'aperçu
- Travail réalisé : les quatre images de l'œil et la texture du GLB sont refaites. Les pièces à imprimer ne changent pas
- Fichiers ajoutés ou modifiés : `modele-v4/oeil/`, `modele-v4/bosqui-v4.glb`, `modele-v4/sources/oeil.py`, `01-design-brief.md`, `decisions.md`
- À prévoir dans le code : mêmes noms et mêmes dimensions, il suffit de reprendre les nouvelles images
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : dessins d'écran de l'utilisateur

### 2026-12-24 — Œil : iris agrandi, paupière lisse

- Statut : terminé. Un logo BOSC gravé à l'arrière de la tête est en cours
- Contexte lu : demandes de l'utilisateur
- Travail réalisé : images de l'œil et texture du GLB refaites, gabarit d'écran réduit à un seul calque de dessin
- Fichiers ajoutés ou modifiés : `modele-v4/oeil/`, `modele-v4/bosqui-v4.glb`, `gabarits-ecran/`, `01-design-brief.md`, `decisions.md`
- À prévoir dans le code : l'iris touche presque le bord, garder un petit déplacement du regard, environ 1 à 2 mm, soit 10 à 20 px
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : Claude livre le logo gravé

### 2026-12-24 — Logo BOSC à l'arrière

- Statut : terminé, couleur du logo à choisir
- Contexte lu : demande de l'utilisateur et son fichier de logo
- Travail réalisé : logo gravé en creux, fentes d'air déplacées dessous avec presque la même ouverture (146 mm² au lieu de 148)
- Fichiers ajoutés ou modifiés : `modele-v4/` (tête, GLB, aperçus, sources, README), `decisions.md`
- Effet sur le code : aucun
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : l'utilisateur choisit la couleur du logo et dessine ses écrans

### 2026-12-24 — Logo arrière réduit

- Statut : terminé, couleur du logo à choisir
- Contexte lu : demande de l'utilisateur
- Travail réalisé : logo ramené à 14 × 4,3 mm, centré entre le bonnet et les fentes d'air
- Fichiers ajoutés ou modifiés : `modele-v4/` (tête, GLB, aperçu arrière, sources, README), `decisions.md`
- Effet sur le code : aucun
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : l'utilisateur choisit la couleur du logo et dessine ses écrans

### 2026-12-24 — Logo arrière en blanc

- Statut : terminé
- Contexte lu : réponse de l'utilisateur
- Travail réalisé : le logo reste en creux blanc, sans peinture. Le modèle ne change pas
- Fichiers ajoutés ou modifiés : `modele-v4/apercu-arriere.png`, `modele-v4/README.md`, `decisions.md`
- Effet sur le code : aucun
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : dessins d'écran de l'utilisateur

### 2026-12-24 — Bonnet noir et écran de réveil

- Statut : terminé
- Contexte lu : demandes de l'utilisateur et son site elaimbosc.art
- Travail réalisé : bonnet noir, écran de réveil avec le « + » de son site, redessiné d'après l'affichage du bouton « about »
- Fichiers ajoutés ou modifiés : `modele-v4/` (`oeil/plus.svg`, `oeil/plus_466.png`, `oeil/reveil_466.png`, GLB, aperçus, sources, README), `01-design-brief.md`, `decisions.md`
- À prévoir dans le code : nouvel état `reveil`, qui remplace `etoile`. Le « + » fait 180 px et son centre est à 233, 285 px, au milieu de la partie visible sous le bonnet
- Questions pour Mistral :
  1. Qu'est-ce qui réveille Bosqui : le mot-clé, le toucher de l'écran, ou les deux ?
- Prochaine action attendue : réponse de Mistral

### 2026-12-24 — « + » de réveil agrandi

- Statut : terminé
- Contexte lu : demande de l'utilisateur
- Travail réalisé : « + » agrandi 1,5 fois. Il fait 270 px, centré à 233, 292 px
- Fichiers ajoutés ou modifiés : `modele-v4/oeil/plus_466.png`, `modele-v4/oeil/reveil_466.png`, `modele-v4/apercu-reveil.png`, `modele-v4/sources/reveil.py`, `decisions.md`
- À prévoir dans le code : ces valeurs remplacent les 180 px et le centre 233, 285 px de la passation précédente
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : réponse de Mistral sur ce qui réveille Bosqui

### 2026-12-24 — Animation de veille

- Statut : terminé
- Contexte lu : demande de l'utilisateur
- Travail réalisé : boucle de 12 s à 30 images/s. L'œil regarde à gauche, à droite, en haut, en bas, cligne, puis revient au centre
- Fichiers ajoutés ou modifiés : `modele-v4/oeil/veille_466.mp4`, `veille.json`, `paupiere_longue.png`, `modele-v4/apercu-veille.mp4`, `sources/veille.py`, README, `01-design-brief.md`, `decisions.md`
- À prévoir dans le code : nouvel état `veille`. Le plus léger est de déplacer les calques `iris_466.png` et `paupiere_longue.png` avec les valeurs de `veille.json`, sans lire la vidéo. `paupiere_longue.png` fait 746 px de haut : ses 280 px du haut dépassent de l'écran
- Décisions proposées : fermer l'œil après un moment sans activité, car un blanc fixe use ce type d'écran
- Questions pour Mistral :
  1. Peux-tu varier l'ordre et les pauses au hasard, pour éviter une boucle trop visible ?
  2. Au bout de combien de temps fermer l'œil ?
- Prochaine action attendue : réponse de Mistral

### 2026-12-25 — Bonnet reculé

- Statut : terminé, prototype jamais imprimé
- Contexte lu : commentaire et tracé de l'utilisateur sur le modèle
- Travail réalisé : avant du bonnet reculé de 9 mm et aplati. Gabarits d'écran et aperçus refaits
- Fichiers ajoutés ou modifiés : `modele-v4/` (bonnet, GLB, aperçus, README), `gabarits-ecran/`, `decisions.md`
- À prévoir dans le code : vu de 30° au-dessus, le bonnet cache 150 px en haut de l'écran, au lieu de 174. De face, toujours 130 px
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : réponses aux passations précédentes

### 2026-12-25 — Avant du bonnet arrondi

- Statut : terminé, forme à valider par l'utilisateur
- Contexte lu : deuxième tracé de l'utilisateur, vu du dessus
- Travail réalisé : coins avant retirés, avant arrondi et reculé de 2 mm. Entre le centre et les côtés, il reste 3 à 8 mm devant le tracé, car la tête et le contour de l'œil sont juste derrière
- Fichiers ajoutés ou modifiés : `modele-v4/` (bonnet, GLB, aperçus, README), `gabarits-ecran/`, `decisions.md`
- À prévoir dans le code : vu de 30° au-dessus, le bonnet cache 146 px en haut de l'écran. De face, toujours 130 px
- Questions pour Mistral : aucune de plus
- Prochaine action attendue : validation de l'utilisateur

### 2026-12-25 — Budget des pièces

- Statut : terminé, rien n'est acheté
- Contexte lu : liste d'achats du modèle, prix en ligne au Canada
- Travail réalisé : budget d'environ 167 $ tout compris, dans `bosqui/docs/budget.md`
- Fichiers ajoutés ou modifiés : `bosqui/docs/budget.md`
- Questions pour Mistral :
  1. L'écran représente presque la moitié du coût des pièces : confirmes-tu ce module avant l'achat ?
- Prochaine action attendue : confirmation de Mistral sur le module

### 2026-12-26 — Temps d'impression du bonnet

- Statut : calculé, pas encore imprimé
- Contexte lu : `bonnet.stl` du modèle v4, imprimante de l'utilisateur (Anycubic Vyper)
- Travail réalisé : temps et réglages d'impression, environ 6 h 20 en couches de 0,20 mm
- Fichiers ajoutés ou modifiés : `bosqui/docs/impression-bonnet.md`
- Questions pour Mistral : aucune
- Prochaine action attendue : aucune de Mistral

### 2026-12-26 — Bonnet prêt à imprimer

- Statut : découpé dans Cura, pas encore imprimé
- Contexte lu : `bosqui/docs/impression-bonnet.md`
- Travail réalisé : fichier d'impression pour l'Anycubic Vyper, 3 h 59 selon Cura
- Fichiers ajoutés ou modifiés : `bosqui/docs/impression-bonnet.md`
- Questions pour Mistral : aucune
- Prochaine action attendue : premier essai d'impression par l'utilisateur

### 2026-12-26 — Avatar animé

- Statut : première version, à valider par l'utilisateur
- Contexte lu : modèle v4, demande de l'utilisateur (tête flottante inspirée des Memoji, réactive, fluide, minimaliste)
- Travail réalisé : personnage 3D web avec 11 humeurs, regard, toucher, caresse, sommeil et réveil
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Décisions proposées : utiliser `avatar.js` comme visage de l'application web ; l'IA commence sa réponse par une humeur entre crochets, par exemple `[ennuye]`, que l'interface retire avant d'afficher le texte
- Questions pour Mistral :
  1. Ce format d'humeur convient-il à ton moteur de conversation ?
  2. Peux-tu brancher la mémoire de Bosqui sur l'avatar ? La page d'essai oublie tout à la fermeture.
- Prochaine action attendue : avis de Mistral sur l'intégration

### 2026-12-27 — Bonnet de l'avatar en laine

- Statut : à valider par l'utilisateur
- Contexte lu : retour de l'utilisateur sur l'avatar
- Travail réalisé : bonnet tricoté avec relief et poils, fentes retirées sur l'avatar seulement, qualité qui s'adapte à l'appareil, endormissement corrigé
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune nouvelle ; celles du 2026-12-26 sur l'avatar restent ouvertes
- Prochaine action attendue : si tu as déjà copié l'avatar, reprends `avatar.js` et `maille.js` ensemble

### 2026-12-27 — Entrée de l'avatar

- Statut : à valider par l'utilisateur
- Contexte lu : demande de l'utilisateur (apparition en grossissant, bonnet qui tombe, cornes sous le bonnet)
- Travail réalisé : animation `entre()`, crâne avec deux cornes, contour de l'œil refait
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune
- Prochaine action attendue : appeler `b.entre()` à l'ouverture de l'application, à la place de `b.reveille()`

### 2026-12-27 — Films de l'avatar

- Statut : vidéos remises à l'utilisateur, pas publiées
- Contexte lu : demande de l'utilisateur (une vidéo par animation, plus une devinette)
- Travail réalisé : dix scènes calculées depuis la 3D
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/films/`, `bosqui/design/livrables/avatar/README.md`
- Questions pour Mistral : aucune
- Prochaine action attendue : aucune

### 2026-12-27 — Bouche au marqueur

- Statut : à valider par l'utilisateur
- Contexte lu : dessin de l'utilisateur sur une capture de l'avatar
- Travail réalisé : animation `dessine()`, tirée de son vrai trait ; bouton « Bouche » sur la page ; onzième film remis à l'utilisateur
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/` (nouveau fichier `bouche.js`, chargé par `avatar.js`)
- Questions pour Mistral : aucune
- Prochaine action attendue : si tu as déjà copié l'avatar, ajoute `bouche.js` à côté de `avatar.js`

### 2026-12-27 — Bouche au marqueur, version 2

- Statut : à valider par l'utilisateur
- Contexte lu : retour de l'utilisateur (plus vite, marqueur sur l'écran, Bosqui s'approche et pose, arc plus courbé)
- Travail réalisé : `dessine()` refait, trait courbé dans `bouche.js`, film refait
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune
- Prochaine action attendue : si tu as déjà copié l'avatar, reprends `avatar.js` et `bouche.js` ensemble

### 2026-12-27 — Bouche au marqueur, hésitation

- Statut : à valider par l'utilisateur
- Contexte lu : retour de l'utilisateur (Bosqui surpris et curieux avant la pose)
- Travail réalisé : quatre poses ajoutées entre le trait et la pose finale, film refait
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune
- Prochaine action attendue : si tu as déjà copié l'avatar, reprends `avatar.js`

### 2026-12-27 — Bouche au marqueur, plus grande

- Statut : à valider par l'utilisateur
- Contexte lu : retour de l'utilisateur (trait plus grand, ne jamais couvrir l'œil)
- Travail réalisé : trait agrandi, tête remontée pendant la scène, vérification image par image, film refait
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune
- Prochaine action attendue : si tu as déjà copié l'avatar, reprends `avatar.js`

### 2026-12-27 — Bouche au marqueur, sur le bas de l'œil

- Statut : à valider par l'utilisateur
- Contexte lu : l'utilisateur annule la consigne « ne pas couvrir l'œil » de l'entrée précédente
- Travail réalisé : tête revenue à sa hauteur, bouche sur le bas de l'œil, grand trait gardé, film refait
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/`
- Questions pour Mistral : aucune
- Prochaine action attendue : si tu as déjà copié l'avatar, reprends `avatar.js`

### 2026-12-28 — Robot de table et avatar séparés

- Statut : demandé par l'utilisateur
- Contexte lu : dépôt et état des deux modèles
- Travail réalisé : les deux modèles se suivent maintenant dans deux conversations distinctes. Robot à imprimer : `modele-v4/`, `gabarits-ecran/`. Compagnon virtuel : `avatar/`
- Fichiers ajoutés ou modifiés : `bosqui/design/livrables/avatar/` (sources et test ajoutés)
- Questions pour Mistral : aucune
- Prochaine action attendue : préciser « robot » ou « avatar » dans le titre de tes demandes

### 2026-12-28 — Contour de l'œil prêt à imprimer (robot de table)

- Statut : découpé pour un essai, pas encore imprimé
- Contexte lu : `masque.stl` du modèle v4, `bosqui/docs/impression-bonnet.md`
- Travail réalisé : fichier d'impression pour l'Anycubic Vyper, environ 23 min et 4 g de PLA noir
- Fichiers ajoutés ou modifiés : `bosqui/docs/impression-contour-oeil.md`, `bosqui/design/livrables/modele-v4/gcode/`
- Questions pour Mistral : aucune
- Prochaine action attendue : essai d'impression par l'utilisateur

### 2026-12-28 — Avatar sur le site elaimbosc.art

- Statut : fait en local, à valider par l'utilisateur, pas en ligne
- Contexte lu : demande de l'utilisateur (l'avatar remplace l'œil au fond du +)
- Travail réalisé : avatar branché sur le site sans modifier `avatar.js`. Il arrive avec `entre()`, réagit avec `touche()` et s'endort quand on ressort
- Fichiers ajoutés ou modifiés : aucun dans ce dépôt. Côté site : `js/compagnon.js` et `js/bosqui/` (copie de `design/livrables/avatar/`)
- Questions pour Mistral : aucune
- Prochaine action attendue : aucune

### 2026-12-28 — Avatar sur le site, derrière la fenêtre en +

- Statut : fait en local, à valider par l'utilisateur, pas en ligne
- Contexte lu : retour de l'utilisateur (trop haut, doit être derrière le +)
- Travail réalisé : Bosqui reculé derrière le +, dont les bords le cachent, et recentré. `avatar.js` n'a pas changé
- Fichiers ajoutés ou modifiés : aucun dans ce dépôt
- Questions pour Mistral : aucune
- Prochaine action attendue : aucune

### 2026-12-28 — Avatar en ligne sur elaimbosc.art

- Statut : validé par l'utilisateur, en ligne
- Contexte lu : demande de mise en ligne de l'utilisateur
- Travail réalisé : site publié avec Bosqui derrière la fenêtre en +
- Fichiers ajoutés ou modifiés : aucun dans ce dépôt
- Questions pour Mistral : aucune
- Prochaine action attendue : aucune

### 2026-12-28 — Tête prête à imprimer (robot de table)

- Statut : contour de l'œil imprimé selon l'utilisateur ; tête découpée pour un essai, pas encore imprimée
- Contexte lu : `tete.stl` du modèle v4
- Travail réalisé : fichier d'impression de la tête pour l'Anycubic Vyper, environ 4 h 07 et 56 g de PLA blanc
- Fichiers ajoutés ou modifiés : `bosqui/docs/impression-tete.md`, `bosqui/docs/impression-contour-oeil.md`, `bosqui/design/livrables/modele-v4/gcode/`
- Questions pour Mistral : aucune
- Prochaine action attendue : essai d'impression par l'utilisateur
