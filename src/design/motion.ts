export const MOTION = {
  microMs: 150,
  uiMs: 250,
  ceremonyMs: 800,
  easing: "cubic-bezier(.2,.8,.2,1)",
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
