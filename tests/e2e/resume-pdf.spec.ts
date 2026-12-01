import { test, expect } from '@playwright/test';

// The PDFs are generated at build time from src/data/resume.ts (see
// src/lib/resumePdf.tsx). The download buttons link here, and dependency
// bumps merge unattended, so make sure they are still served and are real PDFs.
for (const path of ['/assets/resume.pdf', '/assets/lebenslauf.pdf']) {
  test(`${path} is a generated PDF`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(body.length).toBeGreaterThan(10_000);

    // Each resume is designed as one A4 page. A second page means either the
    // content grew (trim src/data/resume.ts; German runs longer than English)
    // or a renderer update broke the layout -- react-pdf 4.9 already doubled
    // line spacing once.
    const pages = body.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? [];
    expect(pages.length, `${path} should be exactly one page`).toBe(1);
  });
}
