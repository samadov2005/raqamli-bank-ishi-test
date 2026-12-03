import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Play,
  Layers,
  ListChecks,
  AlertCircle,
  Star,
  Sun,
  Moon,
  Shuffle,
  RotateCcw,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react';
import quizData from './data/questions.json';
import {
  chunkQuestions,
  loadProgress,
  saveProgress,
  defaultProgress,
} from './utils/quizUtils';
import QuizRunner from './components/QuizRunner';
import FlashcardRunner from './components/FlashcardRunner';
import StudyListView from './components/StudyListView';

const PRESET_SIZES = [10, 15, 20, 25, 30, 50];

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [activeView, setActiveView] = useState({ type: 'home' });
  const [customSizeInput, setCustomSizeInput] = useState(String(progress.chunkSize || 10));

  const allQuestions = quizData.questions;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.theme);
    saveProgress(progress);
  }, [progress]);

  const parts = useMemo(
    () => chunkQuestions(allQuestions, progress.chunkSize),
    [allQuestions, progress.chunkSize]
  );

  const handleSizeChange = (size) => {
    const clamped = Math.max(1, Math.min(allQuestions.length, Number(size) || 10));
    setCustomSizeInput(String(clamped));
    setProgress((prev) => ({ ...prev, chunkSize: clamped }));
  };

  const handleToggleStar = useCallback((qId) => {
    setProgress((prev) => {
      const exists = prev.starredIds.includes(qId);
      const starredIds = exists
        ? prev.starredIds.filter((id) => id !== qId)
        : [...prev.starredIds, qId];
      return { ...prev, starredIds };
    });
  }, []);

  const handleRecordAnswer = useCallback((qId, isCorrect) => {
    setProgress((prev) => {
      let masteredIds = prev.masteredIds;
      let mistakeIds = prev.mistakeIds;

      if (isCorrect) {
        if (!masteredIds.includes(qId)) {
          masteredIds = [...masteredIds, qId];
        }
        if (mistakeIds.includes(qId)) {
          mistakeIds = mistakeIds.filter((id) => id !== qId);
        }
      } else {
        if (!mistakeIds.includes(qId)) {
          mistakeIds = [...mistakeIds, qId];
        }
      }
      return { ...prev, masteredIds, mistakeIds };
    });
  }, []);

  const handleCompletePart = useCallback((partKey, score, total) => {
    setProgress((prev) => {
      const existing = prev.partStats[partKey];
      const bestScore = existing ? Math.max(existing.bestScore, score) : score;
      return {
        ...prev,
        partStats: {
          ...prev.partStats,
          [partKey]: {
            bestScore,
            lastScore: score,
            total,
            attempts: (existing?.attempts || 0) + 1,
          },
        },
      };
    });
  }, []);

  const resetAllProgress = () => {
    if (window.confirm('Barcha yodlash natijalari va xatolar tarixini tozalashni xohlaysizmi?')) {
      setProgress({ ...defaultProgress, theme: progress.theme });
      setCustomSizeInput('10');
    }
  };

  const masteredCount = progress.masteredIds.length;
  const totalCount = allQuestions.length;
  const overallPct = Math.round((masteredCount / totalCount) * 100);

  const mistakeQuestions = useMemo(
    () => allQuestions.filter((q) => progress.mistakeIds.includes(q.id)),
    [allQuestions, progress.mistakeIds]
  );

  const starredQuestions = useMemo(
    () => allQuestions.filter((q) => progress.starredIds.includes(q.id)),
    [allQuestions, progress.starredIds]
  );

  const openPart = (part, mode) => {
    const partKey = `${progress.chunkSize}_${part.index}`;
    setActiveView({
      type: mode,
      title: `Qism #${part.index} (${part.start}–${part.end})`,
      questions: part.questions,
      partKey,
      partIndex: part.index,
    });
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand" onClick={() => setActiveView({ type: 'home' })}>
          <div className="brand-icon">
            <GraduationCap size={23} />
          </div>
          <div>
            <div className="brand-title">Raqamli Bank Ishi</div>
            <div className="brand-sub">300 ta test • Tezkor yodlash platformasi</div>
          </div>
        </div>

        <div className="nav-actions">
          <button
            className={`pill-btn ${activeView.type === 'study-all' ? 'active' : ''}`}
            onClick={() =>
              setActiveView({
                type: 'study-all',
                title: 'Barcha 300 ta savol (Konspekt)',
                questions: allQuestions,
              })
            }
          >
            <BookOpen size={15} /> Barcha savollar
          </button>

          <button
            className="pill-btn danger"
            onClick={() =>
              setActiveView({
                type: 'quiz',
                title: 'Xato qilingan savollar',
                questions: mistakeQuestions,
              })
            }
          >
            <AlertCircle size={15} /> Xatolar
            <span className="badge-count">{progress.mistakeIds.length}</span>
          </button>

          <button
            className="pill-btn warning"
            onClick={() =>
              setActiveView({
                type: 'quiz',
                title: 'Saqlangan savollar',
                questions: starredQuestions,
              })
            }
          >
            <Star size={15} /> Saqlangan
            <span className="badge-count">{progress.starredIds.length}</span>
          </button>

          <button
            className="pill-btn"
            onClick={() =>
              setProgress((p) => ({
                ...p,
                theme: p.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            title="Mavzuni almashtirish"
          >
            {progress.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {activeView.type === 'home' && (
        <>
          <section className="hero-grid">
            <div className="card">
              <h1 className="hero-title">Yodlash va Test Platformasi</h1>
              <p className="hero-desc">
                Savollar va javob variantlari har safar tasodifiy (random) tartibda chiqadi. Javob
                tanlaganingizda to‘g‘ri javob darhol yashil rangda ko‘rsatiladi.
              </p>

              <div className="stats-row">
                <span>
                  Yodlangan savollar: <strong>{masteredCount}</strong> / {totalCount}
                </span>
                <span>{overallPct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${overallPct}%` }} />
              </div>

              <div className="quick-actions">
                <button
                  className="btn-primary"
                  onClick={() =>
                    setActiveView({
                      type: 'quiz',
                      title: `Tezkor tasodifiy test (${progress.chunkSize} ta)`,
                      questions: [...allQuestions]
                        .sort(() => Math.random() - 0.5)
                        .slice(0, progress.chunkSize),
                    })
                  }
                >
                  <Shuffle size={16} /> Tezkor {progress.chunkSize} ta random test
                </button>

                {mistakeQuestions.length > 0 && (
                  <button
                    className="btn-secondary"
                    onClick={() =>
                      setActiveView({
                        type: 'quiz',
                        title: 'Xatolarni takrorlash',
                        questions: mistakeQuestions,
                      })
                    }
                  >
                    <AlertCircle size={16} color="var(--danger)" /> Xatolarni yechish (
                    {mistakeQuestions.length})
                  </button>
                )}

                <button className="btn-secondary" onClick={resetAllProgress}>
                  <RotateCcw size={15} /> Progressni tozalash
                </button>
              </div>
            </div>

            <div className="card settings-box">
              <div className="settings-label">Har bir qismdagi testlar soni</div>
              <div className="chip-group">
                {PRESET_SIZES.map((sz) => (
                  <button
                    key={sz}
                    className={`chip ${progress.chunkSize === sz ? 'selected' : ''}`}
                    onClick={() => handleSizeChange(sz)}
                  >
                    {sz} ta
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={totalCount}
                  className="custom-size-input"
                  value={customSizeInput}
                  onChange={(e) => {
                    setCustomSizeInput(e.target.value);
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val >= 1 && val <= totalCount) {
                      setProgress((p) => ({ ...p, chunkSize: val }));
                    }
                  }}
                  title="O‘zingiz xohlagan sonni kiriting"
                />
              </div>

              <div className="settings-label" style={{ marginTop: 4 }}>
                Randomizatsiya sozlamalari
              </div>

              <div className="toggle-row">
                <span>Savollar tartibi random</span>
                <button
                  className={`switch ${progress.shuffleQuestions ? 'on' : ''}`}
                  onClick={() =>
                    setProgress((p) => ({ ...p, shuffleQuestions: !p.shuffleQuestions }))
                  }
                >
                  <span className="switch-knob" />
                </button>
              </div>

              <div className="toggle-row">
                <span>Javob variantlari random</span>
                <button
                  className={`switch ${progress.shuffleOptions ? 'on' : ''}`}
                  onClick={() =>
                    setProgress((p) => ({ ...p, shuffleOptions: !p.shuffleOptions }))
                  }
                >
                  <span className="switch-knob" />
                </button>
              </div>
            </div>
          </section>

          <section>
            <div className="section-header">
              <h2 className="section-title">
                Qismlar ({parts.length} ta qism • har birida {progress.chunkSize} tadan)
              </h2>
            </div>

            <div className="parts-grid">
              {parts.map((part) => {
                const partKey = `${progress.chunkSize}_${part.index}`;
                const stat = progress.partStats[partKey];
                const partMastered = part.questions.filter((q) =>
                  progress.masteredIds.includes(q.id)
                ).length;
                const pct = Math.round((partMastered / part.questions.length) * 100);
                const isPerfect = stat && stat.bestScore === part.questions.length;

                return (
                  <div
                    key={part.index}
                    className={`part-card ${partMastered === part.questions.length ? 'completed' : ''}`}
                  >
                    <div className="part-top">
                      <div>
                        <div className="part-num">Qism #{part.index}</div>
                        <div className="part-range">
                          Savollar: {part.start}–{part.end} ({part.questions.length} ta)
                        </div>
                      </div>
                      {stat ? (
                        <span className={`part-badge ${isPerfect ? 'perfect' : ''}`}>
                          {isPerfect && <CheckCircle2 size={12} style={{ marginRight: 3, verticalAlign: '-1px' }} />}
                          Eng yaxshi: {stat.bestScore}/{part.questions.length}
                        </span>
                      ) : (
                        <span className="part-badge">{pct}%</span>
                      )}
                    </div>

                    <div className="progress-track" style={{ height: 7, margin: '2px 0' }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>

                    <div className="part-actions">
                      <button
                        className="part-btn primary"
                        onClick={() => openPart(part, 'quiz')}
                      >
                        <Play size={14} /> Test
                      </button>
                      <button
                        className="part-btn"
                        onClick={() => openPart(part, 'flashcard')}
                      >
                        <Layers size={14} /> Karta
                      </button>
                      <button
                        className="part-btn"
                        onClick={() => openPart(part, 'study')}
                      >
                        <ListChecks size={14} /> Ro‘yxat
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {activeView.type === 'quiz' && (
        <QuizRunner
          key={`${activeView.title}_${activeView.questions.length}`}
          title={activeView.title}
          rawQuestions={activeView.questions}
          partKey={activeView.partKey}
          shuffleQuestions={progress.shuffleQuestions}
          shuffleOptions={progress.shuffleOptions}
          starredIds={progress.starredIds}
          onToggleStar={handleToggleStar}
          onRecordAnswer={handleRecordAnswer}
          onCompletePart={handleCompletePart}
          hasNextPart={
            Boolean(activeView.partIndex) && activeView.partIndex < parts.length
          }
          onNextPart={() => {
            const next = parts[activeView.partIndex];
            if (next) openPart(next, 'quiz');
          }}
          onBack={() => setActiveView({ type: 'home' })}
        />
      )}

      {activeView.type === 'flashcard' && (
        <FlashcardRunner
          key={`fc_${activeView.title}`}
          title={activeView.title}
          rawQuestions={activeView.questions}
          starredIds={progress.starredIds}
          onToggleStar={handleToggleStar}
          onRecordAnswer={handleRecordAnswer}
          onBack={() => setActiveView({ type: 'home' })}
        />
      )}

      {(activeView.type === 'study' || activeView.type === 'study-all') && (
        <StudyListView
          title={activeView.title}
          questions={activeView.questions}
          masteredIds={progress.masteredIds}
          mistakeIds={progress.mistakeIds}
          starredIds={progress.starredIds}
          onToggleStar={handleToggleStar}
          onStartQuiz={(subset) =>
            setActiveView({
              type: 'quiz',
              title: `${activeView.title} (Test)`,
              questions: subset,
            })
          }
          onBack={() => setActiveView({ type: 'home' })}
        />
      )}
    </div>
  );
}
