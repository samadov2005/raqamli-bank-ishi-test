import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCw,
  Eye,
  Star,
  Shuffle,
} from 'lucide-react';
import { shuffleArray } from '../utils/quizUtils';

export default function FlashcardRunner({
  title,
  rawQuestions,
  starredIds,
  onToggleStar,
  onRecordAnswer,
  onBack,
}) {
  const [queue, setQueue] = useState(() => shuffleArray(rawQuestions));
  const [revealed, setRevealed] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  const currentQ = queue[0];

  const handleMark = useCallback(
    (known) => {
      if (!currentQ) return;
      onRecordAnswer(currentQ.id, known);
      if (known) {
        setDoneCount((c) => c + 1);
        setQueue((prev) => prev.slice(1));
      } else {
        // Put back later in queue for spaced repetition
        setQueue((prev) => {
          const rest = prev.slice(1);
          const insertAt = Math.min(rest.length, 3);
          rest.splice(insertAt, 0, currentQ);
          return rest;
        });
      }
      setRevealed(false);
    },
    [currentQ, onRecordAnswer]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!currentQ) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (revealed && (e.key === '1' || e.key === 'ArrowRight')) {
        handleMark(true);
      } else if (revealed && (e.key === '2' || e.key === 'ArrowLeft')) {
        handleMark(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQ, revealed, handleMark]);

  if (!currentQ) {
    return (
      <div className="quiz-container card results-summary">
        <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 14px' }} />
        <h2 className="hero-title">Flesh-kartalar tugadi!</h2>
        <p className="hero-desc">
          {title} bo‘yicha barcha {rawQuestions.length} ta savolni muvaffaqiyatli ko‘rib chiqdingiz.
        </p>
        <div className="quick-actions" style={{ justifyContent: 'center' }}>
          <button
            className="btn-primary"
            onClick={() => {
              setQueue(shuffleArray(rawQuestions));
              setDoneCount(0);
              setRevealed(false);
            }}
          >
            <Shuffle size={16} /> Qaytadan yodlash
          </button>
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} /> Bosh sahifa
          </button>
        </div>
      </div>
    );
  }

  const isStarred = starredIds.includes(currentQ.id);
  const total = rawQuestions.length;
  const pct = Math.round((doneCount / total) * 100);

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <button className="pill-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Ortga
        </button>
        <div className="quiz-meta">
          <span style={{ fontWeight: 700 }}>{title} • Flesh-karta</span>
          <span className="part-badge">
            Yodlandi: {doneCount} / {total} (Qoldi: {queue.length})
          </span>
        </div>
      </div>

      <div className="progress-track" style={{ marginBottom: 18 }}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="flashcard">
        <div>
          <div className="question-top">
            <span className="q-id-tag">Savol #{currentQ.id}</span>
            <button
              className={`star-btn ${isStarred ? 'starred' : ''}`}
              onClick={() => onToggleStar(currentQ.id)}
            >
              <Star size={15} fill={isStarred ? 'currentColor' : 'none'} />
              {isStarred ? 'Saqlangan' : 'Belgilash'}
            </button>
          </div>
          <h2 className="question-text" style={{ marginBottom: 0 }}>
            {currentQ.question}
          </h2>
        </div>

        {revealed ? (
          <div>
            <div className="flashcard-answer">
              <div className="flashcard-answer-label">To‘g‘ri javob</div>
              {currentQ.options[currentQ.correctIndex]}
            </div>
            <div className="quick-actions" style={{ marginTop: 18, justifyContent: 'space-between' }}>
              <button className="btn-secondary" onClick={() => handleMark(false)}>
                <RotateCw size={16} /> Qiyin, yana ko‘raman (2)
              </button>
              <button className="btn-success" onClick={() => handleMark(true)}>
                <CheckCircle2 size={16} /> Yodladim (1)
              </button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', paddingTop: 12 }}>
            <button className="btn-primary" onClick={() => setRevealed(true)}>
              <Eye size={17} /> Javobni ko‘rish (Space)
            </button>
          </div>
        )}
      </div>

      <p className="kbd-hint">
        <strong>Space</strong> javobni ochish • <strong>1</strong> Yodladim • <strong>2</strong>{' '}
        Keyinroq takrorlash
      </p>
    </div>
  );
}
