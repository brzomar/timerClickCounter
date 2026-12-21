# Version Android (Play Store)

L'appli Android ouvre `https://brzomar.github.io/timerClickCounter/` en plein écran (Trusted Web Activity).
Modifier le site met donc l'appli à jour, sans nouvel envoi. GitHub Actions la compile, rien à installer.

## 1. Créer la clé d'envoi (une fois)
Depuis la racine du projet : `powershell -ExecutionPolicy Bypass -File android\creer-cle.ps1`

La clé va dans `wod-timer-cle`, dans ton dossier utilisateur. Sauvegarde-la avec son mot de passe et ne la publie jamais.

## 2. Donner la clé à GitHub
Dépôt → Settings → Secrets and variables → Actions → New repository secret :
- `KEYSTORE_BASE64` : contenu de `KEYSTORE_BASE64.txt`
- `KEYSTORE_PASSWORD` : ton mot de passe

## 3. Compiler
Onglet Actions → Android → Run workflow. En bas du résultat, `wod-timer-android` contient :
- un `.apk` de test, à installer directement sur ton téléphone ;
- le `.aab` signé, à envoyer au Play Store.

## 4. Play Console
1. Créer le compte, puis l'appli (gratuite, français), et accepter la signature par Google Play.
2. Remplir la fiche avec `store/fiche-play-store.md`, puis les questionnaires de contenu.
3. Envoyer le `.aab` en test fermé. Compte personnel créé après le 13 novembre 2023 : au moins 12 testeurs inscrits pendant 14 jours d'affilée avant de demander l'accès à la production.

## 5. Retirer la barre d'adresse
Tant que le site n'est pas associé à l'appli, une barre d'adresse s'affiche en haut (c'est aussi le cas de l'APK de test).
La Play Console fournit l'empreinte SHA-256 de la clé de signature de l'appli. Dans le dépôt `brzomar.github.io`, ajouter :
- un fichier vide `.nojekyll` à la racine, sinon GitHub ignore le dossier suivant ;
- `.well-known/assetlinks.json` :

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "io.github.brzomar.wodtimer",
    "sha256_cert_fingerprints": ["EMPREINTE_SHA256"]
  }
}]
```
