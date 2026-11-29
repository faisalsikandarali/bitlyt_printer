import fs from "fs";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
export class PdfProcessor {
    // Dimensions in PostScript points (72 points = 1 inch)
    static SIZES = {
        A4: { width: 595.28, height: 841.89 },
        Legal: { width: 612.0, height: 1008.0 },
    };
    /**
     * Parses string like '1-3, 5, 8' into 0-based unique page indices.
     */
    static parsePageRanges(rangeStr, totalPages) {
        if (!rangeStr || rangeStr.trim().toLowerCase() === "all") {
            return Array.from({ length: totalPages }, (_, i) => i);
        }
        const indices = new Set();
        const parts = rangeStr.split(",");
        for (const part of parts) {
            const clean = part.trim();
            if (!clean)
                continue;
            if (clean.includes("-")) {
                const [startStr, endStr] = clean.split("-");
                const start = parseInt(startStr, 10);
                const end = parseInt(endStr, 10);
                if (!isNaN(start) && !isNaN(end)) {
                    const from = Math.max(1, Math.min(start, end));
                    const to = Math.min(totalPages, Math.max(start, end));
                    for (let p = from; p <= to; p++) {
                        indices.add(p - 1);
                    }
                }
            }
            else {
                const p = parseInt(clean, 10);
                if (!isNaN(p) && p >= 1 && p <= totalPages) {
                    indices.add(p - 1);
                }
            }
        }
        const sorted = Array.from(indices).sort((a, b) => a - b);
        return sorted.length > 0 ? sorted : Array.from({ length: totalPages }, (_, i) => i);
    }
    /**
     * Slices selected pages from a source PDF and writes them to outputPath.
     */
    static async slicePdf(inputPath, pageRangeStr, outputPath) {
        const inputBytes = fs.readFileSync(inputPath);
        const srcDoc = await PDFDocument.load(inputBytes, { ignoreEncryption: true });
        const totalPages = srcDoc.getPageCount();
        const selectedIndices = this.parsePageRanges(pageRangeStr, totalPages);
        const outDoc = await PDFDocument.create();
        const copiedPages = await outDoc.copyPages(srcDoc, selectedIndices);
        for (const page of copiedPages) {
            outDoc.addPage(page);
        }
        const outBytes = await outDoc.save();
        fs.writeFileSync(outputPath, outBytes);
        return selectedIndices.length;
    }
    /**
     * Crops, rotates, and places an image cleanly centered on an A4 or Legal PDF page.
     */
    static async processImageToPdf(opts) {
        const { inputPath, outputPath, crop, rotate = 0, paperSize = "A4" } = opts;
        let pipeline = sharp(inputPath);
        // Apply rotation
        if (rotate && rotate % 90 === 0) {
            pipeline = pipeline.rotate(rotate);
        }
        // Apply crop if provided
        if (crop && crop.width > 0 && crop.height > 0) {
            pipeline = pipeline.extract({
                left: Math.max(0, Math.round(crop.x)),
                top: Math.max(0, Math.round(crop.y)),
                width: Math.round(crop.width),
                height: Math.round(crop.height),
            });
        }
        // Export as high-quality PNG buffer
        const processedImageBuffer = await pipeline.png({ quality: 95 }).toBuffer();
        // Create PDF page
        const pdfDoc = await PDFDocument.create();
        const pageDims = this.SIZES[paperSize] || this.SIZES.A4;
        const page = pdfDoc.addPage([pageDims.width, pageDims.height]);
        const embeddedImage = await pdfDoc.embedPng(processedImageBuffer);
        const imgWidth = embeddedImage.width;
        const imgHeight = embeddedImage.height;
        // Scale image to fit inside page with 24pt margins
        const margin = 24;
        const availableWidth = pageDims.width - margin * 2;
        const availableHeight = pageDims.height - margin * 2;
        const scaleFactor = Math.min(1, Math.min(availableWidth / imgWidth, availableHeight / imgHeight));
        const renderWidth = imgWidth * scaleFactor;
        const renderHeight = imgHeight * scaleFactor;
        // Center on page
        const xPos = (pageDims.width - renderWidth) / 2;
        const yPos = (pageDims.height - renderHeight) / 2;
        page.drawImage(embeddedImage, {
            x: xPos,
            y: yPos,
            width: renderWidth,
            height: renderHeight,
        });
        const pdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, pdfBytes);
        return outputPath;
    }
}
//# sourceMappingURL=pdfProcessor.js.map