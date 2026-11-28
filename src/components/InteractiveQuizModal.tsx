import { useEffect, useState } from 'react';
import type { CourseItem, QuizAttempt } from '../data/fableData';

interface InteractiveQuizModalProps {
  course: CourseItem;
  onClose: () => void;
  onAttemptCompleted: (attempt: QuizAttempt) => void;
}

export function InteractiveQuizModal({
  course,
  onClose,
  onAttemptCompleted,
}: InteractiveQuizModalProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [studentEmail, setStudentEmail] = useState('student@fable-rooms.io');

  const questions = course.quiz;
  const current = questions[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSelect = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      const total = Math.max(1, questions.length);
      const pct = Math.round((score / total) * 100);
      const now = new Date();
      const attempt: QuizAttempt = {
        id: `QZ-${Math.floor(100 + Math.random() * 900)}`,
        courseId: course.id,
        courseTitle: course.title,
        studentEmail: studentEmail.trim() || 'student@fable-rooms.io',
        score,
        total,
        percent: pct,
        passed: pct >= 70,
        completedAt: `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      };
      onAttemptCompleted(attempt);
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const progress = questions.length
    ? ((index + (selected !== null ? 1 : 0)) / questions.length) * 100
    : 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Programming Quiz"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(13, 13, 13, 0.92)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '760px',
          background: '#0d0d0d',
          color: '#f1f1ee',
          border: '1px solid rgba(241, 241, 238, 0.35)',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        {/* 2px Neon progress line */}
        <div style={{ height: '3px', width: '100%', background: 'rgba(241,241,238,0.16)' }}>
          <div
            style={{
              height: '100%',
              width: `${finished ? 100 : progress}%`,
              background: '#00ff1f',
              transition: 'width 0.35s var(--ease)',
            }}
          />
        </div>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid rgba(241, 241, 238, 0.25)',
            gap: '1rem',
          }}
        >
          <span className="mono-caps bullet-label">INTERACTIVE QUIZ · {course.roomCode}</span>
          <button
            type="button"
            onClick={onClose}
            className="mono-caps"
            style={{
              background: 'transparent',
              color: '#f1f1ee',
              border: '1px solid rgba(241,241,238,0.35)',
              padding: '0.35rem 0.75rem',
              cursor: 'pointer',
            }}
          >
            Close [ESC]
          </button>
        </div>

        <div style={{ padding: '1.5rem' }}>
          {questions.length === 0 ? (
            <div className="mono-caps" style={{ padding: '2rem 0' }}>
              No quiz questions added for this course yet.
            </div>
          ) : !finished && current ? (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <span className="mono-caps tabular" style={{ color: '#00ff1f' }}>
                  Question {index + 1} of {questions.length}
                </span>
                <span className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.7)' }}>
                  Current Score: {score}
                </span>
              </div>

              <h3 style={{ fontSize: '1.5rem', lineHeight: 1.25, margin: '0 0 1rem' }}>
                {current.prompt}
              </h3>

              {current.code && (
                <pre
                  style={{
                    background: '#161614',
                    border: '1px solid rgba(241,241,238,0.22)',
                    padding: '0.9rem 1rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.84rem',
                    overflowX: 'auto',
                    marginBottom: '1.15rem',
                    color: '#f1f1ee',
                  }}
                >
                  <code>{current.code}</code>
                </pre>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                {current.options.map((opt, optIdx) => {
                  const isPicked = selected === optIdx;
                  const isCorrect = optIdx === current.correctIndex;
                  const showState = selected !== null;

                  let bg = '#141413';
                  let fg = '#f1f1ee';
                  let border = 'rgba(241,241,238,0.28)';
                  let statusLabel = '';

                  if (showState && isCorrect) {
                    bg = '#00ff1f';
                    fg = '#0d0d0d';
                    border = '#00ff1f';
                    statusLabel = 'CORRECT';
                  } else if (showState && isPicked && !isCorrect) {
                    bg = '#f1f1ee';
                    fg = '#0d0d0d';
                    border = '#f1f1ee';
                    statusLabel = 'INCORRECT';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(optIdx)}
                      disabled={selected !== null}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                        width: '100%',
                        padding: '0.9rem 1rem',
                        background: bg,
                        color: fg,
                        border: `1px solid ${border}`,
                        textAlign: 'left',
                        cursor: selected === null ? 'pointer' : 'default',
                        transition: 'background-color 0.2s var(--ease), color 0.2s var(--ease)',
                      }}
                    >
                      <span>
                        <span className="mono-caps" style={{ marginRight: '0.75rem', opacity: 0.7 }}>
                          0{optIdx + 1}
                        </span>
                        {opt}
                      </span>
                      {statusLabel && (
                        <span className="mono-caps" style={{ flexShrink: 0 }}>
                          [{statusLabel}]
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div
                  style={{
                    padding: '1rem',
                    border: '1px solid rgba(241,241,238,0.35)',
                    background: '#161614',
                    marginBottom: '1.2rem',
                  }}
                >
                  <div className="mono-caps" style={{ color: '#00ff1f', marginBottom: '0.4rem' }}>
                    {selected === current.correctIndex ? 'Explanation — Correct' : 'Explanation — Review'}
                  </div>
                  <p style={{ margin: 0, lineHeight: 1.5 }}>{current.explanation}</p>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <input
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  aria-label="Student email for quiz record"
                  placeholder="student@fable-rooms.io"
                  style={{
                    padding: '0.55rem 0.75rem',
                    background: '#141413',
                    color: '#f1f1ee',
                    border: '1px solid rgba(241,241,238,0.28)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    minWidth: '220px',
                  }}
                />
                <button
                  type="button"
                  disabled={selected === null}
                  onClick={handleNext}
                  className="neon-action-btn mono-caps"
                  style={{
                    opacity: selected === null ? 0.35 : 1,
                    cursor: selected === null ? 'not-allowed' : 'pointer',
                  }}
                >
                  {index + 1 < questions.length ? 'Next Question ↗' : 'Finish & Score ↗'}
                </button>
              </div>
            </>
          ) : (
            <div>
              {(() => {
                const pct = Math.round((score / Math.max(1, questions.length)) * 100);
                const passed = pct >= 70;
                return (
                  <>
                    <div
                      style={{
                        padding: '1.25rem',
                        background: passed ? '#00ff1f' : '#f1f1ee',
                        color: '#0d0d0d',
                        marginBottom: '1.25rem',
                      }}
                    >
                      <div className="mono-caps bullet-label" style={{ marginBottom: '0.5rem' }}>
                        {passed ? 'Passed · Certificate Eligible' : 'Review Required · Below 70%'}
                      </div>
                      <div className="tabular" style={{ fontSize: 'clamp(3rem, 8vw, 5.5rem)', lineHeight: 0.9 }}>
                        {pct}%
                      </div>
                      <div className="mono-caps" style={{ marginTop: '0.6rem' }}>
                        Correct Answers: {score} / {questions.length} · Recorded in Admin Ledger
                      </div>
                    </div>

                    {passed && (
                      <div
                        style={{
                          padding: '1.1rem',
                          border: '1px solid rgba(241,241,238,0.35)',
                          background: '#141413',
                          marginBottom: '1.25rem',
                        }}
                      >
                        <div className="mono-caps" style={{ color: '#00ff1f', marginBottom: '0.35rem' }}>
                          Verified Assessment Certificate
                        </div>
                        <div style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>{course.title}</div>
                        <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.68)' }}>
                          {studentEmail} · {course.roomCode} · Score {pct}%
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <button type="button" onClick={handleRestart} className="neon-action-btn mono-caps">
                        Retry Quiz
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mono-caps"
                        style={{
                          background: 'transparent',
                          color: '#f1f1ee',
                          border: '1px solid rgba(241,241,238,0.35)',
                          padding: '0.6rem 1.25rem',
                          cursor: 'pointer',
                        }}
                      >
                        Back to Courses
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
