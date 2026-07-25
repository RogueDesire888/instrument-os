"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AudioXrayPlayerHandle } from "@/components/AudioXrayPlayer";
import { AudioXrayPlayer } from "@/components/AudioXrayPlayer";
import { EnergyCurve } from "@/components/EnergyCurve";
import { HotCueTable } from "@/components/HotCueTable";
import { MainNav } from "@/components/MainNav";
import { SectionTimeline } from "@/components/SectionTimeline";
import { StatPill } from "@/components/StatPill";
import { getJungleJuiceLearningPath } from "@/data/learningPaths";
import { getLearningPathHref } from "@/lib/trackRoutes";
import type { MusicXrayTrack } from "@/types/musicXray";
import { formatTime } from "@/lib/time";

type DjLearningPathExperienceProps = {
  track: MusicXrayTrack;
};

type TrackHotCue = MusicXrayTrack["dj"]["suggestedHotCues"][number];
type TrackPhrase = MusicXrayTrack["phraseEnergy"][number];

type ChecklistKey =
  | "knowsBpm"
  | "explainsHotCue"
  | "jumpedCueC"
  | "jumpedCueD"
  | "jumpedCueG"
  | "countedPhrase"
  | "understandsPhraseTiming";

type MixerState = {
  channelA: number;
  channelB: number;
  lowA: number;
  lowB: number;
  midA: number;
  midB: number;
  highA: number;
  highB: number;
  crossfader: number;
};

const CHECKLIST_STORAGE_KEY = getJungleJuiceLearningPath("dj").checklistStorageKey;

const checklistItems: Array<{ key: ChecklistKey; label: string }> = [
  { key: "knowsBpm", label: "I know the BPM of Jungle Juice." },
  { key: "explainsHotCue", label: "I can explain what a hot cue is." },
  { key: "jumpedCueC", label: "I jumped to Cue C and heard the breakdown." },
  { key: "jumpedCueD", label: "I jumped to Cue D and heard the groove return." },
  { key: "jumpedCueG", label: "I jumped to Cue G and found the mix-out section." },
  { key: "countedPhrase", label: "I counted one 8-bar phrase." },
  { key: "understandsPhraseTiming", label: "I understand why phrase timing matters." }
];

const defaultChecklist = checklistItems.reduce(
  (state, item) => ({ ...state, [item.key]: false }),
  {} as Record<ChecklistKey, boolean>
);

const defaultMixer: MixerState = {
  channelA: 82,
  channelB: 18,
  lowA: 68,
  lowB: 42,
  midA: 64,
  midB: 50,
  highA: 58,
  highB: 54,
  crossfader: 24
};

const cueNotice: Record<string, string> = {
  A: "The intro establishes the pulse. Start counting bars immediately.",
  B: "The main groove arrives. This is a strong beginner mix-in target.",
  C: "Energy drops; this is useful for teaching contrast and phrase changes.",
  D: "The groove returns. Hear how the track lifts after the breakdown.",
  E: "A second energy dip prepares another transition decision.",
  F: "The final drive pushes energy forward before the exit.",
  G: "The outro is the safest first mix-out window."
};

export function DjLearningPathExperience({ track }: DjLearningPathExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [checklist, setChecklist] = useState(defaultChecklist);
  const [hasLoadedChecklist, setHasLoadedChecklist] = useState(false);
  const [mixer, setMixer] = useState<MixerState>(defaultMixer);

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
    return (
      track.sections.find((section) => currentTime >= section.start && currentTime < section.end) ??
      track.sections[track.sections.length - 1]
    );
  }, [currentTime, track.sections]);

  const completedCount = checklistItems.filter((item) => checklist[item.key]).length;
  const isComplete = completedCount === checklistItems.length;

  function markChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: true }));
  }

  function toggleChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: !current[key] }));
  }

  function seekTo(seconds: number) {
    playerRef.current?.seekTo(seconds);
  }

  function handleCueJump(cue: TrackHotCue) {
    seekTo(cue.time);
    if (cue.label === "C") markChecklist("jumpedCueC");
    if (cue.label === "D") markChecklist("jumpedCueD");
    if (cue.label === "G") markChecklist("jumpedCueG");
  }

  function handlePhraseJump(phrase: TrackPhrase) {
    seekTo(phrase.start);
    markChecklist("countedPhrase");
  }

  function relatedSectionForPhrase(phrase: TrackPhrase) {
    return track.sections.find((section) => phrase.start >= section.start && phrase.start < section.end);
  }

  function handleTableCueJump(seconds: number) {
    const cue = track.dj.suggestedHotCues.find((item) => item.time === seconds);
    if (cue) {
      handleCueJump(cue);
      return;
    }
    seekTo(seconds);
  }

  function energyLabel(energy: number) {
    if (energy < 0.2) return "Low";
    if (energy < 0.42) return "Medium";
    return "High";
  }

  function updateMixer(key: keyof MixerState, value: number) {
    setMixer((current) => ({ ...current, [key]: value }));
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="djHero">
        <div className="djHeroText">
          <p className="eyebrow">DJ Deck Mastery</p>
          <h1>DJ It: {track.title}</h1>
          <p className="heroLead">
            DJ It teaches you how to read Jungle Juice like a DJ: BPM, 8-bar phrases, hot cues, breakdowns, drops, and mix-out timing.
          </p>
          <div className="masteryCallout">
            <span>First DJ Mastery Moment</span>
            <strong>Count the track in 8-bar phrases and jump between hot cues.</strong>
            <p>Use the cue buttons and timeline to hear where the energy dips, returns, and exits.</p>
          </div>
          <div className="heroActions">
            <Link className="secondaryButton" href={track.xrayRoute}>Back to Music X-Ray</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "produce")}>Produce It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "theory")}>Theory</Link>
          </div>
        </div>
        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="BPM" value={`${track.bpm}`} note="steady dance tempo" />
          <StatPill label="Time signature" value={track.timeSignature} note="4 beats per bar" />
          <StatPill label="Estimated structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Active section" value={activeSection?.name ?? "Opening"} note={formatTime(currentTime)} />
        </div>
      </section>

      <div className="gridTwo djGrid">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Beginner mental model</p>
              <h2>How DJs Think About a Track</h2>
            </div>
            <div className="conceptGrid">
              <div>
                <dl className="conceptList">
                  <div>
                    <dt>Deck A</dt>
                    <dd>What is playing now. In this lesson, Deck A is Jungle Juice.</dd>
                  </div>
                  <div>
                    <dt>Deck B</dt>
                    <dd>What you prepare next before the crowd hears it.</dd>
                  </div>
                  <div>
                    <dt>Mixer</dt>
                    <dd>The place where the DJ blends Deck A and Deck B.</dd>
                  </div>
                  <div>
                    <dt>Hot cues</dt>
                    <dd>Musical bookmarks for intros, breakdowns, drops, and exits.</dd>
                  </div>
                  <div>
                    <dt>Phrases</dt>
                    <dd>Timing blocks that help transitions start in a musical place.</dd>
                  </div>
                  <div>
                    <dt>Energy changes</dt>
                    <dd>Breakdowns lower energy; drops or groove returns raise it again.</dd>
                  </div>
                </dl>
              </div>
              <pre className="diagram rhythmDiagram">
{`Deck A playing -> Mixer -> Crowd hears it
Deck B preview -> Headphones -> DJ prepares it`}
              </pre>
            </div>
          </section>

          <AudioXrayPlayer ref={playerRef} track={track} onTimeChange={setCurrentTime} />
          <SectionTimeline
            track={track}
            currentTime={currentTime}
            activeSectionName={activeSection?.name}
            onSeek={seekTo}
          />
          <EnergyCurve track={track} />

          <section className="card">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">Phrase counting</p>
                <h2>8-Bar Phrase Counter</h2>
              </div>
              <span className="tinyBadge">{track.phraseEnergy.length} phrases</span>
            </div>
            <p className="mutedText">
              At {track.bpm} BPM, Jungle Juice is mapped as a {track.barCount}-bar track. A phrase is treated as 8 bars for this beginner lesson.
            </p>
            <div className="phraseGrid">
              {track.phraseEnergy.map((phrase) => {
                const section = relatedSectionForPhrase(phrase);
                const isActive = currentTime >= phrase.start && currentTime < phrase.end;
                return (
                  <button
                    aria-current={isActive ? "true" : undefined}
                    className={`phraseCard${isActive ? " active" : ""}`}
                    key={phrase.phrase}
                    type="button"
                    onClick={() => handlePhraseJump(phrase)}
                  >
                    <span>Phrase {phrase.phrase}</span>
                    <strong>Bars {phrase.bars}</strong>
                    <small>{formatTime(phrase.start)} start</small>
                    <small>{section?.name ?? "Section boundary"}</small>
                    <em>{energyLabel(phrase.energy)} energy</em>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Transition recipe</p>
              <h2>Basic Mix-Out Using Cue G</h2>
            </div>
            <ol className="recipeList">
              <li>Jump to Cue G.</li>
              <li>Count 8 bars.</li>
              <li>Imagine Deck B starting on the next phrase.</li>
              <li>Keep Jungle Juice playing steady.</li>
              <li>Slowly lower Deck A volume over the phrase.</li>
              <li>Avoid changing energy too suddenly.</li>
            </ol>
            <button
              className="primaryButton"
              type="button"
              onClick={() => handleCueJump(track.dj.suggestedHotCues.find((cue) => cue.label === "G") ?? track.dj.suggestedHotCues[0])}
            >
              Jump to Cue G
            </button>
            <p className="mutedText">
              This is a visual/training recipe for now, not a full two-track mixing engine yet.
            </p>
          </section>
        </div>

        <div className="djSideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now reading</p>
              <h2>{activeSection?.name}</h2>
            </div>
            <p className="mutedText">Time: {formatTime(currentTime)} of {track.durationDisplay}</p>
            <p className="mutedText">Use the active row highlights to connect what you hear to the DJ map.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">DJ Hot Cue Training</p>
              <h2>Jump to musical bookmarks</h2>
            </div>
            <div className="cueTrainingList">
              {track.dj.suggestedHotCues.map((cue) => (
                <article className="cueTrainingCard" key={cue.label}>
                  <div className="cueTrainingHeader">
                    <div className="cueLabel">{cue.label}</div>
                    <div>
                      <strong>Cue {cue.label} - {cue.name}</strong>
                      <span>{formatTime(Math.round(cue.time))}</span>
                    </div>
                  </div>
                  <p><strong>Notice:</strong> {cueNotice[cue.label] ?? cue.lessonUse}</p>
                  <button className="secondaryButton" type="button" onClick={() => handleCueJump(cue)}>
                    Jump to cue {cue.label}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <HotCueTable track={track} currentTime={currentTime} onSeek={handleTableCueJump} />

          <section className="card virtualMixerCard">
            <div className="cardHeader">
              <p className="eyebrow">Visual training only</p>
              <h2>Virtual Mixer</h2>
            </div>
            <div className="virtualMixerDecks">
              <div className="deck">
                <p className="eyebrow">Deck A</p>
                <h3>{track.title}</h3>
                <div className="jog" />
              </div>
              <div className="deck">
                <p className="eyebrow">Deck B</p>
                <h3>Next Track Placeholder</h3>
                <div className="jog" />
              </div>
            </div>
            <div className="mixerSliderGrid">
              <MixerSlider label="Channel A volume" value={mixer.channelA} onChange={(value) => updateMixer("channelA", value)} />
              <MixerSlider label="Channel B volume" value={mixer.channelB} onChange={(value) => updateMixer("channelB", value)} />
              <MixerSlider label="Low EQ A" value={mixer.lowA} onChange={(value) => updateMixer("lowA", value)} />
              <MixerSlider label="Low EQ B" value={mixer.lowB} onChange={(value) => updateMixer("lowB", value)} />
              <MixerSlider label="Mid EQ A" value={mixer.midA} onChange={(value) => updateMixer("midA", value)} />
              <MixerSlider label="Mid EQ B" value={mixer.midB} onChange={(value) => updateMixer("midB", value)} />
              <MixerSlider label="High EQ A" value={mixer.highA} onChange={(value) => updateMixer("highA", value)} />
              <MixerSlider label="High EQ B" value={mixer.highB} onChange={(value) => updateMixer("highB", value)} />
              <MixerSlider label="Crossfader" value={mixer.crossfader} onChange={(value) => updateMixer("crossfader", value)} />
            </div>
            <p className="mutedText">
              Virtual mixer controls are visual training only in v0. Real audio mixing comes later.
            </p>
          </section>

          <section className="card djChecklistCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">First DJ Mastery Checklist</p>
                <h2>Track your first win</h2>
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
                <strong>First DJ Mastery Moment Complete: You can now read Jungle Juice like a DJ.</strong>
                <p>Next: practice a basic 16-bar blend with a second track.</p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}

type MixerSliderProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

function MixerSlider({ label, value, onChange }: MixerSliderProps) {
  return (
    <label className="mixerSlider">
      <span>{label}</span>
      <div className="mixerControlRow">
        <button
          aria-label={`Lower ${label}`}
          type="button"
          onClick={() => onChange(Math.max(0, value - 5))}
        >
          -
        </button>
        <input
          max="100"
          min="0"
          type="range"
          value={value}
          onChange={(event) => onChange(Number(event.currentTarget.value))}
        />
        <button
          aria-label={`Raise ${label}`}
          type="button"
          onClick={() => onChange(Math.min(100, value + 5))}
        >
          +
        </button>
      </div>
      <strong>{value}%</strong>
    </label>
  );
}
