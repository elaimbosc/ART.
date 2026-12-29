# Impression du contour de l'œil sur l'Anycubic Vyper

Version d'essai, demandée par l'utilisateur le 2026-12-28. Imprimée une première fois le 2026-12-28, ajustement pas encore vérifié. L'écran n'est pas acheté : la version finale attend sa mesure.

`design/livrables/modele-v4/gcode/AV_contour_oeil.gcode`, découpé avec PrusaSlicer 2.7.2 à partir de `stl/masque.stl` : **environ 23 min, 4 g de PLA noir**, 21 couches de 0,20 mm.

Réglages (`vyper-prusaslicer.ini`) : buse 0,4 mm, 200 °C (205 °C pour la première couche), plateau 60 °C, 3 parois, remplissage gyroïde 40 %, paroi extérieure 40 mm/s, parois intérieures 60 mm/s, sans supports ni bordure. Rétraction de 5 mm à 40 mm/s, choisie par Claude et à confirmer sur la machine.

Position : centre du plateau, face visible vers le bas. Le démarrage reprend celui de la définition Anycubic Vyper de Cura, sans sa commande finale `G5`.
