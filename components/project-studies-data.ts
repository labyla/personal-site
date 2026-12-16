export const PROJECT_STUDIES = [
  { card: 2, title: "Veil", background: "#ff7329", foreground: "#171615", ink: "#ffd3ab", alt: "Abstract artwork for Veil" },
  { card: 3, title: "Prism", background: "#2647ee", foreground: "#ffffff", ink: "#bfcfff", alt: "Abstract artwork for Prism" },
  { card: 4, title: "Orbit", background: "#ff65b1", foreground: "#171615", ink: "#ffe0ee", alt: "Abstract artwork for Orbit" },
  { card: 5, title: "Drift", background: "#47c6a5", foreground: "#171615", ink: "#c9fff0", alt: "Abstract artwork for Drift" },
];

export function projectStudyOrder(firstCard: number) {
  const first = Math.max(0, PROJECT_STUDIES.findIndex(study => study.card === firstCard));
  return PROJECT_STUDIES.map((_, index) => (first + index) % PROJECT_STUDIES.length);
}

type StudyPage = {
  idea: string;
  logo?: string;
  gif: string;
  scenes: { title: string; text: string; image: string; alt: string }[];
};

export const STUDY_PAGES: Record<string, StudyPage> = {
  Veil: {
    idea: "How little light does it take to suggest a fold in a piece of glass?",
    gif: "/images/studies/veil.gif",
    scenes: [
      { title: "Process", text: "Fine lines follow six overlapping curves. Their changing density creates the folds of a translucent surface.",
        image: "/images/studies/veil-0.webp", alt: "Veil, curving ribbons of peach and blue light" },
      { title: "Features", text: "The folds travel in opposite directions. Watch how the warm edges cross the cooler bands beneath them.",
        image: "/images/studies/veil-1.webp", alt: "Veil, curving ribbons of peach and blue light" },
      { title: "Details", text: "At the crest, individual lines become visible. Where the lines converge, they form a continuous band of light.",
        image: "/images/studies/veil-2.webp", alt: "Veil, curving ribbons of peach and blue light" },
    ],
  },
  Prism: {
    idea: "What happens when a circle crosses the edge of its own square?",
    gif: "/images/studies/prism.gif",
    scenes: [
      { title: "Process", text: "Each square cuts a different slice from a circle or a rectangle. The eye joins the pieces into new shapes across the grid.",
        image: "/images/studies/prism-0.webp", alt: "Prism, a tiled pattern of green and ochre arcs" },
      { title: "Features", text: "Quarter circles turn from tile to tile. Changes in scale open small gaps between the coloured shapes.",
        image: "/images/studies/prism-1.webp", alt: "Prism, a tiled pattern of green and ochre arcs" },
      { title: "Details", text: "Follow an arc across the seam. A neighbouring tile turns the same curve into a different shape.",
        image: "/images/studies/prism-2.webp", alt: "Prism, a tiled pattern of green and ochre arcs" },
    ],
  },
  Orbit: {
    idea: "Can a handful of straight edges make the eye move in circles?",
    gif: "/images/studies/orbit.gif",
    scenes: [
      { title: "Process", text: "Translucent triangles overlap at different angles. Where their edges cross, the colours deepen and pull the eye from one point to the next.",
        image: "/images/studies/orbit-0.webp", alt: "Orbit, overlapping translucent triangles on charcoal" },
      { title: "Features", text: "Each triangle turns around its own centre. Together the points trace a loose ring.",
        image: "/images/studies/orbit-1.webp", alt: "Orbit, overlapping translucent triangles on charcoal" },
      { title: "Details", text: "At each intersection, a third colour appears where two transparent planes meet.",
        image: "/images/studies/orbit-2.webp", alt: "Orbit, overlapping translucent triangles on charcoal" },
    ],
  },
  Drift: {
    idea: "Can a still circle appear to drift?",
    gif: "/images/studies/drift.gif",
    scenes: [
      { title: "Process", text: "Fourteen concentric discs share an off-centre axis. A single vertical cut darkens half the image, shifting its visual weight.",
        image: "/images/studies/drift-0.webp", alt: "Drift, purple and gold concentric discs split by a shadow" },
      { title: "Features", text: "The centre moves in a small orbit. The dividing line stays still as the discs travel across it.",
        image: "/images/studies/drift-1.webp", alt: "Drift, purple and gold concentric discs split by a shadow" },
      { title: "Details", text: "Along the dividing line, each band changes brightness without changing its radius.",
        image: "/images/studies/drift-2.webp", alt: "Drift, purple and gold concentric discs split by a shadow" },
    ],
  },
};
