/**
 * Seeded example pairs bundled with the app.
 *
 * Each pair supplies an `input` (case facts prompt) and `output`
 * (expected draft) so the brief engine can use them as few-shot examples.
 * Pairs marked `seeded: true` are read-only in the UI — users cannot delete them.
 *
 * Data files live under src/data/seed/. Add new pairs there and register them here.
 * Vite's `?raw` import gives us the file content as a plain string at build time.
 */
import type { ExamplePair } from "./legal";

// TC-01: Building collapse — Discharge application (Hindi/English)
const TC01_IN = `Accused: Hemraj Vardar, Junior Engineer, PWD Rajasthan.
FIR No. 234/2024, Sections 304A, 120B IPC, Section 13(1)(d) PC Act.
Incident: 14 July 2024, stadium boundary wall partial collapse, outer section only.
Prosecution case: mortar mix defective (IS 2250 failure), accused supervised construction.
Defence grounds:
1. Mortar samples collected during active rain by prosecution-designated lab without defence representative — no chain of custody.
2. IS 2250 §6.4 requires 28-day curing; test report does not confirm curing period observed.
3. The collapsed section is the outer boundary wall, not the structural wall covered by the accused's supervision register.
4. No causal nexus between the alleged defect and the collapse — ASTM C1324 analysis absent from chargesheet.
5. Chargesheet filed on day 59 of 60-day limit — Hemraj was not in custody; no bail order on record.`;

const TC01_OUT = `IN THE COURT OF SPECIAL SESSION JUDGE (PC ACT), UDAIPUR

CRIMINAL MISC. APPLICATION NO. ___/2025

IN THE MATTER OF:
State of Rajasthan          … Complainant
versus
Hemraj Vardar, S/o …        … Applicant/Accused

APPLICATION FOR DISCHARGE UNDER SECTION 227 CrPC

MOST RESPECTFULLY SHOWETH:

1. The applicant is arraigned in FIR No. 234/2024 (PS: Stadium Road, Udaipur) under Sections 304A, 120B IPC and Section 13(1)(d) PC Act in connection with a partial collapse of the outer boundary wall of the Regional Sports Complex on 14.07.2024.

GROUNDS FOR DISCHARGE

2. SAMPLING CHAIN VIOLATED — IS 2250 §6.4 / ASTM C1324:
The mortar samples relied upon by the prosecution were collected during active rainfall on the day of the incident. No defence representative was present. The chain-of-custody form is absent from the chargesheet. IS 2250 §6.4 mandates 28-day curing before compressive testing; the test report does not record whether curing was observed. An unverified sample cannot constitute prima facie evidence. [COURT_SAFE]

3. STRUCTURAL WALL v. BOUNDARY WALL:
The applicant's supervision register covers the main structural walls per the tender schedule. The collapsed section is the outer boundary wall, a separate civil item under a sub-contractor. The chargesheet does not establish the applicant's supervisory responsibility over that section. [VERIFIED]

4. NO CAUSAL NEXUS — ASTM C1324 ABSENT:
The prosecution has not produced petrographic analysis under ASTM C1324 to establish that the mortar defect caused the collapse. Without this analysis the causal chain is broken. Ref: Prafulla Kumar Samal v. Union of India (1979) 3 SCC 4 — mere suspicion is insufficient for framing charge. [COURT_SAFE]

5. LIMITATION — SECTION 167(2) CrPC:
The chargesheet was filed on day 59 of the 60-day limit. The applicant was not in custody on the date of filing and no bail order is on record. The prosecution has not demonstrated that the limitation period was validly extended. [PENDING — verify bail order date from court record]

PRAYER

It is therefore most respectfully prayed that this Hon'ble Court be pleased to:

(a) Discharge the applicant under Section 227 CrPC on the grounds stated above;
(b) Pass such other and further orders as this Hon'ble Court may deem fit in the facts and circumstances of the case.

Place: Udaipur
Date:

APPLICANT
Through Counsel`;

export const SEED_PAIRS: ExamplePair[] = [
  {
    id: "TC-01",
    title: "TC-01 · Building collapse — Discharge (English)",
    stage: "charge",
    matter: "criminal",
    input: TC01_IN,
    output: TC01_OUT,
    seeded: true,
  },
];
