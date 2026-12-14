# Plan du projet MERN — suivi du déploiement Azure

## Objectif

Créer une application démonstrative complète pour le devoir d’hébergement MERN : suivre les étapes du déploiement d’une application sur Microsoft Azure et démontrer la circulation des données entre React, Express et MongoDB Atlas.

## Fonctionnalités

- Interface React responsive et en français pour consulter, ajouter, modifier, compléter et supprimer des points de contrôle.
- API REST Express avec endpoints de santé et CRUD, validation des entrées et gestion d’erreurs.
- Persistance MongoDB/Mongoose, configurée uniquement par variables d’environnement.
- Une liste initiale de points de contrôle affichée à titre pédagogique dans l’interface (aucun peuplement automatique de la base).
- Build frontend de production servi par Express, avec fallback SPA.
- Configuration prête pour Azure App Service sur Linux, documentation Atlas/Azure, exemples d’environnement sans secrets et vérifications locales.

## Architecture

- `client/` : React avec TypeScript et Vite.
- `server/` : Node.js, Express et Mongoose.
- En production, Express sert `client/dist` et expose l’API sous `/api`.
- `MONGODB_URI` et `PORT` sont configurables dans l’environnement; aucune clé réelle n’est versionnée.

## Contraintes et critères d’acceptation

- Le projet s’installe, se lance et se teste localement avec les scripts documentés.
- Les données CRUD sont stockées dans MongoDB lorsque `MONGODB_URI` est fourni.
- Sans configuration MongoDB, l’API signale explicitement que la base n’est pas connectée; aucune fausse persistance n’est présentée.
- La build React est servie par le serveur de production.
- La documentation décrit la création/configuration du cluster Atlas, la liste blanche réseau, les paramètres d’App Service, le déploiement depuis un dépôt et les tests après déploiement.
- Aucun compte Azure/Atlas, ressource cloud, coût ou déploiement réel n’est créé sans autorisation et identifiants de l’utilisateur.
