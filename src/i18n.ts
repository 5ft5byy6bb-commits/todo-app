import { useSyncExternalStore } from 'react'
import type { Achievement } from './achievements'

export type Lang = 'en' | 'de'

const STORAGE_KEY = 'todo-lang'
const LOCALES: Record<Lang, string> = { en: 'en-US', de: 'de-DE' }

// Outside a browser (tests) there is no saved choice: English.
const inBrowser = typeof window !== 'undefined'
let lang: Lang = inBrowser && localStorage.getItem(STORAGE_KEY) === 'de' ? 'de' : 'en'
if (inBrowser) document.documentElement.lang = lang
const listeners = new Set<() => void>()

export const getLang = () => lang
/** The locale used for dates and numbers in the current language. */
export const locale = () => LOCALES[lang]

export function setLang(next: Lang) {
  if (next === lang) return
  lang = next
  localStorage.setItem(STORAGE_KEY, next)
  document.documentElement.lang = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The current language; components that call this redraw when it changes. */
export const useLang = () => useSyncExternalStore(subscribe, getLang)

/** The texts in the current language. Calling it in a component makes the component follow language switches. */
export const useT = () => MESSAGES[useLang()]

/** The texts in the current language, for code outside components. */
export const getT = () => MESSAGES[lang]

const num = (n: number) => n.toLocaleString(locale())

const en = {
  lang: { switchTo: 'Deutsch', short: 'DE', label: 'Switch to German', other: 'de' as Lang },

  auth: {
    signInSub: 'Sign in to see your tasks.',
    signUpSub: "You've been invited! Pick a username and password.",
    username: 'Username',
    password: 'Password',
    newPassword: 'Password (at least 8 characters)',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    rememberMe: 'Remember me',
    signIn: 'Sign in',
    createAccount: 'Create account',
    haveAccount: 'Already have an account? Sign in',
    newHere: 'New here? Create an account',
    wrongCredentials: 'Wrong username or password.',
    offline: "Couldn't reach the server. Check your connection.",
    genericError: 'Something went wrong. Try again.',
  },

  loading: 'Loading your tasks…',
  loadError: "Couldn't load your tasks. Try again",

  intro: {
    open: 'Open Todo',
    clickHint: 'Click the logo to begin',
    tapHint: 'Tap the logo to begin',
  },

  nav: {
    today: 'Today',
    allTasks: 'All tasks',
    all: 'All',
    open: 'Open',
    completed: 'Completed',
    done: 'Done',
    achievements: 'Achievements',
    studyGuides: 'Study guides',
    about: 'About',
    info: 'Info',
    logOut: 'Log out',
    openCalendar: 'Open calendar',
    main: 'Main',
    secondary: 'Secondary',
    streak: (n: number) => `Current streak: ${n} perfect ${n === 1 ? 'day' : 'days'} in a row`,
  },

  relative: { today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday' },

  calendar: {
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    jumpToday: 'Jump to today',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    dayStatus: (open: number, done: number) => `, ${open} open, ${done} done`,
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
  },

  day: {
    pastDay: 'Past day',
    upcoming: 'Upcoming',
    prevDay: 'Previous day',
    nextDay: 'Next day',
    today: 'Today',
    addToday: 'What needs to get done today?',
    addFor: (day: string) => `Add a task for ${day}…`,
    emptyTitle: 'No tasks for this day',
    emptyHint: 'Add one above, or pick another day in the calendar.',
    pushAll: (n: number, when: string) => `Push ${n} open ${n === 1 ? 'task' : 'tasks'} to ${when}`,
    overdue: 'Overdue',
    moveAllToday: 'Move all to today',
  },

  addForm: { newTask: 'New task', add: 'Add' },

  todo: {
    toToday: 'To today',
    nextDay: 'Next day',
    moveToToday: 'Move to today',
    pushNext: 'Push to the next day',
    delete: 'Delete',
    deleteItem: (title: string) => `Delete "${title}"`,
  },

  lists: {
    all: { title: 'All tasks', subtitle: 'Everything, grouped by day', empty: 'Nothing here yet. Add your first task above.' },
    active: { title: 'Open', subtitle: 'Everything still to do', empty: 'No open tasks. Nice work.' },
    completed: { title: 'Completed', subtitle: 'Most recent days first', empty: 'No completed tasks yet.' },
    clearCompleted: 'Clear completed',
    addToday: 'Add a task for today…',
  },

  notFound: { title: 'Page not found', text: "That page doesn't exist.", back: 'Back to today' },

  about: {
    eyebrow: 'About',
    intro: 'Plan your tasks day by day. Pick a day in the calendar to see and add its tasks.',
    /** Text around the bold "Next day" label. */
    moving: [
      "Didn't finish something? Use",
      'on a task, or push all open tasks at once from the bottom of a day. Unfinished tasks from earlier days show up as overdue on today.',
    ],
    built:
      "Built with React, TypeScript, Vite and React Router. Your tasks are saved to your account, so they're the same on every device you sign in on.",
    signedIn: 'Signed in',
    admin: 'Admin',
    signOut: 'Sign out',
  },

  progress: {
    of: 'of',
    done: 'done',
    allDone: 'All done',
    affirmations: [
      'Good job',
      'Keep it up',
      'Nice work',
      "You're on a roll",
      'One step closer',
      'Well done',
      'Crushing it',
      'Great progress',
      'Look at you go',
      'Momentum',
    ],
    celebrateTitle: 'Great job, you did everything you planned',
    celebrateText: 'Every task for this day is done. Enjoy the rest of it.',
  },

  celebration: { closeHint: 'Click anywhere to close' },

  toast: { unlocked: 'Achievement unlocked' },

  streakLabel: (title: string) => `Streak milestone · ${title}`,
  streakSplashes: {
    1: ['Perfect day', 'You finished everything you planned. Every great streak starts with day one.'],
    2: ['Two in a row', "Back-to-back perfect days. You're building a habit, don't stop now."],
    3: ['Hat trick', "Three perfect days straight. That's not luck anymore, that's momentum."],
    5: ['High five', "Five days of getting everything done. Up top, you've earned it."],
    7: ['One full week', 'Seven days, zero unfinished tasks. A whole week of keeping your word to yourself.'],
    14: ['Two strong weeks', 'Fourteen days in a row. This is what real consistency looks like.'],
    30: ['One month streak', 'Thirty perfect days. This habit is officially part of who you are.'],
    60: ['Two months of gold', "Sixty days without missing a beat. You're in a league of your own."],
    90: ['Quarter-year champion', 'Ninety days in a row, a whole season of discipline. This is how champions are made.'],
    180: ['Half a year, flawless', '180 perfect days. Rare, brilliant and unbreakable, just like a diamond.'],
    365: [
      'One year. Legendary',
      'You finished every single thing you planned, every day, for an entire year. All hail the king of consistency.',
    ],
  } as Record<number, [string, string]>,

  achievementsPage: {
    eyebrow: 'Your progress',
    title: 'Achievements',
    testMode: 'Test mode (admin only):',
    testText: 'click a greyed-out achievement to unlock it.',
    testClick: 'Test mode: click to unlock',
    resetAll: 'Reset all',
    days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
    currentStreak: 'Current streak',
    bestStreak: 'Best streak',
    tasksCompleted: 'Tasks completed',
    unlocked: 'Unlocked',
    nextStreak: 'Next streak:',
    toGo: (days: string, hasStreak: boolean) =>
      `${days} to go. Finish all of today's tasks to ${hasStreak ? 'keep the streak going' : 'start a streak'}.`,
    unlockedOn: (date: string) => `Unlocked ${date}`,
    locked: 'Locked',
    groups: {
      basics: ['Getting started', 'Your first steps'],
      milestones: ['Milestones', 'Tasks completed in total'],
      streaks: ['Streaks', 'Finish every task of a day, several days in a row'],
    } as Record<Achievement['group'], [string, string]>,
  },

  guide: {
    eyebrow: 'How it works',
    title: 'What you can do',
    intro: 'A quick tour of everything Todo can do.',
    cards: [
      ['Plan day by day', 'Pick any day in the calendar to see and add its tasks. Today is always one tap away.'],
      ['Add and tick off', "Write a task, press Add, then check it off when it's done. A progress bar fills as the day gets done."],
      ['Nothing slips through', 'Not finished? Push a task to the next day, or move every open one at once. Leftovers from past days show up as overdue on today.'],
      ['Streaks and achievements', 'Finish every task of a day for a perfect day. Chain them into a streak and unlock achievements along the way.'],
      ['Swipe between days', 'On a phone, swipe left or right anywhere to jump to the next or previous day.'],
      ['One account, every device', 'Your tasks live in your account, so they match on your phone and your computer. Stay signed in with Remember me, or log out anytime.'],
      ['English and German', 'Switch the whole app between English and German whenever you like.'],
      ['Ollie, your study owl', 'Tap the owl, tell it your test date and topics, and it spreads learning and review sessions over the days before and puts them into your calendar. It can also write you an AI study guide with summaries and practice questions.'],
    ] as [string, string][],
  },

  mascot: {
    name: 'Ollie',
    open: 'Ask Ollie for a study plan',
    close: 'Close',
    hello: "Hoot! Got a test coming up? Feed me the topics and I'll plan your studying.",
    planReady: (tasks: number, days: number) =>
      `Here's my plan: ${tasks} study ${tasks === 1 ? 'session' : 'sessions'} over ${days} ${days === 1 ? 'day' : 'days'}. Shall I put it in your calendar?`,
    added: (subject: string) => `Done, it's in your calendar! Good luck${subject ? ` with ${subject}` : ''}, you've got this.`,
    subject: 'Subject or test',
    subjectPlaceholder: 'e.g. Maths',
    date: 'Test date',
    topics: 'Topics',
    topicsPlaceholder: 'One per line, e.g.\nFractions\nPercentages\nEquations',
    topicsHint: (n: number) => (n ? `${n} ${n === 1 ? 'topic' : 'topics'} to learn.` : 'Write each topic on its own line or separate them with commas.'),
    dateTooEarly: 'Pick a test date after today.',
    startsLate: (days: number) => `That's a while away. I'll start your plan ${days} days before the test.`,
    makePlan: 'Make my plan',
    back: 'Change',
    addToCalendar: 'Add to calendar',
    another: 'Plan another test',
    showPlan: 'Show me',
    useAi: 'Also write me a study guide with AI',
    useAiHint: 'Summaries, key points and practice questions for every topic.',
    myGuides: 'My study guides',
    guideWriting: "I'm writing your study guide now. It takes about a minute.",
    guideErrors: {
      not_configured: "My AI brain isn't connected yet, so no study guide this time. Your plan is saved.",
      limit: "That's enough study guides for today. Try again tomorrow!",
      failed: "I couldn't start your study guide. Your plan is saved, though.",
      too_big: 'Your files were too big for a study guide. Your plan is saved, though.',
      busy: 'The AI is very busy right now, so no study guide this time. Your plan is saved.',
    },
    openGuide: 'Open study guide',
    chooseDays: 'Choose study days',
    daysOff: (n: number) => `${n} ${n === 1 ? 'day' : 'days'} off`,
    daysTitle: 'Days until the test',
    daysHint: "Tap the days you can't study. I'll move their topics to the other days.",
    daysLast: 'Keep at least one day to study.',
    dayOff: 'Off',
    daySessions: (n: number) => `${n} study ${n === 1 ? 'session' : 'sessions'}`,
    testDay: 'Test',
    daysReset: 'Study every day',
    daysDone: 'Done',
    addFiles: 'Add files with your topics',
    filesHint: (max: number, mb: number) => `Photos of worksheets, PDFs or notes. Up to ${max} files, ${mb} MB each. Ollie fills in the topics, uses them for the study guide and then deletes them.`,
    reading: 'Ollie is reading…',
    removeFile: (name: string) => `Remove ${name}`,
    fileErrors: {
      type: 'Ollie can read photos, PDFs and text files.',
      size: 'One of the files is too big.',
      count: 'That is too many files.',
      upload: "The upload didn't work. Try again.",
      too_big: 'Together the files are too big for Ollie.',
      not_configured: "My AI brain isn't connected yet, so I can't read files.",
      busy: 'The AI is very busy right now. Try again in a minute, or type the topics instead.',
      limit: "That's enough for today. Try again tomorrow!",
      failed: "I couldn't read the files. You can type the topics instead.",
    },
    /** A study task's title; subject may be empty. */
    task: (kind: 'learn' | 'review' | 'final' | 'test', subject: string, topic: string) => {
      const text =
        kind === 'learn' ? `Learn ${topic}` : kind === 'review' ? `Review ${topic}` : kind === 'final' ? 'Final review of all topics' : ''
      if (kind === 'test') return subject ? `📝 ${subject} test` : '📝 Test'
      return subject ? `${subject}: ${text[0].toLowerCase()}${text.slice(1)}` : text
    },
  },

  studyGuides: {
    eyebrow: 'Written by Ollie',
    title: 'Study guides',
    untitled: 'Study guide',
    testOn: (date: string) => `Test on ${date}`,
    topicCount: (n: number) => `${n} ${n === 1 ? 'topic' : 'topics'}`,
    status: { pending: 'Writing…', ready: 'Ready', failed: 'Failed' },
    emptyTitle: 'No study guides yet',
    emptyText: 'Tap Ollie, enter a test and its topics, and tick the AI study guide box.',
    loadError: "Couldn't load your study guides.",
    all: 'All study guides',
    notFound: "This study guide doesn't exist anymore.",
    writingTitle: 'Ollie is writing…',
    writingText: 'Your study guide will appear here in about a minute.',
    failedTitle: 'Something went wrong',
    failedText: "Ollie couldn't write this study guide. The free AI is sometimes busy, so plan the test again in a few minutes to try once more.",
    keyPoints: 'Key points',
    example: 'Example',
    practice: 'Practice questions',
    showAnswer: 'Show answer',
    tips: 'Study tips',
    aiNote: 'Written by AI. It can make mistakes, so check anything important against your school notes.',
    delete: 'Delete study guide',
    savePdf: 'PDF',
    saveText: 'Text',
    confirmDelete: 'Delete this study guide?',
  },

  /** Title and description of an achievement. */
  achievement: (a: Achievement) => ({ title: a.title, description: a.description }),
}

export type Messages = typeof en

const DE_ACHIEVEMENTS: Record<string, [string, string?]> = {
  'first-task': ['Erster Eintrag', 'Füge deine erste Aufgabe hinzu'],
  'first-done': ['Erster Erfolg', 'Erledige deine erste Aufgabe'],
  'plan-ahead': ['Vorausplanen', 'Plane eine Aufgabe für morgen oder später'],
  'done-10': ['Macher'],
  'done-50': ['Produktiv'],
  'done-100': ['Hundert'],
  'done-500': ['Unaufhaltsam'],
  'done-1000': ['Legende'],
  'streak-1': ['Perfekter Tag', 'Erledige alle Aufgaben eines Tages'],
  'streak-2': ['Zwei am Stück'],
  'streak-3': ['Hattrick'],
  'streak-5': ['High Five'],
  'streak-7': ['Eine Woche', 'Eine ganze Woche perfekter Tage'],
  'streak-14': ['Zwei Wochen'],
  'streak-30': ['Ein Monat'],
  'streak-60': ['Zwei Monate'],
  'streak-90': ['Ein Vierteljahr'],
  'streak-180': ['Ein halbes Jahr'],
  'streak-365': ['Ein Jahr'],
}

const de: Messages = {
  lang: { switchTo: 'English', short: 'EN', label: 'Auf Englisch umstellen', other: 'en' },

  auth: {
    signInSub: 'Melde dich an, um deine Aufgaben zu sehen.',
    signUpSub: 'Du wurdest eingeladen! Wähle einen Benutzernamen und ein Passwort.',
    username: 'Benutzername',
    password: 'Passwort',
    newPassword: 'Passwort (mindestens 8 Zeichen)',
    showPassword: 'Passwort anzeigen',
    hidePassword: 'Passwort verbergen',
    rememberMe: 'Angemeldet bleiben',
    signIn: 'Anmelden',
    createAccount: 'Konto erstellen',
    haveAccount: 'Schon ein Konto? Anmelden',
    newHere: 'Neu hier? Konto erstellen',
    wrongCredentials: 'Falscher Benutzername oder falsches Passwort.',
    offline: 'Server nicht erreichbar. Prüfe deine Internetverbindung.',
    genericError: 'Etwas ist schiefgelaufen. Versuch es noch einmal.',
  },

  loading: 'Deine Aufgaben werden geladen…',
  loadError: 'Aufgaben konnten nicht geladen werden. Erneut versuchen',

  intro: {
    open: 'Todo öffnen',
    clickHint: 'Klicke auf das Logo, um zu starten',
    tapHint: 'Tippe auf das Logo, um zu starten',
  },

  nav: {
    today: 'Heute',
    allTasks: 'Alle Aufgaben',
    all: 'Alle',
    open: 'Offen',
    completed: 'Erledigt',
    done: 'Erledigt',
    achievements: 'Erfolge',
    studyGuides: 'Lernzettel',
    about: 'Über',
    info: 'Info',
    logOut: 'Abmelden',
    openCalendar: 'Kalender öffnen',
    main: 'Hauptmenü',
    secondary: 'Weiteres',
    streak: (n) => `Aktuelle Serie: ${n} ${n === 1 ? 'perfekter Tag' : 'perfekte Tage'} in Folge`,
  },

  relative: { today: 'Heute', tomorrow: 'Morgen', yesterday: 'Gestern' },

  calendar: {
    weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    jumpToday: 'Zu heute springen',
    prevMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    dayStatus: (open, done) => `, ${open} offen, ${done} erledigt`,
    prevWeek: 'Vorherige Woche',
    nextWeek: 'Nächste Woche',
  },

  day: {
    pastDay: 'Vergangener Tag',
    upcoming: 'Bevorstehend',
    prevDay: 'Vorheriger Tag',
    nextDay: 'Nächster Tag',
    today: 'Heute',
    addToday: 'Was steht heute an?',
    addFor: (day) => `Aufgabe für ${day} hinzufügen…`,
    emptyTitle: 'Keine Aufgaben für diesen Tag',
    emptyHint: 'Füge oben eine hinzu oder wähle im Kalender einen anderen Tag.',
    pushAll: (n, when) => `${n} offene ${n === 1 ? 'Aufgabe' : 'Aufgaben'} auf ${when} verschieben`,
    overdue: 'Überfällig',
    moveAllToday: 'Alle auf heute verschieben',
  },

  addForm: { newTask: 'Neue Aufgabe', add: 'Hinzufügen' },

  todo: {
    toToday: 'Auf heute',
    nextDay: 'Nächster Tag',
    moveToToday: 'Auf heute verschieben',
    pushNext: 'Auf den nächsten Tag verschieben',
    delete: 'Löschen',
    deleteItem: (title) => `„${title}“ löschen`,
  },

  lists: {
    all: { title: 'Alle Aufgaben', subtitle: 'Alles, nach Tagen sortiert', empty: 'Noch nichts da. Füge oben deine erste Aufgabe hinzu.' },
    active: { title: 'Offen', subtitle: 'Alles, was noch zu tun ist', empty: 'Keine offenen Aufgaben. Gut gemacht.' },
    completed: { title: 'Erledigt', subtitle: 'Neueste Tage zuerst', empty: 'Noch keine erledigten Aufgaben.' },
    clearCompleted: 'Erledigte löschen',
    addToday: 'Aufgabe für heute hinzufügen…',
  },

  notFound: { title: 'Seite nicht gefunden', text: 'Diese Seite gibt es nicht.', back: 'Zurück zu heute' },

  about: {
    eyebrow: 'Info',
    intro: 'Plane deine Aufgaben Tag für Tag. Wähle einen Tag im Kalender, um seine Aufgaben zu sehen und neue hinzuzufügen.',
    moving: [
      'Etwas nicht geschafft? Nutze',
      'bei einer Aufgabe oder verschiebe unten auf einem Tag alle offenen Aufgaben auf einmal. Unerledigte Aufgaben von früheren Tagen erscheinen heute als überfällig.',
    ],
    built:
      'Gebaut mit React, TypeScript, Vite und React Router. Deine Aufgaben werden in deinem Konto gespeichert, deshalb sind sie auf jedem Gerät gleich, auf dem du dich anmeldest.',
    signedIn: 'Angemeldet',
    admin: 'Admin',
    signOut: 'Abmelden',
  },

  progress: {
    of: 'von',
    done: 'erledigt',
    allDone: 'Alles erledigt',
    affirmations: [
      'Gut gemacht',
      'Weiter so',
      'Starke Arbeit',
      'Du bist in Fahrt',
      'Einen Schritt näher',
      'Klasse',
      'Läuft bei dir',
      'Toller Fortschritt',
      'Sieh dich an',
      'Voller Schwung',
    ],
    celebrateTitle: 'Super, du hast alles geschafft, was du geplant hattest',
    celebrateText: 'Alle Aufgaben für diesen Tag sind erledigt. Genieß den restlichen Tag.',
  },

  celebration: { closeHint: 'Zum Schließen irgendwo klicken' },

  toast: { unlocked: 'Erfolg freigeschaltet' },

  streakLabel: (title) => `Serien-Meilenstein · ${title}`,
  streakSplashes: {
    1: ['Perfekter Tag', 'Du hast alles geschafft, was du geplant hattest. Jede große Serie beginnt mit Tag eins.'],
    2: ['Zwei am Stück', 'Zwei perfekte Tage hintereinander. Du baust dir eine Gewohnheit auf, hör jetzt nicht auf.'],
    3: ['Hattrick', 'Drei perfekte Tage in Folge. Das ist kein Glück mehr, das ist Schwung.'],
    5: ['High Five', 'Fünf Tage, an denen du alles erledigt hast. Schlag ein, das hast du dir verdient.'],
    7: ['Eine ganze Woche', 'Sieben Tage, null unerledigte Aufgaben. Eine ganze Woche, in der du dein Wort dir selbst gegenüber gehalten hast.'],
    14: ['Zwei starke Wochen', 'Vierzehn Tage in Folge. So sieht echte Beständigkeit aus.'],
    30: ['Ein Monat am Stück', 'Dreißig perfekte Tage. Diese Gewohnheit ist jetzt offiziell ein Teil von dir.'],
    60: ['Zwei goldene Monate', 'Sechzig Tage ohne einen einzigen Aussetzer. Du spielst in deiner eigenen Liga.'],
    90: ['Champion des Vierteljahres', 'Neunzig Tage in Folge, eine ganze Saison voller Disziplin. So werden Champions gemacht.'],
    180: ['Ein halbes Jahr, makellos', '180 perfekte Tage. Selten, brillant und unzerbrechlich, genau wie ein Diamant.'],
    365: [
      'Ein Jahr. Legendär',
      'Du hast ein ganzes Jahr lang jeden Tag alles erledigt, was du geplant hattest. Ein Hoch auf den König der Beständigkeit.',
    ],
  },

  achievementsPage: {
    eyebrow: 'Dein Fortschritt',
    title: 'Erfolge',
    testMode: 'Testmodus (nur Admins):',
    testText: 'Klicke auf einen ausgegrauten Erfolg, um ihn freizuschalten.',
    testClick: 'Testmodus: zum Freischalten klicken',
    resetAll: 'Alle zurücksetzen',
    days: (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`,
    currentStreak: 'Aktuelle Serie',
    bestStreak: 'Beste Serie',
    tasksCompleted: 'Erledigte Aufgaben',
    unlocked: 'Freigeschaltet',
    nextStreak: 'Nächste Serie:',
    toGo: (days, hasStreak) =>
      `Noch ${days}. Erledige alle heutigen Aufgaben, um ${hasStreak ? 'die Serie fortzusetzen' : 'eine Serie zu starten'}.`,
    unlockedOn: (date) => `Freigeschaltet am ${date}`,
    locked: 'Gesperrt',
    groups: {
      basics: ['Erste Schritte', 'Deine ersten Schritte'],
      milestones: ['Meilensteine', 'Insgesamt erledigte Aufgaben'],
      streaks: ['Serien', 'Erledige alle Aufgaben eines Tages, mehrere Tage in Folge'],
    },
  },

  guide: {
    eyebrow: 'So funktioniert es',
    title: 'Was du tun kannst',
    intro: 'Ein kurzer Überblick über alles, was Todo kann.',
    cards: [
      ['Tag für Tag planen', 'Wähle im Kalender einen beliebigen Tag, um seine Aufgaben zu sehen und hinzuzufügen. Heute ist immer nur einen Tipp entfernt.'],
      ['Hinzufügen und abhaken', 'Schreib eine Aufgabe, tippe auf Hinzufügen und hak sie ab, wenn sie erledigt ist. Ein Fortschrittsbalken füllt sich mit dem Tag.'],
      ['Nichts geht verloren', 'Nicht geschafft? Verschiebe eine Aufgabe auf den nächsten Tag oder alle offenen auf einmal. Reste früherer Tage erscheinen heute als überfällig.'],
      ['Serien und Erfolge', 'Erledige alle Aufgaben eines Tages für einen perfekten Tag. Reihe sie zu einer Serie aneinander und schalte dabei Erfolge frei.'],
      ['Zwischen Tagen wischen', 'Wische auf dem Handy irgendwo nach links oder rechts, um zum nächsten oder vorherigen Tag zu springen.'],
      ['Ein Konto, jedes Gerät', 'Deine Aufgaben liegen in deinem Konto, also sind sie auf Handy und Computer gleich. Bleib mit „Angemeldet bleiben“ angemeldet oder melde dich jederzeit ab.'],
      ['Englisch und Deutsch', 'Stell die ganze App jederzeit zwischen Englisch und Deutsch um.'],
      ['Ollie, deine Lern-Eule', 'Tipp auf die Eule, nenn ihr Testdatum und Themen, und sie verteilt Lern- und Wiederholungseinheiten auf die Tage davor und trägt sie in deinen Kalender ein. Auf Wunsch schreibt sie dir auch einen KI-Lernzettel mit Zusammenfassungen und Übungsfragen.'],
    ],
  },

  mascot: {
    name: 'Ollie',
    open: 'Ollie um einen Lernplan bitten',
    close: 'Schließen',
    hello: 'Huhu! Steht ein Test an? Gib mir die Themen und ich plane dein Lernen.',
    planReady: (tasks, days) =>
      `Mein Plan: ${tasks} ${tasks === 1 ? 'Lerneinheit' : 'Lerneinheiten'} an ${days} ${days === 1 ? 'Tag' : 'Tagen'}. Soll ich ihn in deinen Kalender eintragen?`,
    added: (subject) => `Fertig, er steht im Kalender! Viel Erfolg${subject ? ` in ${subject}` : ''}, du schaffst das.`,
    subject: 'Fach oder Test',
    subjectPlaceholder: 'z. B. Mathe',
    date: 'Testdatum',
    topics: 'Themen',
    topicsPlaceholder: 'Eins pro Zeile, z. B.\nBrüche\nProzente\nGleichungen',
    topicsHint: (n) => (n ? `${n} ${n === 1 ? 'Thema' : 'Themen'} zu lernen.` : 'Schreib jedes Thema in eine eigene Zeile oder trenne sie mit Kommas.'),
    dateTooEarly: 'Wähle ein Testdatum nach heute.',
    startsLate: (days) => `Das ist noch eine Weile hin. Ich beginne deinen Plan ${days} Tage vor dem Test.`,
    makePlan: 'Plan erstellen',
    back: 'Ändern',
    addToCalendar: 'In den Kalender',
    another: 'Weiteren Test planen',
    showPlan: 'Zeig her',
    useAi: 'Schreib mir auch einen Lernzettel mit KI',
    useAiHint: 'Zusammenfassungen, wichtige Punkte und Übungsfragen zu jedem Thema.',
    myGuides: 'Meine Lernzettel',
    guideWriting: 'Ich schreibe jetzt deinen Lernzettel. Das dauert etwa eine Minute.',
    guideErrors: {
      not_configured: 'Mein KI-Gehirn ist noch nicht verbunden, deshalb diesmal kein Lernzettel. Dein Plan ist gespeichert.',
      limit: 'Für heute sind das genug Lernzettel. Versuch es morgen wieder!',
      failed: 'Ich konnte deinen Lernzettel nicht starten. Dein Plan ist aber gespeichert.',
      too_big: 'Deine Dateien waren zu groß für einen Lernzettel. Dein Plan ist aber gespeichert.',
      busy: 'Die KI ist gerade sehr ausgelastet, deshalb diesmal kein Lernzettel. Dein Plan ist gespeichert.',
    },
    openGuide: 'Lernzettel öffnen',
    chooseDays: 'Lerntage auswählen',
    daysOff: (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'} frei`,
    daysTitle: 'Tage bis zum Test',
    daysHint: 'Tipp auf die Tage, an denen du nicht lernen kannst. Ich verschiebe ihre Themen auf die anderen Tage.',
    daysLast: 'Mindestens ein Tag zum Lernen muss bleiben.',
    dayOff: 'Frei',
    daySessions: (n) => `${n} ${n === 1 ? 'Lerneinheit' : 'Lerneinheiten'}`,
    testDay: 'Test',
    daysReset: 'Jeden Tag lernen',
    daysDone: 'Fertig',
    addFiles: 'Dateien mit deinen Themen hinzufügen',
    filesHint: (max, mb) => `Fotos von Arbeitsblättern, PDFs oder Notizen. Bis zu ${max} Dateien, je ${mb} MB. Ollie trägt die Themen ein, nutzt sie für den Lernzettel und löscht sie danach.`,
    reading: 'Ollie liest…',
    removeFile: (name) => `${name} entfernen`,
    fileErrors: {
      type: 'Ollie kann Fotos, PDFs und Textdateien lesen.',
      size: 'Eine der Dateien ist zu groß.',
      count: 'Das sind zu viele Dateien.',
      upload: 'Das Hochladen hat nicht geklappt. Versuch es noch einmal.',
      too_big: 'Zusammen sind die Dateien zu groß für Ollie.',
      not_configured: 'Mein KI-Gehirn ist noch nicht verbunden, deshalb kann ich keine Dateien lesen.',
      busy: 'Die KI ist gerade sehr ausgelastet. Versuch es in einer Minute noch einmal oder tipp die Themen ein.',
      limit: 'Für heute reicht es. Versuch es morgen wieder!',
      failed: 'Ich konnte die Dateien nicht lesen. Du kannst die Themen auch eintippen.',
    },
    task: (kind, subject, topic) => {
      if (kind === 'test') return subject ? `📝 Test: ${subject}` : '📝 Test'
      const text = kind === 'learn' ? `${topic} lernen` : kind === 'review' ? `${topic} wiederholen` : 'Alle Themen wiederholen'
      return subject ? `${subject}: ${text}` : text
    },
  },

  studyGuides: {
    eyebrow: 'Geschrieben von Ollie',
    title: 'Lernzettel',
    untitled: 'Lernzettel',
    testOn: (date) => `Test am ${date}`,
    topicCount: (n) => `${n} ${n === 1 ? 'Thema' : 'Themen'}`,
    status: { pending: 'Wird geschrieben…', ready: 'Fertig', failed: 'Fehlgeschlagen' },
    emptyTitle: 'Noch keine Lernzettel',
    emptyText: 'Tipp auf Ollie, gib einen Test mit seinen Themen ein und hak den KI-Lernzettel an.',
    loadError: 'Deine Lernzettel konnten nicht geladen werden.',
    all: 'Alle Lernzettel',
    notFound: 'Diesen Lernzettel gibt es nicht mehr.',
    writingTitle: 'Ollie schreibt…',
    writingText: 'Dein Lernzettel erscheint hier in etwa einer Minute.',
    failedTitle: 'Etwas ist schiefgelaufen',
    failedText: 'Ollie konnte diesen Lernzettel nicht schreiben. Die kostenlose KI ist manchmal ausgelastet, also plane den Test in ein paar Minuten noch einmal.',
    keyPoints: 'Wichtige Punkte',
    example: 'Beispiel',
    practice: 'Übungsfragen',
    showAnswer: 'Antwort zeigen',
    tips: 'Lerntipps',
    aiNote: 'Von KI geschrieben. Sie kann Fehler machen, also prüf Wichtiges mit deinen Unterlagen aus der Schule.',
    delete: 'Lernzettel löschen',
    savePdf: 'PDF',
    saveText: 'Text',
    confirmDelete: 'Diesen Lernzettel löschen?',
  },

  achievement: (a) => {
    const [title, description] = DE_ACHIEVEMENTS[a.id] ?? [a.title, a.description]
    if (description) return { title, description }
    // Milestones and most streaks share one description pattern.
    return {
      title,
      description: a.group === 'milestones' ? `Erledige ${num(a.target ?? 0)} Aufgaben` : `${a.target} perfekte Tage in Folge`,
    }
  },
}

const MESSAGES: Record<Lang, Messages> = { en, de }
