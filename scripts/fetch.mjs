// Download Official Development Assistance (ODA) by provider from the OECD Data Explorer SDMX API
// (https://sdmx.oecd.org/public/rest/, no key) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+ and curl)
//
// Dataflow OECD.DCD.FSD:DSD_DAC1@DF_DAC1, "DAC1: Flows by provider (ODA+OOF+Private)". Only the series
// used here are requested: total ODA (measure 1010, net disbursements 1140 and grant equivalent 1160),
// ODA grant equivalent (11010), ODA as % of GNI (2 net, 11002 grant equivalent) and in-donor refugee
// costs (1820), in US dollars at current (V) and constant 2024 (Q) prices. curl, not Node fetch:
// sdmx.oecd.org answers Node fetch with HTTP 500 on larger files (Factory docs/dataset-flow.md).
// Writes archive/dac1.csv, archive/dac1-structure.xml and archive/sources.json (URL, bytes, sha256, date).

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const FLOW = "OECD.DCD.FSD,DSD_DAC1@DF_DAC1";
// DONOR.SECTOR.MEASURE.TYING_STATUS.FLOW_TYPE.UNIT_MEASURE.PRICE_BASE
const KEY = "..1010+11010+2+11002+1820..1140+1160.USD+PT_B5G.Q+V";

const sha = (b) => createHash("sha256").update(b).digest("hex");
const sleep = (s) => execFileSync("sleep", [String(s)]);

function get(url, out) {
  for (let attempt = 1; ; attempt++) {
    try {
      execFileSync("curl", ["-sSf", "-A", UA, "-o", out, url]);
      return readFileSync(out);
    } catch (e) {
      if (attempt >= 8) throw new Error(`${url}: ${e.message}`);
      sleep(15 * attempt); // OECD answers 429 or 500 to bursts
    }
  }
}

const files = [];
const fetchTo = (name, url, check) => {
  const buf = get(url, join(ARCHIVE, name));
  if (check) check(buf.toString("utf8"));
  files.push({ name, url, bytes: buf.length, sha256: sha(buf) });
};

fetchTo("dac1.csv", `${API}/data/${FLOW}/${KEY}/all?format=csvfilewithlabels`, (t) => {
  if (!t.startsWith("STRUCTURE,")) throw new Error(`not SDMX-CSV: ${t.slice(0, 120)}`);
});
sleep(15);
fetchTo("dac1-structure.xml", `${API}/dataflow/OECD.DCD.FSD/DSD_DAC1@DF_DAC1/latest?references=all`);
writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
console.log(files.map((f) => `${f.name}: ${f.bytes} bytes`).join("\n"));
