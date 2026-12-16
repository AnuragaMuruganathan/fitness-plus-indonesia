"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { useSite } from "./lang";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Full-screen section. [data-wipe] opens with the brand slant, [data-rise] follows. */
export function Screen({ id, className = "", labelledBy, children }: { id: string; className?: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 62%", once: true } });
        const wipes = gsap.utils.toArray<HTMLElement>("[data-wipe]", ref.current);
        const rises = gsap.utils.toArray<HTMLElement>("[data-rise]", ref.current);
        if (wipes.length)
          timeline.fromTo(
            wipes,
            { clipPath: "polygon(0% 0%, 0% 0%, -25% 100%, -25% 100%)" },
            { clipPath: "polygon(0% 0%, 125% 0%, 100% 100%, -25% 100%)", duration: 0.95, ease: "power3.inOut", stagger: 0.07, clearProps: "clipPath" },
          );
        if (rises.length) timeline.from(rises, { y: 26, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.05, clearProps: "transform,opacity" }, wipes.length ? 0.3 : 0);
      });
      return () => media.revert();
    },
    { scope: ref },
  );
  return (
    <section ref={ref} id={id} tabIndex={-1} data-snap className={`screen ${className}`} aria-labelledby={labelledBy}>
      {children}
    </section>
  );
}

type JumpProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; after?: () => void };

/** In-page link routed through the smooth scroller. */
export function Jump({ href, after, children, ...rest }: JumpProps) {
  const { goTo } = useSite();
  return (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        after?.();
        goTo(href);
      }}
    >
      {children}
    </a>
  );
}

export function Out({ children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}
