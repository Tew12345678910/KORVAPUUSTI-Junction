#!/usr/bin/env python3
"""
Final Comprehensive Extractor with Cross-Page Support
Handles all discovered patterns including 2.(i) and cross-page splits
"""

import pdfplumber
import re
import json
from pathlib import Path
from collections import defaultdict

def extract_comprehensive_with_cross_page():
    """Final extraction with all patterns and cross-page support"""
    
    pdf_path = Path("../95CADA_2025-09-02_06.16.08_EAR-for-Continuing-Airworthiness-Regulation-EU-No-1321-2014.pdf")
    
    if not pdf_path.exists():
        print(f"❌ PDF not found at: {pdf_path}")
        return {}
    
    print("🚀 FINAL COMPREHENSIVE EXTRACTION")
    print("=" * 70)
    print("Capturing ALL discovered patterns:")
    print("• Main regulations: 145.A.XX")
    print("• Subclauses: (a), (b), (h), etc.")
    print("• Sub-subclauses: (1), (2), 1., 2., (i), (ii)")
    print("• Sub-sub-subclauses: 2.(i), 1.(i) cross-page")
    print("• AMC/GM sections at all levels")
    print("• Cross-page continuations")
    print()
    
    found_regulations = {}
    page_continuation = None  # Track cross-page patterns
    
    # Enhanced context tracking
    current_context = {
        'main_reg': None,
        'main_reg_number': None,
        'subclause': None,        
        'sub_subclause': None,    
        'page': 0,
        'previous_page_end': None,
        # AMC/GM context tracking
        'current_amc_gm': None,
        'current_amc_gm_number': None,
        'amc_gm_guidance_type': None,
        'amc_gm_subclause': None
    }
    
    with pdfplumber.open(pdf_path) as pdf:
        start_page = 344  # Page 345
        end_page = min(456, len(pdf.pages))
        
        print(f"📄 Scanning pages {start_page+1}-{end_page} with cross-page support...")
        
        for page_num in range(start_page, end_page):
            try:
                page = pdf.pages[page_num]
                text = page.extract_text()
                
                if not text:
                    continue
                
                current_context['page'] = page_num + 1
                lines = text.split('\n')
                
                # Handle cross-page continuation
                if page_continuation:
                    combined_line = page_continuation + " " + (lines[0].strip() if lines else "")
                    extracted = extract_comprehensive_pattern(
                        combined_line.strip(), current_context, [combined_line], 0
                    )
                    if extracted:
                        reg_id = extracted['id']
                        if reg_id not in found_regulations:
                            found_regulations[reg_id] = extracted
                            print(f"🔗 CROSS-PAGE: {reg_id} (pages {page_num}-{page_num+1})")
                    page_continuation = None
                
                for line_num, line in enumerate(lines):
                    line_stripped = line.strip()
                    
                    if not line_stripped:
                        continue
                    
                    # Extract all patterns
                    extracted = extract_comprehensive_pattern(
                        line_stripped, current_context, lines, line_num
                    )
                    
                    if extracted:
                        reg_id = extracted['id']
                        
                        if reg_id not in found_regulations:
                            found_regulations[reg_id] = extracted
                            level_indicator = get_comprehensive_level_indicator(extracted)
                            print(f"{level_indicator} {reg_id} (page {current_context['page']})")
                        
                        # Update context
                        update_comprehensive_context(current_context, extracted)
                
                # Check for potential cross-page continuation
                if lines:
                    last_line = lines[-1].strip()
                    # Look for patterns that might continue (numbered items, etc.)
                    if re.search(r'\d+\.$|^\([a-z]\)|\([ivx]+\)$', last_line) and not re.search(r'Page \d+', last_line):
                        page_continuation = last_line
                
                # Progress indicator
                if (page_num - start_page + 1) % 20 == 0:
                    print(f"   Processed {page_num - start_page + 1} pages...")
                    
            except Exception as e:
                print(f"⚠️  Error processing page {page_num + 1}: {e}")
                continue
    
    return found_regulations

def extract_comprehensive_pattern(line_stripped, context, lines, line_num):
    """Extract all comprehensive patterns including newly discovered ones"""
    
    page = context['page']
    
    # === AMC/GM PATTERNS (All Levels) ===
    # IMPORTANT: match AMC/GM first to avoid attributing AMC content to main regulation
    # AMC/GM follows exact same hierarchy as main regulations
    
    # Level 4: AMC1 145.A.42(a)(1)(i) or similar - most specific first
    amc_gm_level4_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\(([a-z]+)\)\(([0-9]+)\)\(([ivxlca-z]+)\)\s*(.*)$', line_stripped)
    if amc_gm_level4_match:
        prefix, reg_num, subclause, sub_subclause, sub_sub_subclause, title = amc_gm_level4_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}({subclause})({sub_subclause})({sub_sub_subclause})",
            'regulation_number': reg_num,
            'subclause': subclause,
            'sub_subclause': sub_subclause,
            'sub_sub_subclause': sub_sub_subclause,
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}({subclause})({sub_subclause})({sub_sub_subclause})",
            'regulation_level': 'amc-gm-level4',
            'parent_id': f"145.A.{reg_num}({subclause})({sub_subclause})",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}({subclause})({sub_subclause})({sub_sub_subclause})"),
            'page': page,
            'format_type': f"{prefix.lower()}_sub_sub_subclause"
        }
    
    # Level 4 alternative: AMC1 145.A.30(h)2.(i) - dot notation
    amc_gm_level4_dot_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\(([a-z]+)\)(\d+)\.\(([ivxlca-z]+)\)\s*(.*)$', line_stripped)
    if amc_gm_level4_dot_match:
        prefix, reg_num, subclause, sub_subclause, sub_sub_subclause, title = amc_gm_level4_dot_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}({subclause}){sub_subclause}.({sub_sub_subclause})",
            'regulation_number': reg_num,
            'subclause': subclause,
            'sub_subclause': f"{sub_subclause}.",
            'sub_sub_subclause': sub_sub_subclause,
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}({subclause}){sub_subclause}.({sub_sub_subclause})",
            'regulation_level': 'amc-gm-level4',
            'parent_id': f"145.A.{reg_num}({subclause}){sub_subclause}.",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}({subclause}){sub_subclause}.({sub_sub_subclause})"),
            'page': page,
            'format_type': f"{prefix.lower()}_sub_sub_subclause"
        }
    
    # Level 3: AMC1 145.A.42(a)(i) or AMC1 145.A.42(a)(1)
    amc_gm_level3_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\(([a-z]+)\)\(([ivxlc0-9]+)\)\s*(.*)$', line_stripped)
    if amc_gm_level3_match:
        prefix, reg_num, subclause, sub_subclause, title = amc_gm_level3_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}({subclause})({sub_subclause})",
            'regulation_number': reg_num,
            'subclause': subclause,
            'sub_subclause': sub_subclause,
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}({subclause})({sub_subclause})",
            'regulation_level': 'amc-gm-level3',
            'parent_id': f"145.A.{reg_num}({subclause})",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}({subclause})({sub_subclause})"),
            'page': page,
            'format_type': f"{prefix.lower()}_sub_subclause"
        }
    
    # Level 3 alternative: AMC1 145.A.30(h)2. - dot notation
    amc_gm_level3_dot_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\(([a-z]+)\)(\d+)\.\s*(.*)$', line_stripped)
    if amc_gm_level3_dot_match:
        prefix, reg_num, subclause, sub_subclause, title = amc_gm_level3_dot_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}({subclause}){sub_subclause}.",
            'regulation_number': reg_num,
            'subclause': subclause,
            'sub_subclause': f"{sub_subclause}.",
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}({subclause}){sub_subclause}.",
            'regulation_level': 'amc-gm-level3',
            'parent_id': f"145.A.{reg_num}({subclause})",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}({subclause}){sub_subclause}."),
            'page': page,
            'format_type': f"{prefix.lower()}_sub_subclause"
        }
    
    # Level 2: AMC1 145.A.42(a) or AMC2 145.A.15(a)
    amc_gm_level2_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\(([a-z]+)\)\s*(.*)$', line_stripped)
    if amc_gm_level2_match:
        prefix, reg_num, subclause, title = amc_gm_level2_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}({subclause})",
            'regulation_number': reg_num,
            'subclause': subclause,
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}({subclause})",
            'regulation_level': 'amc-gm-level2',
            'parent_id': f"145.A.{reg_num}",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}({subclause})"),
            'page': page,
            'format_type': f"{prefix.lower()}_subclause"
        }
    
    # Level 1: AMC1 145.A.42 or GM1 145.A.10
    amc_gm_level1_match = re.match(r'^(AMC\d*|GM\d*)\s+145\.A\.(\d+)\s*(.*)$', line_stripped)
    if amc_gm_level1_match:
        prefix, reg_num, title = amc_gm_level1_match.groups()
        return {
            'id': f"{prefix} 145.A.{reg_num}",
            'regulation_number': reg_num,
            'title': title.strip() if title else f"{prefix} for 145.A.{reg_num}",
            'regulation_level': 'amc-gm-level1',
            'parent_id': f"145.A.{reg_num}",
            'guidance_type': prefix,
            'content': extract_enhanced_content(lines, line_num, f"{prefix} 145.A.{reg_num}"),
            'page': page,
            'format_type': f"{prefix.lower()}_guidance"
        }

    # === MAIN REGULATIONS ===
    main_reg_match = re.match(r'^145\.A\.(\d+)\s+(.+?)$', line_stripped)
    if main_reg_match:
        reg_num, title = main_reg_match.groups()
        return {
            'id': f"145.A.{reg_num}",
            'regulation_number': reg_num,
            'title': title.strip(),
            'regulation_level': 'main-regulation',
            'parent_id': None,
            'content': extract_enhanced_content(lines, line_num, f"145.A.{reg_num}"),
            'page': page,
            'format_type': 'main_regulation'
        }
    
    # === AMC/GM SUBCLAUSES ===
    if context.get('current_amc_gm'):
        # Handle subclauses within AMC/GM context like (a), (b), (c)
        subclause_match = re.match(r'^\(([a-z]+)\)\s*(.*)$', line_stripped)
        if subclause_match and not re.match(r'^(AMC|GM)', line_stripped):
            subclause, content = subclause_match.groups()
            
            reg_id = f"{context['current_amc_gm']}({subclause})"
            return {
                'id': reg_id,
                'regulation_number': context['current_amc_gm_number'],
                'subclause': subclause,
                'title': f"Subclause ({subclause})",
                'regulation_level': 'amc-gm-level2',
                'parent_id': context['current_amc_gm'],
                'guidance_type': context['amc_gm_guidance_type'],
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': f"{context['amc_gm_guidance_type'].lower() if context['amc_gm_guidance_type'] else 'unknown'}_subclause"
            }

    # === REGULATION SUBCLAUSES ===
    if context.get('main_reg_number'):
        
        # Level 2: Letter subclauses (a), (b), (h), etc. - EXCLUDING roman numerals!
        # Roman numerals like (i), (ii), (iii) should be handled at Level 3/4
        subclause_match = re.match(r'^\(([a-z]+)\)\s*(.*)$', line_stripped)
        if subclause_match and not re.match(r'^(AMC|GM)', line_stripped):
            subclause, content = subclause_match.groups()
            
            # Check if this is a roman numeral - if so, skip it (will be handled at Level 3/4)
            if subclause in ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii']:
                # This is a roman numeral - don't match it as Level 2
                # It will be handled in the Level 3 block below
                pass  # Continue to Level 3 check
            else:
                # This is a regular letter subclause
                reg_id = f"145.A.{context['main_reg_number']}({subclause})"
                return {
                    'id': reg_id,
                    'regulation_number': context['main_reg_number'],
                    'subclause': subclause,
                    'title': f"Subclause ({subclause})",
                    'regulation_level': 'subclause',
                    'parent_id': f"145.A.{context['main_reg_number']}",
                    'content': extract_enhanced_content(lines, line_num, reg_id, content),
                    'page': page,
                    'format_type': 'subclause'
                }
    
    # === AMC/GM LEVEL 3: SUB-SUBCLAUSES WITHIN AMC/GM CONTEXT ===
    if context.get('amc_gm_subclause') and context.get('current_amc_gm'):
        # Handle sub-subclauses within AMC/GM context like (1), (2), (i), (ii)
        
        # Parentheses numeric: (1), (2), (3)
        amc_gm_sub_subclause_paren_match = re.match(r'^\(([0-9]+)\)\s*(.*)$', line_stripped)
        if amc_gm_sub_subclause_paren_match:
            sub_subclause, content = amc_gm_sub_subclause_paren_match.groups()
            
            reg_id = f"{context['current_amc_gm']}({context['amc_gm_subclause']})({sub_subclause})"
            return {
                'id': reg_id,
                'regulation_number': context['current_amc_gm_number'],
                'subclause': context['amc_gm_subclause'],
                'sub_subclause': f"({sub_subclause})",
                'title': f"Sub-subclause ({context['amc_gm_subclause']})({sub_subclause})",
                'regulation_level': 'amc-gm-level3',
                'parent_id': f"{context['current_amc_gm']}({context['amc_gm_subclause']})",
                'guidance_type': context['amc_gm_guidance_type'],
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': f"{context['amc_gm_guidance_type'].lower() if context['amc_gm_guidance_type'] else 'unknown'}_sub_subclause"
            }
        
        # Roman numerals: (i), (ii), (iii)
        amc_gm_sub_subclause_roman_match = re.match(r'^\(([ivxlc]+)\)\s*(.*)$', line_stripped)
        if amc_gm_sub_subclause_roman_match:
            sub_subclause, content = amc_gm_sub_subclause_roman_match.groups()
            
            reg_id = f"{context['current_amc_gm']}({context['amc_gm_subclause']})({sub_subclause})"
            return {
                'id': reg_id,
                'regulation_number': context['current_amc_gm_number'],
                'subclause': context['amc_gm_subclause'],
                'sub_subclause': f"({sub_subclause})",
                'title': f"Sub-subclause ({context['amc_gm_subclause']})({sub_subclause})",
                'regulation_level': 'amc-gm-level3',
                'parent_id': f"{context['current_amc_gm']}({context['amc_gm_subclause']})",
                'guidance_type': context['amc_gm_guidance_type'],
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': f"{context['amc_gm_guidance_type'].lower() if context['amc_gm_guidance_type'] else 'unknown'}_sub_subclause"
            }

    # === LEVEL 3: SUB-SUBCLAUSES ===
    if context['subclause']:
        
        # Parentheses numeric: (1), (2), (3)
        sub_subclause_paren_match = re.match(r'^\(([0-9]+)\)\s*(.*)$', line_stripped)
        if sub_subclause_paren_match:
            sub_subclause, content = sub_subclause_paren_match.groups()
            
            reg_id = f"145.A.{context['main_reg_number']}({context['subclause']})({sub_subclause})"
            return {
                'id': reg_id,
                'regulation_number': context['main_reg_number'],
                'subclause': context['subclause'],
                'sub_subclause': f"({sub_subclause})",
                'title': f"Sub-subclause ({context['subclause']})({sub_subclause})",
                'regulation_level': 'sub-subclause',
                'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']})",
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': 'sub_subclause'
            }
        
        # Dot notation: 1., 2., 3.
        sub_subclause_dot_match = re.match(r'^(\d+)\.\s*(.*)$', line_stripped)
        if sub_subclause_dot_match:
            sub_subclause, content = sub_subclause_dot_match.groups()
            
            reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){sub_subclause}."
            return {
                'id': reg_id,
                'regulation_number': context['main_reg_number'],
                'subclause': context['subclause'],
                'sub_subclause': f"{sub_subclause}.",
                'title': f"Sub-subclause ({context['subclause']}){sub_subclause}.",
                'regulation_level': 'sub-subclause-dot',
                'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']})",
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': 'sub_subclause_dot'
            }
        
        # Roman numerals: (i), (ii), (iii) - CAREFUL: Check if this is Level 4!
        # If we already have a sub_subclause context, this roman numeral is Level 4!
        roman_match = re.match(r'^\(([ivxlc]+)\)\s*(.*)$', line_stripped)
        if roman_match and not re.match(r'^(AMC|GM)', line_stripped):
            roman_num, content = roman_match.groups()
            
            # Check if we have sub_subclause context - if yes, this is Level 4
            if context.get('sub_subclause'):
                # This is Level 4: 145.A.30(h)1.(i)
                reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}({roman_num})"
                return {
                    'id': reg_id,
                    'regulation_number': context['main_reg_number'],
                    'subclause': context['subclause'],
                    'sub_subclause': context['sub_subclause'],
                    'sub_sub_subclause': f"({roman_num})",
                    'title': f"Sub-sub-subclause ({context['subclause']}){context['sub_subclause']}({roman_num})",
                    'regulation_level': 'sub-sub-subclause',
                    'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}",
                    'content': extract_enhanced_content(lines, line_num, reg_id, content),
                    'page': page,
                    'format_type': 'sub_sub_subclause'
                }
            
            # Otherwise, check previous lines for a dot-notation sub-subclause (1., 2., etc.)
            found_dot_pattern = False
            dot_subclause = None
            
            # Look back up to 10 lines
            for lookback in range(1, min(11, line_num + 1)):
                prev_line = lines[line_num - lookback].strip()
                # Check if previous line starts with "1.", "2.", etc. (but not "145." or other regulation numbers)
                dot_match = re.match(r'^(\d+)\.\s+', prev_line)
                if dot_match and not re.match(r'^145\.', prev_line):
                    # Found a dot pattern - this roman numeral is Level 4!
                    dot_subclause = dot_match.group(1) + "."
                    found_dot_pattern = True
                    break
                # Stop looking back if we hit another regulation marker
                if re.match(r'^(145\.A\.\d+|\([a-z]+\)\s)', prev_line):
                    break
            
            if found_dot_pattern and dot_subclause:
                # This is Level 4: 145.A.30(h)2.(i)
                reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){dot_subclause}({roman_num})"
                return {
                    'id': reg_id,
                    'regulation_number': context['main_reg_number'],
                    'subclause': context['subclause'],
                    'sub_subclause': dot_subclause,
                    'sub_sub_subclause': f"({roman_num})",
                    'title': f"Sub-sub-subclause ({context['subclause']}){dot_subclause}({roman_num})",
                    'regulation_level': 'sub-sub-subclause',
                    'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']}){dot_subclause}",
                    'content': extract_enhanced_content(lines, line_num, reg_id, content),
                    'page': page,
                    'format_type': 'sub_sub_subclause'
                }
            elif len(roman_num) <= 4:  # i, ii, iii, iv - Level 3 (only if no sub_subclause and no dot pattern found)
                reg_id = f"145.A.{context['main_reg_number']}({context['subclause']})({roman_num})"
                return {
                    'id': reg_id,
                    'regulation_number': context['main_reg_number'],
                    'subclause': context['subclause'],
                    'sub_subclause': f"({roman_num})",
                    'title': f"Sub-subclause ({context['subclause']})({roman_num})",
                    'regulation_level': 'sub-subclause-roman',
                    'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']})",
                    'content': extract_enhanced_content(lines, line_num, reg_id, content),
                    'page': page,
                    'format_type': 'sub_subclause_roman'
                }
    
    # === LEVEL 4: SUB-SUB-SUBCLAUSES ===
    if context['sub_subclause']:
        
        # ⭐ SPECIAL PATTERN: 2.(i) - found on page 375
        level4_dot_roman_match = re.match(r'^(\d+)\.\s*\(([ivxlc]+)\)\s*(.*)$', line_stripped)
        if level4_dot_roman_match:
            num, roman_num, content = level4_dot_roman_match.groups()
            
            reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){num}.({roman_num})"
            return {
                'id': reg_id,
                'regulation_number': context['main_reg_number'],
                'subclause': context['subclause'],
                'sub_subclause': f"{num}.",
                'sub_sub_subclause': f"({roman_num})",
                'title': f"Sub-sub-subclause ({context['subclause']}){num}.({roman_num})",
                'regulation_level': 'sub-sub-subclause-special',
                'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']}){num}.",
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': 'sub_sub_subclause_special'
            }
        
        # Regular Level 4: (i), (ii) after dot notation
        level4_roman_match = re.match(r'^\(([ivxlc]+)\)\s*(.*)$', line_stripped)
        if level4_roman_match and not re.match(r'^(AMC|GM)', line_stripped):
            roman_num, content = level4_roman_match.groups()
            
            if len(roman_num) <= 3:  # i, ii, iii
                reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}({roman_num})"
                return {
                    'id': reg_id,
                    'regulation_number': context['main_reg_number'],
                    'subclause': context['subclause'],
                    'sub_subclause': context['sub_subclause'],
                    'sub_sub_subclause': f"({roman_num})",
                    'title': f"Sub-sub-subclause ({context['subclause']}){context['sub_subclause']}({roman_num})",
                    'regulation_level': 'sub-sub-subclause',
                    'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}",
                    'content': extract_enhanced_content(lines, line_num, reg_id, content),
                    'page': page,
                    'format_type': 'sub_sub_subclause'
                }
        
        # Level 4 Letters: (a), (b) after dot notation
        level4_letter_match = re.match(r'^\(([a-z])\)\s*(.*)$', line_stripped)
        if level4_letter_match and not re.match(r'^(AMC|GM)', line_stripped):
            letter, content = level4_letter_match.groups()
            
            reg_id = f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}({letter})"
            return {
                'id': reg_id,
                'regulation_number': context['main_reg_number'],
                'subclause': context['subclause'],
                'sub_subclause': context['sub_subclause'],
                'sub_sub_subclause': f"({letter})",
                'title': f"Sub-sub-subclause ({context['subclause']}){context['sub_subclause']}({letter})",
                'regulation_level': 'sub-sub-subclause',
                'parent_id': f"145.A.{context['main_reg_number']}({context['subclause']}){context['sub_subclause']}",
                'content': extract_enhanced_content(lines, line_num, reg_id, content),
                'page': page,
                'format_type': 'sub_sub_subclause'
            }
    
    # ⭐ SPECIAL STANDALONE PATTERN: Look for 2.(i) even without perfect context
    standalone_dot_roman = re.match(r'^(\d+)\.\s*\(([ivxlc]+)\)\s*(.*)$', line_stripped)
    if standalone_dot_roman and context['main_reg_number']:
        num, roman_num, content = standalone_dot_roman.groups()
        
        # Try to infer context
        inferred_subclause = context['subclause'] or 'unknown'
        
        reg_id = f"145.A.{context['main_reg_number']}({inferred_subclause}){num}.({roman_num})"
        return {
            'id': reg_id,
            'regulation_number': context['main_reg_number'],
            'subclause': inferred_subclause,
            'sub_subclause': f"{num}.",
            'sub_sub_subclause': f"({roman_num})",
            'title': f"Special pattern {num}.({roman_num})",
            'regulation_level': 'sub-sub-subclause-standalone',
            'parent_id': f"145.A.{context['main_reg_number']}({inferred_subclause})",
            'content': extract_enhanced_content(lines, line_num, reg_id, content),
            'page': page,
            'format_type': 'sub_sub_subclause_standalone',
            'note': 'Standalone pattern - context may be inferred'
        }
    
    return None

def update_comprehensive_context(context, extracted):
    """Update context with comprehensive tracking for both main regulations and AMC/GM"""
    
    if extracted['regulation_level'] == 'main-regulation':
        context['main_reg'] = extracted['id']
        context['main_reg_number'] = extracted['regulation_number']
        context['subclause'] = None
        context['sub_subclause'] = None
        # Reset AMC/GM context when starting new main regulation
        context['current_amc_gm'] = None
        context['current_amc_gm_number'] = None
        context['amc_gm_guidance_type'] = None
        context['amc_gm_subclause'] = None
        
    elif extracted['regulation_level'] == 'amc-gm-level1':
        # Set AMC/GM context for level 1 entries
        context['current_amc_gm'] = extracted['id']
        context['current_amc_gm_number'] = extracted['regulation_number']
        context['amc_gm_guidance_type'] = extracted['guidance_type']
        context['amc_gm_subclause'] = None
        # Reset main regulation subclause context
        context['subclause'] = None
        context['sub_subclause'] = None
        
    elif extracted['regulation_level'] == 'amc-gm-level2':
        # Update AMC/GM subclause context  
        context['amc_gm_subclause'] = extracted.get('subclause')
        
    elif extracted['regulation_level'] == 'amc-gm-level3':
        # AMC/GM level 3 entries don't update context further
        pass
        
    elif extracted['regulation_level'] == 'subclause':
        context['subclause'] = extracted['subclause']
        context['sub_subclause'] = None
        
    elif extracted['regulation_level'] in ['sub-subclause', 'sub-subclause-dot', 'sub-subclause-roman']:
        context['sub_subclause'] = extracted['sub_subclause']
    
    elif extracted['regulation_level'] in ['sub-sub-subclause', 'sub-sub-subclause-special', 'sub-sub-subclause-standalone']:
        # Level 4 entries do NOT update context - they don't change the parent sub_subclause
        pass

def extract_enhanced_content(lines, line_num, regulation_id, initial_content=""):
    """Enhanced content extraction"""
    
    content_lines = [initial_content] if initial_content else []
    
    max_lines = 15 if 'sub-sub-subclause' in regulation_id else 10
    
    for i in range(line_num + 1, min(len(lines), line_num + max_lines)):
        line = lines[i].strip()
        
        if not line or 'Page' in line and 'of' in line:  # Skip page markers
            continue
            
        # Stop if we hit another regulation pattern
        # If we hit a new main regulation, a clause marker, or AMC/GM header, stop.
        if re.match(r'^(145\.A\.\d+|\(([a-z0-9ivxlc]+)\)|\d+\.|AMC\d*|GM\d*)', line) or re.search(r'\bAMC\d*\b|\bGM\d*\b', line):
            break

        # Also stop on known footer/header phrases that indicate non-content
        if re.search(r'Powered by EASA|ED Decision|Regulation \(EU\)|Page \d+ of', line, re.IGNORECASE):
            break
            
        content_lines.append(line)
        
        if len(' '.join(content_lines)) > 500:
            break
    
    return ' '.join(content_lines) if content_lines else f"Content for {regulation_id}"

def get_comprehensive_level_indicator(extracted):
    """Comprehensive visual indicators"""
    indicators = {
        'main-regulation': '📋',
        'subclause': '  🔤',
        'sub-subclause': '    🔢',
        'sub-subclause-dot': '    🔢',
        'sub-subclause-roman': '    🔣',
        'sub-sub-subclause': '      🎯',
        'sub-sub-subclause-special': '      ⭐',
        'sub-sub-subclause-standalone': '      🔍',
        'amc-gm-level1': '📜',
        'amc-gm-level2': '  📜',
        'amc-gm-level3': '    📜'
    }
    return indicators.get(extracted['regulation_level'], '❓')

def create_comprehensive_regulation_entries(found_regulations):
    """Create comprehensive regulation entries"""
    
    regulation_entries = []
    
    for reg_id, info in found_regulations.items():
        content = info['content']
        
        # Enhanced requirement parsing
        requirements = []
        sentences = re.split(r'[.!?]+', content)
        
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence or len(sentence) < 15:
                continue
            
            requirement_type = None
            if any(word in sentence.lower() for word in ['shall', 'must']):
                requirement_type = "MUST"
            elif any(word in sentence.lower() for word in ['should', 'may']):
                requirement_type = "SHOULD"
            elif any(word in sentence.lower() for word in ['required', 'ensure']):
                requirement_type = "REQUIRED"
            
            if requirement_type:
                requirements.append({
                    "type": requirement_type,
                    "text": sentence,
                    "source": "comprehensive_cross_page_extraction"
                })
        
        # Create entry
        entry = {
            "id": reg_id,
            "title": info.get('title', f"Regulation {reg_id}"),
            "text": content,
            "requirements": requirements,
            "analysis": {
                "regulation_type": info['regulation_level'],
                "parent_regulation": info.get('parent_id'),
                "page_found": info.get('page', 0),
                "format_type": info['format_type'],
                "hierarchy_level": get_hierarchy_level(info['regulation_level'])
            }
        }
        
        # Add all fields
        for field in ['regulation_number', 'subclause', 'sub_subclause', 'sub_sub_subclause', 'guidance_type', 'note']:
            if field in info:
                entry['analysis'][field] = info[field]
        
        regulation_entries.append(entry)
    
    return regulation_entries

def get_hierarchy_level(regulation_level):
    """Get numeric hierarchy level"""
    levels = {
        'main-regulation': 1,
        'subclause': 2,
        'sub-subclause': 3,
        'sub-subclause-dot': 3,
        'sub-subclause-roman': 3,
        'sub-sub-subclause': 4,
        'sub-sub-subclause-special': 4,
        'sub-sub-subclause-standalone': 4,
        'amc-gm-level1': 1,
        'amc-gm-level2': 2,
        'amc-gm-level3': 3
    }
    return levels.get(regulation_level, 0)

def main():
    print("FINAL COMPREHENSIVE EASA PART 145.A EXTRACTOR")
    print("=" * 70)
    
    # Extract with comprehensive patterns
    found_regulations = extract_comprehensive_with_cross_page()
    
    if found_regulations:
        print(f"\n✅ FINAL COMPREHENSIVE EXTRACTION COMPLETE:")
        print(f"Total entries found: {len(found_regulations)}")
        print("-" * 50)
        
        # Group by hierarchy level
        by_level = defaultdict(list)
        for reg_id, info in found_regulations.items():
            level = get_hierarchy_level(info['regulation_level'])
            by_level[level].append((reg_id, info['regulation_level']))
        
        print(f"\n📊 BREAKDOWN BY HIERARCHY LEVEL:")
        for level in [1, 2, 3, 4]:
            if level in by_level:
                entries = by_level[level]
                print(f"  Level {level}: {len(entries)} entries")
                
                # Show examples by type
                type_groups = defaultdict(list)
                for reg_id, reg_type in entries:
                    type_groups[reg_type].append(reg_id)
                
                for reg_type, ids in type_groups.items():
                    examples = sorted(ids)[:2]
                    print(f"    └─ {reg_type}: {len(ids)} entries")
                    for example in examples:
                        print(f"        └─ {example}")
        
        # Check for specific target patterns
        print(f"\n🎯 TARGET PATTERN VERIFICATION:")
        target_patterns = [
            "145.A.30(h)1.",
            "145.A.30(h)2.", 
            "145.A.30(h)1.(i)",
            "145.A.30(h)2.(i)",
            "2.(i)"  # The one we found
        ]
        
        for pattern in target_patterns:
            matches = [reg_id for reg_id in found_regulations.keys() if pattern in reg_id]
            if matches:
                print(f"  ✅ {pattern}: FOUND -> {', '.join(matches[:3])}")
            else:
                print(f"  ❌ {pattern}: NOT FOUND")
        
        # Look for any 2.(i) patterns
        dot_i_patterns = [reg_id for reg_id in found_regulations.keys() if re.search(r'\d+\.\(i\)', reg_id)]
        if dot_i_patterns:
            print(f"\n⭐ FOUND DOT-ROMAN PATTERNS:")
            for pattern in dot_i_patterns[:10]:
                print(f"  └─ {pattern}")
        
        # Create regulation entries
        regulation_entries = create_comprehensive_regulation_entries(found_regulations)
        
        # Save results
        output_data = {
            "extraction_metadata": {
                "total_regulations": len(found_regulations),
                "extraction_date": "2025-11-15",
                "source": "final_comprehensive_extractor.py",
                "method": "comprehensive_cross_page_all_patterns",
                "max_hierarchy_level": 4,
                "special_patterns_captured": ["dot_roman", "cross_page", "standalone"]
            },
            "regulation_entries": regulation_entries
        }
        
        output_file = "../extracted_data/easa_part145_final_comprehensive.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(output_data, f, indent=2, ensure_ascii=False)
        
        print(f"\n💾 FINAL COMPREHENSIVE DATASET SAVED: {output_file}")
        
        # Compare with all previous extractions
        compare_all_extractions(len(found_regulations))
        
    else:
        print("❌ No regulations extracted")

def compare_all_extractions(new_count):
    """Compare with all previous extractions"""
    
    print(f"\n📊 COMPLETE EXTRACTION EVOLUTION:")
    
    extraction_history = [
        ("simple_part145_extractor", 43),
        ("comprehensive_with_amc_gm", 226),
        ("complete_patterns", 481),
        ("level4_patterns", 540),
        ("final_comprehensive", new_count)
    ]
    
    for name, count in extraction_history:
        if name == "final_comprehensive":
            print(f"  🏆 {name}: {count} entries (FINAL)")
        else:
            print(f"  📈 {name}: {count} entries")
    
    total_improvement = new_count - 43
    print(f"\n🎯 TOTAL IMPROVEMENT: {total_improvement} entries ({total_improvement/43*100:.1f}% increase from initial)")
    print(f"🚀 This should capture ALL regulation patterns including sub-sub-subclauses!")

if __name__ == "__main__":
    main()