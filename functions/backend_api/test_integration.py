"""
Test script to demonstrate the integrated PDF parsing + AI analysis flow.

This script simulates the API workflow:
1. Upload MOE PDF
2. Extract sections with position data (parallel with page parsing)
3. Run AI compliance analysis in parallel
4. Return findings ordered by page number with highlighting information
"""

import sys
import os

# Add parent directory to path
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
sys.path.insert(0, parent_dir)
sys.path.insert(0, current_dir)

# Load environment variables
from dotenv import load_dotenv
load_dotenv(os.path.join(parent_dir, '.env'))

from app.services.pdf_parser import parse_pdf_sections
from app.services.assessment import assess_requirement
import json


def test_full_workflow():
    """Test the complete workflow from PDF upload to compliance results."""
    
    # 1. Simulate PDF upload
    pdf_path = os.path.join(current_dir, "uploads", "moe_001.pdf")
    
    if not os.path.exists(pdf_path):
        print(f"❌ PDF not found: {pdf_path}")
        print(f"Please place a MOE PDF at backend_api/uploads/moe_001.pdf")
        return
    
    print("=" * 80)
    print("STEP 1: Parsing PDF (extracting text + position data)")
    print("=" * 80)
    
    # 2. Parse PDF - extracts sections AND position data
    try:
        sections, pages_info = parse_pdf_sections(pdf_path)
        print(f"✅ Parsed {len(sections)} sections from {len(pages_info)} pages")
        print(f"\nFirst 3 sections:")
        for i, section in enumerate(sections[:3], 1):
            print(f"  {i}. [{section['id']}] {section['title']} (page {section['page']})")
    except Exception as e:
        print(f"❌ PDF parsing failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n" + "=" * 80)
    print("STEP 2: Running AI Compliance Analysis (parallel processing)")
    print("=" * 80)
    
    # 3. Select requirements to check
    test_requirements = [
        "145.A.25(d)",  # Storage facility conditions
        "145.A.25(b)",  # Office area for studying instructions
        "145.A.15",     # Application process
    ]
    
    print(f"Analyzing {len(test_requirements)} requirements:")
    for req_id in test_requirements:
        print(f"  - {req_id}")
    
    # 4. Run assessment (parallelized internally)
    try:
        findings = assess_requirement(test_requirements, sections, pages_info)
        
        print(f"\n✅ Analysis complete! Found {len(findings)} results")
        
        print("\n" + "=" * 80)
        print("STEP 3: Results (ordered by page number)")
        print("=" * 80)
        
        for i, finding in enumerate(findings, 1):
            print(f"\n{i}. Requirement: {finding['requirement_id']}")
            print(f"   Section: [{finding.get('section_id', 'N/A')}] {finding.get('section_title', 'N/A')}")
            print(f"   Page: {finding['page_number']}")
            print(f"   Issue Type: {finding['issue_type'].upper()}")
            print(f"   Severity: {finding['severity']}")
            print(f"   Compliant: {'✅ YES' if finding.get('is_compliant', False) else '❌ NO'}")
            print(f"   Confidence: {finding['confidence']:.2%}")
            print(f"   Explanation: {finding['ai_explanation'][:150]}...")
            if finding.get('bboxes'):
                print(f"   Highlighting: {len(finding['bboxes'])} bounding boxes on page {finding['page_number']}")
        
        # 5. Save results
        output_file = os.path.join(current_dir, "test_audit_results.json")
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump({
                "audit_id": "test_001",
                "status": "COMPLETED",
                "findings": findings,
                "section_count": len(sections),
                "page_count": len(pages_info)
            }, f, indent=2, ensure_ascii=False)
        
        print(f"\n✅ Results saved to: {output_file}")
        
        # Summary
        compliant_count = sum(1 for f in findings if f.get('is_compliant', False))
        print("\n" + "=" * 80)
        print("SUMMARY")
        print("=" * 80)
        print(f"Total Requirements Checked: {len(test_requirements)}")
        print(f"Compliant: {compliant_count}")
        print(f"Non-Compliant: {len(findings) - compliant_count}")
        print(f"Compliance Rate: {compliant_count / len(findings) * 100:.1f}%")
        
    except Exception as e:
        print(f"❌ Assessment failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return


if __name__ == "__main__":
    test_full_workflow()
