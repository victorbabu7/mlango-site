# Mlango : Business & ICT Liaison

## Voir le site
Ouvrez le dossier dans VS Code, puis ouvrez `public/index.html` dans le navigateur
(ou utilisez l'extension "Live Server").

## Mettre sur GitHub
Créez d'abord un dépôt VIDE nommé `mlango-site` sur github.com, puis dans le terminal :

    git init
    git add .
    git commit -m "Premiere version du site Mlango"
    git branch -M main
    git remote add origin https://github.com/victorbabu7/mlango-site.git
    git push -u origin main

## Publier avec Firebase Hosting
Créez un projet sur https://console.firebase.google.com, puis (Node.js requis) :

    npm install -g firebase-tools
    firebase login
    firebase use --add
    firebase deploy --only hosting,firestore:rules

`firebase use --add` vous demande de choisir votre projet.
Ne lancez pas `firebase init` : `firebase.json` est déjà prêt.

## Modifier
- Textes : `public/index.html` (français dans la balise, anglais dans `data-en`)
- Couleurs : début de `public/style.css` (polices dans `public/fonts`) (polices dans `public/fonts`) (polices dans `public/fonts`) (polices dans `public/fonts`) (polices dans `public/fonts`)
- Numéro, e-mail, liste des services : début de `public/script.js` (et `index.html`)

## Activer la messagerie (console Firebase, une seule fois)
1. Paramètres du projet > Vos applications : ajoutez une application **Web**.
2. Authentication > Méthode de connexion : activez **Anonyme** et **E-mail/Mot de passe**.
3. Authentication > Utilisateurs : ajoutez VOTRE compte (e-mail + mot de passe fort). Copiez son **UID**.
4. Firestore Database : créez la base (mode production).
5. Dans Firestore, créez la collection `admins`, avec un document dont l'identifiant est votre UID
   (un champ quelconque, par exemple `nom: "Victor"`).
6. Déployez : `firebase deploy --only hosting,firestore:rules`

Vos messages : `https://VOTRE-SITE.web.app/admin.html`
Les alertes ne fonctionnent que si cette page reste ouverte.
La messagerie ne fonctionne pas en ouvrant les fichiers directement : il faut le site déployé
(ou `firebase serve`).
