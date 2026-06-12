---
phase: 2
slug: public-listing-and-navigation
status: draft
shadcn_initialized: false
preset: none
created: 2026-05-10
---

# Phase 2 — UI Design Contract

> Visual and interaction contract for the public homepage, navigation, listing, filters, and footer.

---

## Phase Surface Area

This UI-SPEC only covers the Phase 2 interfaces that are actually required now.

### In Scope
- Public home page layout
- Top navigation bar
- Left sidebar with categories and yearly archive
- Article listing cards or list rows
- Previous / next pagination controls
- Footer with copyright, total visit count, and filing placeholder
- Filter interaction states for category and year routes
- Empty states for no articles / no matching filter result
- Basic responsive behavior for public listing layout

### Out of Scope
- Article detail page design
- Admin page design beyond Phase 1 shell
- Tag aggregation page
- Rich editor or article management interfaces
- Search UI
- Comment UI

Source: `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/phases/02-public-listing-and-navigation/02-CONTEXT.md`.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none |
| Preset | not applicable |
| Component library | none — continue minimal custom tokens and local components |
| Icon library | none required in Phase 2 |
| Font | system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif |

Decision note: 延续 Phase 1 的最小自定义 design tokens，不在本阶段引入 shadcn。Phase 2 先保证信息架构、导航和阅读效率。

---

## Layout Contract

### Desktop Layout
- Overall page max width: 1200px
- Top navigation spans full width with centered inner container
- Main content area uses two-column layout:
  - Left sidebar: 240px width
  - Main list area: remaining width
- Gap between sidebar and main list: 32px
- Page top padding below navigation: 32px
- Page bottom spacing before footer: 64px

### Tablet Layout
- Sidebar may reduce to 220px
- Main column remains dominant
- Maintain two-column layout as long as width allows readable article list

### Mobile Layout
- Collapse from two columns to single column
- Sidebar content moves above article list as stacked sections
- Navigation wraps or compacts, but About and custom links remain visible
- Pagination remains inline and tappable

### Structural Order
1. Top navigation
2. Main content wrapper
3. Sidebar section(s)
4. Article list section
5. Pagination
6. Footer

---

## Spacing Scale

Use the same scale family established in Phase 1:

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight inline separation |
| sm | 8px | Label-to-count gap, metadata gap |
| md | 16px | Standard list/card spacing |
| lg | 24px | Section block spacing |
| xl | 32px | Page/content padding |
| 2xl | 48px | Large section separation |
| 3xl | 64px | Footer/top breathing room |

Exceptions: none

Additional Phase 2 layout rules:
- Navigation inner horizontal padding: 24px desktop, 16px mobile
- Sidebar section spacing: 24px
- Article item vertical spacing: 24px
- Divider spacing between list items: 24px
- Footer vertical padding: 24px

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 16px | 400 | 1.6 |
| Label | 14px | 600 | 1.4 |
| Heading | 20px | 600 | 1.2 |
| Display | 28px | 600 | 1.2 |
| Meta | 14px | 400 | 1.5 |

Rules:
- Home page title, if shown, uses `Display`
- Sidebar section titles use `Heading`
- Article titles use `Heading`
- Article summary uses `Body`
- Meta information (date, counts, category count) uses `Meta`
- Navigation link text and filter links use `Label` or 16px regular
- Do not introduce tiny 12px UI text in public reading surfaces

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | #F8FAFC | Global page background |
| Secondary (30%) | #FFFFFF | Content surfaces, sidebar cards, footer surface |
| Accent (10%) | #2563EB | Current nav item, active filter, pagination link, interactive text |
| Text primary | #0F172A | Titles and key copy |
| Text muted | #475569 | Secondary metadata and helper text |
| Border | #CBD5E1 | Dividers, cards, list separators |
| Disabled | #94A3B8 | Inactive pagination or unavailable state |

Rules:
- Accent only marks active nav/filter/pagination focus and important links
- Passive article text should never use accent
- Footer remains lower contrast than main content but still readable
- Empty-state hints use muted text, not disabled text

---

## Navigation Contract

### Top Navigation
Must contain, in this order:
1. Site name / brand
2. 首页
3. 关于网站
4. Configured custom links

Rules:
- 首页 is highlighted when on public home/list routes
- 关于网站 routes to the About article entry when available
- Custom links open in new window/tab by default
- Navigation should not expose admin actions in public area

### Brand / Site Name
- Brand text appears at left
- It is clickable and routes to home page
- Use `Heading` or strong 20px equivalent

---

## Sidebar Contract

### Sidebar Sections
Left sidebar contains exactly two first-class sections in Phase 2:
1. 分类
2. 年份归档

### Category List
- Each category row shows:
  - category name
  - article count
- Clicking a category routes to its dedicated listing route
- Active category is visually distinguished using accent text or accent marker
- Only one category filter can be active at a time

### Year Archive List
- Each year row shows:
  - year
  - article count
- Clicking a year routes to its dedicated archive route
- Active year is visually distinguished similarly to category active state
- Only one year filter can be active at a time

### Sidebar Visual Style
- Sidebar may use card-like grouped sections or flat stacked sections
- Count badges should be understated, not pill-heavy or decorative
- Avoid dense tree navigation; keep it scannable and lightweight

---

## Article List Contract

### Ordering
- Default order is published date descending

### Article Item Content
Each article item must show:
1. Title
2. Summary / overview
3. Published date
4. Optional tags preview if already available from current data

Rules:
- Summary uses `description` if present; otherwise first 30 characters of content-derived text
- If there is no image/cover, do not add placeholder image blocks
- Titles must be clearly clickable to article detail routes in Phase 3-compatible way
- The list design should work equally well without thumbnails

### Visual Form
- Prefer clean vertical list or minimal cards
- Avoid dashboard/table aesthetics for public reading surface
- Each item needs clear separation through spacing and/or divider, not heavy borders everywhere

---

## Pagination Contract

### Pagination Controls
- Use only two controls in Phase 2:
  - 上一页
  - 下一页

Rules:
- Disabled state is visible when there is no previous/next page
- Current page number may be shown as supportive text but is not required
- Controls sit below the article list, aligned to the reading column
- Controls must remain usable on mobile

---

## Footer Contract

Footer must include:
- Copyright text
- Total visit count
- Filing /备案 placeholder text region

Rules:
- Footer is informational, not a second navigation hub
- About link is not required in footer because it already lives in top nav
- Filing placeholder should visually exist even if real filing data is not yet configured

---

## Empty And Filter States

### No Articles Yet
- Heading: `暂无文章`
- Body: `当前还没有可展示的文章。`

### No Matching Filter Result
- Heading: `没有符合条件的文章`
- Body: `请切换分类或年份后再试。`

Rules:
- Empty state appears in article list area, not as a full-page error
- Sidebar remains visible so users can switch filter immediately

---

## Interaction Rules

- Category click and year click are route changes, not client-only local filter toggles
- Single active filter only: category OR year
- Active navigation/filter state must be visible without animation dependency
- Hover states may be subtle but clickable text must remain clearly interactive
- Pagination controls should preserve reading continuity and not jump unpredictably

---

## Responsive Behavior

- On small screens, sidebar content stacks above article list
- Navigation may wrap onto multiple lines if needed, but primary links stay visible
- Counts remain readable and aligned
- Footer content can stack vertically on mobile

---

## Copywriting Contract

Required labels:
- 首页
- 关于网站
- 分类
- 年份归档
- 上一页
- 下一页
- 暂无文章
- 没有符合条件的文章

Rules:
- Public-facing copy uses concise Simplified Chinese
- Avoid admin/management language in visitor-facing UI
- Article summaries should remain plain and readable, not system-sounding

---

## Accessibility Baseline

- Navigation links must be keyboard reachable in visible order
- Active nav/filter states must not rely on color alone
- Counts must remain readable when adjacent to labels
- Pagination controls need clear disabled vs enabled distinction
- Main content should preserve good reading line length
- Sidebar headings should be semantic headings, not just styled spans

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none | not required — Tool: none for Phase 2 |
| third-party registries | none | not applicable |

---

## Source Notes

| Contract Area | Source |
|---------------|--------|
| Left sidebar + main list layout | `02-CONTEXT.md` D-01 |
| Sidebar content limited to categories + years | `02-CONTEXT.md` D-02 |
| Footer contents | `02-CONTEXT.md` D-03 |
| About in top navigation | `02-CONTEXT.md` D-04 |
| Default ordering / summary / pagination | `02-CONTEXT.md` D-05 D-06 D-07 |
| Single-filter rule and route-driven filters | `02-CONTEXT.md` D-08 D-09 D-10 |
| Custom links open in new window | `02-CONTEXT.md` D-12 |
| Existing token baseline | `01-UI-SPEC.md` |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
