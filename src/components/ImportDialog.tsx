import { useRef, useState, type DragEvent } from "react";
import { Modal } from "./Overlay";
import { IconFile, IconUpload } from "./Icons";

export interface ImportedFile {
  name: string;
  content: string;
}

export interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
  /** Receives the text of each chosen file. Files are read in this browser only. */
  onImport: (files: ImportedFile[]) => void;
  /** Accepted file types. Default: common text and code files. */
  accept?: string;
  /** Largest file accepted, in bytes. Default 1 MB. */
  maxBytes?: number;
}

const DEFAULT_ACCEPT = ".ts,.tsx,.js,.jsx,.json,.md,.txt,.css,.html";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Pick files from disk, or drop them here, then import them into the editor.
 * Each file is read as text in the browser. Nothing is uploaded.
 */
export function ImportDialog({ open, onClose, onImport, accept = DEFAULT_ACCEPT, maxBytes = 1024 * 1024 }: ImportDialogProps) {
  const [picked, setPicked] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: File[] = [];
    const problems: string[] = [];
    for (const file of Array.from(list)) {
      if (file.size > maxBytes) problems.push(`${file.name} is larger than ${formatSize(maxBytes)}.`);
      else next.push(file);
    }
    setError(problems.length ? problems.join(" ") : null);
    setPicked((prev) => [...prev, ...next.filter((f) => !prev.some((p) => p.name === f.name && p.size === f.size))]);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const importAll = async () => {
    setBusy(true);
    try {
      const files = await Promise.all(picked.map(async (f) => ({ name: f.name, content: await f.text() })));
      onImport(files);
      setPicked([]);
      setError(null);
      onClose();
    } catch {
      setError("Could not read one of the files. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    setPicked([]);
    setError(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Import files" width={480}>
      <div className="import">
        <div
          className={`import__drop${dragging ? " import__drop--over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <IconUpload size={26} />
          <p>Drop files here</p>
          <button type="button" className="docs__button" onClick={() => inputRef.current?.click()}>
            Choose files
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={accept}
            hidden
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <span className="import__hint">Text and code files up to {formatSize(maxBytes)}. Nothing is uploaded.</span>
        </div>

        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}

        {picked.length > 0 && (
          <ul className="import__list" aria-label="Files to import">
            {picked.map((f) => (
              <li key={`${f.name}-${f.size}`} className="import__item">
                <IconFile size={16} />
                <span className="import__name">{f.name}</span>
                <span className="import__size">{formatSize(f.size)}</span>
                <button
                  type="button"
                  className="import__remove"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setPicked((prev) => prev.filter((p) => p !== f))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="import__actions">
          <button type="button" className="docs__button" onClick={handleClose}>
            Cancel
          </button>
          <button type="button" className="login__submit import__submit" disabled={picked.length === 0 || busy} onClick={importAll}>
            {busy ? "Importing…" : `Import ${picked.length || ""}`.trim()}
          </button>
        </div>
      </div>
    </Modal>
  );
}
