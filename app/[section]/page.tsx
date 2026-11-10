import { notFound } from "next/navigation";
import { SITE_SECTIONS } from "../../components/site-sections";
import { MenuReturn } from "../../components/site-experience";

export function generateStaticParams() {
  return SITE_SECTIONS.map(section => ({ section: section.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: `${SITE_SECTIONS.find(item => item.slug === section)?.title ?? "labyla"} — labyla` };
}
export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const index = SITE_SECTIONS.findIndex(item => item.slug === section);
  if (index < 0) notFound();
  const item = SITE_SECTIONS[index];
  return <main className="section-page" style={{ "--section-color": item.color } as React.CSSProperties}>
    <header><MenuReturn /><span className="section-brand">labyla</span></header>
    <div className="section-heading"><span className="section-number">{String(index + 1).padStart(2, "0")}</span>
      <h1 tabIndex={-1}>{item.title}</h1><span className="section-rule" /></div>
  </main>;
}
