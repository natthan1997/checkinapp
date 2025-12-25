import { cookies, headers } from "next/headers";
import { isLocale, LANG_COOKIE_NAME, type Locale } from "@/lib/i18n";

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const c = cookieStore.get(LANG_COOKIE_NAME)?.value;
  if (isLocale(c)) return c;

  const accept = headerStore.get("accept-language") ?? "";
  const normalized = accept.toLowerCase();

  if (normalized.includes("th")) return "th";
  if (normalized.includes("ko")) return "ko";
  if (normalized.includes("zh")) return "zh";
  if (normalized.includes("ja")) return "ja";

  return "en";
}
