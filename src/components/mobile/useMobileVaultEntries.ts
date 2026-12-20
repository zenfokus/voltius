import { useVaultStore } from "@/stores/vaultStore";
import { useTeamStore } from "@/stores/teamStore";
import { useOrphanVaultIds } from "@/hooks/useAccessibleVaultIds";
import { unknownVaultLabel } from "@/hooks/accessibleVaults";

export interface MobileVaultEntry {
  id: string;
  teamId?: string;
  name: string;
  icon: string;
  manageable: boolean;
  roles?: string[];
}

/** Linked teams appear once; keep orphan vaults reachable. */
export function useMobileVaultEntries(): MobileVaultEntry[] {
  const vaults = useVaultStore((s) => s.vaults);
  const teams = useTeamStore((s) => s.teams);
  const roles = useTeamStore((s) => s.rolesByTeam);
  const orphans = useOrphanVaultIds();
  const linked = new Set(vaults.map((v) => v.teamId));
  return [
    ...vaults.map((v) => ({ id: v.id, teamId: v.teamId, name: v.name, icon: v.teamId ? "lucide:users-round" : "lucide:vault", manageable: true })),
    ...teams.filter((v) => !linked.has(v.id)).map((v) => ({ id: v.id, teamId: v.id, name: v.name, icon: "lucide:users-round", manageable: true })),
    ...orphans.map((id) => ({ id, teamId: undefined, name: unknownVaultLabel(id), icon: "lucide:circle-help", manageable: false })),
  ].map((entry) => ({ ...entry, roles: entry.teamId ? (roles?.[entry.teamId] ?? []).filter((r) => teams.find((team) => team.id === entry.teamId)?.role_ids?.includes(r.id)).map((r) => r.name) : [] }));
}
