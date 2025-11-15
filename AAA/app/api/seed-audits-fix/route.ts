import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Delete existing audits for this user
    await supabase.from("audits").delete().eq("user_id", user.id);

    // Insert seed data
    const { data, error } = await supabase
      .from("audits")
      .insert([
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
        },
        {
          id: "AUD-2024-002",
          user_id: user.id,
          title: "Q4 Maintenance Organization Audit",
          organization_name: "Helsinki Aircraft Maintenance",
          regulation_name: "Part-145 (2024)",
          moe_version: "v1.8",
          status: "completed",
          start_date: "2024-10-15",
          end_date: "2024-10-20",
          total_clauses: 195,
          compliant_clauses: 180,
          partial_clauses: 10,
          missing_clauses: 3,
          inconclusive_clauses: 2,
          coverage_percentage: 92.31,
          ai_confidence_level: 88.5,
        },
        {
          id: "AUD-2024-003",
          user_id: user.id,
          title: "Initial Certification Audit",
          organization_name: "Tampere Aerospace Ltd",
          regulation_name: "Part-145 (2023)",
          moe_version: "v1.0",
          status: "draft",
          start_date: "2024-11-15",
          total_clauses: 180,
          compliant_clauses: 0,
          partial_clauses: 0,
          missing_clauses: 0,
          inconclusive_clauses: 180,
          coverage_percentage: 0,
          ai_confidence_level: 0,
        },
      ])
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      count: data.length,
      audits: data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
