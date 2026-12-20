import { useSessionStore } from "@/stores/sessionStore";
import { isTerminalSession } from "@/utils/sessionType";
import { create } from "zustand";
import { useMobileNavStore } from "@/stores/mobileNavStore";

/** Presentation state only; existing navigation/connection entry points stay intact. */
export const useMobileNavigation = create<{
  connections: boolean;
  returnConnections: boolean;
  docked: boolean;
}>(() => ({ connections: false, returnConnections: false, docked: false }));

const hasSessions = () => useSessionStore.getState().sessions.some(isTerminalSession);

export function observeMobileNavigation() {
  return useMobileNavStore.subscribe((next, prev) => {
    if (next.tab === "terminal" && prev.tab !== "terminal") {
      useMobileNavigation.setState((s) => ({ returnConnections: s.connections, connections: false }));
    } else if (next.tab !== "terminal" && next.tab !== prev.tab) {
      useMobileNavigation.setState({ connections: false, ...(prev.tab === "terminal" && { docked: hasSessions() }) });
    }
  });
}

export function selectMobileTab(tab: "vaults" | "connections" | "settings") {
  useMobileNavStore.getState().setTab(tab === "settings" ? "more" : "hosts");
  // setTab can be refused by the existing database close guard.
  const nav = useMobileNavStore.getState();
  if (!nav.stack.length && nav.tab === (tab === "settings" ? "more" : "hosts")) {
    useMobileNavigation.setState({ connections: tab === "connections" });
  }
}

export function leaveMobileTerminal() {
  const { returnConnections } = useMobileNavigation.getState();
  const nav = useMobileNavStore.getState();
  nav.setTab(nav.lastNonTerminalTab);
  if (useMobileNavStore.getState().tab !== "terminal") {
    useMobileNavigation.setState({ connections: returnConnections, docked: hasSessions() });
  }
}

/** Category pages retain their Vaults root when dismissed. */
export function openVaultCategory(page: "hosts" | "groups" | "snippets" | "keychain" | "port-forwarding" | "known-hosts" | "logs") {
  useMobileNavStore.getState().push(page === "hosts" || page === "groups" || page === "snippets"
    ? { kind: "vault-page", page } : { kind: "more-page", page });
}
