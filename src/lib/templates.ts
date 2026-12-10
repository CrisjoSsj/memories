export type OccasionId = "birthday" | "wedding" | "farewell";

export type Template = {
  id: OccasionId;
  label: string;
  photo: string;
  titleLine: (honoree: string) => string;
  prompt: (honoree: string) => string;
  colors: {
    paper: string;
    ink: string;
    accent: string;
    film: string;
    glow: string;
  };
  music: {
    bpm: number;
    wave: OscillatorType;
    chords: number[][];
    notesPerBeat: number;
  };
};

export const TEMPLATES: Record<OccasionId, Template> = {
  birthday: {
    id: "birthday",
    photo: "/templates/birthday.jpg",
    label: "Birthday",
    titleLine: (h) => `Happy birthday, ${h}`,
    prompt: (h) => `Leave ${h} a birthday message`,
    colors: {
      paper: "#FFF4EC",
      ink: "#3A1A12",
      accent: "#D9472B",
      film: "#1B0D0A",
      glow: "#FFB547",
    },
    music: {
      bpm: 112,
      wave: "triangle",
      notesPerBeat: 2,
      chords: [
        [60, 64, 67],
        [55, 59, 62],
        [57, 60, 64],
        [53, 57, 60],
      ],
    },
  },
  wedding: {
    id: "wedding",
    photo: "/templates/wedding.jpg",
    label: "Wedding",
    titleLine: (h) => `To ${h}, with love`,
    prompt: (h) => `Leave ${h} your wishes`,
    colors: {
      paper: "#FAF6EF",
      ink: "#2E2A24",
      accent: "#9A7440",
      film: "#14110D",
      glow: "#F3E3C3",
    },
    music: {
      bpm: 68,
      wave: "sine",
      notesPerBeat: 1,
      chords: [
        [53, 57, 60],
        [58, 62, 65],
        [50, 53, 57],
        [48, 52, 55],
      ],
    },
  },
  farewell: {
    id: "farewell",
    photo: "/templates/farewell.jpg",
    label: "Farewell",
    titleLine: (h) => `Until next time, ${h}`,
    prompt: (h) => `Say goodbye to ${h}`,
    colors: {
      paper: "#EEF1F6",
      ink: "#1C2533",
      accent: "#B8641C",
      film: "#0B1220",
      glow: "#7FA7D9",
    },
    music: {
      bpm: 80,
      wave: "sine",
      notesPerBeat: 2,
      chords: [
        [57, 60, 64],
        [53, 57, 60],
        [48, 52, 55],
        [55, 59, 62],
      ],
    },
  },
};

export const OCCASIONS = Object.values(TEMPLATES);

export function templateFor(id: string): Template {
  return TEMPLATES[id as OccasionId] ?? TEMPLATES.birthday;
}
