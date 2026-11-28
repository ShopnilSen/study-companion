'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { cn, Progress } from './ui';

export function GettingStarted() {
  const { state, setGuideDismissed } = useApp();
  const { t } = useLang();

  if (state.guideDismissed) return null;

  const lessons = state.courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c, lesson: l }))),
  );
  const nextLesson = lessons.find((x) => !x.lesson.completed);
  const lessonsDone = lessons.filter((x) => x.lesson.completed).length;
  const wins = state.battles.filter((b) => b.result === 'victory').length;
  const asked = state.chat.some((m) => m.role === 'student');

  const steps = [
    {
      title: t("Sort out Thursday's clash", '解决周四的时间冲突'),
      hint: t(
        'Two events overlap at 16:30 — pick the option that fits your week.',
        '两个活动在 16:30 重叠，选择一个适合你这周的方案。',
      ),
      href: '/planner',
      done: state.conflictResolved,
    },
    {
      title: t('Ask Loop AI one question', '向 Loop AI 提一个问题'),
      hint: t(
        'Use the floating assistant or the full chat. Answers cite your sources.',
        '使用浮动助手或完整聊天，回答会标注来源。',
      ),
      href: '/ai',
      done: asked,
    },
    {
      title: t('Complete a six-stage lesson', '完成一节六阶段课程'),
      hint: t(
        'Learn, explore, practise, get help, prove it, unlock.',
        '学习、探索、练习、求助、验证、解锁。',
      ),
      href: nextLesson
        ? `/courses/${nextLesson.course.id}/lesson/${nextLesson.lesson.id}`
        : '/courses',
      done: lessonsDone > 0,
    },
    {
      title: t('Win a professor boss battle', '赢一场教授 Boss 战'),
      hint: t(
        'Wrong answers explain themselves. Losing never deletes progress.',
        '答错会给出解释，失败也不会清除进度。',
      ),
      href: '/arena/chm',
      done: wins > 0,
    },
  ];

  const done = steps.filter((s) => s.done).length;
  const allDone = done === steps.length;

  return (
    <section className="guide-card" aria-label="Getting started">
      <div className="guide-head">
        <div className="guide-head-copy">
          <div className="guide-kicker">
            <Sparkles size={13} /> {t('Your first 10 minutes', '你的前 10 分钟')}
          </div>
          <h2 className="guide-title">
            {allDone
              ? t("You've completed the full loop", '你已完整体验一遍')
              : t(`${done} of ${steps.length} steps done`, `已完成 ${done} / ${steps.length} 步`)}
          </h2>
          <p className="guide-sub">
            {allDone
              ? t(
                  'You have seen every core surface. Explore Courses, Planner or Profile next — nothing is locked.',
                  '核心功能都已体验。接下来可以逛逛课程、计划或我的页面，没有任何锁定。',
                )
              : t(
                  'Four quick actions that show how WS AI works. Nothing here can break your demo.',
                  '四个快速操作，带你了解 WS AI 如何运作；不会破坏演示数据。',
                )}
          </p>
        </div>
        <div className="guide-head-side">
          <div className="guide-progress">
            <Progress value={(done / steps.length) * 100} height={6} label={t('Getting started progress', '上手进度')} />
            <span>
              {done}/{steps.length}
            </span>
          </div>
          <button
            type="button"
            className="link-btn"
            onClick={() => setGuideDismissed(true)}
            aria-label={t('Hide the getting started guide', '隐藏上手引导')}
          >
            <X size={12} /> {t('Hide', '隐藏')}
          </button>
        </div>
      </div>

      <div className="guide-steps">
        {steps.map((s, i) => (
          <Link key={s.title} href={s.href} className={cn('guide-step', s.done && 'done')}>
            <span className="guide-num" aria-hidden>
              {s.done ? <CheckCircle2 size={16} /> : i + 1}
            </span>
            <span className="guide-step-body">
              <strong>{s.title}</strong>
              <em>{s.hint}</em>
            </span>
            <span className="guide-step-state">{s.done ? t('Done', '已完成') : t('Start', '开始')}</span>
            <ArrowRight size={14} className="guide-step-arrow" />
          </Link>
        ))}
      </div>
    </section>
  );
}
