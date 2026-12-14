# Devoir : hébergement d’une application MERN sur Microsoft Azure

## 1. Objectif et résultat

Ce projet présente une application MERN de suivi des points de contrôle d’un déploiement Azure. L’utilisateur peut consulter les étapes, en ajouter, les modifier et les supprimer. L’interface et l’API sont prêtes à fonctionner localement et à être publiées sur Azure App Service avec MongoDB Atlas.

Le projet comprend :

- une interface React avec TypeScript;
- une API Node.js/Express;
- une base MongoDB gérée par Mongoose et hébergée sur MongoDB Atlas;
- une configuration par variables d’environnement, sans secret dans le dépôt;
- un build de production React servi par Express;
- les tests backend et les guides d’installation et de déploiement.

## 2. Architecture MERN

```text
Navigateur
    |
    | HTTPS
    v
Azure App Service (Linux, Node.js)
    |-- Express sert client/dist (interface React)
    |-- /api/health
    |-- /api/checkpoints (CRUD)
    |
    | MONGODB_URI (paramètre secret)
    v
MongoDB Atlas
```

Le frontend et l’API sont servis par la même application en production. En développement, Vite sert l’interface et transmet les requêtes `/api` au serveur Express local.

## 3. Préparation et exécution locale

Prérequis : Node.js 20 ou 22 et npm.

Depuis la racine du projet, dans PowerShell :

```powershell
npm install
npm install --prefix client
npm install --prefix server
npm test
npm run build
```

Pour lancer le serveur de développement :

```powershell
npm start --prefix server
```

Dans un second terminal :

```powershell
npm run dev --prefix client
```

Ouvrir `http://localhost:5173`. Vite transmet les appels API vers `http://localhost:3000`.

Sans `MONGODB_URI`, l’API démarre mais retourne explicitement un état non connecté et un statut HTTP 503 pour les opérations de données. Elle ne simule pas une sauvegarde. Avec une URI Atlas configurée, les opérations CRUD lisent et enregistrent les documents MongoDB.

## 4. Configuration de MongoDB Atlas

1. Créer un compte Atlas et un projet, puis créer un cluster adapté au travail (un niveau gratuit disponible peut suffire pour une démonstration).
2. Créer un utilisateur de base de données réservé à l’application; ne pas utiliser le compte propriétaire du projet.
3. Configurer **Network Access** pour autoriser uniquement les adresses nécessaires. Éviter une règle ouverte à toutes les adresses (`0.0.0.0/0`) lorsqu’une plage plus restrictive est possible.
4. Copier l’URI dans la page de connexion du cluster et remplacer les valeurs entre chevrons par les valeurs réelles.
5. Pour le développement local, définir `MONGODB_URI` dans l’environnement du terminal (par exemple avec `$env:MONGODB_URI="..."` dans PowerShell). Le serveur ne charge pas automatiquement les fichiers `.env`; ne pas supposer qu’un fichier local est pris en compte.

Exemple de forme (valeurs fictives) :

```text
mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>.mongodb.net/<base>?retryWrites=true&w=majority
```

Le modèle `Checkpoint` contient un titre, une description, un statut, un ordre et des dates de création/modification. La base reste vide au démarrage; les exemples affichés dans l’interface sont pédagogiques et ne sont pas insérés automatiquement.

## 5. Build de production

La commande demandée pour compiler l’interface est :

```powershell
npm run build
```

Elle produit `client/dist`. En production, Express sert ce dossier et renvoie la page React pour les routes frontend. L’API est exposée sous `/api`; aucun serveur frontend séparé n’est nécessaire sur App Service.

## 6. Création et configuration d’Azure App Service

Avec un compte Azure et les autorisations nécessaires :

1. Dans le portail Azure, choisir **Créer une ressource > Web > Application Web**.
2. Choisir un groupe de ressources, un nom d’application disponible, Linux et Node.js 20 ou 22.
3. Sélectionner la région et le niveau tarifaire requis. Vérifier les coûts avant de créer la ressource.
4. Dans **Configuration > Paramètres de l’application** (ou **Environment variables** selon le portail), ajouter :
   - `MONGODB_URI` : URI réelle du cluster Atlas, enregistrée comme paramètre secret;
   - `PORT` : laisser Azure fournir le port si possible; le serveur utilise `process.env.PORT` et a un port local par défaut;
   - `WEBSITE_NODE_DEFAULT_VERSION` : `~20` si la configuration de la plateforme le requiert.
5. Enregistrer les paramètres et redémarrer l’application.

Ne jamais placer l’URI réelle dans le code, dans le dépôt Git, dans une capture d’écran ou dans des journaux partagés.

## 7. Source et publication

Le **Centre de déploiement** permet de relier un dépôt pris en charge, par exemple GitHub, afin de publier les changements. Pour une livraison fiable, la construction doit installer les dépendances des deux sous-projets, construire React, tester l’API et publier le projet complet avec `client/dist`. Les commandes utilisées sont :

```text
npm install --prefix client
npm install --prefix server
npm run build
npm test
```

Configurer le démarrage du service avec :

```text
npm start
```

La commande racine démarre Express (`node src/index.js` dans le dossier `server`). Si la plateforme demande une commande de démarrage explicite, utiliser `npm start --prefix server`.

Une autre option est de générer un package de déploiement contenant les fichiers serveur, `client/dist` et les manifestes npm, puis de le publier depuis le Centre de déploiement ou avec la méthode de publication approuvée par l’enseignant. Le dépôt ne contient pas les dépendances installées (`node_modules`).

## 8. Vérification après publication

Remplacer `<nom-application>` par le nom choisi dans Azure :

```text
https://<nom-application>.azurewebsites.net/
https://<nom-application>.azurewebsites.net/api/health
https://<nom-application>.azurewebsites.net/api/checkpoints
```

Vérifier ensuite depuis l’interface :

1. La page s’affiche en HTTPS.
2. L’état MongoDB indique « connectée ».
3. Ajouter un point de contrôle, actualiser la page et vérifier qu’il est toujours présent.
4. Modifier son statut, puis le supprimer.
5. Consulter les journaux App Service et confirmer qu’aucune chaîne de connexion complète n’y apparaît.

Si Atlas n’est pas joignable, vérifier l’utilisateur, l’URI, l’encodage des caractères spéciaux du mot de passe et les règles réseau Atlas. L’endpoint de santé expose l’état de la connexion; les routes de données répondent 503 tant que MongoDB n’est pas disponible.

## 9. Tests réalisés et limites

Vérifications locales :

- `npm test` : 2 tests backend réussis; ils vérifient l’état sans base et le refus explicite des opérations CRUD lorsque MongoDB n’est pas connecté.
- `npm run build` : compilation TypeScript et build Vite réussies.
- L’API et l’interface ont été testées localement; les routes métier nécessitent une URI MongoDB réelle pour vérifier la persistance.

Le déploiement réel n’a pas été effectué : il nécessite un compte Azure, un cluster Atlas, leurs autorisations et la configuration secrète de l’URI. Aucun compte, ressource cloud, coût ou secret n’a été créé dans le cadre de ce projet.

## 10. Fichiers utiles

- [Guide du projet](./README.md)
- [Guide détaillé de déploiement](./DEPLOYMENT.md)
- [Exemple de configuration serveur](./server/.env.example)
- [API Express](./server/src/app.js)
- [Interface React](./client/src/App.tsx)
