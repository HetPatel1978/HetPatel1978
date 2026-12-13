// Ordering helpers for publications and experience (newest first, stable).

const STATUS_RANK = { 'in-preparation': 0, published: 1, internal: 2 } as const;

interface PublicationLike {
  data: { year: number; title: string; status: keyof typeof STATUS_RANK };
}

/** Newest year first; within a year: in preparation, published, internal; then title. */
export function sortPublications<T extends PublicationLike>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) =>
      b.data.year - a.data.year ||
      STATUS_RANK[a.data.status] - STATUS_RANK[b.data.status] ||
      a.data.title.localeCompare(b.data.title),
  );
}

interface ExperienceLike {
  data: { start: string; end: string; role: string };
}

/** Current roles first, then by end month, then start month, newest first. */
export function sortExperience<T extends ExperienceLike>(items: readonly T[]): T[] {
  const endKey = (e: ExperienceLike) => (e.data.end === 'present' ? '9999-99' : e.data.end);
  return [...items].sort(
    (a, b) =>
      endKey(b).localeCompare(endKey(a)) ||
      b.data.start.localeCompare(a.data.start) ||
      a.data.role.localeCompare(b.data.role),
  );
}
