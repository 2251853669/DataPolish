import { useRef, useState } from "react";
import { t, type Locale } from "../i18n";
import { isSupportedFile } from "../lib/parseFile";

interface FileDropzoneProps {
  isParsing: boolean;
  locale: Locale;
  onFile: (file: File) => void;
}

function FileDropzone({ isParsing, locale, onFile }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFile(file?: File) {
    if (!file || !isSupportedFile(file)) {
      return;
    }

    onFile(file);
  }

  return (
    <div
      className={`dropzone ${isDragging ? "dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFile(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.json"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      <div className="dropzone-icon">↥</div>
      <h2>{isParsing ? t(locale, "dropzone.parsing") : t(locale, "dropzone.title")}</h2>
      <p>{t(locale, "dropzone.description")}</p>
      <button
        className="button primary"
        type="button"
        disabled={isParsing}
        onClick={() => inputRef.current?.click()}
      >
        {t(locale, "dropzone.button")}
      </button>
    </div>
  );
}

export default FileDropzone;
