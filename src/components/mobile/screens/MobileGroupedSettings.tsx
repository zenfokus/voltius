import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useUIStore, type SettingsSection } from "@/stores/uiStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useSubscriptionStore } from "@/stores/subscriptionStore";
import { useThemeStore } from "@/stores/themeStore";
import { useVaultStore } from "@/stores/vaultStore";
import { useTeamStore } from "@/stores/teamStore";
import { usePlanDisplay } from "@/services/planDisplay";
import { getCurrentUserEmail } from "@/services/account";
import { resolveVaultAdminTarget } from "@/components/vault-admin/vaultAdminTarget";
import { getSettingsNav } from "@/components/settings/settingsNav";
import { Toggle } from "@/components/shared/Toggle";
import { BUILT_IN_THEMES } from "@/themes/presets";
import { whenWritable } from "@/services/previewGuard";
import { usePreviewReadOnly } from "@/hooks/useGreyedUnless";
import { useMobileTerminalPreferences } from "../mobileTerminalPreferences";
import { useTerminalFontSize } from "@/components/settings/sections/TerminalFontSizeSection";
import type { MorePage } from "@/stores/mobileNavCore";
import { PORT_FORWARDING_ICON } from "@/lib/conceptIcons";

const settingsRowLabels: Partial<Record<SettingsSection, string>> = {
  appearance: "mobile.settingsRows.appearance",
  terminal: "mobile.settingsRows.terminal",
  portForwarding: "mobile.settingsRows.portForwarding",
  sftp: "mobile.settingsRows.sftp",
  hosts: "mobile.settingsRows.hosts",
};

const rowClass = "w-full min-h-14 flex items-center gap-3 px-4 py-3 text-left text-sm text-(--t-text-primary) active:bg-(--m-surface-3) focus-visible:outline-2 focus-visible:outline-(--t-accent) aria-disabled:opacity-50";

function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section data-settings-group={id} aria-labelledby={`settings-${id}`}>
    <h2 id={`settings-${id}`} className="px-1 pt-5 pb-2 text-xs font-medium text-(--t-text-dim)">{title}</h2>
    <div className="overflow-hidden rounded-(--r-card) bg-(--m-surface-1) divide-y divide-(--t-border)">{children}</div>
  </section>;
}

function Row({ label, icon, detail, onClick, page, disabledReason, children }: {
  label: string; icon: string; detail?: string | null; onClick: () => void;
  page?: string; disabledReason?: string | null; children?: ReactNode;
}) {
  return <button data-more-page={page} className={rowClass} onClick={onClick} aria-disabled={disabledReason ? true : undefined}>
    <Icon icon={icon} width={20} className="shrink-0 text-(--t-text-dim)" />
    <span className="flex-1 min-w-0"><span className="block font-medium">{label}</span>
      {(disabledReason || detail) && <span className="block text-xs text-(--t-text-dim) break-words">{disabledReason || detail}</span>}
    </span>
    {children ?? <Icon icon="lucide:chevron-right" width={16} className="shrink-0 text-(--t-text-dim)" />}
  </button>;
}

/** Settings entry point; existing settings overlay owns all detailed pages and Back. */
export default function MobileGroupedSettings() {
  const { t } = useTranslation();
  const openSettings = useUIStore((s) => s.openSettings);
  const openCloudAuth = useUIStore((s) => s.openCloudAuth);
  const push = useMobileNavStore((s) => s.push);
  const signedIn = useSubscriptionStore((s) => s.accountMode === "server");
  const plan = usePlanDisplay();
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    setEmail(null);
    if (signedIn) void getCurrentUserEmail().then((value) => { if (live) setEmail(value); }).catch(() => {});
    return () => { live = false; };
  }, [signedIn]);
  const vaultId = useVaultStore((s) => s.selectedVaultIds[0]);
  const vault = resolveVaultAdminTarget(vaultId, useVaultStore((s) => s.vaults), useTeamStore((s) => s.teams));
  const readOnly = usePreviewReadOnly();
  const snippetBar = useMobileTerminalPreferences((s) => s.snippetBarVisible);
  const setSnippetBar = useMobileTerminalPreferences((s) => s.setSnippetBarVisible);
  const themeId = useThemeStore((s) => s.getActiveTheme().id);
  const fontFamily = useThemeStore((s) => s.getActiveTheme().terminalFontFamily);
  const setTheme = useThemeStore((s) => s.setTheme);
  const setMode = useThemeStore((s) => s.setMode);
  const font = useTerminalFontSize();
  const nav = getSettingsNav();
  const settingRow = (id: SettingsSection) => {
    const item = nav.find((n) => n.id === id)!;
    return <Row key={id} page={`settings-${id}`} label={settingsRowLabels[id] ? t(settingsRowLabels[id]) : item.label} detail={id === "account" ? item.sub : undefined} icon={item.icon} onClick={() => openSettings(id)} />;
  };
  const moreRow = (page: MorePage, key: string, icon: string) => <Row key={page} page={page} label={t(`mobile.morePages.${key}`)} icon={icon} onClick={() => push({ kind: "more-page", page })} />;
  return <div className="flex-1 min-h-0 flex flex-col bg-(--t-bg-base)" data-mobile-grouped-settings>
    <header className="shrink-0 px-4 pt-5 pb-2"><h1 className="text-2xl font-semibold text-(--t-text-primary)">{t("mobile.more.settings")}</h1></header>
    <div className="mobile-nav-scroll flex-1 overflow-y-auto px-4" style={{ "--m-scroll-bottom": "24px" } as React.CSSProperties}>
      <Group id="account" title={t("mobile.settingsGroups.account")}>
        <div data-more-account={signedIn ? "" : undefined} data-more-signin={!signedIn ? "" : undefined}>
          <Row label={signedIn ? email ?? t("mobile.account.title") : t("mobile.account.signInToSync")} icon="lucide:circle-user"
            onClick={() => signedIn ? push({ kind: "account" }) : openCloudAuth("signin")}>
            <Icon icon="lucide:chevron-right" width={16} className="text-(--t-text-dim)" />
          </Row>
          {signedIn && <p data-more-plan className="px-4 pb-3 text-xs text-(--t-text-dim)">{plan.line}</p>}
        </div>
        {settingRow("sync")}
        {vault && <Row page="vault-settings" label={t("mobile.vaultSettings.title")} detail={vault.name} icon="lucide:vault" onClick={() => push({ kind: "vault-settings", vaultId: vaultId! })} />}
        {moreRow("members", "members", "lucide:users-round")}
      </Group>
      <Group id="appearance" title={t("mobile.settingsGroups.appearance")}>
        <div className="p-4">
          <p className="text-sm font-medium text-(--t-text-primary)">{t("settings.appearance.colorTheme")}</p>
          <div className="flex gap-2 pt-3 flex-wrap" role="group" aria-label={t("settings.appearance.colorTheme")}>
            {BUILT_IN_THEMES.filter((th) => ["voltius", "voltius-light", "amoled-black"].includes(th.id)).map((th) => <button key={th.id}
              data-settings-theme={th.id} aria-pressed={themeId === th.id}
              onClick={() => { setTheme(th.id); setMode("manual"); }}
              className="flex-1 min-w-20 min-h-14 p-2 rounded-xl bg-(--m-surface-2) text-xs text-(--t-text-primary) border border-(--t-border) aria-pressed:border-(--t-accent) focus-visible:outline-2 focus-visible:outline-(--t-accent)">
              <span aria-hidden="true" className="block h-5 mb-2 rounded-md border border-(--t-border)" style={{ background: th.ui.bgBase }} />{th.name}
            </button>)}
          </div>
        </div>
        {settingRow("appearance")}
        <Row page="font" label={t("mobile.settingsGroups.font")} detail={`${fontFamily.split(",")[0].replace(/['"]/g, "").trim()} · ${font.value} px`} icon="lucide:type" onClick={() => openSettings("appearance")} />
      </Group>
      <Group id="terminal" title={t("mobile.settingsGroups.terminal")}>
        <Row page="extra-keys" label={t("settings.terminal.extraKeys.title")} icon="lucide:keyboard" onClick={() => useUIStore.getState().setExtraKeysEditorOpen(true)} />
        <div className={rowClass} onClick={(event) => { if (!(event.target as Element).closest("button")) setSnippetBar(!snippetBar); }}>
          <Icon icon="lucide:braces" width={20} className="text-(--t-text-dim)" />
          <span className="flex-1">{t("mobile.terminalTopBar.snippetBar")}</span>
          <Toggle checked={snippetBar} onChange={setSnippetBar} aria-label={t("mobile.terminalTopBar.snippetBar")} />
        </div>
        {settingRow("terminal")}
      </Group>
      <Group id="connections-files" title={t("mobile.settingsGroups.connectionsFiles")}>
        {moreRow("port-forwarding", "portForwarding", PORT_FORWARDING_ICON)}
        {settingRow("portForwarding")}
        {settingRow("sftp")}
        {settingRow("hosts")}
      </Group>
      <Group id="security" title={t("mobile.settingsGroups.security")}>
        {settingRow("account")}
        {moreRow("keychain", "keychain", "lucide:key-round")}
        {moreRow("known-hosts", "knownHosts", "lucide:fingerprint-pattern")}
        {moreRow("logs", "logs", "lucide:scroll-text")}
      </Group>
      <Group id="other" title={t("mobile.settingsGroups.other")}>
        {settingRow("plugins")}
        {settingRow("integrations")}
        {settingRow("diagnostics")}
        <Row page="import-export" label={t("hosts.toolbar.importExport")} icon="lucide:arrow-up-down" disabledReason={readOnly}
          onClick={whenWritable(() => useUIStore.getState().openImportExport("import"))} />
        <Row page="settings" label={t("mobile.settingsGroups.all")} icon="lucide:settings" onClick={() => openSettings()} />
        <Row page="settings-about" label={t("mobile.settingsGroups.about")} icon="lucide:info" onClick={() => openSettings("about")} />
      </Group>
    </div>
  </div>;
}
