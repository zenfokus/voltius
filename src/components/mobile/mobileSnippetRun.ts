import { useSnippetStore } from "@/stores/snippetStore";
import { runSnippetIntoSessions } from "@/services/snippetRun";
import { refuseWhilePreviewing, snippetTarget } from "@/services/previewGuard";
import type { Snippet } from "@/types";

/** Shared insertion/execution path for the mobile list and quick chips. */
export function runMobileSnippet(snippet: Snippet, sessionId: string, execute: boolean): boolean {
  if (refuseWhilePreviewing(snippetTarget(snippet.id))) return false;
  void runSnippetIntoSessions(snippet, [sessionId], execute, {
    onNeedVars: (pending) => useSnippetStore.getState().setGlobalPendingInject(pending),
  });
  return true;
}
