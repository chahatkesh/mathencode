export const MAX_COURSE_PRICE = 10000;

export type CoursePricing = {
  listPrice: number;
  foundingPrice: number;
};

export type CoursePricingDraft = {
  listPrice: string;
  foundingPrice: string;
};

export function emptyPricingDraft(): CoursePricingDraft {
  return {
    listPrice: "",
    foundingPrice: "",
  };
}

export function pricingDraftFromCourse(
  pricing: CoursePricing | null,
): CoursePricingDraft {
  if (!pricing) return emptyPricingDraft();
  return {
    listPrice: String(pricing.listPrice),
    foundingPrice: String(pricing.foundingPrice),
  };
}

export function formatDollars(amount: number) {
  return `$${amount}`;
}
