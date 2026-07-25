import Link from "next/link";
import type { MusicXrayTrack } from "@/types/musicXray";
import { StatPill } from "@/components/StatPill";

type TrackHeroProps = {
  track: MusicXrayTrack;
};

export function TrackHero({ track }: TrackHeroProps) {
  return (
    <header className="hero">
      <div className="heroText">
        <p className="eyebrow">InstrumentOS v0</p>
        <h1>InstrumentOS</h1>
        <p className="heroLead">
          InstrumentOS teaches music through interactive X-Ray learning: break down songs, instruments, DJ decks, synths, and DAWs into visual lessons, practice paths, and mastery moments.
        </p>
        <div className="heroActions">
          <Link className="primaryButton" href={track.xrayRoute}>Open Featured Music X-Ray Demo</Link>
          <Link className="secondaryButton" href="/dashboard">Open Dashboard</Link>
        </div>
      </div>
      <div className="heroStats">
        <StatPill label="Signature feature" value="Music X-Ray" note="Visual lessons from real music" />
        <StatPill label="Featured demo" value={track.title} note={`${track.bpm} BPM · ${track.durationDisplay}`} />
        <StatPill label="Learning paths" value="5" note="DJ, Produce, Theory, Play, Improvise" />
        <StatPill label="Future scope" value="Platform" note="Instruments, synths, DAWs, decks, and more" />
      </div>
    </header>
  );
}
