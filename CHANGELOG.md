# Changelog

## v1.0.7 - 2026-12-08

- Added a discreet private-workspace link to the public footer.
- Added a persistent return-to-portfolio button inside the private vault.

## v1.0.6 - 2026-12-08

- Added separate private-vault fields for interview transcripts and review files.
- Kept the original transcript and review document as private attachments.

## v1.0.5 - 2026-12-08

- Removed the two named creative accounts from the public content page.
- Replaced identifying event titles with generic creative-project labels.
- Added an explicit "account name hidden" status.

## v1.0.4 - 2026-12-08

- Rebuilt the public resume from the December 2026 version.
- Added the UE5 third-person action-interaction demo and updated the game practice section.
- Added current project links and refreshed the engineering skills line.
- Preserved the 1111 alias and omitted the phone number from the public resume.

## v1.0.3 - 2026-12-07

- Added a noindex private vault workspace at `/vault/` backed by a separate private GitHub repository.
- Added Sveltia CMS with structured written-test and interview record fields.
- Added self-hosted CMS runtime assets to avoid a third-party script dependency.
- Added a deployed Cloudflare Workers authentication service for admin, editor and viewer roles.
- Verified admin writes and viewer read-only access against the private GitHub repository.
- Kept the vault unlinked from public navigation and excluded it from robots crawling.

## v1.0.2 - 2026-12-06

- Added verified online play links to the eight game concepts and Witch's Monster Workshop.
- Added project cover artwork to the project grid, concept archive and concept detail pages.
- Added a dedicated Smiling Shell cover while leaving its unverified play link unpublished.
- Added external-link affordances to project cards and expanded project detail actions.

## v1.0.1 - 2026-12-06

- Added the provided pastel sky artwork as an optimized site-wide background image.
- Added a shallow color veil to preserve text contrast across the home, project and Journal pages.
- Kept the existing pastel design tokens and responsive layout unchanged.

## v1.0.0 - 2026-12-06

- Removed the duplicate Witch's Monster Workshop and Smiling Shell concept entries from the new-project collection.
- Removed the featured project block from the homepage and updated the main headline.
- Replaced the black-and-red theme with a pastel pink, lavender and blue palette.
- Rebuilt the public resume using the updated December 2026 experience while preserving the 1111 alias and withholding the phone number.

## v0.9.2 - 2026-12-06

- Added a non-secret `.env.example`.
- Added an automated security check covering worktree files, deployment output, tracked paths and Git history.
- Made GitHub Pages deployment fail before upload when the security check does not pass.

## v0.9.1 - 2026-12-05

- Replaced the separate Game Concept Archive entry block with a unified sixteen-project grid.
- Added all ten game concepts as project cards alongside the six existing case studies.
- Added a dedicated "新游戏概念" filter and normalized desktop, tablet and mobile card layouts.

## v0.9.0 - 2026-12-04

- Added a new Game Concept Archive with ten complete game design documents.
- Added a collection index and ten standalone project detail pages.
- Preserved each project's design goals, core loop, systems, balance, production and risk sections.
- Added six real screenshots from the playable visual-novel project.
- Added a featured collection entry on the main Projects view.

## v0.8.1 - 2026-11-14

- Replaced the warm-white and teal palette with a charcoal, warm-white and crimson visual system.
- Updated the main portfolio, Journal, favicon, manifest and 404 page to the black-and-red theme.
- Kept the simplified layout, project data, navigation and Journal content unchanged.

## v0.8.0 - 2026-11-14

- Replaced the dense dashboard-style homepage with a clean two-column editorial layout.
- Simplified navigation, project cards, growth sections, content sections and contact sections.
- Unified Journal pages with the main portfolio's warm white, deep teal and coral visual system.
- Removed the Journal's dotted background, floating cards and pill-style tags.
- Improved mobile and tablet typography, spacing and navigation behavior.
- Kept the existing static architecture, project router, Journal content pipeline and GitHub Pages deployment.

## v0.7.1 - 2026-11-07

- Standardized the Journal category display name from "生长系统" to "成长系统".

## v0.7.0 - 2026-11-07

- Published Journal Day 02–08 while preserving the original discussion and design reasoning.
- Completed the reward, feedback and growth topic counts with eight published articles.
- Updated the Journal homepage to show Day 08 as the latest article and to use the "从系统拆解到原创设计" introduction.
- Prevented duplicate article titles from appearing below each article hero.

## v0.6.1 - 2026-11-04

- Added versioned CSS and JavaScript URLs to prevent stale GitHub Pages assets after deployment.
- Fixed the journal entry rendering with cached pre-journal styles.

## v0.6 - 2026-11-04

- Added the standalone Game Design Journal landing page and article pages.
- Published the first reward-system article with its original discussion and revision process intact.
- Added a Markdown and JSON content pipeline with image metadata and link-path validation.
- Added a journal entry point to the existing growth view without changing the site router.
- Kept the existing GitHub Pages deployment flow and published only generated static files.

## v0.5 - 2026-11-02

- Reworked the website into a tabbed career archive with role, project, demo, growth, content and contact views.
- Added the independent game case "魔女的怪物工坊" with explicit human-AI collaboration boundaries.
- Added content and community practice for the Lapland community account and the original visual account.
- Removed the full-duplex voice project from the website, project data and public resume.
- Updated availability to Shenzhen in November 2026 and other regions by the end of December 2026.
- Added a public-facing resume PDF and an editable content collection workbook.
- Added GitHub Pages deployment automation.
- Replaced the public display name with the anonymized label "1111号".
- Removed automatic Pages enablement because it requires a separate elevated token; Pages is enabled once in repository settings.
