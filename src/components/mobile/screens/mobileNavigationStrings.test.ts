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
  expect(Object.keys(groups).sort()).toEqual(["about", "account", "all", "appearance", "connectionsFiles", "font", "other", "security", "terminal"]);
  for (const label of Object.values(groups)) expect(label.trim()).not.toBe("");
  expect(groups.about).toContain("Terminion");
});


test.each(Object.entries(bundles))("%s distinguishes settings labels from navigation targets", (_locale, bundle) => {
  const mobile = bundle.mobile as {
    settingsRows: Record<string, string>;
    settingsGroups: Record<string, string>;
    morePages: { portForwarding: string };
  };
  const nav = (bundle.settings as { nav: Record<string, { label: string }> }).nav;
  expect(Object.keys(mobile.settingsRows).sort()).toEqual(["appearance", "hosts", "portForwarding", "sftp", "terminal"]);
  for (const [id, label] of Object.entries(mobile.settingsRows)) {
    expect(label.trim()).not.toBe("");
    expect(label).not.toBe(nav[id].label);
    expect(label).not.toBe(mobile.settingsGroups[id]);
  }
  expect(mobile.settingsRows.portForwarding).not.toBe(mobile.morePages.portForwarding);
  expect(new Set(Object.values(mobile.settingsRows)).size).toBe(5);
});

test.each(Object.entries(import.meta.glob("../../../i18n/locales/*/mobile.json", { eager: true })))
  ("%s defines new settings strings without relying on fallback", (_path, module) => {
    const mobile = (module as { default: { mobile: { settingsGroups: Record<string, string>; settingsRows: Record<string, string> } } }).default.mobile;
    expect(mobile.settingsGroups.connectionsFiles.trim()).not.toBe("");
    for (const id of ["appearance", "terminal", "portForwarding", "sftp", "hosts"]) {
      expect(mobile.settingsRows[id].trim()).not.toBe("");
    }
  });

test.each(Object.entries(import.meta.glob("../../../i18n/locales/*/mobile.json", { eager: true })))
  ("%s defines Vaults strings without fallback", (_path, module) => {
    const labels = (module as { default: { mobile: { vaults: Record<string, string> } } }).default.mobile.vaults;
    for (const key of ["groups", "keys", "private", "team", "readOnly", "search"]) expect(labels[key].trim()).not.toBe("");
  });
