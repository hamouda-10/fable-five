import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  BOOKLET_TABS,
  HERO_SCATTER_SOURCE,
  INITIAL_COURSES,
  INITIAL_ORDERS,
  INITIAL_QUIZ_ATTEMPTS,
  ROOM_NAMES,
  type BookletTabKey,
  type CourseItem,
  type CryptoOrder,
  type QuizAttempt,
  type QuizQuestion,
} from './data/fableData';
import { ScatteredTextField } from './components/ScatteredTextField';
import { Fable3DScene, type SceneAnchorMetrics } from './three/Fable3DScene';
import { AcademySection } from './components/AcademySection';
import { CryptoCheckoutModal } from './components/CryptoCheckoutModal';
import { InteractiveQuizModal } from './components/InteractiveQuizModal';
import { CoursePlayerModal } from './components/CoursePlayerModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';

const STORAGE_KEYS = {
  courses: 'fable_academy_courses_v2',
  orders: 'fable_academy_orders_v2',
  enrolled: 'fable_academy_enrolled_v2',
  completed: 'fable_academy_completed_v2',
  attempts: 'fable_academy_attempts_v2',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface LedeToken {
  type: 'word' | 'note' | 'rule';
  text?: string;
  lines?: [string, string];
  arrow?: boolean;
}

const LEDE_TOKENS: LedeToken[] = [
  { type: 'word', text: 'Fable' },
  { type: 'word', text: 'opens' },
  { type: 'word', text: 'five' },
  { type: 'word', text: 'rooms' },
  { type: 'note', lines: ['SET', '(5 CDS)'] },
  { type: 'rule', arrow: true },
  { type: 'word', text: 'a' },
  { type: 'word', text: 'collected' },
  { type: 'word', text: 'edition' },
  { type: 'word', text: 'of' },
  { type: 'word', text: 'bedroom' },
  { type: 'word', text: 'recordings,' },
  { type: 'word', text: 'club' },
  { type: 'word', text: 'sessions' },
  { type: 'word', text: 'and' },
  { type: 'word', text: 'unheard' },
  { type: 'word', text: 'pieces,' },
  { type: 'word', text: 'pressed' },
  { type: 'word', text: 'on' },
  { type: 'word', text: 'five' },
  { type: 'word', text: 'compact' },
  { type: 'word', text: 'discs' },
  { type: 'note', lines: ['EDITION', '(FULL)'] },
  { type: 'rule', arrow: false },
  { type: 'word', text: 'play' },
  { type: 'word', text: 'in' },
  { type: 'word', text: 'order.' },
];

export default function App() {
  // Landing page state
  const [bookletTab, setBookletTab] = useState<BookletTabKey>('Tracks');
  const [copiedBooklet, setCopiedBooklet] = useState(false);
  const [copiedEditionId, setCopiedEditionId] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [isMobileOrReduced, setIsMobileOrReduced] = useState(false);
  const [discCountDisplay, setDiscCountDisplay] = useState('00');
  const [litWordCount, setLitWordCount] = useState(0);

  // Integrated Programming Academy state (persisted in localStorage)
  const [courses, setCourses] = useState<CourseItem[]>(() =>
    loadJson(STORAGE_KEYS.courses, INITIAL_COURSES),
  );
  const [orders, setOrders] = useState<CryptoOrder[]>(() =>
    loadJson(STORAGE_KEYS.orders, INITIAL_ORDERS),
  );
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.enrolled, ['room-01-foyer']),
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.completed, []),
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() =>
    loadJson(STORAGE_KEYS.attempts, INITIAL_QUIZ_ATTEMPTS),
  );

  // Active modals
  const [activePlayerCourseId, setActivePlayerCourseId] = useState<string | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<CourseItem | null>(null);
  const [checkoutBundle, setCheckoutBundle] = useState(false);
  const [quizCourseId, setQuizCourseId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  // DOM refs for exact 3D choreography & scroll measurements
  const webglMountRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroCtaRef = useRef<HTMLAnchorElement>(null);
  const ledeRef = useRef<HTMLParagraphElement>(null);
  const discRowRef = useRef<HTMLDivElement>(null);
  const discSlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stat05Ref = useRef<HTMLDivElement>(null);
  const bookletOuterRef = useRef<HTMLElement>(null);
  const bookletEarsRef = useRef<HTMLSpanElement>(null);
  const specOuterRef = useRef<HTMLElement>(null);
  const specFBoxRef = useRef<HTMLDivElement>(null);

  const sceneRef = useRef<Fable3DScene | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const countAnimatedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
    } catch {}
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.enrolled, JSON.stringify(enrolledCourseIds));
    } catch {}
  }, [enrolledCourseIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedLessons));
    } catch {}
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(quizAttempts));
    } catch {}
  }, [quizAttempts]);

  const totalLedeWords = useMemo(
    () => LEDE_TOKENS.filter((t) => t.type === 'word').length,
    [],
  );

  const syncFromDom = useCallback(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    const overall = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${overall})`;
    }

    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || W <= 760;
    setIsMobileOrReduced(reduced);

    // Lede progressive word reveal (14% -> 100% left-to-right as paragraph travels up viewport)
    if (ledeRef.current) {
      const rect = ledeRef.current.getBoundingClientRect();
      if (reduced) {
        setLitWordCount(totalLedeWords);
      } else {
        const startY = H * 0.92;
        const endY = H * 0.24;
        const p = Math.min(1, Math.max(0, (startY - rect.top) / (startY - endY + rect.height * 0.45)));
        setLitWordCount(Math.round(p * totalLedeWords));
      }
    }

    // Measure Hero
    const heroRect = heroRef.current?.getBoundingClientRect();
    const heroHeight = heroRect?.height || H * 2.6;
    const heroTop = heroRect?.top || 0;
    const heroScrollSpan = Math.max(1, heroHeight - H);
    const heroProgress = Math.min(1, Math.max(0, -heroTop / heroScrollSpan));

    const ctaRect = heroCtaRef.current?.getBoundingClientRect();
    const ctaCenterX = ctaRect ? ctaRect.left + ctaRect.width * 0.5 : W * 0.5;
    const ctaCenterY = ctaRect ? ctaRect.top + ctaRect.height * 0.5 : H * 0.9;
    const ctaWidth = ctaRect?.width || W;

    // Measure About disc row
    const rowRect = discRowRef.current?.getBoundingClientRect();
    const aboutRowProgress = rowRect
      ? Math.min(1, Math.max(0, (H * 1.08 - rowRect.top) / (H * 0.58)))
      : 0;
    const aboutCells = discSlotRefs.current.slice(0, 5).map((el) => {
      if (!el) return { x: -500, y: -500, size: 52 };
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5,
        size: Math.min(64, Math.max(42, Math.min(r.width, r.height))),
      };
    });

    // Measure Booklet pinned progress
    const bookletRect = bookletOuterRef.current?.getBoundingClientRect();
    const bookletSpan = Math.max(1, (bookletRect?.height || H * 2.4) - H);
    const bookletProgress = bookletRect
      ? Math.min(1, Math.max(0, -bookletRect.top / bookletSpan))
      : 0;
    const bookletActive = Boolean(
      !reduced &&
        bookletRect &&
        bookletRect.top <= H * 0.25 &&
        bookletRect.bottom >= H * 0.2,
    );

    if (bookletEarsRef.current) {
      if (reduced) {
        bookletEarsRef.current.style.transform = 'translateX(0px)';
      } else {
        const slideT = Math.min(1, Math.max(0, bookletProgress / 0.32));
        const eased = slideT * slideT * (3 - 2 * slideT);
        const earsEl = bookletEarsRef.current;
        const parentW = earsEl.parentElement?.clientWidth || W;
        const baseLeft = parentW * 0.3;
        const elW = earsEl.offsetWidth || 320;
        const maxShift = Math.max(0, parentW - 32 - (baseLeft + elW));
        earsEl.style.transform = `translateX(${(maxShift * eased).toFixed(1)}px)`;
      }
    }

    // Measure Spec pinned progress & F stage box
    const specRect = specOuterRef.current?.getBoundingClientRect();
    const specSpan = Math.max(1, (specRect?.height || H * 4.5) - H);
    const specProgress = specRect
      ? Math.min(1, Math.max(0, -specRect.top / specSpan))
      : 0;
    const specActive = Boolean(
      !reduced && specRect && specRect.top <= H * 0.12 && specRect.bottom >= H * 0.15,
    );

    const fRect = specFBoxRef.current?.getBoundingClientRect();
    const specBox = {
      x: fRect ? fRect.left + fRect.width * 0.5 : W * 0.75,
      y: fRect ? fRect.top + fRect.height * 0.5 : H * 0.5,
      width: fRect?.width || 400,
      height: fRect?.height || 400,
      visible: Boolean(
        !reduced && fRect && fRect.bottom > -40 && fRect.top < H + 40 && specRect && specRect.top < H * 0.5,
      ),
    };

    const metrics: SceneAnchorMetrics = {
      heroProgress,
      heroTop,
      heroHeight,
      ctaCenterX,
      ctaCenterY,
      ctaWidth,
      aboutRowProgress,
      aboutCells,
      bookletProgress,
      bookletActive,
      bookletTop: bookletRect?.top || 0,
      bookletBottom: bookletRect?.bottom || 0,
      specProgress,
      specActive,
      specBox,
      isReducedOrMobile: reduced,
    };

    sceneRef.current?.updateFromScroll(metrics);
  }, [totalLedeWords]);

  useEffect(() => {
    const mount = webglMountRef.current;
    if (!mount) return;
    try {
      const scene = new Fable3DScene(mount);
      sceneRef.current = scene;
      setWebglReady(true);
    } catch {
      setWebglReady(false);
    }

    const onResize = () => {
      sceneRef.current?.resize(window.innerWidth, window.innerHeight);
      syncFromDom();
    };
    window.addEventListener('resize', onResize, { passive: true });
    syncFromDom();

    return () => {
      window.removeEventListener('resize', onResize);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [syncFromDom]);

  useEffect(() => {
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.innerWidth <= 760;

    let rafId = 0;
    let lenis: Lenis | null = null;

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.12,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        syncFromDom();
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const onNativeScroll = () => {
      syncFromDom();
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    syncFromDom();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScroll);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [syncFromDom]);

  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll('.reveal-item, .disc-row'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.15 },
    );
    revealEls.forEach((el) => io.observe(el));

    const statEl = stat05Ref.current;
    let countIo: IntersectionObserver | null = null;
    if (statEl) {
      countIo = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && !countAnimatedRef.current) {
            countAnimatedRef.current = true;
            const start = performance.now();
            const duration = 1500;
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 4);
              const val = Math.round(eased * 5);
              setDiscCountDisplay(String(val).padStart(2, '0'));
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        },
        { threshold: 0.2 },
      );
      countIo.observe(statEl);
    }

    return () => {
      io.disconnect();
      countIo?.disconnect();
    };
  }, []);

  const scrollToTarget = (selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCopyBooklet = () => {
    navigator.clipboard?.writeText(BOOKLET_TABS[bookletTab]).catch(() => {});
    setCopiedBooklet(true);
    window.setTimeout(() => setCopiedBooklet(false), 1600);
  };

  const handleCopyEditionId = () => {
    navigator.clipboard?.writeText('fable-five-rooms').catch(() => {});
    setCopiedEditionId(true);
    window.setTimeout(() => setCopiedEditionId(false), 1600);
  };

  const handlePaymentConfirmed = (order: CryptoOrder, unlockAll = false) => {
    setOrders((prev) => [order, ...prev]);
    if (unlockAll) {
      setEnrolledCourseIds(courses.map((c) => c.id));
    } else {
      setEnrolledCourseIds((prev) =>
        prev.includes(order.courseId) ? prev : [...prev, order.courseId],
      );
    }
  };

  const handleToggleLessonDone = (lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  };

  const handleAttemptCompleted = (attempt: QuizAttempt) => {
    setQuizAttempts((prev) => [attempt, ...prev]);
  };

  const handleAddCourse = (course: CourseItem) => {
    setCourses((prev) => [...prev, course]);
  };

  const handleUpdateCourse = (courseId: string, patch: Partial<CourseItem>) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, ...patch } : c)),
    );
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const handleAddQuizQuestion = (courseId: string, q: QuizQuestion) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, quiz: [...c.quiz, q] } : c)),
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: CryptoOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (status === 'Confirmed') {
      const target = orders.find((o) => o.id === orderId);
      if (target) {
        setEnrolledCourseIds((prev) =>
          prev.includes(target.courseId) ? prev : [...prev, target.courseId],
        );
      }
    }
  };

  const bookletTabIndex = bookletTab === 'Tracks' ? 0 : bookletTab === 'Notes' ? 1 : 2;
  const activePlayerCourse = courses.find((c) => c.id === activePlayerCourseId) || null;
  const activeQuizCourse = courses.find((c) => c.id === quizCourseId) || null;
  const publishedCourses = courses.filter((c) => c.published);
  const bundlePriceUsd = Math.max(
    249,
    Math.round(publishedCourses.reduce((s, c) => s + c.priceUsd, 0) * 0.72),
  );

  let runningWordIndex = 0;

  return (
    <>
      <div ref={progressBarRef} className="scroll-progress" aria-hidden="true" />
      <div ref={webglMountRef} className="webgl-layer" aria-hidden="true" />

      <main>
        {/* 4.1 HERO */}
        <section id="top" ref={heroRef} className="site-section section-hero">
          <ScatteredTextField sourceText={HERO_SCATTER_SOURCE} seed={3} />

          <div>
            <header className="hero-top-strip mono-caps">
              <span className="bullet-label">Fable / 5CD Set</span>
              <span className="bullet-label">5CD edition</span>
              <nav className="hero-nav" aria-label="Primary navigation">
                <a
                  href="#about"
                  className="nav-link-line"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget('#about');
                  }}
                >
                  About
                </a>
                <a
                  href="#booklet"
                  className="nav-link-line"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget('#booklet');
                  }}
                >
                  Booklet
                </a>
                <a
                  href="#spec"
                  className="nav-link-line"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget('#spec');
                  }}
                >
                  Spec
                </a>
                <a
                  href="#academy"
                  className="nav-link-line"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget('#academy');
                  }}
                >
                  Courses
                </a>
                <button
                  type="button"
                  onClick={() => setAdminOpen(true)}
                  className="nav-link-line mono-caps"
                  style={{ background: 'transparent', border: 'none', padding: '0 0 2px', cursor: 'pointer' }}
                >
                  Admin
                </button>
              </nav>
            </header>

            <h1 className="hero-wordmark">Fable</h1>
          </div>

          <div className="hero-cta-wrap">
            <a
              ref={heroCtaRef}
              href="#about"
              className="hero-cta-bar"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#about');
              }}
            >
              <span className="hero-cta-arrow" aria-hidden="true">↗</span>
              <span>Explore the set</span>
              <span className="hero-cta-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        {/* 4.2 ABOUT */}
        <section id="about" className="site-section section-light">
          <div className="mono-caps bullet-label reveal-item">About this album</div>

          <p ref={ledeRef} className="about-lede">
            {LEDE_TOKENS.map((tok, i) => {
              if (tok.type === 'word') {
                const idx = runningWordIndex++;
                const isLit = idx < litWordCount;
                return (
                  <span key={i}>
                    <span className={`lede-word ${isLit ? 'is-lit' : ''}`}>{tok.text}</span>{' '}
                  </span>
                );
              }
              if (tok.type === 'note' && tok.lines) {
                return (
                  <span key={i} className="lede-note">
                    {tok.lines[0]}
                    <br />
                    {tok.lines[1]}
                  </span>
                );
              }
              return (
                <span
                  key={i}
                  className={`lede-rule ${tok.arrow ? 'lede-rule--arrow' : ''}`}
                  aria-hidden="true"
                />
              );
            })}
          </p>

          <div ref={discRowRef} className="disc-row reveal-item reveal-delay-1">
            {ROOM_NAMES.map((room, idx) => {
              const linkedCourse = courses[idx];
              return (
                <button
                  key={room}
                  type="button"
                  className={`disc-cell ${room === 'Attic' ? 'disc-cell--attic' : ''}`}
                  onClick={() => {
                    if (linkedCourse) setActivePlayerCourseId(linkedCourse.id);
                  }}
                  title={linkedCourse ? `Open ${room} · ${linkedCourse.title}` : room}
                >
                  <span className="mono-caps disc-cell-label">{room}</span>
                  <div
                    ref={(el) => {
                      discSlotRefs.current[idx] = el;
                    }}
                    className="disc-cell-slot"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="stat-grid">
            <div ref={stat05Ref} className="stat-card reveal-item reveal-delay-1">
              <div className="stat-number">{discCountDisplay}</div>
              <div className="stat-caption">{'Compact discs in\nthe complete edition'}</div>
            </div>
            <div className="stat-card reveal-item reveal-delay-2">
              <div className="stat-number">1</div>
              <div className="stat-caption">{'Electronic artist\nbehind all five rooms'}</div>
            </div>
            <div className="stat-card reveal-item reveal-delay-3">
              <div className="stat-number">2</div>
              <div className="stat-caption">{'Unreleased live sets:\nhome studio, club room'}</div>
            </div>
          </div>
        </section>

        {/* 4.3 BOOKLET */}
        <section id="booklet" ref={bookletOuterRef} className="section-booklet-outer">
          <div className="section-booklet-sticky">
            <ScatteredTextField sourceText={BOOKLET_TABS[bookletTab]} seed={7} />

            <div className="booklet-top-strip">
              <span className="mono-caps bullet-label">FIVE / CD EDITION</span>

              <div className="segmented-control" role="tablist" aria-label="Booklet tabs">
                <div
                  className="segmented-slab"
                  style={{ transform: `translateX(${bookletTabIndex * 100}%)` }}
                  aria-hidden="true"
                />
                {(['Tracks', 'Notes', 'Credits'] as BookletTabKey[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={bookletTab === t}
                    onClick={() => setBookletTab(t)}
                    className={`segmented-btn mono-caps ${bookletTab === t ? 'is-active' : ''}`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyBooklet}
                className="neon-action-btn mono-caps"
              >
                {copiedBooklet ? 'Copied' : 'Copy booklet'}
              </button>
            </div>

            <div className="booklet-headline-wrap">
              <p className="booklet-headline-line">For</p>
              <p className="booklet-headline-line">
                <span ref={bookletEarsRef} className="booklet-headline-line--indent">
                  the ears.
                </span>
              </p>
            </div>

            <div className="booklet-bottom-row">
              <div className="liner-notes-wrap">
                <div className="mono-caps bullet-label">Liner notes</div>
                <div className="liner-notes-box" tabIndex={0} role="region" aria-label="Liner notes text">
                  {BOOKLET_TABS[bookletTab]}
                </div>
              </div>

              <div className="booklet-footer-strip mono-caps">
                <span className="bullet-label">FABLE / FIVE ROOMS</span>
                <span className="bullet-label">COMPACT DISC 05</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4.4 SPEC */}
        <section id="spec" ref={specOuterRef} className="section-spec-outer section-spec">
          <div className="section-spec-sticky">
            <div className="mono-caps bullet-label" style={{ position: 'relative', zIndex: 25 }}>
              Fable Five Rooms specification
            </div>

            <div className="spec-columns">
              <div className="spec-tables-col">
                <div className="spec-table mono-caps">
                  <div className="spec-row">
                    <span>Edition ID</span>
                    <span>
                      fable-five-rooms
                      <button
                        type="button"
                        onClick={handleCopyEditionId}
                        className="spec-copy-btn mono-caps"
                      >
                        {copiedEditionId ? 'Copied' : 'Copy'}
                      </button>
                    </span>
                  </div>
                  <div className="spec-row">
                    <span>Format</span>
                    <span>5CD</span>
                  </div>
                  <div className="spec-row">
                    <span>Type</span>
                    <span>Collector edition</span>
                  </div>
                </div>

                <div className="spec-table mono-caps">
                  <div className="spec-row">
                    <span>Contents</span>
                    <span>Home recordings, club sessions and studio works</span>
                  </div>
                  <div className="spec-row">
                    <span>Bonus sets</span>
                    <span>Two unreleased electronic sessions</span>
                  </div>
                  <div className="spec-row">
                    <span>Presented in</span>
                    <span>Five CDs in one transparent case</span>
                  </div>
                </div>
              </div>

              <div ref={specFBoxRef} className="spec-f-box">
                <span className="crop-mark crop-mark--tl" aria-hidden="true" />
                <span className="crop-mark crop-mark--tr" aria-hidden="true" />
                <span className="crop-mark crop-mark--bl" aria-hidden="true" />
                <span className="crop-mark crop-mark--br" aria-hidden="true" />
                <span
                  className={`spec-f-html ${webglReady && !isMobileOrReduced ? 'is-hidden-for-3d' : ''}`}
                >
                  F
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* INTEGRATED ENGLISH PROGRAMMING ACADEMY */}
        <AcademySection
          courses={courses}
          enrolledCourseIds={enrolledCourseIds}
          completedLessons={completedLessons}
          quizAttempts={quizAttempts}
          onOpenCourse={(c) => setActivePlayerCourseId(c.id)}
          onOpenCheckout={(c) => {
            setCheckoutBundle(false);
            setCheckoutCourse(c);
          }}
          onOpenBundleCheckout={() => {
            setCheckoutCourse(null);
            setCheckoutBundle(true);
          }}
          onOpenQuiz={(c) => setQuizCourseId(c.id)}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* 4.5 FOOTER */}
      <footer className="site-section section-footer">
        <div className="footer-strip mono-caps">
          <span className="bullet-label">Fable / 5CD Set</span>
          <a
            href="#booklet"
            className="bullet-label nav-link-line"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#booklet');
            }}
          >
            Back to booklet
          </a>
        </div>
      </footer>

      {/* MODALS */}
      {activePlayerCourse && (
        <CoursePlayerModal
          course={activePlayerCourse}
          isUnlocked={enrolledCourseIds.includes(activePlayerCourse.id)}
          completedLessons={completedLessons}
          onClose={() => setActivePlayerCourseId(null)}
          onToggleLessonDone={handleToggleLessonDone}
          onOpenCheckout={() => {
            setCheckoutBundle(false);
            setCheckoutCourse(activePlayerCourse);
            setActivePlayerCourseId(null);
          }}
          onOpenQuiz={() => {
            setQuizCourseId(activePlayerCourse.id);
            setActivePlayerCourseId(null);
          }}
        />
      )}

      {(checkoutCourse || checkoutBundle) && (
        <CryptoCheckoutModal
          course={checkoutCourse}
          isBundle={checkoutBundle}
          bundlePriceUsd={bundlePriceUsd}
          bundleCount={publishedCourses.length}
          onClose={() => {
            setCheckoutCourse(null);
            setCheckoutBundle(false);
          }}
          onPaymentConfirmed={handlePaymentConfirmed}
        />
      )}

      {activeQuizCourse && (
        <InteractiveQuizModal
          course={activeQuizCourse}
          onClose={() => setQuizCourseId(null)}
          onAttemptCompleted={handleAttemptCompleted}
        />
      )}

      {adminOpen && (
        <AdminDashboardModal
          courses={courses}
          orders={orders}
          quizAttempts={quizAttempts}
          onClose={() => setAdminOpen(false)}
          onAddCourse={handleAddCourse}
          onUpdateCourse={handleUpdateCourse}
          onDeleteCourse={handleDeleteCourse}
          onAddQuizQuestion={handleAddQuizQuestion}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      )}
    </>
  );
}
