"use client";

import { footer } from "@/lib/content";
import { useSite } from "./lang";
import { Out } from "./parts";

/** Type only: the header logo is always on screen, so the page signs off with the tagline instead. */
export default function Footer() {
  const { t } = useSite();
  return (
    <footer className="footer">
      <p className="signoff" translate="no">
        Always <span>Positive</span>
      </p>
      <nav className="footer-links" aria-label="Footer">
        {footer.groups.map((group) => (
          <div key={group.title.en}>
            <h3>{t(group.title)}</h3>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Out href={link.href}>{t(link.label)}</Out>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="footer-fine">
        <p>{footer.legal}</p>
        <p>
          {t(footer.complaint)} <a href="tel:+6285311151010">+62 853-1115-1010</a>
        </p>
      </div>
    </footer>
  );
}
