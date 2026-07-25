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
import { formatTime } from "@/lib/time";

type TheoryLearningPathExperienceProps = {
  track: MusicXrayTrack;
};

type TrackSection = MusicXrayTrack["sections"][number];
type TrackPhrase = MusicXrayTrack["phraseEnergy"][number];

type ChecklistKey =
  | "knowsBpm"
  | "understandsBeat"
  | "understandsBar"
  | "understandsPhrase"
  | "identifiesSections"
  | "understandsBreakdown"
  | "understandsTensionRelease"
  | "understandsHarmonyLater";

type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

type TheoryTerm = {
  term: string;
  simple: string;
  jungleJuice: string;
};

const CHECKLIST_STORAGE_KEY = getJungleJuiceLearningPath("theory").checklistStorageKey;
const ACTIVE_BOUNDARY_EPSILON_SECONDS = 0.02;

const checklistItems: Array<{ key: ChecklistKey; label: string }> = [
  { key: "knowsBpm", label: "I know the BPM of Jungle Juice." },
  { key: "understandsBeat", label: "I understand what a beat is." },
  { key: "understandsBar", label: "I understand what a bar is." },
  { key: "understandsPhrase", label: "I understand what an 8-bar phrase is." },
  { key: "identifiesSections", label: "I can identify the main sections of the track." },
  { key: "understandsBreakdown", label: "I understand what a breakdown does." },
  { key: "understandsTensionRelease", label: "I understand what tension and release mean." },
  { key: "understandsHarmonyLater", label: "I understand why harmony lessons come later." }
];

const defaultChecklist = checklistItems.reduce(
  (state, item) => ({ ...state, [item.key]: false }),
  {} as Record<ChecklistKey, boolean>
);

const sectionEnergyRole: Record<string, string> = {
  "Opening / Intro Phrase": "Introduction: the track establishes pulse and identity.",
  "Main Groove A": "Stable energy: the main groove teaches the core feel.",
  "First Breakdown": "Lower energy / tension space: elements reduce so contrast appears.",
  "Main Groove B / Drop Return": "Release: energy returns and the groove feels strong again.",
  "Bridge / Second Breakdown": "Contrast point: the track creates another dip and setup.",
  "Final Drive": "Final push: sustained high energy before the ending.",
  "Outro / Final Phrase": "Exit / mix-out: the track gives a clean ending shape."
};

const sectionNotice: Record<string, string> = {
  "Opening / Intro Phrase": "Notice how the pulse and sound world are introduced before the main body.",
  "Main Groove A": "Notice the stable movement and how repeated phrases make the track feel grounded.",
  "First Breakdown": "Notice the track gives the ear room before the groove returns.",
  "Main Groove B / Drop Return": "Notice how the return feels stronger because the breakdown came first.",
  "Bridge / Second Breakdown": "Notice another contrast point that prepares the final push.",
  "Final Drive": "Notice the feeling of momentum continuing into the last strong section.",
  "Outro / Final Phrase": "Notice how the ending gives DJs and producers a clean exit."
};

const theoryTerms: TheoryTerm[] = [
  {
    term: "BPM",
    simple: "How fast the track moves.",
    jungleJuice: "The working BPM is 130, which creates a danceable tempo."
  },
  {
    term: "Beat",
    simple: "The steady pulse you tap or nod to.",
    jungleJuice: "The beat is the pulse you count while the track moves."
  },
  {
    term: "Bar",
    simple: "A small group of beats.",
    jungleJuice: "In this 4/4 lesson, 1 bar contains 4 beats."
  },
  {
    term: "Phrase",
    simple: "A musical sentence made from bars.",
    jungleJuice: "We treat 8 bars as one beginner phrase."
  },
  {
    term: "Section",
    simple: "A larger part of the song with a job.",
    jungleJuice: "Intro, grooves, breakdowns, final drive, and outro are sections."
  },
  {
    term: "Intro",
    simple: "The opening that introduces the track.",
    jungleJuice: "Bars 1-8 introduce the groove and sonic identity."
  },
  {
    term: "Groove",
    simple: "The main rhythmic feel.",
    jungleJuice: "The main groove sections carry stable energy."
  },
  {
    term: "Breakdown",
    simple: "A section that reduces energy or removes layers.",
    jungleJuice: "The First Breakdown creates contrast around bars 41-48."
  },
  {
    term: "Drop Return",
    simple: "The moment where energy comes back after a dip.",
    jungleJuice: "Main Groove B / Drop Return brings motion back after the first breakdown."
  },
  {
    term: "Bridge",
    simple: "A contrast section that connects parts of the form.",
    jungleJuice: "The second breakdown works like a bridge and contrast point."
  },
  {
    term: "Final Drive",
    simple: "A last strong push before the ending.",
    jungleJuice: "Bars 89-112 keep energy high before the outro."
  },
  {
    term: "Outro",
    simple: "The ending or exit section.",
    jungleJuice: "Bars 113-128 create a useful mix-out shape."
  },
  {
    term: "Tension",
    simple: "A feeling of waiting, space, or suspense.",
    jungleJuice: "Breakdowns create tension by reducing energy."
  },
  {
    term: "Release",
    simple: "The satisfying return after tension.",
    jungleJuice: "The groove return releases tension by bringing energy back."
  },
  {
    term: "Form",
    simple: "The shape of the whole track.",
    jungleJuice: "The form moves intro, groove, breakdown, return, bridge, final drive, outro."
  },
  {
    term: "Arrangement",
    simple: "The order of sections over time.",
    jungleJuice: "The arrangement is the 128-bar map from opening to outro."
  }
];

const quizQuestions: QuizQuestion[] = [
  {
    question: "What does BPM tell you?",
    options: ["How fast the track moves", "The exact chord progression", "The name of every instrument"],
    answer: "How fast the track moves",
    explanation: "BPM means beats per minute. Jungle Juice is mapped at 130 BPM."
  },
  {
    question: "In this lesson, how many beats are in one bar?",
    options: ["2", "4", "8"],
    answer: "4",
    explanation: "This lesson uses 4/4 time, so each bar groups 4 beats."
  },
  {
    question: "What is an 8-bar phrase?",
    options: ["A musical sentence made from 8 bars", "A confirmed chord progression", "A type of audio stem"],
    answer: "A musical sentence made from 8 bars",
    explanation: "For this beginner lesson, 8 bars is one phrase you can count and feel."
  },
  {
    question: "What does a breakdown usually do?",
    options: ["Reduce energy and create contrast", "Confirm the key", "End all rhythm permanently"],
    answer: "Reduce energy and create contrast",
    explanation: "Breakdowns create space or suspense before energy returns."
  },
  {
    question: "Why is the outro useful for DJs and producers?",
    options: ["It gives the track a clean exit", "It proves the bass notes", "It replaces the need for stems"],
    answer: "It gives the track a clean exit",
    explanation: "An outro can make mix-out timing and arrangement endings easier to understand."
  }
];

export function TheoryLearningPathExperience({ track }: TheoryLearningPathExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [checklist, setChecklist] = useState(defaultChecklist);
  const [hasLoadedChecklist, setHasLoadedChecklist] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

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

  const completedCount = checklistItems.filter((item) => checklist[item.key]).length;
  const isComplete = completedCount === checklistItems.length;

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
    markChecklist("identifiesSections");
    if (section.name.includes("Breakdown")) markChecklist("understandsBreakdown");
    if (section.name.includes("Drop Return") || section.name.includes("Final Drive")) {
      markChecklist("understandsTensionRelease");
    }
  }

  function handlePhraseJump(phrase: TrackPhrase) {
    seekTo(phrase.start);
    markChecklist("understandsPhrase");
  }

  function relatedSectionForPhrase(phrase: TrackPhrase) {
    return track.sections.find((section) => phrase.start >= section.start && phrase.start < section.end);
  }

  function roleForPhrase(phrase: TrackPhrase) {
    const section = relatedSectionForPhrase(phrase);
    if (!section) return "form";
    if (section.name.includes("Opening")) return "intro";
    if (section.name.includes("Main Groove A")) return "groove";
    if (section.name.includes("First Breakdown")) return "breakdown";
    if (section.name.includes("Drop Return")) return "return";
    if (section.name.includes("Bridge")) return "bridge";
    if (section.name.includes("Final Drive")) return "final drive";
    if (section.name.includes("Outro")) return "outro";
    return "form";
  }

  function answerQuestion(index: number, option: string) {
    setQuizAnswers((current) => ({ ...current, [index]: option }));
    setRevealedAnswers((current) => ({ ...current, [index]: true }));
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="theoryHero">
        <div className="theoryHeroText">
          <p className="eyebrow">Theory Without Jargon</p>
          <h1>Theory: {track.title}</h1>
          <p className="heroLead">
            Theory teaches you why Jungle Juice works musically: how tempo, pulse, bars, phrases, sections, energy, and tension/release shape the track.
          </p>
          <div className="masteryCallout">
            <span>First Theory Mastery Moment</span>
            <strong>Understand how Jungle Juice is organized into beats, bars, phrases, and sections.</strong>
            <p>Start with reliable structure theory now. Harmony and chord lessons come later when the source materials are confirmed.</p>
          </div>
          <div className="heroActions">
            <Link className="secondaryButton" href={track.xrayRoute}>Back to Music X-Ray</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "dj")}>DJ It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "produce")}>Produce It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "play")}>Play It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "improvise")}>Improvise</Link>
          </div>
        </div>
        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="BPM" value={`${track.bpm}`} note="beats per minute" />
          <StatPill label="Time signature" value={track.timeSignature} note="4 beats per bar" />
          <StatPill label="Estimated structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Harmony/key warning" value="Provisional" note="Key and chords are provisional until stems, MIDI, or DAW notes are added." />
        </div>
      </section>

      <section className="warningCallout" aria-label="Harmony warning">
        <strong>Key and chords are provisional until stems, MIDI, or DAW notes are added.</strong>
        <p>This Theory path only teaches what the current track data can safely support: tempo, 4/4 time, beats, bars, phrases, form, section contrast, energy, and tension/release.</p>
      </section>

      <div className="gridTwo theoryGrid">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Beginner mental model</p>
              <h2>What Music Theory Means Here</h2>
            </div>
            <p className="mutedText">
              Theory is not just reading sheet music. Theory is the map of how music is organized. In this lesson, we are learning the structure of Jungle Juice.
            </p>
            <div className="conceptGrid">
              <div>
                <dl className="conceptList">
                  <div>
                    <dt>Beat</dt>
                    <dd>The pulse.</dd>
                  </div>
                  <div>
                    <dt>Bar</dt>
                    <dd>A group of beats.</dd>
                  </div>
                  <div>
                    <dt>Phrase</dt>
                    <dd>A group of bars.</dd>
                  </div>
                  <div>
                    <dt>Section</dt>
                    <dd>A group of phrases with a job.</dd>
                  </div>
                  <div>
                    <dt>Full track</dt>
                    <dd>Sections arranged over time.</dd>
                  </div>
                </dl>
              </div>
              <div className="diagram rhythmDiagram" aria-label="Theory structure diagram">
                <span>Beat -&gt; Bar -&gt; Phrase -&gt; Section -&gt; Full Track</span>
                <span>Beat:   1   2   3   4</span>
                <span>Bar:    |-----------|</span>
                <span>Phrase: 8 bars = one musical sentence</span>
                <span>Track:  16 phrases = 128 bars</span>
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
            <div className="cardHeader">
              <p className="eyebrow">Theory X-Ray: Track Form</p>
              <h2>The shape of Jungle Juice</h2>
            </div>
            <div className="theoryFormGrid">
              {track.sections.map((section) => {
                const isActive = activeSection?.name === section.name;
                return (
                  <article className={`theoryFormCard${isActive ? " active" : ""}`} key={section.name}>
                    <div className="sectionCardTop">
                      <div>
                        <h3>{section.name}</h3>
                        <span>{formatTime(section.start)} to {formatTime(section.end)} · Bars {section.bars}</span>
                      </div>
                    </div>
                    <p><strong>Musical purpose:</strong> {section.purpose}</p>
                    <p><strong>Energy role:</strong> {sectionEnergyRole[section.name]}</p>
                    <p><strong>Notice:</strong> {sectionNotice[section.name]}</p>
                    <button className="secondaryButton" type="button" onClick={() => handleSectionJump(section)}>
                      Jump to section
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">Phrase Counter Theory Lesson</p>
                <h2>Count the 16 phrases</h2>
              </div>
              <span className="tinyBadge">{track.phraseEnergy.length} phrases</span>
            </div>
            <p className="mutedText">
              Many dance/electronic tracks are easier to understand when you count in phrases. DJs use this to transition. Producers use this to arrange. Musicians use this to feel where the music is going.
            </p>
            <div className="phraseGrid">
              {track.phraseEnergy.map((phrase) => {
                const section = relatedSectionForPhrase(phrase);
                const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
                const isActive = activeTime >= phrase.start && activeTime < phrase.end;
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
                    <em>{roleForPhrase(phrase)}</em>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card tensionCard">
            <div className="cardHeader">
              <p className="eyebrow">Tension and Release</p>
              <h2>Why contrast makes the track move</h2>
            </div>
            <p className="mutedText">
              Music often creates interest by building energy, reducing energy, then bringing it back. Breakdowns create space or suspense, groove returns feel strong because energy comes back, the final drive feels like a last push, and the outro gives the track a clean exit.
            </p>
            <div className="tensionFlow">
              <button type="button" onClick={() => handleSectionJump(track.sections[2])}>
                <span>First Breakdown</span>
                <strong>energy dip / contrast</strong>
              </button>
              <button type="button" onClick={() => handleSectionJump(track.sections[3])}>
                <span>Main Groove B / Drop Return</span>
                <strong>energy returns</strong>
              </button>
              <button type="button" onClick={() => handleSectionJump(track.sections[4])}>
                <span>Bridge / Second Breakdown</span>
                <strong>another contrast point</strong>
              </button>
              <button type="button" onClick={() => handleSectionJump(track.sections[5])}>
                <span>Final Drive</span>
                <strong>final push</strong>
              </button>
              <button type="button" onClick={() => handleSectionJump(track.sections[6])}>
                <span>Outro</span>
                <strong>exit / mix-out</strong>
              </button>
            </div>
          </section>

          <EnergyCurve track={track} />
        </div>

        <div className="theorySideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now hearing</p>
              <h2>{activeSection?.name}</h2>
            </div>
            <p className="mutedText">Time: {formatTime(currentTime)} of {track.durationDisplay}</p>
            <p className="mutedText">Theory lens: connect the sound to phrase, section, form, tension, and release.</p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Theory Terms Dictionary</p>
              <h2>Beginner terms in context</h2>
            </div>
            <div className="theoryTermGrid">
              {theoryTerms.map((item) => (
                <article className="theoryTermCard" key={item.term}>
                  <h3>{item.term}</h3>
                  <p><strong>Simple:</strong> {item.simple}</p>
                  <p><strong>In Jungle Juice:</strong> {item.jungleJuice}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Harmony Coming Later</p>
              <h2>Why we are not teaching chords yet</h2>
            </div>
            <p className="mutedText">
              From the mastered file, key and harmony can be estimated, but for accurate lessons we need stems, MIDI, or DAW project notes. Until then, this page teaches reliable theory: structure, pulse, phrase, energy, and form.
            </p>
            <div className="futureUnlockList">
              {["Confirmed key", "Confirmed chord progression", "Bassline notes", "MIDI file", "Stems", "DAW project screenshots"].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Theory Quiz</p>
              <h2>Check your map</h2>
            </div>
            <div className="quizStack">
              {quizQuestions.map((question, index) => {
                const selected = quizAnswers[index];
                const revealed = revealedAnswers[index];
                const isCorrect = selected === question.answer;
                return (
                  <article className="quizQuestion" key={question.question}>
                    <h3>{index + 1}. {question.question}</h3>
                    <div className="quizOptions">
                      {question.options.map((option) => (
                        <button
                          className={selected === option ? "active" : ""}
                          key={option}
                          type="button"
                          onClick={() => answerQuestion(index, option)}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                    <button
                      className="secondaryButton"
                      type="button"
                      onClick={() => setRevealedAnswers((current) => ({ ...current, [index]: !current[index] }))}
                    >
                      {revealed ? "Hide answer" : "Reveal answer"}
                    </button>
                    {revealed ? (
                      <p className={isCorrect ? "quizFeedback correct" : "quizFeedback"}>
                        <strong>{isCorrect ? "Correct." : `Answer: ${question.answer}.`}</strong> {question.explanation}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="card theoryChecklistCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">First Theory Mastery Checklist</p>
                <h2>Track your structure map</h2>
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
                <strong>First Theory Mastery Moment Complete: You can now understand Jungle Juice as a musical structure.</strong>
                <p>Next: use the DJ path to practice phrase timing.</p>
                <p>Next: use the Produce path to rebuild the structure as a simple loop.</p>
                <p>Later: add stems or MIDI so the app can teach confirmed key, chords, bassline, and melody.</p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
