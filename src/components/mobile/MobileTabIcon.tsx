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
        <rect x="2.8" y="4.7" width="18.4" height="14.5" rx="3.2" fill={active ? "currentColor" : "none"} />
        <g stroke={detail}>
          <path d="M5.8 8v8" />
          <circle cx="14" cy="12" r="2.2" />
          <path d="m10.9 8.9.9.9m4.4 0 .9-.9m-.9 5.3.9.9m-5.3 0 .9-.9" />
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
