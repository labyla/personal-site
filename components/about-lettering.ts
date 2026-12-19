import { encodeGlyphDistance } from "./glyph-distance";

// Use the browser's line breaks and spacing for both the mask and the accessible text.
export function paintCopy(canvas: HTMLCanvasElement, copy: HTMLElement, ratio: number) {
  const box = copy.getBoundingClientRect();
  const title = copy.matches("h1");
  const width = title ? box.width + 48 : Math.min(box.width, 900);
  const height = title ? box.height + 48 : Math.min(box.height, 560);
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(ratio, ratio);
  ctx.translate((width - box.width) / 2 - box.left, (height - box.height) / 2 - box.top);
  ctx.fillStyle = "white";
  ctx.textBaseline = "middle";
  const range = document.createRange();
  for (const element of title ? [copy] : copy.querySelectorAll("h3, p")) {
    const style = getComputedStyle(element);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    const node = element.firstChild!;
    for (const match of node.textContent!.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rect = range.getBoundingClientRect();
      ctx.fillText(match[0], rect.left, rect.top + rect.height / 2);
    }
  }
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 3];
    image.data[i + 3] = 255;
  }
  encodeGlyphDistance(image.data, canvas.width, canvas.height, ratio);
  ctx.putImageData(image, 0, 0);
  return [width, height] as const;
}
