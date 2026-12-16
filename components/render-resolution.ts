// Keep fullscreen effects within a 1080p budget; native HTML labels stay at device resolution.
export function renderResolution(width: number, height: number, devicePixelRatio: number) {
  const pixels = width * height;
  return {
    pixelRatio: Math.min(devicePixelRatio, 2, Math.sqrt(1920 * 1080 / pixels)),
    maskRatio: Math.min(2, Math.sqrt(2048 * 2048 / pixels)),
  };
}

export function waterRenderRatio(width: number, height: number, pixelRatio: number, overscan: number) {
  // Only the central 1 / overscan of the texture is visible before the portal pull.
  return Math.min(pixelRatio * overscan, Math.sqrt(1440 * 900 / (width * height)));
}

// The glass is blurred before compositing. Ribbons and points are drawn at canvas density.
export function chapterGlassRatio(width: number, height: number, pixelRatio: number) {
  return Math.min(pixelRatio, 0.72, Math.sqrt(720 * 420 / (width * height)));
}
