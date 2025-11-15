"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import { OverviewTab } from "../OverviewTab";
import { ClauseCoverageTab } from "./ClauseCoverageTab";
import { QuestionsTab } from "./QuestionsTab";
import { MOEStructureTab } from "./MOEStructureTab";
import { ReviewTab } from "./ReviewTab";
import { FileUploadButton } from "./FileUploadButton";
import { EditAuditDialog } from "./EditAuditDialog";
import { createClient } from "@/lib/supabase/client";

interface AuditDetailProps {
  auditId: string;
}

interface AuditData {
  id: string;
  title: string;
  organization_name: string;
  regulation_names: string[];
  status: string;
}

export function AuditDetail({ auditId }: AuditDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuditData();
  }, [auditId]);

  const fetchAuditData = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("audits")
        .select("id, title, organization_name, regulation_names, status")
        .eq("id", auditId)
        .single();

      if (error) {
        console.error("Error fetching audit:", error);
        return;
      }

      setAuditData(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      draft: {
        label: "Draft",
        className: "bg-gray-100 text-gray-800 hover:bg-gray-100",
      },
      in_progress: {
        label: "In Progress",
        className: "bg-amber-100 text-amber-800 hover:bg-amber-100",
      },
      completed: {
        label: "Completed",
        className: "bg-green-100 text-green-800 hover:bg-green-100",
      },
      archived: {
        label: "Archived",
        className: "bg-slate-100 text-slate-800 hover:bg-slate-100",
      },
    };

    return statusMap[status] || statusMap.draft;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div>Loading...</div>
      </div>
    );
  }

  const auditNotFound = !auditData;
  const statusBadge = auditData ? getStatusBadge(auditData.status) : null;

  return (
    <div className="h-screen flex flex-col">
      <div className="border-b bg-white p-6 space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl">
              {auditData?.title || "Start Your Audit"}
            </h1>
            {auditData ? (
              <>
                <p className="text-muted-foreground">
                  {auditData.organization_name}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm text-muted-foreground"></span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">
                    {auditData.regulation_names?.join(", ") || "No regulations"}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                Upload your documents to begin the audit process
              </p>
            )}
          </div>
          <div className="flex items-end justify-between gap-3">
            {statusBadge && (
              <Badge className={statusBadge.className}>
                {statusBadge.label}
              </Badge>
            )}
            <div className="flex items-center gap-3 h-10">
              <EditAuditDialog
                auditId={auditId}
                currentData={
                  auditData
                    ? {
                        title: auditData.title,
                        organization: auditData.organization_name,
                        audit_type: auditData.regulation_names?.[0] || "",
                        status: auditData.status,
                      }
                    : {
                        title: "",
                        organization: "",
                        audit_type: "",
                        status: "draft",
                      }
                }
              />
              <FileUploadButton
                auditId={auditId}
                onUploadSuccess={fetchAuditData}
              />
              <Button
                variant="outline"
                disabled={auditNotFound}
                className="h-10"
              >
                <Download className="w-4 h-4 mr-2" />
                Export summary
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={auditNotFound ? undefined : setActiveTab}
        className="flex-1 flex flex-col"
      >
        <div className="border-b bg-white px-6">
          <TabsList className="bg-transparent h-12">
            <TabsTrigger
              value="overview"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="coverage"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clause coverage
            </TabsTrigger>
            <TabsTrigger
              value="questions"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Questions
            </TabsTrigger>
            <TabsTrigger
              value="structure"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              MOE structure
            </TabsTrigger>
            <TabsTrigger
              value="review"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Review
            </TabsTrigger>
            <TabsTrigger
              value="notes"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Notes
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto bg-[#F8FAFC]">
          <TabsContent value="overview" className="m-0 h-full">
            {auditNotFound ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-4 p-8 max-w-md">
                  <div className="text-lg font-medium">Start Auditing</div>
                  <p className="text-muted-foreground">
                    Upload your documents using the upload button above to begin
                    the audit process.
                  </p>
                </div>
              </div>
            ) : (
              <OverviewTab />
            )}
          </TabsContent>
          <TabsContent value="coverage" className="m-0 h-full">
            <ClauseCoverageTab />
          </TabsContent>
          <TabsContent value="questions" className="m-0 h-full">
            <QuestionsTab />
          </TabsContent>
          <TabsContent value="structure" className="m-0 h-full">
            <MOEStructureTab />
          </TabsContent>
          <TabsContent value="review" className="m-0 h-full">
            <ReviewTab auditId={auditId} />
          </TabsContent>
          <TabsContent value="notes" className="m-0 h-full p-8">
            <div className="text-center text-muted-foreground">
              Notes coming soon
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
