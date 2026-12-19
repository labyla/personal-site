"use client";

import { useEffect, useRef } from "react";
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { carouselLayout } from "../../components/menu-carousel";
import { easeBetween } from "../../components/portfolio-navigation";
import styles from "./page.module.css";
import { optics, waves } from "./waves";

const stages = [
  ["2020 — 2022", "First steps", "I built a tiny script to sort my photos. By the end of the summer, it had a search engine."],
  ["2022 — 2024", "Building products", "I shipped a booking tool for a local studio and rewrote the calendar after watching people use it."],
  ["2024 — 2025", "Engineering at scale", "I moved live updates onto an event stream so thousands of people could follow the same match."],
  ["2025 — Present", "Beyond the code", "I started mentoring engineers and hosting a monthly workshop where we take systems apart together."],
];

export default function ExperienceLab() {
  const host = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = host.current!;
    const canvas = root.querySelector("canvas")!;
    const title = root.querySelector("h1")!;
    const blocks = root.querySelectorAll("article");
    const footer = root.querySelector("footer")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const renderer = canvas.getContext("webgl2") ? new WebGLRenderer({ canvas }) : null;
    const uniforms = {
      size: { value: new Vector2() }, card: { value: new Vector2() },
      time: { value: 0 }, reveal: { value: 0 }, travel: { value: 0 },
      camera: { value: 0 }, zoom: { value: 1 }, stretch: { value: 0 },
    };
    const material = new ShaderMaterial({
      uniforms, fragmentShader: waves,
      vertexShader: `varying vec2 positionUV;
        void main() { positionUV = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    });
    const scene = new Scene();
    const camera = new OrthographicCamera();
    const plane = new PlaneGeometry(2, 2);
    const surface = new Mesh(plane, material);
    scene.add(surface);

    // Sample one rendered frame for the spectral trails, keeping the text sharp.
    const image = new WebGLRenderTarget(1, 1, { depthBuffer: false });
    const edges = new ShaderMaterial({
      vertexShader: material.vertexShader, fragmentShader: optics,
      uniforms: { size: uniforms.size, image: { value: image.texture }, strength: { value: 0 } },
    });

    let frame = 0, last = 0, position = 0, velocity = 0, pan = 0, zoom = 1;
    function draw(now: number) {
      frame = 0;
      if (document.hidden) return;
      const dt = Math.min(.04, (now - last) / 1000);
      const target = Math.max(0, Math.min(stages.length, root.scrollTop / root.clientHeight));
      if (!last || reduced.matches) {
        position = Math.round(target);
        velocity = 0;
      } else {
        velocity += ((target - position) * 85 - velocity * 12) * dt;
        position += velocity * dt;
      }
      const travel = Math.max(0, position - 1);
      const speed = Math.min(1, Math.abs(velocity) * .32);
      const push = speed * easeBetween(0, .35, travel);
      const follow = !last || reduced.matches ? 1 : 1 - Math.exp(-dt * 8);
      pan += (travel * .6 - pan) * follow;
      zoom += (1 + push * .25 - zoom) * follow;
      last = now;
      const reveal = easeBetween(0, 1, position);
      uniforms.time.value = reduced.matches ? 0 : now / 1000;
      uniforms.reveal.value = reveal;
      uniforms.travel.value = travel;
      uniforms.stretch.value = Math.tanh(velocity * .45);
      uniforms.camera.value = pan;
      uniforms.zoom.value = zoom;
      if (renderer) {
        const strength = Math.max(speed, (zoom - 1) * 4);
        if (strength > .01) {
          edges.uniforms.strength.value = strength;
          renderer.setRenderTarget(image);
          renderer.render(scene, camera);
          renderer.setRenderTarget(null);
          surface.material = edges;
        }
        renderer.render(scene, camera);
        surface.material = material;
      }

      const current = Math.round(position);
      title.style.opacity = String(1 - easeBetween(.05, .72, position));
      title.ariaHidden = String(current !== 0);
      blocks.forEach((block, i) => {
        const offset = i + 1 - position;
        block.ariaHidden = String(current !== i + 1);
        block.style.opacity = String(1 - easeBetween(.03, .5, Math.abs(offset)));
        block.style.transform = `translateX(${offset * 38}vw)`;
      });
      const label = current ? `↑  0${current} / 04  ${current < stages.length ? "↓" : ""}` : "Прокрутка ↓";
      if (footer.textContent !== label) footer.textContent = label;
      if (!reduced.matches && (renderer || Math.abs(target - position) > .001)) schedule();
    }
    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const w = root.clientWidth, h = root.clientHeight;
      const card = carouselLayout(w, h)[0];
      uniforms.size.value.set(w, h);
      uniforms.card.value.set(card.width, card.height);
      renderer?.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer?.setSize(w, h);
      if (renderer) image.setSize(canvas.width, canvas.height);
      schedule();
    }
    resize();
    root.addEventListener("scroll", schedule);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", schedule);
      plane.dispose();
      material.dispose();
      image.dispose();
      edges.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <main className={styles.lab} ref={host} tabIndex={0}>
      <section>
        <canvas aria-hidden="true" />
        <h1>EXPERIENCE</h1>
        {stages.map(([date, title, copy]) => (
          <article key={date} lang="en" aria-hidden="true">
            <header><span>{date}</span><h2>{title}</h2></header>
            <p>{copy}</p>
          </article>
        ))}
        <footer>Прокрутка ↓</footer>
      </section>
      <div className={styles.start} aria-hidden="true" />
      {stages.map(([date]) => <div key={date} className={styles.stop} aria-hidden="true" />)}
    </main>
  );
}
