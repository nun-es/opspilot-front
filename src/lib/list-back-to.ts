/**
 * Where a detail page's "back" link should go: the list URL (with its filters) passed as navigation
 * state by the list, accepted only when it is that list's own path, otherwise the plain list.
 */
export function listBackTo(state: unknown, listPath: "/tickets" | "/incidents") {
  const backTo = (state as { backTo?: unknown } | null)?.backTo;
  return typeof backTo === "string" && (backTo === listPath || backTo.startsWith(`${listPath}?`)) ? backTo : listPath;
}
