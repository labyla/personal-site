import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_TITLE_SECONDS, MENU_DISMISS_SECONDS, navigationFrame } from "./navigation-timeline.ts";
import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

test("the carousel clears before the title, and the title completes before the glass arrives", () => {
  const dismissed = navigationFrame("dismiss", MENU_DISMISS_SECONDS);
  assert.equal(dismissed.done, true);
  assert.equal(dismissed.bannerOpacity, 0);
  assert.equal(dismissed.surfaceOpacity, 0);
  const title = navigationFrame("title", CHAPTER_TITLE_SECONDS / 2);
  assert.equal(title.titleReveal, 0.5);
  assert.equal(navigationFrame("title", 0).bannerOpacity, 1);
  assert.equal(title.bannerOpacity, 1);
  assert.equal(title.surfaceOpacity, 0);
  assert.equal(title.done, false);
  const revealed = navigationFrame("title", CHAPTER_TITLE_SECONDS);
  assert.equal(revealed.titleReveal, 1);
  assert.equal(revealed.done, true);
  const assembly = navigationFrame("assemble", 0);
  assert.equal(assembly.titleReveal, 1);
  assert.equal(assembly.bannerOpacity, title.bannerOpacity);
  assert.equal(assembly.surfaceOpacity, 0);
});
test("the final assembly frame matches the reading surface", () => {
  const end = navigationFrame("assemble", ASSEMBLY_SECONDS);
  assert.equal(end.done, true);
  assert.equal(end.surfaceOpacity, 1);
  assert.equal(end.bannerOpacity, navigationFrame("background", 0).bannerOpacity);
  assert.equal(end.buildTime, navigationFrame("background", 0).buildTime);
});
test("reduced motion completes travel and fades immediately but leaves background resident", () => {
  for (const phase of ["dismiss", "title", "assemble"]) assert.equal(navigationFrame(phase, 0, true).done, true);
  assert.equal(navigationFrame("background", 0, true).done, false);
  assert.equal(navigationFrame("background", 0, true).buildTime, ASSEMBLY_SECONDS);
});
