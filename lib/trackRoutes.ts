import type { LearningPathId, MusicXrayTrack } from "@/types/musicXray";

export function getLearningPathHref(track: MusicXrayTrack, pathId: LearningPathId) {
  return track.learningPaths.find((path) => path.slug === pathId)?.href ?? track.xrayRoute;
}
