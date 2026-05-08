# Link

A local workspace-scoped bookmark manager. Save links into workspaces, tag them, search them, archive them. No login.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · MongoDB + Mongoose · Zod

## Setup

1. **MongoDB**: install locally or use Atlas. Default URI: `mongodb://localhost:27017/link`.
2. **Env**: copy `.env.example` to `.env.local` and adjust if needed.
3. **Run**:
   ```
   npm run dev
   ```
   Open http://localhost:3000.

## Data model

- `Workspace` — `{ ownerId, name, slug, color }`. `ownerId` is a fixed local user.
- `Link` — `{ workspaceId, ownerId, url, title, description, favicon, tags, notes, isArchived }`. Text index over title/description/tags/notes.

## Routes

- `/` — your workspaces, create new ones
- `/w/[slug]` — links list with search, tag filter, archive view
- `/w/[slug]/new` — add a link (server fetches title + favicon)
- `/w/[slug]/settings` — rename or delete
