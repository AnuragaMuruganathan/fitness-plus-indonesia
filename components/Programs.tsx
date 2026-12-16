"use client";

import { useState, type CSSProperties } from "react";
import { programs, programsCopy, wa } from "@/lib/content";
import { useSite } from "./lang";
import { Out, Screen } from "./parts";

export default function Programs() {
  const { t, lang } = useSite();
  const [active, setActive] = useState(1);
  const title = t(programs[active].title);
  const message = lang === "id" ? `Halo Fitness Plus, saya ingin konsultasi program ${title}.` : `Hi Fitness Plus, I'd like to ask about the ${title} program.`;

  return (
    <Screen id="program" className="programs" labelledBy="programs-title">
      <div className="screen-head">
        <h2 id="programs-title" data-wipe>
          {t(programsCopy.title)}
        </h2>
        <Out className="btn btn-gold" href={wa(message)} data-rise>
          {t(programsCopy.cta)}
        </Out>
      </div>

      {/* Plates on a rack: one opens, the rest slide along. Cards to swipe on phones. */}
      <div className="rack" data-wipe style={{ "--n": programs.length } as CSSProperties}>
        {programs.map((item, i) => (
          <button
            key={item.img}
            type="button"
            className="slice"
            aria-pressed={i === active}
            style={{ "--i": i, "--past": i > active ? 1 : 0 } as CSSProperties}
            onClick={() => setActive(i)}
            onFocus={() => setActive(i)}
          >
            <img src={`/img/program-${item.img}.webp`} alt="" width={item.size[0]} height={item.size[1]} loading="lazy" />
            <span className="slice-side" aria-hidden>
              {t(item.title)}
            </span>
            <span className="slice-front">{t(item.title)}</span>
          </button>
        ))}
      </div>
    </Screen>
  );
}
