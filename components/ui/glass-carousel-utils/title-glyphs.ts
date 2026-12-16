import { CHAPTER_TITLE_FONT } from "../../chapter-banner-material";
import { encodeGlyphDistance } from "../../glyph-distance";

const TILE_WIDTH = 128;
const TILE_HEIGHT = 160;
const glyphAtlases = new Map<string, ReturnType<typeof createGlyphAtlas>>();

export function carouselTitleGlyphs(title: string, maxTextureSize: number) {
  const density = Math.min(3, Math.floor(maxTextureSize / (TILE_WIDTH * title.length)));
  const key = `${title}:${density}`;
  const cached = glyphAtlases.get(key);
  if (cached) return cached;
  const atlas = createGlyphAtlas(title, density);
  glyphAtlases.set(key, atlas);
  return atlas;
}

function createGlyphAtlas(title: string, density: number) {
  const width = TILE_WIDTH * density;
  const height = TILE_HEIGHT * density;
  const padding = 2 * density;
  const canvas = document.createElement("canvas");
  canvas.width = width * title.length;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.font = CHAPTER_TITLE_FONT;
  context.fillStyle = "white";
  const word = context.measureText(title);
  const start = (word.actualBoundingBoxLeft - word.actualBoundingBoxRight) / 2;
  const baseline = (word.actualBoundingBoxAscent - word.actualBoundingBoxDescent) / 2;
  const glyphs = Array.from(title, (letter, index) => {
    const ink = context.measureText(letter);
    const left = start + context.measureText(title.slice(0, index + 1)).width - ink.width - ink.actualBoundingBoxLeft;
    const top = baseline - ink.actualBoundingBoxAscent;
    const w = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
    const h = ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent;
    context.save();
    context.translate(index * width, 0);
    context.scale((width - 2 * padding) / w, (height - 2 * padding) / h);
    context.fillText(letter, ink.actualBoundingBoxLeft + padding * w / (width - 2 * padding), ink.actualBoundingBoxAscent + padding * h / (height - 2 * padding));
    context.restore();
    const mask = context.getImageData(index * width, 0, width, height);
    for (let i = 0; i < mask.data.length; i += 4) {
      mask.data[i] = mask.data[i + 3];
      mask.data[i + 3] = 255;
    }
    encodeGlyphDistance(mask.data, width, height, density);
    context.putImageData(mask, index * width, 0);
    return { x: left + w / 2, y: -(top + h / 2), w, h };
  });
  return { canvas, glyphs, width: word.width, insetX: padding / width, insetY: padding / height };
}
