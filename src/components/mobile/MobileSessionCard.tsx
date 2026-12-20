import { useTranslation } from "react-i18next";
import { StatusDot } from "@/components/shared/StatusDot";
import { useSessionStore } from "@/stores/sessionStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { sessionLabel } from "@/utils/sessionLabel";
import { sessionStatusTone } from "@/utils/statusTone";
import { useAllConnections } from "@/hooks/useAllConnections";
import MobileHostRow, { type HostCardConnection } from "./MobileHostRow";
import type { TerminalSession } from "@/types";

export default function MobileSessionCard({ session, dock = false }: { session: TerminalSession; dock?: boolean }) {
  const { t } = useTranslation();
  const connections = useAllConnections();
  const openSession = () => {
    useSessionStore.getState().setActive(session.id);
    useMobileNavStore.getState().setTab("terminal");
  };
  if (!dock) {
    const saved = connections.find((c) => c.id === session.connectionId);
    // Local, shared or deleted hosts may have no saved connection. Keep their session reachable.
    const connection: HostCardConnection = {
      id: session.connectionId, host: "", port: 22, username: "",
      ...saved, name: sessionLabel(session),
      ...(session.connectedUsername && { username: session.connectedUsername }),
    };
    return <div data-mobile-live-session={session.id}>
      <MobileHostRow c={connection} pinned={false} pingEnabled={false}
        status={session.status === "connected" ? "on" : "off"}
        onConnect={openSession}
        trailing={<span className="shrink-0 text-xs text-(--t-text-dim)">{t(`mobile.navigation.status.${session.status}`)}</span>} />
    </div>;
  }
  return (
    <button data-mobile-live-session={session.id} data-mobile-session-dock={dock || undefined}
      data-snackbar-anchor={dock || undefined}
      className="flex items-center gap-3 text-left mobile-glass-capsule mobile-session-dock absolute z-[35] left-3 right-3 px-4 py-2 h-16 rounded-full"
      onClick={openSession}>
      <StatusDot tone={sessionStatusTone(session.status)} size="sm" />
      <span className="min-w-0 flex-1 flex flex-col">
        <span className="truncate text-sm font-medium">{sessionLabel(session)}</span>
        {session.title && session.title !== session.connectionName && (
          <span className="truncate text-xs text-(--t-text-dim)">{session.connectionName}</span>
        )}
      </span>
      <span className="shrink-0 text-xs text-(--t-text-dim)">{t(`mobile.navigation.status.${session.status}`)}</span>
    </button>
  );
}
