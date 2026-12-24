# Bosqui — modèle 3D, version 2

**Prototype jamais imprimé.** Ne pas considérer les ajustements comme confirmés.

![Aperçu](apercu.png)

## Contenu

| Fichier | Usage |
|---|---|
| `bosqui-v2.glb` | Visualisation dans les apps. En mètres, Y vers le haut. Nœuds : `tete`, `masque`, `ecran`, `bonnet`, `regard`, `paupiere` |
| `stl/tete.stl`, `stl/bonnet.stl`, `stl/masque.stl` | Pièces à imprimer, en mm, posées pour l'impression |
| `sources/*.part.txt`, `sources/main.asm.txt` | Géométrie source, au format Partdown |
| `sources/gen2.py`, `sources/export_glb.py` | Scripts de génération. Leurs chemins sont ceux de l'espace de travail de Claude, à adapter |

`regard` et `paupiere` ne s'impriment pas : ils montrent l'image de l'écran. Pas de STEP : la tête et le bonnet sont des maillages, le format les laisserait de côté.

## Cotes principales

- Hors tout : environ 92 × 90 × 82 mm
- Écran prévu : Waveshare ESP32-S3-Touch-AMOLED-1.75, image de 44 mm, vitre de 49 mm
- Vis : 4 × M2 × 6
- Haut-parleur séparé : plat, 30 × 20 × 5 mm au maximum
- Fiche USB coudée : 15 mm de haut au maximum
- Revers du bonnet : 9 boudins sur le tour, paramètre `cotes` de `bonnet.part.txt`
- Environ 90 g de PLA, plus les supports

## Contrôlé

- Aucune collision pendant toute la levée du bonnet, jeu minimal de 0,47 mm
- Les trois STL sont des volumes fermés d'un seul tenant

## Pas contrôlé

- Impression réelle et ajustements
- Température : laisser tourner 30 minutes sans le bonnet au premier essai
- Micros dans la tête fermée
- Épaisseur de l'écran derrière la vitre, simplifiée : mesurer la vraie pièce avant d'imprimer
- Bords très minces en haut de la tête et dans le bonnet, cachés, qui peuvent s'imprimer mal
