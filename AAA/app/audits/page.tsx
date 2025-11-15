"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { AuditorDashboard } from "@/components/AuditorDashboard";
import { NewAuditWizard } from "@/components/NewAuditWizard";
import { AuditDetail } from "@/components/AuditDetail";
import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";

export default function AuditsPage() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<"dashboard" | "new-audit" | "audit-detail">(
    "dashboard"
  );
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);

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

  const handleNewAudit = () => {
    setView("new-audit");
  };

  const handleOpenAudit = (auditId: string) => {
    setSelectedAuditId(auditId);
    setView("audit-detail");
  };

  const handleAuditCreated = (auditId: string) => {
    setSelectedAuditId(auditId);
    setView("audit-detail");
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar activeScreen="audits" />

      <div className="flex-1 overflow-hidden">
        {view === "dashboard" && (
          <AuditorDashboard
            onNewAudit={handleNewAudit}
            onOpenAudit={handleOpenAudit}
          />
        )}

        {view === "new-audit" && (
          <NewAuditWizard
            onBack={() => setView("dashboard")}
            onComplete={handleAuditCreated}
          />
        )}

        {view === "audit-detail" && selectedAuditId && (
          <AuditDetail auditId={selectedAuditId} />
        )}
      </div>
    </div>
  );
}
