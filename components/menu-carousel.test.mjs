import assert from "node:assert/strict";
import { test } from "node:test";
import { carouselLayout, carouselOffset, carouselDestination } from "./menu-carousel.ts";

test("every section can occupy the exact centre after either wrap direction", () => {
  for (const position of [-9, -4, -1, 0, 1, 3, 4, 9]) {
    const index = (position % 4 + 4) % 4;
    assert.equal(carouselOffset(index, position), 0);
    for (const [w, h] of [[1280, 720], [390, 844], [320, 568], [2560, 1080]]) {
      const card = carouselLayout(w, h, position)[index];
      assert.equal(card.x, w / 2);
      assert.equal(card.y, h / 2);
      assert.ok(card.width < w && card.height < h);
    }
  }
});

test("selecting a side card takes the nearest route through the wrap", () => {
  assert.equal(carouselDestination(3, 0), -1);
  assert.equal(carouselDestination(0, 3), 4);
  assert.equal(carouselDestination(1, -4), -3);
});

test("the wrap seam stays outside the viewport throughout a swipe", () => {
  for (const [w, h] of [[1280, 720], [390, 844], [320, 568], [2560, 1080]]) {
    const before = carouselLayout(w, h, 0.99999)[3];
    const after = carouselLayout(w, h, 1.00001)[3];
    if (w < 640) {
      assert.ok(before.y - before.height / 2 > h);
      assert.ok(after.y + after.height / 2 < 0);
    } else {
      assert.ok(before.x + before.width / 2 < 0);
      assert.ok(after.x - after.width / 2 > w);
    }
  }
});


test("the next mobile card sits below centre and the previous card above it", () => {
  const [center, next, , previous] = carouselLayout(390, 844);
  assert.equal(next.x, center.x);
  assert.equal(previous.x, center.x);
  assert.ok(next.y < center.y && previous.y > center.y);
  assert.ok(next.y + next.height / 2 > 0);
  assert.ok(previous.y - previous.height / 2 < 844);
});
