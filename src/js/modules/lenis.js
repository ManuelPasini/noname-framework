import Lenis from "lenis";

export function initLenis() {
  const lenis = new Lenis({
    autoRaf: true,
    duration: 1.8,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    anchors: true,
  });

  const root = document.documentElement;
  let previousDirection = null;

  root.classList.remove("scroll-up", "scroll-down");

  lenis.on("scroll", ({ direction }) => {
    // Lenis: -1 = verso l'alto, 1 = verso il basso, 0 = fermo.
    if (direction !== -1 && direction !== 1) return;

    const currentDirection = direction === -1 ? "up" : "down";
    if (currentDirection === previousDirection) return;

    root.classList.toggle("scroll-up", currentDirection === "up");
    root.classList.toggle("scroll-down", currentDirection === "down");

    const detail = { direction: currentDirection, previousDirection };
    previousDirection = currentDirection;

    root.dispatchEvent(new CustomEvent("scroll-direction-change", {
      bubbles: true,
      detail,
    }));
  });

  return lenis;
}
