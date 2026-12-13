interface ProjectLike {
  data: { title: string; date: string; featured?: number };
}

/** Newest first by start month; ties broken by title so order is stable. */
export function sortProjects<T extends ProjectLike>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) => b.data.date.localeCompare(a.data.date) || a.data.title.localeCompare(b.data.title),
  );
}

/** Featured projects in rank order (1 first). */
export function featuredProjects<T extends ProjectLike>(items: readonly T[]): T[] {
  return items
    .filter((p) => p.data.featured !== undefined)
    .sort((a, b) => (a.data.featured ?? 0) - (b.data.featured ?? 0));
}
