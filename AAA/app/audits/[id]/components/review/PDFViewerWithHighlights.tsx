"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import type { Plugin, PluginOnDocumentLoad } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@/lib/pdf-config";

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
  highlightedErrorId?: string;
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
  highlightedErrorId,
}: PDFViewerWithHighlightsProps) {
  const [foundHighlights, setFoundHighlights] = useState<FoundHighlight[]>([]);
  const [processedPages, setProcessedPages] = useState<Set<number>>(new Set());
  const highlightRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [jumpToPageIndex, setJumpToPageIndex] = useState<number | null>(null);

  // Debug: log highlights when they change
  useEffect(() => {
    console.log("PDFViewerWithHighlights received highlights:", highlights);
  }, [highlights]);

  // Scroll to highlight when error is clicked in the panel
  useEffect(() => {
    if (highlightedErrorId) {
      // Find the first highlight for this error
      const targetHighlight = foundHighlights.find(
        (h) => h.errorId === highlightedErrorId
      );

      if (targetHighlight) {
        // Jump to the page
        setJumpToPageIndex(targetHighlight.pageNumber - 1);

        // Scroll to the highlight element
        setTimeout(() => {
          const highlightEl = highlightRefs.current.get(
            targetHighlight.highlightId
          );
          if (highlightEl) {
            highlightEl.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }
        }, 500);
      }
    }
  }, [highlightedErrorId, foundHighlights]);

  // Process highlights for a specific page
  const processHighlightsForPage = useCallback(
    (pageNumber: number, container: HTMLElement) => {
      // Skip if already processed
      if (processedPages.has(pageNumber)) return;

      const pageHighlights = highlights.filter(
        (h) => h.pageNumber === pageNumber
      );
      if (pageHighlights.length === 0) return;

      const newFoundHighlights: FoundHighlight[] = [];

      pageHighlights.forEach((highlight) => {
        // Find text layer
        const textLayer = container.querySelector(".rpv-core__text-layer");
        if (!textLayer) {
          console.log(`Text layer not found for page ${pageNumber}`);
          return;
        }

        // Get all text content to debug
        const allText = textLayer.textContent || "";
        console.log(
          `Page ${pageNumber} text content sample:`,
          allText.substring(0, 200)
        );

        // Search for text in text layer spans and divs
        const textElements = Array.from(
          textLayer.querySelectorAll("span, div")
        );
        console.log(
          `Found ${textElements.length} text elements on page ${pageNumber}`
        );

        const matches: { element: Element; rect: DOMRect }[] = [];

        textElements.forEach((element) => {
          const text = element.textContent || "";
          // Case-insensitive search with trimmed text
          if (
            text
              .trim()
              .toLowerCase()
              .includes(highlight.searchText.trim().toLowerCase())
          ) {
            const rect = element.getBoundingClientRect();
            // Only add if element has visible dimensions
            if (rect.width > 0 && rect.height > 0) {
              matches.push({ element, rect });
            }
          }
        });

        console.log(
          `Found ${matches.length} matches for "${highlight.searchText}" on page ${pageNumber}`
        );

        // Handle single or multiple occurrences
        if (matches.length > 0) {
          const index = highlight.occurrenceIndex ?? 0;
          if (matches[index]) {
            const pageRect = container.getBoundingClientRect();
            const rect = matches[index].rect;
            const foundHighlight = {
              highlightId: highlight.highlightId,
              pageNumber,
              rect: {
                x: rect.left - pageRect.left,
                y: rect.top - pageRect.top,
                width: rect.width,
                height: rect.height,
              },
              errorId: highlight.errorId,
            };
            newFoundHighlights.push(foundHighlight);
            console.log(
              `Created highlight for "${highlight.searchText}":`,
              foundHighlight
            );
          }
        }
      });

      if (newFoundHighlights.length > 0) {
        setFoundHighlights((prev) => [...prev, ...newFoundHighlights]);
        setProcessedPages((prev) => new Set([...prev, pageNumber]));
        console.log(
          `Added ${newFoundHighlights.length} highlights to page ${pageNumber}`
        );
      }
    },
    [highlights, processedPages]
  );

  // Custom plugin to render highlights
  const highlightPlugin = useCallback((): Plugin => {
    return {
      onDocumentLoad: (props: PluginOnDocumentLoad) => {
        // Reset when document loads
        setFoundHighlights([]);
        setProcessedPages(new Set());
      },
      renderPageLayer: (props) => {
        const pageNumber = props.pageIndex + 1;
        const pageContainer = props.canvasLayerRef.current?.closest(
          ".rpv-core__page-layer"
        ) as HTMLElement;

        // Schedule highlight processing after render
        if (pageContainer) {
          console.log(`Scheduling highlight processing for page ${pageNumber}`);
          setTimeout(() => {
            console.log(`Processing highlights for page ${pageNumber} now...`);
            processHighlightsForPage(pageNumber, pageContainer);
          }, 2000); // Increased timeout to 2 seconds to ensure text layer is fully rendered
        }

        // Render highlight overlays
        const pageHighlights = foundHighlights.filter(
          (h) => h.pageNumber === pageNumber
        );

        console.log(
          `Rendering ${pageHighlights.length} highlights on page ${pageNumber}`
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
            {pageHighlights.map((highlight) => {
              const isActive = highlight.errorId === highlightedErrorId;
              return (
                <div
                  key={highlight.highlightId}
                  ref={(el) => {
                    if (el)
                      highlightRefs.current.set(highlight.highlightId, el);
                  }}
                  className={`pdf-highlight ${
                    isActive ? "pdf-highlight-active" : ""
                  }`}
                  style={{
                    position: "absolute",
                    left: `${highlight.rect.x}px`,
                    top: `${highlight.rect.y}px`,
                    width: `${highlight.rect.width}px`,
                    height: `${highlight.rect.height}px`,
                    pointerEvents: "auto",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    onHighlightClick(highlight.errorId, highlight.highlightId)
                  }
                  title="Click to view related finding"
                />
              );
            })}
          </div>
        );
      },
    };
  }, [
    foundHighlights,
    onHighlightClick,
    processHighlightsForPage,
    highlightedErrorId,
  ]);

  const highlightPluginInstance = highlightPlugin();

  return (
    <div className="h-full bg-gray-100">
      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
        <Viewer
          fileUrl={documentUrl}
          plugins={[highlightPluginInstance]}
          initialPage={jumpToPageIndex ?? 0}
        />
      </Worker>
    </div>
  );
}
