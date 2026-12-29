# Avatar Bosqui

Tête flottante animée, tirée du modèle v4. Un seul œil, dessiné en direct. Le dessous est arrondi, parce qu'elle n'est pas posée. Personnalité : timide, ennuyé, fatigué, intelligent.

- `avatar.js` : le personnage, sans interface. À réutiliser dans l'application.
- `maille.js` : formes 3D allégées, générées par `maille.py`.
- `bouche.js` : la bouche au marqueur (encre et chemin du geste), produite par `marqueur.py` depuis le dessin de Laurent. À garder à côté de `avatar.js`.
- `tricot.py`, `tricot.jpg` : maille répétable du bonnet (relief et hauteur), déjà incluse dans `maille.js`.
- `index.html` : page d'essai. La conversation passe par Claude et ne marche que dans la version publiée sur claude.ai. Ailleurs, le champ de texte reste caché.

Three.js 0.160.0 est le seul module extérieur, chargé sous le nom `three`. Servir les fichiers par HTTP, pas en les ouvrant directement.

```js
import { Bosqui } from './avatar.js';
const b = new Bosqui(canvas);
b.humeur('pense');          // pendant que l'IA réfléchit
b.humeur('ennuye', 6);      // 6 secondes, puis retour au repos
b.parle(true);              // pendant que le texte arrive, puis b.parle(false)
b.regarde(0.5, -0.3);       // de -1 à 1, x vers la droite, y vers le haut
b.touche(); b.caresser(); b.dors(); b.reveille();
b.on('humeur', nom => {});  // aussi : 'touche', 'caresse', 'reveil'
```

Humeurs : `repos`, `timide`, `ennuye`, `fatigue`, `curieux`, `pense`, `content`, `agace`, `surpris`, `boude`, `dort`.

Seul, il regarde autour de lui, soupire, pique du nez, puis s'endort après 55 secondes. Le « + » du robot s'affiche au réveil.

## Bonnet en laine

Pour l'avatar seulement : pas de fentes d'aération. Le modèle à imprimer les garde.

Le tricot est une normal map, et les poils sont 8 fines couches dessinées en un seul appel. Si l'appareil passe durablement sous 49 images par seconde, l'avatar réduit les poils puis la résolution. `b.qualite(0)` à `b.qualite(3)` règle le niveau à la main, 3 étant sans poils.

## Entrée

`b.entre()` joue l'entrée (environ 2 secondes) : la tête grossit, l'œil s'entrouvre et regarde en l'air, le bonnet lui tombe dessus, puis il se réveille avec le « + ». Sans bonnet, on voit son crâne et ses deux cornes, que les oreilles du bonnet recouvrent. `bosqui-entree.mp4` montre le résultat. Si l'appareil demande moins d'animations, il se réveille directement.

`b.dessine(4)` trace une bouche rouge au marqueur plat sur la vitre de l'écran (environ 1 seconde). Bosqui recule et suit la pointe de l'œil, sursaute, observe un bout de la bouche puis l'autre, hésite, puis s'approche derrière elle et prend la pose (environ 4 secondes en tout avant la pose). La bouche est fixée à la caméra, pas à la tête. Elle passe sur le bas de l'œil, comme sur le dessin de Laurent : `GRAND` et `BAS` dans `avatar.js` règlent sa taille et sa hauteur. `python3 carrousel.py --oeil 11-bouche` mesure la part couverte. Elle reste le nombre de secondes donné, puis s'efface. Sans effet pendant l'entrée.

## Films

`films/scenes.js` décrit onze petites scènes (entrée, humeurs, sommeil, devinette, bouche) et `films/carrousel.py` les calcule en 1080 x 1350 à 60 images par seconde. Les vidéos ne sont pas dans le dépôt, elles pèsent environ 95 Mo. Les chemins des scripts sont à adapter.

## Reprendre le travail ailleurs

`sources/built_av.json.gz` contient les formes du bonnet sans aération, que `maille.py` lit une fois décompressées. `films/essai.py` teste les boutons de la page. Les chemins sont à adapter.
