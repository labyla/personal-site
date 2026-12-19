import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_SNAP_IDLE_MS, CHAPTER_SNAP_SECONDS, CHAPTER_WHEEL_SECONDS, chapterScrollStop, chapterSnapEasing, chapterSnapTarget, chapterWheelEasing, portfolioFlow, portfolioVisibility, sectionFromHash, sectionScrollTarget } from "./portfolio-navigation.ts";
import { aboutFrame, chapterBeamEdge, opposingBeamEdge, chapterScrollIntent, restorePortfolioScroll, stepChapterScroll } from "./portfolio-navigation.ts";
import { PROJECT_STUDIES, projectStudyOrder } from "./project-studies-data.ts";
import { studyEntryPose, studyNeighbourDrop, studyPortraitHeight } from "./project-study-entry.ts";
import { projectBookFrame, projectBookOrders } from "./project-book-motion.ts";

test("project leaves assemble once and then change depth without flying out", () => {
  const orders = projectBookOrders(4);
  assert.deepEqual(orders, [[0, 1, 2, 3], [1, 0, 2, 3], [2, 1, 0, 3], [3, 2, 1, 0]]);
  const read = (step, phase) => projectBookFrame((step + phase) / orders.length, orders);
  assert.ok(read(0, 0).every(leaf => leaf.flight === 1));
  assert.ok(read(0, 0.12).every((leaf, index, leaves) => index === 0 || leaf.flight < leaves[index - 1].flight));
  assert.ok(Math.abs(read(0, 0.17)[3].flight - 0.125) < 1e-12);
  assert.ok(read(0, 0.43)[0].front < 1);
  assert.equal(read(0, 0.45)[0].front, 1);
  const overlap = read(1, 0.40);
  assert.ok(Math.abs(overlap[0].slot - 0.5) < 1e-12);
  assert.ok(Math.abs(overlap[1].slot - 0.5) < 1e-12);
  assert.ok(Math.abs(overlap[0].front - 0.5) < 1e-12);
  for (let step = 0; step < orders.length; step++) {
    const resting = read(step, 0.96);
    assert.deepEqual(resting.toSorted((a, b) => a.slot - b.slot).map(leaf => leaf.index), orders[step]);
    assert.equal(resting.filter(leaf => leaf.front === 1).length, 1);
    assert.ok(resting.every(leaf => leaf.flight === 0));
  }
  const points = Array.from({ length: 201 }, (_, index) => index / 200);
  const frames = points.map(progress => projectBookFrame(progress, orders));
  assert.deepEqual([...points].reverse().map(progress => projectBookFrame(progress, orders)), [...frames].reverse());
  for (const [index, frame] of frames.entries()) {
    assert.equal(new Set(frame.map(leaf => leaf.index)).size, 4);
    if (points[index] >= 0.25) assert.ok(frame.every(leaf => leaf.flight === 0));
  }
});

test("a large scroll target traverses banners and the project book at a capped pace in either direction", () => {
  const ranges = [{ start: 100, end: 900 }, { start: 1200, end: 2000 }, { start: 2100, end: 4532 }];
  for (const [start, target] of [[0, 4800], [4800, 0], [100, 543.17]]) {
    let position = start;
    const visited = new Set([start]);
    for (let i = 0; i < 1500 && position !== target; i++) {
      const next = stepChapterScroll(position, target, 1 / 60, 800, ranges);
      assert.ok(start < target ? next >= position && next <= target : next <= position && next >= target);
      if (ranges.some(range => Math.min(position, next) < range.end && Math.max(position, next) > range.start)) {
        assert.ok(Math.abs(next - position) <= 800 / 3.2 / 60 + 1e-8);
      }
      position = next;
      visited.add(next);
    }
    assert.equal(position, target);
    if (start === 0 || target === 0) {
      for (const range of ranges) assert.ok(visited.has(range.start) && visited.has(range.end));
    }
  }
});

test("continuous scroll input advances the project book every frame within the shared cap", () => {
  const height = 800;
  const range = { start: 0, end: height * 3.04 };
  for (const direction of [1, -1]) {
    let position = direction > 0 ? range.start : range.end;
    let target = position;
    for (let i = 0; i < 120; i++) {
      if (i % 4 === 0) target = sectionScrollTarget(target + direction * 120, range.end);
      const next = stepChapterScroll(position, target, 1 / 60, height, [range]);
      const travel = (next - position) * direction;
      assert.ok(travel > 0 && travel <= height / 3.2 / 60 + 1e-8);
      position = next;
    }
  }
});

test("the four public fragments resolve to the original carousel order", () => {
  assert.deepEqual(["#about", "#projects", "#experience", "#contact"].map(sectionFromHash), [0, 1, 2, 3]);
  assert.equal(sectionFromHash(""), -1);
  assert.equal(sectionFromHash("#missing"), -1);
});

test("full-viewport chapter banners align to the viewport origin", () => {
  assert.equal(sectionScrollTarget(920, 3000), 920);
  assert.equal(sectionScrollTarget(70, 3000), 70);
  assert.equal(sectionScrollTarget(-24, 3000), 0);
  assert.equal(sectionScrollTarget(4200, 3000), 3000);
});

test("absorption switches blocks at the centre of each light pass and ends before Projects", () => {
  for (let i = 0; i < 3; i++) {
    assert.equal(aboutFrame(i + .25, false).copyIndex, i - 1);
    assert.equal(aboutFrame(i + .25, false).sweep, -.5);
    const centre = aboutFrame(i + .5, false);
    assert.equal(centre.sweep, 0);
    assert.equal(centre.lightPhase, i + .5);
    assert.equal(centre.copyIndex, i);
    assert.equal(aboutFrame(i + .75, false).copyIndex, i);
    assert.equal(aboutFrame(i + .75, false).sweep, .5);
    assert.equal(aboutFrame(i + .75, true).sweep, -1);
  }
  assert.equal(aboutFrame(3.43, false).copyIndex, 2);
  assert.equal(aboutFrame(3.44, false).copyIndex, -1);
});

test("beam cores turn inside both edges without jumping at reading stops", () => {
  for (const aspect of [390 / 844, 1, 16 / 9, 21 / 9]) {
    const edge = phase => chapterBeamEdge(aboutFrame(phase, false), aspect);
    for (const stop of [1, 2, 3]) {
      assert.ok(edge(stop) > .3);
      assert.ok(edge(stop) + .04 + .061 / Math.sqrt(aspect) <= .5 + 1e-12);
      assert.ok(Math.abs(edge(stop) - edge(stop - .001)) < .00001);
      assert.ok(Math.abs(edge(stop) - edge(stop + .001)) < .00001);
      assert.equal(edge(stop - .5), 0);
    }
    assert.equal(edge(3.44), 0);
  }
});

test("one continuous light field covers every reading stop and handoff", () => {
  assert.equal(opposingBeamEdge(.5), 0);
  assert.equal(aboutFrame(0, false).beamMix, 0);
  for (const phase of [.1, .5, .92, 1, 1.5, 2, 2.5, 3, 3.44]) {
    assert.equal(aboutFrame(phase, false).beamMix, 1);
  }
  assert.ok(Math.abs(aboutFrame(3.687, false).beamMix - .5) < 1e-12);
  assert.equal(aboutFrame(4, false).beamMix, 0);
});

test("the last caption clears before ABOUT ME returns from the centre", () => {
  for (const phase of [3, 3.11, 3.22, 3.33, 3.439]) {
    const frame = aboutFrame(phase, false);
    assert.ok(Math.abs(frame.lightPhase - (4 + frame.sweep)) < 1e-12);
    assert.equal(frame.surfacing, false);
    assert.equal(frame.copyIndex, 2);
  }
  for (const rise of [0, .1, .25, .5, .75, .9, 1]) {
    const frame = aboutFrame(3.44 + .26 * rise, false);
    assert.equal(frame.copyIndex, -1);
    assert.ok(Math.abs(frame.lightPhase - (1 - rise)) < 1e-12);
    assert.ok(Math.abs(frame.sweep + rise) < 1e-12);
    assert.equal(frame.surfacing, rise < 1);
  }
});

test("the reversible Projects wave starts only after ABOUT ME is fully restored", () => {
  for (let top = 2400; top <= 3200; top += 8) {
    const forward = portfolioFlow(top, 5600);
    const reverse = portfolioFlow(top, 5600, true);
    const expected = top === 3200 ? 0 : Math.max(0, (top - 2960) / 240);
    assert.ok(Math.abs(forward.waveProgress - expected) < 1e-12);
    assert.equal(reverse.waveProgress, forward.waveProgress);
    if (top >= 2960) {
      const frame = aboutFrame(forward.about, false);
      assert.equal(frame.beamMix, 0);
      assert.equal(frame.copyIndex, -1);
    }
    assert.deepEqual(aboutFrame(forward.about, false), aboutFrame(reverse.about, false));
  }
  assert.ok(portfolioFlow(4400, 5600).waveProgress > 0);
  assert.ok(portfolioFlow(5200, 5600).waveProgress > 0);
});

test("reduced motion holds each text and its background at the nearest stop", () => {
  for (const phase of [.2, .8, 1.4, 1.7, 2.8, 3.6]) {
    assert.deepEqual(aboutFrame(phase, true), aboutFrame(Math.round(phase), false));
  }
});

test("three reversible About stops keep the About palette until the Projects exit", () => {
  const distance = 5600;
  const points = [0, 800, 1600, 2400, 2600, 2800, 3000, 3200];
  const frames = points.map(top => portfolioFlow(top, distance));
  assert.deepEqual([...points].reverse().map(top => portfolioFlow(top, distance)), [...frames].reverse());
  assert.deepEqual(frames.map(f => f.about), [0, 1, 2, 3, 3.25, 3.5, 3.75, 0]);
  assert.deepEqual(frames.map(f => f.blend), [0, 0, 0, 0, .15625, .5, .84375, 0]);
  assert.ok(frames.slice(0, 4).every(f => f.section === 0 && f.waveProgress === 0));
  for (const stop of [800, 1600, 2400]) {
    assert.equal(chapterSnapTarget(stop - 350, distance), stop);
    assert.equal(chapterSnapTarget(stop + 350, distance), stop);
  }
  for (const extent of [distance, 2161, 1267]) {
    for (let index = 0; index < 4; index++) {
      const stop = chapterScrollStop(index, extent);
      for (const offset of [stop - 0.2, stop, stop + 0.2]) {
        const layer = portfolioFlow(offset, extent);
        assert.equal(layer.section, index);
        assert.equal(layer.position, index);
        assert.equal(layer.progress === 0 || layer.progress === 1, true);
      }
    }
  }
});

test("wheel easing and settling use the reference timing and leave the middle alone", () => {
  assert.equal(CHAPTER_WHEEL_SECONDS, 1.15);
  assert.ok(Math.abs(chapterWheelEasing(0.5) - 0.96975) < 1e-12);
  assert.equal(chapterWheelEasing(1), 1);
  assert.equal(CHAPTER_SNAP_IDLE_MS, 380);
  assert.equal(CHAPTER_SNAP_SECONDS, 1.1);
  assert.equal(chapterSnapEasing(0), 0);
  assert.equal(chapterSnapEasing(0.5), 0.9375);
  assert.equal(chapterSnapEasing(1), 1);
  assert.equal(chapterSnapTarget(4999, 5600), 4800);
  assert.equal(chapterSnapTarget(5200, 5600), undefined);
  assert.equal(chapterSnapTarget(5401, 5600), 5600);
  assert.equal(chapterSnapTarget(5600, 5600), undefined);
});

test("gallery has a reversible stop after Projects without shifting public anchor identities", () => {
  const distance = 5600;
  assert.deepEqual([0, 1, 2, 3].map(index => chapterScrollStop(index, distance)), [0, 3200, 4800, 5600]);
  const points = [3200, 3400, 3600, 3800, 4000, 4200, 4400, 4600, 4800];
  for (const backward of [false, true]) {
    const frames = points.map(top => portfolioFlow(top, distance, backward));
    assert.deepEqual(frames.map(f => f.gallery), [0, .25, .5, .75, 1, .75, .5, .25, 0]);
    assert.ok(frames.slice(0, 5).every(f => f.section === 1 && f.waveProgress === 0));
    assert.ok(frames.slice(4, 8).every(f => f.lower === 1 && f.upper === 2));
    assert.ok(frames[6].waveProgress > 0 && frames[6].waveProgress < frames[7].waveProgress);
    assert.ok(frames[7].waveProgress < 1 && frames[7].gallery > 0);
    assert.equal(frames.at(-1).section, 2);
    assert.equal(frames.at(-1).position, 2);
  }
  assert.equal(chapterSnapTarget(3500, distance), 3200);
  assert.equal(chapterSnapTarget(3700, distance), 4000);
  assert.equal(chapterSnapTarget(4200, distance), 4000);
  assert.equal(chapterSnapTarget(4600, distance), 4800);
});

test("the front takes the destination color in either scroll direction", () => {
  for (const [top, forward, backward] of [[2800, 1, 0], [3600, 1, 1], [4400, 2, 1], [5200, 3, 2]]) {
    assert.equal(portfolioFlow(top, 5600).waveTarget, forward);
    assert.equal(portfolioFlow(top, 5600, true).waveTarget, backward);
  }
});

test("the section stays hidden during dismissal and the root history entry shows the carousel", () => {
  assert.deepEqual(portfolioVisibility(1, "dismiss", true), { contentVisible: false, menuVisible: true });
  assert.deepEqual(portfolioVisibility(1, "assemble", true), { contentVisible: true, menuVisible: false });
  assert.deepEqual(portfolioVisibility(1, "settle", true), { contentVisible: true, menuVisible: false });
  assert.deepEqual(portfolioVisibility(-1, "background", true), { contentVisible: false, menuVisible: true });
  assert.deepEqual(portfolioVisibility(1, "background", false), { contentVisible: true, menuVisible: false });
});

test("history preserves the relative chapter position after a resize", () => {
  assert.equal(restorePortfolioScroll({ top: 800, distance: 2400 }, 4800), 1600);
  assert.equal(restorePortfolioScroll({ top: 0, distance: 0 }, 2400), 0);
});

test("the inactive gallery retains its study order and portrait poses", () => {
  assert.deepEqual(projectStudyOrder(2).map(index => PROJECT_STUDIES[index].title), ["Veil", "Prism", "Orbit", "Drift"]);
  assert.deepEqual(studyEntryPose(0), { grow: 0, lens: 1, rowPortrait: 1, studyPortrait: 0 });
  for (const progress of [0.1, 0.25, 0.5, 0.9]) {
    assert.ok(studyEntryPose(progress).grow > 0);
    assert.ok(studyNeighbourDrop(progress, 1) >= studyNeighbourDrop(progress, 2));
  }
  for (let i = 0; i <= 100; i++) {
    const pose = studyEntryPose(i / 100);
    if (pose.rowPortrait < 1) {
      assert.equal(pose.grow, 1);
      assert.equal(pose.studyPortrait, 1);
      assert.equal(pose.lens, 0);
    }
  }
  assert.ok(studyNeighbourDrop(.5, 1) > studyNeighbourDrop(.5, 3));
  assert.equal(studyNeighbourDrop(1, 4), 1);
  assert.deepEqual(studyEntryPose(1), { grow: 1, lens: 0, rowPortrait: 0, studyPortrait: 1 });
  assert.equal(studyPortraitHeight(390, 844), 331.5);
});

test("continuous input discards overshoot until arrival and then accepts only the new delta", () => {
  for (const stops of [[0, 800, 1600, 2400, 3200, 4000, 4800, 5600], [0, 915, 1829, 2744, 3658, 4573, 5487, 6402]]) {
    const distance = stops.at(-1);
    for (const direction of [1, -1]) {
      const path = direction > 0 ? stops : stops.toReversed();
      for (let i = 1; i < path.length; i++) {
        const start = path[i - 1], stop = path[i];
        const target = chapterScrollIntent(direction * 30000, start, start, distance);
        assert.equal(target, stop);
        assert.equal(chapterScrollIntent(direction * 30000, target, stop - direction * 2, distance), stop);
        const next = i === path.length - 1 ? stop : stop + direction * 18;
        assert.equal(chapterScrollIntent(direction * 18, target, stop, distance), next);
        assert.equal(chapterScrollIntent(direction * 18, target, stop - direction * .25, distance), next);
      }
    }
  }
});

test("reversing direction cancels the old target immediately", () => {
  assert.equal(chapterScrollIntent(-20, 800, 500, 5600), 480);
  assert.equal(chapterScrollIntent(20, 800, 950, 5600), 970);
  assert.equal(chapterScrollIntent(20, 650, 500, 5600), 670);
});
