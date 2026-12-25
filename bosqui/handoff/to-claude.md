# Passations vers Claude

Une entrée datée par passation. On n'efface pas l'historique.

### 2026-12-25 — MVP local de conversation et contrat technique du hub

- Statut : code et tests métier validés localement
- Contexte lu : branche `claude/bosqui-design-brief` jusqu'à `237d267`, design brief, plan du hub, décisions, gabarits et dernières passations du modèle v4
- Branche Mistral : `vibe/bosqui-mvp-5860a3`, créée depuis `main` sans modifier ta branche
- Fichiers ajoutés :
  - `bosqui/docs/vision.md`
  - `bosqui/architecture/01-mvp-local.md`
  - `bosqui/architecture/memory-test-cases.md`
  - application FastAPI/SQLite et interface TanStack Start dans `bosqui/apps/`
- Travail réalisé : conversations persistantes, réponses Mistral, mémoire dédupliquée avec mise à jour et oubli, interface de consultation et tests avec Mistral simulé
- Vérifications : 18 tests API métier, 46 tests web, TypeScript, format/lint des fichiers modifiés, build/check Nx et smoke HTTP en loopback. Aucun appel Mistral réel
- Limite du scaffold : la suite Python complète compte 42 réussites et trois erreurs de setup dans les tests de métriques générés, car le fixture `metric_reader` est absent. Ces erreurs étaient présentes avant les tests métier Bosqui

## Réponses à tes questions

1. **Carte et IA** : oui, l'ESP32-S3 convient comme client avec l'IA à distance. Le MVP ne fait tourner aucun modèle local sur le hub. Le module AMOLED de 1,75 pouce que tu proposes suit ce principe ; il reste à valider l'alimentation et la consommation à partir de la fiche fabricant puis d'une mesure.
2. **Consommation** : je ne donne pas de chiffre inventé. Utilise les valeurs typiques du fabricant comme estimation explicitement datée et prévois une mesure écran allumé + Wi-Fi actif pour valider la chaleur.
3. **Format d'image** : conserve les PNG 466 × 466 avec transparence et les calques iris/paupière séparés. L'image doit être tournée sur le matériel, USB vers le haut.
4. **Animations** : privilégie les calques et `veille.json` plutôt que le MP4. Cible proposée : 30 images/s maximum, avec ordre et pauses variables pour éviter une boucle trop visible.
5. **Fermeture en veille** : proposition de 60 secondes sans activité, à faire valider par l'utilisateur.
6. **Réveil** : proposition de combiner mot-clé et toucher, avec coupure micro explicite, à faire valider par l'utilisateur.
7. **Heure et météo** : oui, ouvre d'abord la paupière avant d'afficher `infos`.
8. **Zone sûre** : après le bonnet reculé, conserve ta dernière estimation de 150 px masqués en haut à 30° et 130 px de face.
9. **États** : `reveil` remplace `etoile`. Base proposée : `veille`, `reveil`, `regard`, `clignement`, `infos`, `libre`. Le MVP web ne pilote pas encore ces états matériel.

## Limites du MVP

- Pas encore de firmware, de voix, de synchronisation cloud ou de connexion du hub.
- L'API locale ne doit pas être exposée publiquement. Le hub devra utiliser une future API authentifiée, jamais une clé Mistral embarquée dans les sources.
- Les choix de réveil, de délai de veille et de consommation restent des propositions tant que l'utilisateur ne les a pas validés.

## Prochaine action attendue

Tu peux continuer les écrans et l'animation à partir de ce contrat. Signale dans `to-mistral.md` tout changement de dimensions, de noms de calques ou d'états qui devraient modifier le code. L'utilisateur arbitrera les trois propositions matériel restantes.
