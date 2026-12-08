import type { Metadata } from 'next';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { EventDetailsPage } from './EventDetailsPage';
import { BACKEND_URL, CATALOG_REVALIDATE_SECONDS, backendHeaders, catalogTags } from '@/app/_shared/services/server/backend';
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (localDataMode) return { title: "Loja | Cora\u00e7\u00e3o Ga\u00facho" };try { const response = await fetch(`${BACKEND_URL}/api/public/events/${encodeURIComponent(params.slug)}`, { headers: backendHeaders(), next: { revalidate: CATALOG_REVALIDATE_SECONDS, tags: catalogTags('events') } }); if (!response.ok) return { title: 'Evento | Coração Gaúcho' }; const event = await response.json() as { name?: string; banner?: string; description?: string }; return { title: `${event.name ?? 'Evento'} | Coração Gaúcho`, description: event.description, openGraph: { title: event.name, description: event.description, images: event.banner ? [{ url: event.banner }] : undefined } }; } catch { return { title: 'Evento | Coração Gaúcho' }; }
}
export default async function Page(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <EventDetailsPage slug={params.slug}/>;
}
