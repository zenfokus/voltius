import { whenWritable } from "@/services/previewGuard";
import { useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useAllConnections } from "@/hooks/useAllConnections";
import { useAllFolders } from "@/hooks/useAllFolders";
import { useFolderStore } from "@/stores/folderStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { mobileChipStyle } from "../mobileChipStyle";
import { connectionDisplayName } from "@/utils/connectionDisplayName";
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
import MobilePanelHeader from "../panels/MobilePanelHeader";
import MobileVaultHostRow from "../MobileVaultHostRow";
import { APPBAR_TONAL } from "../appBar";
import MobileFilterBar from "../MobileFilterBar";
import MobileFab from "../MobileFab";
import { useCollapsingHeader } from "../useCollapsingHeader";
import { usePreviewActive } from "@/hooks/previewScope";
import MobileRemoteDeviceSessions from "../MobileRemoteDeviceSessions";
import { TeamSessions } from "@/components/hosts/TeamSessions";
import { useTeamStore } from "@/stores/teamStore";
import { useTeamSessionStore } from "@/stores/teamSessionStore";
import { TeamVaultNotes } from "@/components/shared/VaultUnavailableNote";
import { compareStrings } from "@/utils/localeFormat";
import { searchMatcher } from "@/utils/search";

function MobileTeamSessions() {
  const inTeam = useTeamStore((s) => s.teams.length > 0);
  const hasLiveSessions = useTeamSessionStore((s) => s.activeSessions.length > 0);
  if (!inTeam && !hasLiveSessions) return null;
  return <div data-mobile-team-sessions data-vt-hit-scope className="px-4 pt-3 break-words"><TeamSessions /></div>;
}

type AddMode = null | "menu" | "new-folder";

export default function MobileHostsScreen({ groups = false }: { groups?: boolean }) {
  const previewing = usePreviewActive() !== null;
  const { t } = useTranslation();
  const connections = useAllConnections();
  const allFolders = useAllFolders();
  const { inScope, can, nav, axisRef, openPath, folders: connFolders, folderIds: connFolderIds, targetVaultId, canCreateFolder, canEditFolder } = useMobileFolderScope(allFolders, "connection");
  const push = useMobileNavStore((s) => s.push);
  const search = useMobileNavStore((s) => s.hostSearch);
  const setSearch = useMobileNavStore((s) => s.setHostSearch);
  const saveFolder = useFolderStore((s) => s.saveFolder);
  const updateFolder = useFolderStore((s) => s.updateFolder);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);

  const [addMode, setAddMode] = useState<AddMode>(null);
  const [folderSheet, setFolderSheet] = useState<Folder | null>(null);

  const subFolders = nav.visibleFolders;

  const inVault = useMemo(() => connections.filter(inScope), [connections, inScope]);
  const folderCount = useMemo(() => folderItemCounter(inVault, connFolders), [inVault, connFolders]);

  const visible = useMemo(() => {
    const scoped = scopeItems(inVault, nav.activeFolderId, connFolderIds);
    const match = searchMatcher(search);
    const filtered = scoped.filter((c) => match(connectionDisplayName(c), c.host, ...(c.tags ?? [])));
    const sorted = [...filtered].sort((a, b) => compareStrings(connectionDisplayName(a), connectionDisplayName(b)));
    return sorted;
  }, [inVault, nav.activeFolderId, connFolderIds, search]);

  const renderHost = (c: Connection) => <MobileVaultHostRow key={c.id} connection={c} />;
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
      <MobilePanelHeader title={t(groups ? "mobile.vaults.groups" : "common.entity.hosts")} />
      <div data-mobile-hosts-scroll className="mobile-nav-scroll flex-1 overflow-y-auto overflow-x-hidden scrollbar-none" style={{ overscrollBehavior: "contain" }} onScroll={onScroll}>
        <div ref={titleRef} />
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
            <div data-mobile-folder-categories={!nav.activeFolderId ? "" : undefined} className={!nav.activeFolderId && !groups ? "flex items-center gap-2 overflow-x-auto scrollbar-none px-4 py-2" : undefined}>
              {!groups && !nav.activeFolderId && subFolders.length > 0 && (
                <button aria-current="page" className="shrink-0 rounded-full min-h-11 px-3 text-sm font-medium whitespace-nowrap" style={mobileChipStyle(true)} onClick={nav.navigateToRoot}>
                  {t("home.allHosts.title")}
                </button>
              )}
              {subFolders.map((f) => (
                <MobileFolderRow
                  key={f.id}
                  variant={groups || nav.activeFolderId ? "row" : "chip"}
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
          {(!groups || nav.activeFolderId || search) && visible.map(renderHost)}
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
