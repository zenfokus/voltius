import { useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import BottomSheet from "./BottomSheet";
import { useVaultStore } from "@/stores/vaultStore";
import { useMobileVaultEntries, type MobileVaultEntry } from "../useMobileVaultEntries";
import MobileVaultIdentity from "../MobileVaultIdentity";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { openVault } from "@/services/openVault";
import { VaultLimitModal, useVaultLimitReached } from "@/components/shared/VaultLimitModal";
import { useLongPress } from "../useLongPress";

export default function VaultSwitcherSheet() {
  const { t } = useTranslation();
  const entries = useMobileVaultEntries();
  const selectedVaultIds = useVaultStore((s) => s.selectedVaultIds);
  const selectVaultOnly = useVaultStore((s) => s.selectVaultOnly);
  const addVault = useVaultStore((s) => s.addVault);
  const closeSheet = useMobileNavStore((s) => s.closeSheet);
  const push = useMobileNavStore((s) => s.push);
  const vaultLimitReached = useVaultLimitReached();
  const [limitOpen, setLimitOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const vault = addVault(trimmed);
    selectVaultOnly(vault.id);
    closeSheet();
  };

  return (
    <BottomSheet title={t("common.entity.vaults")} onClose={closeSheet}>
      {entries.map((e) => (
        <VaultEntryRow
          key={e.id}
          entry={e}
          active={selectedVaultIds[0] === e.id}
          onOpen={() => { openVault(e.id, e.teamId); closeSheet(); }}
          // push() closes the sheet as it opens the page.
          onSettings={e.manageable ? () => push({ kind: "vault-settings", vaultId: e.id }) : undefined}
        />
      ))}

      <div className="my-1 h-px" style={{ background: "var(--t-border)" }} />

      {creating ? (
        <div className="flex items-center gap-2 px-3 py-2">
          <input
            data-vault-new-name
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") create(); }}
            placeholder={t("mobile.sheets.vaultSwitcher.namePlaceholder")}
            className="flex-1 bg-transparent text-sm outline-none rounded-lg px-3 h-10 text-(--t-text-primary)"
            style={{ background: "var(--t-bg-card)", border: "1px solid var(--t-border)" }}
          />
          <button
            data-vault-new-create
            onClick={create}
            disabled={!name.trim()}
            className="px-3 h-10 rounded-lg text-sm font-semibold disabled:opacity-40"
            style={{ background: "var(--t-accent)", color: "var(--t-on-accent)" }}
          >
            {t("common.action.create")}
          </button>
        </div>
      ) : (
        <button
          data-vault-new
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left active:bg-(--t-bg-card) text-(--t-accent)"
          onClick={() => (vaultLimitReached ? setLimitOpen(true) : setCreating(true))}
        >
          <Icon icon="lucide:plus" width={18} />
          <span className="text-sm font-medium">{t("mobile.sheets.vaultSwitcher.newVault")}</span>
        </button>
      )}
      {limitOpen && <VaultLimitModal onClose={() => setLimitOpen(false)} />}
    </BottomSheet>
  );
}

/** One vault: tap switches to it; long-press or the trailing ⋮ opens its settings page. */
function VaultEntryRow({ entry, active, onOpen, onSettings }: {
  entry: MobileVaultEntry; active: boolean; onOpen: () => void; onSettings?: () => void;
}) {
  const { t } = useTranslation();
  const press = useLongPress(onSettings ?? (() => {}), onOpen);
  return (
    <div data-vault-switch-row data-active={active || undefined} className="flex items-center rounded-xl">
      <button
        data-vault-entry={entry.id}
        aria-pressed={active}
        className="flex-1 min-w-0 flex items-center gap-3 px-3 py-3 rounded-xl text-left"
        {...(onSettings ? press : { onClick: onOpen })}
      >
        <MobileVaultIdentity entry={entry} />
        {active && <Icon icon="lucide:check" width={16} className="shrink-0" style={{ color: "var(--t-accent)" }} />}
      </button>
      {onSettings && (
        <button
          data-vault-entry-settings={entry.id}
          aria-label={t("mobile.vaultSettings.openFor", { name: entry.name })}
          className="vt-icon-btn shrink-0 text-(--t-text-dim)"
          onClick={onSettings}
        >
          <Icon icon="lucide:ellipsis-vertical" width={20} />
        </button>
      )}
    </div>
  );
}
