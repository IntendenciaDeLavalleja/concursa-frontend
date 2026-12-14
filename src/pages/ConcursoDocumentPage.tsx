import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useConcurso } from '@/hooks/useConcursos';
import { usePageTitle } from '@/hooks/usePageTitle';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { cn } from '@/lib/utils';
import { apiResourceUrl } from '@/services/api';
import { Download, FileText, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

function normalizeDocumentName(name: string) {
  return /declaraci[oó]n jurada/i.test(name) ? 'Resolución' : name;
}

export default function ConcursoDocumentPage() {
  const { slug, documentoSlug } = useParams<{ slug: string; documentoSlug: string }>();
  const { data: concurso, isLoading, error } = useConcurso(slug ?? '');
  const documento = concurso?.documentos?.find((item) => item.slug === documentoSlug && item.kind === 'page');
  const contenido = documentoSlug ? concurso?.documentos_contenido?.[documentoSlug] : undefined;
  const documentName = documento ? normalizeDocumentName(documento.nombre) : 'Documento';
  usePageTitle(concurso && documento ? documentName + ' · ' + concurso.titulo : 'Documento del concurso');

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
        <SkeletonList lines={8} />
      </div>
    );
  }

  if (error && !concurso) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
        <EmptyState heading="h1" title="Concurso no encontrado" description="El concurso que buscás no existe o fue removido." />
      </div>
    );
  }

  if (!concurso || !documento || !contenido) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Concursos', to: '/concursos' },
            ...(concurso ? [{ label: concurso.titulo, to: `/concursos/${concurso.slug}` }] : []),
            { label: 'Documento' },
          ]}
        />

        <EmptyState
          heading="h1"
          title="Documento no disponible"
          description="Este documento no fue publicado para el concurso seleccionado o ya no está disponible."
        />

        <div className="flex justify-center">
          <Link to={concurso ? `/concursos/${concurso.slug}` : '/concursos'} className="btn btn-primary">
            {concurso ? 'Volver al concurso' : 'Ver concursos'}
          </Link>
        </div>
      </div>
    );
  }

  const isC11Bases = concurso.slug === 'concurso-interno-administrativo-iv-c11-2026'
    && documento.slug === 'bases-concurso';
  const printLabel = isC11Bases
    ? 'Bases, Características del cargo, Resolución del tribunal, Competencias del cargo'
    : 'Imprimir o guardar como PDF';
  const downloadLabel = isC11Bases ? 'Anexos, Material de estudio' : 'Descargar PDF oficial';

  return (
    <div className="document-page mx-auto max-w-4xl px-[min(1rem,4vw)] py-8 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Concursos', to: '/concursos' },
          { label: concurso.titulo, to: `/concursos/${concurso.slug}` },
          { label: documentName },
        ]}
      />

      <div className="mt-6 space-y-6">
        <div className="@container space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary @max-[10rem]:rounded-xl @max-[10rem]:px-1">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            Documento del concurso
          </div>

          <div className={cn('flex flex-col gap-4', !isC11Bases && 'sm:flex-row sm:items-end sm:justify-between')}>
            <div>
              <h1 className="page-title @max-[10rem]:text-2xl">{documentName}</h1>
              <p className="mt-2 text-muted">{concurso.titulo}</p>
            </div>

            <div className="document-actions flex flex-wrap gap-3 @max-[12rem]:*:flex-col @max-[12rem]:*:px-1">
              <button
                type="button"
                onClick={() => window.print()}
                aria-description={isC11Bases ? 'Imprimir el resumen de esta página o guardarlo como PDF.' : undefined}
                className={cn('btn btn-outline gap-2', isC11Bases && 'grow basis-96')}
              >
                <Printer className="size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 text-balance wrap-break-word">{printLabel}</span>
              </button>

              {documento.download_url && (
                <a
                  href={apiResourceUrl(documento.download_url)}
                  aria-description={isC11Bases ? 'Descargar el PDF completo con las bases y los anexos.' : undefined}
                  className={cn('btn btn-ghost gap-2', isC11Bases && 'grow')}
                >
                  <span className="min-w-0 text-balance wrap-break-word">{downloadLabel}</span>
                  <Download className="size-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <article className="card border border-base-300/50 bg-base-100 shadow-sm">
          <div className="card-body p-4 sm:p-8">
            <div
              className="portal-document-content"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(contenido) }}
            />
          </div>
        </article>
      </div>
    </div>
  );
}
