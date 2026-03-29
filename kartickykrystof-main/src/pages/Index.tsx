import { useState, useCallback, useMemo, useEffect } from "react";
import { Plus, BookOpen, Layers, Upload, Bell, BarChart3, FolderOpen, LogOut, FileArchive, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { getDueCards, shuffleArray, type Flashcard, type ImageSide } from "@/lib/flashcards";
import { loadNotificationSettings, scheduleDaily } from "@/lib/notifications";
import FlashcardView from "@/components/FlashcardView";
import CardEditor from "@/components/CardEditor";
import CardList from "@/components/CardList";
import CSVImporter from "@/components/CSVImporter";
import ExcelImporter from "@/components/ExcelImporter";
import ZipImporter from "@/components/ZipImporter";
import UploadMenu from "@/components/UploadMenu";
import AnkiImporter from "@/components/AnkiImporter";
import NotificationSettingsPanel from "@/components/NotificationSettings";
import SettingsPanel from "@/components/SettingsPanel";
import DeckManager from "@/components/DeckManager";
import StatsView from "@/components/StatsView";
import ConnectPairsGame from "@/components/ConnectPairsGame";
import ReverseSidesView from "@/components/ReverseSidesView";
import QuickRecapView from "@/components/QuickRecapView";

type Tab = "review" | "cards" | "stats";
type GameMode = "classic" | "pairs" | "reverse" | "recap";

export default function Index() {
  const { signOut } = useAuth();
  const {
    cards, decks, publicDecks, reviewLog, loading,
    addCard, updateCard, reviewCardDb, deleteCard,
    addDeck, updateDeck, deleteDeck, importCards, importPublicDeck,
  } = useSupabaseData();

  const [selectedDeckId, setSelectedDeckId] = useState<string | undefined>();
  const [tab, setTab] = useState<Tab>("review");
  const [gameMode, setGameMode] = useState<GameMode>("classic");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);
  const [excelOpen, setExcelOpen] = useState(false);
  const [zipOpen, setZipOpen] = useState(false);
  const [ankiOpen, setAnkiOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [deckManagerOpen, setDeckManagerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const dueCards = useMemo(() => shuffleArray(getDueCards(cards, selectedDeckId)), [cards, selectedDeckId]);
  const currentCard = dueCards[0] ?? null;
  const filteredCards = useMemo(() => shuffleArray(selectedDeckId ? cards.filter((c) => c.deckId === selectedDeckId) : cards), [cards, selectedDeckId]);
  const selectedDeck = decks.find((d) => d.id === selectedDeckId);

  const handleReview = useCallback(
    (difficulty: "easy" | "medium" | "hard") => {
      if (!currentCard) return;
      reviewCardDb(currentCard, difficulty);
    },
    [currentCard, reviewCardDb]
  );

  const handleSave = async (question: string, answer: string, imageUrl?: string, imageSide?: ImageSide, deckId?: string) => {
    if (editingCard) {
      await updateCard(editingCard.id, { question, answer, imageUrl, imageSide, deckId });
    } else {
      await addCard(question, answer, imageUrl, imageSide, deckId || selectedDeckId);
    }
    setEditorOpen(false);
    setEditingCard(null);
  };

  const openEdit = (card: Flashcard) => {
    setEditingCard(card);
    setEditorOpen(true);
  };

  const handleImport = async (imported: { question: string; answer: string; imageUrl?: string }[]) => {
    await importCards(imported, selectedDeckId);
    setImporterOpen(false);
    setAnkiOpen(false);
  };

  const handleCreateDeck = async (name: string, color: string) => {
    await addDeck(name, color);
  };

  const handleRenameDeck = async (id: string, name: string) => {
    await updateDeck(id, { name });
  };

  const handleTogglePublicDeck = async (id: string, isPublic: boolean) => {
    await updateDeck(id, { isPublic });
  };

  const handleImportPublicDeck = async (publicDeckId: string) => {
    const newDeckId = await importPublicDeck(publicDeckId);
    setUploadMenuOpen(false);
    if (newDeckId) {
      setSelectedDeckId(newDeckId);
    }
  };

  const handleDeleteDeck = async (id: string) => {
    await deleteDeck(id);
    if (selectedDeckId === id) setSelectedDeckId(undefined);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background safe-bottom">
      {/* Header */}
      <header className="px-5 pt-14 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {selectedDeck ? selectedDeck.name : "Flashcards"}
          </h1>
          {selectedDeck && (
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: `hsl(${selectedDeck.color})` }} />
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDeckManagerOpen(true)}
            className="w-10 h-10 rounded-full bg-secondary/60 liquid-btn flex items-center justify-center text-secondary-foreground active:scale-90 transition-transform"
          >
            <FolderOpen size={18} />
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-10 h-10 rounded-full bg-secondary/60 liquid-btn flex items-center justify-center text-secondary-foreground active:scale-90 transition-transform"
            title="Settings"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => setUploadMenuOpen(true)}
            className="w-10 h-10 rounded-full bg-secondary/60 liquid-btn flex items-center justify-center text-secondary-foreground active:scale-90 transition-transform"
            title="Import cards"
          >
            <Upload size={18} />
          </button>
          <button
            onClick={() => {
              setEditingCard(null);
              setEditorOpen(true);
            }}
            className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground active:scale-90 transition-transform"
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </header>

      {/* Stats bar */}
      {tab !== "stats" && (
        <div className="px-5 pb-4 flex gap-3">
          <div className="liquid-glass-subtle rounded-2xl px-4 py-2.5 flex-1 text-center">
            <p className="text-xl font-bold text-primary">{dueCards.length}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Due</p>
          </div>
          <div className="liquid-glass-subtle rounded-2xl px-4 py-2.5 flex-1 text-center">
            <p className="text-xl font-bold text-foreground">{filteredCards.length}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Total</p>
          </div>
        </div>
      )}

      {/* Game Mode Selector */}
      {tab === "review" && (
        <div className="px-5 pb-4 overflow-x-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setGameMode("classic")}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                gameMode === "classic"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              } active:scale-95 transition-transform liquid-btn`}
            >
              Classic
            </button>
            <button
              onClick={() => setGameMode("pairs")}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                gameMode === "pairs"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              } active:scale-95 transition-transform liquid-btn`}
            >
              Connect Pairs
            </button>
            <button
              onClick={() => setGameMode("reverse")}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                gameMode === "reverse"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              } active:scale-95 transition-transform liquid-btn`}
            >
              Reverse Sides
            </button>
            <button
              onClick={() => setGameMode("recap")}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                gameMode === "recap"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              } active:scale-95 transition-transform liquid-btn`}
            >
              Quick Recap
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <main className="flex-1 px-5 pb-4 overflow-y-auto">
        {tab === "review" ? (
          gameMode === "classic" ? (
            currentCard ? (
              <FlashcardView card={currentCard} onReview={handleReview} />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <BookOpen size={28} className="text-primary" />
                </div>
                <p className="text-foreground font-medium">All caught up!</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {selectedDeck ? `No cards due in ${selectedDeck.name}` : "No cards due for review"}
                </p>
              </div>
            )
          ) : gameMode === "pairs" ? (
            filteredCards.length > 0 ? (
              <ConnectPairsGame cards={filteredCards} />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <BookOpen size={28} className="text-primary" />
                </div>
                <p className="text-foreground font-medium">No cards available</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {selectedDeck ? `Add cards to ${selectedDeck.name}` : "Add cards to get started"}
                </p>
              </div>
            )
          ) : gameMode === "reverse" ? (
            currentCard ? (
              <ReverseSidesView card={currentCard} onReview={handleReview} />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <BookOpen size={28} className="text-primary" />
                </div>
                <p className="text-foreground font-medium">All caught up!</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {selectedDeck ? `No cards due in ${selectedDeck.name}` : "No cards due for review"}
                </p>
              </div>
            )
          ) : gameMode === "recap" ? (
            filteredCards.length > 0 ? (
              <QuickRecapView cards={filteredCards} />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <BookOpen size={28} className="text-primary" />
                </div>
                <p className="text-foreground font-medium">No cards available</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {selectedDeck ? `Add cards to ${selectedDeck.name}` : "Add cards to get started"}
                </p>
              </div>
            )
          ) : null
        ) : tab === "cards" ? (
          <CardList cards={filteredCards} onEdit={openEdit} onDelete={deleteCard} />
        ) : (
          <StatsView reviewLog={reviewLog} totalCards={cards.length} />
        )}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="border-t border-border liquid-glass-subtle flex safe-bottom">
        <button
          onClick={() => setTab("review")}
          className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
            tab === "review" ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <BookOpen size={20} />
          <span className="text-[10px] font-medium">Review</span>
        </button>
        <button
          onClick={() => setTab("cards")}
          className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
            tab === "cards" ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <Layers size={20} />
          <span className="text-[10px] font-medium">Cards</span>
        </button>
        <button
          onClick={() => setTab("stats")}
          className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
            tab === "stats" ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <BarChart3 size={20} />
          <span className="text-[10px] font-medium">Stats</span>
        </button>
      </nav>

      {/* Modals */}
      {uploadMenuOpen && (
        <UploadMenu
          onCSVClick={() => setImporterOpen(true)}
          onExcelClick={() => setExcelOpen(true)}
          onZipClick={() => setZipOpen(true)}
          onAnkiClick={() => setAnkiOpen(true)}
          publicDecks={publicDecks}
          onImportPublicDeck={handleImportPublicDeck}
          onClose={() => setUploadMenuOpen(false)}
        />
      )}
      {editorOpen && (
        <CardEditor
          card={editingCard}
          decks={decks}
          onSave={handleSave}
          onCancel={() => {
            setEditorOpen(false);
            setEditingCard(null);
          }}
        />
      )}
      {importerOpen && (
        <CSVImporter
          onImport={handleImport}
          onClose={() => setImporterOpen(false)}
        />
      )}
      {excelOpen && (
        <ExcelImporter
          onImport={handleImport}
          onClose={() => setExcelOpen(false)}
        />
      )}
      {zipOpen && (
        <ZipImporter
          onImport={handleImport}
          onClose={() => setZipOpen(false)}
        />
      )}
      {ankiOpen && (
        <AnkiImporter
          onImport={handleImport}
          onClose={() => setAnkiOpen(false)}
        />
      )}
      {notifOpen && (
        <NotificationSettingsPanel onClose={() => setNotifOpen(false)} />
      )}
      {settingsOpen && (
        <SettingsPanel
          onOpenNotificationSettings={() => {
            setNotifOpen(true);
            setSettingsOpen(false);
          }}
          onSignOut={() => {
            signOut();
            setSettingsOpen(false);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {deckManagerOpen && (
        <DeckManager
          decks={decks}
          selectedDeckId={selectedDeckId}
          onSelect={(id) => { setSelectedDeckId(id); setDeckManagerOpen(false); }}
          onCreate={handleCreateDeck}
          onDelete={handleDeleteDeck}
          onRename={handleRenameDeck}
          onTogglePublic={handleTogglePublicDeck}
          onClose={() => setDeckManagerOpen(false)}
        />
      )}
    </div>
  );
}
