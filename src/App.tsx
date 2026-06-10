import { useEffect, useMemo, useState } from "react";
import FileDropzone from "./components/FileDropzone";
import DataTable from "./components/DataTable";
import CleaningReport from "./components/CleaningReport";
import {
  formatLabel,
  localeLabels,
  t,
  type Locale,
  type MessageKey,
} from "./i18n";
import { cleanRows, defaultCleaningOptions } from "./lib/cleanData";
import { exportRows } from "./lib/exportData";
import { parseFile } from "./lib/parseFile";
import type { CleaningOptions, ParsedDataset } from "./types";

function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    const savedLocale = window.localStorage.getItem("locale");

    if (savedLocale === "zh-CN" || savedLocale === "en-US") {
      return savedLocale;
    }

    return navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en-US";
  });
  const [dataset, setDataset] = useState<ParsedDataset | null>(null);
  const [options, setOptions] = useState<CleaningOptions>(defaultCleaningOptions);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.localStorage.setItem("locale", locale);
    document.documentElement.lang = locale;
    document.title = t(locale, "meta.title");

    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t(locale, "meta.description"));
  }, [locale]);

  const cleanedDataset = useMemo(() => {
    if (!dataset) {
      return null;
    }

    return cleanRows(dataset.rows, options);
  }, [dataset, options]);

  const featureCards: Array<{
    icon: string;
    title: MessageKey;
    description: MessageKey;
  }> = [
    {
      icon: "🔒",
      title: "features.local.title",
      description: "features.local.desc",
    },
    {
      icon: "✨",
      title: "features.clean.title",
      description: "features.clean.desc",
    },
    {
      icon: "📊",
      title: "features.report.title",
      description: "features.report.desc",
    },
    {
      icon: "⬇",
      title: "features.export.title",
      description: "features.export.desc",
    },
  ];

  const stats: Array<{ value: string; label: MessageKey; description: MessageKey }> = [
    { value: "100%", label: "stats.local", description: "stats.localDesc" },
    { value: "3", label: "stats.formats", description: "stats.formatsDesc" },
    { value: "2", label: "stats.export", description: "stats.exportDesc" },
  ];

  async function handleFile(file: File) {
    setIsParsing(true);
    setError(null);

    try {
      setDataset(await parseFile(file, locale));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : t(locale, "error.genericParse"),
      );
      setDataset(null);
    } finally {
      setIsParsing(false);
    }
  }

  function updateOption(option: keyof CleaningOptions) {
    setOptions((current) => ({
      ...current,
      [option]: !current[option],
    }));
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#product" aria-label={t(locale, "meta.title")}>
          <span className="brand-mark">U</span>
          <span>Universal Data Cleaner</span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#product">{t(locale, "nav.product")}</a>
          <a href="#features">{t(locale, "nav.features")}</a>
          <a href="#cleaner">{t(locale, "nav.cleaner")}</a>
        </nav>
        <div className="topbar-actions">
          <label className="language-switcher">
            <span>{t(locale, "language.label")}</span>
            <select
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
            >
              {Object.entries(localeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <a
            href="https://github.com/"
            className="button ghost"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>
      </header>

      <section id="product" className="hero">
        <div className="hero-copy">
          <span className="badge">{t(locale, "hero.badge")}</span>
          <span className="eyebrow">{t(locale, "hero.eyebrow")}</span>
          <h1>{t(locale, "hero.title")}</h1>
          <p>{t(locale, "hero.description")}</p>
          <div className="hero-actions">
            <a href="#cleaner" className="button primary">
              {t(locale, "hero.try")}
            </a>
            <a
              href="https://github.com/"
              className="button secondary"
              target="_blank"
              rel="noreferrer"
            >
              {t(locale, "hero.star")}
            </a>
          </div>
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{t(locale, stat.label)}</span>
                <small>{t(locale, stat.description)}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow" />
          <div className="preview-window">
            <div className="window-bar">
              <span />
              <span />
              <span />
            </div>
            <div className="compare-grid">
              <div className="mini-table messy">
                <div className="mini-title">{t(locale, "hero.sampleBefore")}</div>
                <div className="mini-row header">
                  <span>{t(locale, "hero.sampleName")}</span>
                  <span>{t(locale, "hero.sampleStatus")}</span>
                </div>
                <div className="mini-row">
                  <span>{t(locale, "hero.sampleMessyName")}</span>
                  <span>{t(locale, "hero.sampleMessyStatus")}</span>
                </div>
                <div className="mini-row muted">
                  <span>N/A</span>
                  <span>null</span>
                </div>
              </div>
              <div className="mini-table clean">
                <div className="mini-title">{t(locale, "hero.sampleAfter")}</div>
                <div className="mini-row header">
                  <span>{t(locale, "hero.sampleName")}</span>
                  <span>{t(locale, "hero.sampleStatus")}</span>
                </div>
                <div className="mini-row">
                  <span>{t(locale, "hero.sampleCleanName")}</span>
                  <span>{t(locale, "hero.sampleCleanStatus")}</span>
                </div>
                <div className="mini-row muted">
                  <span>—</span>
                  <span>—</span>
                </div>
              </div>
            </div>
            <div className="hero-card" aria-label={t(locale, "hero.pipelineLabel")}>
              <div className="pipeline-step">{t(locale, "hero.pipeline.messy")}</div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step active">{t(locale, "hero.pipeline.clean")}</div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step">{t(locale, "hero.pipeline.export")}</div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="features-section">
        {featureCards.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <span className="feature-icon">{feature.icon}</span>
            <h2>{t(locale, feature.title)}</h2>
            <p>{t(locale, feature.description)}</p>
          </article>
        ))}
      </section>

      <section className="workspace-intro">
        <span className="eyebrow">{t(locale, "workspace.eyebrow")}</span>
        <h2>{t(locale, "workspace.title")}</h2>
        <p>{t(locale, "workspace.description")}</p>
      </section>

      <section id="cleaner" className="workspace">
        <FileDropzone locale={locale} onFile={handleFile} isParsing={isParsing} />

        {error ? <div className="alert">{error}</div> : null}

        <div className="options-card">
          <div>
            <h2>{t(locale, "rules.title")}</h2>
            <p>{t(locale, "rules.description")}</p>
          </div>
          <div className="options-grid">
            <label>
              <input
                type="checkbox"
                checked={options.trimText}
                onChange={() => updateOption("trimText")}
              />
              {t(locale, "rules.trim")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={options.normalizeMissingValues}
                onChange={() => updateOption("normalizeMissingValues")}
              />
              {t(locale, "rules.missing")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={options.dedupeRows}
                onChange={() => updateOption("dedupeRows")}
              />
              {t(locale, "rules.dedupe")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={options.inferTypes}
                onChange={() => updateOption("inferTypes")}
              />
              {t(locale, "rules.types")}
            </label>
          </div>
        </div>

        {dataset && cleanedDataset ? (
          <>
            <div className="dataset-header">
              <div>
                <span className="eyebrow">
                  {formatLabel(dataset.format)} · {dataset.rows.length}{" "}
                  {t(locale, "dataset.rawRows")}
                </span>
                <h2>{dataset.fileName}</h2>
              </div>
              <div className="export-actions">
                <button
                  className="button secondary"
                  onClick={() =>
                    exportRows(cleanedDataset.rows, "json", dataset.fileName, locale)
                  }
                >
                  {t(locale, "export.json")}
                </button>
                <button
                  className="button primary"
                  onClick={() =>
                    exportRows(cleanedDataset.rows, "csv", dataset.fileName, locale)
                  }
                >
                  {t(locale, "export.csv")}
                </button>
              </div>
            </div>

            <CleaningReport locale={locale} report={cleanedDataset.report} />
            <DataTable locale={locale} rows={cleanedDataset.rows} />
          </>
        ) : (
          <div className="empty-state">
            <h2>{t(locale, "empty.title")}</h2>
            <p>{t(locale, "empty.description")}</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
