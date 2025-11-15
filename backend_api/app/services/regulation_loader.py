# app/services/regulation_loader.py
import sys
from pathlib import Path

# regulation ディレクトリのパスを追加
REG_PATH = Path(__file__).resolve().parents[2] / "regulation"
sys.path.append(str(REG_PATH))

from regulation.easa_part145_audit_pipeline_template import extract_requirements, compare_clause_to_manual, compare_versions, generate_summary_output

def run_pipeline(req_id, pages_info):
    # ここでは簡易的に、最初のページテキストを clause_text として使用
    clause_text = pages_info[0]['text'] if pages_info else ""
    manual_text = "..."  # 実際はどこから取得するか決める
    old_clause = clause_text
    new_clause = clause_text

    # OpenAI で解析
    requirements = extract_requirements(clause_text)
    manual_comparison = compare_clause_to_manual(clause_text, manual_text)
    version_comparison = compare_versions(old_clause, new_clause)

    summary = generate_summary_output(req_id, requirements, manual_comparison, version_comparison)
    return summary
