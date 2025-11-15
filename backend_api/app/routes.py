from flask import Blueprint, request, jsonify
from .storage import save_uploaded_file
from .services.assessment import assess_requirement

bp = Blueprint("routes", __name__)

# 1. MOEアップロード
@bp.route("/moe/upload", methods=["POST"])
def upload_moe():
    file = request.files.get("file")
    org_name = request.form.get("orgName")
    version_label = request.form.get("versionLabel", "v1.0")

    if not file or not org_name:
        return jsonify({"error": "Missing file or orgName"}), 400

    file_path = save_uploaded_file(file)
    # セクション分割や埋め込みはAIチーム担当、ここではダミー返却
    section_count = 10
    return jsonify({
        "moeId": "moe_001",
        "orgName": org_name,
        "versionLabel": version_label,
        "uploadedAt": "2025-11-15T09:30:00Z",
        "sectionCount": section_count
    })

# 2. 監査API
@bp.route("/audits", methods=["POST"])
def start_audit():
    data = request.json
    moe_id = data.get("moeId")
    regulation_id = data.get("regulationId")
    selected_requirement_ids = data.get("selectedRequirementIds", [])

    # AIチームに委譲
    findings = []
    for req_id in selected_requirement_ids:
        result = assess_requirement(req_id, ["dummy_section1", "dummy_section2"])
        findings.append(result)

    return jsonify({
        "auditId": "audit_001",
        "status": "COMPLETED",
        "findings": findings
    })
