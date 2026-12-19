import { describe, test, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { useSessionStore } from "@/stores/sessionStore";
import { useTerminalSettingsStore } from "@/stores/terminalSettingsStore";
import { useTeamSessionStore, type MultiplayerSessionState } from "@/stores/teamSessionStore";
import { PALETTE, resolveExtraKeys, DEFAULT_EXTRA_KEYS } from "./extraKeysCore";

const h = vi.hoisted(() => ({ key: vi.fn(), write: vi.fn(), toast: vi.fn() }));
vi.mock("@/services/appToast", () => ({ appToast: h.toast }));
vi.mock("@/services/terminalInput", () => ({ sendSpecialKey: h.key }));
vi.mock("@/hooks/useTerminal", () => ({ writeToSession: h.write }));
vi.mock("@/lib/haptics", () => ({ haptic: () => true }));
vi.mock("@iconify/react", () => ({ Icon: () => null }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));

import MobileExtraKeysRow from "./MobileExtraKeysRow";

const at = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }] });
const tap = (el: Element) => { fireEvent.touchStart(el, at(10, 10)); fireEvent.touchEnd(el, at(10, 10)); };
const rowKey = (c: HTMLElement, id: string) => c.querySelector<HTMLElement>(`[data-mobile-key="${id}"]`);

beforeEach(() => {
  vi.clearAllMocks();
  useSessionStore.setState({ activeSessionId: "s1" });
  useTeamSessionStore.setState({ connections: {} });
  useTerminalSettingsStore.setState({ extraKeys: [{ key: "Backspace", alt: "Delete" }, { key: "^W", alt: "^U" }] });
});
afterEach(() => {
  cleanup();
  useTerminalSettingsStore.setState({ extraKeys: DEFAULT_EXTRA_KEYS.map((e) => ({ ...e })) });
});

describe("MobileExtraKeysRow saved layout", () => {
  test("renders the saved keys instead of the default row", () => {
    const { container } = render(<MobileExtraKeysRow />);
    expect(rowKey(container, "Backspace")?.getAttribute("data-mobile-key-alt")).toBe("Delete");
    expect(rowKey(container, "Esc")).toBeNull();
  });

  test("a special key goes through sendSpecialKey", () => {
    const { container } = render(<MobileExtraKeysRow />);
    tap(rowKey(container, "Backspace")!);
    expect(h.key).toHaveBeenCalledWith("s1", "Backspace", expect.anything());
    expect(h.write).not.toHaveBeenCalled();
  });

  test("a chord key types its bytes, never a special key", () => {
    const { container } = render(<MobileExtraKeysRow />);
    tap(rowKey(container, "^W")!);
    expect(h.write).toHaveBeenCalledWith("s1", "\x17");
    expect(h.key).not.toHaveBeenCalled();
  });

  test("a chord alternate types its bytes", () => {
    const { container } = render(<MobileExtraKeysRow />);
    const k = rowKey(container, "^W")!;
    fireEvent.touchStart(k, at(50, 50));
    fireEvent.touchMove(k, at(50, 20));
    fireEvent.touchEnd(k, at(50, 20));
    expect(h.write).toHaveBeenCalledWith("s1", "\x15");
  });

  test("a shared terminal I only watch blocks chord keys too", () => {
    useTeamSessionStore.setState({
      connections: { s1: { role: "guest", myUserId: "me", controlHolder: "host" } as MultiplayerSessionState },
    });
    const { container } = render(<MobileExtraKeysRow />);
    tap(rowKey(container, "^W")!);
    expect(h.write).not.toHaveBeenCalled();
    expect(h.toast).toHaveBeenCalledWith("info", expect.any(String));
  });
});

describe("MobileExtraKeysRow scrolling", () => {
  test("keeps modifiers and separator outside the scrollable lead, row and toggle", () => {
    const { container } = render(<MobileExtraKeysRow target={{
      blocked: false, mods: ["ctrl", "alt"], lead: [PALETTE.Esc],
      row: resolveExtraKeys(DEFAULT_EXTRA_KEYS), tabs: ["nav"], press: vi.fn(), send: vi.fn(),
    }} />);
    const row = container.querySelector<HTMLElement>("[data-mobile-extra-keys]")!;
    const mods = row.querySelector<HTMLElement>("[data-mobile-key-mods]")!;
    const scroll = row.querySelector<HTMLElement>("[data-mobile-keys-scroll]")!;
    const separator = row.querySelector<HTMLElement>("[data-mobile-keys-separator]")!;
    expect(row.style.touchAction).toBe("pan-x");
    expect(row.className).not.toContain("overflow-x-auto");
    expect(mods.className).toContain("shrink-0");
    expect(mods.contains(rowKey(container, "ctrl"))).toBe(true);
    expect(mods.contains(rowKey(container, "alt"))).toBe(true);
    expect(mods.nextElementSibling).toBe(separator);
    expect(separator.style.background).toBe("var(--t-border)");
    expect(separator.className).toContain("w-px");
    expect(scroll.className).toContain("overflow-x-auto");
    expect(scroll.contains(rowKey(container, "Esc"))).toBe(true);
    expect(scroll.contains(rowKey(container, "Tab"))).toBe(true);
    expect(scroll.querySelector("[data-mobile-keys-drawer-toggle]")).not.toBeNull();
  });
});
