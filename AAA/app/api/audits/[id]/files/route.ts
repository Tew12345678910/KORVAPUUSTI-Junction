import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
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

    // Verify audit exists and user has permission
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
        { error: "You don't have permission to view files for this audit" },
        { status: 403 }
      );
    }

    // Fetch all files for this audit
    // Note: The migration uses 'audit_file' but the upload route uses 'audit_files'
    // Trying both table names for compatibility
    let files, filesError;

    const { data: filesData, error: err1 } = await supabase
      .from("audit_files")
      .select("*")
      .eq("audit_id", auditId)
      .order("created_at", { ascending: false });

    if (err1) {
      // Try alternative table name
      const { data: filesData2, error: err2 } = await supabase
        .from("audit_file")
        .select("*")
        .eq("audit_id", auditId)
        .order("created_at", { ascending: false });

      files = filesData2;
      filesError = err2;
    } else {
      files = filesData;
      filesError = err1;
    }

    if (filesError) {
      console.error("Database error:", filesError);
      return NextResponse.json(
        { error: `Failed to fetch files: ${filesError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      files: files || [],
    });
  } catch (error) {
    console.error("Files fetch handler error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
