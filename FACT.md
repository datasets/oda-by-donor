# Fact check: oda-by-donor

Claims to check: the README lede and "What stands out", the caveats with numbers, the `description` and both `views` (titles, descriptions, labels), and the quoted terms against `archive/oecd-terms-and-conditions.txt`.

Recompute every number from the CSVs: `node scripts/recompute.mjs`. Rebuild from the archive: `node scripts/build.mjs` (must leave `data/` unchanged).

Independent cross-check from the archive: in `archive/dac1.csv`, rows with DONOR=DAC, MEASURE=11010, FLOW_TYPE=1160, PRICE_BASE=Q give 215,141.73 (2024) and 171,131.56 (2025), million USD; DONOR=USA gives 65,475.37 and 32,448.48. Live: https://data-explorer.oecd.org (DAC1).

Claims not in the data: "after the dismantling of USAID" (2025 news, widely reported); that the OECD's first 2025 estimates came out in April 2026 and its final figures in December 2026; the OECD's grant-equivalent convention from 2018; the UN 0.7% target.
