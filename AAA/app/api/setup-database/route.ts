import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export async function POST() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Missing Supabase credentials in environment variables" },
        { status: 500 }
      );
    }

    // Create admin client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Read schema file
    const schemaPath = path.join(process.cwd(), "supabase-schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    // Split into individual statements
    const statements = schema
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith("--"));

    // Execute each statement
    const results = [];
    for (const statement of statements) {
      try {
        // Use a simple query execution approach
        const { error } = await supabase.rpc("exec_sql", {
          sql: statement + ";",
        });

        if (error && !error.message.includes("already exists")) {
          results.push({
            statement: statement.substring(0, 50),
            error: error.message,
          });
        } else {
          results.push({
            statement: statement.substring(0, 50),
            success: true,
          });
        }
      } catch (err) {
        results.push({
          statement: statement.substring(0, 50),
          error: (err as Error).message,
        });
      }
    }

    // Check if tables were created
    const { error: profilesError } = await supabase
      .from("profiles")
      .select("count")
      .limit(0);

    const { error: auditsError } = await supabase
      .from("audits")
      .select("count")
      .limit(0);

    const tablesCreated = !profilesError && !auditsError;

    return NextResponse.json({
      success: tablesCreated,
      message: tablesCreated
        ? "Database schema created successfully!"
        : "Schema execution completed, but tables may need verification",
      results,
      tablesCreated,
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
