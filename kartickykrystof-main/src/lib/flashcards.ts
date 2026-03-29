export type ImageSide = "front" | "back";

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  imageUrl?: string;
  imageSide?: ImageSide;
  deckId?: string;
  nextReview: number;
  interval: number;
  ease: number;
  createdAt: number;
}

export interface Deck {
  id: string;
  name: string;
  color: string;
  createdAt: number;
  isPublic?: boolean;
}

export interface ReviewLog {
  cardId: string;
  difficulty: "easy" | "medium" | "hard";
  timestamp: number;
}

const STORAGE_KEY = "flashcards_v1";
const DECKS_KEY = "flashcards_decks_v1";
const REVIEW_LOG_KEY = "flashcards_review_log_v1";

const DECK_COLORS = [
  "174 72% 50%",  // teal (primary)
  "262 60% 55%",  // purple
  "340 65% 55%",  // pink
  "38 92% 55%",   // amber
  "142 60% 45%",  // green
  "210 70% 55%",  // blue
  "15 75% 55%",   // orange
  "290 50% 55%",  // violet
];

export function getNextDeckColor(decks: Deck[]): string {
  return DECK_COLORS[decks.length % DECK_COLORS.length];
}

export function loadCards(): Flashcard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCards(cards: Flashcard[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function loadDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(DECKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDecks(decks: Deck[]): void {
  localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
}

export function loadReviewLog(): ReviewLog[] {
  try {
    const raw = localStorage.getItem(REVIEW_LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveReviewLog(log: ReviewLog[]): void {
  localStorage.setItem(REVIEW_LOG_KEY, JSON.stringify(log));
}

export function logReview(cardId: string, difficulty: "easy" | "medium" | "hard"): void {
  const log = loadReviewLog();
  log.push({ cardId, difficulty, timestamp: Date.now() });
  // Keep last 90 days only
  const cutoff = Date.now() - 90 * 86400000;
  saveReviewLog(log.filter((l) => l.timestamp > cutoff));
}

export function createDeck(name: string, color: string): Deck {
  return { id: crypto.randomUUID(), name, color, createdAt: Date.now() };
}

export function createCard(question: string, answer: string, imageUrl?: string, imageSide?: ImageSide, deckId?: string): Flashcard {
  return {
    id: crypto.randomUUID(),
    question,
    answer,
    imageUrl: imageUrl || undefined,
    imageSide: imageSide || "front",
    deckId: deckId || undefined,
    nextReview: Date.now(),
    interval: 0,
    ease: 2.5,
    createdAt: Date.now(),
  };
}

export function reviewCard(card: Flashcard, difficulty: "easy" | "medium" | "hard"): Flashcard {
  const now = Date.now();
  const DAY = 86400000;

  let newInterval: number;
  let newEase = card.ease;

  switch (difficulty) {
    case "easy":
      newEase = Math.min(card.ease + 0.15, 3.0);
      newInterval = card.interval === 0 ? 3 : Math.ceil(card.interval * newEase);
      break;
    case "medium":
      newInterval = card.interval === 0 ? 1 : Math.ceil(card.interval * 1.2);
      break;
    case "hard":
      newEase = Math.max(card.ease - 0.2, 1.3);
      newInterval = card.interval === 0 ? 0.25 : Math.max(1, Math.ceil(card.interval * 0.5));
      break;
  }

  return {
    ...card,
    interval: newInterval,
    ease: newEase,
    nextReview: now + newInterval * DAY,
  };
}

export function getDueCards(cards: Flashcard[], deckId?: string): Flashcard[] {
  const now = Date.now();
  return cards
    .filter((c) => c.nextReview <= now && (!deckId || c.deckId === deckId))
    .sort((a, b) => a.nextReview - b.nextReview);
}

// Stats helpers
export function getStatsForPeriod(log: ReviewLog[], days: number) {
  const cutoff = Date.now() - days * 86400000;
  const filtered = log.filter((l) => l.timestamp > cutoff);
  const total = filtered.length;
  const easy = filtered.filter((l) => l.difficulty === "easy").length;
  const medium = filtered.filter((l) => l.difficulty === "medium").length;
  const hard = filtered.filter((l) => l.difficulty === "hard").length;
  const successRate = total > 0 ? Math.round(((easy + medium) / total) * 100) : 0;

  return { total, easy, medium, hard, successRate };
}

export function getDailyReviewCounts(log: ReviewLog[], days: number): { date: string; count: number }[] {
  const result: { date: string; count: number }[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const count = log.filter((l) => {
      const ld = new Date(l.timestamp).toISOString().split("T")[0];
      return ld === dateStr;
    }).length;
    result.push({ date: dateStr, count });
  }

  return result;
}

export function getCurrentStreak(log: ReviewLog[]): number {
  if (log.length === 0) return 0;
  const now = new Date();
  let streak = 0;

  for (let i = 0; i <= 90; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const hasReview = log.some((l) => new Date(l.timestamp).toISOString().split("T")[0] === dateStr);
    if (hasReview) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  return streak;
}

export function parseCSV(text: string): { question: string; answer: string; imageUrl?: string }[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const results: { question: string; answer: string; imageUrl?: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let parts = line.split("\t");
    if (parts.length < 2) {
      parts = parseCSVLine(line);
    }
    if (parts.length >= 2) {
      const question = parts[0].trim();
      const answer = parts[1].trim();
      const imageUrl = parts[2]?.trim() || undefined;
      if (question && answer) {
        results.push({ question, answer, imageUrl });
      }
    }
  }

  return results;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

/**
 * Shuffles an array using Fisher-Yates algorithm
 * Returns a new shuffled array without modifying the original
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
