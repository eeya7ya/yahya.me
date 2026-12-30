import { useEffect } from "react";
import { useReducedMotion, useSpring } from "framer-motion";

/** Where the mouse is, softly followed: x and y from -1 to 1 across the window. */
export function useMouseTilt() {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 120, damping: 18 });
  const y = useSpring(0, { stiffness: 120, damping: 18 });
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set((e.clientX / window.innerWidth) * 2 - 1);
      y.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, x, y]);
  return { x, y };
}
