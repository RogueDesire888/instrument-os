"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "instrument-os:jungle-juice:v0:progress";
const defaultProgress = {
  xrayViewed: false,
  countedPhrases: false,
  reviewedHotCues: false,
  openedDjPath: false,
  openedProducePath: false,
  openedTheoryPath: false
};

type ProgressState = typeof defaultProgress;

type ProgressPanelProps = {
  autoMark?: keyof ProgressState;
};

export function ProgressPanel({ autoMark }: ProgressPanelProps) {
  const [progress, setProgress] = useState<ProgressState>(defaultProgress);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) as ProgressState : defaultProgress;
    const next = autoMark ? { ...parsed, [autoMark]: true } : parsed;
    setProgress(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, [autoMark]);

  const completed = useMemo(
    () => Object.values(progress).filter(Boolean).length,
    [progress]
  );

  function toggle(key: keyof ProgressState) {
    const next = { ...progress, [key]: !progress[key] };
    setProgress(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const items: Array<{ key: keyof ProgressState; label: string }> = [
    { key: "xrayViewed", label: "Viewed Music X-Ray" },
    { key: "countedPhrases", label: "Counted 8-bar phrases" },
    { key: "reviewedHotCues", label: "Reviewed DJ hot cues" },
    { key: "openedDjPath", label: "Opened DJ path" },
    { key: "openedProducePath", label: "Opened Produce path" },
    { key: "openedTheoryPath", label: "Opened Theory path" }
  ];

  return (
    <section className="card progressCard">
      <div className="cardHeader splitHeader">
        <div>
          <p className="eyebrow">Prototype progress</p>
          <h2>First mastery moments</h2>
        </div>
        <div className="progressScore">{completed}/{items.length}</div>
      </div>
      <div className="checklist">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={progress[item.key] ? "checkItem complete" : "checkItem"}
            onClick={() => toggle(item.key)}
          >
            <span>{progress[item.key] ? "✓" : "○"}</span>
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
