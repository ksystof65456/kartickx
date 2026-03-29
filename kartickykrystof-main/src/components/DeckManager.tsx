import { useState } from "react";
import { X, Plus, Trash2, Palette, MoreHorizontal, Globe } from "lucide-react";
import type { Deck } from "@/lib/flashcards";
import { getNextDeckColor } from "@/lib/flashcards";

interface Props {
  decks: Deck[];
  selectedDeckId: string | undefined;
  onSelect: (deckId: string | undefined) => void;
  onCreate: (name: string, color: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onTogglePublic: (id: string, isPublic: boolean) => void;
  onClose: () => void;
}

export default function DeckManager({ decks, selectedDeckId, onSelect, onCreate, onDelete, onRename, onTogglePublic, onClose }: Props) {
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [openMenuDeckId, setOpenMenuDeckId] = useState<string | null>(null);

  const handleCreate = () => {
    if (!newName.trim()) return;
    onCreate(newName.trim(), getNextDeckColor(decks));
    setNewName("");
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Decks</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        {/* All cards option */}
        <button
          onClick={() => onSelect(undefined)}
          className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all active:scale-[0.98] ${
            !selectedDeckId ? "bg-primary/15 border border-primary/30" : "bg-secondary/40 border border-transparent"
          }`}
        >
          <div className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center">
            <Palette size={14} className="text-muted-foreground" />
          </div>
          <span className="text-sm font-medium text-foreground">All Cards</span>
        </button>

        {/* Deck list */}
        <div className="space-y-1.5">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className={`relative flex items-center gap-3 p-3.5 rounded-2xl transition-all ${
                selectedDeckId === deck.id ? "bg-primary/15 border border-primary/30" : "bg-secondary/40 border border-transparent"
              }`}
            >
              <button
                onClick={() => onSelect(deck.id)}
                className="flex items-center gap-3 flex-1 min-w-0 active:scale-[0.98] transition-transform"
              >
                <div
                  className="w-8 h-8 rounded-xl shrink-0"
                  style={{ backgroundColor: `hsl(${deck.color})` }}
                />
                <span className="text-sm font-medium text-foreground truncate">{deck.name}</span>
                {deck.isPublic && <Globe size={14} className="text-primary" />}
              </button>

              <button
                onClick={() => setOpenMenuDeckId(openMenuDeckId === deck.id ? null : deck.id)}
                className="p-2 text-muted-foreground hover:text-foreground active:scale-90 transition-all shrink-0"
                title="Deck options"
              >
                <MoreHorizontal size={16} />
              </button>

              {openMenuDeckId === deck.id && (
                <div className="absolute right-3 top-14 w-44 rounded-xl bg-secondary/95 border border-border shadow-lg z-20">
                  <button
                    onClick={() => {
                      setOpenMenuDeckId(null);
                      const newName = window.prompt("Rename deck", deck.name);
                      if (newName && newName.trim() && newName.trim() !== deck.name) {
                        onRename(deck.id, newName.trim());
                      }
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-secondary/70"
                  >
                    Rename
                  </button>
                  <button
                    onClick={() => {
                      setOpenMenuDeckId(null);
                      onTogglePublic(deck.id, !deck.isPublic);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-secondary/70"
                  >
                    {deck.isPublic ? "Make private" : "Make public"}
                  </button>
                  <button
                    onClick={() => {
                      setOpenMenuDeckId(null);
                      onDelete(deck.id);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-secondary/70"
                  >
                    Delete deck
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Create new */}
        {creating ? (
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Deck name…"
              autoFocus
              className="flex-1 rounded-xl bg-secondary/60 backdrop-blur-sm p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 active:scale-95 transition-transform"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-border/50 text-sm text-muted-foreground active:scale-[0.98] transition-transform"
          >
            <Plus size={16} />
            New Deck
          </button>
        )}
      </div>
    </div>
  );
}
