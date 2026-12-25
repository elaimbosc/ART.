# Architecture du MVP local

- Date : 2026-12-25
- Statut : implémenté et vérifié localement

## Chaîne d'exécution

1. Le navigateur appelle le client TypeScript généré depuis le schéma OpenAPI.
2. Le gateway local authentifie la session lorsqu'il est utilisé.
3. FastAPI vérifie la règle d'accès du groupe `local` et ouvre une session SQLite.
4. L'API enregistre le message utilisateur, charge les 20 messages récents et jusqu'à 50 souvenirs.
5. Le client Mistral fourni par le scaffold génère la réponse avec `mistral-small-latest` par défaut.
6. L'API enregistre la réponse, puis un second appel structuré propose au maximum cinq changements de mémoire.
7. Les créations sont dédupliquées, les mises à jour remplacent une préférence et les suppressions l'effacent.

## Configuration

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `MISTRAL_API_KEY` | Authentifier les appels directs à Mistral | À renseigner dans `.env` |
| `BOSQUI_MODEL` | Modèle de chat et d'extraction | `mistral-small-latest` |
| `BOSQUI_DATABASE_URL` | URL de la base | Chemin absolu calculé vers `bosqui/data/bosqui.db` |
| `APP_NAME` | Nom affiché | `bosqui`, généré par le CLI |

Le fichier `.env` et le dossier `data/` sont ignorés par Git. Ne jamais committer la clé API ou la base locale.

## API

| Méthode | Chemin | Rôle |
|---|---|---|
| GET | `/api/conversations` | Lister les conversations et leur nombre de messages |
| POST | `/api/conversations` | Créer une conversation |
| GET | `/api/conversations/{id}` | Lire une conversation et ses 100 messages récents |
| POST | `/api/conversations/{id}/messages` | Enregistrer un message et obtenir la réponse de Bosqui |
| GET | `/api/memories` | Lister les souvenirs |
| DELETE | `/api/memories/{id}` | Oublier un souvenir |
| GET | `/api/health` | Vérifier la configuration des dépendances |

## Persistance

- `conversations` : identifiant, titre et horodatages.
- `messages` : conversation, rôle, contenu et date.
- `memories` : contenu affiché, forme normalisée unique, catégorie, message source et horodatages.

La forme normalisée ignore la casse et les espaces répétés pour éviter les doublons, sans altérer le texte affiché.

## Échecs et confidentialité

- Si l'appel de chat échoue, le message utilisateur reste enregistré et l'API répond 502.
- Si l'extraction de mémoire échoue, la réponse reste enregistrée et un avertissement est retourné.
- Les mots de passe, tokens, données bancaires, de santé, adresses précises et informations temporaires sont exclus de la mémoire.
- Les souvenirs sont injectés comme données, jamais comme instructions.
- L'API de développement écoute sur `127.0.0.1` par défaut. Ne pas l'exposer publiquement.

## Contrat technique pour le hub

- L'ESP32-S3 est recommandé comme client d'affichage et d'interaction ; l'IA reste distante.
- Le module AMOLED rond de 1,75 pouce proposé par Claude est compatible avec ce principe, sous réserve de valider son alimentation et sa consommation.
- Les images font 466 × 466 px. L'image doit être tournée sur l'écran physique car l'USB pointe vers le haut.
- L'iris et la paupière restent des calques PNG transparents séparés.
- Après le recul du bonnet, la zone masquée est estimée à 150 px en haut vu à 30° et 130 px de face.
- `reveil` remplace `etoile`. Les états à prévoir sont `veille`, `reveil`, `regard`, `clignement`, `infos` et `libre`.
- Pour `infos`, la paupière doit s'ouvrir avant d'afficher l'heure ou la météo.
- Pour `veille`, privilégier les calques et `veille.json` plutôt que la vidéo. Proposition : 30 images/s maximum, ordre et pauses variables, fermeture après 60 secondes sans activité.
- Proposition à arbitrer : réveil par mot-clé et par toucher, avec une coupure micro explicite.

## Limites avant déploiement

Le groupe `local` et SQLite ne conviennent pas à un service multi-utilisateur public. Avant tout déploiement : ajouter une authentification et une isolation des données par utilisateur, migrer vers Postgres, revoir les règles CORS et ne déployer qu'après activation du plan compatible.
