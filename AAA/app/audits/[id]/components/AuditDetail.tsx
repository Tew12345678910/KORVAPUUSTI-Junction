"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Download, FileText, X, Sparkles, Loader2 } from "lucide-react";
import { OverviewTab } from "../OverviewTab";
import { ClauseCoverageTab } from "./ClauseCoverageTab";
import { QuestionsTab } from "./QuestionsTab";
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

interface AuditFile {
  id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

export function AuditDetail({ auditId }: AuditDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [auditFiles, setAuditFiles] = useState<AuditFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzingFileId, setAnalyzingFileId] = useState<string | null>(null);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);

  useEffect(() => {
    fetchAuditData();
    fetchAuditFiles();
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

  const fetchAuditFiles = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("audit_files")
        .select("id, file_name, file_url, file_size, file_type, created_at")
        .eq("audit_id", auditId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching files:", error);
        return;
      }

      setAuditFiles(data || []);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("audit_files")
        .delete()
        .eq("id", fileId);

      if (error) {
        console.error("Error deleting file:", error);
        return;
      }

      fetchAuditFiles();
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleAnalyzeFile = async (fileId: string) => {
    setAnalyzingFileId(fileId);
    setIsLoadingAnalysis(true);

    // Simulate backend processing with delays
    try {
      // Step 1: Analyzing document (3 seconds)
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // Step 2: Generate mock data for overview
      const supabase = createClient();
      await supabase
        .from("audits")
        .update({
          total_clauses: 47,
          compliant_clauses: 28,
          partial_clauses: 12,
          missing_clauses: 7,
          inconclusive_clauses: 0,
          coverage_percentage: 85,
          ai_confidence_level: 87,
        })
        .eq("id", auditId);

      // Step 3: Processing complete (2 seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setIsAnalyzed(true);
      fetchAuditData();
    } catch (error) {
      console.error("Error analyzing file:", error);
    } finally {
      setAnalyzingFileId(null);
      setIsLoadingAnalysis(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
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
            <div className="flex items-center gap-3">
              <h1 className="text-2xl">
                {auditData?.title || "Start Your Audit"}
              </h1>
              {statusBadge && (
                <Badge className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
              )}
            </div>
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
                onSuccess={fetchAuditData}
              />
              <FileUploadButton
                auditId={auditId}
                onUploadSuccess={() => {
                  fetchAuditData();
                  fetchAuditFiles();
                }}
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

      {auditFiles.length > 0 && (
        <div className="border-b bg-white px-6 py-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Uploaded Documents</span>
            <span className="text-sm text-muted-foreground">
              ({auditFiles.length})
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {auditFiles.map((file) => (
              <Card
                key={file.id}
                className="flex-shrink-0 w-80 relative group hover:shadow-md transition-shadow"
              >
                <button
                  onClick={() => handleDeleteFile(file.id)}
                  className="absolute top-2 right-2 p-1 rounded-full bg-white/80 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  aria-label="Delete file"
                >
                  <X className="w-4 h-4 text-red-600" />
                </button>
                <div className="p-4">
                  <a
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-medium truncate"
                          title={file.file_name}
                        >
                          {file.file_name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatFileSize(file.file_size)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(file.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </a>
                  <div className="mt-3 pt-3 border-t">
                    <Button
                      onClick={() => handleAnalyzeFile(file.id)}
                      disabled={analyzingFileId === file.id}
                      className="w-full"
                      size="sm"
                      variant={isAnalyzed ? "outline" : "default"}
                    >
                      {analyzingFileId === file.id ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          {isAnalyzed ? "Re-analyze" : "Analyse"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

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
              value="review"
              disabled={auditNotFound}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Review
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
              <OverviewTab
                isAnalyzed={isAnalyzed}
                isLoading={isLoadingAnalysis}
              />
            )}
          </TabsContent>
          <TabsContent value="coverage" className="m-0 h-full">
            <ClauseCoverageTab
              isAnalyzed={isAnalyzed}
              isLoading={isLoadingAnalysis}
            />
          </TabsContent>
          <TabsContent value="questions" className="m-0 h-full">
            <QuestionsTab
              isAnalyzed={isAnalyzed}
              isLoading={isLoadingAnalysis}
            />
          </TabsContent>
          <TabsContent value="review" className="m-0 h-full">
            <ReviewTab
              auditId={auditId}
              isAnalyzed={isAnalyzed}
              isLoading={isLoadingAnalysis}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
