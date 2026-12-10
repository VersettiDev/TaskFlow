"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Foco contido e retorno ao disparador, inclusive ao abrir formulários pelo menu. */
export function useDialogFocus(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
) {
  const focusBeforeMount = useRef(
    typeof document === "undefined" ? null : document.activeElement,
  );
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root) return;
    const current = document.activeElement;
    const previous =
      current && current !== document.body && !root.contains(current)
        ? current
        : focusBeforeMount.current;
    const focusable = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          "button, input, select, textarea, a[href], [tabindex]",
        ),
      ).filter(
        (node) =>
          node.tabIndex >= 0 &&
          !node.hasAttribute("disabled") &&
          node.getClientRects().length > 0,
      );
    if (!root.contains(document.activeElement)) {
      const nodes = focusable();
      (
        nodes.find((node) => node.matches("input, select, textarea")) ??
        nodes[0]
      )?.focus();
    }
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const nodes = focusable(),
        first = nodes[0],
        last = nodes[nodes.length - 1];
      if (!first) return;
      if (
        !root.contains(document.activeElement) ||
        (!event.shiftKey && document.activeElement === last)
      ) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    };
    document.addEventListener("keydown", trap, true);
    return () => {
      document.removeEventListener("keydown", trap, true);
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
    };
  }, [ref, enabled]);
}
