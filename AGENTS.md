<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Design system

- All visual values live in `design-system/tokens.css`. To change the look, edit that file, not components or pages.
- Build screens from `@/components/ui`, and style them with the token classes (`bg-surface`, `text-ink`, `text-title-1`, `rounded-xl`, `glass`). `/design-system` shows everything.
- Do not hard-code colours, font sizes, radii or shadows. Tailwind's stock ones (`bg-blue-500`, `text-sm`) are switched off. If a value is missing, add a token to `tokens.css` and expose it in `design-system/theme.css`.
- App photos live in `assets/photos/`. Use only sharp, free-licence photos (at least twice the size they are shown at), and list each one in `assets/photos/CREDITS.md`. When `object-cover` crops a photo, `sizes` must describe the uncropped width, or it looks soft.
- To keep one section light or dark (for example text over a photo), set `data-theme` and `text-ink` on it.
- Pass `className` to UI components for layout only (margin, width, grid), not to override their style.

## Accounts and security

- Every private page and server action must call `requireUser()` from `lib/server/auth.ts`. `proxy.ts` is only a first check.
- Always limit queries to the signed-in user's id. Never accept a user id from the browser.
- Validate all input on the server with zod. Put rules used by forms in `lib/validation.ts` so the browser shares them.
- Use `$1` query parameters. Never build SQL from input.
- Code that touches secrets or the database goes in `lib/server/` and starts with `import "server-only"`.
- Add database changes as a new numbered file in `db/migrations/`, then run `npm run db:migrate`. Do not edit a migration that has run.
- Build route handlers for signed-in people with `userRoute()` from `lib/server/api.ts`. It checks the session and the origin, and hides error details.
- Keep one source for each fact: onboarding questions and their order in `lib/onboarding.ts`, form rules in `lib/validation.ts`, upload rules in `lib/photos.ts`, database settings in `db/connection.mjs`. Reuse these and `components/ui` instead of copying.
- Photos live in a private R2 bucket. Use `lib/server/photos.ts`; never make the bucket public or send its URLs to the browser.
- Send email only through `lib/server/email.ts`, and never put user-written text in it. One-time links go through `lib/server/email-links.ts`.
- Build account forms with `CheckedForm` or `ActionForm` from `components/auth/`.
