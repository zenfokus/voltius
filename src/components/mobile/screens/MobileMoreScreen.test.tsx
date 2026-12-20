// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useUIStore } from "@/stores/uiStore";
import MobileMoreScreen from "./MobileMoreScreen";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useSubscriptionStore } from "@/stores/subscriptionStore";
import { deriveTierFlags } from "@/stores/subscriptionTier";
import { acme, forgetTeams, nameSeatTeam } from "@/services/planDisplay.testHarness";
import { useThemeStore } from "@/stores/themeStore";
import { useMobileTerminalPreferences } from "../mobileTerminalPreferences";
import { getSettingsNav } from "@/components/settings/settingsNav";
import { mobileSettingsNav } from "@/components/settings/settingsMobileCore";
import i18n from "@/i18n";
import { PreviewContentScope } from "@/components/preview/PreviewScope";
import { startPreview, stopPreview } from "@/test/preview";

vi.mock("../MobileHeader", () => ({ default: () => null }));
vi.mock("@/services/account", () => ({ getCurrentUserEmail: async () => null }));
const toast = vi.hoisted(() => vi.fn());
vi.mock("@/services/appToast", () => ({ appToast: toast }));
afterEach(() => {
  cleanup();
  stopPreview();
  vi.restoreAllMocks();
});

test("opens Import/Export from More", () => {
  const open = vi.spyOn(useUIStore.getState(), "openImportExport");
  const { container } = render(<MobileMoreScreen />);
  expect(container.querySelector(".overflow-y-auto")!.classList.contains("mobile-nav-scroll")).toBe(true);
  fireEvent.click(container.querySelector('[data-more-page="import-export"]')!);
  expect(open).toHaveBeenCalledWith("import");
});

test("import_export_is_greyed_and_refused_while_previewing", async () => {
  const open = vi.spyOn(useUIStore.getState(), "openImportExport").mockClear();
  startPreview();
  const { container } = render(<PreviewContentScope><MobileMoreScreen /></PreviewContentScope>);
  const row = container.querySelector<HTMLElement>('[data-more-page="import-export"]')!;
  const reason = i18n.t("members.viewAs.readOnly");
  expect(row.getAttribute("aria-disabled")).toBe("true");
  expect(row.textContent).toContain(reason);
  fireEvent.click(row);
  await vi.waitFor(() => expect(toast).toHaveBeenCalledWith("info", reason));
  expect(open).not.toHaveBeenCalled();
});

test("Vault settings for the active vault remains in Account / sync", () => {
  const { container } = render(<MobileMoreScreen />);
  const row = container.querySelector('[data-more-page="vault-settings"]')!;
  expect(row.closest("[data-settings-group]")?.getAttribute("data-settings-group")).toBe("account");
  fireEvent.click(row);
  expect(useMobileNavStore.getState().stack.slice(-1)[0]).toEqual({ kind: "vault-settings", vaultId: "personal" });
});

test("the account row names a seat plan and the team it comes through", () => {
  const initial = useSubscriptionStore.getState();
  nameSeatTeam();
  useSubscriptionStore.setState({
    ...deriveTierFlags({ tier: "teams", billing_tier: "free", seat_team: acme }, new Date()),
    accountMode: "server",
  });
  try {
    const { container } = render(<MobileMoreScreen />);
    expect(container.querySelector("[data-more-plan]")!.textContent).toBe("Teams · through your seat in Acme");
  } finally {
    useSubscriptionStore.setState(initial, true);
    forgetTeams();
  }
});


test("all existing mobile settings sections keep their original destinations", () => {
  const open = vi.spyOn(useUIStore.getState(), "openSettings");
  const { container } = render(<MobileMoreScreen />);
  expect([...container.querySelectorAll("[data-settings-group]")].map((el) => el.getAttribute("data-settings-group")))
    .toEqual(["account", "appearance", "terminal", "connections-files", "security", "other"]);
  for (const { id } of mobileSettingsNav(getSettingsNav())) {
    fireEvent.click(container.querySelector(`[data-more-page="settings-${id}"]`)!);
    expect(open).toHaveBeenLastCalledWith(id);
  }
  fireEvent.click(container.querySelector('[data-more-page="settings"]')!);
  expect(open).toHaveBeenLastCalledWith();
  fireEvent.click(container.querySelector('[data-more-page="extra-keys"]')!);
  expect(useUIStore.getState().extraKeysEditorOpen).toBe(true);
  useUIStore.setState({ extraKeysEditorOpen: false });
});

test("all More pages preserve their push destinations in grouped settings", () => {
  const { container } = render(<MobileMoreScreen />);
  for (const page of ["members"]) {
    fireEvent.click(container.querySelector(`[data-more-page="${page}"]`)!);
    expect(useMobileNavStore.getState().stack.slice(-1)[0]).toEqual({ kind: "more-page", page });
  }
});

test("theme choices switch from automation to manual, including AMOLED Black", () => {
  const initial = useThemeStore.getState();
  try {
    useThemeStore.setState({ mode: "system" });
    const { container } = render(<MobileMoreScreen />);
    for (const id of ["voltius-light", "amoled-black", "voltius"]) {
      const button = container.querySelector(`[data-settings-theme="${id}"]`)!;
      fireEvent.click(button);
      expect(useThemeStore.getState().mode).toBe("manual");
      expect(useThemeStore.getState().getActiveTheme().id).toBe(id);
      expect(button.getAttribute("aria-pressed")).toBe("true");
    }
  } finally { useThemeStore.setState(initial, true); }
});

test("snippet switch updates the persisted terminal preference in both directions", () => {
  useMobileTerminalPreferences.setState({ snippetBarVisible: true });
  render(<MobileMoreScreen />);
  const toggle = screen.getByRole("switch", { name: i18n.t("mobile.terminalTopBar.snippetBar") });
  for (const expected of [false, true]) {
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe(String(expected));
    expect(useMobileTerminalPreferences.getState().snippetBarVisible).toBe(expected);
    expect(JSON.parse(localStorage.getItem("voltius-mobile-terminal-preferences")!).state.snippetBarVisible).toBe(expected);
  }
});

test("font and sign-in shortcuts keep their existing handlers", () => {
  const initial = useSubscriptionStore.getState();
  useSubscriptionStore.setState({ accountMode: "local" });
  const signin = vi.spyOn(useUIStore.getState(), "openCloudAuth");
  const open = vi.spyOn(useUIStore.getState(), "openSettings");
  try {
    const { container } = render(<MobileMoreScreen />);
    fireEvent.click(container.querySelector('[data-more-signin] button')!);
    expect(signin).toHaveBeenCalledWith("signin");
    fireEvent.click(container.querySelector('[data-more-page="font"]')!);
    expect(open).toHaveBeenCalledWith("appearance");
  } finally { useSubscriptionStore.setState(initial, true); }
});


test("headings and font summary resolve labels and effective font overrides", () => {
  const initial = useUIStore.getState().terminalFontSize;
  useUIStore.setState({ terminalFontSize: 19 });
  try {
    const { container } = render(<MobileMoreScreen />);
    expect(screen.getByRole("heading", { name: i18n.t("mobile.settingsGroups.appearance") }).textContent).not.toContain("mobile.");
    expect(container.querySelector('[data-more-page="font"]')!.textContent).toContain("19 px");
    for (const heading of container.querySelectorAll("h2")) {
      expect(heading.className).toContain("text-(--t-text-dim)");
      expect(heading.className).not.toMatch(/uppercase|text-\(--t-accent/);
    }
  } finally { useUIStore.setState({ terminalFontSize: initial }); }
});


test("terminal controls and connection settings occupy separate groups", () => {
  const { container } = render(<MobileMoreScreen />);
  const terminal = screen.getByRole("region", { name: i18n.t("mobile.settingsGroups.terminal") });
  const connections = screen.getByRole("region", { name: i18n.t("mobile.settingsGroups.connectionsFiles") });
  expect([...terminal.querySelectorAll("[data-more-page]")].map((row) => row.getAttribute("data-more-page")))
    .toEqual(["extra-keys", "settings-terminal"]);
  expect(terminal.contains(screen.getByRole("switch", { name: i18n.t("mobile.terminalTopBar.snippetBar") }))).toBe(true);
  expect([...connections.querySelectorAll("[data-more-page]")].map((row) => row.getAttribute("data-more-page")))
    .toEqual(["settings-portForwarding", "sftp", "settings-sftp", "settings-hosts"]);
  expect(container.querySelectorAll("[data-settings-group]")).toHaveLength(6);
});

test("settings rows have distinct accessible labels from management pages and headings", () => {
  render(<MobileMoreScreen />);
  const open = vi.spyOn(useUIStore.getState(), "openSettings");
  for (const id of ["appearance", "terminal", "portForwarding", "sftp", "hosts"]) {
    const row = screen.getByRole("button", { name: i18n.t(`mobile.settingsRows.${id}`) });
    expect(row.getAttribute("data-more-page")).toBe(`settings-${id}`);
    expect(row.textContent).not.toBe(i18n.t(`settings.nav.${id}.label`));
    fireEvent.click(row);
    expect(open).toHaveBeenLastCalledWith(id);
  }
});

test("vault management entries leave Settings and SFTP remains directly reachable", () => {
  const { container } = render(<MobileMoreScreen />);
  for (const page of ["keychain", "port-forwarding", "known-hosts", "logs"]) expect(container.querySelector(`[data-more-page="${page}"]`)).toBeNull();
  fireEvent.click(container.querySelector('[data-more-page="vaults"]')!);
  expect(useMobileNavStore.getState().sheet).toEqual({ kind: "vault-switcher" });
  fireEvent.click(container.querySelector('[data-more-page="sftp"]')!);
  expect(useMobileNavStore.getState().tab).toBe("sftp");
});
