"use client";

import { about } from "@/lib/content";
import { useSite } from "./lang";
import { Screen } from "./parts";

export default function About() {
  const { t } = useSite();
  return (
    <Screen id="tentang" className="about" labelledBy="about-title">
      <div className="about-copy">
        <h2 id="about-title" data-wipe>
          {t(about.title)}
        </h2>
        <p className="lead" data-rise>
          {t(about.body)}
        </p>
      </div>
      <div className="about-media">
        <div className="slab slab-founder">
          <figure data-wipe>
            <img src="/img/founder.webp" alt={`Dith Satyawan, ${t(about.role)} Fitness Plus Indonesia`} width={720} height={820} loading="lazy" />
          </figure>
        </div>
      </div>
    </Screen>
  );
}
