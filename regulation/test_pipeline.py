# ==============================================
# EASA Part-145 Audit Pipeline (Beginner-friendly)
# ==============================================

import json
from openai import OpenAI

# -------------------------
# OpenAI API設定
# -------------------------
# ここに自分のAPIキーを入れてください
client = OpenAI(api_key="YOUR_API_KEY_HERE")

# -------------------------
# サンプル文章
# -------------------------
clause_text = "The organisation shall keep records for at least 36 months."
manual_text = "The organisation keeps records for maintenance, but retention period is not specified."
old_clause = "The organisation shall keep records for at least 24 months."
new_clause = clause_text

# -------------------------
# 1. 要件抽出
# -------------------------
def extract_requirements(clause_text):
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

# -------------------------
# 2. マニュアルとの照合
# -------------------------
def compare_clause_to_manual(clause_text, manual_text):
    prompt = f"""
    Compare the following regulatory clause to the manual text.
    Clause: "{clause_text}"
    Manual: "{manual_text}"
    Output JSON:
    - matched: true/false
    - missing_items: list of requirements missing in manual
    - comments: optional improvement suggestions
    """
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return json.loads(response.choices[0].message.content)

# -------------------------
# 3. バージョン差分比較
# -------------------------
def compare_versions(old_clause, new_clause):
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
# 4. 最終まとめJSON
# -------------------------
def generate_summary_output(clause_id, requirements, manual_comparison, version_comparison):
    summary_json = {
        "clause_id": clause_id,
        "required_for_part145": any(req['normativity']=="MUST" for req in requirements),
        "normativity": max([req['normativity'] for req in requirements],
                           key=lambda x: ["INFO","MAY","SHOULD","MUST"].index(x)),
        "summary": " / ".join([req['req_text'] for req in requirements]),
        "keywords": list({kw for req in requirements for kw in req.get('keywords', [])}),
        "gaps": [{"type": "procedure_missing", "text": text} for text in manual_comparison.get('missing_items', [])],
        "confidence": 0.9,
        "manual_comparison": manual_comparison,
        "version_comparison": version_comparison
    }
    return summary_json

# -------------------------
# 5. 実行
# -------------------------
if __name__ == "__main__":
    # 要件抽出
    requirements = extract_requirements(clause_text)
    print("Extracted Requirements:\n", json.dumps(requirements, indent=2))

    # マニュアルとの照合
    manual_comparison = compare_clause_to_manual(clause_text, manual_text)
    print("\nManual Comparison:\n", json.dumps(manual_comparison, indent=2))

    # バージョン差分比較
    version_comparison = compare_versions(old_clause, new_clause)
    print("\nVersion Comparison:\n", json.dumps(version_comparison, indent=2))

    # 最終まとめJSON
    summary = generate_summary_output("EASA-145.A.30", requirements, manual_comparison, version_comparison)
    print("\nFinal Summary JSON:\n", json.dumps(summary, indent=2))
