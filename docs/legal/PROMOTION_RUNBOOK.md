# LEGAL-11 promotion runbook

The only sanctioned way to move a citation out of PENDING or SECONDARY.
Follow in order. Do not improvise; if reality diverges, stop at §7.

> Registry shapes verified 2026-11-29: case law = TWO files
> (`verification-engine.ts` + `citation_registry.py`), standards = ONE file
> (`STANDARDS_ACCURACY` in `verification-engine.ts`, keyed by `code`).
> `case01-data.ts` is NOT part of a promotion. See `INDEX.md`.

## 1. Preconditions

- [ ] Tracker row is `ORDERED` or later (not `NOT_STARTED`)
- [ ] Source class is eligible (see §2)
- [ ] Branch cut from `main`: `legal/legal11-<key>`
- [ ] You have the document open, not a summary of it

## 2. Tier ceiling by source class

| Source | Max tier |
|---|---|
| Court-issued certified copy | COURT_SAFE |
| SCC Online / Manupatra full text | VERIFIED |
| Indian Kanoon full text | VERIFIED |
| Purchased official standard (BIS/ASTM) | COURT_SAFE |
| Public official manual (CPWD) | VERIFIED |
| Archive.org mirror | VERIFIED (record it as a mirror) |
| News article, blog, bare summary | **ineligible** — do not promote |

Never promote above the ceiling. A certified copy later may raise it in a separate PR.

## 3. Locate, do not assume

1. Open the judgment at the paragraph the draft relies on.
2. If the holding is **not** at the cited paragraph — stop. Record `PARA_MISMATCH` in the log
   with what you found instead, and escalate. Do not re-cite to a paragraph that suits you
   without recording the change.
3. If the authority itself is wrong (different case, wrong year, wrong court) — that is a
   *citation correction*, a separate PR. Record it and stop.

## 4. Copy verbatim

- Holdings: copy the sentence(s), keep the original punctuation and capitalisation.
- Clause text: character for character, including sub-clause numbering, into
  `exactClauseText` for standards.
- No ellipses to hide inconvenient qualifiers. If a clause is qualified, the qualifier comes too.
- Two-person check is mandatory for items 8–11. Typist and checker are different people.

## 5. Edit the registries — real shapes, this exact order

**Case law (items 1–7)** — two files, same commit:

1. `src/lib/verification-engine.ts` → `PRECEDENT_ACCURACY` entry (TS id:
   `p_mohanbhai`, `p_rb_constructions`, `p_ks_kalra`, `p_builders_assoc`,
   `p_rajasthan_hc_pil`, `p_surendra_koli`, `p_rsmml`): set `tier`,
   `verifiedHolding` (verbatim), `paraRef`, `holdingAccurate: true`, and a
   `verificationNote` carrying promotion date + source + reviewer.
2. `backend/api/citation_registry.py` → `REGISTRY` entry (Python id:
   `p6_mohanbhai`, `p7_rb_constructions`, `p8_ks_kalra`,
   `p9_builders_assoc`, `p_rajasthan_hc_pil`, `p_surendra_koli`,
   `p_rsmml`): set `tier` and `blocked=False`.
3. Set `blockedFromDraft: false` in the TS entry — same commit, last.

`verificationNote` format, exactly:
`Promoted YYYY-MM-DD. Source: <channel>, ref <ref>. <Certified copy on file, ref <ref>.> Reviewed by <Adv. Name>.`
Keep the Python `verification_note` substantively identical.

**Standards (items 8–11)** — one file:

`src/lib/verification-engine.ts` → `STANDARDS_ACCURACY` entry keyed by
`code` (`"IS 2250:1981"`, `"IS 3535:1986"`, `"ASTM C1324"`,
`"CPWD Manual 2023"`): set `tier`, paste clause text verbatim into
`exactClauseText`, update `clauseRef`, `verificationNote`, `sources`, and
`blockedFromDraft: false` — same commit.

## 6. Gate

```bash
cd artifacts/legal-luminaire/backend
python -m pytest tests/test_legal11_consistency.py -q   # 0 failures
python -m pytest tests/ -q                            # full suite green
cd ../.. && pnpm --filter @workspace/legal-luminaire test   # frontend green
pnpm typecheck
```

If the consistency guard fails, the two registries disagree. Read its message —
it names both values. Do not "fix" the guard.

## 7. Abort conditions

Stop and log `PARA_MISMATCH` / escalate when:

- holding not at the cited paragraph
- authority mis-cited
- document is a summary rather than the judgment or standard
- para number cannot be confirmed at all
- two reviewers disagree on clause text (items 8–11)

An honest `PARA_MISMATCH` is worth more than a promotion that dissolves in court.

## 8. Commit and PR

```
legal(LEGAL-11): promote <key> <CURRENT> -> <TARGET>
```

Body: tracker row, log block path, the files touched, the gate results pasted,
reviewer name. One item per PR. `docs/legal/LEGAL11_EVIDENCE_LOG.md` block must
be complete before you push — a PR with an empty block is a guess with a diff.

## 9. Rollback

```bash
git revert <sha>
```

The revert restores every registry file together, so the import-time assertion
cannot be left satisfied-but-wrong. Then set the tracker row back and note the
revert in the log.

## 10. Never

- Promote on a news report, blog, or secondary summary
- Set `blockedFromDraft: false` / `blocked=False` before the document is in hand
- Paraphrase a holding or clause
- Type clause text and have the same person "check" it
- Edit one registry and leave the other
- Relax `citation_registry.py`'s import assertion to get a green build
- Promote two items in one commit

## 11. Closing the gate

After all 11 are `PROMOTED` and the advocate review sitting is logged:

1. Update `final-deliverables/LEGAL_SOURCE_REVIEW.md`
2. Update `docs/RELEASE_READINESS.md` — court-use row
3. Close LEGAL-11; set status RESOLVED with the log as evidence

Court-use export opens only when **SE-01 is also closed**. LEGAL-11 alone does not open it.
