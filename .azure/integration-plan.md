# Plan d’intégration

## Backend
- Projet: `server/`
- Commande locale: `npm start --prefix server`
- Port: `3000` (variable `PORT`)
- Build: aucun
- Santé: `GET /api/health`

## Frontend
- Projet: `client/`
- Build: `npm run build --prefix client`
- Développement: `npm run dev --prefix client`
- Proxy API: `/api` vers `http://localhost:3000`
- Cible de raccordement: `client/src/api.ts`
- Mock: aucune donnée persistante côté API; exemples pédagogiques uniquement dans `client/src/App.tsx`
- L’API est déjà réelle lorsque MongoDB est configuré; aucun mock de données à supprimer.

## API
- `GET /api/health`
- `GET /api/checkpoints`
- `POST /api/checkpoints`
- `PUT /api/checkpoints/:id`
- `DELETE /api/checkpoints/:id`

## Base de données
- MongoDB Atlas via Mongoose
- Aucun outil de migration requis
- Aucun peuplement automatique
- Variable: `MONGODB_URI`
- Ne créer aucune donnée de démonstration dans la base.

## Services
- Essentiel: Express API, React, Mongoose/MongoDB
- Documentation: Atlas, Azure App Service
- Enhancement: aucun service cloud supplémentaire
