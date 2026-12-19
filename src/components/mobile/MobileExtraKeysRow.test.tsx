import { describe, test, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { useSessionStore } from "@/stores/sessionStore";
import { initialLatch, type LatchValue } from "@/stores/modifierLatchCore";
import { useModifierLatchStore } from "@/stores/modifierLatchStore";
import { KEY_HOLD_MS } from "./extraKeysCore";

const sendSpecialKey = vi.fn();
vi.mock("@/services/terminalInput", () => ({ sendSpecialKey: (...a: unknown[]) => sendSpecialKey(...a) }));
vi.mock("@/lib/haptics", () => ({ haptic: () => true }));
vi.mock("@iconify/react", () => ({ Icon: () => null }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));

const touch = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }] });
const popup = () => document.body.querySelector("[data-mobile-key-alt-popup]");

beforeEach(() => {
  vi.useFakeTimers();
  sendSpecialKey.mockClear();
  useModifierLatchStore.setState(initialLatch);
  useSessionStore.setState({ activeSessionId: "s1" });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

async function tabKey() {
  const { default: Row } = await import("./MobileExtraKeysRow");
  const { container } = render(<Row />);
  return container.querySelector<HTMLElement>('[data-mobile-key="Tab"]')!;
}

describe("MobileExtraKeysRow alternates", () => {
  test("a tap sends the key with no popup", async () => {
    const key = await tabKey();
    fireEvent.touchStart(key, touch(50, 50));
    expect(popup()).toBeNull();
    fireEvent.touchEnd(key, touch(50, 50));
    expect(sendSpecialKey).toHaveBeenCalledWith("s1", "Tab", expect.anything());
  });

  test("holding shows the alternate in a popup and release sends it", async () => {
    const key = await tabKey();
    fireEvent.touchStart(key, touch(50, 50));
    act(() => { vi.advanceTimersByTime(KEY_HOLD_MS); });
    expect(popup()?.textContent).toBe("⇧Tab");
    fireEvent.touchEnd(key, touch(52, 49));
    expect(popup()).toBeNull();
    expect(sendSpecialKey).toHaveBeenCalledWith("s1", "ShiftTab", expect.anything());
  });

  test("a swipe up shows the popup before release", async () => {
    const key = await tabKey();
    fireEvent.touchStart(key, touch(50, 50));
    fireEvent.touchMove(key, touch(50, 25));
    expect(popup()?.textContent).toBe("⇧Tab");
    fireEvent.touchEnd(key, touch(50, 25));
    expect(sendSpecialKey).toHaveBeenCalledWith("s1", "ShiftTab", expect.anything());
  });

  test("dragging sideways after a hold cancels", async () => {
    const key = await tabKey();
    fireEvent.touchStart(key, touch(50, 50));
    act(() => { vi.advanceTimersByTime(KEY_HOLD_MS); });
    fireEvent.touchMove(key, touch(100, 50));
    expect(popup()).toBeNull();
    fireEvent.touchEnd(key, touch(100, 50));
    expect(sendSpecialKey).not.toHaveBeenCalled();
  });
});

describe("MobileExtraKeysRow drawer toggle", () => {
  test("the grid key opens and closes the keys drawer", async () => {
    const { useUIStore } = await import("@/stores/uiStore");
    useUIStore.setState({ terminalKeysDrawerOpen: false });
    const { default: Row } = await import("./MobileExtraKeysRow");
    const { container } = render(<Row />);
    const toggle = container.querySelector<HTMLElement>("[data-mobile-keys-drawer-toggle]")!;
    fireEvent.click(toggle);
    expect(useUIStore.getState().terminalKeysDrawerOpen).toBe(true);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(toggle);
    expect(useUIStore.getState().terminalKeysDrawerOpen).toBe(false);
  });
});

describe("MobileExtraKeysRow modifier presentation", () => {
  test.each<{ value: LatchValue; pressed: string; background: string; color: string }>([
    { value: "off", pressed: "false", background: "var(--m-key-bg)", color: "var(--t-text-primary)" },
    { value: "armed", pressed: "true", background: "var(--m-key-armed)", color: "var(--t-accent)" },
    { value: "locked", pressed: "true", background: "var(--t-accent)", color: "var(--t-on-accent)" },
  ])("exposes the $value state for Ctrl and Alt", async ({ value, pressed, background, color }) => {
    useModifierLatchStore.setState({ ctrl: value, alt: value });
    const { default: Row } = await import("./MobileExtraKeysRow");
    const { container } = render(<Row />);
    for (const [mod, label] of [["ctrl", "Ctrl"], ["alt", "Alt"]]) {
      const key = container.querySelector<HTMLButtonElement>(`[data-mobile-key="${mod}"]`)!;
      expect(key.getAttribute("data-latch")).toBe(value);
      expect(key.getAttribute("aria-pressed")).toBe(pressed);
      expect(key.getAttribute("aria-label")).toBe(`${label} (${value})`);
      expect(key.style.background).toBe(background);
      expect(key.style.color).toBe(color);
      expect(key.style.border).toBe("");
      expect(key.style.boxShadow).toBe(value === "armed" ? "inset 0 0 0 1.5px var(--t-accent)" : "");
      expect(key.querySelector("[data-mobile-key-lock]") !== null).toBe(value === "locked");
    }
  });
});
