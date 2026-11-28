'use client';

import Link from 'next/link';
import {
  Award,
  BookOpen,
  Brain,
  Code2,
  Eye,
  FlaskConical,
  Layers,
  Lock,
  PenLine,
  Scale,
  Share2,
  Shield,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { BossArt } from '@/components/BossArt';
import { Badge, Card, Progress, SectionHead, cn } from '@/components/ui';

const SKILL_ICONS: Record<string, LucideIcon> = {
  flask: FlaskConical,
  zap: Zap,
  shield: Shield,
  code: Code2,
  share: Share2,
  pen: PenLine,
  book: BookOpen,
  layers: Layers,
  trending: TrendingUp,
  scale: Scale,
  brain: Brain,
  sparkles: Sparkles,
  eye: Eye,
};

export default function ArenaPage() {
  const { state, level, xpPct, xpInto, xpSpan } = useApp();
  const victories = state.battles.filter((b) => b.result === 'victory');
  const unlockedSkills = state.skills.filter((s) => s.unlocked);
  const achievements = [...state.achievements].sort((a, b) => Number(b.unlocked) - Number(a.unlocked));

  return (
    <div className="stack">
      <section className="arena-hero">
        <div className="arena-hero-copy">
          <div className="hero-eyebrow">
            <Badge tone="violet">Fantasy RPG layer</Badge>
            <span className="dot-sep" />
            <span>Professor boss battles</span>
          </div>
          <h1 className="arena-title">
            The <span className="arena-title-glow">Arena</span>
          </h1>
          <p className="arena-sub">
            Every course ends in a guardian. Each boss is a fictionalised academic character built from your
            course’s verified instructor reference — never an impersonation, never invented dialogue attributed
            to a real person.
          </p>
          <div className="arena-stats">
            <div>
              <span className="arena-stat-value">Lv {level}</span>
              <span className="arena-stat-label">Student rank</span>
            </div>
            <div>
              <span className="arena-stat-value">{victories.length}</span>
              <span className="arena-stat-label">Victories</span>
            </div>
            <div>
              <span className="arena-stat-value">{unlockedSkills.length}</span>
              <span className="arena-stat-label">Skills unlocked</span>
            </div>
            <div>
              <span className="arena-stat-value">{state.battles.length}</span>
              <span className="arena-stat-label">Battles fought</span>
            </div>
          </div>
          <div className="arena-xp">
            <div className="arena-xp-head">
              <span>
                {xpInto} / {xpSpan} XP
              </span>
              <span>Level {level + 1}</span>
            </div>
            <Progress value={xpPct} tone="gold" height={8} />
          </div>
        </div>
        <div className="arena-hero-art">
          <div className="arena-runes" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <BossArt sigil="chiral" color="#3FBF9A" size={220} />
          <div className="arena-hero-caption">Warden of the Chiral Gate · CHM 201</div>
        </div>
      </section>

      <section>
        <SectionHead
          title="Professor bosses"
          sub="Six questions per guardian, drawn from indexed course materials. Difficulty scales with course mastery."
          action={<Badge tone="slate">Demo roster</Badge>}
        />
        <div className="boss-grid">
          {state.bosses.map((boss) => {
            const course = state.courses.find((c) => c.id === boss.courseId)!;
            const wins = state.battles.filter((b) => b.bossId === boss.id && b.result === 'victory').length;
            const losses = state.battles.filter((b) => b.bossId === boss.id && b.result === 'defeat').length;
            const defeated = wins > 0;
            return (
              <Card key={boss.id} className={cn('boss-card', defeated && 'defeated')}>
                <div className="boss-card-top">
                  <BossArt sigil={boss.sigil} color={course.color} size={92} dim={!defeated} />
                  <div className="boss-card-head">
                    <span className="boss-code">{course.code}</span>
                    <h3 className="boss-name">{boss.name}</h3>
                    <p className="boss-designation">{boss.designation}</p>
                    <div className="boss-tags">
                      <Badge tone={boss.difficulty === 'Hard' ? 'rose' : 'amber'}>{boss.difficulty}</Badge>
                      <Badge tone="slate">{boss.hp} HP</Badge>
                      {defeated ? <Badge tone="emerald">Defeated</Badge> : <Badge tone="slate">Standing</Badge>}
                    </div>
                  </div>
                </div>
                <p className="boss-persona">{boss.persona}</p>
                <div className="boss-stats">
                  <div>
                    <span>Course mastery</span>
                    <strong>{course.mastery}%</strong>
                  </div>
                  <div>
                    <span>Record</span>
                    <strong>
                      {wins}W · {losses}L
                    </strong>
                  </div>
                </div>
                <Progress value={course.mastery} tone="emerald" height={5} />
                <div className="boss-ref">
                  <BookOpen size={13} /> Instructor reference: {course.instructor.name} ·{' '}
                  {course.instructor.sourceRef}
                </div>
                <Link href={`/arena/${course.id}`} className={cn('btn full', defeated ? 'ghost' : 'primary')}>
                  <Swords size={16} /> {defeated ? 'Rematch' : 'Challenge boss'}
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid g-2">
        <Card>
          <SectionHead
            title="Skill tree"
            sub="Skills come from real course concepts. Victories unlock the next tier."
            action={<Badge tone="gold">{unlockedSkills.length} unlocked</Badge>}
          />
          <div className="skill-tree">
            {state.courses.map((course) => {
              const skills = state.skills.filter((s) => s.courseId === course.id);
              if (skills.length === 0) return null;
              return (
                <div key={course.id} className="skill-row">
                  <div className="skill-row-head">
                    <span className="skill-course" style={{ color: course.color }}>
                      {course.code}
                    </span>
                    <span className="skill-count">
                      {skills.filter((s) => s.unlocked).length}/{skills.length}
                    </span>
                  </div>
                  <div className="skill-nodes">
                    {skills.map((s, i) => {
                      const Icon = SKILL_ICONS[s.icon] ?? Sparkles;
                      return (
                        <div key={s.id} className="skill-node-wrap">
                          {i > 0 ? <span className={cn('skill-link', s.unlocked && 'on')} aria-hidden /> : null}
                          <div
                            className={cn('skill-node', s.unlocked && 'unlocked')}
                            title={`${s.name} — ${s.description}${s.unlocked ? '' : ' (locked)'}`}
                            style={s.unlocked ? { borderColor: course.color, color: course.color } : undefined}
                          >
                            {s.unlocked ? <Icon size={18} /> : <Lock size={16} />}
                            <span className="skill-node-name">{s.name}</span>
                            <span className="skill-node-power">
                              {s.unlocked ? `${s.power} dmg · T${s.tier}` : `Tier ${s.tier}`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="skill-foot">
            Locked skills unlock when you win a battle in that course. Damage is deterministic — no random rolls.
          </p>
        </Card>

        <Card>
          <SectionHead
            title="Achievements"
            sub="Earned through verified actions, not purchases."
            action={<Badge tone="gold">{state.achievements.filter((a) => a.unlocked).length}/{state.achievements.length}</Badge>}
          />
          <div className="achievement-grid">
            {achievements.map((a) => (
              <div key={a.id} className={cn('achievement', a.unlocked && 'unlocked', a.tier)}>
                <span className="achievement-icon">
                  {a.unlocked ? <Trophy size={17} /> : <Lock size={15} />}
                </span>
                <div className="achievement-copy">
                  <div className="achievement-name">{a.name}</div>
                  <div className="achievement-desc">{a.description}</div>
                  {a.unlocked ? <div className="achievement-at">Unlocked {a.unlockedAt}</div> : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <SectionHead
          title="Battle history"
          sub="Victories and defeats are both recorded. Defeat never deletes academic progress."
          action={<Award size={17} />}
        />
        {state.battles.length === 0 ? (
          <div className="history-empty">
            No battles yet. Choose a boss above — the Arena is the fastest way to find out what you actually know.
          </div>
        ) : (
          <div className="history-table">
            <div className="history-head">
              <span>Boss</span>
              <span>Result</span>
              <span>Accuracy</span>
              <span>Rounds</span>
              <span>XP</span>
            </div>
            {state.battles.map((b) => {
              const boss = state.bosses.find((x) => x.id === b.bossId);
              const course = state.courses.find((c) => c.id === b.courseId);
              return (
                <div key={b.id} className="history-row">
                  <span>
                    {boss?.designation}
                    <em>{course?.code}</em>
                  </span>
                  <span>
                    <Badge tone={b.result === 'victory' ? 'emerald' : 'rose'}>{b.result}</Badge>
                  </span>
                  <span>
                    {b.correct}/{b.total} · {b.accuracy}%
                  </span>
                  <span>{b.rounds}</span>
                  <span className="gold-text">+{b.xp} XP</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
