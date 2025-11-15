# backend_api/services/pdf_parser.py

import fitz  # PyMuPDF
import re

def parse_pdf_sections(file_path):
    doc = fitz.open(file_path)
    sections = []
    pages_info = []

    for page_num, page in enumerate(doc, start=1):
        page_text = page.get_text("text")
        text_runs = []

        for block in page.get_text("blocks"):
            x0, y0, x1, y1, block_text, *_ = block
            for line in block_text.split("\n"):
                if line.strip():
                    text_runs.append({
                        "text": line.strip(),
                        "bbox": [x0, y0, x1, y1]
                    })

        pages_info.append({
            "page_number": page_num,
            "full_text": page_text,
            "text_runs": text_runs
        })

        page_sections = re.split(r'(?m)^\d+\.\d+\s', page_text)
        page_sections = [s.strip() for s in page_sections if s.strip()]
        sections.extend(page_sections)

    return sections, pages_info


def pdf_to_text(file_path):
    doc = fitz.open(file_path)
    text = ""
    for page in doc:
        text += page.get_text("text") + "\n"
    return text.strip()
