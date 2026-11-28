import { describe, expect, it } from 'vitest';
import {
  BATTLE_MAX_ROUNDS,
  accuracy,
  battleXp,
  counterDamage,
  createBattle,
  levelFromXp,
  playerMaxHp,
  resolveRound,
  skillDamage,
  xpProgress,
} from './engine';
import { BOSSES, SKILLS } from '../demo-data';
import type { Skill } from '../types';

const boss = BOSSES[0];
const strike: Skill = SKILLS.find((s) => s.id === 'chm-strike')!;
const breaker: Skill = SKILLS.find((s) => s.id === 'chm-breaker')!;
const ward: Skill = SKILLS.find((s) => s.id === 'chm-ward')!;

describe('progression', () => {
  it('maps xp thresholds to levels', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(299)).toBe(1);
    expect(levelFromXp(300)).toBe(2);
    expect(levelFromXp(1240)).toBe(4);
    expect(levelFromXp(99999)).toBe(10);
  });

  it('reports progress inside the current level', () => {
    const p = xpProgress(1240);
    expect(p.level).toBe(4);
    expect(p.into).toBe(40);
    expect(p.span).toBe(600);
    expect(p.pct).toBe(7);
  });

  it('adds hp per level but caps it', () => {
    expect(playerMaxHp(1)).toBe(100);
    expect(playerMaxHp(4)).toBe(115);
    expect(playerMaxHp(99)).toBe(170);
  });
});

describe('battle engine', () => {
  it('starts with full hp on both sides', () => {
    const s = createBattle(boss, 4);
    expect(s.playerHp).toBe(115);
    expect(s.bossHp).toBe(boss.hp);
    expect(s.status).toBe('active');
    expect(s.round).toBe(1);
  });

  it('deals deterministic damage on a correct answer', () => {
    let s = createBattle(boss, 4);
    const expected = strike.power + 0 + Math.floor(4 / 2);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    expect(s.damageDealt).toBe(expected);
    expect(s.bossHp).toBe(boss.hp - expected);
    expect(s.correct).toBe(1);
    expect(s.streak).toBe(1);
    expect(s.round).toBe(2);
  });

  it('applies combo damage on consecutive correct answers', () => {
    let s = createBattle(boss, 4);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    const second = skillDamage(strike, 1, 4);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    expect(s.damageDealt).toBe(skillDamage(strike, 0, 4) + second);
    expect(s.streak).toBe(2);
  });

  it('counterattack uses boss attack plus skill risk minus shield', () => {
    expect(counterDamage(boss.attack, breaker, 0)).toBe(boss.attack + 4);
    expect(counterDamage(boss.attack, ward, 0)).toBe(boss.attack);
    expect(counterDamage(boss.attack, breaker, 8)).toBe(boss.attack - 4);
    expect(counterDamage(4, breaker, 40)).toBe(4);
  });

  it('resets the streak and applies the counter on a wrong answer', () => {
    let s = createBattle(boss, 4);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    s = resolveRound(s, boss, { correct: false, skill: breaker, level: 4, questionCount: 6, note: 'Because.' });
    expect(s.streak).toBe(0);
    expect(s.wrong).toBe(1);
    expect(s.damageTaken).toBe(boss.attack + 4);
    expect(s.playerHp).toBe(115 - (boss.attack + 4));
  });

  it('lands a victory when the boss reaches zero hp', () => {
    let s = createBattle({ ...boss, hp: 10 }, 4);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    expect(s.bossHp).toBe(0);
    expect(s.status).toBe('victory');
    expect(s.log.at(-1)?.kind).toBe('system');
  });

  it('ends in defeat when the player runs out of hp', () => {
    let s = createBattle(boss, 1);
    s.playerHp = 3;
    s = resolveRound(s, boss, { correct: false, skill: strike, level: 1, questionCount: 6 });
    expect(s.playerHp).toBe(0);
    expect(s.status).toBe('defeat');
  });

  it('ends in defeat when the round limit expires', () => {
    let s = createBattle(boss, 4);
    for (let i = 0; i < BATTLE_MAX_ROUNDS; i += 1) {
      s = resolveRound(s, boss, { correct: false, skill: ward, level: 4, questionCount: 6 });
      s.playerHp = s.playerMaxHp;
    }
    expect(s.status).toBe('defeat');
    expect(s.round).toBe(BATTLE_MAX_ROUNDS + 1);
  });

  it('ignores answers once the battle is finished', () => {
    let s = createBattle({ ...boss, hp: 1 }, 4);
    s = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    const after = resolveRound(s, boss, { correct: true, skill: strike, level: 4, questionCount: 6 });
    expect(after).toBe(s);
  });

  it('awards xp deterministically and rewards flawless wins', () => {
    expect(battleXp('victory', 6, 6)).toBe(120 + 60 + 40);
    expect(battleXp('victory', 4, 6)).toBe(120 + 40);
    expect(battleXp('defeat', 2, 6)).toBe(40);
    expect(accuracy(4, 6)).toBe(67);
    expect(accuracy(0, 0)).toBe(0);
  });
});
