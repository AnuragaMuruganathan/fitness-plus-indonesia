"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { hero, stats, ui } from "@/lib/content";
import { PLATE_LOCK } from "@/lib/stage";
import { useSite } from "./lang";
import { Jump } from "./parts";
import type { Wake } from "./Barbell";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Barbell = dynamic(() => import("./Barbell"), { ssr: false });

function Count({ to, on }: { to: number; on: boolean }) {
  const { lang } = useSite();
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => Math.round(n).toLocaleString(lang === "id" ? "id-ID" : "en-US");
  useEffect(() => {
    const node = ref.current;
    if (!on || !node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = { n: 0 };
    const tween = gsap.to(state, { n: to, duration: 0.9, ease: "power3.out", onUpdate: () => void (node.textContent = format(state.n)) });
    return () => {
      tween.kill();
      node.textContent = format(to);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, to, lang]);
  return <span ref={ref}>{format(to)}</span>;
}

export default function Stage() {
  const { t } = useSite();
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const wake: Wake = useRef(null);
  const [racked, setRacked] = useState(0);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  // Let the headline and photo paint before the 3D bundle is fetched.
  useEffect(() => {
    let idle = 0;
    const start = () => {
      if ("requestIdleCallback" in window) idle = requestIdleCallback(() => setLoad(true), { timeout: 800 });
      else setLoad(true);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle) cancelIdleCallback(idle);
    };
  }, []);

  useGSAP(
    () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              progress.current = self.progress;
              wake.current?.();
              setRacked(PLATE_LOCK.filter((lock) => self.progress >= lock - 0.03).length);
            },
          },
        })
        .fromTo(".hero-copy", { autoAlpha: 1, x: 0 }, { autoAlpha: 0, x: -70, duration: 0.11, ease: "power1.in" }, 0.02)
        .fromTo(".stage-photo", { scale: 1.02 }, { scale: 1.1, duration: 1, ease: "none" }, 0)
        .fromTo(".load-copy", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.12);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" tabIndex={-1} className="stage" aria-labelledby="hero-title">
      <div className="stage-frame">
        <img className="stage-photo" src="/img/gym-floor.webp" alt="" width={1920} height={1707} fetchPriority="high" />
        <div className="stage-canvas" data-ready={ready}>
          {load && <Barbell progress={progress} wake={wake} onReady={() => setReady(true)} />}
        </div>
        <div className="hero-copy">
          <h1 id="hero-title">
            <span>Always</span> <span>Positive</span>
          </h1>
          <p>{t(hero)}</p>
          <div className="actions">
            <Jump href="#coba-gratis" className="btn btn-gold">
              {t(ui.tryFree)}
            </Jump>
            <Jump href="#lokasi" className="btn btn-steel">
              {t(ui.findClub)}
            </Jump>
          </div>
        </div>
        <div className="load-copy">
          <dl>
            {stats.map((stat, i) => (
              <div key={stat.value} data-at={racked - 1 === i ? "now" : racked > i ? "past" : "next"}>
                <dt>{t(stat.label)}</dt>
                <dd>
                  <Count to={stat.value} on={racked - 1 === i} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
