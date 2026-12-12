// Build data/oda-by-donor.csv from archive/dac1.csv (see scripts/fetch.mjs).
//   node scripts/build.mjs
//
// One row per provider and year. The headline ODA columns follow the OECD's own convention: grant
// equivalent from 2018, net disbursements before (the OECD's headline measure changed in 2018). Net
// disbursements are also given for every year so the long series has one basis. Constant prices are
// the OECD's 2024 US dollars. The build stops if a check fails.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function parseCsv(text) {
  const rows = [];
  let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...body] = rows;
  return body.filter((r) => r.length === h.length).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}

const AGG = {
  DAC: "DAC countries (total)", DAC_EC: "DAC members including EU Institutions (total)", DACEU: "DAC EU countries (total)",
  G7: "G7 (total)", WXDAC: "Non-DAC providers (total)",
};
const DAC_MEMBERS = new Set("AUS AUT BEL CAN CZE DNK EST FIN FRA DEU GRC HUN ISL IRL ITA JPN KOR LTU LUX LVA NLD NZL NOR POL PRT SVK SVN ESP SWE CHE GBR USA 4EU001".split(" "));
const GE_FROM = 2018;

const src = parseCsv(readFileSync(join(ROOT, "archive", "dac1.csv"), "utf8"));
const val = new Map(); // key -> number
const names = new Map();
for (const r of src) {
  if (r.OBS_VALUE === "") continue;
  val.set([r.DONOR, r.TIME_PERIOD, r.MEASURE, r.FLOW_TYPE, r.UNIT_MEASURE, r.PRICE_BASE].join("|"), Number(r.OBS_VALUE));
  names.set(r.DONOR, r.Donor);
  if (r.PRICE_BASE === "Q" && r.BASE_PER !== "2024") throw new Error(`unexpected base year ${r.BASE_PER}`);
}
const g = (d, y, m, f, u, p) => val.get([d, y, m, f, u, p].join("|"));

const years = [...new Set(src.map((r) => Number(r.TIME_PERIOD)))].sort((a, b) => a - b);
const r2 = (x) => (x === undefined ? "" : Math.round(x * 100) / 100);
const out = [];
const SKIP = new Set(["ALLM", "W_O"]); // ALLM here holds only EU Institutions (already a row); W_O is a residual
for (const d of [...names.keys()].sort().filter((d) => !SKIP.has(d))) {
  const group = AGG[d] ? "aggregate" : DAC_MEMBERS.has(d) ? "DAC member" : "other provider";
  for (const y of years) {
    const ge = y >= GE_FROM;
    const net = g(d, y, "1010", "1140", "USD", "V");
    const net24 = g(d, y, "1010", "1140", "USD", "Q");
    const netPct = g(d, y, "2", "1140", "PT_B5G", "V");
    const head = ge ? g(d, y, "11010", "1160", "USD", "V") : net;
    const head24 = ge ? g(d, y, "11010", "1160", "USD", "Q") : net24;
    const headPct = ge ? g(d, y, "11002", "1160", "PT_B5G", "V") : netPct;
    const ref24 = g(d, y, "1820", "1140", "USD", "Q"); // net disbursements every year: grants, so close to grant equivalent, and reported earlier
    if ([net, net24, head, head24].every((x) => x === undefined)) continue;
    out.push({
      donor_code: d, donor: AGG[d] ?? names.get(d), donor_group: group, year: y,
      oda_usd_m: r2(head), oda_usd_m_2024_prices: r2(head24), oda_usd_bn_2024_prices: head24 === undefined ? "" : Math.round(head24 / 10) / 100, oda_pct_gni: r2(headPct),
      basis: ge ? "grant equivalent" : "net disbursements",
      oda_net_usd_m: r2(net), oda_net_usd_m_2024_prices: r2(net24), oda_net_pct_gni: r2(netPct),
      refugee_costs_usd_m_2024_prices: r2(ref24),
      refugee_costs_pct_of_oda: ref24 !== undefined && head24 ? Math.round((ref24 / head24) * 1000) / 10 : "",
    });
  }
}

// Checks
const key = new Set();
for (const r of out) {
  const k = r.donor_code + r.year;
  if (key.has(k)) throw new Error(`duplicate ${k}`);
  key.add(k);
  if (r.oda_pct_gni !== "" && (r.oda_pct_gni < -1 || r.oda_pct_gni > 3)) throw new Error(`odd % GNI ${k} ${r.oda_pct_gni}`);
}
const dac = (y) => out.find((r) => r.donor_code === "DAC" && r.year === y);
if (!(dac(2024).oda_usd_m_2024_prices > 200000 && dac(2024).oda_usd_m_2024_prices < 230000)) throw new Error("DAC 2024 total out of range");
if (Math.abs(dac(2024).oda_usd_m - dac(2024).oda_usd_m_2024_prices) > 1) throw new Error("2024 current and 2024-price values should match");
const members = [...new Set(out.filter((r) => r.donor_group === "DAC member").map((r) => r.donor_code))];
if (members.length !== 33) throw new Error(`expected 33 DAC members, got ${members.length}`);

const cols = Object.keys(out[0]);
const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
writeFileSync(join(ROOT, "data", "oda-by-donor.csv"), [cols.join(","), ...out.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n") + "\n");
// Latest change, DAC members, constant 2024 prices
const last = years.at(-1), prev = last - 1;
const change = out.filter((r) => r.donor_group === "DAC member" && r.year === last).map((r) => {
  const p = out.find((x) => x.donor_code === r.donor_code && x.year === prev);
  const a = p.oda_usd_m_2024_prices, b = r.oda_usd_m_2024_prices;
  return { donor_code: r.donor_code, donor: r.donor, [`oda_${prev}_usd_m`]: a, [`oda_${last}_usd_m`]: b,
    change_usd_bn: Math.round((b - a) / 10) / 100, change_pct: Math.round((b / a - 1) * 1000) / 10 };
}).sort((x, y) => x.change_usd_bn - y.change_usd_bn);
if (change.length !== 33) throw new Error("change table should have 33 members");
const ccols = Object.keys(change[0]);
writeFileSync(join(ROOT, "data", "change-latest-year.csv"), [ccols.join(","), ...change.map((r) => ccols.map((c) => esc(r[c])).join(","))].join("\n") + "\n");
console.log(`${out.length} rows, ${new Set(out.map((r) => r.donor_code)).size} providers, ${years[0]}-${years.at(-1)}`);
