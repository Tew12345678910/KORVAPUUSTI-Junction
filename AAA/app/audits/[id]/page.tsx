"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { redirect, useParams } from "next/navigation";
import { AuditDetail } from "./components/AuditDetail";
import { AppLayout } from "@/components/AppLayout";

export default function AuditDetailPage() {
  const { user, loading } = useAuth();
  const params = useParams();
  const auditId = params.id as string;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    redirect("/");
  }

  return (
    <AppLayout>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto min-h-screen bg-[#F8FAFC]">
          <AuditDetail auditId={auditId} />
        </div>
      </div>
    </AppLayout>
  );
}
