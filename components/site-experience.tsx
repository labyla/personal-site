"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GlassIntro, type ExperienceStage } from "./glass-intro";
import { PageTransition } from "./page-transition";
import { isMenuReturn, type NavigationPhase } from "./navigation-timeline";
import { SITE_SECTIONS } from "./site-sections";

const ReturnContext = createContext<() => void>(() => {});
export function MenuReturn() {
  const returnToMenu = useContext(ReturnContext);
  return <button className="menu-return" onClick={returnToMenu}>← К меню</button>;
}

type Transition = { to: string; index: number; phase: NavigationPhase; method: "push" | "back" | "replace" };
export function SiteExperience({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pageReady, setPageReady] = useState(false);
  const [stage, setStage] = useState<ExperienceStage>("loading");
  const [transition, setTransition] = useState<Transition | null>(null);
  const transitionRef = useRef(transition);
  transitionRef.current = transition;
  const restoreFocus = useRef(false);
  const previousPath = useRef(pathname);
  const skipIntro = useRef(pathname !== "/");
  const lastIndex = useRef(Math.max(0, SITE_SECTIONS.findIndex(section => `/${section.slug}` === pathname)));
  const cameFromMenu = useRef(false);
  const startTransition = useCallback((to: string, index: number, method: Transition["method"]) => {
    const returning = isMenuReturn(transitionRef.current?.phase);
    if ((transitionRef.current && !returning) || (to === pathname && !returning)) return;
    lastIndex.current = index;
    const next: Transition = { to, index, phase: to === "/" ? "fade-out" : "cover", method };
    transitionRef.current = next;
    setTransition(next);
    router.prefetch(to);
    if (to !== "/") router.push(to);
  }, [pathname, router]);
  const openSection = useCallback((index: number) => {
    if (stage !== "ready") return;
    cameFromMenu.current = pathname === "/";
    startTransition(`/${SITE_SECTIONS[index].slug}`, index, "push");
  }, [stage, pathname, startTransition]);
  const returnToMenu = useCallback(() => {
    startTransition("/", lastIndex.current, cameFromMenu.current ? "back" : "replace");
  }, [startTransition]);

  useEffect(() => {
    let cancelled = false;
    const onLoad = () => { void document.fonts.ready.then(() => { if (!cancelled) setPageReady(true); }); };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => { cancelled = true; window.removeEventListener("load", onLoad); };
  }, []);
  useEffect(() => {
    SITE_SECTIONS.forEach(section => router.prefetch(`/${section.slug}`));
  }, [router]);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    const pending = transitionRef.current;
    const index = SITE_SECTIONS.findIndex(section => `/${section.slug}` === pathname);
    if (index >= 0) lastIndex.current = index;
    if (pending?.to === pathname) {
      if (pathname === "/") setTransition({ ...pending, phase: stage === "ready" ? "uncover" : "return-covered" });
      else if (pending.phase === "covered") setTransition({ ...pending, phase: "dim" });
    } else if (!(pathname === "/" && pending && !isMenuReturn(pending.phase))) {
      // A new card can supersede an already-requested return to the menu.
      setTransition({ to: pathname, index: lastIndex.current,
        phase: pathname === "/" ? (stage === "ready" ? "uncover" : "return-covered") : "dim", method: "push" });
    }
    if (pathname === "/") cameFromMenu.current = false;
  }, [pathname, stage]);
  useEffect(() => {
    if (pathname === "/" && stage === "ready") setTransition(current => current?.phase === "return-covered" ? { ...current, phase: "uncover" } : current);
  }, [pathname, stage]);
  useLayoutEffect(() => {
    if (transition || !restoreFocus.current) return;
    restoreFocus.current = false;
    const target = pathname === "/" ? document.querySelectorAll<HTMLButtonElement>(".accordion-panel")[lastIndex.current]
      : document.querySelector<HTMLElement>(".section-page h1");
    if (pathname !== "/" || !document.querySelector(".accordion-controls")?.contains(document.activeElement)) target?.focus({ preventScroll: true });
  }, [transition, pathname]);

  const completePhase = () => {
    const pending = transitionRef.current;
    if (!pending) return;
    if (pending.phase === "cover") setTransition({ ...pending, phase: pathname === pending.to ? "dim" : "covered" });
    else if (pending.phase === "fade-out") {
      setTransition({ ...pending, phase: "return-covered" });
      if (pending.method === "back") router.back();
      else router.replace("/");
    } else if (pending.phase === "dim" || pending.phase === "uncover") {
      restoreFocus.current = true;
      setTransition(null);
    }
  };
  const returning = isMenuReturn(transition?.phase);
  useLayoutEffect(() => {
    if (returning && stage === "ready") document.querySelectorAll<HTMLButtonElement>(".accordion-panel")[lastIndex.current]?.focus({ preventScroll: true });
  }, [returning, stage]);
  const menuVisible = pathname === "/" || ["cover", "fade-out", "return-covered"].includes(transition?.phase ?? "");
  const backgroundIndex = transition?.index ?? Math.max(0, SITE_SECTIONS.findIndex(section => `/${section.slug}` === pathname));
  return (
    <ReturnContext.Provider value={returnToMenu}>
      <div className="site-experience" data-stage={stage} data-view={menuVisible ? "menu" : "section"} data-transition={transition?.phase ?? "background"} aria-busy={(!!transition && !returning) || (pathname === "/" && stage !== "ready" && stage !== "waiting")}>
        <div inert={!!transition && !returning}>
          <GlassIntro readyToExit={pageReady} onStageChange={setStage} onNavigate={openSection} active={menuVisible} skipIntro={skipIntro.current} />
        </div>
        <div inert={!!transition}>{children}</div>
        {(transition || pathname !== "/") && <PageTransition phase={transition?.phase ?? "background"} color={SITE_SECTIONS[backgroundIndex].color} onComplete={completePhase} />}
      </div>
    </ReturnContext.Provider>
  );
}
