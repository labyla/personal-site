"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { studyEntryPose, studyPortraitHeight } from "./project-study-entry";
import { PROJECT_STUDIES, projectStudyOrder } from "./project-studies-data";
import { createStudyDepth, type StudyPose } from "./project-studies-depth";
import { paintStudy } from "./ui/glass-carousel-utils/studies";
import "./project-studies.css";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (6 * t - 15) + 10);
};
const range = (x: number, start: number, end: number) => ease((x - start) / (end - start));

export function ProjectStudies({ activeCard, readFlow }: {
  activeCard: number;
  readFlow: () => { studiesProgress: number | null; studiesOpacity: number; studyEntryProgress: number };
}) {
  const stage = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = stage.current!;
    const photos = Array.from(root.querySelectorAll<HTMLDivElement>(".ms-photo"));
    const words = Array.from(root.querySelectorAll<HTMLElement>(".ms-word"));
    const glyphs = words.map(word => Array.from(word.children) as HTMLElement[]);
    const wash = root.querySelector<HTMLElement>(".ms-wash")!;
    const canvas = root.querySelector("canvas")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const artwork = PROJECT_STUDIES.map(({ card }) => paintStudy(card * 2 + 5, 420, 560));
    photos.forEach((photo, i) => { photo.querySelector("img")!.src = artwork[i].toDataURL(); });
    // The chosen card starts the sequence. A forward pass shows each study once.
    const order = projectStudyOrder(activeCard);
    const last = order.length - 1;
    let depth: ReturnType<typeof createStudyDepth> = null;
    let width = 0, height = 0, cardHeight = 0, cardWidth = 0;
    let frame = 0, previousTime = 0, lastProgress = -1, lastOpacity = -1;
    let px = 0, py = 0, tx = 0, ty = 0;
    let disposed = false;

    const measure = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      cardHeight = studyPortraitHeight(width, height);
      cardWidth = Math.min(cardHeight * .75, width * .69);
      root.style.setProperty("--ms-photo-height", `${cardHeight}px`);
      root.style.setProperty("--ms-photo-width", `${cardWidth}px`);
      for (const word of words) {
        const initial = Math.min(width * .36, height * .73);
        word.style.fontSize = `${initial}px`;
        word.style.fontSize = `${Math.min(height * .73, initial * width * .985 / Math.max(1, word.offsetWidth))}px`;
      }
      depth?.resize(width, height);
      lastProgress = -1;
    };

    const draw = (progress: number, opacity: number, entry: number) => {
      const reduced = motion.matches;
      const portrait = reduced ? 1 : studyEntryPose(entry).studyPortrait;
      const parallax = reduced ? 0 : range(entry, .95, 1);
      const pointerX = px * parallax, pointerY = py * parallax;
      const p = progress * last;
      const position = reduced ? Math.round(p) : p;
      const step = Math.min(last - 1, Math.floor(position));
      const a = order[step], b = order[step + 1], t = position - step;
      const f = range(t, .035, .965), m = range(t, .025, .975);
      root.style.opacity = String(reduced ? 1 : opacity);
      root.style.setProperty("--color", PROJECT_STUDIES[a].background);
      wash.style.setProperty("--color", PROJECT_STUDIES[b].background);
      wash.style.opacity = String(f);
      root.dataset.project = PROJECT_STUDIES[t < .5 ? a : b].title;

      const arc = Math.sin(Math.PI * m);
      const travel = height * .88, overlap = (travel - cardHeight * .88) * .5 * arc;
      const bend = 4 * (reduced ? 1 : clamp((entry - .9) / .1)) + Math.min(width * .023, height * .045) * arc;
      const poses: StudyPose[] = [
        { index: a, x: pointerX * 10, y: travel * m - overlap + pointerY * 9, scale: 1 - .055 * m,
          roll: .025 * m, yaw: .07 * m, bend, depth: -height * .07 * m, opacity: portrait * (1 - smooth((m - .69) / .31)) },
        { index: b, x: pointerX * 10, y: -travel * (1 - m) + overlap + pointerY * 9, scale: .945 + .055 * m,
          roll: -.025 * (1 - m), yaw: -.07 * (1 - m), bend, depth: -height * .07 * (1 - m), opacity: portrait * smooth(m / .31) },
      ];
      for (let i = 0; i < words.length; i++) {
        const visible = i === a || i === b;
        words[i].style.visibility = visible ? "visible" : "hidden";
        photos[i].style.visibility = "hidden";
        const selected = i === (t < .5 ? a : b);
        words[i].setAttribute("aria-hidden", String(!selected));
        photos[i].setAttribute("aria-hidden", String(!selected));
      }
      poses.forEach((pose, i) => {
        const incoming = i === 1;
        const word = words[pose.index], letters = glyphs[pose.index], photo = photos[pose.index];
        word.style.zIndex = String(i + 1);
        word.style.transform = `translate3d(calc(-50% + ${-px * 13}px), calc(-50% + ${-py * 8}px), 0)`;
        letters.forEach((glyph, j) => {
          const stagger = .065;
          const q = ease((f - j * stagger) / (1 - stagger * (letters.length - 1)));
          const offset = incoming ? q - 1 : q;
          glyph.style.opacity = String(incoming ? q : 1 - q);
          glyph.style.transform = `translateY(${offset * 68}%) rotate(${offset * 2}deg)`;
        });
        photo.style.zIndex = String(i + 1);
        photo.style.visibility = pose.opacity > .001 ? "visible" : "hidden";
        photo.style.opacity = String(pose.opacity);
        photo.style.transform = `translate3d(calc(-50% + ${pose.x}px), calc(-50% + ${pose.y}px), 0) rotate(${pose.roll}rad) rotateY(${pose.yaw + pointerX * .06}rad) rotateX(${-pointerY * .06}rad) scale(${pose.scale})`;
      });
      const rendered = !reduced && depth?.render(poses, width, height, cardWidth, cardHeight, pointerX, pointerY);
      root.classList.toggle("ms-depth-ready", Boolean(rendered));
    };

    const tick = (now: number) => {
      const { studiesProgress, studiesOpacity, studyEntryProgress } = readFlow();
      const p = studiesProgress ?? 0;
      const follow = 1 - Math.exp(-Math.min(.08, (now - previousTime) / 1000) / .16);
      previousTime = now;
      const moving = Math.abs(tx - px) > .001 || Math.abs(ty - py) > .001;
      if (moving) {
        px += (tx - px) * follow;
        py += (ty - py) * follow;
      }
      if (p !== lastProgress || studiesOpacity !== lastOpacity || moving) draw(p, studiesOpacity, studyEntryProgress);
      lastProgress = p;
      lastOpacity = studiesOpacity;
      frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (motion.matches || event.pointerType === "touch") return;
      const bounds = root.getBoundingClientRect();
      tx = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      ty = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    };
    const onLeave = () => { tx = ty = 0; };
    const onMotion = () => {
      tx = ty = px = py = 0;
      lastProgress = -1;
    };
    try {
      if (!motion.matches) depth = createStudyDepth(canvas, artwork);
    } catch {
      // The DOM photos use the same poses when WebGL is unavailable.
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    motion.addEventListener("change", onMotion);
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    measure();
    tick(performance.now());
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      motion.removeEventListener("change", onMotion);
      depth?.dispose();
    };
  }, [activeCard, readFlow]);

  return <section ref={stage} className="ms-stage" aria-label="Featured projects">
    <div className="ms-color ms-base" aria-hidden="true">
      <div className="ms-color ms-wash" />
      <div className="ms-grain" />
    </div>
    <div className="ms-mask">
      {PROJECT_STUDIES.map(({ title, ink }) => (
        <h3 key={title} className="ms-word" style={{ "--ink": ink } as CSSProperties} aria-label={title}>
          {Array.from(title, (letter, i) => <span key={i} className="ms-glyph" aria-hidden="true">{letter}</span>)}
        </h3>
      ))}
    </div>
    <div className="ms-photos">
      {PROJECT_STUDIES.map(({ title, alt }) => (
        <div key={title} className="ms-photo"><img alt={alt} /></div>
      ))}
    </div>
    <canvas className="ms-depth" aria-hidden="true" />
  </section>;
}
