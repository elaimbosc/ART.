# Avatar Bosqui

Tête flottante animée, tirée du modèle v4. Un seul œil, dessiné en direct. Le dessous est arrondi, parce qu'elle n'est pas posée. Personnalité : timide, ennuyé, fatigué, intelligent.

- `avatar.js` : le personnage, sans interface. À réutiliser dans l'application.
- `maille.js` : formes 3D allégées, générées par `maille.py`.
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
