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

type ProduceLearningPathExperienceProps = {
  track: MusicXrayTrack;
};

type TrackSection = MusicXrayTrack["sections"][number];

type ChecklistKey =
  | "knowsBpm"
  | "explainsArrangement"
  | "namesSections"
  | "explainsBreakdown"
  | "explainsDropReturn"
  | "identifiesLayers"
  | "understandsStems"
  | "describesRebuild";

type LayerKey = "drums" | "bass" | "hook" | "fx" | "fullMix";

type LayerState = {
  enabled: boolean;
  solo: boolean;
};

type LayerDefinition = {
  id: LayerKey;
  name: string;
  description: string;
  listenFor: string;
};

type ArrangementLane = {
  name: string;
  blocks: Array<"Active" | "Reduced" | "Building" | "Returning" | "Transitioning" | "Ending">;
};

const CHECKLIST_STORAGE_KEY = getJungleJuiceLearningPath("produce").checklistStorageKey;

const checklistItems: Array<{ key: ChecklistKey; label: string }> = [
  { key: "knowsBpm", label: "I know the BPM of Jungle Juice." },
  { key: "explainsArrangement", label: "I can explain what arrangement means." },
  { key: "namesSections", label: "I can name the main sections of the track." },
  { key: "explainsBreakdown", label: "I can explain what a breakdown does." },
  { key: "explainsDropReturn", label: "I can explain what a drop/groove return does." },
  { key: "identifiesLayers", label: "I can identify at least three production layers." },
  { key: "understandsStems", label: "I understand why stems will make the Produce It path stronger later." },
  { key: "describesRebuild", label: "I can describe how to rebuild a simple version of the track." }
];

const defaultChecklist = checklistItems.reduce(
  (state, item) => ({ ...state, [item.key]: false }),
  {} as Record<ChecklistKey, boolean>
);

const layerDefinitions: LayerDefinition[] = [
  {
    id: "drums",
    name: "Drums",
    description: "The rhythmic engine that keeps the track moving.",
    listenFor: "Kick, hats, claps, and the way the groove keeps time."
  },
  {
    id: "bass",
    name: "Bass",
    description: "The low-end weight that supports the groove.",
    listenFor: "Low movement, pressure, and how the bass locks with drums."
  },
  {
    id: "hook",
    name: "Main Hook / Musical Idea",
    description: "The musical identity that makes the track recognizable.",
    listenFor: "The main repeated idea, chord color, or melodic texture."
  },
  {
    id: "fx",
    name: "FX / Transitions",
    description: "Sounds that guide the listener between sections.",
    listenFor: "Risers, impacts, fills, sweeps, and moments of tension."
  },
  {
    id: "fullMix",
    name: "Full Mix",
    description: "The mastered Jungle Juice file playing as one complete track.",
    listenFor: "How all layers combine into section energy and movement."
  }
];

const defaultLayerState = layerDefinitions.reduce(
  (state, layer) => ({ ...state, [layer.id]: { enabled: true, solo: false } }),
  {} as Record<LayerKey, LayerState>
);

const arrangementLanes: ArrangementLane[] = [
  {
    name: "Drums",
    blocks: ["Building", "Active", "Reduced", "Returning", "Reduced", "Active", "Ending"]
  },
  {
    name: "Bass",
    blocks: ["Reduced", "Active", "Reduced", "Returning", "Reduced", "Active", "Ending"]
  },
  {
    name: "Main Hook / Musical Idea",
    blocks: ["Building", "Active", "Reduced", "Returning", "Transitioning", "Active", "Ending"]
  },
  {
    name: "FX / Transitions",
    blocks: ["Transitioning", "Reduced", "Building", "Transitioning", "Building", "Transitioning", "Ending"]
  },
  {
    name: "Energy / Arrangement",
    blocks: ["Building", "Active", "Reduced", "Returning", "Reduced", "Active", "Ending"]
  }
];

const sectionEnergyNotes: Record<string, string> = {
  "Opening / Intro Phrase": "Introduction: energy is forming and teaching the listener the groove.",
  "Main Groove A": "Stable energy: core drums, bass, and musical identity carry the track.",
  "First Breakdown": "Energy drops: fewer elements create contrast and space.",
  "Main Groove B / Drop Return": "Energy comes back: the groove returns after the first breakdown.",
  "Bridge / Second Breakdown": "Contrast: energy reduces again so the next push feels stronger.",
  "Final Drive": "Strongest final push: the track keeps momentum before the exit.",
  "Outro / Final Phrase": "Exit / mix-out: the arrangement gives DJs a clean way out."
};

const sectionListenNotes: Record<string, string> = {
  "Opening / Intro Phrase": "Listen for the first groove clues and how the track introduces its world.",
  "Main Groove A": "Listen for the stable rhythm, bass weight, and main musical identity.",
  "First Breakdown": "Listen for fewer elements, tension, space, and the setup into the next groove return.",
  "Main Groove B / Drop Return": "Listen for the energy lift and the feeling of the track snapping back into motion.",
  "Bridge / Second Breakdown": "Listen for contrast, reduced motion, and transition preparation.",
  "Final Drive": "Listen for sustained energy and the final high-motion section.",
  "Outro / Final Phrase": "Listen for ending structure and why it works as a mix-out zone."
};

export function ProduceLearningPathExperience({ track }: ProduceLearningPathExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [checklist, setChecklist] = useState(defaultChecklist);
  const [hasLoadedChecklist, setHasLoadedChecklist] = useState(false);
  const [layers, setLayers] = useState(defaultLayerState);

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

  function seekTo(seconds: number) {
    playerRef.current?.seekTo(seconds);
  }

  function toggleChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: !current[key] }));
  }

  function markChecklist(key: ChecklistKey) {
    setChecklist((current) => ({ ...current, [key]: true }));
  }

  function toggleLayerEnabled(id: LayerKey) {
    setLayers((current) => ({
      ...current,
      [id]: { ...current[id], enabled: !current[id].enabled }
    }));
    markChecklist("identifiesLayers");
  }

  function toggleLayerSolo(id: LayerKey) {
    setLayers((current) => ({
      ...current,
      [id]: { ...current[id], solo: !current[id].solo }
    }));
    markChecklist("identifiesLayers");
  }

  function handleSectionJump(section: TrackSection) {
    seekTo(section.start);
    markChecklist("namesSections");
    if (section.name.includes("Breakdown")) markChecklist("explainsBreakdown");
    if (section.name.includes("Drop Return")) markChecklist("explainsDropReturn");
  }

  function averageEnergyForSection(section: TrackSection) {
    const phrases = track.phraseEnergy.filter((phrase) => phrase.start >= section.start && phrase.start < section.end);
    if (!phrases.length) return 0;
    return phrases.reduce((sum, phrase) => sum + phrase.energy, 0) / phrases.length;
  }

  function energyLabel(energy: number) {
    if (energy < 0.2) return "Low";
    if (energy < 0.4) return "Medium";
    return "High";
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="produceHero">
        <div className="produceHeroText">
          <p className="eyebrow">Mini DAW Learning Path</p>
          <h1>Produce It: {track.title}</h1>
          <p className="heroLead">
            Produce It teaches you how to understand Jungle Juice like a producer: how the track is arranged, how energy changes, how sections work, and how layers build the song.
          </p>
          <div className="masteryCallout">
            <span>First Producer Mastery Moment</span>
            <strong>Understand how one track is built from sections, layers, and energy changes.</strong>
            <p>Read the arrangement, jump through sections, and use visual layer controls to learn what each part contributes.</p>
          </div>
          <div className="heroActions">
            <Link className="secondaryButton" href={track.xrayRoute}>Back to Music X-Ray</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "dj")}>DJ It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "theory")}>Theory</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "play")}>Play It</Link>
            <Link className="secondaryButton" href={getLearningPathHref(track, "improvise")}>Improvise</Link>
          </div>
        </div>
        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="BPM" value={`${track.bpm}`} note="project tempo" />
          <StatPill label="Time signature" value={track.timeSignature} note="4 beats per bar" />
          <StatPill label="Estimated structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Active section" value={activeSection?.name ?? "Opening"} note={formatTime(currentTime)} />
        </div>
      </section>

      <div className="gridTwo produceGrid">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Beginner mental model</p>
              <h2>How Producers Think About a Track</h2>
            </div>
            <div className="conceptGrid">
              <div>
                <dl className="conceptList">
                  <div>
                    <dt>Layers</dt>
                    <dd>A track is built in layers, and each layer has a job.</dd>
                  </div>
                  <div>
                    <dt>Drums</dt>
                    <dd>Drums create movement and help the listener feel time.</dd>
                  </div>
                  <div>
                    <dt>Bass</dt>
                    <dd>Bass gives the track weight and locks to the groove.</dd>
                  </div>
                  <div>
                    <dt>Hooks</dt>
                    <dd>Chords or musical hooks create identity.</dd>
                  </div>
                  <div>
                    <dt>FX</dt>
                    <dd>FX and transitions guide the listener between sections.</dd>
                  </div>
                  <div>
                    <dt>Arrangement</dt>
                    <dd>Arrangement is the order of sections over time. Breakdowns remove energy; drops or groove returns bring it back.</dd>
                  </div>
                </dl>
              </div>
              <pre className="diagram rhythmDiagram">
{`Drums + Bass + Hook + FX
        |
        v
Arrangement
        |
        v
Full Track`}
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

          <section className="card miniDawArrangementCard">
            <div className="cardHeader">
              <p className="eyebrow">Mini DAW Arrangement View</p>
              <h2>Layer activity across the song</h2>
            </div>
            <div className="miniDawScroll">
              <div className="miniDawGrid" style={{ gridTemplateColumns: `150px repeat(${track.sections.length}, minmax(132px, 1fr))` }}>
                <div className="miniDawCorner">Layer</div>
                {track.sections.map((section) => (
                  <button
                    className={`miniDawHeader${activeSection?.name === section.name ? " current" : ""}`}
                    key={section.name}
                    type="button"
                    onClick={() => handleSectionJump(section)}
                  >
                    <strong>{section.name}</strong>
                    <span>{section.bars}</span>
                  </button>
                ))}
                {arrangementLanes.map((lane) => (
                  <div className="miniDawRow" key={lane.name} style={{ display: "contents" }}>
                    <div className="miniDawLaneName">{lane.name}</div>
                    {lane.blocks.map((status, index) => {
                      const section = track.sections[index];
                      return (
                        <button
                          className={`miniDawBlock status-${status.toLowerCase()}${activeSection?.name === section.name ? " current" : ""}`}
                          key={`${lane.name}-${section.name}`}
                          type="button"
                          onClick={() => handleSectionJump(section)}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            <p className="challengeBox">
              Mini DAW layer activity is an educational map based on the mastered track structure. Real mute/solo stem playback will be added once stems are available.
            </p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Production X-Ray by Section</p>
              <h2>What each section is doing</h2>
            </div>
            <div className="productionSectionGrid">
              {track.sections.map((section) => {
                const averageEnergy = averageEnergyForSection(section);
                const isActive = activeSection?.name === section.name;
                return (
                  <article className={`productionSectionCard${isActive ? " active" : ""}`} key={section.name}>
                    <div className="sectionCardTop">
                      <div>
                        <h3>{section.name}</h3>
                        <span>{formatTime(section.start)} to {formatTime(section.end)} · Bars {section.bars}</span>
                      </div>
                      <span className="tinyBadge">{energyLabel(averageEnergy)} energy</span>
                    </div>
                    <p><strong>Purpose:</strong> {section.purpose}</p>
                    <p><strong>Energy change:</strong> {sectionEnergyNotes[section.name]}</p>
                    <p><strong>Listen for:</strong> {sectionListenNotes[section.name]}</p>
                    <button className="secondaryButton" type="button" onClick={() => handleSectionJump(section)}>
                      Jump to section
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <EnergyCurve track={track} />
        </div>

        <div className="produceSideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now producing</p>
              <h2>{activeSection?.name}</h2>
            </div>
            <p className="mutedText">Time: {formatTime(currentTime)} of {track.durationDisplay}</p>
            <p className="mutedText">Watch how the arrangement map, section cards, and energy lesson all point to the same moment.</p>
          </section>

          <section className="card layerExplorerCard">
            <div className="cardHeader">
              <p className="eyebrow">Layer Explorer</p>
              <h2>Visual-only layer controls</h2>
            </div>
            <p className="challengeBox">Visual training only in v0 - the full mastered audio keeps playing.</p>
            <div className="layerList">
              {layerDefinitions.map((layer) => {
                const state = layers[layer.id];
                return (
                  <article className={`layerCard${state.enabled ? " enabled" : ""}${state.solo ? " solo" : ""}`} key={layer.id}>
                    <div className="layerCardHeader">
                      <div>
                        <h3>{layer.name}</h3>
                        <p>{layer.description}</p>
                      </div>
                      <span className="tinyBadge">{state.solo ? "Solo focus" : state.enabled ? "On" : "Off"}</span>
                    </div>
                    <p className="mutedText"><strong>Listen for:</strong> {layer.listenFor}</p>
                    <div className="layerControls">
                      <button
                        className={state.enabled ? "primaryButton" : "secondaryButton"}
                        type="button"
                        onClick={() => toggleLayerEnabled(layer.id)}
                      >
                        {state.enabled ? "ON" : "OFF"}
                      </button>
                      <button
                        className={state.solo ? "primaryButton" : "secondaryButton"}
                        type="button"
                        onClick={() => toggleLayerSolo(layer.id)}
                      >
                        SOLO
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Rebuild the Track Blueprint</p>
              <h2>Rebuild Jungle Juice as a Simple Loop</h2>
            </div>
            <ol className="recipeList">
              <li>Set your project to 130 BPM.</li>
              <li>Create an 8-bar drum groove.</li>
              <li>Add a bass idea that supports the groove.</li>
              <li>Add one main musical hook.</li>
              <li>Create a breakdown by removing layers.</li>
              <li>Bring the groove back for a drop/return.</li>
              <li>Add FX or transitions before major section changes.</li>
              <li>Arrange a beginning, middle, and ending.</li>
            </ol>
            <p className="warningCallout inlineWarning">
              Harmony and exact musical notes are not confirmed yet, so this blueprint focuses on structure, layers, and energy.
            </p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Arrangement Energy Lesson</p>
              <h2>Energy tells the arrangement story</h2>
            </div>
            <div className="energyLessonList">
              {track.sections.map((section) => {
                const averageEnergy = averageEnergyForSection(section);
                return (
                  <button
                    className={`energyLessonItem${activeSection?.name === section.name ? " active" : ""}`}
                    key={section.name}
                    type="button"
                    onClick={() => handleSectionJump(section)}
                  >
                    <span>{section.name}</span>
                    <strong>{sectionEnergyNotes[section.name]}</strong>
                    <div className="energyLessonRail">
                      <div style={{ width: `${Math.max(8, averageEnergy * 100)}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card producerChecklistCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">First Producer Mastery Checklist</p>
                <h2>Track your producer ear</h2>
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
                <strong>First Producer Mastery Moment Complete: You can now read Jungle Juice like a producer.</strong>
                <p>Next: rebuild an 8-bar loop inspired by Jungle Juice.</p>
                <p>Later: add stems so this page can become a real interactive mini DAW.</p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
