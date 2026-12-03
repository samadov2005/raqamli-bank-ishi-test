export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareQuizQuestions(
  questions,
  { shuffleQuestions = true, shuffleOptions = true } = {}
) {
  const ordered = shuffleQuestions ? shuffleArray(questions) : [...questions];
  return ordered.map((q) => {
    const taggedOptions = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));
    const finalOptions = shuffleOptions ? shuffleArray(taggedOptions) : taggedOptions;
    const correctIndex = finalOptions.findIndex((o) => o.isCorrect);
    return {
      ...q,
      shuffledOptions: finalOptions.map((o) => o.text),
      shuffledCorrectIndex: correctIndex,
    };
  });
}

export function chunkQuestions(questions, chunkSize) {
  const size = Math.max(1, Math.min(questions.length, Number(chunkSize) || 10));
  const chunks = [];
  for (let i = 0; i < questions.length; i += size) {
    chunks.push({
      index: chunks.length + 1,
      start: i + 1,
      end: Math.min(i + size, questions.length),
      questions: questions.slice(i, i + size),
    });
  }
  return chunks;
}

const STORAGE_KEY = 'raqamli_bank_ishi_progress_v1';

export const defaultProgress = {
  masteredIds: [],
  mistakeIds: [],
  starredIds: [],
  partStats: {},
  chunkSize: 10,
  theme: 'dark',
  shuffleQuestions: true,
  shuffleOptions: true,
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw);
    return {
      ...defaultProgress,
      ...parsed,
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      mistakeIds: Array.isArray(parsed.mistakeIds) ? parsed.mistakeIds : [],
      starredIds: Array.isArray(parsed.starredIds) ? parsed.starredIds : [],
      partStats: parsed.partStats && typeof parsed.partStats === 'object' ? parsed.partStats : {},
    };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
