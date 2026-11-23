import assert from "node:assert/strict";
import test from "node:test";
import { portfolioFlow, portfolioVisibility, sectionFromHash, sectionScrollTarget } from "./portfolio-navigation.ts";

test("the four public fragments resolve to the original carousel order", () => {
  assert.deepEqual(["#about", "#projects", "#experience", "#contact"].map(sectionFromHash), [0, 1, 2, 3]);
  assert.equal(sectionFromHash(""), -1);
  assert.equal(sectionFromHash("#missing"), -1);
});

test("anchor destinations clear the sticky navigation and clamp to the scroll range", () => {
  assert.equal(sectionScrollTarget(920, 70, 3000), 834);
  assert.equal(sectionScrollTarget(24, 70, 3000), 0);
  assert.equal(sectionScrollTarget(4200, 70, 3000), 3000);
});

test("one scroll coordinate gives a continuous reversible palette across the chapters", () => {
  const starts = [70, 1000, 2100, 3200];
  const points = [0, 600, 700, 760, 920, 1200, 1850, 2100, 3000, 3600];
  const frames = points.map(top => portfolioFlow(top, 800, starts));
  assert.deepEqual([...points].reverse().map(top => portfolioFlow(top, 800, starts)), [...frames].reverse());
  for (let i = 1; i < frames.length; i++) assert.ok(frames[i].position >= frames[i - 1].position);
  assert.equal(frames[0].position, 0);
  assert.equal(frames[3].position, 0.5);
  assert.equal(frames[3].section, 1);
  assert.equal(frames[3].separation, 1);
  assert.equal(frames.at(-1).position, 3);
  assert.equal(frames.at(-1).separation, 0);
});

test("the section stays hidden under the cover and the menu reappears during return", () => {
  assert.deepEqual(portfolioVisibility(1, "cover", true), { contentVisible: false, menuVisible: true });
  assert.deepEqual(portfolioVisibility(1, "dim", true), { contentVisible: true, menuVisible: false });
  assert.deepEqual(portfolioVisibility(-1, "fade-out", true), { contentVisible: true, menuVisible: true });
  assert.deepEqual(portfolioVisibility(-1, "uncover", true), { contentVisible: false, menuVisible: true });
  assert.deepEqual(portfolioVisibility(1, "background", false), { contentVisible: true, menuVisible: false });
});
