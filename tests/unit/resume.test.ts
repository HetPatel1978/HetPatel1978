import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { containsPhone } from '../../src/lib/phone';

const PDF = 'public/resume.pdf';

async function pdfText(path: string) {
  const data = new Uint8Array(readFileSync(path));
  const doc = await getDocument({ data, verbosity: 0 }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    pages.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '));
  }
  return pages.join('\n');
}

describe('published résumé', () => {
  it('is a PDF', () => {
    expect(readFileSync(PDF).subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('contains no phone number in its text layer', async () => {
    const text = await pdfText(PDF);
    expect(text).toContain('Het A Patel'); // sanity: we really read the résumé
    expect(text).toContain('hetp2030@gmail.com');
    expect(containsPhone(text)).toBe(false);
  });
});
