# Regulation comparator (regcheck)

Drop your regulations JSON and regulation "books" JSON files into a folder and run the CLI to produce JSON results per the provided schema.

Quick steps

1. Install dependencies (from a PowerShell prompt):

   python -m pip install -r requirements.txt

2. Put your regulations file (JSON) somewhere, e.g. `data/regulations.json` and your book files (JSON) in `data/books/`.

3. Run the CLI:

   python cli.py --regs data/regulations.json --books data/books --out results.json

Output

The CLI prints the findings to stdout and writes a JSON array to `results.json`. Each item follows the schema you supplied (clause_id, evidence_matches, gaps, confidence, etc.).

Notes

- This initial implementation uses a local TF-IDF + cosine similarity comparator. It does not make any network calls to Gemini. A placeholder client is available in `regcheck/gemini_client.py` and will be used later if you request Gemini integration.
- You told me you set `GOOGLE_API_KEY` in `.env`; the code reads this but does not call external APIs yet.
