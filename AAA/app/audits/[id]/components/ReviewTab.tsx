"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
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

export function ReviewTab({ auditId }: { auditId: string }) {
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [highlightedErrorId, setHighlightedErrorId] = useState<string>();
  const [mounted, setMounted] = useState(false);
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  // Prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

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

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col" ref={pdfContainerRef}>
        <PDFViewerWithHighlights
          documentUrl={auditData.documentUrl}
          highlights={auditData.highlights}
          onHighlightClick={handleHighlightClick}
        />
      </div>
      <div className="w-96 border-l bg-white">
        <AuditErrorPanel
          errors={auditData.errors}
          onViewInDocument={handleViewInDocument}
          highlightedErrorId={highlightedErrorId}
        />
      </div>
    </div>
  );
}
