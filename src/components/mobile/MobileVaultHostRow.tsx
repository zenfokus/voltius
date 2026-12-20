import { useEffectivePinnedPredicate } from "@/hooks/useEffectivePinned";
import { useToggle } from "@/stores/toggleSettingsStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { GhostOr } from "@/components/preview/GhostCard";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
import type { Connection } from "@/types";
import { useOpenHost } from "./useOpenHost";
import MobileHostRow from "./MobileHostRow";

/** Common host interactions, pin state and preview behavior in every host list. */
export default function MobileVaultHostRow({ connection, status }: { connection: Connection; status?: "on" | "off" }) {
  const pinned = useEffectivePinnedPredicate()(connection, "connection");
  const [pingEnabled] = useToggle("reachability");
  const openHost = useOpenHost();
  const openSheet = useMobileNavStore((s) => s.openSheet);
  return <GhostOr type="connection" id={connection.id} icon="lucide:server" name={connectionDisplayName(connection)} layout="row">
    <MobileHostRow status={status} c={connection} pinned={pinned} pingEnabled={pingEnabled} onConnect={openHost} onActions={(hostId) => openSheet({ kind: "host-actions", hostId })} />
  </GhostOr>;
}
