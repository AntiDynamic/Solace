# Solace

**Mood-aware journaling web app with ambient sound, real-time sync and animated UI.**

React + TypeScript + Firebase + Framer Motion

---

## What it is

Solace is a journaling application focused on the writing experience. You select a mood before writing; the interface adapts its colour palette to match. Entries sync to Firestore in real time and are available across devices. A draft autosave ensures nothing is lost mid-session.

## What it does

| Feature | How |
|---------|-----|
| Google authentication | Firebase Auth, `loginWithGoogle` in `src/auth.ts` |
| Per-user Firestore journal entries | `collection(db, "users", uid, "entries")` |
| Real-time entry sync across tabs | `onSnapshot` query listener |
| Draft autosave (1.5 s debounce) | `localStorage.setItem("draft", ...)` in `App.tsx` |
| Journal, Memories, Starred and Sound tabs | `Tab` type, tab state in `App.tsx` |
| Mood selector (6 moods) | `src/types/mood.tsx`, `MoodSelector.tsx` |
| Mood-adaptive background | `src/moodbackground.css` |
| Ambient loop audio player | `AmbientLoopPlayer.tsx`, `public/audio/a1–a6.mp3` |
| Animated landing page | `LandingPage.tsx`, Framer Motion `AnimatePresence` |
| Meteor shower visual effect | `MeteorShower.tsx`, `meteorshower.css` |
| Entry edit and delete | `updateDoc`, `deleteDoc` from Firestore |
| Star/unstar entries | `starred` field on entry document |

## Quick Start

**Prerequisites:** Node.js 18+, a Firebase project with Auth (Google provider) and Firestore enabled.

```bash
git clone https://github.com/AntiDynamic/Solace
cd Solace
npm install
```

Create `src/firebase.ts` with your Firebase project config (see Firebase console → Project settings → Your apps):

```ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  // paste your config here
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

```bash
npm run dev
```

Open `http://localhost:5173`. Sign in with Google to begin writing.

## Architecture

- **`src/App.tsx`** — authentication state, Firestore real-time subscription, draft autosave, all tab logic
- **`src/auth.ts`** — Google sign-in and sign-out via Firebase Auth
- **`src/firebase.ts`** — Firebase app initialisation (not committed; create locally)
- **`src/components/MoodSelector.tsx`** — six-mood selector with CSS classes
- **`src/components/AmbientLoopPlayer.tsx`** — audio loop with volume control
- **`src/components/LandingPage.tsx`** — animated first-visit landing screen
- **`src/components/MeteorShower.tsx`** — CSS-animated visual background
- **`src/types/mood.tsx`** — `Mood` type: Calm, Sad, Angry, Numb, Happy, Anxious

## Known Limitations

- No tests (no test suite present in the repository)
- Firebase config must be created manually; there is no `.env.example`
- No server-side rendering or progressive web app support
- No offline mode (Firestore persistence not enabled)
- No export or backup feature for journal entries
- Build output (`dist/`) is not deployed; you must run locally or deploy manually

## License

MIT