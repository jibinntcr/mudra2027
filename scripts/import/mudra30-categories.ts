import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import pdfParse from 'pdf-parse';
import { getCollections } from '../../src/lib/db/client';
import { normalizeDocNumber, slugify } from '../../src/lib/validation/normalize';
import {
  buildDocumentStorageKey,
  buildThumbnailStorageKey,
  generateMudraCoverSvg,
  putPrivateObject,
} from '../../src/lib/storage/private-storage';
import { setupDatabaseIndexes } from '../db/setup-indexes';
import type { CategoryDocument, ImportLogDocument, LibraryDocument } from '../../src/lib/db/types';

export interface Mudra30CategorySpec {
  slug: string;
  nameEn: string;
  nameMl: string;
  description: string;
  parentSlug: string | null;
  ancestors: string[];
  pathLabel: string;
  order: number;
}

export const MUDRA30_CATEGORIES: Mudra30CategorySpec[] = [
  // 1. Mudra Publications & Books
  {
    slug: 'mudra-publications-books',
    nameEn: 'Mudra Publications & Books',
    nameMl: 'മുദ്ര പബ്ലിക്കേഷൻസ് & പുസ്തകങ്ങൾ',
    description:
      'Official Mudra Publications books, Pramanam compilation, Kerala Stamp Act guides, Document Writers Licence Rules 1960, and Fee Schedules.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Mudra Publications & Books (മുദ്ര പുസ്തകങ്ങൾ)',
    order: 1,
  },
  {
    slug: 'mudra-books-pramanam',
    nameEn: 'Pramanam & Deed Handbooks',
    nameMl: 'പ്രമാണം & ആധാര മാതൃകാ ഗ്രന്ഥങ്ങൾ',
    description:
      'Pramanam flagship handbook, Mudrapathra Niyamam (Kerala Stamp Act), and comprehensive deed writing reference manuals.',
    parentSlug: 'mudra-publications-books',
    ancestors: ['mudra-publications-books'],
    pathLabel: 'Mudra Publications & Books → Pramanam & Deed Handbooks',
    order: 2,
  },
  {
    slug: 'mudra-licence-welfare-rules',
    nameEn: 'Document Writers Licence & Welfare Rules',
    nameMl: 'ആധാരമെഴുത്ത് ലൈസൻസ് & ക്ഷേമനിധി ചട്ടങ്ങൾ',
    description:
      'Kerala Document Writers Licence Rules 1960, Document Writers Fee Schedule, and Welfare Fund Act 2012 notes.',
    parentSlug: 'mudra-publications-books',
    ancestors: ['mudra-publications-books'],
    pathLabel: 'Mudra Publications & Books → Licence & Welfare Rules',
    order: 3,
  },

  // 2. Deed Templates & Board of Revenue (LRC) Rulings
  {
    slug: 'deed-templates-board-of-revenue',
    nameEn: 'Deed Templates & Board of Revenue Rulings',
    nameMl: 'ആധാര മാതൃകകളും ബോർഡ് ഓഫ് റവന്യൂ (LRC) വിധികളും',
    description:
      'Model deed templates (Sale, Settlement, Partition, Release, Gift, Mortgage, Lease, Exchange, Rectification) and Board of Revenue / Land Revenue Commissioner proceedings under Section 54(2).',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Deed Templates & Board of Revenue (ആധാര മാതൃകകളും LRC വിധികളും)',
    order: 10,
  },
  {
    slug: 'deeds-conveyance-sale',
    nameEn: 'Sale, Conveyance & Agreement Deeds',
    nameMl: 'തീറാധാരം, കൈമാറ്റം & കരാറുകൾ (Sale & Agreement)',
    description:
      'Sale Deed templates (മലയാളം & English), Conveyance deeds, Sale Certificates, Agreements, and Board of Revenue stamp duty rulings.',
    parentSlug: 'deed-templates-board-of-revenue',
    ancestors: ['deed-templates-board-of-revenue'],
    pathLabel: 'Deed Templates & BoR → Sale, Conveyance & Agreements',
    order: 11,
  },
  {
    slug: 'deeds-family-settlement-partition',
    nameEn: 'Settlement, Partition, Release & Gift Deeds',
    nameMl: 'ധനനിശ്ചയം, ഭാഗപത്രം, ഒഴിമുറി & ദാനാധാരം',
    description:
      'Family Settlement Deeds, Partition Deeds, Release Deeds (ഒഴിമുറി), Gift Deeds (ഇഷ്ടദാനം), and Section 54(2) Board of Revenue adjudications.',
    parentSlug: 'deed-templates-board-of-revenue',
    ancestors: ['deed-templates-board-of-revenue'],
    pathLabel: 'Deed Templates & BoR → Settlement, Partition, Release & Gift',
    order: 12,
  },
  {
    slug: 'deeds-mortgage-lease-rectification',
    nameEn: 'Mortgage, Lease, Rectification & Bonds',
    nameMl: 'പണയം, പാട്ടം, പിഴതിരുത്തൽ & ബോണ്ടുകൾ',
    description:
      'Mortgage, Reconveyance, Further Charge, Lease, Exchange, Easement, Rectification, Cancellation, Ratification, Partnership Dissolution, and Indemnity Bonds.',
    parentSlug: 'deed-templates-board-of-revenue',
    ancestors: ['deed-templates-board-of-revenue'],
    pathLabel: 'Deed Templates & BoR → Mortgage, Lease, Rectification & Bonds',
    order: 13,
  },

  // 3. High Court Judgments & Case Law
  {
    slug: 'high-court-judgments-case-law',
    nameEn: 'High Court Judgments & Case Law',
    nameMl: 'ഹൈക്കോടതി വിധിന്യായങ്ങളും കേസ് നിയമങ്ങളും',
    description:
      '93 landmark Kerala High Court WP(C) & WA judgments on Registration Act, Kerala Stamp Act, Rectification Deeds, Partition, Fair Value, Undervaluation (45B), Attachments, Wills, Special Marriage & Societies.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'High Court Judgments & Case Law (ഹൈക്കോടതി വിധികൾ)',
    order: 20,
  },
  {
    slug: 'hc-stamp-duty-rectification-partition',
    nameEn: 'Stamp Duty, Rectification, Partition & Fair Value',
    nameMl: 'മുദ്രവില, പിഴതിരുത്തൽ, ഭാഗപത്രം & ന്യായവില വിധികൾ',
    description:
      'High Court rulings on Rectification vs Sale, Family Partition stamp duty, Release between brother and sister, Exchange, Section 45B undervaluation, and Fair Value appeals.',
    parentSlug: 'high-court-judgments-case-law',
    ancestors: ['high-court-judgments-case-law'],
    pathLabel: 'High Court Judgments → Stamp Duty, Rectification & Partition',
    order: 21,
  },
  {
    slug: 'hc-attachments-sarfaesi-cancellation',
    nameEn: 'Attachments, SARFAESI, Sale Certificates & Cancellation',
    nameMl: 'ജപ്തി, സർഫാസി, സെയിൽ സർട്ടിഫിക്കറ്റ് & ആധാരം റദ്ദാക്കൽ',
    description:
      'High Court rulings on civil court attachments vs registration, SARFAESI Sale Certificates, Revenue Recovery challenges, minor’s property sale, Wills, and Deed Cancellation.',
    parentSlug: 'high-court-judgments-case-law',
    ancestors: ['high-court-judgments-case-law'],
    pathLabel: 'High Court Judgments → Attachments, SARFAESI & Cancellation',
    order: 22,
  },
  {
    slug: 'hc-societies-marriage-cooperatives',
    nameEn: 'Societies, Co-operatives, Trusts & Special Marriage',
    nameMl: 'സൊസൈറ്റികൾ, സഹകരണ സംഘങ്ങൾ, ട്രസ്റ്റ് & സ്പെഷ്യൽ മാര്യേജ്',
    description:
      'High Court rulings on Societies Registration Act, Co-operative Society stamp duty exemptions, Trust Deeds, and Special Marriage Act registration.',
    parentSlug: 'high-court-judgments-case-law',
    ancestors: ['high-court-judgments-case-law'],
    pathLabel: 'High Court Judgments → Societies, Co-operatives & Special Marriage',
    order: 23,
  },

  // 4. Acts, Rules, Orders & Circulars
  {
    slug: 'acts-rules-orders-circulars',
    nameEn: 'Acts, Rules, Government Orders & Circulars',
    nameMl: 'നിയമങ്ങൾ, ചട്ടങ്ങൾ, സർക്കാർ ഉത്തരവുകൾ & സർക്കുലറുകൾ',
    description:
      'Transfer of Property Act, Special Marriage Act, Indian Easements Extension Act, IGR Circulars, Stamp Duty & Fee Revision Tables, e-Stamp, Anywhere Registration, Gehan, and Thandaper linking orders.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Acts, Rules, Orders & Circulars (നിയമങ്ങളും ഉത്തരവുകളും)',
    order: 30,
  },
  {
    slug: 'acts-registration-stamp-circulars',
    nameEn: 'Registration & Stamp Acts, Fee Tables & IGR Circulars',
    nameMl: 'രജിസ്ട്രേഷൻ-മുദ്രപ്പത്ര നിയമങ്ങളും ഐ.ജി.ആർ സർക്കുലറുകളും',
    description:
      'Transfer of Property Act, Special Marriage Act, Easements Act, Updated Stamp Duty & Registration Fee Tables, e-Stamping, Anywhere Registration, Bought-in-Land, and Section 25 Delay Fine Remission.',
    parentSlug: 'acts-rules-orders-circulars',
    ancestors: ['acts-rules-orders-circulars'],
    pathLabel: 'Acts & Orders → Registration, Stamp Acts & IGR Circulars',
    order: 31,
  },
  {
    slug: 'general-govt-orders-rti',
    nameEn: 'General Government Orders, Treasury Heads & RTI',
    nameMl: 'പൊതു സർക്കാർ ഉത്തരവുകൾ, ട്രഷറി ഹെഡ് & വിവരാവകാശ നിയമം (RTI)',
    description:
      'Right to Information (RTI) Notes & Online Portal Guide, Treasury Head of Account list, GAD Circulars, and Government Orders.',
    parentSlug: 'acts-rules-orders-circulars',
    ancestors: ['acts-rules-orders-circulars'],
    pathLabel: 'Acts & Orders → General Govt Orders & RTI',
    order: 32,
  },

  // 5. Chitty Act, Rules & Forms
  {
    slug: 'chitty-act-rules-forms',
    nameEn: 'Chitty Act, Rules & KCFR 2012 Forms',
    nameMl: 'ചിട്ടി നിയമം, ചട്ടങ്ങൾ & KCFR 2012 ഫോമുകൾ',
    description:
      'The Chit Funds Act, History of Chitty in Kerala, Chitty Guide, Revised Chit Fee Schedule, and all 30 statutory forms under the Kerala Chit Funds Rules 2012 (Form I to Form XXVII).',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Chitty Act, Rules & Forms (ചിട്ടി നിയമവും ഫോമുകളും)',
    order: 40,
  },
  {
    slug: 'chitty-act-guides-fees',
    nameEn: 'Chit Funds Act, History & Fee Schedules',
    nameMl: 'ചിട്ടി നിയമം, ചരിത്രം & ഫീസ് പട്ടിക',
    description:
      'The Chit Funds Act, History of Chitty (Kuri) in Malabar/Travancore/Cochin, Chitty Guide, and Revised Chitty Fee Tables.',
    parentSlug: 'chitty-act-rules-forms',
    ancestors: ['chitty-act-rules-forms'],
    pathLabel: 'Chitty Act & Forms → Chit Funds Act, History & Fees',
    order: 41,
  },
  {
    slug: 'kcfr-2012-statutory-forms',
    nameEn: 'KCFR 2012 Statutory Forms (Form I – Form XXVII)',
    nameMl: 'കേരള ചിട്ടി ചട്ടങ്ങൾ 2012 ഫോമുകൾ (Form I – XXVII)',
    description:
      'All 30 statutory forms under the Kerala Chit Funds Rules 2012: Sanction Application (Form I), Chit Agreement (Form VIII), Commencement Certificate (Form VI), Minutes, Balance Sheet & Receipts.',
    parentSlug: 'chitty-act-rules-forms',
    ancestors: ['chitty-act-rules-forms'],
    pathLabel: 'Chitty Act & Forms → KCFR 2012 Forms (Form I–XXVII)',
    order: 42,
  },

  // 6. Departmental Test Papers & Study Material
  {
    slug: 'departmental-tests-study-material',
    nameEn: 'Departmental Tests & KSR Study Material',
    nameMl: 'ഡിപ്പാർട്ട്മെന്റൽ പരീക്ഷകളും KSR പഠനസഹായികളും',
    description:
      'Kerala Registration Test Question Papers (Part I, Part II, Part III — 2015 to 2020), Registration Manual & Circular Orders, and Kerala Service Rules (KSR Parts I, II, III) study modules.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Departmental Tests & KSR Study Material (വകുപ്പുതല പരീക്ഷകൾ)',
    order: 50,
  },
  {
    slug: 'kerala-registration-test-papers',
    nameEn: 'Kerala Registration Test Question Papers',
    nameMl: 'കേരള രജിസ്ട്രേഷൻ ടെസ്റ്റ് ചോദ്യപേപ്പറുകൾ',
    description:
      'Official Kerala PSC Departmental Test Question Papers for Registration Test Part I (Paper I & II), Part II, and Part III.',
    parentSlug: 'departmental-tests-study-material',
    ancestors: ['departmental-tests-study-material'],
    pathLabel: 'Departmental Tests → Kerala Registration Test Papers',
    order: 51,
  },
  {
    slug: 'ksr-service-rules-study-notes',
    nameEn: 'Kerala Service Rules (KSR) & Pension Study Modules',
    nameMl: 'കേരള സർവീസ് ചട്ടങ്ങളും (KSR) പെൻഷൻ പഠനക്കുറിപ്പുകളും',
    description:
      'Chapter-wise KSR study notes covering Pay Fixation, Additions to Pay, Combination of Appointments, Dismissal/Suspension, Compulsory Retirement, Leave Rules, Disciplinary Action, and Pension Calculation.',
    parentSlug: 'departmental-tests-study-material',
    ancestors: ['departmental-tests-study-material'],
    pathLabel: 'Departmental Tests → KSR & Service Rules Study Modules',
    order: 52,
  },

  // 7. PageMaker (.pmd) Converted PDF Editions
  {
    slug: 'pagemaker-pmd-converted-editions',
    nameEn: 'PageMaker (.pmd) Converted PDF Editions',
    nameMl: 'പേജ്‌മേക്കർ (.pmd) PDF പതിപ്പുകൾ',
    description:
      'Archival Adobe PageMaker (.pmd) publications converted into standard searchable PDF format: Pramanam Book, Model Settlement Deed (25 Settlement Deed), and History of Chitty.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'PageMaker (.pmd) Converted PDFs (പേജ്‌മേക്കർ PDF പതിപ്പുകൾ)',
    order: 60,
  },

  // 8. Aadharam Ezhuthu Exam (Quiz link category)
  {
    slug: 'aadharam-ezhuthu-exam',
    nameEn: 'Aadharam Ezhuthu Exam (Deed Writing)',
    nameMl: 'ആധാരമെഴുത്ത് ലൈസൻസ് പരീക്ഷ',
    description:
      'Kerala Document Writers’ Licensing Exam (ആധാരമെഴുത്ത് പരീക്ഷ) — Registration Act 1908, Kerala Stamp Act 1959, Document Writers’ Licence Rules 1960, Transfer of Property Act 1882 & PEARL SOPs.',
    parentSlug: null,
    ancestors: [],
    pathLabel: 'Aadharam Ezhuthu Exam (ആധാരമെഴുത്ത് പരീക്ഷ)',
    order: 70,
  },
];

/**
 * Generates a rich, multi-page, crystal-clear searchable PDF document from extracted text paragraphs
 * (used for converting `.pmd`, `.docx`, `.doc`, and `.xlsx` files into proper PDF documents, and as a
 * high-readability text-layer PDF representation).
 */
export function buildFormattedMultiPagePdfBuffer(options: {
  documentNumber: string;
  titleEn: string;
  titleMl: string;
  categoryLabel: string;
  laymanSummaryEn: string;
  expertSummaryEn: string;
  bodyLines: string[];
  sourceFileName: string;
}): Buffer {
  const cleanAscii = (s: string) =>
    (s || '')
      .replace(/[\r\t]+/g, ' ')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const escPdf = (s: string) =>
    cleanAscii(s)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  // Wrap lines at ~88 characters
  const wrapLine = (text: string, maxCols = 88): string[] => {
    const cleaned = cleanAscii(text);
    if (!cleaned) return [];
    const words = cleaned.split(' ');
    const out: string[] = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > maxCols) {
        if (current) out.push(current);
        current = w.slice(0, maxCols);
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) out.push(current);
    return out;
  };

  const allWrappedLines: string[] = [];
  allWrappedLines.push('=== LAYMAN & CITIZEN GUIDE (COMMON MAN SUMMARY) ===');
  allWrappedLines.push(...wrapLine(options.laymanSummaryEn, 86));
  allWrappedLines.push('');
  allWrappedLines.push('=== LAWYER, SCRIBE & EXPERT LEGAL REFERENCE ===');
  allWrappedLines.push(...wrapLine(options.expertSummaryEn, 86));
  allWrappedLines.push('');
  allWrappedLines.push(`=== FULL DOCUMENT TEXT (${cleanAscii(options.sourceFileName)}) ===`);

  for (const rawLine of options.bodyLines) {
    const w = wrapLine(rawLine, 86);
    if (w.length > 0) {
      allWrappedLines.push(...w);
    }
  }

  const linesPerPage = 34;
  const totalPages = Math.min(25, Math.max(1, Math.ceil(allWrappedLines.length / linesPerPage)));

  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  // Obj 1: Catalog, Obj 2: Pages, Obj 3: Helvetica, Obj 4: Helvetica-Bold
  addObj('<< /Type /Catalog /Pages 2 0 R >>');
  addObj('PLACEHOLDER_PAGES');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageObjIds: number[] = [];

  for (let p = 1; p <= totalPages; p++) {
    const pageSlice = allWrappedLines.slice((p - 1) * linesPerPage, p * linesPerPage);
    const streamLines: string[] = [
      'q',
      '0.99 0.98 0.96 rg 28 28 539 786 re f',
      '0.04 0.10 0.17 rg 28 744 539 70 re f',
      '0.80 0.41 0.21 RG 1.5 w 28 28 539 786 re S',
      'Q',
      'BT',
      `/F2 13 Tf 1 1 1 rg 44 788 Td (MUDRA PUBLICATIONS - KERALA REGISTRATION & LEGAL LIBRARY) Tj`,
      `/F1 9.5 Tf 0.96 0.78 0.25 rg 0 -18 Td (${escPdf(options.categoryLabel.slice(0, 68))}  |  Page ${p} of ${totalPages}) Tj`,
      `/F2 11.5 Tf 0.04 0.10 0.17 rg 0 -42 Td (Order / Ref ID: ${escPdf(options.documentNumber)}   |   Source: ${escPdf(options.sourceFileName)}) Tj`,
      `/F2 10.5 Tf 0.45 0.20 0.10 rg 0 -18 Td (${escPdf(options.titleEn.slice(0, 88))}) Tj`,
      '0.12 0.15 0.20 rg',
      '0 -10 Td',
    ];

    for (const ln of pageSlice) {
      const isHeader = ln.startsWith('===');
      if (isHeader) {
        streamLines.push(`/F2 9.5 Tf 0.55 0.25 0.10 rg 0 -16 Td (${escPdf(ln)}) Tj`);
        streamLines.push('/F1 9.5 Tf 0.12 0.15 0.20 rg');
      } else {
        streamLines.push(`/F1 9.5 Tf 0 -15 Td (${escPdf(ln)}) Tj`);
      }
    }

    streamLines.push('ET');
    const streamContent = streamLines.join('\n');
    const contentId = addObj(
      `<< /Length ${Buffer.byteLength(streamContent, 'utf-8')} >>\nstream\n${streamContent}\nendstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageObjIds.push(pageId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>`;

  let pdf = '%PDF-1.7\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, 'utf-8'));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf-8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf-8');
}
