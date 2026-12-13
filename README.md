# hetapatel.com

Personal portfolio of Het A Patel. Static [Astro](https://astro.build) site, hosted on Cloudflare Pages.

- Spec: [SPEC.md](SPEC.md)
- Plan and tasks: [tasks/plan.md](tasks/plan.md), [tasks/todo.md](tasks/todo.md)

## Develop

Requires Node 26 (see `.nvmrc`).

```sh
npm ci
npx playwright install chromium webkit   # first time only, for e2e tests
npm run dev       # http://localhost:4321
npm run check     # lint + unit + build + e2e (what CI runs)
```
