import type { PROJECT_STUDIES, STUDY_PAGES } from "./project-studies-data";

export function paintProjectCard(ctx: CanvasRenderingContext2D, work: typeof PROJECT_STUDIES[number],
  page: typeof STUDY_PAGES[string], index: number, refresh: () => void) {
  const x = index % 2 * 648, y = Math.floor(index / 2) * 864;
  ctx.fillStyle = work.background;
  ctx.fillRect(x, y, 648, 864);
  ctx.fillStyle = work.foreground;
  ctx.font = "600 148px Arial, sans-serif";
  ctx.letterSpacing = "-8px";
  const bounds = ctx.measureText(work.title);
  ctx.fillText(work.title, x + 324 + (bounds.actualBoundingBoxLeft - bounds.actualBoundingBoxRight) / 2,
    y + 432 + (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2);

  if (!page.logo) return;
  const logo = new Image();
  logo.onload = () => {
    const scale = Math.min(390 / logo.width, 270 / logo.height);
    const w = logo.width * scale, h = logo.height * scale;
    ctx.fillStyle = work.background;
    ctx.fillRect(x, y, 648, 864);
    ctx.drawImage(logo, x + (648-w)/2, y + (864-h)/2, w, h);
    refresh();
  };
  logo.src = page.logo;
}
