"use client";

/**
 * Lazy entry points for the Applify EMR demonstration. The module views are
 * loaded in their own chunk, only on the client, and (with WhenVisible) only
 * once the visitor scrolls near them.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Reserves the demo's space while its code loads. */
export function DemoSkeleton({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <div
      aria-hidden
      className={cn(
        "aspect-[16/9] w-full animate-pulse rounded-xl max-[879px]:aspect-auto max-[879px]:h-[440px]",
        tone === "light" ? "bg-mist" : "bg-white/[0.04]",
        className,
      )}
    />
  );
}

export const ApplifyDemo = dynamic(() => import("./presentation").then((m) => m.ApplifyDemo), {
  ssr: false,
  loading: () => <DemoSkeleton />,
});

export const StaticScreen = dynamic(() => import("./presentation").then((m) => m.StaticScreen), {
  ssr: false,
  loading: () => <div aria-hidden className="aspect-[16/9] w-full bg-white" />,
});

/** Renders children only once the element is near the viewport. */
export function WhenVisible({ children, fallback, margin = "600px" }: { children: ReactNode; fallback: ReactNode; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, margin]);
  return <div ref={ref}>{visible ? children : fallback}</div>;
}
