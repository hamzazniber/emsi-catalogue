# Welcome to your Expo app 👋

## Atelier 1 — Commandes et carte GPS

Utilisez Node.js 24 ou supérieur et un réseau Wi-Fi de confiance. Ce serveur de TP accepte les commandes sans authentification, en HTTP. La carte et les données de consultation sont réservées au PC qui exécute le serveur.

1. Lancez `npm run backend` et ouvrez [la carte sur le PC](http://localhost:3000/carte).
2. En mode LAN, le téléphone utilise par défaut l’hôte Expo sur le port 3000. En mode tunnel, indiquez l’adresse IPv4 Wi-Fi du PC dans `.env.local`, par exemple `EXPO_PUBLIC_API_URL=http://192.168.4.20:3000`. Mettez cette valeur à jour si le PC change de réseau. Le tunnel Expo ne transporte pas les requêtes vers le serveur du TP.
3. Dans un autre terminal, lancez `npx expo start`. Sur le même Wi-Fi, passez une commande avec la localisation puis cliquez sur **Actualiser** dans la carte. Sélectionnez la commande pour afficher son repère. La ville dépend du géocodage et le fond de carte nécessite Internet.
4. Refusez la localisation puis commandez de nouveau. Le serveur enregistre la commande sans repère. Si le serveur est arrêté, le panier est conservé.

Les nouvelles commandes sont enregistrées dans `backend/commandes.db`. Les suppressions depuis le téléphone concernent uniquement la copie locale. Les anciennes commandes locales restent sur le téléphone. Pour tester le serveur sans modifier les données, lancez `node --test backend/server.test.js`.

## Atelier 2 — Scanner un produit

Sur le PC, ouvrez [les étiquettes](http://localhost:3000/etiquettes) avec le serveur lancé. Imprimez-les ou scannez-les directement à l’écran. Le bouton **Scanner un QR code** se trouve en haut du catalogue après connexion.

Sur le téléphone, autorisez la caméra et visez une étiquette. Le scanner accepte `EMSI-PRODUIT:ART003` et la forme numérique `EMSI-PRODUIT:3`. La fiche présente une illustration du produit et son prix TTC. En cas de problème de connexion, elle indique que le prix vient du catalogue local.

Choisissez la quantité puis appuyez sur **Ajouter au panier** pour confirmer. **Scanner un autre produit** relance la caméra sans modifier le panier. Après confirmation, utilisez **Voir le panier** pour vérifier les quantités.

Vérifiez le badge du panier et testez un QR de site web. Un code invalide ne doit ni ouvrir le site ni modifier le panier. En cas de refus de la caméra, l’ajout manuel reste disponible dans le catalogue.

## Historique local des commandes

1. Connectez-vous, ajoutez un article au panier et ouvrez l’onglet **Panier**.
2. Appuyez sur **Enregistrer la commande**. Le panier se vide après l’écriture et l’écran **Commandes sauvegardées** affiche la confirmation.
3. Fermez et relancez l’application, reconnectez-vous avec le même compte, puis rouvrez **Commandes sauvegardées** depuis le menu. Vérifiez que la commande est toujours visible. Supprimez-la et relancez l’application pour vérifier que la suppression persiste.

Sur le Web, le serveur de développement Expo fournit les en-têtes nécessaires à SQLite. Un hébergement Web externe doit aussi fournir `Cross-Origin-Embedder-Policy: credentialless` et `Cross-Origin-Opener-Policy: same-origin`.

### Question de réflexion

Redux conserve le panier en mémoire et permet à plusieurs écrans de réagir à ses changements. Cet état disparaît au redémarrage sans mécanisme de persistance. SQLite conserve les commandes sur l’appareil et permet de les interroger, de les trier ou de les supprimer par identifiant. AsyncStorage convient aux petites données clé-valeur, comme une préférence de thème ou l’état d’un écran d’accueil.

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
