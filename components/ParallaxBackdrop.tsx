"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect } from "react";

interface Props {
  src: string;
  /** Max shift in px at the edge of the pointer / tilt range. */
  strength?: number;
}

/** Full-bleed photo that drifts against pointer movement or device tilt. */
export default function ParallaxBackdrop({ src, strength = 18 }: Props) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 40, damping: 16 });
  const y = useSpring(my, { stiffness: 40, damping: 16 });

  useEffect(() => {
    if (reduce) return;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mx.set((e.clientX / window.innerWidth - 0.5) * -2 * strength);
      my.set((e.clientY / window.innerHeight - 0.5) * -2 * strength);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(clamp(e.gamma / 30) * -strength);
      my.set(clamp((e.beta - 45) / 30) * -strength);
    };

    window.addEventListener("pointermove", onPointer);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [reduce, strength, mx, my]);

  return (
    <motion.div
      className="absolute -inset-[4%] bg-cover bg-center will-change-transform"
      style={{ backgroundImage: `url('${src}')`, x, y }}
    />
  );
}
