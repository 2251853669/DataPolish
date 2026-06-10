import { t, type Locale } from "../i18n";
import type { DataRow } from "../types";

interface DataTableProps {
  locale: Locale;
  rows: DataRow[];
}

function DataTable({ locale, rows }: DataTableProps) {
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const previewRows = rows.slice(0, 100);

  if (rows.length === 0) {
    return (
      <div className="empty-state">
        <h2>{t(locale, "table.empty.title")}</h2>
        <p>{t(locale, "table.empty.description")}</p>
      </div>
    );
  }

  return (
    <section className="table-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t(locale, "table.eyebrow")}</span>
          <h2>{t(locale, "table.title")}</h2>
        </div>
        <p>
          {t(locale, "table.showing")} {previewRows.length} {t(locale, "table.rows")}
        </p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column) => (
                  <td key={`${rowIndex}-${column}`}>{formatValue(row[column])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatValue(value: DataRow[string]): string {
  if (value === null || value === undefined) {
    return "—";
  }

  return String(value);
}

export default DataTable;
