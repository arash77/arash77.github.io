import { test, expect } from '@playwright/test';

// The PDF is generated at build time from src/data/resume.ts (see
// src/lib/resumePdf.tsx). Both download buttons link here, and dependency
// bumps merge unattended, so make sure it is still served and is a real PDF.
test('/assets/resume.pdf is a generated PDF', async ({ request }) => {
  const res = await request.get('/assets/resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
  const body = await res.body();
  expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  expect(body.length).toBeGreaterThan(10_000);

  // The resume is designed as one A4 page. A second page means either the
  // content grew (trim src/data/resume.ts) or a renderer update broke the
  // layout -- react-pdf 4.9 already doubled line spacing once.
  const pages = body.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? [];
  expect(pages.length, 'resume.pdf should be exactly one page').toBe(1);
});
