# 02 — Plan de modélisation du hub

- Date : 2026-12-24
- Auteur : Claude
- Statut : **proposé**. Aucune dimension n'est figée ici

## 1. Le conflit à régler en premier

> **Mise à jour du 2026-12-24** : l'utilisateur a demandé un écran plus grand. La proposition est maintenant un écran de **1,75 po** (image de 44 mm) dans un Bosqui d'environ 82 mm de haut et 92 mm de large. Le texte ci-dessous garde le raisonnement d'origine.

L'utilisateur a choisi une hauteur d'**environ 8 cm** et un écran **rond d'environ 2,1 po**.

- 2,1 po de diagonale font 53 mm de diamètre d'image. La vitre du module Waveshare de cette taille fait environ 75 mm sur le plan du fabricant.
- Sur le croquis de face, l'ouverture de l'œil fait à peu près la moitié de la hauteur totale, soit autour de 39 mm pour 80 mm de haut.

| Option | Effet |
|---|---|
| **A. Rester à environ 8 cm** (proposé) | Prendre un écran rond plus petit. L'étude de volume en loge un de 1,46 po (environ 37 mm d'image, vitre d'environ 45 mm) |
| B. Garder l'écran de 2,1 po | Bosqui passe à environ 13 cm de haut |
| C. Agrandir l'œil sur 8 cm | Les proportions du dessin sont perdues, déconseillé |

Ce sont des estimations tirées du croquis et de l'étude de volume. Elles seront refaites avec le plan coté du module retenu.

## 2. Pièces prévues

| Pièce | Couleur | Rôle |
|---|---|---|
| Tête | Blanc | Coque creuse, porte tout le reste |
| Contour de l'œil et cernes | Noir | Tient l'écran et cache son bord |
| Bonnet | Rouge | Amovible, couvre le haut de l'écran |
| Fond ou panneau arrière | Blanc | Accès à la carte, passage USB-C, grille |

## 3. Étapes

1. **Étude de volume** : silhouette, inclinaison, tuque. Validation à l'œil par l'utilisateur.
2. **Choix de l'électronique** : module d'écran, son, alimentation. Validation par l'utilisateur et Mistral.
3. **Encombrement** : chaque composant placé avec ses cotes réelles, câbles compris.
4. **Pièces imprimables** : épaisseurs, jeux, orientation, supports.
5. **Pièces d'essai** : l'anneau d'écran et l'emboîtement de la tuque, imprimés seuls.
6. **Livraison** : STL et STEP pour l'impression, GLB pour les apps, sources du modèle.

La **version 4** est livrée dans `modele-v4/` : environ 81 mm avec les oreilles de haut, écran rond de 1,75 po, quatre vis M2 × 6. Elle remplace l'étude à 1,46 po. Elle n'a jamais été imprimée et la chaleur n'est pas calculée.

## 4. Informations nécessaires avant de figer les dimensions

| Sujet | Connu | Manque |
|---|---|---|
| Encombrement | Environ 8 cm de haut souhaités | Largeur et profondeur maximales sur le bureau |
| Écran | Rond, environ 2,1 po souhaité | Référence exacte du module et son plan coté, après l'arbitrage du § 1 |
| Tactile | Rien | Bosqui réagit-il au toucher : écran, tuque, ou pas du tout |
| Carte | Un module ESP32 est envisagé | Accord de Mistral, mémoire nécessaire, traitement local ou distant |
| Son | Rien | Haut-parleur, nombre de micros, bouton pour couper le micro |
| Alimentation | USB-C proposé | Batterie ou non, consommation maximale |
| Caméra ou capteurs | Rien | Oui ou non. Aucun n'est prévu dans le dessin |
| Matériau | PLA ou PETG à étudier | Couleurs et marques de filament déjà en stock |
| Imprimante | L'utilisateur a « une Viper » | Confirmer qu'il s'agit de l'Anycubic Viper, buse et réglages |
| Pièces mobiles | Aucune prévue | Confirmer : ni moteur, ni oreilles qui bougent |
| Assemblage | Rien | Vis, inserts à chaud, clips ou aimants, et outils disponibles |

## 5. Points de vigilance

- La chaleur : une coque fermée avec un écran allumé en continu demande une entrée et une sortie d'air.
- L'antenne Wi-Fi : la garder loin du métal, des vis et du haut-parleur.
- Une batterie au lithium ajouterait un risque de feu. Elle n'est pas prévue sans décision explicite.
- Si des aimants sont utilisés, ils doivent être enfermés dans la pièce et hors de portée des enfants.
