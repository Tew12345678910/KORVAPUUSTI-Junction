def assess_requirements(requirement_ids, pages_info):
    # Dummy implementation, later replace with actual AI call
    findings = []
    for req_id in requirement_ids:
        # Example: flag first word on first page
        if pages_info:
            first_span = pages_info[0]["spans"][0]
            findings.append({
                "requirement_id": req_id,
                "issue_type": "Example issue",
                "severity": "high",
                "page_number": pages_info[0]["page_number"],
                "char_start": first_span["start"],
                "char_end": first_span["end"],
                "bboxes": [first_span["bbox"]],
                "excerpt": first_span["text"]
            })
    return findings
