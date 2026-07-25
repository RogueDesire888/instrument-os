import Link from "next/link";
import type { LearningPath, LearningPathId, MusicXrayTrack } from "@/types/musicXray";

const navLearningPathOrder: LearningPathId[] = ["dj", "produce", "theory", "play", "improvise"];

type MainNavProps = {
  track: MusicXrayTrack;
};

export function MainNav({ track }: MainNavProps) {
  const navPaths = navLearningPathOrder
    .map((pathId) => track.learningPaths.find((path) => path.slug === pathId))
    .filter((path): path is LearningPath => Boolean(path));

  return (
    <nav className="topNav">
      <Link href="/">InstrumentOS</Link>
      <Link href="/dashboard">Dashboard</Link>
      <Link href={track.xrayRoute}>Music X-Ray</Link>
      <Link href={track.xrayRoute}>Featured Demo</Link>
      {navPaths.map((path) => (
        <Link href={path.href} key={path.slug}>
          {path.title}
        </Link>
      ))}
    </nav>
  );
}
