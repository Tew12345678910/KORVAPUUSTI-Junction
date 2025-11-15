import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * API Route: Process PDF Audit and Store Findings
 *
 * This endpoint receives PDF audit findings from the backend API
 * and stores them in the audit_clauses table with highlight data
 * and regulation references.
 *
 * POST /api/audits/process-pdf-findings
 */

interface PDFAuditFinding {
  requirement_id: string; // Maps to clause_id (e.g., "145.A.25(d)")
  issue_type: "gap" | "contradiction" | "none";
  severity: "high" | "medium" | "low" | "info";
  page_number: number;
  section_id: string;
  section_title: string;
  char_start: number;
  char_end: number;
  excerpt: string;
  ai_explanation: string;
  confidence: number; // 0-1
  has_issue: boolean;
  is_compliant: boolean;
  semantic_score: number; // 0-1
}

interface RequestBody {
  auditId: string;
  findings: PDFAuditFinding[];
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: RequestBody = await request.json();
    const { auditId, findings } = body;

    if (!auditId || !findings || !Array.isArray(findings)) {
      return NextResponse.json(
        { error: "Invalid request body. Required: auditId, findings[]" },
        { status: 400 }
      );
    }

    // Verify audit exists and belongs to user
    const { data: audit, error: auditError } = await supabase
      .from("audits")
      .select("id, user_id")
      .eq("id", auditId)
      .single();

    if (auditError || !audit) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }

    if (audit.user_id !== user.id) {
      return NextResponse.json(
        { error: "Forbidden: You don't own this audit" },
        { status: 403 }
      );
    }

    // Process each finding and prepare for insertion
    const auditClausesToInsert = await Promise.all(
      findings.map(async (finding) => {
        // Fetch regulation reference for this clause
        const { data: regulation } = await supabase
          .from("regulations")
          .select("id, title, text, section")
          .eq("id", finding.requirement_id)
          .single();

        // Build regulation references array
        const regulationReferences = regulation
          ? [
              {
                regulationId: regulation.id,
                title: regulation.title,
                clause: regulation.section || regulation.id,
                description: regulation.text.substring(0, 200) + "...",
                link: `/regulations/${regulation.id}`,
              },
            ]
          : [];

        // Determine status based on compliance
        let status: "Compliant" | "Partial" | "Missing" | "Inconclusive" =
          "Inconclusive";
        if (finding.is_compliant) {
          status = "Compliant";
        } else if (finding.issue_type === "gap") {
          status = "Missing";
        } else if (finding.issue_type === "contradiction") {
          status = "Partial";
        }

        // Capitalize severity
        const severity = (finding.severity.charAt(0).toUpperCase() +
          finding.severity.slice(1)) as "High" | "Medium" | "Low" | "Info";

        // Generate highlight data
        const highlightData = {
          highlightId: `h-${finding.requirement_id}-p${finding.page_number}`,
          searchText: finding.excerpt.substring(0, 100).trim(),
          occurrenceIndex: 0, // First occurrence by default
        };

        return {
          audit_id: auditId,
          clause_id: finding.requirement_id,
          clause_reference: finding.requirement_id,

          // Issue data
          issue_type: finding.issue_type,
          severity: severity,
          status: status,

          // Document location
          page_number: finding.page_number,
          section_id: finding.section_id,
          section_title: finding.section_title,
          char_start: finding.char_start,
          char_end: finding.char_end,
          excerpt: finding.excerpt,

          // AI analysis
          ai_explanation: finding.ai_explanation,
          confidence: finding.confidence,
          semantic_score: finding.semantic_score,

          // Status flags
          has_issue: finding.has_issue,
          is_compliant: finding.is_compliant,
          findings_count: finding.has_issue ? 1 : 0,

          // JSON data
          highlight_data: highlightData,
          regulation_references: regulationReferences,

          // Legacy compatibility
          confidence_level: finding.confidence * 100, // Convert 0-1 to 0-100
          regulation_text: regulation?.text || null,
          linked_moe_sections: finding.section_id ? [finding.section_id] : [],
        };
      })
    );

    // Insert audit clauses
    const { data: insertedClauses, error: insertError } = await supabase
      .from("audit_clauses")
      .insert(auditClausesToInsert)
      .select();

    if (insertError) {
      console.error("Error inserting audit clauses:", insertError);
      return NextResponse.json(
        { error: "Failed to store findings", details: insertError },
        { status: 500 }
      );
    }

    // Update audit metrics
    const totalClauses = insertedClauses.length;
    const compliantClauses = insertedClauses.filter(
      (c) => c.status === "Compliant"
    ).length;
    const partialClauses = insertedClauses.filter(
      (c) => c.status === "Partial"
    ).length;
    const missingClauses = insertedClauses.filter(
      (c) => c.status === "Missing"
    ).length;
    const inconclusiveClauses = insertedClauses.filter(
      (c) => c.status === "Inconclusive"
    ).length;

    const coveragePercentage =
      totalClauses > 0
        ? ((compliantClauses + partialClauses) / totalClauses) * 100
        : 0;

    const avgConfidence =
      findings.reduce((sum, f) => sum + f.confidence, 0) / findings.length;

    await supabase
      .from("audits")
      .update({
        total_clauses: totalClauses,
        compliant_clauses: compliantClauses,
        partial_clauses: partialClauses,
        missing_clauses: missingClauses,
        inconclusive_clauses: inconclusiveClauses,
        coverage_percentage: coveragePercentage,
        ai_confidence_level: avgConfidence * 100,
        status: "completed",
      })
      .eq("id", auditId);

    return NextResponse.json({
      success: true,
      message: "PDF audit findings processed successfully",
      data: {
        auditId: auditId,
        totalFindings: insertedClauses.length,
        compliant: compliantClauses,
        partial: partialClauses,
        missing: missingClauses,
        inconclusive: inconclusiveClauses,
        coveragePercentage: coveragePercentage.toFixed(2),
        avgConfidence: (avgConfidence * 100).toFixed(2),
      },
    });
  } catch (error) {
    console.error("Error processing PDF audit findings:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}

/**
 * GET: Retrieve audit findings with highlights
 *
 * GET /api/audits/process-pdf-findings?auditId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const auditId = searchParams.get("auditId");

    if (!auditId) {
      return NextResponse.json(
        { error: "auditId query parameter required" },
        { status: 400 }
      );
    }

    // Use the view for optimized query
    const { data: findings, error } = await supabase
      .from("audit_findings_with_highlights")
      .select("*")
      .eq("audit_id", auditId)
      .order("page_number", { ascending: true });

    if (error) {
      console.error("Error fetching findings:", error);
      return NextResponse.json(
        { error: "Failed to fetch findings", details: error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      auditId: auditId,
      findings: findings || [],
      totalFindings: findings?.length || 0,
    });
  } catch (error) {
    console.error("Error fetching audit findings:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}
