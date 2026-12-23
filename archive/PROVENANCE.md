# Provenance

Retrieved 2026-12-23 by `scripts/fetch.mjs`. No key or login. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`.

## What was fetched

| File here | Source | Notes |
|---|---|---|
| `dac1.csv` | https://sdmx.oecd.org/public/rest/data/OECD.DCD.FSD,DSD_DAC1@DF_DAC1/..1010+11010+2+11002+1820..1140+1160.USD+PT_B5G.Q+V/all?format=csvfilewithlabels | OECD DAC1 (flows by provider), version 1.8, SDMX-CSV with labels. Measures: 1010 ODA total (net disbursements 1140 and grant equivalent 1160), 11010 ODA grant equivalent, 2 ODA % GNI (net), 11002 ODA % GNI (grant equivalent), 1820 in-donor refugee costs; US dollars at current prices (V) and constant 2024 prices (Q), and percent of GNI. 11,814 observations. |
| `dac1-structure.xml` | https://sdmx.oecd.org/public/rest/dataflow/OECD.DCD.FSD/DSD_DAC1@DF_DAC1/latest?references=all | Data structure and code lists (measure, provider, flow type, price base names). |
| `oecd-terms-and-conditions.txt` | https://www.oecd.org/en/about/terms-conditions.html | Read from the Internet Archive snapshot of 2026-12-03 21:18:59 UTC, because oecd.org answers scripted requests with HTTP 403 (Cloudflare). Same file as archived for hours-worked-by-country and plastic-waste-by-country. Plain text; no keys or tokens. |

`sources.json` records URL, size, sha256 and retrieval date for the two fetched files.

## What the build does

`scripts/build.mjs` makes one row per provider and year. Headline columns use grant equivalent (measure 11010 / 11002) from 2018 and net disbursements (1010 at flow 1140 / measure 2) before, the OECD's own headline convention. Net disbursements are also kept for every year. Refugee costs are net disbursements in every year (they are grants, so close to grant equivalent, and the OECD reports them on this basis sooner). Two OECD groups are left out: "Multilaterals organisations" (ALLM), which in this dataflow holds only the EU Institutions' figures (already a row), and "Other countries" (W_O), a residual. `data/change-latest-year.csv` compares 2025 with 2024 for the 33 DAC members.

Checks (the build stops if any fails): no duplicate provider-year; percent of GNI between -1 and 3; the DAC total for 2024 between $200 and $230 billion; current and 2024-price values equal in 2024; exactly 33 DAC members (32 countries, including Latvia from 2025, plus EU Institutions); every constant-price value based on 2024.

## Terms

OECD Terms & Conditions, section 3 "Data": quoted in the README. Any use, including commercial, with credit to the OECD, passed on to sub-licensees. The dataflow is not labelled CC BY 4.0, so the package licence is the OECD terms, named as such. The DAC1 metadata names no third-party restriction.
