export type LearningPathId = "dj" | "produce" | "theory" | "play" | "improvise";

export type TrackSection = {
  name: string;
  start: number;
  end: number;
  bars: string;
  purpose: string;
};

export type PhraseEnergy = {
  phrase: number;
  bars: string;
  start: number;
  end: number;
  energy: number;
  peak: number;
};

export type HotCue = {
  label: string;
  name: string;
  time: number;
  bars: string;
  lessonUse: string;
};

export type LearningPath = {
  slug: LearningPathId;
  title: string;
  eyebrow: string;
  description: string;
  href: string;
};

export type MusicXrayTrack = {
  id: string;
  title: string;
  artist: string;
  fileName: string;
  audioUrl: string;
  originalAudioUrl: string;
  xrayRoute: string;
  waveformImageUrl: string;
  overviewImageUrl: string;
  durationSeconds: number;
  durationDisplay: string;
  bpm: number;
  timeSignature: string;
  barCount: number;
  beatGrid: {
    beatSeconds: number;
    barSeconds: number;
    eightBarPhraseSeconds: number;
  };
  keyEstimate: {
    value: string;
    confidence: string;
    note: string;
  };
  mood: string[];
  learningPaths: LearningPath[];
  sections: TrackSection[];
  phraseEnergy: PhraseEnergy[];
  dj: {
    suggestedHotCues: HotCue[];
    beginnerLesson: string;
  };
  analysisNotes: string[];
};
