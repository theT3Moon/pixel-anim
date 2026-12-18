# PIXEL·ANIM — PWA + APK Android

## Contenu
```
index.html               application (fichier unique)
manifest.webmanifest     manifeste PWA (icônes, captures, mode standalone)
sw.js                    service worker : hors ligne, stale-while-revalidate
icons/                   any 192/512, maskable 192/512, apple-touch, favicon
screenshots/             captures narrow/wide (boîte d'installation enrichie)
.nojekyll                indispensable sur GitHub Pages (sinon les dossiers en « . » sont ignorés)
```
Tous les chemins sont relatifs : le dossier fonctionne à la racine d'un domaine ou dans un sous-dossier.

## Étape 1 — PWA (installable, hors ligne)
1. Héberger le dossier en **HTTPS** (GitHub Pages, ou un sous-dossier de ton domaine).
   En `file://`, l'app marche mais le service worker est désactivé : aucune installation possible.
2. Ouvrir l'URL dans Chrome Android → menu ⋮ → **Installer l'application**.
   Chrome génère un WebAPK : icône, plein écran, fonctionne sans réseau.
3. Mises à jour : modifier les fichiers **et** incrémenter `VERSION` dans `sw.js`.

## Étape 2 — APK / AAB (Trusted Web Activity) via PWABuilder
1. Sur https://www.pwabuilder.com : coller l'URL de l'étape 1 → **Package for stores** → **Android**.
2. Options recommandées :
   - Package ID : `com.treeskulltown.pixelanim` (définitif, ne plus le changer ensuite)
   - App name / Launcher name : `PIXEL·ANIM`
   - Display mode : `standalone` · Status bar / nav bar : `#0e0e11`
   - Signing key : **New** (PWABuilder génère la clé) — puis **conserver le zip** :
     la clé `signing.keystore` + mots de passe sont nécessaires pour toute mise à jour.
3. Le zip contient : `*.apk` (installation directe, partage), `*.aab` (Play Store) et `assetlinks.json`.
4. **Digital Asset Links** (supprime la barre d'URL dans l'app) :
   publier le `assetlinks.json` fourni à **la racine du domaine** :
   `https://<domaine>/.well-known/assetlinks.json`
   - Domaine perso : dossier `.well-known/` à la racine du site.
   - GitHub Pages projet (`<user>.github.io/<repo>/`) : la racine est le site utilisateur →
     le fichier va dans le dépôt `<user>.github.io`, dossier `.well-known/`, avec un `.nojekyll`.
   - Si tu publies via Google Play App Signing, ajouter aussi l'empreinte SHA-256 de la clé
     de signature Play (Play Console → Intégrité de l'app) dans `sha256_cert_fingerprints`.
5. Installer l'APK : l'envoyer sur le téléphone → l'ouvrir → autoriser « sources inconnues ».
   Vérifier : pas de barre d'URL = Asset Links OK.

## Notes techniques
- En TWA, l'app tourne dans Chrome : téléchargements (GIF/WebM/PNG), partage natif,
  localStorage et ouverture de fichiers .json fonctionnent sans modification.
- Le contenu se met à jour par le web (redéployer + incrémenter `VERSION`) ;
  l'APK n'est à régénérer que si le manifeste (nom, icônes, couleurs) change.
- Play Store : vérifier que le paquet généré cible le niveau d'API exigé par Google au moment de la publication.
