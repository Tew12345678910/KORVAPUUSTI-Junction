import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    // Get query parameters
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    // Build query
    let query = supabase
      .from("clauses")
      .select("*")
      .order("id", { ascending: true });

    // Apply filters
    if (status && status !== "all") {
      query = query.eq(
        "status",
        status.charAt(0).toUpperCase() + status.slice(1)
      );
    }

    if (type && type !== "all") {
      query = query.eq("type", type.toUpperCase());
    }

    if (search) {
      query = query.or(
        `id.ilike.%${search}%,regulation_text.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("Fetch error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

// POST endpoint to update a clause
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    const { id, status, findings, auditor_comment } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Clause ID is required" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (findings !== undefined) updateData.findings = findings;

    const { data, error } = await supabase
      .from("clauses")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Clause updated successfully",
      data,
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
