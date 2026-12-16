"use client";

import { grow, wa } from "@/lib/content";
import { useSite } from "./lang";
import { Out, Screen } from "./parts";

export default function Grow() {
  const { t, lang } = useSite();
  const { referral, partner } = grow;
  const id = lang === "id";
  return (
    <Screen id="kemitraan" className="fill" labelledBy="partner-title">
      <div className="grow">
        <div className="half half-referral">
          <figure data-wipe>
            <img src="/img/referral.webp" alt="" width={1400} height={734} loading="lazy" />
          </figure>
          <div className="half-copy">
            <h2 data-wipe>{t(referral.title)}</h2>
            <p data-rise>{t(referral.body)}</p>
            <ul className="voucher" data-rise>
              {referral.rewards.map((reward) => (
                <li key={reward.what.en}>
                  <b>{t(reward.what)}</b>
                  {t(reward.note)}
                </li>
              ))}
            </ul>
            <div className="actions" data-rise>
              <Out className="btn btn-ink" href={wa(id ? "Halo Fitness Plus, saya ingin tahu tentang program referral." : "Hi Fitness Plus, I'd like to know more about the referral program.")}>
                {t(referral.cta)}
              </Out>
            </div>
          </div>
        </div>
        <div className="half half-partner">
          <div className="half-copy">
            <h2 id="partner-title" data-wipe>
              {t(partner.title)}
            </h2>
            <p data-rise>{t(partner.body)}</p>
            <div className="actions" data-rise>
              <Out className="btn btn-gold" href={wa(id ? "Halo Fitness Plus, saya tertarik membuka gym baru lewat program kemitraan." : "Hi Fitness Plus, I'm interested in opening a new gym as a partner.")}>
                {t(partner.cta)}
              </Out>
            </div>
          </div>
          <figure data-wipe>
            <img src="/img/club-night.webp" alt="" width={720} height={1275} loading="lazy" />
          </figure>
        </div>
      </div>
    </Screen>
  );
}
