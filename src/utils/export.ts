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
    schemaVersion: "inew-cms-v3",
    exportedAt: new Date().toISOString(),
    owner: "Article 36 / INEW",
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  triggerDownload(blob, filename);
}
