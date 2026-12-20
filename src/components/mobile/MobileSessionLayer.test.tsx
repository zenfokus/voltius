import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { useSessionStore } from "@/stores/sessionStore";
import MobileSessionLayer from "./MobileSessionLayer";

vi.mock("./MobileSessionView", () => ({ default: () => <p data-testid="terminal">terminal selection</p> }));
vi.mock("./useMobileSessions", () => ({ useMobileSessions: () => [{ id: "s", connectionId: "c", connectionName: "host", status: "connected", type: "ssh" }] }));

beforeEach(() => {
  useSessionStore.setState({ activeSessionId: "s" });
  document.documentElement.setAttribute("data-android", "");
});
afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
  document.documentElement.removeAttribute("data-android");
});
const select = (element: Node) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  window.getSelection()!.removeAllRanges();
  window.getSelection()!.addRange(range);
};

test("Android terminal selection clears on overlay exit, retaining the mounted terminal", () => {
  const { rerender } = render(<MobileSessionLayer visible />);
  const terminal = screen.getByTestId("terminal");
  select(terminal);
  expect(window.getSelection()!.toString()).toBe("terminal selection");
  rerender(<MobileSessionLayer visible={false} />);
  expect(window.getSelection()!.rangeCount).toBe(0);
  expect(screen.getByTestId("terminal")).toBe(terminal);
});

test("leaving terminal preserves selection in another screen", () => {
  const { rerender } = render(<><MobileSessionLayer visible /><p data-testid="outside">outside</p></>);
  select(screen.getByTestId("outside"));
  rerender(<><MobileSessionLayer visible={false} /><p data-testid="outside">outside</p></>);
  expect(window.getSelection()!.toString()).toBe("outside");
});

test("other platforms preserve terminal selection on overlay exit", () => {
  document.documentElement.removeAttribute("data-android");
  const { rerender } = render(<MobileSessionLayer visible />);
  select(screen.getByTestId("terminal"));
  rerender(<MobileSessionLayer visible={false} />);
  expect(window.getSelection()!.toString()).toBe("terminal selection");
});
