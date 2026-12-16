# TP1 – Virtualisation : Top 10 des chansons dans un conteneur Docker

**Auteur :** ERRAMI YOUSSEF
**Formation :** ILISI 2 – Virtualisation (2026)

## Description

Application web (Node.js / Express) qui affiche les dix premières chansons d'un
classement musical. Elle s'exécute dans **un seul conteneur Docker**.

## Providers

Les chansons proviennent de sources interchangeables appelées *providers*.
Chaque provider hérite de la classe abstraite `Provider` et redéfinit uniquement
`fetchTopSongs()` ; le serveur ne connaît que `Provider`, quelle que soit la source.

| Provider | Source | État |
|----------|--------|------|
| `itunes` (par défaut) | Flux XML du classement iTunes | Fonctionnel |
| `spotify` | API Web de Spotify | En cours de développement |

Le provider Spotify est un travail en cours : il nécessite des clés d'API
(`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`) et n'est pas encore validé.

Pour ajouter une source : créer une classe qui étend `Provider`, puis l'ajouter à
la liste du registre dans `src/server.js`.

## Structure

```
.
├── Dockerfile
├── package.json
├── docs/                       Diagrammes PlantUML (classes, séquence, composants)
├── src/
│   ├── server.js               Serveur Express (déclare les routes)
│   ├── controllers/
│   │   └── musicController.js  Contrôleur : gère HTTP (requête et réponse)
│   ├── services/
│   │   └── MusicService.js     Service : logique métier (choix du provider)
│   ├── views/
│   │   └── songsPage.js        Vue : construit la page HTML
│   └── providers/              Provider, ItunesProvider, SpotifyProvider,
│                               ProviderRegistry, Song
└── rapport.tex                 Rapport du TP
```

## Exécution

Prérequis : Docker Desktop démarré, Node.js et npm.

```bash
npm run dev     # construit l'image et lance le conteneur
npm run stop    # arrête le conteneur
```

Page web : <http://localhost:3000> — Données JSON : <http://localhost:3000/api/songs>

Le paramètre `?provider=` choisit la source (par exemple `?provider=itunes`).
