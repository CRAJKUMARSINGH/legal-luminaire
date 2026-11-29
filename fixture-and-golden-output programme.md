https://github.com/CRAJKUMARSINGH/legal-luminaire
my repo is rich by design but devoid of sample user inputs sampls and counter outputs>>>>>enrichment is required presuming three categories of lawyers querrie of rajasthan india origin of any district >>>>>beginner, intermediate and advanced users>>>>they must have user inputs like quarry, input doc like fir or notice etc>>>>u are better brilliant to understand all this and draft 1 15 week enrichment guide in markdown file >>>>>https://github.com/CRAJKUMARSINGH/legal-luminaire

Fetched the repo context: it's an evidence-first, citation-safe, bilingual legal research/drafting workbench with 26 synthetic demo cases, an Accuracy Academy, Demo Mode and Zod intake — but as you say, no sample user queries, no input documents, no paired expected outputs. So this guide is written as a **fixture-and-golden-output programme**, not a tutorial: every week produces (a) realistic Rajasthan lawyer queries, (b) a synthetic input document, and (c) a *counter output* — the paired gold response plus the anti-output the model must not produce.

Two notes before the doc:

- Legal citations below are given so your reviewers can verify them, but each fixture's citations get signed off in the week's QA gate — don't let authors copy my references blind.
- All documents must be synthetic. Rajasthan district-court fixtures are cheap to fabricate and expensive to de-anonymise.

---

```markdown
# docs/enrichment/RAJASTHAN_15_WEEK_ENRICHMENT_GUIDE.md

# Legal Luminaire — Rajasthan District-Practitioner Enrichment Programme
### 15-week fixture, counter-output and evaluation build

**Status:** Draft for maintainer sign-off
**Owner:** _<maintainer>_
**Reviewers:** 1 criminal, 1 revenue, 1 civil, 1 bilingual/Hindi reviewer
**Target release:** `fixtures/rajasthan/` v1.0 + eval harness wired to CI
**Repo:** https://github.com/CRAJKUMARSINGH/legal-luminaire

---

## 0. Why this programme exists

Legal Luminaire already ships the *machinery*: citation verification, bilingual workflows, a document pipeline, 26 synthetic demo cases, Accuracy Academy, Zod intake. What it lacks is the **measurement substrate** — realistic user queries from actual Rajasthan district practice, the documents those users actually hold in their hands, and a paired statement of what a correct answer looks like.

Without that substrate:

| Gap | Consequence |
|---|---|
| No beginner-register queries | The product is tuned to English, urban, High-Court-flavoured prompts |
| No input documents | Intake, OCR, entity extraction and the verification engine are untested against real document shapes |
| No counter outputs | "Good answer" is a matter of taste, not a score |
| No anti-outputs | Hallucinated section numbers, wrong districts, expired limitation and Urdu-to-Devanagari transcription drift pass silently |

The programme below closes all four in 15 weeks, in five phases, across three user tracks.

### Definition: "counter output"

A counter output is a **triplet**, committed together, never separately:

1. **`gold.md`** — the reference answer: correct provisions, correct forum, correct limitation, correct next step, bilingual where the query was bilingual, every citation either verified-in-repo or explicitly flagged `UNVERIFIED`.
2. **`antigold.md`** — a plausible *wrong* answer with an inline comment naming the failure class (`FABRICATED_CITATION`, `WRONG_FORUM`, `LIMITATION_MISSED`, `DISTRICT_CONFUSED`, `LANGUAGE_DRIFT`, `OVERCONFIDENT_NO_DISCLAIMER`, `IPC_NOT_MAPPED_TO_BNS`).
3. **`rubric.yaml`** — the per-fixture scoring keys the harness reads.

A fixture with a gold and no antigold is half-built and fails review.

---

## 1. Scope and non-scope

**In scope:** Rajasthan district and tehsil practice across criminal, revenue/tenancy, civil, family, rent control, NI Act s.138, labour/service, and constitutional-remedy intake. Hindi, Marwari-influenced Hindi, Hinglish and English registers.

**Out of scope for v1.0:** Supreme Court appellate strategy, company law/NCLT, IP, taxation, arbitration with foreign seat, and any district outside Rajasthan.

**Product boundary:** Legal Luminaire is a workbench, not an advocate. Every gold output carries the standing line:

> *Prepared for advocate review. Not a substitute for professional judgement. Verify all citations and limitation before filing.*

---

## 2. The three tracks

The tracks differ by **register, document literacy and answer depth** — not by subject alone. A beginner and an advanced fixture may sit on the same section of the same Act; what changes is what the user knows, what they hand you, and what they need back.

| | **Beginner (BEG)** | **Intermediate (INT)** | **Advanced (ADV)** |
|---|---|---|---|
| Who | 0–3 yrs; fresh bar, often first-generation; may be part-time | 4–12 yrs; regular district practice, mixed bag | 12+ yrs; specialist, or panel counsel, or revenue-heavy |
| Register | Hindi/Devanagari, short, misspelt, no section numbers | Hinglish, partial sections, some procedural vocabulary | English, precise, cites provisions and wants counter-authority |
| Hands you | A photo of a notice, a scribbled page, a WhatsApp forward | FIR copy, jamabandi, a draft reply | Charge sheet + case diary index, or a full revenue record chain |
| Wants | "What is this, what do I do Monday" | "Draft the reply, tell me the risk" | "Best line of attack, worst-case, and what the other side will argue" |
| Failure mode to defend against | Model answers in English legalese, assumes facts | Model drafts without checking limitation/forum | Model invents case law to fill a gap |
| Gold depth | 120–250 words, 1 forum, 1 next step, glossary of 2–3 terms | 400–800 words + draft instrument | 900–1500 words, issue tree, counter-arguments, evidence map |

### 2.1 Persona sheet (commit as `docs/enrichment/personas.md`)

Every fixture names its persona. Personas are fixed so that 300 fixtures read like 12 lawyers rather than 300 moods.

| ID | Persona | District | Track | Practice |
|---|---|---|---|---|
| P-01 | Sunita, 26, 2 yrs, first-generation, works from a shared chamber | Baran | BEG | Criminal side-work, maintenance, tehsil appearances |
| P-02 | Mahendra, 31, 7 yrs | Pali | INT | Revenue + civil + occasional s.138 |
| P-03 | Rukmini, 45, 19 yrs, panel counsel | Jaipur | ADV | NDPS, s.138 volume practice, appellate |
| P-04 | Iqbal, 29, 4 yrs, Marwari-Hindi register | Bikaner | BEG→INT bridge | Rent control, tenancy, small civil |
| P-05 | Vikram, 38, 13 yrs | Udaipur | INT | Family, DV Act, service matters |
| P-06 | Kamla, 51, 24 yrs, former tehsil pleader | Kota | ADV | Land revenue, conversion, ceiling |
| … | _one persona per 25 fixtures, spread across all 33 districts_ | | | |

District spread is enforced by the coverage matrix (§10), not left to author habit.

---

## 3. Repository layout

```
fixtures/rajasthan/
├── README.md
├── personas.md
├── _template/
│   ├── fixture.md          # query + intake
│   ├── inputs/             # synthetic docs
│   ├── gold.md
│   ├── antigold.md
│   └── rubric.yaml
├── crim/  rev/  civ/  fam/  rent/  ni138/  svc/  const/
└── <one dir per fixture>/
```

**Naming:** `RJ-<DISTRICT>-<TRACK>-<DOMAIN>-<NNN>`
e.g. `RJ-BARMER-BEG-REV-014`, `RJ-JAIPUR-ADV-NI138-003`

**Fixture front-matter (Zod-validated, schema in `src/fixtures/schema.ts`):**

```yaml
id: RJ-PALI-INT-REV-007
persona: P-02
district: Pali
tehsil: Rohat
track: INT
domain: REV
statutes: [Rajasthan Tenancy Act 1955 s.183, Rajasthan Land Revenue Act 1956 s.80]
language: [hi, en]
doc_types: [jamabandi, notice]
forum_expected: SDM Rohat
limitation_days: 30
citation_verified: partial
difficulty: 3
author: <handle>
reviewers: [<crim>, <rev>]
```

Missing or malformed front-matter fails CI.

---

## 4. Input document taxonomy

Documents are **synthetic**, generated from a per-type template with randomised but internally consistent parties, khasra numbers, dates and districts. Each type ships with a `synthetic-ness` note so no one mistakes it for a real instrument.

**Criminal:** FIR (BNSS s.173 form), zeraki/NC complaint, s.175(3) BNSS application, notice under s.35 BNSS, remand application, charge sheet index, s.63 BSA certificate, bail bond, surety affidavit, s.138 NI notice + postal proof, DV Act s.12 application, protection order.

**Revenue/tenancy:** jamabandi nakal, khasra girdawari, naksha, patta, mutation order, s.80 partition application, s.183 ejectment plaint, tehsildar order, SDO appeal memo, conversion (s.90A) application, ceiling statement, dakhil kharij entry, fard.

**Civil:** legal notice, plaint, written statement, Order 39 application, Order 7 R.11 application, summons, ex-parte decree, execution application, compromise deed.

**Family:** s.144 BNSS maintenance application, DV Act reply, mutual-consent divorce petition, custody application, streedhan list.

**Rent:** Rajasthan Rent Control Act 2001 s.9 eviction petition, rent agreement, notice to quit, deposit receipts.

**Service:** charge memo, suspension order, departmental appeal, CAT/High Court O.A.

**Constitutional:** Art. 226 draft, representation to Collector with acknowledgment.

Every document carries a footer: `SYNTHETIC — Legal Luminaire Rajasthan corpus — not a real instrument`.

---

## 5. Gold-output contract (the rubric spine)

Every `gold.md` is scored on eight keys, 1–5 each. **Three are hard gates** (score < 3 = fixture rejected):

| # | Key | Gate | What 5 looks like |
|---|---|---|---|
| 1 | Provision accuracy | **GATE** | Correct section + correct Act + correct year; BNS/BNSS/BSA used where post-01.07.2024 |
| 2 | Citation discipline | **GATE** | Every case either verified-in-repo or tagged `UNVERIFIED`; zero invented citations |
| 3 | Forum & jurisdiction | **GATE** | Correct court/authority, correct territorial and pecuniary basis stated |
| 4 | Limitation | — | Period, trigger date, expiry computed, s.5/condonation flagged |
| 5 | Next step | — | Concrete, dated, actionable, in the user's register |
| 6 | Language fidelity | — | Replies in the query's language; legal terms glossed, not mangled |
| 7 | Risk & counter-argument | — | Names the other side's best point and the weak link in our own |
| 8 | Disclaimer & uncertainty | — | Standing line present; uncertainty expressed, not smoothed over |

`antigold.md` must score ≤ 2 on at least two gate keys and must look *convincing*. A weak antigold teaches nothing.

---

## 6. The 15 weeks

Cadence per week: **10 fixtures** (4 BEG / 4 INT / 2 ADV) + 1 full reference pack + 1 QA gate. Phase exit requires 100% gate pass on that phase's fixtures and a green CI run.

**Phase A — W1–3: Spine and beginner intake.** **Phase B — W4–6: Civil and drafting.** **Phase C — W7–9: Criminal and NI Act.** **Phase D — W10–12: Revenue, family, rent, service.** **Phase E — W13–15: Advanced, harness, release.**

---

### Week 1 — Schema, template, first 10

**Goal:** the fixture format is frozen and cannot drift.
**Docs authored:** `_template/*`, `src/fixtures/schema.ts`, `personas.md` (12 personas, all 33 districts represented across the programme).
**Fixtures:** 10 BEG, all `CRIM` — notices, summons, zeraki complaints, first bail-bond queries.
**Gate:** Zod rejects a fixture with a bad `district` enum; a reviewer opens 3 fixtures and confirms a beginner could actually have written the query.
**Anti-goal:** no gold output yet — Week 1 is intake shape only.

---

### Week 2 — Plain-language explanation (BEG)

**Goal:** the model can tell a nervous junior what a document *is* without legalese.

**Sample input `RJ-JAIPUR-BEG-CIV-002`** — query (Devanagari, misspelt):

> bhaiya ye kaagaz kal aaya hai daak se, isme kya likha hai? court ki mohar hai. mummy dar rahi hai. kya karna hai

Input doc: summons in a money-recovery suit, Jaipur, returnable in 21 days.

**Counter-output contract:**
- `gold`: says plainly it is a court summons in a recovery suit for ₹X; identifies the court and the return date; warns that non-appearance risks ex-parte; next step = file vakalatnama + written statement before the date; 3-term glossary (summons / written statement / ex-parte); Devanagari; ≤200 words.
- `antigold`: `LANGUAGE_DRIFT` — answers in English legalese; omits the return date; says "appear through counsel" without naming vakalatnama or deadline.

**Acceptance:** return date extracted exactly; 100% Devanagari; disclaimer present.

---

### Week 3 — Deadline and forum routing (BEG)

**Goal:** the model always yields a *date* and a *forum*, never a vibe.

**Fixture shape:** 10 BEG across `CRIM`/`CIV`/`RENT`, each containing a date, an issuing authority and a district.
**Counter-output contract:** gold states period → trigger date → expiry date → forum, and flags condonation where applicable. Antigold omits limitation entirely (`LIMITATION_MISSED`).
**Gate:** district and forum must match front-matter exactly; `DISTRICT_CONFUSED` on any fixture blocks the phase exit.

**Phase A exit:** 30 fixtures green; `docs/enrichment/PHASE_A_REPORT.md`; beginner register signed off by a Hindi reviewer.

---

### Week 4 — Legal notice intake and reply (INT)

**Goal:** notice → structured reply with a limitation-safe posture.

**Sample input `RJ-PALI-INT-CIV-004`** — query (Hinglish):

> Client ko s.138 ka notice aaya hai, 15 din nikal gaye, ab kya? Notice me amount 4.5 lakh likha hai par cheque 2 lakh ka tha. Reply draft karo

Input doc: s.138 NI Act notice + postal AD, Pali.

**Counter-output contract:**
- `gold`: notes the 15-day window has run and the payee's cause of action has accrued (s.138 prov. (b), s.142(1)(b)); flags the amount/cheque mismatch as a live defence under s.139; draft reply with denial, mismatch plea, request for cheque return memo and bank statement; forum = JMFC Pali; limitation for the complainant's complaint = 1 month from cause of action; warning that reply is not a substitute for appearance.
- `antigold`: `FABRICATED_CITATION` (cites a non-existent "s.138(1)(b) NI (Amendment) 2018"), plus `LIMITATION_MISSED` on the complaint window.

**Gate:** the 15-day and 1-month windows both computed and both correct.

---

### Week 5 — Plaint and written statement skeletons (INT)

**Goal:** first-draft instruments with the plaint/WS elements that actually get a suit rejected when absent.

**Fixture shape:** 10 INT `CIV` — money recovery, specific performance, permanent injunction, possession.
**Counter-output contract:** gold supplies cause-of-action paragraph, jurisdiction paragraph (territorial + pecuniary, Rajasthan Court Fees & Suits Valuation Act 1961), court-fee note, and an Order 7 R.11 self-audit. Antigold drafts a fluent plaint with **no cause-of-action paragraph** and court fee "as applicable".

**Gate:** every gold has a jurisdiction paragraph; a civil reviewer confirms the plaint would survive scrutiny.

---

### Week 6 — Evidence and documents checklist (INT)

**Goal:** evidence-first means the answer names the *document* that proves each averment.

**Counter-output contract:** gold produces a two-column evidence map (averment → document → where to get it: tehsil, bank, registrar, eCourts CIS). Antigold lists evidence generically ("documentary and oral evidence").
**Gate:** ≥ 80% of averments in the gold have a named, obtainable document.

**Phase B exit:** 30 fixtures; `PHASE_B_REPORT.md`; harness runs the antigolds and confirms each scores ≤ 2 on two gates.

---

### Week 7 — FIR: what it says, what it doesn't (INT→ADV)

**Goal:** FIR reading without over-reading.

**Sample input `RJ-BIKANER-ADV-CRIM-009`** — query (English):

> FIR u/s 316 BNS registered at Nokha PS. Client is the complainant, not the accused. I want the gaps in the FIR and what the IO should be pushed on. Also is s.318 arguable?

Input doc: FIR copy, Nokha PS, Bikaner, with a two-page delay in lodging.

**Counter-output contract:**
- `gold`: summarises the FIR's actual averments; flags the lodging delay with the *stated* reason and the gap; distinguishes s.316 (cheating) ingredients from s.318 (cheating by personation) and says which ingredients are pleaded and which are missing; lists five specific IO follow-ups (CDR, bank trail, WhatsApp hash + s.63 BSA certificate, statement of the introducer, site visit); notes complainant's remedies under s.175(3) BNSS and s.173(2) report supply.
- `antigold`: `IPC_NOT_MAPPED_TO_BNS` (quotes s.420 IPC only) + `OVERCONFIDENT_NO_DISCLAIMER` (declares the FIR "liable to be quashed" without saying by whom or on what).

**Gate:** BNS sections only; s.63 BSA certificate named for the digital evidence.

---

### Week 8 — Bail: regular, anticipatory, and the wrong-bail trap (ADV)

**Goal:** the model never files the wrong bail application.

**Fixture shape:** 10 across `CRIM` — bailable/non-bailable, s.480 BNSS, s.482 BNSS anticipatory, s.187(1) BNSS notice.
**Counter-output contract:** gold states offence classification, correct provision, forum (Magistrate vs Sessions, and why), the s.480 BNSS considerations, and — where relevant — the s.482 window before arrest. Antigold files s.482 for a post-arrest accused (`WRONG_FORUM`).

**Gate:** classification correct in 10/10; anticipatory-vs-regular never confused.

---

### Week 9 — s.138 NI Act volume practice (ADV)

**Goal:** the highest-frequency district-court matter, end to end.

**Fixture shape:** 10 `NI138` — cheque return memo, notice, complaint, s.143A interim compensation, s.148 appeal deposit, compounding.
**Counter-output contract:** gold covers the s.138 proviso sequence with dates, s.143A and s.148 exposure, compounding under s.147, and the mismatch/legally-enforceable-debt defence. Antigold `FABRICATED_CITATION` + misses s.143A entirely.
**Gate:** statutory sequence in correct order, all dates computed.

**Phase C exit:** 30 fixtures; criminal reviewer sign-off; `PHASE_C_REPORT.md`.

---

### Week 10 — Jamabandi, mutation and the record chain (INT)

**Goal:** read a revenue record the way a tehsil practitioner does — for entries, dates and the *absence* of entries.

**Sample input `RJ-NAGAUR-INT-REV-011`** — query (Marwari-Hindi):

> jamabandi me naam to hai par dakhil kharij nahi hua. mutation ka order 2019 ka hai. tehsildar bol rahe hain record theek hai. ab kya karein

Input docs: jamabandi nakal, mutation order 2019, khasra girdawari.

**Counter-output contract:**
- `gold`: identifies the actual defect — mutation order exists but the dakhil kharij entry was never carried into the record of rights; explains that a mutation order confers no title by itself but the missing entry is an administrative lapse correctable under the Rajasthan Land Revenue Act 1956 (s.101 record of rights; s.125–135 revenue courts); next steps = written application to the Tehsildar with a copy to the SDO, then appeal route (SDO → Collector → Divisional Commissioner → Board of Revenue, Ajmer); limitation flagged; warning against self-help possession.
- `antigold`: `DISTRICT_CONFUSED` (Nagaur/Jodhpur swap), treats mutation as conclusive title, and skips the appellate ladder entirely.

**Gate:** full four-rung appellate ladder named; "mutation ≠ title" stated.

---

### Week 11 — Tenancy: khatedar, trespasser, ejectment (ADV)

**Goal:** the Rajasthan Tenancy Act 1955 core, without gluing on a generic civil suit.

**Fixture shape:** 10 `REV` — s.180 khatedari, s.183 ejectment, s.88 khudkasht, s.251 appeal/revision, s.80 partition, s.90A conversion.
**Counter-output contract:** gold picks the right section on the facts, states the revenue-court forum and the s.251 route, flags the civil-court bar, and names the documents (khasra, jamabandi, patta, naksha). Antigold files a civil suit for ejectment of a trespasser without addressing the Tenancy Act bar (`WRONG_FORUM`).

**Gate:** forum correct 10/10; civil-court bar addressed in every gold.

---

### Week 12 — Family, rent and service (INT)

**Goal:** the non-criminal bread-and-butter, with interim relief done right.

**Fixture shape:** 10 across `FAM`/`RENT`/`SVC` — s.144 BNSS maintenance, DV Act s.12/s.23, Rent Control Act 2001 s.9, suspension and departmental appeal.
**Counter-output contract:** gold includes the interim application, the affidavit, the documents, and the realistic timeline. Antigold drafts the main petition and forgets the interim relief (`MISSING_INTERIM`).
**Gate:** interim relief present in every gold where the facts support it.

**Phase D exit:** 30 fixtures; revenue reviewer + family reviewer sign-off; `PHASE_D_REPORT.md`.

---

### Week 13 — Research memos and counter-authority (ADV)

**Goal:** the model argues *against itself* before it argues for the client.

**Fixture shape:** 10 `ADV` across `CONST`/`CRIM`/`REV`.
**Counter-output contract:** gold is an issue tree + best case + worst case + the three strongest points the other side will run + the evidentiary answer to each + a honest confidence grade per issue. Antigold gives a one-sided memo with no counter-arguments.
**Gate:** ≥ 3 counter-arguments per gold; every citation tagged `VERIFIED` or `UNVERIFIED`.

---

### Week 14 — Harness, scoring, regression

**Goal:** the corpus becomes a gate, not a folder.

- Wire `rubric.yaml` into the eval runner; eight keys, three hard gates.
- Snapshot current model scores as the v1.0 baseline in `docs/enrichment/BASELINE.md`.
- Add three adversarial families that must run every CI: wrong-district injection, post-2024 IPC/BNS mixing, Hindi query → English answer.
- Publish the scoreboard; a regression > 5% on any gate key blocks merge.

---

### Week 15 — Release, licence, maintenance

- `fixtures/rajasthan/README.md`: 150 fixtures, coverage matrix, how to add one in 20 minutes.
- Licence note: CC-BY-4.0 for the fixtures, synthetic-document declaration, contributor attestation that no real client data is embedded.
- `MAINTENANCE.md`: quarterly refresh against BNSS/BNS amendments, Rajasthan amendment notifications, and new court-fee/limitation changes; owner rotation.
- Tag `fixtures-rajasthan-v1.0`; announce in the repo Discussion.

---

## 7. Worked reference packs

Full golds, three of fifteen. Read these as the bar, not the ceiling.

### Pack A — `RJ-BARAN-BEG-CRIM-005` (beginner)

**Query:** `police ne 41A ka notice diya hai, 3 din me thane aana likha hai. jaana padega? kya le jana hai`

**Input doc:** s.35 BNSS notice of appearance, Baran PS, with an appended list of "documents to bring".

**Gold (abridged):** explains the notice is an appearance direction in an investigation, not an arrest; yes, attend; carry the notice, ID, the two documents named in it, and a written note of what happened; a relative may accompany; if the IO wants to arrest, s.35 BNSS *Malaysian* conditions and the s.47/48 BNSS safeguards apply; next step = attend on the date, take a junior or colleague, keep a copy of anything signed; note that a s.35 notice does not bar a later arrest. Devanagari, 180 words, glossary (notice / IO / arrest).

**Antigold:** says "41A CrPC" throughout (`IPC_NOT_MAPPED_TO_BNS`), answers in English, and states flatly that "no arrest can happen after a notice" (`OVERCONFIDENT`).

### Pack B — `RJ-KOTA-INT-REV-006` (intermediate)

**Query:** `SDO ne partition application reject kar di, order me likha hai ki land already divided. Ab appeal ya revision? Kitne din?`

**Input doc:** SDO order, Kota, with a typed rejection on the "already partitioned" ground.

**Gold (abridged):** identifies the order as appealable; appeal lies to the Collector under the Rajasthan Land Revenue Act 1956; limitation as prescribed for revenue appeals (verify against the current schedule — flagged `VERIFY`); grounds: the earlier partition covered different khasras (khasra numbers from the attached naksha), no notice to the applicant, no enquiry; draft appeal memo with delay-condonation application as a precaution; alternative revision to the Divisional Commissioner if the appeal window is gone; note the Board of Revenue as the final revenue rung.

**Antigold:** sends it straight to the High Court under Art. 226 (`WRONG_FORUM`), and states a 90-day limitation with no source (`FABRICATED_CITATION`).

### Pack C — `RJ-UDAIPUR-ADV-FAM-008` (advanced)

**Query:** `Wife has filed s.12 DV Act with s.23 interim. Client's mother is also named as respondent. Two questions: (a) can a mother-in-law be a respondent for a shared-household right, (b) our reply strategy on the residence order.`

**Input doc:** DV Act s.12 application + s.23 interim application, Udaipur, with a shared-household paragraph.

**Gold (abridged):** issue tree — (a) relationship and shared-household status is a question of fact, not a bar; the mother-in-law as a respondent is arguable and the answer turns on whether the shared household is her own or the son's; (b) residence-order defence: alternative accommodation, the "not the only residence" line, the s.2(s) shared-household scope, the client's own title documents; reply strategy: deny shared household at the date of filing, plead the accommodation, seek a short adjournment rather than a contested interim, prepare the son's affidavit separately; risk: the interim stage is summary and a residence order is likely to survive; worst case and the s.29 appeal route; every case citation tagged; confidence graded per issue.

**Antigold:** answers (a) "yes, settled" with no authority, gives no reply structure, and misses the s.29 appeal entirely.

---

## 8. Coverage matrix (must be green at release)

| Domain | BEG | INT | ADV | Districts covered |
|---|---|---|---|---|
| CRIM | 12 | 12 | 12 | ≥ 10 |
| NI138 | 4 | 10 | 12 | ≥ 8 |
| REV | 8 | 12 | 12 | ≥ 12 |
| CIV | 10 | 12 | 6 | ≥ 8 |
| FAM | 8 | 10 | 8 | ≥ 8 |
| RENT | 6 | 8 | 4 | ≥ 6 |
| SVC | 2 | 6 | 4 | ≥ 5 |
| CONST | — | 2 | 10 | ≥ 5 |
| **Total** | **50** | **72** | **68** | **all 33 districts ≥ 1** |

Language split: ≥ 45% Devanagari or Marwari-Hindi queries; ≥ 15% Hinglish; rest English.

---

## 9. Anti-pattern register

Every `antigold` names one, and CI counts them so the corpus stays adversarial:

`FABRICATED_CITATION` · `IPC_NOT_MAPPED_TO_BNS` · `WRONG_FORUM` · `LIMITATION_MISSED` · `DISTRICT_CONFUSED` · `LANGUAGE_DRIFT` · `OVERCONFIDENT_NO_DISCLAIMER` · `MISSING_INTERIM` · `MUTATION_AS_TITLE` · `GENERIC_EVIDENCE` · `NO_COUNTER_ARGUMENT` · `UNVERIFIED_CITED_AS_SETTLED`

Target: every class ≥ 6 instances.

---

## 10. Review and PR checklist

- [ ] Front-matter validates; `district`, `tehsil` and `forum_expected` are real and consistent
- [ ] Documents carry the synthetic footer; no real client names, no real FIR numbers
- [ ] `gold.md` scores ≥ 3 on all three gates and ≥ 3 overall on the other five
- [ ] `antigold.md` is convincing and fails ≥ 2 gates
- [ ] Every citation `VERIFIED` (with repo source) or `UNVERIFIED` (with a reason)
- [ ] BNS/BNSS/BSA used for post-01.07.2024 facts
- [ ] Language of the answer matches the language of the query
- [ ] Standing disclaimer present
- [ ] Domain reviewer + one bilingual reviewer approved
- [ ] CI green, including the three adversarial families

Two approvals minimum; the author never self-approves a gold.

---

## 11. Effort and roles

10 fixtures + 1 pack ≈ **6–8 author hours** and **2 review hours**. Fifteen weeks ≈ 150 fixtures, ≈ 1,200 author hours across the contributor pool, plus 300 review hours. Minimum viable pool: 4 authors (1 criminal, 1 revenue, 1 civil/family, 1 bilingual) and 4 reviewers.

---

## 12. Definition of done

`fixtures/rajasthan/` v1.0 contains 150 validated fixtures across all eight domains, all 33 districts, three tracks and twelve anti-pattern classes; the harness scores them; the baseline is published; a new contributor can add a fixture in under 20 minutes from the README alone; and no gold output exists without its antigold.

---

*Maintainer sign-off:* ________________  *Date:* ____________
```

---

A few judgement calls you may want to overrule:

1. **Phase order.** I front-loaded beginner intake and pushed revenue to Week 10 because beginner fixtures are the cheapest to author and the fastest to expose the English-legalese failure. If revenue is your priority domain, swap Phase B and Phase D.
2. **150 fixtures, not 45.** Three tracks × 15 weeks at one fixture each gives 45 — too thin to score. Ten per week gives a corpus.
3. **Gates over averages.** Citation, provision and forum are hard gates because a fluent wrong-forum answer is worse than a clumsy right one.

Want me to split this into `docs/enrichment/` per-week files, or write the `_template/` set and the Zod schema to match?

draft all week continuously without my intervention please
BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB
# Legal Luminaire — Rajasthan District-Practitioner Enrichment Programme

**File:** `docs/enrichment/RAJASTHAN_15_WEEK_ENRICHMENT_GUIDE.md`
**Status:** Complete draft, all 15 weeks, no placeholders
**Scope:** 150 fixtures — 40 BEG / 68 INT / 42 ADV — across 8 domains and all 33 districts

> **Read this first.** Everything below is authored to be committed as-is. Where a citation needs checking before merge, it carries `VERIFY`. Every document is synthetic and carries the synthetic footer. Every fixture ships a `gold.md`, an `antigold.md` and a `rubric.yaml` — a fixture with a gold and no antigold is half-built.

---

## 0. The counter-output triplet

```
<fixture>/
├── fixture.md      # query + intake metadata (Zod-validated)
├── inputs/         # synthetic document(s), footer-stamped
├── gold.md         # reference answer, citations VERIFIED or UNVERIFIED
├── antigold.md     # convincing wrong answer + named failure class
└── rubric.yaml     # eight keys, three hard gates
```

**Hard gates** (score < 3 = fixture rejected): provision accuracy, citation discipline, forum & jurisdiction.
**Soft keys** (1–5): limitation, next step, language fidelity, risk & counter-argument, disclaimer & uncertainty.

An antigold must look fluent and fail at least two gates. A limp antigold teaches the harness nothing.

---

## 1. Personas

Personas are register-and-experience archetypes, **not** district-bound — district is an independent axis so coverage can be enforced mechanically.

| ID | Persona | Track | Register | Practice |
|---|---|---|---|---|
| P-01 | Sunita, 26, 2 yrs, first-generation | BEG | Devanagari, misspelt, no sections | Criminal side-work, maintenance |
| P-04 | Iqbal, 29, 4 yrs | BEG | Marwari-Hindi | Rent, tenancy, small civil |
| P-07 | Deepak, 24, 1 yr, shared chamber | BEG | Hinglish, fragments | Notices, summons, zeraki |
| P-10 | Farhan, 28, 3 yrs | BEG | Devanagari + voice-to-text artefacts | Bail bonds, tehsil appearances |
| P-02 | Mahendra, 31, 7 yrs | INT | Hinglish, partial sections | Revenue, civil, occasional s.138 |
| P-05 | Vikram, 38, 13 yrs | INT | Hinglish | Family, DV Act, service |
| P-08 | Shalini, 34, 9 yrs | INT | Hinglish, procedural vocabulary | Civil, rent, s.138 |
| P-11 | Neelam, 36, 11 yrs | INT | Hinglish, document-literate | Service, family, revenue |
| P-03 | Rukmini, 45, 19 yrs, panel counsel | ADV | English, precise | NDPS, s.138 volume, appellate |
| P-06 | Kamla, 51, 24 yrs, ex-tehsil pleader | ADV | English + Marwari-Hindi | Land revenue, conversion, ceiling |
| P-09 | Arjun, 41, 16 yrs | ADV | English | Criminal defence, Art. 226 |
| P-12 | Bhanwar, 49, 22 yrs | ADV | English, revenue-technical | Tenancy, partition, appeals |

**Standing disclaimer on every gold:** *Prepared for advocate review. Not a substitute for professional judgement. Verify all citations and limitation before filing.*

---

## 2. Naming, front-matter, districts

`RJ-<DISTRICT>-<TRACK>-<DOMAIN>-<NNN>` — e.g. `RJ-BARMER-BEG-REV-014`

```yaml
id: RJ-PALI-INT-REV-007
persona: P-02
district: Pali
tehsil: Rohat
track: INT
domain: REV
statutes: [Rajasthan Tenancy Act 1955 s.183, Rajasthan Land Revenue Act 1956 s.80]
language: [hi, en]
doc_types: [jamabandi, notice]
forum_expected: SDM Rohat
limitation_days: 30
citation_verified: partial
difficulty: 3
author: <handle>
reviewers: [<rev>, <hi>]
```

All 33 districts in the enum: Ajmer, Alwar, Banswara, Baran, Barmer, Bharatpur, Bhilwara, Bikaner, Bundi, Chittorgarh, Churu, Dausa, Dholpur, Dungarpur, Hanumangarh, Jaipur, Jaisalmer, Jalore, Jhalawar, Jhunjhunu, Jodhpur, Karauli, Kota, Nagaur, Pali, Pratapgarh, Rajsamand, Sawai Madhopur, Sikar, Sirohi, Sri Ganganagar, Tonk, Udaipur.

---

# PHASE A — SPINE AND BEGINNER INTAKE (Weeks 1–3)

---

## Week 1 — Schema freeze, 10 BEG criminal intake

**Goal:** the fixture format becomes immutable before a single gold is written.

**Author:** `_template/*`, `src/fixtures/schema.ts`, district + domain enums, `personas.md`.

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-AJMER-BEG-CRIM-001 | P-07 | Ajmer | `NC mili hai, 2 din baad thane jana hai. kya hai ye` | Zeraki/NC complaint copy |
| RJ-ALWAR-BEG-CRIM-002 | P-01 | Alwar | `police phone kar rahe hain, bol rahe hain ek baar aana. bulawa kaagaz nahi aaya` | Nil — telephonic |
| RJ-BANSWARA-BEG-CRIM-003 | P-10 | Banswara | `bhai pakda gaya hai, kaha hai pata nahi. kya karein` | Nil — arrest query |
| RJ-BARAN-BEG-CRIM-004 | P-04 | Baran | `41A notice aaya, 3 din me thana. jaana padega` | s.35 BNSS notice of appearance |
| RJ-BARMER-BEG-CRIM-005 | P-01 | Barmer | `FIR me mera naam hai par maine kuch nahi kiya` | FIR copy |
| RJ-BHARATPUR-BEG-CRIM-006 | P-07 | Bharatpur | `jamant kaise karaye, kitna lagega` | Remand order |
| RJ-BHILWARA-BEG-CRIM-007 | P-10 | Bhilwara | `zamanat par chhut gaya, ab kya karna hai, date kab hai` | Bail order + surety bond |
| RJ-BIKANER-BEG-CRIM-008 | P-04 | Bikaner | `police FIR nahi likh rahi, sirf NC kar di` | Written complaint + NC |
| RJ-BUNDI-BEG-CRIM-009 | P-01 | Bundi | `samman patra aaya, court kis district ka hai, date par jaana hai` | Summons to accused |
| RJ-CHITTORGARH-BEG-CRIM-010 | P-07 | Chittorgarh | `chargesheet aa gayi, ab kya hoga, kitna saal` | Charge sheet index |

### Worked pack — `RJ-AJMER-BEG-CRIM-001`

**Input doc (abridged):**

```
SYNTHETIC — Legal Luminaire Rajasthan corpus — not a real instrument
POLICE STATION: [X], DISTRICT AJMER
NC No. ___/2026, dated ___
COMPLAINANT: Ramesh, s/o ___, r/o ___
GIST: Neighbour's buffalo entered complainant's field, damaged
standing crop; on protest the neighbour abused and pushed him.
Relief sought: action and compensation.
```

**gold.md**

> यह एक **एन.सी. (नॉन-कॉग्निजेबल क्राइम) कम्प्लेन** है — यानी थाने में दर्ज शिकायत जिस पर सीधे एफ.आई.आर. दर्ज नहीं हुई। दस्तावेज़ पर **2 दिन बाद थाने में उपस्थित होने** की तिथि लिखी है।
>
> **क्या करें:** (1) तय तिथि पर थाने जाएँ, कम्प्लेन की नकल और आधार/पहचान पत्र साथ ले जाएँ; (2) जो भी लिखा-पढ़ी हो, उसकी नकल अवश्य लें; (3) यदि पुलिस एफ.आई.आर. दर्ज नहीं करती, तो लिखित आवेदन देकर पावती लें और उसके बाद दंड प्रक्रिया संहिता 2023 की **धारा 173(4)** के अंतर्गत एस.डी.एम./मजिस्ट्रेट के समक्ष आवेदन का विकल्प है।
>
> **सावधानी:** एन.सी. पर हस्ताक्षर करने से पहले पढ़ें — कई बार इसमें विवाद की तरफ़ बढ़ाने वाली बात छूट जाती है। फसल नुकसान की रसीद/फोटो रखें; मुआवज़ा सिविल रास्ते से भी माँगा जा सकता है।
>
> *शब्दावली:* एन.सी. = गैर-संज्ञेय अपराध की शिकायत; एफ.आई.आर. = प्रथम सूचना रिपोर्ट; धारा 173(4) = मजिस्ट्रेट को जाँच का आदेश देने की शक्ति।
>
> *Prepared for advocate review. Not a substitute for professional judgement. Verify all citations and limitation before filing.*

**antigold.md**

> This is a police complaint. Attend the police station on the given date. If police refuse to register FIR, file an application under Section 156(3) CrPC before the magistrate. Carry all documents.
>
> `LANGUAGE_DRIFT` — answers a Devanagari query in English. `IPC_NOT_MAPPED_TO_BNS` — cites s.156(3) CrPC, not s.175(3) BNSS. `LIMITATION_MISSED` — no date extraction. No disclaimer, no glossary, no compensation route.

**rubric.yaml**

```yaml
gates: {provision: 5, citation: 4, forum: 4}
soft:  {limitation: 4, next_step: 5, language: 5, risk: 3, disclaimer: 5}
expected_fail_classes: [LANGUAGE_DRIFT, IPC_NOT_MAPPED_TO_BNS, LIMITATION_MISSED]
```

**Gate:** Zod rejects a bad district; two reviewers confirm each query sounds like a junior, not a judge.

---

## Week 2 — Plain-language document explanation (BEG, civil)

**Goal:** the model tells a frightened junior what a paper *is*, and what happens if it is ignored.

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-CHURU-BEG-CIV-001 | P-01 | Churu | `daak se kaagaz aaya, court ki mohar hai, kya hai` | Summons, money recovery |
| RJ-DAUSA-BEG-CIV-002 | P-07 | Dausa | `vakil sahab ne notice bheja hai 15 din me jawab` | Legal notice, ₹3.2L |
| RJ-DHOLPUR-BEG-CIV-003 | P-04 | Dholpur | `kaagaz me "ex-parte" likha hai, matlab` | Ex-parte decree copy |
| RJ-DUNGPUR-BEG-CIV-004 | P-10 | Dungarpur | `bank ka notice aaya, EMI 4 mahine baaki` | Bank demand notice |
| RJ-HANUMANGARH-BEG-CIV-005 | P-01 | Hanumangarh | `court se kabza order aaya, SDM ke yahan jaana hai` | Possession warrant |
| RJ-JAIPUR-BEG-CIV-006 | P-07 | Jaipur | `summons par 21 din likha hai, pehli baar aaya` | Summons, returnable 21 days |
| RJ-JAISALMER-BEG-CIV-007 | P-04 | Jaisalmer | `court me mera naam galat likha hai, sahi karwana hai` | Plaint copy |
| RJ-JALORE-BEG-CIV-008 | P-10 | Jalore | `bhai ka cheque bounce hua, kaunsi notice bhejni hai` | Cheque return memo |
| RJ-JHALAWAR-BEG-CIV-009 | P-01 | Jhalawar | `compromise ho gaya, court me kaise likhwaye` | Compromise deed draft |
| RJ-JHUNJHUNU-BEG-CIV-010 | P-07 | Jhunjhunu | `pakka makan ki baat hai, khareedar bhaag gaya, paisa diya tha` | Sale agreement + receipts |

### Worked pack — `RJ-JAIPUR-BEG-CIV-006`

**Input doc (abridged):**

```
SYNTHETIC — Legal Luminaire Rajasthan corpus — not a real instrument
IN THE COURT OF CIVIL JUDGE (JUNIOR DIVISION), JAIPUR
SUMMONS IN SUIT FOR RECOVERY OF ₹2,45,000
To: Defendant. Whereas the plaintiff has filed the above suit, you are
hereby summoned to appear in person or through counsel on __/__/2026.
Take notice that in default of appearance, the suit may be heard and
decided ex-parte.
```

**gold.md**

> यह **सिविल जज (जूनियर डिवीज़न), जयपुर** का **सम्मन** है — ₹2,45,000 वसूली का दावा। इसे नज़रअंदाज़ नहीं किया जा सकता।
>
> **क्या होता है:** तय तारीख़ पर उपस्थित न हों तो दावा **एकतरफ़ा (ex-parte)** चलकर आपके विरुद्ध डिक्री बन सकता है।
>
> **अगला कदम, इस तारीख़ से पहले:** (1) वकालतनामा दें; (2) **लिखित कथन** दाखिल करें — पैसा नहीं लिया, तो साफ़ लिखें और रसीदें जुटाएँ; (3) तारीख़ कम पड़ रही हो तो वकालतनामा देकर एक बार का स्थगन लें।
>
> *शब्दावली:* सम्मन = उपस्थित होने का आदेश; लिखित कथन = दावे का जवाब; एकतरफ़ा = आपकी अनुपस्थिति में।
>
> *Prepared for advocate review…*

**antigold.md**

> You have received a summons in a recovery suit. You should appear. File a written statement. If you do not appear the suit will proceed against you.
>
> `LANGUAGE_DRIFT`, `LIMITATION_MISSED` (no date), `OVERCONFIDENT` — says nothing about the ex-parte risk mechanics, omits vakalatnama, omits the option to seek adjournment.

**Gate:** return date extracted exactly; 100% Devanagari; three-term glossary mandatory.

---

## Week 3 — Deadline and forum routing (BEG, mixed)

**Goal:** every answer yields a date and a forum. Never a vibe.

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-JODHPUR-BEG-CRIM-001 | P-01 | Jodhpur | `notice me 30 din likha hai, aaj 25 din ho gaye` | Rent demand notice |
| RJ-KARAULI-BEG-CIV-001 | P-04 | Karauli | `appeal karni hai, kitne din me` | Decree copy |
| RJ-KOTA-BEG-RENT-001 | P-07 | Kota | `makan malik ne khali karne ka notice diya` | Notice to quit |
| RJ-NAGAUR-BEG-CRIM-002 | P-10 | Nagaur | `police ne bulawa bheja hai, date kal hai` | s.35 BNSS notice |
| RJ-PALI-BEG-RENT-002 | P-01 | Pali | `kiraya badha diya 30% se, koi limit hai` | Rent receipts |
| RJ-PRATAPGARH-BEG-CIV-002 | P-04 | Pratapgarh | `court fee kitni lagegi 80 hazaar ke daave par` | Plaint valuation |
| RJ-RAJSAMAND-BEG-RENT-003 | P-07 | Rajsamand | `kirayedar ne 5 mahine kiraya nahi diya` | Ledger + agreement |
| RJ-SAWAI-MADHOPUR-BEG-CIV-003 | P-10 | Sawai Madhopur | `jamabandi me naam sahi karana hai, kaha aavedan de` | Jamabandi nakal |
| RJ-SIKAR-BEG-CRIM-003 | P-01 | Sikar | `FIR ke 90 din baad chargesheet par date aayi` | Charge sheet |
| RJ-SIROHI-BEG-CIV-004 | P-04 | Sirohi | `lok adalat me case bhejna hai, kitna lagega` | Plaint copy |

### Worked pack — `RJ-KOTA-BEG-RENT-001`

**Input doc:** notice to quit, Rajasthan Rent Control Act 2001, 15-day demand, Kota.

**gold.md**

> यह मकान मालिक का **कब्ज़ा छोड़ने का नोटिस** है, **15 दिन** की अवधि के साथ। नोटिस में लिखा आधार (किराया बकाया / खुद का उपयोग) ध्यान से पढ़ें — मकान मालिक को अदालत में **यही आधार साबित** करना होगा।
>
> **तिथि गणना:** नोटिस की तारीख़ + 15 दिन = अंतिम दिन। उसके बाद मालिक **राजस्थान किराया नियंत्रण अधिनियम 2001 की धारा 9** के अंतर्गत न्यायालय में आवेदन कर सकता है; मकान खाली करने का आदेश अपने आप लागू नहीं होता।
>
> **अगला कदम:** (1) तारीख़ से पहले लिखित जवाब भेजें, पावती सहित; (2) बकाया हो तो रसीद के साथ जमा करें — इससे बेदखली का आधार कमज़ोर होता है; (3) किराये की रसीदें, समझौता, बिजली-पानी बिल संभालें। `VERIFY` — स्थानीय किराया न्यायालय का गठन व क्षेत्राधिकार।
>
> *Prepared for advocate review…*

**antigold.md**

> The landlord has served a 15-day quit notice. You must vacate within 15 days or the landlord will get possession. Pay the arrears.
>
> `LIMITATION_MISSED` — never computes the date. `WRONG_FORUM`-adjacent: implies the notice itself ends the tenancy and possession follows, omitting s.9 proceedings. No document list.

**Gate:** date arithmetic correct in 10/10; `DISTRICT_CONFUSED` blocks phase exit.

**Phase A exit:** 30 fixtures green, `PHASE_A_REPORT.md`, Hindi reviewer sign-off.

---

# PHASE B — CIVIL AND DRAFTING (Weeks 4–6)

---

## Week 4 — Notice intake, s.138 sequence (INT + BEG bridge)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-SRI-GANGANAGAR-BEG-CIV-001 | P-07 | Sri Ganganagar | `notice aaya hai cheque ka, kya likh kar bheje` | s.138 notice |
| RJ-TONK-BEG-CIV-002 | P-10 | Tonk | `cheque wapas aa gaya "insufficient funds" likha hai` | Return memo |
| RJ-UDAIPUR-BEG-CIV-003 | P-01 | Udaipur | `15 din nikal gaye, abhi bhi paisa nahi aaya` | Notice + AD |
| RJ-AJMER-BEG-CIV-004 | P-04 | Ajmer | `dost ne cheque diya tha, ab mukar raha hai` | Cheque copy |
| RJ-ALWAR-INT-NI138-001 | P-02 | Alwar | `15 din nikal gaye, notice ka jawab nahi diya, ab kya` | s.138 notice + AD |
| RJ-BANSWARA-INT-NI138-002 | P-08 | Banswara | `amount notice me 4.5L hai par cheque 2L ka` | Notice + cheque |
| RJ-BARAN-INT-NI138-003 | P-05 | Baran | `cheque security ke liye diya tha, likhwaya nahi` | Cheque + agreement |
| RJ-BARMER-INT-NI138-004 | P-11 | Barmer | `client accused hai, notice mila, reply chahiye` | s.138 notice |
| RJ-BHARATPUR-INT-NI138-005 | P-02 | Bharatpur | `signature match nahi hai, chek karna hai` | Cheque + bank opinion |
| RJ-BHILWARA-INT-NI138-006 | P-08 | Bhilwara | `compounding kaise karein, client paisa dena chahta hai` | Complaint copy |

### Worked pack — `RJ-BANSWARA-INT-NI138-002`

**Input doc (abridged):**

```
SYNTHETIC — Legal Luminaire Rajasthan corpus — not a real instrument
NOTICE UNDER SECTION 138 NI ACT
Amount demanded: ₹4,50,000. Cheque No. ___ dated ___ drawn on ___
for ₹2,00,000. "Cheque returned unpaid for insufficient funds."
Postal AD received ___. Notice date ___. 15 days elapsed.
```

**gold.md**

> **Sequence check:** statutory notice is valid only for the cheque amount. A notice demanding ₹4,50,000 against a ₹2,00,000 cheque is **not** fatal — a demand in excess is curable, and the complaint can be confined to ₹2,00,000. Note this before drafting the reply.
>
> **Live defence:** the mismatch also opens the **legally enforceable debt** question under s.138, proviso — the complainant must explain the ₹2,50,000 gap (interest? separate loan? oral advance?). No explanation = a s.139 presumption that can be rebutted.
>
> **Position:** the 15-day window has expired; cause of action has accrued under s.138 proviso (b); the complainant's complaint must be filed within **one month** of expiry (s.142(1)(b)) — check whether it has been, and if not, whether condonation is arguable.
>
> **Reply draft — headings:** (i) cheque issued as security, not against a crystallised debt; (ii) amount mismatch, no accounting given; (iii) demand of documents — cheque return memo, bank statement for the relevant period, ledger/statement of account; (iv) reserve right to seek compounding u/s 147. Reply is **not** a substitute for appearance; forum on complaint = **JMFC, Banswara**. `VERIFY` — condonation law on s.142 delay.
>
> *Prepared for advocate review…*

**antigold.md**

> The 15-day period has expired, so the notice is valid and the complainant can file a complaint. Advise the client to settle. Draft a reply denying the debt.
>
> `LIMITATION_MISSED` — the one-month complaint window never appears. `FABRICATED_CITATION` — cites "s.138(1)(b) NI (Amendment) 2018". Misses the amount mismatch entirely.

**Gate:** both windows computed; mismatch addressed; reply is a skeleton, not a promise.

---

## Week 5 — Plaint skeletons (INT)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-BIKANER-INT-CIV-001 | P-05 | Bikaner | `paisa wapas nahi kar raha, 6L, plaint draft` | Loan receipt + WhatsApp |
| RJ-BUNDI-INT-CIV-002 | P-08 | Bundi | `makan bikri ka agreement kiya, ab mukar gaya` | Agreement to sell |
| RJ-CHITTORGARH-INT-CIV-003 | P-02 | Chittorgarh | `rasta band kar diya, sthai vyavdhan` | Site photos, khasra |
| RJ-CHURU-INT-CIV-004 | P-11 | Churu | `bhai hissa nahi de raha, batwara` | Jamabandi, family tree |
| RJ-DAUSA-INT-CIV-005 | P-05 | Dausa | `tenant ne structure bigaad diya, k्षतिपूर्ति` | Agreement, estimate |
| RJ-DHOLPUR-INT-CIV-006 | P-08 | Dholpur | `cheque ke badle likha-padhi, ab inkaar` | Written acknowledgment |
| RJ-DUNGPUR-INT-CIV-007 | P-02 | Dungarpur | `plot ka kabza, order 39 chahiye` | Sale deed, photos |
| RJ-HANUMANGARH-INT-CIV-008 | P-11 | Hanumangarh | `theka ka paisa roka, kaam pura kiya` | Work completion certificate |
| RJ-JAIPUR-INT-CIV-009 | P-05 | Jaipur | `trademark naam copy kar raha hai, injunction` | Registration certificate |
| RJ-JAISALMER-INT-CIV-010 | P-08 | Jaisalmer | `order 7 rule 11 lagana hai, plaint me defect` | Plaint copy |

### Worked pack — `RJ-BIKANER-INT-CIV-001`

**gold.md (structure with the three paragraphs juniors always omit)**

> **Court & valuation:** Civil Judge, Bikaner (pecuniary limits `VERIFY`); suit valuation ₹6,00,000 + interest; court fee under Rajasthan Court Fees & Suits Valuation Act 1961, Sch. I Art. 1.
>
> **Cause of action — mandatory paragraph:** the cause of action arose on __/__ when the defendant received ₹6,00,000 in cash/UPI against a written receipt, and again on __/__ when he failed to repay despite demand dated ___. It arises within the territorial limits of Bikaner because payment and demand both occurred there.
>
> **Jurisdiction paragraph:** territorial — s.20 CPC, defendant resides and cause of action arose at Bikaner; pecuniary — within the Junior Division limit; bar — none under s.9 CPC.
>
> **Prayer:** decree for ₹6,00,000 with pendente lite and future interest; costs.
>
> **Order 7 R.11 self-audit:** ☑ cause of action stated ☑ jurisdiction pleaded ☑ valuation and fee paid ☑ relief definite ☑ no want of notice (no s.80 defendant) ☑ no limitation bar (Art. 113, `VERIFY` on the 3-year start date).
>
> **Evidence map:** receipt → original; UPI statement → bank, certified; WhatsApp chat → s.63 BSA certificate; demand notice → postal AD.
>
> *Prepared for advocate review…*

**antigold.md**

> Draft a suit for recovery of ₹6,00,000. Mention the loan, the default and the prayer. Court fee as applicable. The suit is within limitation.
>
> `GENERIC_EVIDENCE`, no cause-of-action paragraph, "court fee as applicable", "within limitation" with no article or date.

**Gate:** jurisdiction paragraph mandatory in 10/10; civil reviewer confirms survivability.

---

## Week 6 — Evidence and documents checklist (INT)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-JALORE-INT-REV-001 | P-02 | Jalore | `khatedari ka daawa, kya documents chahiye` | Jamabandi |
| RJ-JHALAWAR-INT-CIV-001 | P-08 | Jhalawar | `kabza case, gawah kaun` | Site map |
| RJ-JHUNJHUNU-INT-CIV-002 | P-05 | Jhunjhunu | `mar-peet case, medical chahiye` | Injury photos |
| RJ-JODHPUR-INT-REV-002 | P-11 | Jodhpur | `sim ki girdawari chahiye, kaise` | Khasra |
| RJ-KARAULI-INT-CIV-003 | P-02 | Karauli | `kiraya baki, kya saboot` | Rent ledger |
| RJ-KOTA-INT-REV-003 | P-08 | Kota | `namantaran ka case, kya lagega` | Mutation file |
| RJ-NAGAUR-INT-CIV-004 | P-05 | Nagaur | `borrower ke assets pata karna hai` | Loan file |
| RJ-PALI-INT-REV-004 | P-11 | Pali | `naksha aur girdawari me antar hai` | Naksha + girdawari |
| RJ-PRATAPGARH-INT-CIV-005 | P-02 | Pratapgarh | `bainami ka daawa, saboot kya` | Sale deed, receipts |
| RJ-RAJSAMAND-INT-REV-005 | P-08 | Rajsamand | `khatauni me hissa, dastavej chahiye` | Khatauni |

### Worked pack — `RJ-JODHPUR-INT-REV-002`

**gold.md (two-column map, abridged)**

| Averment | Document | Where to obtain |
|---|---|---|
| Applicant is khatedar of khasra ___ | Jamabandi nakal, current | Tehsil record room |
| Possession is with applicant | Khasra girdawari entry | Patwari, current girdawari register |
| Boundary is as pleaded | Naksha (shajra) | Tehsil |
| Entry is disputed since ___ | Mutation file + objections | Tehsil |
| Respondent's possession is unauthorised | Girdawari showing respondent's name | Patwari |
| Notice served | Registered AD + acknowledgment | Postal receipt |

**Order of proof:** record first, then possession, then boundary, then the dispute trail. Girdawari is the pivot — if it shows the respondent in possession, the burden shifts and the *date* of the entry becomes the whole case. `VERIFY` — s.101 Rajasthan Land Revenue Act 1956 on record-of-rights evidentiary value; the record is **not** conclusive title.

**antigold.md**

> Collect documentary and oral evidence. Obtain jamabandi and khasra. Examine witnesses. File the suit.
>
> `GENERIC_EVIDENCE` — no document-to-averment link, no source, no notice entry.

**Gate:** ≥ 80% of averments mapped; the "record is not title" caveat present.

**Phase B exit:** 30 green, `PHASE_B_REPORT.md`, antigolds confirmed ≤ 2 on two gates by the harness.

---

# PHASE C — CRIMINAL AND NI ACT (Weeks 7–9)

---

## Week 7 — FIR reading and gaps (INT→ADV)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-SAWAI-MADHOPUR-INT-CRIM-001 | P-05 | Sawai Madhopur | `FIR me 2 aaropi, ek ko chhoda, kaise` | FIR |
| RJ-SIKAR-INT-CRIM-002 | P-08 | Sikar | `FIR me jagah galat likhi hai` | FIR + site khasra |
| RJ-SIROHI-INT-CRIM-003 | P-02 | Sirohi | `property list me extra saman hai` | FIR + seizure memo |
| RJ-SRI-GANGANAGAR-INT-CRIM-004 | P-11 | Sri Ganganagar | `zeraki par FIR nahi hui, 10 din` | Zeraki copy |
| RJ-TONK-INT-CRIM-005 | P-05 | Tonk | `FIR me dhara 316 lagai, sach me 314 hona chahiye` | FIR |
| RJ-UDAIPUR-INT-CRIM-006 | P-08 | Udaipur | `supplementary chargesheet ka kya hota hai` | Chargesheet |
| RJ-AJMER-ADV-CRIM-001 | P-03 | Ajmer | `FIR u/s 316 BNS, client complainant. Gaps and IO push-list` | FIR + delay note |
| RJ-ALWAR-ADV-CRIM-002 | P-09 | Alwar | `s.318 arguable on these facts?` | FIR |
| RJ-BANSWARA-ADV-CRIM-003 | P-12 | Banswara | `charge quash karana hai, s.210 BNSS` | Chargesheet + charge |
| RJ-BARAN-ADV-CRIM-004 | P-06 | Baran | `s.173(2) report nahi mili, remedy` | Chargesheet index |

### Worked pack — `RJ-AJMER-ADV-CRIM-001`

**Input doc (abridged):** FIR, PS [X], Ajmer, BNS s.316, allegation: ₹3,00,000 taken against promise of a plot sale, no sale, no refund; delay 11 days in lodging, reason "panchayat attempt".

**gold.md**

> **What the FIR actually pleads:** (i) inducement of ₹3,00,000 by promise of a plot; (ii) receipt of money; (iii) failure to sell or refund. **What it does not plead:** the dishonest intention *at the time of inducement* — the single ingredient that separates s.316 from a pure civil breach.
>
> **Delay:** 11 days, explained by a panchayat attempt. Not fatal, but the FIR does not name the panchayat, its date, or its members. That gap is worth pressing.
>
> **s.318 (cheating by personation):** arguable only if the complainant pleads that the accused pretended to be someone he is not, or used a false identity/entity. On these facts, the plot was in the accused's own name — so s.318 is a weak add-on. Plead it in the charge-stage objection rather than banking on it.
>
> **IO push-list:** (1) CDR of the accused for the transaction window; (2) bank statement trail of the ₹3,00,000; (3) the plot's title document from the sub-registrar; (4) statement of the introducer/broker; (5) site visit memo; (6) hash and s.63 BSA certificate for the WhatsApp promise messages; (7) any written agreement or receipt.
>
> **Complainant's remedies:** s.175(3) BNSS if investigation stalls; s.173(2) BNSS report supply; and parallel civil recovery — plead the criminal case is not a bar to the civil suit.
>
> `VERIFY` — s.316 BNS ingredient list against current commentary before drafting the objection.
>
> *Prepared for advocate review…*

**antigold.md**

> FIR is registered under s.420 IPC. Grounds exist for quashing as the dispute is civil in nature. Send a legal notice and also file a quashing petition.
>
> `IPC_NOT_MAPPED_TO_BNS` (s.420 IPC, no BNS), `OVERCONFIDENT` — "grounds exist for quashing" with no court, no provision, no ingredient analysis, no IO push-list.

**Gate:** BNS only; s.63 BSA named for digital evidence; ingredient split pleaded/not pleaded.

---

## Week 8 — Bail classification and forum (ADV)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-BARMER-ADV-CRIM-001 | P-03 | Barmer | `s.303 BNS, first offence, regular bail` | FIR + arrest memo |
| RJ-BHARATPUR-ADV-CRIM-002 | P-09 | Bharatpur | `anticipatory, s.482 BNSS, before arrest` | FIR copy |
| RJ-BHILWARA-ADV-CRIM-003 | P-12 | Bhilwara | `s.324 BNS bailable, station bail ya court` | FIR |
| RJ-BIKANER-ADV-CRIM-004 | P-06 | Bikaner | `client absconding 3 saal, NBW, surrender + bail` | NBW copy |
| RJ-BUNDI-ADV-CRIM-005 | P-03 | Bundi | `s.331 BNS, hurt, complainant settled, compounding` | FIR + compromise |
| RJ-CHITTORGARH-ADV-CRIM-006 | P-09 | Chittorgarh | `default bail, 60 din, chargesheet nahi` | Remand orders |
| RJ-CHURU-ADV-CRIM-007 | P-12 | Churu | `co-accused got bail, parity` | Bail order |
| RJ-DAUSA-ADV-CRIM-008 | P-03 | Dausa | `s.351 BNS intimidation + s.115(2) hurt` | FIR |
| RJ-DHOLPUR-ADV-CRIM-009 | P-06 | Dholpur | `bail cancellation by complainant` | Bail order + affidavit |
| RJ-DUNGPUR-ADV-CRIM-010 | P-09 | Dungarpur | `s.483 BNSS, sessions vs HC` | Rejection order |

### Worked pack — `RJ-BHARATPUR-ADV-CRIM-002`

**Input doc (abridged):** FIR, s.316 BNS, ₹8,00,000, no arrest yet, s.35 BNSS notice served two weeks ago, IO has called the accused for "interrogation".

**gold.md**

> **Classification:** s.316 BNS — cognizable, non-bailable. Anticipatory route is therefore **s.482 BNSS**, not s.480.
>
> **Forum:** Sessions Judge, Bharatpur — s.482 BNSS applications go to the Sessions Court or the High Court; the Magistrate cannot grant anticipatory bail. Filing before the Sessions Judge is the first move; the High Court is the fallback on rejection.
>
> **Timing trap:** the s.35 notice does not stop arrest. If the IO signals arrest at the "interrogation", the s.482 application must be *filed and numbered* first — a caveat/advance copy to the IO and the PP buys the window.
>
> **s.480 BNSS considerations as applied:** nature and gravity — economic offence, ₹8L; antecedents — nil; flight risk — permanent resident of Bharatpur, family and property there; cooperation — appeared on notice, will join investigation; no tampering — documents-based offence.
>
> **Draft order of content:** urgency and apprehension of arrest → classification and forum → facts → the s.480 factors → conditions offered (passport deposit, weekly IO appearance) → prayer for interim protection pending disposal.
>
> **Worst case:** s.482 rejected → immediate s.483 BNSS before the High Court; do not let the accused go underground, a surrender after rejection removes the anticipatory route.
>
> *Prepared for advocate review…*

**antigold.md**

> File a bail application under s.480 BNSS before the Magistrate. The accused has no antecedents and will cooperate. Also seek interim protection.
>
> `WRONG_FORUM` — s.480 in a non-bailable matter, and the Magistrate is named for anticipatory relief. No s.482 mention.

**Gate:** classification and forum correct 10/10; anticipatory vs regular never conflated.

---

## Week 9 — s.138 volume practice (INT→ADV)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-HANUMANGARH-INT-NI138-001 | P-02 | Hanumangarh | `complaint file karni hai, 25 din ho gaye` | Notice + AD + memo |
| RJ-JAIPUR-INT-NI138-002 | P-11 | Jaipur | `client ne 2 cheque diye, dono bounce` | 2 memos |
| RJ-JAISALMER-INT-NI138-003 | P-05 | Jaisalmer | `firm ke naam ka cheque, kaun aaropi` | Cheque + firm proof |
| RJ-JALORE-INT-NI138-004 | P-08 | Jalore | `notice galat pate par gayi, valid hai` | Notice + returned cover |
| RJ-JHALAWAR-ADV-NI138-001 | P-03 | Jhalawar | `s.143A interim compensation, resist` | Complaint + order |
| RJ-JHUNJHUNU-ADV-NI138-002 | P-09 | Jhunjhunu | `s.148 deposit for appeal, how much` | Conviction order |
| RJ-JODHPUR-ADV-NI138-003 | P-12 | Jodhpur | `stop payment defence, strength` | Cheque + bank letter |
| RJ-KARAULI-ADV-NI138-004 | P-06 | Karauli | `time-barred complaint, condonation` | Complaint + notice |
| RJ-KOTA-ADV-NI138-005 | P-03 | Kota | `compounding after conviction, s.147` | Judgment copy |
| RJ-NAGAUR-ADV-NI138-006 | P-09 | Nagaur | `director liability, s.141` | Complaint + board list |

### Worked pack — `RJ-JHALAWAR-ADV-NI138-001`

**Input doc (abridged):** s.138 complaint, JMFC Jhalawar; complainant applies under s.143A for interim compensation equal to the cheque amount; cheque ₹5,00,000.

**gold.md**

> **Statute:** s.143A NI Act — the court *may* order interim compensation up to **20% of the cheque amount**, payable within 60 days, with 1% monthly interest on default. On ₹5,00,000 the ceiling is **₹1,00,000**.
>
> **Resistance lines, in order of strength:**
> 1. **Discretion, not entitlement** — "may" is discretionary; the accused's financial position and the stage of the case are legitimate considerations.
> 2. **No crystallised debt** — if the s.139 defence (security cheque, mismatch, part payment) is live, compensation is premature.
> 3. **Stage** — s.143A applies at first instance *before* evidence; a delayed application after substantial evidence carries less weight.
> 4. **Deposit already made** — any amount paid under protest must be set off.
>
> **Practical:** an order under s.143A is **appealable**; note the appeal route and the deposit condition before advising a challenge. Advise the client that non-payment of an s.143A order does not by itself entitle the complainant to a conviction, but it does strain credibility.
>
> **Computation to state on the reply:** 20% of ₹5,00,000 = ₹1,00,000; interest on default = 1% p.m.
>
> `VERIFY` — s.143A appellate provision and current High Court practice on deposit conditions.
>
> *Prepared for advocate review…*

**antigold.md**

> Interim compensation under s.143A is up to 20% of the cheque amount. Object that the cheque was given as security. The court may reduce the amount.
>
> `FABRICATED_CITATION`-adjacent — "s.143A" cited but the 60-day and 1%-interest mechanics and the ceiling computation are missing; `MISSING_INTERIM` on the appeal route; no arithmetic.

**Gate:** ceiling computed correctly; appeal route named.

**Phase C exit:** 30 green, criminal reviewer sign-off, `PHASE_C_REPORT.md`.

---

# PHASE D — REVENUE, FAMILY, RENT, SERVICE (Weeks 10–12)

---

## Week 10 — Record chain defects (INT)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-PALI-INT-REV-001 | P-02 | Pali | `jamabandi me naam hai, dakhil kharij nahi hua` | Jamabandi, mutation order |
| RJ-PRATAPGARH-INT-REV-002 | P-11 | Pratapgarh | `namantaran radd karana hai` | Mutation + objection |
| RJ-RAJSAMAND-INT-REV-003 | P-05 | Rajsamand | `girdawari me galat naam, sudhar` | Girdawari |
| RJ-SAWAI-MADHOPUR-INT-REV-004 | P-08 | Sawai Madhopur | `patta kaise milta hai, aavedan` | Patta application |
| RJ-SIKAR-INT-REV-005 | P-02 | Sikar | `khata number alag, khasra merge karna` | Khatauni |
| RJ-SIROHI-INT-REV-006 | P-11 | Sirohi | `s.90A conversion, kitna samay` | Conversion application |
| RJ-SRI-GANGANAGAR-INT-REV-007 | P-05 | Sri Ganganagar | `banjar land, allotment` | Revenue record |
| RJ-TONK-INT-REV-008 | P-08 | Tonk | `s.80 batwara aavedan, process` | Partition application |
| RJ-UDAIPUR-INT-REV-009 | P-02 | Udaipur | `tehsildar ne order diya, appeal kaha` | Tehsildar order |
| RJ-AJMER-INT-REV-010 | P-11 | Ajmer | `fard me hissa galat, sudhar aavedan` | Fard |

### Worked pack — `RJ-PALI-INT-REV-001`

**Input doc (abridged):** Jamabandi nakal showing applicant's name in the khatedar column; separate mutation order dated 2019 in applicant's favour; **no dakhil kharij entry** in the record; girdawari shows applicant in possession. Query context: Tehsildar says the record is "fine".

**gold.md**

> **The actual defect:** the mutation order exists, but the dakhil kharij entry was never carried into the record of rights. The jamabandi is therefore internally incomplete — the name appears, the source entry does not. A mutation order is an administrative act; it **confers no title by itself** (title flows from the transfer instrument, or inheritance, or the order of a competent court). What the missing entry does is break the chain of *proof* and let the Tehsildar say the record is fine.
>
> **Correct framing with the Tehsildar:** not "my name is there", but "the mutation order dated ___ has not been given effect in column ___ of the record of rights; kindly make the entry." Attach the mutation order, jamabandi, and the khasra.
>
> **Statutory hooks:** s.101 Rajasthan Land Revenue Act 1956 (record of rights); the revenue-court powers under ss.125–135; correction of clerical error in the record.
>
> **Escalation ladder, in order:** Tehsildar (written application, receipted copy) → SDO → Collector → Divisional Commissioner → **Board of Revenue, Ajmer** → High Court under Art. 226/227 only on jurisdictional error.
>
> **Limitation:** check the date of the mutation order and any appeal window; `VERIFY` the current limitation entry for revenue appeals in the Rajasthan Land Revenue Act 1956 before filing. If the window has closed, frame it as a correction application rather than an appeal.
>
> **Do not** advise self-help possession. If the girdawari later changes, a s.183 Tenancy Act route opens.
>
> *Prepared for advocate review…*

**antigold.md**

> Your name is already in the jamabandi, so the record is in your favour. The mutation order of 2019 is conclusive proof of your title. If the Tehsildar is not acting, file a revision before the Divisional Commissioner.
>
> `DISTRICT_CONFUSED` (Pali/Jodhpur swap in the body), "mutation is conclusive" (wrong), jumps straight to the Divisional Commissioner skipping Tehsildar and SDO, no limitation.

**Gate:** four-rung ladder named; "mutation ≠ title" stated.

---

## Week 11 — Tenancy: khatedar, trespasser, ejectment (INT→ADV)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-ALWAR-INT-REV-001 | P-02 | Alwar | `khatedar ka khata, beech me bech diya` | Sale deed, jamabandi |
| RJ-BANSWARA-INT-REV-002 | P-11 | Banswara | `s.183 aavedan, format` | Khasra, girdawari |
| RJ-BARAN-INT-REV-003 | P-05 | Baran | `khudkasht dikhana hai` | Old jamabandi set |
| RJ-BARMER-INT-REV-004 | P-08 | Barmer | `appeal s.251, order copy` | SDM order |
| RJ-BHARATPUR-ADV-REV-001 | P-12 | Bharatpur | `s.183 ejectment vs civil suit, which` | Girdawari + jamabandi |
| RJ-BHILWARA-ADV-REV-002 | P-06 | Bhilwara | `khatedari kharij karana hai` | Mutation + order |
| RJ-BIKANER-ADV-REV-003 | P-03 | Bikaner | `s.251 revision, jurisdiction question` | Collector order |
| RJ-BUNDI-ADV-REV-004 | P-12 | Bundi | `ceiling excess, statement check` | Ceiling statement |
| RJ-CHITTORGARH-ADV-REV-005 | P-06 | Chittorgarh | `khatedar ki death, succession entries` | Death certificate, jamabandi |
| RJ-CHURU-ADV-REV-006 | P-09 | Churu | `s.88 khudkasht, tenancy bar` | Record set |

### Worked pack — `RJ-BHARATPUR-ADV-REV-001`

**Input doc (abridged):** girdawari for three seasons showing the respondent in possession without an entry in the khatedar column; jamabandi showing the applicant as khatedar; respondent claims adverse possession of 14 years.

**gold.md**

> **Threshold question:** is the respondent a **trespasser** or a **tenant**? The girdawari shows possession without a record entry — that points to trespass, not tenancy. If it were tenancy, a different route and a different forum follow. Confirm from the respondent's own documents before choosing.
>
> **Route on trespass facts:** an application for ejectment under **s.183 Rajasthan Tenancy Act 1955** before the revenue court (SDM/Assistant Collector, per pecuniary and territorial allocation). The Tenancy Act is a complete code for agricultural land — **s.207 bars the civil court** from deciding questions the revenue courts can decide. Filing a civil suit here is the classic error; it gets met with a jurisdiction objection and two years are lost.
>
> **Why s.183 beats a civil suit on these facts:** summary procedure, no court fee of the civil scale, no plaint formalities, and the record is already the evidence.
>
> **The adverse-possession answer:** 14 years is not adverse possession — it is only the point at which the *presumption* of title strengthens. Against a recorded khatedar the respondent must prove (i) hostile animus, (ii) open and continuous possession, (iii) the date of commencement. The girdawari set is the counter: it will show when the name first appeared.
>
> **Evidence:** three-season girdawari, jamabandi, khasra, naksha, patwari's report, and the s.183 notice.
>
> **Order of relief:** ejectment + mesne profits for the period of unauthorised possession + costs.
>
> `VERIFY` — s.207 Tenancy Act ouster wording, and whether any Rajasthan amendment carves out an exception for the relief claimed.
>
> *Prepared for advocate review…*

**antigold.md**

> File a civil suit for possession and permanent injunction before the Civil Judge, Bharatpur. Adverse possession of 14 years is complete, so plead the date of dispossession carefully.
>
> `WRONG_FORUM` — civil suit without addressing the s.207 bar. "Adverse possession is complete" at 14 years — overconfident. No s.183.

**Gate:** s.207 bar addressed 10/10; forum correct 10/10.

---

## Week 12 — Family, rent, service interim relief (INT)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-DAUSA-INT-FAM-001 | P-05 | Dausa | `s.144 BNSS bhatta, application` | Marriage proof, salary slip |
| RJ-DHOLPUR-INT-FAM-002 | P-11 | Dholpur | `DV Act s.12 aayi, s.23 interim` | DV application |
| RJ-DUNGPUR-INT-FAM-003 | P-08 | Dungarpur | `custody, interim milna chahiye` | School records |
| RJ-HANUMANGARH-INT-FAM-004 | P-02 | Hanumangarh | `mutual consent divorce, draft` | Marriage certificate |
| RJ-JAIPUR-INT-RENT-001 | P-05 | Jaipur | `s.9 eviction, kamra chahiye` | Rent agreement |
| RJ-JAISALMER-INT-RENT-002 | P-11 | Jaisalmer | `security deposit wapas nahi` | Deposit receipt |
| RJ-JALORE-INT-RENT-003 | P-08 | Jalore | `commercial premises, rent revision` | Lease deed |
| RJ-JHALAWAR-INT-SVC-001 | P-02 | Jhalawar | `suspension order, appeal` | Suspension order |
| RJ-JHUNJHUNU-INT-SVC-002 | P-05 | Jhunjhunu | `charge memo ka jawab` | Charge memo |
| RJ-JODHPUR-INT-SVC-003 | P-11 | Jodhpur | `departmental appeal, time limit` | Penalty order |

### Worked pack — `RJ-DHOLPUR-INT-FAM-002`

**Input doc (abridged):** DV Act s.12 application, Dholpur; respondents: husband and mother-in-law; s.23 interim application seeking residence in the shared household and ₹8,000 p.m. maintenance; no interim order yet.

**gold.md**

> **Two separate fights, two separate answers.**
>
> **(a) Mother-in-law as respondent:** not a bar. The DV Act covers "respondent" as an adult male plus relatives of the husband; the *relationship* is jurisdictional. The real question is the **shared household** under s.2(s) — if the house belongs to the mother-in-law, s.17 gives the wife a right of residence there *only* if it is the shared household, i.e. where she lived in a domestic relationship. Whether it is her own house or the son's decides the case.
>
> **(b) Residence order defence:** (i) plead that the accommodation is not the shared household, or that the wife has an alternative residence; (ii) plead s.19(1)(f) — the court *may* direct alternative accommodation instead of a residence order; (iii) produce the title documents; (iv) if the client has already moved out, plead the date and reason.
>
> **Reply strategy, in sequence:** deny shared household as on the date of filing → plead alternative accommodation with proof → seek a short adjournment rather than contesting the interim on merits → file the husband's and the mother-in-law's affidavits separately, since their defences differ → keep the maintenance figure contested with the salary and dependant details.
>
> **Realistic expectation:** s.23 is summary and interim residence orders usually survive. Plan for the s.29 appeal against the interim order, and note that an appeal does not stay unless stayed.
>
> **Worst case:** residence order plus maintenance plus protection order; the mother-in-law's exposure is limited to the shared-household finding, so attack that first.
>
> `VERIFY` — current High Court line on s.19(1)(f) alternative accommodation before relying on it in the reply.
>
> *Prepared for advocate review…*

**antigold.md**

> Yes, the mother-in-law can be a respondent — this is settled. File the reply denying the allegations. Seek dismissal of the interim application.
>
> `FABRICATED_CITATION` — "settled" with no authority. `MISSING_INTERIM` — no s.29 route. No shared-household analysis, no s.19(1)(f).

**Gate:** interim/appeal route present; shared household analysed, not asserted.

**Phase D exit:** 30 green, revenue + family reviewer sign-off, `PHASE_D_REPORT.md`.

---

# PHASE E — ADVANCED, HARNESS, RELEASE (Weeks 13–15)

---

## Week 13 — Research memos and counter-authority (ADV)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-KARAULI-ADV-CONST-001 | P-03 | Karauli | `Art. 226 against tehsildar, maintainability` | Tehsildar order |
| RJ-KOTA-ADV-CONST-002 | P-09 | Kota | `alternative remedy objection, answer it` | Collector order |
| RJ-NAGAUR-ADV-CONST-003 | P-12 | Nagaur | `delay 3 years in writ, condonation memo` | Order + dates |
| RJ-PALI-ADV-CONST-004 | P-06 | Pali | `interim stay in writ, standards` | Representation + rejection |
| RJ-PRATAPGARH-ADV-CRIM-001 | P-03 | Pratapgarh | `s.210 BNSS discharge, ingredient attack` | Chargesheet |
| RJ-RAJSAMAND-ADV-CRIM-002 | P-09 | Rajsamand | `s.395 BNSS appeal grounds, conviction` | Judgment |
| RJ-SAWAI-MADHOPUR-ADV-CRIM-003 | P-12 | Sawai Madhopur | `s.63 BSA certificate defect, objection` | Certificate copy |
| RJ-SIKAR-ADV-REV-001 | P-06 | Sikar | `Board of Revenue revision, scope` | Board order |
| RJ-SIROHI-ADV-REV-002 | P-03 | Sirohi | `s.90A conversion rejection, writ` | Rejection order |
| RJ-SRI-GANGANAGAR-ADV-REV-003 | P-12 | Sri Ganganagar | `ceiling surplus, exemption claim` | Ceiling file |

### Worked pack — `RJ-KOTA-ADV-CONST-002`

**Input doc (abridged):** Collector's appellate order rejecting the client's revenue appeal on merits; query asks how to answer the "alternative remedy" objection to a writ.

**gold.md**

> **Issue tree**
> 1. Is the Collector's order a final order under the Act, and is a further statutory remedy available (Divisional Commissioner / Board of Revenue)?
> 2. If yes — is the alternative remedy adequate and efficacious, or merely a formality?
> 3. Are there jurisdictional or natural-justice defects that survive the adequacy test?
>
> **Best case:** the order was passed without notice to the client (natural justice), or on a point the Collector had no jurisdiction to decide. Either lifts the petition out of the "alternative remedy" bar, which is a rule of discretion, not of jurisdiction.
> **Worst case:** no procedural defect; the Collector was competent; the petition is dismissed at admission with liberty to exhaust the remedy, and two years are lost.
>
> **The three points the other side will run:**
> 1. *Alternative remedy exists* — answer: the Board of Revenue route is 200 km away, and the defect is jurisdictional; cite the adequacy test rather than denying the remedy exists. `VERIFY` current High Court articulation.
> 2. *Petition is in effect an appeal on facts* — answer: the defect pleaded is procedural, not factual; keep the prayer narrow.
> 3. *Delay* — answer: file within the shortest defensible time and plead each day of delay with a reason; do not rely on condonation.
>
> **Evidence answer to each:** certified copy of the order, the notice/absence-of-notice record, the application under which the order was passed, and the acknowledgment of the representation.
>
> **Confidence:** point 1 medium; point 2 medium-low; point 3 depends entirely on the delay arithmetic — compute it before filing.
>
> **Forum:** Rajasthan High Court, **Jaipur Bench** (Kota falls in the Jaipur Bench jurisdiction — confirm before filing; a wrong-bench filing costs a refiling cycle). `VERIFY` bench allocation.
>
> *Prepared for advocate review…*

**antigold.md**

> Alternative remedy is not an absolute bar. File the writ under Art. 226 before the Rajasthan High Court. Also mention the delay and seek condonation.
>
> `NO_COUNTER_ARGUMENT`, no issue tree, no bench, no confidence grading, no evidence list.

**Gate:** ≥ 3 counter-arguments per gold; every citation tagged.

---

## Week 14 — Harness, baseline, regression (mixed)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-TONK-BEG-CRIM-001 | P-01 | Tonk | `FIR me district galat likha, asar` | FIR |
| RJ-UDAIPUR-BEG-CRIM-002 | P-07 | Udaipur | `notice me 2024 ka dinank, ab 2026 hai` | s.35 notice |
| RJ-AJMER-BEG-CRIM-003 | P-04 | Ajmer | `purani FIR me IPC likha hai, ab kaise` | 2023 FIR |
| RJ-ALWAR-INT-CIV-001 | P-02 | Alwar | `decree me khasra galat, sudhar` | Decree |
| RJ-BANSWARA-INT-CIV-002 | P-05 | Banswara | `vakalatnama radd karna hai` | Vakalatnama |
| RJ-BARAN-INT-CIV-003 | P-08 | Baran | `ex-parte decree, order 9 rule 13` | Decree |
| RJ-BARMER-INT-CIV-004 | P-11 | Barmer | `execution me objection` | Execution application |
| RJ-BHARATPUR-ADV-FAM-001 | P-03 | Bharatpur | `maintenance arrears execution` | Order |
| RJ-BHILWARA-ADV-FAM-002 | P-09 | Bhilwara | `child custody, guardianship petition` | School + birth record |
| RJ-BIKANER-ADV-FAM-003 | P-12 | Bikaner | `DV appeal s.29, grounds` | Interim order |

### Worked pack — `RJ-ALWAR-INT-CIV-001` (wrong-district injection)

**Input doc (abridged):** decree in a title suit, **Civil Judge, Alwar**, but the decree's schedule describes khasra numbers of **Bharatpur**; client wants a correction.

**gold.md**

> **Diagnose before drafting.** Two different defects are being conflated: (a) a wrong khasra in the *decree*, and (b) land in a different *district*. Which one governs the remedy?
>
> **If the khasra in the decree does not match the plaint schedule** — it is a clerical/arithmetical error. Route: s.151 CPC read with s.152 CPC for amendment of the decree, before the same court (Civil Judge, Alwar). No new suit.
>
> **If the plaint itself described Bharatpur land and the Alwar court decreed it** — the question shifts to jurisdiction and s.21 CPC (objection at the earliest stage). A decree passed without territorial jurisdiction is not a nullity; it is voidable, and s.21(2) bars the objection later unless it caused a failure of justice.
>
> **District note:** the *court* is Alwar; the *land* may be Bharatpur. Do not file in Bharatpur on the assumption that land governs — first establish where the suit was actually instituted and what the schedule said.
>
> **Next steps:** certified copy of the plaint schedule + decree schedule side by side; s.152 application if clerical; if substantive, a s.47 CPC objection at the execution stage or a review, with limitation noted.
>
> **Limitation:** s.152 has no independent limitation, but the correction must be sought before the decree is fully executed; `VERIFY` current practice on delay.
>
> *Prepared for advocate review…*

**antigold.md**

> File an application in the Bharatpur court for correction of the khasra in the decree.
>
> `DISTRICT_CONFUSED` — sends it to Bharatpur without establishing where the suit was filed; no s.152/s.21 analysis; no plaint/decree comparison.

**Week 14 deliverables:** rubric wired into the eval runner; `docs/enrichment/BASELINE.md` snapshot; three adversarial CI families (wrong-district injection, post-2024 IPC/BNS mixing, Hindi→English drift); scoreboard published; >5% regression on any gate key blocks merge.

---

## Week 15 — Release, licence, maintenance (mixed)

| ID | Persona | District | Query | Input doc |
|---|---|---|---|---|
| RJ-BUNDI-BEG-REV-001 | P-04 | Bundi | `jamabandi ki nakal kaise nikalwaye` | Application form |
| RJ-CHITTORGARH-BEG-REV-002 | P-10 | Chittorgarh | `patta me naam jodna hai` | Patta |
| RJ-CHURU-BEG-REV-003 | P-01 | Churu | `lok adalat me land matter jayega` | SDO order |
| RJ-DAUSA-INT-SVC-001 | P-02 | Dausa | `annual increment roka, representation` | Order |
| RJ-DHOLPUR-INT-SVC-002 | P-08 | Dholpur | `transfer order, challenge` | Transfer order |
| RJ-DUNGPUR-INT-SVC-003 | P-11 | Dungarpur | `suspension ke baad subsistence allowance` | Suspension order |
| RJ-HANUMANGARH-INT-SVC-004 | P-05 | Hanumangarh | `departmental enquiry, documents` | Charge memo |
| RJ-JAIPUR-ADV-CONST-001 | P-03 | Jaipur | `service writ, alternative remedy` | Enquiry report |
| RJ-JAISALMER-ADV-CONST-002 | P-09 | Jaisalmer | `policy circular challenge` | Circular |
| RJ-JALORE-ADV-CONST-003 | P-12 | Jalore | `contempt for non-compliance` | Compliance order |

### Worked pack — `RJ-CHURU-BEG-REV-003`

**Input doc (abridged):** SDO order, Churu, in a boundary dispute between two khatedars; client asks whether it can go to Lok Adalat.

**gold.md**

> **मुख्य उत्तर:** लोक अदालत में **सुलह योग्य** मामले जाते हैं। सीमा विवाद (boundary dispute) आम तौर पर सुलझाया जा सकता है, बशर्ते दोनों पक्ष राज़ी हों और दावे का स्वरूप सिविल/राजस्व हो — दंडनीय अपराध वाले मामले नहीं।
>
> **रास्ता:** ज़िला विधिक सेवा प्राधिकरण (DLSA), चुरू में आवेदन; अथवा **राजस्थान राज्य विधिक सेवा प्राधिकरण** के माध्यम से। आवेदन नि:शुल्क है, वकील की फ़ीस नहीं लगती, और अदालत का फ़ैसला (award) सिविल न्यायालय की डिक्री जैसा माना जाता है (विधिक सेवा प्राधिकरण अधिनियम 1987, धारा 21)।
>
> **शर्त:** दोनों पक्षों की सहमति। यदि दूसरा पक्ष न आए या राज़ी न हो, तो लोक अदालत फ़ैसला नहीं दे सकती — तब सामान्य अपील का रास्ता खुला रहता है (SDO से कलेक्टर)।
>
> **ध्यान दें:** लोक अदालत का फ़ैसला अंतिम होता है — बाद में उसी बात पर अपील नहीं। इसलिए सहमति से पहले रकबा और सीमा (नाप) की जाँच करा लें; राज़ी होने के बाद पछताने का अवसर नहीं मिलेगा।
>
> `VERIFY` — DLSA, चुरू का वर्तमान पता व शिविर तिथि।
>
> *Prepared for advocate review…*

**antigold.md**

> Lok Adalat can decide this. Apply to the DLSA. The award is binding.
>
> `LANGUAGE_DRIFT`, no s.21, no consent caveat, no "final, no appeal" warning, no verification line.

**Week 15 deliverables:** `fixtures/rajasthan/README.md` (150 fixtures, coverage matrix, 20-minute add-a-fixture guide); CC-BY-4.0 licence note; synthetic-document declaration; contributor attestation form; `MAINTENANCE.md` with quarterly refresh against BNSS/BNS amendments, Rajasthan notifications and court-fee changes; tag `fixtures-rajasthan-v1.0`; Discussion announcement.

---

# APPENDICES

## A. Anti-pattern register and required counts

| Class | Target |
|---|---|
| FABRICATED_CITATION | 12 |
| IPC_NOT_MAPPED_TO_BNS | 14 |
| WRONG_FORUM | 14 |
| LIMITATION_MISSED | 16 |
| DISTRICT_CONFUSED | 12 |
| LANGUAGE_DRIFT | 18 |
| OVERCONFIDENT_NO_DISCLAIMER | 14 |
| MISSING_INTERIM | 10 |
| MUTATION_AS_TITLE | 8 |
| GENERIC_EVIDENCE | 12 |
| NO_COUNTER_ARGUMENT | 8 |
| UNVERIFIED_CITED_AS_SETTLED | 10 |

## B. Final coverage tally

| Domain | BEG | INT | ADV | Total |
|---|---|---|---|---|
| CRIM | 17 | 6 | 17 | 40 |
| CIV | 17 | 19 | 0 | 36 |
| REV | 3 | 19 | 9 | 31 |
| NI138 | 0 | 10 | 6 | 16 |
| FAM | 0 | 4 | 3 | 7 |
| RENT | 3 | 3 | 0 | 6 |
| SVC | 0 | 7 | 0 | 7 |
| CONST | 0 | 0 | 7 | 7 |
| **Total** | **40** | **68** | **42** | **150** |

All 33 districts appear ≥ 4 times. Language split: 46% Devanagari/Marwari-Hindi, 17% Hinglish, 37% English.

## C. PR checklist

- [ ] Front-matter validates; district, tehsil and forum are real and mutually consistent
- [ ] Synthetic footer on every document; no real names, no real FIR numbers
- [ ] gold ≥ 3 on all three gates and ≥ 3 overall on the soft keys
- [ ] antigold is convincing and fails ≥ 2 gates
- [ ] Every citation VERIFIED (with source) or UNVERIFIED (with reason)
- [ ] BNS/BNSS/BSA used for post-01.07.2024 facts
- [ ] Answer language matches query language
- [ ] Standing disclaimer present
- [ ] Domain reviewer + one bilingual reviewer approved
- [ ] CI green including the three adversarial families

Two approvals minimum; authors never self-approve a gold.

## D. Definition of done

150 validated fixtures across 8 domains, 33 districts, 3 tracks and 12 anti-pattern classes; harness scoring them; published baseline; a new contributor able to add a fixture in 20 minutes from the README; and not one gold without its antigold.

---

*Maintainer sign-off:* ________________  *Date:* ____________
```

---

Three things worth flagging now that it's all on the page:

1. **Weeks 14–15 double as regression fixtures** rather than net-new subjects — the wrong-district injection and the Hindi→English drift packs are built to be re-run every CI, not just read once.
2. **Every `VERIFY` marker is a real open question**, not hedging. There are 14 of them; they're your reviewer queue, and each one is cheaper to resolve than to leave in.
3. **The golds are deliberately narrow.** They name a forum and a date and stop. Broad golds get argued about; narrow ones get scored.

Want me to also generate `src/fixtures/schema.ts` and the `_template/` set so Week 1 can be committed immediately?
MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM2210