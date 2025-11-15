import json
from typing import List, Dict, Any
from pathlib import Path


def load_json_file(path: str) -> Any:
    p = Path(path)
    with p.open("r", encoding="utf-8") as f:
        return json.load(f)


def load_regulations(path: str) -> List[Dict[str, Any]]:
    """Load regulations JSON. Accepts either a list or a dict with sections.

    Returns a list of clauses (dict) that include at least `clause_id` or `id` and a `text` or `summary`.
    """
    data = load_json_file(path)
    if isinstance(data, list):
        regs = data
    elif isinstance(data, dict):
        # Try common shapes
        if "sections" in data:
            regs = data["sections"]
        else:
            # Fallback: values
            regs = list(data.values())
    else:
        raise ValueError("Unsupported regulations JSON shape")

    # Normalize minimal fields
    out = []
    for r in regs:
        clause_id = r.get("clause_id") or r.get("id") or r.get("section") or r.get("name")
        text = r.get("text") or r.get("summary") or r.get("title") or ""
        out.append({**r, "clause_id": clause_id, "text": text})
    return out


def load_books(folder: str) -> Dict[str, Dict[str, Any]]:
    """Load all JSON files in a folder as books. Returns dict doc_id -> book dict."""
    p = Path(folder)
    if not p.exists():
        raise FileNotFoundError(folder)
    books = {}
    for child in p.iterdir():
        if child.is_file() and child.suffix.lower() == ".json":
            try:
                books[child.name] = load_json_file(str(child))
            except Exception as e:
                # skip invalid files
                print(f"Skipping {child.name}: {e}")
    return books
