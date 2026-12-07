import type { CmsState, CountryRecord } from "../types/cms";

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number | boolean): string {
  const raw = String(value ?? "");
  return `"${raw.replace(/"/g, '""')}"`;
}

export function downloadCountriesCsv(
  countries: CountryRecord[],
  filename = "inew-political-declaration-193-states.csv"
): void {
  const header = [
    "ISO_Numeric",
    "Country",
    "Region",
    "Endorsed",
    "Endorsed_Date",
    "Implementation_Steps",
    "Harm_Recorded",
    "Population_M",
    "INEW_Members",
    "Implementation_Note",
  ].join(",");

  const rows = countries.map((c) =>
    [
      escapeCsvCell(c.isoNumeric),
      escapeCsvCell(c.name),
      escapeCsvCell(c.region ?? ""),
      escapeCsvCell(c.endorsed ? "Yes" : "No"),
      escapeCsvCell(c.endorsedDate || ""),
      escapeCsvCell(c.implementationSteps ? "Yes" : "No"),
      escapeCsvCell(c.harmRecorded ? "Yes" : "No"),
      escapeCsvCell(c.populationM),
      escapeCsvCell(c.membersActive.join("; ")),
      escapeCsvCell(c.implementationNote),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  triggerDownload(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), filename);
}

export interface ParsedCountryImportRow {
  identifier: string;
  endorsed?: boolean;
  endorsedDate?: string;
  implementationSteps?: boolean;
  implementationNote?: string;
  harmRecorded?: boolean;
  harmSummary?: string;
  populationM?: number;
}

function parseBooleanToken(val: string | undefined): boolean | undefined {
  if (val === undefined) return undefined;
  const v = val.trim().toLowerCase();
  if (!v) return undefined;
  if (["yes", "true", "1", "endorsed", "y", "نعم"].includes(v)) return true;
  if (["no", "false", "0", "n", "لا"].includes(v)) return false;
  return undefined;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

/**
 * Parses CSV, TSV (Excel/Google Sheets paste), or JSON rows for non-technical Globe bulk updates.
 */
export function parseCountriesCsvOrJson(raw: string): ParsedCountryImportRow[] {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return [];

  if (cleaned.startsWith("[") || cleaned.startsWith("{")) {
    try {
      const json = JSON.parse(cleaned);
      const arr = Array.isArray(json) ? json : Array.isArray(json.countries) ? json.countries : [];
      return arr
        .map((item: Record<string, unknown>) => ({
          identifier: String(item.country ?? item.Country ?? item.name ?? item.isoNumeric ?? item.ISO_Numeric ?? "").trim(),
          endorsed: typeof item.endorsed === "boolean" ? item.endorsed : parseBooleanToken(String(item.endorsed ?? "")),
          endorsedDate: item.endorsedDate ? String(item.endorsedDate) : undefined,
          implementationSteps:
            typeof item.implementationSteps === "boolean"
              ? item.implementationSteps
              : parseBooleanToken(String(item.implementationSteps ?? "")),
          implementationNote: item.implementationNote ? String(item.implementationNote) : undefined,
          harmRecorded:
            typeof item.harmRecorded === "boolean"
              ? item.harmRecorded
              : parseBooleanToken(String(item.harmRecorded ?? "")),
          harmSummary: item.harmSummary ? String(item.harmSummary) : undefined,
          populationM: item.populationM !== undefined ? Number(item.populationM) : undefined,
        }))
        .filter((r: ParsedCountryImportRow) => r.identifier.length > 0);
    } catch {
      return [];
    }
  }

  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const firstCols = splitCsvLine(lines[0], delimiter).map((c) => c.toLowerCase().replace(/\s+/g, "_"));

  const hasHeader = firstCols.some((c) =>
    ["country", "iso_numeric", "endorsed", "state", "name"].includes(c)
  );
  const startIdx = hasHeader ? 1 : 0;

  const colIdx = (names: string[], fallback: number) => {
    if (!hasHeader) return fallback;
    const found = firstCols.findIndex((c) => names.includes(c));
    return found >= 0 ? found : -1;
  };

  const idxIso = colIdx(["iso_numeric", "iso"], 0);
  const idxName = colIdx(["country", "name", "state"], hasHeader ? 1 : 0);
  const idxEndorsed = colIdx(["endorsed", "status"], hasHeader ? 3 : 1);
  const idxDate = colIdx(["endorsed_date", "date"], hasHeader ? 4 : 2);
  const idxImpl = colIdx(["implementation_steps", "implementation"], hasHeader ? 5 : 3);
  const idxHarm = colIdx(["harm_recorded", "harm"], hasHeader ? 6 : 4);
  const idxPop = colIdx(["population_m", "population"], hasHeader ? 7 : -1);
  const idxNote = colIdx(["implementation_note", "note", "notes"], hasHeader ? 9 : 5);

  const rows: ParsedCountryImportRow[] = [];
  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    const identifier =
      (idxName >= 0 && cols[idxName]) || (idxIso >= 0 && cols[idxIso]) || "";
    if (!identifier.trim()) continue;
    const popVal = idxPop >= 0 && cols[idxPop] ? Number(cols[idxPop]) : undefined;
    rows.push({
      identifier: identifier.trim(),
      endorsed: idxEndorsed >= 0 ? parseBooleanToken(cols[idxEndorsed]) : undefined,
      endorsedDate: idxDate >= 0 && cols[idxDate] ? cols[idxDate].trim() : undefined,
      implementationSteps: idxImpl >= 0 ? parseBooleanToken(cols[idxImpl]) : undefined,
      harmRecorded: idxHarm >= 0 ? parseBooleanToken(cols[idxHarm]) : undefined,
      populationM: popVal !== undefined && !Number.isNaN(popVal) ? popVal : undefined,
      implementationNote: idxNote >= 0 && cols[idxNote] ? cols[idxNote].trim() : undefined,
    });
  }
  return rows;
}

export function downloadSvgElement(
  svgElement: SVGSVGElement | null,
  filename = "inew-where-the-world-stands-map.svg"
): boolean {
  if (!svgElement) return false;
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgElement);
  if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
    source = source.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, filename);
  return true;
}

export function downloadJsonBackup(
  state: CmsState,
  filename = `inew-article36-cms-export-${new Date().toISOString().slice(0, 10)}.json`
): void {
  const payload = {
    schemaVersion: "inew-cms-v4",
    exportedAt: new Date().toISOString(),
    owner: "Article 36 / INEW",
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  triggerDownload(blob, filename);
}
