import { useState, useEffect } from "react";
import type { Flashcard } from "@/lib/flashcards";
import { shuffleArray } from "@/lib/flashcards";
import { RotateCcw } from "lucide-react";

interface Props {
  cards: Flashcard[];
  onComplete?: () => void;
}

interface Card {
  id: string;
  content: string;
  type: "question" | "answer";
  original: Flashcard;
  matched: boolean;
}

export default function ConnectPairsGame({ cards, onComplete }: Props) {
  const [gameCards, setGameCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // Initialize game with up to 8 cards (16 tiles for 4x4)
    const selectedCards = cards.slice(0, 8);
    const gameCardsPairs: Card[] = [];

    selectedCards.forEach((card, index) => {
      gameCardsPairs.push({
        id: `q${index}`,
        content: card.question,
        type: "question",
        original: card,
        matched: false,
      });
      gameCardsPairs.push({
        id: `a${index}`,
        content: card.answer,
        type: "answer",
        original: card,
        matched: false,
      });
    });

    // Shuffle the cards
    const shuffled = shuffleArray(gameCardsPairs);
    setGameCards(shuffled);
    setFlipped(new Set());
    setMatched(new Set());
    setMoves(0);
    setCompleted(false);
  }, [cards]);

  useEffect(() => {
    if (matched.size === gameCards.length && gameCards.length > 0) {
      setCompleted(true);
      onComplete?.();
    }
  }, [matched, gameCards.length, onComplete]);

  const handleCardClick = (cardId: string) => {
    if (matched.has(cardId) || flipped.has(cardId) || completed) return;

    const newFlipped = new Set(flipped);
    newFlipped.add(cardId);
    setFlipped(newFlipped);

    // Check if we have 2 flipped cards
    if (newFlipped.size === 2) {
      const flippedArray = Array.from(newFlipped);
      const card1 = gameCards.find((c) => c.id === flippedArray[0]);
      const card2 = gameCards.find((c) => c.id === flippedArray[1]);

      if (card1 && card2) {
        setMoves((m) => m + 1);

        // Check if they match (same original card, different type)
        if (
          card1.original.id === card2.original.id &&
          card1.type !== card2.type
        ) {
          // Match found
          setTimeout(() => {
            setMatched((m) => new Set([...m, flippedArray[0], flippedArray[1]]));
            setFlipped(new Set());
          }, 500);
        } else {
          // No match
          setTimeout(() => {
            setFlipped(new Set());
          }, 1000);
        }
      }
    }
  };

  const handleReset = () => {
    const selectedCards = cards.slice(0, 8);
    const gameCardsPairs: Card[] = [];

    selectedCards.forEach((card, index) => {
      gameCardsPairs.push({
        id: `q${index}`,
        content: card.question,
        type: "question",
        original: card,
        matched: false,
      });
      gameCardsPairs.push({
        id: `a${index}`,
        content: card.answer,
        type: "answer",
        original: card,
        matched: false,
      });
    });

    const shuffled = shuffleArray(gameCardsPairs);
    setGameCards(shuffled);
    setFlipped(new Set());
    setMatched(new Set());
    setMoves(0);
    setCompleted(false);
  };

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      {/* Stats */}
      <div className="w-full flex gap-3 justify-center">
        <div className="liquid-glass-subtle rounded-xl px-4 py-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Moves
          </p>
          <p className="text-lg font-bold text-primary">{moves}</p>
        </div>
        <div className="liquid-glass-subtle rounded-xl px-4 py-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Matched
          </p>
          <p className="text-lg font-bold text-success">
            {matched.size / 2}/{gameCards.length / 2}
          </p>
        </div>
      </div>

      {/* Game Grid */}
      <div className="w-full max-w-sm">
        <div className="grid grid-cols-4 gap-2">
          {gameCards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`aspect-square rounded-lg font-medium text-xs p-2 text-center transition-all duration-300 flex flex-col items-center justify-center overflow-hidden ${
                matched.has(card.id)
                  ? "bg-success/20 text-success line-through opacity-50"
                  : flipped.has(card.id)
                  ? "liquid-glass text-foreground"
                  : "liquid-glass-subtle text-muted-foreground hover:text-foreground"
              } active:scale-95 transition-transform`}
              disabled={matched.has(card.id) || completed}
            >
              {flipped.has(card.id) || matched.has(card.id) ? (
                <>
                  {card.type === "question" && card.original.imageUrl ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <img src={card.original.imageUrl} alt="" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <span className="line-clamp-3 break-words text-[10px] w-full">
                      {card.content}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">?</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Completion Message */}
      {completed && (
        <div className="flex flex-col items-center gap-4 animate-slide-up">
          <div className="text-center">
            <p className="text-lg font-semibold text-foreground">
              Perfect! 🎉
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Completed in {moves} moves
            </p>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 active:scale-95 transition-transform liquid-btn"
          >
            <RotateCcw size={16} />
            Play Again
          </button>
        </div>
      )}

      {/* Reset Button (always visible) */}
      {!completed && (
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 text-muted-foreground hover:bg-muted active:scale-95 transition-transform liquid-btn"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      )}
    </div>
  );
}
