# Bosqui

MVP local du companion Bosqui : conversation Mistral, historique persistant et mémoire de préférences dans SQLite.

## Prérequis

- Mistral CLI authentifié avec `mistral context show`
- Bun et uv, installés par le workspace Mistral
- Une clé API Mistral pour les appels réels

## Configuration

Dans `bosqui/.env`, renseigne :

```bash
MISTRAL_API_KEY=ta_cle
BOSQUI_MODEL=mistral-small-latest
```

La base est créée dans `bosqui/data/bosqui.db`, quel que soit le répertoire de démarrage. `BOSQUI_DATABASE_URL` permet de la déplacer. Ne partage jamais la clé et ne committe pas `.env` ni `data/`. Le fichier `.env.example` déclare seulement les settings propres à Bosqui ; il ne remplace pas le `.env` généré par le CLI.

## Lancer en local

```bash
cd bosqui
bun run install-all
mistral dev --no-open --json
```

Ouvre l'URL du gateway affichée dans les événements JSON. L'API directe écoute sur `127.0.0.1:3000` par défaut ; ne l'expose pas publiquement.

## Vérifications

```bash
bash tools/uv.sh run --all-packages pytest apps/api/tests/test_bosqui.py apps/api/tests/test_mistral_service.py -q
bunx nx run web:test
bun run check
```

La suite Python complète contient aussi trois tests de métriques générés qui ne démarrent pas, car le fixture `metric_reader` n'est pas fourni par les capabilities installées. Les tests métier Bosqui ci-dessus passent indépendamment.

Le client TypeScript est régénéré après chaque changement de routes :

```bash
bunx nx run fastapi-tanstack-start:gen-types
```

## Structure

- `apps/api` : FastAPI, SQLModel, services Mistral et mémoire.
- `apps/web` : interface TanStack Start et client OpenAPI typé.
- `docs/vision.md` : mission et périmètre validé.
- `architecture/` : architecture, contrat hub et cas de qualité.
- `handoff/` : échanges asynchrones avec Claude.
- `data/bosqui.db` : base locale créée au démarrage, ignorée par Git.

## Limites

Cette version est mono-utilisateur et locale. Elle ne synchronise pas encore les appareils et ne doit pas être déployée publiquement. Une future version cloud nécessitera Postgres, l'authentification et l'isolation des données par utilisateur.
