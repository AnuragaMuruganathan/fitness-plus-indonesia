"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { branches } from "@/lib/branches";
import { coast } from "@/lib/coast";
import { locationsCopy, regionNames, ui } from "@/lib/content";
import { useSite } from "./lang";
import { Jump, Out, Screen } from "./parts";

type Box = { x: number; y: number; w: number; h: number };

const VIEWS: Record<string, Box> = {
  all: { x: 120, y: 38, w: 1060, h: 290 },
  Bali: { x: 940, y: 226, w: 136, h: 92 },
  "Jawa Timur": { x: 630, y: 140, w: 262, h: 130 },
  Yogyakarta: { x: 470, y: 150, w: 150, h: 96 },
  "Jawa Barat & Banten": { x: 140, y: 35, w: 250, h: 110 },
  Lombok: { x: 1070, y: 236, w: 90, h: 80 },
};
const regions = Object.keys(VIEWS).slice(1);
const count = (region: string) => (region === "all" ? branches.length : branches.filter((b) => b.region === region).length);

export default function Locations() {
  const { t, setClub } = useSite();
  const [region, setRegion] = useState("all");
  const [name, setName] = useState("Marlboro");
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<Box>({ ...VIEWS.all });

  // On a narrow screen all of Java is a thin strip, so open on Bali, where the clubs are densest.
  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) setRegion("Bali");
  }, []);

  const selected = branches.find((b) => b.name === name)!;

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const draw = () => {
      const { x, y, w, h } = box.current;
      node.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
      // Map units per screen pixel: keeps pins and labels one size at any zoom.
      node.style.setProperty("--u", String(Math.max(w / node.clientWidth, h / node.clientHeight)));
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.to(box.current, { ...VIEWS[region], duration: reduced ? 0 : 1.1, ease: "power3.inOut", onUpdate: draw, onComplete: draw });
    const resize = new ResizeObserver(draw);
    resize.observe(node);
    return () => {
      tween.kill();
      resize.disconnect();
    };
  }, [region]);

  const pickRegion = (next: string) => {
    setRegion(next);
    if (next !== "all" && selected.region !== next) setName(branches.find((b) => b.region === next)!.name);
  };

  const pickClub = (next: string) => {
    setName(next);
    const home = branches.find((b) => b.name === next)!.region;
    if (region !== "all" && region !== home) setRegion(home);
  };

  return (
    <Screen id="lokasi" className="locations" labelledBy="locations-title">
      <div className="screen-head">
        <h2 id="locations-title" data-wipe>
          {t(locationsCopy.title)}
        </h2>
        <div className="regions" role="group" aria-label={t(locationsCopy.region)} data-rise>
          {["all", ...regions].map((key) => (
            <button key={key} type="button" aria-pressed={region === key} onClick={() => pickRegion(key)}>
              {key === "all" ? t(locationsCopy.all) : t(regionNames[key])} <span>{count(key)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="map" data-rise>
        <svg ref={svg} viewBox="120 38 1060 290" role="img" aria-label={t(locationsCopy.map)} preserveAspectRatio="xMidYMid meet">
          <path className="land-edge" d={coast} />
          <path className="land" d={coast} />
          {[...branches]
            .sort((a, b) => Number(a.name === name) - Number(b.name === name))
            .map((b) => (
              <g key={b.name} transform={`translate(${b.x} ${b.y})`} data-on={b.name === name} data-dim={region !== "all" && b.region !== region} onClick={() => pickClub(b.name)}>
                <g className="pin">
                  <circle className="pin-hit" r={14} />
                  <circle className="pin-ring" r={13} />
                  <circle className="pin-dot" r={6} />
                  <text y={-21} textAnchor="middle">
                    {b.name}
                  </text>
                </g>
              </g>
            ))}
        </svg>
      </div>
      <div className="club" aria-live="polite" data-rise>
        <div>
          <div className="club-pick">
            <select aria-label={t(locationsCopy.club)} value={name} onChange={(event) => pickClub(event.target.value)}>
              {(region === "all" ? regions : [region]).map((key) => (
                <optgroup key={key} label={t(regionNames[key])}>
                  {branches
                    .filter((b) => b.region === key)
                    .map((b) => (
                      <option key={b.name}>{b.name}</option>
                    ))}
                </optgroup>
              ))}
            </select>
            {selected.presale && <span className="tag">{t(locationsCopy.presale)}</span>}
          </div>
          <p>{selected.address}</p>
        </div>
        <div className="actions">
          {!selected.presale && (
            <Jump href="#coba-gratis" className="btn btn-gold" after={() => setClub(selected.name)}>
              {t(ui.tryFree)}
            </Jump>
          )}
          <Out className="btn btn-steel" href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`}>
            {t(locationsCopy.directions)}
          </Out>
        </div>
      </div>
    </Screen>
  );
}
