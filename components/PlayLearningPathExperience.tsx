"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

type PlayLearningPathExperienceProps = {
  track: MusicXrayTrack;
};

type TrackSection = MusicXrayTrack["sections"][number];
type TrackPhrase = MusicXrayTrack["phraseEnergy"][number];

type ChecklistKey =
  | "knowsBpm"
  | "countsFour"
  | "understandsBar"
  | "followsPhrase"
  | "usedPulseTrainer"
  | "practicedRhythm"
  | "noticedBreakdown"
  | "understandsNotesLater";

type RhythmPattern = {
  title: string;
  description: string;
  count: string;
  tap: string;
};

type InstrumentPreview = {
  name: string;
  current: string;
  later: string;
};

type PerformanceStep = {
  title: string;
  body: string;
  targetLabel: string;
  targetSeconds: number;
  checklistKey?: ChecklistKey;
};

const CHECKLIST_STORAGE_KEY = getJungleJuiceLearningPath("play").checklistStorageKey;
const ACTIVE_BOUNDARY_EPSILON_SECONDS = 0.02;

const checklistItems: Array<{ key: ChecklistKey; label: string }> = [
  { key: "knowsBpm", label: "I know the BPM of Jungle Juice." },
  { key: "countsFour", label: "I can count 1 2 3 4 with the track." },
  { key: "understandsBar", label: "I understand that 4 beats make one bar here." },
  { key: "followsPhrase", label: "I can follow one 8-bar phrase." },
  { key: "usedPulseTrainer", label: "I used the Pulse Trainer." },
  { key: "practicedRhythm", label: "I practiced one rhythm grid pattern." },
  { key: "noticedBreakdown", label: "I noticed a breakdown and kept counting." },
  { key: "understandsNotesLater", label: "I understand why exact notes come later." }
];

const defaultChecklist = checklistItems.reduce(
  (state, item) => ({ ...state, [item.key]: false }),
  {} as Record<ChecklistKey, boolean>
);

const rhythmPatterns: RhythmPattern[] = [
  {
    title: "Pattern 1: Quarter-note pulse",
    description: "Clap, tap, mute, or play every numbered beat.",
    count: "Count: 1   2   3   4",
    tap: "Tap:   X   X   X   X"
  },
  {
    title: "Pattern 2: Backbeat feel",
    description: "Tap beats 2 and 4 while the track keeps moving.",
    count: "Count: 1   2   3   4",
    tap: "Tap:       X       X"
  },
  {
    title: "Pattern 3: Eighth-note movement",
    description: "Tap the steady subdivisions between the numbered beats.",
    count: "Count: 1 & 2 & 3 & 4 &",
    tap: "Tap:   X X X X X X X X"
  }
];

const instrumentPreviews: InstrumentPreview[] = [
  {
    name: "Piano / Keyboard",
    current: "Pulse, bar counting, and simple rhythmic playing.",
    later: "Exact notes, chords, voicings, and hook."
  },
  {
    name: "Drums / Pads",
    current: "Tap pulse and backbeat patterns.",
    later: "Exact groove, fills, and section changes."
  },
  {
    name: "Bass",
    current: "Follow phrase and section movement.",
    later: "Confirmed bassline and root movement."
  },
  {
    name: "Guitar",
    current: "Muted rhythm and phrase counting.",
    later: "Chord shapes or riffs once harmony is confirmed."
  },
  {
    name: "Voice / Melody",
    current: "Timing and phrase awareness.",
    later: "Melody and vocal/rhythm phrasing if available."
  }
];

const futureUnlocks = [
  "Exact key",
  "Chord progression",
  "Bassline",
  "Melody / hook",
  "Piano version",
  "Guitar version",
  "Drum groove",
  "Improvisation scale",
  "Note accuracy checking",
  "MIDI keyboard input",
  "Microphone/audio input"
];

const performanceSteps: PerformanceStep[] = [
  {
    title: "1. Press play.",
    body: "Start at the beginning and let the track establish the pulse.",
    targetLabel: "Jump to intro",
    targetSeconds: 0,
    checklistKey: "countsFour"
  },
  {
    title: "2. Count 1 2 3 4 with the track.",
    body: "Say the beat numbers out loud until the pulse feels steady.",
    targetLabel: "Restart count",
    targetSeconds: 0,
    checklistKey: "countsFour"
  },
  {
    title: "3. Tap beat 1 of each bar for 8 bars.",
    body: "Use the first full groove phrase to practice control.",
    targetLabel: "Jump to phrase 2",
    targetSeconds: 14.77,
    checklistKey: "followsPhrase"
  },
  {
    title: "4. Tap every beat for 8 bars.",
    body: "Keep the same volume and spacing for the whole phrase.",
    targetLabel: "Jump to phrase 3",
    targetSeconds: 29.54,
    checklistKey: "practicedRhythm"
  },
  {
    title: "5. Stop during a breakdown and keep counting silently.",
    body: "The sound changes, but the time continues.",
    targetLabel: "Jump to breakdown",
    targetSeconds: 73.85,
    checklistKey: "noticedBreakdown"
  },
  {
    title: "6. Come back in when the groove returns.",
    body: "Re-enter with the pulse when the energy comes back.",
    targetLabel: "Jump to drop return",
    targetSeconds: 88.62,
    checklistKey: "countsFour"
  },
  {
    title: "7. Finish cleanly at the outro.",
    body: "Count the ending and stop with intention.",
    targetLabel: "Jump to outro",
    targetSeconds: 206.77,
    checklistKey: "followsPhrase"
  }
];

function phraseInstruction(phrase: TrackPhrase, section?: TrackSection) {
  if (phrase.phrase === 1) return "Count the intro. Do not play yet - just find the pulse.";
  if (phrase.phrase === 2) return "Tap beat 1 of every bar.";
  if (section?.name.includes("First Breakdown")) return "Notice the energy drop. Keep counting even when the track changes.";
  if (section?.name.includes("Drop Return")) return "Groove returns. Lock back into the pulse.";
  if (section?.name.includes("Bridge")) return "Stay steady through the contrast and count silently if you stop playing.";
  if (section?.name.includes("Final Drive")) return "Keep your rhythm controlled through the final push.";
  if (section?.name.includes("Outro")) return "Count the ending and prepare to stop cleanly.";
  return "Tap every beat, then try only beat 1 of each bar.";
}

function sectionInstruction(section?: TrackSection) {
  if (!section) return "Count 1 2 3 4.";
  if (section.name.includes("Opening")) return "Count 1 2 3 4 and find the pulse.";
  if (section.name.includes("Main Groove A")) return "Listen for the groove and tap beat 1 of each bar.";
  if (section.name.includes("First Breakdown")) return "Energy is dropping - keep counting through the breakdown.";
  if (section.name.includes("Drop Return")) return "Groove returns - lock back into the pulse.";
  if (section.name.includes("Bridge")) return "Energy drops again - keep the internal count steady.";
  if (section.name.includes("Final Drive")) return "Stay controlled through the final high-energy push.";
  if (section.name.includes("Outro")) return "Outro - prepare to finish or transition.";
  return "Count 1 2 3 4.";
}

function pulseFeedbackForOffset(offsetSeconds: number) {
  const absoluteOffset = Math.abs(offsetSeconds);
  if (absoluteOffset <= 0.07) return "On time";
  if (absoluteOffset <= 0.17) return offsetSeconds < 0 ? "A little early" : "A little late";
  return "Try again with the pulse";
}

export function PlayLearningPathExperience({ track }: PlayLearningPathExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [tapOffsets, setTapOffsets] = useState<number[]>([]);
  const [pulseFeedback, setPulseFeedback] = useState("Tap along with the nearest beat.");
  const [selectedPattern, setSelectedPattern] = useState(rhythmPatterns[0].title);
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
  const averageOffsetMs = tapOffsets.length
    ? Math.round(tapOffsets.reduce((sum, offset) => sum + Math.abs(offset), 0) / tapOffsets.length)
    : 0;

  function seekTo(seconds: number) {
    playerRef.current?.seekTo(seconds);
  }

  function toggleChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: !current[key] }));
  }

  function markChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: true }));
  }

  function handleSectionJump(section: TrackSection) {
    seekTo(section.start);
    markChecklist("countsFour");
    if (section.name.includes("Breakdown")) markChecklist("noticedBreakdown");
  }

  function handlePhraseJump(phrase: TrackPhrase) {
    const section = relatedSectionForPhrase(phrase);
    seekTo(phrase.start);
    markChecklist("followsPhrase");
    if (section?.name.includes("Breakdown")) markChecklist("noticedBreakdown");
  }

  function handlePatternPractice(pattern: RhythmPattern) {
    setSelectedPattern(pattern.title);
    markChecklist("practicedRhythm");
  }

  function handlePerformanceJump(step: PerformanceStep) {
    seekTo(step.targetSeconds);
    if (step.checklistKey) markChecklist(step.checklistKey);
  }

  function relatedSectionForPhrase(phrase: TrackPhrase) {
    return track.sections.find((section) => phrase.start >= section.start && phrase.start < section.end);
  }

  const handlePulseTap = useCallback(() => {
    const nearestBeat = Math.round(currentTime / track.beatGrid.beatSeconds) * track.beatGrid.beatSeconds;
    const offsetSeconds = currentTime - nearestBeat;
    const offsetMs = Math.round(offsetSeconds * 1000);
    const nextFeedback = pulseFeedbackForOffset(offsetSeconds);

    setTapCount((count) => count + 1);
    setTapOffsets((offsets) => [...offsets.slice(-11), offsetMs]);
    setPulseFeedback(nextFeedback);
    markChecklist("usedPulseTrainer");
  }, [currentTime, track.beatGrid.beatSeconds]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isPulseTapButton = target?.closest(".pulseTapButton");
      const isInteractiveTarget = target?.closest("button, a, input, textarea, select, [role='button']");
      if (event.code !== "Space" || event.repeat) return;
      if (isInteractiveTarget && !isPulseTapButton) return;
      event.preventDefault();
      handlePulseTap();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePulseTap]);

  return (
    <main>
      <MainNav track={track} />

      <section className="playHero">
        <div className="playHeroText">
          <p className="eyebrow">Musician Learning Path</p>
          <h1>Play It: {track.title}</h1>
          <p className="heroLead">
            Play It teaches you how to perform with Jungle Juice as a musician: feel the pulse, count the bars, follow the sections, and practice rhythm before learning exact notes.
          </p>
          <div className="masteryCallout">
            <span>First Player Mastery Moment</span>
            <strong>Tap the pulse and follow one 8-bar phrase in time.</strong>
            <p>Even before notes are confirmed, you can learn timing, listening, control, phrase awareness, and beginner performance confidence.</p>
          </div>
          <div className="heroActions">
            <Link className="secondaryButton" href={track.xrayRoute}>Back to Music X-Ray</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "dj")}>DJ It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "produce")}>Produce It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "theory")}>Theory</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "improvise")}>Improvise</Link>
          </div>
        </div>
        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="BPM" value={`${track.bpm}`} note="beats per minute" />
          <StatPill label="Time signature" value={track.timeSignature} note="4 beats per bar" />
          <StatPill label="Estimated structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Harmony warning" value="Not confirmed" note="Exact notes, chords, melody, and bassline are not confirmed yet." />
        </div>
      </section>

      <section className="warningCallout" aria-label="Play harmony warning">
        <strong>Exact notes, chords, melody, and bassline are not confirmed yet.</strong>
        <p>This Play It path safely focuses on pulse, timing, 4/4 counting, bars, 8-bar phrases, section awareness, rhythm practice, and performance confidence.</p>
      </section>

      <div className="gridTwo playGrid">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Beginner mental model</p>
              <h2>How Musicians Think About a Track</h2>
            </div>
            <p className="mutedText">
              First you feel the beat. Then you count bars. Then you hear phrases. Then you notice section changes. Then you add notes, chords, basslines, melodies, or drums. Playing music starts with timing before complexity.
            </p>
            <div className="conceptGrid">
              <dl className="conceptList">
                <div>
                  <dt>Pulse</dt>
                  <dd>The steady feeling that keeps the track moving.</dd>
                </div>
                <div>
                  <dt>Beat</dt>
                  <dd>The count you tap or nod to.</dd>
                </div>
                <div>
                  <dt>Phrase</dt>
                  <dd>An 8-bar musical sentence you can follow.</dd>
                </div>
                <div>
                  <dt>Performance</dt>
                  <dd>Listening, timing, control, then notes later.</dd>
                </div>
              </dl>
              <div className="diagram rhythmDiagram" aria-label="Musician structure diagram">
                <span>Pulse -&gt; Beat -&gt; Bar -&gt; Phrase -&gt; Section -&gt; Performance</span>
                <span>Beat:   1   2   3   4</span>
                <span>Bar:    |-----------|</span>
                <span>Phrase: 8 bars = one musical sentence</span>
                <span>Player goal: stay locked to the pulse</span>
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

          <section className="card">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">8-Bar Phrase Follow-Along</p>
                <h2>Practice the track in 16 phrase targets</h2>
              </div>
              <span className="tinyBadge">{track.phraseEnergy.length} phrases</span>
            </div>
            <p className="mutedText">
              Click a phrase, count the bar range, and practice staying in time. These targets teach how to play with the track before exact notes are known.
            </p>
            <div className="phraseGrid">
              {track.phraseEnergy.map((phrase) => {
                const section = relatedSectionForPhrase(phrase);
                const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
                const isActive = activeTime >= phrase.start && activeTime < phrase.end;
                return (
                  <button
                    aria-current={isActive ? "true" : undefined}
                    className={`phraseCard playPhraseCard${isActive ? " active" : ""}`}
                    key={phrase.phrase}
                    type="button"
                    onClick={() => handlePhraseJump(phrase)}
                  >
                    <span>Phrase {phrase.phrase}</span>
                    <strong>Bars {phrase.bars}</strong>
                    <small>{formatTime(phrase.start)} start</small>
                    <small>{section?.name ?? "Section boundary"}</small>
                    <em>{phraseInstruction(phrase, section)}</em>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Rhythm Grid Practice</p>
              <h2>Three safe beginner rhythms</h2>
            </div>
            <p className="mutedText">
              Practice these by clapping, tapping, using a drum pad, keyboard key, guitar mute, or body percussion.
            </p>
            <div className="rhythmPatternGrid">
              {rhythmPatterns.map((pattern) => (
                <article className={`rhythmPatternCard${selectedPattern === pattern.title ? " active" : ""}`} key={pattern.title}>
                  <h3>{pattern.title}</h3>
                  <p>{pattern.description}</p>
                  <div className="rhythmRows" aria-label={`${pattern.title} diagram`}>
                    <span>{pattern.count}</span>
                    <span>{pattern.tap}</span>
                  </div>
                  <button className="secondaryButton" type="button" onClick={() => handlePatternPractice(pattern)}>
                    Practice pattern
                  </button>
                </article>
              ))}
            </div>
            <p className="inlineNote">These are beginner rhythm practice patterns inspired by the track's pulse. They are not exact drum transcriptions yet.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">First Performance Recipe</p>
              <h2>Perform With Jungle Juice Without Knowing Notes Yet</h2>
            </div>
            <p className="mutedText">
              Musical performance is not only about notes. It is also about timing, listening, control, and knowing when to enter or stop.
            </p>
            <div className="performanceRecipeList">
              {performanceSteps.map((step) => (
                <article className="performanceStep" key={step.title}>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                  <button className="secondaryButton" type="button" onClick={() => handlePerformanceJump(step)}>
                    {step.targetLabel}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <EnergyCurve track={track} />
        </div>

        <div className="playSideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now Playing Musician Map</p>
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

          <section className="card pulseTrainerCard">
            <div className="cardHeader">
              <p className="eyebrow">Pulse Trainer</p>
              <h2>Tap with the beat</h2>
            </div>
            <p className="mutedText">
              At {track.bpm} BPM, one beat is about {track.beatGrid.beatSeconds.toFixed(2)} seconds. Tap along and aim for the nearest beat.
            </p>
            <button className="primaryButton pulseTapButton" type="button" aria-keyshortcuts="Space" onClick={handlePulseTap}>
              Tap Beat
            </button>
            <div className="pulseStatsGrid">
              <div className="mapMetric">
                <span>Total taps</span>
                <strong>{tapCount}</strong>
              </div>
              <div className="mapMetric">
                <span>Average offset</span>
                <strong>{tapOffsets.length ? `${averageOffsetMs} ms` : "No taps yet"}</strong>
              </div>
            </div>
            <div className={`pulseFeedback ${pulseFeedback === "On time" ? "onTime" : ""}`}>
              <span>Recent feedback</span>
              <strong>{pulseFeedback}</strong>
            </div>
            <p className="inlineNote">Pulse Trainer is a simple browser timing trainer in v0. Professional performance scoring comes later.</p>
            <p className="mutedText">Tip: click the page background, then press Spacebar to tap without using the button.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Instrument Translation Preview</p>
              <h2>How this path expands</h2>
            </div>
            <div className="instrumentPreviewGrid">
              {instrumentPreviews.map((instrument) => (
                <article className="instrumentPreviewCard" key={instrument.name}>
                  <h3>{instrument.name}</h3>
                  <p><strong>Current:</strong> {instrument.current}</p>
                  <p><strong>Later:</strong> {instrument.later}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Future Play It Unlocks</p>
              <h2>What comes later after stems/MIDI</h2>
            </div>
            <p className="mutedText">
              Once stems, MIDI, DAW notes, or confirmed musical information are added, this page can teach exact instrument parts and note-level feedback.
            </p>
            <div className="futureUnlockGrid">
              {futureUnlocks.map((unlock) => (
                <span key={unlock}>{unlock}</span>
              ))}
            </div>
          </section>

          <section className="card playChecklistCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">First Player Mastery Checklist</p>
                <h2>Track your rhythm foundation</h2>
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
                <strong>First Player Mastery Moment Complete: You can now perform with Jungle Juice by locking into the pulse and following an 8-bar phrase.</strong>
                <p>Next: use the Theory path to understand the structure.</p>
                <p>Next: use the DJ path to practice phrase timing.</p>
                <p>Later: add stems or MIDI so this page can teach exact notes, chords, bassline, and melody.</p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
