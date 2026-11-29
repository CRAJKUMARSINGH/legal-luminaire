"""
Backend Case Repository Pattern — Week 1: Database Hardening
Prepares the legal suite for PostgreSQL/Drizzle migration while maintaining
zero-downtime JSON file system persistence.
"""
import json
import os
import shutil
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional
from config import settings

logger = logging.getLogger(__name__)


def _safe_id(case_id: str) -> str:
    """Week 15 Pen-Test: sanitize case_id to prevent path traversal."""
    safe = "".join(c for c in case_id if c.isalnum() or c in ("-", "_")).strip()
    return safe or "unknown-case"


def _doc_files(case_dir: Path) -> List[Path]:
    """Files in a case directory that are actual documents (not the record itself)."""
    if not case_dir.is_dir():
        return []
    return sorted(
        p for p in case_dir.iterdir() if p.is_file() and p.name != "case_data.json"
    )


_STUB_ONLY_KEYS = {"documents", "seeded", "doc_count"}


def _derive_title(docs: List[Path]) -> str:
    """Human-readable title from the first document name; falls back to the folder id."""
    if not docs:
        return "Untitled Case"
    stem = docs[0].stem.replace("_", " ").replace("-", " ").strip()
    return stem or "Untitled Case"


class CaseRepository:
    """
    Abstract interface for case persistence.
    Can be subclassed for PostgreSQL/Drizzle implementation.
    """
    def list_all(self) -> List[Dict[str, Any]]: raise NotImplementedError
    def find_by_id(self, case_id: str) -> Optional[Dict[str, Any]]: raise NotImplementedError
    def upsert(self, case_id: str, data: Dict[str, Any]) -> bool: raise NotImplementedError
    def remove(self, case_id: str) -> bool: raise NotImplementedError


class JSONCaseRepository(CaseRepository):
    """
    Production-grade JSON file system implementation.
    Hardened for concurrent access and character encoding safety.
    """
    def __init__(self, base_path: Path):
        self.base_path = base_path
        self.base_path.mkdir(parents=True, exist_ok=True)

    def _get_case_file(self, case_id: str, create: bool = True) -> Path:
        case_dir = self.base_path / _safe_id(case_id)
        if create:
            case_dir.mkdir(parents=True, exist_ok=True)
        return case_dir / "case_data.json"

    def has_record(self, case_id: str) -> bool:
        """True only when a real case_data.json exists (stub records excluded)."""
        return self._get_case_file(case_id, create=False).exists()

    def list_all(self) -> List[Dict[str, Any]]:
        cases = []
        for case_dir in self.base_path.iterdir():
            if not case_dir.is_dir():
                continue
            case_file = case_dir / "case_data.json"
            if case_file.exists():
                try:
                    with case_file.open("r", encoding="utf-8") as f:
                        data = json.load(f)
                        cases.append({
                            "id": data.get("id", case_dir.name),
                            "title": data.get("title", "Untitled Case"),
                            "court": data.get("court", "Unknown"),
                            "status": data.get("status", "Draft"),
                            "review_status": data.get("review_status", "DRAFT"),
                            "category": data.get("metadata", {}).get("category", "General"),
                        })
                except Exception as e:
                    logger.error(f"Corruption detected in {case_dir.name}: {e}")
                continue

            # Fallback: directory holds documents but no case record yet.
            # Surface it read-only so imported corpora are visible before first write.
            docs = _doc_files(case_dir)
            if not docs:
                continue
            cases.append({
                "id": case_dir.name,
                "title": case_dir.name,
                "court": "Unknown",
                "status": "Draft",
                "review_status": "DRAFT",
                "category": "Imported",
                "doc_count": len(docs),
                "seeded": False,
            })
        return cases

    def find_by_id(self, case_id: str) -> Optional[Dict[str, Any]]:
        file_path = self._get_case_file(case_id, create=False)
        if file_path.exists():
            try:
                with file_path.open("r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Read error for {case_id}: {e}")
                return None

        # Fallback stub for an imported-but-unrecorded directory.
        docs = _doc_files(file_path.parent)
        if not docs:
            return None
        return {
            "id": case_id,
            "title": _derive_title(docs),
            "court": "Unknown",
            "status": "Draft",
            "review_status": "DRAFT",
            "seeded": False,
            "metadata": {"category": "Imported", "seeded": False},
            "documents": [p.name for p in docs],
        }

    def upsert(self, case_id: str, data: Dict[str, Any]) -> bool:
        file_path = self._get_case_file(case_id)
        try:
            with file_path.open("w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
            return True
        except Exception as e:
            logger.error(f"Write error for {case_id}: {e}")
            return False

    def remove(self, case_id: str) -> bool:
        case_dir = self.base_path / _safe_id(case_id)
        if not case_dir.exists(): return False
        try:
            shutil.rmtree(case_dir)
            return True
        except Exception as e:
            logger.error(f"Deletion error for {case_id}: {e}")
            return False


class CaseManager:
    """
    High-level service layer for Case management.
    Handles business logic and coordination between repository and AI.
    Emits structured case-event logging for observability (Week 2).
    """
    def __init__(self, repo: CaseRepository = JSONCaseRepository(settings.case_docs_path)):
        self.repo = repo
        self._active_case_id: Optional[str] = None

    def list_cases(self) -> List[Dict[str, Any]]:
        cases = self.repo.list_all()
        logger.info(
            "case_event",
            extra={
                "event": "cases_listed",
                "cases_count": len(cases),
            }
        )
        return cases

    def get_case(self, case_id: str) -> Optional[Dict[str, Any]]:
        case = self.repo.find_by_id(case_id)
        if case and case_id != self._active_case_id:
            self._active_case_id = case_id
            logger.info(
                "case_event",
                extra={
                    "event": "case_switched",
                    "case_id": case_id,
                    "case_title": case.get("title", "Untitled"),
                    "previous_case_id": self._active_case_id,
                }
            )
        elif case:
            logger.info(
                "case_event",
                extra={
                    "event": "case_accessed",
                    "case_id": case_id,
                }
            )
        return case

    def save_case(self, case_id: str, data: Dict[str, Any]) -> bool:
        payload = {k: v for k, v in data.items() if k not in _STUB_ONLY_KEYS}
        is_new = not self.repo.has_record(case_id)
        success = self.repo.upsert(case_id, payload)
        if success:
            if is_new:
                logger.info(
                    "case_event",
                    extra={
                        "event": "case_created",
                        "case_id": case_id,
                        "case_title": payload.get("title", "Untitled"),
                    }
                )
            else:
                logger.info(
                    "case_event",
                    extra={
                        "event": "case_updated",
                        "case_id": case_id,
                        "case_title": payload.get("title", "Untitled"),
                    }
                )
        else:
            logger.error(
                "case_event",
                extra={
                    "event": "case_save_failed",
                    "case_id": case_id,
                }
            )
        return success

    def delete_case(self, case_id: str, force: bool = False) -> dict:
        """
        Delete a case. Unregistered directories (documents, no case_data.json)
        need force=True — the documents are the only copy.
        """
        record = self.repo.find_by_id(case_id)
        if record is None:
            logger.info(
                "case_event",
                extra={"event": "case_delete_failed", "case_id": case_id, "reason": "not_found"},
            )
            return {"deleted": False, "reason": "not_found"}

        if record.get("seeded") is False and not force:
            logger.info(
                "case_event",
                extra={"event": "case_delete_needs_force", "case_id": case_id},
            )
            return {
                "deleted": False,
                "reason": "unregistered",
                "doc_count": len(record.get("documents", [])),
            }

        if not self.repo.remove(case_id):
            logger.warning(
                "case_event",
                extra={"event": "case_delete_failed", "case_id": case_id, "reason": "io"},
            )
            return {"deleted": False, "reason": "io"}

        if self._active_case_id == case_id:
            self._active_case_id = None
        logger.info("case_event", extra={"event": "case_deleted", "case_id": case_id})
        return {"deleted": True, "reason": "ok"}

    def switch_active_case(self, case_id: str) -> Optional[Dict[str, Any]]:
        """
        Explicit case-switch operation.
        Logs a case_switch event for downstream observability pipelines.
        Returns the case data on success, None if case not found.
        """
        case = self.repo.find_by_id(case_id)
        if case is None:
            logger.warning(
                "case_event",
                extra={
                    "event": "case_switch_failed",
                    "case_id": case_id,
                    "reason": "case_not_found",
                }
            )
            return None
        previous = self._active_case_id
        self._active_case_id = case_id
        logger.info(
            "case_event",
            extra={
                "event": "case_switched",
                "case_id": case_id,
                "case_title": case.get("title", "Untitled"),
                "previous_case_id": previous,
            }
        )
        return case


# Global instance for FastAPI routes
case_manager = CaseManager()
