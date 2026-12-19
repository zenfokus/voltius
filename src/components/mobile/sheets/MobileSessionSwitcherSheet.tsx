import { useTranslation } from "react-i18next";
import { useSessionStore } from "@/stores/sessionStore";
import { StatusDot } from "@/components/shared/StatusDot";
import { TabCloseControl } from "@/components/shared/TabCloseControl";
import { closeSessionTabs } from "@/services/closeSession";
import { sessionLabel } from "@/utils/sessionLabel";
import { sessionStatusTone } from "@/utils/statusTone";
import { useMobileSessions } from "../useMobileSessions";
import { mobileChipStyle } from "../mobileChipStyle";
import BottomSheet from "./BottomSheet";

export default function MobileSessionSwitcherSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const sessions = useMobileSessions();
  const activeId = useSessionStore((s) => s.activeSessionId);
  const setActive = useSessionStore((s) => s.setActive);
  return (
    <BottomSheet title={t("mobile.terminalTopBar.sessions", { count: sessions.length })} onClose={onClose}>
      <div className="max-h-[60vh] overflow-y-auto flex flex-col gap-2" data-mobile-session-switcher>
        {sessions.map((session) => (
          <div key={session.id} className="flex items-center rounded-2xl px-2" style={mobileChipStyle(session.id === activeId)}>
            <button data-mobile-switch-session={session.id} aria-current={session.id === activeId ? "true" : undefined}
              className="flex-1 min-w-0 flex items-center gap-3 p-3 text-left"
              onClick={() => { setActive(session.id); onClose(); }}>
              <StatusDot tone={sessionStatusTone(session.status)} size="sm" />
              <span className="min-w-0 flex flex-col">
                <span className="truncate text-sm font-medium">{sessionLabel(session)}</span>
                {session.connectionName !== sessionLabel(session) && (
                  <span className="truncate text-xs text-(--t-text-dim)">{session.connectionName}</span>
                )}
              </span>
            </button>
            <TabCloseControl variant="chip" sessionIds={[session.id]}
              closeTitle={`${t("layout.titleBar.closeTab")}: ${sessionLabel(session)}`}
              onClose={() => closeSessionTabs([session.id])} />
          </div>
        ))}
      </div>
    </BottomSheet>
  );
}
