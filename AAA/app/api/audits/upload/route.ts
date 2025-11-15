import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get form data
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const auditId = formData.get("auditId") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!auditId) {
      return NextResponse.json(
        { error: "No audit ID provided" },
        { status: 400 }
      );
    }

    // IMPORTANT: Verify/create audit BEFORE storage upload
    // Storage RLS policies check during upload, so audit must exist first
    const { data: audit, error: auditError } = await supabase
      .from("audits")
      .select("id, user_id")
      .eq("id", auditId)
      .single();

    let finalAuditId = auditId;

    if (auditError || !audit) {
      // Audit doesn't exist, create it BEFORE file upload
      const newAuditData: any = {
        user_id: user.id,
        title: "New Audit",
        organization_name: "Organization",
        regulation_names: ["Regulation"],
        moe_version: "1.0",
        status: "draft",
      };

      // Only set id if it's a valid custom ID format (not UUID)
      if (
        auditId &&
        !auditId.match(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        )
      ) {
        newAuditData.id = auditId;
      }

      const { data: newAudit, error: createError } = await supabase
        .from("audits")
        .insert(newAuditData)
        .select("id, user_id")
        .single();

      if (createError || !newAudit) {
        console.error("Failed to create audit:", createError);
        return NextResponse.json(
          {
            error: `Failed to create audit: ${
              createError?.message || "Unknown error"
            }`,
          },
          { status: 500 }
        );
      }

      finalAuditId = newAudit.id;
    } else {
      // Audit exists, verify user has permission
      if (audit.user_id !== user.id) {
        return NextResponse.json(
          { error: "You don't have permission to upload files to this audit" },
          { status: 403 }
        );
      }
    }

    // Now that audit exists, generate file path and upload
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `${finalAuditId}/${timestamp}_${sanitizedFileName}`;

    // Upload file to Supabase Storage
    // RLS policy will now succeed because audit exists and belongs to user
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("audit")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return NextResponse.json(
        { error: `Failed to upload file to storage: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("audit").getPublicUrl(filePath);

    // Save file metadata to database
    const { data: fileRecord, error: dbError } = await supabase
      .from("audit_files")
      .insert({
        audit_id: finalAuditId,
        file_name: file.name,
        file_path: filePath,
        file_url: publicUrl,
        file_size: file.size,
        file_type: file.type,
        uploaded_by: user.id,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      // Try to clean up the uploaded file
      await supabase.storage.from("audit").remove([filePath]);
      return NextResponse.json(
        { error: `Failed to save file metadata: ${dbError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      file: fileRecord,
    });
  } catch (error) {
    console.error("Upload handler error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
