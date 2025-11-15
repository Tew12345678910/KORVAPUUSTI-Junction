"use client";

import React, { useState } from "react";
import PDFViewerWithHighlights from "../audits/[id]/components/review/PDFViewerWithHighlights";
import AuditErrorPanel from "../audits/[id]/components/review/AuditErrorPanel";
import "../audits/[id]/components/review/styles.css";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

// Mock error data with highlights
const mockErrors = [
  {
    errorId: "error-1",
    title: "Missing Personnel Qualifications Documentation",
    description:
      "The MOE does not adequately document the procedures for ensuring certifying staff have appropriate qualifications as required by Part-145.",
    severity: "critical" as const,
    regulations: [
      {
        regulationId: "145.A.30",
        title: "145.A.30 Personnel Requirements",
        clause: "Part-145 Section A",
        description:
          "The organisation shall appoint an accountable manager that has corporate authority to ensure that all maintenance activities can be financed and carried out in accordance with regulations.",
        link: "https://www.easa.europa.eu/en/document-library/regulations/commission-regulation-eu-no-13212014",
      },
      {
        regulationId: "145.A.35",
        title: "145.A.35 Certifying Staff",
        clause: "Part-145 Section A",
        description:
          "The organisation shall ensure that certifying staff and support staff have an adequate understanding of the relevant aircraft or components to be maintained.",
      },
    ],
    highlightIds: ["highlight-1", "highlight-2"],
  },
  {
    errorId: "error-2",
    title: "Incomplete Quality Management System",
    description:
      "The quality management procedures described in Section 5 lack detail on non-conformity handling and corrective action processes.",
    severity: "warning" as const,
    regulations: [
      {
        regulationId: "145.A.200",
        title: "145.A.200 Management System",
        clause: "Part-145 Section A",
        description:
          "The organisation shall establish and maintain a management system that includes clearly defined lines of responsibility and accountability throughout the organisation.",
        link: "https://www.easa.europa.eu/en/document-library/regulations/commission-regulation-eu-no-13212014",
      },
    ],
    highlightIds: ["highlight-3"],
  },
  {
    errorId: "error-3",
    title: "Missing Safety Reporting Procedures",
    description:
      "Section 7.2 does not include comprehensive internal safety reporting scheme procedures as mandated by regulations.",
    severity: "critical" as const,
    regulations: [
      {
        regulationId: "145.A.202",
        title: "145.A.202 Internal Safety Reporting",
        clause: "Part-145 Section A",
        description:
          "The organisation shall establish an internal safety reporting scheme to enable the collection and evaluation of occurrences.",
      },
      {
        regulationId: "145.A.60",
        title: "145.A.60 Occurrence Reporting",
        clause: "Part-145 Section A",
        description:
          "The organisation shall report to the competent authority any occurrence which endangers or would endanger the safety of an aircraft.",
      },
    ],
    highlightIds: ["highlight-4", "highlight-5"],
  },
  {
    errorId: "error-4",
    title: "Maintenance Data Management Procedures",
    description:
      "The procedures for maintaining current and accessible maintenance data need more specific detail on version control and amendment processes.",
    severity: "warning" as const,
    regulations: [
      {
        regulationId: "145.A.45",
        title: "145.A.45 Maintenance Data",
        clause: "Part-145 Section A",
        description:
          "The organisation shall hold and use applicable current maintenance data necessary in the performance of maintenance.",
      },
    ],
    highlightIds: ["highlight-6"],
  },
  {
    errorId: "error-5",
    title: "Training Records Format Recommendation",
    description:
      "Consider standardizing the format for training records to include competency assessment dates for easier tracking and compliance verification.",
    severity: "info" as const,
    regulations: [
      {
        regulationId: "145.A.35",
        title: "145.A.35 Certifying Staff Training",
        clause: "Part-145 Section A",
        description:
          "The organisation shall establish a procedure to ensure certifying staff and support staff receive appropriate training.",
      },
    ],
    highlightIds: ["highlight-7"],
  },
];

// Mock highlight data - these would correspond to actual text locations in the PDF
const mockHighlights = [
  {
    highlightId: "highlight-1",
    pageNumber: 12,
    searchText: "personnel qualifications",
    occurrenceIndex: 0,
    errorId: "error-1",
  },
  {
    highlightId: "highlight-2",
    pageNumber: 12,
    searchText: "certifying staff",
    occurrenceIndex: 1,
    errorId: "error-1",
  },
  {
    highlightId: "highlight-3",
    pageNumber: 18,
    searchText: "quality management",
    occurrenceIndex: 0,
    errorId: "error-2",
  },
  {
    highlightId: "highlight-4",
    pageNumber: 23,
    searchText: "safety reporting",
    occurrenceIndex: 0,
    errorId: "error-3",
  },
  {
    highlightId: "highlight-5",
    pageNumber: 23,
    searchText: "occurrence",
    occurrenceIndex: 2,
    errorId: "error-3",
  },
  {
    highlightId: "highlight-6",
    pageNumber: 15,
    searchText: "maintenance data",
    occurrenceIndex: 0,
    errorId: "error-4",
  },
  {
    highlightId: "highlight-7",
    pageNumber: 14,
    searchText: "training records",
    occurrenceIndex: 0,
    errorId: "error-5",
  },
];

export default function AuditReviewDemo() {
  const [highlightedErrorId, setHighlightedErrorId] = useState<
    string | undefined
  >();

  // PDF document URL - using the local AI anonyymi MOE PDF
  const documentUrl = "/AI anonyymi MOE.pdf";

  // Handle clicking on a highlight in the PDF
  const handleHighlightClick = (errorId: string, highlightId: string) => {
    console.log(
      `Highlight clicked - Error: ${errorId}, Highlight: ${highlightId}`
    );
    setHighlightedErrorId(errorId);
  };

  // Handle "View in Document" button click from error panel
  const handleViewInDocument = (highlightIds: string[]) => {
    console.log("View in document:", highlightIds);
    if (highlightIds.length > 0) {
      // Find the first highlight and scroll to its page
      const firstHighlight = mockHighlights.find(
        (h) => h.highlightId === highlightIds[0]
      );
      if (firstHighlight) {
        // In a real implementation, you would scroll to the page
        // For now, we'll just highlight the related error
        const relatedError = mockErrors.find((e) =>
          e.highlightIds.includes(highlightIds[0])
        );
        if (relatedError) {
          setHighlightedErrorId(relatedError.errorId);
        }
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4 bg-card">
        <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/audits">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Audits
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                Audit Review Demo - MOE Analysis
              </h1>
              <p className="text-sm text-muted-foreground">
                Interactive demonstration of PDF highlighting and error tracking
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right text-sm">
              <div className="font-semibold">
                {mockErrors.length} Issues Found
              </div>
              <div className="text-muted-foreground">
                {mockErrors.filter((e) => e.severity === "critical").length}{" "}
                Critical,{" "}
                {mockErrors.filter((e) => e.severity === "warning").length}{" "}
                Warnings
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Error List */}
        <div className="w-2/5 border-r">
          <AuditErrorPanel
            errors={mockErrors}
            onViewInDocument={handleViewInDocument}
            highlightedErrorId={highlightedErrorId}
          />
        </div>

        {/* Right Panel - PDF Viewer */}
        <div className="flex-1">
          <PDFViewerWithHighlights
            documentUrl={documentUrl}
            highlights={mockHighlights}
            onHighlightClick={handleHighlightClick}
          />
        </div>
      </div>
    </div>
  );
}
