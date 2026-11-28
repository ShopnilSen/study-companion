import type { Assignment, ClassSession, Course, PlannerTask } from './types';

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function minutesLabel(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function minutesFromLabel(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : diff + 24 * 60;
}

/** Urgency combines deadline order and remaining effort. Higher = do sooner. */
export function urgencyScore(a: Assignment): number {
  const effort = a.minutes / 30;
  return Math.round((10 - a.dueOrder * 1.5) * 10 + effort * 4 + (a.status === 'in_progress' ? 6 : 0));
}

/** A simple importance axis: exam weight + course mastery gap. */
export function importanceScore(course: Course | undefined): number {
  if (!course) return 30;
  return Math.round((100 - course.mastery) * 0.7 + (course.goal === 'exam' ? 25 : 10));
}

export function detectConflicts(sessions: ClassSession[]): Array<{ a: ClassSession; b: ClassSession; day: number }> {
  const conflicts: Array<{ a: ClassSession; b: ClassSession; day: number }> = [];
  for (let i = 0; i < sessions.length; i += 1) {
    for (let j = i + 1; j < sessions.length; j += 1) {
      const a = sessions[i];
      const b = sessions[j];
      if (a.day !== b.day || a.id === b.id) continue;
      if (a.title.toLowerCase().includes('midterm') || b.title.toLowerCase().includes('midterm')) continue;
      if (a.start < b.end && b.start < a.end) conflicts.push({ a, b, day: a.day });
    }
  }
  return conflicts;
}

export function dayLoad(tasks: PlannerTask[], day: number): number {
  return tasks.filter((t) => t.day === day).reduce((sum, t) => sum + t.minutes, 0);
}

export function planMinutes(tasks: PlannerTask[]): number {
  return tasks.reduce((sum, t) => sum + t.minutes, 0);
}

export function completedMinutes(tasks: PlannerTask[]): number {
  return tasks.filter((t) => t.done).reduce((sum, t) => sum + t.minutes, 0);
}

/** Feasibility = planned versus capacity (3h/day of study available). */
export function feasibility(tasks: PlannerTask[], days = 5): number {
  const planned = planMinutes(tasks);
  const capacity = days * 180;
  if (planned === 0) return 0;
  return Math.max(5, Math.min(98, Math.round((1 - Math.max(0, planned - capacity) / planned) * 100)));
}

export function examReadiness(course: Course | undefined, completions: number, battlesWon: number): number {
  if (!course) return 0;
  return Math.min(96, Math.round(course.mastery + completions * 4 + battlesWon * 8));
}

export function storageSafeName(name: string): string {
  return name.replace(/[^\w.\- ]+/g, '').slice(0, 120);
}
