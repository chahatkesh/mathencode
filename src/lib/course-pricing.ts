export const MAX_COURSE_PRICE = 10000;
export const MAX_PRICE_INSTALMENTS = 12;
export const MAX_FOUNDING_SEATS = 30;
export const MAX_PRICE_BADGES = 4;
export const MAX_PRICE_INCLUDED = 8;
export const MAX_PRICE_BADGE_LENGTH = 40;
export const MAX_PRICE_INCLUDED_LENGTH = 140;
export const MAX_PRICE_PERIOD_LENGTH = 80;
export const MAX_PRICE_NOTE_LENGTH = 40;

export type CoursePricing = {
  listPrice: number;
  foundingPrice: number;
  instalments: number;
  periodLabel: string;
  priceNote: string;
  foundingSeats: number;
  badges: string[];
  included: string[];
};

export type CoursePricingDraft = {
  listPrice: string;
  foundingPrice: string;
  instalments: string;
  periodLabel: string;
  priceNote: string;
  foundingSeats: string;
  badges: string[];
  included: string[];
};

export function emptyPricingDraft(): CoursePricingDraft {
  return {
    listPrice: "",
    foundingPrice: "",
    instalments: "4",
    periodLabel: "",
    priceNote: "",
    foundingSeats: "10",
    badges: [],
    included: [],
  };
}

export function pricingDraftFromCourse(
  pricing: CoursePricing | null,
): CoursePricingDraft {
  if (!pricing) return emptyPricingDraft();
  return {
    listPrice: String(pricing.listPrice),
    foundingPrice: String(pricing.foundingPrice),
    instalments: String(pricing.instalments),
    periodLabel: pricing.periodLabel,
    priceNote: pricing.priceNote,
    foundingSeats: String(pricing.foundingSeats),
    badges: [...pricing.badges],
    included: [...pricing.included],
  };
}

export function formatDollars(amount: number) {
  return `$${amount}`;
}

export function pricingSummary(pricing: CoursePricing) {
  const noun = pricing.instalments === 1 ? "instalment" : "instalments";
  return `${pricing.periodLabel} · paid in ${pricing.instalments} monthly ${noun}`;
}

export function cleanLines(lines: string[]) {
  return lines.map((line) => line.trim()).filter(Boolean);
}
