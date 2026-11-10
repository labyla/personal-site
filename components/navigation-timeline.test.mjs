import assert from "node:assert/strict";
import test from "node:test";
import { isMenuReturn, navigationFrame } from "./navigation-timeline.ts";
import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

test("cover completes before panels dim, and dimming never retracts the background", () => {
  assert.equal(navigationFrame("cover", 0).buildTime, 0);
  assert.equal(navigationFrame("cover", ASSEMBLY_SECONDS).buildTime, ASSEMBLY_SECONDS);
  let light = 1;
  for (let i = 0; i <= 120; i++) {
    const frame = navigationFrame("dim", i / 100);
    assert.equal(frame.buildTime, ASSEMBLY_SECONDS);
    assert.ok(frame.light <= light);
    light = frame.light;
  }
  assert.equal(light, 0);
  for (const phase of ["background"]) {
    assert.equal(navigationFrame(phase, 10).buildTime, ASSEMBLY_SECONDS);
    assert.equal(navigationFrame(phase, 10).light, 0);
  }
});
test("entry dimming shares the full content reveal window with no later fade phase", () => {
  const middle = navigationFrame("dim", 0.6);
  assert.equal(middle.light, 0.5);
  assert.equal(middle.done, false);
  assert.equal(navigationFrame("dim", 1.199).done, false);
  const end = navigationFrame("dim", 1.2);
  assert.equal(end.done, true);
  assert.equal(end.light, navigationFrame("background", 0).light);
  assert.equal(end.buildTime, navigationFrame("background", 0).buildTime);
});
test("return brightens and retracts during content fade, then continues without a geometry jump", () => {
  const start = navigationFrame("fade-out", 0);
  const end = navigationFrame("fade-out", 0.45);
  assert.equal(start.light, 0);
  assert.equal(end.light, 1);
  assert.ok(end.buildTime < start.buildTime);
  assert.equal(end.buildTime, navigationFrame("return-covered", 0).buildTime);
  assert.equal(end.buildTime, navigationFrame("uncover", 0.45).buildTime);
  assert.equal(navigationFrame("uncover", 0).buildTime, ASSEMBLY_SECONDS);
  assert.equal(navigationFrame("uncover", ASSEMBLY_SECONDS).buildTime, 0);
  assert.equal(navigationFrame("fade-out", 0.449).done, false);
  assert.equal(navigationFrame("fade-out", 0.45).done, true);
});
test("reduced motion completes travel and fades immediately but leaves background resident", () => {
  for (const phase of ["cover", "dim", "fade-out", "uncover"]) assert.equal(navigationFrame(phase, 0, true).done, true);
  assert.equal(navigationFrame("background", 0, true).done, false);
  assert.equal(navigationFrame("background", 0, true).buildTime, ASSEMBLY_SECONDS);
});

test("menu input is available throughout return, while outgoing phases stay locked", () => {
  for (const phase of ["fade-out", "return-covered", "uncover"]) assert.equal(isMenuReturn(phase), true);
  for (const phase of [undefined, "cover", "covered", "dim", "background"]) assert.equal(isMenuReturn(phase), false);
});
