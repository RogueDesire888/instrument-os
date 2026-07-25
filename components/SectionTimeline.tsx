"use client";

import type { MusicXrayTrack } from "@/types/musicXray";
import { formatTime } from "@/lib/time";

const ACTIVE_BOUNDARY_EPSILON_SECONDS = 0.02;

type SectionTimelineProps = {
  track: MusicXrayTrack;
  currentTime?: number;
  activeSectionName?: string;
  onSeek?: (seconds: number) => void;
};

export function SectionTimeline({ track, currentTime = 0, activeSectionName, onSeek }: SectionTimelineProps) {
  return (
    <section className="card">
      <div className="cardHeader">
        <p className="eyebrow">128-bar map</p>
        <h2>Section timeline</h2>
      </div>
      <div className="timelineStack">
        {track.sections.map((section) => {
          const width = ((section.end - section.start) / track.durationSeconds) * 100;
          const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
          const isActive = activeSectionName
            ? activeSectionName === section.name
            : activeTime >= section.start && activeTime < section.end;
          return (
            <button
              aria-current={isActive ? "true" : undefined}
              className={`timelineItem timelineButton${isActive ? " active" : ""}`}
              key={section.name}
              type="button"
              onClick={() => onSeek?.(section.start)}
            >
              <div className="timelineMeta">
                <strong>{section.name}</strong>
                <span>{section.bars} · {formatTime(section.start)} to {formatTime(section.end)}</span>
              </div>
              <div className="timelineRail">
                <div className="timelineFill" style={{ width: `${width}%` }} />
              </div>
              <p>{section.purpose}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
