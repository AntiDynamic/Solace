import { type Mood } from "../types/mood";
import "./mood-selector.css";

type Props = {
  mood: Mood | null;
  setMood: (m: Mood) => void;
  moods: readonly Mood[];
};

export default function MoodSelector({ mood, setMood, moods }: Props) {
  return (
    <div className="mood-selector">
      {moods.map((m) => (
        <div
          key={m}
          onClick={() => setMood(m)}
          className={`mood-option ${mood === m ? "active" : ""}`}
        >
          {m}
        </div>
      ))}
    </div>
  );
}
