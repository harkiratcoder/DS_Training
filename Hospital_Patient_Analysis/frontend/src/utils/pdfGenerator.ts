import type { PredictionHistoryItem } from "./api";

/**
 * Escapes characters for PDF literal strings in parentheses: ( ... )
 */
function escapePdfText(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return "";
  const str = String(text);
  return str
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " "); // Replace non-ASCII printable with space
}

/**
 * Pure TypeScript PDF generator that creates a professional A4 landscape report
 * containing full historical patient predictions without any external dependencies.
 */
export function generateHistoryPdf(history: PredictionHistoryItem[]): void {
  if (!history || history.length === 0) {
    throw new Error("No prediction records available to export.");
  }

  // Page dimensions: A4 Landscape is 842 pt wide x 595 pt high
  const PAGE_WIDTH = 842;
  const PAGE_HEIGHT = 595;
  const ROWS_PER_PAGE = 17;
  const totalPages = Math.ceil(history.length / ROWS_PER_PAGE) || 1;

  const now = new Date();
  const generationTimestamp = now.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Table column layout across 780 pt usable width (x=32 to x=810)
  const columns = [
    { title: "Ref ID", x: 32, w: 68, max: 14 },
    { title: "Timestamp", x: 102, w: 88, max: 19 },
    { title: "Predicted Stay", x: 192, w: 78, max: 18 },
    { title: "Hosp", x: 272, w: 30, max: 5 },
    { title: "Department", x: 304, w: 84, max: 18 },
    { title: "Ward", x: 390, w: 28, max: 4 },
    { title: "Adm Type", x: 420, w: 54, max: 11 },
    { title: "Severity", x: 476, w: 48, max: 10 },
    { title: "Age", x: 526, w: 38, max: 8 },
    { title: "Bed", x: 566, w: 28, max: 4 },
    { title: "Rooms", x: 596, w: 36, max: 6 },
    { title: "Visitors", x: 634, w: 40, max: 6 },
    { title: "City", x: 676, w: 30, max: 5 },
    { title: "Deposit", x: 708, w: 100, max: 16 },
  ];

  interface PdfObject {
    id: number;
    data: string;
  }

  const objects: PdfObject[] = [];
  let nextId = 1;

  const catalogId = nextId++;
  const pagesTreeId = nextId++;
  const fontRegularId = nextId++;
  const fontBoldId = nextId++;

  const pageIds: number[] = [];
  const contentIds: number[] = [];

  for (let p = 0; p < totalPages; p++) {
    pageIds.push(nextId++);
    contentIds.push(nextId++);
  }

  // Generate page content streams
  for (let p = 0; p < totalPages; p++) {
    const pageNum = p + 1;
    const pageRows = history.slice(p * ROWS_PER_PAGE, (p + 1) * ROWS_PER_PAGE);

    const streamLines: string[] = [];

    // 1. Top Header Banner (StayWise Teal #0e6e60)
    // PDF color RGB: 14/255=0.055, 110/255=0.431, 96/255=0.376
    streamLines.push("q");
    streamLines.push("0.055 0.431 0.376 rg");
    streamLines.push(`30 535 782 42 re f`); // Header rectangle
    streamLines.push("Q");

    // Header Title (White text)
    streamLines.push("BT");
    streamLines.push("/F2 16 Tf"); // Helvetica-Bold 16pt
    streamLines.push("1 1 1 rg"); // White
    streamLines.push("44 550 Td");
    streamLines.push("(StayWise - Patient Stay & Hospital Flow Intelligence) Tj");
    streamLines.push("ET");

    // Header Subtitle (White / light teal)
    streamLines.push("BT");
    streamLines.push("/F1 9 Tf");
    streamLines.push("0.85 0.95 0.92 rg");
    streamLines.push("560 552 Td");
    streamLines.push(`(Patient Stay Prediction History Report) Tj`);
    streamLines.push("ET");

    // Sub-header Info Row: Generation Date & Metrics
    streamLines.push("BT");
    streamLines.push("/F1 8.5 Tf");
    streamLines.push("0.35 0.45 0.55 rg"); // Slate text
    streamLines.push("32 516 Td");
    streamLines.push(
      `(${escapePdfText(
        `Generated: ${generationTimestamp}   |   Total Verified Predictions: ${history.length}   |   Status: Production History`
      )}) Tj`
    );
    streamLines.push("ET");

    // Page Number on top right
    streamLines.push("BT");
    streamLines.push("/F2 8.5 Tf");
    streamLines.push("0.35 0.45 0.55 rg");
    streamLines.push(`730 516 Td`);
    streamLines.push(`(Page ${pageNum} of ${totalPages}) Tj`);
    streamLines.push("ET");

    // 2. Table Header Row (Light mint #EAF8F0)
    // RGB: 234/255=0.918, 248/255=0.973, 240/255=0.941
    const tableTopY = 492;
    streamLines.push("q");
    streamLines.push("0.918 0.973 0.941 rg");
    streamLines.push(`30 ${tableTopY} 782 20 re f`);
    streamLines.push("0.75 0.85 0.80 RG 0.5 w"); // subtle border
    streamLines.push(`30 ${tableTopY} 782 20 re S`);
    streamLines.push("Q");

    // Column Headers Text
    streamLines.push("BT");
    streamLines.push("/F2 7.5 Tf");
    streamLines.push("0.055 0.431 0.376 rg"); // Deep Teal text
    columns.forEach((col) => {
      streamLines.push(`${col.x} ${tableTopY + 6} Td`);
      streamLines.push(`(${escapePdfText(col.title)}) Tj`);
      streamLines.push(`${-col.x} ${-(tableTopY + 6)} Td`); // Reset text cursor
    });
    streamLines.push("ET");

    // 3. Table Rows
    let currentY = tableTopY - 21;

    pageRows.forEach((item, rIdx) => {
      const isEven = rIdx % 2 === 0;
      const rowHeight = 21;

      // Row background (zebra striping)
      if (isEven) {
        streamLines.push("q");
        streamLines.push("0.975 0.985 0.992 rg"); // very light slate
        streamLines.push(`30 ${currentY} 782 ${rowHeight} re f`);
        streamLines.push("Q");
      }

      // Row divider line
      streamLines.push("q");
      streamLines.push("0.89 0.92 0.95 RG 0.4 w");
      streamLines.push(`30 ${currentY} m 812 ${currentY} l S`);
      streamLines.push("Q");

      // Extract values (including all 11 original input parameters)
      const inp = item.inputs || ({} as any);
      const rowValues = [
        item.referenceId || `PAT-${item.id}`,
        item.predictionTimestamp || "N/A",
        item.predictedStay || "N/A",
        inp.hospitalCode !== undefined ? `#${inp.hospitalCode}` : "N/A",
        inp.department || "N/A",
        inp.wardType || "N/A",
        inp.admissionType || "N/A",
        inp.severity || "N/A",
        inp.ageGroup || "N/A",
        inp.bedGrade !== undefined ? String(inp.bedGrade) : "N/A",
        inp.availableRooms !== undefined ? String(inp.availableRooms) : "N/A",
        inp.visitors !== undefined ? String(inp.visitors) : "N/A",
        inp.cityCodePatient !== undefined ? String(inp.cityCodePatient) : "N/A",
        inp.admissionDeposit !== undefined ? `INR ${inp.admissionDeposit}` : "N/A",
      ];

      // Draw text
      streamLines.push("BT");
      streamLines.push("/F1 7.2 Tf");
      streamLines.push("0.12 0.16 0.22 rg"); // Dark charcoal text

      columns.forEach((col, cIdx) => {
        const rawVal = rowValues[cIdx] || "";
        const val = rawVal.length > col.max ? `${rawVal.slice(0, col.max - 1)}.` : rawVal;
        streamLines.push(`${col.x} ${currentY + 6} Td`);
        streamLines.push(`(${escapePdfText(val)}) Tj`);
        streamLines.push(`${-col.x} ${-(currentY + 6)} Td`);
      });

      streamLines.push("ET");
      currentY -= rowHeight;
    });

    // 4. Footer Legal / Disclaimer
    streamLines.push("BT");
    streamLines.push("/F1 6.8 Tf");
    streamLines.push("0.55 0.60 0.68 rg");
    streamLines.push(
      `32 24 Td (StayWise Inpatient Operational Analytics. Verified historical predictions recorded via XGBoost inference engine. For hospital resource planning and bed allocation only.) Tj`
    );
    streamLines.push("ET");

    const contentStream = streamLines.join("\n");
    const streamBytes = new TextEncoder().encode(contentStream);

    objects.push({
      id: contentIds[p],
      data: `<< /Length ${streamBytes.length} >>\nstream\n${contentStream}\nendstream`,
    });
  }

  // 1. Catalog Object
  objects.push({
    id: catalogId,
    data: `<< /Type /Catalog /Pages ${pagesTreeId} 0 R >>`,
  });

  // 2. Pages Tree Object
  const kidsStr = pageIds.map((id) => `${id} 0 R`).join(" ");
  objects.push({
    id: pagesTreeId,
    data: `<< /Type /Pages /Kids [${kidsStr}] /Count ${totalPages} >>`,
  });

  // 3. Fonts (Type 1 Standard Fonts)
  objects.push({
    id: fontRegularId,
    data: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`,
  });
  objects.push({
    id: fontBoldId,
    data: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`,
  });

  // 4. Page Objects
  for (let p = 0; p < totalPages; p++) {
    objects.push({
      id: pageIds[p],
      data: `<< /Type /Page /Parent ${pagesTreeId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Contents ${contentIds[p]} 0 R /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> >>`,
    });
  }

  // Sort objects by id
  objects.sort((a, b) => a.id - b.id);

  // Build final PDF byte buffer with cross-reference table (xref)
  let pdfString = "%PDF-1.4\n";
  const offsets: number[] = [0]; // 0000000000 65535 f

  for (const obj of objects) {
    offsets.push(pdfString.length);
    pdfString += `${obj.id} 0 obj\n${obj.data}\nendobj\n`;
  }

  const xrefStart = pdfString.length;
  pdfString += `xref\n0 ${objects.length + 1}\n`;
  pdfString += `0000000000 65535 f \n`;

  for (let i = 1; i <= objects.length; i++) {
    const offStr = String(offsets[i]).padStart(10, "0");
    pdfString += `${offStr} 00000 n \n`;
  }

  pdfString += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\n`;
  pdfString += `startxref\n${xrefStart}\n%%EOF`;

  // Trigger browser file download
  const blob = new Blob([new TextEncoder().encode(pdfString)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  a.href = url;
  a.download = `StayWise_Prediction_History_${dateStr}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
