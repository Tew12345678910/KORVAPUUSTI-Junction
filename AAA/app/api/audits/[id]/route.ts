import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id: auditId } = await params;

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get request body
    const body = await request.json();
    const { title, organization, audit_type, status } = body;

    // Validate required fields
    if (!title && !organization && !audit_type && !status) {
      return NextResponse.json(
        { error: "At least one field must be provided for update" },
        { status: 400 }
      );
    }

    // Verify that the audit belongs to the user
    const { data: existingAudit, error: fetchError } = await supabase
      .from("audits")
      .select("id, user_id")
      .eq("id", auditId)
      .single();

    if (fetchError || !existingAudit) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }

    if (existingAudit.user_id !== user.id) {
      return NextResponse.json(
        { error: "You don't have permission to edit this audit" },
        { status: 403 }
      );
    }

    // Prepare update data - map frontend fields to database columns
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };
    if (title) updateData.title = title;
    if (organization) updateData.organization_name = organization; // Map to correct column
    if (audit_type) updateData.regulation_names = [audit_type]; // Map audit_type to regulation_names array
    if (status) updateData.status = status;

    // Update the audit
    const { data: updatedAudit, error: updateError } = await supabase
      .from("audits")
      .update(updateData)
      .eq("id", auditId)
      .select()
      .single();

    if (updateError) {
      console.error("Update error:", updateError);
      return NextResponse.json(
        { error: "Failed to update audit" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      audit: updatedAudit,
    });
  } catch (error) {
    console.error("Update handler error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
