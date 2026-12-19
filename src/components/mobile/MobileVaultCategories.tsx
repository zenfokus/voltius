import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useMobileNavStore } from "@/stores/mobileNavStore";

/** Direct access to the former standalone tabs; administration lives in Settings. */
export default function MobileVaultCategories() {
  const { t } = useTranslation();
  const setTab = useMobileNavStore((s) => s.setTab);
  return (
    <nav aria-label={t("mobile.navigation.categories")} data-mobile-vault-categories
      className="flex items-center gap-2 overflow-x-auto scrollbar-none px-4 py-2">
      {([
        ["snippets", t("common.entity.snippets"), "lucide:braces"],
        ["sftp", t("mobile.tabBar.sftp"), "lucide:folder-open"],
      ] as const).map(([tab, label, icon]) => (
        <button key={tab} data-vault-category={tab} onClick={() => setTab(tab)}
          className="shrink-0 flex items-center gap-2 rounded-full min-h-11 px-4 text-sm font-medium bg-(--m-surface-1) text-(--t-text-primary) active:bg-(--m-surface-3) focus-visible:outline-2 focus-visible:outline-(--t-accent)">
          <Icon icon={icon} width={18} />
          {label}
        </button>
      ))}
    </nav>
  );
}
