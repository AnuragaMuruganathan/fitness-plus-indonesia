"use client";

import { useEffect, useRef, useState } from "react";
import { nav, ui, type Lang } from "@/lib/content";
import { useSite } from "./lang";
import { Jump } from "./parts";

export default function Header() {
  const { t, lang, setLang } = useSite();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [current, setCurrent] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(`#${entry.target.id}`)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const top = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    document.querySelectorAll("#top, [data-snap]").forEach((el) => spy.observe(el));
    const stage = document.querySelector("#top");
    if (stage) top.observe(stage);
    return () => {
      spy.disconnect();
      top.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1180px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="header" data-solid={solid || open}>
      <Jump href="#top" className="brand" translate="no" aria-label="Fitness Plus Indonesia" after={() => setOpen(false)}>
        <img src="/img/logo.webp" alt="Fitness Plus Indonesia" width={396} height={78} fetchPriority="high" />
      </Jump>
      <nav className="nav" aria-label={t(ui.menu)}>
        {nav.map((item) => (
          <Jump key={item.href} href={item.href} aria-current={current === item.href ? "location" : undefined}>
            {t(item.label)}
          </Jump>
        ))}
      </nav>
      <div className="header-end">
        <div className="lang" role="group" aria-label="Bahasa / Language">
          {(["id", "en"] as Lang[]).map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} aria-label={code === "id" ? "ID, Bahasa Indonesia" : "EN, English"} onClick={() => setLang(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <Jump href="#coba-gratis" className="btn btn-gold header-cta">
          {t(ui.tryFree)}
        </Jump>
        <button ref={toggle} type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={t(open ? ui.close : ui.menu)} onClick={() => setOpen(!open)}>
          <span />
          <span />
        </button>
      </div>
      <nav id="menu" className="sheet" data-lenis-prevent data-open={open} inert={!open} aria-label={t(ui.menu)}>
        {nav.map((item) => (
          <Jump key={item.href} href={item.href} after={() => setOpen(false)}>
            {t(item.label)}
          </Jump>
        ))}
        <Jump href="#coba-gratis" className="btn btn-gold" after={() => setOpen(false)}>
          {t(ui.tryFree)}
        </Jump>
      </nav>
    </header>
  );
}
