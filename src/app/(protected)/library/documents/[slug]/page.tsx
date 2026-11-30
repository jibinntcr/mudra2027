import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireServerUser } from '@/features/auth/session';
import { getDocumentBySlugOrId } from '@/features/documents/service';
import MudraPdfReader from '@/features/reader/MudraPdfReader';
import { DocumentHeaderAndDualGuide } from '@/features/documents/DocumentHeaderAndDualGuide';
import { ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const user = await requireServerUser({
    returnTo: `/library/documents/${slug}`,
  });

  const { document, categories, relatedDocuments } = await getDocumentBySlugOrId(
    slug,
    user.role === 'admin'
  );

  if (!document) {
    notFound();
  }

  const currentFile =
    document.versions.find((v) => v.version === document.currentVersion) ||
    document.versions[document.versions.length - 1];

  return (
    <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-mudra-700">
        <Link href="/library" className="hover:text-mudra-950 font-medium">
          Library
        </Link>
        {categories[0] && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-mudra-400" />
            <Link
              href={`/library/categories/${categories[0].slug}`}
              className="hover:text-mudra-950 font-medium"
            >
              {categories[0].pathLabel}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-mudra-400" />
        <span className="font-mono font-bold text-mudra-950">{document.documentNumber}</span>
      </nav>

      {/* Bilingual Document Header & Dual Audience (Layman + Lawyer/Expert) Guide */}
      <DocumentHeaderAndDualGuide
        docId={document.docId}
        documentNumber={document.documentNumber}
        documentDateText={document.documentDateText}
        titleEn={document.titleEn}
        titleMl={document.titleMl}
        summaryEn={document.summaryEn}
        summaryMl={document.summaryMl}
        categories={categories.map((c) => ({ slug: c.slug, pathLabel: c.pathLabel }))}
        sourceId={document.sourceId}
        pageCount={currentFile?.pageCount || 1}
      />

      {/* Main Reader + Related Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <MudraPdfReader
            docId={document.docId}
            slug={document.slug}
            documentNumber={document.documentNumber}
            titleMl={document.titleMl}
            titleEn={document.titleEn}
            hasTextLayer={document.hasTextLayer}
            initialPageCount={currentFile?.pageCount || 1}
            currentVersion={document.currentVersion}
          />
        </div>

        <aside className="lg:col-span-3 space-y-6">
          {/* Related Orders */}
          <div className="rounded-2xl border border-mudra-200 bg-white p-5 shadow-xs">
            <h2 className="font-serif text-sm font-bold text-mudra-950 mb-3">
              Related Orders in Category
            </h2>
            <ul className="space-y-3">
              {relatedDocuments.map((rel) => (
                <li key={rel.docId} className="border-b border-mudra-100 pb-2.5 last:border-b-0">
                  <Link
                    href={`/library/documents/${rel.slug}`}
                    className="block text-xs font-bold font-mono text-mudra-800 hover:text-mudra-600"
                  >
                    {rel.documentNumber}
                  </Link>
                  <p className="mt-0.5 text-xs text-mudra-700 line-clamp-2">
                    {rel.titleMl || rel.titleEn}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
