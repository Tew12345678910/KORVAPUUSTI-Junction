import json
from openai import OpenAI

# Initialize OpenAI client
client = OpenAI(api_key="YOUR_API_KEY")

# -------------------------
# Helper Functions
# -------------------------

def extract_requirements(clause_text):
    """
    Extract requirements from a regulatory clause.
    Returns JSON array with:
    - req_id
    - req_text
    - normativity (MUST/SHOULD/MAY/INFO)
    - keywords (3-6)
    """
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

def compare_clause_to_manual(clause_text, manual_text):
    """
    Compare a regulatory clause against manual text.
    Returns JSON with:
    - matched: true/false
    - missing_items: list of requirements missing in manual
    - comments: optional improvement suggestions
    """
    prompt = f"""
    Compare the following regulatory clause to the manual text.
    Clause: "{clause_text}"
    Manual: "{manual_text}"
    Output JSON:
    - matched: true/false
    - missing_items: list of requirements missing
    - comments: optional improvement suggestions
    """
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return json.loads(response.choices[0].message.content)

def compare_versions(old_clause, new_clause):
    """
    Compare two versions of a regulatory clause.
    Returns JSON with:
    - added: list of added requirements
    - removed: list of removed requirements
    - changed: list of changed requirements with description
    """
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

# -------------------------
# Example Execution
# -------------------------

if __name__ == "__main__":
    clause_text = "The organisation shall keep records for at least 36 months."
    manual_text = "The organisation keeps records for maintenance, but retention period is not specified."
    old_clause = "The organisation shall keep records for at least 24 months."
    new_clause = "The organisation shall keep records for at least 36 months."

    # 1. Extract requirements from clause
    requirements = extract_requirements(clause_text)
    print("Extracted Requirements:", json.dumps(requirements, indent=2))

    # 2. Compare clause with manual
    manual_comparison = compare_clause_to_manual(clause_text, manual_text)
    print("Manual Comparison Result:", json.dumps(manual_comparison, indent=2))

    # 3. Compare clause versions
    version_comparison = compare_versions(old_clause, new_clause)
    print("Version Comparison Result:", json.dumps(version_comparison, indent=2))
# -------------------------
# Generate Summary Output
# -------------------------

def generate_summary_output(clause_id, requirements, manual_comparison, version_comparison):
    """
    Combine all results into a single summary JSON.
    """
    summary_json = {
        "clause_id": clause_id,
        "required_for_part145": any(req['normativity'] == "MUST" for req in requirements),
        "normativity": max([req['normativity'] for req in requirements], key=lambda x: ["INFO","MAY","SHOULD","MUST"].index(x)),
        "summary": " / ".join([req['req_text'] for req in requirements]),
        "keywords": list({kw for req in requirements for kw in req.get('keywords', [])}),
        "evidence_matches": manual_comparison.get('matched', False) and manual_comparison.get('missing_items', []),
        "gaps": [{"type": "procedure_missing", "text": text} for text in manual_comparison.get('missing_items', [])],
        "confidence": 0.9,  # Optional: can be dynamically computed
        "manual_comparison": manual_comparison,
        "version_comparison": version_comparison
    }
    return summary_json

# -------------------------
# Example Summary Execution
# -------------------------

summary = generate_summary_output("EASA-145.A.30", requirements, manual_comparison, version_comparison)
print("Summary JSON Output:", json.dumps(summary, indent=2))
# -------------------------
# Generate Summary Output
# -------------------------

def generate_summary_output(clause_id, requirements, manual_comparison, version_comparison):
    """
    Combine all results into a single summary JSON.
    """
    summary_json = {
        "clause_id": clause_id,
        "required_for_part145": any(req['normativity'] == "MUST" for req in requirements),
        "normativity": max([req['normativity'] for req in requirements], key=lambda x: ["INFO","MAY","SHOULD","MUST"].index(x)),
        "summary": " / ".join([req['req_text'] for req in requirements]),
        "keywords": list({kw for req in requirements for kw in req.get('keywords', [])}),
        "evidence_matches": manual_comparison.get('matched', False) and manual_comparison.get('missing_items', []),
        "gaps": [{"type": "procedure_missing", "text": text} for text in manual_comparison.get('missing_items', [])],
        "confidence": 0.9,  # Optional: can be dynamically computed
        "manual_comparison": manual_comparison,
        "version_comparison": version_comparison
    }
    return summary_json

# -------------------------
# Example Summary Execution
# -------------------------

summary = generate_summary_output("EASA-145.A.30", requirements, manual_comparison, version_comparison)
print("Summary JSON Output:", json.dumps(summary, indent=2))
