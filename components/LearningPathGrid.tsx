import Link from "next/link";
import type { MusicXrayTrack } from "@/types/musicXray";

type LearningPathGridProps = {
  track: MusicXrayTrack;
};

export function LearningPathGrid({ track }: LearningPathGridProps) {
  return (
    <section className="card">
      <div className="cardHeader">
        <p className="eyebrow">Choose a path</p>
        <h2>Turn one song into five learning worlds</h2>
      </div>
      <div className="pathGrid">
        {track.learningPaths.map((path) => (
          <Link className="pathCard" href={path.href} key={path.slug}>
            <span>{path.eyebrow}</span>
            <strong>{path.title}</strong>
            <p>{path.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
