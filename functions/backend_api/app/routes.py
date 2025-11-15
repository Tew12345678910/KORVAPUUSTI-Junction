# backend_api/routes.py

from flask import Blueprint, request, jsonify
from .storage import save_uploaded_file
from .services.assessment import assess_requirement
from .services.coverage_tracker import CoverageTracker
from .services.pdf_parser import parse_pdf_sections
import os
from datetime import datetime
import threading
import uuid

bp = Blueprint("routes", __name__)

ALLOWED_EXTENSIONS = {"pdf"}

# In-memory store for audit progress (use Redis in production)
audit_progress = {}
audit_results = {}
coverage_trackers = {}  # Store coverage tracker per audit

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

# 2. Audit API endpoint (async with progress tracking)
@bp.route("/audits", methods=["POST"])
def start_audit():
    """Start an audit job and return audit_id for progress polling."""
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

    # Generate unique audit ID
    audit_id = str(uuid.uuid4())
    
    # Initialize coverage tracker
    tracker = CoverageTracker()
    coverage_trackers[audit_id] = tracker
    
    # Initialize progress tracking
    audit_progress[audit_id] = {
        "status": "IN_PROGRESS",
        "completed": 0,
        "total": len(selected_requirement_ids),
        "coverage_percentage": 0.0,
        "moe_coverage_percentage": 0.0,  # Overall MOE coverage
        "total_regulations": tracker.get_coverage_stats()['total_regulations'],
        "started_at": datetime.utcnow().isoformat() + "Z"
    }
    
    # Progress callback to update coverage
    def update_progress(completed, total, percentage):
        # Get current MOE coverage stats
        coverage_stats = tracker.get_coverage_stats()
        
        audit_progress[audit_id].update({
            "completed": completed,
            "total": total,
            "coverage_percentage": round(percentage, 1),
            "moe_coverage_percentage": coverage_stats['coverage_percentage'],
            "covered_regulations": coverage_stats['covered_regulations'],
            "uncovered_regulations": coverage_stats['uncovered_regulations']
        })
    
    # Run AI assessment in background thread
    def run_assessment():
        try:
            findings = assess_requirement(
                selected_requirement_ids, 
                sections, 
                pages_info,
                progress_callback=update_progress,
                coverage_tracker=tracker
            )
            
            # Get final coverage report
            coverage_report = tracker.get_full_report()
            
            # Store results
            audit_results[audit_id] = {
                "auditId": audit_id,
                "status": "COMPLETED",
                "findings": findings,
                "sectionCount": len(sections),
                "pageCount": len(pages_info),
                "coverage_report": coverage_report,
                "completed_at": datetime.utcnow().isoformat() + "Z"
            }
            
            # Update final progress
            audit_progress[audit_id]["status"] = "COMPLETED"
            audit_progress[audit_id]["moe_coverage_percentage"] = coverage_report['coverage_stats']['coverage_percentage']
            
        except Exception as e:
            audit_progress[audit_id]["status"] = "FAILED"
            audit_progress[audit_id]["error"] = str(e)
            audit_results[audit_id] = {
                "auditId": audit_id,
                "status": "FAILED",
                "error": str(e)
            }
    
    # Start background thread
    thread = threading.Thread(target=run_assessment)
    thread.daemon = True
    thread.start()
    
    # Return audit ID immediately for client to poll
    return jsonify({
        "auditId": audit_id,
        "status": "IN_PROGRESS",
        "total_requirements": len(selected_requirement_ids)
    }), 202


# 3. Get audit progress
@bp.route("/audits/<audit_id>/progress", methods=["GET"])
def get_audit_progress(audit_id):
    """Get real-time progress of an ongoing audit."""
    if audit_id not in audit_progress:
        return jsonify({"error": "Audit not found"}), 404
    
    return jsonify(audit_progress[audit_id])


# 4. Get audit results
@bp.route("/audits/<audit_id>", methods=["GET"])
def get_audit_results(audit_id):
    """Get final results of a completed audit."""
    if audit_id not in audit_results:
        # Check if still in progress
        if audit_id in audit_progress:
            return jsonify({
                "auditId": audit_id,
                "status": audit_progress[audit_id]["status"],
                "message": "Audit still in progress"
            }), 202
        return jsonify({"error": "Audit not found"}), 404
    
    return jsonify(audit_results[audit_id])

@bp.route("/ping")
def ping():
    return "pong"
