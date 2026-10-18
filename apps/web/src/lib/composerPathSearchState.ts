import {
  type ComposerPathSearchState,
  type ComposerPathSearchTarget,
} from "@d4research/client-runtime/state/threads";
<<<<<<< a40d32fdc0

import { useMemo } from "react";
=======
>>>>>>> 0bf265e2ba

import { useComposerPathSearch as useComposerPathSearchQuery } from "../state/queries";

export function useComposerPathSearch(target: ComposerPathSearchTarget): ComposerPathSearchState {
  const state = useComposerPathSearchQuery(target);
  const entries = state.entries.map((entry) => ({ path: entry.path, kind: entry.kind }));
  return {
    entries,
    error: state.error,
    isPending: state.isPending,
  };
}
