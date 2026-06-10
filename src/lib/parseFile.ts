import Papa from "papaparse";
import * as XLSX from "xlsx";
import { t, type Locale } from "../i18n";
import type { ParsedDataset, RawRow } from "../types";

const supportedExtensions = new Set(["csv", "xlsx", "xls", "json"]);

export function getFileExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function isSupportedFile(file: File): boolean {
  return supportedExtensions.has(getFileExtension(file.name));
}

export async function parseFile(file: File, locale: Locale): Promise<ParsedDataset> {
  const extension = getFileExtension(file.name);

  if (extension === "csv") {
    return {
      fileName: file.name,
      format: "csv",
      rows: await parseCsv(file, locale),
    };
  }

  if (extension === "xlsx" || extension === "xls") {
    return {
      fileName: file.name,
      format: "xlsx",
      rows: await parseWorkbook(file, locale),
    };
  }

  if (extension === "json") {
    return {
      fileName: file.name,
      format: "json",
      rows: await parseJson(file, locale),
    };
  }

  throw new Error(t(locale, "error.unsupportedFile"));
}

async function parseCsv(file: File, locale: Locale): Promise<RawRow[]> {
  const text = await file.text();

  return new Promise((resolve, reject) => {
    Papa.parse<RawRow>(text.trimEnd(), {
      header: true,
      skipEmptyLines: false,
      transformHeader: (header) => header.trim(),
      complete: (result) => {
        if (result.errors.length > 0) {
          reject(new Error(t(locale, "error.csvParse")));
          return;
        }

        resolve(result.data);
      },
      error: (error: Error) => reject(error),
    });
  });
}

async function parseWorkbook(file: File, locale: Locale): Promise<RawRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    throw new Error(t(locale, "error.emptyWorkbook"));
  }

  return XLSX.utils.sheet_to_json<RawRow>(workbook.Sheets[firstSheetName], {
    defval: "",
  });
}

async function parseJson(file: File, locale: Locale): Promise<RawRow[]> {
  const text = await file.text();
  let payload: unknown;

  try {
    payload = JSON.parse(text) as unknown;
  } catch {
    throw new Error(t(locale, "error.invalidJson"));
  }

  if (Array.isArray(payload)) {
    return payload.map(normalizeJsonItem);
  }

  if (payload && typeof payload === "object") {
    const objectPayload = payload as Record<string, unknown>;
    const arrayValue = Object.values(objectPayload).find(Array.isArray);

    if (Array.isArray(arrayValue)) {
      return arrayValue.map(normalizeJsonItem);
    }

    return [objectPayload];
  }

  throw new Error(t(locale, "error.invalidJson"));
}

function normalizeJsonItem(item: unknown): RawRow {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    return item as RawRow;
  }

  return { value: item };
}
