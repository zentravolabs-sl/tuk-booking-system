const PLACEHOLDER = /whatsapp|email booking|^international$|sri lanka\s*\/\s*international/i;

/** Returns a real country name, or "" for placeholder values. */
export function cleanCountry(country?: string | null): string {
  const c = (country ?? "").trim();
  return !c || PLACEHOLDER.test(c) ? "" : c;
}

/*Backend Code*/