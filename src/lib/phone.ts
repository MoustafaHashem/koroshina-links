/**
 * Normalizes and validates Egyptian mobile numbers.
 * Accepts formats like: 01012345678, +201012345678, 201012345678, 00201012345678
 * Converts Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) to Western digits first.
 */
export function toWesternDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizeEgyptianPhone(raw: string): string | null {
  const western = toWesternDigits(raw).replace(/[\s\-().+]/g, "");

  let local = western;
  if (local.startsWith("0020")) {
    local = "0" + local.slice(4);
  } else if (local.startsWith("20") && local.length === 12) {
    local = "0" + local.slice(2);
  } else if (local.length === 10 && /^1[0125]\d{8}$/.test(local)) {
    local = "0" + local;
  }

  if (/^01[0125]\d{8}$/.test(local)) {
    return local;
  }

  return null;
}

export function toWhatsAppNumber(localPhone: string): string {
  const normalized = normalizeEgyptianPhone(localPhone);
  if (normalized) {
    return `2${normalized}`;
  }
  const digits = toWesternDigits(localPhone).replace(/\D/g, "");
  return digits.startsWith("20") ? digits : `20${digits.replace(/^0/, "")}`;
}

export const BRAND_WHATSAPP_NUMBER = "201127302787";
export const BRAND_INSTAGRAM_URL = "https://www.instagram.com/koroshina.do";
export const BRAND_FACEBOOK_URL = "https://www.facebook.com/koroshina.do";
