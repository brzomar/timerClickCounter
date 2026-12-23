# WOD Timer

Appli web de sport (timer + compteur au clic) pour les WOD, utilisée surtout sur téléphone Android.
L'utilisateur parle français : interface, commits et réponses en français.

- En ligne : https://brzomar.github.io/timerClickCounter/ (GitHub Pages, branche `main`, racine, URL sensible à la casse)
- Dépôt **public** : `brzomar/timerClickCounter`. Pousser sur `main` publie le site : demander avant chaque push.

## Code
HTML, CSS et modules JS sans framework, dépendance ni build. Chemins relatifs uniquement (site servi dans un sous-dossier).

- `timer.js` : logique pure (phases, temps, pause), basée sur l'horodatage, jamais sur un cumul de ticks. Testée par `timer.test.js`.
- `app.js` : interface, compteur, sons, vibration, Wake Lock, stockage.
- `i18n.js` : textes FR et EN et drapeaux SVG. Tout texte affiché passe par `t('clé')`, `data-text` ou `data-label`.
- `sw.js` : hors ligne. Répond depuis le cache puis rafraîchit : **une modification n'apparaît qu'au 2e chargement**, en local aussi. Ajouter tout nouveau fichier de l'appli à `FILES`.
- `localStorage` est partagé avec les autres sites de `brzomar.github.io` : garder le préfixe `wod.`.

- Visites : GoatCounter, compte `wodtimer` (https://wodtimer.goatcounter.com), script en fin de `index.html`. Pas de Google Analytics : il imposerait un bandeau de consentement.

## Choix de l'utilisateur, à conserver
- En-tête : nom de l'appli, puis partage, drapeau et son (seul le son reste pendant le WOD). En paysage, dans la colonne du compteur.
- En-tête et compteur sur 1/3 de l'écran, timer sur 2/3 (1/5 essayé, puis abandonné). Boutons − et + de même taille, de part et d'autre du compteur (en paysage : sous le compteur).
- Bouton drapeau FR/EN : montre la langue affichée, français par défaut, choix mémorisé.
- Bouton de partage : fenêtre avec le QR code (`partage/qr-code.svg`), envoi et copie du lien. Si l'adresse change, refaire le QR code et `APP_URL`.
- Modes Chrono, Minuteur, Tabata. Pas d'EMOM pour l'instant.
- Délai de départ en barre de choix (Direct, 5, 10, 20 s, Autre de 1 à 99 ; 10 s par défaut), pas d'interrupteur ; non compté dans le temps du WOD.
- Splits en Chrono : temps du split et temps cumulé, conservés après Stop avec le dernier temps. Chaque split s'efface par sa croix (son temps revient au suivant) ; « Effacer » après Stop retire le dernier temps et tous les splits.
- Saisie directe des valeurs dans les trois modes, rounds du Tabata compris.
- Remise à zéro du compteur : pastille « Maintenir pour remettre à 0 » sous la rangée − chiffres +, toujours sur une seule ligne, à maintenir 0,8 s (les chiffres aussi). L'utilisateur a refusé le simple label (trop peu visible) et le texte court « Remise à 0 ».

## Commandes
- Tests : `node --test`
- Serveur local : configuration `wod` de `.claude/launch.json` (non versionné), sur http://localhost:8123/timerClickCounter/
- Vérifier le rendu en 320×568, 375×812 et 740×340 : rien ne doit déborder.

## Android (Play Store)
Trusted Web Activity dans `android/` : elle affiche le site en ligne, donc modifier le site suffit à mettre l'appli à jour. Étapes détaillées dans `android/README.md`, fiche dans `store/`.

- Pas de Java ni de SDK Android sur le PC : tout est compilé par `.github/workflows/android.yml` (APK de test, AAB, puis test de lancement sur émulateur). `versionCode` = numéro d'exécution.
- Ne pas retirer `ManageDataLauncherActivity` du manifeste : sans elle, `androidbrowserhelper` 2.8.0 plante à chaque lancement.
- Identifiant `io.github.brzomar.wodtimer` : définitif une fois l'appli créée dans la Play Console.
- Clé d'envoi dans `~/wod-timer-cle`, hors du dépôt, et dans les secrets GitHub `KEYSTORE_BASE64` et `KEYSTORE_PASSWORD`. Ne jamais la lire, l'afficher ni la versionner.
- Ne pas écrire « CrossFit » dans la fiche du store ni dans l'appli Android (marque déposée).

### Publication en pause (décision du 22 décembre 2026)
L'utilisateur ne veut pas payer le compte Play Console (environ 25 $) ni le compte Apple (environ 99 $ par an). Il partage le lien du site, installable depuis le navigateur, et éventuellement l'APK. Ne pas relancer la publication sur un store sans qu'il le demande.

Si un jour il reprend :
1. Utilisateur : compte Play Console, fiche, envoi de l'AAB signé, test fermé (12 testeurs pendant 14 jours).
2. Avec l'empreinte SHA-256 de la clé de signature d'application : ajouter `.nojekyll` et `.well-known/assetlinks.json` au dépôt `brzomar/brzomar.github.io` (son portfolio) pour retirer la barre d'adresse.
