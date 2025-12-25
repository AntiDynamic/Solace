export const moods = ["Calm", "Sad", "Angry", "Numb", "Happy", "Anxious"] as const;
export type Mood = (typeof moods)[number];
