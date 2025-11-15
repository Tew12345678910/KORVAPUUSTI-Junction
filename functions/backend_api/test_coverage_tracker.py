"""
Test MOE Coverage Tracker

This demonstrates how the coverage tracker works:
1. Loads all regulations from the guide
2. Checks which ones are covered by the MOE
3. Calculates coverage percentage
4. Shows missing regulations
"""
import json
import os
import sys

# Add parent to path
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from backend_api.app.services.assessment import assess_requirement
from backend_api.app.services.coverage_tracker import CoverageTracker

# Import from test_integration_json.py
from test_integration_json import load_moe_sections_from_json, create_mock_pages_info

# Load MOE sections
sections = load_moe_sections_from_json()
pages_info = create_mock_pages_info(sections)

print("=" * 80)
print("MOE COVERAGE TRACKER TEST")
print("=" * 80)

# Initialize coverage tracker
tracker = CoverageTracker()

initial_stats = tracker.get_coverage_stats()
print(f"\n📊 REGULATION GUIDE STATS:")
print(f"   Total Regulations: {initial_stats['total_regulations']}")
print(f"   Covered: {initial_stats['covered_regulations']}")
print(f"   Coverage: {initial_stats['coverage_percentage']:.1f}%")

# Requirements to test (subset for demo)
requirement_ids = [
    "145.A.25(d)",
    "145.A.25(b)", 
    "145.A.15",
]

print(f"\n🔍 TESTING WITH {len(requirement_ids)} REQUIREMENTS:")
for req_id in requirement_ids:
    print(f"   - {req_id}")

# Progress tracking callback
def progress_callback(completed, total, percentage):
    # Get updated coverage stats
    stats = tracker.get_coverage_stats()
    
    bar_length = 40
    filled_length = int(bar_length * completed // total)
    bar = '█' * filled_length + '-' * (bar_length - filled_length)
    
    print(f"\r  Analysis: [{bar}] {percentage:.1f}% ({completed}/{total}) | "
          f"MOE Coverage: {stats['coverage_percentage']:.1f}% ({stats['covered_regulations']}/{stats['total_regulations']})", 
          end='', flush=True)

print("\n⏳ Running analysis with coverage tracking...\n")

# Run assessment with coverage tracker
findings = assess_requirement(
    requirement_ids, 
    sections, 
    pages_info,
    progress_callback=progress_callback,
    coverage_tracker=tracker
)

print("\n")

# Get final coverage stats
final_stats = tracker.get_coverage_stats()

print("\n" + "=" * 80)
print("COVERAGE STATISTICS")
print("=" * 80)

print(f"\n📊 MOE COVERAGE:")
print(f"   Total Regulations in Guide: {final_stats['total_regulations']}")
print(f"   Covered by MOE: {final_stats['covered_regulations']}")
print(f"   NOT Covered: {final_stats['uncovered_regulations']}")
print(f"   Coverage Percentage: {final_stats['coverage_percentage']:.1f}%")

print(f"\n✅ COMPLIANCE (of covered regulations):")
print(f"   Compliant: {final_stats['compliant_count']}")
print(f"   Non-Compliant: {final_stats['non_compliant_count']}")
print(f"   Compliance Percentage: {final_stats['compliance_percentage']:.1f}%")

# Show uncovered regulations (sample)
uncovered = tracker.get_uncovered_regulations()
if uncovered:
    print(f"\n❌ MISSING REGULATIONS (showing first 10 of {len(uncovered)}):")
    for i, reg in enumerate(uncovered[:10], 1):
        reg_id = reg['regulation_id']
        text_preview = reg['text'][:80] + "..." if len(reg['text']) > 80 else reg['text']
        print(f"   {i}. {reg_id}: {text_preview}")

# Show non-compliant regulations
non_compliant = tracker.get_non_compliant_regulations()
if non_compliant:
    print(f"\n⚠️  NON-COMPLIANT REGULATIONS ({len(non_compliant)}):")
    for i, reg in enumerate(non_compliant, 1):
        print(f"\n   {i}. {reg['regulation_id']} - {reg['severity'].upper()}")
        print(f"      Issue: {reg['issue_type']}")
        explanation = reg['ai_explanation'][:100] + "..." if len(reg['ai_explanation']) > 100 else reg['ai_explanation']
        print(f"      {explanation}")

# Generate full report
print("\n" + "=" * 80)
print("GENERATING FULL REPORT")
print("=" * 80)

report_path = os.path.join(os.path.dirname(__file__), 'coverage_report.json')
tracker.export_report(report_path)

print(f"\n📄 Report includes:")
print(f"   - Coverage statistics")
print(f"   - List of {len(uncovered)} uncovered regulations")
print(f"   - List of {len(non_compliant)} non-compliant regulations")
print(f"   - Detailed findings for each checked regulation")

print("\n" + "=" * 80)
print("✅ COVERAGE TRACKING TEST COMPLETE")
print("=" * 80)

# Summary
print(f"\n📈 SUMMARY:")
print(f"   MOE Coverage: {final_stats['coverage_percentage']:.1f}% ({final_stats['covered_regulations']}/{final_stats['total_regulations']})")
print(f"   Compliance Rate: {final_stats['compliance_percentage']:.1f}% (of covered)")
print(f"   Missing Regulations: {len(uncovered)}")
print(f"   Non-Compliant: {len(non_compliant)}")
