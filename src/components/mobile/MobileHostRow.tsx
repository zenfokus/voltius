import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useHostPingStore } from "@/stores/hostPingStore";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
import { ConnectionAvatar } from "@/components/shared/ConnectionAvatar";
import { PreviewSubtitle } from "@/components/preview/PreviewHint";
import { ManagedBadge } from "@/components/sshConfig/ManagedHost";
import { EnvironmentPill } from "@/components/shared/HostPill";
import { databaseSubtitle, isDatabaseProtocol } from "@/utils/connectionType";
import type { Connection } from "@/types";
import MobileListRow from "./MobileListRow";

/** The card edge replaces the corner dot: green reachable, grey unreachable, nothing while unknown. */
function hostEdgeStatus(ping: string | undefined): "on" | "off" | undefined {
  return ping === "up" ? "on" : ping === "down" ? "off" : undefined;
}

export default function MobileHostRow({
  c,
  pinned,
  pingEnabled,
  onConnect,
  onActions,
}: {
  c: Connection;
  pinned: boolean;
  pingEnabled: boolean;
  onConnect: (id: string) => void;
  onActions: (id: string) => void;
}) {
  const { t } = useTranslation();
  const pingStatus = useHostPingStore((s) => s.statuses[c.id]);
  const pingLatency = useHostPingStore((s) => s.latencies[c.id]);

  const isSerial = c.connection_type === "serial";
  const showPingDot = !isSerial && pingEnabled && !c.ping_disabled;

  const named = !!c.name?.trim();
  const name = connectionDisplayName(c);
  // Unnamed hosts already show "user@host" as their display name — don't repeat it.
  const subtitle = isDatabaseProtocol(c) ? databaseSubtitle(c) : named ? `${c.username ? `${c.username}@` : ""}${c.host}${c.port !== 22 ? `:${c.port}` : ""}` : "";
  const latency = showPingDot && pingStatus === "up" && pingLatency !== undefined ? `${pingLatency} ms` : null;

  return (
    <MobileListRow
      attr="mobile-host"
      id={c.id}
      name={name}
      onTap={() => onConnect(c.id)}
      onLong={() => onActions(c.id)}
      actionsLabel={t("common.action.moreOptions")}
      onActions={() => onActions(c.id)}
      variant="card"
      status={showPingDot ? hostEdgeStatus(pingStatus) : undefined}
      leading={<ConnectionAvatar connection={c} size={40} radius={10} />}
      title={
        <>
          <span className="truncate">{name}</span>
          {pinned && <Icon icon="lucide:pin" width={14} className="shrink-0 text-(--t-accent)" />}
          <EnvironmentPill environment={c.database?.environment} />
          <ManagedBadge id={c.id} compact />
        </>
      }
      subtitle={<PreviewSubtitle type="connection" id={c.id}>{subtitle}</PreviewSubtitle>}
      trailing={latency && <span data-mobile-host-latency className="shrink-0 tabular-nums text-xs font-medium text-(--t-text-dim)">{latency}</span>}
    />
  );
}

