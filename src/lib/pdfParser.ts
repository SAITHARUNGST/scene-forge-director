/**
 * PDF text extraction using pdf.js (pdfjs-dist).
 * Works entirely in the browser – no server required.
 */

import * as pdfjsLib from "pdfjs-dist";

// Point the worker at the bundled worker shipped with pdfjs-dist.
// Vite will copy the file from node_modules into the build output.
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url,
).toString();

/**
 * Extract the full plain-text content of a PDF file.
 * @param file  A File object (from an <input type="file"> or drag-drop)
 * @returns     Concatenated text content of every page
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Reconstruct lines: pdf.js gives individual text items with positions.
    // We sort by Y position (descending) then X position and join into lines.
    const items = textContent.items as Array<{
      str: string;
      transform: number[];
      width: number;
      height: number;
    }>;

    // Group by approximate Y coordinate (within 2pt tolerance = same line)
    const lineMap = new Map<number, string[]>();
    for (const item of items) {
      const y = Math.round(item.transform[5]);
      const existing = lineMap.get(y);
      if (existing) {
        existing.push(item.str);
      } else {
        lineMap.set(y, [item.str]);
      }
    }

    // Sort lines top-to-bottom (larger Y = higher on page in PDF coordinates)
    const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);
    const pageText = sortedYs
      .map((y) => lineMap.get(y)!.join(" ").trim())
      .filter(Boolean)
      .join("\n");

    pageTexts.push(pageText);
  }

  return pageTexts.join("\n");
}

/**
 * Detect file type and extract text accordingly.
 * Handles .txt, .pdf, and gracefully falls back for unsupported types.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (ext === "pdf") {
    return extractTextFromPDF(file);
  }

  // For .txt, .fountain, .fdx (plain-text formats), read as text
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) ?? "");
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file, "utf-8");
  });
}
