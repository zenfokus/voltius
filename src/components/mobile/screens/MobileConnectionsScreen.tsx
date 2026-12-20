import { useTranslation } from "react-i18next";
import { useAllConnections } from "@/hooks/useAllConnections";
import { useVaultScope } from "@/hooks/useVaultScope";
import { recentlyUsed, RECENT_HOSTS_CAP } from "@/utils/recentHosts";
import { useEffectivePinnedPredicate } from "@/hooks/useEffectivePinned";
import MobileVaultHostRow from "../MobileVaultHostRow";
import { useMobileSessions } from "../useMobileSessions";
import MobileHeader from "../MobileHeader";
import MobileSectionHeading from "../MobileSectionHeading";
import MobileSessionCard from "../MobileSessionCard";

export default function MobileConnectionsScreen() {
  const { t } = useTranslation();
  const sessions = useMobileSessions();
  const connections = useAllConnections();
  const { inScope } = useVaultScope();
  const isPinned = useEffectivePinnedPredicate();
  const liveHostIds = new Set(sessions.map((s) => s.connectionId));
  const available = connections.filter((c) => inScope(c) && !liveHostIds.has(c.id));
  const pinned = available.filter((c) => isPinned(c, "connection"));
  const recent = recentlyUsed(available.filter((c) => !isPinned(c, "connection")), RECENT_HOSTS_CAP);
  const renderHost = (c: (typeof connections)[number]) => <MobileVaultHostRow key={c.id} connection={c} status="off" />;
  return (
    <div className="flex-1 flex flex-col overflow-hidden" data-mobile-connections>
      <MobileHeader title={t("mobile.navigation.connections")} />
      <div className="mobile-nav-scroll flex-1 overflow-y-auto">
        <MobileSectionHeading label={t("mobile.navigation.liveSessions")} />
        <section data-mobile-host-section="live">
          {sessions.map((session) => <MobileSessionCard key={session.id} session={session} />)}
          {!sessions.length && <p className="px-4 text-sm text-(--t-text-dim)">{t("mobile.terminalScreen.noActiveSessions")}</p>}
        </section>
        {pinned.length > 0 && <section data-mobile-host-section="pinned">
          <MobileSectionHeading label={t("mobile.hostsScreen.pinned")} />
          {pinned.map(renderHost)}
        </section>}
        <section data-mobile-host-section="recent">
          <MobileSectionHeading label={t("mobile.hostsScreen.recentlyConnected")} />
          {recent.map((c) => <div key={c.id} data-mobile-recent-connection={c.id}>{renderHost(c)}</div>)}
        </section>
        {!recent.length && <p className="px-4 text-sm text-(--t-text-dim)">{t("mobile.navigation.noRecentConnections")}</p>}
      </div>
    </div>
  );
}
