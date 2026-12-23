// Textes de l'interface. Même clé dans les deux langues (vérifié par timer.test.js).
export const TEXTS = {
  fr: {
    counter: 'Compteur', minusOne: 'Moins un', plusOne: 'Plus un', holdReset: 'Maintenir pour remettre à 0',
    modeGroup: 'Mode du timer', chrono: 'Chrono', minuteur: 'Minuteur', tabata: 'Tabata',
    cap: 'Time cap', duration: 'Durée', work: 'Travail', rest: 'Repos', rounds: 'Rounds',
    minutes: 'minutes', seconds: 'secondes', less: 'moins', more: 'plus',
    noCap: 'Sans time cap', lastTime: 'Dernier temps : ', lastSplits: 'Derniers splits',
    clear: 'Effacer', removeSplit: 'Effacer le split',
    delay: 'Départ', noDelay: 'Direct', other: 'Autre', otherDelay: 'Autre délai, en secondes',
    start: 'Démarrer', stop: 'Stop', back: 'Retour', pause: 'Pause', resume: 'Reprendre',
    prep: 'Démarre dans', done: 'Terminé', paused: 'En pause',
    mute: 'Couper le son', unmute: 'Activer le son', switchLang: 'Switch to English',
    share: 'Partager l\'appli', scan: 'Scanner ce code avec un téléphone', qrAlt: 'QR code qui ouvre l\'appli',
    send: 'Envoyer le lien', copy: 'Copier le lien', copied: 'Lien copié', close: 'Fermer',
    stats: 'Statistiques de visite sans cookies',
  },
  en: {
    counter: 'Counter', minusOne: 'Minus one', plusOne: 'Plus one', holdReset: 'Hold to reset',
    modeGroup: 'Timer mode', chrono: 'Stopwatch', minuteur: 'Timer', tabata: 'Tabata',
    cap: 'Time cap', duration: 'Duration', work: 'Work', rest: 'Rest', rounds: 'Rounds',
    minutes: 'minutes', seconds: 'seconds', less: 'less', more: 'more',
    noCap: 'No time cap', lastTime: 'Last time: ', lastSplits: 'Last splits',
    clear: 'Clear', removeSplit: 'Delete split',
    delay: 'Delay', noDelay: 'None', other: 'Other', otherDelay: 'Other delay, in seconds',
    start: 'Start', stop: 'Stop', back: 'Back', pause: 'Pause', resume: 'Resume',
    prep: 'Starts in', done: 'Done', paused: 'Paused',
    mute: 'Mute', unmute: 'Unmute', switchLang: 'Passer en français',
    share: 'Share the app', scan: 'Scan this code with a phone', qrAlt: 'QR code that opens the app',
    send: 'Send the link', copy: 'Copy the link', copied: 'Link copied', close: 'Close',
    stats: 'Visit statistics without cookies',
  },
};

// Dessinés en SVG : Windows n'affiche pas les emojis drapeaux.
export const FLAGS = {
  fr: '<svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#fff" d="M0 0h60v40H0z"/><path fill="#0055a4" d="M0 0h20v40H0z"/><path fill="#ef4135" d="M40 0h20v40H40z"/></svg>',
  en: '<svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/></svg>',
};
