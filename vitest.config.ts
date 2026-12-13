import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**'],
      reporter: ['text-summary'],
      // SPEC.md › Testing Strategy: the Medium integration stays fully covered.
      thresholds: { 'src/lib/medium.ts': { 100: true } },
    },
  },
});
