import type {
  CleanedDataset,
  CleaningOptions,
  ColumnProfile,
  DataRow,
  DataValue,
  InferredType,
  RawRow,
} from "../types";

const missingValues = new Set([
  "",
  "n/a",
  "na",
  "null",
  "none",
  "nil",
  "undefined",
  "-",
  "--",
]);

export const defaultCleaningOptions: CleaningOptions = {
  dedupeRows: true,
  trimText: true,
  normalizeMissingValues: true,
  inferTypes: true,
};

export function cleanRows(
  rawRows: RawRow[],
  options: CleaningOptions = defaultCleaningOptions,
): CleanedDataset {
  const originalColumns = getColumns(rawRows);
  const columnNameMap = buildColumnNameMap(originalColumns);
  const normalizedRows = rawRows.map((row) => normalizeRow(row, columnNameMap, options));
  const rowsWithoutEmptyRows = normalizedRows.filter((row) => !isEmptyRow(row));
  const nonEmptyColumns = getColumns(rowsWithoutEmptyRows).filter((column) =>
    rowsWithoutEmptyRows.some((row) => !isMissing(row[column])),
  );
  const rowsWithoutEmptyColumns = rowsWithoutEmptyRows.map((row) =>
    pickColumns(row, nonEmptyColumns),
  );
  const dedupedRows = options.dedupeRows
    ? dedupeRows(rowsWithoutEmptyColumns)
    : rowsWithoutEmptyColumns;
  const cleanedRows = options.inferTypes ? inferRowTypes(dedupedRows) : dedupedRows;
  const columnProfiles = buildColumnProfiles(cleanedRows);

  return {
    rows: cleanedRows,
    report: {
      originalRows: rawRows.length,
      cleanedRows: cleanedRows.length,
      originalColumns: originalColumns.length,
      cleanedColumns: nonEmptyColumns.length,
      removedEmptyRows: rawRows.length - rowsWithoutEmptyRows.length,
      removedEmptyColumns: originalColumns.length - nonEmptyColumns.length,
      removedDuplicateRows: rowsWithoutEmptyColumns.length - dedupedRows.length,
      renamedColumns: countRenamedColumns(columnNameMap),
      trimmedCells: countTrimmedCells(rawRows, options),
      normalizedMissingValues: countNormalizedMissingValues(rawRows, options),
      convertedCells: options.inferTypes
        ? countConvertedCells(rowsWithoutEmptyColumns, cleanedRows)
        : 0,
      columnProfiles,
    },
  };
}

function normalizeRow(
  row: RawRow,
  columnNameMap: Map<string, string>,
  options: CleaningOptions,
): DataRow {
  return Object.entries(row).reduce<DataRow>((result, [key, value]) => {
    const column = columnNameMap.get(key) ?? normalizeColumnName(key);
    result[column] = normalizeCell(value, options);
    return result;
  }, {});
}

function normalizeCell(value: unknown, options: CleaningOptions): DataValue {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  const text = String(value);
  const normalizedText = options.trimText ? text.trim() : text;

  if (
    options.normalizeMissingValues &&
    missingValues.has(normalizedText.toLowerCase())
  ) {
    return null;
  }

  return normalizedText;
}

function inferRowTypes(rows: DataRow[]): DataRow[] {
  const columns = getColumns(rows);
  const typeMap = new Map(
    columns.map((column) => [column, inferColumnType(rows.map((row) => row[column]))]),
  );

  return rows.map((row) =>
    columns.reduce<DataRow>((result, column) => {
      result[column] = convertValue(row[column], typeMap.get(column) ?? "text");
      return result;
    }, {}),
  );
}

function inferColumnType(values: DataValue[]): InferredType {
  const presentValues = values.filter((value) => !isMissing(value));

  if (presentValues.length === 0) {
    return "empty";
  }

  if (presentValues.every((value) => typeof value === "number" || isNumericString(value))) {
    return "number";
  }

  if (presentValues.every((value) => typeof value === "boolean" || isBooleanString(value))) {
    return "boolean";
  }

  if (presentValues.every((value) => isDateString(value))) {
    return "date";
  }

  return "text";
}

function convertValue(value: DataValue, inferredType: InferredType): DataValue {
  if (isMissing(value)) {
    return null;
  }

  if (inferredType === "number" && isNumericString(value)) {
    return Number(String(value).replace(/,/g, ""));
  }

  if (inferredType === "boolean" && isBooleanString(value)) {
    return ["true", "yes", "y", "1"].includes(String(value).toLowerCase());
  }

  if (inferredType === "date" && isDateString(value)) {
    return formatDateString(String(value));
  }

  return value;
}

function buildColumnProfiles(rows: DataRow[]): ColumnProfile[] {
  return getColumns(rows).map((name) => {
    const values = rows.map((row) => row[name]);

    return {
      name,
      inferredType: inferColumnType(values),
      missingCount: values.filter(isMissing).length,
      uniqueCount: new Set(values.map((value) => JSON.stringify(value))).size,
    };
  });
}

function buildColumnNameMap(columns: string[]): Map<string, string> {
  const seen = new Map<string, number>();

  return new Map(
    columns.map((column) => {
      const baseName = normalizeColumnName(column);
      const seenCount = seen.get(baseName) ?? 0;
      seen.set(baseName, seenCount + 1);

      return [column, seenCount === 0 ? baseName : `${baseName}_${seenCount + 1}`];
    }),
  );
}

function normalizeColumnName(column: string): string {
  const normalized = column
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "");

  return normalized || "column";
}

function dedupeRows(rows: DataRow[]): DataRow[] {
  const seen = new Set<string>();

  return rows.filter((row) => {
    const fingerprint = JSON.stringify(row);

    if (seen.has(fingerprint)) {
      return false;
    }

    seen.add(fingerprint);
    return true;
  });
}

function pickColumns(row: DataRow, columns: string[]): DataRow {
  return columns.reduce<DataRow>((result, column) => {
    result[column] = row[column] ?? null;
    return result;
  }, {});
}

function getColumns(rows: Array<Record<string, unknown>>): string[] {
  return Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
}

function isEmptyRow(row: DataRow): boolean {
  return Object.values(row).every(isMissing);
}

function isMissing(value: DataValue | unknown): boolean {
  return value === null || value === undefined || value === "";
}

function isNumericString(value: DataValue): boolean {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value !== "string") {
    return false;
  }

  const normalized = value.replace(/,/g, "").trim();
  return normalized !== "" && Number.isFinite(Number(normalized));
}

function isBooleanString(value: DataValue): boolean {
  if (typeof value === "boolean") {
    return true;
  }

  if (typeof value !== "string") {
    return false;
  }

  return ["true", "false", "yes", "no", "y", "n", "1", "0"].includes(
    value.toLowerCase(),
  );
}

function isDateString(value: DataValue): boolean {
  if (typeof value !== "string") {
    return false;
  }

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && /[-/]/.test(value);
}

function formatDateString(value: string): string {
  const isoLikeMatch = value.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  const shortDateMatch = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);

  if (isoLikeMatch) {
    return formatDateParts(isoLikeMatch[1], isoLikeMatch[2], isoLikeMatch[3]);
  }

  if (shortDateMatch) {
    return formatDateParts(shortDateMatch[3], shortDateMatch[1], shortDateMatch[2]);
  }

  const date = new Date(value);
  return formatDateParts(
    String(date.getFullYear()),
    String(date.getMonth() + 1),
    String(date.getDate()),
  );
}

function formatDateParts(year: string, month: string, day: string): string {
  return `${year.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function countRenamedColumns(columnNameMap: Map<string, string>): number {
  return Array.from(columnNameMap.entries()).filter(([original, normalized]) => {
    return original !== normalized;
  }).length;
}

function countTrimmedCells(rawRows: RawRow[], options: CleaningOptions): number {
  if (!options.trimText) {
    return 0;
  }

  return rawRows.reduce((count, row) => {
    return (
      count +
      Object.values(row).filter((value) => {
        return typeof value === "string" && value !== value.trim();
      }).length
    );
  }, 0);
}

function countNormalizedMissingValues(
  rawRows: RawRow[],
  options: CleaningOptions,
): number {
  if (!options.normalizeMissingValues) {
    return 0;
  }

  return rawRows.reduce((count, row) => {
    return (
      count +
      Object.values(row).filter((value) => {
        return typeof value === "string" && missingValues.has(value.trim().toLowerCase());
      }).length
    );
  }, 0);
}

function countConvertedCells(beforeRows: DataRow[], afterRows: DataRow[]): number {
  return beforeRows.reduce((count, row, rowIndex) => {
    const afterRow = afterRows[rowIndex];

    if (!afterRow) {
      return count;
    }

    return (
      count +
      Object.keys(row).filter((column) => {
        return typeof row[column] !== typeof afterRow[column] && !isMissing(row[column]);
      }).length
    );
  }, 0);
}
