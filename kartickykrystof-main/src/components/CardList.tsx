import type { Flashcard } from "@/lib/flashcards";
import { Trash2, Pencil, Image } from "lucide-react";

interface Props {
  cards: Flashcard[];
  onEdit: (card: Flashcard) => void;
  onDelete: (id: string) => void;
}

export default function CardList({ cards, onEdit, onDelete }: Props) {
  if (cards.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-muted-foreground text-sm">No cards yet</p>
        <p className="text-muted-foreground/60 text-xs mt-1">Tap + to create your first flashcard</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 animate-fade-in">
      {cards.map((card) => {
        const isDue = card.nextReview <= Date.now();
        const label = card.question || card.answer || "Image card";
        return (
          <div
            key={card.id}
            className="liquid-glass-subtle rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div className="flex-1 min-w-0 flex items-center gap-3">
              {card.imageUrl && !card.question && (
                <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-secondary">
                  <img src={card.imageUrl} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate flex items-center gap-1.5">
                  {card.imageUrl && card.question && <Image size={12} className="text-primary shrink-0" />}
                  {label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isDue ? (
                    <span className="text-primary">Due now</span>
                  ) : (
                    `Next: ${new Date(card.nextReview).toLocaleDateString()}`
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <button
                onClick={() => onEdit(card)}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground active:scale-90 transition-all"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => onDelete(card.id)}
                className="p-2 rounded-lg text-muted-foreground hover:text-destructive active:scale-90 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
