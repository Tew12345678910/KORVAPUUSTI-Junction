"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import "./review/styles.css";

// Dynamically import PDF components to avoid SSR issues
const PDFViewerWithHighlights = dynamic(
  () => import("./review/PDFViewerWithHighlights"),
  { ssr: false }
);

const AuditErrorPanel = dynamic(() => import("./review/AuditErrorPanel"), {
  ssr: false,
});

interface HighlightData {
  highlightId: string;
  pageNumber: number;
  searchText: string;
  occurrenceIndex?: number;
  errorId: string;
}

interface RegulationReference {
  regulationId: string;
  title: string;
  clause: string;
  description: string;
  link?: string;
}

interface ErrorData {
  errorId: string;
  title: string;
  description: string;
  severity: "critical" | "warning" | "info";
  regulations: RegulationReference[];
  highlightIds: string[];
}

interface AuditData {
  auditId: string;
  documentUrl: string;
  highlights: HighlightData[];
  errors: ErrorData[];
}

interface UploadedFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  created_at: string;
}

export function ReviewTab({
  auditId,
  isAnalyzed,
  isLoading,
}: {
  auditId: string;
  isAnalyzed: boolean;
  isLoading?: boolean;
}) {
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedFileUrl, setSelectedFileUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [filesLoading, setFilesLoading] = useState(true);
  const [highlightedErrorId, setHighlightedErrorId] = useState<string>();
  const [mounted, setMounted] = useState(false);
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  // Prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load uploaded files
  useEffect(() => {
    const loadUploadedFiles = async () => {
      try {
        setFilesLoading(true);
        const response = await fetch(`/api/audits/${auditId}/files`);
        const data = await response.json();

        if (data.success && data.files) {
          setUploadedFiles(data.files);
          // Set the first PDF file as default
          const firstPdf = data.files.find(
            (f: UploadedFile) =>
              f.file_type === "application/pdf" ||
              f.file_name.toLowerCase().endsWith(".pdf")
          );
          if (firstPdf) {
            setSelectedFileUrl(firstPdf.file_url);
          }
        }
      } catch (error) {
        console.error("Error loading uploaded files:", error);
      } finally {
        setFilesLoading(false);
      }
    };

    loadUploadedFiles();
  }, [auditId]);

  // Load audit data
  useEffect(() => {
    const loadAuditData = async () => {
      try {
        // Only load mock data if analyzed
        if (!isAnalyzed) {
          setAuditData(null);
          setLoading(false);
          return;
        }

        // Mock data for demonstration with coordinate-based highlights
        // These will appear as visual boxes on the PDF regardless of text content
        const mockData: AuditData = {
          auditId: auditId || "mock-audit-1",
          documentUrl: "/sample-document.pdf",
          highlights: [
            {
              highlightId: "h1",
              pageNumber: 5,
              searchText: "JOHTAMINEN", // Fallback search text
              errorId: "e1",
            },
            {
              highlightId: "h2",
              pageNumber: 5,
              searchText: "VAATIMUS",
              errorId: "e1",
            },
            {
              highlightId: "h3",
              pageNumber: 5,
              searchText: "organisaatio",
              errorId: "e2",
            },
            {
              highlightId: "h4",
              pageNumber: 5,
              searchText: "NAA",
              errorId: "e3",
            },
            {
              highlightId: "h5",
              pageNumber: 5,
              searchText: "Part-145",
              errorId: "e4",
            },
            {
              highlightId: "h6",
              pageNumber: 6,
              searchText: "hyväksyn",
              errorId: "e5",
            },
            {
              highlightId: "h7",
              pageNumber: 6,
              searchText: "Tämä",
              errorId: "e5",
            },
          ],
          errors: [
            {
              errorId: "e1",
              title: "Missing Personnel Requirements",
              description:
                "The document lacks clear requirements for maintenance personnel qualifications and recent experience tracking.",
              severity: "critical",
              regulations: [
                {
                  regulationId: "reg-101",
                  title: "Part-145 AMC 145.A.30(e)",
                  clause: "145.A.30(e)",
                  description: "Personnel requirements and competency",
                  link: "https://www.easa.europa.eu/",
                },
              ],
              highlightIds: ["h1", "h2"],
            },
            {
              errorId: "e2",
              title: "Inadequate Training Documentation",
              description:
                "Training records do not meet the required standards for certifying staff and support personnel.",
              severity: "critical",
              regulations: [
                {
                  regulationId: "reg-102",
                  title: "Part-145 AMC 145.A.35",
                  clause: "145.A.35(a)",
                  description: "Training program requirements",
                },
              ],
              highlightIds: ["h3"],
            },
            {
              errorId: "e3",
              title: "Safety Procedures Not Current",
              description:
                "Referenced safety procedures are outdated and need to be updated to the latest regulatory standards.",
              severity: "warning",
              regulations: [
                {
                  regulationId: "reg-201",
                  title: "Part-145 145.A.65",
                  clause: "145.A.65(b)",
                  description: "Safety and quality policy",
                },
              ],
              highlightIds: ["h4"],
            },
            {
              errorId: "e4",
              title: "Procedure Documentation Gaps",
              description:
                "Several procedures referenced in the manual are missing detailed implementation steps.",
              severity: "warning",
              regulations: [
                {
                  regulationId: "reg-202",
                  title: "Part-145 145.A.70",
                  clause: "145.A.70(a)",
                  description: "Maintenance procedures and quality system",
                },
              ],
              highlightIds: ["h5"],
            },
            {
              errorId: "e5",
              title: "Equipment Calibration Records",
              description:
                "Calibration tracking system for tools and equipment needs improvement to ensure compliance.",
              severity: "info",
              regulations: [
                {
                  regulationId: "reg-301",
                  title: "Part-145 145.A.42",
                  clause: "145.A.42(a)",
                  description: "Tools and equipment control",
                },
              ],
              highlightIds: ["h6", "h7"],
            },
          ],
        };

        setAuditData(mockData);
        setLoading(false);
      } catch (error) {
        console.error("Error loading audit data:", error);
        setLoading(false);
      }
    };

    loadAuditData();
  }, [auditId, isAnalyzed]);

  const handleErrorClick = (errorId: string) => {
    setHighlightedErrorId(errorId);
  };

  const handleViewInDocument = (highlightIds: string[]) => {
    // Find the first error that has these highlight IDs
    const error = auditData?.errors.find((e) =>
      highlightIds.some((hid) => e.highlightIds.includes(hid))
    );
    if (error) {
      setHighlightedErrorId(error.errorId);
    }
  };

  const handleHighlightClick = (errorId: string, highlightId: string) => {
    setHighlightedErrorId(errorId);
  };

  const handleFileChange = (fileUrl: string) => {
    setSelectedFileUrl(fileUrl);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (!mounted) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-muted-foreground">Loading audit review...</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b bg-white px-4 py-3">
          <Skeleton className="h-10 w-[350px]" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 flex items-center justify-center bg-gray-100">
            <div className="space-y-4 text-center">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-4 w-48 mx-auto" />
              <Skeleton className="h-3 w-64 mx-auto" />
            </div>
          </div>
          <div className="w-96 border-l bg-white p-6 space-y-4">
            <Skeleton className="h-8 w-40 mb-6" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isAnalyzed) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4 p-8 max-w-md">
          <div className="text-lg font-medium">No Analysis Yet</div>
          <p className="text-muted-foreground">
            Click the "Analyse" button on an uploaded document to generate the
            review with highlighted issues.
          </p>
        </div>
      </div>
    );
  }

  if (!auditData) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-muted-foreground">No audit data available</div>
      </div>
    );
  }

  // Get PDF files from uploaded files
  const pdfFiles = uploadedFiles.filter(
    (f) =>
      f.file_type === "application/pdf" ||
      f.file_name.toLowerCase().endsWith(".pdf")
  );

  // Use uploaded file if available, otherwise fall back to mock data
  const documentUrl = selectedFileUrl || auditData.documentUrl;

  return (
    <div className="flex h-full flex-col">
      {/* File Switcher Header */}
      {pdfFiles.length > 0 && (
        <div className="border-b bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <Select value={selectedFileUrl} onValueChange={handleFileChange}>
              <SelectTrigger className="w-[350px]">
                <SelectValue placeholder="Select a PDF file" />
              </SelectTrigger>
              <SelectContent>
                {pdfFiles.map((file) => (
                  <SelectItem key={file.id} value={file.file_url}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{file.file_name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({formatFileSize(file.file_size)})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filesLoading && (
              <span className="text-sm text-muted-foreground">
                Loading files...
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col" ref={pdfContainerRef}>
          {documentUrl ? (
            <PDFViewerWithHighlights
              documentUrl={documentUrl}
              highlights={auditData.highlights}
              onHighlightClick={handleHighlightClick}
              highlightedErrorId={highlightedErrorId}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">
                  No PDF files uploaded yet
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Upload a PDF file to view it here
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="w-96 border-l bg-white">
          <AuditErrorPanel
            errors={auditData.errors}
            onViewInDocument={handleViewInDocument}
            highlightedErrorId={highlightedErrorId}
          />
        </div>
      </div>
    </div>
  );
}
