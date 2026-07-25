import { jungleJuiceLearningPaths } from "@/data/learningPaths";
import type { LearningPathId } from "@/types/musicXray";

export type ProgressPathId = LearningPathId;

export type ChecklistProgress = {
  completed: number;
  total: number;
  percent: number;
  status: "Not started" | "In progress" | "Complete";
};

export type ProgressPathConfig = {
  id: ProgressPathId;
  name: string;
  href: string;
  storageKey: string;
  totalItems: number;
  masteryMoment: string;
  recommendationWhy: string;
};

export const featuredDemoProgressPaths: ProgressPathConfig[] = jungleJuiceLearningPaths.map((path) => ({
  id: path.id,
  name: path.title,
  href: path.route,
  storageKey: path.checklistStorageKey,
  totalItems: path.checklistTotal,
  masteryMoment: path.masteryMoment,
  recommendationWhy: path.recommendationWhy
}));

export function safeLocalStorageRead(key: string): unknown {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function calculateChecklistProgress(value: unknown, total: number): ChecklistProgress {
  const completed =
    value && typeof value === "object" && !Array.isArray(value)
      ? Math.min(total, Object.values(value).filter(Boolean).length)
      : 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const status = completed === 0 ? "Not started" : completed >= total ? "Complete" : "In progress";

  return { completed, total, percent, status };
}

export function readPathProgress(config: ProgressPathConfig): ChecklistProgress {
  return calculateChecklistProgress(safeLocalStorageRead(config.storageKey), config.totalItems);
}

export function overallProgressStatus(percent: number) {
  if (percent === 0) return "Not started";
  if (percent < 25) return "First steps";
  if (percent < 50) return "Building foundation";
  if (percent < 75) return "Learning momentum";
  if (percent < 100) return "Almost complete";
  return "v0 Mastery Complete";
}
