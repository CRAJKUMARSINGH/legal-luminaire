"""Case discovery & deletion safety — unregistered document folders.

Covers the JSONCaseRepository fallback that surfaces imported case
directories (documents, no case_data.json) and the force-guarded delete.
"""
import json
import logging

import pytest
from fastapi.testclient import TestClient

from api.case_manager import CaseManager, JSONCaseRepository


def _seed(tmp_path, case_id="TC-99", docs=("Case_Facts_Timeline.md", "DEFENCE_REPLY.lex")):
    d = tmp_path / case_id
    d.mkdir()
    for name in docs:
        (d / name).write_text("x", encoding="utf-8")
    return d


def test_list_all_surfaces_unregistered_dir(tmp_path):
    _seed(tmp_path)
    items = JSONCaseRepository(tmp_path).list_all()
    assert [i["id"] for i in items] == ["TC-99"]
    assert items[0]["seeded"] is False
    assert items[0]["doc_count"] == 2


def test_stub_title_is_derived_not_raw_id(tmp_path):
    _seed(tmp_path)
    stub = JSONCaseRepository(tmp_path).find_by_id("TC-99")
    assert stub["title"] == "Case Facts Timeline"


def test_delete_unregistered_requires_force(tmp_path):
    d = _seed(tmp_path)
    result = CaseManager(JSONCaseRepository(tmp_path)).delete_case("TC-99")
    assert result == {"deleted": False, "reason": "unregistered", "doc_count": 2}
    assert d.exists()


def test_delete_unregistered_with_force_removes_documents(tmp_path):
    d = _seed(tmp_path)
    assert CaseManager(JSONCaseRepository(tmp_path)).delete_case("TC-99", force=True)["deleted"]
    assert not d.exists()


def test_delete_registered_case_needs_no_force(tmp_path):
    mgr = CaseManager(JSONCaseRepository(tmp_path))
    mgr.save_case("TC-99", {"title": "Recorded"})
    assert mgr.delete_case("TC-99")["deleted"]


def test_delete_missing_case(tmp_path):
    assert CaseManager(JSONCaseRepository(tmp_path)).delete_case("nope") == {
        "deleted": False, "reason": "not_found"
    }


def test_first_save_logs_created_not_updated(tmp_path, caplog):
    _seed(tmp_path)
    mgr = CaseManager(JSONCaseRepository(tmp_path))
    with caplog.at_level(logging.INFO):
        mgr.save_case("TC-99", {"title": "Real"})
    events = [getattr(r, "event", None) for r in caplog.records]
    assert "case_created" in events
    assert "case_updated" not in events


def test_stub_keys_are_not_persisted(tmp_path):
    _seed(tmp_path)
    mgr = CaseManager(JSONCaseRepository(tmp_path))
    mgr.save_case("TC-99", {"title": "Real", "documents": ["stale.md"], "seeded": False})
    saved = json.loads((tmp_path / "TC-99" / "case_data.json").read_text(encoding="utf-8"))
    assert "documents" not in saved and "seeded" not in saved


# ── Route-level: DELETE /api/v1/cases/{id} force guard ────────────────────────

@pytest.fixture(scope="module")
def client():
    from main import app
    return TestClient(app)


def test_delete_unregistered_route_returns_409(client, tmp_path, monkeypatch):
    _seed(tmp_path)
    monkeypatch.setattr(
        "api.routes_cases.case_manager",
        CaseManager(JSONCaseRepository(tmp_path)),
    )
    assert client.delete("/api/v1/cases/TC-99").status_code == 409
    assert client.delete("/api/v1/cases/TC-99?force=true").status_code == 200
