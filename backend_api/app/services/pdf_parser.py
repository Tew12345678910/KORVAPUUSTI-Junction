import fitz  # PyMuPDF

def extract_text_with_positions(pdf_path):
    """
    Extract text from PDF with page and word position information.
    Returns a list of pages, each containing full_text and word_runs with bounding boxes.
    """
    doc = fitz.open(pdf_path)
    pages = []

    for page_number, page in enumerate(doc, start=1):
        full_text = page.get_text("text")
        words = page.get_text("words", sort=True)  # [(x0, y0, x1, y1, "word", block_no, line_no, word_no), ...]

        word_runs = []
        for w in words:
            x0, y0, x1, y1, text, block_no, line_no, word_no = w
            word_runs.append({
                "text": text,
                "bbox": [x0, y0, x1, y1],
                "block_no": block_no,
                "line_no": line_no,
                "word_no": word_no
            })

        pages.append({
            "page_number": page_number,
            "full_text": full_text,
            "word_runs": word_runs
        })

    doc.close()
    return pages


def parse_pdf_sections(pdf_path):
    """
    Return a list of sections, split by headings like "1.1", "2.1", etc.
    Also returns full pages info with positions.
    """
    pages_info = extract_text_with_positions(pdf_path)
    sections = []
    for page in pages_info:
        text = page["full_text"]
        import re
        page_sections = re.split(r'(?m)^\d+\.\d+ ', text)
        page_sections = [s.strip() for s in page_sections if s.strip()]
        sections.extend(page_sections)

    return sections, pages_info
