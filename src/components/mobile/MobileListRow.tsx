import type { ReactNode } from "react";
import { Icon } from "@iconify/react";
import RowActionsButton from "./RowActionsButton";
import { useLongPress } from "./useLongPress";
import { tapOrExplain } from "./tapOrExplain";

const noop = () => {};

export interface MobileListRowProps {
  attr: string;
  id: string;
  leading: ReactNode;
  title: ReactNode;
  name?: string;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  onTap: () => void;
  onLong?: () => void;
  actionsLabel?: string;
  onActions?: () => void;
  selecting?: boolean;
  selected?: boolean;
  selectDisabledReason?: string | null;
  disabled?: boolean;
  disabledReason?: string | null;
  /** `card`: a separate rounded card with its own gap (hosts), instead of a full-bleed list row. */
  variant?: "row" | "card";
  /** Card edge colour: reachable / unreachable / reconnecting. Absent = no edge. */
  status?: "on" | "off" | "warn";
}

const STATUS_EDGE = { on: "var(--m-status-on)", warn: "var(--m-status-warn)", off: "var(--m-status-off)" } as const;

export default function MobileListRow({
  attr, id, leading, title, name, subtitle, trailing, onTap, onLong, actionsLabel, onActions,
  selecting, selected, selectDisabledReason, disabled, disabledReason, variant = "row", status,
}: MobileListRowProps) {
  const selectBlocked = !!selecting && !!selectDisabledReason;
  const blocked = !!disabled || selectBlocked;
  const long = disabled ? noop : tapOrExplain(selectDisabledReason, onLong ?? noop);
  const press = useLongPress(long, blocked ? undefined : onTap);
  const subLine = selectBlocked ? selectDisabledReason : disabled ? disabledReason : subtitle;
  const checked = !!selecting && !!selected;
  const card = variant === "card";

  return (
    <div
      className={card ? "relative flex items-center mx-(--m-gutter) mb-(--m-gap) rounded-(--r-card) overflow-hidden" : "relative flex items-center"}
      {...{ [`data-${attr}`]: id }}
      style={{ background: checked ? "color-mix(in srgb, var(--t-accent) 14%, transparent)" : card ? "var(--m-surface-1)" : undefined }}
    >
      {card && status && (
        <span aria-hidden data-row-status={status} className="absolute left-0 top-3.5 bottom-3.5 w-[3px] rounded-r-full" style={{ background: STATUS_EDGE[status] }} />
      )}
      <button
        className={`flex-1 flex items-center min-w-0 text-left aria-disabled:opacity-60 ${card ? "gap-3 min-h-16 pl-4 pr-2 py-2" : "gap-4 min-h-[72px] px-4 py-2"}`}
        aria-haspopup={onActions ? "menu" : undefined}
        aria-disabled={blocked || undefined}
        {...press}
      >
        {selecting ? (
          <span
            role="checkbox"
            aria-checked={checked}
            aria-disabled={selectBlocked || undefined}
            className="w-10 h-10 shrink-0 flex items-center justify-center"
          >
            <Icon
              icon={checked ? "lucide:circle-check" : "lucide:circle"}
              width={22}
              style={{ color: checked ? "var(--t-accent)" : "var(--t-text-dim)" }}
            />
          </span>
        ) : leading}
        <span className="flex-1 flex flex-col min-w-0">
          <span className="flex items-center gap-1.5 min-w-0 text-base font-medium text-(--t-text-primary)">
            {typeof title === "string" ? <span className="truncate">{title}</span> : title}
          </span>
          {subLine && <span className={`text-(--t-text-dim) truncate ${card ? "font-mono text-xs" : "text-sm"}`}>{subLine}</span>}
        </span>
        {trailing}
      </button>
      {onActions && actionsLabel && (
        <RowActionsButton attr={`data-${attr}-actions`} value={id} label={actionsLabel} name={name ?? (typeof title === "string" ? title : id)} onTap={onActions} />
      )}
    </div>
  );
}
