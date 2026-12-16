"use client";

import { facilities, facilitiesCopy } from "@/lib/content";
import { useSite } from "./lang";
import { Screen } from "./parts";

export default function Facilities() {
  const { t } = useSite();
  return (
    <Screen id="fasilitas" className="facilities" labelledBy="facilities-title">
      <div className="screen-head">
        <h2 id="facilities-title" data-wipe>
          {t(facilitiesCopy.title)}
        </h2>
        <p data-rise>{t(facilitiesCopy.note)}</p>
      </div>
      <ul className="lockers">
        {facilities.map((item) => (
          <li key={item.img}>
            <div data-wipe>
              <img src={`/img/f-${item.img}.webp`} alt="" width={827} height={689} loading="lazy" />
            </div>
            <span className="plate">{t(item.label)}</span>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
