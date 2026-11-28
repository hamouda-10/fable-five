import { useMemo, useState } from 'react';
import { CRYPTO_ASSETS, type CourseItem, type QuizAttempt } from '../data/fableData';

interface AcademySectionProps {
  courses: CourseItem[];
  enrolledCourseIds: string[];
  completedLessons: string[];
  quizAttempts: QuizAttempt[];
  onOpenCourse: (course: CourseItem) => void;
  onOpenCheckout: (course: CourseItem) => void;
  onOpenBundleCheckout: () => void;
  onOpenQuiz: (course: CourseItem) => void;
  onOpenAdmin: () => void;
}

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

function CourseCoverImage({ course }: { course: CourseItem }) {
  const [failed, setFailed] = useState(false);
  const isArtwork = course.imageFit === 'artwork';

  if (failed || !course.imageUrl) {
    return (
      <div
        style={{
          aspectRatio: '4 / 3',
          width: '100%',
          background: 'linear-gradient(135deg, #161614 0%, #0d0d0d 100%)',
          borderBottom: '1px solid rgba(241, 241, 238, 0.18)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1rem',
        }}
      >
        <span className="mono-caps" style={{ color: '#00ff1f' }}>{course.roomCode}</span>
        <span style={{ fontSize: '1.15rem', color: 'rgba(241,241,238,0.8)' }}>{course.title}</span>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        aspectRatio: '4 / 3',
        width: '100%',
        overflow: 'hidden',
        background: isArtwork ? '#d8d5cd' : '#141413',
        borderBottom: '1px solid rgba(241, 241, 238, 0.2)',
      }}
    >
      <img
        src={course.imageUrl}
        alt={`${course.title} course artwork`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: isArtwork ? 'contain' : 'cover',
          padding: isArtwork ? '0.85rem' : 0,
          display: 'block',
          transition: 'transform 0.6s var(--ease)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: isArtwork
            ? 'linear-gradient(to top, rgba(13,13,13,0.18) 0%, transparent 40%)'
            : 'linear-gradient(to top, rgba(13,13,13,0.68) 0%, rgba(13,13,13,0.12) 45%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        className="mono-caps"
        style={{
          position: 'absolute',
          left: '0.85rem',
          bottom: '0.7rem',
          color: isArtwork ? '#0d0d0d' : '#f1f1ee',
          background: isArtwork ? 'rgba(241,241,238,0.88)' : 'rgba(13,13,13,0.78)',
          padding: '0.22rem 0.5rem',
          fontSize: '0.72rem',
          letterSpacing: '-0.02em',
        }}
      >
        {course.roomCode}
      </div>
    </div>
  );
}

export function AcademySection({
  courses,
  enrolledCourseIds,
  completedLessons,
  quizAttempts,
  onOpenCourse,
  onOpenCheckout,
  onOpenBundleCheckout,
  onOpenQuiz,
  onOpenAdmin,
}: AcademySectionProps) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');
  const [search, setSearch] = useState('');

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.published),
    [courses],
  );

  const visibleCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedCourses.filter((c) => {
      if (levelFilter !== 'All' && c.level !== levelFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.roomName.toLowerCase().includes(q) ||
        c.roomCode.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q)
      );
    });
  }, [publishedCourses, levelFilter, search]);

  const totalCatalogUsd = publishedCourses.reduce((s, c) => s + c.priceUsd, 0);
  const bundlePriceUsd = Math.max(249, Math.round(totalCatalogUsd * 0.72));

  return (
    <section
      id="academy"
      className="site-section"
      style={{
        background: '#0d0d0d',
        color: '#f1f1ee',
        paddingTop: 'clamp(3.5rem, 7vw, 6.5rem)',
        paddingBottom: 'clamp(4rem, 8vw, 7rem)',
        borderTop: '1px solid rgba(241, 241, 238, 0.2)',
        position: 'relative',
        zIndex: 25,
      }}
    >
      {/* Top strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid rgba(241, 241, 238, 0.22)',
          marginBottom: 'clamp(2rem, 4vw, 3.5rem)',
        }}
      >
        <span className="mono-caps bullet-label">
          FABLE CODE ACADEMY · {publishedCourses.length} COURSES · USD & CRYPTO CHECKOUT
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={onOpenAdmin} className="neon-action-btn mono-caps">
            Course Admin Dashboard ↗
          </button>
        </div>
      </div>

      {/* Editorial headline + Full Access Bundle Banner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'clamp(1.5rem, 4vw, 3.5rem)',
          alignItems: 'end',
          marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.4rem, 6vw, 5.2rem)',
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
              margin: '0 0 1rem',
            }}
          >
            Engineering rooms built for production.
          </h2>
          <p style={{ maxWidth: '58ch', color: 'rgba(241,241,238,0.78)', margin: 0 }}>
            Practical programming courses priced in US Dollars with instant on-chain crypto settlement
            (USDT, USDC, ETH, BTC, SOL), interactive graded code quizzes, and a live course management
            dashboard.
          </p>
        </div>

        {/* Full Catalog Bundle Offer */}
        <div
          style={{
            border: '1px solid #00ff1f',
            background: '#131613',
            padding: '1.4rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.75rem' }}>
            <span className="mono-caps bullet-label" style={{ color: '#00ff1f' }}>
              ALL-ACCESS EDITION ({publishedCourses.length} COURSES · SAVE 28%)
            </span>
            <span className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.55)', textDecoration: 'line-through' }}>
              ${totalCatalogUsd} USD
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div className="tabular" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', lineHeight: 1, color: '#f1f1ee' }}>
              ${bundlePriceUsd} USD
            </div>
            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.72)' }}>
              {CRYPTO_ASSETS.map((a) => a.symbol).join(' · ')}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenBundleCheckout}
            className="neon-action-btn mono-caps"
            style={{ width: '100%', padding: '0.85rem' }}
          >
            Unlock All {publishedCourses.length} Courses With Crypto (${bundlePriceUsd}) ↗
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.75rem',
        }}
      >
        <div style={{ display: 'flex', border: '1px solid rgba(241,241,238,0.35)', padding: '0.25rem', gap: '0.25rem', flexWrap: 'wrap' }}>
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as LevelFilter[]).map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className="mono-caps"
                style={{
                  padding: '0.45rem 0.9rem',
                  border: 'none',
                  background: active ? '#f1f1ee' : 'transparent',
                  color: active ? '#0d0d0d' : '#f1f1ee',
                  cursor: 'pointer',
                  transition: 'background-color 0.25s var(--ease), color 0.25s var(--ease)',
                }}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search courses, instructors, or stacks..."
          style={{
            minWidth: '260px',
            flex: '0 1 360px',
            padding: '0.62rem 0.9rem',
            background: '#141413',
            color: '#f1f1ee',
            border: '1px solid rgba(241,241,238,0.35)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.84rem',
          }}
        />
      </div>

      {/* Courses Grid with 4:3 Editorial Cover Image on Every Card */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
          gap: '1px',
          background: 'rgba(241, 241, 238, 0.25)',
          border: '1px solid rgba(241, 241, 238, 0.25)',
          marginBottom: 'clamp(3rem, 6vw, 5rem)',
        }}
      >
        {visibleCourses.map((course) => {
          const isUnlocked = enrolledCourseIds.includes(course.id);
          const doneLessons = course.lessons.filter((l) => completedLessons.includes(l.id)).length;
          const bestAttempt = quizAttempts
            .filter((a) => a.courseId === course.id)
            .sort((a, b) => b.percent - a.percent)[0];
          const ethEq = (course.priceUsd / 3180).toFixed(4);

          return (
            <article
              key={course.id}
              style={{
                background: '#0d0d0d',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <CourseCoverImage course={course} />

                <div style={{ padding: '1.35rem 1.4rem 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.62)' }}>
                      {course.level}
                    </span>
                    <span className="mono-caps" style={{ color: isUnlocked ? '#00ff1f' : 'rgba(241,241,238,0.68)' }}>
                      {isUnlocked ? 'ENROLLED ✓' : `${course.durationHours} HOURS`}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.48rem', lineHeight: 1.15, margin: '0 0 0.6rem' }}>
                    {course.title}
                  </h3>

                  <p style={{ color: 'rgba(241,241,238,0.75)', fontSize: '0.94rem', margin: '0 0 0.95rem' }}>
                    {course.description}
                  </p>

                  {/* Clean unboxed typographic metadata */}
                  <div className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.6)', fontSize: '0.75rem' }}>
                    <span>{course.instructor}</span>
                    <span> · </span>
                    <span>{course.lessons.length} LESSONS</span>
                    <span> · </span>
                    <span>{course.quiz.length} QUIZ QS</span>
                  </div>

                  {(doneLessons > 0 || bestAttempt) && (
                    <div
                      className="mono-caps tabular"
                      style={{
                        marginTop: '0.7rem',
                        paddingTop: '0.6rem',
                        borderTop: '1px solid rgba(241,241,238,0.16)',
                        color: '#00ff1f',
                        fontSize: '0.74rem',
                      }}
                    >
                      {doneLessons > 0 && (
                        <span>LESSONS DONE: {doneLessons}/{course.lessons.length}</span>
                      )}
                      {doneLessons > 0 && bestAttempt && <span> · </span>}
                      {bestAttempt && <span>BEST QUIZ: {bestAttempt.percent}%</span>}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ padding: '1.25rem 1.4rem 1.4rem' }}>
                {/* USD + Crypto price row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(241,241,238,0.2)',
                    marginBottom: '0.85rem',
                  }}
                >
                  <span className="tabular" style={{ fontSize: '2rem', lineHeight: 1, color: '#f1f1ee' }}>
                    ${course.priceUsd} <span className="mono-caps" style={{ color: '#00ff1f' }}>USD</span>
                  </span>
                  <span className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.62)', fontSize: '0.74rem' }}>
                    ≈ {course.priceUsd} USDT / {ethEq} ETH
                  </span>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    className="mono-caps"
                    style={{
                      padding: '0.68rem 0.6rem',
                      background: isUnlocked ? '#00ff1f' : '#f1f1ee',
                      color: '#0d0d0d',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {isUnlocked ? 'Open Lessons ↗' : 'Preview'}
                  </button>

                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onOpenQuiz(course)}
                      className="mono-caps"
                      style={{
                        padding: '0.68rem 0.6rem',
                        background: 'transparent',
                        color: '#f1f1ee',
                        border: '1px solid rgba(241,241,238,0.45)',
                        cursor: 'pointer',
                      }}
                    >
                      Start Quiz
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenCheckout(course)}
                      className="neon-action-btn mono-caps"
                      style={{ padding: '0.68rem 0.6rem' }}
                    >
                      Pay Crypto ↗
                    </button>
                  )}
                </div>

                {!isUnlocked && (
                  <button
                    type="button"
                    onClick={() => onOpenQuiz(course)}
                    className="mono-caps"
                    style={{
                      marginTop: '0.5rem',
                      width: '100%',
                      padding: '0.55rem',
                      background: 'transparent',
                      color: 'rgba(241,241,238,0.78)',
                      border: '1px solid rgba(241,241,238,0.22)',
                      cursor: 'pointer',
                    }}
                  >
                    Try Interactive Quiz ({course.quiz.length} Qs)
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Live Crypto Rates & Admin Shortcut Strip */}
      <div
        id="quizzes"
        style={{
          borderTop: '1px solid rgba(241,241,238,0.25)',
          paddingTop: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        <div>
          <div className="mono-caps bullet-label" style={{ color: '#00ff1f', marginBottom: '0.45rem' }}>
            Supported Crypto Rails
          </div>
          <div className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.72)', lineHeight: 1.7 }}>
            {CRYPTO_ASSETS.map((a) => `${a.symbol}: $${a.usdRate.toLocaleString()}`).join(' · ')}
          </div>
        </div>
        <div>
          <div className="mono-caps bullet-label" style={{ color: '#00ff1f', marginBottom: '0.45rem' }}>
            Interactive Assessments
          </div>
          <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.72)', lineHeight: 1.7 }}>
            Real code challenges, instant grading explanations, and verifiable pass certificates at 70%+.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="mono-caps"
            style={{
              padding: '0.8rem 1.25rem',
              background: '#f1f1ee',
              color: '#0d0d0d',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Open Admin Course & Order Manager ↗
          </button>
        </div>
      </div>
    </section>
  );
}
