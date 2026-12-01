import type { APIRoute } from 'astro';
import { renderResumePdf } from '@/lib/resumePdf';

// Built into dist/assets/resume.pdf on every build (including the nightly
// deploy), so the download always matches /resume. No fallback on purpose: if
// the PDF cannot be rendered, the build should fail rather than ship a stale
// or missing file.
export const GET: APIRoute = async () => {
  const pdf = await renderResumePdf();
  return new Response(new Uint8Array(pdf), {
    headers: { 'Content-Type': 'application/pdf' },
  });
};
