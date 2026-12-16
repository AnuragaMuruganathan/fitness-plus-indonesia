"use client";

import { createContext, useContext } from "react";
import type { Lang, Text } from "@/lib/content";

export type SiteState = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Club preselected in the free trial form. */
  club: string;
  setClub: (club: string) => void;
  goTo: (hash: string) => void;
};

export const SiteContext = createContext<SiteState | null>(null);

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite must be used inside <Site>");
  return { ...site, t: (text: Text) => text[site.lang] };
}
