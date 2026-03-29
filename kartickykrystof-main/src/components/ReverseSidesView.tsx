import { useState } from "react";
import type { Flashcard } from "@/lib/flashcards";

interface Props {
  card: Flashcard;
  onReview: (difficulty: "easy" | "medium" | "hard") => void;
}

export default function ReverseSidesView({ card, onReview }: Props) {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => setFlipped((f) => !f);

  const handleReview = (d: "easy" | "medium" | "hard") => {
    setFlipped(false);
    setTimeout(() => onReview(d), 300);
  };

  const showOnFront = card.imageUrl && (card.imageSide ?? "front") === "back";
  const showOnBack = card.imageUrl && (card.imageSide ?? "front") === "front";

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      <div
        className="perspective w-full max-w-sm aspect-[3/4] cursor-pointer select-none"
        onClick={handleFlip}
      >
        <div
          className={`relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* Front - Shows Answer */}
          <div className="absolute inset-0 backface-hidden liquid-glass rounded-3xl flex flex-col items-center justify-center p-6 text-center overflow-hidden">
            {showOnFront && (
              <div className="w-full flex-1 mb-4 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                <img src={card.imageUrl} alt="" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                Answer
              </span>
              {card.answer && (
                <p className="text-lg font-semibold leading-relaxed text-foreground line-clamp-3">
                  {card.answer}
                </p>
              )}
              <span className="mt-2 text-xs text-muted-foreground">Tap to reveal question</span>
            </div>
          </div>

          {/* Back - Shows Question */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 liquid-glass rounded-3xl flex flex-col items-center justify-center p-6 text-center border-primary/20 overflow-hidden">
            {showOnBack && (
              <div className="w-full flex-1 mb-4 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                <img src={card.imageUrl} alt="" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-primary">
                Question
              </span>
              {card.question && (
                <p className="text-lg font-semibold leading-relaxed text-foreground line-clamp-3">
                  {card.question}
                </p>
              )}
              {!card.question && showOnBack && (
                <p className="text-sm text-muted-foreground">👆 Here it is</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {flipped && (
        <div className="flex gap-3 w-full max-w-sm animate-slide-up">
          <button onClick={() => handleReview("hard")} className="flex-1 py-3 rounded-xl font-medium text-sm bg-hard/15 text-hard active:scale-95 transition-transform liquid-btn">Hard</button>
          <button onClick={() => handleReview("medium")} className="flex-1 py-3 rounded-xl font-medium text-sm bg-warning/15 text-warning active:scale-95 transition-transform liquid-btn">Medium</button>
          <button onClick={() => handleReview("easy")} className="flex-1 py-3 rounded-xl font-medium text-sm bg-success/15 text-success active:scale-95 transition-transform liquid-btn">Easy</button>
        </div>
      )}
    </div>
  );
}
