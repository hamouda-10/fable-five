import { useState } from 'react';
import {
  COURSE_IMAGE_PRESETS,
  type CourseItem,
  type CryptoOrder,
  type QuizAttempt,
  type QuizQuestion,
} from '../data/fableData';

interface AdminDashboardModalProps {
  courses: CourseItem[];
  orders: CryptoOrder[];
  quizAttempts: QuizAttempt[];
  onClose: () => void;
  onAddCourse: (course: CourseItem) => void;
  onUpdateCourse: (courseId: string, patch: Partial<CourseItem>) => void;
  onDeleteCourse: (courseId: string) => void;
  onAddQuizQuestion: (courseId: string, q: QuizQuestion) => void;
  onUpdateOrderStatus: (orderId: string, status: CryptoOrder['status']) => void;
}

type AdminTab = 'courses' | 'orders' | 'quizzes';

const IMAGE_PRESET_OPTIONS = [
  { label: 'Rust Hardware (Studio)', url: COURSE_IMAGE_PRESETS.rust },
  { label: 'Optical Prisms (AI)', url: COURSE_IMAGE_PRESETS.pythonAi },
  { label: 'Server Grid (DevOps)', url: COURSE_IMAGE_PRESETS.devops },
  { label: 'Titanium Mobile (App)', url: COURSE_IMAGE_PRESETS.mobile },
  { label: 'Crypto Hardware Key (Security)', url: COURSE_IMAGE_PRESETS.security },
  { label: 'Polycarbonate Stack (UI Motion)', url: COURSE_IMAGE_PRESETS.uiMotion },
];

export function AdminDashboardModal({
  courses,
  orders,
  quizAttempts,
  onClose,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onAddQuizQuestion,
  onUpdateOrderStatus,
}: AdminDashboardModalProps) {
  const [tab, setTab] = useState<AdminTab>('courses');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>('');

  // Create course form state
  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [priceUsd, setPriceUsd] = useState('89');
  const [level, setLevel] = useState<CourseItem['level']>('Intermediate');
  const [instructor, setInstructor] = useState('Fable Studio');
  const [durationHours, setDurationHours] = useState('12');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(COURSE_IMAGE_PRESETS.rust);

  // Add quiz question form state
  const [quizCourseId, setQuizCourseId] = useState(courses[0]?.id ?? '');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);

  const confirmedRevenue = orders
    .filter((o) => o.status === 'Confirmed')
    .reduce((sum, o) => sum + o.amountUsd, 0);
  const publishedCount = courses.filter((c) => c.published).length;
  const passRate = quizAttempts.length
    ? Math.round((quizAttempts.filter((a) => a.passed).length / quizAttempts.length) * 100)
    : 0;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedPrice = Math.max(1, Number(priceUsd) || 49);
    const parsedDur = Math.max(1, Number(durationHours) || 8);
    const nextIdx = courses.length + 1;
    const cleanTitle = title.trim();
    const newCourse: CourseItem = {
      id: `course-custom-${Date.now()}`,
      roomCode: `EDITION ${String(nextIdx).padStart(2, '0')} · CUSTOM`,
      roomName: `Edition ${nextIdx}`,
      title: cleanTitle,
      subtitle: description.trim() || 'Practical production engineering curriculum',
      description:
        description.trim() || 'Hands-on programming module added from the Fable admin dashboard.',
      imageUrl: imageUrl.trim() || COURSE_IMAGE_PRESETS.rust,
      imageFit: 'cover',
      priceUsd: parsedPrice,
      level,
      instructor: instructor.trim() || 'Fable Studio',
      durationHours: parsedDur,
      published: true,
      lessons: [
        {
          id: `l-${Date.now()}`,
          title: '01. Core Architecture & Setup',
          duration: '20 min',
          isFreePreview: true,
          summary: 'Kickstart the project environment and run your first verified test.',
          language: 'typescript',
          codeSnippet: `export function greet(course: string) {\n  return \`Welcome to \${course}\`;\n}\nconsole.log(greet("${cleanTitle.replace(/"/g, '')}"));`,
          expectedOutput: `> Welcome to ${cleanTitle.replace(/"/g, '')}`,
        },
      ],
      quiz: [
        {
          id: `q-${Date.now()}`,
          prompt: `Which statement best summarizes the core goal of ${cleanTitle}?`,
          options: [
            'Building clean, testable, production-grade software',
            'Skipping automated validation',
            'Hardcoding secrets in frontend bundles',
            'Avoiding version control',
          ],
          correctIndex: 0,
          explanation:
            'Production engineering emphasizes clean architecture, safety, and automated testing.',
        },
      ],
    };

    onAddCourse(newCourse);
    setTitle('');
    setDescription('');
    setShowNewForm(false);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizCourseId || !qPrompt.trim() || !qOpt0.trim() || !qOpt1.trim()) return;
    const opts = [qOpt0.trim(), qOpt1.trim(), qOpt2.trim() || 'Option 3', qOpt3.trim() || 'Option 4'];
    onAddQuizQuestion(quizCourseId, {
      id: `q-${Date.now()}`,
      prompt: qPrompt.trim(),
      options: opts,
      correctIndex: qCorrect,
      explanation: 'Verified solution added via Fable Admin Quiz Manager.',
    });
    setQPrompt('');
    setQOpt0('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQCorrect(0);
  };

  const exportOrdersCsv = () => {
    const header = 'OrderID,Course,Email,USD,Crypto,Amount,Network,Status,TXHash,Date';
    const rows = orders.map((o) =>
      [
        o.id,
        `"${o.courseTitle.replace(/"/g, '""')}"`,
        o.studentEmail,
        o.amountUsd,
        o.cryptoSymbol,
        o.cryptoAmount,
        `"${o.network}"`,
        o.status,
        o.txHash,
        `"${o.createdAt}"`,
      ].join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fable-crypto-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabIndex = tab === 'courses' ? 0 : tab === 'orders' ? 1 : 2;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Course Management Admin Dashboard"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 85,
        background: 'rgba(13, 13, 13, 0.94)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1160px',
          height: '90vh',
          background: '#0d0d0d',
          color: '#f1f1ee',
          border: '1px solid rgba(241, 241, 238, 0.35)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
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
            ADMIN DASHBOARD · COURSES, CRYPTO LEDGER & QUIZZES
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <div className="segmented-control" style={{ minWidth: '280px' }}>
              <div
                className="segmented-slab"
                style={{ transform: `translateX(${tabIndex * 100}%)` }}
              />
              <button
                type="button"
                onClick={() => setTab('courses')}
                className={`segmented-btn mono-caps ${tab === 'courses' ? 'is-active' : ''}`}
              >
                Courses
              </button>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className={`segmented-btn mono-caps ${tab === 'orders' ? 'is-active' : ''}`}
              >
                Orders
              </button>
              <button
                type="button"
                onClick={() => setTab('quizzes')}
                className={`segmented-btn mono-caps ${tab === 'quizzes' ? 'is-active' : ''}`}
              >
                Quizzes
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mono-caps"
              style={{
                background: 'transparent',
                color: '#f1f1ee',
                border: '1px solid rgba(241,241,238,0.35)',
                padding: '0.45rem 0.85rem',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            borderBottom: '1px solid rgba(241,241,238,0.22)',
            background: '#131312',
          }}
        >
          <div style={{ padding: '1rem 1.25rem', borderRight: '1px solid rgba(241,241,238,0.16)' }}>
            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.6)', marginBottom: '0.35rem' }}>
              Confirmed Revenue
            </div>
            <div className="tabular" style={{ fontSize: '2rem', lineHeight: 1, color: '#00ff1f' }}>
              ${confirmedRevenue} USD
            </div>
          </div>
          <div style={{ padding: '1rem 1.25rem', borderRight: '1px solid rgba(241,241,238,0.16)' }}>
            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.6)', marginBottom: '0.35rem' }}>
              Published Courses
            </div>
            <div className="tabular" style={{ fontSize: '2rem', lineHeight: 1 }}>
              {publishedCount} / {courses.length}
            </div>
          </div>
          <div style={{ padding: '1rem 1.25rem', borderRight: '1px solid rgba(241,241,238,0.16)' }}>
            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.6)', marginBottom: '0.35rem' }}>
              Crypto Transactions
            </div>
            <div className="tabular" style={{ fontSize: '2rem', lineHeight: 1 }}>
              {orders.length}
            </div>
          </div>
          <div style={{ padding: '1rem 1.25rem' }}>
            <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.6)', marginBottom: '0.35rem' }}>
              Quiz Pass Rate
            </div>
            <div className="tabular" style={{ fontSize: '2rem', lineHeight: 1 }}>
              {passRate}%
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.4rem' }}>
          {tab === 'courses' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.75)' }}>
                  Manage Programming Courses, Artwork & USD Pricing
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewForm((v) => !v)}
                  className="neon-action-btn mono-caps"
                >
                  {showNewForm ? 'Cancel New Course' : '+ Add New Course'}
                </button>
              </div>

              {showNewForm && (
                <form
                  onSubmit={handleCreateCourse}
                  style={{
                    border: '1px solid #00ff1f',
                    background: '#141413',
                    padding: '1.2rem',
                    marginBottom: '1.4rem',
                  }}
                >
                  <div className="mono-caps" style={{ color: '#00ff1f', marginBottom: '0.9rem' }}>
                    Create New Course
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '0.8rem',
                      marginBottom: '0.85rem',
                    }}
                  >
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Course Title (e.g. Go Microservices)"
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                    />
                    <input
                      type="number"
                      min="1"
                      required
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                      placeholder="Price USD"
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)', fontFamily: 'var(--font-mono)' }}
                    />
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value as CourseItem['level'])}
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <input
                      type="text"
                      value={instructor}
                      onChange={(e) => setInstructor(e.target.value)}
                      placeholder="Instructor Name"
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                    />
                    <input
                      type="number"
                      min="1"
                      value={durationHours}
                      onChange={(e) => setDurationHours(e.target.value)}
                      placeholder="Duration (Hours)"
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)', fontFamily: 'var(--font-mono)' }}
                    />
                    <select
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                    >
                      {IMAGE_PRESET_OPTIONS.map((opt) => (
                        <option key={opt.url} value={opt.url}>
                          Cover: {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Short course description..."
                      style={{ width: '100%', padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                    />
                  </div>
                  <button type="submit" className="neon-action-btn mono-caps">
                    Save & Publish Course ↗
                  </button>
                </form>
              )}

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr className="mono-caps" style={{ borderBottom: '1px solid rgba(241,241,238,0.35)', color: 'rgba(241,241,238,0.65)' }}>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Cover / Course</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Price (USD)</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Lessons / Quiz</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Status</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c.id} style={{ borderBottom: '1px solid rgba(241,241,238,0.16)' }}>
                        <td style={{ padding: '0.85rem 0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                            <img
                              src={c.imageUrl}
                              alt={c.title}
                              referrerPolicy="no-referrer"
                              style={{
                                width: '56px',
                                height: '42px',
                                objectFit: c.imageFit === 'artwork' ? 'contain' : 'cover',
                                background: c.imageFit === 'artwork' ? '#d8d5cd' : '#161614',
                                border: '1px solid rgba(241,241,238,0.22)',
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <div className="mono-caps" style={{ fontSize: '0.72rem', color: 'rgba(241,241,238,0.6)' }}>
                                {c.roomCode}
                              </div>
                              <div>{c.title}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem' }}>
                          {editingPriceId === c.id ? (
                            <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                              <input
                                type="number"
                                min="1"
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                style={{
                                  width: '78px',
                                  padding: '0.3rem',
                                  background: '#161614',
                                  color: '#00ff1f',
                                  border: '1px solid #00ff1f',
                                  fontFamily: 'var(--font-mono)',
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const num = Math.max(1, Number(priceDraft) || c.priceUsd);
                                  onUpdateCourse(c.id, { priceUsd: num });
                                  setEditingPriceId(null);
                                }}
                                className="mono-caps"
                                style={{ background: '#00ff1f', color: '#0d0d0d', border: 'none', padding: '0.3rem 0.55rem', cursor: 'pointer' }}
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <span className="mono-caps tabular" style={{ color: '#00ff1f' }}>
                              ${c.priceUsd} USD
                            </span>
                          )}
                        </td>
                        <td className="mono-caps tabular" style={{ padding: '0.85rem 0.5rem' }}>
                          {c.lessons.length}L · {c.quiz.length}Q
                        </td>
                        <td className="mono-caps" style={{ padding: '0.85rem 0.5rem' }}>
                          {c.published ? 'PUBLISHED' : 'DRAFT'}
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem' }}>
                          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(c.id);
                                setPriceDraft(String(c.priceUsd));
                              }}
                              className="mono-caps"
                              style={{ background: 'transparent', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.35)', padding: '0.3rem 0.55rem', cursor: 'pointer' }}
                            >
                              Edit $
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateCourse(c.id, { published: !c.published })}
                              className="mono-caps"
                              style={{ background: 'transparent', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.35)', padding: '0.3rem 0.55rem', cursor: 'pointer' }}
                            >
                              {c.published ? 'Unpublish' : 'Publish'}
                            </button>
                            {pendingDeleteId === c.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCourse(c.id);
                                  setPendingDeleteId(null);
                                }}
                                className="mono-caps"
                                style={{ background: '#f1f1ee', color: '#0d0d0d', border: 'none', padding: '0.3rem 0.55rem', cursor: 'pointer' }}
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(c.id)}
                                className="mono-caps"
                                style={{ background: 'transparent', color: 'rgba(241,241,238,0.65)', border: '1px solid rgba(241,241,238,0.22)', padding: '0.3rem 0.55rem', cursor: 'pointer' }}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'orders' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.75)' }}>
                  Live On-Chain Crypto Orders Ledger
                </span>
                <button type="button" onClick={exportOrdersCsv} className="neon-action-btn mono-caps">
                  Download CSV ↗
                </button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr className="mono-caps" style={{ borderBottom: '1px solid rgba(241,241,238,0.35)', color: 'rgba(241,241,238,0.65)' }}>
                      <th style={{ padding: '0.7rem 0.5rem' }}>ID</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Student / Course</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Amount</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>TX Hash</th>
                      <th style={{ padding: '0.7rem 0.5rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} style={{ borderBottom: '1px solid rgba(241,241,238,0.16)' }}>
                        <td className="mono-caps tabular" style={{ padding: '0.8rem 0.5rem' }}>{o.id}</td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div>{o.studentEmail}</div>
                          <div className="mono-caps" style={{ fontSize: '0.72rem', color: 'rgba(241,241,238,0.6)' }}>
                            {o.courseTitle} · {o.createdAt}
                          </div>
                        </td>
                        <td className="mono-caps tabular" style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ color: '#00ff1f' }}>${o.amountUsd} USD</div>
                          <div style={{ fontSize: '0.72rem', opacity: 0.78 }}>
                            {o.cryptoAmount} {o.cryptoSymbol}
                          </div>
                        </td>
                        <td className="mono-caps" style={{ padding: '0.8rem 0.5rem', fontSize: '0.72rem' }}>
                          {o.txHash.slice(0, 12)}...{o.txHash.slice(-6)}
                        </td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span
                              className="mono-caps"
                              style={{ color: o.status === 'Confirmed' ? '#00ff1f' : '#f1f1ee' }}
                            >
                              {o.status}
                            </span>
                            {o.status !== 'Confirmed' && (
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(o.id, 'Confirmed')}
                                className="mono-caps"
                                style={{ background: '#00ff1f', color: '#0d0d0d', border: 'none', padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                              >
                                Approve
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'quizzes' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              <form
                onSubmit={handleAddQuestion}
                style={{ border: '1px solid rgba(241,241,238,0.3)', background: '#141413', padding: '1.2rem' }}
              >
                <div className="mono-caps" style={{ color: '#00ff1f', marginBottom: '0.9rem' }}>
                  + Add New Quiz Question
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <select
                    value={quizCourseId}
                    onChange={(e) => setQuizCourseId(e.target.value)}
                    style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.roomCode} — {c.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={qPrompt}
                    onChange={(e) => setQPrompt(e.target.value)}
                    placeholder="Question prompt..."
                    style={{ padding: '0.6rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  />
                  <input
                    type="text"
                    required
                    value={qOpt0}
                    onChange={(e) => setQOpt0(e.target.value)}
                    placeholder="Option 01"
                    style={{ padding: '0.55rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  />
                  <input
                    type="text"
                    required
                    value={qOpt1}
                    onChange={(e) => setQOpt1(e.target.value)}
                    placeholder="Option 02"
                    style={{ padding: '0.55rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  />
                  <input
                    type="text"
                    value={qOpt2}
                    onChange={(e) => setQOpt2(e.target.value)}
                    placeholder="Option 03"
                    style={{ padding: '0.55rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  />
                  <input
                    type="text"
                    value={qOpt3}
                    onChange={(e) => setQOpt3(e.target.value)}
                    placeholder="Option 04"
                    style={{ padding: '0.55rem', background: '#0d0d0d', color: '#f1f1ee', border: '1px solid rgba(241,241,238,0.3)' }}
                  />
                  <label className="mono-caps" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span>Correct Option:</span>
                    <select
                      value={qCorrect}
                      onChange={(e) => setQCorrect(Number(e.target.value))}
                      style={{ padding: '0.4rem', background: '#0d0d0d', color: '#00ff1f', border: '1px solid rgba(241,241,238,0.3)' }}
                    >
                      <option value={0}>01</option>
                      <option value={1}>02</option>
                      <option value={2}>03</option>
                      <option value={3}>04</option>
                    </select>
                  </label>
                  <button type="submit" className="neon-action-btn mono-caps">
                    Add Question to Quiz ↗
                  </button>
                </div>
              </form>

              <div>
                <div className="mono-caps" style={{ marginBottom: '0.85rem', color: 'rgba(241,241,238,0.75)' }}>
                  Student Quiz Attempts ({quizAttempts.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {quizAttempts.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        padding: '0.85rem 1rem',
                        border: '1px solid rgba(241,241,238,0.2)',
                        background: '#141413',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <div>{a.courseTitle}</div>
                        <div className="mono-caps" style={{ fontSize: '0.72rem', color: 'rgba(241,241,238,0.6)' }}>
                          {a.studentEmail} · {a.completedAt}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className="mono-caps tabular" style={{ color: a.passed ? '#00ff1f' : '#f1f1ee', fontSize: '1.1rem' }}>
                          {a.percent}% ({a.score}/{a.total})
                        </div>
                        <div className="mono-caps" style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                          {a.passed ? 'PASSED' : 'RETRY'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
