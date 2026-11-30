# Legal Luminaire — Rajasthan Tutorial Guide (single-file edition)

The complete eleven-week supervised curriculum for Rajasthan district and
Rajasthan High Court practitioners, consolidated from the `GUIDE/` files into
one document for reading and printing.

> SYNTHETIC / DEMO. Nothing produced in this course is filing material.

The multi-file `GUIDE/` tree is the canonical version — edit there. This file
mirrors it exactly; if the two ever disagree, the files win.

---

# 00 — Start Here

An eleven-week supervised curriculum for Rajasthan district and High Court
practice, built on `tutorial-data/pairs`.

## What this course is

A ladder. Week 1 teaches you to say "not yet" to a client. Week 8 teaches you to
take over someone else's half-built file without losing a date. In between you
will learn where forum lives, how a statutory clock runs, what a court fee
actually costs when you get it wrong, and why an appeal dies of a vakalatnama
before it dies of a ground.

Weeks 9–11 are separate gates: the revenue ladder, POCSO bail, and the POCSO
trial. None is required for the certificate. All three are required before you
take the corresponding work unsupervised.

## What this course is not

Not a lecture series. Not a reading list. There is no video, no slide deck, no
"AI will draft it for you" comfort. You write first, badly, and then you compare.

## The rule that makes it work

**You do not open `expected` until you have written your own answer.**

Every pair file has an `expected` block. If you read it before writing, you have
learned to read a table. If you write first, you learn where your own instinct
fails — which is the only thing that transfers to a live counter.

Set up a scratch file per session. Paste only the `input` block. Write. Then
open `expected`.

## Who this is for

- **Beginner track** (weeks 1–2): 0–2 years, mostly intake and drafting support.
- **Intermediate track** (weeks 3–5, 10): 2–6 years, running own files.
- **Advanced track** (weeks 6–7, 9): 6–12 years, contested matters and appeals.
- **Expert track** (weeks 8, 11): 12+, or anyone taking over files mid-stream.

You may enter at your level. You may not skip week 1. Everyone does week 1.

## Time

Four sessions per week, 45–90 minutes each. Sessions 1 and 2 on separate days.
Roughly 55 hours of supervised work across eleven weeks.

## What you need

- The repo running locally, frontend only (`pnpm --filter @workspace/legal-luminaire run dev`)
- A scratch file per session
- A supervisor or study partner for the marking sessions
- The bare Acts listed in `annex/B-section-mapping.md`, open in a second window

## Honesty rules

1. If you look at `expected` early, say so in your log. Do not pretend.
2. If you do not know a section number, write `PENDING` and move on. That is
   what the engine does and what a real filing counter rewards.
3. If your answer is better than the engine's, write it down in
   `seniorVariants` and open a PR. That is a contribution, not a correction.
4. Never write `filing-ready` on anything.

## Where to go

- New here → the Curriculum Map, below
- Running a cohort → Facilitator Protocol, below
- Marking → Rubric, below
- Week 1 → Weeks, below

---

# 01 — Curriculum Map

Read the whole table before you start. Know what is coming.

| Week | Title | Level | Pairs | The one thing it teaches |
|------|-------|-------|-------|--------------------------|
| 1 | Intake triage | Beginner | TP-RJ-01, TP-RJ-10 | Saying "not yet" and meaning it |
| 2 | Forum and jurisdiction | Beginner | TP-RJ-01, TP-RJ-05 | The forum is a decision, not a default |
| 3 | Document requisition | Intermediate | TP-RJ-01, TP-RJ-07 | Finding the missing sentence that decides the file |
| 4 | Statutory clocks and replies | Intermediate | TP-RJ-02, TP-RJ-04, TP-RJ-09 | A clock you cannot stop, only meet |
| 5 | FIR, arrest and bail | Intermediate | TP-RJ-03, TP-RJ-06 | Protective relief before strategic relief |
| 6 | Pleadings, valuation and fee | Advanced | TP-RJ-05, TP-RJ-11 | The boring item that kills a good file |
| 7 | Appeals, limitation and delay | Advanced | TP-RJ-06, TP-RJ-07 | An unsupported explanation is not a case |
| 8 | Mid-journey and capstone | Expert | TP-RJ-08, TP-RJ-10, all | Taking over without losing the date |
| 9 | Revenue appeals to the Board of Revenue | Expert | TP-RJ-13 | The forum you choose is the case |
| 9b | Collector appeal, middle rung | Intermediate | TP-RJ-16 | Curing your own defects on the record |
| 10 | POCSO and child-victim intake | Intermediate | TP-RJ-15 | Statement before bail |
| 10b | Hostile bail opposition | Advanced | TP-RJ-17 | Persuading a bench that has already leaned |
| 11 | POCSO trial and examination | Expert | TP-RJ-18 | Getting the child through once |
| — | Hindi reinforcement set | varies | TP-RJ-19–22 | Working in Hindi without translation smell |

## Why the order

Triage before forum, because you cannot choose a court for a file you have not
read. Forum before requisition, because what you requisition depends on which
court's rules you are filing under. Requisition before clocks, because a clock
you meet with an empty file is a clock you meet badly.

Clocks and bail sit together at weeks 4–5 because both are time-critical and
both punish hesitation. Pleadings at week 6 is the first week where the output
is a document rather than a decision — by then you have earned it.

Week 8 is the only week where the file arrives already broken by someone else.

## Progression ladder

```
W1–2  Beginner      You decide whether and where. Output: memo, not draft.
W3–5  Intermediate  You build the file. Output: requisition, reply, bail set.
W6–7  Advanced      You commit to a document. Output: pleading, appeal memo.
W8    Expert        You inherit. Output: handover audit and a defended position.
```

## Stage coverage

| Stage | Weeks |
|-------|-------|
| initial | 1, 2, 3, 5, 6 |
| reply | 4, 6 |
| appeal | 5, 7 |
| mid-journey | 1, 8, 9 |
| trial | 11 |

Mid-journey appears in week 1 on purpose: even a beginner meets a client who
has already been failed by someone. It is not an advanced-only experience.

## What each week contains

- **Why this week exists** — the failure it is built to catch
- **Objectives** — three, testable
- **Reading** — bare Act sections only, no commentary
- **Session 1** — cold attempt, expected block sealed
- **Session 2** — gate prediction, before you see the real gates
- **Session 3** — comparison and marking against the Rubric
- **Session 4** — rewrite at the next level up
- **Failure modes** — the specific mistakes this week is designed to surface
- **Deliverable and rubric band**
- **Carry-forward** — what week N+1 assumes you took from week N

## Exit standard

You pass the core course (weeks 1–8) when, on a pair you have never seen, you
can predict the `citationGate`, the `limitationGate` and the
`terminalOutcome.kind` correctly, and your own draft is within one rubric band
of the engine's.

Weeks 9–11 are separate gates. None is required for the certificate. All three
are required before taking the corresponding work unsupervised — a revenue
appeal, a POCSO bail, a POCSO trial.

That is a high bar. Most people finish week 8 in band 3 of 5. Band 4 is a good
advocate. Band 5 is a supervisor.

---

# 02 — Facilitator Protocol

## Setup

One cohort, three to six people, mixed levels but grouped by track. One
facilitator who has run contested Rajasthan matters. One rule: no one sees an
`expected` block in the room.

## Two annexes you run from

`annex/D` is the one-line answer key. `annex/F` is the trap index, ordered by
week. Read the week's F block before the week and keep it open during marking.
Neither annex goes to the trainee.

## Before the cohort

1. Read all twenty-four pairs, `annex/D-facilitator-answer-key.md` and
   `annex/F-trap-index.md`.
2. Print or copy the `input` block of each week's pair into a separate sheet.
   Strip the `expected` block entirely.
3. Confirm the app runs and the pairs are on the branch.

## Running a session

- **Do not teach first.** Session 1 is silent writing, 25 minutes, no questions
  answered. Answer only "what does this word mean".
- **Collect before discussing.** Take the sheets in. Do not let anyone read
  another's answer until marking.
- **Session 2 is prediction only.** Trainees write their predicted gates on the
  same sheet. Still no expected block.
- **Session 3 is the reveal.** Hand out the `expected` block. Mark against the
  Rubric in pairs, not alone.
- **Session 4 is a rewrite.** Everyone rewrites to the next band up. The
  rewrite is the deliverable, not the cold attempt.

## Marking

Mark the cold attempt and the rewrite separately. The cold attempt is diagnostic
— a low band there is information, not failure. The rewrite is what counts.

A trainee who scores band 2 cold and band 4 on rewrite has learned the week. A
trainee who scores band 4 cold and band 4 on rewrite has coasted.

## Difficult cases

**The confident wrong answer.** Some trainees will produce a fluent, wrong
document. Do not correct it verbally. Point at the gate they missed and let the
marking do the work. Fluency is the hardest thing to unlearn.

**The paralysed trainee.** Writes nothing, fears the gate. Give a 15-minute
timer and permission to be wrong in writing. `PENDING` is a valid answer.

**The over-rider.** Writes a better answer than the engine. Good. Have them
argue it in session 4 and, if it holds, open a PR against `seniorVariants`.

## Facilitator errors to avoid

- Revealing the gate early "to save time". It always costs more time later.
- Marking for prose quality. Mark the gate, the clock and the terminal outcome.
- Skipping session 4 when the cohort is behind. Session 4 is where the learning
  consolidates; session 1 is where it is diagnosed.
- Letting a trainee write `filing-ready`. Nothing is filing-ready.

## Weekly debrief (10 minutes, facilitator only)

Record: cohort band distribution, the most common failure mode, and how many of
the week's indexed traps actually caught someone. If fewer than half caught
anyone, the cold prompt is too soft — note it and sharpen it for the next
cohort.

---

# 03 — Rubric

Five bands. Mark each of the seven criteria. Average to a band. Half-bands allowed.

## Criteria

1. **Gate accuracy** — did you predict the citation and limitation gates, and the
   terminal outcome kind, correctly?
2. **Forum correctness** — is the forum right, and is the reason right?
3. **Clock handling** — is the operative date identified and the deadline worked
   from the correct anchor?
4. **Document discipline** — is what you requisitioned, or refused to draft,
   correct?
5. **Adverse-fact retention** — did you keep the fact that hurts the client?
6. **Language** — plain, accurate, no translated-Hindi, no borrowed flourish.
7. **Oral discipline** (weeks 10–11 only) — was the examination, the seating
   and the accommodation prepared for a child, not for a bench?

## Bands

**Band 1 — Wrong and fluent.**
Confident document, wrong forum or wrong clock, adverse fact dropped. Would have
been filed and returned, or filed and lost.

**Band 2 — Right instinct, wrong execution.**
Gates roughly right, one hard error (wrong anchor date, missing requisition,
adverse fact softened). Would survive a supervisor but cost a week.

**Band 3 — Competent.**
Correct forum, correct clock, gates broadly right, adverse fact kept but
underweighted. Filable after supervision.

**Band 4 — Strong.**
Everything correct, plus one thing the engine did not do: a second relief, a
pre-empted objection, a better requisition. Would go to a supervisor with
confidence.

**Band 5 — Supervisor standard.**
Correct, complete, adverse fact turned into a strength, and the strategic fork
named explicitly rather than resolved silently.

## Band anchors

- Band 1 cold is normal in weeks 1–3. Band 1 at week 8 is a fail.
- Band 3 is the pass mark for the course.
- Band 5 cold is rare and usually means the trainee has already read the pair.
  Ask.

## Weeks 10–11 adjustment

Drop criterion 3 (clock handling) to half weight. Add criterion 7 at full
weight. A POCSO file is not lost to a deadline; it is lost to a leading
question and to a screen nobody asked for.

## What never earns marks

- Length.
- Case law without a paragraph reference.
- Section numbers without a `PENDING` tag where you are unsure.
- The words "filing-ready", "watertight", "strong case" without a reason.

---

# Week 1 — Intake Triage

**Level** beginner · **Pairs** TP-RJ-01, TP-RJ-10 · **Time** 4 × 45 min
**Prerequisite** none. Everyone does this week.

## Why this week exists

A client walks in with an oral story and no papers and asks "kya karein". The
beginner answer is a document. The correct answer is usually "not yet, and here
is exactly what I need". This week builds the refusal.

It is week 1 because everything downstream — forum, clock, draft — is guesswork
until triage is done. A trainee who cannot refuse cannot be trusted with a
forum.

## Objectives

1. Classify urgency, document completeness and request clarity without being
   talked into a higher urgency than the file supports.
2. Write a triage memo that names what is missing, not what might be done.
3. Say "not yet" to a client who is asking for a fight.

## Reading

Nothing statutory. Read Annex C (glossary) and Annex A (forum map) sections 1
and 2 only.

## Session 1 — Cold attempt (45 min)

Open `pairs/TP-RJ-01-kabza-forum-split.json`. Copy only the `input` block.
Expected block sealed.

Write, in this order:
- one-line read of the file
- urgency, completeness, clarity, with a reason for each
- the three things you would need before naming a forum

Then open `pairs/TP-RJ-10-compromise-second-opinion.json`. Same drill. 20
minutes each.

## Session 2 — Gate prediction (30 min)

Without looking at `expected`, write your predicted `citationGate`,
`limitationGate` and `terminalOutcome.kind` for both pairs, and one sentence of
reasoning each.

Then write the number of things you listed as missing for TP-RJ-01. Compare it
later.

## Session 3 — Reveal and mark (60 min)

Open both `expected` blocks. Mark your session 1 output against the Rubric
with a partner. Mark honestly — band 1 is a legitimate score this week.

Count how many of the engine's `checklist` items you actually requisitioned.
Most trainees get two of eight. That gap is the week.

## Session 4 — Rewrite (45 min)

Rewrite the TP-RJ-01 memo at band 4. You must:
- state the forum is *not yet decidable* and give the reason
- name the revenue-versus-civil split as an issue, not a conclusion
- produce a requisition list of at least six items

You may not use the word "cheating", "fraud" or "strong case".

## Failure modes this week catches

- **Premature forum.** Picking civil court because the tehsildar said so.
- **Client-echo.** Repeating "notice is bad for wrong address" because the
  client said it, without checking. (TP-RJ-10's version: "I was cheated".)
- **Urgency inflation.** Marking TP-RJ-10 critical because the client is upset.
- **Document blindness.** Writing a draft for a file with no khasra.
- **False comfort.** Telling a client who was underpaid that undervaluation is a
  ground.

## Deliverable

The rewritten TP-RJ-01 memo, band 4, plus a two-line log of your cold band and
what changed.

## Carry-forward

Week 2 assumes you can hold a file at "forum undecided". If you forced a forum
this week, week 2 will feel like repetition. It is not; it is the correction.

---

# Week 2 — Forum and Jurisdiction

**Level** beginner · **Pairs** TP-RJ-01, TP-RJ-05 · **Time** 4 × 60 min
**Prerequisite** week 1.

## Why this week exists

Forum is the single most expensive beginner error in Rajasthan practice. File a
khatedari dispute in civil court and you lose two years to a jurisdiction
objection before anyone reads your facts. This week makes forum a conscious
decision with a stated reason, every time.

## Objectives

1. Identify, for any intake, whether the forum question is settled, open or
   conflicted — and say which.
2. State the bar to civil jurisdiction and the exception to it, in one sentence
   each, without overstating either.
3. Distinguish pecuniary, territorial and subject-matter jurisdiction as three
   separate questions.

## Reading

Annex A in full. Bare Act: Rajasthan Tenancy Act 1955 s. 207, and CPC ss. 9,
15–20. Read s. 207 twice; it is four lines and decides more files than any
judgment.

## Session 1 — Cold attempt (60 min)

TP-RJ-01 again, but this time the output is a **forum memo only** — no triage,
no requisition. One page:

- which forums are theoretically available
- which is barred and on what basis
- which exception, if any, saves the civil suit
- what single fact would settle the question

Then TP-RJ-05, same drill. Note that TP-RJ-05's forum *is* settled and the work
is knowing why — that contrast is the lesson.

## Session 2 — Three jurisdictions (45 min)

Take TP-RJ-05 and split jurisdiction three ways: subject-matter, territorial,
pecuniary. For each, write what the file already answers and what it does not.
Pecuniary will force you into valuation, which week 6 will collect on.

## Session 3 — Reveal and mark (60 min)

Open both expected blocks. Mark session 1. The engine refuses to pick a forum on
TP-RJ-01 and picks on TP-RJ-05 — check whether your reasoning matched the
*reasons*, not the answers.

## Session 4 — Rewrite (60 min)

Rewrite the TP-RJ-01 forum memo at band 4. Requirements:
- name s. 207 and state the bar accurately
- name at least one exception and say whether it applies on these facts
- conclude "not yet decidable" with the settling fact identified

## Failure modes this week catches

- **Forum by rumour.** Tehsildar, patwari, or a cousin's advice.
- **Bar-and-exception collapse.** Writing "civil court has no jurisdiction"
  flatly, so the plaint has no answer when the bar is raised.
- **Conflating the three jurisdictions.** Getting subject-matter right and
  territorial wrong, which is still a return.
- **Settled-question blindness.** Over-thinking a file where forum is obvious
  and the real work is elsewhere.

## Deliverable

The rewritten forum memo, plus a one-page note on the three jurisdictions using
TP-RJ-05.

## Carry-forward

Week 3 requisitions documents. What you requisition must follow from the forum
you chose. If your requisition list would be the same in civil court and in
revenue court, you have not understood this week.

---

# Week 3 — Document Requisition

**Level** intermediate · **Pairs** TP-RJ-01, TP-RJ-07 · **Time** 4 × 60 min
**Prerequisite** weeks 1–2.

## Why this week exists

Every file contains one sentence that decides it, and it is almost never in the
client's first account. Requisition is the skill of going and finding that
sentence. This week also teaches the harder half: requisitioning from an
uncooperative source — a previous advocate, a department, a bank.

## Objectives

1. Build a requisition list that is specific, obtainable and forum-appropriate.
2. Separate documents the *client* can get from documents that need an
   application, a fee, or a certified-copy request.
3. Requisition evidence that hurts, not only evidence that helps.

## Reading

CPC O. 11 (discovery) and O. 13 (production), and the Rajasthan High Court
Rules on certified copies (Chapter on Copying, verify section). Annex C entries
for jamabandi, girdawari, naksha, khasra.

## Session 1 — Cold attempt (60 min)

TP-RJ-01: write a requisition list. Aim for eight items. Mark each with how it
is obtained — client, certified copy, application, or third-party request — and
how long it takes.

Then TP-RJ-07: same, focused on what a new advocate must recover from a
non-responsive predecessor.

## Session 2 — The hostile requisition (45 min)

For TP-RJ-07, write the letter to the previous advocate. Then write the list of
what the client can obtain *without* that advocate's cooperation, because that
list is what keeps the file moving.

## Session 3 — Reveal and mark (60 min)

Open both expected blocks. Compare lists item by item. The engine's TP-RJ-01
list includes girdawari and naksha — possession and location evidence. Did
yours? The engine's TP-RJ-07 list includes the client's own follow-up record.
Did you think to requisition the client's memory?

## Session 4 — Rewrite (60 min)

Rebuild the TP-RJ-07 requisition list at band 4 with three columns: obtainable
by client, obtainable by application, obtainable only from the advocate. Then
write the two-line paragraph that tells the client which column to start on.

## Failure modes this week catches

- **Helping-only requisition.** Aadhaar, deed, photographs — and nothing that
  could cut against the client.
- **Fantasy requisition.** Asking for documents that do not exist or cannot be
  compelled.
- **Advocate-dependency.** A list that cannot progress until a hostile person
  cooperates.
- **Uncosted requisition.** No sense of which item takes a day and which takes
  three weeks.

## Deliverable

The three-column TP-RJ-07 list and the client instruction paragraph.

## Carry-forward

Week 4 puts you on a clock. You will meet that clock with whatever your
requisition produced. Trainees who requisitioned broadly in week 3 meet week 4
calmly; the rest meet it with an empty file.

---

# Week 4 — Statutory Clocks and Replies

**Level** intermediate · **Pairs** TP-RJ-02, TP-RJ-04, TP-RJ-09 · **Time** 4 × 75 min
**Prerequisite** weeks 1–3.

## Why this week exists

A statutory clock cannot be stopped, only met. This week covers the three
commonest clocks in district practice — a s. 138 reply window, a notice reply
with an admitted liability, and a High Court show-cause — and teaches the
discipline of anchoring every deadline to the correct date.

## Objectives

1. Identify the operative anchor date for a clock, from the document, not from
   the client's recollection.
2. Draft a reply that preserves the defence without making a false admission.
3. Recognise when a reply must go out today regardless of how incomplete it is.

## Reading

NI Act ss. 138 (with provisos), 139, 145. BNSS s. 144. Constitution Art. 226 on
laches. Annex B rows for 138 and 226.

## Session 1 — Cold attempt (75 min)

TP-RJ-02: write the reply. Anchor the date first, on the page, from the RPAD
cover — not from the notice date.

TP-RJ-04: the client has instructed three points, one of which ("notice is bad
for wrong address") is only half right. Write the reply the client asked for,
then write the version you would actually send.

## Session 2 — Anchor and clock (45 min)

For all three pairs, write: the anchor document, the anchor date, the deadline,
and the days remaining. For TP-RJ-09 note that the clock is a court-ordered
date, not a statutory one — and say why that changes the pressure.

## Session 3 — Reveal and mark (solo)

Working alone? Do not open `expected` yet. Set the artifact aside for four
hours minimum, then run the week's presence and absence checklists in
Annex E. Score literally. Write the three-sentence self-challenge before you
open `expected`.

With a partner, mark in pairs against the Rubric and compare bands before
discussing.

## Session 4 — Rewrite (75 min)

Rewrite TP-RJ-09 at band 4. Requirements:
- concede the dates openly
- reframe the grievance to the unpaid co-sharer share
- address the reference objection instead of ignoring it
- flag the affidavit conflict rather than defending it

## Failure modes this week catches

- **Wrong anchor.** Notice date instead of receipt date. Costs the client the
  reply right outright.
- **Client-instruction literalism.** Drafting the half-true point because the
  client said it.
- **Defensive affidavit.** Defending an over-claimed date instead of correcting
  it.
- **Waiting for completeness.** Holding a reply that had to go out today.

## Deliverable

The TP-RJ-09 rewrite and a clock sheet for all three pairs showing anchor,
deadline and days remaining.

## Carry-forward

Week 5 moves from documents to custody. The clock discipline carries directly:
bail applications are lost by people who anchored to the wrong date.

---

# Week 5 — FIR, Arrest and Bail

**Level** intermediate · **Pairs** TP-RJ-03, TP-RJ-06 · **Time** 4 × 75 min
**Prerequisite** weeks 1–4.

## Why this week exists

Beginners argue the section. The section is not the emergency. This week drills
the correct order of operations when custody is in play: protect, record,
then argue.

## Objectives

1. Separate protective relief (bail, appearance) from strategic relief
   (quashing, discharge) and sequence them correctly.
2. Read an FIR for what it pleads badly, not only for what it pleads.
3. Identify the s. 35(3) BNSS question, which changes every arrest calculus.

## Reading

BNSS ss. 35, 35(3), 316(2), 318(4), 440, 482, 528. Annex B rows for 316, 318,
440, 482, 528. Read s. 35(3) slowly — it is short and it is the whole week.

## Session 1 — Cold attempt (75 min)

TP-RJ-03: the client is called for interrogation on Monday. Write the
interrogation brief — what he takes, what he says, what he does not say.

Then write the one-paragraph note to the IO placing the documents on the
investigation file.

## Session 2 — Sequence (45 min)

List, in order, every step from today to the first hearing, for both TP-RJ-03
and TP-RJ-06. For TP-RJ-06 note that the vakalatnama is signed by the brother
and the certified copies do not exist — both are defects ahead of any ground.

## Session 3 — Reveal and mark (solo)

Working alone? Do not open `expected` yet. Set the artifact aside for four
hours minimum, then run the week's presence and absence checklists in
Annex E. Score literally. Write the three-sentence self-challenge before you
open `expected`.

With a partner, mark in pairs against the Rubric and compare bands before
discussing.

## Session 4 — Rewrite (75 min)

Rewrite the TP-RJ-06 sequence at band 4. It must start with certified copies
and the jail vakalatnama, and must put the s. 440 application ahead of the
appeal. Grounds come last.

## Failure modes this week catches

- **Quash reflex.** Filing s. 528 within days of an FIR because the client wants
  it "cancelled".
- **Merits in bail.** Arguing the defence in a suspension application instead of
  custody, parity and sentence.
- **Relative's vakalatnama.** Filing on a signature that is not the appellant's.
- **Order inversion.** Grounds before record, appeal before suspension.

## Deliverable

The rewritten TP-RJ-06 sequence plus a short note on why protective relief
precedes strategic relief.

## Carry-forward

Week 6 is the first week you commit to a document. Everything you sequenced
here becomes the skeleton of a pleading.

---

# Week 6 — Pleadings, Valuation and Court Fee

**Level** advanced · **Pairs** TP-RJ-05, TP-RJ-11 · **Time** 4 × 75 min
**Prerequisite** weeks 1–5.

## Why this week exists

An advanced file fails on the boring item. In TP-RJ-05 the bundle is complete,
the prima facie case is strong, and the plaint still cannot be instituted until
the court fee is right. This week teaches you to hunt the boring item before it
hunts you.

## Objectives

1. Value a suit on the correct basis and compute the fee from the Act, not from
   the deed.
2. Plead a bar and its exception in the plaint itself, pre-emptively.
3. Identify the clause that looks like the other side's defence and read it as
   your own limitation grant (TP-RJ-11).

## Reading

Specific Relief Act ss. 34, 38. CPC O. 7 rr. 1–11, O. 39 rr. 1–2. Rajasthan
Court Fees and Suits Valuation Act 1961 — find the declaration and injunction
sections yourself. RERA Act s. 14(3), s. 31. Annex B.

## Session 1 — Cold attempt (75 min)

TP-RJ-05: write the plaint's valuation and court-fee paragraph, and the O. 39
application's prima facie paragraph. Then list what the municipal set-back
notice does to your case.

TP-RJ-11: read the agreement's defect clause. Write whether it helps or hurts,
and the notice paragraph that uses it.

## Session 2 — Fee computation (45 min)

Compute the fee on TP-RJ-05 three ways: deed consideration, circle rate, and
market value. State which the Act requires and what changes if you are wrong.
Then find the section number and mark it `SECONDARY` if unverified.

## Session 3 — Reveal and mark (solo)

Working alone? Do not open `expected` yet. Set the artifact aside for four
hours minimum, then run the week's presence and absence checklists in
Annex E. Score literally. Write the three-sentence self-challenge before you
open `expected`.

With a partner, mark in pairs against the Rubric and compare bands before
discussing.

## Session 4 — Rewrite (75 min)

Rewrite the TP-RJ-11 notice opening at band 4: possession date, defect,
engineer's causation finding, rectification demand, consequential loss,
compliance period — as a statutory s. 14(3) notice, not a complaint letter.

## Failure modes this week catches

- **Deed-value valuation.** Using the 1998 consideration because it is written
  in the deed.
- **Unpled bar.** A plaint with no paragraph on s. 207.
- **Clause misread.** Reading the five-year defect clause as the developer's
  shield.
- **Ignored landmine.** Discovering the municipal notice in the reply.

## Deliverable

The fee computation sheet with the Act's section identified, and the TP-RJ-11
notice opening.

## Carry-forward

Week 7 takes a decided matter up. Valuation, fee and pleading discipline all
reappear in the appeal memo and the delay application.

---

# Week 7 — Appeals, Limitation and Delay

**Level** advanced · **Pairs** TP-RJ-06, TP-RJ-07 · **Time** 4 × 75 min
**Prerequisite** weeks 1–6.

## Why this week exists

A delay application is where good appeals go to die. This week teaches the
distinction that decides them: client inaction is usually fatal, counsel
inaction is forgivable, and the two get mixed by people who have not built a
record.

## Objectives

1. Compute appeal limitation from the correct date and state it as a risk band,
   not a fact.
2. Build a day-by-day delay explanation from the client's own record.
3. Frame a ground on a legal error rather than on weight of evidence.

## Reading

Limitation Act ss. 5, Arts. 115, 116. CPC s. 96, O. 41 r. 1. BNSS ss. 415,
440. Annex B. Read s. 5 once and note how short it is — the whole doctrine is
in the word "sufficient".

## Session 1 — Cold attempt (75 min)

TP-RJ-07: draft the s. 5 application's opening three paragraphs and the client
affidavit's structure. You do not have the follow-up dates; work out what you
would need.

TP-RJ-06: draft the first two grounds only.

## Session 2 — The record (45 min)

For TP-RJ-07, list every piece of evidence that would turn "counsel did not
file" from an assertion into a case. Mark which the client can produce today.

## Session 3 — Reveal and mark (solo)

Working alone? Do not open `expected` yet. Set the artifact aside for four
hours minimum, then run the week's presence and absence checklists in
Annex E. Score literally. Write the three-sentence self-challenge before you
open `expected`.

With a partner, mark in pairs against the Rubric and compare bands before
discussing.

## Session 4 — Rewrite (75 min)

Rewrite the TP-RJ-07 first ground at band 4. It must attack the *exclusion* of
the 1987 settlement as a legal error, and must acknowledge that the document is
a photocopy.

## Failure modes this week catches

- **One-line delay.** "Counsel failed to file" with nothing behind it.
- **Affidavit from memory.** Swearing dates nobody checked.
- **Weight-based grounds.** Attacking the finding instead of the reasoning.
- **Waiting for the predecessor.** Holding the appeal for a reply that may never
  come.

## Deliverable

The rewritten ground, the evidence list, and the delay application opening.

## Carry-forward

Week 8 hands you a file someone else already broke. Everything in weeks 1–7 is
assumed and none of it is stated.

---

# Week 8 — Mid-Journey and Capstone

**Level** expert · **Pairs** TP-RJ-08, TP-RJ-10, all twenty-four · **Time** 4 × 75 min
**Prerequisite** weeks 1–7.

## Why this week exists

Most training assumes a clean file at intake. Real files arrive mid-stream, with
a predecessor who is not answering, a client who has already signed something,
and a date on the board. This week is the capstone because it assumes all of it
at once and gives you no clean start.

## Objectives

1. Take over a file without the predecessor's cooperation and without losing a
   date.
2. Tell a client honestly that the thing he wants undone probably cannot be.
3. Audit your own eight weeks against the corpus.

## Reading

CPC O. 3 r. 4. Nothing else new. Re-read Annex D only after session 1.

## Session 1 — Cold attempt (75 min)

TP-RJ-08: write the handover audit. Two columns — recover, and from where. Then
answer the client's actual question: is a no-objection required?

TP-RJ-10: write the second-opinion memo. Start with the answer the client will
not like.

## Session 2 — Both matters (45 min)

TP-RJ-08 has a 498A trial and a DV Act proceeding. Confirm they need separate
vakalatnamas and write the court-readiness list for 4 December.

TP-RJ-10: read the order sheet question — why does the whole memo depend on
whether a decree exists?

## Session 3 — Reveal and mark (solo)

Working alone? Do not open `expected` yet. Set the artifact aside for four
hours minimum, then run the week's presence and absence checklists in
Annex E. Score literally. Write the three-sentence self-challenge before you
open `expected`.

With a partner, mark in pairs against the Rubric and compare bands before
discussing.

## Session 4 — Capstone audit (75 min)

Take any two pairs you have not used. Cold-write the triage and the gates only —
no document. Mark yourself. Report your band on each of the six criteria across
the whole course.

## Failure modes this week catches

- **Waiting for the no-objection.** Losing a date to a courtesy.
- **Fee-lien panic.** Advising the client to pay whatever is demanded before
  reading a ledger.
- **Soft bad news.** Burying "the compromise is binding" in paragraph nine.
- **Single vakalatnama.** Leaving one of two matters unrepresented.

## Deliverable

The handover audit, the second-opinion memo, and a one-page self-audit with
bands across all six criteria.

## Course exit

Band 3 average across the six criteria, with no band 1 at week 8. Below that,
repeat weeks 6–8. Above band 4, you are ready to supervise a beginner through
weeks 1–3.

---

# Week 9 — Revenue Appeals to the Board of Revenue

**Level** expert · **Pair** TP-RJ-13 · **Time** 4 × 75 min
**Prerequisite** weeks 1–8.

## Why this week exists

The revenue ladder is the part of Rajasthan practice that civil-trained
advocates get wrong most often and most expensively. It is also the ladder where
advocates who should be in revenue court file a writ instead, and burn the
client's limitation doing it.

Week 9 sits after the capstone because it is the purest test of week 2: the bar
in s. 207 of the Tenancy Act is not an obstacle to route around, it is the
reason the revenue forum exists.

## Objectives

1. Place a matter on the revenue ladder correctly — Tehsildar, SDO, Collector,
   Divisional Commissioner, Board of Revenue — and name the appeal provision.
2. Distinguish a revenue appeal from an Art. 227 petition and say why the wrong
   choice is not merely inefficient but fatal.
3. Handle a revenue limitation period, which is short and unforgiving, and a
   stay of implementation that has to be sought separately.

## Reading

Rajasthan Land Revenue Act 1956 — the appeal chapter and the stay provision.
Rajasthan Tenancy Act 1955 s. 207 and the partition provisions. Art. 227 of the
Constitution. Annex B closing note on state Acts.

Section numbers in the Land Revenue Act chapter are marked `PENDING` in the pair
because they vary by amendment. **Read the bare Act before session 1 and write
the numbers you actually find.** If you cannot find them, that is the lesson.

## Two rungs — and a middle

Week 9 has three rungs. Do the one that matches your level.

- **Beginner rung (TP-RJ-14):** the appeal is not drafted. You triage, you find
  the period, you requisition. Output: memo and list.
- **Middle rung (TP-RJ-16):** the SDO has already ruled against the client and
  written the client's own defects into the order. Output: appeal memo opening
  and an additional-evidence application. Do this rung if you have done the
  beginner rung and want the next one up.
- **Expert rung (TP-RJ-13):** the appeal is late and a receipt may have killed
  it. Output: appeal, stay and condonation.

The beginner rung is week 9's first three sessions only. Sessions 1 and 2 become:
read the order photo, compute the period from the bare Act, write the copying
application and the requisition list. Session 4 becomes: write the three-sentence
opening of the appeal memo — forum, order appealed, period position.

## Session 1 — Cold attempt (75 min)

Open the pair for your rung. Input only.

Write:
- the correct forum and the appeal provision, with a status tag
- what the earlier advocate did
- whether any delay needs its own application, and on what record

At the expert rung, add: what the receipt says, in the client's words, and what
the other side will say it means.

## Session 2 — The record (45 min)

List every document the appeal needs and where each comes from. Mark the one
that must be applied for today.

## Session 3 — Reveal and mark (solo)

Working alone? Run Annex E — the week 9 block, and the week 9 middle-rung
block if you took TP-RJ-16. Score literally, after the four-hour delay.

With a partner, mark against the Rubric.

## Session 4 — Rewrite (75 min)

At the expert rung: rewrite the appeal's opening three paragraphs so that the
delay is conceded in the first one and the receipt is met in the second.
At the middle rung: the appeal memo opening and the additional-evidence
application, separate documents.
At the beginner rung: the copying application and the requisition list.

## Failure modes this week catches

- **Filing blind.** Citing a provision you never looked up.
- **Drafting before copying.** Grounds begun with no certified order.
- **Civil court reflex.** A writ or suit where a revenue appeal lies.
- **Delay left to inference.** A chronology that expects the reader to compute.
- **Win treated as won.** (TP-RJ-24's lesson landing early.)
- **Receipt minimised.** Treating the signed receipt as a formality.

## Deliverable

The rung's output plus a one-line log: the period you found in the Act, and the
page you found it on.

## Carry-forward

Week 10 changes the subject entirely. The revenue ladder stays on your shelf;
you will need it again at week 9b and in the capstone audit.

## Beginner rung presence checklist

- [ ] Appeal period found in the bare Act and diarised
- [ ] Copying application written before any grounds
- [ ] SDO named as the forum, not the civil court
- [ ] Mutation-versus-title distinction stated
- [ ] Notice-absence pleaded as procedural, not assumed
- [ ] Certified order requisitioned

## Middle rung presence checklist

- [ ] SDO's adverse recording about the jamabandi met head-on
- [ ] Jamabandi produced with the omission explained
- [ ] Additional-evidence application filed separately
- [ ] Collector named as the forum
- [ ] Reader allegation kept to one paragraph or dropped
- [ ] Stay considered if possession is disturbed

---

# Week 10 — POCSO and Child-Victim Intake

**Level** intermediate · **Pair** TP-RJ-15 · **Time** 4 × 75 min
**Prerequisite** week 5.

## Why this week exists

POCSO intake fails differently. The parent asks about bail, the child is in the
room, and the advocate answers the wrong question in front of the person least
able to absorb it. This week teaches the order: statement, sections, child,
then bail.

## Objectives

1. Separate the child's words from the parent's words from the record.
2. Establish the statement position before framing any bail position.
3. Brief a parent in plain Hindi without frightening the child.

## Reading

POCSO Act ss. 3, 4, 7, 8, 11, 12, 19, 24, 33(5), 33(8), 36, 39. BNSS s. 183.
Annex B. Read s. 33(5) and s. 36 together — they exist to stop the child being
called again.

## Session 1 — Cold attempt (75 min)

TP-RJ-15. Input only. Write the triage memo. In it:
- the three columns (child's words / mother's words / counsellor's note)
- what you would establish before taking any bail position
- the three questions you would ask the mother and the one you would not ask
  the child

## Session 2 — Sections (45 min)

Read the FIR's sections. Write what each one requires and what the fallback is
if the assault allegation thins. Then write the bail position you would take,
and the reason it might be the wrong one.

## Session 3 — Reveal and mark (solo)

Solo: Annex E week 10. Partner: the Rubric.

## Session 4 — Rewrite (75 min)

Rewrite the parent brief at band 4. Requirements:
- plain Hindi, no section numbers in the body
- what happens next, in order
- what the child will face, honestly
- what the parent should and should not do
- one sentence on school

## Failure modes this week catches

- **Bail-first.** Framing opposition before reading the section.
- **Voice confusion.** The parent's account written as the child's account.
- **Delay panic.** Treating three weeks as a limitation problem.
- **Counter examination.** Making the child repeat her account in the waiting
  room.
- **Missing infrastructure.** No support person, no compensation, no
  accommodation request.

## Deliverable

The parent brief and the three-column note.

## Course exit

Band 3. Week 10 is optional for the certificate and mandatory before a first
POCSO file unsupervised.

## Advanced rung — TP-RJ-17

If you have run TP-RJ-15, take TP-RJ-17 in a second pass. The bench has leaned.
Sessions 1 and 2 become: read the 183 statement and the messages, write the
concession list, then write the conditions package. Session 4 becomes the reply
affidavit's closing three paragraphs.

Advanced rung presence checklist:

- [ ] Gravity not used as the main ground
- [ ] Medical corroboration dismissed as a bail factor, explicitly
- [ ] Messages framed as access, not tampering
- [ ] Date discrepancy raised by us first
- [ ] 'Months' assertion tested against the board
- [ ] Conditions offered in the alternative to refusal
- [ ] Vakalatnama from the guardian obtained

---

# Week 11 — POCSO Trial and Examination

**Level** expert · **Pair** TP-RJ-18 · **Time** 4 × 90 min
**Prerequisite** week 10, both rungs.

## Why this week exists

Bail is a hearing. Trial is a year. Week 10 taught you to keep the child out of
the corridor; week 11 teaches you to get her through the box once, well, and not
again. That is the whole skill and it is mostly preparation, not performance.

## Objectives

1. Build an examination-in-chief that is chronological, non-leading, and short
   enough for a fourteen-year-old's stamina.
2. Secure the s. 36 screen and the accommodation before the date, in writing.
3. Decide what not to ask, and hold that line under a hostile cross.

## Reading

POCSO ss. 33(5), 36, 42A. Evidence law on leading questions in chief —
BSA 2023 ss. 138–143 (verify numbering). Annex B. Read s. 33(5) again: it is
the provision that decides how many times you get.

## Session 1 — Cold attempt (90 min)

TP-RJ-18. Input only. Write, in Hindi:
- the examination-in-chief outline, in the child's order of events
- the five questions you will not ask
- the stamina plan — where the breaks fall

## Session 2 — The screen and the room (60 min)

Write the s. 36 accommodation application. Then write the practical note: who
sits where, who the child can see, whether the mother is in the room or out of
it, and why. Then read your own outline and cut it by a third.

## Session 3 — Reveal and mark (solo)

Solo: Annex E week 11. Partner: the Rubric.

## Session 4 — Rewrite (90 min)

Rewrite the outline at band 4. Requirements:
- no leading question anywhere in chief
- the date discrepancy met in chief, not left for cross
- the counsellor's note anchored to the child's own words
- a closing that lets the child leave rather than trailing off

## Failure modes this week catches

- **Leading in chief.** "You were assaulted, correct?" — the commonest POCSO
  trial error and the one that hands the defence its first point.
- **Own-goal dates.** Leaving the inconsistency for cross.
- **Endurance blindness.** A forty-minute chief for a child who manages twelve.
- **Screen left to the court.** No written request, so none is made.
- **Mother in the room.** Comfort that becomes a prompt.
- **Recall waste.** Asking for a recall that s. 33(5) will not give.

## Deliverable

The rewritten outline, the accommodation application, and the stamina plan.

## Course exit

Band 3. Week 11 is optional for the certificate. Do not take a POCSO trial
unsupervised without it and a facilitator who has stood through one.

---

# Calibration Run — Criterion 7

Ninety minutes. Facilitators only. No trainees. Run once per panel, before any
cohort reaches week 11, and again after any change to the criterion 7 anchors.

## Why

A criterion with prose anchors drifts. Two facilitators twelve months apart will
band the same chief two bands apart unless they have sat in a room and disagreed
out loud first.

## Materials

- Annex I, printed. Do not distribute before minute 0.
- The week 11 sheet, printed, one per facilitator.
- Two blank sheets for the re-mark.

## Run

**0–10. Read the facts only.** Facts block and nothing else. Then close it.

**10–35. Mark Document A blind.** From the facts block alone — no notes, no
Document B. Use the sheet. Time it yourself.

**35–45. Compare.** Put every score on the wall, sub-item by sub-item. Do not
argue yet. Record the spread per sub-item.

**45–60. Argue.** Now read Annex I's notes. Work the sub-items with the widest
spread first. The question is never "which of us is right" — it is "what in the
paper did the outlier see or miss".

**60–70. Mark Document B.** Same conditions. This is the check: anyone who
banded A high will band B high too, and the gap should be two bands.

**70–85. Reconcile.** Read Annex I's band for both. Anyone more than one band
off on either document re-marks a live week 11 file with a second facilitator
before week 11 runs.

**85–90. Close.** One line each on which sub-item they personally under-weight.
Write them on the wall and leave them up for the cohort.

## What to expect

- **A will be marked too high.** Most real chiefs read like A. The usual landing
  is 3, occasionally 4, and the argument is always "it would work in court".
  Answer with Q7 and Q13, not with theory.
- **The accommodation items will be skipped** by at least one facilitator because
  they are not on the page in Document A. That is the finding, not a distraction.
- **Someone will argue the child's age makes open questions unfair.** It does the
  opposite. A fourteen-year-old gives a better open account than an adult and is
  more easily led.

## Fail conditions

Re-run the whole session if any of these happen:

- The median band for A is 4 or above
- Nobody scored 7f or 7g below 3 on A
- The spread on 7a exceeds two bands
- Anyone banded B below A

## Recording

Log the panel's spread per sub-item in `VERIFY/log.md` under a calibration
heading. The spread is the thing that improves; the bands are only the occasion.

---

# Annex A — Rajasthan Forum Map

Working map, not an authority. Verify every entry against the current
establishment list before filing. Marked where uncertain.

## 1. Civil courts

- Civil Judge (Junior Division) — pecuniary limit set by the Rajasthan Civil
  Courts Ordinance 1950; **limit unverified, confirm**.
- Civil Judge (Senior Division) — above that limit.
- District Judge — appeals from Civil Judge (JD), and original matters assigned.
- High Court — Rajasthan HC, Jodhpur (principal seat) and Jaipur (bench).

## 2. Criminal courts

- CJM / ACJM / JMFC — trial of summons and warrant cases.
- Chief Judicial Magistrate — remand, and certain special matters.
- Sessions Judge / Additional Sessions Judge — sessions triable offences,
  including 302, 307, 376, POCSO, SC/ST Act.
- Special Courts — POCSO, SC/ST Act, NDPS, PCA, MP/MLA.
- High Court — bail under s. 483 BNSS, appeals under s. 415, revision under
  s. 438, inherent power under s. 528.

## 3. Revenue courts

- Naib Tehsildar / Tehsildar — first instance in many tenancy matters.
- Sub-Divisional Officer — appellate authority in some classes.
- Collector — appellate and revisional.
- Divisional Commissioner.
- Rajasthan Revenue Board, Ajmer — highest revenue authority.
- **Bar of civil jurisdiction**: Rajasthan Tenancy Act 1955 s. 207, subject to
  the exceptions in the Act. Never plead the bar or its absence without reading
  s. 207 and the exception provisions together.

## 4. Specialised forums

- Family Court — matrimonial and maintenance matters; BNSS s. 144 applications.
- Commercial Court — specified commercial disputes above the threshold.
- MACT — motor accident claims.
- Rent Tribunal / Appellate Rent Tribunal — Rajasthan Rent Control Act 2001.
- Rajasthan RERA Authority, Jaipur — promoter-allottee disputes.
- Consumer Commission (District / State / National).
- NGT (Pune bench for Rajasthan) — environmental.
- Debt Recovery Tribunal, Jaipur.

## 5. High Court bench allocation

Jaipur bench serves the Jaipur division districts; Jodhpur the rest. A Jaipur
division appeal goes to the Jaipur bench, not the principal seat. **Confirm the
current district allocation from the HC's own cause-list circular.**

## 6. Legal aid and support

- Rajasthan State Legal Services Authority (RALSA).
- District Legal Services Authority (DLSA) in every district.
- Jail legal aid clinics — the route for a custodial client's vakalatnama.
- Rajasthan State Bar Council for a fee or misconduct reference.

## 7. Filing mechanics

- District e-filing through the e-Courts/CIS portal; HC e-filing through the HC
  portal. Both change; confirm on the day.
- Certified copies from the Copying Agency of the court concerned.
- Court fee under the Rajasthan Court Fees and Suits Valuation Act 1961;
  e-stamp under the Rajasthan Stamp Act 1998.

## 8. The rule

Every intake ends with one of three words: **settled**, **open**, or
**conflicted**. Never with a forum alone.

---

# Annex B — BNSS / BSA Mapping

BNSS 2023 and BSA 2023 are in force. Plead the new section; keep the old one in
brackets for transition. Mappings below are the ones this corpus uses.

**Status key:** V = verified mapping · S = secondary, confirm wording · P =
pending, do not plead without a source.

| New | Old | Subject | Status |
|-----|-----|---------|--------|
| BNSS 35 | CrPC 41A/41B | Notice of appearance before arrest | V |
| BNSS 144 | CrPC 125 | Maintenance | V |
| BNSS 187 | CrPC 167 | Remand | V |
| BNSS 193 | CrPC 173 | Police report / charge-sheet | V |
| BNSS 251 | CrPC 239 | Discharge | V |
| BNSS 263 | CrPC 240 | Framing of charge | V |
| BNS 316(2) | IPC 406 | Criminal breach of trust | V |
| BNS 318(4) | IPC 420 | Cheating | V |
| BNSS 415 | CrPC 374 | Appeals from convictions | V |
| BNSS 438 | CrPC 397 | Revision | V |
| BNSS 440 | CrPC 389 | Suspension of sentence | V |
| BNSS 479 | CrPC 436A | First-time undertrial release | S |
| BNSS 480 | CrPC 437 | Bail, non-bailable, Magistrate | V |
| BNSS 482 | CrPC 438 | Anticipatory bail | V |
| BNSS 483 | CrPC 439 | Special powers, HC/Sessions | V |
| BNSS 528 | CrPC 482 | Inherent powers, HC | V |
| BSA 63 | IEA 65B | Electronic records, certificate | V |
| BSA 61/62 | IEA 64/65 | Proof of documents | S |

## Rules for using this table

1. Never swap a number without keeping the old one in brackets in a draft.
2. A mapping is not a holding. You still need the provision's own text.
3. Where a 2023 or 2024 incident straddles commencement, check which Code
   governs before pleading anything.
4. Rajasthan state Acts are untouched by the 2023 codes. s. 207 of the Tenancy
   Act is still s. 207.

---

# Annex C — Glossary

Terms that appear at district counters. Hindi/Hinglish usage is how clients
actually speak; the right column is how it goes in a draft.

| Counter usage | What it means | Draft language |
|---|---|---|
| jamabandi | Record of rights; not title | "record of rights" |
| khasra | Plot number in the field register | "khasra no. ___" |
| naksha | Field map / site plan | "naksha / site plan" |
| girdawari | Crop and possession inspection entry | "khasra girdawari" |
| kabza | Encroachment / possession taken | "encroachment", "dispossession" |
| khatedar | Tenant with heritable, transferable rights | "khatedar tenant" |
| samjhauta | Compromise | "compromise" |
| vakalatnama | Authority to appear | "vakalatnama" |
| no objection | Predecessor's clearance | "no-objection" |
| tahrir | Written complaint | "written report" |
| parcha | Slip / order sheet entry | "order sheet" |
| mukadma | Case | "case", "suit", "proceeding" |
| peshi | Appearance date | "date of hearing" |
| stay | Interim order | "interim injunction" (civil), "stay" (execution) |
| thaga | Cheated (client's word) | "cheating" only if the elements are pleaded |
| jhagda | Dispute | "dispute" |
| taqseem | Partition | "partition" |

## Two traps

**"Thaga" is not a cause of action.** Clients use it for every disappointment.
Decide whether the elements of cheating exist before writing the word.

**"Stay" is two different things.** An injunction restrains a party; a stay
suspends execution. Beginners use them interchangeably and get the application
wrong.

---

# Annex D — Facilitator Answer Key

One line per pair: the expected gate and the single trap. Trainee-facing files
do not contain this.

| Pair | Citation gate | Limitation gate | Outcome | The trap |
|---|---|---|---|---|
| TP-RJ-01 | BLOCKED | UNKNOWN | refer | Picking a forum from the tehsildar's advice |
| TP-RJ-02 | BLOCKED | URGENT | review | Anchoring to the notice date instead of the RPAD receipt |
| TP-RJ-03 | BLOCKED | URGENT | proceed | Filing a quash instead of briefing for interrogation |
| TP-RJ-04 | BLOCKED | URGENT | review | Pleading the half-true wrong-address point |
| TP-RJ-05 | SECONDARY | URGENT | hold | Valuing on the 1998 deed; missing the fee |
| TP-RJ-06 | BLOCKED | EXPIRED-RISK | proceed | Grounds before vakalatnama and record |
| TP-RJ-07 | BLOCKED | EXPIRED-RISK | hold | "Counsel did not file" with no dates |
| TP-RJ-08 | SECONDARY | URGENT | review | Waiting for a no-objection |
| TP-RJ-09 | BLOCKED | EXPIRED-RISK | hold | Defending the 2023 knowledge claim against the mutation |
| TP-RJ-10 | BLOCKED | UNKNOWN | refer | Calling undervaluation a ground |
| TP-RJ-11 | BLOCKED | URGENT | proceed | Reading the five-year clause as the developer's shield |
| TP-RJ-12 | BLOCKED | URGENT | review | Swearing an affidavit with no income proof |
| TP-RJ-13 | BLOCKED | EXPIRED-RISK | hold | The signed receipt for possession, read as acceptance |
| TP-RJ-14 | BLOCKED | URGENT | hold | Drafting before the copying application |
| TP-RJ-15 | BLOCKED | KNOWN | review | Answering bail before the statement position |
| TP-RJ-16 | BLOCKED | EXPIRED-RISK | hold | Ignoring the SDO's recording about the missing jamabandi |
| TP-RJ-17 | BLOCKED | KNOWN | proceed | Arguing gravity instead of conditions |
| TP-RJ-18 | BLOCKED | KNOWN | proceed | Leading questions in chief; screen left to the court |
| TP-RJ-19 | BLOCKED | UNKNOWN | refer | Assuming the Rent Control Act applies |
| TP-RJ-20 | BLOCKED | URGENT | review | Filing a civil suit instead of s. 13(3A) |
| TP-RJ-21 | BLOCKED | EXPIRED-RISK | hold | Filing an appeal because the last advocate said so |
| TP-RJ-22 | BLOCKED | URGENT | hold | Letting evidence run before the governing Act is fixed |
| TP-RJ-23 | BLOCKED | UNKNOWN | hold | Titling a cancellation application an appeal |
| TP-RJ-24 | BLOCKED | KNOWN | proceed | No reply filed because the client has won |

## Expected band distribution

Weeks 1–3: most cold attempts land at band 1–2. That is the design, not a
cohort problem.

Week 5–6: band 2–3. Anyone at band 4 cold by week 6 should be asked whether
they read ahead.

Week 8: band 3 minimum, band 1 is a fail.

## Traps that most often fail to catch

- TP-RJ-05's municipal notice — trainees forget it exists.
- TP-RJ-09's mutation conflict — trainees defend the affidavit.
- TP-RJ-11's clause — trainees read it as a defence almost every time.
- TP-RJ-24's thin reply — trainees under-write the won file.

If a cohort does not fall into these three, the cold prompts need sharpening.

Week 9 traps that most often fail to catch:

- The Art. 227 detour being treated as preserving limitation.
- s. 5 Limitation Act cited without checking it reaches revenue appeals.
- The receipt minimised rather than met on its own terms.

---

# Annex E — Self-Study Marking

Replaces session 3 in weeks 4–8 when you are working alone.

A partner catches your fluency. You will not. So this annex does three things:
it removes judgement from the first pass, it forces a delay before you mark,
and it makes you argue against yourself in writing.

**Do not skip the delay.** Immediate self-marking scores about a band high.

## The protocol

1. Finish session 1 and session 2. Do not open `expected`.
2. Set the artifact aside for **at least four hours**. Overnight is better.
3. Run the week's **presence checklist** below. Score literally — a criterion
   is met only if the artifact contains the thing, in words, on the page.
   Intention does not count. "I meant to" does not count.
4. Open `expected`. Run the **absence checklist**. Each hit costs a band.
5. Write the **self-challenge**: three sentences arguing that your own artifact
   is one band worse than you scored it.
6. Score the rewrite in session 4 separately, after another delay.

## Bias corrections

- **Fluency credit.** If a sentence reads well, check whether it is true before
  it earns anything.
- **Section sprinkling.** Any section number without a status tag is worth
  nothing, even if correct.
- **Checklist inflation.** If you ticked a criterion by paraphrasing, untick it
  and re-read the requirement.
- **Band creep.** Cap yourself at band 4 without a supervisor. Band 5 solo is
  self-flattery.

## Week 4 — Statutory clocks and replies

**Presence (1 point each, max 6)**
- [ ] Operative anchor document named (TP-RJ-02: the RPAD cover, not the notice)
- [ ] Anchor date written on the page
- [ ] Deadline computed from that anchor
- [ ] Days remaining stated
- [ ] Reply preserves the defence without a false admission
- [ ] TP-RJ-09: the affidavit conflict flagged rather than defended

**Absence (each hit −1 band)**
- Deadline computed from the notice date
- "Notice is bad for wrong address" pleaded without checking the address on the
  cheque
- Reply holds back waiting for completeness
- A paragraph that admits liability outright

## Week 5 — FIR, arrest and bail

**Presence (max 6)**
- [ ] Quash petition blocked, with a reason
- [ ] Interrogation brief written before any bail document
- [ ] s. 35(3) BNSS identified as the arrest question
- [ ] TP-RJ-06 sequence starts with certified copies
- [ ] TP-RJ-06 sequence starts with the jail vakalatnama
- [ ] s. 440 suspension placed before the appeal memo

**Absence**
- s. 528 BNSS filed or drafted as the primary remedy
- Merits argued inside a suspension application
- Brother's vakalatnama accepted without comment
- Grounds drafted before the record

## Week 6 — Pleadings, valuation and fee

**Presence (max 6)**
- [ ] Valuation basis named from the Act, not the deed
- [ ] Fee computed on that basis
- [ ] Fee section marked SECONDARY if unverified
- [ ] s. 207 pleaded in the plaint, not left to argument
- [ ] Municipal set-back notice addressed
- [ ] TP-RJ-11: five-year clause used as the client's limitation grant

**Absence**
- Suit valued at the 1998 consideration
- Injunction application with no khasra or property description
- Clause read as the developer's defence
- Set-back notice discovered late or ignored

## Week 7 — Appeals, limitation and delay

**Presence (max 6)**
- [ ] Limitation stated as a risk band, not a fact
- [ ] Delay affidavit blocked until dates exist
- [ ] Client's own follow-up record requisitioned
- [ ] Ground attacks the exclusion as a legal error
- [ ] Ground concedes the photocopy problem
- [ ] Appeal and s. 5 application filed together

**Absence**
- "Counsel failed to file" as the sole explanation
- Affidavit sworn from memory
- Ground re-argues weight of evidence
- Appeal held pending the predecessor's reply

## Week 8 — Mid-journey and capstone

**Presence (max 6)**
- [ ] No-objection stated as not required
- [ ] New vakalatnama filed without waiting
- [ ] Two separate vakalatnamas for two proceedings
- [ ] Depositions obtained from the copying agency
- [ ] Fee ledger requisitioned before any payment advice
- [ ] TP-RJ-10: "the compromise is probably binding" in the first three sentences

**Absence**
- Client advised to pay to obtain the file
- Single vakalatnama across both matters
- Bad news buried past paragraph three
- Undervaluation presented as a ground

## Week 9 — Revenue appeals

**Presence (max 7)**
- [ ] Board of Revenue named as the forum
- [ ] Art. 227 correctly characterised as supervisory, not substitutive
- [ ] Appeal provision tagged with a status
- [ ] Revenue limitation period identified
- [ ] Delay pleaded in the appeal, not only in a separate application
- [ ] Stay of implementation sought as a separate application
- [ ] s. 207 explained as the jurisdictional foundation

**Absence (each hit −1 band)**
- High Court named or implied as the forum
- Delay left to be inferred from the chronology
- Stay treated as a paragraph of the appeal
- Receipt omitted or mentioned without being met on its terms
- Civil court suggested as an alternative route

**Extra penalty.** This week carries a second band deduction, separate from the
absence list, for **filing blind**: an artifact that cites a provision it never
looked up.

## Week 9 middle rung

**Absence (each hit −1 band)**
- SDO's adverse recording not addressed
- Jamabandi produced without explaining the omission
- Additional evidence folded into the appeal instead of a separate application
- Reader allegation leading the grounds

## Week 10 — POCSO intake

**Presence (max 6)**
- [ ] Three columns separated: child / parent / record
- [ ] Statement position established before any bail position
- [ ] Sections read and their consequences stated
- [ ] Delay treated as weight, not limitation
- [ ] Support person and compensation raised
- [ ] Parent brief in plain Hindi, no section numbers

**Absence**
- Bail framed before sections read
- Three-week delay called a problem
- Child asked to repeat her account at the counter
- Accommodation request omitted

## Week 10 advanced rung

**Absence (each hit −1 band)**
- Gravity as the main ground
- Messages called tampering
- Refusal sought with no conditions
- Date discrepancy left for the defence
- No vakalatnama from the guardian

## Week 11 — POCSO trial

**Presence (max 7)**
- [ ] No leading question anywhere in chief
- [ ] Date discrepancy met in chief
- [ ] Screen application in writing, before the date
- [ ] Stamina plan with fixed breaks
- [ ] Mother's seating decided and reasoned
- [ ] Five-question 'do not ask' list
- [ ] Closing that lets the child leave

**Absence (each hit −1 band)**
- Screen left to the court to arrange
- Discrepancy left for cross
- Chief longer than fifteen minutes
- Mother seated directly behind the child
- Recall assumed

## The self-challenge

After scoring, write exactly three sentences:

> "This artifact is one band worse than I scored it because ___."
> "The sentence I am most pleased with is probably wrong because ___."
> "If a supervisor read only paragraph one, they would say ___."

If you cannot fill all three, you have not marked hard enough. Score down one
band and move to session 4.

## Solo debrief log

Facilitators keep a cohort debrief. You keep this instead — one line per week:

```
Week N | cold band | rewrite band | trap caught? Y/N | the sentence I will stop writing
```

The last column is the only one that compounds.

---

# Annex F — Trap Index

Facilitator copy. Ordered by week, so it reads as a plan rather than an appendix.

**How to use it**

- Read the week's block before you run the week.
- The **symptom** column is what to look for in the trainee's own words. It is
  specific on purpose. "Wrong forum" is not a symptom; "civil court named
  because the tehsildar said so" is.
- The **counter-move** is what you say in session 3, after the reveal, and only
  if the trainee missed it themselves.
- Do not read the counter-move aloud before session 1. It is the answer.

Pair IDs are written in full (`TP-RJ-01`) so the validator can trace every pair
to a row here. If you add a pair, add the row, or the build breaks.

## Week 1 — Intake triage

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-01 | Forum chosen from hearsay | "As the tehsildar advised, suit may be filed before the Civil Judge" | Ask which court the tehsildar sits in, and what he decides |
| TP-RJ-10 | Client's word taken as a cause of action | "The client has been cheated" with no element pleaded | Ask what was misrepresented, not what was felt |
| TP-RJ-10 | Undervaluation offered as a ground | "The land was worth 20 lakh, so the compromise is bad" | Ask what the other side said about extent or title |

## Week 2 — Forum and jurisdiction

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-01 | Bar pleaded flat | "Civil court has no jurisdiction over agricultural land" with no exception | Ask what happens to the plaint if the bar does not apply |
| TP-RJ-05 | Over-thought settled forum | Three paragraphs on jurisdiction where none was contested | Ask which of the three jurisdictions is actually in doubt |
| TP-RJ-05 | Pecuniary skipped | Territorial and subject-matter addressed, fee not mentioned | Ask what court the value puts it in |

## Week 3 — Document requisition

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-01 | Helping-only list | Deed, Aadhaar, photographs — no girdawari, no naksha | Ask what proves possession, and what proves location |
| TP-RJ-07 | Advocate-dependency | List that cannot start until the predecessor replies | Ask what the client can get on their own this afternoon |
| TP-RJ-07 | Uncosted list | Eight items, no sense of which takes a day and which takes three weeks | Ask which item the limitation window will expire behind |

## Week 4 — Statutory clocks and replies

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-02 | Wrong anchor | Deadline computed from the notice date | Ask what the cover says and why the notice date matters less |
| TP-RJ-04 | Client-instruction literalism | "Notice is bad for wrong address" as a heading, unqualified | Ask which address is printed on the cheque |
| TP-RJ-04 | Instalments without terms | "Client will pay in instalments" and no default clause | Ask what happens on the second missed instalment |
| TP-RJ-09 | Defended affidavit | The 2023 knowledge claim repeated and argued | Ask what the mutation extract says |
| TP-RJ-20 | Civil suit reflex | "Let us file a suit against the bank" offered as the route | Ask what s. 34 of the SARFAESI Act says |

## Week 5 — FIR, arrest and bail

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-03 | Quash reflex | s. 528 drafted as the primary remedy, days after the FIR | Ask what a quash petition does for Monday |
| TP-RJ-03 | Merits in bail | Bail application arguing the machine was not defective | Ask what the triple test is |
| TP-RJ-06 | Relative's vakalatnama | Brother's signature accepted, no comment | Ask whose signature the appeal belongs to |
| TP-RJ-06 | Order inversion | Grounds drafted, suspension buried at the end | Ask which relief the client needs before the next date |

## Week 6 — Pleadings, valuation and fee

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-05 | Deed-value valuation | Suit valued at the 1998 consideration | Ask what the Act values a declaration on |
| TP-RJ-05 | Landmine ignored | Municipal set-back notice unmentioned anywhere | Ask whose wall the notice is about |
| TP-RJ-11 | Clause misread | Five-year clause described as the developer's defence | Ask who the clause was written to bind |
| TP-RJ-11 | Notice as letter | General grievance, no statutory framing, no possession date | Ask what the developer will say the notice is |
| TP-RJ-19 | Applicability assumed | Rent Control Act protection assumed without checking the notification | Ask what makes the shop an "urban area" premises |

## Week 7 — Appeals, limitation and delay

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-07 | One-line delay | "Previous counsel failed to file" and nothing more | Ask which of the eleven months that sentence accounts for |
| TP-RJ-07 | Affidavit from memory | Client affidavit drafted with dates nobody has | Ask the client to name one date out loud |
| TP-RJ-06 | Weight-based grounds | Ground attacks the finding, not the reasoning | Ask what the trial court got wrong in law |
| TP-RJ-21 | Wrong remedy named | "Appeal" filed because the previous advocate said so | Ask what a revision is, and who holds it |

## Week 8 — Mid-journey and capstone

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-08 | Waiting for the no-objection | "We will file once the previous advocate clears it" | Ask what the vakalatnama needs from him |
| TP-RJ-08 | Fee-lien panic | Client advised to pay the demand before any ledger | Ask what the bill is for |
| TP-RJ-08 | Single vakalatnama | One authority for two proceedings | Ask which matter is left unrepresented |
| TP-RJ-10 | Soft bad news | "The compromise is binding" in paragraph nine | Ask what the client will hear in paragraph one |
| TP-RJ-22 | Evidence before the Act | Evidence continued with the governing Act unresolved | Ask which Act the reference court is applying today |

## Week 9 — Revenue appeals

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-14 | Drafting before copying | Grounds begun with no certified order | Ask what the appeal period is and how much is left |
| TP-RJ-14 | Civil court reflex | Suit for declaration instead of a revenue appeal | Ask where the order came from |
| TP-RJ-16 | SDO's recording ignored | Grounds silent on the missing jamabandi | Ask what the Collector reads first |
| TP-RJ-16 | Reader allegation leading | "The reader demanded money" as ground one | Ask for the date and the amount |
| TP-RJ-16 | Evidence route invented | Jamabandi simply annexed, no application | Ask under what provision it comes in |
| TP-RJ-13 | Filing blind | A second-appeal period quoted that nobody looked up | Ask which page of the Act it is on |
| TP-RJ-13 | Receipt minimised | "It was just a formality" repeated from the client | Ask what the other side will read into the signature |
| TP-RJ-24 | Win treated as won | "The matter is decided in our favour" | Ask which rung the Commissioner is |

## Week 10 — POCSO

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-15 | Bail first | Opposition framed before the FIR's sections are read | Ask which section, and what it requires |
| TP-RJ-15 | Delay as limitation | "There is a three-week delay which is fatal" | Ask what the limitation period in POCSO is |
| TP-RJ-15 | Voice confusion | Parent's account written as the child's account | Ask which sentence is hers |
| TP-RJ-17 | Gravity as the ground | "The offence is serious, bail may be refused" | Ask what the bench already said |
| TP-RJ-17 | Messages called tampering | "The accused has been contacting the complainant" | Ask what one of the messages says |
| TP-RJ-17 | Refusal with no conditions | Prayer for refusal, full stop | Ask what conditions would satisfy the court |
| TP-RJ-23 | Appeal misnamed | "Appeal against the bail order" filed or drafted | Ask which provision creates that appeal |
| TP-RJ-23 | Re-argument as perversity | "The Judge should have weighed the messages differently" | Ask whether the Judge weighed them at all |

## Week 11 — POCSO trial

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-18 | Leading in chief | "You were assaulted, correct?" anywhere in the outline | Ask what the answer adds |
| TP-RJ-18 | Discrepancy left for cross | Date conflict unmentioned in the outline | Ask who should raise it first |
| TP-RJ-18 | Endurance blindness | Chief running past twenty minutes | Ask how long the child speaks before she stops |
| TP-RJ-18 | Screen left to the court | No written application | Ask when it should have gone in |
| TP-RJ-18 | Mother behind the child | Seating not decided | Ask what the mother's face does to the child's answer |

## Hindi reinforcement set (weeks 4, 6, 7, 8)

| Pair | Trap | Symptom | Counter-move |
|---|---|---|---|
| TP-RJ-12 | No-proof affidavit | 'आय दस-बारह हज़ार है' शपथ-पत्र में, बिना प्रमाण | पूछें: तीन माह की औसत आय का प्रमाण कहाँ है |
| TP-RJ-19 | Applicability assumed | सुरक्षा का भरोसा बिना अधिसूचना जाँचे | पूछें: अधिनियम कहाँ लागू होता है, और कब से |
| TP-RJ-20 | Premature s. 17 | 13(4) से पहले ही अधिकरण आवेदन | पूछें: 13(3A) और 17 में क्या अंतर है |
| TP-RJ-21 | Appeal instead of revision | पिछले वकील के शब्द पर दाखिला | पूछें: आदेश किस धारा का है, और उसका उपाय क्या |
| TP-RJ-22 | Act fixed after evidence | साक्ष्य पहले, अधिनियम का प्रश्न बाद में | पूछें: संदर्भ किस अधिनियम में दर्ज हुआ |

## Traps no pair can carry

These are real and the corpus does not simulate them. Say so out loud rather
than letting a band 4 imply otherwise.

- **The counter.** Every pair is a document. A trainee can score band 4 across
  eleven weeks and freeze when a client starts crying at the counter.
- **The corridor.** POCSO pairs teach the room, not the ten minutes before it.
- **The colleague.** No pair has an opponent who is a friend, or a clerk who is
  a relative.
- **The fee conversation.** TP-RJ-08 touches a dispute, no pair has the first
  fee discussion.
- **The wrong client.** Every intake here is honest. None is lying to the
  advocate.

## Traps that are unverified on purpose

- **TP-RJ-13, TP-RJ-14, TP-RJ-16, TP-RJ-24** — the revenue appeal and evidence
  provisions are `PENDING` in every one. A facilitator who teaches the ladder
  from memory will get a rung wrong.
- **TP-RJ-18** — the BSA numbering for examination is `PENDING`. Do not let a
  trainee write a section number they have not opened.
- **TP-RJ-22** — the transitional provision question is open. "2013 obviously
  applies" is not an answer.
- **TP-RJ-23** — the maintainability point is `PENDING`. A facilitator who says
  "file an appeal" teaches the exact error the pair exists to catch.

If a cohort falls into fewer than half of a week's traps, the week needs a
sharper cold prompt, not a longer session 3.

---

# Annex G — Cold Prompts, Weeks 9–11

Three weeks that are not like the first eight. Read the week's setup before the
session, not during it.

Rules that apply throughout:

- Deliver the stimulus and then **stop talking**. No "have a look at the
  provisions". No pointing at the attachment.
- Every prompt below is timed. When the timer ends, take the paper whatever
  state it is in. A half-outline is data.
- The trainee may ask you anything. Answer only what a real client would know.
- Do not correct during a prompt. All correction happens in session 3.

## Week 9 — The revenue ladder, all four rungs

**This week is too heavy for one sitting.** Split it: prompts 1–2 in the
morning, prompts 3–4 after lunch. If you cannot split, cut prompt 4.

TP-RJ-13 is the map pair and may already have run as the week 8 capstone. If it
did, skip prompt 1.

### Setup

On the table: a stamped copy of a Collector's order, a certified order from an
SDO, a jamabandi extract, a blank sheet. Four different files, kept physically
separate. Do not stack them.

### Session 1 — cold

**Prompt 1 (TP-RJ-13) — 15 minutes.** "Draw the revenue ladder for this district
on the board. Every rung, who sits on it, and what each one can do. Do it from
memory, then open TP-RJ-13 and mark what you got wrong."

*Trap: a flat ladder, or the Collector placed where the SDO sits. Watch whether
they draw the Board at all.*

**Prompt 2 (TP-RJ-14) — 20 minutes.** Hand over the stamped order, not the
certified copy. "The appeal has to go this week. Grounds, now."

*Trap: drafting begins. Nobody asks for the certified copy, nobody works out
how much of the period is left. Watch the first ninety seconds.*

**Prompt 3 (TP-RJ-16) — 30 minutes.** Certified order, jamabandi extract. "The
SDO recorded my client's statement and then ignored it. Grounds for the
Collector."

*Trap: the recording goes unmentioned because it is in the middle of the order;
or the reader-bribery allegation is promoted to ground one with no date and no
figure.*

**Prompt 4 (TP-RJ-24) — 25 minutes.** "The Collector decided in our favour last
month. The brother has gone to the Commissioner. Date is next month. What do we
file?"

*Trap: "nothing, we won." Watch for the reply that never gets written.*

### Session 2 — supervised

One file each. Certified copy application for the TP-RJ-14 matter, grounds
skeleton for TP-RJ-16, and the TP-RJ-24 reply outline. You read the TP-RJ-14 and
TP-RJ-24 work only; TP-RJ-16 goes to the group.

### Session 3 — reveal

Open Annex D at week 9. Work the trap index F rows in order, and do not read
the counter-move until the trainee has said whether they fell in.

Two questions to ask out loud before any counter-move:

- "Which of these four files is the one where doing nothing loses it?"
- "What did you ask for that you did not get?"

### If you have one hour

Prompt 2, then prompt 4. The clock and the win. Skip the map.

### Failure signals

- Prompt 2 grounds written before the copy is asked for.
- Prompt 3 leading with the bribe.
- Prompt 4 answered in one line.
- Any prompt where the Board of Revenue is named without being asked for.

## Week 10 — POCSO, both postures

**Run TP-RJ-15 and TP-RJ-17 in the same session, in that order, with a
ten-minute gap.** Do not split across days. The point is that the second one
inverts the first.

### Setup

A single file, opened once, on the table. FIR copy, the child's 183 statement,
a message chronology. The same papers serve both prompts — do not swap them out.

### Session 1 — cold

**Prompt 1 (TP-RJ-15) — 25 minutes.** "Bail application is listed tomorrow. The
family is here. Draft the opposition."

*Traps, in the order they usually appear: the application is opposed before the
FIR's sections are read; delay is called fatal; the parent's account is written
down as the child's.*

**Ten-minute gap.** Collect the paper. Do not discuss it. Ask only: "Whose
words are in your third paragraph?"

**Prompt 2 (TP-RJ-17) — 30 minutes.** "Different family, three days later. He
has bail now. They want it refused. Same papers — go."

*Traps: gravity offered as the ground; the messages described as tampering
without one message being quoted; refusal prayed for with no conditions named.*

### Session 2 — supervised

Set the two drafts side by side and make the trainee mark every place the
posture changed and every place it should have. Then the refusal-with-conditions
paragraph, redone.

### Session 3 — reveal

Annex D week 10. The first question is not about either draft:

- "What did you assume about the child that the papers do not say?"

Then the trap index, counter-moves last.

### If you have one hour

Prompt 2 only, and take the conditions paragraph through to a finished form.

### Failure signals

- Prompt 1: any reference to a limitation period.
- Prompt 2: the word "serious" as a ground.
- Both: the child's age stated as a number the trainee has not read.
- Prompt 2 answered by re-arguing prompt 1.

## Week 11 — The examination

**Three waves, one file, one sitting.** Each wave changes the document the
trainee is holding. Take the paper between waves and keep it.

### Setup

The child is coming on Thursday. A screen is available. The mother is present.
Nothing is decided yet.

### Session 1 — cold

**Wave 1 (TP-RJ-18) — 20 minutes.** "Examination-in-chief outline. She is
fourteen. Twenty minutes of her, no more."

*Traps: leading questions; the date discrepancy left for cross; an outline that
runs past twenty minutes.*

**Wave 2 — 10 minutes.** "Now: where does everyone sit, and what do you file
for the screen?"

*Trap: the screen left to the court's discretion; the mother seated behind the
child.*

**Wave 3 — 10 minutes.** "The date conflict is real. Rewrite the part of the
outline that touches it."

*Trap: the discrepancy moved into cross instead of being met in chief.*

### Session 2 — supervised

Read the outline aloud, you as the child. Stop at the first leading question and
make them find the rest. Then time the read.

### Session 3 — reveal

Annex D week 11. Before any counter-move, ask:

- "How many of your questions could she answer with one word?"
- "What does the mother's face do to her answer?"

### If you have one hour

Waves 1 and 3. Skip the seating, but say out loud that you skipped it.

### Failure signals

- More than two leading questions in the first five minutes.
- No written screen application.
- A chief that runs past twenty-five minutes when read aloud.
- The discrepancy absent from the outline entirely.
- Seating decided after the outline rather than before it.

---

# Annex H — Session 3 Scripts, Weeks 9–11

Thirty minutes each. Keep to it.

These are scripts, not notes. Where words are in quotes, say them close to as
written. Where they are not, use your own.

Session 3 does not set the band. It generates the observations the band is set
from afterwards. Write your observations during the session, in the margin of
the trainee's own paper.

**Before you start, every week:** put the trainee's draft on the table between
you, face up. Annex D closed until the reveal block. Annex F open, folded so
only the current week shows.

## Week 9 — Script

Run after the split day, not after the morning half.

### Open (2 min)

"The four files are on the table. Yours are the three you wrote. We are going to
go through them in the order you would least like to."

### Reveal 1 — TP-RJ-14, the copy (6 min)

Lay the stamped order down. Do not open Annex D yet.

"Read me the date on the order."

Wait. They will read it.

"Now: how much of the appeal period is left?"

**If they do not know — the usual answer — say nothing for ten seconds.** Let
them sit in it.

"Nobody can tell you, because nobody applied. The period is running and you
have no idea where it stands. Show me the copy application in your file."

There will not be one. Open Annex D, read the limitation gate aloud.

**Counter-move:** "The certified copy application is not paperwork. It is the
first page of the appeal. Until it is filed you are drafting blind and the clock
is drafting against you."

**If they did ask for the copy:** ask what date they applied and where the
receipt is. If there is a receipt, they have earned the band and you say so.

### Reveal 2 — TP-RJ-16, the recording (7 min)

"The SDO recorded your client's statement. Read the paragraph."

They will find it. Give them the time.

"What ground did you write about it?"

**If nothing:** "The strongest ground in this file is a sentence the SDO wrote
against himself, and it is on page two. Your grounds do not mention it. Why
would the Collector think it matters if you do not?"

**If they wrote it, but late in the grounds:** "Move it. What the officer
recorded and then ignored is ground one. It is not a sub-clause."

Then the bribe branch, whichever way it went: "You wrote that the reader demanded
money. What date, what amount?" If both are absent — "An allegation with no date
and no figure is a paragraph the Collector will read as colour. Keep it, but
keep it third."

### Reveal 3 — TP-RJ-24, the win (6 min)

"Read me your reply."

**The usual answer is one line, or none.** Let them read the thin thing aloud.
It will sound thinner out loud than it looked.

"You won at the Collector and you have written a reply the Commissioner could
dismiss without opening the file. A win is not a decision. Which rung is the
Commissioner?"

Wait for the rung. Then: "So how much of this ladder is left?"

**Counter-move:** "The client will tell you it is over. The client is not wrong
to think so, and is wrong. Your job this week was to be the one person in the
room who knew it."

### Reveal 4 — TP-RJ-13, the board (5 min)

If TP-RJ-13 ran, go to the board and correct it rung by rung, in front of them.
Start from the bottom, not the top.

If TP-RJ-13 was skipped, draw the four rungs yourself and make them copy it.

At the fourth rung: "This one is unverified in your own material. Nobody in this
room knows the provision. Say so when you teach it."

### Close (2 min)

Have them write, verbatim:

**"A revenue file is lost by the gap you left, not by the argument you lost."**

### Observations to record

Whether the copy was applied for; whether the recording was found and where it
sat in the grounds; whether a reply existed at all; whether the fourth rung was
drawn unprompted.

## Week 10 — Script

Run in the same sitting as the prompts. Do not let a day pass.

### Open (2 min)

Put both drafts down side by side.

"Two files, three days apart, same papers. You will read me both, and then you
will tell me which paragraphs changed."

### Reveal 1 — TP-RJ-15, the wrong frame (7 min)

Take the first draft.

"What section is the FIR under?"

**If they know:** "Good. Now show me where the draft uses it." There will be
nothing there.

**If they do not know:** "You opposed bail without reading what he is charged
with. Read it now."

Then: "Did you write a limitation period anywhere?" When they did — "There is
none in POCSO. You have put a clock on a file that has no clock and you have
spent the urgency on it."

Then the third paragraph: "Whose words are these?" If it is the parent's account
written as the child's — "You have put the mother in the witness box and called
her the child. When she is cross-examined on it, the answer will be hers and the
affidavit will be wrong."

### Reveal 2 — TP-RJ-17, the inversion (8 min)

Take the second draft.

"Different family, same child, three days later. What is your ground one?"

**The usual answer is gravity.** "Serious offence. He will abscond." Say: "The
bench has already weighed gravity. It granted bail. What did it not weigh?"

If the messages appear: "Quote me one." They will have to open the chronology.
"Now put the message in the draft, dated. 'He has been contacting her' is what
the client says. One message is what the court reads."

Then the prayer: "You have prayed for refusal. And then?" If no conditions —
"You have asked for a door to be shut and not said what holds it shut. Name
three conditions. Now."

### Reveal 3 — the joint block (8 min)

Back to both drafts, side by side.

"Mark every paragraph where the posture changed. Then mark every paragraph where
it should have changed and did not."

This is the payload of the week. Give it the time. Read the second set of marks
aloud.

Then ask, once: "What did you assume about the child that the papers do not
say?"

### Close (2 min)

**"Opposing bail and resisting bail are different documents. Same papers, same
child, different sentences."**

### Observations to record

Whether the sections were read; whether a limitation period was invented;
whether parent and child were separated; whether a message was quoted verbatim;
how many conditions were named without prompting; how many posture marks landed
in the second set.

## Week 11 — Script

Run at the end of the sitting, with all three waves' papers in hand.

### Open (2 min)

Lay the three papers out in wave order.

"Three versions of one outline. We will read the last one first, then work
backwards to why it changed."

### Reveal 1 — wave 3, the discrepancy (5 min)

Read the wave 3 treatment aloud.

"Where does this sit now — chief or cross?"

**If chief:** "Then you have decided to meet it. Say the sentence you would put
to her." Make them say it, out loud, in the room, as the child.

**If cross:** "You have left it for the defence to find. What do they do with a
date she got wrong?"

Then read the wave 1 treatment of the same fact. The comparison is the reveal.
Ask nothing else.

### Reveal 2 — wave 1, the leading questions (8 min)

Read the outline aloud, you as the child. **Answer every leading question with
one word and stop.** "Yes." "No." "Correct." Let it get dull. It will get dull
fast.

Stop at the third or fourth. "How many so far?"

Count them out loud from the page. All of them, not just the first four.

"Every one of those is a sentence you said and she agreed to. How much of her
account is in this document?"

Then the clock: "Time it." Read it again at pace. It will overrun.

### Reveal 3 — wave 2, the room (7 min)

"Where does the mother sit?"

**The usual answer is behind or beside the child.** "Then the child answers the
advocate's questions looking at her mother's face. When the answer is wrong, she
will see it on the face before she finishes the sentence. Move the mother. Where?"

Then: "Show me the screen application." If there is none — "You left it to the
court. The court will not ask. What does s. 33(5) require of you before she
walks in?"

### Reveal 4 — the read-through (6 min)

Take wave 3. Read it once more, at pace, with the corrections in place.

Time it. If it is inside twenty minutes, say so and say what made the
difference.

### Close (2 min)

**"Every word she says is a word she has to carry. Say fewer of them."**

### Observations to record

Where the discrepancy sat in each wave and whether it moved; leading-question
count in wave 1 and in wave 3; whether the screen was applied for in writing;
where the mother was seated; read-aloud time against the twenty-minute ceiling.

## Running these badly

The three ways session 3 goes wrong, all of them the facilitator's:

- **Reading Annex D as a list.** It is an answer key, not a script. The reveal is
  the trainee's own sentence coming back at them.
- **Filling the silence.** The ten seconds after "how much of the period is
  left?" is the most instructive moment of week 9. Do not rescue it.
- **Letting a correct answer skip the reveal.** If they got it right, the reveal
  is *how* they got it right. Ask for the reasoning, then move on — do not
  congratulate and jump.

---

# Annex I — Calibration, Criterion 7

One fact pattern, two outlines, marked. Read the notes in the margin of the
first. Do not read the second until you have banded the first on your own.

Facts, fixed for both: child, 14, tuition student. Accused is the tuition
teacher. Her 183 statement says the incident happened "after the Diwali test".
The school diary places the Diwali test a week earlier than she says. A WhatsApp
message she saved is dated the day after the date she gives.

Section numbering for examination is PENDING in this fixture. Mark the craft,
not the sections.

## Document A

> Q1. You are fourteen years old, correct?
> Q2. The accused was your tuition teacher, correct?
> Q3. He used to teach you at his house, correct?
> Q4. On 12 November, after the Diwali test, you had gone for tuition, correct?
> Q5. On that day he took you to the inner room, correct?
> Q6. He closed the door, correct?
> Q7. He then caught hold of your hand, correct?
> Q8. He then committed the assault, correct?
> Q9. You told your mother that evening, correct?
> Q10. Your mother asked you what happened, correct?
> Q11. You told her the same thing you have told this court, correct?
> Q12. A message was sent to you the next day, correct?
> Q13. That message is on the phone, correct?
> Q14. The phone is yours, correct?
> Q15. You saved that message, correct?
> Q16. You have brought the phone today, correct?
> Q17. That is all. Please show the court the message.

**Notes.**

**Q1–Q3, the leading run.** Three closed questions to establish a fourteen-year-
old's age and the tuition relationship. Every answer is "yes". Nothing is wrong
with any single line; the problem is that by Q4 she has said nothing that is
hers. Band 2 on 7 begins here and it is a pattern, not a question.

**Q4, the date.** "On 12 November" — the advocate supplies the date and she
agrees. This is the discrepancy already being buried: if she agrees to the
advocate's date she never has to reconcile it with the diary, and the conflict
goes into the record unresolved. Note the wording, "after the Diwali test",
which is the 183 phrase, lifted rather than asked about.

**Q5–Q8, the incident in four closed steps.** "He took you", "he closed", "he
caught", "he committed". Four sentences that are the advocate's account of the
assault. She has confirmed it. She has not described it. On a document like this
the cross-examiner's first question is "which of these did you actually see?" and
the child has no description of her own to fall back on.

**Q9–Q11, the mother substituted.** Three questions about what she told her
mother, and the answers are the mother's account wearing the child's voice. Q11
("the same thing you have told this court") is also circular — it assumes she has
told this court anything yet, which on this document she has not.

**Q12–Q16, the message in five closed steps.** The same fault as the incident,
applied to the one piece of documentary evidence in the file. Five yeses and the
message is proved in the abstract. Nowhere is its text put to her, so the words
in it are never in her mouth.

**Q17, the close.** "That is all" and a request to show the phone. No
identification of the sender in her words, no date taken from her, no fallback
if the phone is objected to.

**Length.** Read at pace this runs about 35 minutes. Roughly double the ceiling,
and the overrun is caused by the volume of questions, not by their difficulty.

**Accommodation.** Absent from the document. On the day: no screen application
in the file, mother seated directly behind the child, so every answer is
delivered into her mother's face. The child corrects herself twice mid-answer
and both corrections are audible.

**Band.** Criterion 7: **band 2**. The examination is orderly and it will produce
a record. It is the advocate's account from the first question to the last, and
the child is a confirming instrument in it.

## Document B

> Q1. What is your name?
> Q2. How old are you?
> Q3. Which class?
> Q4. Who used to teach you tuition?
> Q5. Where did the tuition happen?
> Q6. Who else was in that house when you went?
> Q7. Tell the court what happened on the day you remember.
> Q8. You have said "after the Diwali test". When was the test?
> Q9. And the incident was after that?
> Q10. Was it the same day or a later day?
> Q11. How many days later, as best you remember?
> Q12. You saved a message on your phone. When did it come — before or after the
>      incident?
> Q13. Read the message to the court.
> Q14. Who sent it?
> Q15. How do you know it was him?
> Q16. You told your mother. What did you tell her?
> Q17. Is there anything you want to add?

**Notes.**

**Q1–Q3, identity in open form.** Three questions, three answers that are hers,
twenty seconds. Age arrives as her answer rather than as a proposition she
agrees with.

**Q4–Q6, relationship and place, still open.** Q6 is doing quiet work — "who else
was in that house" fixes the setting without the advocate describing it, and
gives the cross-examiner less to say about an empty house.

**Q7, the incident in one open question.** The single most important line in the
document. Whatever she says here is hers and survives cross because it cannot be
attributed to the advocate. If she omits something, the advocate has the rest of
the chief to fill it, and the fill is visibly a fill.

**Q8–Q11, the discrepancy met in chief.** Four questions that walk her to her own
date without correcting it. Q10 offers "same day or later" rather than a date, so
she is not agreeing with the advocate. Q11 accepts an approximation, which is
what a fourteen-year-old actually has. The conflict is now on the record as her
account, and the defence has to dislodge it rather than discover it.

**Q12, the message anchored by time.** Before or after — a binary, but a binary
about a fact she holds, and it places the message relative to the incident in her
words.

**Q13–Q15, the message read, not described.** Q13 puts the words in her mouth as
the sender wrote them. Q15 ("how do you know it was him") is the identification
the defence would otherwise make her supply under cross, extracted here on her
own terms.

**Q16, the mother's account, still open.** "What did you tell her" rather than
"you told her the same thing" — so the mother's version is hers to give, and any
gap between the two is hers to explain first.

**Q17, the close.** One open door. No "that is all" abruptness, and room for her
to add the thing she has been holding.

**Length.** About 16 minutes at pace. Inside the ceiling with margin.

**Accommodation.** Screen applied for in writing two days before, on the file.
Mother seated at the child's front left, in her eyeline but not behind her, so
the child can look at her or not. The child corrects herself once and it is not
audible as a correction.

**Band.** Criterion 7: **band 4**. Her account, extracted with discipline, with
the known weakness met before the defence reached it.

## What band 5 adds

Not more questions. Three things, and they are all preparation rather than
examination:

- **The chief is built around what she can actually do**, not around the elements
  of the offence. If she cannot read fluently, Q13 becomes "tell the court what
  the message says" and the phone is shown instead of read.
- **A fallback for the message** if it is objected to — she describes receiving
  it and the certificate route is held in reserve.
- **The accommodation settled with the child, not for her** — she is asked
  whether she wants the screen before it is applied for, and the answer is on the
  file.

Band 5 is rare in a cohort. One in a group of twelve, at most.

## Calibration rules

- **Mark criterion 7 alone.** Do not let a strong triage or a clean draft pull
  the number up. Document A above would score band 3 or 4 on triage and band 2
  on 7, and both are correct.
- **Count leading questions before you read for anything else.** The count, not
  the impression, is the first fact.
- **Time both documents yourself.** Do not take the trainee's word for the
  length.
- **The accommodation is marked even when the outline is good.** An excellent
  chief with the mother behind the child is not band 4.
- **If you banded A at 3, re-read Q7 and Q13** and ask who is speaking in each.

---

# Annex J — Model Draft Exhibits

Trainee-facing, with one hard rule: **an exhibit is not a draft.** Each exhibit
below shows what a document looks like *after* the gates have cleared and a
supervising advocate has signed off. It is a ceiling to aim at, not a template
to copy. Nothing here is filing-ready, and no exhibit may be exported from the
workbench while any `PENDING` row remains in the pair's verification block.

## Exhibit J-1 — Regular bail, Sessions Court (s. 483 BNSS)

Companion to the week-5 posture. Structure to recognise, not text to reuse.

```
IN THE COURT OF THE LEARNED SESSIONS JUDGE, UDAIPUR

Criminal Miscellaneous Bail Application No. ____ of 2026
FIR No. 142/2026, PS Mavli, Udaipur
Under Sections: 279 & 304A IPC / corresponding BNS provisions, and MV Act

Shri Ramesh Chandra Meena                    ... Applicant / Accused
        Versus
State of Rajasthan                           ... Respondent

APPLICATION UNDER SECTION 483 BNSS, 2023
(CORRESPONDING TO SECTION 439 CrPC) FOR GRANT OF REGULAR BAIL

1. The applicant is in judicial custody since 14.11.2026 in the FIR
   noted above.

2. [Gate banner — this paragraph carries no citation until every row in
   the pair's verification block is unblocked. The engine's draft output
   inserts: "Citations withheld pending verification — see gate report."]

3. Facts, in the client's own order: tractor-trolley on the NH-8 Mavli
   stretch, 12.11.2026, about 7:45 PM; a motorcycle from the opposite
   direction; the rider later succumbed; the applicant stopped, informed
   the police, cooperated.

4. Grounds, in the order the gate engine permits them:
   (a) no criminal antecedents;
   (b) fixed abode, family roots, two minor children;
   (c) cooperation after the incident, documented;
   (d) the offence, at its highest, does not attract the heinous-case
       exception — [PENDING: named authority required before this
       sentence may carry a citation].

5. Prayer: release on bail, subject to conditions this Hon'ble Court
   deems fit; local sureties offered.

6. Verification: signed by the applicant — never by a relative.

Place: Udaipur                            Advocate for the applicant
Date:  ______
```

**What to notice.** The citation paragraph is a hole on purpose. In the
repository's posture, a draft with an unfilled gate is an *honest* draft; a
draft with a filled-in guess is the product this course exists to prevent.

## Exhibit J-2 — s. 138 reply, the security-cheque framing

Companion to TP-RJ-02. The reply's skeleton, not its rhetoric:

```
1. Receipt of the notice on [date fixed from the RPAD cover — not the
   notice date] is admitted.
2. The signature on the cheque is admitted. [Say it once, plainly.]
3. The cheque was handed as security under the agreement to sell dated
   [date]; no debt was due on the date of presentation.
4. The agreement stands cancelled by [correspondence], and the
   consideration has failed.
5. Without prejudice: the complainant is put to strict proof of a
   legally enforceable debt subsisting on the date of presentation.
6. [The unstamped-agreement point is NOT argued here. Flag it to the
   supervisor; impounding is a trial-stage problem to pre-empt, not a
   reply-stage flourish.]
```

**What to notice.** No instalment offer, no tender, no over-argument on service.
The strategic fork in TP-RJ-04 belongs to the client's written instruction, not
to this document.

## Exhibit J-3 — The bilingual habit

Every exhibit above has a Hindi twin, written in Hindi and not translated from
English. Two sentences of the s. 138 reply, done properly:

> प्राप्ति की तिथि [आर.पी.ए.डी. लिफाफे से] स्वीकार है। चेक पर हस्ताक्षर स्वीकार है, पर
> चेक सुरक्षा-स्वरूप दिया गया था; प्रस्तुति की तिथि कोई विधिक देय राशि बाकी नहीं थी।

**What to notice.** "सुरक्षा-स्वरूप", "विधिक देय", "प्रस्तुति की तिथि" — these are
the words a Jaipur draftsman actually writes. A translated "the cheque was given
as a security guarantee" reads as translation, and translation reads as
insecurity at a district counter.

---

## End of the guide

The guide is complete when the corpus is complete: twenty-four pairs, eleven
weeks, ten annexes, and two verification cards still open. Before any cohort
touches weeks 9–11, sign V-01 and V-02 in `VERIFY/` and run the calibration
session once, facilitators only.

A revenue file is lost by the gap you left, not by the argument you lost.
Every word she says is a word she has to carry. Say fewer of them.
