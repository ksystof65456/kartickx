import { useState, useEffect } from "react";
import type { Flashcard, ImageSide, Deck } from "@/lib/flashcards";
import { ImagePlus, X, ChevronDown } from "lucide-react";

interface Props {
  card?: Flashcard | null;
  decks: Deck[];
  onSave: (question: string, answer: string, imageUrl?: string, imageSide?: ImageSide, deckId?: string) => void;
  onCancel: () => void;
}

export default function CardEditor({ card, decks, onSave, onCancel }: Props) {
  const [question, setQuestion] = useState(card?.question ?? "");
  const [answer, setAnswer] = useState(card?.answer ?? "");
  const [imageUrl, setImageUrl] = useState(card?.imageUrl ?? "");
  const [imageSide, setImageSide] = useState<ImageSide>(card?.imageSide ?? "front");
  const [deckId, setDeckId] = useState<string | undefined>(card?.deckId);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showDeckPicker, setShowDeckPicker] = useState(false);

  useEffect(() => {
    setQuestion(card?.question ?? "");
    setAnswer(card?.answer ?? "");
    setImageUrl(card?.imageUrl ?? "");
    setImageSide(card?.imageSide ?? "front");
    setDeckId(card?.deckId);
    setShowUrlInput(false);
    setShowDeckPicker(false);
  }, [card]);

  const hasImage = !!imageUrl.trim();
  const canSubmit = hasImage
    ? imageSide === "front"
      ? !!answer.trim()
      : !!question.trim()
    : !!question.trim() && !!answer.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) {
      onSave(question.trim(), answer.trim(), imageUrl.trim() || undefined, imageUrl.trim() ? imageSide : undefined, deckId);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const selectedDeck = decks.find((d) => d.id === deckId);

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-lg font-semibold text-foreground">
          {card ? "Edit Card" : "New Card"}
        </h2>

        {/* Deck picker */}
        {decks.length > 0 && (
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Deck</label>
            <button
              type="button"
              onClick={() => setShowDeckPicker(!showDeckPicker)}
              className="w-full flex items-center gap-2 p-3 rounded-xl bg-secondary/60 text-sm text-left active:scale-[0.98] transition-transform"
            >
              {selectedDeck ? (
                <>
                  <div className="w-4 h-4 rounded-md shrink-0" style={{ backgroundColor: `hsl(${selectedDeck.color})` }} />
                  <span className="text-foreground flex-1">{selectedDeck.name}</span>
                </>
              ) : (
                <span className="text-muted-foreground flex-1">No deck</span>
              )}
              <ChevronDown size={14} className="text-muted-foreground" />
            </button>
            {showDeckPicker && (
              <div className="space-y-1 p-2 rounded-xl bg-secondary/40">
                <button
                  type="button"
                  onClick={() => { setDeckId(undefined); setShowDeckPicker(false); }}
                  className={`w-full text-left p-2 rounded-lg text-sm ${!deckId ? "text-primary" : "text-muted-foreground"}`}
                >
                  No deck
                </button>
                {decks.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => { setDeckId(d.id); setShowDeckPicker(false); }}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm ${deckId === d.id ? "text-primary" : "text-foreground"}`}
                  >
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `hsl(${d.color})` }} />
                    {d.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground uppercase tracking-wider">
            Question {hasImage && imageSide === "front" && <span className="text-primary normal-case">(optional — image is the prompt)</span>}
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            className="w-full rounded-xl bg-secondary/60 backdrop-blur-sm p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            placeholder={hasImage && imageSide === "front" ? "Optional label for the image…" : "What do you want to learn?"}
            autoFocus
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground uppercase tracking-wider">
            Answer {hasImage && imageSide === "back" && <span className="text-primary normal-case">(optional — image is the answer)</span>}
          </label>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={3}
            className="w-full rounded-xl bg-secondary/60 backdrop-blur-sm p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            placeholder={hasImage && imageSide === "back" ? "Optional label for the image…" : "The answer..."}
          />
        </div>

        {/* Image Section */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground uppercase tracking-wider">Image (optional)</label>

          {imageUrl ? (
            <>
              <div className="relative rounded-xl overflow-hidden bg-secondary/60">
                <img
                  src={imageUrl}
                  alt="Card image"
                  className="w-full h-32 object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/70 backdrop-blur flex items-center justify-center text-foreground active:scale-90 transition-transform"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground uppercase tracking-wider">Show image on</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setImageSide("front")}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                      imageSide === "front"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/60 text-secondary-foreground"
                    }`}
                  >
                    Front (Question)
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSide("back")}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                      imageSide === "back"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/60 text-secondary-foreground"
                    }`}
                  >
                    Back (Answer)
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {imageSide === "front"
                    ? "See the image, guess the answer"
                    : "See the question, image revealed with answer"}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex gap-2">
                <label className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-secondary/60 text-sm text-muted-foreground cursor-pointer active:scale-95 transition-transform">
                  <ImagePlus size={16} />
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="px-4 py-3 rounded-xl bg-secondary/60 text-sm text-muted-foreground active:scale-95 transition-transform"
                >
                  URL
                </button>
              </div>
              {showUrlInput && (
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded-xl bg-secondary/60 backdrop-blur-sm p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="https://example.com/image.jpg"
                />
              )}
            </>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl font-medium text-sm bg-secondary/60 text-secondary-foreground active:scale-95 transition-transform"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex-1 py-3 rounded-xl font-medium text-sm bg-primary text-primary-foreground disabled:opacity-40 active:scale-95 transition-transform"
          >
            {card ? "Save" : "Add Card"}
          </button>
        </div>
      </form>
    </div>
  );
}
