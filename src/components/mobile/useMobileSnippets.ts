import { useMemo } from "react";
import { useRunnableSnippets } from "@/hooks/useAllSnippets";
import type { VaultScope } from "@/hooks/useVaultScope";
import { compareStrings } from "@/utils/localeFormat";

/** Same vault scope, deletion filter and ordering for the list and quick chips. */
export function useMobileSnippets(inScope: VaultScope["inScope"]) {
  const snippets = useRunnableSnippets();
  return useMemo(() => snippets.filter((s) => !s.deleted_at && inScope(s))
    .sort((a, b) => compareStrings(a.name, b.name)), [snippets, inScope]);
}
