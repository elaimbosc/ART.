# Vision de Bosqui

- Date : 2026-12-25
- Statut : MVP local validé par l'utilisateur

## Mission

Bosqui est un companion IA personnel capable de comprendre les demandes de son utilisateur et de retrouver ses conversations et préférences sur chacune de ses interfaces. Le projet vise à terme un MacBook, un iPad, un iPhone, des lunettes connectées et un hub robot imprimé en 3D.

## Répartition des rôles

- Mistral : code, architecture logicielle, intégration de l'IA et contrats techniques.
- Claude : design, modélisation 3D, gabarits d'écran et animations du hub.
- L'utilisateur : arbitrage des choix fonctionnels, visuels, matériels et validation des livrables.

## Périmètre du MVP validé

- Application web locale avec TanStack Start, servant une interface séparée de l'API.
- API FastAPI et base SQLite persistante sur la machine.
- Conversation en français avec Mistral.
- Historique des conversations et mémoire de préférences consultable et supprimable.
- Application mono-utilisateur, utilisée en local via le gateway Mistral ou en loopback.
- Aucun déploiement Studio, aucune synchronisation cloud et aucun connecteur externe dans cette version.

## Évolution prévue

La synchronisation multi-appareils nécessitera une base cloud, une authentification par utilisateur et une règle d'accès adaptée. Le hub ESP32 devra communiquer avec une API authentifiée ; il ne devra jamais exposer directement la base SQLite ou une clé Mistral.

## Référence visuelle

Le design évolue sur la branche `claude/bosqui-design-brief`. La version 4 utilise notamment un bonnet noir, un écran rond AMOLED de 1,75 pouce, un iris noir sur fond blanc, des images séparées pour l'iris et la paupière, ainsi que les états `veille` et `reveil`. Ces éléments guident les contrats futurs sans bloquer le MVP de conversation.
