import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { useMobileSessionCount } from "./useMobileSessions";
import { selectMobileTab, useMobileNavigation } from "./mobileNavigation";
import { useSlideAway } from "@/hooks/pageTransition";
import { transition } from "@/lib/motion";
import { haptic } from "@/lib/haptics";

function getTabs(t: TFunction) {
  return [
    { id: "vaults" as const, label: t("mobile.navigation.vaults"), icon: "lucide:vault" },
    { id: "connections" as const, label: t("mobile.navigation.connections"), icon: "lucide:radio" },
    { id: "settings" as const, label: t("mobile.more.settings"), icon: "lucide:settings" },
  ];
}

/** Neutral tonal pill; icon contrast carries the selected state. */
const INDICATOR_BG = "var(--m-surface-3)";
const INDICATOR_TRANSITION = [transition("transform", "medium1", "emphasized"), transition("opacity", "short3", "standard")].join(", ");

/**
 * Icon navigation on the page background: 64 dp + the bottom safe area.
 * Accessible labels remain on each button. `visible` false slides it off the bottom edge
 * (pushed page, immersive terminal) instead of dropping it in one frame.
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
      className="shrink-0 flex"
      style={{
        height: "calc(64px + var(--vt-safe-bottom))",
        paddingBottom: "var(--vt-safe-bottom)",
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
            className="flex-1 min-w-12 min-h-12 flex items-center justify-center relative"
            style={{ color: active ? "var(--t-text-bright)" : "var(--t-text-dim)" }}
          >
            {/* The whole evenly spaced item is a touch target; the pill stays compact. */}
            <span className="relative w-14 h-9 rounded-[18px] flex items-center justify-center" data-ripple-target>
              <span
                aria-hidden
                className="absolute inset-0 rounded-full"
                data-mobile-tab-indicator
                style={{
                  background: INDICATOR_BG,
                  transform: active ? "none" : "scaleX(0)",
                  opacity: active ? 1 : 0,
                  transition: INDICATOR_TRANSITION,
                }}
              />
              <span className="relative">
                <Icon icon={t.icon} width={24} className={active ? "[&_*]:stroke-[2.5]" : undefined} />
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
            </span>
          </button>
        );
      })}
    </nav>
  );
}
