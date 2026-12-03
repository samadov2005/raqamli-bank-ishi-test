import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Flame,
  Star,
  RotateCcw,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import { prepareQuizQuestions } from '../utils/quizUtils';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizRunner({
  title,
  rawQuestions,
  partKey,
  shuffleQuestions,
  shuffleOptions,
  starredIds,
  onToggleStar,
  onRecordAnswer,
  onCompletePart,
  onNextPart,
  hasNextPart,
  onBack,
}) {
  const [questions, setQuestions] = useState(() =>
    prepareQuizQuestions(rawQuestions, { shuffleQuestions, shuffleOptions })
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const restart = useCallback(
    (customSubset = null) => {
      const source = customSubset || rawQuestions;
      setQuestions(prepareQuizQuestions(source, { shuffleQuestions, shuffleOptions }));
      setCurrentIndex(0);
      setSelectedOption(null);
      setAnswers([]);
      setStreak(0);
      setFinished(false);
    },
    [rawQuestions, shuffleQuestions, shuffleOptions]
  );

  const currentQ = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === currentQ?.shuffledCorrectIndex;

  const handleSelect = useCallback(
    (optIdx) => {
      if (isAnswered || !currentQ) return;
      setSelectedOption(optIdx);
      const correct = optIdx === currentQ.shuffledCorrectIndex;
      setStreak((prev) => (correct ? prev + 1 : 0));
      setAnswers((prev) => [
        ...prev,
        {
          question: currentQ,
          selectedIndex: optIdx,
          correct,
        },
      ]);
      onRecordAnswer(currentQ.id, correct);
    },
    [isAnswered, currentQ, onRecordAnswer]
  );

  const handleNext = useCallback(() => {
    if (!isAnswered) return;
    if (currentIndex + 1 >= questions.length) {
      const correctCount = answers.filter((a) => a.correct).length;
      if (partKey) {
        onCompletePart(partKey, correctCount, questions.length);
      }
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  }, [isAnswered, currentIndex, questions.length, answers, partKey, onCompletePart]);

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e) => {
      if (['1', '2', '3', '4'].includes(e.key) && !isAnswered) {
        const idx = Number(e.key) - 1;
        if (idx < (currentQ?.shuffledOptions?.length || 0)) {
          handleSelect(idx);
        }
      } else if ((e.key === 'Enter' || e.key === 'ArrowRight') && isAnswered) {
        e.preventDefault();
        handleNext();
      } else if (e.key.toLowerCase() === 'm' && currentQ) {
        onToggleStar(currentQ.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, isAnswered, currentQ, handleSelect, handleNext, onToggleStar]);

  if (!questions.length) {
    return (
      <div className="quiz-container card" style={{ textAlign: 'center', padding: 40 }}>
        <p style={{ marginBottom: 16 }}>Bu bo‘limda hozircha savollar yo‘q.</p>
        <button className="btn-primary" onClick={onBack}>
          <ArrowLeft size={16} /> Bosh sahifaga qaytish
        </button>
      </div>
    );
  }

  if (finished) {
    const correctCount = answers.filter((a) => a.correct).length;
    const percent = Math.round((correctCount / questions.length) * 100);
    const wrongAnswers = answers.filter((a) => !a.correct);

    return (
      <div className="quiz-container">
        <div className="card results-summary">
          <div className={`score-circle ${percent >= 80 ? 'high' : ''}`}>
            <span className="score-big">{percent}%</span>
            <span className="score-sub">
              {correctCount}/{questions.length}
            </span>
          </div>
          <h2 className="hero-title" style={{ marginBottom: 6 }}>
            {percent === 100
              ? 'Mukammal natija!'
              : percent >= 80
              ? 'Ajoyib natija!'
              : 'Yaxshi urinish! Xatolarni ko‘rib chiqing'}
          </h2>
          <p className="hero-desc">
            {title} • {wrongAnswers.length === 0 ? 'Barcha savollar to‘g‘ri yechildi.' : `${wrongAnswers.length} ta xato aniqlandi.`}
          </p>

          <div className="quick-actions" style={{ justifyContent: 'center' }}>
            {wrongAnswers.length > 0 && (
              <button
                className="btn-primary"
                onClick={() => restart(wrongAnswers.map((w) => w.question))}
              >
                <AlertTriangle size={16} /> Xatolarni qayta ishlash ({wrongAnswers.length})
              </button>
            )}
            <button className="btn-secondary" onClick={() => restart()}>
              <RotateCcw size={16} /> Yangi random test
            </button>
            {hasNextPart && (
              <button className="btn-success" onClick={onNextPart}>
                Keyingi qism <ArrowRight size={16} />
              </button>
            )}
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Bosh sahifa
            </button>
          </div>
        </div>

        {wrongAnswers.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <h3 className="section-title" style={{ marginBottom: 12 }}>
              Xato qilingan savollar va to‘g‘ri javoblar
            </h3>
            {wrongAnswers.map(({ question, selectedIndex }) => (
              <div key={question.id} className="study-item">
                <div className="question-top" style={{ marginBottom: 8 }}>
                  <span className="q-id-tag">Savol #{question.id}</span>
                </div>
                <p style={{ fontWeight: 600, marginBottom: 10 }}>{question.question}</p>
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 9,
                    background: 'var(--danger-soft)',
                    border: '1px solid var(--danger-border)',
                    fontSize: '0.88rem',
                    marginBottom: 8,
                  }}
                >
                  <strong>Sizning javobingiz:</strong> {question.shuffledOptions[selectedIndex]}
                </div>
                <div className="study-correct-box">
                  <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <span style={{ color: 'var(--success)', fontWeight: 700 }}>To‘g‘ri javob: </span>
                    {question.shuffledOptions[question.shuffledCorrectIndex]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const isStarred = starredIds.includes(currentQ.id);
  const progressPct = Math.round(((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <button className="pill-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Ortga
        </button>
        <div className="quiz-meta">
          <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{title}</span>
          <span className="part-badge">
            {currentIndex + 1} / {questions.length}
          </span>
          {streak >= 2 && (
            <span className="streak-badge">
              <Flame size={14} /> {streak} ketma-ket
            </span>
          )}
        </div>
      </div>

      <div className="progress-track" style={{ marginBottom: 18 }}>
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="question-card">
        <div className="question-top">
          <span className="q-id-tag">Savol #{currentQ.id}</span>
          <button
            className={`star-btn ${isStarred ? 'starred' : ''}`}
            onClick={() => onToggleStar(currentQ.id)}
            title="Sevimlilarga qo‘shish (M)"
          >
            <Star size={15} fill={isStarred ? 'currentColor' : 'none'} />
            {isStarred ? 'Saqlangan' : 'Belgilash'}
          </button>
        </div>

        <h2 className="question-text">{currentQ.question}</h2>

        <div className="options-list">
          {currentQ.shuffledOptions.map((optText, idx) => {
            let cls = 'option-btn';
            if (isAnswered) {
              if (idx === currentQ.shuffledCorrectIndex) {
                cls += ' correct';
              } else if (idx === selectedOption) {
                cls += ' wrong';
              } else {
                cls += ' dimmed';
              }
            }
            return (
              <button
                key={idx}
                className={cls}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
              >
                <span className="option-letter">{LETTERS[idx]}</span>
                <span style={{ flex: 1 }}>{optText}</span>
                {isAnswered && idx === currentQ.shuffledCorrectIndex && (
                  <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0 }} />
                )}
                {isAnswered && idx === selectedOption && idx !== currentQ.shuffledCorrectIndex && (
                  <XCircle size={20} color="var(--danger)" style={{ flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className={`feedback-bar ${isCorrect ? 'correct' : 'wrong'}`}>
            <div className="feedback-msg">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={20} color="var(--success)" />
                  <span>To‘g‘ri! Yodlanganlar qatoriga qo‘shildi.</span>
                </>
              ) : (
                <>
                  <XCircle size={20} color="var(--danger)" />
                  <span>Noto‘g‘ri! To‘g‘ri javob yashil bilan belgilandi.</span>
                </>
              )}
            </div>
            <button className="btn-primary" onClick={handleNext}>
              {currentIndex + 1 >= questions.length ? (
                <>
                  Natijani ko‘rish <Trophy size={16} />
                </>
              ) : (
                <>
                  Keyingi savol <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <p className="kbd-hint">
        Tezkor tugmalar: <strong>1–4</strong> javob tanlash • <strong>Enter</strong> keyingi savol •{' '}
        <strong>M</strong> savolni belgilash
      </p>
    </div>
  );
}
