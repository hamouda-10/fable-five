import { useEffect, useState } from 'react';
import type { CourseItem } from '../data/fableData';

interface CoursePlayerModalProps {
  course: CourseItem;
  isUnlocked: boolean;
  completedLessons: string[];
  onClose: () => void;
  onToggleLessonDone: (lessonId: string) => void;
  onOpenCheckout: () => void;
  onOpenQuiz: () => void;
}

export function CoursePlayerModal({
  course,
  isUnlocked,
  completedLessons,
  onClose,
  onToggleLessonDone,
  onOpenCheckout,
  onOpenQuiz,
}: CoursePlayerModalProps) {
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [outputShown, setOutputShown] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const lesson = course.lessons[activeLessonIdx] || course.lessons[0];
  const canRead = Boolean(lesson && (isUnlocked || lesson.isFreePreview));

  useEffect(() => {
    setOutputShown(false);
  }, [activeLessonIdx, course.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const completedCount = course.lessons.filter((l) => completedLessons.includes(l.id)).length;
  const pct = course.lessons.length ? Math.round((completedCount / course.lessons.length) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Programming Lesson Player"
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
          maxWidth: '1040px',
          background: '#0d0d0d',
          color: '#f1f1ee',
          border: '1px solid rgba(241, 241, 238, 0.35)',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid rgba(241, 241, 238, 0.25)',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <span className="mono-caps bullet-label">
            {course.roomCode} · {course.title}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="mono-caps tabular" style={{ color: '#00ff1f' }}>
              Progress: {pct}%
            </span>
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
        </div>

        {/* Two-column workspace */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(250px, 320px) 1fr',
            overflowY: 'auto',
            flex: 1,
          }}
        >
          {/* Syllabus list */}
          <div
            style={{
              borderRight: '1px solid rgba(241, 241, 238, 0.22)',
              padding: '1rem',
              background: '#111110',
            }}
          >
            {course.imageUrl && (
              <div
                style={{
                  aspectRatio: '4 / 3',
                  width: '100%',
                  marginBottom: '1rem',
                  border: '1px solid rgba(241,241,238,0.2)',
                  background: course.imageFit === 'artwork' ? '#d8d5cd' : '#141413',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={course.imageUrl}
                  alt={`${course.title} thumbnail`}
                  referrerPolicy="no-referrer"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: course.imageFit === 'artwork' ? 'contain' : 'cover',
                    padding: course.imageFit === 'artwork' ? '0.6rem' : 0,
                    display: 'block',
                  }}
                />
              </div>
            )}

            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)', marginBottom: '0.75rem' }}>
              Syllabus ({course.lessons.length} Lessons)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.25rem' }}>
              {course.lessons.map((l, idx) => {
                const active = idx === activeLessonIdx;
                const locked = !isUnlocked && !l.isFreePreview;
                const done = completedLessons.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setActiveLessonIdx(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '0.75rem',
                      background: active ? '#f1f1ee' : '#181816',
                      color: active ? '#0d0d0d' : '#f1f1ee',
                      border: '1px solid rgba(241,241,238,0.2)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '0.94rem', lineHeight: 1.35, marginBottom: '0.35rem' }}>
                      {l.title}
                    </div>
                    <div className="mono-caps" style={{ fontSize: '0.72rem', opacity: 0.78 }}>
                      {l.duration} ·{' '}
                      {done
                        ? 'DONE'
                        : locked
                          ? 'LOCKED'
                          : l.isFreePreview && !isUnlocked
                            ? 'FREE PREVIEW'
                            : 'UNLOCKED'}
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button type="button" onClick={onOpenQuiz} className="neon-action-btn mono-caps" style={{ width: '100%' }}>
                Take Interactive Quiz ({course.quiz.length})
              </button>
              {!isUnlocked && (
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="mono-caps"
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    background: '#f1f1ee',
                    color: '#0d0d0d',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Unlock With Crypto — ${course.priceUsd} USD
                </button>
              )}
            </div>
          </div>

          {/* Lesson content */}
          <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
            {!lesson ? (
              <div className="mono-caps">No lessons available yet.</div>
            ) : canRead ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <span className="mono-caps" style={{ color: '#00ff1f' }}>
                    {lesson.language.toUpperCase()} · {lesson.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleLessonDone(lesson.id)}
                    className="mono-caps"
                    style={{
                      background: completedLessons.includes(lesson.id) ? '#00ff1f' : 'transparent',
                      color: completedLessons.includes(lesson.id) ? '#0d0d0d' : '#f1f1ee',
                      border: '1px solid rgba(241,241,238,0.4)',
                      padding: '0.35rem 0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {completedLessons.includes(lesson.id) ? '✓ Marked Complete' : 'Mark Complete'}
                  </button>
                </div>

                <h3 style={{ fontSize: '1.75rem', lineHeight: 1.15, margin: '0 0 0.85rem' }}>
                  {lesson.title}
                </h3>
                <p style={{ color: 'rgba(241,241,238,0.85)', marginBottom: '1.25rem', maxWidth: '64ch' }}>
                  {lesson.summary}
                </p>

                {/* Code block */}
                <div style={{ border: '1px solid rgba(241,241,238,0.28)', marginBottom: '1rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.55rem 0.85rem',
                      borderBottom: '1px solid rgba(241,241,238,0.2)',
                      background: '#161614',
                    }}
                  >
                    <span className="mono-caps">{lesson.language}</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(lesson.codeSnippet).catch(() => {});
                          setCopiedCode(true);
                          window.setTimeout(() => setCopiedCode(false), 1600);
                        }}
                        className="mono-caps"
                        style={{
                          background: 'transparent',
                          color: '#f1f1ee',
                          border: '1px solid rgba(241,241,238,0.35)',
                          padding: '0.25rem 0.6rem',
                          cursor: 'pointer',
                        }}
                      >
                        {copiedCode ? 'Copied' : 'Copy Code'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOutputShown(true)}
                        className="mono-caps"
                        style={{
                          background: '#00ff1f',
                          color: '#0d0d0d',
                          border: 'none',
                          padding: '0.25rem 0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        Run Example ↗
                      </button>
                    </div>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: '1rem',
                      background: '#0a0a0a',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.84rem',
                      lineHeight: 1.6,
                      overflowX: 'auto',
                      color: '#f1f1ee',
                    }}
                  >
                    <code>{lesson.codeSnippet}</code>
                  </pre>
                </div>

                {outputShown && (
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      border: '1px solid #00ff1f',
                      background: '#0f170f',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.84rem',
                      color: '#00ff1f',
                    }}
                  >
                    {lesson.expectedOutput}
                  </div>
                )}
              </>
            ) : (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  border: '1px solid rgba(241,241,238,0.28)',
                  background: '#141413',
                }}
              >
                <div className="mono-caps bullet-label" style={{ color: '#00ff1f', marginBottom: '0.75rem' }}>
                  Enrolled Students Only
                </div>
                <h3 style={{ fontSize: '1.8rem', lineHeight: 1.15, margin: '0 0 0.75rem' }}>
                  {lesson.title}
                </h3>
                <p style={{ color: 'rgba(241,241,238,0.78)', marginBottom: '1.4rem' }}>
                  Unlock every lesson, runnable code module, and quiz certificate immediately with crypto checkout for ${course.priceUsd} USD.
                </p>
                <button type="button" onClick={onOpenCheckout} className="neon-action-btn mono-caps">
                  Pay With Crypto — ${course.priceUsd} USD ↗
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
