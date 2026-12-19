"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    const check = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) setSeen(true);
    };
    check();
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), {
      rootMargin: "0px 0px -8% 0px",
    });
    observer.observe(node);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", check);
    };
  }, [seen]);

  return { ref, seen };
}

// eager: for content already on screen when the page opens. It rises with plain CSS from the first paint instead of
// waiting, invisible, for JavaScript, so the page's main content shows at once.
export function Reveal({ children, className, delay = 0, eager = false }: { children: React.ReactNode; className?: string; delay?: number; eager?: boolean }) {
  if (eager) {
    return (
      <div className={`animate-rise ${className ?? ""}`} style={delay ? { animationDelay: `${delay}s` } : undefined}>
        {children}
      </div>
    );
  }
  return <ScrollReveal className={className} delay={delay}>{children}</ScrollReveal>;
}

function ScrollReveal({ children, className, delay }: { children: React.ReactNode; className?: string; delay: number }) {
  const reduce = useReducedMotion();
  const { ref, seen } = useSeen<HTMLDivElement>();
  return (
    // starts hidden on the server and the client alike; with reduced motion it shows at once after hydration
    <motion.div ref={ref} className={className} initial="hidden" animate={seen || reduce ? "show" : "hidden"} variants={item} transition={{ delay }}>
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { ref, seen } = useSeen<HTMLDivElement>();
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={seen || reduce ? "show" : "hidden"}
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}
