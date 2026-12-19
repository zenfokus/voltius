import MobileTabIcon from "./MobileTabIcon";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useMobileSessionCount } from "./useMobileSessions";
import { selectMobileTab, useMobileNavigation } from "./mobileNavigation";
import { useSlideAway } from "@/hooks/pageTransition";
import { haptic } from "@/lib/haptics";

function getTabs(t: TFunction) {
  return [
    { id: "vaults" as const, label: t("mobile.navigation.vaults") },
    { id: "connections" as const, label: t("mobile.navigation.connections") },
    { id: "settings" as const, label: t("mobile.more.settings") },
  ];
}

/** Floating glass capsule; margins and safe area stay in flow to reserve content/FAB space.
 * `visible` false retains the shell's existing slide-away transition.
 */
export default function BottomTabBar({ visible = true }: { visible?: boolean }) {
  const { t } = useTranslation();
  const TABS = getTabs(t);
  const tab = useMobileNavStore((s) => s.tab);
  const connections = useMobileNavigation((s) => s.connections);
  const selected = connections ? "connections" : tab === "more" ? "settings" : "vaults";
  const sessionCount = useMobileSessionCount();
  const { phase, ref } = useSlideAway<HTMLElement>(visible);
  if (phase === "hidden") return null;
  // While it slides it floats over the shell's bottom edge (above pushed pages, under
  // sheets), so the content resizes once instead of following the bar every frame.
  const sliding = phase === "hiding" || phase === "showing";

  return (
    <nav
      ref={ref}
      data-mobile-tab-bar={phase}
      className="mobile-glass-capsule mobile-tab-bar shrink-0 flex"
      style={{
        height: 64,
        padding: 4,
        marginTop: 12, marginLeft: 12, marginRight: 12,
        marginBottom: "calc(12px + var(--vt-safe-bottom))",
        ...(sliding && { position: "absolute", left: "var(--vt-safe-left)", right: "var(--vt-safe-right)", bottom: 0, zIndex: 35 }),
        ...(phase === "hiding" && { pointerEvents: "none" }),
      }}
    >
      {TABS.map((t) => {
        const active = selected === t.id;
        return (
          <button
            key={t.id}
            data-mobile-tab={t.id}
            data-active={active || undefined}
            aria-current={active ? "page" : undefined}
            aria-label={t.label}
            onClick={() => { if (!active) haptic("tick"); selectMobileTab(t.id); }}
            className="flex-1 min-w-12 min-h-12 flex items-center justify-center relative rounded-full"
            style={{ color: active ? "var(--t-accent)" : "var(--t-text-dim)" }}
          >
            {/* Icon and visible label share the full capsule touch target. */}
            <span className="relative w-full h-full rounded-full flex flex-col gap-0.5 items-center justify-center" data-ripple-target>
              <span
                aria-hidden
                className="mobile-tab-indicator absolute inset-0 rounded-full"
                data-mobile-tab-indicator
                style={{
                  background: "var(--m-surface-3)",
                  transform: active ? "none" : "scale(0.9)",
                  opacity: active ? 1 : 0,
                }}
              />
              <span className="relative">
                <MobileTabIcon tab={t.id} active={active} />
                {t.id === "connections" && sessionCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full text-3xs font-semibold flex items-center justify-center"
                    style={{ background: "var(--m-surface-3)", color: "var(--t-text-bright)" }}
                    aria-hidden
                  >
                    {sessionCount}
                  </span>
                )}
              </span>
              <span className="relative text-[11px] leading-[14px] font-medium max-w-full truncate px-1">{t.label}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
