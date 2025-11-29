import { jsPDF } from 'jspdf';
import { UploadedImage, PdfSettings, AiMetadata } from '../types';

export const generatePdf = async (
  images: UploadedImage[],
  settings: PdfSettings,
  aiMetadata?: AiMetadata | null
): Promise<void> => {
  const doc = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    format: settings.pageSize,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = settings.margin;
  const contentWidth = pageWidth - margin * 2;
  const contentHeight = pageHeight - margin * 2;

  // 1. Add AI Cover Page if requested
  if (settings.includeAiCover && aiMetadata) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    
    // Title - wrap text
    const titleLines = doc.splitTextToSize(aiMetadata.title, contentWidth);
    doc.text(titleLines, margin, margin + 20);
    
    // Summary
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    const lastTitleY = margin + 20 + (titleLines.length * 10);
    doc.text("Summary:", margin, lastTitleY + 10);
    
    doc.setFont("times", "italic");
    const summaryLines = doc.splitTextToSize(aiMetadata.summary, contentWidth);
    doc.text(summaryLines, margin, lastTitleY + 18);

    // Tags
    const lastSummaryY = lastTitleY + 18 + (summaryLines.length * 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Tags: ${aiMetadata.tags.join(", ")}`, margin, lastSummaryY + 10);

    // Reset color
    doc.setTextColor(0);
    doc.addPage();
  }

  // 2. Add Images
  for (let i = 0; i < images.length; i++) {
    if (i > 0 && !settings.includeAiCover) {
       // If we didn't add a cover, and it's not the first image, new page. 
       // Logic correction: jsPDF starts with one page.
       doc.addPage();
    } else if (i > 0 && settings.includeAiCover) {
        doc.addPage();
    }

    const img = images[i];
    
    // Create an image element to get natural dimensions
    const imgProps = await getImageProperties(img.previewUrl);
    
    // Calculate aspect ratio fitting
    const imgRatio = imgProps.width / imgProps.height;
    const pageRatio = contentWidth / contentHeight;

    let finalWidth = contentWidth;
    let finalHeight = contentWidth / imgRatio;

    if (finalHeight > contentHeight) {
      finalHeight = contentHeight;
      finalWidth = contentHeight * imgRatio;
    }

    // Center image on page
    const x = margin + (contentWidth - finalWidth) / 2;
    const y = margin + (contentHeight - finalHeight) / 2;

    doc.addImage(img.previewUrl, 'PNG', x, y, finalWidth, finalHeight);
  }

  doc.save(aiMetadata ? `${aiMetadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf` : 'converted_document.pdf');
};

const getImageProperties = (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = url;
  });
};