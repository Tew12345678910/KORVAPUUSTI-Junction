"""Simple MOE parser CLI.

Usage examples (PowerShell):
  # Paste text from a file
  python moe.py --in sample_data\moe_example.txt --out sample_data\books\moe_parsed.json --title "MOE Example"

  # Paste the whole MOE as a single quoted argument (for short texts)
  python moe.py --text "1.8 Heading...\n1.8.1 Subheading...\n..." --out sample_data\books\moe_parsed.json

  # Or pipe via stdin
  Get-Content -Raw sample_data\moe_example.txt | python moe.py --out sample_data\books\moe_parsed.json
"""
import argparse
import json
import sys
from pathlib import Path

from regcheck.parser import parse_numbered_sections, sections_to_book


def main():
    p = argparse.ArgumentParser()
    p.add_argument("text", nargs="?", help="MOE text (optional; prefer --in for long docs)")
    p.add_argument("--in", dest="in_path", help="Path to input MOE text file")
    p.add_argument("--out", dest="out_path", default="sample_data/books/moe_parsed.json", help="Path to output JSON file")
    p.add_argument("--title", default="MOE", help="Book title to include in JSON")
    args = p.parse_args()

    # Determine input source
    if args.in_path:
        text = Path(args.in_path).read_text(encoding="utf-8")
    elif args.text is not None:
        text = args.text
    else:
        # Read from stdin
        text = sys.stdin.read()

    sections = parse_numbered_sections(text)
    book = sections_to_book(sections, title=args.title)

    outp = Path(args.out_path)
    outp.parent.mkdir(parents=True, exist_ok=True)
    outp.write_text(json.dumps(book, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Parsed {len(sections)} sections -> {outp}")


if __name__ == "__main__":
    main()
