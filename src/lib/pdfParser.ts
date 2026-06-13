/**
 * PDF text extraction using pdf.js (pdfjs-dist).
 * Works entirely in the browser – no server required.
 */

import * as pdfjsLib from "pdfjs-dist";

// Configure worker for better iOS/mobile compatibility
if (typeof window !== "undefined") {
  // Detect iOS/mobile Safari
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Mac') && 'ontouchend' in document);

  if (isIOS) {
    // Disable worker on iOS - it's more reliable without it
    console.log("[pdf] iOS detected, disabling worker for better compatibility");
    pdfjsLib.GlobalWorkerOptions.workerSrc = undefined as any;
  } else {
    // Use unpkg CDN for desktop browsers
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
    console.log("[pdf] Worker configured:", pdfjsLib.GlobalWorkerOptions.workerSrc);
  }

  console.log("[pdf] PDF.js version:", pdfjsLib.version);
}

/**
 * Extract the full plain-text content of a PDF file.
 * @param file  A File object (from an <input type="file"> or drag-drop)
 * @returns     Concatenated text content of every page
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  console.log(`[pdf] Extracting text from PDF: ${file.name}`);

  try {
    // Use FileReader for better iOS/Safari compatibility
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result instanceof ArrayBuffer) {
          resolve(e.target.result);
        } else {
          reject(new Error("Failed to read file as ArrayBuffer"));
        }
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsArrayBuffer(file);
    });

    console.log(`[pdf] File loaded, size: ${arrayBuffer.byteLength} bytes`);

    // Try loading with worker first, fallback to no worker if it fails
    let pdf: any;
    try {
      console.log("[pdf] Loading PDF document with worker...");
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        useWorkerFetch: false,
        useSystemFonts: true,
      });
      pdf = await loadingTask.promise;
      console.log(`[pdf] PDF loaded successfully with worker, ${pdf.numPages} pages`);
    } catch (workerError) {
      console.warn("[pdf] Worker failed, trying without worker:", workerError);

      // Disable worker by temporarily setting workerSrc to undefined
      const originalWorker = pdfjsLib.GlobalWorkerOptions.workerSrc;
      pdfjsLib.GlobalWorkerOptions.workerSrc = undefined as any;

      try {
        const loadingTask = pdfjsLib.getDocument({
          data: arrayBuffer,
          useWorkerFetch: false,
          useSystemFonts: true,
        });
        pdf = await loadingTask.promise;
        console.log(`[pdf] PDF loaded successfully without worker, ${pdf.numPages} pages`);
      } finally {
        // Restore original worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = originalWorker;
      }
    }

    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      try {
        console.log(`[pdf] Processing page ${pageNum}/${pdf.numPages}`);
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

        // Build line groups with better Y-tolerance and X-sorting
        interface LineItem {
          str: string;
          x: number;
          y: number;
        }

        const lineItems: LineItem[] = items.map((item) => ({
          str: item.str,
          x: item.transform[4],
          y: item.transform[5],
        }));

        // Group by Y coordinate with 1.5pt tolerance (same line)
        const lineGroups: LineItem[][] = [];
        const tolerance = 1.5;

        for (const item of lineItems) {
          let addedToGroup = false;
          for (const group of lineGroups) {
            const avgY = group.reduce((sum, g) => sum + g.y, 0) / group.length;
            if (Math.abs(item.y - avgY) <= tolerance) {
              group.push(item);
              addedToGroup = true;
              break;
            }
          }
          if (!addedToGroup) {
            lineGroups.push([item]);
          }
        }

        // Sort each group by X position, then sort groups by Y (top to bottom)
        const sortedLines = lineGroups
          .map((group) => {
            group.sort((a, b) => a.x - b.x);
            return {
              y: group[0].y,
              text: group
                .map((g) => g.str)
                .join("")
                .trim(),
            };
          })
          .sort((a, b) => b.y - a.y)
          .map((line) => line.text)
          .filter(Boolean);

        pageTexts.push(sortedLines.join("\n"));
      } catch (pageError) {
        console.error(`[pdf] Error processing page ${pageNum}:`, pageError);
        // Continue with other pages even if one fails
        pageTexts.push(`[Error reading page ${pageNum}]`);
      }
    }

    const fullText = pageTexts.join("\n");
    console.log(
      `[pdf] ✓ Extracted ${fullText.length} characters from ${pdf.numPages} pages`,
    );

    // Log first 500 chars to debug
    console.log(
      "[pdf] First 500 chars:",
      fullText.substring(0, 500).replace(/\n/g, "\\n"),
    );

    return fullText;
  } catch (error: any) {
    console.error("[pdf] PDF extraction failed:", error);
    throw new Error(
      `PDF extraction failed: ${error?.message || "Unknown error"}. The PDF might be encrypted or corrupted.`
    );
  }
}

/**
 * Detect file type and extract text accordingly.
 * Handles .txt, .pdf, and gracefully falls back for unsupported types.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  console.log("[extractTextFromFile] File:", file.name, "Type:", file.type, "Size:", file.size);

  // Get file extension
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  console.log("[extractTextFromFile] Extension:", ext);

  // Check for PDF by extension OR MIME type
  if (ext === "pdf" || file.type === "application/pdf") {
    console.log("[extractTextFromFile] Detected PDF, using PDF parser");
    return extractTextFromPDF(file);
  }

  // For .txt, .fountain, .fdx (plain-text formats), read as text
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        resolve(result);
      } else {
        reject(new Error("File content is not text"));
      }
    };

    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${reader.error?.message || "Unknown error"}`));
    };

    // Try reading as text with UTF-8 encoding
    try {
      reader.readAsText(file, "utf-8");
    } catch (err) {
      reject(new Error(`Failed to start reading file: ${err}`));
    }
  });
}
