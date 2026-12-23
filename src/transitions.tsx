import { createContext, useContext, useSyncExternalStore } from "react";
import { motion } from "motion/react";

const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribe = (notify: () => void) => {
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
};
export const useMotionPreference = () =>
  useSyncExternalStore(subscribe, () => preference.matches);
export const Reduced = createContext(false);

// Keep controls interactive throughout entry. Never stagger the full list.
export function useTransitions() {
  const reduced = useContext(Reduced);
  function enter(duration = 0.18, y = 5, delay = 0) {
    return {
      initial: reduced ? (false as const) : { opacity: 0.65, y },
      animate: { opacity: 1, y: 0 },
      transition: {
        duration: reduced ? 0 : duration,
        delay: reduced ? 0 : delay,
        ease: "easeOut" as const,
      },
    };
  }
  return {
    enter,
    row: (index: number) => (index < 5 ? enter(0.15, 4, index * 0.022) : {}),
    exit: {
      opacity: 0,
      y: 6,
      transition: { duration: reduced ? 0 : 0.14, ease: "easeIn" as const },
    },
    reduced,
  };
}

export function Amount({ value }: { value: string | number }) {
  const { enter } = useTransitions();
  return (
    <motion.span className="amount" key={value} {...enter(0.16, 3)}>
      {value}
    </motion.span>
  );
}
