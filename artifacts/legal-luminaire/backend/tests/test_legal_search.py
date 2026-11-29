"""legal-search contract: tokenized AND-matching over the law_db corpus.

Covers the outcome-A corpus expansion (R-0): real doctrine records must be
retrievable by the vocabulary a lawyer would query, and multi-word queries
must AND tokens with word boundaries ('IS 456' must not hit 'IS 4560').
"""
import pytest
from fastapi.testclient import TestClient

from api.routes_search import _matches, _tokens


@pytest.fixture(scope="module")
def client():
    from main import app
    return TestClient(app)


# ── Corpus terms are retrievable (plain tests — corpus now carries them) ──────

@pytest.mark.parametrize("q", ["concrete", "sampling", "IS 456"])
def test_corpus_terms_are_retrievable(client, q):
    r = client.get("/api/v1/legal-search", params={"q": q})
    assert r.status_code == 200
    assert r.json()["total"] > 0


def test_negligence_doectrine_records(client):
    """The expanded corpus carries negligence doctrine: Subhagwanti and
    Jacob Mathew must surface for 'negligence' and 'negligent'."""
    r = client.get("/api/v1/legal-search", params={"q": "negligence"})
    cases = [p["case"] for p in r.json()["precedents"]]
    assert any("Subhagwanti" in c for c in cases)
    assert any("Jacob Mathew" in c for c in cases)

    r = client.get("/api/v1/legal-search", params={"q": "negligent"})
    cases = [p["case"] for p in r.json()["precedents"]]
    assert any("Subhagwanti" in c for c in cases)


# ── Tokenization: AND-over-tokens with word boundaries ────────────────────────

def test_multi_word_query_ands_tokens():
    rec = {"title": "Cheating and dishonestly inducing delivery", "holding": "Section 420"}
    assert _matches(rec, _tokens("cheating dishonestly")) is True
    assert _matches(rec, _tokens("cheating robbery")) is False


def test_is_456_does_not_match_is_4560():
    """Word-boundary matching: token '456' must not hit 'IS 4560'."""
    rec = {"code": "IS 4560", "title": "Some Other Standard", "holding": "IS 4560 spec"}
    assert _matches(rec, _tokens("IS 456")) is False
    ok = {"code": "IS 456", "title": "Plain and Reinforced Concrete", "holding": "IS 456 spec"}
    assert _matches(ok, _tokens("IS 456")) is True


def test_empty_and_punctuation_only_queries_match_nothing():
    assert _matches({"title": "x"}, _tokens("!!!")) is False
    assert _matches({"title": "x"}, []) is False


def test_multi_word_query_via_endpoint(client):
    """Multi-term queries return only records containing ALL tokens."""
    r = client.get("/api/v1/legal-search", params={"q": "negligence collapse"})
    for p in r.json()["precedents"]:
        hay = f'{p.get("case","")} {p.get("holding","")} {p.get("citation","")}'.lower()
        assert "negligence" in hay and "collapse" in hay
