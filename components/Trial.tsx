"use client";

import { useState, type FormEvent } from "react";
import { branches } from "@/lib/branches";
import { trial, wa } from "@/lib/content";
import Footer from "./Footer";
import { useSite } from "./lang";
import { Screen } from "./parts";

type Field = "name" | "club";

export default function Trial() {
  const { t, lang, club, setClub } = useSite();
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const f = trial.form;
  const messages = { name: f.errName, club: f.errClub };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const next = {
      name: data.name.trim().length < 2,
      club: !data.club,
    };
    setErrors(next);
    const first = (Object.keys(next) as Field[]).find((key) => next[key]);
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    const text =
      lang === "id"
        ? `Halo Fitness Plus, saya ingin klaim free trial 1 hari.\nNama: ${data.name}\nKlub: ${data.club}`
        : `Hi Fitness Plus, I'd like to claim the 1-day free trial.\nName: ${data.name}\nClub: ${data.club}`;
    window.open(wa(text), "_blank", "noopener");
  };

  const aria = (field: Field) => ({ "aria-invalid": errors[field] || undefined, "aria-describedby": errors[field] ? `err-${field}` : undefined });
  const error = (field: Field) =>
    errors[field] && (
      <span className="error" id={`err-${field}`}>
        {t(messages[field])}
      </span>
    );

  return (
    <Screen id="coba-gratis" className="fill with-footer" labelledBy="trial-title">
      <div className="trial">
      <div className="trial-copy">
        <h2 id="trial-title" data-wipe>
          {t(trial.title)}
        </h2>
        <ul className="triptych">
          {trial.perks.map((perk) => (
            <li key={perk.img}>
              <div className="pane">
                <figure data-wipe>
                  <img src={`/img/${perk.img}.webp`} alt="" width={600} height={900} loading="lazy" />
                </figure>
              </div>
              <span className="plate">{t(perk.title)}</span>
            </li>
          ))}
        </ul>
      </div>
      <form className="trial-form" onSubmit={submit} noValidate data-rise>
        <label>
          {t(f.name)}
          <input name="name" type="text" autoComplete="name" required {...aria("name")} />
          {error("name")}
        </label>
        <label>
          {t(f.club)}
          <select name="club" required value={club} onChange={(event) => setClub(event.target.value)} {...aria("club")}>
            <option value="">{t(f.clubEmpty)}</option>
            {branches
              .filter((b) => !b.presale)
              .map((b) => (
                <option key={b.name}>{b.name}</option>
              ))}
          </select>
          {error("club")}
        </label>
        <button type="submit" className="btn btn-gold">
          {t(f.submit)}
        </button>
      </form>
      </div>
      <Footer />
    </Screen>
  );
}
