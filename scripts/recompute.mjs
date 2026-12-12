// Print every number quoted in README.md and datapackage.json from data/oda-by-donor.csv.
//   node scripts/recompute.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [h, ...lines] = readFileSync(join(ROOT, "data", "oda-by-donor.csv"), "utf8").trim().split("\n");
const cols = h.split(",");
const rows = lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
const get = (d, y) => rows.find((r) => r.donor_code === d && Number(r.year) === y);
const n = (v) => (v === "" || v === undefined ? null : Number(v));
const bn = (v) => (v / 1000).toFixed(1) + " bn";
const pct = (a, b) => ((a / b - 1) * 100).toFixed(1) + "%";

const dac24 = n(get("DAC", 2024).oda_usd_m_2024_prices), dac25 = n(get("DAC", 2025).oda_usd_m_2024_prices);
console.log(`DAC countries, 2024 prices: 2024 ${bn(dac24)}, 2025 ${bn(dac25)}, change ${pct(dac25, dac24)}`);
console.log(`DAC % GNI: 2024 ${get("DAC", 2024).oda_pct_gni}, 2025 ${get("DAC", 2025).oda_pct_gni}`);
const net = rows.filter((r) => r.donor_code === "DAC").map((r) => [Number(r.year), n(r.oda_net_usd_m_2024_prices)]);
const falls = net.slice(1).map(([y, v], i) => [y, (v / net[i][1] - 1) * 100]).sort((a, b) => a[1] - b[1]);
console.log("Largest one-year falls, DAC net disbursements, 2024 prices:", falls.slice(0, 3).map(([y, c]) => `${y} ${c.toFixed(1)}%`).join(", "));
const lowerNet = net.filter(([y, v]) => y < 2025 && v < n(get("DAC", 2025).oda_net_usd_m_2024_prices)).map(([y]) => y);
console.log(`Last year with lower DAC net ODA than 2025: ${lowerNet.at(-1)}`);
const us24 = n(get("USA", 2024).oda_usd_m_2024_prices), us25 = n(get("USA", 2025).oda_usd_m_2024_prices);
console.log(`USA: 2024 ${bn(us24)}, 2025 ${bn(us25)}, change ${pct(us25, us24)}; share of DAC ${(us24 / dac24 * 100).toFixed(0)}% -> ${(us25 / dac25 * 100).toFixed(0)}%; % GNI ${get("USA", 2025).oda_pct_gni}`);
const usLow = rows.filter((r) => r.donor_code === "USA" && r.oda_pct_gni !== "").sort((a, b) => n(a.oda_pct_gni) - n(b.oda_pct_gni)).slice(0, 3);
console.log("USA lowest % GNI:", usLow.map((r) => `${r.year} ${r.oda_pct_gni}`).join(", "));
const m25 = rows.filter((r) => r.donor_group === "DAC member" && r.year === "2025");
const ch = m25.map((r) => [r.donor, n(r.oda_usd_m_2024_prices), n(get(r.donor_code, 2024)?.oda_usd_m_2024_prices)]).map(([d, b, a]) => [d, b, a, (b / a - 1) * 100]);
console.log("DAC members, 2024->2025:", ch.sort((a, b) => a[3] - b[3]).map(([d, b, a, c]) => `${d} ${c.toFixed(0)}%`).join("; "));
console.log("Fell:", ch.filter((x) => x[3] < 0).length, "of", ch.length);
const cut = (d) => ch.find((x) => x[0] === d);
for (const d of ["Germany", "United Kingdom", "France"]) console.log(`${d}: ${bn(cut(d)[2])} -> ${bn(cut(d)[1])}`);
console.log("At or above 0.7% of GNI in 2025:", m25.filter((r) => n(r.oda_pct_gni) >= 0.7).map((r) => `${r.donor} ${r.oda_pct_gni}`).join(", "));
const top = m25.sort((a, b) => n(b.oda_usd_m_2024_prices) - n(a.oda_usd_m_2024_prices)).slice(0, 5);
console.log("Largest 2025:", top.map((r) => `${r.donor} ${bn(n(r.oda_usd_m_2024_prices))}`).join(", "));
const r22 = get("DAC", 2022);
console.log(`DAC in-donor refugee costs 2022: ${bn(n(r22.refugee_costs_usd_m_2024_prices))}, ${r22.refugee_costs_pct_of_oda}% of ODA`);
console.log(`Rows ${rows.length}; providers ${new Set(rows.map((r) => r.donor_code)).size}; DAC members ${new Set(rows.filter((r) => r.donor_group === "DAC member").map((r) => r.donor_code)).size}`);
