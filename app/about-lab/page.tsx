"use client";

import { useEffect, useRef, useState } from "react";
import { CanvasTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";
import { aboutCopy } from "../../components/about-copy";
import { carouselLayout } from "../../components/menu-carousel";
import { easeBetween } from "../../components/portfolio-navigation";
import styles from "./page.module.css";
import { waves } from "./waves";
import { paintCopy } from "../../components/about-lettering";

const variants = ["Обратная проявка", "Поглощение", "Погружение", "Эрозия", "Разделение", "Передача энергии"];

const absorption = variants.indexOf("Поглощение");
const steps = aboutCopy.length + 1;

export default function AboutLab() {
  const [mode, setMode] = useState(absorption);
  const scroll = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const counter = useRef<HTMLElement>(null);
  const changeVariant = useRef((index: number) => {});

  useEffect(() => {
    const host = scroll.current!;
    const surface = canvas.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const renderer = surface.getContext("webgl2") ? new WebGLRenderer({ canvas: surface }) : null;
    const blocks = Array.from(host.querySelectorAll<HTMLElement>(".about-copy"));
    const textures: CanvasTexture[] = [];
    const uniforms = {
      progress: { value: 0 }, time: { value: 0 }, mode: { value: absorption },
      scale: { value: new Vector2() }, aspect: { value: 1 },
      titleScale: { value: new Vector2() }, split: { value: 0 },
      ink: { value: null as CanvasTexture | null }, inkScale: { value: new Vector2() },
    };
    const material = new ShaderMaterial({
      uniforms, fragmentShader: waves,
      vertexShader: `varying vec2 positionUV;
        void main() { positionUV = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    });
    const scene = new Scene();
    const camera = new OrthographicCamera();
    const plane = new PlaneGeometry(2, 2);
    scene.add(new Mesh(plane, material));

    let frame = 0;
    let target = 0;
    let lastTime = 0;
    function draw(now: number) {
      frame = 0;
      if (document.hidden) return;
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      const p = uniforms.progress.value;
      const delta = target - p;
      if (Math.abs(delta) > .0001) {
        // Dampen wheel ticks and limit the speed of full-page jumps.
        const distance = Math.min(Math.abs(delta) * (1 - Math.exp(-dt / 125)), dt / 550);
        show(p + Math.sign(delta) * distance);
      } else if (p !== target) {
        show(target);
      }
      uniforms.time.value = reduced.matches ? 0 : now / 1000;
      renderer?.render(scene, camera);
      if (!reduced.matches && renderer) frame = requestAnimationFrame(draw);
    }
    function update() {
      const ratio = Math.max(0, Math.min(1, host.scrollTop / (host.scrollHeight - host.clientHeight)));
      const position = ratio * steps;
      target = reduced.matches ? Math.round(position) : position;
      if (reduced.matches || !renderer || !lastTime || document.hidden) show(target);
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function show(p: number) {
      const current = Math.round(p);
      uniforms.progress.value = p;
      uniforms.ink.value = textures[Math.min(current, blocks.length)];
      title.current!.style.opacity = renderer ? "0" : String(1 - easeBetween(.03, .38, p));
      title.current!.ariaHidden = String(current !== 0);
      blocks.forEach((block, i) => {
        block.ariaHidden = String(current !== i + 1);
        if (!renderer) block.style.opacity = String(easeBetween(.5, .95, 1 - Math.abs(p - i - 1)));
      });
      const label = current === steps ? "↑ Назад" : current ? `↑  ${current} / ${blocks.length}  ↓` : "↑ Прокрутка ↓";
      if (counter.current!.textContent !== label) counter.current!.textContent = label;
      host.style.setProperty("--progress", String(p / steps));
    }
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      const card = carouselLayout(w, h)[0];
      uniforms.scale.value.set(card.width / w, card.height / h);
      uniforms.aspect.value = w / h;
      if (renderer) {
        const heading = title.current!;
        const gap = document.createRange();
        gap.setStart(heading.firstChild!, 5);
        gap.setEnd(heading.firstChild!, 6);
        const space = gap.getBoundingClientRect();
        uniforms.split.value = (space.left + space.width / 2) / w - .5;
        [heading, ...blocks].forEach((block, i) => {
          const lettering = document.createElement("canvas");
          const [width, height] = paintCopy(lettering, block, Math.min(devicePixelRatio, 2));
          const scale = i === 0 ? uniforms.titleScale : uniforms.inkScale;
          scale.value.set(w / width, h / height);
          textures[i]?.dispose();
          textures[i] = new CanvasTexture(lettering);
        });
      }
      renderer?.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer?.setSize(w, h);
      lastTime = 0;
      update();
    }
    changeVariant.current = index => {
      uniforms.mode.value = index;
      update();
    };
    resize();
    host.addEventListener("scroll", update);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      host.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      textures.forEach(texture => texture.dispose());
      plane.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <main ref={scroll} className={styles.lab} tabIndex={0}>
      <section>
        <canvas ref={canvas} aria-hidden="true" />
        <h1 ref={title}>ABOUT ME</h1>
        {aboutCopy.map(([heading, text]) => (
          <div className="about-copy" key={heading} style={{ opacity: 0 }} lang="en">
            <h3>{heading}</h3>
            <p>{text}</p>
          </div>
        ))}
        <footer ref={counter}>↑ Прокрутка ↓</footer>
      </section>
      {aboutCopy.map(([heading]) => <div key={heading} className={styles.stop} aria-hidden="true" />)}
      <div className={styles.stop} aria-hidden="true" />
      <div className={styles.controls} role="group" aria-label="Исчезновение ABOUT ME">
        {variants.map((label, index) => (
          <button key={label} aria-pressed={mode === index} onClick={() => {
            changeVariant.current(index);
            setMode(index);
          }}>{label}</button>
        ))}
      </div>
    </main>
  );
}
