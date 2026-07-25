import { jungleJuiceLearningPaths } from "@/data/learningPaths";
import type { HotCue, MusicXrayTrack, PhraseEnergy, TrackSection } from "@/types/musicXray";

const trackLearningPathOrder = ["dj", "produce", "play", "improvise", "theory"] as const;

const jungleJuiceTrackLearningPaths = trackLearningPathOrder.map((pathId) => {
  const path = jungleJuiceLearningPaths.find((item) => item.id === pathId);
  if (!path) {
    throw new Error(`Missing Jungle Juice learning path config for ${pathId}`);
  }

  return {
    slug: path.id,
    title: path.title,
    eyebrow: path.eyebrow,
    description: path.description,
    href: path.route
  };
});

export const jungleJuiceTrack: MusicXrayTrack = {
  id: "jungle-juice",
  title: "Jungle Juice",
  artist: "User-owned original",
  fileName: "Jungle Juice Mastered.m4a",
  audioUrl: "/audio/jungle-juice-mastered.mp3",
  originalAudioUrl: "/audio/jungle-juice-mastered.m4a",
  xrayRoute: "/xray/jungle-juice",
  waveformImageUrl: "/images/jungle-juice-waveform-grid.png",
  overviewImageUrl: "/images/jungle-juice-waveform-overview.png",
  durationSeconds: 236.31,
  durationDisplay: "3:56",
  bpm: 130,
  timeSignature: "4/4",
  barCount: 128,
  beatGrid: {
    beatSeconds: 0.461538,
    barSeconds: 1.846154,
    eightBarPhraseSeconds: 14.769231
  },
  keyEstimate: {
    value: "G major / G minor area",
    confidence: "low-to-medium",
    note: "Automated estimate from mastered audio. Confirm manually with stems, MIDI, or creator notes before final harmony lessons."
  },
  mood: ["high-energy", "club-ready", "electronic", "phrase-friendly"],
  learningPaths: jungleJuiceTrackLearningPaths,
  sections: [
    { name: "Opening / Intro Phrase", start: 0.0, end: 14.77, bars: "1-8", purpose: "Introduce groove and sonic identity." },
    { name: "Main Groove A", start: 14.77, end: 73.85, bars: "9-40", purpose: "Core track body; best for DJ blending and production-layer lessons." },
    { name: "First Breakdown", start: 73.85, end: 88.62, bars: "41-48", purpose: "Energy dip; ideal for arrangement contrast and phrase-counting lessons." },
    { name: "Main Groove B / Drop Return", start: 88.62, end: 132.92, bars: "49-72", purpose: "Return of energy; useful for drop/re-entry timing practice." },
    { name: "Bridge / Second Breakdown", start: 132.92, end: 162.46, bars: "73-88", purpose: "Reduced energy and contrast; teaches tension and transition prep." },
    { name: "Final Drive", start: 162.46, end: 206.77, bars: "89-112", purpose: "High-energy continuation; good for performance and improvisation challenges." },
    { name: "Outro / Final Phrase", start: 206.77, end: 236.31, bars: "113-128", purpose: "Exit section; strong first mix-out lesson." }
  ] satisfies TrackSection[],
  phraseEnergy: [
    { phrase: 1, bars: "1-8", start: 0.0, end: 14.77, energy: 0.3512, peak: 0.6498 },
    { phrase: 2, bars: "9-16", start: 14.77, end: 29.54, energy: 0.4542, peak: 0.6365 },
    { phrase: 3, bars: "17-24", start: 29.54, end: 44.31, energy: 0.4391, peak: 0.6205 },
    { phrase: 4, bars: "25-32", start: 44.31, end: 59.08, energy: 0.4413, peak: 0.627 },
    { phrase: 5, bars: "33-40", start: 59.08, end: 73.85, energy: 0.4496, peak: 0.6324 },
    { phrase: 6, bars: "41-48", start: 73.85, end: 88.62, energy: 0.1212, peak: 0.522 },
    { phrase: 7, bars: "49-56", start: 88.62, end: 103.38, energy: 0.4326, peak: 0.6072 },
    { phrase: 8, bars: "57-64", start: 103.38, end: 118.15, energy: 0.4201, peak: 0.5516 },
    { phrase: 9, bars: "65-72", start: 118.15, end: 132.92, energy: 0.4432, peak: 0.6117 },
    { phrase: 10, bars: "73-80", start: 132.92, end: 147.69, energy: 0.3408, peak: 0.4339 },
    { phrase: 11, bars: "81-88", start: 147.69, end: 162.46, energy: 0.0951, peak: 0.5786 },
    { phrase: 12, bars: "89-96", start: 162.46, end: 177.23, energy: 0.453, peak: 0.6267 },
    { phrase: 13, bars: "97-104", start: 177.23, end: 192.0, energy: 0.4475, peak: 0.6256 },
    { phrase: 14, bars: "105-112", start: 192.0, end: 206.77, energy: 0.4737, peak: 0.63 },
    { phrase: 15, bars: "113-120", start: 206.77, end: 221.54, energy: 0.4531, peak: 0.629 },
    { phrase: 16, bars: "121-128", start: 221.54, end: 236.31, energy: 0.4523, peak: 0.6301 }
  ] satisfies PhraseEnergy[],
  dj: {
    suggestedHotCues: [
      { label: "A", name: "Intro / Opening", time: 0.0, bars: "1", lessonUse: "Load the track and count the first 8-bar phrase." },
      { label: "B", name: "Main Groove", time: 14.77, bars: "9", lessonUse: "Beginner mix-in target and first energy lift." },
      { label: "C", name: "First Breakdown", time: 73.85, bars: "41", lessonUse: "Loop/filter practice and tension-release teaching." },
      { label: "D", name: "Drop Return", time: 88.62, bars: "49", lessonUse: "Phrase-perfect re-entry practice." },
      { label: "E", name: "Bridge / Second Breakdown", time: 132.92, bars: "73", lessonUse: "Energy management and transition prep." },
      { label: "F", name: "Final Drive", time: 162.46, bars: "89", lessonUse: "Performance section and crowd-energy discussion." },
      { label: "G", name: "Outro / Mix Out", time: 206.77, bars: "113", lessonUse: "Clean exit and mix-out window." }
    ] satisfies HotCue[],
    beginnerLesson: "Count 8-bar phrases, start the incoming track on a phrase boundary, keep lows controlled, and practice a clean mix-out from bars 113-128."
  },
  analysisNotes: [
    "This is a one-track vertical slice, not the final automatic-upload system.",
    "Duration aligns closely with 128 bars at 130 BPM.",
    "Key/chord labels are provisional until stems, MIDI, or creator notes are added."
  ]
};

export type JungleJuiceTrack = typeof jungleJuiceTrack;
