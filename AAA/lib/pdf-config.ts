import { pdfjs } from "react-pdf";

// Configure PDF.js worker with CDN fallback
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
}

export { pdfjs };
