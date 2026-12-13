/**
 * Phone-number detector used by privacy tests (SPEC.md › Success Criteria 12).
 * Matches formats like +1 (555) 555-5555, 555-555-5555, 555.555.5555 and +44 20 7946 0958,
 * but not DOIs or version strings such as 10.22214/ijraset.2025.73089.
 * Keep in sync with PHONE in scripts/redact-resume.py.
 */
export const PHONE_PATTERN =
  /(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|\+\d{1,3}(?:[\s.-]\d{2,4}){2,4}\b/;

export function containsPhone(text: string): boolean {
  return PHONE_PATTERN.test(text);
}
