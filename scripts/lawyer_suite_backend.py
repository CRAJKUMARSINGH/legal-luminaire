"""Local bridge to the prototype deadline and server citation engines."""

import json
import os
import subprocess
import sys
from dataclasses import asdict
from datetime import date
from pathlib import Path
from types import ModuleType

root = Path(__file__).resolve().parents[1]
backend_path = "artifacts/legal-luminaire/backend"
sys.path.insert(0, str(root / backend_path))

baseline_ref = os.environ.get("LL_SUITE_BASELINE_REF")
if baseline_ref:
    name = "api.citation_registry"
    source_path = f"{backend_path}/api/citation_registry.py"
    source = subprocess.check_output(["git", "show", f"{baseline_ref}:{source_path}"], cwd=root)
    module = sys.modules[name] = ModuleType(name)
    exec(compile(source, source_path, "exec"), module.__dict__)

from api.citation_registry import REGISTRY, evaluate_citation_gate_as_dict
from services.limitation_engine import compute_deadline, load_rules

rules = {rule.id: rule for rule in load_rules()}
request = json.load(sys.stdin)
results = {}
for item in request["sessions"]:
    try:
        deadline = item["deadline"]
        results[item["id"]] = {
            "gates": {lang: evaluate_citation_gate_as_dict(text) for lang, text in item["draft"].items()},
            "unknown_probes": [evaluate_citation_gate_as_dict(text) for text in item["unknownProbes"]],
            "deadline": asdict(compute_deadline(
                rules[deadline["rule"]],
                date.fromisoformat(deadline["eventDate"]) if deadline["eventDate"] else None,
                case_id=item["id"],
                today=date.fromisoformat(request["asOf"]),
            )) if deadline else None,
        }
    except Exception as error:
        results[item["id"]] = {"error": f"{type(error).__name__}: {error}"}
json.dump({"sessions": results, "registryTiers": sorted({entry.tier for entry in REGISTRY})}, sys.stdout, default=str)
