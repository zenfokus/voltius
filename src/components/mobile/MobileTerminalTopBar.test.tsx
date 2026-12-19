import { describe, test, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, screen } from "@testing-library/react";
import { useSessionStore } from "@/stores/sessionStore";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(async () => undefined) }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async () => () => {}) }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));
vi.mock("@iconify/react", () => ({ Icon: () => null }));

vi.mock("@/services/closeSession", () => ({ closeSessionTabs: vi.fn() }));
import { closeSessionTabs } from "@/services/closeSession";
import { useMobileTerminalPreferences } from "./mobileTerminalPreferences";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useSessionStore.setState({ sessions: [], activeSessionId: null });
  useMobileTerminalPreferences.setState({ snippetBarVisible: true });
});

// Task 9: this is the persistent terminal-tab chrome — the case the notification-bell
// mobile gap matters most for, since a teammate blocked on a control request is sitting
// in an active session, not on the hosts/snippets/more tabs.
describe("MobileTerminalTopBar", () => {
  test("mounts the notification bell alongside its existing trailing icons", async () => {
    const { default: MobileTerminalTopBar } = await import("./MobileTerminalTopBar");
    const { container } = render(<MobileTerminalTopBar />);
    expect(container.querySelector('[title="notifications.bell.title"]')).not.toBeNull();
  });
});

test("a session chip carries the name the tab was given, not the connection", async () => {
  useSessionStore.setState({
    sessions: [{ id: "s1", connectionId: "c1", connectionName: "web-01", title: "deploy", status: "connected", type: "local" }],
    activeSessionId: "s1",
  });
  const { default: MobileTerminalTopBar } = await import("./MobileTerminalTopBar");
  const { container } = render(<MobileTerminalTopBar />);

  expect(container.querySelector('[data-mobile-session-chip="s1"]')!.textContent).toContain("deploy");
});

test("session chips form a tablist and mark the active one", async () => {
  useSessionStore.setState({
    sessions: [
      { id: "s1", connectionId: "c1", connectionName: "web-01", title: "web", status: "connected", type: "local" },
      { id: "s2", connectionId: "c2", connectionName: "db-01", title: "db", status: "connected", type: "local" },
    ],
    activeSessionId: "s2",
  });
  const { default: MobileTerminalTopBar } = await import("./MobileTerminalTopBar");
  const { container } = render(<MobileTerminalTopBar />);

  expect(container.querySelector('[role="tablist"]')).not.toBeNull();
  expect(container.querySelector('[data-mobile-session-chip="s2"]')!.getAttribute("aria-selected")).toBe("true");
  expect(container.querySelector('[data-mobile-session-chip="s1"]')!.getAttribute("aria-selected")).toBe("false");
});


test("active chip opens the switcher; selection switches terminals and closing preserves the selection", async () => {
  useSessionStore.setState({ sessions: [
    { id: "s1", connectionId: "c1", connectionName: "web-01", title: "deploy", status: "connected", type: "local" },
    { id: "s2", connectionId: "c2", connectionName: "db-01", title: "logs", status: "connecting", type: "ssh" },
    { id: "db", connectionId: "c3", connectionName: "database", status: "connected", type: "database" },
  ], activeSessionId: "s1" });
  const { default: TopBar } = await import("./MobileTerminalTopBar");
  const { container } = render(<TopBar />);
  fireEvent.click(screen.getByText("deploy"));
  expect(document.querySelectorAll("[data-mobile-switch-session]")).toHaveLength(2);
  expect(screen.getByText("web-01")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("layout.titleBar.closeTab: logs"));
  expect(closeSessionTabs).toHaveBeenCalledWith(["s2"]);
  expect(useSessionStore.getState().activeSessionId).toBe("s1");
  fireEvent.click(document.querySelector('[data-mobile-switch-session="s2"]')!);
  expect(useSessionStore.getState().activeSessionId).toBe("s2");
  expect(document.querySelector("[data-mobile-session-switcher]")).toBeNull();
  fireEvent.click(container.querySelector('[data-mobile-session-chip="s1"] button')!);
  expect(useSessionStore.getState().activeSessionId).toBe("s1");
  expect(document.querySelector("[data-mobile-session-switcher]")).toBeNull();
});

test("the terminal menu toggles the persisted snippet-bar preference", async () => {
  const { default: TopBar } = await import("./MobileTerminalTopBar");
  const { container } = render(<TopBar />);
  fireEvent.click(container.querySelector("[data-mobile-terminal-menu]")!);
  fireEvent.click(screen.getByText("mobile.terminalTopBar.snippetBar"));
  expect(useMobileTerminalPreferences.getState().snippetBarVisible).toBe(false);
  expect(JSON.parse(localStorage.getItem("voltius-mobile-terminal-preferences")!).state.snippetBarVisible).toBe(false);
});
