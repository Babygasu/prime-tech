"use client";

/**
 * Applify EMR demonstration state.
 *
 * Holds the active module, sample-patient selection, tab choices and the
 * demonstration-only status changes (e.g. "Complete triage" → sent to the
 * doctor). Everything lives in memory for the current page view: nothing is
 * stored, submitted or sent to any system.
 */

import { useCallback, useEffect, useReducer, useRef, useState, type FocusEvent } from "react";
import { useReducedMotion } from "motion/react";
import {
  claimsBatch,
  consultationTabs,
  labRequest,
  modules,
  paymentMethods,
  triageRecord,
  type ModuleId,
  type PaymentMethod,
  type TriageCategory,
} from "./data";

export type DemoState = {
  module: ModuleId;
  /** Queue/worklist row selected in each module (index into that module's list). */
  selected: Record<ModuleId, number>;
  triageCategory: TriageCategory;
  consultTab: (typeof consultationTabs)[number];
  labTab: (typeof labRequest.tabs)[number];
  paymentMethod: PaymentMethod;
  claimSelection: string[];
  /** Demonstration-only completed actions, keyed by action id. */
  done: Record<string, boolean>;
};

export const initialDemoState: DemoState = {
  module: "triage",
  selected: { triage: 0, consultation: 0, laboratory: 0, pharmacy: 0, accounts: 0, claims: 0 },
  triageCategory: triageRecord.category,
  consultTab: "Clinical notes",
  labTab: "Full blood count",
  paymentMethod: paymentMethods[0],
  claimSelection: claimsBatch.claims.filter((c) => c.selected).map((c) => c.id),
  done: {},
};

/**
 * What a module view needs to be interactive. Module views also render
 * without it (static previews, photo screens), showing the initial state.
 */
export type DemoControls = { state: DemoState; dispatch: (a: DemoAction) => void };

export type DemoAction = Action;

type Action =
  | { type: "module"; module: ModuleId }
  | { type: "select"; module: ModuleId; index: number }
  | { type: "triageCategory"; value: TriageCategory }
  | { type: "consultTab"; value: DemoState["consultTab"] }
  | { type: "labTab"; value: DemoState["labTab"] }
  | { type: "paymentMethod"; value: PaymentMethod }
  | { type: "toggleClaim"; id: string }
  | { type: "complete"; action: string }
  | { type: "reset" };

function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case "module":
      return { ...state, module: a.module };
    case "select":
      return { ...state, selected: { ...state.selected, [a.module]: a.index } };
    case "triageCategory":
      return { ...state, triageCategory: a.value };
    case "consultTab":
      return { ...state, consultTab: a.value };
    case "labTab":
      return { ...state, labTab: a.value };
    case "paymentMethod":
      return { ...state, paymentMethod: a.value };
    case "toggleClaim":
      return {
        ...state,
        claimSelection: state.claimSelection.includes(a.id)
          ? state.claimSelection.filter((id) => id !== a.id)
          : [...state.claimSelection, a.id],
      };
    case "complete":
      return { ...state, done: { ...state.done, [a.action]: true } };
    case "reset":
      return { ...initialDemoState, module: state.module };
  }
}

export type DemoApi = ReturnType<typeof useApplifyDemo>;

/**
 * @param autoplayMs rotate modules every N ms (0 = off). Rotation never runs
 *   for visitors who prefer reduced motion, and stops for good once the
 *   visitor picks a module themselves.
 */
export function useApplifyDemo({ initialModule = "triage", autoplayMs = 0 }: { initialModule?: ModuleId; autoplayMs?: number } = {}) {
  const [state, dispatch] = useReducer(reducer, { ...initialDemoState, module: initialModule });
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  /** Temporary pause while the pointer or keyboard focus is inside the demo. */
  const [held, setHeld] = useState(false);
  const userChose = useRef(false);

  const autoplay = autoplayMs > 0 && !reduceMotion && !userChose.current;
  const playing = autoplay && !paused && !held;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      const i = modules.findIndex((m) => m.id === state.module);
      dispatch({ type: "module", module: modules[(i + 1) % modules.length].id });
    }, autoplayMs);
    return () => window.clearTimeout(t);
  }, [playing, autoplayMs, state.module]);

  const goTo = useCallback((module: ModuleId) => {
    userChose.current = true;
    dispatch({ type: "module", module });
  }, []);

  return {
    state,
    dispatch,
    goTo,
    /** True while modules rotate automatically. */
    playing,
    /** Whether rotation is available at all (offer a pause control only then). */
    canAutoplay: autoplay,
    paused,
    togglePause: () => setPaused((p) => !p),
    /** Spread onto the demo container to pause rotation on hover and focus. */
    holdHandlers: {
      onPointerEnter: () => setHeld(true),
      onPointerLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: (e: FocusEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      },
    },
  };
}
