import Papa from "papaparse";
import { t, type Locale } from "../i18n";
import type { DataRow } from "../types";

export type ExportFormat = "csv" | "json";

export function exportRows(
  rows: DataRow[],
  format: ExportFormat,
  baseName: string,
  locale: Locale,
): void {
  const content =
    format === "csv" ? Papa.unparse(rows) : JSON.stringify(rows, null, 2);
  const mimeType = format === "csv" ? "text/csv" : "application/json";
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${sanitizeFileName(baseName)}.${t(locale, "download.cleanSuffix")}.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-");
}
