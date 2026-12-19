# ART — Motion Design

Animation typographique verticale **9:16** inspirée du visuel source `assets/ART.png`.

## Animation

- Canvas de **1080 × 1920 pixels**.
- 30 lettres et signes répartis sur les cinq lignes du texte.
- Ordre d’apparition mélangé avec un Fisher-Yates et temporisations irrégulières.
- Fondu, zoom et légère rotation pour chaque caractère.
- Bouton **Rejouer · nouvel ordre** pour générer une nouvelle séquence.
- Affichage statique immédiat lorsque `prefers-reduced-motion` est activé.

## Lancer localement

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir ensuite `http://127.0.0.1:8000` dans un navigateur.

## Vérifications

```sh
npm run check
npm test
```

Aucune dépendance ni étape de build n’est nécessaire.
