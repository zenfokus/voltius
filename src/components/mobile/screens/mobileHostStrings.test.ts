import { expect, test } from "vitest";
import { assembleLocales } from "@/i18n/bundles";

const bundles = assembleLocales(
  import.meta.glob("../../../i18n/locales/*/*.json", { eager: true }) as Record<string, { default: Record<string, unknown> }>,
);

test.each(Object.entries(bundles))("%s supplies the host section labels, including regional fallbacks", (_locale, bundle) => {
  const mobile = bundle.mobile as { hostsScreen?: Record<string, string> };
  for (const key of ["pinned", "recentlyConnected"]) {
    expect(mobile?.hostsScreen?.[key]).toBeTruthy();
  }
  expect((bundle.home as { allHosts?: { title?: string } })?.allHosts?.title).toBeTruthy();
});
