import { notFound } from "next/navigation";
import { getContent, getDictionary, getProjects } from "@/content";
import { hasLocale } from "@/lib/i18n";
import Certifications from "@/components/sections/Certifications";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Process from "@/components/sections/Process";
import Proof from "@/components/sections/Proof";
import ProjectSheet from "@/components/sections/ProjectSheet";
import Skills from "@/components/sections/Skills";
import { getProcessStats } from "@/lib/process-stats";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = getDictionary(locale);
  const content = getContent(locale);
  const projects = getProjects(locale);
  const stats = await getProcessStats();

  return (
    <>
      <Hero locale={locale} t={t} desk={["museup-os", "museup-v1", "stokgent"].map((slug) => projects.find((x) => x.slug === slug)!)} />
      <Proof experience={content.experience} label={t.experience.proof} />
      <ProjectSheet sheet="business" locale={locale} t={t} projects={projects} />
      <ProjectSheet sheet="work" locale={locale} t={t} projects={projects} />
      <ProjectSheet sheet="personal" locale={locale} t={t} projects={projects} />
      <Skills locale={locale} t={t} groups={content.skillGroups} />
      <Process locale={locale} t={t} stats={stats} />
      <Certifications locale={locale} t={t} />
      <Experience locale={locale} t={t} experience={content.experience} education={content.education} />
      <Contact locale={locale} t={t} />
    </>
  );
}
