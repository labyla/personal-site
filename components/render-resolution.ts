// Keep fullscreen effects within a 1080p budget; native HTML labels stay at device resolution.
export function renderResolution(width: number, height: number, devicePixelRatio: number) {
  const pixels = width * height;
  return {
    pixelRatio: Math.min(devicePixelRatio, 2, Math.sqrt(1920 * 1080 / pixels)),
    maskRatio: Math.min(2, Math.sqrt(2048 * 2048 / pixels)),
  };
}
