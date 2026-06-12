---
phase: 3
slug: article-detail-experience
status: draft
shadcn_initialized: false
preset: quiet-landscape-study
created: 2026-05-11
---

# Phase 3 — UI Design Contract

> Visual and interaction contract for frontend phases. Generated in main session for Phase 3 article detail experience.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none |
| Preset | quiet-landscape-study article detail |
| Component library | none |
| Icon library | none |
| Font | system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif |

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Hairline offsets, tiny inline spacing |
| sm | 8px | Tag gaps, compact meta gaps |
| md | 16px | Default content spacing, summary padding units |
| lg | 24px | Card padding, local section spacing |
| xl | 32px | Meta-to-content separation, layout gaps |
| 2xl | 48px | Major content section breaks |
| 3xl | 64px | Page-level vertical rhythm on large screens |

Exceptions: 18px pill/card details from existing quiet-landscape-study components are allowed where already established in Phase 2.

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 18px desktop / 16px mobile | 400 | 1.9-1.95 |
| Label | 13-15px | 500-600 | 1.5-1.6 |
| Heading | 24-34px | 600-700 | 1.18-1.25 |
| Display | 34-42px | 700 | 1.1-1.14 |

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#eaf1ef` | Global page background, reading atmosphere |
| Secondary (30%) | `rgba(245, 250, 248, 0.96)` / `rgba(220, 234, 231, 0.78)` | Article card surfaces, summary block, footer-adjacent areas |
| Accent (10%) | `#2f5d66` | Blockquote rail, tag emphasis, subtle active reading accents |
| Destructive | `#b42318` | Reserved only for destructive admin actions; not used in public article detail |

Accent reserved for: blockquote rail, tag pills, inline emphasis for article navigation hover, anchor-heading affordances, and focus-visible states only.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | 返回首页 |
| Empty state heading | 文章不存在 |
| Empty state body | 这篇文章暂时不可访问，请返回列表继续浏览其他内容。 |
| Error state | 文章内容暂时无法加载，请稍后刷新重试或返回首页。 |
| Destructive confirmation | not applicable |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none | none | not required |

---

## Page Contract

### Core Reference
- Primary visual reference: `prototypes/quiet-landscape-study/article-detail.html`
- The final page should feel like a direct production adaptation of that prototype, not a new layout family.
- Reuse the existing public shell language from Phase 2: hero image treatment, nav pills, soft card surfaces, and footer tone.

### Required Page Structure
1. Public nav and hero wrapper remain at the top, matching existing public pages.
2. Detail page body uses a single-column reading layout inside a soft article card.
3. Above the Markdown body, the page must present:
   - title
   - description
   - author
   - published time
   - reading count
   - category
   - tags
4. Markdown content begins only after the metadata and description block.
5. Previous / next article navigation appears after the full body, following the prototype pattern.
6. Footer remains consistent with the rest of the public site.

### Detail Information Hierarchy
- **Title**: strongest visual element in the reading card.
- **Description**: rendered as a distinct intro/summary block before正文, softer than title but clearly separated from metadata.
- **Metadata row**: compact, muted, wrap-capable; should not overpower title or summary.
- **Tags**: shown as soft pills, visually lighter than navigation pills.
- **Reading count**: display as a peer item in metadata row, not as a badge or KPI widget.

### Width And Reading Feel
- Keep a comfortable long-form reading width, closer to the article-detail prototype than the Phase 2 listing card width.
- The body text line length should favor sustained reading over dense dashboard-like packing.
- On mobile, preserve the reading rhythm by reducing font size slightly but keeping generous line height.

---

## Markdown Rendering Contract

### Must Support
- Paragraphs
- H1-H3 level headings in article body hierarchy
- Ordered and unordered lists
- Blockquotes
- Inline links
- Images
- Inline code
- Code blocks
- Tables
- Task lists
- Heading anchors

### Rendering Rules
- Links should be visibly interactive but remain within the quiet-landscape-study palette.
- Images should feel editorial, not app-like: rounded corners, restrained shadow, no loud frames.
- Code blocks should use a darker contrasting surface similar to the prototype, with comfortable horizontal scrolling.
- Tables should prioritize legibility and overflow safety over heavy borders.
- Task lists should read like technical notes, not product checklist UI.
- Heading anchors should be present but understated; they should not dominate the heading text.

### Explicit Non-Goals For This Phase
- No embedded comments system
- No reactions / likes / sharing widgets
- No recommended articles rail
- No search/filter controls inside the detail page
- No rich interactive embeds beyond standard Markdown article content

---

## Previous / Next Navigation Contract

- Follow the prototype's dual-card navigation pattern.
- Each card should communicate direction first, then article title.
- Navigation should feel like continuation of reading, not like a promotional recommendation module.
- Maintain soft hover lift only; avoid strong animation or bold color inversion.
- If one side is missing (first or last article), layout should remain balanced without introducing a broken empty card.

---

## Interaction Contract

- Article title links from Phase 2 list pages should route directly into the detail page.
- Focus states must be visible for links, anchor headings, and previous/next cards.
- External custom links in nav keep current Phase 2 behavior.
- Error/empty detail states should remain inside the same public page shell rather than falling to an unstyled fallback.

---

## Component Guidance

### Reuse First
- Reuse `PublicNav` and `SiteFooter` directly.
- Reuse `public-page`, `public-page-main`, and `public-page-footer` shell structure already established in Phase 2.
- Reuse color tokens already defined in `frontend/app/globals.css`.

### New Detail-Specific UI Expected
- article hero/detail header block
- metadata row for detail page
- intro/summary block
- markdown prose styling block
- previous/next navigation cards

Avoid introducing a parallel design language or a different token family.

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
