"""
Test script to demonstrate MOE coverage progress tracking
"""
import json
import os
import sys

# Add parent to path
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from backend_api.app.services.assessment import assess_requirement

# Load parsed MOE from JSON
moe_json_path = os.path.join(os.path.dirname(__file__), '..', 'sample_data', 'moe_real_parsed.json')

with open(moe_json_path, 'r', encoding='utf-8') as f:
    moe_data = json.load(f)

sections = moe_data['sections']
pages_info = moe_data.get('pages_info', [])

print("=" * 80)
print("MOE COVERAGE PROGRESS TRACKING TEST")
print("=" * 80)

# Requirements to test
requirement_ids = [
    "145.A.25(d)",
    "145.A.25(b)", 
    "145.A.15",
]

print(f"\nTesting with {len(requirement_ids)} requirements")
print(f"Sections loaded: {len(sections)}")
print()

# Progress tracking callback
def progress_callback(completed, total, percentage):
    bar_length = 40
    filled_length = int(bar_length * completed // total)
    bar = '█' * filled_length + '-' * (bar_length - filled_length)
    
    print(f"\rMOE Coverage: [{bar}] {percentage:.1f}% ({completed}/{total} requirements)", end='', flush=True)

print("Starting analysis with real-time progress tracking...\n")

# Run assessment with progress callback
findings = assess_requirement(
    requirement_ids, 
    sections, 
    pages_info,
    progress_callback=progress_callback
)

print("\n\n" + "=" * 80)
print("RESULTS")
print("=" * 80)

compliant = sum(1 for f in findings if f.get('is_compliant', False))
non_compliant = len(findings) - compliant

print(f"\n✅ Compliant: {compliant}/{len(findings)}")
print(f"❌ Non-Compliant: {non_compliant}/{len(findings)}")
print(f"📊 Compliance Rate: {(compliant/len(findings)*100):.1f}%")

print("\nDetailed Findings:")
for i, finding in enumerate(findings, 1):
    status = "✅" if finding.get('is_compliant', False) else "❌"
    req_id = finding['requirement_id']
    confidence = finding.get('confidence', 0) * 100
    page = finding.get('page_number', 0)
    
    print(f"\n{i}. {status} {req_id} (Confidence: {confidence:.0f}%, Page: {page})")
    explanation = finding.get('ai_explanation', 'No explanation')
    # Truncate for display
    if len(explanation) > 150:
        explanation = explanation[:150] + "..."
    print(f"   {explanation}")

print("\n" + "=" * 80)
print("✅ PROGRESS TRACKING TEST COMPLETE")
print("=" * 80)
