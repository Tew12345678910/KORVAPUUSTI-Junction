"use client";

import { useState } from "react";
import { AuditorDashboard } from "./components/AuditorDashboard";
import { NewAuditWizard } from "./NewAuditWizard";
import { useAuth } from "@/lib/auth/auth-provider";
import { redirect, useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function AuditsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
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
    router.push(`/audits/${auditId}`);
  };

  const handleAuditCreated = (auditId: string) => {
    setIsNewAuditModalOpen(false);
    router.push(`/audits/${auditId}`);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto min-h-screen bg-[#F8FAFC]">
        <AuditorDashboard
          onNewAudit={handleNewAudit}
          onOpenAudit={handleOpenAudit}
        />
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
