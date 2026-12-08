import { Header } from '@/app/_shared/components/layout/Header';
import { Footer } from '@/app/_shared/components/layout/Footer';
import { AlbumGallery } from '@/app/(landinpage)/(site)/_components/catalog/AlbumGallery';

export default async function AlbumPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <main className="min-h-screen bg-gaucho-cream text-black"><Header active="blog" /><section className="mx-auto max-w-7xl px-6 pb-24 pt-36"><AlbumGallery slug={params.slug} /></section><Footer /></main>;
}
