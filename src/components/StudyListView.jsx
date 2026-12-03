import { useState, useMemo } from 'react';
import { ArrowLeft, Search, CheckCircle2, Star, Eye, EyeOff } from 'lucide-react';

export default function StudyListView({
  title,
  questions,
  masteredIds,
  mistakeIds,
  starredIds,
  onToggleStar,
  onStartQuiz,
  onBack,
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | unmastered | mistakes | starred
  const [showWrongOptions, setShowWrongOptions] = useState(false);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (filter === 'unmastered' && masteredIds.includes(item.id)) return false;
      if (filter === 'mistakes' && !mistakeIds.includes(item.id)) return false;
      if (filter === 'starred' && !starredIds.includes(item.id)) return false;
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.options.some((opt) => opt.toLowerCase().includes(qLower))
      );
    });
  }, [questions, query, filter, masteredIds, mistakeIds, starredIds]);

  return (
    <div style={{ maxWidth: 920, margin: '0 auto' }}>
      <div className="quiz-header">
        <button className="pill-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Ortga
        </button>
        <div className="quiz-meta">
          <span style={{ fontWeight: 700 }}>{title}</span>
          <span className="part-badge">{filtered.length} ta savol</span>
          <button
            className="pill-btn"
            onClick={() => setShowWrongOptions((s) => !s)}
          >
            {showWrongOptions ? <EyeOff size={15} /> : <Eye size={15} />}
            {showWrongOptions ? 'Chalg‘ituvchilarni yashirish' : 'Barcha variantlarni ko‘rish'}
          </button>
          {filtered.length > 0 && (
            <button className="btn-primary" onClick={() => onStartQuiz(filtered)}>
              Shular bo‘yicha test
            </button>
          )}
        </div>
      </div>

      <div className="search-bar-row">
        <div className="search-input-wrap">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Savol yoki javob matnidan qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="chip-group">
          {[
            { id: 'all', label: 'Barchasi' },
            { id: 'unmastered', label: 'Yodlanmagan' },
            { id: 'mistakes', label: 'Xatolar' },
            { id: 'starred', label: 'Saqlangan' },
          ].map((f) => (
            <button
              key={f.id}
              className={`chip ${filter === f.id ? 'selected' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
          Mos savollar topilmadi.
        </div>
      ) : (
        filtered.map((q) => {
          const isStarred = starredIds.includes(q.id);
          const isMastered = masteredIds.includes(q.id);
          const correctText = q.options[q.correctIndex];
          const wrongOpts = q.options.filter((_, idx) => idx !== q.correctIndex);

          return (
            <div key={q.id} className="study-item">
              <div className="question-top" style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="q-id-tag">#{q.id}</span>
                  {isMastered && (
                    <span className="part-badge perfect">Yodlangan</span>
                  )}
                </div>
                <button
                  className={`star-btn ${isStarred ? 'starred' : ''}`}
                  onClick={() => onToggleStar(q.id)}
                >
                  <Star size={14} fill={isStarred ? 'currentColor' : 'none'} />
                  {isStarred ? 'Saqlangan' : 'Belgilash'}
                </button>
              </div>
              <p style={{ fontWeight: 600, fontSize: '1rem' }}>{q.question}</p>

              <div className="study-correct-box">
                <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{correctText}</span>
              </div>

              {showWrongOptions && (
                <div className="study-wrong-list">
                  {wrongOpts.map((w, i) => (
                    <div key={i}>• {w}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
