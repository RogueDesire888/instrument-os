"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AudioXrayPlayerHandle } from "@/components/AudioXrayPlayer";
import { AudioXrayPlayer } from "@/components/AudioXrayPlayer";
import { EnergyCurve } from "@/components/EnergyCurve";
import { MainNav } from "@/components/MainNav";
import { SectionTimeline } from "@/components/SectionTimeline";
import { StatPill } from "@/components/StatPill";
import { getJungleJuiceLearningPath } from "@/data/learningPaths";
import { getLearningPathHref } from "@/lib/trackRoutes";
import type { MusicXrayTrack } from "@/types/musicXray";
import { formatTime, secondsToBar } from "@/lib/time";

type ImproviseLearningPathExperienceProps = {
  track: MusicXrayTrack;
};

type TrackSection = MusicXrayTrack["sections"][number];
type TrackPhrase = MusicXrayTrack["phraseEnergy"][number];

type ChecklistKey =
  | "notRandom"
  | "explainsMotif"
  | "builtMotif"
  | "createdVariation"
  | "leftSpace"
  | "practicedCallResponse"
  | "followedPhrase"
  | "understandsScaleLater";

type CallResponsePractice = {
  title: string;
  what: string;
  why: string;
  targetLabel: string;
  targetSeconds: number;
};

type ImprovRule = {
  title: string;
  explanation: string;
  jungleJuice: string;
};

type TranslationPreview = {
  name: string;
  current: string;
  later: string;
};

type RecipeStep = {
  title: string;
  body: string;
  targetLabel: string;
  targetSeconds: number;
  checklistKey?: ChecklistKey;
};

const CHECKLIST_STORAGE_KEY = getJungleJuiceLearningPath("improvise").checklistStorageKey;
const ACTIVE_BOUNDARY_EPSILON_SECONDS = 0.02;
const motifCountLabels = ["1", "&", "2", "&", "3", "&", "4", "&"] as const;
const defaultMotif = [true, false, true, true, false, false, false, false];

const checklistItems: Array<{ key: ChecklistKey; label: string }> = [
  { key: "notRandom", label: "I know improvisation is not random." },
  { key: "explainsMotif", label: "I can explain what a motif is." },
  { key: "builtMotif", label: "I built a simple rhythmic motif." },
  { key: "createdVariation", label: "I created a variation." },
  { key: "leftSpace", label: "I left space on purpose." },
  { key: "practicedCallResponse", label: "I practiced call-and-response." },
  { key: "followedPhrase", label: "I followed one 8-bar phrase." },
  { key: "understandsScaleLater", label: "I understand why exact scale notes come later." }
];

const defaultChecklist = checklistItems.reduce(
  (state, item) => ({ ...state, [item.key]: false }),
  {} as Record<ChecklistKey, boolean>
);

const callResponsePractices: CallResponsePractice[] = [
  {
    title: "Practice 1: Listen Only",
    what: "Start at Cue B / Main Groove. Listen for 4 bars. Do not play.",
    why: "Improvisers need to hear the groove before answering it.",
    targetLabel: "Jump to Cue B",
    targetSeconds: 14.77
  },
  {
    title: "Practice 2: Answer with One Sound",
    what: "Use one tap, one note, one drum pad, one muted guitar strum, or one keyboard key. Answer only on beat 1.",
    why: "One sound teaches timing without forcing pitch decisions.",
    targetLabel: "Jump to phrase 2",
    targetSeconds: 14.77
  },
  {
    title: "Practice 3: Repeat Your Idea",
    what: "Play the same short rhythm twice. Do not change it yet.",
    why: "Repetition makes the idea feel intentional.",
    targetLabel: "Jump to phrase 3",
    targetSeconds: 29.54
  },
  {
    title: "Practice 4: Change the Ending",
    what: "Repeat your idea, but change the last hit. This creates variation.",
    why: "Changing one small thing keeps the listener oriented.",
    targetLabel: "Jump to phrase 4",
    targetSeconds: 44.31
  }
];

const improvRules: ImprovRule[] = [
  {
    title: "1. Start simple.",
    explanation: "A short idea is easier to remember and repeat.",
    jungleJuice: "Use one bar of taps before adding anything more."
  },
  {
    title: "2. Repeat before changing.",
    explanation: "Repetition tells the listener this is an intentional idea.",
    jungleJuice: "Repeat your motif through Main Groove A before varying it."
  },
  {
    title: "3. Leave space.",
    explanation: "Silence gives the phrase shape.",
    jungleJuice: "Use fewer hits in breakdowns so the track can breathe."
  },
  {
    title: "4. Do not play over every beat.",
    explanation: "Busy playing can hide the groove.",
    jungleJuice: "Try beat 1 only, or two hits per bar."
  },
  {
    title: "5. Listen to the section.",
    explanation: "Different sections ask for different responses.",
    jungleJuice: "Grooves can hold repeated ideas; breakdowns invite space."
  },
  {
    title: "6. Use breakdowns for space.",
    explanation: "A quiet answer can be stronger than more notes.",
    jungleJuice: "During the First Breakdown, leave more silence than sound."
  },
  {
    title: "7. Use groove returns for stronger ideas.",
    explanation: "When energy comes back, your motif can come back too.",
    jungleJuice: "Bring the motif back at Main Groove B / Drop Return."
  },
  {
    title: "8. End cleanly.",
    explanation: "Stopping with control is part of improvising.",
    jungleJuice: "Use the outro to finish instead of overplaying."
  }
];

const translationPreviews: TranslationPreview[] = [
  {
    name: "Piano / Keyboard",
    current: "Rhythm, one-note ideas, and phrase awareness.",
    later: "Confirmed scale, chords, melody, and right-hand riffs."
  },
  {
    name: "Drums / Pads",
    current: "Tapping, body percussion, and motif builder.",
    later: "Exact drum fills, pad performance, and groove variations."
  },
  {
    name: "Bass",
    current: "Phrase timing and rhythmic ideas.",
    later: "Root notes, bassline variations, and fills."
  },
  {
    name: "Guitar",
    current: "Muted rhythm and one-note ideas.",
    later: "Scale shapes, riffs, and chord stabs."
  },
  {
    name: "Voice",
    current: "Rhythmic syllables, call-and-response, and space.",
    later: "Melody, ad-libs, phrasing, and harmony."
  },
  {
    name: "DJ Performance",
    current: "Phrase awareness and energy response.",
    later: "Loop improvisation, hot cue play, and live remixing."
  }
];

const futureUnlocks = [
  "Confirmed key",
  "Safe scale notes",
  "Chord tones",
  "Bassline response",
  "Melody response",
  "Piano improvisation",
  "Guitar improvisation",
  "Vocal ad-libs",
  "Drum fills",
  "MIDI pad performance",
  "AI call-and-response",
  "Real-time input scoring"
];

const recipeSteps: RecipeStep[] = [
  {
    title: "1. Press play.",
    body: "Start at the beginning and let the groove appear.",
    targetLabel: "Jump to intro",
    targetSeconds: 0,
    checklistKey: "notRandom"
  },
  {
    title: "2. Listen for one full 8-bar phrase.",
    body: "Do not answer until you know where the pulse is.",
    targetLabel: "Jump to phrase 1",
    targetSeconds: 0,
    checklistKey: "followedPhrase"
  },
  {
    title: "3. Tap one simple rhythm for one bar.",
    body: "Use the motif builder pattern or one sound.",
    targetLabel: "Jump to phrase 2",
    targetSeconds: 14.77,
    checklistKey: "builtMotif"
  },
  {
    title: "4. Repeat the same rhythm.",
    body: "Make it feel intentional before changing it.",
    targetLabel: "Jump to phrase 3",
    targetSeconds: 29.54,
    checklistKey: "explainsMotif"
  },
  {
    title: "5. Change only the ending.",
    body: "Variation works best when one detail changes.",
    targetLabel: "Jump to phrase 4",
    targetSeconds: 44.31,
    checklistKey: "createdVariation"
  },
  {
    title: "6. Leave one bar of silence.",
    body: "Space is part of the idea, not a mistake.",
    targetLabel: "Jump to breakdown",
    targetSeconds: 73.85,
    checklistKey: "leftSpace"
  },
  {
    title: "7. Bring the idea back when the groove returns.",
    body: "Let the return feel confident but controlled.",
    targetLabel: "Jump to drop return",
    targetSeconds: 88.62,
    checklistKey: "practicedCallResponse"
  },
  {
    title: "8. Stop cleanly at the outro.",
    body: "End the phrase with control.",
    targetLabel: "Jump to outro",
    targetSeconds: 206.77,
    checklistKey: "followedPhrase"
  }
];

function sectionInstruction(section?: TrackSection) {
  if (!section) return "Listen first. Find the pulse before adding anything.";
  if (section.name.includes("Opening")) return "Listen first. Find the pulse before adding anything.";
  if (section.name.includes("Main Groove A")) return "Create a short idea and repeat it.";
  if (section.name.includes("First Breakdown")) return "Use more space. Let the track breathe.";
  if (section.name.includes("Drop Return")) return "Bring your idea back with more confidence.";
  if (section.name.includes("Bridge")) return "Change the rhythm or leave silence.";
  if (section.name.includes("Final Drive")) return "Use your strongest repeated idea.";
  if (section.name.includes("Outro")) return "End cleanly. Do not overplay.";
  return "Listen, create, repeat, vary, and leave space.";
}

function phraseChallenge(phrase: TrackPhrase, section?: TrackSection) {
  if (phrase.phrase === 1) return "Listen only. Find the pulse.";
  if (phrase.phrase === 2) return "Tap only beat 1 of each bar.";
  if (phrase.phrase === 3) return "Create a 1-bar rhythm and repeat it.";
  if (section?.name.includes("First Breakdown")) return "Leave more silence than sound.";
  if (section?.name.includes("Drop Return")) return "Bring back your repeated idea.";
  if (section?.name.includes("Bridge")) return "Change the rhythm or leave silence.";
  if (section?.name.includes("Final Drive")) return "Use your strongest idea, but keep it controlled.";
  if (section?.name.includes("Outro")) return "End cleanly and stop with the track.";
  return "Repeat your motif, then change only one small detail.";
}

function motifLabel(pattern: boolean[]) {
  const hits = pattern.filter(Boolean).length;
  if (hits <= 2) return "Sparse";
  if (hits <= 5) return "Balanced";
  return "Busy";
}

function motifSuggestion(label: string) {
  if (label === "Sparse") return "Good. Leave space.";
  if (label === "Balanced") return "Strong beginner motif.";
  return "Try removing one or two hits so the idea can breathe.";
}

export function ImproviseLearningPathExperience({ track }: ImproviseLearningPathExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [motif, setMotif] = useState(defaultMotif);
  const [checklist, setChecklist] = useState(defaultChecklist);
  const [hasLoadedChecklist, setHasLoadedChecklist] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<Record<ChecklistKey, boolean>>;
        setChecklist({ ...defaultChecklist, ...parsed });
      }
    } catch {
      setChecklist(defaultChecklist);
    } finally {
      setHasLoadedChecklist(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedChecklist) return;
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklist));
    } catch {
      // The lesson remains usable if browser storage is unavailable.
    }
  }, [checklist, hasLoadedChecklist]);

  const activeSection = useMemo(() => {
    const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
    return (
      track.sections.find((section) => activeTime >= section.start && activeTime < section.end) ??
      track.sections[track.sections.length - 1]
    );
  }, [currentTime, track.sections]);

  const currentBar = Math.min(track.barCount, secondsToBar(currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS, track.beatGrid.barSeconds));
  const beatIndex = Math.floor((currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS) / track.beatGrid.beatSeconds);
  const beatWithinBar = (beatIndex % 4) + 1;
  const currentPhraseNumber = Math.min(track.phraseEnergy.length, Math.max(1, Math.floor((currentBar - 1) / 8) + 1));
  const activePhrase = track.phraseEnergy.find((phrase) => phrase.phrase === currentPhraseNumber) ?? track.phraseEnergy[0];
  const completedCount = checklistItems.filter((item) => checklist[item.key]).length;
  const isComplete = completedCount === checklistItems.length;
  const motifPatternText = motif.map((isOn) => (isOn ? "X" : "-")).join("   ");
  const currentMotifLabel = motifLabel(motif);
  const activeHits = motif.filter(Boolean).length;

  function seekTo(seconds: number) {
    playerRef.current?.seekTo(seconds);
  }

  function toggleChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: !current[key] }));
  }

  function markChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: true }));
  }

  function relatedSectionForPhrase(phrase: TrackPhrase) {
    return track.sections.find((section) => phrase.start >= section.start && phrase.start < section.end);
  }

  function handleSectionJump(section: TrackSection) {
    seekTo(section.start);
    markChecklist("followedPhrase");
    if (section.name.includes("Breakdown")) markChecklist("leftSpace");
  }

  function handlePhraseJump(phrase: TrackPhrase) {
    const section = relatedSectionForPhrase(phrase);
    seekTo(phrase.start);
    markChecklist("followedPhrase");
    if (section?.name.includes("Breakdown")) markChecklist("leftSpace");
  }

  function handlePracticeJump(practice: CallResponsePractice) {
    seekTo(practice.targetSeconds);
    markChecklist("practicedCallResponse");
    if (practice.title.includes("Listen")) markChecklist("leftSpace");
    if (practice.title.includes("Repeat")) markChecklist("explainsMotif");
    if (practice.title.includes("Change")) markChecklist("createdVariation");
  }

  function handleRecipeJump(step: RecipeStep) {
    seekTo(step.targetSeconds);
    if (step.checklistKey) markChecklist(step.checklistKey);
  }

  function updateMotif(nextMotif: boolean[]) {
    setMotif(nextMotif);
    markChecklist("builtMotif");
    markChecklist("explainsMotif");
    if (nextMotif.filter(Boolean).length <= 2) markChecklist("leftSpace");
  }

  function toggleMotifCell(index: number) {
    const nextMotif = motif.map((isOn, cellIndex) => (cellIndex === index ? !isOn : isOn));
    updateMotif(nextMotif);
  }

  function clearMotif() {
    updateMotif(Array.from({ length: motifCountLabels.length }, () => false));
    markChecklist("leftSpace");
  }

  function usePreset(pattern: boolean[]) {
    updateMotif(pattern);
  }

  function createVariation() {
    const nextMotif = [...motif];
    const activeIndexes = nextMotif.flatMap((isOn, index) => (isOn ? [index] : []));

    if (!activeIndexes.length) {
      nextMotif[0] = true;
      nextMotif[4] = true;
    } else if (activeIndexes.length >= 6) {
      nextMotif[activeIndexes[activeIndexes.length - 1]] = false;
    } else {
      const lastActive = activeIndexes[activeIndexes.length - 1];
      const shiftedIndex = (lastActive + 1) % nextMotif.length;
      if (!nextMotif[shiftedIndex]) {
        nextMotif[lastActive] = false;
        nextMotif[shiftedIndex] = true;
      } else {
        const firstEmpty = nextMotif.findIndex((isOn) => !isOn);
        if (firstEmpty >= 0) nextMotif[firstEmpty] = true;
      }
    }

    updateMotif(nextMotif);
    markChecklist("createdVariation");
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="improvHero">
        <div className="improvHeroText">
          <p className="eyebrow">Creative Learning Path</p>
          <h1>Improvise: {track.title}</h1>
          <p className="heroLead">
            Improvise teaches you how to create with Jungle Juice: make short ideas, repeat them, change them, leave space, and respond to the groove.
          </p>
          <div className="masteryCallout">
            <span>First Improviser Mastery Moment</span>
            <strong>Create a short rhythmic idea, repeat it, vary it, and leave space over one 8-bar phrase.</strong>
            <p>Even before notes are confirmed, you can create musical ideas through rhythm, repetition, variation, and listening.</p>
          </div>
          <div className="heroActions">
            <Link className="secondaryButton" href={track.xrayRoute}>Back to Music X-Ray</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "dj")}>DJ It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "produce")}>Produce It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "theory")}>Theory</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "play")}>Play It</Link>
          </div>
        </div>
        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="BPM" value={`${track.bpm}`} note="beats per minute" />
          <StatPill label="Time signature" value={track.timeSignature} note="4 beats per bar" />
          <StatPill label="Estimated structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Harmony warning" value="Not confirmed" note="Exact key, scale, chords, melody, and bassline are not confirmed yet." />
        </div>
      </section>

      <section className="warningCallout" aria-label="Improvise harmony warning">
        <strong>Exact key, scale, chords, melody, and bassline are not confirmed yet.</strong>
        <p>This Improvise path safely focuses on rhythmic improvisation, one-note ideas, body percussion, call-and-response, repetition, variation, space, phrase awareness, and confidence.</p>
      </section>

      <div className="gridTwo improvGrid">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Beginner mental model</p>
              <h2>How Improvisers Think</h2>
            </div>
            <p className="mutedText">
              Improvising does not mean playing random notes. Improvising means making a small idea and developing it. Start with rhythm before notes. Short ideas are easier to remember. Repetition makes an idea feel intentional. Variation keeps it interesting. Space lets the music breathe. Phrases help your ideas feel organized.
            </p>
            <div className="conceptGrid">
              <dl className="conceptList">
                <div>
                  <dt>Motif</dt>
                  <dd>A short idea you can repeat.</dd>
                </div>
                <div>
                  <dt>Variation</dt>
                  <dd>The same idea with one small change.</dd>
                </div>
                <div>
                  <dt>Space</dt>
                  <dd>The silence that makes the idea breathe.</dd>
                </div>
                <div>
                  <dt>Response</dt>
                  <dd>Your answer to the groove.</dd>
                </div>
              </dl>
              <div className="diagram rhythmDiagram" aria-label="Improviser structure diagram">
                <span>Listen -&gt; Create -&gt; Repeat -&gt; Vary -&gt; Leave Space -&gt; Respond</span>
                <span>Idea:      X   -   X   X</span>
                <span>Repeat:    X   -   X   X</span>
                <span>Vary:      X   X   -   X</span>
                <span>Space:     -   -   -   -</span>
              </div>
            </div>
          </section>

          <AudioXrayPlayer ref={playerRef} track={track} onTimeChange={setCurrentTime} />
          <SectionTimeline
            track={track}
            currentTime={currentTime}
            activeSectionName={activeSection?.name}
            onSeek={seekTo}
          />

          <section className="card motifBuilderCard">
            <div className="cardHeader">
              <p className="eyebrow">Rhythmic Motif Builder</p>
              <h2>Build a 1-bar idea without notes</h2>
            </div>
            <p className="mutedText">
              Click the cells to turn hits on and off. This is visual training only: no audio synthesis, no scale guessing, and no invented notes.
            </p>
            <div className="motifGrid" aria-label="One-bar rhythmic motif grid">
              {motifCountLabels.map((label, index) => (
                <button
                  aria-pressed={motif[index]}
                  className={`motifCell${motif[index] ? " active" : ""}`}
                  key={`${label}-${index}`}
                  type="button"
                  onClick={() => toggleMotifCell(index)}
                >
                  <span>{label}</span>
                  <strong>{motif[index] ? "X" : "-"}</strong>
                </button>
              ))}
            </div>
            <div className="motifReadout">
              <div>
                <span>Selected pattern</span>
                <strong>{motifPatternText}</strong>
              </div>
              <div>
                <span>Density</span>
                <strong>{currentMotifLabel}</strong>
              </div>
              <div>
                <span>Suggestion</span>
                <strong>{motifSuggestion(currentMotifLabel)}</strong>
              </div>
              <div>
                <span>Hits</span>
                <strong>{activeHits} of 8</strong>
              </div>
            </div>
            <div className="motifControls">
              <button className="secondaryButton" type="button" onClick={clearMotif}>Clear pattern</button>
              <button className="secondaryButton" type="button" onClick={() => usePreset([true, false, true, false, true, false, true, false])}>Use simple pulse</button>
              <button className="secondaryButton" type="button" onClick={() => usePreset([false, false, true, false, false, false, true, false])}>Use backbeat</button>
              <button className="secondaryButton" type="button" onClick={() => usePreset([true, true, true, true, true, true, true, true])}>Use eighth notes</button>
              <button className="primaryButton" type="button" onClick={createVariation}>Create variation</button>
            </div>
            <p className="inlineNote">Motif Builder is visual training in v0. Later it can trigger sounds, MIDI, pads, or instrument input.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Call and Response Practice</p>
              <h2>Answer the groove</h2>
            </div>
            <p className="mutedText">
              Improvisation can feel like a conversation. The track gives you a groove. You answer with a short idea.
            </p>
            <div className="callResponseGrid">
              {callResponsePractices.map((practice) => (
                <article className="callResponseCard" key={practice.title}>
                  <h3>{practice.title}</h3>
                  <p><strong>What to do:</strong> {practice.what}</p>
                  <p><strong>Why it matters:</strong> {practice.why}</p>
                  <button className="secondaryButton" type="button" onClick={() => handlePracticeJump(practice)}>
                    {practice.targetLabel}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Improvisation Rules for Beginners</p>
              <h2>Creative limits that help</h2>
            </div>
            <div className="improvRuleGrid">
              {improvRules.map((rule) => (
                <article className="improvRuleCard" key={rule.title}>
                  <h3>{rule.title}</h3>
                  <p><strong>Simple:</strong> {rule.explanation}</p>
                  <p><strong>In Jungle Juice:</strong> {rule.jungleJuice}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">8-Bar Improv Challenges</p>
                <h2>Use each phrase as a creative prompt</h2>
              </div>
              <span className="tinyBadge">{track.phraseEnergy.length} phrases</span>
            </div>
            <p className="mutedText">
              Each phrase gives you one focused improvisation job. Click a phrase to jump there and practice the prompt.
            </p>
            <div className="phraseGrid">
              {track.phraseEnergy.map((phrase) => {
                const section = relatedSectionForPhrase(phrase);
                const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
                const isActive = activeTime >= phrase.start && activeTime < phrase.end;
                return (
                  <button
                    aria-current={isActive ? "true" : undefined}
                    className={`phraseCard improvPhraseCard${isActive ? " active" : ""}`}
                    key={phrase.phrase}
                    type="button"
                    onClick={() => handlePhraseJump(phrase)}
                  >
                    <span>Phrase {phrase.phrase}</span>
                    <strong>Bars {phrase.bars}</strong>
                    <small>{formatTime(phrase.start)} start</small>
                    <small>{section?.name ?? "Section boundary"}</small>
                    <em>{phraseChallenge(phrase, section)}</em>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">First Improv Performance Recipe</p>
              <h2>Improvise With Jungle Juice Without Knowing Notes Yet</h2>
            </div>
            <p className="mutedText">
              Improvisation is controlled creativity, not random playing. This recipe gives you a repeatable first performance.
            </p>
            <div className="performanceRecipeList">
              {recipeSteps.map((step) => (
                <article className="performanceStep" key={step.title}>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                  <button className="secondaryButton" type="button" onClick={() => handleRecipeJump(step)}>
                    {step.targetLabel}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <EnergyCurve track={track} />
        </div>

        <div className="improvSideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now Playing Improv Map</p>
              <h2>{activeSection?.name}</h2>
            </div>
            <div className="musicianMapGrid">
              <div className="mapMetric">
                <span>Current time</span>
                <strong>{formatTime(currentTime)}</strong>
              </div>
              <div className="mapMetric">
                <span>Estimated bar</span>
                <strong>{currentBar}</strong>
              </div>
              <div className="mapMetric">
                <span>Beat in bar</span>
                <strong>{beatWithinBar} of 4</strong>
              </div>
              <div className="mapMetric">
                <span>8-bar phrase</span>
                <strong>{currentPhraseNumber}</strong>
              </div>
            </div>
            <p className="challengeBox">{sectionInstruction(activeSection)}</p>
            <p className="mutedText">Phrase {activePhrase?.phrase}: bars {activePhrase?.bars}. Start around {formatTime(activePhrase?.start ?? 0)}.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Improvisation Translation Preview</p>
              <h2>How this path expands</h2>
            </div>
            <div className="instrumentPreviewGrid">
              {translationPreviews.map((item) => (
                <article className="instrumentPreviewCard" key={item.name}>
                  <h3>{item.name}</h3>
                  <p><strong>Current:</strong> {item.current}</p>
                  <p><strong>Later:</strong> {item.later}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Future Improv Unlocks</p>
              <h2>What comes later after stems/MIDI</h2>
            </div>
            <p className="mutedText">
              Once stems, MIDI, DAW notes, or confirmed musical information are added, this page can teach pitch-aware improvisation and real input feedback.
            </p>
            <div className="futureUnlockGrid">
              {futureUnlocks.map((unlock) => (
                <span key={unlock}>{unlock}</span>
              ))}
            </div>
          </section>

          <section className="card improvChecklistCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">First Improviser Mastery Checklist</p>
                <h2>Track your first creative idea</h2>
              </div>
              <div className="progressScore">{completedCount}/{checklistItems.length}</div>
            </div>
            <div className="checklist">
              {checklistItems.map((item) => (
                <button
                  className={checklist[item.key] ? "checkItem complete" : "checkItem"}
                  disabled={!hasLoadedChecklist}
                  key={item.key}
                  type="button"
                  onClick={() => toggleChecklist(item.key)}
                >
                  <span>{checklist[item.key] ? "✓" : "○"}</span>
                  {item.label}
                </button>
              ))}
            </div>
            {isComplete ? (
              <div className="completionCallout">
                <strong>First Improviser Mastery Moment Complete: You created, repeated, varied, and spaced a musical idea over Jungle Juice.</strong>
                <p>Next: use the Play path to strengthen pulse.</p>
                <p>Next: use the Theory path to understand phrases and sections.</p>
                <p>Later: add stems or MIDI so this page can teach exact scales, chord tones, bassline response, and melody response.</p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
