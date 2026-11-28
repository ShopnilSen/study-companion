'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  Compass,
  Lightbulb,
  Sparkles,
  Swords,
  Trophy,
  Wand2,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { Badge, Card, EmptyState, Progress, cn } from '@/components/ui';

const STAGES = [
  { id: 'learn', label: 'Learn' },
  { id: 'explore', label: 'Explore' },
  { id: 'practice', label: 'Practice' },
  { id: 'help', label: 'Get help' },
  { id: 'prove', label: 'Prove it' },
  { id: 'unlock', label: 'Unlock' },
];

export default function LessonPage() {
  const params = useParams<{ courseId: string; lessonId: string }>();
  const { state, completeLesson, awardXp } = useApp();
  const course = state.courses.find((c) => c.id === params.courseId);
  const lesson = course?.modules.flatMap((m) => m.lessons).find((l) => l.id === params.lessonId);
  const boss = state.bosses.find((b) => b.courseId === params.courseId);
  const [stage, setStage] = useState(0);
  const [checks, setChecks] = useState<boolean[]>([false, false]);
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [confidence, setConfidence] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  if (!course || !lesson) {
    return (
      <div className="stack">
        <Link href="/courses" className="back-link">
          <ArrowLeft size={15} /> Courses
        </Link>
        <EmptyState title="Lesson not found" body="This lesson is not part of the current learning path." />
      </div>
    );
  }

  const concept = course.concepts.find((c) => c.id === lesson.conceptId);
  const question = boss?.questions[lesson.checkpoint];
  const source = course.sources.find((s) => s.kind === 'upload') ?? course.sources[0];
  const nextLesson = course.modules
    .flatMap((m) => m.lessons)
    .find((l) => !l.completed && l.id !== lesson.id);
  const canComplete = question ? submitted && choice === question.answer : confidence === 'confident';

  const finish = () => {
    completeLesson(course.id, lesson.id);
    setFinished(true);
    setStage(5);
  };

  const go = (dir: 1 | -1) => setStage((s) => Math.max(0, Math.min(STAGES.length - 1, s + dir)));

  return (
    <div className="stack">
      <div className="battle-breadcrumb">
        <Link href={`/courses/${course.id}`} className="back-link">
          <ArrowLeft size={15} /> {course.code}
        </Link>
        <span>{lesson.title}</span>
        {lesson.completed ? <Badge tone="emerald">Completed</Badge> : <Badge tone="slate">In progress</Badge>}
      </div>

      <div className="lesson-shell">
        <Card className="lesson-main">
          <div className="lesson-top">
            <div>
              <div className="lesson-code" style={{ color: course.color }}>
                {course.code} · {lesson.stageLabel}
              </div>
              <h1 className="lesson-h1">{lesson.title}</h1>
              <div className="lesson-submeta">
                {lesson.minutes} min · checkpoint: {concept?.name ?? 'core concept'} ·{' '}
                {course.instructor.name}
              </div>
            </div>
            <div className="lesson-progress">
              <span>
                Stage {stage + 1} of {STAGES.length}
              </span>
              <Progress value={((stage + 1) / STAGES.length) * 100} height={6} />
            </div>
          </div>

          <div className="lesson-steps">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={cn('lesson-step', i === stage && 'active', i < stage && 'done')}
                onClick={() => setStage(i)}
              >
                <span className="step-dot">{i < stage ? <CheckCircle2 size={14} /> : i + 1}</span>
                {s.label}
              </button>
            ))}
          </div>

          <div className="lesson-content">
            {stage === 0 ? (
              <div className="stage-panel">
                <h2 className="stage-h2">The short version</h2>
                <p className="stage-p">
                  {concept?.name ?? lesson.title} is the part of {course.code} this lesson makes operational.
                  Read the three anchors, then check yourself in the Prove It stage.
                </p>
                <ul className="learn-list">
                  <li>
                    <span className="stage-num">1</span>
                    <div>
                      <strong>Definition first.</strong> Say {concept?.name?.toLowerCase() ?? 'the concept'} in
                      one sentence without notes. If you need a slide, it is not learned yet.
                    </div>
                  </li>
                  <li>
                    <span className="stage-num">2</span>
                    <div>
                      <strong>One worked example.</strong> Follow the reasoning on{' '}
                      {source ? source.name : 'your course source'} page {12 + (lesson.checkpoint % 5) * 3}, then
                      close it and reproduce the steps.
                    </div>
                  </li>
                  <li>
                    <span className="stage-num">3</span>
                    <div>
                      <strong>One failure case.</strong> Know the near-miss that looks right but is not — that
                      is what the checkpoint tests.
                    </div>
                  </li>
                </ul>
                <div className="callout">
                  <BookOpen size={15} />
                  <span>
                    Grounded in {source?.name ?? `${course.code} course material`}
                    {source?.pages ? ` · ${source.pages} pages indexed` : ''}. Current mastery:{' '}
                    {concept?.mastery ?? course.mastery}%.
                  </span>
                </div>
                <div className="stage-actions">
                  <button type="button" className="btn primary" onClick={() => go(1)}>
                    Explore the source <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {stage === 1 ? (
              <div className="stage-panel">
                <h2 className="stage-h2">Read the original</h2>
                <p className="stage-p">
                  WS AI does not replace your material — it points into it. This excerpt is from the indexed
                  source, with a page reference you can verify.
                </p>
                <div className="source-excerpt">
                  <div className="excerpt-head">
                    <FileIcon /> {source?.name ?? 'Course source'}
                    <Badge tone="slate">p.{12 + (lesson.checkpoint % 5) * 3}</Badge>
                  </div>
                  <blockquote>
                    “{concept?.name ?? lesson.title} is defined by the arrangement and interactions of the
                    underlying components. In practice you identify it by testing one example against the
                    defining rule, then checking the counterexample that almost satisfies the rule.”
                  </blockquote>
                  <div className="excerpt-foot">
                    <Compass size={13} /> Original page reference preserved for citation.
                  </div>
                </div>
                <div className="callout">
                  <Sparkles size={15} />
                  <span>
                    Demonstration excerpt. In live mode the extractor preserves page and slide metadata from
                    the actual upload.
                  </span>
                </div>
                <div className="stage-actions">
                  <button type="button" className="btn ghost" onClick={() => go(-1)}>
                    Back
                  </button>
                  <button type="button" className="btn primary" onClick={() => go(1)}>
                    Practice <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {stage === 2 ? (
              <div className="stage-panel">
                <h2 className="stage-h2">Apply it</h2>
                <p className="stage-p">
                  Two short exercises. Tick each one only when you can do it without the source open.
                </p>
                {[
                  `Explain ${concept?.name?.toLowerCase() ?? 'the concept'} to a classmate in under 60 seconds.`,
                  `Work one example from ${source?.name ?? 'the course source'} and label every step.`,
                ].map((ex, i) => (
                  <button
                    key={ex}
                    type="button"
                    className={cn('exercise', checks[i] && 'done')}
                    onClick={() => setChecks((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
                  >
                    {checks[i] ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                    <span>{ex}</span>
                  </button>
                ))}
                <div className="stage-actions">
                  <button type="button" className="btn ghost" onClick={() => go(-1)}>
                    Back
                  </button>
                  <button type="button" className="btn primary" onClick={() => go(1)}>
                    Get help if stuck <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {stage === 3 ? (
              <div className="stage-panel">
                <h2 className="stage-h2">Hints, not answers</h2>
                <div className="hint-list">
                  {[
                    `Start from the defining rule of ${concept?.name?.toLowerCase() ?? 'the concept'}, not from the example.`,
                    'Check the lowest-priority group or the limiting condition first — most errors start there.',
                    'If two options both look right, one violates a definition. Name the violation out loud.',
                  ].map((h) => (
                    <div key={h} className="hint">
                      <Lightbulb size={15} />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
                <Link href="/ai" className="btn ghost full">
                  <Sparkles size={15} /> Ask Loop AI to explain this differently
                </Link>
                <div className="stage-actions">
                  <button type="button" className="btn ghost" onClick={() => go(-1)}>
                    Back
                  </button>
                  <button type="button" className="btn primary" onClick={() => go(1)}>
                    Prove it <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {stage === 4 ? (
              <div className="stage-panel">
                <h2 className="stage-h2">Checkpoint</h2>
                {question ? (
                  <>
                    <p className="stage-p">
                      One question, grounded in your course material. A wrong answer is feedback, not a penalty.
                    </p>
                    <div className="question-card bare">
                      <div className="question-head">
                        <Badge tone="emerald">{question.concept}</Badge>
                        <span className="question-source">
                          <BookOpen size={12} /> {question.sourceRef}
                        </span>
                      </div>
                      <h3 className="question-prompt small">{question.prompt}</h3>
                      <div className="options">
                        {question.options.map((opt, i) => (
                          <button
                            key={opt}
                            type="button"
                            className={cn(
                              'option',
                              choice === i && 'picked',
                              submitted && i === question.answer && 'correct',
                              submitted && choice === i && i !== question.answer && 'wrong',
                            )}
                            onClick={() => {
                              if (!submitted) setChoice(i);
                            }}
                          >
                            <span className="option-key">{'ABCD'[i]}</span>
                            <span>{opt}</span>
                          </button>
                        ))}
                      </div>
                      {!submitted ? (
                        <button
                          type="button"
                          className="btn primary"
                          disabled={choice === null}
                          onClick={() => setSubmitted(true)}
                        >
                          Check answer
                        </button>
                      ) : (
                        <div className={cn('checkpoint-feedback', choice === question.answer ? 'good' : 'bad')}>
                          <strong>
                            {choice === question.answer ? 'Correct — checkpoint passed.' : 'Not yet.'}
                          </strong>
                          <p>{question.explanation}</p>
                          {choice !== question.answer ? (
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => {
                                setSubmitted(false);
                                setChoice(null);
                              }}
                            >
                              Try again
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="stage-p">
                      This course has no indexed source yet, so there is no grounded checkpoint. Self-assess
                      honestly:
                    </p>
                    <div className="confidence">
                      {[
                        ['not-yet', 'Not yet — I need the source open'],
                        ['almost', 'Getting there — I can explain it with hints'],
                        ['confident', 'Confident — I can teach it'],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          className={cn('option', confidence === id && 'picked')}
                          onClick={() => setConfidence(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <div className="stage-actions">
                  <button type="button" className="btn ghost" onClick={() => go(-1)}>
                    Back
                  </button>
                  <button type="button" className="btn primary" disabled={!canComplete} onClick={() => go(1)}>
                    Unlock the result <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : null}

            {stage === 5 ? (
              <div className="stage-panel unlock-panel">
                <div className="unlock-burst" aria-hidden />
                <div className="unlock-icon">
                  {lesson.completed || finished ? <Trophy size={28} /> : <Wand2 size={28} />}
                </div>
                <h2 className="stage-h2">{lesson.completed || finished ? 'Lesson complete' : 'Ready to complete'}</h2>
                <p className="stage-p">
                  {lesson.completed || finished
                    ? `You demonstrated ${concept?.name ?? 'the checkpoint'} and moved the ${course.code} path forward.`
                    : 'You cleared the checkpoint. Completing the lesson awards XP and advances the path.'}
                </p>
                <div className="unlock-grid">
                  <div>
                    <span>XP reward</span>
                    <strong className="gold-text">+25 XP</strong>
                  </div>
                  <div>
                    <span>Course mastery</span>
                    <strong>+2%</strong>
                  </div>
                  <div>
                    <span>Skill progress</span>
                    <strong>+1 tier</strong>
                  </div>
                </div>
                {!lesson.completed && !finished ? (
                  <button type="button" className="btn primary" onClick={finish}>
                    <CheckCircle2 size={16} /> Complete lesson
                  </button>
                ) : (
                  <div className="unlock-actions">
                    {nextLesson ? (
                      <Link href={`/courses/${course.id}/lesson/${nextLesson.id}`} className="btn primary">
                        Next lesson: {nextLesson.title} <ArrowRight size={15} />
                      </Link>
                    ) : (
                      <Link href={`/courses/${course.id}`} className="btn primary">
                        Back to course
                      </Link>
                    )}
                    <Link href={`/arena/${course.id}`} className="btn ghost">
                      <Swords size={15} /> Test it in the Arena
                    </Link>
                  </div>
                )}
                <p className="muted small">
                  Progress is stored locally in this browser. Completing a lesson never requires a live AI call.
                </p>
              </div>
            ) : null}
          </div>
        </Card>

        <aside className="lesson-side">
          <Card>
            <h3 className="side-title">Path position</h3>
            <div className="path-mini">
              {course.modules.map((m) => (
                <div key={m.id} className="path-mini-module">
                  <div className="path-mini-title">{m.title}</div>
                  {m.lessons.map((l) => (
                    <Link
                      key={l.id}
                      href={`/courses/${course.id}/lesson/${l.id}`}
                      className={cn('path-mini-lesson', l.id === lesson.id && 'current', l.completed && 'done')}
                    >
                      {l.completed ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                      <span>{l.title}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h3 className="side-title">Grounding</h3>
            <div className="grounding">
              <BookOpen size={15} />
              <div>
                <div className="grounding-title">{source?.name ?? 'No indexed source'}</div>
                <div className="grounding-meta">
                  {source?.pages ? `${source.pages} pages` : 'Add a source for citations'} ·{' '}
                  {course.instructor.name}
                </div>
              </div>
            </div>
            <p className="muted small">
              If reliable material is missing, WS AI says so instead of filling the gap with invented
              content.
            </p>
            <div className="ai-strip small">
              <Brain size={16} />
              <span>Stuck? Loop AI can teach this step by step.</span>
              <Link href="/ai" className="link-btn">
                Ask
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function FileIcon() {
  return <BookOpen size={14} />;
}
