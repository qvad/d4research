import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { KeyboardController } from "react-native-keyboard-controller";

import type { ComposerEditorHandle } from "../../components/ComposerEditor";

export type ThreadSettingsSheetCloseReason = "save" | "dismiss";

type PresentationPhase = "closed" | "opening" | "visible" | "closing";

/**
<<<<<<< a40d32fdc0
 * Keeps the custom native composer and the settings modal from owning focus at
 * the same time. Opening waits for the keyboard dismissal to finish, while
 * focus restoration waits for the modal's dismissal callback.
=======
 * The navigator-level UIKit completion event added by the repo's
 * `@react-navigation/native-stack` patch; absent from upstream event maps.
 */
export type NavigationWithFinishTransitioning = {
  readonly addListener: (type: "finishTransitioning", callback: () => void) => () => void;
};

const SHEET_DISMISSAL_KEYBOARD_OVERLAP_MS = 300;

/**
 * A JS-initiated dismissal pops state before its animation runs; a
 * gesture-driven one animates natively first and pops afterwards, with the
 * navigator's completion event landing a few dozen milliseconds before the pop.
 * A completion this fresh at pop time therefore means the sheet is already gone
 * and the keyboard should return immediately.
 */
const NATIVE_DISMISSAL_ECHO_WINDOW_MS = 150;

/**
 * A plain blur/focus pair costs one keyboard animation each way —
 * keepFocus-style inputView overrides are avoided because removing them forces
 * UIKit to reload input views, replaying the keyboard's show as a visible
 * collapse/re-open.
>>>>>>> 0bf265e2ba
 */
export function useThreadSettingsSheetPresentation(input: {
  readonly editorRef: RefObject<ComposerEditorHandle | null>;
  readonly isEditorFocused: boolean;
}) {
  const [phase, setPhase] = useState<PresentationPhase>("closed");
  const isActiveRef = useRef(false);
  const isMountedRef = useRef(true);
  const openingIdRef = useRef(0);
  const restoreFocusOnSaveRef = useRef(false);
  const shouldRestoreAfterDismissRef = useRef(false);

  useEffect(
    () => () => {
      isMountedRef.current = false;
      isActiveRef.current = false;
      openingIdRef.current += 1;
    },
    [],
  );

  const open = useCallback(() => {
    if (isActiveRef.current) {
      return;
    }

    isActiveRef.current = true;
    restoreFocusOnSaveRef.current = input.isEditorFocused || KeyboardController.isVisible();
    shouldRestoreAfterDismissRef.current = false;
    setPhase("opening");

    const openingId = openingIdRef.current + 1;
    openingIdRef.current = openingId;

    // Keyboard.dismiss() only tracks React Native TextInputs. The composer is
    // a custom native text view, so explicitly resign its first responder too.
    input.editorRef.current?.blur();
    void KeyboardController.dismiss().then(() => {
      if (!isMountedRef.current || !isActiveRef.current || openingIdRef.current !== openingId) {
        return;
      }
      setPhase("visible");
    });
  }, [input.editorRef, input.isEditorFocused]);

<<<<<<< a40d32fdc0
  const close = useCallback((reason: ThreadSettingsSheetCloseReason) => {
    if (!isActiveRef.current) {
      return;
    }

    openingIdRef.current += 1;
    shouldRestoreAfterDismissRef.current = reason === "save" && restoreFocusOnSaveRef.current;
    setPhase("closing");
  }, []);

=======
  const restoreEditorFocus = useCallback(() => {
    const focusRestoreId = focusRestoreIdRef.current + 1;
    focusRestoreIdRef.current = focusRestoreId;
    let attemptsRemaining = 20;

    // Restoration runs after the dismissal transition, so the first attempt
    // normally succeeds; the retries are insurance against UIKit briefly
    // refusing first-responder status right at the transition boundary.
    const restoreFocus = () => {
      if (!isMountedRef.current || focusRestoreIdRef.current !== focusRestoreId) {
        return;
      }
      if (isEditorFocusedRef.current || attemptsRemaining <= 0) {
        setPhase("closed");
        return;
      }

      attemptsRemaining -= 1;
      input.editorRef.current?.focus();
      setTimeout(restoreFocus, 50);
    };
    requestAnimationFrame(restoreFocus);
  }, [input.editorRef]);

  const runPendingDismissalRestore = useCallback(() => {
    if (!restorePendingRef.current) {
      return;
    }
    restorePendingRef.current = false;
    clearDismissRestoreTimer();
    if (!isMountedRef.current || isActiveRef.current) {
      return;
    }
    restoreEditorFocus();
  }, [clearDismissRestoreTimer, restoreEditorFocus]);

>>>>>>> 0bf265e2ba
  const onDismissed = useCallback(() => {
    const shouldRestoreFocus = shouldRestoreAfterDismissRef.current;
    shouldRestoreAfterDismissRef.current = false;
    restoreFocusOnSaveRef.current = false;
    isActiveRef.current = false;

    if (shouldRestoreFocus) {
      input.editorRef.current?.focus();
    }
<<<<<<< a40d32fdc0
  }, [input.editorRef]);

  // The new-task screen can have an autofocus queued before the sheet opens.
  // Preserve that intent for Save without allowing it to focus under the modal.
  const restoreFocusAfterSave = useCallback(() => {
    if (isActiveRef.current) {
      restoreFocusOnSaveRef.current = true;
    }
  }, []);
=======
    // Keep the card expanded across the handoff back to its editor. With a
    // hardware keyboard there is no software-keyboard travel to hide a collapse
    // while the sheet dismissal and focus restoration finish.
    setPhase("restoring");
    restoreFocusAfterDismissRef.current = false;
    restorePendingRef.current = true;
    clearDismissRestoreTimer();
    if (Date.now() - lastStackTransitionFinishedAtRef.current <= NATIVE_DISMISSAL_ECHO_WINDOW_MS) {
      runPendingDismissalRestore();
      return;
    }
    dismissRestoreTimerRef.current = setTimeout(() => {
      dismissRestoreTimerRef.current = null;
      runPendingDismissalRestore();
    }, SHEET_DISMISSAL_KEYBOARD_OVERLAP_MS);
  }, [clearDismissRestoreTimer, runPendingDismissalRestore]);

  const onStackTransitionsFinished = useCallback(() => {
    lastStackTransitionFinishedAtRef.current = Date.now();
    runPendingDismissalRestore();
  }, [runPendingDismissalRestore]);
>>>>>>> 0bf265e2ba

  return {
    isActive: phase !== "closed",
    isActiveRef,
    isVisible: phase === "visible",
    open,
    close,
    onDismissed,
    restoreFocusAfterSave,
  } as const;
}
