"""
Test script using existing parsed JSON MOE (without PDF parsing).

This tests the AI analysis workflow without requiring a PDF file.
"""

import sys
import os
import json

# Add parent directory to path
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
sys.path.insert(0, parent_dir)
sys.path.insert(0, current_dir)

# Load environment variables
from dotenv import load_dotenv
load_dotenv(os.path.join(parent_dir, '.env'))

from app.services.assessment import assess_requirement


def load_moe_sections_from_json():
    """Load MOE sections from the existing parsed JSON file."""
    json_path = os.path.join(parent_dir, 'sample_data', 'books', 'moe_real_parsed.json')
    
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Extract pages array from the JSON structure
    pages = data.get('pages', [])
    
    # Convert to sections format expected by assessment
    sections = []
    for i, page_content in enumerate(pages, 1):
        # Each page is a section
        lines = page_content.strip().split('\n', 1)
        if len(lines) >= 1:
            header = lines[0]
            content = page_content  # Use full content
            
            # Try to parse section ID and title from header
            parts = header.split(None, 1)
            if parts:
                sec_id = parts[0]
                title = parts[1] if len(parts) > 1 else ""
            else:
                sec_id = f"Section_{i}"
                title = "Untitled"
            
            sections.append({
                "id": sec_id,
                "title": title,
                "content": content,
                "page": i,
                "char_start": 0,  # Not accurate but sufficient for testing
                "char_end": len(content)
            })
    
    return sections


def create_mock_pages_info(sections):
    """Create mock pages_info for testing (without actual PDF bboxes)."""
    pages_info = []
    
    for i, section in enumerate(sections, 1):
        content = section.get("content", "")
        words = content.split()
        
        # Create mock spans for each word
        spans = []
        char_offset = 0
        for word in words[:50]:  # Limit to first 50 words per page
            spans.append({
                "text": word,
                "start": char_offset,
                "end": char_offset + len(word),
                "bbox": [100 + (char_offset % 400), 750 - ((char_offset // 400) * 20), 
                        100 + (char_offset % 400) + len(word) * 8, 770 - ((char_offset // 400) * 20)]
            })
            char_offset += len(word) + 1
        
        pages_info.append({
            "page_number": i,
            "text": content,
            "spans": spans
        })
    
    return pages_info


def test_json_workflow():
    """Test the AI analysis using existing JSON MOE data."""
    
    print("=" * 80)
    print("JSON-BASED INTEGRATION TEST")
    print("=" * 80)
    
    # 1. Load MOE from JSON
    print("\nSTEP 1: Loading MOE from JSON")
    print("-" * 80)
    
    try:
        sections = load_moe_sections_from_json()
        pages_info = create_mock_pages_info(sections)
        print(f"✅ Loaded {len(sections)} sections")
        print(f"\nFirst 3 sections:")
        for i, section in enumerate(sections[:3], 1):
            print(f"  {i}. [{section['id']}] {section['title']} (page {section['page']})")
    except Exception as e:
        print(f"❌ Failed to load MOE: {str(e)}")
        import traceback
        traceback.print_exc()
        return
    
    # 2. Select requirements
    print("\n" + "=" * 80)
    print("STEP 2: Running AI Compliance Analysis")
    print("=" * 80)
    
    test_requirements = [
        "145.A.25(d)",  # Storage facility conditions
        "145.A.25(b)",  # Office area for studying instructions  
        "145.A.15",     # Application process
    ]
    
    print(f"\nAnalyzing {len(test_requirements)} requirements:")
    for req_id in test_requirements:
        print(f"  - {req_id}")
    
    # 3. Run assessment
    try:
        print("\n⏳ Running AI analysis (this may take 30-60 seconds)...\n")
        findings = assess_requirement(test_requirements, sections, pages_info)
        
        print(f"✅ Analysis complete! Found {len(findings)} results")
        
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
            
            # Show AI explanation (truncated)
            explanation = finding.get('ai_explanation', '')
            if len(explanation) > 200:
                explanation = explanation[:200] + "..."
            print(f"   AI Analysis: {explanation}")
        
        # 4. Save results
        output_file = os.path.join(current_dir, "test_audit_results.json")
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump({
                "audit_id": "test_json_001",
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
        
        print("\n" + "=" * 80)
        print("✅ INTEGRATION TEST COMPLETE")
        print("=" * 80)
        
    except Exception as e:
        print(f"❌ Assessment failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return


if __name__ == "__main__":
    test_json_workflow()
