"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MainNav } from "@/components/MainNav";
import {
  type ChecklistProgress,
  type ProgressPathConfig,
  calculateChecklistProgress,
  featuredDemoProgressPaths,
  overallProgressStatus,
  readPathProgress
} from "@/lib/progress";
import type { MusicXrayTrack } from "@/types/musicXray";

type FeaturedDemoDashboardProps = {
  track: MusicXrayTrack;
  progressPaths?: ProgressPathConfig[];
};

type PathProgress = ProgressPathConfig & ChecklistProgress;

const nextUnlocks = [
  "Add stems for real mini DAW mute/solo",
  "Confirm key and chord progression",
  "Add MIDI or DAW project notes",
  "Teach exact notes, bassline, melody, and chords",
  "Add a second original track",
  "Add full two-deck DJ transition practice",
  "Add MIDI keyboard input",
  "Add user accounts and cloud progress later"
];

const futureLearningAreas = [
  {
    title: "Instrument Mastery",
    copy: "Piano, guitar, bass, drums, voice, strings, brass, woodwinds, and more."
  },
  {
    title: "DJ Deck Mastery",
    copy: "Controllers, CDJs, XDJs, turntables, software, cueing, transitions, and live sets."
  },
  {
    title: "DAW Mastery",
    copy: "Ableton, FL Studio, Logic, Pro Tools, Studio One, Bitwig, and production workflows."
  },
  {
    title: "Synth & Sound Design",
    copy: "Oscillators, filters, envelopes, LFOs, samplers, drum machines, and modular concepts."
  },
  {
    title: "Music X-Ray Library",
    copy: "Every featured song becomes a visual learning map."
  },
  {
    title: "User Uploads Later",
    copy: "Eventually users will bring their own songs, stems, MIDI, and projects."
  }
];

function defaultPathProgress(progressPaths: ProgressPathConfig[]): PathProgress[] {
  return progressPaths.map((path) => ({
    ...path,
    ...calculateChecklistProgress(null, path.totalItems)
  }));
}

function loadPathProgress(progressPaths: ProgressPathConfig[]): PathProgress[] {
  return progressPaths.map((path) => ({
    ...path,
    ...readPathProgress(path)
  }));
}

function progressActionLabel(path: PathProgress) {
  if (path.completed === 0) return "Start this path";
  if (path.completed >= path.total) return "Review path";
  return "Continue path";
}

export function FeaturedDemoDashboard({ track, progressPaths = featuredDemoProgressPaths }: FeaturedDemoDashboardProps) {
  const [paths, setPaths] = useState<PathProgress[]>(() => defaultPathProgress(progressPaths));
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    setPaths(loadPathProgress(progressPaths));
    setHasLoaded(true);
  }, [progressPaths]);

  const totals = useMemo(() => {
    const completed = paths.reduce((sum, path) => sum + path.completed, 0);
    const total = paths.reduce((sum, path) => sum + path.total, 0);
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent, status: overallProgressStatus(percent) };
  }, [paths]);

  const recommendation = useMemo(() => {
    return paths.find((path) => path.completed < path.total) ?? null;
  }, [paths]);

  function resetProgress() {
    if (!window.confirm(`Reset featured demo progress for all five ${track.title} v0 paths?`)) return;

    for (const path of progressPaths) {
      window.localStorage.removeItem(path.storageKey);
    }

    setPaths(defaultPathProgress(progressPaths));
  }

  return (
    <main>
      <MainNav track={track} />

      <section className="dashboardHero">
        <div className="dashboardHeroText">
          <p className="eyebrow">InstrumentOS Dashboard</p>
          <h1>InstrumentOS Dashboard</h1>
          <p className="heroLead">
            Track learning across the InstrumentOS platform. For this v0 prototype, the dashboard shows progress for the featured Music X-Ray demo: {track.title}.
          </p>
          <div className="masteryCallout">
            <span>Current demo journey</span>
            <strong>Complete your first mastery moment across DJing, production, theory, playing, and improvisation.</strong>
            <p>Future dashboards will track instruments, DAWs, synths, DJ gear, uploaded songs, and user-created learning paths.</p>
          </div>
          <div className="heroActions">
            <Link className="primaryButton" href={track.xrayRoute}>Open Featured Music X-Ray Demo</Link>
            <button className="secondaryButton" type="button" onClick={resetProgress}>
              Reset Featured Demo Progress
            </button>
          </div>
          <p className="dashboardResetHelper">This only clears the local progress for the {track.title} demo.</p>
        </div>
        <div className="xrayHeroStats">
          <div className="statPill">
            <span>Current demo track</span>
            <strong>{track.title}</strong>
            <small>{track.artist}</small>
          </div>
          <div className="statPill">
            <span>Dashboard scope</span>
            <strong>Featured demo</strong>
            <small>Local browser progress</small>
          </div>
          <div className="statPill">
            <span>Demo paths</span>
            <strong>{paths.length}</strong>
            <small>DJ, Produce, Theory, Play, Improvise</small>
          </div>
          <div className="statPill">
            <span>Progress source</span>
            <strong>{hasLoaded ? "Loaded" : "Loading"}</strong>
            <small>{track.title} demo checklist keys</small>
          </div>
        </div>
      </section>

      <div className="gridTwo dashboardGrid">
        <div>
          <section className="card overallProgressCard">
            <div className="cardHeader splitHeader">
              <div>
                <p className="eyebrow">Featured Demo Progress: {track.title}</p>
                <h2>Demo Track Progress: {totals.status}</h2>
              </div>
              <div className="progressScore">{totals.percent}%</div>
            </div>
            <div className="dashboardProgressRail" aria-label="Featured demo progress for Jungle Juice">
              <div className="dashboardProgressFill" style={{ width: `${totals.percent}%` }} />
            </div>
            <p className="mutedText">
              {totals.completed} completed items across {totals.total} total checklist items in the {track.title} learning journey.
            </p>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Demo learning paths</p>
              <h2>Continue the featured Music X-Ray demo</h2>
            </div>
            <div className="dashboardPathGrid">
              {paths.map((path) => (
                <article className="dashboardPathCard" key={path.id}>
                  <div className="sectionCardTop">
                    <div>
                      <h3>{path.name}</h3>
                      <span>{path.status}</span>
                    </div>
                    <strong>{path.percent}%</strong>
                  </div>
                  <div className="dashboardMiniRail" aria-label={`${path.name} checklist progress`}>
                    <div style={{ width: `${path.percent}%` }} />
                  </div>
                  <p>{path.completed}/{path.total} checklist items complete.</p>
                  <Link className="secondaryButton" href={path.href}>
                    {progressActionLabel(path)}
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Mastery Moments</p>
              <h2>What each demo path proves</h2>
            </div>
            <div className="masteryMomentGrid">
              {paths.map((path) => (
                <article className={`masteryMomentCard status-${path.status.toLowerCase().replaceAll(" ", "-")}`} key={path.id}>
                  <span>{path.status}</span>
                  <h3>{path.name} Mastery Moment</h3>
                  <p>{path.masteryMoment}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Future InstrumentOS Learning Areas</p>
              <h2>The platform beyond the featured demo</h2>
            </div>
            <div className="roadmapGrid">
              {futureLearningAreas.map((area) => (
                <article className="roadmapCard" key={area.title}>
                  <span className="statusBadge">Coming later</span>
                  <h3>{area.title}</h3>
                  <p>{area.copy}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="dashboardSideRail">
          <section className="card recommendationCard">
            <div className="cardHeader">
              <p className="eyebrow">Recommended Next Demo Step</p>
              <h2>{recommendation ? recommendation.name : "Journey complete"}</h2>
            </div>
            {recommendation ? (
              <>
                <p className="mutedText">{recommendation.recommendationWhy}</p>
                <Link className="primaryButton" href={recommendation.href}>
                  Open {recommendation.name}
                </Link>
              </>
            ) : (
              <>
                <p className="mutedText">You completed the {track.title} featured demo learning journey.</p>
                <Link className="primaryButton" href={track.xrayRoute}>
                  Review Featured Demo
                </Link>
              </>
            )}
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">What Unlocks Next</p>
              <h2>After the featured demo</h2>
            </div>
            <p className="mutedText">
              Once the {track.title} v0 journey is complete, the next product upgrades can turn InstrumentOS into a broader learning platform.
            </p>
            <div className="futureUnlockGrid">
              {nextUnlocks.map((unlock) => (
                <span key={unlock}>{unlock}</span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
