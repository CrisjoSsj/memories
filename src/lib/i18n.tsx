"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MIN_PASSWORD_LENGTH } from "./auth";
import type { ErrorKey } from "./errors";
import type { OccasionId } from "./templates";

export type Locale = "en" | "es";

const STORAGE_KEY = "memories.locale";

type OccasionCopy = {
  label: string;
  titleLine: (honoree: string) => string;
  prompt: (honoree: string) => string;
  dedication: string;
};

const en = {
  language: { label: "Language", en: "English", es: "Español" },
  landing: {
    headline: "One film from everyone who loves them.",
    subcopy:
      "Share one link. Friends and family send a video, a photo and a few words. You premiere it as a film.",
    cta: "Make a film",
    example: "Watch an example",
    carouselLabel: "Moments people made films for",
    howTitle: "How it works",
    steps: [
      { title: "Open a room", body: "Pick the occasion and share the QR code or link.", hint: "memories.app/r/ana24" },
      { title: "Everyone sends a moment", body: "Each person records a video or uploads a photo with a message.", hint: "Record a video · Add a photo" },
      { title: "Premiere the film", body: "Close the room and play the film with music, cuts and credits.", hint: "Close and premiere" },
    ],
    startTitle: "Start for free",
    startBody: "Create your host account. Guests never need one.",
    credits: "Photos: Unsplash",
    madeIn: "Made in Manta · Supabase Builder Day",
  },
  occasions: {
    birthday: {
      label: "Birthday",
      titleLine: (h: string) => `Happy birthday, ${h}`,
      prompt: (h: string) => `Leave ${h} a birthday message`,
      dedication: "Happy birthday.",
    },
    wedding: {
      label: "Wedding",
      titleLine: (h: string) => `To ${h}, with love`,
      prompt: (h: string) => `Leave ${h} your wishes`,
      dedication: "Here's to the two of you.",
    },
    farewell: {
      label: "Farewell",
      titleLine: (h: string) => `Until next time, ${h}`,
      prompt: (h: string) => `Say goodbye to ${h}`,
      dedication: "Wherever you go next.",
    },
  } satisfies Record<OccasionId, OccasionCopy>,
  states: {
    openingRoom: "Opening the room…",
    connectionTrouble: "Connection trouble",
    roomMissing: "This room doesn't exist",
    dimming: "Dimming the lights…",
    premiereMissing: "This premiere doesn't exist",
    premiereNotStarted: "The premiere hasn't started yet",
    premiereNotStartedBody:
      "Messages are still arriving. The film premieres as soon as the host closes the room.",
    rolling: "Rolling the film…",
  },
  create: {
    home: "Memories home",
    exampleShort: "Watch an example",
    exampleLong: "Watch an example film",
    intro:
      "One film from everyone who loves them. Share a link, everyone adds a message and a photo, and it premieres when you close the room.",
    occasionLegend: "What are we celebrating?",
    whoFor: "Who is it for?",
    placeholderOne: "Ana",
    placeholderCouple: "Ana & Luis",
    coverTitle: (who: string) => `Photo of ${who}`,
    coverWhoFallback: "them",
    coverHintEmpty: "Optional · makes it theirs",
    coverHintSet: "It becomes the backdrop of the film",
    add: "Add",
    remove: "Remove",
    submit: "Open the room",
    submitting: "Opening your room…",
    previewCaption: (h: string) => `This is what ${h} will see`,
    previewFallback: "them",
    previewPlay: "Play the film",
    recentTitle: "Your recent films",
    seeAll: "See all",
  },
  auth: {
    title: "Host your film",
    subtitle:
      "Guests don't need an account. You only need one to manage your rooms.",
    modeLabel: "Account",
    signup: "Create account",
    signin: "Sign in",
    email: "Email",
    password: "Password",
    show: "Show",
    hide: "Hide",
    hint: (n: number) => `At least ${n} characters.`,
    working: "One moment…",
  },
  account: {
    button: (email: string) => `Account: ${email}`,
    menu: "Account",
    signedInAs: "Signed in as",
    myFilms: "My films",
    signOut: "Sign out",
    signingOut: "Signing out…",
  },
  films: {
    signInTitle: "Sign in to see your films",
    title: "Your films",
    subtitle: "Every room you opened, collecting or already premiered.",
    newFilm: "New film",
    loadError:
      "We couldn't load your films. Check your connection and refresh.",
    loading: "Loading your films",
    emptyTitle: "No films yet",
    emptyBody:
      "Open a room for someone you love and share the link with everyone.",
    start: "Start a film",
    premiered: "Premiered",
    collecting: "Collecting",
    messages: (n: number) => (n === 1 ? "1 message" : `${n} messages`),
    watch: "Watch",
    openRoom: "Open room",
  },
  host: {
    hosting: (label: string) => `${label} · you're hosting`,
    notHost: "Only the host can manage this room",
    leaveInstead: "Leave your message instead",
    signInHost: "Sign in as the host",
    ready: "The film is ready",
    watchPremiere: "Watch the premiere",
    arriving: "Arriving now",
    messagesWord: (n: number): string => (n === 1 ? "message" : "messages"),
    emptyList: "Messages show up here the moment someone sends one.",
    plusPhoto: "+ photo",
    plusVideo: "+ video",
    closeWarning:
      "Closing locks the link. Nobody else can add a message after this.",
    closing: "Rolling the film…",
    closeConfirm: "Close and premiere",
    notYet: "Not yet",
    waiting: "Waiting for the first message",
    closeCta: "Close the room and premiere",
  },
  share: {
    scan: "Scan to join",
    scanBody:
      "Anyone with the link can leave a message and a photo. No sign-up.",
    linkLabel: "Share link",
    copy: "Copy link",
    copied: "Copied",
    share: "Share",
    linkCopied: "Link copied",
    inviteTitle: (h: string) => `A film for ${h}`,
    inviteText: (h: string) => `Leave ${h} a message for the film`,
    shareFilm: "Share this film",
    copyPrompt: "Copy this link",
  },
  guest: {
    forLine: (label: string, h: string) => `${label} for ${h}`,
    intro:
      "Your words go into a film that premieres when the host closes the room.",
    premiered: "This film has premiered",
    name: "Your name",
    video: "Your video",
    note: "A short note to go with it",
    left: (n: number) => `${n} left`,
    notePlaceholder: "A memory, a wish, an inside joke…",
    photoLabel: "Add a photo too (optional)",
    confirmTitle: (h: string) => `Send to ${h}'s film?`,
    summaryAll: "Your note, a photo and a video",
    summaryVideo: "Your note and a video",
    summaryPhoto: "Your note and a photo",
    summaryNote: "Your note",
    edit: "Edit",
    uploadingVideo: "Uploading your video…",
    sending: "Sending…",
    send: "Send",
    review: "Review and send",
    photoAlt: "Your selected photo",
    addPhoto: "Add a photo",
    photoHint: "Optional · it plays behind your words",
    videoAlt: "Your recorded video",
    record: "Record a video",
    recordHint: "Up to 30 seconds · or pick one from your phone",
    remove: "Remove",
    successTitle: "You're in the film.",
    successBody: (h: string) => `${h} will see it at the premiere.`,
    another: "Send another",
  },
  premiere: {
    filmFor: (h: string) => `A film for ${h}`,
    from: (n: number) =>
      n === 1 ? "from 1 person who loves you" : `from ${n} people who love you`,
    play: "Play the film",
    sound: "Turn your sound on.",
    end: "The end.",
    again: "Watch again",
    makeOne: "Make one for someone",
    resume: "Resume",
    pause: "Pause",
    replay: "Replay",
    starring: "Starring",
    withLove: "With love from",
    madeWith: "Made with Memories",
  },
  errors: {
    generic: "Something went wrong. Try again.",
    session:
      "We couldn't start your session. Check your connection and try again.",
    photoRead: "We couldn't read that photo.",
    coverUpload: "Their photo didn't upload. Try again or continue without it.",
    createRoom: "We couldn't create the room. Please try again.",
    openRoom: "We couldn't open this room. Check your connection.",
    loadMessages: "We couldn't load the messages. Please refresh.",
    closeRoom: "We couldn't close the room. Please try again.",
    photoUpload: "Your photo didn't upload. Try again or send without it.",
    videoUpload:
      "Your video didn't upload. Check your connection and try again.",
    postMessage:
      "This room may be closed, or the connection dropped. Try again.",
    videoTooBig:
      "That video is over 50 MB. Record a shorter clip (about 30 seconds).",
    authInvalid: "That email and password don't match. Try again.",
    authExists:
      "There's already an account with that email. Switch to Sign in.",
    authWeak: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
    authRate: "Too many tries. Wait a minute and try again.",
    authGeneric:
      "We couldn't sign you in. Check your connection and try again.",
    authNoSession: "We couldn't sign you in yet. Try signing in.",
  } satisfies Record<ErrorKey, string>,
};

export type Messages = typeof en;

const es: Messages = {
  language: { label: "Idioma", en: "English", es: "Español" },
  landing: {
    headline: "Una película con todos los que la quieren.",
    subcopy:
      "Comparte un link. Amigos y familia mandan un video, una foto y unas palabras. Tú lo estrenas como película.",
    cta: "Crear una película",
    example: "Ver un ejemplo",
    carouselLabel: "Momentos para los que la gente hizo películas",
    howTitle: "Cómo funciona",
    steps: [
      { title: "Abre una sala", body: "Elige la ocasión y comparte el QR o el link.", hint: "memories.app/r/ana24" },
      { title: "Cada uno manda su momento", body: "Cada persona graba un video o sube una foto con su mensaje.", hint: "Grabar un video · Agregar foto" },
      { title: "Estrena la película", body: "Cierra la sala y reproduce la película con música, cortes y créditos.", hint: "Cerrar y estrenar" },
    ],
    startTitle: "Empieza gratis",
    startBody: "Crea tu cuenta de anfitrión. Los invitados no necesitan una.",
    credits: "Fotos: Unsplash",
    madeIn: "Hecho en Manta · Supabase Builder Day",
  },
  occasions: {
    birthday: {
      label: "Cumpleaños",
      titleLine: (h) => `Feliz cumpleaños, ${h}`,
      prompt: (h) => `Déjale a ${h} un mensaje de cumpleaños`,
      dedication: "Feliz cumpleaños.",
    },
    wedding: {
      label: "Boda",
      titleLine: (h) => `Para ${h}, con amor`,
      prompt: (h) => `Déjale tus buenos deseos a ${h}`,
      dedication: "Por ustedes dos.",
    },
    farewell: {
      label: "Despedida",
      titleLine: (h) => `Hasta pronto, ${h}`,
      prompt: (h) => `Despídete de ${h}`,
      dedication: "A donde sea que vayas.",
    },
  },
  states: {
    openingRoom: "Abriendo la sala…",
    connectionTrouble: "Problema de conexión",
    roomMissing: "Esta sala no existe",
    dimming: "Apagando las luces…",
    premiereMissing: "Este estreno no existe",
    premiereNotStarted: "El estreno todavía no empieza",
    premiereNotStartedBody:
      "Todavía están llegando mensajes. La película se estrena apenas el anfitrión cierre la sala.",
    rolling: "Rodando la película…",
  },
  create: {
    home: "Inicio de Memories",
    exampleShort: "Ver un ejemplo",
    exampleLong: "Ver una película de ejemplo",
    intro:
      "Una sola película de todos los que lo quieren. Comparte un link, cada uno deja un mensaje y una foto, y se estrena cuando cierras la sala.",
    occasionLegend: "¿Qué celebramos?",
    whoFor: "¿Para quién es?",
    placeholderOne: "Ana",
    placeholderCouple: "Ana y Luis",
    coverTitle: (who) => `Foto de ${who}`,
    coverWhoFallback: "quien celebra",
    coverHintEmpty: "Opcional · la hace más suya",
    coverHintSet: "Será el fondo de la película",
    add: "Agregar",
    remove: "Quitar",
    submit: "Abrir la sala",
    submitting: "Abriendo tu sala…",
    previewCaption: (h) => `Así lo verá ${h}`,
    previewFallback: "quien celebra",
    previewPlay: "Ver la película",
    recentTitle: "Tus películas recientes",
    seeAll: "Ver todas",
  },
  auth: {
    title: "Organiza tu película",
    subtitle:
      "Los invitados no necesitan cuenta. Tú solo la necesitas para manejar tus salas.",
    modeLabel: "Cuenta",
    signup: "Crear cuenta",
    signin: "Iniciar sesión",
    email: "Correo",
    password: "Contraseña",
    show: "Mostrar",
    hide: "Ocultar",
    hint: (n) => `Mínimo ${n} caracteres.`,
    working: "Un momento…",
  },
  account: {
    button: (email) => `Cuenta: ${email}`,
    menu: "Cuenta",
    signedInAs: "Sesión iniciada como",
    myFilms: "Mis películas",
    signOut: "Cerrar sesión",
    signingOut: "Cerrando sesión…",
  },
  films: {
    signInTitle: "Inicia sesión para ver tus películas",
    title: "Tus películas",
    subtitle:
      "Todas las salas que abriste, recibiendo mensajes o ya estrenadas.",
    newFilm: "Nueva película",
    loadError: "No pudimos cargar tus películas. Revisa tu conexión y recarga.",
    loading: "Cargando tus películas",
    emptyTitle: "Todavía no hay películas",
    emptyBody:
      "Abre una sala para alguien que quieres y comparte el link con todos.",
    start: "Empezar una película",
    premiered: "Estrenada",
    collecting: "Recibiendo",
    messages: (n) => (n === 1 ? "1 mensaje" : `${n} mensajes`),
    watch: "Ver",
    openRoom: "Abrir sala",
  },
  host: {
    hosting: (label) => `${label} · eres el anfitrión`,
    notHost: "Solo el anfitrión puede manejar esta sala",
    leaveInstead: "Mejor deja tu mensaje",
    signInHost: "Inicia sesión como anfitrión",
    ready: "La película está lista",
    watchPremiere: "Ver el estreno",
    arriving: "Llegando ahora",
    messagesWord: (n) => (n === 1 ? "mensaje" : "mensajes"),
    emptyList: "Los mensajes aparecen aquí apenas alguien envía uno.",
    plusPhoto: "+ foto",
    plusVideo: "+ video",
    closeWarning:
      "Al cerrar, el link se bloquea. Nadie más podrá dejar mensajes.",
    closing: "Rodando la película…",
    closeConfirm: "Cerrar y estrenar",
    notYet: "Todavía no",
    waiting: "Esperando el primer mensaje",
    closeCta: "Cerrar la sala y estrenar",
  },
  share: {
    scan: "Escanea para participar",
    scanBody:
      "Cualquiera con el link puede dejar un mensaje y una foto. Sin registrarse.",
    linkLabel: "Link para compartir",
    copy: "Copiar link",
    copied: "Copiado",
    share: "Compartir",
    linkCopied: "Link copiado",
    inviteTitle: (h) => `Una película para ${h}`,
    inviteText: (h) => `Déjale a ${h} un mensaje para la película`,
    shareFilm: "Compartir esta película",
    copyPrompt: "Copia este link",
  },
  guest: {
    forLine: (label, h) => `${label} de ${h}`,
    intro:
      "Tus palabras van a una película que se estrena cuando el anfitrión cierre la sala.",
    premiered: "Esta película ya se estrenó",
    name: "Tu nombre",
    video: "Tu video",
    note: "Una nota corta para acompañarlo",
    left: (n) => `Quedan ${n}`,
    notePlaceholder: "Un recuerdo, un deseo, un chiste entre ustedes…",
    photoLabel: "Agrega también una foto (opcional)",
    confirmTitle: (h) => `¿Enviar a la película de ${h}?`,
    summaryAll: "Tu nota, una foto y un video",
    summaryVideo: "Tu nota y un video",
    summaryPhoto: "Tu nota y una foto",
    summaryNote: "Tu nota",
    edit: "Editar",
    uploadingVideo: "Subiendo tu video…",
    sending: "Enviando…",
    send: "Enviar",
    review: "Revisar y enviar",
    photoAlt: "La foto que elegiste",
    addPhoto: "Agregar una foto",
    photoHint: "Opcional · aparece detrás de tus palabras",
    videoAlt: "Tu video grabado",
    record: "Grabar un video",
    recordHint: "Hasta 30 segundos · o elige uno de tu celular",
    remove: "Quitar",
    successTitle: "Ya estás en la película.",
    successBody: (h) => `${h} lo verá en el estreno.`,
    another: "Enviar otro",
  },
  premiere: {
    filmFor: (h) => `Una película para ${h}`,
    from: (n) =>
      n === 1
        ? "de 1 persona que te quiere"
        : `de ${n} personas que te quieren`,
    play: "Ver la película",
    sound: "Sube el volumen.",
    end: "Fin.",
    again: "Ver de nuevo",
    makeOne: "Haz una para alguien",
    resume: "Continuar",
    pause: "Pausa",
    replay: "Repetir",
    starring: "Protagonista",
    withLove: "Con cariño de",
    madeWith: "Hecho con Memories",
  },
  errors: {
    generic: "Algo salió mal. Inténtalo de nuevo.",
    session:
      "No pudimos iniciar tu sesión. Revisa tu conexión e inténtalo de nuevo.",
    photoRead: "No pudimos leer esa foto.",
    coverUpload: "La foto no se subió. Inténtalo de nuevo o sigue sin ella.",
    createRoom: "No pudimos crear la sala. Inténtalo de nuevo.",
    openRoom: "No pudimos abrir esta sala. Revisa tu conexión.",
    loadMessages: "No pudimos cargar los mensajes. Recarga la página.",
    closeRoom: "No pudimos cerrar la sala. Inténtalo de nuevo.",
    photoUpload: "Tu foto no se subió. Inténtalo de nuevo o envía sin ella.",
    videoUpload:
      "Tu video no se subió. Revisa tu conexión e inténtalo de nuevo.",
    postMessage:
      "Puede que la sala esté cerrada o que se cortó la conexión. Inténtalo de nuevo.",
    videoTooBig:
      "Ese video pasa de 50 MB. Graba uno más corto (unos 30 segundos).",
    authInvalid: "El correo y la contraseña no coinciden. Inténtalo de nuevo.",
    authExists: "Ya existe una cuenta con ese correo. Cambia a Iniciar sesión.",
    authWeak: `Usa una contraseña de al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    authRate: "Demasiados intentos. Espera un minuto e inténtalo de nuevo.",
    authGeneric:
      "No pudimos iniciar tu sesión. Revisa tu conexión e inténtalo de nuevo.",
    authNoSession:
      "Todavía no pudimos iniciar tu sesión. Prueba con Iniciar sesión.",
  },
};

export const MESSAGES: Record<Locale, Messages> = { en, es };

type LocaleContextValue = {
  t: Messages;
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue>({
  t: en,
  locale: "en",
  setLocale: () => undefined,
});

// The chosen locale lives outside React so the server and the hydrating client both start in
// English, and the saved choice applies right after without a mismatch.
let chosenLocale: Locale | null = null;
const listeners = new Set<() => void>();

function preferredLocale(): Locale {
  if (chosenLocale) return chosenLocale;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "es") return saved;
  } catch {
    // Storage can be blocked in private mode; fall back to the browser language.
  }
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function saveLocale(next: Locale) {
  chosenLocale = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Remembering the language is a convenience only.
  }
  listeners.forEach((listener) => listener());
}

const serverLocale = (): Locale => "en";

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, preferredLocale, serverLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({ t: MESSAGES[locale], locale, setLocale: saveLocale }),
    [locale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useT(): LocaleContextValue {
  return useContext(LocaleContext);
}
