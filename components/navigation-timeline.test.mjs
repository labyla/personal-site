import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_ASSEMBLY_SECONDS, CHAPTER_SETTLE_SECONDS, MENU_FADE_SECONDS, menuDismissOpacity, navigationFrame } from "./navigation-timeline.ts";
import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

test("the carousel fades smoothly before the glass and title assemble", () => {
  assert.equal(menuDismissOpacity(0), 1);
  assert.ok(menuDismissOpacity(MENU_FADE_SECONDS / 4) > 0.75);
  assert.equal(menuDismissOpacity(MENU_FADE_SECONDS / 2), 0.5);
  assert.equal(menuDismissOpacity(MENU_FADE_SECONDS), 0);
  assert.equal(menuDismissOpacity(0, true), 0);
});

test("the assembly starts as soon as the carousel fades", () => {
  const opening = navigationFrame("dismiss", 0);
  assert.equal(opening.surfaceOpacity, 0);
  assert.equal(navigationFrame("dismiss", MENU_FADE_SECONDS / 2).done, false);
  assert.equal(navigationFrame("dismiss", MENU_FADE_SECONDS).done, true);
  const assembly = navigationFrame("assemble", 0);
  assert.equal(assembly.buildTime, 0);
  assert.equal(assembly.surfaceOpacity, 0);
});
test("the glass assembles at full light before it dims in place", () => {
  const assembled = navigationFrame("assemble", CHAPTER_ASSEMBLY_SECONDS);
  assert.equal(navigationFrame("assemble", ASSEMBLY_SECONDS).done, false);
  const halfway = navigationFrame("assemble", CHAPTER_ASSEMBLY_SECONDS / 2);
  assert.equal(halfway.assemblyLight, 1);
  assert.equal(halfway.buildTime, ASSEMBLY_SECONDS / 2);
  assert.equal(assembled.done, true);
  assert.equal(assembled.assemblyLight, 1);
  assert.equal(assembled.surfaceOpacity, 1);
  const settle = navigationFrame("settle", 0);
  assert.equal(settle.assemblyLight, assembled.assemblyLight);
  assert.equal(settle.buildTime, assembled.buildTime);
  const middle = navigationFrame("settle", CHAPTER_SETTLE_SECONDS / 2);
  assert.equal(middle.assemblyLight, 0.5);
  assert.equal(middle.surfaceOpacity, 1);
  const end = navigationFrame("settle", CHAPTER_SETTLE_SECONDS);
  const reading = navigationFrame("background", 0);
  assert.equal(end.done, true);
  assert.equal(end.assemblyLight, reading.assemblyLight);
  assert.equal(end.buildTime, reading.buildTime);
});
test("reduced motion completes travel and fades immediately but leaves background resident", () => {
  for (const phase of ["dismiss", "assemble", "settle"]) {
    const frame = navigationFrame(phase, 0, true);
    assert.equal(frame.done, true);
    assert.equal(frame.assemblyLight, 0);
  }
  assert.equal(navigationFrame("background", 0, true).done, false);
  assert.equal(navigationFrame("background", 0, true).buildTime, ASSEMBLY_SECONDS);
});
