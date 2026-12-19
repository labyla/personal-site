"use client";

import dynamic from "next/dynamic";
import Lenis from "lenis";
import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { GlassIntro, type ExperienceStage } from "./glass-intro";
import { PageTransition } from "./page-transition";
import type { NavigationPhase } from "./navigation-timeline";
import { Portfolio } from "./portfolio";
import {
  CHAPTER_SNAP_IDLE_MS, CHAPTER_SNAP_SECONDS, CHAPTER_WHEEL_SECONDS,
  aboutFrame, chapterScrollIntent, chapterScrollStop, chapterSnapEasing, chapterSnapTarget, chapterWheelEasing, scrollSteps,
  restorePortfolioScroll, type PortfolioScrollPosition,
  portfolioFlow, portfolioVisibility, sectionFromHash,
} from "./portfolio-navigation";
import { SITE_SECTIONS } from "./site-sections";

const ProjectGallery = dynamic(() => import("./project-gallery"));

type Transition = { index: number; phase: NavigationPhase; startedAt: number };
type Location = { section: number; key: string };
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SiteExperience() {
  const gallery = useRef<((progress: number) => void) | null>(null);
  const [stage, setStage] = useState<ExperienceStage>("intro");
  const [location, setLocation] = useState<Location | null>(null);
  const [menuMounted, mountMenu] = useState(false);
  const [skipIntro, setSkipIntro] = useState(false);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigateScroll = useRef<(top: number, smooth: boolean) => void>(() => {});
  const setScrollActive = useRef<(active: boolean) => void>(() => {});
  const flow = useRef(portfolioFlow(0, 1));
  const menuWaveClock = useRef(0);
  const menuWavePointer = useRef({ x: -10000, y: -10000 });
  const entry = useRef<Location | null>(null);
  const positions = useRef(new Map<string, PortfolioScrollPosition>());
  const pendingScroll = useRef<{ index: number; position?: PortfolioScrollPosition; smooth?: boolean } | null>(null);
  const pendingFocus = useRef<number | "menu" | null>(null);
  const lastSection = useRef(0);
  const keyCounter = useRef(0);

  const getChapter = (index: number) => document.getElementById(SITE_SECTIONS[index].slug);
  const savePosition = (top = scrollRef.current?.scrollTop, distance?: number) => {
    const scroll = scrollRef.current;
    if (entry.current && entry.current.section >= 0 && top !== undefined && scroll) {
      positions.current.set(entry.current.key, {
        top, distance: distance ?? scroll.scrollHeight - scroll.clientHeight,
      });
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
    const hash = `#${SITE_SECTIONS[section].slug}`;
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
        pendingScroll.current = { index: section, position: positions.current.get(key) };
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
    const copy = scroll.querySelectorAll<HTMLElement>(".about-copy");
    const content = scroll.querySelector("main")!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    let active = false;
    let snapping = false;
    let snapTimer = 0;
    let distance = 0;
    let applied = scroll.scrollTop;
    let rendered = applied;
    let backward = false;
    let visibleSection = -1;
    let sustained = false;

    function paint(top: number) {
      if (!snapping && top !== rendered) backward = top < rendered;
      rendered = top;
      const layers = portfolioFlow(top, distance, backward);
      flow.current = layers;
      gallery.current?.(layers.gallery);
      const frame = aboutFrame(layers.about, preference.matches);
      copy.forEach((block, index) => {
        block.ariaHidden = String(index !== frame.copyIndex);
      });
      if (layers.section === visibleSection) return;
      visibleSection = layers.section;
      chapters.forEach((chapter, index) => {
        chapter.style.setProperty("--chapter-opacity", index === visibleSection ? "1" : "0");
      });
      setActiveSection(visibleSection);
    }

    function clearSnap() {
      if (snapTimer) window.clearTimeout(snapTimer);
      snapTimer = 0;
    }
    function interrupt() {
      clearSnap();
      sustained = false;
      if (lenis?.isScrolling === "smooth") {
        lenis.stop();
        lenis.start();
      }
      snapping = false;
    }
    function scheduleSnap() {
      if (!lenis || snapping || (preference.matches && !flow.current.gallery)) return;
      clearSnap();
      if (chapterSnapTarget(applied, distance) === undefined) return;
      snapTimer = window.setTimeout(() => {
        snapTimer = 0;
        const target = chapterSnapTarget(applied, distance);
        if (!lenis || target === undefined) return;
        snapping = true;
        lenis.scrollTo(target, {
          immediate: preference.matches, duration: CHAPTER_SNAP_SECONDS, easing: chapterSnapEasing,
          onComplete: () => { snapping = false; },
        });
      }, CHAPTER_SNAP_IDLE_MS);
    }
    function update(top: number) {
      if (top === applied) return;
      applied = top;
      savePosition(top, distance);
      paint(top);
      scheduleSnap();
    }
    function onNativeScroll() {
      if (!lenis) update(scroll.scrollTop);
    }
    function measure() {
      const nextDistance = scroll.scrollHeight - scroll.clientHeight;
      if (nextDistance !== distance) {
        const restored = distance ? restorePortfolioScroll({ top: applied, distance }, nextDistance) : scroll.scrollTop;
        distance = nextDistance;
        interrupt();
        lenis?.resize();
        if (lenis) lenis.scrollTo(restored, { immediate: true });
        else scroll.scrollTop = restored;
        applied = scroll.scrollTop;
        paint(applied);
      }
    }
    function scrollWithinChapter(delta: number, immediate = preference.matches) {
      if (!lenis || !delta) return;
      if (snapping) interrupt();
      else clearSnap();
      const target = chapterScrollIntent(delta, lenis.targetScroll, rendered, distance);
      sustained = target === lenis.targetScroll;
      if (sustained) return;
      const middle = portfolioFlow((rendered + target) / 2, distance);
      const portal = middle.gallery > 0 || middle.about > 0;
      // Keep advancing through the easing tail while input presses against the stop.
      const speed = CHAPTER_WHEEL_SECONDS * distance / (scrollSteps * .52 * Math.abs(target - rendered));
      let lastTime = 0, progress = 0;
      lenis.scrollTo(target, {
        programmatic: false, immediate, duration: CHAPTER_WHEEL_SECONDS,
        easing: t => {
          const eased = portal ? t * (2 - t) : chapterWheelEasing(t);
          progress = sustained ? Math.min(1, Math.max(eased, progress + speed * (t - lastTime))) : eased;
          lastTime = t;
          return progress;
        },
      });
    }
    function galleryBusy() {
      return !!scroll.querySelector('.pg:not([inert]):not([data-mode="grid"]), .pg[data-dragging]');
    }
    function onKeyScroll(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        (event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      if ((event.target as Element).closest(".pg-details")) return;
      if (galleryBusy()) {
        if (["PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].includes(event.key)) event.preventDefault();
        return;
      }
      const page = scroll.clientHeight * 0.9;
      const delta = {
        ArrowDown: 40, ArrowUp: -40, PageDown: page, PageUp: -page,
        " ": event.shiftKey ? -page : page,
      }[event.key];
      if (!delta || !lenis || (event.key === " " && (event.target as HTMLElement).closest("button, a"))) return;
      event.preventDefault();
      scrollWithinChapter(delta);
    }
    function refreshLenis() {
      const useLenis = active && !document.hidden;
      if (useLenis === Boolean(lenis)) return;
      clearSnap();
      snapping = false;
      if (!useLenis) {
        lenis?.destroy();
        lenis = undefined;
        update(scroll.scrollTop);
        paint(applied);
        return;
      }
      lenis = new Lenis({
        wrapper: scroll, content, autoResize: false, autoRaf: true,
        duration: CHAPTER_WHEEL_SECONDS, easing: chapterWheelEasing,
        virtualScroll: ({ event, deltaX, deltaY }) => {
          if ((event.target as Element).closest(".pg-details")) return false;
          if (event.type.startsWith("touch") && (event.target as Element).closest("[data-project-sheet]")) return false;
          if (galleryBusy()) {
            if (event.cancelable && event.type !== "touchstart") event.preventDefault();
            return false;
          }
          if (event.type === "touchstart") {
            interrupt();
            return false;
          }
          if (event.ctrlKey || event.defaultPrevented || !deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return false;
          if (event.type === "wheel" || event.type === "touchmove") {
            event.preventDefault();
            scrollWithinChapter(deltaY, event.type === "touchmove" || preference.matches);
          }
          return false;
        },
      });
      lenis.on("scroll", ({ scroll: top }) => update(top));
      update(scroll.scrollTop);
    }
    function onMotionChange() {
      refreshLenis();
      paint(applied);
    }

    setScrollActive.current = enabled => {
      active = enabled;
      refreshLenis();
    };
    navigateScroll.current = (top, smooth) => {
      interrupt();
      if (lenis) {
        lenis.scrollTo(top, { immediate: !smooth });
        if (!smooth) clearSnap();
      } else {
        scroll.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
        if (!smooth) update(scroll.scrollTop);
      }
      if (!smooth) paint(applied);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(scroll);
    observer.observe(content);
    measure();
    scroll.addEventListener("scroll", onNativeScroll, { passive: true });
    scroll.addEventListener("pointerdown", interrupt, { passive: true });
    window.addEventListener("keydown", onKeyScroll);
    document.addEventListener("visibilitychange", refreshLenis);
    preference.addEventListener("change", onMotionChange);
    return () => {
      setScrollActive.current = () => {};
      navigateScroll.current = () => {};
      observer.disconnect();
      scroll.removeEventListener("scroll", onNativeScroll);
      scroll.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("keydown", onKeyScroll);
      document.removeEventListener("visibilitychange", refreshLenis);
      preference.removeEventListener("change", onMotionChange);
      clearSnap();
      lenis?.destroy();
    };
  }, []);

  const phase = transition?.phase ?? "background";
  const { contentVisible, menuVisible } = portfolioVisibility(location?.section ?? -1, phase, menuMounted);
  const menuInteractive = menuVisible && stage === "ready" && !transition;

  const scrollActive = contentVisible && !transition;
  useLayoutEffect(() => {
    setScrollActive.current(scrollActive);
  }, [scrollActive]);

  useLayoutEffect(() => {
    const target = pendingScroll.current;
    const scroll = scrollRef.current;
    if (target && scroll) {
      pendingScroll.current = null;
      const max = scroll.scrollHeight - scroll.clientHeight;
      const to = target.position
        ? restorePortfolioScroll(target.position, max)
        : chapterScrollStop(target.index, max);
      navigateScroll.current(to, !!target.smooth && !reduceMotion());
    } else if (location && location.section < 0 && scroll) {
      navigateScroll.current(scroll.scrollTop, false);
    }
    const focus = pendingFocus.current;
    if (focus === null || transition || (focus === "menu" && stage !== "ready")) return;
    pendingFocus.current = null;
    if (focus === "menu") {
      document.querySelectorAll<HTMLButtonElement>(".accordion-panel")[lastSection.current]?.focus({ preventScroll: true });
    } else {
      getChapter(focus)?.querySelector("h2")?.focus({ preventScroll: true });
    }
  }, [location, transition, stage]);

  const openSection = useCallback((index: number, startedAt: number) => {
    if (!menuInteractive) return;
    lastSection.current = index;
    pendingScroll.current = { index };
    pendingFocus.current = index;
    pushLocation(index);
    if (!reduceMotion()) setTransition({ index, phase: "dismiss", startedAt });
  }, [menuInteractive]);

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
    if (phase === "dismiss") setTransition({ ...transition, phase: "assemble" });
    else if (phase === "assemble") setTransition({ ...transition, phase: "settle" });
    else setTransition(null);
  };

  return <div className="site-experience" data-view={menuVisible ? "menu" : "section"} data-transition={phase}
    aria-busy={!!transition || (menuVisible && stage !== "ready" && stage !== "waiting")}>
    {menuMounted && <div inert={(!!transition && !menuInteractive) || !menuVisible}>
      <GlassIntro active={menuVisible} skipIntro={skipIntro} onStageChange={setStage} onNavigate={openSection} waveClock={menuWaveClock} wavePointer={menuWavePointer} />
    </div>}
    <div ref={scrollRef} className="portfolio-scroll" data-visible={contentVisible} inert={!contentVisible || !!transition}
      onClick={handleAnchor}>
      <Portfolio>
        {contentVisible && <ProjectGallery controller={gallery} flow={flow} />}
      </Portfolio>
    </div>
    {(transition || contentVisible) && <PageTransition phase={phase} section={transition?.index ?? activeSection}
      startedAt={transition?.startedAt ?? 0} flow={flow} scrollRef={scrollRef} menuWaveClock={menuWaveClock} menuWavePointer={menuWavePointer} onComplete={completePhase} />}
  </div>;
}
