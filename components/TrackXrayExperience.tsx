"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { AudioXrayPlayerHandle } from "@/components/AudioXrayPlayer";
import { AudioXrayPlayer } from "@/components/AudioXrayPlayer";
import { EnergyCurve } from "@/components/EnergyCurve";
import { HotCueTable } from "@/components/HotCueTable";
import { MainNav } from "@/components/MainNav";
import { ProgressPanel } from "@/components/ProgressPanel";
import { SectionTimeline } from "@/components/SectionTimeline";
import { StatPill } from "@/components/StatPill";
import type { MusicXrayTrack } from "@/types/musicXray";
import { formatTime } from "@/lib/time";

type TrackXrayExperienceProps = {
  track: MusicXrayTrack;
};

const learningCardCopy = {
  dj: "Learn BPM, cue points, phrase counting, breakdowns, drops, mix-in, and mix-out.",
  produce: "Learn arrangement, energy, layers, drums, bass, breakdowns, and final drive.",
  play: "Learn root movement, rhythm, and eventually chords once harmony is confirmed.",
  improvise: "Learn how to create short phrases over a groove.",
  theory: "Learn structure, tension/release, and song form first; harmony later after confirmation."
} as const;

const learningOrder = ["dj", "produce", "play", "improvise", "theory"] as const;

export function TrackXrayExperience({ track }: TrackXrayExperienceProps) {
  const playerRef = useRef<AudioXrayPlayerHandle | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const activeSection = useMemo(() => {
    return (
      track.sections.find((section) => currentTime >= section.start && currentTime < section.end) ??
      track.sections[track.sections.length - 1]
    );
  }, [currentTime, track.sections]);

  const currentPhrase = Math.min(
    Math.max(Math.floor(currentTime / track.beatGrid.eightBarPhraseSeconds) + 1, 1),
    track.phraseEnergy.length
  );

  function seekTo(seconds: number) {
    playerRef.current?.seekTo(seconds);
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="xrayHero">
        <div className="xrayHeroText">
          <p className="eyebrow">InstrumentOS Music X-Ray Demo</p>
          <h1>{track.title}</h1>
          <p className="heroLead">
            This is the first Music X-Ray demo. {track.title} turns one featured track into a learning map for DJing, production, theory, improvisation, and playing. The same system will later support more tracks, user uploads, stems, MIDI, instruments, DAWs, synths, and DJ gear.
          </p>
          <div className="masteryCallout">
            <span>First Mastery Moment</span>
            <strong>Learn to count the track in 8-bar phrases.</strong>
            <p>Start with the pulse, notice when the arrangement changes, then jump between cues and sections to hear the map.</p>
          </div>
        </div>

        <div className="xrayHeroStats">
          <StatPill label="Track" value={track.title} note={track.artist} />
          <StatPill label="Tempo" value={`${track.bpm} BPM`} note={`${track.timeSignature} dance grid`} />
          <StatPill label="Duration" value={track.durationDisplay} note={`${formatTime(track.durationSeconds)} total`} />
          <StatPill label="Structure" value={`${track.barCount} bars`} note="16 eight-bar phrases" />
          <StatPill label="Key estimate" value={track.keyEstimate.value} note={`${track.keyEstimate.confidence} confidence`} />
        </div>
      </section>

      <section className="warningCallout" aria-label="Unconfirmed harmony warning">
        <strong>Unconfirmed Harmony</strong>
        <p>
          Harmony/key/chord information is provisional until stems, MIDI, or DAW project notes are added. For now, the safest lessons focus on BPM, structure, phrase counting, DJ cues, arrangement, and groove.
        </p>
      </section>

      <div className="gridTwo xrayGrid">
        <div>
          <section className="card beforePlayCard">
            <div className="cardHeader">
              <p className="eyebrow">Beginner map</p>
              <h2>Before You Press Play</h2>
            </div>
            <div className="conceptGrid">
              <div>
                <dl className="conceptList">
                  <div>
                    <dt>BPM</dt>
                    <dd>How fast the song moves. Jungle Juice moves at {track.bpm} beats per minute.</dd>
                  </div>
                  <div>
                    <dt>Beat</dt>
                    <dd>The steady pulse you tap your foot to.</dd>
                  </div>
                  <div>
                    <dt>Bar</dt>
                    <dd>A group of 4 beats in this song.</dd>
                  </div>
                  <div>
                    <dt>Phrase</dt>
                    <dd>A larger musical sentence, often 8 or 16 bars.</dd>
                  </div>
                </dl>
              </div>
              <div className="diagram rhythmDiagram" aria-label="Beat, bar, and phrase diagram">
                <span>Beat:   1   2   3   4</span>
                <span>Bar:    |-----------|</span>
                <span>Phrase: 8 bars = one musical sentence</span>
              </div>
            </div>
            <p className="mutedText">
              DJs and musicians care about phrase changes because intros, drops, breakdowns, and outros usually land on those boundaries. When you can hear the phrase, cue points and transitions start to feel predictable.
            </p>
          </section>

          <AudioXrayPlayer ref={playerRef} track={track} onTimeChange={setCurrentTime} />
          <SectionTimeline
            track={track}
            currentTime={currentTime}
            activeSectionName={activeSection?.name}
            onSeek={seekTo}
          />
          <EnergyCurve track={track} />

          <section className="card learningCardsSection">
            <div className="cardHeader">
              <p className="eyebrow">Five doors into one song</p>
              <h2>What you can learn from this track</h2>
            </div>
            <div className="pathGrid">
              {learningOrder.map((slug) => {
                const path = track.learningPaths.find((item) => item.slug === slug);
                if (!path) return null;
                return (
                  <Link className="pathCard learningPathCard" href={path.href} key={path.slug}>
                    <span>{path.eyebrow}</span>
                    <strong>{path.title}</strong>
                    <p>{learningCardCopy[slug]}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <div className="xraySideRail">
          <section className="card nowMapCard">
            <div className="cardHeader">
              <p className="eyebrow">Now playing map</p>
              <h2>Phrase {currentPhrase}</h2>
            </div>
            <p className="mutedText">
              Active section: <strong>{activeSection?.name}</strong>
            </p>
            <p className="mutedText">
              Time: {formatTime(currentTime)} of {track.durationDisplay}
            </p>
          </section>
          <ProgressPanel autoMark="xrayViewed" />
          <HotCueTable track={track} currentTime={currentTime} onSeek={seekTo} />
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Accuracy note</p>
              <h2>What still needs confirmation</h2>
            </div>
            <p className="mutedText">{track.keyEstimate.note}</p>
            <ul className="mutedText">
              <li>Confirmed key</li>
              <li>Chord progression</li>
              <li>Stems or DAW export for layer-level lessons</li>
              <li>Creator notes about what the track should teach</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
