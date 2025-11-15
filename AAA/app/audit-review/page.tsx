"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import PDFViewerWithHighlights from "./components/PDFViewerWithHighlights";
import AuditErrorPanel from "./components/AuditErrorPanel";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Download } from "lucide-react";
import Link from "next/link";
import "./styles.css";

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

export default function AuditReviewPage() {
  const searchParams = useSearchParams();
  const auditId = searchParams.get("id");

  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [highlightedErrorId, setHighlightedErrorId] = useState<string>();
  const pdfContainerRef = useRef<HTMLDivElement>(null);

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
                "The document references safety standards that have been superseded by newer versions.",
              severity: "warning",
              regulations: [
                {
                  regulationId: "reg-202",
                  title: "OSHA 1910.119",
                  clause: "Process Safety Management",
                  description: "Requires current safety standard references",
                },
              ],
              highlightIds: ["h2"],
            },
          ],
        };

        setAuditData(mockData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to load audit data:", error);
        setLoading(false);
      }
    };

    if (auditId) {
      loadAuditData();
    }
  }, [auditId]);

  // Handle highlight click - scroll to error in right panel
  const handleHighlightClick = (errorId: string, highlightId: string) => {
    setHighlightedErrorId(errorId);

    // Flash effect
    setTimeout(() => {
      setHighlightedErrorId(undefined);
    }, 2000);
  };

  // Handle "View in Document" click - scroll to highlight in PDF
  const handleViewInDocument = (highlightIds: string[]) => {
    if (!auditData || highlightIds.length === 0) return;

    const firstHighlightId = highlightIds[0];
    const highlight = auditData.highlights.find(
      (h) => h.highlightId === firstHighlightId
    );

    if (highlight && pdfContainerRef.current) {
      // Find the page element and scroll to it
      const pageElement = pdfContainerRef.current.querySelector(
        `[data-page-number="${highlight.pageNumber}"]`
      );

      if (pageElement) {
        pageElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading audit data...</div>
      </div>
    );
  }

  if (!auditData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg text-red-600">Failed to load audit data</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/audits">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Audits
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Audit Review</h1>
            <p className="text-sm text-muted-foreground">
              Audit ID: {auditData.auditId}
            </p>
          </div>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download Report
        </Button>
      </div>

      {/* Main Content: Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: PDF Viewer */}
        <div className="flex-1 border-r" ref={pdfContainerRef}>
          <PDFViewerWithHighlights
            documentUrl={auditData.documentUrl}
            highlights={auditData.highlights}
            onHighlightClick={handleHighlightClick}
          />
        </div>

        {/* Right: Error Panel */}
        <div className="w-[500px] bg-white">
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
