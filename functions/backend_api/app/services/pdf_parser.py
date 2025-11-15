import re
import fitz  # PyMuPDF


def parse_pdf_sections(file_path):
    """
    Parse PDF to extract:
    1. Structured sections (numbered headings like 1.8, 1.8.1) for comparison
    2. Character-level position data (bboxes, spans) for highlighting
    
    Returns:
        sections: List[dict] - Parsed sections with {id, title, content, page, char_start, char_end}
        pages_info: List[dict] - Page-by-page character positions with bboxes
    """
    doc = fitz.open(file_path)
    pages_info = []
    all_text_blocks = []  # Store all text with positions across all pages
    
    # Pattern to detect bold section headers (actual content, not TOC)
    # Matches: **1.0** **TITLE** or **_1.3.1_** **_Title_** or plain "1.8 TITLE"
    bold_header_re = re.compile(r'^\*\*(?:_)?(\d+(?:\.\d+)*)(?:_)?\*\*\s+\*\*(?:_)?(.+?)(?:_)?\*\*\s*$')
    plain_header_re = re.compile(r'^(\d+(?:\.\d+)*)\s+([A-ZÄÖÅ][A-ZÄÖÅ\s]+)\s*$')
    
    # Extract text with positions from each page
    for page_num in range(len(doc)):
        page = doc[page_num]
        page_dict = page.get_text("dict")
        
        spans = []
        char_offset = 0
        page_text_lines = []
        
        # Extract blocks and spans with positions
        for block in page_dict.get("blocks", []):
            if block.get("type") == 0:  # Text block
                for line in block.get("lines", []):
                    line_text = ""
                    line_spans = []
                    
                    for span in line.get("spans", []):
                        text = span.get("text", "")
                        bbox = span.get("bbox", [0, 0, 0, 0])
                        
                        # Store span with character positions
                        span_info = {
                            "text": text,
                            "start": char_offset,
                            "end": char_offset + len(text),
                            "bbox": list(bbox)
                        }
                        spans.append(span_info)
                        line_spans.append(span_info)
                        line_text += text
                        char_offset += len(text)
                    
                    # Add space between spans in same line
                    if line_text:
                        line_text += " "
                        char_offset += 1
                        page_text_lines.append(line_text)
                
                # Add newline after each block
                if block.get("lines"):
                    char_offset += 1
        
        pages_info.append({
            "page_number": page_num + 1,
            "spans": spans,
            "text": "".join(page_text_lines)  # Full page text
        })
        
        # Store blocks with page info for section parsing
        all_text_blocks.append({
            "page": page_num + 1,
            "text": "".join(page_text_lines),
            "char_start": sum(len(p["text"]) for p in pages_info[:page_num]),
            "char_end": sum(len(p["text"]) for p in pages_info[:page_num+1])
        })
    
    doc.close()
    
    # Parse sections from extracted text
    sections = []
    current_section = None
    full_text = "\n".join(block["text"] for block in all_text_blocks)
    lines = full_text.splitlines()
    
    for line_idx, line in enumerate(lines):
        line_stripped = line.strip()
        
        # Check for bold section header
        bold_match = bold_header_re.match(line_stripped)
        plain_match = plain_header_re.match(line_stripped) if not bold_match else None
        
        if bold_match or plain_match:
            # Save previous section
            if current_section:
                current_section["content"] = current_section["content"].strip()
                sections.append(current_section)
            
            # Start new section
            match = bold_match or plain_match
            sec_id = match.group(1)
            title = match.group(2).strip()
            
            # Find which page this line is on
            chars_so_far = sum(len(lines[i]) + 1 for i in range(line_idx))  # +1 for newline
            page_num = 1
            for block in all_text_blocks:
                if chars_so_far >= block["char_start"] and chars_so_far < block["char_end"]:
                    page_num = block["page"]
                    break
            
            current_section = {
                "id": sec_id,
                "title": title,
                "content": line + "\n",
                "page": page_num,
                "char_start": chars_so_far,
                "char_end": chars_so_far + len(line)
            }
        else:
            # Add content to current section
            if current_section is not None:
                current_section["content"] += (line + "\n")
                chars_so_far = sum(len(lines[i]) + 1 for i in range(line_idx + 1))
                current_section["char_end"] = chars_so_far
    
    # Save last section
    if current_section:
        current_section["content"] = current_section["content"].strip()
        sections.append(current_section)
    
    # Convert sections to book format compatible with existing comparison logic
    book_pages = []
    for s in sections:
        page_content = f"{s['id']} {s['title']}\n{s['content']}"
        book_pages.append(page_content)
    
    return sections, pages_info
