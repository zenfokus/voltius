import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, fireEvent, screen, act } from "@testing-library/react";
import { useMobileNavStore, setDatabaseCloseGuard } from "@/stores/mobileNavStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useVaultStore } from "@/stores/vaultStore";
import { leaveMobileTerminal, observeMobileNavigation, selectMobileTab, useMobileNavigation } from "./mobileNavigation";
import BottomTabBar from "./BottomTabBar";
import MobileConnectionsScreen from "./screens/MobileConnectionsScreen";
import MobileVaultsScreen from "./screens/MobileVaultsScreen";

vi.mock("@iconify/react", () => ({ Icon: () => null }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));
vi.mock("./MobileHeader", () => ({ default: () => null, HeaderActions: () => null }));
vi.mock("./useOpenHost", () => ({ useOpenHost: () => openHost }));
const openHost = vi.fn();
let stop: () => void;
beforeEach(() => {
  useMobileNavStore.setState({ tab: "hosts", lastNonTerminalTab: "hosts", stack: [], sheet: null });
  useMobileNavigation.setState({ connections: false, returnConnections: false, docked: false });
  useSessionStore.setState({ sessions: [], activeSessionId: null });
  useVaultStore.setState({ selectedVaultIds: ["personal"], vaults: [] });
  useConnectionStore.setState({ connections: [], teamConnections: {} });
  openHost.mockClear();
  stop = observeMobileNavigation();
});
afterEach(() => { cleanup(); stop(); setDatabaseCloseGuard(() => false); });

const ssh = { id: "s1", connectionId: "c1", connectionName: "server", status: "connected", type: "ssh" } as const;

test("three tabs keep legacy destinations under Vaults and badge terminal sessions only", () => {
  useSessionStore.setState({ sessions: [ssh, { ...ssh, id: "db", type: "database" }] });
  const view = render(<BottomTabBar />);
  expect(view.container.querySelectorAll("[data-mobile-tab]")).toHaveLength(3);
  fireEvent.click(screen.getByLabelText("mobile.navigation.connections"));
  expect(view.container.querySelector('[data-mobile-tab="connections"]')?.getAttribute("aria-current")).toBe("page");
  expect(screen.getByText("1")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("mobile.more.settings"));
  expect(useMobileNavStore.getState().tab).toBe("more");
  act(() => useMobileNavStore.getState().setTab("sftp"));
  expect(view.container.querySelector('[data-mobile-tab="vaults"]')?.getAttribute("aria-current")).toBe("page");
});

test.each(["vaults", "connections", "settings"] as const)("terminal exit returns to %s, including Android's shared exit action", (tab) => {
  useSessionStore.setState({ sessions: [ssh] });
  selectMobileTab(tab);
  useMobileNavStore.getState().setTab("terminal");
  leaveMobileTerminal();
  expect(useMobileNavStore.getState().tab).toBe(tab === "settings" ? "more" : "hosts");
  expect(useMobileNavigation.getState().connections).toBe(tab === "connections");
  expect(useMobileNavigation.getState().docked).toBe(true);
});

test("opening sheets and pushed pages preserves the Connections root", () => {
  selectMobileTab("connections");
  useMobileNavStore.getState().openSheet({ kind: "vault-switcher" });
  useMobileNavStore.getState().closeSheet();
  useMobileNavStore.getState().push({ kind: "account" });
  useMobileNavStore.getState().pop();
  expect(useMobileNavigation.getState().connections).toBe(true);
});

test("live cards follow status changes, filter pane sessions, and activate the tapped terminal", () => {
  useSessionStore.setState({ sessions: [ssh, { ...ssh, id: "s2", status: "connecting" }, { ...ssh, id: "db", type: "database" }] });
  selectMobileTab("connections");
  const view = render(<MobileConnectionsScreen />);
  expect(view.container.querySelector(".overflow-y-auto")!.classList.contains("mobile-nav-scroll")).toBe(true);
  expect(view.container.querySelectorAll("[data-mobile-live-session]")).toHaveLength(2);
  expect(view.container.querySelector('[data-mobile-live-session="s1"] [data-row-status]')?.getAttribute("data-row-status")).toBe("on");
  act(() => useSessionStore.setState({ sessions: [{ ...ssh, status: "disconnected" }] }));
  expect(screen.getByText("mobile.navigation.status.disconnected")).toBeTruthy();
  expect(view.container.querySelector('[data-mobile-live-session="s1"] [data-row-status]')?.getAttribute("data-row-status")).toBe("off");
  fireEvent.click(screen.getByText("server"));
  expect(useSessionStore.getState().activeSessionId).toBe("s1");
  expect(useMobileNavStore.getState().tab).toBe("terminal");
  leaveMobileTerminal();
  expect(useMobileNavigation.getState().connections).toBe(true);
});

test("recent hosts use shared ordering, selected vault scope, and host opening", () => {
  useConnectionStore.setState({ connections: [
    { id: "old", name: "old", last_used_at: "2026-01-01" },
    { id: "new", name: "new", last_used_at: "2026-12-01" },
    { id: "other", name: "other", vault_id: "other", last_used_at: "2026-12-19" },
    { id: "ftp", name: "ftp", connection_type: "ftp", last_used_at: "2026-12-19" },
  ] as never });
  const view = render(<MobileConnectionsScreen />);
  expect([...view.container.querySelectorAll("[data-mobile-recent-connection]")].map((e) => e.getAttribute("data-mobile-recent-connection"))).toEqual(["ftp", "new", "old"]);
  fireEvent.click(screen.getByText("new"));
  expect(openHost).toHaveBeenCalledWith("new");
});

test("Vault categories open existing pages through the navigation stack", () => {
  const view = render(<MobileVaultsScreen />);
  expect(view.container.textContent).toContain("Terminion");
  const categories = view.container.querySelector("[data-mobile-vault-list]")!;
  const pages = ["groups", "hosts", "snippets", "keychain", "port-forwarding", "known-hosts", "logs"];
  expect(categories.querySelectorAll("button")).toHaveLength(7);
  for (const page of pages) {
    fireEvent.click(categories.querySelector(`[data-vault-category="${page}"]`)!);
    expect(useMobileNavStore.getState().stack.slice(-1)[0]).toEqual({ kind: ["hosts", "groups", "snippets"].includes(page) ? "vault-page" : "more-page", page });
    useMobileNavStore.getState().pop();
  }
});


test("leaving an empty terminal does not enable the sessions dock", () => {
  useMobileNavStore.getState().setTab("terminal");
  leaveMobileTerminal();
  expect(useMobileNavigation.getState().docked).toBe(false);
});


test("tab selection respects the existing database close guard", () => {
  useMobileNavStore.setState({ stack: [{ kind: "database", sessionId: "db", connectionId: "db-host" }] });
  setDatabaseCloseGuard(() => true);
  selectMobileTab("connections");
  expect(useMobileNavigation.getState().connections).toBe(false);
  expect(useMobileNavStore.getState().stack).toHaveLength(1);
});


test("glass navigation keeps visible labels, accent selection, and floating safe-area spacing", () => {
  const view = render(<BottomTabBar />);
  expect(screen.getByText("mobile.navigation.vaults")).toBeTruthy();
  expect(screen.getByRole("button", { name: "mobile.navigation.vaults" })).toBeTruthy();
  const nav = view.container.querySelector("nav")!;
  expect(nav.className).toContain("mobile-glass-capsule");
  expect(nav.className).toContain("shrink-0");
  expect(nav.style.position).toBe("absolute");
  expect(nav.style.bottom).toBe("0px");
  expect(nav.style.left).toBe("var(--vt-safe-left)");
  expect(nav.style.right).toBe("var(--vt-safe-right)");
  expect(nav.style.zIndex).toBe("35");
  expect(nav.style.height).toBe("64px");
  expect(nav.style.marginBottom).toBe("calc(12px + var(--vt-safe-bottom))");
  expect(nav.style.marginLeft).toBe("12px");
  expect(nav.style.marginRight).toBe("12px");
  const active = view.container.querySelector<HTMLElement>('[data-mobile-tab="vaults"]')!;
  expect(active.style.color).toBe("var(--t-accent)");
  expect(active.className).toContain("min-h-12");
  expect(active.className).toContain("min-w-12");
  const pill = active.querySelector<HTMLElement>("[data-mobile-tab-indicator]")!;
  expect(pill.style.background).toBe("var(--m-surface-3)");
  expect(pill.style.opacity).toBe("1");
  expect(active.querySelector("svg")?.getAttribute("data-mobile-tab-icon")).toBe("filled");
  fireEvent.click(screen.getByRole("button", { name: "mobile.navigation.connections" }));
  expect(active.style.color).toBe("var(--t-text-dim)");
  expect(pill.style.opacity).toBe("0");
  expect(active.querySelector("svg")?.getAttribute("data-mobile-tab-icon")).toBe("outline");
  expect(view.container.querySelectorAll('[data-mobile-tab-icon="filled"]')).toHaveLength(1);
});

test.each(["vaults", "connections", "settings"] as const)("%s icon is bundled SVG with outline and filled variants", (tab) => {
  const view = render(<BottomTabBar />);
  const button = view.container.querySelector<HTMLElement>(`[data-mobile-tab="${tab}"]`)!;
  fireEvent.click(button);
  const svg = button.querySelector("svg")!;
  expect(svg.getAttribute("width")).toBe("24");
  expect(svg.getAttribute("height")).toBe("24");
  expect(svg.getAttribute("stroke-linecap")).toBe("round");
  expect(svg.getAttribute("aria-hidden")).toBe("true");
  expect(svg.querySelector('[fill="currentColor"]')).not.toBeNull();
  act(() => selectMobileTab(tab === "vaults" ? "settings" : "vaults"));
  expect(svg.querySelector('[fill="currentColor"]')).toBeNull();
});

test("Connections deduplicate live/pinned/recent hosts and cap recents", () => {
  useSessionStore.setState({ sessions: [ssh] });
  useConnectionStore.setState({ connections: [
    { id: "c1", name: "live", pinned: true },
    { id: "pin", name: "pin", pinned: true, last_used_at: "2026-12-19" },
    ...Array.from({ length: 7 }, (_, i) => ({ id: `recent-${i}`, name: `recent-${i}`, last_used_at: `2026-12-${10 + i}` })),
  ] as never });
  const { container } = render(<MobileConnectionsScreen />);
  expect([...container.querySelectorAll('[data-mobile-host-section="pinned"] [data-mobile-host]')].map((e) => e.getAttribute("data-mobile-host"))).toEqual(["pin"]);
  expect([...container.querySelectorAll("[data-mobile-recent-connection]")].map((e) => e.getAttribute("data-mobile-recent-connection"))).toEqual(["recent-6", "recent-5", "recent-4", "recent-3", "recent-2"]);
  expect(container.querySelectorAll('[data-mobile-host="c1"]')).toHaveLength(1);
  expect(container.querySelectorAll('[data-mobile-host-section="pinned"] [data-mobile-host="c1"], [data-mobile-host-section="recent"] [data-mobile-host="c1"]')).toHaveLength(0);
  fireEvent.click(screen.getByText("pin"));
  expect(openHost).toHaveBeenCalledWith("pin");
});

test("single vault is static; multiple vaults expose the switch sheet and category search", () => {
  useVaultStore.setState({ vaults: [{ id: "personal", name: "Personal" }] });
  const { container } = render(<MobileVaultsScreen />);
  expect(container.querySelector("[data-single-vault]")?.tagName).toBe("DIV");
  expect(container.querySelector("button[data-mobile-vault-card]")).toBeNull();
  act(() => useVaultStore.setState({ vaults: [{ id: "personal", name: "Personal" }, { id: "second", name: "Second" }] }));
  fireEvent.click(container.querySelector("button[data-mobile-vault-card]")!);
  expect(useMobileNavStore.getState().sheet).toEqual({ kind: "vault-switcher" });
  fireEvent.change(screen.getByPlaceholderText("mobile.vaults.search"), { target: { value: "groups" } });
  expect(container.querySelectorAll("[data-vault-category]")).toHaveLength(1);
});

test("Vault search finds scoped hosts by name, address and tags and opens them", () => {
  useConnectionStore.setState({ connections: [
    { id: "named", name: "needle", host: "one" },
    { id: "address", name: "Address", host: "needle.example" },
    { id: "tagged", name: "Tagged", host: "three", tags: ["needle"] },
    { id: "other", name: "needle outside", host: "four", vault_id: "other" },
  ] as never });
  const { container } = render(<MobileVaultsScreen />);
  expect(container.querySelectorAll("[data-mobile-host]")).toHaveLength(0);
  fireEvent.change(screen.getByPlaceholderText("mobile.vaults.search"), { target: { value: "needle" } });
  expect([...container.querySelectorAll("[data-mobile-host]")].map((e) => e.getAttribute("data-mobile-host"))).toEqual(["named", "address", "tagged"]);
  fireEvent.click(screen.getByText("Tagged"));
  expect(openHost).toHaveBeenCalledWith("tagged");
});

test("Connections host cards show avatars, endpoint and explicit live/off edges", () => {
  useSessionStore.setState({ sessions: [{ ...ssh, connectedUsername: "deploy" }] });
  useConnectionStore.setState({ connections: [
    { id: "c1", name: "server", host: "10.0.0.1", username: "root", port: 22 },
    { id: "pin", name: "NAS", host: "nas.lan", username: "admin", port: 22, pinned: true },
    { id: "recent", name: "Staging", host: "staging.lan", username: "ci", port: 22, last_used_at: "2026-12-20" },
  ] as never });
  const { container } = render(<MobileConnectionsScreen />);
  expect(screen.getByText("deploy@10.0.0.1")).toBeTruthy();
  expect(screen.getByText("admin@nas.lan")).toBeTruthy();
  expect(screen.getByText("ci@staging.lan")).toBeTruthy();
  for (const [id, status] of [["c1", "on"], ["pin", "off"], ["recent", "off"]]) {
    const row = container.querySelector(`[data-mobile-host="${id}"]`)!;
    expect(row.querySelector("[data-row-status]")?.getAttribute("data-row-status")).toBe(status);
    expect(row.querySelector(".select-none")).toBeTruthy();
  }
});

test("empty Connections explains live/recent sections and omits pinned", () => {
  const { container } = render(<MobileConnectionsScreen />);
  expect(screen.getByText("mobile.terminalScreen.noActiveSessions")).toBeTruthy();
  expect(screen.getByText("mobile.navigation.noRecentConnections")).toBeTruthy();
  expect(container.querySelector('[data-mobile-host-section="pinned"]')).toBeNull();
});

test("Settings icon is three horizontal sliders with round knobs", () => {
  const { container } = render(<BottomTabBar />);
  const svg = container.querySelector('[data-mobile-tab="settings"] svg')!;
  expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
  expect(svg.getAttribute("stroke-width")).toBe("1.7");
  expect([...svg.querySelectorAll("circle")].map((c) => [c.getAttribute("cx"), c.getAttribute("cy"), c.getAttribute("r")])).toEqual([["9", "6", "2"], ["15", "12", "2"], ["9", "18", "2"]]);
});
