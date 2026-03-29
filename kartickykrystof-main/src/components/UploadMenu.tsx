import { useState } from "react";
import { Upload, FileText, FileSpreadsheet, Archive, Wand2, X } from "lucide-react";

interface Props {
  onCSVClick: () => void;
  onExcelClick: () => void;
  onZipClick: () => void;
  onAnkiClick: () => void;
  onImportPublicDeck: (deckId: string) => void;
  publicDecks: { id: string; name: string; color: string; isPublic?: boolean }[];
  onClose: () => void;
}

export default function UploadMenu({ onCSVClick, onExcelClick, onZipClick, onAnkiClick, onImportPublicDeck, publicDecks, onClose }: Props) {
  const [mode, setMode] = useState<"choice" | "device" | "public">("choice");
  const [search, setSearch] = useState("");

  const deviceItems = [
    {
      icon: FileText,
      title: "CSV",
      description: "Question, Answer, Image URL",
      onClick: onCSVClick,
    },
    {
      icon: FileSpreadsheet,
      title: "Excel",
      description: ".xlsx, .xls, .ods",
      onClick: onExcelClick,
    },
    {
      icon: Archive,
      title: "ZIP",
      description: "Images → Cards",
      onClick: onZipClick,
    },
    {
      icon: Wand2,
      title: "Anki",
      description: "Anki .apkg files",
      onClick: onAnkiClick,
    },
  ];

  const filteredPublicDecks = publicDecks.filter((deck) =>
    deck.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderDevice = () => (
    <>
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setMode("choice")}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          ← Back
        </button>
        <h2 className="text-lg font-semibold text-foreground">Import from device</h2>
        <div className="w-8" />
      </div>
      <div className="space-y-2">
        {deviceItems.map((item) => (
          <button
            key={item.title}
            onClick={() => {
              item.onClick();
              onClose();
            }}
            className="w-full flex items-center gap-3 p-4 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors active:scale-95 liquid-btn"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
              <item.icon size={20} className="text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-foreground">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
            <Upload size={16} className="text-muted-foreground flex-shrink-0" />
          </button>
        ))}
      </div>
    </>
  );

  const renderPublic = () => (
    <>
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setMode("choice")}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          ← Back
        </button>
        <h2 className="text-lg font-semibold text-foreground">Import public deck</h2>
        <div className="w-8" />
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search public decks..."
        className="w-full rounded-xl bg-secondary/60 backdrop-blur-sm p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 mb-3"
      />
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {filteredPublicDecks.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center">No public decks found.</p>
        ) : (
          filteredPublicDecks.map((deck) => (
            <button
              key={deck.id}
              onClick={() => onImportPublicDeck(deck.id)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors active:scale-95"
            >
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: `hsl(${deck.color})` }} />
                <span className="text-sm font-medium text-foreground truncate">{deck.name}</span>
              </div>
              <span className="text-xs text-primary">Import</span>
            </button>
          ))
        )}
      </div>
    </>
  );

  const renderChoice = () => (
    <>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold text-foreground">Import Cards</h2>
        <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
          <X size={18} />
        </button>
      </div>
      <button
        onClick={() => setMode("device")}
        className="w-full text-left p-4 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors active:scale-95"
      >
        Import from device
      </button>
      <button
        onClick={() => setMode("public")}
        className="w-full text-left p-4 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors active:scale-95"
      >
        Import public deck
      </button>
    </>
  );

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto">
        {mode === "choice" && renderChoice()}
        {mode === "device" && renderDevice()}
        {mode === "public" && renderPublic()}
      </div>
    </div>
  );
}
