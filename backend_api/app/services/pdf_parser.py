def parse_pdf_sections(file_path):
    # モックPDF解析
    sections = [{"title": "Test Section", "start_page": 1, "end_page": 1}]
    pages_info = [
        {
            "page_number": 1,
            "spans": [
                {"text": "This", "start": 0, "end": 4, "bbox": [100, 750, 130, 770]},
                {"text": "is", "start": 5, "end": 7, "bbox": [135, 750, 150, 770]},
                {"text": "a", "start": 8, "end": 9, "bbox": [155, 750, 160, 770]},
                {"text": "test", "start": 10, "end": 14, "bbox": [165, 750, 200, 770]},
            ],
        }
    ]
    return sections, pages_info
