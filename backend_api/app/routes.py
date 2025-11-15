from flask import Blueprint, request, jsonify
from .storage import save_uploaded_file
from .services.assessment import assess_requirement
from .services.pdf_parser import parse_pdf, pdf_to_text
import os
import uuid
from datetime import datetime

bp = Blueprint("routes", __name__)

ALLOWED_EXTENSIONS = {"pdf"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

@bp.route("/moe/upload", methods=["POST"])
def upload_moe():
    file = request.files.get("file")
    org_name = request.form.get("orgName")
    version_label = request.form.get("versionLabel", "v1.0")

    if not file or not org_name:
        return jsonify({"error": "Missing file or orgName"}), 400
    
    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type, only PDF allowed"}), 400

    try:
        file_path = save_uploaded_file(file)
        sections, pages_info = parse_pdf_sections(file_path)
        if not sections:
            return jsonify({"error": "Failed to parse PDF: No text found"}), 400
    except Exception as e:
        return jsonify({"error": f"Failed to parse PDF: {str(e)}"}), 500

    return jsonify({
        "moeId": "moe_001",
        "orgName": org_name,
        "versionLabel": version_label,
        "uploadedAt": datetime.utcnow().isoformat() + "Z",
        "sectionCount": len(sections),
        "sections": sections,
        "pages_info": pages_info  # ページごとのテキストと単語位置情報
    })

# 2. Audit API
@bp.route("/audits", methods=["POST"])
def start_audit():
    data = request.json
    moe_id = data.get("moeId")
    regulation_id = data.get("regulationId")
    selected_requirement_ids = data.get("selectedRequirementIds", [])

    file_path = f"uploads/{moe_id}.pdf"
    if not os.path.exists(file_path):
        return jsonify({"error": f"MOE file not found for id {moe_id}"}), 404

    try:
        sections, pages_info = parse_pdf_sections(file_path)
    except Exception as e:
        return jsonify({"error": f"Failed to parse PDF: {str(e)}"}), 500

    # Dummy Data: 選択された要件に対してAIアセスメントを実行
    findings = []
    for req_id in selected_requirement_ids:
        result = assess_requirement(req_id, sections)
        findings.append(result)

    return jsonify({
        "auditId": "audit_001",
        "status": "COMPLETED",
        "findings": findings,
        "sectionCount": len(sections),
        "pages_info": pages_info
    })