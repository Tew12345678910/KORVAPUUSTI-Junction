"""Auditor question generation utilities.

Generates structured audit questions based on regulation clauses and detected gaps.
Currently uses simple heuristic expansion; can be upgraded to Gemini later.
"""
from typing import List, Dict, Any
import re

STOP_WORDS = {
    "the","and","or","of","to","for","in","on","at","a","an","be","are","is","with","by","all","any","must","shall","should","may","can"
}

def extract_keywords(text: str, max_keywords: int = 6) -> List[str]:
    tokens = [t.lower() for t in re.findall(r"[A-Za-z0-9]+", text)]
    freq = {}
    for t in tokens:
        if t in STOP_WORDS or len(t) < 3:
            continue
        freq[t] = freq.get(t, 0) + 1
    ranked = sorted(freq.items(), key=lambda x: x[1], reverse=True)
    return [w for w,_ in ranked[:max_keywords]]

def generate_questions(clauses: List[Dict[str, Any]], results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Generate auditor questions referencing clause IDs, gaps, and missing evidence.
    Returns list of {clause_id, questions:[...]}
    """
    idx = {r.get("reg_id"): r for r in results}
    output = []
    for c in clauses:
        cid = c.get("clause_id") or c.get("id")
        text = c.get("text") or c.get("summary") or ""
        res = idx.get(cid)
        kws = extract_keywords(text)
        base_questions = []
        # Generic coverage questions
        base_questions.append(f"Provide evidence (section/page) showing how '{cid}' is satisfied.")
        base_questions.append(f"Describe the procedure ensuring compliance with '{cid}'.")
        base_questions.append(f"How is compliance with '{cid}' monitored and recorded?")
        # Keyword-driven questions
        for kw in kws:
            base_questions.append(f"Where is '{kw}' defined, controlled, or tracked in the manual?")
        # Gap-specific
        if res and res.get("label") == "not_allowed":
            base_questions.append(f"Clause '{cid}' appears unsupported. What changes to the MOE are planned to address this?")
            base_questions.append(f"Provide draft text to add to the MOE for '{cid}'.")
        output.append({"clause_id": cid, "questions": base_questions})
    return output
