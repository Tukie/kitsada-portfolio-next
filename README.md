# Kitsada Portfolio

Single-page bilingual (English / Thai) portfolio site.

## Stack

- [Next.js 16](https://nextjs.org) (App Router)
- [next-intl](https://next-intl.dev) for `en` / `th`
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com)
- [GSAP](https://gsap.com) (ScrollTrigger, SplitText) + [Lenis](https://lenis.darkroom.engineering) for scroll motion
- AI chat backed by the Typhoon API (`app/api/ai/route.ts`)

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Create a `.env` (or `.env.local`) file with the key for the Typhoon API, used by the AI chat. The
variable is named `OPENAI_API_KEY` because Typhoon speaks the OpenAI API; requests go to
`api.opentyphoon.ai`. Without it the site works and the chat replies that it is unavailable.

```
OPENAI_API_KEY=...
```

`npm run lint` runs ESLint. The years of experience shown on the page come from `lib/experience.ts`,
and the site URL used for metadata and the sitemap from `lib/site.ts`.

## Branching model

| Level | Branch | Purpose |
|---|---|---|
| 1 | `master` | Production. Only receives merges from `dev` (or a `hotfix/*`). |
| 2 | `dev` | Integration. All work branches merge here first. |
| 3 | `feature/*`, `fix/*`, `chore/*`, `refactor/*`, `docs/*`, `hotfix/*` | Short-lived work branches. |

```
feature/* | fix/* | chore/* ...  --PR-->  dev  --PR-->  master
hotfix/* (branched from master)  --PR-->  master, then merged back into dev
```

- Work branches start from `dev`.
- A release is a PR from `dev` into `master`.
- `hotfix/*` starts from `master` for urgent production fixes, then is merged back into `dev`.
- `master` and `dev` are protected: changes land only through pull requests; no force pushes or deletions.

### Naming

- Use `feature/` (not `feat/`).
- Lowercase kebab-case after the prefix, e.g. `feature/ai-chat-history`, `fix/contact-form-content-type`.
