"""LEGAL-11 consistency guard — a promotion is atomic or it did not happen.

Real registry shapes (verified 2026-11-29 — the tracker templates assumed
fields that do not exist):

- Case law lives in TWO places only:
    * src/lib/verification-engine.ts  → PRECEDENT_ACCURACY objects
      (id, tier, blockedFromDraft, verificationNote, verifiedHolding,
       paraRef, holdingAccurate)
    * backend/api/citation_registry.py → REGISTRY / _BY_ID
      (RegistryEntry: id, tier, blocked, verification_note)
  src/lib/case01-data.ts holds NO precedent records — do not edit it
  for promotions.
- Standards live in ONE place:
    * src/lib/verification-engine.ts → STANDARDS_ACCURACY objects keyed
      by `code` (not id): "IS 2250:1981", "IS 3535:1986",
      "ASTM C1324", "CPWD Manual 2023".
      Python citation_registry does not track standards.

Invariants enforced:
  1. tier parity between the TS engine and the Python registry.
  2. PENDING ⟺ blocked in BOTH files (the compile-time assertion in
     citation_registry.py only guards the Python side).
  3. A promoted (VERIFIED/COURT_SAFE) entry must carry provenance:
     verificationNote ≥ 40 chars containing a YYYY-MM-DD date, and for
     standards a non-empty exactClauseText.
"""
from __future__ import annotations

import re
from pathlib import Path

import pytest

from api.citation_registry import _BY_ID

ROOT = Path(__file__).resolve().parents[2]
ENGINE = (ROOT / "src" / "lib" / "verification-engine.ts").read_text(encoding="utf-8")

# Python registry ids → verification-engine.ts ids. The four PENDING items
# carry sequence prefixes in citation_registry.py that the TS engine lacks.
TS_ID = {
    "p6_mohanbhai": "p_mohanbhai",
    "p7_rb_constructions": "p_rb_constructions",
    "p8_ks_kalra": "p_ks_kalra",
    "p9_builders_assoc": "p_builders_assoc",
}

CASE_LAW_IDS = [
    "p6_mohanbhai",
    "p7_rb_constructions",
    "p8_ks_kalra",
    "p9_builders_assoc",
    "p_rajasthan_hc_pil",
    "p_surendra_koli",
    "p_rsmml",
]

STANDARDS_CODES = [
    "IS 2250:1981",
    "IS 3535:1986",
    "ASTM C1324",
    "CPWD Manual 2023",
]

PROMOTED = {"VERIFIED", "COURT_SAFE"}


def _ts_block(src: str, key_field: str, key: str) -> str:
    """Extract one object literal from the TS registry arrays."""
    m = re.search(
        rf"\{{\s*\n\s*{key_field}:\s*\"{re.escape(key)}\"(.*?)\n  \}}",
        src,
        re.S,
    )
    assert m, f"{key} not found in verification-engine.ts — renamed?"
    return m.group(1)


def _field(block: str, name: str) -> str | None:
    m = re.search(rf"{name}:\s*(null|\"(?:[^\"\\]|\\.)*\"|true|false)", block)
    return m.group(1) if m else None


# ── Case law: tier + blocked parity across the two registries ─────────────────

@pytest.mark.parametrize("key", CASE_LAW_IDS)
def test_case_law_tier_matches_engine(key: str):
    assert key in _BY_ID, f"{key} missing from citation_registry.py"
    py_tier = _BY_ID[key].tier
    block = _ts_block(ENGINE, "id", TS_ID.get(key, key))
    ts_tier = _field(block, "tier")
    assert ts_tier, f"{key} has no tier field in TS"
    ts_tier = ts_tier.strip('"')
    assert py_tier == ts_tier, (
        f"{key}: python={py_tier} typescript={ts_tier} — promote atomically"
    )


@pytest.mark.parametrize("key", CASE_LAW_IDS)
def test_case_law_blocked_flag_matches_tier(key: str):
    py_blocked = _BY_ID[key].blocked
    block = _ts_block(ENGINE, "id", TS_ID.get(key, key))
    ts_blocked_raw = _field(block, "blockedFromDraft")
    assert ts_blocked_raw in ("true", "false"), f"{key}: blockedFromDraft missing/malformed"
    ts_blocked = ts_blocked_raw == "true"
    assert py_blocked == ts_blocked, (
        f"{key}: python blocked={py_blocked} ts blockedFromDraft={ts_blocked}"
    )
    # The core invariant: PENDING must be blocked everywhere.
    tier = _BY_ID[key].tier
    if tier == "PENDING":
        assert py_blocked and ts_blocked, f"{key}: PENDING but unblocked somewhere"


class SourceEvidencePending(Exception):
    """The documented LEGAL-11 source evidence is still outstanding."""


def evidence_case(value: str, pending: bool):
    marker = pytest.mark.xfail(
        condition=pending, raises=SourceEvidencePending, strict=True,
        reason=f"LEGAL-11 (2026-12-02): source evidence pending for {value}",
    )
    return pytest.param(value, marks=marker)


@pytest.mark.parametrize("key", [evidence_case(key, _BY_ID[key].tier not in PROMOTED) for key in CASE_LAW_IDS])
def test_promoted_case_law_carries_provenance(key: str):
    """Above SECONDARY, verificationNote must be substantive + dated and the
    verbatim holding must be recorded."""
    if _BY_ID[key].tier not in PROMOTED:
        raise SourceEvidencePending(key)
    block = _ts_block(ENGINE, "id", TS_ID.get(key, key))
    note = _field(block, "verificationNote")
    assert note, f"{key}: no verificationNote"
    note = note.strip('"')
    assert len(note) >= 40, f"{key}: verificationNote too thin ({len(note)} chars)"
    assert re.search(r"\d{4}-\d{2}-\d{2}", note), f"{key}: no ISO date in note"
    # Promoted entries should carry the verbatim holding, not a paraphrase.
    assert _field(block, "verifiedHolding") not in (None, "null"), (
        f"{key}: verifiedHolding still null after promotion"
    )


# ── Standards: promotion requires verbatim clause text ────────────────────────

@pytest.mark.parametrize("code", STANDARDS_CODES)
def test_standards_block_present(code: str):
    _ts_block(ENGINE, "code", code)  # fails loudly if the code was renamed


@pytest.mark.parametrize("code", [
    evidence_case(code, _field(_ts_block(ENGINE, "code", code), "tier") in ('"PENDING"', '"SECONDARY"'))
    for code in STANDARDS_CODES
])
def test_promoted_standard_has_clause_text(code: str):
    """A VERIFIED/COURT_SAFE standard without exactClauseText is still
    unverifiable — the promotion is incomplete."""
    block = _ts_block(ENGINE, "code", code)
    tier_raw = _field(block, "tier")
    assert tier_raw, f"{code}: no tier"
    if tier_raw.strip('"') not in PROMOTED:
        raise SourceEvidencePending(code)
    clause = _field(block, "exactClauseText")
    assert clause not in (None, "null", '""'), (
        f"{code}: promoted to {tier_raw} but exactClauseText is empty"
    )
    note = _field(block, "verificationNote")
    assert note and len(note.strip('"')) >= 40, f"{code}: thin verificationNote"
    assert re.search(r"\d{4}-\d{2}-\d{2}", note), f"{code}: no ISO date in note"
