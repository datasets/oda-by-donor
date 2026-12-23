Aid from the donor countries of the OECD's Development Assistance Committee (DAC) fell from about $215 billion in 2024 to $171 billion in 2025, at 2024 prices: a fall of a fifth, the steepest since the series starts in 1960. This dataset gives official development assistance (ODA) for 56 donor countries and groups from 1960 to 2025: in current and constant dollars, as a share of national income, and the part spent on refugees in the donor country.

## What stands out

- **The US cut more than all other DAC members combined.** US aid halved, from $65 billion to $32 billion, after the dismantling of USAID. That is $33 billion less at 2024 prices; the other 32 members together gave about $14 billion less. The US is still the largest donor (Germany gave $28 billion), but its share of DAC aid fell from 30% to 19%.
- **It is not only the US.** 23 of the 33 members (32 countries plus EU Institutions) gave less in 2025. Germany fell from $33 billion to $28 billion (down 14%), the UK from $18 billion to $16 billion (10%) and France from $15 billion to $14 billion (11%); Czechia, Ireland and Belgium all cut by more than a fifth. Spain (up 11%), Sweden (9%) and Luxembourg (9%) gave more, as did Hungary (45%, from a small base).
- **The previous record fall was 15%, in 1973.** On the one basis that runs back to 1960 (net disbursements), the worst years before 2025 were 1973 (down 15%) and 1995 (down 11%). In real terms DAC aid is back below its 2016 level.
- **Aid is 0.27% of donors' national income, against a UN target of 0.7%.** That is down from 0.34% in 2024. Only Norway (1.03%), Luxembourg (0.99%), Sweden (0.84%) and Denmark (0.72%) met the target in 2025. US aid was 0.11% of its national income, close to its lowest on record (0.09% in 1997).
- **In 2022, 15% of aid never left the donor country.** In 2022, the year millions fled Ukraine, DAC countries counted $35 billion (at 2024 prices) of the cost of hosting refugees at home as aid; for the UK it was 29% of its aid. In 2025 the share was 12%.

## Data

- `data/oda-by-donor.csv`: one row per donor and year, 1960 to 2025 (2,479 rows). Donors are the 33 DAC members (32 countries plus EU Institutions), 18 other countries that report to the DAC (Türkiye, the United Arab Emirates, Qatar and others) and five OECD totals (`donor_group` says which; never add the totals to the countries). Columns: aid in million US dollars at current prices and at 2024 prices, and in billions at 2024 prices; aid as a percent of gross national income; which basis the headline figure uses; the same on a net-disbursement basis for every year; and in-donor refugee costs.
- `data/change-latest-year.csv`: each DAC member's aid in 2024 and 2025 at 2024 prices, and the change in dollars and percent.

The headline columns follow the OECD's own convention: from 2018 the OECD measures aid as "grant equivalent" (a loan counts only for its gift element), before that as net disbursements (money out minus loan repayments). The `oda_net_*` columns give net disbursements for every year, for a series on one basis.

## Caveats

- **The 2025 figures are the OECD's final ones, published in December 2026; later corrections are possible.** Its first estimates came out in April 2026. The December update raised the 2025 total from $166 billion to $171 billion (2024 prices), mostly because US aid went up from $28 billion to $32 billion.
- **"DAC countries (total)" is the OECD's aggregate**: the member countries plus Romania, which became an associate in 2025 (Romania has its own row as an other provider).
- **The basis changes in 2018.** For DAC countries in 2018 the two measures differ by about 1.5%; for donors that lend a lot it is larger, for Japan by two fifths. Use the `oda_net_*` columns for long comparisons.
- **The DAC countries total excludes EU Institutions**, which the OECD counts as a member; "DAC members including EU Institutions (total)" adds them, and partly double counts, because EU budgets are funded by member states.
- **Constant prices use the OECD's DAC deflators** (2024 = 100), which adjust for each donor's inflation and exchange rate; they are not the same as deflating by US inflation.

## Source and licence

Source: OECD, DAC1: Flows by provider (ODA+OOF+Private), dataflow `OECD.DCD.FSD:DSD_DAC1@DF_DAC1` (version 1.8), retrieved on 23 December 2026 from the OECD Data Explorer API (`https://sdmx.oecd.org/public/rest/`). The fetch and every check are in `scripts/`; see `archive/PROVENANCE.md`.

Please cite: OECD (2026), DAC1: Flows by provider (ODA+OOF+Private), https://sdmx.oecd.org/public/rest/data/OECD.DCD.FSD,DSD_DAC1@DF_DAC1 (accessed on 23 December 2026). This is DataHub's tidy extract; it is not an official OECD product.

Licence: OECD [Terms & Conditions](https://www.oecd.org/en/about/terms-conditions.html), section 3 (Data), archived in `archive/oecd-terms-and-conditions.txt` from the Internet Archive's snapshot of 3 December 2026 (oecd.org refuses scripted requests). It says: "Except where additional restrictions apply as stated above, you can extract from, download, copy, adapt, print, distribute, share and embed Data for any purpose, even for commercial use. You must give appropriate credit to the OECD by using the citation associated with the relevant Data, or, if no specific citation is available, you must cite the source information using the following format: OECD (year), (dataset name),(data source) DOI or URL (accessed on (date)). When sharing or licensing work created using the Data, you agree to include the same acknowledgment requirement in any sub-licenses that you grant, along with the requirement that any further sub-licensees do the same." Reuse needs the credit above, passed on to anyone you share it with.

## Upkeep

Frozen snapshot of the OECD data retrieved on 23 December 2026 (2025 as revised that month). `scripts/fetch.mjs` downloads the series again and `scripts/build.mjs` rebuilds both CSVs; `scripts/recompute.mjs` prints every number quoted here.
