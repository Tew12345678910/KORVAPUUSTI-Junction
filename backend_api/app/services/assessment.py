# services/assessment.py
import json
import os

REGULATION_DIR = "regulations"

def load_regulation(regulation_id):
    # ここでファイル名を正確に指定
    filename = f"{regulation_id}.json"  # 例: "EASA-145.A.30_summary_2025-11-15.json"
    path = os.path.join(REGULATION_DIR, filename)
    if not os.path.exists(path):
        raise FileNotFoundError(f"Regulation JSON not found: {filename}")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def assess_requirement(req_id, sections, regulation_id="EASA-145.A.30_summary_2025-11-15"):
    regulation = load_regulation(regulation_id)
    # regulation 内の requirements 配列を検索
    requirement = next((r for r in regulation.get("requirements", []) if r["id"] == req_id), None)
    if not requirement:
        return {"requirementId": req_id, "status": "NOT_FOUND"}

    text = " ".join([s["title"] + " " + s.get("text", "") for s in sections])
    status = "COMPLIANT" if requirement["keyword"].lower() in text.lower() else "MISSING"
    return {"requirementId": req_id, "status": status, "textMatch": requirement["keyword"]}
