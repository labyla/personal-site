import type { CSSProperties, ReactNode } from "react";
import { about, contact, experience, experienceIntro, projectIntro, projects, skills } from "./portfolio-content";
import { SITE_SECTIONS } from "./site-sections";

function Chapter({ index, heading, lead, children }: { index: number; heading: string; lead: string; children: ReactNode }) {
  const section = SITE_SECTIONS[index];
  return <section className={`chapter chapter--${section.slug}`} id={section.slug} aria-labelledby={`${section.slug}-title`}
    style={{ "--chapter-color": section.color } as CSSProperties}>
    <header className="chapter-banner" data-wave-banner>
      <h2 tabIndex={-1} id={`${section.slug}-title`}>{section.title}</h2>
    </header>
    <div className="chapter-content">
      <div className="chapter-heading">
        <div className="chapter-index"><span>0{index + 1}</span></div>
        <h3 data-reveal>{heading}</h3>
        <p className="chapter-lead" data-reveal>{lead}</p>
      </div>
      {children}
    </div>
  </section>;
}

export function Portfolio() {
  return <main className="portfolio-main" id="portfolio-main" lang="en" aria-label="labyla portfolio">
    <h1 className="portfolio-name">labyla</h1>
    <Chapter index={0} heading={about.heading} lead={about.lead}>
      <div className="about-editorial">
        <div className="editorial-copy" data-reveal>
          <p className="demo-label">Sample profile</p>
          {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <aside className="interest-list" data-reveal aria-labelledby="interests-title">
          <h3 id="interests-title" className="overline">Engineering interests</h3>
          <ul>{about.interests.map(interest => <li key={interest}>{interest}</li>)}</ul>
        </aside>
      </div>
      <div className="principles" data-reveal>
        <h3 className="overline">Working principles</h3>
        <ol>{about.principles.map(principle => <li key={principle}>{principle}</li>)}</ol>
      </div>
    </Chapter>

    <Chapter index={1} {...projectIntro}>
      <div className="project-index">
        <p className="demo-label">Concept projects · sample content</p>
        {projects.map((project, index) => <details className={`project-entry${index === 0 ? " project-featured" : ""}`} key={project.title}>
          <summary>
            <span className="project-number">0{index + 1}</span>
            <span className="project-name">{project.title}</span>
            <span className="project-category">{project.category}</span>
            <span className="project-toggle" aria-hidden="true" />
          </summary>
          <p className="project-description">{project.description}</p>
          <div className="project-detail">
            <dl>
              <dt>Overview</dt><dd>{project.details.overview}</dd>
              <dt>Problem</dt><dd>{project.details.problem}</dd>
              <dt>Architecture</dt><dd>{project.details.architecture}</dd>
              <dt>Technical Challenges</dt><dd>{project.details.challenges}</dd>
              <dt>Technologies</dt><dd>{project.stack.join(" / ")}</dd>
              <dt>Results</dt><dd>{project.details.results}</dd>
            </dl>
            <ul className="project-highlights">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
            {project.media && <figure className="project-media">
              {/* Project media is optional while the portfolio uses sample data. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.media.src} alt={project.media.alt} loading="lazy" />
              <figcaption>{project.media.caption}</figcaption>
            </figure>}
            {project.repository && <a className="text-link" href={project.repository}>GitHub repository ↗</a>}
          </div>
        </details>)}
      </div>
    </Chapter>

    <Chapter index={2} {...experienceIntro}>
      <div className="experience-editorial">
        <div>
          <p className="demo-label">Illustrative timeline · dates are examples</p>
          <ol className="journey" data-timeline>
            {experience.map(item => <li key={item.dates}>
              <div data-reveal><p className="overline">{item.dates}</p>
              <h3>{item.title}</h3><p>{item.description}</p></div>
            </li>)}
          </ol>
        </div>
        <aside className="skills" data-reveal aria-labelledby="skills-title">
          <h3 id="skills-title" className="overline">Technical layers · sample</h3>
          <dl>{skills.map(skill => <div key={skill.label}><dt>{skill.label}</dt><dd>{skill.values.join(" / ")}</dd></div>)}</dl>
        </aside>
      </div>
    </Chapter>

    <Chapter index={3} heading={contact.heading} lead={contact.lead}>
      <div className="contact-editorial">
        <p data-reveal>{contact.description}</p>
        <ul className="contact-channels" aria-label="Contact channels">
          {contact.channels.map(channel => <li key={channel.label}>{channel.href
            ? <a href={channel.href}>{channel.label}<span aria-hidden="true">↗</span></a>
            : <span>{channel.label}<small>Not configured</small></span>}</li>)}
        </ul>
      </div>
      <div className="contact-wave" aria-hidden="true" />
    </Chapter>
    <footer className="portfolio-footer">
      <span>labyla</span>
      <nav aria-label="Footer sections">{SITE_SECTIONS.map(section => <a key={section.slug} href={`#${section.slug}`}>{section.title}</a>)}</nav>
    </footer>
  </main>;
}
