import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useVaultStore } from "@/stores/vaultStore";
import { useAllConnections } from "@/hooks/useAllConnections";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
import MobileVaultHostRow from "../MobileVaultHostRow";
import { useAllFolders } from "@/hooks/useAllFolders";
import { useVaultScope } from "@/hooks/useVaultScope";
import { useVaultContents } from "@/hooks/useVaultContents";
import { useKnownHostStore } from "@/stores/knownHostStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useSyncProviders } from "@/hooks/useSyncProviders";
import { effectiveSyncLabel } from "@/services/syncStatusText";
import { HeaderActions } from "../MobileHeader";
import MobileVaultIdentity from "../MobileVaultIdentity";
import { useMobileVaultEntries } from "../useMobileVaultEntries";
import { openVaultCategory } from "../mobileNavigation";
import MobileFilterBar from "../MobileFilterBar";
import { searchMatcher } from "@/utils/search";

export default function MobileVaultsScreen() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const entries = useMobileVaultEntries();
  const id = useVaultStore((s) => s.selectedVaultIds[0]);
  const selected = entries.find((e) => e.id === id);
  const openSheet = useMobileNavStore((s) => s.openSheet);
  const counts = useVaultContents(id);
  const { inScope } = useVaultScope();
  const folders = useAllFolders();
  const connections = useAllConnections();
  const match = searchMatcher(search);
  const matches = search.trim() ? connections.filter((c) => inScope(c) && match(connectionDisplayName(c), c.host, ...(c.tags ?? []))) : [];
  const known = useKnownHostStore((s) => s.knownHosts);
  useEffect(() => { void useKnownHostStore.getState().loadKnownHosts().catch(() => {}); }, []);
  const sync = useSyncProviders().effective;
  const count = (key: string) => counts.find((c) => c.key === key)?.count ?? 0;
  const rows = [
    { page: "groups", label: t("mobile.vaults.groups"), icon: "lucide:folders", count: folders.filter((f) => f.object_type === "connection" && inScope(f)).length },
    { page: "hosts", label: t("common.entity.hosts"), icon: "lucide:server", count: count("connections") },
    { page: "snippets", label: t("common.entity.snippets"), icon: "lucide:braces", count: count("snippets") },
    { page: "keychain", label: t("mobile.vaults.keys"), icon: "lucide:key-round", count: count("keys") },
    { page: "port-forwarding", label: t("mobile.morePages.portForwarding"), icon: "lucide:arrow-left-right", count: count("portForwardingRules") },
    { page: "known-hosts", label: t("mobile.morePages.knownHosts"), icon: "lucide:fingerprint-pattern", count: known.length },
    { page: "logs", label: t("mobile.morePages.logs"), icon: "lucide:scroll-text", count: undefined },
  ] as const;
  return <div data-mobile-vaults className="flex-1 flex flex-col overflow-hidden">
    <header data-vaults-title><div><small>Introitus</small><h1>{t("mobile.navigation.vaults")}</h1></div><HeaderActions /></header>
    <div className="mobile-nav-scroll flex-1 overflow-y-auto">
      {selected && (entries.length > 1 ? <button data-mobile-vault-card aria-haspopup="dialog" onClick={() => openSheet({ kind: "vault-switcher" })}>
        <MobileVaultIdentity entry={selected}> · {effectiveSyncLabel(t, sync)}</MobileVaultIdentity><Icon icon="lucide:arrow-down-up" width={20} />
      </button> : <div data-mobile-vault-card data-single-vault><MobileVaultIdentity entry={selected}> · {effectiveSyncLabel(t, sync)}</MobileVaultIdentity></div>)}
      <MobileFilterBar value={search} onChange={setSearch} placeholder={t("mobile.vaults.search")} />
      <nav data-mobile-vault-list aria-label={t("mobile.navigation.categories")}>
        {rows.filter((row) => match(row.label)).map((row) => <button key={row.page} data-vault-category={row.page} onClick={() => openVaultCategory(row.page)}>
          <Icon icon={row.icon} width={20} /><span>{row.label}</span><small>{row.count}</small><Icon icon="lucide:chevron-right" width={18} />
        </button>)}
      </nav>
      {matches.map((c) => <MobileVaultHostRow key={c.id} connection={c} />)}
    </div>
  </div>;
}
