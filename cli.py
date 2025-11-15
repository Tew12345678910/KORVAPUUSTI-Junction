"""Simple CLI to run the regulation comparator against a folder of books."""
import argparse
import json
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from regcheck.ingest import load_regulations, load_books
from regcheck.compare import compare_clause_to_books


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--regs", required=True, help="Path to regulations JSON file")
    p.add_argument("--books", required=True, help="Path to folder containing book JSON files")
    p.add_argument("--out", default="results.json", help="Output JSON file")
    p.add_argument("--threshold", type=float, default=0.5, help="Matching threshold (0-1)")
    p.add_argument("--gemini", action="store_true", help="Enable Gemini reranking (requires GOOGLE_API_KEY)")
    p.add_argument("--gemini-all", action="store_true", help="Force Gemini rerank for all clauses (more expensive)")
    p.add_argument("--only-not-allowed", action="store_true", help="Print only not_allowed clauses (suppress allowed results)")
    p.add_argument("--top-k", type=int, default=3, help="Top-K candidates to consider for reranking")
    p.add_argument("--min-tfidf-for-gemini", type=float, default=0.2, help="Minimum TF-IDF best score to trigger Gemini rerank (ambiguous band lower bound)")
    p.add_argument("--max-tfidf-for-gemini", type=float, default=0.6, help="Maximum TF-IDF best score to trigger Gemini rerank (ambiguous band upper bound)")
    p.add_argument("--gemini-model", type=str, default="gemini-small", help="Model name to use for Gemini reranking (configurable)")
    p.add_argument("--snippet-tokens", type=int, default=40, help="Max tokens per candidate snippet to send to Gemini")
    p.add_argument("--gemini-batch", type=int, default=10, help="Batch size for Gemini requests")
    p.add_argument("--strict", action="store_true", help="Conservative: require low gaps; otherwise mark as not_allowed")
    p.add_argument("--gap-tolerance", type=int, default=2, help="Max number of missing keywords allowed when strict")
    p.add_argument("--ai", action="store_true", help="Use AI (Gemini) for contradiction detection (requires GOOGLE_API_KEY)")
    args = p.parse_args()

    regs = load_regulations(args.regs)
    books = load_books(args.books)

    # Lazy import of gemini client to avoid extra deps when not used
    from regcheck.compare import compare_clause_to_books, compare_with_gemini

    results = []
    for clause in regs:
        # first pass: local comparator that returns evidence_matches with tfidf scores in match_score
        res = compare_clause_to_books(clause, books, threshold=args.threshold, 
                                     strict=args.strict, gap_tolerance=args.gap_tolerance,
                                     use_ai=args.ai)

        # decide whether to call gemini for reranking (separate from AI contradiction detection)
        call_gemini = False
        if args.gemini_all:
            call_gemini = True
        elif args.gemini and res.get("confidence", 0.0) >= args.min_tfidf_for_gemini and res.get("confidence", 0.0) < args.max_tfidf_for_gemini:
            call_gemini = True

        if call_gemini:
            live_call = bool(args.gemini or args.gemini_all)
            res = compare_with_gemini(clause, books, base_result=res, top_k=args.top_k,
                                      model=args.gemini_model, batch_size=args.gemini_batch,
                                      snippet_tokens=args.snippet_tokens, live=live_call,
                                      strict=args.strict, gap_tolerance=args.gap_tolerance)

        if not args.only_not_allowed or (args.only_not_allowed and res.get("label") == "not_allowed"):
            print(json.dumps(res, ensure_ascii=False))
        results.append(res)

    # If only-not-allowed is set, also filter what we write to the output file
    results_to_write = results
    if args.only_not_allowed:
        results_to_write = [r for r in results if r.get("label") == "not_allowed"]

    outp = Path(args.out)
    outp.write_text(json.dumps(results_to_write, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(results_to_write)} results to {outp}")


if __name__ == "__main__":
    main()
