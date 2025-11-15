import json
import sys

# Get file path from command line argument or use default
results_file = sys.argv[1] if len(sys.argv) > 1 else 'results_comprehensive_validation.json'

# Load results
with open(results_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

print('='*80)
print('COMPLIANCE ANALYSIS RESULTS - COMPREHENSIVE VALIDATION')
print('='*80)
print(f'\nTotal Regulations Analyzed: {len(data)}\n')

# Count by type
allowed = [r for r in data if r['label'] == 'allowed']
not_allowed = [r for r in data if r['label'] == 'not_allowed']

# Count by issue type
contradictions = []
gaps = []
compliant = []

for r in data:
    if 'issue' in r and r['issue']:
        issue_text = r['issue']
        if 'CONTRADICTION' in issue_text:
            contradictions.append(r)
        elif 'GAP' in issue_text:
            gaps.append(r)
    else:
        compliant.append(r)

print(f'✓ Compliant (No Issues): {len(compliant)}')
print(f'✗ Contradictions Detected: {len(contradictions)}')
print(f'⚠ Gaps Detected: {len(gaps)}\n')

print('DETAILED FINDINGS:\n')
for i, r in enumerate(data, 1):
    issue_text = r.get('issue') or ''
    issue_lines = issue_text.split('\n') if issue_text else []
    issue_type = issue_lines[0].replace('ISSUE TYPE: ', '') if issue_lines else 'None'
    reg_req = issue_lines[1].replace('REGULATION REQUIREMENT: ', '')[:80] if len(issue_lines) > 1 else 'N/A'
    moe_req = issue_lines[2].replace('MOE REQUIREMENT: ', '')[:80] if len(issue_lines) > 2 else 'N/A'
    
    status_icon = '✓' if r['label'] == 'allowed' else '✗'
    print(f'{status_icon} {i}. {r["reg_id"]}: {r["label"].upper()}')
    if issue_text:
        print(f'   Issue Type: {issue_type}')
        print(f'   Regulation: {reg_req}...')
        print(f'   MOE Status: {moe_req}...')
    print(f'   Confidence: {r["confidence"]*100:.0f}%')
    print(f'   MOE Section: Page {r.get("ai_analysis_log", [{}])[0].get("moe_page", "N/A")} in {r.get("source_book", "N/A")}')
    print()

print('='*80)
print('SUMMARY BY TYPE:')
print(f'  ✓ COMPLIANT: {len(compliant)} regulations align with MOE')
print(f'  ✗ CONTRADICTIONS: {len(contradictions)} regulations conflict with MOE')  
print(f'  ⚠ GAPS: {len(gaps)} regulations not addressed in MOE')
print(f'\nOverall Compliance Rate: {len(compliant)}/{len(data)} ({len(compliant)/len(data)*100:.1f}%)')
print('='*80)
