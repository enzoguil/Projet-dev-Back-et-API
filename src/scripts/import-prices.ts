import { sequelize } from "../model/conn.js";
import { Station } from "../model/station.js";
import { FuelPrice } from "../model/fuelPrice.js";
import "../model/relation.js";
import AdmZip from "adm-zip";

function getAttr(xmlChunk: string, name: string): string | null {
  const r = new RegExp(`${name}="([^"]+)"`);
  const match = xmlChunk.match(r);
  return match?.[1] ?? null;
}

async function downloadPricesXml(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`download prices failed: ${response.status}`);
  }

  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.includes("zip")) {
    return response.text();
  }

  const arrayBuffer = await response.arrayBuffer();
  const zip = new AdmZip(Buffer.from(arrayBuffer));
  const xmlEntry = zip.getEntries().find((entry: AdmZip.IZipEntry) => entry.entryName.toLowerCase().endsWith(".xml"));
  if (!xmlEntry) {
    throw new Error("prices ZIP does not contain XML file");
  }

  return xmlEntry.getData().toString("utf8");
}

async function main() {
  const url = "https://donnees.roulez-eco.fr/opendata/instantane";
  const xml = await downloadPricesXml(url);
  const pdvMatches = xml.match(/<pdv[\s\S]*?<\/pdv>/g) ?? [];

  let upserted = 0;

  for (const pdv of pdvMatches) {
    const stationId = getAttr(pdv, "id");
    const latitudeRaw = getAttr(pdv, "latitude");
    const longitudeRaw = getAttr(pdv, "longitude");
    if (!stationId || !latitudeRaw || !longitudeRaw) {
      continue;
    }

    const latitude = Number(latitudeRaw) / 100000;
    const longitude = Number(longitudeRaw) / 100000;
    const cityName = (pdv.match(/<ville>([^<]*)<\/ville>/)?.[1] ?? "").trim();
    const address = (pdv.match(/<adresse>([^<]*)<\/adresse>/)?.[1] ?? "").trim();
    const cp = getAttr(pdv, "cp");
    const pop = getAttr(pdv, "pop");

    const [station] = await Station.findOrCreate({
      where: { stationId },
      defaults: {
        stationId,
        latitude,
        longitude,
        cityName,
        address,
        postalCode: cp,
        departmentCode: cp?.slice(0, 2) || pop || null,
      },
    });

    await station.update({
      latitude,
      longitude,
      cityName,
      address,
      postalCode: cp,
      departmentCode: cp?.slice(0, 2) || pop || null,
    });

    const priceNodes = pdv.match(/<prix[^>]*\/>/g) ?? [];
    for (const pn of priceNodes) {
      const fuelType = getAttr(pn, "nom");
      const value = getAttr(pn, "valeur");
      const date = getAttr(pn, "maj");
      if (!fuelType || !value || !date) {
        continue;
      }

      await FuelPrice.upsert({
        fuelType,
        price: Number(value),
        measuredAt: new Date(date),
        StationId: station.get("id") as number,
      });
      upserted += 1;
    }
  }

  console.log(`Prices import complete. upserted=${upserted}`);
}

await sequelize.sync();
await main();
await sequelize.close();
