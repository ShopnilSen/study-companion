import type { Boss, Skill } from '../types';

// ---------------------------------------------------------------------------
// Deterministic battle + progression engine. No randomness, no LLM input.
// Every number below is reproducible, which is what the Arena relies on.
// ---------------------------------------------------------------------------

export const BATTLE_MAX_ROUNDS = 10;
export const PLAYER_BASE_HP = 100;
export const HP_PER_LEVEL = 5;

export type BattleStatus = 'active' | 'victory' | 'defeat';

export interface BattleLogEntry {
  round: number;
  kind: 'correct' | 'wrong' | 'system';
  text: string;
  damage?: number;
}

export interface BattleState {
  bossId: string;
  bossHp: number;
  bossMaxHp: number;
  playerHp: number;
  playerMaxHp: number;
  round: number;
  correct: number;
  wrong: number;
  streak: number;
  shield: number;
  questionIndex: number;
  usedSkills: string[];
  status: BattleStatus;
  damageDealt: number;
  damageTaken: number;
  log: BattleLogEntry[];
}

const LEVEL_STEPS = [0, 300, 700, 1200, 1800, 2500, 3300, 4200, 5200, 6400];

export function levelFromXp(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_STEPS.length; i += 1) {
    if (xp >= LEVEL_STEPS[i]) level = i + 1;
  }
  return Math.min(level, LEVEL_STEPS.length);
}

export function xpProgress(xp: number) {
  const level = levelFromXp(xp);
  const floor = LEVEL_STEPS[level - 1];
  const nextAt = LEVEL_STEPS[level] ?? LEVEL_STEPS[LEVEL_STEPS.length - 1] + 1500;
  const span = nextAt - floor;
  const into = Math.max(0, xp - floor);
  return { level, into, span, pct: Math.min(100, Math.round((into / span) * 100)), nextAt };
}

export function playerMaxHp(level: number): number {
  return Math.min(170, PLAYER_BASE_HP + (level - 1) * HP_PER_LEVEL);
}

export function createBattle(boss: Boss, level: number): BattleState {
  const maxHp = playerMaxHp(level);
  return {
    bossId: boss.id,
    bossHp: boss.hp,
    bossMaxHp: boss.hp,
    playerHp: maxHp,
    playerMaxHp: maxHp,
    round: 1,
    correct: 0,
    wrong: 0,
    streak: 0,
    shield: 0,
    questionIndex: 0,
    usedSkills: [],
    status: 'active',
    damageDealt: 0,
    damageTaken: 0,
    log: [
      {
        round: 0,
        kind: 'system',
        text: `${boss.name} — ${boss.designation} enters the arena. ${boss.hp} HP.`,
      },
    ],
  };
}

export function skillDamage(skill: Skill, streak: number, level: number): number {
  return skill.power + streak * 3 + Math.floor(level / 2);
}

export function counterDamage(bossAttack: number, skill: Skill, shield: number): number {
  return Math.max(4, bossAttack + Math.max(0, skill.risk) - shield);
}

export function resolveRound(
  state: BattleState,
  boss: Boss,
  options: { correct: boolean; skill: Skill; level: number; questionCount: number; note?: string },
): BattleState {
  if (state.status !== 'active') return state;

  const { correct, skill, level, questionCount, note } = options;
  const round = state.round;
  let {
    bossHp,
    playerHp,
    correct: hitCount,
    wrong,
    streak,
    shield,
    damageDealt,
    damageTaken,
  } = state;

  const log = [...state.log];

  if (correct) {
    const dmg = skillDamage(skill, streak, level);
    bossHp = Math.max(0, bossHp - dmg);
    damageDealt += dmg;
    hitCount += 1;
    streak += 1;
    shield = skill.risk < 0 ? Math.abs(skill.risk) : 0;
    log.push({
      round,
      kind: 'correct',
      text: `${skill.name} lands for ${dmg} damage.${streak > 1 ? ` Combo ×${streak}.` : ''}`,
      damage: dmg,
    });
  } else {
    const counter = counterDamage(boss.attack, skill, shield);
    playerHp = Math.max(0, playerHp - counter);
    damageTaken += counter;
    wrong += 1;
    streak = 0;
    shield = 0;
    log.push({
      round,
      kind: 'wrong',
      text: `${boss.name} counters for ${counter} damage.${note ? ` ${note}` : ''}`,
      damage: counter,
    });
  }

  const nextRound = round + 1;
  let status: BattleStatus = 'active';
  if (bossHp <= 0) status = 'victory';
  else if (playerHp <= 0) status = 'defeat';
  else if (nextRound > BATTLE_MAX_ROUNDS) status = 'defeat';

  if (status === 'victory') {
    log.push({ round, kind: 'system', text: `${boss.designation} falls. The arena acknowledges your mastery.` });
  }
  if (status === 'defeat' && playerHp > 0) {
    log.push({ round, kind: 'system', text: 'The ten-round limit expires. Your progress is safe — retry when ready.' });
  }
  if (status === 'defeat' && playerHp <= 0) {
    log.push({ round, kind: 'system', text: 'You are out of HP. Nothing you have learned is lost — retry with a better plan.' });
  }

  return {
    ...state,
    bossHp,
    playerHp,
    correct: hitCount,
    wrong,
    streak,
    shield,
    damageDealt,
    damageTaken,
    status,
    round: nextRound,
    questionIndex: (state.questionIndex + 1) % Math.max(1, questionCount),
    usedSkills: [...state.usedSkills, skill.id],
    log,
  };
}

export function battleXp(result: BattleStatus, correct: number, total: number): number {
  if (result === 'victory') {
    const flawless = correct === total && correct > 0 ? 40 : 0;
    return 120 + correct * 10 + flawless;
  }
  return 30 + correct * 5;
}

export function accuracy(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function availableSkills(skills: Skill[], courseId: string, unlockedOnly = true): Skill[] {
  return skills.filter((s) => s.courseId === courseId && (!unlockedOnly || s.unlocked));
}

export function nextSkillToUnlock(skills: Skill[], courseId: string): Skill | null {
  return skills.find((s) => s.courseId === courseId && !s.unlocked) ?? null;
}
