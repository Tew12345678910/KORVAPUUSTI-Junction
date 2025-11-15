import json
import os
from typing import List, Dict, Any, Optional, Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
import sys

# Add parent directory to path to import regcheck modules
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', '..'))

from regcheck.gemini_client import detect_contradiction_with_gemini, semantic_search_with_gemini
from .coverage_tracker import CoverageTracker


def _load_regulation(requirement_id: str) -> Dict[str, Any]:
    """Load regulation text from the regulations database."""
    # Try to load from realregs.json
    reg_file = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'sample_data', 'realregs.json')
    
    if os.path.exists(reg_file):
        with open(reg_file, 'r', encoding='utf-8') as f:
            regulations = json.load(f)
            for reg in regulations:
                if reg.get('clause_id') == requirement_id or reg.get('id') == requirement_id:
                    return reg
    
    # Return dummy if not found
    return {
        "clause_id": requirement_id,
        "text": f"Regulation {requirement_id} text not found in database"
    }


def _analyze_requirement_against_section(
    requirement_id: str,
    regulation_text: str,
    section: Dict[str, Any],
    page_spans: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Analyze a single requirement against a MOE section.
    Returns finding with page position data for highlighting.
    """
    # Use AI to detect compliance issues
    has_issue, explanation, confidence = detect_contradiction_with_gemini(
        regulation_text,
        section.get("content", ""),
        live=True
    )
    
    # Determine issue type and severity from AI response
    issue_type = "none"
    severity = "info"
    
    if has_issue:
        explanation_lower = explanation.lower()
        if "contradiction" in explanation_lower:
            issue_type = "contradiction"
            severity = "high"
        elif "gap" in explanation_lower:
            issue_type = "gap"
            severity = "medium"
        else:
            issue_type = "issue"
            severity = "medium"
    
    # Get section location data
    section_page = section.get("page", 1)
    char_start = section.get("char_start", 0)
    char_end = section.get("char_end", 0)
    
    # Get excerpt (first 200 chars of section content)
    excerpt = section.get("content", "")[:200]
    if len(section.get("content", "")) > 200:
        excerpt += "..."
    
    return {
        "requirement_id": requirement_id,
        "issue_type": issue_type,
        "severity": severity,
        "page_number": section_page,
        "section_id": section.get("id", ""),
        "section_title": section.get("title", ""),
        "char_start": char_start,
        "char_end": char_end,
        "excerpt": excerpt,
        "ai_explanation": explanation,
        "confidence": confidence,
        "has_issue": has_issue
    }


def assess_requirement(
    requirement_ids: List[str], 
    sections: List[Dict[str, Any]], 
    pages_info: List[Dict[str, Any]],
    progress_callback: Optional[Callable[[int, int, float], None]] = None,
    coverage_tracker: Optional[CoverageTracker] = None
) -> List[Dict[str, Any]]:
    """
    Assess multiple requirements against MOE sections in parallel.
    
    Args:
        requirement_ids: List of regulation IDs to check (e.g., ["145.A.25(d)", "145.A.15"])
        sections: Parsed MOE sections with {id, title, content, page, char_start, char_end}
        pages_info: Page-by-page character position data with bboxes
        progress_callback: Optional callback(completed, total, percentage) called after each requirement
        coverage_tracker: Optional CoverageTracker to track regulation coverage
    
    Returns:
        List of findings, ordered by page number, with highlighting information
    """
    all_findings = []
    total_requirements = len(requirement_ids)
    completed_requirements = 0
    
    # Process each requirement
    for req_id in requirement_ids:
        # Load regulation text
        regulation = _load_regulation(req_id)
        regulation_text = regulation.get("text", "") or regulation.get("summary", "") or ""
        
        if not regulation_text:
            # If regulation not found, add a placeholder finding
            all_findings.append({
                "requirement_id": req_id,
                "issue_type": "error",
                "severity": "high",
                "page_number": 0,
                "section_id": "",
                "section_title": "",
                "char_start": 0,
                "char_end": 0,
                "excerpt": "",
                "ai_explanation": f"Regulation {req_id} not found in database",
                "confidence": 1.0,
                "has_issue": True
            })
            
            # Update progress
            completed_requirements += 1
            if progress_callback:
                coverage_percentage = (completed_requirements / total_requirements) * 100
                progress_callback(completed_requirements, total_requirements, coverage_percentage)
            continue
        
        # Step 1: Use semantic search to find top 5 relevant sections
        # Prepare sections for semantic search
        candidate_sections = []
        for section in sections:
            candidate_sections.append({
                "doc_id": f"{section.get('id', '')} {section.get('title', '')}",
                "page": section.get("page", 0),
                "snippet": section.get("content", "")[:800]
            })
        
        # Find most relevant sections using Gemini semantic search
        top_sections = semantic_search_with_gemini(
            regulation_text,
            candidate_sections,
            top_k=5,
            live=True
        )
        
        # Step 2: Analyze each top section in parallel
        findings_for_requirement = []
        
        # Create tasks for parallel execution
        with ThreadPoolExecutor(max_workers=3) as executor:
            future_to_section = {}
            
            for match in top_sections:
                # Find the original section data
                section_doc_id = match["doc_id"]
                matching_section = None
                for section in sections:
                    if f"{section.get('id', '')} {section.get('title', '')}" == section_doc_id:
                        matching_section = section
                        break
                
                if matching_section:
                    # Submit analysis task
                    future = executor.submit(
                        _analyze_requirement_against_section,
                        req_id,
                        regulation_text,
                        matching_section,
                        pages_info
                    )
                    future_to_section[future] = (matching_section, match["semantic_score"])
            
            # Collect results as they complete
            for future in as_completed(future_to_section):
                try:
                    finding = future.result()
                    section, semantic_score = future_to_section[future]
                    finding["semantic_score"] = semantic_score
                    findings_for_requirement.append(finding)
                except Exception as e:
                    print(f"Error analyzing section: {str(e)}")
        
        # Step 3: Determine overall compliance for this requirement
        # If ANY section is compliant (no issue), the requirement is met
        compliant_sections = [f for f in findings_for_requirement if not f.get("has_issue", True)]
        
        if compliant_sections:
            # Use the best compliant section
            best_compliant = max(compliant_sections, key=lambda x: x.get("confidence", 0))
            best_compliant["is_compliant"] = True
            all_findings.append(best_compliant)
            
            # Track coverage
            if coverage_tracker:
                coverage_tracker.mark_regulation_covered(req_id, best_compliant)
        else:
            # No compliant sections found - use the highest confidence issue
            if findings_for_requirement:
                worst_issue = max(findings_for_requirement, key=lambda x: x.get("confidence", 0))
                worst_issue["is_compliant"] = False
                all_findings.append(worst_issue)
                
                # Track coverage
                if coverage_tracker:
                    coverage_tracker.mark_regulation_covered(req_id, worst_issue)
            else:
                # No sections analyzed at all
                gap_finding = {
                    "requirement_id": req_id,
                    "issue_type": "gap",
                    "severity": "high",
                    "page_number": 0,
                    "section_id": "",
                    "section_title": "",
                    "char_start": 0,
                    "char_end": 0,
                    "excerpt": "",
                    "ai_explanation": "No relevant MOE sections found for this requirement",
                    "confidence": 0.8,
                    "has_issue": True,
                    "is_compliant": False
                }
                all_findings.append(gap_finding)
                
                # Track coverage
                if coverage_tracker:
                    coverage_tracker.mark_regulation_covered(req_id, gap_finding)
        
        # Update progress after completing this requirement
        completed_requirements += 1
        if progress_callback:
            coverage_percentage = (completed_requirements / total_requirements) * 100
            progress_callback(completed_requirements, total_requirements, coverage_percentage)
    
    # Sort findings by page number for ordered output
    all_findings.sort(key=lambda x: (x.get("page_number", 0), x.get("requirement_id", "")))
    
    return all_findings
