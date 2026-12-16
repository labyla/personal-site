"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { PROJECT_STUDIES as works, STUDY_PAGES } from "./project-studies-data";
import {
  dragLagMs, edgeImpulse, focusDurationMs, focusFrame, focusPoint, followDrag, hit, nearest,
  projectScroll, sceneFrame, sameSlot, sheetLayout, sheetPoint, slotAt, waveDelayMs, wrap, type Point, type Slot,
} from "./project-sheet";
import { createSheet } from "./project-sheet-renderer";
import "./project-gallery.css";

const range = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => range(n) ** 2 * (3 - 2 * range(n));

export default function ProjectGallery({ controller, flow }: {
  controller: RefObject<((progress: number) => void) | null>;
  flow: RefObject<{ gallery: number; waveProgress: number }>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const work = works[index], page = STUDY_PAGES[work.title];
  const next = works[wrap(index + 1, works.length)];
  useLayoutEffect(() => {
    const root = ref.current!;
    const canvas = root.querySelector("canvas")!;
    const hint = root.querySelector<HTMLElement>(".pg-hint")!;
    const details = root.querySelector<HTMLElement>(".pg-details")!;
    const reader = root.querySelector<HTMLElement>(".pg-reader")!;
    const showcase = reader.querySelector<HTMLElement>(".pg-showcase")!;
    const crest = showcase.querySelector("polyline")!;
    const lens = showcase.querySelector<HTMLElement>(".pg-lens")!;
    const close = root.querySelector<HTMLButtonElement>("[data-close]")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sheet = createSheet(canvas, request);
    const events = new AbortController();
    const options = { signal: events.signal };
    let layout = sheetLayout(canvas.clientWidth, canvas.clientHeight);
    let focused = slotAt(0, 0);
    let position = focusPoint(focused), velocity = { x: 0, y: 0 };
    let travel: { from: Point; velocity: Point; start: number } | null = null;
    let slot: Slot | null = null;
    let mode: "grid" | "opening" | "detail" | "changing" | "closing" = "grid";
    let start = 0, frame = 0;
    let cursor: Point | null = null;
    let press: (Point & { id: number; origin: Point; moved: boolean }) | null = null;
    let dragTarget: Point | null = null;
    let lastDragFrame = 0;
    let progress = 0;
    let announced = focused.index;

    function sync(value: number) {
      const next = motion.matches ? Number(value >= .5) : value;
      if (progress === next) return;
      progress = next;
      root.inert = progress !== 1;
      root.style.visibility = progress > 0 ? "visible" : "hidden";
      if (progress < 1) {
        cursor = null;
        root.removeAttribute("data-hover");
      }
      if (progress === 0 && (travel || dragTarget)) {
        travel = dragTarget = null;
        velocity = { x: 0, y: 0 };
        position = focusPoint(focused);
      }
      if (progress === 0 && mode !== "grid") {
        mode = "grid";
        root.dataset.mode = mode;
        slot = null;
        canvas.inert = false;
      }
      request();
    }
    controller.current = sync;
    sync(flow.current.gallery);

    function request() {
      if (progress > 0 && !frame) frame = requestAnimationFrame(paint);
    }

    function point(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left - layout.width / 2, y: e.clientY - rect.top - layout.height / 2 };
    }

    function updateHover() {
      if (announced !== focused.index) {
        announced = focused.index;
        canvas.setAttribute("aria-label", works[announced].title + ". Drag or select a project to center it. Press Enter to open.");
      }
      const show = cursor && progress === 1 && mode === "grid";
      root.toggleAttribute("data-hover", !!show);
      if (!cursor || !show) return;
      const tile = hit(cursor, position, layout);
      const action = press?.moved || !tile ? "Drag" : !travel && sameSlot(tile, focused) ? "Open ↗" : "Focus ↗";
      if (hint.textContent !== action) hint.textContent = action;
      const x = cursor.x + layout.width / 2, y = cursor.y + layout.height / 2;
      const left = x + 112 < layout.width ? x + 17 : x - 106;
      const top = y + 60 < layout.height ? y + 18 : y - 48;
      hint.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    }

    function describe(index: number) {
      setIndex(index);
      sheet.light(-2,-2);
      reader.scrollTop = 0;
      details.removeAttribute("data-reading");
      details.removeAttribute("data-arriving");
      reader.style.setProperty("--approach", "0");
      reader.style.setProperty("--rise", "0");
    }

    function begin(next: typeof mode) {
      mode = next;
      root.dataset.mode = mode;
      start = performance.now();
      canvas.inert = next !== "closing";
      details.inert = next === "closing";
      updateHover();
      request();
    }

    function focus(tile: Slot) {
      focused = tile;
      travel = { from: position, velocity, start: performance.now() };
      request();
    }

    function select(tile: Slot) {
      if (dragTarget || !sameSlot(tile, focused)) {
        dragTarget = null;
        focus(tile);
        return;
      }
      if (travel) return;
      slot = focused;
      describe(slot.index);
      begin("opening");
      reader.focus({ preventScroll: true });
    }

    function change(step: number) {
      if (!slot || mode !== "detail") return;
      const index = wrap(slot.index + step, works.length);
      slot = nearest(index, position, layout);
      begin("changing");
      reader.focus({ preventScroll: true });
    }

    function dismiss() {
      if (!slot || mode !== "detail") return;
      focused = slot;
      position = focusPoint(focused);
      begin("closing");
      canvas.focus({ preventScroll: true });
    }

    function paint(now: number) {
      frame = 0;
      if (progress === 0) return;
      if (dragTarget) {
        position = motion.matches ? dragTarget : followDrag(position, dragTarget, Math.max(0, now - lastDragFrame));
        lastDragFrame = now;
        const dx = dragTarget.x - position.x, dy = dragTarget.y - position.y;
        const remaining = Math.hypot(dx, dy);
        if (!press?.moved && remaining < .025) {
          // Convert the follower's velocity to grid steps per focus animation.
          const scale = focusDurationMs / dragLagMs;
          velocity = { x: dx * scale, y: dy * scale };
          dragTarget = null;
          focus(nearest(null, position, layout));
        } else if (remaining > .0005) request();
      } else if (travel) {
        const progress = motion.matches ? 1 : range((now - travel.start) / focusDurationMs);
        const target = focusPoint(focused);
        const next = focusFrame(travel.from, travel.velocity, target, progress);
        velocity = next.velocity;
        position = progress === 1 ? target : next.position;
        if (progress === 1) travel = null;
        else request();
      }
      updateHover();
      const t = motion.matches ? 1000 : now - start;
      let wave = mode === "grid" ? 0 : 1, impulse = 0;
      if (mode === "opening") {
        impulse = edgeImpulse(t);
        wave = range((t - waveDelayMs) / 860);
        if (wave === 1) mode = "detail";
      } else if (mode === "changing") {
        if (t >= 180) {
          describe(slot!.index);
          mode = "detail";
        }
      } else if (mode === "closing") {
        wave = 1 - range(t / 860);
        if (wave === 0) {
          mode = "grid";
          slot = null;
          updateHover();
        }
      }
      if (mode === "detail" || mode === "grid") {
        if (root.dataset.mode !== mode) {
          root.dataset.mode = mode;
          updateReader();
        }
      }
      else request();
      sheet.transition(progress, flow.current.waveProgress);
      const {reading, arrival, complete} = projectScroll(reader.scrollTop, layout.height, reader.scrollHeight);
      if (mode === "detail" && complete && !motion.matches) {
        const index = wrap(slot!.index + 1, works.length);
        slot = nearest(index, position, layout);
        describe(index);
        reader.focus({preventScroll: true});
        request();
        return;
      }
      const readingPage = mode === "detail";
      const reveal = motion.matches ? Number(reading >= .5) : reading;
      const scaleBack = mode === "closing" ? smooth(t / 180) : 0;
      sheet.draw(position, slot, wave, impulse,
        slot ? reveal * (1-scaleBack) : 0, readingPage ? (motion.matches && arrival > 0 ? .55 : arrival) : 0);
    }

    function resize() {
      layout = sheetLayout(canvas.clientWidth, canvas.clientHeight);
      sheet.resize(layout);
      updateReader();
      request();
    }

    canvas.addEventListener("pointerdown", e => {
      if (mode !== "grid" || !e.isPrimary || e.button !== 0) return;
      if (e.pointerType !== "mouse") cursor = null;
      press = { ...point(e), id: e.pointerId, origin: position, moved: false };
      canvas.setPointerCapture(e.pointerId);
    }, options);

    function moveSheet(p: Point) {
      if (!press) return;
      const dx = p.x - press.x, dy = p.y - press.y;
      if (!press.moved) {
        if (Math.hypot(dx, dy) < 6) return;
        press.moved = true;
        press.origin = position;
        travel = null;
        velocity = { x: 0, y: 0 };
        root.setAttribute("data-dragging", "");
      }
      if (!frame || !dragTarget) lastDragFrame = performance.now();
      const from = sheetPoint(press, layout), to = sheetPoint(p, layout);
      dragTarget = {
        x: press.origin.x + (from.x - to.x) / layout.dx,
        y: press.origin.y + (from.y - to.y) / layout.dy,
      };
      request();
    }

    canvas.addEventListener("pointermove", e => {
      if (!e.isPrimary) return;
      const p = point(e);
      if (press?.id === e.pointerId) moveSheet(p);
      if (e.pointerType === "mouse") {
        cursor = p;
        updateHover();
      }
    }, options);

    function release() {
      press = null;
      root.removeAttribute("data-dragging");
      if (dragTarget) request();
    }

    canvas.addEventListener("pointerup", e => {
      if (press?.id !== e.pointerId || mode !== "grid") return;
      const p = point(e);
      moveSheet(p);
      if (!press.moved) {
        const tile = hit(p, position, layout);
        if (tile) select(tile);
      }
      release();
    }, options);
    canvas.addEventListener("lostpointercapture", release, options);
    canvas.addEventListener("pointerleave", () => { cursor = null; updateHover(); }, options);
    canvas.addEventListener("keydown", e => {
      if (mode === "grid" && !press && !dragTarget && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        select(focused);
      }
    }, options);
    root.addEventListener("keydown", e => {
      if (e.key === "Escape") dismiss();
      if (e.target instanceof HTMLButtonElement && !reader.contains(e.target) &&
        ["PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].includes(e.key)) {
        reader.focus({ preventScroll: true });
      }
      if (e.key === "ArrowLeft") change(-1);
      if (e.key === "ArrowRight") change(1);
    }, options);
    root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(button => {
      button.addEventListener("click", () => {
        if (button.closest("footer") && button.dataset.step === "1" && !motion.matches) {
          reader.scrollTo({ top: reader.scrollHeight, behavior: "smooth" });
        } else change(Number(button.dataset.step));
      }, options);
    });
    details.addEventListener("pointermove", e => {
      if (mode !== "detail" || motion.matches || e.pointerType !== "mouse") return;
      sheet.light(e.clientX/layout.width,e.clientY/layout.height);
      request();
    }, options);
    function updateReader() {
      if (mode !== "detail") return;
      const h = reader.clientHeight;
      const {reading,arrival} = projectScroll(reader.scrollTop,h,reader.scrollHeight);
      details.toggleAttribute("data-reading", reading > .79);
      details.toggleAttribute("data-arriving", arrival > 0);
      reader.style.setProperty("--rise", String(reading));
      reader.style.setProperty("--approach", String(arrival));
      const scenes = showcase.querySelectorAll<HTMLElement>(".pg-scene");
      const step = (reader.scrollTop - showcase.offsetTop) / (1.25*h);
      const {from,phase} = sceneFrame(step, scenes.length, motion.matches);
      const sweeping = phase > 0 && phase < 1;
      const active = phase === 1 ? from + 1 : from;
      // Use one contour for the incoming layout, refraction band and highlight.
      const points = sweeping ? Array.from({length: 65}, (_,i) => {
        const x = i/64;
        const y = 1.16 - phase*1.32 + .16*(x-.5)
          + .031*Math.sin(x*8+phase*6) + .012*Math.sin(x*18-phase*4);
        return [x*100,y*100];
      }) : [];
      const polygon = (dy: number) => points.map(([x,y]) => x+"% "+(y+dy)+"%");
      crest.parentElement!.style.display = lens.style.display = sweeping ? "block" : "none";
      if (sweeping) {
        crest.setAttribute("points", points.map(p => p.join(",")).join(" "));
        lens.style.clipPath = "polygon("+polygon(-3)+","+polygon(3).reverse()+")";
      }
      scenes.forEach((scene,i) => {
        const incoming = sweeping && i === from+1;
        scene.hidden = i !== active && !incoming;
        if (scene.hidden) return;
        scene.style.clipPath = incoming ? "polygon("+polygon(0)+",100% 100%,0 100%)" : "none";
        const enter = i === 0 ? (step+.48)/.44 : (phase-.48)/.5;
        scene.style.setProperty("--enter", String(motion.matches || (i > 0 && !incoming) ? 1 : range(enter)));
      });
      request();
    }
    reader.addEventListener("scroll", updateReader, options);
    close.addEventListener("click", dismiss, options);
    motion.addEventListener("change", () => sync(flow.current.gallery), options);
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    return () => {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      controller.current = null;
      progress = 0;
      sheet.dispose();
    };
  }, [controller, flow]);

  return <div ref={ref} className="pg" data-mode="grid" inert>
    <canvas data-project-sheet tabIndex={0} role="button" aria-label={works[0].title + ". Drag or select a project to center it. Press Enter to open."} />
    <div className="pg-hint" aria-hidden />
    <div className="pg-scroll-edge" aria-hidden />
    <div className="pg-scroll-edge pg-bottom" aria-hidden />
    <div className="pg-details" style={{ color: work.foreground }} data-lenis-prevent>
      <header>
        <button data-close>← &nbsp; Projects</button>
        <span aria-live="polite">{work.title}</span>
        <button data-step="1">Next &nbsp; →</button>
      </header>
      <article className="pg-reader" tabIndex={0} aria-label={work.title}>
        <div className="pg-cover">
          <span>0{index+1} &nbsp; / &nbsp; 0{works.length}</span>
          <i aria-hidden /><span>Explore &nbsp; ↓</span>
        </div>
        <picture className="pg-loop">
          <source media="(prefers-reduced-motion: reduce)" srcSet={page.scenes[0].image} />
          <img src={page.gif} alt={work.alt} loading="lazy" />
        </picture>
        <div className="pg-showcase" style={{ height: (135 + page.scenes.length*125)+"dvh" }}>
          <div className="pg-stage">
            {[{title:"Overview", text:page.idea, image:"", alt:""}, ...page.scenes].map((scene,i) =>
              <section key={scene.title} className="pg-scene" hidden={i !== 0}>
                <div>
                  <h2 aria-label={scene.title}>{Array.from(scene.title).map((letter,k) =>
                    <span key={k} aria-hidden style={{ "--order": k } as React.CSSProperties}>{letter}</span>)}</h2>
                  <p>{scene.text}</p>
                  {!i && <dl>
                    <div><dt>Discipline</dt><dd>Creative coding</dd></div>
                    <div><dt>Tools</dt><dd>Canvas · WebGL</dd></div>
                  </dl>}
                </div>
                {scene.image && <img src={scene.image} alt={scene.alt} />}
              </section>)}
            <div className="pg-lens" aria-hidden />
            <svg aria-hidden className="pg-crest" viewBox="0 0 100 100" preserveAspectRatio="none">
              <filter id="pg-bend" colorInterpolationFilters="sRGB">
                <feTurbulence baseFrequency=".009 .024" numOctaves="2" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="17" xChannelSelector="R" yChannelSelector="G" />
                <feGaussianBlur stdDeviation="1.25" />
              </filter>
              <polyline vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </div>
        <footer>
          <div>
            <button data-step="1" aria-label={"Next project " + next.title}><span>Next project &nbsp; ↓</span></button>
            <button data-step="-1">← &nbsp; Previous</button>
          </div>
        </footer>
      </article>
    </div>
  </div>;
}
