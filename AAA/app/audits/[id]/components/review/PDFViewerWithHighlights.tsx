"use client";

import React, { useState, useRef, useEffect } from "react";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import type { Plugin } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@/lib/pdf-config"; // Import PDF.js configuration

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
  const [foundHighlights, setFoundHighlights] = useState<FoundHighlight[]>([]);

  // Custom plugin to render highlights
  const highlightPlugin = (): Plugin => {
    return {
      renderPageLayer: (props) => {
        const pageNumber = props.pageIndex + 1;
        
        // Process highlights for this page after text layer loads
        useEffect(() => {
          const timer = setTimeout(() => {
            processHighlightsForPage(pageNumber, props.canvasLayerRef.current);
          }, 500);
          return () => clearTimeout(timer);
        }, [props.pageIndex]);

        // Render highlight overlays
        const pageHighlights = foundHighlights.filter(
          (h) => h.pageNumber === pageNumber
        );

        return (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: "none",
            }}
          >
            {pageHighlights.map((highlight) => (
              <div
                key={highlight.highlightId}
                className="pdf-highlight"
                style={{
                  position: "absolute",
                  left: `${highlight.rect.x}px`,
                  top: `${highlight.rect.y}px`,
                  width: `${highlight.rect.width}px`,
                  height: `${highlight.rect.height}px`,
                  pointerEvents: "auto",
                }}
                onClick={() =>
                  onHighlightClick(highlight.errorId, highlight.highlightId)
                }
                title="Click to view related error"
              />
            ))}
          </div>
        );
      },
    };
  };

  // Process highlights for a specific page
  const processHighlightsForPage = (
    pageNumber: number,
    canvasElement: HTMLCanvasElement | null
  ) => {
    if (!canvasElement) return;

    const pageContainer = canvasElement.closest(".rpv-core__page-layer");
    if (!pageContainer) return;

    const pageHighlights = highlights.filter(
      (h) => h.pageNumber === pageNumber
    );
    const newFoundHighlights: FoundHighlight[] = [];

    pageHighlights.forEach((highlight) => {
      // Find text layer
      const textLayer = pageContainer.querySelector(".rpv-core__text-layer");
      if (!textLayer) return;

      // Search for text in text layer spans
      const textElements = Array.from(textLayer.querySelectorAll("span"));
      const matches: { element: Element; rect: DOMRect }[] = [];

      textElements.forEach((element) => {
        const text = element.textContent || "";
        if (text.toLowerCase().includes(highlight.searchText.toLowerCase())) {
          const rect = element.getBoundingClientRect();
          matches.push({ element, rect });
        }
      });

      // Handle single or multiple occurrences
      if (matches.length > 0) {
        const index = highlight.occurrenceIndex ?? 0;
        if (matches[index]) {
          const pageRect = pageContainer.getBoundingClientRect();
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

  const highlightPluginInstance = highlightPlugin();

  return (
    <div className="h-full bg-gray-100">
      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
        <Viewer fileUrl={documentUrl} plugins={[highlightPluginInstance]} />
      </Worker>
    </div>
  );
}
