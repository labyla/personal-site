import { SITE_SECTIONS } from "./site-sections.ts";

const count = SITE_SECTIONS.length;

export function wrapCarouselPosition(position: number) {
  return ((position % count) + count) % count;
}

// Keep the wrap seam outside the viewport, including during a drag.
export function carouselOffset(index: number, position: number) {
  return wrapCarouselPosition(index - position + count * 1.5) - count / 2;
}

export function carouselDestination(index: number, position: number) {
  return position + carouselOffset(index, position);
}

export function carouselLayout(width: number, height: number, position = 0) {
  const vertical = width < 640;
  const cardWidth = Math.min(430, width * (vertical ? 0.85 : 0.34));
  const cardHeight = Math.min(640, height * (vertical ? 0.60 : 0.72));
  const viewport = vertical ? height : width;
  const cardSize = vertical ? cardHeight : cardWidth;
  const stride = Math.max(cardSize + Math.max(20, viewport * 0.045), (viewport + cardSize) / count + 12);
  return SITE_SECTIONS.map((_, index) => {
    const offset = carouselOffset(index, position) * stride;
    return {
      x: width / 2 + (vertical ? 0 : offset),
      y: height / 2 - (vertical ? offset : 0),
      width: cardWidth,
      height: cardHeight,
    };
  });
}
