import { useEffect, useRef } from "react";

const originalPlaylist = [
  "/audio/a1.mp3",
  "/audio/a2.mp3",
  "/audio/a3.mp3",
  "/audio/a4.mp3",
  "/audio/a5.mp3",
  "/audio/a6.mp3",
];

function shuffleArray(arr: string[]) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function AmbientLoopPlayer({
  enabled,
  volume,
}: {
  enabled: boolean;
  volume: number;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistRef = useRef<string[]>(shuffleArray(originalPlaylist));
  const indexRef = useRef(0);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio(playlistRef.current[0]);
      audio.preload = "auto";

      audio.onended = () => {
        if (!enabledRef.current) return;

        indexRef.current =
          (indexRef.current + 1) % playlistRef.current.length;

        audio.src = playlistRef.current[indexRef.current];
        audio.play().catch(() => {});
      };

      audioRef.current = audio;
    }

    const audio = audioRef.current;

    if (enabled) {
      audio.volume = volume;

      if (audio.paused) {
        audio.play().catch(() => {});
      }
    } else {
      audio.pause();
    }
  }, [enabled, volume]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  return null;
}
