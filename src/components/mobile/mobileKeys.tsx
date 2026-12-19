import { useMemo, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { useUIStore, type KeysDrawerTab } from "@/stores/uiStore";
import { useSessionStore } from "@/stores/sessionStore";
import { isActive, type LatchValue, type Modifier } from "@/stores/modifierLatchCore";
import { takeLatchMods, useModifierLatchStore } from "@/stores/modifierLatchStore";
import { sendSpecialKey } from "@/services/terminalInput";
import { writeToSession } from "@/hooks/useTerminal";
import { appToast } from "@/services/appToast";
import { useTeamSessionStore } from "@/stores/teamSessionStore";
import { guestTypingBlockedKey } from "@/utils/multiplayerControl";
import i18n from "@/i18n";
import type { SpecialKey } from "@/services/terminalKeyCore";
import { haptic } from "@/lib/haptics";
import { useTerminalSettingsStore } from "@/stores/terminalSettingsStore";
import { DRAWER_TABS, KEY_HOLD_MS, KEY_TAP_SLOP_PX, PALETTE, modTapAction, resolveExtraKeys, type DrawerKey, type ExtraKey, type KeyId } from "./extraKeysCore";

/** Token-sized key faces; the centred pseudo-element keeps touch targets at least 44 dp tall. */
export const KEY_FACE_CLASS = "relative h-[var(--m-key-h)] rounded-[var(--r-key)] flex items-center justify-center before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:h-full before:min-h-11 before:content-['']";
export const KEY_CLASS = `${KEY_FACE_CLASS} flex-1 basis-9 shrink-0 min-w-9 px-1 text-sm`;

export const KEY_STYLE: React.CSSProperties = {
  background: "var(--m-key-bg)", color: "var(--t-text-primary)",
};

export const noFocusSteal = (e: React.SyntheticEvent) => e.preventDefault();

/** Mouse clicks only: on touch the key acts on touchend, and the synthetic click must not repeat it. */
export const isTouch = () => "ontouchstart" in window;

/** The key strips must never summon the soft keyboard. xterm's textarea is focused programmatically
 *  (Android keeps the IME hidden), so with the keyboard closed a touch blurs it first. */
export function keepKeyboardClosed(keyboardOpen: boolean | undefined) {
  if (!keyboardOpen) (document.activeElement as HTMLElement | null)?.blur();
}

/** Why typing into the session goes nowhere right now (a shared terminal I only watch), or null. */
export function typingBlockedReason(sessionId: string): string | null {
  const key = guestTypingBlockedKey(useTeamSessionStore.getState().connections[sessionId]);
  return key && i18n.t(key);
}

export const keyClass = (blocked: boolean): string => (blocked ? `${KEY_CLASS} opacity-40` : KEY_CLASS);

export interface KeysTarget {
  blocked: boolean;
  mods: readonly Modifier[];
  lead: readonly DrawerKey[];
  row: readonly ExtraKey[];
  tabs: readonly KeysDrawerTab[];
  press: (key: SpecialKey) => void;
  send: (key: Exclude<DrawerKey, { kind: "key" }>) => void;
}

export function sendFromKeys(blockedReason: string | null, send: () => void) {
  if (blockedReason) {
    appToast("info", blockedReason);
    return;
  }
  haptic("key");
  send();
}

function sendToSession(sessionId: string | null, send: (id: string) => void) {
  if (sessionId) sendFromKeys(typingBlockedReason(sessionId), () => send(sessionId));
}

/** A key press from the row or the drawer: the latched Ctrl/Alt/Shift apply once. */
function pressKey(sessionId: string | null, key: SpecialKey) {
  sendToSession(sessionId, (id) => sendSpecialKey(id, key, takeLatchMods()));
}

function typeFromKeys(sessionId: string | null, bytes: string) {
  sendToSession(sessionId, (id) => writeToSession(id, bytes));
}

const TERMINAL_MODS: readonly Modifier[] = ["ctrl", "alt"];

function useTerminalKeys(): KeysTarget {
  const sessionId = useSessionStore((s) => s.activeSessionId);
  const blocked = useTeamSessionStore((s) => !!sessionId && guestTypingBlockedKey(s.connections[sessionId]) !== null);
  const layout = useTerminalSettingsStore((s) => s.extraKeys);
  const row = useMemo(() => resolveExtraKeys(layout), [layout]);
  return {
    blocked, mods: TERMINAL_MODS, lead: [], row, tabs: DRAWER_TABS,
    press: (key) => pressKey(sessionId, key),
    send: (k) => {
      if (k.kind === "chord") typeFromKeys(sessionId, k.bytes);
    },
  };
}

export function PaletteKeyFace({ id }: { id: KeyId }) {
  const p = PALETTE[id];
  return p.kind === "key" && p.icon ? <Icon icon={p.icon} width={16} /> : <>{p.label}</>;
}

export function pressDrawerKey(target: KeysTarget, k: DrawerKey) {
  if (k.kind === "key") target.press(k.key);
  else target.send(k);
}

export const pressKeyId = (target: KeysTarget, id: KeyId) => pressDrawerKey(target, PALETTE[id]);

export function useKeysTarget(target?: KeysTarget): KeysTarget {
  const terminal = useTerminalKeys();
  return target ?? terminal;
}

/** Touch handlers for a plain key: fires on release unless the finger travelled (a scroll or a slide off). */
export function useTapKey(onPress: () => void) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  return {
    onMouseDown: noFocusSteal,
    onTouchStart: (e: React.TouchEvent) => {
      noFocusSteal(e);
      const t = e.touches[0];
      origin.current = t ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      noFocusSteal(e);
      const o = origin.current, t = e.changedTouches[0];
      origin.current = null;
      if (o && t && Math.hypot(t.clientX - o.x, t.clientY - o.y) < KEY_TAP_SLOP_PX) onPress();
    },
    onTouchCancel: () => { origin.current = null; },
    onClick: (e: React.MouseEvent) => { noFocusSteal(e); if (!isTouch()) onPress(); },
  };
}

export function TapKey({ k, target, className, attr = "data-mobile-drawer-key" }: {
  k: DrawerKey; target: KeysTarget; className: string; attr?: "data-mobile-drawer-key" | "data-mobile-key";
}) {
  const { t } = useTranslation();
  const tapHandlers = useTapKey(() => pressDrawerKey(target, k));
  if (k.kind === "key" || !k.caption) {
    const icon = k.kind === "key" ? k.icon : undefined;
    return (
      <button {...{ [attr]: k.kind === "key" ? k.key : k.label }} aria-label={icon ? k.label : undefined} {...tapHandlers}
        className={`${className} font-medium`} style={KEY_STYLE}>
        {icon ? <Icon icon={icon} width={18} /> : k.label}
      </button>
    );
  }
  return (
    <button {...{ [attr]: k.label }} {...tapHandlers} className={`${className} flex-col gap-0.5`} style={KEY_STYLE}>
      <span className="text-sm font-semibold leading-none">{k.label}</span>
      <span className="max-w-full overflow-hidden text-ellipsis text-3xs leading-none whitespace-nowrap" style={{ color: "var(--t-text-secondary)" }}>
        {t(`mobile.keysDrawer.captions.${k.caption}`)}
      </span>
    </button>
  );
}

const LATCH_STYLE: Record<LatchValue, React.CSSProperties> = {
  off: KEY_STYLE,
  armed: {
    ...KEY_STYLE,
    background: "var(--m-key-armed)", color: "var(--t-accent)",
    boxShadow: "inset 0 0 0 1.5px var(--t-accent)",
  },
  locked: { ...KEY_STYLE, background: "var(--t-accent)", color: "var(--t-on-accent)" },
};

/** Ctrl / Alt / Shift: tap arms it for one key, a double tap or a hold locks it, a tap turns it off. */
export function LatchKey({ mod, className, children }: { mod: Modifier; className: string; children: ReactNode }) {
  const value = useModifierLatchStore((s) => s[mod]);
  const tap = useModifierLatchStore((s) => s.tap);
  const lock = useModifierLatchStore((s) => s.lock);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTap = useRef<number | null>(null);

  const lockMod = () => { haptic("press"); lock(mod); };
  const tapMod = () => {
    const now = performance.now();
    if (modTapAction(useModifierLatchStore.getState()[mod], lastTap.current, now) === "lock") {
      lastTap.current = null;
      lockMod();
      return;
    }
    lastTap.current = now;
    haptic("key");
    tap(mod);
  };
  const clearHold = () => { if (holdTimer.current) { clearTimeout(holdTimer.current); holdTimer.current = null; } };

  return (
    <button data-mobile-key={mod} data-latch={value} aria-pressed={isActive(value)}
      aria-label={`${mod[0].toUpperCase()}${mod.slice(1)} (${value})`}
      onMouseDown={noFocusSteal}
      onTouchStart={(e) => {
        noFocusSteal(e);
        clearHold();
        // A fired hold nulls the timer, so touchend sees a completed lock rather than a tap.
        holdTimer.current = setTimeout(() => { holdTimer.current = null; lockMod(); }, KEY_HOLD_MS);
      }}
      onTouchEnd={(e) => {
        noFocusSteal(e);
        if (holdTimer.current) { clearHold(); tapMod(); }
      }}
      onTouchCancel={clearHold}
      onClick={(e) => { noFocusSteal(e); if (!isTouch()) tapMod(); }}
      className={className}
      style={LATCH_STYLE[value]}>
      {children}
      {value === "locked" && (
        <span data-mobile-key-lock aria-hidden className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-0.5 rounded-full bg-current" />
      )}
    </button>
  );
}

/** Opens and closes the keys drawer: the row's last key, or a floating button with a hardware keyboard. */
export function DrawerToggle({ className, keyboardOpen, style }: { className: string; keyboardOpen?: boolean; style?: React.CSSProperties }) {
  const { t } = useTranslation();
  const open = useUIStore((s) => s.terminalKeysDrawerOpen);
  const toggle = useUIStore((s) => s.toggleTerminalKeysDrawer);
  return (
    <button data-mobile-keys-drawer-toggle aria-pressed={open} aria-label={t("mobile.keysDrawer.toggleAriaLabel")}
      onMouseDown={noFocusSteal}
      onTouchStart={(e) => { noFocusSteal(e); keepKeyboardClosed(keyboardOpen); }}
      onClick={(e) => { noFocusSteal(e); haptic("key"); toggle(); }}
      className={className}
      style={{ ...KEY_STYLE, ...style, ...(open && { background: "var(--t-accent)", color: "var(--t-on-accent)" }) }}>
      <Icon icon="lucide:layout-grid" width={18} />
    </button>
  );
}
