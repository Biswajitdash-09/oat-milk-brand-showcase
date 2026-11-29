/* Exact asset URLs (never re-host). Images are served through the
   Higgsfield proxy: https://images.higgs.ai/?default=1&output=webp&url=<encoded>&w=<w>&q=90 */

export const HIGGS_PROXY = "https://images.higgs.ai/?default=1&output=webp&url=";

export function proxied(url: string, w: number): string {
  return `${HIGGS_PROXY}${encodeURIComponent(url)}&w=${w}&q=90`;
}

export const LABEL_SHEET_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094739_47ee9cf8-fcc4-402d-8c88-3b54d8974f45.png";

export const ART_URLS = [
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094750_a84bfc6b-f01b-410a-85f8-3c966c625801.png",
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094754_2e6ec8e3-d94e-4b77-bd4d-61281f161d52.png",
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094759_82cf29f3-9ae8-48cb-9d17-e69dba82eb0d.png",
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094802_a4a8a4cd-fe3a-45f3-8aaa-7923dd61e3d8.png",
] as const;

export const LABEL_TEXTURE_URL = proxied(LABEL_SHEET_URL, 3840);
