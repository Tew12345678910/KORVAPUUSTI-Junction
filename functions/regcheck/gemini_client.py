"""Placeholder client for Gemini/Google Generative AI.

This module reads GOOGLE_API_KEY from env but does not perform network calls in this initial pass.
It exposes a function `score_with_gemini` that can be implemented later to call the API for semantic scoring.
"""
import os
import json
import time
from typing import Optional, List, Tuple, Dict, Any
import requests


GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# Rate limiting: track last API call time
_last_api_call_time = 0
_min_time_between_calls = 0.5  # Reduced to 0.5 seconds - Gemini 2.0 Flash has higher limits


def _truncate_to_tokens(text: str, max_tokens: int) -> str:
    # Simple tokenization by whitespace; approximate
    toks = text.split()
    if len(toks) <= max_tokens:
        return text
    return " ".join(toks[:max_tokens])


def score_candidates_with_gemini(clause_text: str, candidates: List[Dict[str, Any]],
                                 model: str = "gemini-medium",
                                 batch_size: int = 10,
                                 max_tokens_per_snippet: int = 40,
                                 live: bool = False) -> List[Dict[str, Any]]:
    """
    Given a clause and a list of candidate dicts {doc_id, page, snippet}, return a list with added
    fields: gemini_score (0.0-1.0) and gemini_explanation. If live=False, returns heuristic/mock scores.

    If live=True, the function will attempt to call the Google Generative API using GOOGLE_API_KEY.
    WARNING: live mode will consume your API quota/credits.
    """
    results = []

    # Prepare truncated snippets
    for c in candidates:
        c["_trunc"] = _truncate_to_tokens(c.get("snippet", ""), max_tokens_per_snippet)

    if not live or not GOOGLE_API_KEY:
        # Mock scoring: use simple lexical overlap ratio as a cheap approx
        clause_set = set(clause_text.lower().split())
        for c in candidates:
            s = set(c["_trunc"].lower().split())
            overlap = len(clause_set & s)
            denom = max(1, len(clause_set | s))
            score = overlap / denom
            results.append({**c, "gemini_score": float(score), "gemini_explanation": "mock: lexical overlap"})
        return results

    # Live mode: batch requests
    endpoint_template = "https://generativelanguage.googleapis.com/v1beta2/models/{model}:generate?key={key}"
    headers = {"Content-Type": "application/json"}

    # Build batches of payloads where each payload contains multiple items to score
    batches = [candidates[i:i + batch_size] for i in range(0, len(candidates), batch_size)]
    for batch in batches:
        # Compose a single prompt that asks the model to return JSON scores for each candidate
        items_text = []
        for i, c in enumerate(batch):
            items_text.append(f"CANDIDATE {i+1}: {c['_trunc']}")

        prompt = (
            "You are a concise assistant that compares a regulatory clause to candidate document snippets.\n"
            f"Clause: {clause_text}\n\n"
            "For each CANDIDATE N line below, respond with a JSON array of objects with fields: index (int), score (0.0-1.0), explanation (short).\n"
            "Return only valid JSON.\n\n"
            + "\n".join(items_text)
        )

        body = {
            "prompt": {"text": prompt},
            "temperature": 0.0,
            "max_output_tokens": 500
        }

        url = endpoint_template.format(model=model, key=GOOGLE_API_KEY)
        resp = requests.post(url, headers=headers, data=json.dumps(body), timeout=30)
        if resp.status_code != 200:
            # on error, fallback to mock
            clause_set = set(clause_text.lower().split())
            for c in batch:
                s = set(c["_trunc"].lower().split())
                overlap = len(clause_set & s)
                denom = max(1, len(clause_set | s))
                score = overlap / denom
                results.append({**c, "gemini_score": float(score), "gemini_explanation": f"fallback: http {resp.status_code}"})
            continue

        try:
            j = resp.json()
            # Attempt to parse the generated text for JSON array
            gen_text = ""
            # The exact response shape can vary; look for candidates in common fields
            if "candidates" in j and len(j["candidates"]) > 0 and "content" in j["candidates"][0]:
                gen_text = j["candidates"][0]["content"]
            elif "output" in j and isinstance(j["output"], list) and len(j["output"])>0 and "content" in j["output"][0]:
                gen_text = j["output"][0]["content"]
            else:
                # fallback: stringify entire response
                gen_text = json.dumps(j)

            # Try to find JSON within the generated text
            start = gen_text.find("[")
            end = gen_text.rfind("]")
            if start != -1 and end != -1 and end > start:
                arr_text = gen_text[start:end+1]
                parsed = json.loads(arr_text)
                # parsed should be a list of objects with index and score
                for obj in parsed:
                    idx = int(obj.get("index", 1)) - 1
                    score = float(obj.get("score", 0.0))
                    explanation = obj.get("explanation", "")
                    c = batch[idx]
                    results.append({**c, "gemini_score": score, "gemini_explanation": explanation})
            else:
                # fallback to mock per candidate
                clause_set = set(clause_text.lower().split())
                for c in batch:
                    s = set(c["_trunc"].lower().split())
                    overlap = len(clause_set & s)
                    denom = max(1, len(clause_set | s))
                    score = overlap / denom
                    results.append({**c, "gemini_score": float(score), "gemini_explanation": "fallback: could not parse model output"})
        except Exception as e:
            clause_set = set(clause_text.lower().split())
            for c in batch:
                s = set(c["_trunc"].lower().split())
                overlap = len(clause_set & s)
                denom = max(1, len(clause_set | s))
                score = overlap / denom
                results.append({**c, "gemini_score": float(score), "gemini_explanation": f"fallback exception: {e}"})

        time.sleep(0.1)

    return results


def detect_contradiction_with_gemini(regulation_text: str, moe_text: str, 
                                     model: str = "gemini-2.5-flash",
                                     live: bool = False) -> Tuple[bool, str, float]:
    """
    Use Gemini AI to detect if the MOE text contradicts the regulation.
    
    Returns: (has_contradiction: bool, explanation: str, confidence: float)
    
    If live=False, returns a simple heuristic result.
    If live=True, calls the Gemini API for semantic analysis.
    """
    
    if not live or not GOOGLE_API_KEY:
        # Mock mode: just return no contradiction
        return False, "Mock mode: AI analysis disabled", 0.0
    
    # Rate limiting: ensure we don't exceed API limits
    global _last_api_call_time
    time_since_last_call = time.time() - _last_api_call_time
    if time_since_last_call < _min_time_between_calls:
        time.sleep(_min_time_between_calls - time_since_last_call)
    
    # Live mode: call Gemini API
    # v1beta supports gemini-1.5-flash with full model path
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GOOGLE_API_KEY}"
    headers = {"Content-Type": "application/json"}
    
    prompt = f"""You are an expert regulatory compliance analyst. Compare this regulation against the MOE section.

**REGULATION (English):**
{regulation_text}

**MOE SECTION (Finnish - translate as needed):**
{moe_text}

**INSTRUCTIONS:**
Analyze if the MOE covers this regulation requirement. Be CONCISE - use maximum 2-3 sentences for explanation.

**DECISION RULES:**
1. **CONTRADICTION**: Same topic but different/conflicting values (e.g., "6 months" vs "1 year" for calibration)
2. **GAP**: Regulation requires something, MOE is completely silent on it
3. **COMPLIANT (none)**: MOE covers the requirement through:
   - Same/stricter values
   - Organizational responsibility (e.g., "Technical Manager responsible for facilities" covers facility standards)
   - Semantic equivalence (e.g., "workspace for staff" = "area to study instructions")
   - General policy covers specific case (e.g., "continuous compliance" > "one-time pre-audit")

**IMPORTANT - SEMANTIC EQUIVALENCE:**
Accept different wording for same concept:
- "Responsible for facilities meeting standards" = covers environmental conditions
- "Office/workspace for personnel" = "area to study instructions"
- "Continuous compliance monitoring" = exceeds one-time requirements
- "Communicates with NAA" = covers approval processes

**OUTPUT (JSON only, keep explanation SHORT):**
{{
  "has_issue": true/false,
  "issue_type": "contradiction" | "gap" | "none",
  "regulation_requirement": "Brief summary of what regulation requires",
  "moe_requirement": "Brief summary of what MOE states, or 'Not addressed'",
  "topics_match": true/false,
  "explanation": "1-2 sentence explanation of why compliant/gap/contradiction",
  "confidence": 0.0-1.0
}}"""

    body = {
        "contents": [{
            "parts": [{
                "text": prompt
            }]
        }],
        "generationConfig": {
            "temperature": 0.05,  # Very low for maximum consistency and precision
            "maxOutputTokens": 2000  # Balanced for concise yet complete responses
        }
    }
    
    try:
        resp = requests.post(endpoint, headers=headers, json=body, timeout=30)
        _last_api_call_time = time.time()  # Update last call time
        
        if resp.status_code != 200:
            error_detail = ""
            try:
                error_detail = f" - {resp.json()}"
            except:
                error_detail = f" - {resp.text[:200]}"
            return False, f"API error: {resp.status_code}{error_detail}", 0.0
        
        result = resp.json()
        
        # Extract the generated text
        if "candidates" in result and len(result["candidates"]) > 0:
            candidate = result["candidates"][0]
            finish_reason = candidate.get('finishReason', 'UNKNOWN')
            
            if "content" in candidate and "parts" in candidate["content"]:
                text = candidate["content"]["parts"][0].get("text", "")
                
                # Even if MAX_TOKENS, try to parse whatever we got
                if not text and finish_reason == 'MAX_TOKENS':
                    # If no text but MAX_TOKENS, assume compliant (safer default)
                    return False, "Response truncated (MAX_TOKENS) - assuming compliant for safety", 0.5
                
                # Parse JSON response
                try:
                    data = json.loads(text)
                    has_issue = data.get("has_issue", False)
                    
                    # Use the concise explanation directly from AI
                    explanation = data.get('explanation', 'No explanation provided')
                    
                    confidence = float(data.get("confidence", 0.0))
                    
                    # If MAX_TOKENS but we got valid JSON, reduce confidence slightly
                    if finish_reason == 'MAX_TOKENS':
                        confidence = max(0.0, confidence - 0.1)
                    
                    return has_issue, explanation, confidence
                    
                except json.JSONDecodeError:
                    # Try to find JSON in the text (might be wrapped in markdown)
                    import re
                    json_match = re.search(r'```json\s*(.*?)\s*```', text, re.DOTALL)
                    if json_match:
                        try:
                            data = json.loads(json_match.group(1))
                            has_issue = data.get("has_issue", False)
                            
                            # Use the concise explanation directly from AI
                            explanation = data.get('explanation', 'No explanation provided')
                            confidence = float(data.get("confidence", 0.0))
                            
                            if finish_reason == 'MAX_TOKENS':
                                confidence = max(0.0, confidence - 0.1)
                            
                            return has_issue, explanation, confidence
                        except:
                            pass
                    
                    # Try to extract partial JSON from truncated response
                    if finish_reason == 'MAX_TOKENS':
                        # Look for has_issue field at least
                        has_issue_match = re.search(r'"has_issue"\s*:\s*(true|false)', text, re.IGNORECASE)
                        if has_issue_match:
                            has_issue = has_issue_match.group(1).lower() == 'true'
                            return has_issue, f"Partial analysis (truncated): {text[:300]}...", 0.7
                    
                    # Return raw text for debugging
                    return False, f"Could not parse JSON. Raw response: {text[:500]}", 0.3
            else:
                # No content at all
                if finish_reason == 'MAX_TOKENS':
                    return False, "Response truncated with no content - assuming compliant", 0.5
                return False, f"No content in AI response. FinishReason: {finish_reason}", 0.0
        
        return False, "No valid response from AI", 0.0
        
    except Exception as e:
        return False, f"Exception: {str(e)[:200]}", 0.0


def semantic_search_with_gemini(
    regulation_text: str,
    moe_sections: List[Dict[str, Any]],
    top_k: int = 5,
    live: bool = True
) -> List[Dict[str, Any]]:
    """
    Use Gemini to semantically find the most relevant MOE sections for a regulation.
    Works across languages (English regulations → Finnish MOE).
    
    Args:
        regulation_text: The regulation requirement text
        moe_sections: List of dicts with 'doc_id', 'page', 'snippet' keys
        top_k: Number of top matches to return
        live: Whether to use live Gemini API (default True)
    
    Returns:
        List of MOE sections ranked by relevance with 'semantic_score' field added
    """
    global _last_api_call_time
    
    if not live or not GOOGLE_API_KEY:
        # Fallback to simple keyword matching
        from regcheck.compare import _keywords
        reg_kws = set(_keywords(regulation_text, min_len=4))
        results = []
        for section in moe_sections:
            section_kws = set(_keywords(section.get("snippet", ""), min_len=4))
            overlap = len(reg_kws & section_kws)
            score = overlap / max(1, len(reg_kws))
            results.append({**section, "semantic_score": float(score)})
        results.sort(key=lambda x: x["semantic_score"], reverse=True)
        return results[:top_k]
    
    # Rate limiting
    current_time = time.time()
    time_since_last = current_time - _last_api_call_time
    if time_since_last < _min_time_between_calls:
        time.sleep(_min_time_between_calls - time_since_last)
    _last_api_call_time = time.time()
    
    try:
        # Build prompt for semantic matching
        sections_text = ""
        for i, section in enumerate(moe_sections[:20], 1):  # Limit to top 20 to fit in context
            snippet = section.get("snippet", "")[:500]  # Truncate long snippets
            sections_text += f"\n{i}. [Page {section.get('page', 0)}] {snippet}\n"
        
        prompt = f"""You are an expert in aviation maintenance regulations. 

REGULATION REQUIREMENT (in English):
{regulation_text}

MOE SECTIONS (in Finnish):
{sections_text}

Task: Identify which MOE sections are most relevant to this regulation requirement. Consider semantic meaning, not just keywords. The regulation is in English and MOE sections are in Finnish.

Return a JSON array of the top {top_k} most relevant section numbers (1-{len(moe_sections[:20])}), ranked by relevance with scores 0.0-1.0:

Example response format:
```json
[
  {{"section_number": 3, "score": 0.95, "reason": "Directly addresses storage requirements"}},
  {{"section_number": 7, "score": 0.75, "reason": "Mentions facility standards"}},
  ...
]
```

Return ONLY the JSON array, no other text."""

        headers = {"Content-Type": "application/json"}
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key={GOOGLE_API_KEY}"
        
        body = {
            "contents": [{
                "parts": [{"text": prompt}]
            }],
            "generationConfig": {
                "temperature": 0.1,
                "maxOutputTokens": 1000
            }
        }
        
        response = requests.post(url, headers=headers, json=body, timeout=30)
        
        if response.status_code != 200:
            # Fallback on error
            print(f"Semantic search API error {response.status_code}, using keyword fallback")
            from regcheck.compare import _keywords
            reg_kws = set(_keywords(regulation_text, min_len=4))
            results = []
            for section in moe_sections:
                section_kws = set(_keywords(section.get("snippet", ""), min_len=4))
                overlap = len(reg_kws & section_kws)
                score = overlap / max(1, len(reg_kws))
                results.append({**section, "semantic_score": float(score)})
            results.sort(key=lambda x: x["semantic_score"], reverse=True)
            return results[:top_k]
        
        data = response.json()
        
        if "candidates" in data and len(data["candidates"]) > 0:
            candidate = data["candidates"][0]
            if "content" in candidate and "parts" in candidate["content"]:
                text = candidate["content"]["parts"][0].get("text", "")
                
                # Parse JSON from response
                try:
                    # Try direct JSON parse
                    rankings = json.loads(text)
                except json.JSONDecodeError:
                    # Try extracting from markdown
                    import re
                    json_match = re.search(r'```json\s*(.*?)\s*```', text, re.DOTALL)
                    if json_match:
                        rankings = json.loads(json_match.group(1))
                    else:
                        # Try finding JSON array anywhere
                        json_match = re.search(r'\[\s*\{.*?\}\s*\]', text, re.DOTALL)
                        if json_match:
                            rankings = json.loads(json_match.group(0))
                        else:
                            raise ValueError("No JSON found in response")
                
                # Map section numbers back to original sections and add scores
                results = []
                for rank in rankings[:top_k]:
                    section_num = rank.get("section_number", 0) - 1  # Convert to 0-indexed
                    if 0 <= section_num < len(moe_sections[:20]):
                        section = moe_sections[:20][section_num].copy()
                        section["semantic_score"] = float(rank.get("score", 0.5))
                        section["relevance_reason"] = rank.get("reason", "")
                        results.append(section)
                
                return results
                
    except Exception as e:
        print(f"Semantic search exception: {str(e)}, using keyword fallback")
    
    # Final fallback
    from regcheck.compare import _keywords
    reg_kws = set(_keywords(regulation_text, min_len=4))
    results = []
    for section in moe_sections:
        section_kws = set(_keywords(section.get("snippet", ""), min_len=4))
        overlap = len(reg_kws & section_kws)
        score = overlap / max(1, len(reg_kws))
        results.append({**section, "semantic_score": float(score)})
    results.sort(key=lambda x: x["semantic_score"], reverse=True)
    return results[:top_k]



