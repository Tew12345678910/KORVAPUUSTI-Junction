"use client";

import { useState } from "react";
import { AuditorDashboard } from "@/components/AuditorDashboard";
import { NewAuditWizard } from "@/components/NewAuditWizard";
import { AuditDetail } from "@/components/AuditDetail";
import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function AuditsPage() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<"dashboard" | "audit-detail">("dashboard");
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);
  const [isNewAuditModalOpen, setIsNewAuditModalOpen] = useState(false);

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
    setIsNewAuditModalOpen(true);
  };

  const handleOpenAudit = (auditId: string) => {
    setSelectedAuditId(auditId);
    setView("audit-detail");
  };

  const handleAuditCreated = (auditId: string) => {
    setIsNewAuditModalOpen(false);
    setSelectedAuditId(auditId);
    setView("audit-detail");
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto min-h-screen bg-[#F8FAFC]">
        {view === "dashboard" && (
          <AuditorDashboard
            onNewAudit={handleNewAudit}
            onOpenAudit={handleOpenAudit}
          />
        )}

        {view === "audit-detail" && selectedAuditId && (
          <AuditDetail auditId={selectedAuditId} />
        )}
      </div>

      {/* New Audit Modal */}
      <Dialog open={isNewAuditModalOpen} onOpenChange={setIsNewAuditModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <NewAuditWizard
            onBack={() => setIsNewAuditModalOpen(false)}
            onComplete={handleAuditCreated}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
