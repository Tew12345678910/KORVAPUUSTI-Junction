import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user for auth check
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { userIds } = await request.json();

    if (!userIds || !Array.isArray(userIds)) {
      return NextResponse.json({ error: "Invalid userIds" }, { status: 400 });
    }

    // Query auth.users table to get email addresses
    // Note: This uses a Supabase RPC function that needs to be created
    // For now, we'll return the current user's email for their own audits
    const users = [
      {
        id: user.id,
        email: user.email,
      },
    ];

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Error fetching user info:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
