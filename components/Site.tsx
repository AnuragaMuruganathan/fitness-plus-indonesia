"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ui, type Lang } from "@/lib/content";
import About from "./About";
import Classes from "./Classes";
import Facilities from "./Facilities";
import Grow from "./Grow";
import Header from "./Header";
import { SiteContext, type SiteState } from "./lang";
import Locations from "./Locations";
import Programs from "./Programs";
import Stage from "./Stage";
import Trial from "./Trial";

gsap.registerPlugin(ScrollTrigger);

export default function Site() {
  const [lang, setLangState] = useState<Lang>("id");
  const [club, setClub] = useState("");
  const lenisRef = useRef<Lenis | null>(null);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
  }, []);

  const goTo = useCallback((hash: string) => {
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
    const focus = () => target.focus({ preventScroll: true });
    if (lenisRef.current) lenisRef.current.scrollTo(target, { duration: 1.3, lock: true, force: true, onComplete: focus });
    else {
      target.scrollIntoView();
      focus();
    }
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // On desktop every section is exactly one screen, so settle on the nearest one.
    const media = gsap.matchMedia();
    media.add("(min-width: 1024px) and (min-height: 640px) and (pointer: fine)", () => {
      let timer = 0;
      const settle = () => {
        const tops = [...document.querySelectorAll<HTMLElement>("[data-snap]")].map((el) => el.getBoundingClientRect().top);
        const nearest = tops.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
        const distance = Math.abs(nearest);
        if (distance > 1 && distance < window.innerHeight * 0.32) lenis.scrollTo(lenis.scroll + nearest, { duration: 0.75 });
      };
      const onScroll = () => {
        clearTimeout(timer);
        timer = window.setTimeout(settle, 160);
      };
      lenis.on("scroll", onScroll);
      return () => {
        clearTimeout(timer);
        lenis.off("scroll", onScroll);
      };
    });

    if (location.hash) requestAnimationFrame(() => lenis.scrollTo(location.hash, { immediate: true }));
    return () => {
      media.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Copy length changes with language, so trigger positions must follow.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [lang]);

  const value = useMemo<SiteState>(() => ({ lang, setLang, club, setClub, goTo }), [lang, setLang, club, goTo]);

  return (
    <SiteContext.Provider value={value}>
      <a className="skip" href="#tentang">
        {ui.skip[lang]}
      </a>
      <Header />
      <main>
        <Stage />
        <About />
        <Programs />
        <Classes />
        <Facilities />
        <Locations />
        <Grow />
        <Trial />
      </main>
    </SiteContext.Provider>
  );
}
