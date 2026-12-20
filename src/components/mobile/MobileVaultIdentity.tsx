import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { usePermissions } from "@/hooks/usePermission";
import type { MobileVaultEntry } from "./useMobileVaultEntries";

/** Shared avatar and role metadata for the selected card and switcher rows. */
export default function MobileVaultIdentity({ entry, children }: { entry: MobileVaultEntry; children?: React.ReactNode }) {
  const { t } = useTranslation();
  const can = usePermissions();
  const writable = (["EDIT_CONNECTIONS", "EDIT_KEYS", "EDIT_IDENTITIES", "EDIT_SNIPPETS", "EDIT_FOLDERS"] as const).some((permission) => can(permission, entry.id));
  return <>
    <span data-vault-avatar data-team={entry.teamId ? "true" : undefined}><Icon icon={entry.icon} width={22} /></span>
    <span data-vault-identity><strong>{entry.name}</strong><small>
      {t(entry.teamId ? "mobile.vaults.team" : "mobile.vaults.private")}
      {!!entry.roles?.length && ` · ${entry.roles.join(", ")}`}
      {entry.teamId && !writable && ` · ${t("mobile.vaults.readOnly")}`}
      {children}
    </small></span>
  </>;
}
