# ==============================================
# EASA Part-145 Audit Pipeline (Python Template)
# ==============================================

import json
from openai import OpenAI
from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import FAISS

# -------------------------
# Initialize OpenAI client
# -------------------------
client = OpenAI(api_key="YOUR_API_KEY")

# -------------------------
# Sample Vector Store (FAISS)
# -------------------------
# In real use, ingest manuals / MOE pages into FAISS embeddings
# Here we simulate with a small in-memory FAISS store
sample_docs = [
    {"doc_id": "MOE_v3.pdf", "page": 12, "text": "Qualification checks are performed every time before maintenance."},
    {"doc_id": "MOE_v3.pdf", "page": 15, "text": "Records are kept for at least 36 months."}
]

embeddings = OpenAIEmbeddings()
faiss_index = FAISS.from_texts([d["text"] for d in sample_docs], embeddings)

# -------------------------
# Helper Functions
# -------------------------

def extract_requirements(clause_text):
    """Extract requirements from a clause using OpenAI LLM."""
    prompt = f"""
    You are a regulation parser.
    Input: "{clause_text}"
    Output: JSON array "requirements" with:
    - req_id
    - req_text
    - normativity (MUST/SHOULD/MAY/INFO)
    - keywords (3-6)
    """
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return json.loads(response.choices[0].message.content)

def retrieve_evidence(requirement_text, k=3):
    """Search vector DB for matching snippets for a requirement."""
    results = faiss_index.similarity_search(requirement_text, k=k)
    evidence = []
    for idx, doc in enumerate(results):
        evidence.append({
            "doc_id": sample_docs[idx]["doc_id"],
            "page": sample_docs[idx]["page"],
            "snippet": sample_docs[idx]["text"],
            "match_score": 0.85  # placeholder score
        })
    return evidence

def compare_clause_to_manual(requirements):
    """Compare extracted requirements to manual snippets."""
    comparison = {"matched": True, "missing_items": [], "comments": []}
    for req in requirements:
        evidence = retrieve_evidence(req["req_text"])
        if not evidence:
            comparison["matched"] = False
            comparison["missing_items"].append(req["req_text"])
            comparison["comments"].append("No matching evidence found in manual.")
    return comparison

def compare_versions(old_clause, new_clause):
    """Compare two versions of a clause (diff summary)."""
    prompt = f"""
    Compare these two versions of a regulatory clause.
    Old version: "{old_clause}"
    New version: "{new_clause}"
    Output JSON:
    - added: list of added requirements
    - removed: list of removed requirements
    - changed: list of changed requirements with description
    """
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return json.loads(response.choices[0].message.content)

def build_summary_json(clause_id, requirements, manual_comp, version_comp):
    """Build final JSON output summarizing all analysis."""
    summary_json = {
        "clause_id": clause_id,
        "required_for_part145": any(req['normativity']=="MUST" for req in requirements),
        "normativity": max([req['normativity'] for req in requirements],
                           key=lambda x: ["INFO","MAY","SHOULD","MUST"].index(x)),
        "summary": " / ".join([req['req_text'] for req in requirements]),
        "keywords": list({kw for req in requirements for kw in req.get("keywords", [])}),
        "evidence_matches": [],
        "gaps": [{"type":"procedure_missing","text":text} for text in manual_comp.get("missing_items", [])],
        "confidence": 0.9,
        "manual_comparison": manual_comp,
        "version_comparison": version_comp
    }
    return summary_json

# -------------------------
# Example Execution
# -------------------------

if __name__ == "__main__":
    clause_text = "The organisation shall keep records for at least 36 months."
    old_clause = "The organisation shall keep records for at least 24 months."
    new_clause = clause_text

    # 1. Extract requirements
    requirements = extract_requirements(clause_text)
    print("Extracted Requirements:", json.dumps(requirements, indent=2))

    # 2. Compare with manual
    manual_comparison = compare_clause_to_manual(requirements)
    print("Manual Comparison:", json.dumps(manual_comparison, indent=2))

    # 3. Compare versions
    version_comparison = compare_versions(old_clause, new_clause)
    print("Version Comparison:", json.dumps(version_comparison, indent=2))

    # 4. Build final summary JSON
    summary = build_summary_json("EASA-145.A.30", requirements, manual_comparison, version_comparison)
    print("Final Summary JSON:", json.dumps(summary, indent=2))
