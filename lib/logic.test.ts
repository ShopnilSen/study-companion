import { describe, expect, it } from 'vitest';
import {
  detectConflicts,
  feasibility,
  minutesFromLabel,
  minutesLabel,
  planMinutes,
  urgencyScore,
} from './logic';
import { ASSIGNMENTS, SESSIONS, TASKS, createInitialState } from './demo-data';

describe('formatting', () => {
  it('formats minutes compactly', () => {
    expect(minutesLabel(45)).toBe('45m');
    expect(minutesLabel(60)).toBe('1h');
    expect(minutesLabel(155)).toBe('2h 35m');
  });

  it('computes duration across the hour boundary', () => {
    expect(minutesFromLabel('16:00', '18:00')).toBe(120);
    expect(minutesFromLabel('09:30', '10:15')).toBe(45);
    expect(minutesFromLabel('23:30', '00:30')).toBe(60);
  });
});

describe('planner logic', () => {
  it('ranks the nearest hard deadline highest', () => {
    const essay = ASSIGNMENTS[0];
    const psy = ASSIGNMENTS[3];
    expect(urgencyScore(essay)).toBeGreaterThan(urgencyScore(psy));
  });

  it('detects the Thursday lab / debate collision only', () => {
    const conflicts = detectConflicts(SESSIONS);
    const thursday = conflicts.filter((c) => c.day === 3);
    expect(thursday).toHaveLength(1);
    const titles = [thursday[0].a.title, thursday[0].b.title].join(' ');
    expect(titles).toContain('Lab');
    expect(titles).toContain('Debate');
  });

  it('ignores the exam when checking study conflicts', () => {
    const conflicts = detectConflicts(SESSIONS);
    expect(conflicts.some((c) => c.a.title.includes('Midterm') || c.b.title.includes('Midterm'))).toBe(false);
  });

  it('reports a bounded feasibility score', () => {
    const score = feasibility(TASKS, 5);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(98);
    expect(feasibility([], 5)).toBe(0);
    expect(planMinutes(TASKS)).toBe(TASKS.reduce((s, t) => s + t.minutes, 0));
  });

  it('starts with a single unresolved conflict', () => {
    const state = createInitialState();
    expect(state.conflictResolved).toBe(false);
    expect(detectConflicts(state.sessions)).toHaveLength(1);
    expect(state.profile.studentId).toMatch(/^NF-/);
  });
});
