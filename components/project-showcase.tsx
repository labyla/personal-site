"use client";

import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
import { projects } from "./portfolio-content";
import { projectBookFrame, projectBookOrders } from "./project-book-motion";

const orders = projectBookOrders(projects.length);

function leafEdge(flex: number) {
  const bow = 4 + 7 * flex;
  return `M .026 .10
    C .073 ${.10 - bow / 100} .63 .031 .963 .011
    Q .991 .010 .991 .049
    L .991 .949
    Q .991 .987 .963 .988
    C .70 .977 .20 ${.89 + bow / 100} .036 .931
    Q .009 .935 .009 .903
    C ${.034 + bow / 100} .69 ${.038 + bow / 100} .30 .012 .143
    Q .006 .113 .026 .10 Z`;
}

function openProject(index: number) {
  const details = document.getElementById(`project-${index + 1}`) as HTMLDetailsElement | null;
  if (!details) return;
  details.open = true;
  details.querySelector("summary")?.focus({ preventScroll: true });
  details.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function ProjectShowcase() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const lensId = `${id}-refraction`;

  useLayoutEffect(() => {
    const scene = sceneRef.current!;
    const scroll = scene.closest<HTMLElement>(".portfolio-scroll")!;
    const stage = scene.querySelector<HTMLElement>(".project-book-stage")!;
    const cards = Array.from(stage.querySelectorAll<HTMLButtonElement>("button"));
    const clips = Array.from(stage.querySelectorAll<SVGPathElement>("clipPath path"));
    const rims = Array.from(stage.querySelectorAll<SVGPathElement>(".project-leaf-rim path"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let offset = 0, run = 1, stageWidth = 1;
    let last = -1;
    let leafWidth = 1;

    function paint() {
      frame = 0;
      if (motion.matches) return;
      const progress = Math.max(0, Math.min(1, (scroll.scrollTop - offset) / run));
      if (progress === last) return;
      last = progress;
      for (const pose of projectBookFrame(progress, orders)) {
        const { index, slot, flight, flex, front } = pose;
        const card = cards[index];
        const spacing = Math.min(stageWidth * (stageWidth < 720 ? 0.15 : 0.165), leafWidth * 0.72);
        const x = slot * spacing - flight * (stageWidth + slot * spacing);
        const wet = 0.5 + 0.38 * flex;
        card.style.transform = `translate3d(${x}px,${slot * 13 + flight * 32 - flex * 17}px,${slot * -81}px)
          rotateY(${-8 - slot * 8}deg)
          rotateZ(${slot * -0.7}deg)
          scale(${1 - slot * 0.080 - flight * 0.10})`;
        card.style.zIndex = String(Math.round((cards.length - slot) * 100) + (index === Math.min(cards.length - 1, Math.floor(progress * cards.length)) ? 1 : 0));
        card.style.setProperty("--leaf-front", String(front));
        card.style.setProperty("--leaf-light", `${wet * 100}%`);
        card.inert = front < 0.84;
        const edge = leafEdge(flex);
        clips[index].setAttribute("d", edge);
        rims[index].setAttribute("d", edge);
      }
    }

    function onScroll() {
      if (!frame && !motion.matches) frame = requestAnimationFrame(paint);
    }

    function measure() {
      stageWidth = stage.clientWidth;
      leafWidth = cards[0].offsetWidth;
      offset = scene.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
      run = Math.max(1, scene.offsetHeight - stage.offsetHeight);
      last = -1;
      onScroll();
    }

    function configure() {
      scene.toggleAttribute("data-animated", !motion.matches);
      if (!motion.matches) {
        measure();
      } else {
        cards.forEach(card => {
          card.removeAttribute("style");
          card.inert = false;
        });
        [...clips, ...rims].forEach(edge => edge.setAttribute("d", leafEdge(0)));
      }
    }

    const resize = new ResizeObserver(measure);
    resize.observe(scroll);
    const portfolio = scene.closest("main");
    if (portfolio) resize.observe(portfolio);
    scroll.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", configure);
    configure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroll.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", configure);
    };
  }, []);

  return (
    <div className="project-book" ref={sceneRef}
      style={{ "--book-height": `${(1 + projects.length * 0.76) * 100}dvh` } as CSSProperties}>
      <div className="project-book-stage" aria-label="Concept projects">
        <svg className="project-book-defs" width="0" height="0" aria-hidden="true">
          <defs>
            <filter id={lensId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.010 0.023" numOctaves="1" seed="6" result="surface" />
              <feDisplacementMap in="SourceGraphic" in2="surface" scale="25" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            {projects.map((project, index) => (
              <clipPath id={`${id}-leaf-${index}`} clipPathUnits="objectBoundingBox" key={project.title}>
                <path d={leafEdge(0)} />
              </clipPath>
            ))}
          </defs>
        </svg>
        {projects.map((project, index) => {
          const clip = `${id}-leaf-${index}`;
          return (
            <button className="project-leaf" type="button" key={project.title}
              aria-controls={`project-${index + 1}`} onClick={() => openProject(index)}>
              <span className="project-leaf-glass" aria-hidden="true"
                style={{ clipPath: `url("#${clip}")`, "--book-lens": `url("#${lensId}")` } as CSSProperties} />
              <svg className="project-leaf-rim" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                <path d={leafEdge(0)} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="project-leaf-copy">
                <span className="project-leaf-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="project-leaf-title">{project.title}</span>
                <span className="project-leaf-category">{project.category}</span>
                <span className="project-leaf-description">{project.description}</span>
                <span className="project-leaf-stack">{project.stack.join(" / ")}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
