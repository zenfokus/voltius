/** Local artwork: outline at rest, solid silhouette when selected; no icon API. */
export default function MobileTabIcon({ tab, active }: {
  tab: "vaults" | "connections" | "settings";
  active: boolean;
}) {
  const detail = active ? "var(--m-surface-3)" : "currentColor";
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false"
      data-mobile-tab-icon={active ? "filled" : "outline"}>
      {tab === "vaults" && <>
        <rect x="3" y="3.5" width="18" height="15" rx="3" fill={active ? "currentColor" : "none"} />
        <path d="M7 18.5V21M17 18.5V21" />
        <g stroke={detail}>
          <circle cx="12" cy="11" r="3.5" />
          <path d="M12 8.5v1M12 12.5v1M9.5 11h1M13.5 11h1" />
        </g>
      </>}
      {tab === "connections" && <>
        <rect x="3" y="4" width="18" height="16" rx="5" fill={active ? "currentColor" : "none"} />
        <path d="m7 9 3 3-3 3m6 0h4" stroke={detail} />
      </>}
      {tab === "settings" && <>
        <path d="m10 3-.5 2-2 .9-1.9-.5-2 3.2L5 10v3l-1.4 1.4 2 3.2 1.9-.5 2 .9.5 2h4l.5-2 2-.9 1.9.5 2-3.2L19 13v-3l1.4-1.4-2-3.2-1.9.5-2-.9L14 3Z"
          fill={active ? "currentColor" : "none"} />
        <g stroke={detail}>
          <path d="M8 10h8M8 14h8M10 8.5v3M14 12.5v3" />
        </g>
      </>}
    </svg>
  );
}
