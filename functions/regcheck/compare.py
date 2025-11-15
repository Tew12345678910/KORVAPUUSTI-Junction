from typing import List, Dict, Any, Tuple
import os
import math
import re
import numpy as np

try:
    # Prefer scikit-learn if available
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import linear_kernel
    _SKLEARN_AVAILABLE = True
except Exception:
    _SKLEARN_AVAILABLE = False

# Import semantic search function
from regcheck.gemini_client import semantic_search_with_gemini


def _get_clause_text(clause: Dict[str, Any]) -> str:
 
    return (clause.get("text") or clause.get("summary") or clause.get("title") or "").strip()


STOP_WORDS = {
    "the","and","or","of","to","for","in","on","at","a","an","be","are","is","with","by","all","any","must","shall","should","may","can","from","into","than","that","this","these","those","as","it","their","its","his","her","our","your","yours","been","being","was","were","will","would","could"
}


def _tokenize(text: str) -> List[str]:
    return [t.lower() for t in re.findall(r"\w+", text)]


def _keywords(text: str, min_len: int = 3) -> List[str]:
    toks = _tokenize(text)
    return [t for t in toks if len(t) >= min_len and t not in STOP_WORDS]


def _detect_contradiction(clause_text: str, moe_text: str) -> Tuple[bool, str]:
    """Detect if MOE text contradicts the clause.
    
    Returns (has_contradiction: bool, explanation: str)
    
    Only flags contradiction when:
    1. Both texts discuss the same topic (have semantic overlap)
    2. MOE explicitly states something different/opposite from the regulation
    
    Does NOT flag when:
    - MOE simply doesn't mention the topic at all
    - MOE is less specific but not contradictory
    """
    clause_lower = clause_text.lower()
    moe_lower = moe_text.lower()
    
    # Extract numerical values (e.g., retention periods, frequencies)
    clause_numbers = re.findall(r'\b(\d+)\s*(month|year|day|week|hour|minute)s?\b', clause_lower)
    moe_numbers = re.findall(r'\b(\d+)\s*(month|year|day|week|hour|minute)s?\b', moe_lower)
    
    # If both mention time periods with different values, check for contradiction
    if clause_numbers and moe_numbers:
        clause_periods = {(int(n), u) for n, u in clause_numbers}
        moe_periods = {(int(n), u) for n, u in moe_numbers}
        
        # Check if they're talking about similar contexts
        clause_kws = set(_keywords(clause_text, min_len=4))
        moe_kws = set(_keywords(moe_text, min_len=4))
        overlap = clause_kws & moe_kws
        
        # If they share keywords and have different time periods, it's likely a contradiction
        if len(overlap) >= 2 and clause_periods != moe_periods:
            clause_vals = ", ".join(f"{n} {u}" for n, u in sorted(clause_periods))
            moe_vals = ", ".join(f"{n} {u}" for n, u in sorted(moe_periods))
            return True, f"Time period mismatch: regulation requires {clause_vals}, but MOE specifies {moe_vals}"
    
    # Detect negation patterns that contradict requirements
    # Look for requirement words in clause
    requirement_patterns = [
        (r'\b(must|shall|required|mandatory)\b', 'required'),
        (r'\b(should)\b', 'recommended'),
        (r'\b(may|optional|can)\b', 'optional'),
    ]
    
    clause_req_level = None
    for pattern, level in requirement_patterns:
        if re.search(pattern, clause_lower):
            clause_req_level = level
            break
    
    # Check for contradicting requirement levels in MOE
    if clause_req_level == 'required':
        # Regulation says "must/shall", MOE says "optional/not required/prohibited"
        if re.search(r'\b(not required|optional|prohibited|forbidden|must not|shall not)\b', moe_lower):
            # Verify they're talking about the same thing
            clause_kws = set(_keywords(clause_text, min_len=4))
            moe_kws = set(_keywords(moe_text, min_len=4))
            overlap = clause_kws & moe_kws
            
            if len(overlap) >= 2:
                return True, "Requirement contradiction: regulation mandates this, but MOE states it's optional or prohibited"
    
    elif clause_req_level == 'optional':
        # Regulation says "may/optional", MOE says "must not/prohibited"
        if re.search(r'\b(prohibited|forbidden|must not|shall not)\b', moe_lower):
            clause_kws = set(_keywords(clause_text, min_len=4))
            moe_kws = set(_keywords(moe_text, min_len=4))
            overlap = clause_kws & moe_kws
            
            if len(overlap) >= 2:
                return True, "Permission contradiction: regulation allows this, but MOE prohibits it"
    
    # Check for frequency contradictions (annual vs biennial, etc.)
    frequency_map = {
        'annual': 1, 'yearly': 1,
        'biennial': 2, 'biyearly': 2,
        'quarterly': 0.25, 'monthly': 1/12,
        'weekly': 1/52, 'daily': 1/365,
    }
    
    clause_freq = None
    moe_freq = None
    
    for freq_word, freq_val in frequency_map.items():
        if freq_word in clause_lower:
            clause_freq = (freq_word, freq_val)
        if freq_word in moe_lower:
            moe_freq = (freq_word, freq_val)
    
    if clause_freq and moe_freq and clause_freq[1] != moe_freq[1]:
        # Check if they're about the same topic
        clause_kws = set(_keywords(clause_text, min_len=4))
        moe_kws = set(_keywords(moe_text, min_len=4))
        overlap = clause_kws & moe_kws
        
        if len(overlap) >= 2:
            return True, f"Frequency contradiction: regulation requires {clause_freq[0]}, but MOE specifies {moe_freq[0]}"
    
    # No contradiction detected
    return False, ""


def _tfidf_fallback(corpus: List[str]) -> np.ndarray:
    """Compute TF-IDF matrix (rows = docs) using a lightweight numpy implementation.

    Returns numpy array shape (n_docs, n_terms)
    """
    tokenized = [_tokenize(d) for d in corpus]
    vocab = {}
    for doc in tokenized:
        for t in doc:
            if t not in vocab:
                vocab[t] = len(vocab)

    n_docs = len(tokenized)
    n_terms = len(vocab)
    if n_terms == 0:
        return np.zeros((n_docs, 0), dtype=float)

    tf = np.zeros((n_docs, n_terms), dtype=float)
    df = np.zeros((n_terms,), dtype=float)
    for i, doc in enumerate(tokenized):
        counts = {}
        for t in doc:
            idx = vocab[t]
            counts[idx] = counts.get(idx, 0) + 1
        for idx, c in counts.items():
            tf[i, idx] = c / len(doc)
            df[idx] += 1

    idf = np.log((1.0 + n_docs) / (1.0 + df)) + 1.0
    tfidf = tf * idf
    # normalize
    norms = np.linalg.norm(tfidf, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    tfidf = tfidf / norms
    return tfidf


def _cosine_similarities_fallback(vec0: np.ndarray, matrix: np.ndarray) -> np.ndarray:
    if matrix.shape[1] == 0:
        return np.zeros((matrix.shape[0],), dtype=float)
    sims = matrix.dot(vec0.T).flatten()
    return sims


def compare_clause_to_books(
    clause: Dict[str, Any],
    books: Dict[str, Dict[str, Any]],
    threshold: float = 0.5,
    strict: bool = False,
    gap_tolerance: int = 2,
    use_ai: bool = False,
) -> Dict[str, Any]:
    """Compare single clause to a set of book JSONs and return result per schema.

    If scikit-learn is available it will be used for TF-IDF. Otherwise a lightweight numpy fallback is used.
    If use_ai=True, will use Gemini API for contradiction detection.
    """
    from regcheck.gemini_client import detect_contradiction_with_gemini
    
    clause_text = _get_clause_text(clause)
    clause_id = clause.get("clause_id") or clause.get("id")

    # Collect candidates: each book may contain 'text', 'content', 'pages' or be a list of strings
    docs = []  # tuples (doc_id, snippet, page)
    for doc_id, book in books.items():
        if isinstance(book, dict):
            if "pages" in book and isinstance(book["pages"], list):
                for i, page in enumerate(book["pages"]):
                    snippet = page if isinstance(page, str) else str(page)
                    docs.append((doc_id, snippet, i + 1))
            elif "text" in book and isinstance(book["text"], str):
                docs.append((doc_id, book["text"], None))
            elif "content" in book and isinstance(book["content"], str):
                docs.append((doc_id, book["content"], None))
            else:
                docs.append((doc_id, str(book), None))
        else:
            docs.append((doc_id, str(book), None))

    if not docs:
        return {
            "reg_id": clause_id,
            "label": "not_allowed",
            "source_book": None,
            "source_line": None,
            "fix_suggestion": "No source books to compare against",
            "evidence_matches": [],
            "confidence": 0.0,
        }

    # Use semantic search with Gemini instead of TF-IDF for better cross-language matching
    # This works well for English regulations vs Finnish MOE
    if use_ai:
        # Prepare documents for semantic search
        candidate_sections = []
        for doc_id, snippet, page in docs:
            candidate_sections.append({
                "doc_id": doc_id,
                "page": page or 0,
                "snippet": snippet[:800]
            })
        
        # Use Gemini for semantic retrieval (handles English→Finnish)
        matches_sorted = semantic_search_with_gemini(
            clause_text, 
            candidate_sections, 
            top_k=10,  # Get top 10 most relevant sections
            live=True
        )
        
        # Add match_score field from semantic_score for compatibility
        for match in matches_sorted:
            match["match_score"] = match.get("semantic_score", 0.0)
    else:
        # Fallback to TF-IDF for non-AI mode
        corpus = [clause_text] + [d[1] for d in docs]

        if _SKLEARN_AVAILABLE:
            try:
                vectorizer = TfidfVectorizer(stop_words="english", max_features=3000)
                tfidf = vectorizer.fit_transform(corpus)
                cosine_similarities = linear_kernel(tfidf[0:1], tfidf[1:]).flatten()
            except Exception:
                # Fallback to numpy implementation if sklearn unexpectedly fails at runtime
                tfidf = _tfidf_fallback(corpus)
                cosine_similarities = _cosine_similarities_fallback(tfidf[0], tfidf[1:])
        else:
            tfidf = _tfidf_fallback(corpus)
            cosine_similarities = _cosine_similarities_fallback(tfidf[0], tfidf[1:])

        # Collect matches
        matches = []
        for i, score in enumerate(cosine_similarities):
            if not math.isfinite(score):
                continue
            doc_id, snippet, page = docs[i]
            matches.append({
                "doc_id": doc_id,
                "page": page or 0,
                "snippet": snippet[:800],
                "match_score": float(score),
            })

        matches_sorted = sorted(matches, key=lambda x: x["match_score"], reverse=True)
    
    # Check top matches for compliance issues (contradictions or gaps)
    issue_found = False
    issue_explanation = ""
    issue_match = None
    ai_confidence = 0.0
    analysis_log = []  # Store all AI analyses for transparency
    compliant_found = False  # Track if we find any compliant section
    
    if use_ai:
        # CRITICAL: Check multiple top sections before declaring a gap
        # Check top 5 sections - balance between thoroughness and speed
        num_sections_to_check = min(5, len(matches_sorted))
        
        for i, match in enumerate(matches_sorted[:num_sections_to_check], 1):
            has_issue, explanation, confidence = detect_contradiction_with_gemini(
                clause_text, match["snippet"], live=True
            )
            
            # Log this analysis
            analysis_entry = {
                "moe_section": match["doc_id"],
                "moe_page": match.get("page", 0),
                "similarity_score": match["match_score"],
                "ai_analysis": explanation,
                "issue_detected": has_issue,
                "ai_confidence": confidence
            }
            analysis_log.append(analysis_entry)
            
            # If we find a section that DOES address the regulation (no issue), mark as compliant
            if not has_issue and confidence > 0.6:
                compliant_found = True
                issue_found = False
                issue_explanation = "Regulation is addressed in MOE"
                issue_match = match
                ai_confidence = confidence
                # STOP here - we found compliance, no need to check more sections
                break
            
            # Only track issues if we haven't found compliance yet
            if has_issue and confidence > 0.5:
                # Store this as potential issue, but keep checking other sections
                if not issue_found or confidence > ai_confidence:
                    issue_found = True
                    issue_explanation = explanation
                    issue_match = match
                    ai_confidence = confidence
    else:
        # Use pattern-based contradiction detection
        for match in matches_sorted[:5]:
            has_contradiction, explanation = _detect_contradiction(clause_text, match["snippet"])
            if has_contradiction:
                issue_found = True
                issue_explanation = explanation
                issue_match = match
                ai_confidence = 0.8  # Pattern-based confidence
                break
    
    # Label based on issue detection
    # CRITICAL: Only mark as gap if we checked all sections and found NO compliance
    if compliant_found if use_ai else False:
        # Found at least one section that addresses the regulation
        label = "allowed"
        fix = "No conflicts detected between regulation and MOE."
        best = issue_match  # Use the compliant section we found
    elif issue_found:
        # Found issues in all checked sections - this is a real gap
        label = "not_allowed"
        fix = f"COMPLIANCE ISSUE: {issue_explanation}"
        best = issue_match
    else:
        # No clear result - default to compliant
        label = "allowed"
        fix = "No conflicts detected between regulation and MOE."
        best = matches_sorted[0] if matches_sorted else None

    result = {
        "reg_id": clause_id,
        "label": label,
        "source_book": best["doc_id"] if best else None,
        "source_line": best["snippet"][:500] if best else None,  # Truncate for readability
        "fix_suggestion": fix,
        "evidence_matches": matches_sorted[:5],
        "confidence": ai_confidence if (issue_found or compliant_found) else (best["match_score"] if best else 0.0),
        "issue": issue_explanation if issue_found else None,
    }
    
    # Add detailed AI analysis log if available
    if analysis_log:
        result["ai_analysis_log"] = analysis_log
    
    return result


def compare_with_gemini(
    clause: Dict[str, Any],
    books: Dict[str, Dict[str, Any]],
    base_result: Dict[str, Any],
    top_k: int = 3,
    model: str = "gemini-small",
    batch_size: int = 10,
    snippet_tokens: int = 40,
    live: bool = False,
    strict: bool = False,
    gap_tolerance: int = 2,
) -> Dict[str, Any]:
    """Take the base TF-IDF result and rerank the top_k candidates using Gemini.

    This function prepares candidates, calls the gemini client (mock or live), then combines scores.
    The combination strategy is a weighted average: final_score = 0.6*gemini + 0.4*tfidf
    """
    from regcheck.gemini_client import score_candidates_with_gemini

    clause_text = _get_clause_text(clause)
    candidates = base_result.get("evidence_matches", [])[:top_k]
    if not candidates:
        return base_result

    # Prepare list for gemini client
    gemini_input = []
    for c in candidates:
        gemini_input.append({"doc_id": c["doc_id"], "page": c.get("page", 0), "snippet": c.get("snippet", "")})

    scored = score_candidates_with_gemini(clause_text, gemini_input, model=model, batch_size=batch_size,
                                         max_tokens_per_snippet=snippet_tokens, live=live)

    # Combine scores
    combined = []
    for i, orig in enumerate(candidates):
        g = scored[i]
        tfidf_score = float(orig.get("match_score", 0.0))
        gem_score = float(g.get("gemini_score", 0.0))
        final_score = 0.4 * tfidf_score + 0.6 * gem_score
        combined.append({
            "doc_id": orig.get("doc_id"),
            "page": orig.get("page", 0),
            "snippet": orig.get("snippet"),
            "tfidf": tfidf_score,
            "gemini": gem_score,
            "final_score": final_score,
            "gemini_explanation": g.get("gemini_explanation", ""),
        })

    # sort by final_score
    combined_sorted = sorted(combined, key=lambda x: x["final_score"], reverse=True)
    
    # Check top matches for contradictions
    contradiction_found = False
    contradiction_explanation = ""
    best = None
    
    for candidate in combined_sorted[:5]:
        has_contradiction, explanation = _detect_contradiction(clause_text, candidate["snippet"])
        if has_contradiction:
            contradiction_found = True
            contradiction_explanation = explanation
            best = candidate
            break
    
    if not best:
        best = combined_sorted[0]
    
    # Label based on contradiction detection
    if contradiction_found:
        label = "not_allowed"
        fix_suggestion = f"CONFLICT DETECTED: {contradiction_explanation}"
    else:
        label = "allowed"
        fix_suggestion = "No conflicts detected between regulation and MOE."

    # Update result
    res = {
        "reg_id": base_result.get("reg_id"),
        "label": label,
        "source_book": best["doc_id"],
        "source_line": best["snippet"],
        "fix_suggestion": fix_suggestion,
        "evidence_matches": combined_sorted,
        "confidence": best["final_score"],
        "contradiction": contradiction_explanation if contradiction_found else None,
    }
    return res
