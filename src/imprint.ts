// Postal address for /impressum/ and /datenschutz/. This repo is public, so the address is not in the code: it comes
// from the build variable IMPRINT_ADDRESS (Cloudflare Pages > Settings > Variables, Production only), lines separated
// by "|": "Musterstraße 1|12345 Musterstadt". IMPRINT_PHONE is optional. Without an address neither the two pages nor
// their footer links are built.
const address = (process.env.IMPRINT_ADDRESS ?? '').split('|').map((l) => l.trim()).filter(Boolean);

export const imprint = address.length ? { address, phone: process.env.IMPRINT_PHONE?.trim() } : null;
