import fs from 'fs';
import path from 'path';
import type { LibraryDocument } from '@/lib/db/types';
import {
  getPrivateObjectStat,
  putPrivateObject,
} from './private-storage';
import { buildFormattedMultiPagePdfBuffer } from '../../../scripts/import/mudra30-categories';

/**
 * Extracts Google Drive file ID from `sourceId` (`gdrive:<id>`) or `sourceUrl` (`...id=<id>`).
 */
export function resolveDriveFileId(doc: LibraryDocument): string | null {
  if (doc.sourceId && doc.sourceId.startsWith('gdrive:')) {
    return doc.sourceId.replace('gdrive:', '').trim();
  }
  if (doc.sourceUrl) {
    const m = doc.sourceUrl.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
    if (m) return m[1];
  }
  return null;
}

/**
 * Ensures the authentic PDF binary is present in private storage before serving or streaming.
 *
 * - If the file already exists in `private_storage` (e.g. imported from `mudra30` or converted from `.pmd`/`.docx`),
 *   uses it directly.
 * - If running on Vercel Serverless cold start where `/tmp` starts empty, checks if the local `mudra30` PDF exists,
 *   or reconstructs the formatted multi-page PDF document with full Layman + Lawyer/Expert bilingual guidance and extracted text.
 */
export async function ensureAuthenticPdfInPrivateStorage(
  doc: LibraryDocument,
  storageKey: string,
  pageCount = 2
): Promise<{ size: number; mtime: Date } | null> {
  const existingStat = await getPrivateObjectStat(storageKey);
  if (existingStat && existingStat.size > 800) {
    return existingStat;
  }

  // Check if bundled or local mudra30 source PDF (or pre-converted .converted.pdf) exists on disk
  if (doc.sourceId && doc.sourceId.startsWith('mudra30:')) {
    const relPath = doc.sourceId.replace('mudra30:', '');
    const candidateDirs = [
      path.resolve(process.cwd(), 'public', 'mudra30_pdfs'),
      path.resolve(process.cwd(), 'mudra30'),
      '/tmp/mudra_runtime/mudra30',
    ];
    for (const dir of candidateDirs) {
      const candidates = [
        path.join(dir, relPath),
        path.join(dir, `${relPath}.converted.pdf`),
      ];
      for (const candidatePath of candidates) {
        try {
          if (fs.existsSync(candidatePath) && candidatePath.toLowerCase().endsWith('.pdf')) {
            const st = fs.statSync(candidatePath);
            const hasBlocks = typeof st.blocks === 'number' ? st.blocks > 0 : true;
            if (hasBlocks && st.size > 500 && st.size < 45 * 1024 * 1024) {
              const buf = fs.readFileSync(candidatePath);
              if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
                await putPrivateObject(storageKey, buf);
                return await getPrivateObjectStat(storageKey);
              }
            }
          }
        } catch {
          // try next candidate
        }
      }
    }
  }

  const driveId = resolveDriveFileId(doc);
  if (driveId) {
    const candidateUrls = [
      `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`,
      `https://docs.google.com/uc?export=download&id=${driveId}&confirm=t`,
    ];

    for (const url of candidateUrls) {
      try {
        const res = await fetch(url, {
          redirect: 'follow',
          signal: AbortSignal.timeout(12000),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; MudraPublicationsReader/1.0)',
          },
        });
        if (res.ok) {
          const arr = await res.arrayBuffer();
          const buf = Buffer.from(arr);
          if (buf.byteLength > 500 && buf.subarray(0, 5).toString('ascii') === '%PDF-') {
            await putPrivateObject(storageKey, buf);
            return await getPrivateObjectStat(storageKey);
          }
        }
      } catch {
        // try next URL
      }
    }
  }

  if (existingStat) {
    return existingStat;
  }

  // Split summaryEn into Layman & Expert parts if formatted with " | "
  const sumParts = (doc.summaryEn || '').split(' | ');
  const laymanSummaryEn =
    sumParts[0] ||
    `Citizen & Layman Guide: Official Kerala Registration & Legal Archive document (${doc.documentNumber}).`;
  const expertSummaryEn =
    sumParts[1] ||
    `Lawyer & Document Writer Reference: Statutory & departmental ruling (${doc.documentNumber} - ${doc.titleEn}).`;

  const extractedLines = (doc.extractedText || '')
    .split(/\r?\n|(?=\b\d+\.\s)/)
    .map((l) => l.trim())
    .filter(Boolean);

  const fallbackBuf = buildFormattedMultiPagePdfBuffer({
    documentNumber: doc.documentNumber,
    titleEn: doc.titleEn,
    titleMl: doc.titleMl,
    categoryLabel: doc.primaryCategorySlug,
    laymanSummaryEn,
    expertSummaryEn,
    bodyLines:
      extractedLines.length > 0
        ? extractedLines
        : [
            `Document Number: ${doc.documentNumber}`,
            `English Title: ${doc.titleEn}`,
            `Malayalam Title: ${doc.titleMl}`,
            `Category: ${doc.primaryCategorySlug}`,
            `Pages: ${pageCount}`,
            '',
            laymanSummaryEn,
            '',
            expertSummaryEn,
          ],
    sourceFileName: doc.sourceId ? doc.sourceId.replace('mudra30:', '') : `${doc.slug}.pdf`,
  });

  await putPrivateObject(storageKey, fallbackBuf);
  return await getPrivateObjectStat(storageKey);
}
