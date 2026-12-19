// @vitest-environment jsdom
import { afterEach, test, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import type { Snippet } from "@/types";
import { useSessionStore } from "@/stores/sessionStore";
import { useSnippetStore } from "@/stores/snippetStore";
import { useMobileTerminalPreferences } from "./mobileTerminalPreferences";
import MobileSnippetBar from "./MobileSnippetBar";
import { runMobileSnippet } from "./mobileSnippetRun";
import { runSnippetIntoSessions } from "@/services/snippetRun";

import * as previewGuard from "@/services/previewGuard";
vi.mock("@/services/snippetRun", () => ({ runSnippetIntoSessions: vi.fn(async () => true) }));
vi.mock("@/hooks/useVaultScope", () => ({ useVaultScope: () => ({ inScope: (s: Snippet) => !s.vault_id || s.vault_id === "personal" }) }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));

const snippet = (id: string, extra: Partial<Snippet> = {}): Snippet => ({
  id, name: id, steps: [{ kind: "script", content: "pwd" }], ...extra,
} as Snippet);
function setup() {
  useSnippetStore.setState({ snippets: [snippet("pwd"), snippet("query", { database: {} }), snippet("deleted", { deleted_at: "today" }), snippet("other-vault", { vault_id: "private" })] });
  useSessionStore.setState({ sessions: [
    { id: "s1", connectionId: "c1", connectionName: "host", status: "connected", type: "ssh" },
    { id: "s2", connectionId: "c2", connectionName: "second", status: "connected", type: "ssh" },
  ], activeSessionId: "s1" });
  return render(<MobileSnippetBar />);
}
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  useMobileTerminalPreferences.setState({ snippetBarVisible: true });
  useSnippetStore.setState({ snippets: [], globalPendingInject: null });
  useSessionStore.setState({ sessions: [], activeSessionId: null });
});

test("scoped chips insert without executing into the current terminal after switching", () => {
  setup();
  expect(document.querySelectorAll("[data-mobile-snippet-chip]")).toHaveLength(1);
  fireEvent.click(screen.getByText("pwd"));
  expect(runSnippetIntoSessions).toHaveBeenLastCalledWith(expect.objectContaining({ id: "pwd" }), ["s1"], false, expect.anything());
  act(() => useSessionStore.setState({ activeSessionId: "s2" }));
  fireEvent.click(screen.getByText("pwd"));
  expect(runSnippetIntoSessions).toHaveBeenLastCalledWith(expect.anything(), ["s2"], false, expect.anything());
});

test("empty stores and hidden preference omit the strip; unavailable terminals disable insertion", () => {
  setup();
  act(() => useMobileTerminalPreferences.getState().setSnippetBarVisible(false));
  expect(document.querySelector("[data-mobile-snippet-bar]")).toBeNull();
  act(() => useMobileTerminalPreferences.getState().setSnippetBarVisible(true));
  act(() => useSessionStore.setState({ activeSessionId: "missing" }));
  expect(screen.getByRole("button").hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("button"));
  expect(runSnippetIntoSessions).not.toHaveBeenCalled();
  act(() => useSnippetStore.setState({ snippets: [] }));
  expect(document.querySelector("[data-mobile-snippet-bar]")).toBeNull();
});

test("shared runner preserves preview refusal and routes variable prompts to the existing modal", () => {
  const refuse = vi.spyOn(previewGuard, "refuseWhilePreviewing").mockReturnValue(true);
  expect(runMobileSnippet(snippet("pwd"), "s1", false)).toBe(false);
  expect(runSnippetIntoSessions).not.toHaveBeenCalled();
  refuse.mockReturnValue(false);
  runMobileSnippet(snippet("pwd"), "s1", true);
  const opts = vi.mocked(runSnippetIntoSessions).mock.calls[0][3];
  const pending = { snippet: snippet("pwd"), sessionIds: ["s1"], execute: true, userVars: [], partialTemplate: "pwd", initialValues: {} };
  opts.onNeedVars(pending);
  expect(useSnippetStore.getState().globalPendingInject).toEqual(pending);
});
