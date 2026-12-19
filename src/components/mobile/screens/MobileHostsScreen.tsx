import MobileVaultCategories from "../MobileVaultCategories";
import { whenWritable } from "@/services/previewGuard";
import { useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useOpenHost } from "../useOpenHost";
import { useAllConnections } from "@/hooks/useAllConnections";
import { useAllFolders } from "@/hooks/useAllFolders";
import { useFolderStore } from "@/stores/folderStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useToggle } from "@/stores/toggleSettingsStore";
import { useHostPingStore } from "@/stores/hostPingStore";
import { useEffectivePinnedPredicate } from "@/hooks/useEffectivePinned";
import { recentlyUsed, RECENT_HOSTS_CAP } from "@/utils/recentHosts";
import { mobileChipStyle } from "../mobileChipStyle";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
import { ConnectionAvatar } from "@/components/shared/ConnectionAvatar";
import { scopeItems } from "@/components/mobile/folders/mobileFolderCore";
import { folderItemCounter } from "@/utils/folderTree";
import { useMobileFolderScope } from "@/components/mobile/folders/useMobileFolderScope";
import { placementIn } from "@/components/shared/vaultObjectForm";
import MobileFolderBreadcrumb from "@/components/mobile/folders/MobileFolderBreadcrumb";
import MobileFolderRow from "@/components/mobile/folders/MobileFolderRow";
import FolderBackTrap from "@/components/mobile/folders/FolderBackTrap";
import FolderFormSheet, { type FolderEdit } from "@/components/mobile/sheets/FolderFormSheet";
import FolderActionsSheet from "@/components/mobile/sheets/FolderActionsSheet";
import AddChoiceSheet from "@/components/mobile/sheets/AddChoiceSheet";
import type { Connection, Folder } from "@/types";
import { MobileLargeTitle, MobileLargeTopBar } from "../MobileHeader";
import { APPBAR_TONAL } from "../appBar";
import MobileFilterBar from "../MobileFilterBar";
import MobileListRow from "../MobileListRow";
import MobileFab from "../MobileFab";
import { useCollapsingHeader } from "../useCollapsingHeader";
import { usePreviewActive } from "@/hooks/previewScope";
import { GhostOr } from "@/components/preview/GhostCard";
import { PreviewSubtitle } from "@/components/preview/PreviewHint";
import MobileRemoteDeviceSessions from "../MobileRemoteDeviceSessions";
import { TeamSessions } from "@/components/hosts/TeamSessions";
import { useTeamStore } from "@/stores/teamStore";
import { useTeamSessionStore } from "@/stores/teamSessionStore";
import { TeamVaultNotes } from "@/components/shared/VaultUnavailableNote";
import { compareStrings } from "@/utils/localeFormat";
import { searchMatcher } from "@/utils/search";
import { ManagedBadge } from "@/components/sshConfig/ManagedHost";
import { EnvironmentPill } from "@/components/shared/HostPill";
import { databaseSubtitle, isDatabaseProtocol } from "@/utils/connectionType";

/** The card edge replaces the corner dot: green reachable, grey unreachable, nothing while unknown. */
function hostEdgeStatus(ping: string | undefined): "on" | "off" | undefined {
  return ping === "up" ? "on" : ping === "down" ? "off" : undefined;
}

function MobileHostRow({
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

function MobileTeamSessions() {
  const inTeam = useTeamStore((s) => s.teams.length > 0);
  const hasLiveSessions = useTeamSessionStore((s) => s.activeSessions.length > 0);
  if (!inTeam && !hasLiveSessions) return null;
  return <div data-mobile-team-sessions data-vt-hit-scope className="px-4 pt-3 break-words"><TeamSessions /></div>;
}

type AddMode = null | "menu" | "new-folder";

export default function MobileHostsScreen() {
  const previewing = usePreviewActive() !== null;
  const { t } = useTranslation();
  const connections = useAllConnections();
  const allFolders = useAllFolders();
  const { inScope, can, nav, axisRef, openPath, folders: connFolders, folderIds: connFolderIds, targetVaultId, canCreateFolder, canEditFolder } = useMobileFolderScope(allFolders, "connection");
  const push = useMobileNavStore((s) => s.push);
  const openHost = useOpenHost();
  const openSheet = useMobileNavStore((s) => s.openSheet);
  const search = useMobileNavStore((s) => s.hostSearch);
  const setSearch = useMobileNavStore((s) => s.setHostSearch);
  const [pingEnabled] = useToggle("reachability");
  const isPinnedFn = useEffectivePinnedPredicate();
  const saveFolder = useFolderStore((s) => s.saveFolder);
  const updateFolder = useFolderStore((s) => s.updateFolder);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);

  const [addMode, setAddMode] = useState<AddMode>(null);
  const [folderSheet, setFolderSheet] = useState<Folder | null>(null);

  const subFolders = nav.visibleFolders;

  const inVault = useMemo(() => connections.filter(inScope), [connections, inScope]);
  const folderCount = useMemo(() => folderItemCounter(inVault, connFolders), [inVault, connFolders]);

  const sectioned = !search && !nav.activeFolderId;
  const visible = useMemo(() => {
    const scoped = scopeItems(inVault, nav.activeFolderId, connFolderIds);
    const match = searchMatcher(search);
    const filtered = scoped.filter((c) => match(connectionDisplayName(c), c.host, ...(c.tags ?? [])));
    const sorted = [...filtered].sort((a, b) => compareStrings(connectionDisplayName(a), connectionDisplayName(b)));
    if (nav.activeFolderId || sectioned) return sorted;
    const pinned = sorted.filter((c) => isPinnedFn(c, "connection"));
    const rest = sorted.filter((c) => !isPinnedFn(c, "connection"));
    return [...pinned, ...rest];
  }, [inVault, nav.activeFolderId, connFolderIds, search, isPinnedFn, sectioned]);

  const renderHost = (c: Connection) => (
    <GhostOr key={c.id} type="connection" id={c.id} icon="lucide:server" name={connectionDisplayName(c)} layout="row">
      <MobileHostRow
        c={c}
        pinned={isPinnedFn(c, "connection")}
        pingEnabled={pingEnabled}
        onConnect={openHost}
        onActions={(id) => openSheet({ kind: "host-actions", hostId: id })}
      />
    </GhostOr>
  );
  // Each host appears once: pinned first, then recent (minus pinned), then the rest.
  const pinnedHosts = visible.filter((c) => isPinnedFn(c, "connection"));
  const recentHosts = recentlyUsed(visible.filter((c) => !isPinnedFn(c, "connection")), RECENT_HOSTS_CAP);
  const shownAbove = new Set([...pinnedHosts, ...recentHosts].map((c) => c.id));
  const sections = [
    { key: "pinned", label: t("mobile.hostsScreen.pinned"), hosts: pinnedHosts },
    { key: "recent", label: t("mobile.hostsScreen.recentlyConnected"), hosts: recentHosts },
    { key: "all", label: t("home.allHosts.title"), hosts: visible.filter((c) => !shownAbove.has(c.id)) },
  ];


  const canCreateHost = can("EDIT_CONNECTIONS", targetVaultId);
  const canAdd = canCreateHost || canCreateFolder;
  // Same entry point the header "+" had: the Add sheet (new host / new folder).
  const fabLabel = canCreateHost ? t("mobile.host.newTitle") : t("mobile.snippets.newFolderTitle");
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const { onScroll, fabExtended } = useCollapsingHeader(rootRef, titleRef);
  const createFolder = (edit: FolderEdit) =>
    void saveFolder({ ...edit, object_type: "connection", parent_folder_id: nav.activeFolderId ?? undefined, vault_id: targetVaultId });

  return (
    <div ref={rootRef} data-mobile-hosts className="group/appbar relative flex-1 flex flex-col overflow-hidden">
      {openPath.map((f) => <FolderBackTrap key={f.id} onBack={nav.navigateUp} />)}
      <MobileLargeTopBar />
      <div data-mobile-hosts-scroll className="mobile-nav-scroll flex-1 overflow-y-auto overflow-x-hidden scrollbar-none" style={{ overscrollBehavior: "contain" }} onScroll={onScroll}>
        <MobileLargeTitle ref={titleRef} />
        {sectioned && <MobileVaultCategories />}
        <MobileFilterBar
          attr="mobile-host-search"
          value={search}
          onChange={setSearch}
          placeholder={t("mobile.hostsScreen.searchPlaceholder")}
          clearLabel={t("mobile.hostsScreen.clearSearchAriaLabel")}
          className={`sticky top-0 z-[1] bg-(--t-bg-base) ${APPBAR_TONAL}`}
        />
        <div ref={axisRef} data-mobile-folder-level>
          <MobileFolderBreadcrumb path={nav.folderPath} onNavigate={(i) => (i < 0 ? nav.navigateToRoot() : nav.navigateTo(i))} />
          <TeamVaultNotes className="mx-4 mt-3" />
          {!nav.activeFolderId && !previewing && <MobileRemoteDeviceSessions />}
          {!nav.activeFolderId && !previewing && <MobileTeamSessions />}
          {!search && (
            <div data-mobile-folder-categories={!nav.activeFolderId ? "" : undefined} className={!nav.activeFolderId ? "flex items-center gap-2 overflow-x-auto scrollbar-none px-4 py-2" : undefined}>
              {!nav.activeFolderId && subFolders.length > 0 && (
                <button aria-current="page" className="shrink-0 rounded-full min-h-11 px-3 text-sm font-medium whitespace-nowrap" style={mobileChipStyle(true)} onClick={nav.navigateToRoot}>
                  {t("home.allHosts.title")}
                </button>
              )}
              {subFolders.map((f) => (
                <MobileFolderRow
                  key={f.id}
                  variant={nav.activeFolderId ? "row" : "chip"}
                  folder={f}
                  count={folderCount(f.id)}
                  onOpen={() => nav.navigateInto(f)}
                  onActions={canEditFolder(f) ? () => setFolderSheet(f) : undefined}
                />
              ))}
            </div>
          )}
          {visible.length === 0 && subFolders.length === 0 && (
            <div className="flex flex-col items-center gap-2 pt-16 text-(--t-text-dim)">
              <Icon icon="lucide:server-off" width={28} />
              <span className="text-sm">{search ? t("mobile.snippets.noMatches") : t("mobile.hostsScreen.emptyNoHosts")}</span>
            </div>
          )}
          {sectioned ? sections.filter((section) => section.hosts.length > 0).map((section) => (
            <section key={section.key} data-mobile-host-section={section.key} aria-labelledby={`mobile-hosts-${section.key}`}>
              <h2 id={`mobile-hosts-${section.key}`} className="mx-4 mt-4 mb-2 text-xs font-medium text-(--t-text-dim)">{section.label}</h2>
              {section.hosts.map(renderHost)}
            </section>
          )) : visible.map(renderHost)}
          {/* Clearance so the last row can scroll out from under the FAB. */}
          {canAdd && <div aria-hidden className="h-24" />}
        </div>
      </div>
      {canAdd && (
        <MobileFab attr="mobile-add" icon="lucide:plus" label={fabLabel} extended={fabExtended} onTap={whenWritable(() => setAddMode("menu"))} />
      )}

      {addMode === "menu" && (
        <AddChoiceSheet
          items={canCreateHost ? [{ slug: "item", icon: "lucide:server", label: t("mobile.host.newTitle"), onTap: () => { setAddMode(null); push({ kind: "host-edit", placement: placementIn(openPath[openPath.length - 1]) }); } }] : []}
          onNewFolder={canCreateFolder ? () => setAddMode("new-folder") : undefined}
          onClose={() => setAddMode(null)}
        />
      )}
      {addMode === "new-folder" && (
        <FolderFormSheet title={t("mobile.snippets.newFolderTitle")} submitLabel={t("common.action.create")} onSubmit={createFolder} onClose={() => setAddMode(null)} />
      )}
      {folderSheet && (
        <FolderActionsSheet
          folder={folderSheet}
          onSave={(edit) => void updateFolder(folderSheet.id, { ...edit, object_type: "connection" })}
          onDelete={() => { nav.onFolderDeleted(folderSheet.id); void deleteFolder(folderSheet.id); }}
          onClose={() => setFolderSheet(null)}
        />
      )}
    </div>
  );
}
