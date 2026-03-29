import { useState } from "react";
import type { Flashcard } from "@/lib/flashcards";
import { ChevronRight, RotateCcw } from "lucide-react";

interface Props {
  cards: Flashcard[];
  onCardReviewed?: (card: Flashcard) => void;
  onComplete?: () => void;
}

export default function QuickRecapView({ cards, onCardReviewed, onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentCard = cards[currentIndex] ?? null;
  const progress = `${currentIndex + 1}/${cards.length}`;

  const handleFlip = () => setFlipped((f) => !f);

  const handleNext = () => {
    onCardReviewed?.(currentCard!);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
    } else {
      onComplete?.();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setFlipped(false);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setFlipped(false);
  };

  if (!currentCard) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mb-4">
          <span className="text-3xl">🎉</span>
        </div>
        <p className="text-foreground font-medium">All done!</p>
        <p className="text-muted-foreground text-sm mt-1">
          You've gone through all {cards.length} cards
        </p>
        <button
          onClick={handleReset}
          className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 active:scale-95 transition-transform liquid-btn"
        >
          <RotateCcw size={16} />
          Start Over
        </button>
      </div>
    );
  }

  const showOnFront = currentCard.imageUrl && (currentCard.imageSide ?? "front") === "front";
  const showOnBack = currentCard.imageUrl && (currentCard.imageSide ?? "front") === "back";

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      {/* Progress Bar */}
      <div className="w-full max-w-sm">
        <div className="flex justify-between items-center mb-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
            Progress
          </p>
          <p className="text-xs font-bold text-primary">{progress}</p>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-purple-500 transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div
        className="perspective w-full max-w-sm aspect-[3/4] cursor-pointer select-none"
        onClick={handleFlip}
      >
        <div
          className={`relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden liquid-glass rounded-3xl flex flex-col items-center justify-center p-6 text-center overflow-hidden">
            {showOnFront && (
              <div className="w-full flex-1 mb-4 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                <img src={currentCard.imageUrl} alt="" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                Question
              </span>
              {currentCard.question && (
                <p className="text-lg font-semibold leading-relaxed text-foreground line-clamp-3">
                  {currentCard.question}
                </p>
              )}
              {!currentCard.question && showOnFront && (
                <p className="text-sm text-muted-foreground">What is this?</p>
              )}
              <span className="mt-2 text-xs text-muted-foreground">Tap to reveal</span>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 liquid-glass rounded-3xl flex flex-col items-center justify-center p-6 text-center border-primary/20 overflow-hidden">
            {showOnBack && (
              <div className="w-full flex-1 mb-4 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                <img src={currentCard.imageUrl} alt="" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-primary">
                Answer
              </span>
              {currentCard.answer && (
                <p className="text-lg font-semibold leading-relaxed text-foreground line-clamp-3">
                  {currentCard.answer}
                </p>
              )}
              {!currentCard.answer && showOnBack && (
                <p className="text-sm text-muted-foreground">👆 Here it is</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 w-full max-w-sm animate-slide-up">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="flex-1 py-3 rounded-xl font-medium text-sm bg-muted/50 text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-transform liquid-btn"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className="flex-1 py-3 rounded-xl font-medium text-sm bg-primary/20 text-primary hover:bg-primary/30 active:scale-95 transition-transform liquid-btn flex items-center justify-center gap-2"
        >
          {currentIndex < cards.length - 1 ? (
            <>
              Next <ChevronRight size={16} />
            </>
          ) : (
            "Done"
          )}
        </button>
      </div>
    </div>
  );
}
