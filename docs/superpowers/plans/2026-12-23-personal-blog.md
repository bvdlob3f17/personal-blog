# Personal Blog Implementation Plan

**Goal:** Build a bespoke, high-aesthetic personal website (Modern Luxury / Bento Card style) featuring Technical Blog (`/blog`), Daily Moments (`/moments`), Project Portfolio (`/projects`), and About & Friends (`/about`), powered by the official Notion API (`@notionhq/client` v5+) with an anti-expiry Notion image proxy, graceful Demo fallback mode, and zero-cost Vercel deployment readiness in `d:\personal-blog`.

**Spec:** `docs/superpowers/specs/2026-12-23-personal-blog-design.md`

## Tasks

- [x] Task 1: Project scaffold, spec/plan docs & test setup
- [x] Task 2: Utilities, Shiki highlighter & KaTeX math renderer (TDD)
- [x] Task 3: Notion API client, mappers, recursive block loader & mock data repository (TDD)
- [x] Task 4: API routes (`/api/notion-image`, `/api/revalidate`, `/api/search`) & feeds (`rss.xml`, `sitemap.ts`, `robots.ts`) (TDD)
- [x] Task 5: Design system, global shell, navigation & `⌘K` command search
- [x] Task 6: Homepage Bento grid (`/`) & all core pages (`/blog`, `/blog/[slug]`, `/moments`, `/projects`, `/about`)
- [x] Task 7: Notion + Vercel deployment documentation (`README.md`) & end-to-end visual verification
