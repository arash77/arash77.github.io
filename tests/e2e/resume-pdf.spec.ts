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
});
