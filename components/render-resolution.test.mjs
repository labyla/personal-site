import assert from "node:assert/strict";
import test from "node:test";
import { renderResolution } from "./render-resolution.ts";

test("small screens retain their device density and 2x glyph masks", () => {
  assert.deepEqual(renderResolution(390, 844, 3), { pixelRatio: 2, maskRatio: 2 });
  assert.deepEqual(renderResolution(1280, 720, 1), { pixelRatio: 1, maskRatio: 2 });
});

test("retina and large displays bound GPU fill and glyph-distance allocation", () => {
  for (const [width, height, dpr] of [[1280, 720, 2], [1920, 1080, 2], [2560, 1440, 2], [3840, 2160, 2]]) {
    const { pixelRatio, maskRatio } = renderResolution(width, height, dpr);
    assert.ok(width * height * pixelRatio ** 2 <= 1920 * 1080 + 1);
    assert.ok(width * height * maskRatio ** 2 <= 2048 * 2048 + 1);
    assert.ok(pixelRatio > 0 && pixelRatio <= Math.min(dpr, 2));
    assert.ok(maskRatio > 0 && maskRatio <= 2);
  }
});
