import { scrollSteps } from "./portfolio-navigation";
import type { CSSProperties, ReactNode } from "react";
import { SITE_SECTIONS } from "./site-sections";
import { aboutCopy } from "./about-copy";

export function Portfolio({ children }: { children: ReactNode }) {
  return <main className="portfolio-main" id="portfolio-main" lang="en" aria-label="labyla portfolio"
    style={{ "--chapter-steps": scrollSteps } as CSSProperties}>
    <h1 className="portfolio-name">labyla</h1>
    <div className="chapter-stage">
      {SITE_SECTIONS.map(({ slug, title }) => (
        <section className={`chapter chapter--${slug}`} id={slug} aria-labelledby={`${slug}-title`} key={slug}>
          <header className="chapter-banner">
            <h2 tabIndex={-1} id={`${slug}-title`}>{title}</h2>
          </header>
          {slug === "about" && aboutCopy.map(([heading, text]) => (
            <div className="about-copy" key={heading} aria-hidden="true">
              <h3>{heading.toUpperCase()}</h3>
              <p>{text.toUpperCase()}</p>
            </div>
          ))}
        </section>
      ))}
      {children}
    </div>
  </main>;
}
