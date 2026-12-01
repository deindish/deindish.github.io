// Texte für Deutsch und Englisch.
const dict = {
  de: {
    tagline: 'Euer Essen. Nur für euch zwei.',
    sendCode: 'Code per E‑Mail senden',
    codeSent: 'Wir haben dir einen Code an <b>{email}</b> geschickt. Schau auch im Spam-Ordner nach.',
    codeLabel: 'Code aus der E‑Mail',
    signIn: 'Anmelden',
    resend: 'Neuen Code senden',
    codeResent: 'Neuer Code ist unterwegs.',
    otherEmail: 'Andere E‑Mail',
    codeWrong: 'Der Code stimmt nicht oder ist abgelaufen.',
    rateLimit: 'Zu viele Versuche. Bitte warte ein paar Minuten.',
    offline: 'Keine Verbindung. Bist du online?',
    alreadyPaired: 'Du bist schon mit jemandem verbunden.',
    error: 'Fehler:',
    mailFailed: 'Die E‑Mail konnte nicht gesendet werden. Bitte versuch es später nochmal.',
    backToLogin: 'Zurück zur Anmeldung',
    leaveDemo: 'Demo beenden',
    aiSoon: 'KI-Rezepte kommen bald dazu.',
    aiOn: 'aktiv',
    delete: 'Löschen',
    deleteConfirm: 'Diesen Post wirklich löschen?',
    yourName: 'Dein Name',
    namePh: 'z. B. Alex',
    email: 'E‑Mail',
    emailPh: 'du@beispiel.de',
    sendLink: 'Anmeldelink senden',
    loginHint: 'Kein Passwort nötig. Du bekommst einen Code per E‑Mail.',
    startDemo: 'Demo starten',
    demoLoginHint: 'Noch im Demo-Modus: Die E‑Mail wird erst gebraucht, wenn Supabase verbunden ist.',
    tryDemo: 'Demo ansehen',
    demoMode: 'Demo-Modus',
    demoBanner: '<b>Demo-Modus:</b> Testdaten, nur auf diesem Gerät gespeichert.',

    pairTitle: 'Verbinde dich',
    pairSub: 'DeinDish ist nur für zwei. Lade deine Person ein oder tritt mit ihrem Code bei.',
    createInvite: 'Einladung erstellen',
    inviteTitle: 'Dein Einladungscode',
    inviteText: 'Schick diesen Code an deine Person. Sobald sie beitritt, ist euer DeinDish geschlossen.',
    share: 'Code teilen',
    shareText: 'Komm zu mir auf DeinDish! Mein Code: {code}',
    waiting: 'Warte auf deine Person …',
    simulateJoin: 'Demo: Beitritt simulieren',
    or: 'oder',
    haveCode: 'Ich habe einen Code',
    join: 'Beitreten',
    codeInvalid: 'Dieser Code passt leider nicht.',

    feed: 'Feed',
    cookbook: 'Kochbuch',
    newPost: 'Neu',
    profile: 'Profil',
    withPartner: 'mit {name}',
    today: 'Heute',
    yesterday: 'Gestern',
    you: 'Du',
    emptyFeedTitle: 'Noch ganz leer hier',
    emptyFeedText: 'Was gibt es heute bei dir? Teile dein erstes Gericht.',
    comments: '{n} Kommentare',
    comment1: '1 Kommentar',
    save: 'Nachkochen',
    saved: 'Gemerkt',

    whatIsIt: 'Was ist das?',
    aiBy: 'KI-Rezept',
    ingredients: 'Zutaten',
    nutrition: 'Nährwerte pro Portion',
    approx: 'ca.',
    protein: 'Eiweiß',
    carbs: 'Kohlenhydrate',
    fat: 'Fett',
    nutritionNote: 'Grobe Schätzung der KI anhand des Fotos, keine genauen Angaben.',
    steps: 'Zubereitung',
    minutes: '{n} Min.',
    servings: '{n} Portionen',
    diff_easy: 'Einfach',
    diff_medium: 'Mittel',
    diff_hard: 'Anspruchsvoll',
    aiPendingTitle: 'KI-Rezept folgt',
    aiPendingText: 'Sobald Gemini verbunden ist, erkennt DeinDish das Gericht und schreibt ein Rezept dazu.',
    aiWorkingTitle: 'KI kocht gerade …',
    aiWorkingText: 'Gemini erkennt das Gericht und schreibt das Rezept. Das dauert meist nur ein paar Sekunden.',
    aiErrorTitle: 'Rezept konnte nicht erstellt werden',
    aiErrorText: 'Bei der KI ist etwas schiefgelaufen. Du kannst es nochmal versuchen.',
    aiNotFoodTitle: 'Kein Gericht erkannt',
    aiNotFoodText: 'Auf dem Foto hat die KI kein Essen gefunden.',
    aiRetry: 'KI-Rezept erneut erstellen',
    aiNote: 'Automatisch erstellt. Mengen und Schritte sind ein Vorschlag.',
    commentPh: 'Schreib etwas …',
    cookedIt: 'Hab ich nachgekocht',
    cookedReply: 'Nachgekocht: {dish}',
    noComments: 'Noch keine Kommentare.',

    newTitle: 'Neues Gericht',
    pickTitle: 'Was gibt es heute?',
    pickText: 'Mach ein Foto oder wähl eins aus der Galerie.',
    camera: 'Kamera',
    gallery: 'Galerie',
    captionLabel: 'Dein Text (optional)',
    captionPh: 'z. B. Sonntagsessen, endlich mal ohne Stress …',
    aiToggle: 'KI-Rezept erstellen',
    aiToggleSub: 'Gericht erkennen und Rezept zum Nachkochen schreiben',
    post: 'Teilen',
    posting: 'Wird geteilt …',
    replyTo: 'Antwort auf {name}s {dish}',
    posted: 'Geteilt! {name} sieht es jetzt.',
    imgError: 'Das Bild konnte nicht geladen werden.',
    storageFull: 'Der Demo-Speicher ist voll. Setz die Demo im Profil zurück.',

    toCook: 'Will ich kochen',
    cooked: 'Nachgekocht',
    emptySavedTitle: 'Noch nichts gemerkt',
    emptySavedText: 'Tipp bei einem Gericht auf „Nachkochen“, dann landet es hier.',
    emptyCookedTitle: 'Noch nichts nachgekocht',
    emptyCookedText: 'Hast du etwas nachgekocht? Teile es als Antwort auf den Post.',
    from: 'von {name}',

    posts: 'Gerichte',
    together: 'Tage',
    cookedCount: 'nachgekocht',
    language: 'Sprache',
    connection: 'Verbindung',
    aiProvider: 'KI-Rezepte',
    aiOff: 'noch nicht verbunden',
    resetDemo: 'Demo zurücksetzen',
    resetConfirm: 'Alle Demo-Daten löschen und neu starten?',
    signOut: 'Abmelden',
    version: 'Version',
    back: 'Zurück',
    install: 'App installieren'
  },
  en: {
    tagline: 'Your food. Just for the two of you.',
    sendCode: 'Email me a code',
    codeSent: 'We sent a code to <b>{email}</b>. Check your spam folder too.',
    codeLabel: 'Code from the email',
    signIn: 'Sign in',
    resend: 'Send new code',
    codeResent: 'A new code is on its way.',
    otherEmail: 'Different email',
    codeWrong: 'The code is wrong or has expired.',
    rateLimit: 'Too many attempts. Please wait a few minutes.',
    offline: 'No connection. Are you online?',
    alreadyPaired: 'You are already connected with someone.',
    error: 'Error:',
    mailFailed: 'The email could not be sent. Please try again later.',
    backToLogin: 'Back to sign-in',
    leaveDemo: 'Leave demo',
    aiSoon: 'AI recipes are coming soon.',
    aiOn: 'active',
    delete: 'Delete',
    deleteConfirm: 'Really delete this post?',
    yourName: 'Your name',
    namePh: 'e.g. Alex',
    email: 'Email',
    emailPh: 'you@example.com',
    sendLink: 'Send sign-in link',
    loginHint: 'No password needed. We email you a code.',
    startDemo: 'Start demo',
    demoLoginHint: 'Demo mode: the email is only needed once Supabase is connected.',
    tryDemo: 'View demo',
    demoMode: 'Demo mode',
    demoBanner: '<b>Demo mode:</b> sample data, stored only on this device.',

    pairTitle: 'Connect',
    pairSub: 'DeinDish is for two people only. Invite your person or join with their code.',
    createInvite: 'Create invite',
    inviteTitle: 'Your invite code',
    inviteText: 'Send this code to your person. Once they join, your DeinDish is closed.',
    share: 'Share code',
    shareText: 'Join me on DeinDish! My code: {code}',
    waiting: 'Waiting for your person …',
    simulateJoin: 'Demo: simulate joining',
    or: 'or',
    haveCode: 'I have a code',
    join: 'Join',
    codeInvalid: 'That code does not match.',

    feed: 'Feed',
    cookbook: 'Cookbook',
    newPost: 'New',
    profile: 'Profile',
    withPartner: 'with {name}',
    today: 'Today',
    yesterday: 'Yesterday',
    you: 'You',
    emptyFeedTitle: 'Nothing here yet',
    emptyFeedText: 'What are you eating today? Share your first dish.',
    comments: '{n} comments',
    comment1: '1 comment',
    save: 'Cook this',
    saved: 'Saved',

    whatIsIt: 'What is it?',
    aiBy: 'AI recipe',
    ingredients: 'Ingredients',
    nutrition: 'Nutrition per serving',
    approx: '~',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    nutritionNote: 'Rough AI estimate based on the photo, not exact values.',
    steps: 'Method',
    minutes: '{n} min',
    servings: '{n} servings',
    diff_easy: 'Easy',
    diff_medium: 'Medium',
    diff_hard: 'Advanced',
    aiPendingTitle: 'AI recipe coming',
    aiPendingText: 'Once Gemini is connected, DeinDish recognises the dish and writes a recipe for it.',
    aiWorkingTitle: 'AI is cooking …',
    aiWorkingText: 'Gemini is recognising the dish and writing the recipe. This usually takes a few seconds.',
    aiErrorTitle: 'Could not create the recipe',
    aiErrorText: 'Something went wrong with the AI. You can try again.',
    aiNotFoodTitle: 'No dish recognised',
    aiNotFoodText: 'The AI could not find any food in this photo.',
    aiRetry: 'Create AI recipe again',
    aiNote: 'Generated automatically. Amounts and steps are suggestions.',
    commentPh: 'Write something …',
    cookedIt: 'I cooked this',
    cookedReply: 'Cooked it: {dish}',
    noComments: 'No comments yet.',

    newTitle: 'New dish',
    pickTitle: 'What are you eating?',
    pickText: 'Take a photo or choose one from your gallery.',
    camera: 'Camera',
    gallery: 'Gallery',
    captionLabel: 'Your text (optional)',
    captionPh: 'e.g. Sunday dinner, finally stress-free …',
    aiToggle: 'Create AI recipe',
    aiToggleSub: 'Recognise the dish and write a recipe to cook it',
    post: 'Share',
    posting: 'Sharing …',
    replyTo: "Reply to {name}'s {dish}",
    posted: 'Shared! {name} can see it now.',
    imgError: 'Could not load the image.',
    storageFull: 'Demo storage is full. Reset the demo in your profile.',

    toCook: 'Want to cook',
    cooked: 'Cooked',
    emptySavedTitle: 'Nothing saved yet',
    emptySavedText: 'Tap “Cook this” on a dish and it will show up here.',
    emptyCookedTitle: 'Nothing cooked yet',
    emptyCookedText: 'Cooked something? Share it as a reply to the post.',
    from: 'by {name}',

    posts: 'dishes',
    together: 'days',
    cookedCount: 'cooked',
    language: 'Language',
    connection: 'Connection',
    aiProvider: 'AI recipes',
    aiOff: 'not connected yet',
    resetDemo: 'Reset demo',
    resetConfirm: 'Delete all demo data and start over?',
    signOut: 'Sign out',
    version: 'Version',
    back: 'Back',
    install: 'Install app'
  }
};

let lang = (() => {
  try {
    const saved = localStorage.getItem('dd.lang');
    if (saved === 'de' || saved === 'en') return saved;
  } catch { /* ignore */ }
  return (navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
})();

export function getLang() { return lang; }

export function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  try { localStorage.setItem('dd.lang', l); } catch { /* ignore */ }
}

export function t(key, vars = {}) {
  let s = dict[lang][key] ?? dict.de[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// Liefert bei zweisprachigen Inhalten ({de, en}) die passende Sprache.
export function pick(v) {
  if (v && typeof v === 'object' && !Array.isArray(v)) return v[lang] ?? v.de ?? v.en;
  return v;
}

export function relTime(ts) {
  const diff = (ts - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(0, 'second');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}

export function dayLabel(ts) {
  const d = new Date(ts); const now = new Date();
  const startOf = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (days === 0) return t('today');
  if (days === 1) return t('yesterday');
  return d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });
}

export function timeOfDay(ts) {
  return new Date(ts).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
}

setLang(lang);
