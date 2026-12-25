# 01 — Design brief 3D de Bosqui

- Date : 2026-12-24
- Auteur : Claude (design et modélisation 3D)
- Statut : **proposé**, à valider par l'utilisateur

Sources examinées : l'illustration de Bosqui (`IMG_3409.png`, vue 3/4 et deux croquis, profil et face) et une animation de 17,7 s de l'œil (`the_companion.mov`), fournies par l'utilisateur hors dépôt. `bosqui/design/references/IMG_3515.png` est absente du dépôt : ce brief est à relire quand elle y sera.

> **Version 2, demandée par l'utilisateur le 2026-12-24. Elle remplace les sections 2 à 6 là où elles se contredisent.**
>
> - Bonnet **noir** côtelé, à la place de l'orange puis du rouge, avec un revers fait de **9 gros boudins** sur tout le tour
> - Tête presque ronde, formes douces, inspirée de la rondeur des Memoji et de l'avatar Bosqui de l'utilisateur
> - Oreilles de chat larges et rondes, dessus presque plat, pointe douce dans le coin extérieur
> - Œil et écran nettement plus grands
> - Écran **blanc** avec un seul grand iris noir bleuté aux bords flous, sans barres jaunes ni fond bleu
> - Paupière noire lourde et lisse, sans plis, au bord presque droit. Très grand iris presque rond, coupé par la paupière : regard fatigué et vide
>
> Conséquence pour le code : les expressions de la section 4 sont à redessiner en iris noir sur fond blanc. Le déplacement du regard, le clignement et l'heure restent des états proposés. **En veille**, l'œil fatigué regarde autour de lui et cligne, en boucle. **Au réveil**, l'écran montre un « + » noir sur fond blanc, celui du bouton « about » du site de l'utilisateur. Il remplace l'étoile.

## 1. Ce qu'est Bosqui

Une petite tête sans corps, posée sur un bureau. Un seul œil-écran, à moitié caché sous une grosse tuque orange à oreilles de chat. L'air un peu fatigué, mais attentif.

## 2. Formes caractéristiques

| Élément | Description |
|---|---|
| Tête | Bol blanc arrondi, joues pleines, plus étroit à la base. L'avant penche vers l'arrière, donc l'œil regarde un peu vers le haut |
| Base | Plate, avec un petit talon qui dépasse à l'arrière |
| Œil | Un seul, centré, coupé en haut par le bord de la tuque. Contour noir épais qui ressort un peu du visage |
| Cernes | Trois traits noirs irréguliers sous l'œil, comme au pinceau |
| Oreilles de la tête | Petit croissant de chaque côté, juste sous la tuque |
| Bandeau de la tuque | Gros boudins verticaux, bord festonné haut et bas, points de couture. Plus large que la tête. Il descend vers l'arrière |
| Calotte | Dôme mou et asymétrique au-dessus du bandeau |
| Oreilles de chat | Deux coussins pointus, cousus en pointillé, avec un petit nœud au bout |
| Arrière | Une zone hachurée sur le profil, lue ici comme une grille (son ou air) |

## 3. Couleurs

Valeurs relevées dans l'illustration, à arrondir selon les filaments disponibles.

| Rôle | Valeur | Usage |
|---|---|---|
| Orange clair | `#EE9441` | Tuque, face éclairée |
| Orange moyen | `#EC842F` | Tuque, couleur de filament visée |
| Blanc cassé | `#E2E2E2` | Tête |
| Noir | `#101010` | Contour de l'œil, cernes |
| Bleu écran | `#00509D` vers `#00326A` | Fond de l'écran, plus sombre en bas |
| Jaune lumineux | `#DDE668` | Tout ce qui est affiché à l'écran |

Pour l'impression : **trois couleurs suffisent**, orange, blanc et noir. Le bleu et le jaune viennent de l'écran. Les ombres du dessin viennent du relief, pas de la peinture.

## 4. Expressions relevées dans l'animation

Les noms et les sens sont proposés. L'animation ne les donne pas.

| Nom proposé | À l'écran | Sens proposé |
|---|---|---|
| `neutre` | Pile de barres jaunes horizontales, plus courtes en bas, au centre | Présent, en attente |
| `regard` | La même pile, décalée à gauche ou à droite, parfois coupée par le bord | Regarde ailleurs, cherche |
| `clignement` | Une seule barre jaune épaisse | Transition entre deux états |
| `infos` | Heure `10h20`, météo, date `31·04`, une ligne et de petits pictos | Coup d'œil |
| `etoile` | Étoile à quatre branches, bord de l'œil jaune qui pulse | À confirmer : écoute, réflexion ou réponse |

Principes à garder dans le code :

- L'œil passe par `clignement` entre deux états ; l'entrée dans `etoile` se fait par une paupière jaune qui descend.
- Une seule couleur allumée, le jaune, avec un halo doux.
- Le haut de l'écran est caché par la tuque : rien d'important ne s'y affiche.
- `31·04` est un texte de dessin, pas une vraie date : afficher la date réelle.

## 5. Principes directeurs pour la 3D

1. **La silhouette d'abord.** Bosqui doit se reconnaître en ombre : oreilles, bandeau large, tête ronde.
2. **La tuque recouvre l'œil.** C'est elle qui fait le regard, elle passe devant l'écran.
3. **Du volume mou, sans tissu.** Boudins, coutures et plis sont sculptés dans la pièce.
4. **Une couleur par pièce.** Pas de peinture ni de multicolore obligatoire.
5. **Tout s'ouvre.** L'écran et la carte restent accessibles sans rien casser.
6. **Le même visage partout.** L'écran du hub et les apps partagent les mêmes expressions.

## 6. À conserver absolument

- Un seul œil, coupé par la tuque.
- Le contour noir épais et les trois cernes.
- Les barres jaunes sur fond bleu.
- Les boudins du bandeau et son bord festonné.
- Les deux oreilles de chat et leur couture en pointillé.
- L'inclinaison vers l'arrière et la tuque qui descend derrière.

## 7. Ambiguïtés à faire arbitrer

| # | Question | Ce que je propose |
|---|---|---|
| A1 | Les oreilles de chat sont sur l'illustration, pas sur les croquis de face et de profil | Les garder |
| A2 | La taille voulue (environ 8 cm) et l'écran voulu (rond, 2,1 po) ne vont pas ensemble, voir le plan `02` | Garder la taille, réduire l'écran |
| A3 | Hachures à l'arrière : haut-parleur, aération ou simple dessin | Grille de haut-parleur et d'air |
| A4 | Œil dessiné en U, écran du commerce rond | Écran rond, masqué par la tuque et le contour noir |
| A5 | Sens de l'étoile | À décider avec l'utilisateur et Mistral |
| A6 | Tuque amovible ou fixe | Amovible, pour l'accès et pour changer de tuque |
