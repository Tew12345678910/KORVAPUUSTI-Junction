# backend_api/services/pdf_parser.py

import fitz  # PyMuPDF
import re

def parse_pdf_sections(file_path):
    """
    Parse the PDF and return sections and detailed page info.

    Returns:
        sections: List of text sections split by headings (e.g., 1.1, 2.3)
        pages_info: List of pages with:
            - page_number
            - full_text
            - text_runs: list of dicts with text, start, end, bbox
    """
    doc = fitz.open(file_path)
    sections = []
    pages_info = []

    for page_num, page in enumerate(doc, start=1):
        page_text = page.get_text("text")
        text_runs = []
        char_index = 0  # position in page_text

        # blocks: [x0, y0, x1, y1, text, block_no, block_type]
        for block in page.get_text("blocks"):
            x0, y0, x1, y1, block_text, *_ = block
            for line in block_text.split("\n"):
                line = line.strip()
                if not line:
                    continue
                start = char_index
                end = start + len(line)
                text_runs.append({
                    "text": line,
                    "start": start,
                    "end": end,
                    "bbox": [x0, y0, x1, y1]
                })
                char_index = end + 1  # add 1 for newline

        pages_info.append({
            "page_number": page_num,
            "full_text": page_text,
            "text_runs": text_runs
        })

        # Simple section splitting by headings like "1.1", "2.3" etc.
        page_sections = re.split(r'(?m)^\d+\.\d+\s', page_text)
        page_sections = [s.strip() for s in page_sections if s.strip()]
        sections.extend(page_sections)

    return sections, pages_info


def pdf_to_text(file_path):
    """
    Extract plain text from the PDF.
    """
    doc = fitz.open(file_path)
    text = ""
    for page in doc:
        text += page.get_text("text") + "\n"
    return text.strip()
