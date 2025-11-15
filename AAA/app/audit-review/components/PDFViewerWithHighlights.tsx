"use client";

import React, { useState, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();
}

interface HighlightData {
  highlightId: string;
  pageNumber: number;
  searchText: string;
  occurrenceIndex?: number;
  errorId: string;
}

interface PDFViewerWithHighlightsProps {
  documentUrl: string;
  highlights: HighlightData[];
  onHighlightClick: (errorId: string, highlightId: string) => void;
}

interface FoundHighlight {
  highlightId: string;
  pageNumber: number;
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  errorId: string;
}

export default function PDFViewerWithHighlights({
  documentUrl,
  highlights,
  onHighlightClick,
}: PDFViewerWithHighlightsProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageWidth, setPageWidth] = useState<number>(800);
  const [foundHighlights, setFoundHighlights] = useState<FoundHighlight[]>([]);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle document load
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  // Handle window resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setPageWidth(containerRef.current.offsetWidth - 40);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Process highlights after pages render
  const processHighlights = (pageNumber: number) => {
    const pageElement = pageRefs.current.get(pageNumber);
    if (!pageElement) return;

    const pageHighlights = highlights.filter(
      (h) => h.pageNumber === pageNumber
    );
    const newFoundHighlights: FoundHighlight[] = [];

    pageHighlights.forEach((highlight) => {
      const textLayer = pageElement.querySelector(
        ".react-pdf__Page__textContent"
      );
      if (!textLayer) return;

      // Search for text
      const textElements = Array.from(textLayer.querySelectorAll("span"));
      const matches: { element: Element; rect: DOMRect }[] = [];

      textElements.forEach((element) => {
        const text = element.textContent || "";
        if (text.toLowerCase().includes(highlight.searchText.toLowerCase())) {
          const rect = element.getBoundingClientRect();
          matches.push({ element, rect: rect });
        }
      });

      // Handle single or multiple occurrences
      if (matches.length > 0) {
        const index = highlight.occurrenceIndex ?? 0;
        if (matches[index]) {
          const pageRect = pageElement.getBoundingClientRect();
          const rect = matches[index].rect;
          newFoundHighlights.push({
            highlightId: highlight.highlightId,
            pageNumber,
            rect: {
              x: rect.left - pageRect.left,
              y: rect.top - pageRect.top,
              width: rect.width,
              height: rect.height,
            },
            errorId: highlight.errorId,
          });
        }
      }
    });

    setFoundHighlights((prev) => [
      ...prev.filter((h) => h.pageNumber !== pageNumber),
      ...newFoundHighlights,
    ]);
  };

  // Render highlight overlays
  const renderHighlights = (pageNumber: number) => {
    const pageHighlights = foundHighlights.filter(
      (h) => h.pageNumber === pageNumber
    );

    return pageHighlights.map((highlight) => {
      return (
        <div
          key={highlight.highlightId}
          className="pdf-highlight"
          style={{
            left: `${highlight.rect.x}px`,
            top: `${highlight.rect.y}px`,
            width: `${highlight.rect.width}px`,
            height: `${highlight.rect.height}px`,
          }}
          onClick={() =>
            onHighlightClick(highlight.errorId, highlight.highlightId)
          }
          title="Click to view related error"
        />
      );
    });
  };

  return (
    <div ref={containerRef} className="h-full overflow-auto bg-gray-100 p-4">
      <Document
        file={documentUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div className="flex items-center justify-center h-full">
            <div className="text-lg">Loading PDF...</div>
          </div>
        }
        error={
          <div className="flex items-center justify-center h-full">
            <div className="text-lg text-red-600">Failed to load PDF</div>
          </div>
        }
      >
        {Array.from(new Array(numPages), (el, index) => {
          const pageNumber = index + 1;
          return (
            <div
              key={`page_${pageNumber}`}
              className="mb-4 relative shadow-lg"
              data-page-number={pageNumber}
              ref={(el) => {
                if (el) pageRefs.current.set(pageNumber, el);
              }}
            >
              <Page
                pageNumber={pageNumber}
                width={pageWidth}
                onLoadSuccess={() => {
                  // Wait for text layer to render
                  setTimeout(() => processHighlights(pageNumber), 300);
                }}
                renderTextLayer={true}
                renderAnnotationLayer={true}
              />
              {/* Highlight overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="relative w-full h-full pointer-events-auto">
                  {renderHighlights(pageNumber)}
                </div>
              </div>
              {/* Page number label */}
              <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                Page {pageNumber} of {numPages}
              </div>
            </div>
          );
        })}
      </Document>
    </div>
  );
}
