import { useCallback } from "react";
import GlassCarousel, { DEFAULT_ITEMS } from "./ui/glass-carousel";
import { PROJECT_STUDIES } from "./project-studies-data";
import { SITE_SECTIONS } from "./site-sections";

const items = DEFAULT_ITEMS.map((item, index) => PROJECT_STUDIES.find(study => study.card === index) ?? item);

export function ProjectsGallery({ mounted, returning, initialIndex, readEntryProgress, readFlow, onActiveChange }: {
  mounted: boolean;
  returning: boolean;
  initialIndex: number;
  readEntryProgress: () => number;
  readFlow: () => { studyEntryProgress: number };
  onActiveChange: (index: number) => void;
}) {
  const readStudyEntry = useCallback(() => readFlow().studyEntryProgress, [readFlow]);
  return (
    <div className="projects-carousel" data-project-gallery inert>
      {mounted && <div className="projects-carousel-frame">
        <GlassCarousel key={String(returning)} items={items} theme="night" transparent verticalScrollThrough initialIndex={initialIndex}
          readEntryProgress={readEntryProgress} readStudyEntry={readStudyEntry} entryTitle={SITE_SECTIONS[1].title}
          onActiveChange={onActiveChange} />
      </div>}
    </div>
  );
}
