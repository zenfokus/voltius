import { test, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, act, fireEvent, waitFor } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));
vi.mock("@iconify/react", () => ({ Icon: () => null }));
vi.mock("@/services/teamVaultSync", () => ({ fetchTeamData: vi.fn(async () => {}) }));

vi.mock("./MobileSessionLayer", () => ({ default: ({ visible }: { visible: boolean }) => <div data-testid="session-layer" data-visible={visible} /> }));
vi.mock("@/hooks/usePfToastBridge", () => ({ usePfToastBridge: () => {} }));
vi.mock("./screens/MobileVaultsScreen", () => ({ default: () => <Probe id="hosts" /> }));
vi.mock("./screens/MobileSnippetsScreen", () => ({ default: () => <Probe id="snippets" /> }));
vi.mock("./screens/MobileKeychainScreen", () => ({ default: () => <Probe id="keychain" /> }));
vi.mock("./sheets/HostActionsSheet", () => ({ default: () => <Probe id="host-actions" /> }));
vi.mock("./sheets/VaultSwitcherSheet", () => ({ default: () => <Probe id="vault-switcher" /> }));
vi.mock("@/components/hosts/TeamSessions", () => ({ TeamSessions: () => <Probe id="team-sessions" /> }));
vi.mock("./panels/MobileSftpScreen", () => ({ default: () => null }));
vi.mock("./MobileRemoteDeviceSessions", () => ({ default: () => <div>remote-sessions</div> }));

import { usePreviewActive } from "@/hooks/previewScope";
import MobileShell from "./MobileShell";
import { selectMobileTab, useMobileNavigation } from "./mobileNavigation";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useSessionStore } from "@/stores/sessionStore";
import { startPreview, stopPreview } from "@/test/preview";
import { usePreviewStore } from "@/stores/previewStore";

function Probe({ id }: { id: string }) {
  return <div data-testid={id}>{String(usePreviewActive() !== null)}</div>;
}

beforeEach(() => {
  useMobileNavStore.setState({ tab: "hosts", stack: [], sheet: null });
  useSessionStore.setState({ sessions: [], activeSessionId: null });
  useMobileNavigation.setState({ connections: false, returnConnections: false, docked: false });
  startPreview();
});
afterEach(() => {
  cleanup();
  stopPreview();
  usePreviewStore.setState({ draft: null });
});

test("tab_screens_and_pushed_pages_are_in_the_content_scope", () => {
  useMobileNavStore.setState({ stack: [{ kind: "more-page", page: "keychain" }] });
  render(<MobileShell />);
  expect(screen.getByTestId("keychain").textContent).toBe("true");
});

test("tab screens are in the content scope", () => {
  render(<MobileShell />);
  expect(screen.getByTestId("hosts").textContent).toBe("true");
});

test("content_sheets_are_in_the_content_scope", () => {
  useMobileNavStore.setState({ sheet: { kind: "host-actions", hostId: "h1" } });
  render(<MobileShell />);
  expect(screen.getByTestId("host-actions").textContent).toBe("true");
});

test("vault_switcher_is_outside_the_content_scope", () => {
  useMobileNavStore.setState({ sheet: { kind: "vault-switcher" } });
  render(<MobileShell />);
  expect(screen.getByTestId("vault-switcher").textContent).toBe("false");
});

test("remote_device_sessions_not_rendered_while_previewing", async () => {
  const { default: Real } = await vi.importActual<typeof import("./screens/MobileHostsScreen")>("./screens/MobileHostsScreen");
  const { PreviewContentScope } = await import("@/hooks/previewScope");
  const view = render(<PreviewContentScope><Real /></PreviewContentScope>);
  expect(view.queryByText("remote-sessions")).toBeNull();
  stopPreview();
  view.rerender(<PreviewContentScope><Real /></PreviewContentScope>);
  expect(view.queryByText("remote-sessions")).not.toBeNull();
});

test("sessions_page_renders_team_sessions", () => {
  useMobileNavStore.setState({ stack: [{ kind: "more-page", page: "sessions" }] });
  render(<MobileShell />);
  expect(screen.getByTestId("team-sessions").textContent).toBe("true");
  expect(document.querySelector("[data-vt-hit-scope] [data-testid='team-sessions']")).not.toBeNull();
  expect(screen.getByTestId("team-sessions").parentElement!.className).toMatch(/(?=.*\bpx-4\b)(?=.*\bbreak-words\b)/);
});

test("draft bar floats above navigation only while the sheet is closed", () => {
  const bars = () => document.querySelectorAll("[data-mobile-view-as-draft]");
  const { container, rerender } = render(<MobileShell />);
  expect(bars().length).toBe(0);

  act(() => usePreviewStore.setState({ draft: { role_ids: [], allow: 0, deny: 0 } }));
  rerender(<MobileShell />);
  expect(bars().length).toBe(1);
  expect(bars()[0].classList.contains("mobile-draft-overlay")).toBe(true);
  expect(container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-draft-floating")).toBe(true);
  expect(bars()[0].previousElementSibling!.hasAttribute("data-mobile-tab-content")).toBe(true);
  expect(bars()[0].nextElementSibling!.hasAttribute("data-mobile-tab-bar")).toBe(true);

  act(() => usePreviewStore.setState({ side: { kind: "access" } }));
  rerender(<MobileShell />);
  expect(bars().length).toBe(1);
  expect(bars()[0].closest("[data-mobile-sheet-footer]")).not.toBeNull();
});


test("terminal overlay preserves the session layer, exits to Connections, and docks only in Vaults/Settings", async () => {
  stopPreview();
  useSessionStore.setState({ sessions: [{ id: "live", connectionId: "host", connectionName: "live-host", type: "ssh", status: "connected" }], activeSessionId: "live" });
  const view = render(<MobileShell />);
  expect(view.container.querySelector("[data-mobile-session-dock]")).toBeNull();
  const layer = screen.getByTestId("session-layer");
  act(() => selectMobileTab("connections"));
  fireEvent.click(view.container.querySelector('[data-mobile-live-session="live"] button')!);
  await waitFor(() => expect(layer.getAttribute("data-visible")).toBe("true"));
  await waitFor(() => expect(view.container.querySelector("[data-mobile-tab-bar]")).toBeNull());
  expect(view.container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-nav-visible")).toBe(false);
  expect(view.container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-dock-visible")).toBe(false);
  fireEvent.click(view.container.querySelector("[data-mobile-terminal-exit]")!);
  await waitFor(() => expect(view.container.querySelector("[data-mobile-connections]")).not.toBeNull());
  expect(screen.getByTestId("session-layer")).toBe(layer);
  expect(view.container.querySelector("[data-mobile-session-dock]")).toBeNull();
  expect(view.container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-dock-visible")).toBe(false);
  act(() => selectMobileTab("vaults"));
  await waitFor(() => expect(screen.getByTestId("hosts")).toBeTruthy());
  const dock = view.container.querySelector<HTMLElement>("[data-mobile-session-dock]")!;
  expect(dock).not.toBeNull();
  expect(view.container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-nav-visible")).toBe(true);
  expect(dock.className).toContain("rounded-full");
  expect(dock.className).toContain("mobile-glass-capsule");
  expect(dock.className).toContain("absolute");
  expect(dock.className).toContain("mobile-session-dock");
  expect(view.container.querySelector("[data-mobile-shell]")!.hasAttribute("data-mobile-dock-visible")).toBe(true);
  expect(dock.nextElementSibling!.hasAttribute("data-mobile-tab-bar")).toBe(true);
  expect(view.container.querySelector("[data-mobile-tab-content]")!.className).toContain("min-h-0");
  expect(dock.hasAttribute("data-snackbar-anchor")).toBe(true);
  act(() => selectMobileTab("settings"));
  await waitFor(() => expect(view.container.querySelector("[data-mobile-grouped-settings]")).not.toBeNull());
  expect(view.container.querySelector("[data-mobile-session-dock]")).not.toBeNull();
  act(() => selectMobileTab("connections"));
  await waitFor(() => expect(view.container.querySelector("[data-mobile-connections]")).not.toBeNull());
  expect(view.container.querySelector("[data-mobile-session-dock]")).toBeNull();
  fireEvent.click(view.container.querySelector('[data-mobile-live-session="live"] button')!);
  await waitFor(() => expect(layer.getAttribute("data-visible")).toBe("true"));
  act(() => { expect(window.__voltiusBack?.()).toBe(true); });
  await waitFor(() => expect(view.container.querySelector("[data-mobile-connections]")).not.toBeNull());
  act(() => useSessionStore.setState({ sessions: [], activeSessionId: null }));
  expect(view.container.querySelector("[data-mobile-session-dock]")).toBeNull();
});


test("Snippets uses the shared panel header back button and returns to Vaults", async () => {
  useMobileNavStore.setState({ tab: "snippets" });
  const view = render(<MobileShell />);
  expect(screen.getByTestId("snippets").textContent).toBe("true");
  const back = view.container.querySelector<HTMLButtonElement>("[data-mobile-back]")!;
  expect(back.className).toContain("vt-icon-btn");
  expect(back.getAttribute("aria-label")).toBe("mobile.navigation.vaults");
  expect(back.closest("header")).not.toBeNull();
  fireEvent.click(back);
  await waitFor(() => expect(screen.getByTestId("hosts")).toBeTruthy());
  expect(useMobileNavStore.getState().tab).toBe("hosts");
  expect(useMobileNavigation.getState().connections).toBe(false);
});


test("pushed pages disable bottom clearance and keep the tab content full height", () => {
  const view = render(<MobileShell />);
  const shell = view.container.querySelector("[data-mobile-shell]")!;
  expect(shell.hasAttribute("data-mobile-nav-visible")).toBe(true);
  expect(view.container.querySelector<HTMLElement>("[data-mobile-tab-content]")!.style.paddingBottom).toBe("");
  act(() => useMobileNavStore.getState().push({ kind: "more-page", page: "keychain" }));
  expect(shell.hasAttribute("data-mobile-nav-visible")).toBe(false);
  expect(shell.hasAttribute("data-mobile-dock-visible")).toBe(false);
});
