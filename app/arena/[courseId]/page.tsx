'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Heart,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import {
  BATTLE_MAX_ROUNDS,
  battleXp,
  createBattle,
  resolveRound,
  type BattleState,
} from '@/lib/game/engine';
import type { BattleQuestion } from '@/lib/types';
import { BossArt } from '@/components/BossArt';
import { BattleScene } from '@/components/BattleScene';
import { Badge, Card, cn, Progress } from '@/components/ui';

type Phase = 'intro' | 'fighting' | 'feedback' | 'end';

interface Mistake {
  question: BattleQuestion;
  picked: number;
}

interface Strike {
  side: 'player' | 'boss';
  amount: number;
  key: number;
}

export default function BattlePage() {
  const params = useParams<{ courseId: string }>();
  const { state, level, recordBattle, pushToast } = useApp();
  const course = state.courses.find((c) => c.id === params.courseId);
  const boss = state.bosses.find((b) => b.courseId === params.courseId);
  const skills = useMemo(
    () => state.skills.filter((s) => s.courseId === params.courseId && s.unlocked),
    [state.skills, params.courseId],
  );

  const [battle, setBattle] = useState<BattleState | null>(null);
  const [skillId, setSkillId] = useState(skills[0]?.id ?? '');
  const [picked, setPicked] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [last, setLast] = useState<{ correct: boolean; question: BattleQuestion } | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [recorded, setRecorded] = useState(false);
  const [strike, setStrike] = useState<Strike | null>(null);

  const question = boss && battle ? boss.questions[battle.questionIndex] : null;
  const activeSkill = skills.find((s) => s.id === skillId) ?? skills[0];

  useEffect(() => {
    if (phase !== 'end' || !battle || !boss || recorded) return;
    recordBattle({
      bossId: boss.id,
      result: battle.status === 'victory' ? 'victory' : 'defeat',
      rounds: Math.max(1, battle.round - 1),
      correct: battle.correct,
      total: Math.max(1, battle.correct + battle.wrong),
    });
    setRecorded(true);
  }, [phase, battle, boss, recorded, recordBattle]);

  useEffect(() => {
    if (!strike) return;
    const timer = window.setTimeout(() => setStrike(null), 1400);
    return () => window.clearTimeout(timer);
  }, [strike]);

  if (!course || !boss) {
    return (
      <div className="stack">
        <Link href="/arena" className="back-link">
          <ArrowLeft size={15} /> Back to the Arena
        </Link>
        <Card>
          <h2 className="section-title">No guardian for this course yet</h2>
          <p className="muted">
            This course has no indexed source, so no professor reference could be extracted. Add a syllabus in
            the course workspace — WS AI will not invent an instructor.
          </p>
          <Link href={course ? `/courses/${course.id}` : '/courses'} className="btn primary">
            Open course workspace
          </Link>
        </Card>
      </div>
    );
  }

  const start = () => {
    setBattle(createBattle(boss, level));
    setPhase('fighting');
    setPicked(null);
    setLast(null);
    setStrike(null);
    setMistakes([]);
    setRecorded(false);
    setSkillId(skills[0]?.id ?? '');
  };

  const submit = () => {
    if (!battle || !question || picked === null || !activeSkill) return;
    const correct = picked === question.answer;
    const next = resolveRound(battle, boss, {
      correct,
      skill: activeSkill,
      level,
      questionCount: boss.questions.length,
      note: correct ? undefined : question.explanation,
    });
    setBattle(next);
    setLast({ correct, question });
    const dealt = battle.bossHp - next.bossHp;
    const taken = battle.playerHp - next.playerHp;
    if (correct && dealt > 0) setStrike({ side: 'player', amount: dealt, key: Date.now() });
    if (!correct && taken > 0) setStrike({ side: 'boss', amount: taken, key: Date.now() });
    if (!correct) setMistakes((prev) => [...prev, { question, picked }]);
    setPhase('feedback');
    if (!correct) pushToast(`Counterattack · ${question.concept} explained below`, 'warn');
  };

  const advance = () => {
    if (!battle) return;
    if (battle.status !== 'active') {
      setPhase('end');
      setStrike(null);
      return;
    }
    setPicked(null);
    setLast(null);
    setStrike(null);
    setPhase('fighting');
  };

  const retry = () => {
    setBattle(null);
    setPhase('intro');
    setPicked(null);
    setLast(null);
    setStrike(null);
    setMistakes([]);
    setRecorded(false);
  };

  const hpPct = battle ? Math.round((battle.playerHp / battle.playerMaxHp) * 100) : 100;
  const bossPct = battle ? Math.round((battle.bossHp / battle.bossMaxHp) * 100) : 100;

  return (
    <div className="stack">
      <div className="battle-breadcrumb">
        <Link href="/arena" className="back-link">
          <ArrowLeft size={15} /> Arena
        </Link>
        <ChevronRight size={13} />
        <span>{course.code}</span>
        <ChevronRight size={13} />
        <span className="muted">{boss.designation}</span>
        <span className="demo-pill">Demonstration Mode</span>
      </div>

      {phase === 'intro' ? (
        <Card className="boss-intro">
          <div className="boss-intro-art">
            <BossArt sigil={boss.sigil} color={course.color} size={230} />
            <div className="boss-intro-ring" style={{ borderColor: course.color }} aria-hidden />
          </div>
          <div className="boss-intro-copy">
            <div className="hero-eyebrow">
              <Badge tone="violet">{course.code}</Badge>
              <span className="dot-sep" />
              <Badge tone={boss.difficulty === 'Hard' ? 'rose' : 'amber'}>{boss.difficulty}</Badge>
              <span className="dot-sep" />
              <span>{boss.hp} HP · {boss.attack} counter</span>
            </div>
            <h1 className="boss-intro-name">{boss.name}</h1>
            <p className="boss-intro-title">{boss.designation}</p>
            <blockquote className="boss-quote">“{boss.quote}”</blockquote>
            <p className="boss-intro-text">{boss.intro}</p>
            <div className="boss-intro-facts">
              <div>
                <span>Instructor reference</span>
                <strong>{course.instructor.name}</strong>
                <em>{course.instructor.sourceRef}</em>
              </div>
              <div>
                <span>Battle format</span>
                <strong>6 questions · {BATTLE_MAX_ROUNDS} rounds</strong>
                <em>Deterministic damage, no random rolls</em>
              </div>
            </div>
            <div className="skills-preview">
              {skills.map((s) => (
                <div key={s.id} className="skill-chip" style={{ borderColor: course.color }}>
                  <Zap size={13} />
                  <span>{s.name}</span>
                  <em>{s.power} dmg</em>
                </div>
              ))}
            </div>
            <div className="boss-intro-actions">
              <button type="button" className="btn primary" onClick={start}>
                <Swords size={16} /> Begin battle
              </button>
              <Link href={`/courses/${course.id}`} className="btn ghost">
                <BookOpen size={16} /> Review course first
              </Link>
            </div>
            <p className="boss-disclaimer">
              Fictionalised academic character. {course.instructor.name} is used only as the verified
              instructor reference for {course.code}; the dialogue and title are generated for practice and are
              not attributed to the real instructor.
            </p>
          </div>
        </Card>
      ) : null}

      {phase !== 'intro' && battle ? (
        <>
          <div
            className={cn(
              'battle-stage',
              phase === 'end' && battle.status === 'victory' && 'boss-down',
            )}
          >
            <div className="battle-hud">
              <div className="combatant player">
                <div className="combatant-head">
                  <span className="combatant-name">{state.profile.name}</span>
                  <Badge tone="emerald">Lv {level}</Badge>
                </div>
                <div className="combatant-sub">
                  <Heart size={13} /> {battle.playerHp} / {battle.playerMaxHp} HP
                </div>
                <div className="hp-track">
                  <span className="hp-fill player-fill" style={{ width: `${hpPct}%` }} />
                </div>
                <div className="combatant-meta">
                  <span>Streak ×{battle.streak}</span>
                  <span>
                    <Shield size={12} /> {battle.shield}
                  </span>
                </div>
              </div>

              <div className="vs-mark" aria-hidden>
                VS
              </div>

              <div className="combatant boss">
                <div className="combatant-head">
                  <span className="combatant-name">{boss.name}</span>
                  <Badge tone="violet">{boss.difficulty}</Badge>
                </div>
                <div className="combatant-sub">
                  <Skull size={13} /> {battle.bossHp} / {battle.bossMaxHp} HP
                </div>
                <div className="hp-track">
                  <span className="hp-fill boss-fill" style={{ width: `${bossPct}%` }} />
                </div>
                <div className="combatant-meta">
                  <span>{boss.designation}</span>
                </div>
              </div>
            </div>

            <div className="battle-canvas">
              <BattleScene
                key={boss.id}
                color={course.color}
                side={strike?.side ?? null}
                amount={strike?.amount ?? 0}
                strikeKey={strike?.key ?? 0}
                result={phase === 'end' && battle.status !== 'active' ? battle.status : null}
              />
            </div>

            <div className="battle-stage-foot">
              <span>
                Round {Math.min(battle.round, BATTLE_MAX_ROUNDS)} / {BATTLE_MAX_ROUNDS}
              </span>
              <span aria-live="polite">
                {strike
                  ? strike.side === 'player'
                    ? `Direct hit · ${strike.amount} damage`
                    : `Counterattack · ${strike.amount} damage`
                  : 'Answer correctly to strike. Wrong answers trigger a counterattack.'}
              </span>
            </div>
          </div>

          <div className="battle-grid">
            <div className="stack">
              {phase === 'fighting' && question ? (
                <Card className="question-card">
                  <div className="question-head">
                    <Badge tone="slate">
                      Round {Math.min(battle.round, BATTLE_MAX_ROUNDS)} of {BATTLE_MAX_ROUNDS}
                    </Badge>
                    <Badge tone="emerald">{question.concept}</Badge>
                    <span className="question-source">
                      <BookOpen size={12} /> {question.sourceRef}
                    </span>
                  </div>
                  <h2 className="question-prompt">{question.prompt}</h2>
                  <div className="options">
                    {question.options.map((opt, i) => (
                      <button
                        key={opt}
                        type="button"
                        className={cn('option', picked === i && 'picked')}
                        onClick={() => setPicked(i)}
                      >
                        <span className="option-key">{'ABCD'[i]}</span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                  <div className="question-actions">
                    <button
                      type="button"
                      className="btn primary"
                      disabled={picked === null}
                      onClick={submit}
                    >
                      <Swords size={16} /> Commit answer
                    </button>
                    <span className="muted small">
                      Active skill: {activeSkill ? `${activeSkill.name} · ${activeSkill.power} base damage` : 'none'}
                    </span>
                  </div>
                </Card>
              ) : null}

              {phase === 'feedback' && last ? (
                <Card className={cn('feedback-card', last.correct ? 'good' : 'bad')}>
                  <div className="feedback-head">
                    <span className="feedback-badge">
                      {last.correct ? (
                        <>
                          <Sparkles size={16} /> Direct hit
                        </>
                      ) : (
                        <>
                          <Skull size={16} /> Counterattack
                        </>
                      )}
                    </span>
                    <Badge tone="slate">{last.question.concept}</Badge>
                  </div>
                  <h3 className="feedback-q">{last.question.prompt}</h3>
                  <div className="feedback-answer">
                    <span className="muted">Correct answer</span>
                    <strong>{last.question.options[last.question.answer]}</strong>
                  </div>
                  {!last.correct && picked !== null ? (
                    <div className="feedback-answer wrong">
                      <span className="muted">You chose</span>
                      <strong>{last.question.options[picked]}</strong>
                    </div>
                  ) : null}
                  <p className="feedback-explain">{last.question.explanation}</p>
                  <div className="feedback-source">
                    <BookOpen size={13} /> {last.question.sourceRef}
                  </div>
                  <div className="question-actions">
                    <button type="button" className="btn primary" onClick={advance}>
                      {battle.status === 'active' ? 'Next round' : 'See battle results'}
                      <ArrowRight size={15} />
                    </button>
                    <span className="muted small">
                      {battle.status === 'active'
                        ? `Boss ${battle.bossHp} HP · You ${battle.playerHp} HP`
                        : battle.status === 'victory'
                          ? 'The guardian is down.'
                          : 'The battle is over — your progress is safe.'}
                    </span>
                  </div>
                </Card>
              ) : null}

              {phase === 'end' ? (
                <Card className={cn('result-card', battle.status)}>
                  <div className="result-burst" aria-hidden />
                  {battle.status === 'victory' ? (
                    <div className="victory-confetti" aria-hidden>
                      {Array.from({ length: 12 }).map((_, i) => (
                        <i
                          key={i}
                          style={{ left: `${6 + i * 7.5}%`, animationDelay: `${(i % 6) * 0.14}s` }}
                        />
                      ))}
                    </div>
                  ) : null}
                  <div className="result-icon">
                    {battle.status === 'victory' ? <Trophy size={30} /> : <Skull size={30} />}
                  </div>
                  <h2 className="result-title">
                    {battle.status === 'victory' ? 'Victory' : 'Defeat'}
                  </h2>
                  <p className="result-sub">
                    {battle.status === 'victory'
                      ? `${boss.designation} has fallen. Your mastery of ${course.code} is now visible.`
                      : `${boss.designation} holds the gate. Nothing you have learned was lost — review the misses and return.`}
                  </p>
                  <div className="result-stats">
                    <div>
                      <span>Accuracy</span>
                      <strong>
                        {battle.correct}/{battle.correct + battle.wrong}
                      </strong>
                    </div>
                    <div>
                      <span>Damage dealt</span>
                      <strong>{battle.damageDealt}</strong>
                    </div>
                    <div>
                      <span>Rounds</span>
                      <strong>{Math.min(battle.round - 1, BATTLE_MAX_ROUNDS)}</strong>
                    </div>
                    <div>
                      <span>XP earned</span>
                      <strong className="gold-text">
                        +{battleXp(battle.status, battle.correct, battle.correct + battle.wrong)}
                      </strong>
                    </div>
                  </div>

                  {mistakes.length > 0 ? (
                    <div className="mistake-review">
                      <h3 className="mistake-title">Mistake review · {mistakes.length} concept{mistakes.length > 1 ? 's' : ''}</h3>
                      {mistakes.map((m, i) => (
                        <div key={`${m.question.id}-${i}`} className="mistake">
                          <div className="mistake-q">{m.question.prompt}</div>
                          <div className="mistake-meta">
                            Correct: <strong>{m.question.options[m.question.answer]}</strong> · You chose{' '}
                            {m.question.options[m.picked]}
                          </div>
                          <p className="mistake-explain">{m.question.explanation}</p>
                          <div className="feedback-source">
                            <BookOpen size={12} /> {m.question.sourceRef}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flawless-note">
                      <Sparkles size={15} /> Flawless run — every answer landed. Mastery assessment passed.
                    </div>
                  )}

                  <div className="result-actions">
                    <button type="button" className="btn primary" onClick={retry}>
                      <RotateCcw size={15} /> Retry battle
                    </button>
                    <Link href="/arena" className="btn ghost">
                      Back to Arena
                    </Link>
                    <Link href={`/courses/${course.id}`} className="btn ghost">
                      Open {course.code}
                    </Link>
                  </div>
                  <p className="result-safe">
                    Defeat never erases course progress, lesson completion or unlocked skills.
                  </p>
                </Card>
              ) : null}
            </div>

            <aside className="battle-side">
              <Card className="skills-panel">
                <h3 className="side-title">Skills</h3>
                <p className="side-sub">Choose the skill you commit before answering.</p>
                <div className="skill-buttons">
                  {skills.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={cn('skill-btn', skillId === s.id && 'active')}
                      onClick={() => setSkillId(s.id)}
                      disabled={phase !== 'fighting'}
                    >
                      <span className="skill-btn-top">
                        <Zap size={14} /> {s.name}
                      </span>
                      <span className="skill-btn-meta">
                        {s.power} dmg {s.risk < 0 ? `· ward ${Math.abs(s.risk)}` : s.risk > 0 ? `· risk +${s.risk} counter` : '· steady'}
                      </span>
                      <Progress value={(s.power / 24) * 100} tone={s.risk > 0 ? 'rose' : 'emerald'} height={4} />
                    </button>
                  ))}
                  {skills.length === 0 ? <p className="muted small">No skills unlocked yet.</p> : null}
                </div>
              </Card>

              <Card className="log-panel">
                <h3 className="side-title">Combat log</h3>
                <div className="combat-log">
                  {[...battle.log].reverse().map((entry, i) => (
                    <div key={`${entry.round}-${i}`} className={cn('log-entry', entry.kind)}>
                      <span className="log-round">{entry.round === 0 ? '★' : entry.round}</span>
                      <span>{entry.text}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="arena-rule">
                <Shield size={14} />
                <span>
                  Damage is deterministic and computed locally. The AI never decides whether you win — answers
                  and the engine do.
                </span>
              </div>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}
