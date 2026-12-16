import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_SNAP_IDLE_MS, CHAPTER_SNAP_SECONDS, CHAPTER_WHEEL_SECONDS, chapterScrollStop, chapterSnapEasing, chapterSnapTarget, chapterWheelEasing, portfolioFlow, portfolioVisibility, sectionFromHash, sectionScrollTarget } from "./portfolio-navigation.ts";
import { chapterScrollIntent, restorePortfolioScroll, stepChapterScroll } from "./portfolio-navigation.ts";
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

test("the ribbon poses blend independently of the content wave in both directions", () => {
  const distance = 3200;
  const points = [0, 200, 400, 600, 800, 1200, 1600, 2000, 2400, 2800, 3200];
  const frames = points.map(top => portfolioFlow(top, distance));
  assert.deepEqual([...points].reverse().map(top => portfolioFlow(top, distance)), [...frames].reverse());
  assert.deepEqual(frames.slice(0, 5).map(frame => frame.blend), [0, 0.15625, 0.5, 0.84375, 0]);
  assert.equal(frames[2].progress, 0.5);
  assert.equal(frames.at(-1).blend, 1);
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
  assert.equal(chapterSnapTarget(199, 3200), 0);
  assert.equal(chapterSnapTarget(400, 3200), undefined);
  assert.equal(chapterSnapTarget(601, 3200), 800);
  assert.equal(chapterSnapTarget(800, 3200), undefined);
});

test("gallery has a reversible stop after Projects without shifting public anchor identities", () => {
  const distance = 3200;
  assert.deepEqual([0, 1, 2, 3].map(index => chapterScrollStop(index, distance)), [0, 800, 2400, 3200]);
  const points = [800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400];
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
  assert.equal(chapterSnapTarget(1100, distance), 800);
  assert.equal(chapterSnapTarget(1300, distance), 1600);
  assert.equal(chapterSnapTarget(1800, distance), 1600);
  assert.equal(chapterSnapTarget(2200, distance), 2400);
});

test("the front takes the destination color in either scroll direction", () => {
  for (const [top, forward, backward] of [[400, 1, 0], [1200, 1, 1], [2000, 2, 1], [2800, 3, 2]]) {
    assert.equal(portfolioFlow(top, 3200).waveTarget, forward);
    assert.equal(portfolioFlow(top, 3200, true).waveTarget, backward);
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
  for (const stops of [[0, 800, 1600, 2400, 3200], [0, 1601, 3201, 4802, 6402]]) {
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
  assert.equal(chapterScrollIntent(-20, 800, 500, 3200), 480);
  assert.equal(chapterScrollIntent(20, 800, 950, 3200), 970);
  assert.equal(chapterScrollIntent(20, 650, 500, 3200), 670);
});
