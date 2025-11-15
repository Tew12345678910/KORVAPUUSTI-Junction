import re
from typing import List, Dict, Any


HEADER_RE = re.compile(r"^(\d+(?:\.\d+)*)\s+(.+?)\s*$")


def parse_numbered_sections(text: str) -> List[Dict[str, str]]:
    """Parse a MOE-like text into sections by numeric headings (e.g., 1.8, 1.8.1, 2.0).
    
    Skips table of contents (lines with trailing dots and page numbers).
    Only captures sections with actual content (bold headings like **1.0** **TITLE**).

    Returns a list of dicts: {id, title, text}
    - id: the section number like '1.8.1'
    - title: the heading line text after the number
    - text: full content of that section including all subsections
    """
    lines = text.splitlines()
    sections: List[Dict[str, str]] = []
    current = None
    
    # Pattern to detect bold section headers (actual content, not TOC)
    # Matches: **1.0**  **TITLE** or **_1.3.1_**  **_Title_**
    bold_header_re = re.compile(r'^\*\*(?:_)?(\d+(?:\.\d+)*)(?:_)?\*\*\s+\*\*(?:_)?(.+?)(?:_)?\*\*\s*$')

    for line in lines:
        # Check for bold section header (real content)
        bold_match = bold_header_re.match(line.strip())
        if bold_match:
            # Save previous section
            if current:
                current["text"] = current["text"].strip()
                sections.append(current)
            
            sec_id = bold_match.group(1)
            title = bold_match.group(2).strip()
            current = {"id": sec_id, "title": title, "text": line + "\n"}
        else:
            # Add content to current section
            if current is not None:
                current["text"] += (line + "\n")

    # Save last section
    if current:
        current["text"] = current["text"].strip()
        sections.append(current)

    return sections


def sections_to_book(sections: List[Dict[str, str]], title: str = "MOE") -> Dict[str, Any]:
    """Transform parsed sections into a 'book' JSON consumable by the comparator.

    We emit pages where each page is the concatenation of section id, title, and content as a single string.
    """
    pages: List[str] = []
    for s in sections:
        header = f"{s['id']} {s['title']}".strip()
        body = s.get("text", "").strip()
        page = header + ("\n" + body if body else "")
        pages.append(page)
    return {"title": title, "pages": pages}
