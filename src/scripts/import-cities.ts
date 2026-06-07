import { sequelize } from "../model/conn.js";
import { City } from "../model/city.js";

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuote = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (c === "\"") {
      inQuote = !inQuote;
      continue;
    }
    if (c === "," && !inQuote) {
      out.push(current);
      current = "";
      continue;
    }
    current += c;
  }
  out.push(current);
  return out;
}

type DatasetResource = {
  format?: string;
  url?: string;
};

type DatasetApiResponse = {
  resources?: DatasetResource[];
};

function pickHeaderIndex(headers: string[], candidates: string[]): number {
  for (const name of candidates) {
    const idx = headers.indexOf(name);
    if (idx !== -1) {
      return idx;
    }
  }
  return -1;
}

async function resolveCitiesCsvUrl(): Promise<string> {
  const datasetApiUrl = "https://www.data.gouv.fr/api/1/datasets/communes-et-villes-de-france-en-csv-excel-json-parquet-et-feather/";
  const response = await fetch(datasetApiUrl);
  if (!response.ok) {
    throw new Error(`dataset lookup failed: ${response.status}`);
  }

  const dataset = (await response.json()) as DatasetApiResponse;
  const csvResource = (dataset.resources ?? []).find((resource) => {
    const format = (resource.format ?? "").toLowerCase();
    return format === "csv";
  });

  if (!csvResource?.url) {
    throw new Error("no CSV resource found for cities dataset");
  }

  return csvResource.url;
}

async function main() {
  const url = await resolveCitiesCsvUrl();
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`download cities failed: ${response.status}`);
  }
  const csv = await response.text();
  const lines = csv.split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(lines[0] ?? "");

  const idxInsee = pickHeaderIndex(headers, ["code_commune_insee", "code_insee"]);
  const idxName = pickHeaderIndex(headers, ["nom_commune_complet", "nom_standard"]);
  const idxPostal = pickHeaderIndex(headers, ["code_postal"]);
  const idxLat = pickHeaderIndex(headers, ["latitude", "latitude_centre", "latitude_mairie"]);
  const idxLon = pickHeaderIndex(headers, ["longitude", "longitude_centre", "longitude_mairie"]);
  const idxDept = pickHeaderIndex(headers, ["code_departement", "dep_code"]);

  if (idxInsee === -1 || idxName === -1 || idxLat === -1 || idxLon === -1 || idxDept === -1) {
    throw new Error("cities CSV headers are incompatible with importer");
  }

  for (const line of lines.slice(1)) {
    const cols = parseCsvLine(line);
    const inseeCode = cols[idxInsee];
    const name = cols[idxName];
    const latitude = Number(cols[idxLat]);
    const longitude = Number(cols[idxLon]);
    const departmentCode = cols[idxDept];
    if (!inseeCode || !name || Number.isNaN(latitude) || Number.isNaN(longitude) || !departmentCode) {
      continue;
    }

    await City.upsert({
      inseeCode,
      name,
      postalCode: cols[idxPostal] || null,
      latitude,
      longitude,
      departmentCode,
    });
  }
}

await sequelize.sync();
await main();
await sequelize.close();
