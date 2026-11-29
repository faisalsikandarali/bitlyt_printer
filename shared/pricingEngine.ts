export interface PricingItem {
  pageCount: number;
  selectedPageCount?: number;
}

export interface PricingOptions {
  items: PricingItem[];
  copies: number;
  colorMode: "bw" | "color";
  paperSize: "A4" | "Legal" | "A3";
  isDuplex?: boolean;
  rates: {
    rate_a4_bw: number;
    rate_a4_color: number;
    rate_legal_bw: number;
    rate_legal_color: number;
    rate_a3_bw?: number;
    rate_a3_color?: number;
    duplex_discount_percent?: number;
  };
}

export interface PricingResult {
  totalDocumentPages: number;
  totalPrintSides: number;
  effectivePageRate: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  totalAmount: number;
}

export class PricingEngine {
  static calculate(opts: PricingOptions): PricingResult {
    const { items, copies = 1, colorMode, paperSize, isDuplex = false, rates } = opts;

    // 1. Calculate active document pages
    const totalDocumentPages = items.reduce((acc, item) => {
      const p = item.selectedPageCount !== undefined ? item.selectedPageCount : item.pageCount;
      return acc + Math.max(1, p);
    }, 0);

    const safeCopies = Math.max(1, copies);
    const totalPrintSides = totalDocumentPages * safeCopies;

    // 2. Determine base unit rate
    let effectivePageRate = rates.rate_a4_bw;
    if (paperSize === "A4") {
      effectivePageRate = colorMode === "bw" ? rates.rate_a4_bw : rates.rate_a4_color;
    } else if (paperSize === "Legal") {
      effectivePageRate = colorMode === "bw" ? rates.rate_legal_bw : rates.rate_legal_color;
    } else if (paperSize === "A3") {
      effectivePageRate = colorMode === "bw" ? (rates.rate_a3_bw || 15.0) : (rates.rate_a3_color || 40.0);
    }

    const subtotal = totalPrintSides * effectivePageRate;

    // 3. Duplex discount
    let discountPercent = 0;
    let discountAmount = 0;

    if (isDuplex && totalDocumentPages > 1 && (rates.duplex_discount_percent || 0) > 0) {
      discountPercent = rates.duplex_discount_percent || 10;
      discountAmount = Math.round((subtotal * (discountPercent / 100)) * 100) / 100;
    }

    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

    return {
      totalDocumentPages,
      totalPrintSides,
      effectivePageRate,
      subtotal,
      discountPercent,
      discountAmount,
      totalAmount,
    };
  }
}
