export type DataValue = string | number | boolean | null;

export type DataRow = Record<string, DataValue>;

export type RawRow = Record<string, unknown>;

export type SupportedFormat = "csv" | "xlsx" | "json";

export type InferredType = "empty" | "number" | "boolean" | "date" | "text";

export interface ParsedDataset {
  fileName: string;
  format: SupportedFormat;
  rows: RawRow[];
}

export interface ColumnProfile {
  name: string;
  inferredType: InferredType;
  missingCount: number;
  uniqueCount: number;
}

export interface CleaningOptions {
  dedupeRows: boolean;
  trimText: boolean;
  normalizeMissingValues: boolean;
  inferTypes: boolean;
}

export interface CleaningReport {
  originalRows: number;
  cleanedRows: number;
  originalColumns: number;
  cleanedColumns: number;
  removedEmptyRows: number;
  removedEmptyColumns: number;
  removedDuplicateRows: number;
  renamedColumns: number;
  trimmedCells: number;
  normalizedMissingValues: number;
  convertedCells: number;
  columnProfiles: ColumnProfile[];
}

export interface CleanedDataset {
  rows: DataRow[];
  report: CleaningReport;
}
