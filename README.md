# ART — Motion Design

Animation typographique verticale **9:16** inspirée du visuel source `assets/ART.png`.

## Direction minimaliste

- Canvas de **1080 × 1920 pixels** avec le fond gris d’origine.
- **Helvetica Neue** en graisse 400, alignée à gauche comme sur l’image source.
- Crénage léger de **−0,03 em** et espaces de mots préservés.
- Échelle verticale de **1,18** pour donner de la présence sans déformer excessivement les lettres.
- Interligne supérieur à la hauteur des capitales : les lignes restent lisibles et ne se chevauchent plus.
- Marges fixes : **72 px** à gauche et à droite, **220 px** en haut et **190 px** en bas.
- Apparition aléatoire des 30 lettres avec fondu et translation verticale, sans rotation ni zoom.
- Courbe `easeOutQuart` et ordre de dessin stable dans le sens de lecture.
- Bouton **Rejouer · nouvel ordre** et respect de `prefers-reduced-motion`.

## Références consultées

- [GSAP Text Animation — uxarifin](https://github.com/uxarifin/GSAP-Text-Animation) : révélation masquée, stagger et easing franc.
- [GSAP Text Animation — NeverZoom](https://github.com/NeverZoom/gsapTextAnimation) : grille typographique et hauteurs de ligne contrôlées.
- [GSAP Text Animation — captainonezero](https://github.com/captainonezero/gsap-text-animation) : comparaison des effets de scale, écartés ici au profit du fondu.

## Lancer localement

```sh
python3 -m http.server 8003 --bind 127.0.0.1
```

Ouvrir ensuite `http://127.0.0.1:8003` dans un navigateur.

## Vérifications

```sh
npm run check
npm test
```

Aucune dépendance ni étape de build n’est nécessaire.
