"""Parse a MOE text file into a JSON book with pages per numbered section.

Usage:
  python parse_moe.py --in path\to\moe.txt --out sample_data\books\moe_parsed.json --title "MOE Example"
"""
import argparse
import json
from pathlib import Path

from regcheck.parser import parse_numbered_sections, sections_to_book


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--in", dest="in_path", required=True, help="Path to input MOE text file")
    p.add_argument("--out", dest="out_path", required=True, help="Path to output JSON file")
    p.add_argument("--title", default="MOE", help="Book title to include in JSON")
    args = p.parse_args()

    text = Path(args.in_path).read_text(encoding="utf-8")
    sections = parse_numbered_sections(text)
    book = sections_to_book(sections, title=args.title)
    Path(args.out_path).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out_path).write_text(json.dumps(book, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Parsed {len(sections)} sections -> {args.out_path}")


if __name__ == "__main__":
    main()
