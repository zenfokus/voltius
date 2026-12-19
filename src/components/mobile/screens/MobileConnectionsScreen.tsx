import { useTranslation } from "react-i18next";
import { useAllConnections } from "@/hooks/useAllConnections";
import { useVaultScope } from "@/hooks/useVaultScope";
import { recentlyUsed, RECENT_HOSTS_CAP } from "@/utils/recentHosts";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
import { opensTerminal } from "@/utils/connectionType";
import { useMobileSessions } from "../useMobileSessions";
import { useOpenHost } from "../useOpenHost";
import MobileHeader from "../MobileHeader";
import MobileSectionHeading from "../MobileSectionHeading";
import MobileSessionCard from "../MobileSessionCard";

export default function MobileConnectionsScreen() {
  const { t } = useTranslation();
  const sessions = useMobileSessions();
  const connections = useAllConnections();
  const { inScope } = useVaultScope();
  const openHost = useOpenHost();
  const recent = recentlyUsed(connections.filter((c) => inScope(c) && opensTerminal(c)), RECENT_HOSTS_CAP);
  return (
    <div className="flex-1 flex flex-col overflow-hidden" data-mobile-connections>
      <MobileHeader title={t("mobile.navigation.connections")} />
      <div className="mobile-nav-scroll flex-1 overflow-y-auto">
        <MobileSectionHeading label={t("mobile.navigation.liveSessions")} />
        <div className="px-4">
          {sessions.map((session) => <MobileSessionCard key={session.id} session={session} />)}
          {!sessions.length && <p className="text-sm text-(--t-text-dim)">{t("mobile.terminalScreen.noActiveSessions")}</p>}
        </div>
        <MobileSectionHeading label={t("mobile.navigation.recentConnections")} />
        {recent.map((connection) => (
          <button key={connection.id} data-mobile-recent-connection={connection.id}
            className="w-full px-4 py-3 text-left text-sm" onClick={() => openHost(connection.id)}>
            {connectionDisplayName(connection)}
          </button>
        ))}
        {!recent.length && <p className="px-4 text-sm text-(--t-text-dim)">{t("mobile.navigation.noRecentConnections")}</p>}
      </div>
    </div>
  );
}
