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

export function ReviewTab({ auditId }: { auditId: string }) {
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
        // TODO: Replace with actual API call
        // const response = await fetch(`/api/audits/${auditId}`);
        // const data = await response.json();

        // Mock data for demonstration
        const mockData: AuditData = {
          auditId: auditId || "mock-audit-1",
          documentUrl: "/sample-document.pdf", // Replace with actual PDF URL
          highlights: [
            {
              highlightId: "h1",
              pageNumber: 1,
              searchText: "compliance requirements",
              errorId: "e1",
            },
            {
              highlightId: "h2",
              pageNumber: 2,
              searchText: "safety standards",
              occurrenceIndex: 0,
              errorId: "e2",
            },
          ],
          errors: [
            {
              errorId: "e1",
              title: "Missing Compliance Documentation",
              description:
                "The document references compliance requirements but does not include the required certification documents.",
              severity: "critical",
              regulations: [
                {
                  regulationId: "reg-101",
                  title: "ISO 9001:2015",
                  clause: "7.5.3.2",
                  description: "Control of documented information",
                  link: "https://www.iso.org/standard/62085.html",
                },
              ],
              highlightIds: ["h1"],
            },
            {
              errorId: "e2",
              title: "Outdated Safety Standards Reference",
              description:
                "The referenced safety standards are from 2018, but the latest version from 2023 should be used.",
              severity: "warning",
              regulations: [
                {
                  regulationId: "reg-202",
                  title: "EN 12345:2023",
                  clause: "4.2.1",
                  description: "Current safety requirements",
                },
              ],
              highlightIds: ["h2"],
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
  }, [auditId]);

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
