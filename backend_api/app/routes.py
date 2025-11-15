# backend_api/routes.py

from flask import Blueprint, request, jsonify, current_app, Response, stream_with_context
from .storage import save_uploaded_file
from .services.assessment import assess_requirement
from .services.coverage_tracker import CoverageTracker
from .services.pdf_parser import parse_pdf_sections
import os
from datetime import datetime
import threading
import uuid
import requests
import tempfile
import json
import time

bp = Blueprint("routes", __name__)

ALLOWED_EXTENSIONS = {"pdf"}

# In-memory store for audit progress (use Redis in production)
audit_progress = {}
audit_results = {}
coverage_trackers = {}  # Store coverage tracker per audit

def allowed_file(filename):
    """Check if the uploaded file has an allowed extension (PDF)."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# NEW: Streaming endpoint for URL -> Analysis -> Findings with real-time updates
@bp.route("/moe/analyze-url-stream", methods=["POST"])
def analyze_moe_from_url_stream():
    """Download PDF from URL, analyze it, and stream findings in real-time"""
    data = request.json
    pdf_url = data.get("url")
    org_name = data.get("orgName")
    selected_requirement_ids = data.get("selectedRequirementIds", [])
    
    if not pdf_url or not org_name:
        return jsonify({"error": "Missing url or orgName"}), 400
    
    if not selected_requirement_ids:
        return jsonify({"error": "Missing selectedRequirementIds array"}), 400

    def generate():
        """Generator function for streaming SSE events"""
        try:
            # Event 1: Starting download
            yield f"data: {json.dumps({'event': 'download_start', 'message': 'Downloading PDF from URL...'})}\n\n"
            
            # Step 1: Download PDF from URL
            response = requests.get(pdf_url, timeout=30)
            response.raise_for_status()
            
            # Check if it's a PDF
            content_type = response.headers.get('content-type', '')
            if 'pdf' not in content_type.lower() and not pdf_url.lower().endswith('.pdf'):
                yield f"data: {json.dumps({'event': 'error', 'message': 'URL does not point to a PDF file'})}\n\n"
                return

            # Save PDF temporarily
            upload_folder = current_app.config['UPLOAD_FOLDER']
            os.makedirs(upload_folder, exist_ok=True)
            temp_filename = f"temp_{uuid.uuid4().hex}.pdf"
            temp_path = os.path.join(upload_folder, temp_filename)
            
            with open(temp_path, 'wb') as f:
                f.write(response.content)

            # Event 2: Download complete
            file_size_mb = len(response.content) / (1024 * 1024)
            yield f"data: {json.dumps({'event': 'download_complete', 'message': f'Downloaded {file_size_mb:.2f} MB', 'file_size': file_size_mb})}\n\n"
            
            # Event 3: Starting PDF parsing
            yield f"data: {json.dumps({'event': 'parse_start', 'message': 'Parsing PDF document...'})}\n\n"

            # Step 2: Parse PDF
            sections, pages_info = parse_pdf_sections(temp_path)
            if not pages_info:
                os.remove(temp_path)
                yield f"data: {json.dumps({'event': 'error', 'message': 'Failed to parse PDF: No text found'})}\n\n"
                return
            
            # If no sections found, treat each page as a section
            if not sections:
                sections = []
                for i, page_info in enumerate(pages_info):
                    sections.append({
                        "id": str(i + 1),
                        "title": f"Page {i + 1}",
                        "content": page_info["text"],
                        "page": page_info["page_number"]
                    })

            # Event 4: Parsing complete
            yield f"data: {json.dumps({'event': 'parse_complete', 'message': f'Parsed {len(pages_info)} pages, {len(sections)} sections', 'page_count': len(pages_info), 'section_count': len(sections)})}\n\n"
            
            # Event 5: Starting compliance analysis
            yield f"data: {json.dumps({'event': 'analysis_start', 'message': f'Analyzing {len(selected_requirement_ids)} regulations...', 'total_requirements': len(selected_requirement_ids)})}\n\n"

            # Step 3: Run compliance analysis with streaming progress
            tracker = CoverageTracker()
            all_findings = []
            
            # Progress callback to stream updates
            completed_count = 0
            def stream_progress(completed, total, percentage):
                nonlocal completed_count
                completed_count = completed
                coverage_stats = tracker.get_coverage_stats()
                
                progress_event = {
                    'event': 'analysis_progress',
                    'completed': completed,
                    'total': total,
                    'percentage': round(percentage, 1),
                    'current_regulation': selected_requirement_ids[completed - 1] if completed > 0 else None,
                    'coverage_percentage': coverage_stats['coverage_percentage'],
                    'compliant_count': coverage_stats['compliant_count'],
                    'non_compliant_count': coverage_stats['non_compliant_count']
                }
                return progress_event
            
            # Assess each requirement and stream results
            for idx, req_id in enumerate(selected_requirement_ids):
                # Stream progress before processing
                progress = stream_progress(idx, len(selected_requirement_ids), (idx / len(selected_requirement_ids)) * 100)
                yield f"data: {json.dumps(progress)}\n\n"
                
                # Assess single requirement
                finding = assess_requirement(
                    [req_id], 
                    sections, 
                    pages_info,
                    coverage_tracker=tracker
                )
                
                if finding and len(finding) > 0:
                    all_findings.extend(finding)
                    
                    # Stream individual finding result
                    finding_event = {
                        'event': 'finding_complete',
                        'finding': finding[0],
                        'regulation_id': req_id,
                        'completed': idx + 1,
                        'total': len(selected_requirement_ids)
                    }
                    yield f"data: {json.dumps(finding_event)}\n\n"
                
                # Small delay to ensure events are properly sent
                time.sleep(0.1)
            
            # Final progress update
            final_progress = stream_progress(len(selected_requirement_ids), len(selected_requirement_ids), 100)
            yield f"data: {json.dumps(final_progress)}\n\n"
            
            # Get final coverage report
            coverage_report = tracker.get_full_report()
            
            # Clean up temp file
            try:
                os.remove(temp_path)
            except:
                pass
            
            # Event 6: Analysis complete with final results
            final_result = {
                'event': 'analysis_complete',
                'orgName': org_name,
                'analyzedAt': datetime.utcnow().isoformat() + "Z",
                'findings': all_findings,
                'totalRequirements': len(selected_requirement_ids),
                'pageCount': len(pages_info),
                'sectionCount': len(sections),
                'coverage_stats': coverage_report['coverage_stats'],
                'non_compliant_regulations': coverage_report['non_compliant_regulations'][:10],
                'uncovered_regulations': coverage_report['uncovered_regulations'][:10]
            }
            yield f"data: {json.dumps(final_result)}\n\n"
            
            # Send done event
            yield f"data: {json.dumps({'event': 'done'})}\n\n"
                
        except requests.RequestException as e:
            yield f"data: {json.dumps({'event': 'error', 'message': f'Failed to download PDF: {str(e)}'})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'event': 'error', 'message': f'Analysis failed: {str(e)}'})}\n\n"
    
    return Response(
        stream_with_context(generate()),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
            'Connection': 'keep-alive'
        }
    )

# NEW: Single endpoint for URL -> Analysis -> Findings
@bp.route("/moe/analyze-url", methods=["POST"])
def analyze_moe_from_url():
    """Download PDF from URL, analyze it, and return findings in one call"""
    data = request.json
    pdf_url = data.get("url")
    org_name = data.get("orgName")
    selected_requirement_ids = data.get("selectedRequirementIds", [])
    
    if not pdf_url or not org_name:
        return jsonify({"error": "Missing url or orgName"}), 400
    
    if not selected_requirement_ids:
        return jsonify({"error": "Missing selectedRequirementIds array"}), 400

    try:
        # Step 1: Download PDF from URL
        response = requests.get(pdf_url, timeout=30)
        response.raise_for_status()
        
        # Check if it's a PDF
        content_type = response.headers.get('content-type', '')
        if 'pdf' not in content_type.lower() and not pdf_url.lower().endswith('.pdf'):
            return jsonify({"error": "URL does not point to a PDF file"}), 400

        # Save PDF temporarily
        upload_folder = current_app.config['UPLOAD_FOLDER']
        os.makedirs(upload_folder, exist_ok=True)
        temp_filename = f"temp_{uuid.uuid4().hex}.pdf"
        temp_path = os.path.join(upload_folder, temp_filename)
        
        with open(temp_path, 'wb') as f:
            f.write(response.content)

        # Step 2: Parse PDF
        sections, pages_info = parse_pdf_sections(temp_path)
        if not pages_info:
            os.remove(temp_path)  # Clean up
            return jsonify({"error": "Failed to parse PDF: No text found"}), 400
        
        # If no sections found, treat each page as a section
        if not sections:
            sections = []
            for i, page_info in enumerate(pages_info):
                sections.append({
                    "id": str(i + 1),
                    "title": f"Page {i + 1}",
                    "content": page_info["text"],
                    "page": page_info["page_number"]
                })

        # Step 3: Run compliance analysis
        tracker = CoverageTracker()
        
        findings = assess_requirement(
            selected_requirement_ids, 
            sections, 
            pages_info,
            coverage_tracker=tracker
        )
        
        # Get coverage report
        coverage_report = tracker.get_full_report()
        
        # Clean up temp file
        try:
            os.remove(temp_path)
        except:
            pass  # Ignore cleanup errors
            
        # Step 4: Return findings
        return jsonify({
            "orgName": org_name,
            "analyzedAt": datetime.utcnow().isoformat() + "Z",
            "findings": findings,
            "totalRequirements": len(selected_requirement_ids),
            "pageCount": len(pages_info),
            "sectionCount": len(sections),
            "coverage_stats": coverage_report['coverage_stats'],
            "non_compliant_regulations": coverage_report['non_compliant_regulations'][:10],  # First 10
            "uncovered_regulations": coverage_report['uncovered_regulations'][:10]  # First 10
        })
            
    except requests.RequestException as e:
        return jsonify({"error": f"Failed to download PDF: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500

# 1a. Upload MOE from URL endpoint
@bp.route("/moe/upload-url", methods=["POST"])
def upload_moe_from_url():
    """Download PDF from URL and process it"""
    data = request.json
    pdf_url = data.get("url")
    org_name = data.get("orgName")
    version_label = data.get("versionLabel", "v1.0")

    if not pdf_url or not org_name:
        return jsonify({"error": "Missing url or orgName"}), 400

    try:
        # Download PDF from URL
        response = requests.get(pdf_url, timeout=30)
        response.raise_for_status()
        
        # Check if it's a PDF
        content_type = response.headers.get('content-type', '')
        if 'pdf' not in content_type.lower() and not pdf_url.lower().endswith('.pdf'):
            return jsonify({"error": "URL does not point to a PDF file"}), 400

        # Save directly to uploads directory
        upload_folder = current_app.config['UPLOAD_FOLDER']
        os.makedirs(upload_folder, exist_ok=True)
        final_path = os.path.join(upload_folder, "moe_001.pdf")
        
        # Write PDF content directly
        with open(final_path, 'wb') as f:
            f.write(response.content)

        # Parse PDF to extract sections and page-level text/position info
        sections, pages_info = parse_pdf_sections(final_path)
        if not pages_info:
            return jsonify({"error": "Failed to parse PDF: No text found"}), 400
        
        # If no sections found, treat each page as a section
        if not sections:
            sections = []
            for i, page_info in enumerate(pages_info):
                sections.append({
                    "id": str(i + 1),
                    "title": f"Page {i + 1}",
                    "content": page_info["text"],
                    "page": page_info["page_number"]
                })
            
    except requests.RequestException as e:
        return jsonify({"error": f"Failed to download PDF: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Failed to process PDF: {str(e)}"}), 500

    return jsonify({
        "moeId": "moe_001",
        "orgName": org_name,
        "versionLabel": version_label,
        "uploadedAt": datetime.utcnow().isoformat() + "Z",
        "sectionCount": len(sections),
        "sections": sections[:5],  # Return first 5 sections as preview
        "totalSections": len(sections),
        "pages_info": pages_info[:2]  # Return first 2 pages as preview
    })

# 1b. Upload MOE file endpoint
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
