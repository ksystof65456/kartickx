import { useRef, useState } from "react";
import { Upload, Archive, X } from "lucide-react";
import JSZip from "jszip";
import { removeWhiteBackground } from "@/lib/image-processing";

interface Props {
  onImport: (cards: { question: string; answer: string; imageUrl?: string }[]) => void;
  onClose: () => void;
}

export default function ZipImporter({ onImport, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ question: string; answer: string; imageUrl?: string }[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [currentZip, setCurrentZip] = useState<JSZip | null>(null);

  const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];

  const processZip = async (zip: JSZip, removeWhiteBg: boolean) => {
    const cards: { question: string; answer: string; imageUrl?: string }[] = [];

    // Process each file in the zip
    for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
      if (zipEntry.dir) continue;

      const fileName = relativePath.split("/").pop() || "";
      const extension = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();

      // Check if it's an image file
      if (!imageExtensions.includes(extension)) continue;

      try {
        // Get the image as a Blob
        const blob = await zipEntry.async("blob");
        
        // Convert to data URL
        const reader = new FileReader();
        let dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        // Apply background removal if enabled
        if (removeWhiteBg) {
          dataUrl = await removeWhiteBackground(dataUrl);
        }

        // Create filename without extension as answer
        const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf(".")) || fileName;

        cards.push({
          question: "", // Empty question, image is front
          answer: nameWithoutExt,
          imageUrl: dataUrl,
        });
      } catch (fileErr) {
        console.error(`Failed to process image: ${fileName}`, fileErr);
      }
    }

    return cards;
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setError("");
      setFileName(file.name);

      const zip = new JSZip();
      const loaded = await zip.loadAsync(file);
      setCurrentZip(loaded);

      const cards = await processZip(loaded, removeBackground);

      if (cards.length === 0) {
        setError("No image files found in the zip. Supported formats: JPG, PNG, GIF, WebP, BMP");
        setLoading(false);
        return;
      }

      setPreview(cards);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to read zip file. Make sure it's a valid .zip file."
      );
      setLoading(false);
    }
  };

  const handleToggleBackground = async (checked: boolean) => {
    setRemoveBackground(checked);
    
    // Reprocess current zip with new setting
    if (currentZip && fileName) {
      setLoading(true);
      const cards = await processZip(currentZip, checked);
      setPreview(cards);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Import from ZIP</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Select a ZIP file containing images. Each image becomes a card with:
          <br />
          <span className="text-foreground">Front: Image | Back: Filename (without extension)</span>
          <br />
          Supported formats: JPG, PNG, GIF, WebP, BMP
        </p>

        {!fileName ? (
          <label className="flex flex-col items-center gap-3 py-8 rounded-2xl border-2 border-dashed border-border/50 cursor-pointer active:scale-[0.98] transition-transform liquid-glass-subtle">
            <Upload size={24} className="text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Tap to select a ZIP file</span>
            <input
              ref={fileRef}
              type="file"
              accept=".zip"
              onChange={handleFile}
              disabled={loading}
              className="hidden"
            />
          </label>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/60">
            <Archive size={16} className="text-primary shrink-0" />
            <span className="text-sm text-foreground truncate flex-1">{fileName}</span>
            {loading ? (
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <span className="text-xs text-muted-foreground shrink-0">{preview.length} images</span>
            )}
          </div>
        )}

        {/* Background Removal Toggle */}
        {fileName && !loading && (
          <label className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40 cursor-pointer">
            <input
              type="checkbox"
              checked={removeBackground}
              onChange={(e) => handleToggleBackground(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">Remove White Background</p>
              <p className="text-xs text-muted-foreground">Makes white transparent, ideal for chemical formulas</p>
            </div>
          </label>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-hard/15 text-hard text-xs">
            {error}
          </div>
        )}

        {preview.length > 0 && (
          <>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {preview.slice(0, 10).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-secondary/40 text-xs">
                  <div className="flex gap-2">
                    {p.imageUrl && (
                      <div className="w-12 h-12 rounded-lg flex-shrink-0 overflow-hidden">
                        <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-medium">Image Card</p>
                      <p className="text-muted-foreground truncate">Answer: {p.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
              {preview.length > 10 && (
                <p className="text-xs text-muted-foreground text-center py-1">
                  +{preview.length - 10} more images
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
