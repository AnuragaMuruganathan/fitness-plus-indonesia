"use client";

import { useState } from "react";
import { classes, classesCopy, wa } from "@/lib/content";
import { useSite } from "./lang";
import { Out, Screen } from "./parts";

export default function Classes() {
  const { t, lang } = useSite();
  const [active, setActive] = useState(0);
  const { name } = classes[active];
  const message = lang === "id" ? `Halo Fitness Plus, saya ingin tahu jadwal kelas ${name}.` : `Hi Fitness Plus, I'd like the ${name} class schedule.`;

  return (
    <Screen id="kelas" className="classes" labelledBy="classes-title">
      <div className="classes-media">
        <figure data-wipe>
          <img src="/img/class-cardio.webp" alt="" width={720} height={1275} loading="lazy" />
        </figure>
      </div>
      <div className="classes-copy">
        <div className="screen-head">
          <h2 id="classes-title" data-wipe>
            {t(classesCopy.title)}
          </h2>
          <Out className="btn btn-ink" href={wa(message)} data-rise>
            {t(classesCopy.cta)}
          </Out>
        </div>
        <ul data-rise>
          {classes.map((item, i) => (
            <li key={item.name}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(i)}
              >
                <b>{item.name}</b>
                <span>{t(item.line)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  );
}
