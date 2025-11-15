# backend_api/routes.py

from flask import Blueprint, request, jsonify
from .storage import save_uploaded_file
from .services.assessment import assess_requirement
from .services.pdf_parser import parse_pdf_sections
from .services.supabase_service import SupabaseService
import os
from datetime import datetime

bp = Blueprint("routes", __name__)

ALLOWED_EXTENSIONS = {"pdf"}

def allowed_file(filename):
    """Check if the uploaded file has an allowed extension (PDF)."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# 1. Upload MOE endpoint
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
        # Save the uploaded file
        file_path = save_uploaded_file(file)

        # Parse PDF to extract sections and page-level text/position info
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
        "pages_info": pages_info  # Page-level text with character positions and bounding boxes
    })

# 2. Audit API endpoint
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
        # Parse PDF to extract sections and page-level text/position info
        sections, pages_info = parse_pdf_sections(file_path)
    except Exception as e:
        return jsonify({"error": f"Failed to parse PDF: {str(e)}"}), 500

    # Run AI assessment for the selected requirements
    findings = []
    for req_id in selected_requirement_ids:
        result = assess_requirement(req_id, sections)
        findings.append(result)

    return jsonify({
        "auditId": "audit_001",
        "status": "COMPLETED",
        "findings": findings,
        "sectionCount": len(sections),
        "pages_info": pages_info  # Page-level text with positions for highlights
    })

# 3. Upload Regulation endpoint
@bp.route("/regulation/upload", methods=["POST"])
def upload_regulation():
    file = request.files.get("file")
    version_label = request.form.get("versionLabel", "v1.0")

    if not file:
        return jsonify({"error": "Missing file"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type, only PDF allowed"}), 400

    try:
        # Save uploaded PDF
        file_path = save_uploaded_file(file, folder="regulations")

        # Extract pages text
        from .services.pdf_parser import parse_pdf_sections
        sections, pages_info = parse_pdf_sections(file_path)
        if not sections:
            return jsonify({"error": "Failed to parse PDF: No text found"}), 400

        # Mock AI processing: convert sections into requirements
        from .services.assessment import extract_requirements_from_sections
        requirements = extract_requirements_from_sections(sections)

    except Exception as e:
        return jsonify({"error": f"Failed to process PDF: {str(e)}"}), 500

    regulation_id = "reg_001"  # 仮ID。DB連携ならここで生成

    return jsonify({
        "regulationId": regulation_id,
        "versionLabel": version_label,
        "uploadedAt": datetime.utcnow().isoformat() + "Z",
        "requirementCount": len(requirements),
        "requirements": requirements,
        "pages_info": pages_info
    })

# 4. Insert AI JSON data into Supabase clauses table
@bp.route("/supabase/insert-clauses", methods=["POST"])
def insert_clauses_to_supabase():
    """
    Insert regulation clauses (AI-generated JSON) into Supabase
    
    Expected JSON format:
    {
        "clauses": [
            {
                "id": "145.A.7(a)(10)",
                "title": "Regulation 145.A.7(a)(10)",
                "text": "regulation text...",
                "type": "IR",
                "status": "Compliant",
                "confidence": 0.95,
                "linked_sections": "section_refs",
                "findings": 0,
                "data": {...}
            },
            ...
        ]
    }
    """
    try:
        data = request.json
        clauses = data.get("clauses", [])
        
        if not clauses:
            return jsonify({"error": "No clauses data provided"}), 400
        
        # Insert into Supabase
        result = SupabaseService.insert_clauses(clauses)
        
        if result.get("success"):
            return jsonify({
                "success": True,
                "message": f"Successfully inserted {result.get('inserted_count')} clauses",
                "inserted_count": result.get("inserted_count")
            }), 201
        else:
            return jsonify({
                "success": False,
                "error": result.get("error")
            }), 500
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Failed to insert clauses: {str(e)}"
        }), 500

# 5. Retrieve clauses from Supabase
@bp.route("/supabase/get-clauses", methods=["GET"])
def get_clauses_from_supabase():
    """
    Retrieve clauses from Supabase with optional filtering
    
    Query parameters:
    - type: filter by type (IR, AMC, GM)
    - status: filter by status (Compliant, Partial, Missing, Inconclusive)
    """
    try:
        clause_type = request.args.get("type")
        status = request.args.get("status")
        
        filters = {}
        if clause_type:
            filters["type"] = clause_type
        if status:
            filters["status"] = status
        
        result = SupabaseService.get_clauses(filters if filters else None)
        
        if result.get("success"):
            return jsonify({
                "success": True,
                "count": result.get("count"),
                "clauses": result.get("clauses")
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": result.get("error")
            }), 500
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Failed to retrieve clauses: {str(e)}"
        }), 500

# 6. Update clause status
@bp.route("/supabase/update-clause/<clause_id>", methods=["PATCH"])
def update_clause_status(clause_id):
    """
    Update a clause in Supabase
    
    Expected JSON:
    {
        "status": "Compliant",
        "confidence": 0.95,
        "findings": 5
    }
    """
    try:
        data = request.json
        
        if not data:
            return jsonify({"error": "No update data provided"}), 400
        
        result = SupabaseService.update_clause(clause_id, data)
        
        if result.get("success"):
            return jsonify({
                "success": True,
                "message": f"Successfully updated clause {clause_id}",
                "updated": result.get("updated")
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": result.get("error")
            }), 500
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Failed to update clause: {str(e)}"
        }), 500

# TEST
@bp.route("/ping")
def ping():
    return "pong"

