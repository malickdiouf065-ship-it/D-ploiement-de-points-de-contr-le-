# Suivi de déploiement Azure — MERN

Application démonstrative en français pour suivre les points de contrôle du déploiement d’une application React/Express/MongoDB sur Azure.

## Prérequis

- Node.js 20 ou 22
- npm
- Une chaîne MongoDB uniquement si vous souhaitez tester la persistance

## Installation

```powershell
npm install
npm install --prefix client
npm install --prefix server
```

## Développement local

Terminal 1 sans base de données :

```powershell
npm start --prefix server
```

Terminal 2 :

```powershell
npm run dev --prefix client
```

L’application est disponible sur `http://localhost:5173`. Vite transfère `/api` vers `http://localhost:3000`. Sans `MONGODB_URI`, l’API fonctionne mais indique explicitement que MongoDB n’est pas connecté et refuse les opérations CRUD.

Avec MongoDB :

```powershell
$env:MONGODB_URI="mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>.mongodb.net/<base>?retryWrites=true&w=majority"
npm start --prefix server
```

Les fichiers `server/.env.example` et `client/.env.example` contiennent des valeurs factices ou placeholders. Aucun secret n’est inclus.

## Production locale

```powershell
npm run build
npm start
```

Express sert alors `client/dist` sur `http://localhost:3000` avec fallback SPA.

## Tests

```powershell
npm test
npm run build
```

Les tests vérifient l’état de santé sans MongoDB et le refus explicite des opérations CRUD lorsqu’aucune base n’est connectée.

## Routes API

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | Santé de l’API et état MongoDB |
| GET | `/api/checkpoints` | Liste ordonnée |
| POST | `/api/checkpoints` | Création |
| PUT | `/api/checkpoints/:id` | Modification |
| DELETE | `/api/checkpoints/:id` | Suppression |

## Déploiement

Suivre `DEPLOYMENT.md`. Ce dépôt ne crée aucun compte, cluster, ressource Azure, secret ou publication.
