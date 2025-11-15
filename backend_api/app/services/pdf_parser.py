import pdfplumber

def parse_pdf_sections(file_path):
    sections = []  # 後で章やセクションに分ける場合に使う
    pages_info = []

    with pdfplumber.open(file_path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            full_text = page.extract_text() or ""
            spans = []
            char_index = 0

            # 文字単位で bbox を取得
            for char in page.chars:
                spans.append({
                    "text": char["text"],
                    "start": char_index,
                    "end": char_index + 1,
                    "bbox": [char["x0"], char["top"], char["x1"], char["bottom"]]
                })
                char_index += 1

            pages_info.append({
                "page_number": i,
                "spans": spans
            })

            # とりあえずページごとを1セクションとして追加
            sections.append({
                "title": f"Page {i}",
                "start_page": i,
                "end_page": i
            })

    return sections, pages_info
