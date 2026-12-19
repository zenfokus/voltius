import { expect, test } from "vitest";
import { assembleLocales } from "@/i18n/bundles";

const bundles = assembleLocales(
  import.meta.glob("../../../i18n/locales/*/*.json", { eager: true }) as Record<string, { default: Record<string, unknown> }>,
);

test.each(Object.entries(bundles))("%s supplies the terminal labels, including regional fallbacks", (_locale, bundle) => {
  const mobile = bundle.mobile as { terminalTopBar?: Record<string, string> };
  for (const key of ["sessions", "snippetBar"]) {
    expect(mobile?.terminalTopBar?.[key]).toBeTruthy();
  }
  expect(mobile.terminalTopBar?.sessions).toContain("{{count}}");
});
