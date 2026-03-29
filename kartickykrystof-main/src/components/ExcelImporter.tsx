import { useRef, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";

interface Props {
  onImport: (cards: { question: string; answer: string; imageUrl?: string }[]) => void;
  onClose: () => void;
}

export default function ExcelImporter({ onImport, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ question: string; answer: string; imageUrl?: string }[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setError("");
      setFileName(file.name);

      // Dynamically import xlsx library
      const XLSX = await import("xlsx");

      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });

      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        setError("No sheets found in the Excel file");
        setLoading(false);
        return;
      }

      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

      const cards: { question: string; answer: string; imageUrl?: string }[] = [];

      for (const row of data) {
        if (!row || row.length < 2) continue;

        const question = String(row[0] || "").trim();
        const answer = String(row[1] || "").trim();
        const imageUrlOrPath = row[2] ? String(row[2]).trim() : undefined;

        if (question && answer) {
          cards.push({
            question,
            answer,
            imageUrl: imageUrlOrPath,
          });
        }
      }

      setPreview(cards);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to parse Excel file. Make sure it's a valid .xlsx file."
      );
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Import from Excel</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Excel format: <span className="text-foreground">Column A: Question | Column B: Answer | Column C: Image URL (optional)</span>
          <br />
          Supports .xlsx, .xls, and .ods files.
        </p>

        {!fileName ? (
          <label className="flex flex-col items-center gap-3 py-8 rounded-2xl border-2 border-dashed border-border/50 cursor-pointer active:scale-[0.98] transition-transform liquid-glass-subtle">
            <Upload size={24} className="text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Tap to select an Excel file</span>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.ods,.csv"
              onChange={handleFile}
              disabled={loading}
              className="hidden"
            />
          </label>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/60">
            <FileSpreadsheet size={16} className="text-primary shrink-0" />
            <span className="text-sm text-foreground truncate flex-1">{fileName}</span>
            {loading ? (
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <span className="text-xs text-muted-foreground shrink-0">{preview.length} cards</span>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-hard/15 text-hard text-xs">
            {error}
          </div>
        )}

        {preview.length > 0 && (
          <>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {preview.slice(0, 10).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-secondary/40 text-xs">
                  <p className="text-foreground font-medium truncate">{p.question}</p>
                  <p className="text-muted-foreground truncate mt-0.5">{p.answer}</p>
                  {p.imageUrl && (
                    <p className="text-primary truncate mt-0.5">
                      📷 {p.imageUrl.startsWith("data:") ? "[Image Data]" : p.imageUrl.slice(0, 40) + "..."}
                    </p>
                  )}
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
