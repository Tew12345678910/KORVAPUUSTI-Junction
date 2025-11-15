import os
import pdfplumber

def pdf_to_text_files(file_path, output_dir="output_texts"):
    """
    Save each page of a PDF as a separate text file.

    Args:
        file_path (str): Path to the input PDF file.
        output_dir (str): Directory where text files will be saved.
    """
    os.makedirs(output_dir, exist_ok=True)

    with pdfplumber.open(file_path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            full_text = page.extract_text() or ""  # Extract full text of the page
            file_name = os.path.join(output_dir, f"page_{i}.txt")
            with open(file_name, "w", encoding="utf-8") as f:
                f.write(full_text)

    print(f"Saved full text of {len(pdf.pages)} pages to '{output_dir}'.")

# Example usage
pdf_to_text_files("ug.cao_.00024-010.pdf")
