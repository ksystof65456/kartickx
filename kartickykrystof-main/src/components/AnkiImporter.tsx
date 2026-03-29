import { useRef, useState } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { parseAnkiFile, type AnkiCard } from "@/lib/anki-parser";

interface Props {
  onImport: (cards: { question: string; answer: string }[]) => void;
  onClose: () => void;
}

export default function AnkiImporter({ onImport, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<AnkiCard[]>([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setLoading(true);
    try {
      const cards = await parseAnkiFile(file);
      setPreview(cards);
    } catch (err: any) {
      setError(err.message || "Failed to parse Anki file");
      setPreview([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Import from Anki</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Select an <span className="text-foreground">.apkg</span> file exported from Anki.
          The first two fields of each note will be used as question and answer.
        </p>

        {!fileName ? (
          <label className="flex flex-col items-center gap-3 py-8 rounded-2xl border-2 border-dashed border-border/50 cursor-pointer active:scale-[0.98] transition-transform liquid-glass-subtle">
            <Upload size={24} className="text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Tap to select an .apkg file</span>
            <input
              ref={fileRef}
              type="file"
              accept=".apkg"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/60">
            <FileText size={16} className="text-primary shrink-0" />
            <span className="text-sm text-foreground truncate flex-1">{fileName}</span>
            {loading ? (
              <Loader2 size={14} className="animate-spin text-primary" />
            ) : (
              <span className="text-xs text-muted-foreground shrink-0">{preview.length} cards</span>
            )}
          </div>
        )}

        {error && (
          <p className="text-xs text-destructive bg-destructive/10 rounded-xl p-3">{error}</p>
        )}

        {preview.length > 0 && (
          <>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {preview.slice(0, 10).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-secondary/40 text-xs">
                  <p className="text-foreground font-medium truncate">{p.question}</p>
                  <p className="text-muted-foreground truncate mt-0.5">{p.answer}</p>
                </div>
              ))}
              {preview.length > 10 && (
                <p className="text-xs text-muted-foreground text-center py-1">
                  +{preview.length - 10} more cards
                </p>
              )}
            </div>

            <button
              onClick={() => onImport(preview)}
              className="w-full py-3 rounded-xl font-medium text-sm bg-primary text-primary-foreground active:scale-95 transition-transform"
            >
              Import {preview.length} Cards
            </button>
          </>
        )}
      </div>
    </div>
  );
}
