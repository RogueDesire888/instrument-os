import type { LearningPathId } from "@/types/musicXray";

export type DemoLearningPathConfig = {
  id: LearningPathId;
  title: string;
  eyebrow: string;
  description: string;
  route: string;
  checklistStorageKey: string;
  checklistTotal: number;
  masteryMoment: string;
  recommendationWhy: string;
};

export const jungleJuiceLearningPaths: DemoLearningPathConfig[] = [
  {
    id: "dj",
    title: "DJ It",
    eyebrow: "Best first path",
    description: "Count phrases, set hot cues, practice mix-in and mix-out zones, and understand energy flow.",
    route: "/xray/jungle-juice/dj",
    checklistStorageKey: "instrumentos:jungle-juice:dj-checklist",
    checklistTotal: 7,
    masteryMoment: "Read Jungle Juice like a DJ through BPM, hot cues, phrase counting, and mix-out timing.",
    recommendationWhy: "DJing is the fastest first win because phrase counting and cue points make the whole track map feel clear."
  },
  {
    id: "produce",
    title: "Produce It",
    eyebrow: "Mini DAW",
    description: "Break the track into drums, bass, musical hook, FX, breakdowns, and arrangement blocks.",
    route: "/xray/jungle-juice/produce",
    checklistStorageKey: "instrumentos:jungle-juice:produce-checklist",
    checklistTotal: 8,
    masteryMoment: "Read Jungle Juice like a producer through sections, layers, arrangement, and energy.",
    recommendationWhy: "Production shows how sections, layers, and energy changes turn one groove into a full arrangement."
  },
  {
    id: "theory",
    title: "Theory",
    eyebrow: "Understand it",
    description: "Learn BPM, bars, phrases, section contrast, energy, and later the confirmed harmony.",
    route: "/xray/jungle-juice/theory",
    checklistStorageKey: "instrumentos:jungle-juice:theory-checklist",
    checklistTotal: 8,
    masteryMoment: "Understand Jungle Juice as beats, bars, phrases, sections, tension, release, and form.",
    recommendationWhy: "Theory gives names to the structure you hear so the other paths become easier to navigate."
  },
  {
    id: "play",
    title: "Play It",
    eyebrow: "Keyboard / instrument",
    description: "Start with pulse and rhythm, then add confirmed notes, chords, and performance parts once stems/MIDI are added.",
    route: "/xray/jungle-juice/play",
    checklistStorageKey: "instrumentos:jungle-juice:play-checklist",
    checklistTotal: 8,
    masteryMoment: "Perform with Jungle Juice by locking into the pulse and following an 8-bar phrase.",
    recommendationWhy: "Playing strengthens pulse, timing, and phrase confidence before exact notes are confirmed."
  },
  {
    id: "improvise",
    title: "Improvise",
    eyebrow: "Creative mode",
    description: "Use safe-note exercises and call-and-response prompts to create musical ideas over the track.",
    route: "/xray/jungle-juice/improvise",
    checklistStorageKey: "instrumentos:jungle-juice:improvise-checklist",
    checklistTotal: 8,
    masteryMoment: "Create, repeat, vary, and leave space with a musical idea over Jungle Juice.",
    recommendationWhy: "Improvising turns the track into a creative practice space using rhythm, repetition, variation, and space."
  }
];

export function getJungleJuiceLearningPath(pathId: LearningPathId) {
  const path = jungleJuiceLearningPaths.find((item) => item.id === pathId);
  if (!path) {
    throw new Error(`Missing Jungle Juice learning path config for ${pathId}`);
  }

  return path;
}
