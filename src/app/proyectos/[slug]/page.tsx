import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudy } from '@/components/sections/case-study';
import { getNextProject, getProject, projects } from '@/data/projects';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/proyectos/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title}${project.demo ? ' (demo)' : ''}`,
    description: project.summary,
    path: `/proyectos/${project.slug}`,
    image: `/og/${project.slug}.jpg`,
  });
}

export default async function ProjectPage({ params }: PageProps<'/proyectos/[slug]'>) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = getNextProject(slug);
  return <CaseStudy project={project} next={next} />;
}
