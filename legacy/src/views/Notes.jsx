import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store.jsx';
import { Icon, Bar, Chip, CourseDot, SectionHead } from '../ui.jsx';
import { COURSES, NOTES } from '../data.js';

function RawNote({ text }) {
  const parts = text.split(/(!!.*?!!|\?\?.*?\?\?)/g).filter((p) => p !== '');
  return (
    <div className="raw-note">
      {parts.map((part, i) => {
        if (part.startsWith('!!') && part.endsWith('!!')) {
          return <mark key={i}>{part.slice(2, -2)}</mark>;
        }
        if (part.startsWith('??') && part.endsWith('??')) {
          return (
            <span className="unsure" key={i}>
              {part.slice(2, -2)}
              <sup>?</sup>
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </div>
  );
}

function NoteRail({ selected, onSelect }) {
  const { state } = useApp();
  const raw = NOTES.filter((n) => !state.notes[n.id].organized).length;

  return (
    <aside className="note-rail">
      <div className="rail-head">
        <span>Your notes</span>
        <Chip tone="neutral">{NOTES.length}</Chip>
      </div>
      {NOTES.map((n) => {
        const kit = state.notes[n.id];
        const reviewed = kit.reviewed.length;
        return (
          <button
            key={n.id}
            type="button"
            className={`note-item ${selected === n.id ? 'selected' : ''}`}
            onClick={() => onSelect(n.id)}
          >
            <div className="note-item-top">
              <span className="note-course">
                <CourseDot courseId={n.courseId} size={7} /> {COURSES[n.courseId].code}
              </span>
              {kit.organized ? (
                <Chip tone="success" icon="check">Kit</Chip>
              ) : (
                <Chip tone="neutral">Raw</Chip>
              )}
            </div>
            <strong>{n.title}</strong>
            <small>{kit.organized ? `${reviewed}/${n.kit.cards.length} cards reviewed` : n.meta}</small>
          </button>
        );
      })}
      <div className="rail-tip">
        <Icon name="spark" size={14} />
        <p>
          <strong>{raw} raw note{raw === 1 ? '' : 's'} left.</strong> Organized notes feed review cards, practice, and
          your exam readiness.
        </p>
      </div>
    </aside>
  );
}

function Processing({ step, words }) {
  const steps = ['Reading the raw note', 'Merging duplicates + gaps', 'Writing review cards', 'Generating practice'];
  return (
    <div className="kit-processing">
      <div className="proc-head">
        <span className="orb orb-sm"><Icon name="spark" size={13} /></span>
        <div>
          <strong>Organizing your notes</strong>
          <small>{words} words · 6 highlights · 2 unresolved questions</small>
        </div>
      </div>
      <div className="proc-steps">
        {steps.map((s, i) => (
          <div className={`proc-step ${i < step ? 'done' : i === step ? 'active' : ''}`} key={s}>
            <span className="proc-dot">{i < step ? <Icon name="check" size={10} strokeWidth={3} /> : i === step ? <span className="spinner dark" /> : i + 1}</span>
            <span>{s}</span>
          </div>
        ))}
      </div>
      <div className="proc-skeleton">
        <div className="sk-line" style={{ width: '92%' }} />
        <div className="sk-line" style={{ width: '74%' }} />
        <div className="sk-line" style={{ width: '83%' }} />
        <div className="sk-line" style={{ width: '61%' }} />
      </div>
    </div>
  );
}

function KitEmpty({ note, onBuild }) {
  return (
    <div className="kit-empty">
      <div className="kit-preview">
        <span><Icon name="list" size={14} /> Key points</span>
        <strong>{note.kit.keyPoints.length}</strong>
      </div>
      <div className="kit-preview">
        <span><Icon name="layers" size={14} /> Review cards</span>
        <strong>{note.kit.cards.length}</strong>
      </div>
      <div className="kit-preview">
        <span><Icon name="target" size={14} /> Practice questions</span>
        <strong>{note.kit.questions.length}</strong>
      </div>
      <p>
        Raw notes are for writing. A study kit is for remembering. I’ll pull the key ideas, build cards, and write
        questions that match your exam format.
      </p>
      <button type="button" className="btn btn-ai" onClick={onBuild}>
        <Icon name="wand" size={15} /> Organize with AI
      </button>
      <small className="kit-fine">Takes about 2 seconds · you can edit everything later</small>
    </div>
  );
}

function KeyPoints({ note }) {
  return (
    <div className="points">
      {note.kit.keyPoints.map((p, i) => (
        <div className="point" key={i}>
          <span className="point-n">{i + 1}</span>
          <p>{p}</p>
        </div>
      ))}
      <div className="points-foot">
        <Icon name="info" size={13} />
        <span>Built from 6 highlights and 2 flagged gaps. The open question about R/S vs. (+)-rotation is noted for office hours.</span>
      </div>
    </div>
  );
}

function ReviewCards({ note }) {
  const { state, dispatch, readiness } = useApp();
  const reviewed = state.notes[note.id].reviewed;
  const total = note.kit.cards.length;
  const [index, setIndex] = useState(() => {
    const firstOpen = note.kit.cards.findIndex((_, i) => !reviewed.includes(i));
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [note.id]);

  const card = note.kit.cards[index % total];
  const complete = reviewed.length >= total;

  const advance = (known) => {
    if (known) dispatch({ type: 'note/review', id: note.id, index: index % total });
    setFlipped(false);
    setIndex((i) => (i + 1) % total);
  };

  return (
    <div className="cards-panel">
      <div className="cards-top">
        <span>{reviewed.length} of {total} reviewed</span>
        <div className="cards-dots">
          {note.kit.cards.map((_, i) => (
            <span key={i} className={`cd ${reviewed.includes(i) ? 'on' : ''} ${i === index % total ? 'current' : ''}`} />
          ))}
        </div>
      </div>
      <button
        type="button"
        className={`flashcard ${flipped ? 'flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        aria-label="Flip card"
      >
        <div className="fc-inner">
          <div className="fc-face fc-front">
            <span className="fc-tag">Question {index + 1}</span>
            <p>{card.q}</p>
            <span className="fc-hint">Click to reveal <Icon name="rotate" size={11} /></span>
          </div>
          <div className="fc-face fc-back">
            <span className="fc-tag">Answer</span>
            <p>{card.a}</p>
            <span className="fc-hint">Click to flip back</span>
          </div>
        </div>
      </button>
      <div className="cards-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => advance(false)}>
          <Icon name="rotate" size={13} /> Review again
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => advance(true)}>
          <Icon name="check" size={13} /> Got it
        </button>
      </div>
      <div className="cards-foot">
        <Bar value={(reviewed.length / total) * 100} color={COURSES[note.courseId].color} height={5} />
        <span>
          {complete ? (
            <>Deck complete · Chem readiness now {readiness}%</>
          ) : (
            <>Reviewed cards raise Chem readiness (+2% each)</>
          )}
        </span>
      </div>
    </div>
  );
}

function Practice({ note }) {
  const { state, dispatch } = useApp();
  const answers = state.notes[note.id].answers;
  const total = note.kit.questions.length;
  const correct = Object.entries(answers).filter(([qi, choice]) => note.kit.questions[qi].answer === choice).length;
  const answered = Object.keys(answers).length;

  return (
    <div className="practice">
      <div className="practice-top">
        <span>{answered}/{total} answered</span>
        <strong>{correct}/{total} correct</strong>
      </div>
      {note.kit.questions.map((q, qi) => {
        const choice = answers[qi];
        const hasAnswer = choice !== undefined;
        return (
          <div className="pq" key={qi}>
            <div className="pq-q">
              <span className="pq-n">Q{qi + 1}</span>
              <p>{q.q}</p>
            </div>
            <div className="pq-options">
              {q.options.map((opt, oi) => {
                let cls = '';
                if (hasAnswer) {
                  if (oi === q.answer) cls = 'correct';
                  else if (oi === choice) cls = 'wrong';
                  else cls = 'muted';
                }
                return (
                  <button
                    type="button"
                    className={`pq-opt ${cls}`}
                    key={oi}
                    disabled={hasAnswer}
                    onClick={() => dispatch({ type: 'note/answer', id: note.id, qIndex: qi, choice: oi })}
                  >
                    <span className="pq-letter">{String.fromCharCode(65 + oi)}</span>
                    {opt}
                    {hasAnswer && oi === q.answer ? <Icon name="check" size={13} /> : null}
                    {hasAnswer && oi === choice && oi !== q.answer ? <Icon name="x" size={13} /> : null}
                  </button>
                );
              })}
            </div>
            {hasAnswer ? (
              <div className={`pq-explain ${choice === q.answer ? 'ok' : 'bad'}`}>
                <Icon name={choice === q.answer ? 'check' : 'info'} size={13} />
                <p>{q.explain}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function Notes() {
  const { state, dispatch, readiness } = useApp();
  const [selected, setSelected] = useState('chem');
  const [tab, setTab] = useState('points');
  const [processing, setProcessing] = useState(false);
  const [procStep, setProcStep] = useState(0);
  const timers = useRef([]);

  const note = NOTES.find((n) => n.id === selected);
  const kitState = state.notes[selected];
  const organized = kitState.organized;

  useEffect(() => {
    setProcessing(false);
    setProcStep(0);
    setTab('points');
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, [selected]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const organize = () => {
    if (processing) return;
    setProcessing(true);
    setProcStep(0);
    setTab('points');
    [1, 2, 3].forEach((s, i) => {
      timers.current.push(setTimeout(() => setProcStep(s), 420 * (i + 1)));
    });
    timers.current.push(
      setTimeout(() => {
        dispatch({ type: 'note/organize', id: selected });
        setProcessing(false);
      }, 1900)
    );
  };

  const words = note.raw.trim().split(/\s+/).length;

  return (
    <div className="page notes-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Notes → study kit</p>
          <h1>Make your notes studyable.</h1>
          <p className="page-sub">
            One messy page in. Key points, review cards, and practice questions out — matched to the exam.
          </p>
        </div>
        <div className="head-actions">
          <Chip tone="accent" icon="spark">
            {Object.values(state.notes).filter((n) => n.organized).length} of {NOTES.length} organized
          </Chip>
          <span className="head-note">Chem readiness {readiness}%</span>
        </div>
      </div>

      <div className="notes-workspace">
        <NoteRail selected={selected} onSelect={setSelected} />
        <div className="note-main">
          <section className="card raw-card">
            <SectionHead
              title="Original note"
              hint={`${COURSES[note.courseId].code} · ${words} words · handwritten scan`}
              action={<Chip tone={organized ? 'success' : 'neutral'}>{organized ? 'Processed' : 'Unstructured'}</Chip>}
            />
            <RawNote text={note.raw} />
            <div className="raw-foot">
              <span><mark className="mark-demo" /> highlighted by you</span>
              <span><span className="unsure-demo">unresolved</span> flagged gap</span>
              <span className="raw-source">Notebook · Ch. 6</span>
            </div>
          </section>

          <section className="card kit-card">
            <div className="kit-head">
              <div className="kit-title">
                <span className="orb orb-sm"><Icon name="spark" size={13} /></span>
                <div>
                  <h2>AI study kit</h2>
                  <p>{organized ? `Generated from your ${words}-word note` : 'Not built yet'}</p>
                </div>
              </div>
              {organized ? (
                <div className="kit-head-right">
                  <Chip tone="success" icon="check">Ready</Chip>
                  <button type="button" className="icon-btn" onClick={organize} title="Regenerate" aria-label="Regenerate study kit">
                    <Icon name="rotate" size={15} />
                  </button>
                </div>
              ) : null}
            </div>

            {processing ? (
              <Processing step={procStep} words={words} />
            ) : !organized ? (
              <KitEmpty note={note} onBuild={organize} />
            ) : (
              <>
                <div className="kit-tabs">
                  <button type="button" className={`kit-tab ${tab === 'points' ? 'on' : ''}`} onClick={() => setTab('points')}>
                    <Icon name="list" size={14} /> Key points <span>{note.kit.keyPoints.length}</span>
                  </button>
                  <button type="button" className={`kit-tab ${tab === 'cards' ? 'on' : ''}`} onClick={() => setTab('cards')}>
                    <Icon name="layers" size={14} /> Review cards <span>{kitState.reviewed.length}/{note.kit.cards.length}</span>
                  </button>
                  <button type="button" className={`kit-tab ${tab === 'practice' ? 'on' : ''}`} onClick={() => setTab('practice')}>
                    <Icon name="target" size={14} /> Practice <span>{note.kit.questions.length}</span>
                  </button>
                </div>
                <div className="kit-body">
                  {tab === 'points' ? <KeyPoints note={note} /> : null}
                  {tab === 'cards' ? <ReviewCards note={note} /> : null}
                  {tab === 'practice' ? <Practice note={note} /> : null}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
