import { connectionDisplayName } from "@/utils/connectionDisplayName";
import { databaseSubtitle, isDatabaseProtocol } from "@/utils/connectionType";
import type { HostCardConnection } from "./MobileHostRow";

/** Session titles can contain the address even when the saved host has no name. */
export function hostCardSubtitle(c: HostCardConnection, title: string): string {
  if (!c.host || title === connectionDisplayName({ ...c, name: "" })) return "";
  const subtitle = isDatabaseProtocol(c) ? databaseSubtitle(c)
    : `${c.username ? `${c.username}@` : ""}${c.host}${c.port !== 22 ? `:${c.port}` : ""}`;
  return subtitle === title ? "" : subtitle;
}
