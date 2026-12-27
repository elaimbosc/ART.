# Impression du bonnet sur l'Anycubic Vyper

Temps calculés avec PrusaSlicer 2.7.2 sur `bonnet.stl`, avec des réglages génériques et une accélération de 1000 mm/s². Aucune impression réelle n'a encore été faite.

| Couche | Temps | PLA, supports compris |
|---|---|---|
| 0,16 mm | 7 h 14 | 54 g |
| **0,20 mm (conseillé)** | **6 h 21** | **57 g** |
| 0,28 mm | 5 h 15 | 60 g |

Réglages : buse 0,4 mm, 205 °C (210 °C pour la première couche), plateau 60 °C, 3 parois, remplissage gyroïde 15 %, paroi extérieure 40 mm/s, parois intérieures 60 mm/s, remplissage 80 mm/s, supports arborescents au-delà de 45°, bordure de 4 mm.

Position : bord du revers sur le plateau, oreilles vers le haut. Le fichier STL est déjà dans ce sens.

## Fichier réellement préparé dans Cura (2026-12-26)

`AV_bonnet.gcode`, découpé avec Cura 5.14.0 et son profil Anycubic Vyper : **3 h 59, 50 g de PLA**, 221 couches de 0,20 mm. C'est ce fichier qui est sur la carte SD de l'utilisateur ; il remplace les temps du tableau ci-dessus, calculés avec des vitesses plus lentes.

Différences avec les réglages du haut : buse à 200 °C, parois intérieures à 80 mm/s, remplissage à 100 mm/s (valeurs du profil Cura), espace de 0,2 mm entre les supports et la pièce. Pas encore imprimé.
