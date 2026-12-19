import { useTranslation } from "react-i18next";
import { useMobileSnippets } from "./useMobileSnippets";
import { useVaultScope } from "@/hooks/useVaultScope";
import { useSessionStore } from "@/stores/sessionStore";
import { isRunnableSession } from "@/utils/sessionType";
import { runMobileSnippet } from "./mobileSnippetRun";
import { useMobileTerminalPreferences } from "./mobileTerminalPreferences";
import { keepKeyboardClosed, noFocusSteal } from "./mobileKeys";

export default function MobileSnippetBar({ keyboardOpen }: { keyboardOpen?: boolean }) {
  const { t } = useTranslation();
  const { inScope } = useVaultScope();
  const visible = useMobileTerminalPreferences((s) => s.snippetBarVisible);
  const session = useSessionStore((s) => s.sessions.find((x) => x.id === s.activeSessionId));
  const scoped = useMobileSnippets(inScope);
  if (!visible || !scoped.length) return null;

  return (
    <div data-mobile-snippet-bar role="group" aria-label={t("common.entity.snippets")}
      className="shrink-0 flex items-center gap-2 h-[42px] px-2 overflow-x-auto scrollbar-none border-t"
      style={{ background: "var(--t-bg-chrome)", borderColor: "var(--t-border)" }}>
      {scoped.map((snippet) => (
        <button key={snippet.id} data-mobile-snippet-chip={snippet.id}
          disabled={!session || !isRunnableSession(session)}
          aria-label={`${t("mobile.snippets.insertAriaLabel")}: ${snippet.name}`}
          className="vt-hit shrink-0 h-[30px] px-3 rounded-full font-mono text-xs whitespace-nowrap disabled:opacity-50"
          style={{ background: "var(--m-surface-3)", color: "var(--t-text-primary)" }}
          onMouseDown={noFocusSteal}
          onTouchStart={() => keepKeyboardClosed(keyboardOpen)}
          onClick={() => { if (session) runMobileSnippet(snippet, session.id, false); }}>
          {snippet.name}
        </button>
      ))}
    </div>
  );
}
