/**
 * Executes a DOM/theme update inside the browser's View Transitions API when
 * available and permitted by `prefers-reduced-motion`. Falls back cleanly from
 * `{ update, types }` to callback-only `startViewTransition(update)` or direct
 * invocation so older browsers and test environments never throw.
 */
export function runWithViewTransition(
  update: () => void,
  types: string[] = [],
): void {
  if (typeof document === "undefined") {
    update();
    return;
  }

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion) {
    update();
    return;
  }

  const startViewTransition =
    typeof document.startViewTransition === "function"
      ? document.startViewTransition.bind(document)
      : null;

  if (!startViewTransition) {
    update();
    return;
  }

  let didRun = false;
  const guardedUpdate = () => {
    didRun = true;
    update();
  };

  try {
    const transition =
      types.length > 0
        ? startViewTransition({ update: guardedUpdate, types })
        : startViewTransition(guardedUpdate);

    if (transition && typeof transition.finished?.catch === "function") {
      transition.finished.catch(() => {});
    }
  } catch {
    if (didRun) return;

    if (types.length > 0) {
      try {
        const fallbackTransition = startViewTransition(guardedUpdate);
        if (
          fallbackTransition &&
          typeof fallbackTransition.finished?.catch === "function"
        ) {
          fallbackTransition.finished.catch(() => {});
        }
        return;
      } catch {
        if (didRun) return;
      }
    }

    guardedUpdate();
  }
}
