"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { projectIntro, projects } from "./portfolio-content";

const SLICES = 4;
const ANGLE = 2 * Math.PI / 7;
const ribbon = [...projects, ...projects].reverse();

function segment(progress: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (progress - start) / (end - start)));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

function coverStyle(project: (typeof projects)[number]) {
  return project.media ? { "--project-cover": `url(${JSON.stringify(project.media.src)})` } as CSSProperties : undefined;
}

export function ProjectHelix() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current!;
    const scroll = scene.closest<HTMLElement>(".portfolio-scroll")!;
    const stage = scene.querySelector<HTMLElement>(".helix-stage")!;
    const coil = scene.querySelector<HTMLElement>(".helix-coil")!;
    const screw = scene.querySelector<HTMLElement>(".helix-screw")!;
    const gallery = scene.querySelector<HTMLElement>(".helix-gallery")!;
    const cards = Array.from(gallery.querySelectorAll<HTMLElement>("button"));
    const strips = Array.from(screw.querySelectorAll<HTMLElement>(".helix-strip"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let progress = 0;
    let target = 0;
    let width = 0;
    let height = 0;
    let radius = 0;
    let cardHeight = 0;
    let pitch = 0;
    let columns = 1;

    function paint() {
      const split = easeInOut(segment(progress, 0.08, 0.36));
      const travel = segment(progress, 0.02, 0.62);
      const arrive = easeInOut(segment(progress, 0.8, 1));
      stage.style.setProperty("--helix-split", String(split));
      stage.style.setProperty("--helix-lead", String(1 - segment(progress, 0, 0.1)));
      stage.style.setProperty("--helix-rise", `${(1 - arrive) * 12}dvh`);
      coil.hidden = travel === 0 || travel === 1;
      if (!coil.hidden) {
        const spin = (-0.85 + 2.1 * travel) * Math.PI;
        const rise = (1 - Math.cos(Math.PI * travel)) * 0.175 + travel * 0.65;
        const span = pitch * ANGLE * (ribbon.length - 1) / (2 * Math.PI);
        const reach = height / 2 + span / 2 + cardHeight * 1.8;
        coil.style.transform = `translate3d(${-width * 0.04}px,${reach * (1 - 2 * rise) + span / 2}px,${-radius}px) rotateZ(-17deg) rotateX(-9deg)`;
        screw.style.transform = `rotateY(${spin}rad)`;
      }
      gallery.inert = progress < 0.8;
      cards.forEach((card, index) => {
        const start = 0.53 + index * 0.026;
        const landing = 1 - (1 - segment(progress, start, start + 0.1)) ** 3;
        const pending = 1 - landing;
        const col = index % columns;
        const below = index >= columns;
        const x = below ? 0 : col === 0 ? -width : col === columns - 1 ? width : 0;
        const y = below ? height : x === 0 ? -height : 0;
        card.style.opacity = String(Math.min(1, landing * 3));
        card.style.transform = `translate3d(${x * pending}px,${y * pending}px,0) rotateX(${16 * pending}deg) scale(${1 + 0.36 * pending})`;
      });
    }

    function readProgress() {
      const run = scene.offsetHeight - stage.offsetHeight;
      const offset = scroll.getBoundingClientRect().top - scene.getBoundingClientRect().top;
      return run > 0 ? segment(offset, 0, run) : 0;
    }

    function tick(now: number) {
      progress += (target - progress) * (1 - Math.exp(-Math.min(64, now - previous) / 110));
      previous = now;
      if (Math.abs(target - progress) < 0.0001) progress = target;
      paint();
      frame = progress === target ? 0 : requestAnimationFrame(tick);
    }

    function onScroll() {
      if (motion.matches) return;
      target = readProgress();
      if (frame || target === progress) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function layout() {
      if (motion.matches) return;
      width = stage.clientWidth;
      height = stage.clientHeight;
      columns = getComputedStyle(gallery).gridTemplateColumns.split(" ").length;
      const unit = Math.max(Math.min(width, height * 1.6), height * 0.62);
      radius = unit * 0.4 / ANGLE;
      cardHeight = unit * 0.4 / 1.5;
      pitch = cardHeight * 1.34;
      stage.style.setProperty("--helix-perspective", `${unit * 1.05}px`);
      const step = ANGLE / SLICES;
      const stripWidth = 2 * radius * Math.sin(step / 2);
      const stripRise = pitch * step / (2 * Math.PI);
      const skew = -Math.atan2(stripRise, stripWidth);
      strips.forEach((strip, index) => {
        const face = Math.floor(index / 2);
        const slice = face % SLICES;
        const back = index % 2 === 1;
        const angle = (face + 0.5) * step;
        const y = -pitch * angle / (2 * Math.PI) - cardHeight / 2 + stripRise / 2;
        strip.style.width = `${stripWidth + 2}px`;
        strip.style.height = `${cardHeight}px`;
        strip.style.backgroundSize = `${stripWidth * SLICES}px ${cardHeight}px`;
        strip.style.backgroundPosition = `${1 - (back ? SLICES - 1 - slice : slice) * stripWidth}px 0`;
        strip.style.transform = `rotateY(${angle}rad) translate3d(${-stripWidth / 2 - 1}px,${y}px,${radius}px) skewY(${skew}rad)${back ? ` translateX(${stripWidth + 2}px) rotateY(180deg)` : ""}`;
      });
      cancelAnimationFrame(frame);
      frame = 0;
      target = progress = readProgress();
      paint();
    }

    function configure() {
      if (!motion.matches) {
        scene.dataset.animated = "";
        layout();
        return;
      }
      delete scene.dataset.animated;
      cancelAnimationFrame(frame);
      frame = 0;
      gallery.inert = false;
      coil.hidden = true;
      cards.forEach(card => card.removeAttribute("style"));
    }

    const resize = new ResizeObserver(layout);
    const entrance = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || scroll.inert) return;
      stage.dataset.entered = "";
      entrance.disconnect();
    }, { root: scroll, threshold: 0.15 });
    configure();
    entrance.observe(stage);
    resize.observe(stage);
    scroll.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", configure);
    return () => {
      cancelAnimationFrame(frame);
      entrance.disconnect();
      resize.disconnect();
      scroll.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", configure);
    };
  }, []);

  function openProject(index: number) {
    const details = document.getElementById(`project-${index + 1}`) as HTMLDetailsElement;
    details.open = true;
    details.querySelector("summary")?.focus({ preventScroll: true });
    details.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className="project-helix" ref={sceneRef}>
      <div className="helix-stage">
        <div className="helix-heading">
          <h3>{projectIntro.heading.split(" ").map((word, line) => (
            <span className="helix-line" key={word}>
              <span className="helix-line-ink">{Array.from(word).map((letter, i) => (
                <span key={i} style={{ "--letter-delay": `${(line * 6 + i) * 38}ms` } as CSSProperties}>{letter}</span>
              ))}</span>{line === 0 ? " " : null}
            </span>
          ))}</h3>
          <p>{projectIntro.lead}</p>
        </div>
        <div className="helix-view" aria-hidden="true">
          <div className="helix-coil" hidden>
            <div className="helix-screw">
              {ribbon.flatMap((project, index) => Array.from({ length: SLICES * 2 }, (_, i) => (
                <div className="helix-strip" data-cover={projects.indexOf(project)} style={coverStyle(project)} key={`${index}-${i}`} />
              )))}
            </div>
          </div>
        </div>
        <div className="helix-gallery">
          {projects.map((project, index) => (
            <button type="button" key={project.title} onClick={() => openProject(index)} aria-controls={`project-${index + 1}`}>
              <span className="helix-cover" data-cover={index} style={coverStyle(project)} aria-hidden="true" />
              <span className="helix-caption"><span>{project.title}</span><span aria-hidden="true">↗</span></span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
