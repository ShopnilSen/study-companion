'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  GraduationCap,
  MapPin,
  Sparkles,
  Swords,
  Target,
  Trophy,
} from 'lucide-react';
import { useApp, useDerived } from '@/lib/store';
import { DEMO_WEEK } from '@/lib/demo-data';
import { minutesLabel } from '@/lib/logic';
import { Badge, Card, EmptyState, Progress, SectionHead, Stat, cn } from '@/components/ui';
import { FocusTimer } from '@/components/FocusTimer';
import { GettingStarted } from '@/components/GettingStarted';
import { useLang } from '@/lib/i18n';

const STAGE_PILLS: Array<[string, string]> = [
  ['Learn', '学习'],
  ['Explore', '探索'],
  ['Practice', '练习'],
  ['Get help', '求助'],
  ['Prove it', '验证'],
  ['Unlock', '解锁'],
];

export default function HomePage() {
  const { state, level, xpPct, toggleAssignment, toggleTask, markAttendance } = useApp();
  const { openAssignments, focusMinutes, readiness, nextSession } = useDerived();
  const { t } = useLang();
  const chm = state.courses.find((c) => c.id === 'chm')!;
  const nextLesson = state.courses
    .flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c, lesson: l }))))
    .find((x) => !x.lesson.completed);
  const todaySessions = state.sessions.filter((s) => s.day === DEMO_WEEK.todayIndex);
  const todayTasks = state.tasks.filter((t) => t.day === DEMO_WEEK.todayIndex);
  const doneToday = todayTasks.filter((t) => t.done).length;
  const won = state.battles.filter((b) => b.result === 'victory').length;
  const lessonsDone = state.courses
    .flatMap((c) => c.modules.flatMap((m) => m.lessons))
    .filter((l) => l.completed).length;

  const quests = [
    {
      label: t('Log 25 focused minutes', '记录 25 分钟专注'),
      value: Math.min(25, focusMinutes),
      max: 25,
      unit: t('min', '分钟'),
    },
    {
      label: t('Finish one planned study block', '完成一个计划学习块'),
      value: doneToday,
      max: 1,
      unit: t('block', '个'),
    },
    {
      label: t('Defeat a professor boss', '击败一位教授 Boss'),
      value: Math.min(1, won),
      max: 1,
      unit: t('win', '胜'),
    },
  ];

  return (
    <div className="stack">
      <section className="hero">
        <div className="hero-main">
          <div className="hero-eyebrow">
            <span>{DEMO_WEEK.today}</span>
            <span className="dot-sep" />
            <span>{DEMO_WEEK.time}</span>
            <Badge tone="emerald" dot>
              {t('Live demo data', '实时演示数据')}
            </Badge>
          </div>
          <h1 className="hero-title">
            {t(
              `Good morning, ${state.profile.name.split(' ')[0]}.`,
              `早上好，${state.profile.name.split(' ')[0]}。`,
            )}
            <br />
            <span className="hero-title-dim">
              {t('Your week is one plan away from calm.', '这一周，只差一份计划就能从容。')}
            </span>
          </h1>
          <p className="hero-sub">
            {t(
              'Three deadlines inside 72 hours, a 35%-weighted Chem midterm on Friday, and one calendar collision. Loop AI has already sorted the order — you decide what to keep.',
              '72 小时内有三个截止日期，周五还有一场占比 35% 的化学期中考试，外加一处日程冲突。Loop AI 已排好优先级——保留哪些由你决定。',
            )}
          </p>
          <div className="hero-actions">
            <Link href="/ai" className="btn primary">
              <Sparkles size={16} /> {t('Ask Loop AI what to do first', '让 Loop AI 告诉你先做什么')}
            </Link>
            <Link href="/planner" className="btn ghost">
              <CalendarClock size={16} /> {t('Review the plan', '查看计划')}
            </Link>
            <Link href="/arena" className="btn ghost">
              <Swords size={16} /> {t('Enter the Arena', '进入 Arena')}
            </Link>
          </div>
          <div className="hero-meta">
            <span>
              <Flame size={14} /> {t(`${state.profile.streak}-day streak`, `连续 ${state.profile.streak} 天`)}
            </span>
            <span>
              <Trophy size={14} /> {t(`Level ${level} · ${xpPct}% to next`, `${level} 级 · 距下一级 ${xpPct}%`)}
            </span>
            <span>
              <Clock size={14} />{' '}
              {t(`${minutesLabel(focusMinutes)} focused today`, `今日专注 ${minutesLabel(focusMinutes)}`)}
            </span>
          </div>
        </div>
        <FocusTimer />
      </section>

      <GettingStarted />

      <section className="stats-grid">
        <Stat
          label={t('Chem readiness', '化学准备度')}
          value={`${readiness['chm'] ?? 0}%`}
          hint={t(`Midterm ${chm.examDate}`, `期中考试 ${chm.examDate}`)}
          icon={<Brain size={17} />}
          tone="emerald"
        />
        <Stat
          label={t('Open assignments', '待完成作业')}
          value={openAssignments.length}
          hint={t(
            `${minutesLabel(openAssignments.reduce((s, a) => s + a.minutes, 0))} estimated work`,
            `预计还需 ${minutesLabel(openAssignments.reduce((s, a) => s + a.minutes, 0))}`,
          )}
          icon={<BookOpen size={17} />}
          tone="gold"
        />
        <Stat
          label={t('Planned this week', '本周计划')}
          value={minutesLabel(state.tasks.reduce((s, t) => s + t.minutes, 0))}
          hint={t(
            `${state.tasks.filter((t) => t.done).length}/${state.tasks.length} blocks complete`,
            `已完成 ${state.tasks.filter((t) => t.done).length}/${state.tasks.length} 个学习块`,
          )}
          icon={<CalendarClock size={17} />}
          tone="blue"
        />
        <Stat
          label={t('Lessons mastered', '已掌握课程')}
          value={lessonsDone}
          hint={t(
            `${won} arena victory${won === 1 ? '' : 'ies'}`,
            `Arena 胜利 ${won} 场`,
          )}
          icon={<GraduationCap size={17} />}
          tone="violet"
        />
      </section>

      <div className="grid g-2-1">
        <Card>
          <SectionHead
            title={t('Today · Wednesday', '今天 · 周三')}
            sub={t(
              'Classes, attendance and the study blocks that protect Friday.',
              '课程、签到，以及为周五保驾护航的学习时段。',
            )}
            action={
              <Link href="/planner" className="link-btn">
                {t('Open planner', '打开计划')} <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="timeline">
            {todaySessions.map((s) => {
              const course = state.courses.find((c) => c.id === s.courseId);
              const status = state.attendance[s.id] ?? 'upcoming';
              return (
                <div key={s.id} className={cn('timeline-row', status === 'present' && 'done')}>
                  <div className="timeline-time">
                    <strong>{s.start}</strong>
                    <span>{s.end}</span>
                  </div>
                  <span className="timeline-bar" style={{ background: course?.color ?? '#6b7772' }} />
                  <div className="timeline-body">
                    <div className="timeline-title">{s.title}</div>
                    <div className="timeline-meta">
                      <span>{course?.code ?? t('Activity', '活动')}</span>
                      <span>
                        <MapPin size={12} /> {s.location}
                      </span>
                    </div>
                  </div>
                  <div className="timeline-actions">
                    {status === 'upcoming' ? (
                      <>
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => markAttendance(s.id, 'present')}
                        >
                          {t('Present', '已出席')}
                        </button>
                        <button
                          type="button"
                          className="mini-btn ghost"
                          onClick={() => markAttendance(s.id, 'absent')}
                        >
                          {t('Absent', '缺席')}
                        </button>
                      </>
                    ) : (
                      <Badge tone={status === 'present' ? 'emerald' : status === 'absent' ? 'rose' : 'slate'}>
                        {status === 'present'
                          ? t('Present', '已出席')
                          : status === 'absent'
                            ? t('Absent', '缺席')
                            : t('Upcoming', '待进行')}
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
            {todayTasks.map((task) => {
              const course = state.courses.find((c) => c.id === task.courseId);
              return (
                <div key={task.id} className={cn('timeline-row study', task.done && 'done')}>
                  <div className="timeline-time">
                    <strong>{task.start}</strong>
                    <span>{task.end}</span>
                  </div>
                  <span className="timeline-bar" style={{ background: course?.color ?? '#3FBF9A', opacity: 0.55 }} />
                  <div className="timeline-body">
                    <div className="timeline-title">{task.title}</div>
                    <div className="timeline-meta">
                      <span>
                        {t('Study block', '学习时段')} · {minutesLabel(task.minutes)}
                      </span>
                      <span>{course?.code ?? t('General', '通用')}</span>
                    </div>
                  </div>
                  <div className="timeline-actions">
                    <button
                      type="button"
                      className="icon-btn subtle"
                      aria-label={
                        task.done ? t('Reopen block', '重新打开') : t('Complete block', '标记完成')
                      }
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {nextSession ? (
            <div className="inline-note">
              <Clock size={14} />{' '}
              {t(
                `Next up: ${nextSession.title} at ${nextSession.start} · ${nextSession.location}`,
                `接下来：${nextSession.title} ${nextSession.start} · ${nextSession.location}`,
              )}
            </div>
          ) : null}
        </Card>

        <div className="stack">
          <Card className="exam-card">
            <SectionHead
              title={t('Exam intelligence', '考试智能分析')}
              sub={t('Derived from your indexed CHM 201 materials.', '基于你已索引的 CHM 201 资料生成。')}
              action={<Badge tone="rose">{t('2 days', '2 天')}</Badge>}
            />
            <div className="exam-line">
              <div>
                <div className="exam-code">{chm.code}</div>
                <div className="exam-name">{t(`${chm.title} midterm`, `${chm.title} 期中考试`)}</div>
                <div className="exam-meta">
                  {chm.examDate} · {chm.examLabel}
                </div>
              </div>
              <div className="readiness">
                <span className="readiness-value">{readiness['chm'] ?? 0}%</span>
                <span className="readiness-label">{t('readiness', '准备度')}</span>
              </div>
            </div>
            <div className="concept-list">
              {chm.concepts
                .slice()
                .sort((a, b) => a.mastery - b.mastery)
                .slice(0, 4)
                .map((c) => (
                  <div key={c.id} className="concept-row">
                    <div className="concept-head">
                      <span>{c.name}</span>
                      <span className={cn('concept-pct', c.mastery < 45 && 'weak')}>{c.mastery}%</span>
                    </div>
                    <Progress value={c.mastery} tone={c.mastery < 45 ? 'rose' : c.mastery < 65 ? 'gold' : 'emerald'} height={6} />
                  </div>
                ))}
            </div>
            <Link href="/arena/chm" className="btn primary full">
              <Swords size={16} />{' '}
              {t('Battle the Warden of the Chiral Gate', '挑战 Warden of the Chiral Gate')}
            </Link>
          </Card>

          <Card>
            <SectionHead
              title={t('Deadlines', '截止日期')}
              sub={t('Sorted by urgency, not by inbox order.', '按紧急程度排序，而非收件顺序。')}
            />
            <div className="task-list">
              {state.assignments.map((a) => {
                const course = state.courses.find((c) => c.id === a.courseId);
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={cn('task-row', a.status === 'done' && 'done')}
                    onClick={() => toggleAssignment(a.id)}
                  >
                    <span className={cn('check', a.status === 'done' && 'on')}>
                      {a.status === 'done' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                    </span>
                    <span className="task-text">
                      <span className="task-title">{a.short}</span>
                      <span className="task-meta">
                        {course?.code} · {a.dueLabel} · {minutesLabel(a.minutes)}
                      </span>
                    </span>
                    <span
                      className="task-dot"
                      style={{ background: course?.color ?? '#3FBF9A' }}
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid g-3">
        <Card>
          <SectionHead
            title={t('Daily quests', '每日任务')}
            sub={t('Small, verifiable wins. Resets at midnight.', '小而确定的胜利，午夜重置。')}
          />
          <div className="quest-list">
            {quests.map((q) => (
              <div key={q.label} className="quest">
                <div className="quest-row">
                  <span className="quest-label">
                    {q.value >= q.max ? <CheckCircle2 size={16} /> : <Target size={16} />} {q.label}
                  </span>
                  <span className="quest-value">
                    {q.value}/{q.max} {q.unit}
                  </span>
                </div>
                <Progress
                  value={(q.value / q.max) * 100}
                  tone={q.value >= q.max ? 'gold' : 'emerald'}
                  height={6}
                />
              </div>
            ))}
          </div>
          <div className="quest-foot">
            {t(
              'Completing quests feeds your streak and unlocks skill upgrades in the Arena.',
              '完成任务可延续连续记录，并在 Arena 解锁技能升级。',
            )}
          </div>
        </Card>

        <Card>
          <SectionHead
            title={t('Continue learning', '继续学习')}
            sub={t('Pick up exactly where the path stops.', '从上次停下的地方接着学。')}
            action={
              <Link href="/courses" className="link-btn">
                {t('All courses', '全部课程')} <ArrowRight size={14} />
              </Link>
            }
          />
          {nextLesson ? (
            <div className="continue-card">
              <div
                className="continue-glow"
                style={{ background: nextLesson.course.color }}
                aria-hidden
              />
              <div className="continue-code">{nextLesson.course.code}</div>
              <div className="continue-title">{nextLesson.lesson.title}</div>
              <div className="continue-meta">
                {nextLesson.lesson.stageLabel} · {nextLesson.lesson.minutes} {t('min', '分钟')} ·{' '}
                {nextLesson.course.instructor.name}
              </div>
              <div className="stage-pills">
                {STAGE_PILLS.map(([en, zh]) => (
                  <span key={en} className="stage-pill">
                    {t(en, zh)}
                  </span>
                ))}
              </div>
              <Link
                href={`/courses/${nextLesson.course.id}/lesson/${nextLesson.lesson.id}`}
                className="btn primary full"
              >
                {t('Resume lesson', '继续课程')} <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <EmptyState
              title={t('Every lesson is complete', '所有课程都已完成')}
              body={t('Start a new course to build another path.', '开始一门新课程，开辟新的学习路径。')}
            />
          )}
        </Card>

        <Card>
          <SectionHead
            title={t('Recent activity', '最近动态')}
            sub={t('What actually moved this week.', '这周真正推进了什么。')}
          />
          {state.battles.length > 0 ? (
            <div className="activity-list">
              {state.battles.slice(0, 3).map((b) => {
                const boss = state.bosses.find((x) => x.id === b.bossId);
                return (
                  <div key={b.id} className="activity">
                    <span className={cn('activity-icon', b.result)}>
                      <Swords size={15} />
                    </span>
                    <div>
                      <div className="activity-title">
                        {b.result === 'victory' ? t('Defeated', '击败了') : t('Lost to', '惜败于')}{' '}
                        {boss?.designation}
                      </div>
                      <div className="activity-meta">
                        {t(
                          `${b.correct}/${b.total} correct · ${b.xp} XP · ${b.at}`,
                          `答对 ${b.correct}/${b.total} · ${b.xp} XP · ${b.at}`,
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="activity-list">
              <div className="activity">
                <span className="activity-icon">
                  <CheckCircle2 size={15} />
                </span>
                <div>
                  <div className="activity-title">Essay outline completed</div>
                  <div className="activity-meta">ENG 115 · yesterday · +25 XP</div>
                </div>
              </div>
              <div className="activity">
                <span className="activity-icon">
                  <Clock size={15} />
                </span>
                <div>
                  <div className="activity-title">50-minute Chem focus session</div>
                  <div className="activity-meta">CHM 201 · mechanisms drill · +10 XP</div>
                </div>
              </div>
              <div className="activity">
                <span className="activity-icon">
                  <Brain size={15} />
                </span>
                <div>
                  <div className="activity-title">Missed ENG 115 recovered</div>
                  <div className="activity-meta">Class library catch-up · 25 min</div>
                </div>
              </div>
            </div>
          )}
          <Link href="/ai" className="ai-strip">
            <Sparkles size={18} />
            <span>
              <strong>{t('Loop AI is course-aware.', 'Loop AI 了解你的课程。')}</strong>{' '}
              {t(
                'Ask it why stereochemistry is your weakest area.',
                '问问它为什么立体化学是你最薄弱的环节。',
              )}
            </span>
            <ArrowRight size={15} />
          </Link>
        </Card>
      </div>
    </div>
  );
}
