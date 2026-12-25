# Bosqui — modèle 3D, version 4

**Prototype jamais imprimé.** Ne pas considérer les ajustements comme confirmés.

![Aperçu](apercu.png)

![Arrière, logo en creux blanc](apercu-arriere.png)

![Réveil](apercu-reveil.png)

![Profil](apercu-profil.png)

## Contenu

| Fichier | Usage |
|---|---|
| `bosqui-v4.glb` | Visualisation dans les apps. En mètres, Y vers le haut. Nœuds : `tete`, `masque`, `ecran`, `bonnet`, `oeil`. Le nœud `oeil` porte l’image en texture |
| `stl/tete.stl`, `stl/bonnet.stl`, `stl/masque.stl` | Pièces à imprimer, en mm, posées pour l'impression |
| `oeil/*.png` | Images de l'écran, 466 × 466 px, à l'endroit : œil fatigué, œil ouvert, et calques `iris` et `paupiere` transparents pour animer |
| `oeil/reveil_466.png`, `oeil/plus_466.png`, `oeil/plus.svg` | Écran de réveil : image complète, calque transparent, et tracé vectoriel |
| `oeil/veille_466.mp4`, `oeil/veille.json`, `oeil/paupiere_longue.png` | Animation de veille : boucle de 12 s, ses temps et positions, et paupière prolongée vers le haut pour fermer l'œil |
| `apercu-veille.mp4` | La veille vue sur Bosqui |
| `sources/*.part.txt`, `sources/main.asm.txt` | Géométrie source, au format Partdown |
| `sources/export_glb.py`, `sources/oeil.py` | Scripts du GLB et de l’image de l’œil. Leurs chemins sont ceux de l'espace de travail de Claude, à adapter |

L’écran est blanc uni dans le modèle : l’œil est une image. Pas de STEP : la tête et le bonnet sont des maillages, le format les laisserait de côté.

## Cotes principales

- Hors tout : environ 93 × 86 × 81 mm
- Écran prévu : Waveshare ESP32-S3-Touch-AMOLED-1.75, image de 44 mm, vitre de 49 mm
- Vis : 4 × M2 × 6
- Haut-parleur séparé : plat, 30 × 20 × 5 mm au maximum
- Fiche USB coudée : 12 mm de haut au maximum
- Revers du bonnet : 9 boudins sur le tour, paramètre `cotes` de `bonnet.part.txt`
- Logo BOSC gravé à l'arrière de la tête : 14 × 4,3 mm, 0,6 mm de creux, au moins 2 mm de paroi derrière
- Environ 90 g de PLA, plus les supports

## Contrôlé

- Aucune collision pendant toute la levée du bonnet, jeu minimal de 0,40 mm
- Les trois STL sont des volumes fermés d'un seul tenant

## Pas contrôlé

- Impression réelle et ajustements
- Température : laisser tourner 30 minutes sans le bonnet au premier essai
- Micros dans la tête fermée, et son à travers les nouvelles fentes arrière
- Logo : le triangle entre le B et le O sera perdu avec une buse de 0,4 mm, et les deux trous du B risquent de se boucher
- Épaisseur de l'écran derrière la vitre, simplifiée : mesurer la vraie pièce avant d'imprimer
- Petites arêtes vives à l'arrière du bonnet, où les fentes d'air croisent les rainures : le contrôle d'épaisseur y échoue, elles peuvent s'imprimer rugueuses. Le bord trop mince au-dessus de l'œil est corrigé
