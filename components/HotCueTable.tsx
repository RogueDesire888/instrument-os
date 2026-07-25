"use client";

import type { MusicXrayTrack } from "@/types/musicXray";
import { formatTime } from "@/lib/time";

type HotCueTableProps = {
  track: MusicXrayTrack;
  currentTime?: number;
  onSeek?: (seconds: number) => void;
};

export function HotCueTable({ track, currentTime = 0, onSeek }: HotCueTableProps) {
  return (
    <section className="card">
      <div className="cardHeader">
        <p className="eyebrow">DJ Deck Mastery</p>
        <h2>Suggested hot cues</h2>
      </div>
      <div className="cueList">
        {track.dj.suggestedHotCues.map((cue, index) => {
          const nextCue = track.dj.suggestedHotCues[index + 1];
          const isActive = currentTime >= cue.time && (!nextCue || currentTime < nextCue.time);
          const content = (
            <>
              <div className="cueLabel">{cue.label}</div>
              <div>
                <strong>{cue.name}</strong>
                <span>{formatTime(cue.time)} · Bar {cue.bars}</span>
                <p>{cue.lessonUse}</p>
              </div>
            </>
          );

          if (!onSeek) {
            return (
              <article className="cueItem" key={cue.label}>
                {content}
              </article>
            );
          }

          return (
            <button
              aria-current={isActive ? "true" : undefined}
              className={`cueItem cueButton${isActive ? " active" : ""}`}
              key={cue.label}
              type="button"
              onClick={() => onSeek(cue.time)}
            >
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
