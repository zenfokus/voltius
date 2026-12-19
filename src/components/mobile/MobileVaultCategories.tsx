import { useState } from "react";
import { useTranslation } from "react-i18next";
import MobileMoreScreen from "./screens/MobileMoreScreen";

/** Reuse the Settings destinations, including account/import and vault administration. */
export default function MobileVaultCategories() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <section className="mx-4 my-2 rounded-(--r-card) bg-(--m-surface-1)" data-mobile-vault-categories>
      <button className="w-full p-4 text-left text-sm font-medium" aria-expanded={open}
        onClick={() => setOpen(!open)}>{t("mobile.navigation.categories")}</button>
      {open && <MobileMoreScreen categories onNavigate={() => setOpen(false)} />}
    </section>
  );
}
