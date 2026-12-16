import test from "node:test";
import assert from "node:assert/strict";
import { PROJECT_STUDIES, STUDY_PAGES } from "./project-studies-data.ts";
import {
  edgeImpulse, projectScroll, sceneFrame, focusFrame, focusPoint, followDrag, hit, nearest, sameSlot, sheetLayout, sheetPoint, slotAt,
} from "./project-sheet.ts";

const layout = sheetLayout(1680, 1050);
const origin = { x: 0, y: 0 };
const views = [layout, sheetLayout(390, 844), sheetLayout(844, 390)];

test("picking follows the lens at the screen edge and excludes gaps and corners", () => {
  const pointer = { x: 780, y: -365 };
  const sample = sheetPoint(pointer, layout);
  const target = focusPoint(slotAt(2, -1));
  const pick = (u, v) => hit(pointer, {
    x: target.x + (u - sample.x) / layout.dx,
    y: target.y + (v - sample.y) / layout.dy,
  }, layout);
  const half = layout.detail / 2;
  assert.deepEqual(pick(half-1, 0), slotAt(2, -1));
  assert.equal(pick(half+3, 0), null);
  assert.equal(pick(half-1, half*4/3-1), null);
});

test("diagonal repeats preserve the artwork and nearest copy", () => {
  for (let i = 0; i < 4; i++) {
    const card = nearest(i, { x: -56, y: 40 }, layout);
    const original = nearest(i, origin, layout);
    assert.deepEqual(card, slotAt(original.col - 56, original.row + 40));
    assert.equal(card.index, i);
  }
});

test("opening keeps the central edge midpoints fixed with a slight bend near corners", () => {
  const tile = slotAt(-5, 3);
  for (const view of views) {
    assert.ok(sameSlot(hit(origin, focusPoint(tile), view), tile));
    const half = view.detail / 2;
    for (const sign of [-1, 1]) {
      assert.equal(sheetPoint({ x: sign*half, y: 0 }, view).x, sign*half);
      assert.equal(sheetPoint({ x: 0, y: sign*half*4/3 }, view).y, sign*half*4/3);
    }
    const corner = sheetPoint({ x: half, y: half*4/3 }, view);
    assert.ok(corner.x > half && corner.x < half * 1.04);
  }
});

test("staggered portraits preserve 3:4 dimensions across viewport sizes", () => {
  for (const view of views) {
    const gap = view.dx - view.detail;
    assert.ok(Math.abs((view.dy-gap)/view.detail - 4/3) < 1e-10);
    for (let i = -10; i <= 10; i++) {
      const tile = slotAt(i, i + 1);
      const focus = focusPoint(tile);
      assert.notEqual(focus.y, focusPoint(slotAt(i+1, i+1)).y);
      assert.ok(sameSlot(hit(origin, focus, view), tile));
      assert.ok(sameSlot(nearest(null, focus, view), tile));
    }
  }
});

test("focus accelerates and can change target without a jump in position or velocity", () => {
  const target = { x: 2, y: -1 };
  const path = t => focusFrame(origin, origin, target, t);
  assert.deepEqual(path(0).velocity, origin);
  assert.ok(path(.25).position.x < .5);
  const mid = path(.5);
  assert.deepEqual(mid.position, { x: 1, y: -.5 });
  const redirect = t => focusFrame(mid.position, mid.velocity, origin, t);
  assert.deepEqual(redirect(0), mid);
  assert.deepEqual(redirect(1).position, origin);
  assert.equal(Math.hypot(...Object.values(redirect(1).velocity)), 0);
});

test("drag lags behind the pointer equally at 60 and 120 Hz", () => {
  const target = { x: -2, y: 3 };
  function after100ms(frames) {
    let point = origin;
    for (let i = 0; i < frames; i++) point = followDrag(point, target, 100 / frames);
    return point;
  }
  const a = after100ms(6), b = after100ms(12);
  assert.ok(a.x > -2 && a.x < -1 && a.y > 1 && a.y < 3);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-10);
});

test("release over paper snaps to the closest center", () => {
  const position = { x: .51, y: focusPoint(slotAt(1, 0)).y };
  assert.equal(hit(origin, position, layout), null);
  assert.equal(nearest(null, position, layout).col, 1);
});

test("centering eases acceleration in and out at the endpoints", () => {
  const at = t => focusFrame(origin, origin, { x: 1, y: 0 }, t).velocity.x;
  assert.ok(at(.001) < .00004 && at(.999) < .00004);
});

test("rapid retargets preserve incoming velocity and ease the final stop", () => {
  const incoming = { x: 2, y: -3 };
  const path = t => focusFrame(origin, incoming, { x: -1, y: 1 }, t);
  assert.deepEqual(path(0).velocity, incoming);
  assert.ok(Math.abs(path(.001).velocity.y - incoming.y) < .0003);
  assert.ok(Math.abs(path(.999).velocity.x) < .00004);
  assert.deepEqual(path(1).position, { x: -1, y: 1 });
});

test("diagonal drag keeps the grabbed point on its original tile across the lens", () => {
  for (const view of views) {
    const start = { x: -view.width*.43, y: view.height*.36 };
    const from = sheetPoint(start, view);
    const focus = focusPoint(slotAt(0,0));
    const target = { x: focus.x-from.x/view.dx, y: focus.y-from.y/view.dy };
    for (let i = 0; i <= 40; i++) {
      const p = { x: start.x*(1-i/20), y: start.y*(1-i/20) };
      const to = sheetPoint(p, view);
      const position = {
        x: target.x + (from.x-to.x)/view.dx,
        y: target.y + (from.y-to.y)/view.dy,
      };
      assert.deepEqual(hit(p, position, view), slotAt(0,0));
    }
  }
});

test("opening impulse flexes inward, rebounds and settles before the wave clears", () => {
  assert.equal(edgeImpulse(0), 0);
  assert.ok(edgeImpulse(100) > 0);
  assert.ok(edgeImpulse(225) < 0);
  assert.ok(edgeImpulse(350) > 0 && edgeImpulse(350) < -edgeImpulse(225));
  assert.equal(edgeImpulse(500), 0);
  assert.equal(edgeImpulse(1000), 0);
});

test("every project has a journal and a centered return slot on each layout", () => {
  for (const [index, work] of PROJECT_STUDIES.entries()) {
    const page = STUDY_PAGES[work.title];
    assert.ok(page.idea.trim() && page.scenes.length && page.scenes.every(s => s.text.trim() && s.image));
    for (const view of views) {
      const slot = nearest(index, focusPoint(slotAt(3, -2)), view);
      assert.equal(hit(origin, focusPoint(slot), view).index, index);
    }
  }
});

test("the project reveal reverses and hands off only at the end", () => {
  for (const {height: h} of views) {
    const at = n => projectScroll(n*h, h, 7*h);
    assert.deepEqual(at(0), { reading: 0, arrival: 0, complete: false });
    assert.equal(at(1).reading, 1);
    assert.equal(at(4).arrival, 0);
    assert.ok(at(5).arrival > 0 && !at(5).complete);
    assert.deepEqual(at(6), { reading: 1, arrival: 1, complete: true });
    assert.equal(at(.5).reading, .5);
  }
});

test("the whole scene shares a reversible sweep with reading stops", () => {
  for (const {scenes} of Object.values(STUDY_PAGES)) {
    const frame = step => sceneFrame(step, scenes.length + 1, false);
    for (let i = 0; i < scenes.length; i++) {
      assert.deepEqual(frame(i+.2), {from:i, phase:0});
      assert.ok(Math.abs(frame(i+.5).phase-.5) < 1e-6);
      assert.deepEqual(frame(i+.8), {from:i, phase:1});
      assert.equal(sceneFrame(i+.6, scenes.length+1, true).phase, 1);
      assert.equal(sceneFrame(i+.4, scenes.length+1, true).phase, 0);
    }
    assert.deepEqual(frame(99), {from:scenes.length, phase:0});
  }
});
