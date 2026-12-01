import type { APIRoute } from 'astro';
import { renderResumePdf } from '@/lib/resumePdf';

// The German resume, built alongside resume.pdf from the same data (German
// text in the `de` fields of src/data/resume.ts). No fallback, as there.
export const GET: APIRoute = async () => {
  const pdf = await renderResumePdf('de');
  return new Response(new Uint8Array(pdf), {
    headers: { 'Content-Type': 'application/pdf' },
  });
};
