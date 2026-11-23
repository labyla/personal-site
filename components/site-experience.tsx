"use client";

import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { GlassIntro, type ExperienceStage } from "./glass-intro";
import { PageTransition } from "./page-transition";
import type { NavigationPhase } from "./navigation-timeline";
import { portfolioFlow, portfolioVisibility, sectionFromHash, sectionScrollTarget } from "./portfolio-navigation";
import { SITE_SECTIONS } from "./site-sections";

type Transition = { index: number; phase: NavigationPhase };
type Location = { section: number; key: string };
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SiteExperience({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<ExperienceStage>("intro");
  const [location, setLocation] = useState<Location | null>(null);
  const [menuMounted, mountMenu] = useState(false);
  const [skipIntro, setSkipIntro] = useState(false);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const flow = useRef(portfolioFlow(0, 1, []));
  const entry = useRef<Location | null>(null);
  const positions = useRef(new Map<string, number>());
  const pendingScroll = useRef<{ index: number; top?: number; smooth?: boolean } | null>(null);
  const pendingFocus = useRef<number | "menu" | null>(null);
  const lastSection = useRef(0);
  const keyCounter = useRef(0);

  const getChapter = (index: number) => document.getElementById(SITE_SECTIONS[index].slug);
  const savePosition = () => {
    if (entry.current && entry.current.section >= 0 && scrollRef.current) {
      positions.current.set(entry.current.key, scrollRef.current.scrollTop);
    }
  };

  function updateLocation(section: number, key: string) {
    const next = { section, key };
    entry.current = next;
    setLocation(next);
  }
  function pushLocation(section: number) {
    savePosition();
    const key = `portfolio-${++keyCounter.current}`;
    const hash = section < 0 ? "" : `#${SITE_SECTIONS[section].slug}`;
    history.pushState({ portfolioKey: key }, "", `${window.location.pathname}${window.location.search}${hash}`);
    updateLocation(section, key);
  }

  useLayoutEffect(() => {
    const sync = () => {
      const section = sectionFromHash(window.location.hash);
      let key = history.state?.portfolioKey as string | undefined;
      // This page owns scroll positions. An entry loaded from a previous document
      // starts at its anchor, while traversal in this document restores its offset.
      if (!entry.current || !key) {
        key = `portfolio-${++keyCounter.current}`;
        history.replaceState({ ...history.state, portfolioKey: key }, "");
      }
      if (entry.current?.key === key && entry.current.section === section) return;
      const previous = entry.current;
      setTransition(null);
      if (section >= 0) {
        lastSection.current = section;
        pendingScroll.current = { index: section, top: positions.current.get(key) };
        if (previous) pendingFocus.current = section;
        if (!previous || previous.section < 0) setSkipIntro(true);
      } else {
        mountMenu(true);
        if (previous) {
          setSkipIntro(true);
          pendingFocus.current = "menu";
        }
      }
      updateLocation(section, key);
    };
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      history.scrollRestoration = restoration;
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useLayoutEffect(() => {
    const scroll = scrollRef.current!;
    const chapters = SITE_SECTIONS.map((_, i) => getChapter(i)!);
    const timeline = scroll.querySelector<HTMLElement>("[data-timeline]");
    const milestones = Array.from(timeline?.querySelectorAll("li") ?? []);
    let starts: number[] = [];
    let timelineTop = 0, timelineHeight = 1;
    let milestoneStarts: number[] = [];
    let height = 1;
    let frame = 0;
    let lastPaintedSection = -1;
    function paint() {
      frame = 0;
      const top = scroll.scrollTop;
      flow.current = portfolioFlow(top, height, starts);
      if (lastPaintedSection !== flow.current.section) {
        lastPaintedSection = flow.current.section;
        setActiveSection(lastPaintedSection);
      }
      if (timeline) {
        const lightHead = top + height * 0.70;
        const progress = Math.max(0, Math.min(1, (lightHead - timelineTop) / timelineHeight));
        timeline.style.setProperty("--timeline-progress", String(progress));
        milestones.forEach((item, index) => {
          item.toggleAttribute("data-lit", lightHead >= milestoneStarts[index]);
        });
      }
    }
    function measure() {
      const origin = scroll.getBoundingClientRect().top - scroll.scrollTop;
      height = scroll.clientHeight;
      starts = chapters.map(chapter => chapter.getBoundingClientRect().top - origin);
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        timelineTop = rect.top - origin;
        timelineHeight = Math.max(1, rect.height);
        milestoneStarts = milestones.map(item => item.getBoundingClientRect().top + 5 - origin);
      }
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const onScroll = () => {
      savePosition();
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scroll);
    chapters.forEach(chapter => observer.observe(chapter));
    measure();
    scroll.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      scroll.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const phase = transition?.phase ?? "background";
  const { contentVisible, menuVisible } = portfolioVisibility(location?.section ?? -1, phase, menuMounted);
  const menuInteractive = menuVisible && stage === "ready" && !transition;

  useLayoutEffect(() => {
    if (!contentVisible || phase === "fade-out") return;
    const scroll = scrollRef.current!;
    const reveal = new IntersectionObserver(records => {
      for (const record of records) if (record.isIntersecting) {
        record.target.setAttribute("data-seen", "");
        reveal.unobserve(record.target);
      }
    }, { root: scroll, threshold: 0.12 });
    scroll.dataset.motion = "";
    scroll.querySelectorAll("[data-reveal]").forEach(node => reveal.observe(node));

    return () => reveal.disconnect();
  }, [contentVisible, phase === "fade-out"]);

  useLayoutEffect(() => {
    const target = pendingScroll.current;
    const scroll = scrollRef.current;
    if (target && scroll) {
      pendingScroll.current = null;
      const anchor = getChapter(target.index)!;
      const top = anchor.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
      const max = scroll.scrollHeight - scroll.clientHeight;
      const to = target.top ?? sectionScrollTarget(top, navigationRef.current?.offsetHeight ?? 0, max);
      if (!target.smooth || reduceMotion()) scroll.scrollTo({ top: to, behavior: "instant" });
      else scroll.scrollTo({ top: to, behavior: "smooth" });
    }
    const focus = pendingFocus.current;
    if (focus === null || transition || (focus === "menu" && stage !== "ready")) return;
    pendingFocus.current = null;
    if (focus === "menu") {
      document.querySelectorAll<HTMLButtonElement>(".accordion-panel")[lastSection.current]?.focus({ preventScroll: true });
    } else {
      const heading = getChapter(focus)?.querySelector("h2");
      heading?.setAttribute("data-seen", "");
      heading?.focus({ preventScroll: true });
    }
  }, [location, transition, stage]);

  const openSection = useCallback((index: number) => {
    if (!menuInteractive) return;
    const smooth = positions.current.size > 0;
    lastSection.current = index;
    pendingScroll.current = { index, smooth };
    pendingFocus.current = index;
    pushLocation(index);
    setTransition({ index, phase: "cover" });
  }, [menuInteractive]);

  const returnToMenu = () => {
    if (!contentVisible || transition) return;
    lastSection.current = activeSection;
    setSkipIntro(true);
    mountMenu(true);
    pushLocation(-1);
    setTransition({ index: activeSection, phase: "fade-out" });
    pendingFocus.current = "menu";
  };

  const handleAnchor = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
    const index = link ? sectionFromHash(link.hash) : -1;
    if (index < 0) return;
    event.preventDefault();
    pendingScroll.current = { index, smooth: true };
    pendingFocus.current = index;
    if (entry.current?.section === index) setLocation({ ...entry.current });
    else pushLocation(index);
  };

  const completePhase = () => {
    if (!transition) return;
    if (phase === "cover") setTransition({ ...transition, phase: "dim" });
    else if (phase === "fade-out") setTransition({ ...transition, phase: "uncover" });
    else setTransition(null);
  };

  return <div className="site-experience" data-view={menuVisible ? "menu" : "section"} data-transition={phase}
    aria-busy={!!transition || (menuVisible && stage !== "ready" && stage !== "waiting")}>
    {menuMounted && <div inert={(!!transition && !menuInteractive) || !menuVisible}>
      <GlassIntro active={menuVisible} skipIntro={skipIntro} onStageChange={setStage} onNavigate={openSection} />
    </div>}
    <div ref={scrollRef} className="portfolio-scroll" data-visible={contentVisible} inert={!contentVisible || !!transition}
      onClick={handleAnchor}>
      <header ref={navigationRef} className="portfolio-bar">
        <button className="menu-return" onClick={returnToMenu}>← К меню</button>
        <nav aria-label="Разделы портфолио">
          {SITE_SECTIONS.map((section, index) => <a key={section.slug} href={`#${section.slug}`}
            aria-label={section.title} aria-current={activeSection === index ? "location" : undefined}>
            <span className="nav-number">0{index + 1}</span><span className="nav-label">{section.title}</span>
          </a>)}
        </nav>
        <span className="section-brand">labyla</span>
      </header>
      {children}
    </div>
    {(transition || contentVisible) && <PageTransition phase={phase} color={SITE_SECTIONS[transition?.index ?? activeSection].color}
      flow={flow} onComplete={completePhase} />}
  </div>;
}
