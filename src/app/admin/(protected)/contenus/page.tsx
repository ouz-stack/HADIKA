import { ContentEditor } from "@/components/admin/ContentEditor";
import { getAdminContentAndSettings } from "@/lib/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { content, settings } = await getAdminContentAndSettings();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-hadika-green">
          Contenus et paramètres du site
        </h1>
        <p className="mt-1 text-sm text-hadika-muted">
          Modifiez librement l&apos;ensemble des textes institutionnels,
          coordonnées, liens réseaux sociaux, horaires et zones de livraison.
          Les modifications sont immédiatement visibles sur le site public.
        </p>
      </header>

      <ContentEditor initialContent={content} initialSettings={settings} />
    </div>
  );
}
