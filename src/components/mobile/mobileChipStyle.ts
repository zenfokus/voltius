/** Shared tonal treatment for mobile session and category chips. */
export function mobileChipStyle(active: boolean) {
  return {
    background: active ? "var(--m-surface-3)" : "transparent",
    color: active ? "var(--t-text-bright)" : "var(--t-text-dim)",
  };
}
