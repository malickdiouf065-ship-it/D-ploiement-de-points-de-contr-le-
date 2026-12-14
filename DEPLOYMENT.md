# Déploiement Azure App Service et MongoDB Atlas

Ce guide décrit les opérations que l’utilisateur doit autoriser et exécuter avec ses propres identifiants. Aucune ressource n’est créée par ce projet.

## 1. Préparer MongoDB Atlas

1. Avec un compte Atlas autorisé, créer un projet puis un cluster gratuit ou adapté au devoir.
2. Dans **Database Access**, créer un utilisateur applicatif dédié avec uniquement les droits nécessaires.
3. Dans **Network Access**, ajouter temporairement ou de façon contrôlée les plages autorisées pour le développement. Pour App Service, ne pas utiliser `0.0.0.0/0` par défaut si des restrictions fiables sont disponibles ; utiliser les adresses Sortie du plan App Service ou Private Endpoint.
4. Dans **Databases / Connect**, copier l’URI Atlas et remplacer l’utilisateur, le mot de passe et le nom de base.
5. Ne jamais versionner la chaîne de connexion.

Exemple factice uniquement :

```text
mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>.mongodb.net/<base>?retryWrites=true&w=majority
```

La base reste vide au démarrage : l’application affiche une liste pédagogique en interface uniquement et n’insère aucune donnée au démarrage.

## 2. Préparer Azure App Service

Dans le portail Azure, avec les autorisations appropriées :

1. Créer un **App Service** Linux avec Node.js 20 ou 22.
2. Sélectionner un niveau tarifaire conforme aux règles du devoir.
3. Choisir une méthode de publication depuis un dépôt ou une conduite CI/CD.
4. Dans **Configuration > Application settings**, ajouter :
   - `MONGODB_URI` : chaîne MongoDB réelle, sans être copiée dans le dépôt
   - `PORT` : `8080` ou laisser Azure injecter `PORT`; le code lit la variable
   - `WEBSITE_NODE_DEFAULT_VERSION` : `~20` si nécessaire
5. Redémarrer l’application après modification des paramètres.

Ne pas activer des options facturant des ressources supplémentaires sans validation.

## 3. Build et publication depuis un dépôt

Commande locale utilisée pour produire le frontend :

```powershell
npm install
npm install --prefix client
npm install --prefix server
npm run build
```

Le processus de déploiement doit installer les dépendances du serveur et lancer :

```text
npm start --prefix server
```

Commande d’exécution équivalente : `node server/src/index.js`.

Pour une action CI/CD, la pipeline doit exécuter au minimum :

1. `npm install --prefix client`
2. `npm install --prefix server`
3. `npm run build`
4. `npm test --prefix server`
5. Publier le contenu complet du projet vers App Service

Si l’installation est faite avec Oryx, vérifier que `client/dist` existe avant le démarrage. Le serveur Express sert ce dossier.

## 4. Vérifications après déploiement

Remplacer `<app>` par le nom réel de l’application :

```text
https://<app>.azurewebsites.net/api/health
https://<app>.azurewebsites.net/api/checkpoints
https://<app>.azurewebsites.net/
```

Attendus :

- `/api/health` indique `database: "connectée"` avec une URI valide et accessible.
- `/api/checkpoints` renvoie `[]` dans une base vierge.
- L’écran React charge depuis `/`.
- POST/PUT/DELETE créent, modifient et suppriment un point de test.
- Les journaux App Service ne contiennent aucune chaîne MongoDB complète.

En cas d’absence d’URI ou d’échec réseau, `/api/health` reste opérationnel côté API et indique `database: "non connecté"`; les CRUD retournent `503`.

## 5. Dépannage

- **Connexion refusée Atlas** : vérifier l’utilisateur, le mot de passe encodé, le nom de base, l’adresse réseau autorisée et l’exception IP.
- **Application indisponible** : vérifier les journaux App Service, le script de démarrage, la version Node.js et l’emplacement de `client/dist`.
- **SPA inaccessible** : vérifier que le build a produit `client/dist/index.html`.
- **Erreur MongoDB** : ne placer ni mot de passe ni URI réelle dans les fichiers, journaux partagés ou captures.
