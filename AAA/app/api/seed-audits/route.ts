import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient();

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Mock audit data
    const mockAudits = [
      {
        id: "AUD-2024-001",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Nordic Aviation Services Oy",
        regulation_name: "Part-145 (2024)",
        moe_version: "v2.3",
        status: "in_progress",
        start_date: "2024-11-01",
        total_clauses: 200,
        compliant_clauses: 156,
        partial_clauses: 28,
        missing_clauses: 12,
        inconclusive_clauses: 4,
        coverage_percentage: 78.0,
        ai_confidence_level: 82.0,
        updated_at: "2024-11-14T00:00:00Z",
      },
      {
        id: "AUD-2024-002",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Helsinki Aircraft Maintenance",
        regulation_name: "Part-145 (2024)",
        moe_version: "v1.8",
        status: "completed",
        start_date: "2024-10-15",
        total_clauses: 195,
        compliant_clauses: 168,
        partial_clauses: 20,
        missing_clauses: 5,
        inconclusive_clauses: 2,
        coverage_percentage: 86.15,
        ai_confidence_level: 88.5,
        updated_at: "2024-11-10T00:00:00Z",
      },
      {
        id: "AUD-2024-003",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Finnair Technical Services",
        regulation_name: "Part-145 (2024)",
        moe_version: "v3.1",
        status: "in_progress",
        start_date: "2024-11-05",
        total_clauses: 210,
        compliant_clauses: 170,
        partial_clauses: 25,
        missing_clauses: 10,
        inconclusive_clauses: 5,
        coverage_percentage: 81.0,
        ai_confidence_level: 85.0,
        updated_at: "2024-11-13T00:00:00Z",
      },
      {
        id: "AUD-2024-004",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Turku Aerospace Solutions",
        regulation_name: "Part-145 (2024)",
        moe_version: "v2.1",
        status: "in_progress",
        start_date: "2024-10-28",
        total_clauses: 198,
        compliant_clauses: 145,
        partial_clauses: 35,
        missing_clauses: 15,
        inconclusive_clauses: 3,
        coverage_percentage: 73.23,
        ai_confidence_level: 79.0,
        updated_at: "2024-11-12T00:00:00Z",
      },
      {
        id: "AUD-2024-005",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Scandinavian MRO Ltd",
        regulation_name: "Part-145 (2024)",
        moe_version: "v1.5",
        status: "completed",
        start_date: "2024-10-01",
        total_clauses: 190,
        compliant_clauses: 175,
        partial_clauses: 12,
        missing_clauses: 2,
        inconclusive_clauses: 1,
        coverage_percentage: 92.11,
        ai_confidence_level: 91.0,
        updated_at: "2024-11-09T00:00:00Z",
      },
      {
        id: "AUD-2024-006",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Baltic Aviation Center",
        regulation_name: "Part-145 (2024)",
        moe_version: "v2.7",
        status: "in_progress",
        start_date: "2024-10-20",
        total_clauses: 205,
        compliant_clauses: 160,
        partial_clauses: 30,
        missing_clauses: 12,
        inconclusive_clauses: 3,
        coverage_percentage: 78.05,
        ai_confidence_level: 83.5,
        updated_at: "2024-11-11T00:00:00Z",
      },
      {
        id: "AUD-2024-007",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Nordic Helicopter Services",
        regulation_name: "Part-145 (2024)",
        moe_version: "v1.9",
        status: "completed",
        start_date: "2024-09-25",
        total_clauses: 185,
        compliant_clauses: 165,
        partial_clauses: 15,
        missing_clauses: 3,
        inconclusive_clauses: 2,
        coverage_percentage: 89.19,
        ai_confidence_level: 87.0,
        updated_at: "2024-11-08T00:00:00Z",
      },
      {
        id: "AUD-2024-008",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Arctic Aviation Maintenance",
        regulation_name: "Part-145 (2024)",
        moe_version: "v3.0",
        status: "in_progress",
        start_date: "2024-11-03",
        total_clauses: 208,
        compliant_clauses: 162,
        partial_clauses: 32,
        missing_clauses: 11,
        inconclusive_clauses: 3,
        coverage_percentage: 77.88,
        ai_confidence_level: 81.0,
        updated_at: "2024-11-13T00:00:00Z",
      },
      {
        id: "AUD-2024-009",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Finnish Air Services",
        regulation_name: "Part-145 (2024)",
        moe_version: "v2.4",
        status: "in_progress",
        start_date: "2024-11-08",
        total_clauses: 197,
        compliant_clauses: 155,
        partial_clauses: 27,
        missing_clauses: 13,
        inconclusive_clauses: 2,
        coverage_percentage: 78.68,
        ai_confidence_level: 84.0,
        updated_at: "2024-11-14T00:00:00Z",
      },
      {
        id: "AUD-2024-010",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Lapland Aircraft Repair",
        regulation_name: "Part-145 (2024)",
        moe_version: "v1.6",
        status: "completed",
        start_date: "2024-09-15",
        total_clauses: 180,
        compliant_clauses: 170,
        partial_clauses: 8,
        missing_clauses: 1,
        inconclusive_clauses: 1,
        coverage_percentage: 94.44,
        ai_confidence_level: 92.0,
        updated_at: "2024-11-07T00:00:00Z",
      },
      {
        id: "AUD-2024-011",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Gulf of Finland MRO",
        regulation_name: "Part-145 (2024)",
        moe_version: "v2.2",
        status: "in_progress",
        start_date: "2024-10-18",
        total_clauses: 202,
        compliant_clauses: 158,
        partial_clauses: 29,
        missing_clauses: 13,
        inconclusive_clauses: 2,
        coverage_percentage: 78.22,
        ai_confidence_level: 80.5,
        updated_at: "2024-11-10T00:00:00Z",
      },
      {
        id: "AUD-2024-012",
        user_id: user.id,
        title: "Annual Part-145 Compliance Audit",
        organization_name: "Tampere Aviation Hub",
        regulation_name: "Part-145 (2024)",
        moe_version: "v1.7",
        status: "completed",
        start_date: "2024-09-10",
        total_clauses: 188,
        compliant_clauses: 172,
        partial_clauses: 13,
        missing_clauses: 2,
        inconclusive_clauses: 1,
        coverage_percentage: 91.49,
        ai_confidence_level: 90.0,
        updated_at: "2024-11-06T00:00:00Z",
      },
    ];

    // Insert audits
    const { data: auditsData, error: auditsError } = await supabase
      .from("audits")
      .upsert(mockAudits, { onConflict: "id" })
      .select();

    if (auditsError) {
      console.error("Error inserting audits:", auditsError);
      return NextResponse.json(
        { error: "Failed to seed audits", details: auditsError },
        { status: 500 }
      );
    }

    // Sample audit clauses for AUD-2024-001
    const mockAuditClauses = [
      {
        audit_id: "AUD-2024-001",
        clause_id: "145.A.30(e)",
        clause_reference: "145.A.30(e)",
        status: "Partial",
        confidence_level: 75.5,
        findings_count: 2,
        severity: "High",
        linked_moe_sections: ["Section 2.3.1", "Section 2.3.4"],
        regulation_text:
          "Certifying staff shall have recent relevant experience in accordance with the procedures specified in the MOE.",
        ai_analysis:
          "The MOE contains procedures for recent experience, but documentation shows gaps in tracking for 3 certifying staff members over the past 6 months.",
      },
      {
        audit_id: "AUD-2024-001",
        clause_id: "145.A.47(a)",
        clause_reference: "145.A.47(a)",
        status: "Missing",
        confidence_level: 82.0,
        findings_count: 3,
        severity: "High",
        linked_moe_sections: ["Section 4.1"],
        regulation_text:
          "Production planning shall ensure that all necessary tooling, equipment, materials, technical data and qualified staff are available.",
        ai_analysis:
          "Production planning procedures lack clear documentation regarding material availability verification processes.",
      },
      {
        audit_id: "AUD-2024-001",
        clause_id: "145.A.65(b)(2)",
        clause_reference: "145.A.65(b)(2)",
        status: "Compliant",
        confidence_level: 88.0,
        findings_count: 0,
        linked_moe_sections: ["Section 1.2", "Section 1.3"],
        regulation_text:
          "The safety and quality policy shall be included in the maintenance organisation exposition.",
        ai_analysis:
          "Safety and quality policy is clearly documented in MOE Section 1.2 and properly signed by accountable manager.",
      },
      {
        audit_id: "AUD-2024-001",
        clause_id: "145.A.25(c)",
        clause_reference: "145.A.25(c)",
        status: "Compliant",
        confidence_level: 92.0,
        findings_count: 0,
        linked_moe_sections: ["Section 2.1.2"],
        regulation_text:
          "Records shall be stored in a manner that ensures protection from damage, alteration and theft.",
        ai_analysis:
          "Record storage procedures meet requirements with both physical and digital backup systems in place.",
      },
      {
        audit_id: "AUD-2024-001",
        clause_id: "145.A.70(a)",
        clause_reference: "145.A.70(a)",
        status: "Partial",
        confidence_level: 78.5,
        findings_count: 1,
        severity: "Medium",
        linked_moe_sections: ["Section 6.2"],
        regulation_text:
          "The organisation shall establish a procedure to ensure that all findings are satisfactorily resolved.",
        ai_analysis:
          "Finding resolution procedure exists but lacks clear escalation timelines for overdue items.",
      },
    ];

    const { data: clausesData, error: clausesError } = await supabase
      .from("audit_clauses")
      .insert(mockAuditClauses)
      .select();

    if (clausesError) {
      console.error("Error inserting audit clauses:", clausesError);
      return NextResponse.json(
        { error: "Failed to seed audit clauses", details: clausesError },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mock audit data seeded successfully",
      audits: auditsData?.length || 0,
      clauses: clausesData?.length || 0,
    });
  } catch (error) {
    console.error("Error seeding audit data:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}
