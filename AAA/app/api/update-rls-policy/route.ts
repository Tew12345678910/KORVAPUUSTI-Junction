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

    // Note: RLS policy changes require service role key
    // This is just for documentation - actual policy should be updated via Supabase dashboard

    return NextResponse.json({
      message: "Please update RLS policy in Supabase dashboard",
      sql: `
DROP POLICY IF EXISTS "Users can view their own audits" ON audits;
DROP POLICY IF EXISTS "Users can view all audits" ON audits;

CREATE POLICY "Users can view all audits"
  ON audits FOR SELECT
  USING (true);
      `,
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
