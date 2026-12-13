import { describe, expect, it } from 'vitest';
import { containsPhone } from '../../src/lib/phone';

describe('containsPhone', () => {
  it.each([
    '+1 (555) 555-5555',
    '555-555-5555',
    '555.555.5555',
    '(555) 555 5555',
    '+44 20 7946 0958',
  ])('detects %s', (t) => expect(containsPhone(`call ${t} now`)).toBe(true));
  it.each([
    '10.22214/ijraset.2025.73089',
    'GPA 3.90/4.00',
    'vol. 13, 2025',
    'paperId=2410057',
    '7.8x',
  ])('ignores %s', (t) => expect(containsPhone(t)).toBe(false));
});
