import { notFound, permanentRedirect } from "next/navigation";
import { SITE_SECTIONS } from "../../components/site-sections";

export function generateStaticParams() {
  return SITE_SECTIONS.map(({ slug }) => ({ section: slug }));
}

export default async function LegacySection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!SITE_SECTIONS.some(({ slug }) => slug === section)) notFound();
  permanentRedirect(`/#${section}`);
}
