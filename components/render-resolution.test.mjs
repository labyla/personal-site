import assert from "node:assert/strict";
import test from "node:test";
import { chapterGlassRatio, renderResolution, waterRenderRatio } from "./render-resolution.ts";

test("water compensates for overscan on narrow screens within a bounded texel budget", () => {
  const overscan = 1.4;
  for (const [width, height, dpr] of [[390, 844, 3], [528, 682, 2], [1920, 1080, 2], [3840, 2160, 2]]) {
    const { pixelRatio } = renderResolution(width, height, dpr);
    const ratio = waterRenderRatio(width, height, pixelRatio, overscan);
    assert.ok(width * height * ratio ** 2 <= 1440 * 900 + 1);
    assert.ok(ratio <= pixelRatio * overscan);
    if (width < 600) assert.ok(ratio / overscan >= 1);
  }
});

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

test("chapter glass stays below the pixel budget without reducing the visible canvas density", () => {
  for (const [width, height, dpr] of [[390, 844, 3], [1400, 790, 2], [3840, 2160, 2]]) {
    const { pixelRatio } = renderResolution(width, height, dpr);
    const ratio = chapterGlassRatio(width, height, pixelRatio);
    assert.ok(ratio > 0 && ratio <= Math.min(pixelRatio, 0.72));
    assert.ok(width * height * ratio ** 2 <= 720 * 420 + 1);
  }
});
