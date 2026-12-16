import assert from "node:assert/strict";
import { test } from "node:test";
import { GLYPH_BEVEL, INTRO_WAVE_TAIL, PORTAL_RIM_TAIL, PORTAL_WAVE_SPEED, introIndicatorFrame, portalBackdropEnd, portalWordmarkOpacity } from "./loading-timeline.ts";

test("the second milestone lights at the start of ENTER and the final link fills until activation", () => {
  for (const [width, height] of [[1280, 720], [390, 844]]) {
    const duration = introDuration(width, height);
    const enter = INTRO_WAVE_START + introWaveGap(width, height);
    const at = (time) => introIndicatorFrame(time, enter, duration);
    assert.equal(at(enter - 0.001).step, "labyla");
    assert.deepEqual(at(enter), { first: 1, second: 0, step: "enter" });
    const halfway = at((duration + enter) / 2);
    assert.ok(Math.abs(halfway.second - 0.5) < 1e-12);
    assert.deepEqual(at(duration), { first: 1, second: 1, step: "enter" });
  }
});
import { LETTER_PANELS, sectionLayout, sectionReveal, letterFlightArrival, letterFlightProgress, SECTION_FLIGHT_SECONDS, SECTION_UNFOLD_SECONDS, TRANSITION_SECONDS, ASSEMBLY_SECONDS, BALL_BOUNCE_SECONDS, entryVaporProgress, ENTER_VAPOR_SECONDS, stepEnterHover, ENTER_REVEAL_SECONDS, ballTravel, ballBounce, letterShape, entryRevealProgress, letterBallPosition, TRANSITION_FADE_SECONDS, transitionLight, stepIntroScroll, introScrollProgress, introDuration, introWaveGap, INTRO_WAVE_COUNT, INTRO_WAVE_START, INTRO_WAVE_SPEED, INTRO_PAUSE_SECONDS } from "./loading-timeline.ts";

test("the portal can stop drawing water before the fade and after covering the farthest refracted sample", () => {
  for (const [width, height] of [[1280, 720], [390, 844], [320, 568], [3440, 1440]]) {
    const corner = Math.hypot(width, height) / 2;
    const shorterSide = Math.min(width, height);
    const farthestSample = (corner + GLYPH_BEVEL * 1.1 * 1.4) / shorterSide;
    const cutoff = portalBackdropEnd(width, height);
    assert.ok(cutoff * PORTAL_WAVE_SPEED >= farthestSample + 0.24 + PORTAL_RIM_TAIL);
    const verifiedWave = (corner / shorterSide + INTRO_WAVE_TAIL) / PORTAL_WAVE_SPEED;
    assert.equal(portalWordmarkOpacity(cutoff - verifiedWave), 1);
  }
});

test("two intro pulses complete only after the final halo clears every viewport corner", () => {
  assert.equal(INTRO_WAVE_COUNT, 2);
  for (const [width, height] of [[1280, 720], [390, 844], [320, 568], [3440, 1440], [300, 1200]]) {
    const cycle = introDuration(width, height);
    const corner = Math.hypot(width, height) / Math.min(width, height) / 2;
    const gap = introWaveGap(width, height);
    const waveSeconds = (corner + INTRO_WAVE_TAIL) / INTRO_WAVE_SPEED;
    assert.ok(Math.abs(gap - waveSeconds - 0.5) < 1e-12);
    assert.equal(INTRO_PAUSE_SECONDS, 0.5);
    const lastRadius = (cycle - INTRO_WAVE_START - (INTRO_WAVE_COUNT - 1) * gap) * INTRO_WAVE_SPEED;
    assert.ok(Math.abs(lastRadius - INTRO_WAVE_TAIL - corner) < 1e-12);
  }
});

test("the portal holds the wordmark and menu blur for one second before a one-second fade", () => {
  for (const seconds of [-0.5, 0, 0.5, 1]) assert.equal(portalWordmarkOpacity(seconds), 1);
  assert.equal(portalWordmarkOpacity(1.25), 0.84375);
  assert.equal(portalWordmarkOpacity(1.5), 0.5);
  assert.equal(portalWordmarkOpacity(1.75), 0.15625);
  assert.equal(portalWordmarkOpacity(2), 0);
  assert.equal(portalWordmarkOpacity(3), 0);
});

test("assembly duration includes the final block's stagger and full arrival", () => {
  assert.equal(ASSEMBLY_SECONDS, 1.15 + 11 * 0.075);
});


test("all panel light stays full until the last panel has arrived", () => {
  for (const time of [0, ASSEMBLY_SECONDS / 2, ASSEMBLY_SECONDS - 0.001, ASSEMBLY_SECONDS]) {
    assert.equal(transitionLight(time), 1);
  }
});

test("panel dimming curve is monotonic and settles exactly", () => {
  const end = ASSEMBLY_SECONDS + TRANSITION_FADE_SECONDS;
  assert.ok(Math.abs(transitionLight(ASSEMBLY_SECONDS + TRANSITION_FADE_SECONDS / 2) - 0.5) < 1e-12);
  assert.equal(transitionLight(end), 0);
  assert.equal(transitionLight(end + 10), 0);
  let previous = 1;
  for (let i = 0; i <= 100; i++) {
    const light = transitionLight(ASSEMBLY_SECONDS + TRANSITION_FADE_SECONDS * i / 100);
    assert.ok(light <= previous && light >= 0);
    previous = light;
  }
});


test("rear ENTER waits for full panel dimming before revealing", () => {
  const revealStart = ASSEMBLY_SECONDS + TRANSITION_FADE_SECONDS;
  for (const time of [0, ASSEMBLY_SECONDS, revealStart - 0.001, revealStart]) {
    assert.equal(entryRevealProgress(time), 0);
  }
  assert.equal(transitionLight(revealStart), 0);
  assert.ok(Math.abs(entryRevealProgress(revealStart + ENTER_REVEAL_SECONDS / 2) - 0.5) < 1e-12);
  assert.ok(Math.abs(entryRevealProgress(revealStart + ENTER_REVEAL_SECONDS) - 1) < 1e-12);
  assert.equal(entryRevealProgress(100), 1);
  assert.equal(entryVaporProgress(), 0);
});

test("black-background mode reveals ENTER after loading without a hidden assembly wait", () => {
  assert.equal(entryRevealProgress(0, false), 0);
  assert.equal(entryRevealProgress(ENTER_REVEAL_SECONDS / 2, false), 0.5);
  assert.equal(entryRevealProgress(ENTER_REVEAL_SECONDS, false), 1);
  assert.equal(entryRevealProgress(ENTER_REVEAL_SECONDS, true), 0);
});

test("four panels retain page insets in source order at desktop and mobile sizes", () => {
  for (const [width, height, paddingX, paddingY] of [[1280,720,40,52.56], [960,720,32,52.56], [959,720,20,20], [1672,941,52.25,68.693], [390,844,20,20], [320,568,20,20], [844,390,20,20]]) {
    const panels = sectionLayout(width, height);
    assert.equal(panels.length, 4);
    assert.ok(Math.abs(Math.min(...panels.map(p => p.x - p.width / 2)) - paddingX) < 1e-9);
    assert.ok(Math.abs(Math.max(...panels.map(p => p.x + p.width / 2)) - (width - paddingX)) < 1e-9);
    assert.ok(Math.abs(Math.min(...panels.map(p => p.y - p.height / 2)) - paddingY) < 1e-9);
    assert.ok(Math.abs(Math.max(...panels.map(p => p.y + p.height / 2)) - (height - paddingY)) < 1e-9);
    for (const [index, panel] of panels.entries()) {
      assert.ok(panel.x - panel.width / 2 >= -1e-9);
      assert.ok(panel.x + panel.width / 2 <= width + 1e-9);
      assert.ok(panel.y - panel.height / 2 >= -1e-9);
      assert.ok(panel.y + panel.height / 2 <= height + 1e-9);
      if (width >= 960) {
        assert.equal(panel.y, height / 2);
        if (index) assert.ok(panel.x > panels[index - 1].x);
      } else {
        assert.equal(panel.x, width / 2);
        if (index) assert.ok(panel.y < panels[index - 1].y);
      }
    }
  }
});


test("short direct displacement retains cubic acceleration and mirrored braking", () => {
  for(const t of [0,0.1,0.25,0.49]) {
    assert.ok(Math.abs(ballTravel(t)-(t*2)**3*0.5)<1e-12);
    assert.ok(Math.abs(ballTravel(1-t)-(1-ballTravel(t)))<1e-12);
  }
  assert.equal(SECTION_FLIGHT_SECONDS,0.65);
});

test("lens opens with one short overshoot and a smaller rebound", () => {
  assert.equal(ballBounce(-0.1), 0);
  assert.equal(ballBounce(0), 0);
  const overshoot = ballBounce(BALL_BOUNCE_SECONDS * 0.25);
  const rebound = ballBounce(BALL_BOUNCE_SECONDS * 0.75);
  assert.ok(overshoot > 0 && rebound < 0);
  assert.ok(Math.abs(rebound) < overshoot);
  assert.equal(ballBounce(BALL_BOUNCE_SECONDS), 0);
  assert.equal(ballBounce(BALL_BOUNCE_SECONDS + 1), 0);
});

test("letters gather before opening and settle without icons", () => {
  assert.deepEqual(letterShape(0, -2.1), { gather: 0, open: 0, size: 1 });
  for (const progress of [0.26, 0.4, 0.66]) {
    const shape = letterShape(progress, -1);
    assert.equal(shape.gather, 1);
    assert.equal(shape.open, 0);
  }
  assert.ok(letterShape(0.94, -0.1).open > 0.9);
  for (let n = 0; n <= 100; n++) {
    const shape = letterShape(1, n / 100 * BALL_BOUNCE_SECONDS);
    assert.ok(shape.size >= 0.98 && shape.size <= 1.12);
  }
  assert.deepEqual(letterShape(1, BALL_BOUNCE_SECONDS), { gather: 1, open: 1, size: 1 });
});

test("rear ENTER evaporates smoothly after activation and stays absent", () => {
  assert.equal(entryVaporProgress(), 0);
  assert.equal(entryVaporProgress(-1), 0);
  assert.equal(entryVaporProgress(0), 0);
  assert.equal(entryVaporProgress(ENTER_VAPOR_SECONDS / 2), 0.5);
  assert.equal(entryVaporProgress(ENTER_VAPOR_SECONDS), 1);
  assert.equal(entryVaporProgress(100), 1);
  let previous = 0;
  for (let i = 0; i <= 100; i++) {
    const vapor = entryVaporProgress(i / 100);
    assert.ok(vapor >= previous && vapor <= 1);
    previous = vapor;
  }
});

test("ENTER hover has a bounded jelly overshoot and settles on both enter and leave", () => {
  let hover = { value: 0, velocity: 0 };
  let peak = 0;
  for (let i = 0; i < 240; i++) {
    hover = stepEnterHover(hover.value, hover.velocity, true, 1 / 60);
    peak = Math.max(peak, hover.value);
    assert.ok(hover.value >= 0 && hover.value < 1.2);
  }
  assert.ok(peak > 1.01);
  assert.ok(Math.abs(hover.value - 1) < 1e-8);
  for (let i = 0; i < 240; i++) hover = stepEnterHover(hover.value, hover.velocity, false, 1 / 60);
  assert.ok(Math.abs(hover.value) < 1e-8);
  assert.ok(Math.abs(hover.velocity) < 1e-8);
  hover = stepEnterHover(0, 0, true, 30);
  assert.ok(hover.value >= 0 && hover.value < 1.2);
});


test("all six drops arrive before their four destination panels spread", () => {
  assert.deepEqual(LETTER_PANELS, [0, 1, 1, 2, 3, 3]);
  for (let panel = 0; panel < 4; panel++) {
    const sources = LETTER_PANELS.flatMap((target, i) => target === panel ? [i] : []);
    const arrival = Math.max(...sources.map(letterFlightArrival));
    assert.equal(sectionReveal(arrival, panel), 0);
    assert.equal(sectionReveal(arrival + SECTION_UNFOLD_SECONDS + 0.001, panel), 1);
    for (const i of sources) {
      assert.equal(sectionReveal(letterFlightArrival(i), panel), 0);
      assert.equal(letterFlightProgress(letterFlightArrival(i), i), 1);
    }
    assert.ok(TRANSITION_SECONDS >= arrival + SECTION_UNFOLD_SECONDS + BALL_BOUNCE_SECONDS - 1e-12);
  }
});


test("opening a panel preserves the overall extent and gaps while neighbours give way", () => {
  for (const [width, height, expectedGap] of [[1280,720,15.36], [960,720,12], [959,720,10], [1672,941,20], [390,844,10], [320,568,10], [844,390,10]]) {
    const vertical = width >= 960;
    const neutral = sectionLayout(width, height);
    for (let index = 0; index < 4; index++) {
      const weights = Array(4).fill(1);
      weights[index] = 2.6;
      const open = sectionLayout(width, height, weights);
      const axis = vertical ? "width" : "height";
      assert.ok(open[index][axis] > neutral[index][axis]);
      assert.ok(Math.abs(open.reduce((sum, p) => sum + p[axis], 0) - neutral.reduce((sum, p) => sum + p[axis], 0)) < 1e-9);
      for (let i = 1; i < 4; i++) {
        const gap = vertical ? open[i].x - open[i].width / 2 - open[i - 1].x - open[i - 1].width / 2
          : open[i - 1].y - open[i - 1].height / 2 - open[i].y - open[i].height / 2;
        assert.ok(Math.abs(gap - expectedGap) < 1e-9);
      }
    }
  }
});


test("letters move only along the direct segment to their own panel centre", () => {
  for (const [width, height] of [[1280,720], [390,844], [844,390]]) {
    const panels = sectionLayout(width, height);
    for (let index = 0; index < 6; index++) {
      const start = { x: width / 2 + (index - 2.5) * 30, y: height / 2 };
      const target = panels[LETTER_PANELS[index]];
      let previous = 0;
      for (let n = 0; n <= 100; n++) {
        const point = letterBallPosition(n / 100, index, start.x, start.y, width, height);
        const dx = target.x - start.x, dy = target.y - start.y;
        const distance = Math.hypot(point.x - start.x, point.y - start.y);
        assert.ok(distance >= previous - 1e-9 && distance <= Math.hypot(dx, dy) + 1e-9);
        assert.ok(Math.abs((point.x - start.x) * dy - (point.y - start.y) * dx) < 1e-8);
        previous = distance;
      }
      assert.deepEqual(letterBallPosition(0, index, start.x, start.y, width, height), start);
      const end = letterBallPosition(1, index, start.x, start.y, width, height);
      assert.ok(Math.hypot(end.x - target.x, end.y - target.y) < 1e-9);
    }
  }
});

test("scroll intro progress clamps endpoints and reverses without time advancing", () => {
  assert.equal(introScrollProgress(0, 2400), 0);
  assert.equal(introScrollProgress(1200, 2400), 0.5);
  assert.equal(introScrollProgress(600, 2400), 0.25);
  assert.equal(introScrollProgress(-10, 2400), 0);
  assert.equal(introScrollProgress(3000, 2400), 1);
  assert.equal(introScrollProgress(0, 0), 0);
  assert.equal(introScrollProgress(2345.714, 2346), 1);
});

test("scroll easing approaches both directions without overshooting and settles exactly", () => {
  let p = 0;
  for (let i = 0; i < 1200; i++) {
    const next = stepIntroScroll(p, 1, 1 / 60);
    assert.ok(next >= p && next <= 1);
    p = next;
  }
  assert.equal(p, 1);
  for (let i = 0; i < 1200; i++) {
    const next = stepIntroScroll(p, 0, 1 / 60);
    assert.ok(next <= p && next >= 0);
    p = next;
  }
  assert.equal(p, 0);
  assert.equal(stepIntroScroll(0.2, 0.9, 0, true), 0.9);
});

test("scroll easing is frame-rate independent before endpoint settling", () => {
  let slow = 0, fast = 0;
  for (let i = 0; i < 30; i++) slow = stepIntroScroll(slow, 1, 1 / 60);
  for (let i = 0; i < 60; i++) fast = stepIntroScroll(fast, 1, 1 / 120);
  assert.ok(Math.abs(slow - fast) < 1e-12);
});

test("a fast scroll target never exceeds original one-second-per-second playback", () => {
  const duration = introDuration(1280, 720);
  let p = 0;
  for (let i = 0; i < 180; i++) {
    const next = stepIntroScroll(p, 1, 1 / 60, false, duration);
    assert.ok((next - p) * duration <= 1 / 60 + 1e-12);
    p = next;
  }
  assert.ok(Math.abs(p * duration - 3) < 1e-10);
  assert.ok(p < 1);
});
