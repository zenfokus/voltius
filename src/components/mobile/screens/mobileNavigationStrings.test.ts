import { expect, test } from "vitest";
import { assembleLocales } from "@/i18n/bundles";

const bundles = assembleLocales(
  import.meta.glob("../../../i18n/locales/*/*.json", { eager: true }) as Record<string, { default: Record<string, unknown> }>,
);

test.each(Object.entries(bundles))("%s supplies navigation and session status labels including fallbacks", (_locale, bundle) => {
  const mobile = bundle.mobile as { navigation: Record<string, unknown>; more: { settings: string } };
  for (const key of ["vaults", "connections", "categories", "liveSessions", "recentConnections", "noRecentConnections"]) {
    expect(mobile.navigation[key]).toEqual(expect.any(String));
    expect(mobile.navigation[key]).not.toBe("");
  }
  for (const status of ["connected", "connecting", "disconnected", "error"]) {
    expect((mobile.navigation.status as Record<string, string>)[status]).toBeTruthy();
  }
  expect(mobile.more.settings).toBeTruthy();
});


test.each(Object.entries(bundles))("%s supplies all grouped settings labels", (_locale, bundle) => {
  const groups = (bundle.mobile as { settingsGroups: Record<string, string> }).settingsGroups;
  expect(Object.keys(groups).sort()).toEqual(["about", "account", "all", "appearance", "font", "other", "security", "terminal"]);
  for (const label of Object.values(groups)) expect(label.trim()).not.toBe("");
  expect(groups.about).toContain("Introitus");
});
