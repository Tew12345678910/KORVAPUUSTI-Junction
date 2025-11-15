// Quick script to fix audit data using Supabase client
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixAudits() {
  console.log("🔍 Checking current audits table schema...");

  // First, let's see what columns actually exist
  const { data: existingAudits, error: fetchError } = await supabase
    .from("audits")
    .select("*")
    .limit(1);

  if (fetchError) {
    console.log("Fetch error (might be empty):", fetchError.message);
  } else {
    console.log(
      "Existing audit structure:",
      existingAudits[0] || "No audits found"
    );
  }

  console.log("\n🔄 Deleting old audit data...");

  // Delete all existing audits
  const { error: deleteError } = await supabase
    .from("audits")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

  if (deleteError) {
    console.error("Error deleting audits:", deleteError);
  } else {
    console.log("✅ Old data deleted");
  }

  console.log("📦 Inserting fresh seed data...");

  // Try minimal insert first to see what works
  const { data, error } = await supabase
    .from("audits")
    .insert([
      {
        id: "AUD-2024-001",
        user_id: "d36b73a8-5689-45c7-b9d6-89092235fed6",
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
    ])
    .select();

  if (error) {
    console.error("❌ Error inserting audits:", error);
    console.log(
      "\n💡 The database schema might be different. Trying alternative...\n"
    );

    // Try without audit_type
    const { data: data2, error: error2 } = await supabase.rpc("raw_sql", {
      query: `
        INSERT INTO audits (user_id, title, organization, audit_type, status, start_date)
        VALUES 
        ('d36b73a8-5689-45c7-b9d6-89092235fed6'::uuid, 'Test Audit', 'Test Org', 'Part-145', 'draft', '2024-11-01')
        RETURNING *;
      `,
    });

    if (error2) {
      console.error("Alternative also failed:", error2);
    } else {
      console.log("✅ Alternative succeeded:", data2);
    }
    return;
  }

  // If first insert worked, insert the rest
  const { data: moreData, error: moreError } = await supabase
    .from("audits")
    .insert([
      {
        id: "AUD-2024-002",
        user_id: "d36b73a8-5689-45c7-b9d6-89092235fed6",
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
        user_id: "d36b73a8-5689-45c7-b9d6-89092235fed6",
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

  if (moreError) {
    console.error("Error inserting additional audits:", moreError);
  }

  console.log("✅ Successfully inserted audits");
  console.log(
    "📊 Total audits created:",
    (data?.length || 0) + (moreData?.length || 0)
  );
}

fixAudits();
