import { formatType, t, type Locale } from "../i18n";
import type { CleaningReport as CleaningReportType } from "../types";

interface CleaningReportProps {
  locale: Locale;
  report: CleaningReportType;
}

function CleaningReport({ locale, report }: CleaningReportProps) {
  const metrics = [
    [t(locale, "report.rowsRemoved"), report.removedEmptyRows + report.removedDuplicateRows],
    [t(locale, "report.columnsCleaned"), report.renamedColumns],
    [t(locale, "report.cellsTrimmed"), report.trimmedCells],
    [t(locale, "report.typesFixed"), report.convertedCells],
  ];

  return (
    <section className="report-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t(locale, "report.eyebrow")}</span>
          <h2>{t(locale, "report.title")}</h2>
        </div>
        <p>
          {report.originalRows} {t(locale, "report.rowUnit")} → {report.cleanedRows}{" "}
          {t(locale, "report.rowUnit")} · {report.originalColumns}{" "}
          {t(locale, "report.columnUnit")} → {report.cleanedColumns}{" "}
          {t(locale, "report.columnUnit")}
        </p>
      </div>

      <div className="metric-grid">
        {metrics.map(([label, value]) => (
          <div className="metric" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="report-details">
        <div>
          <h3>{t(locale, "report.actions")}</h3>
          <ul>
            <li>{formatCount(locale, t(locale, "report.removedEmptyRows"), report.removedEmptyRows)}</li>
            <li>
              {formatCount(
                locale,
                t(locale, "report.removedEmptyColumns"),
                report.removedEmptyColumns,
              )}
            </li>
            <li>
              {formatCount(
                locale,
                t(locale, "report.removedDuplicateRows"),
                report.removedDuplicateRows,
              )}
            </li>
            <li>
              {formatCount(
                locale,
                t(locale, "report.normalizedMissingValues"),
                report.normalizedMissingValues,
              )}
            </li>
          </ul>
        </div>
        <div>
          <h3>{t(locale, "report.columnProfile")}</h3>
          <div className="profile-list">
            {report.columnProfiles.slice(0, 8).map((column) => (
              <span key={column.name}>
                {column.name} · {formatType(locale, column.inferredType)} ·{" "}
                {formatMissing(locale, column.missingCount)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function formatCount(locale: Locale, label: string, count: number): string {
  if (locale === "zh-CN") {
    return `${label} ${count} 个`;
  }

  return `${label}: ${count}`;
}

function formatMissing(locale: Locale, count: number): string {
  if (locale === "zh-CN") {
    return `${t(locale, "report.missing")} ${count} ${t(locale, "report.countSuffix")}`;
  }

  return `${count} ${t(locale, "report.missing")}`;
}

export default CleaningReport;
