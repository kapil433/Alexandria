# Alexandria

**A Literary & Intellectual Atlas** — *Explore literature. Follow ideas. Build understanding.*

Alexandria is an interactive digital library bringing together world literature, fiction, essays, poetry, science fiction, author reading guides, interdisciplinary learning pathways, and a personal reading notebook.

## Explore

- World fiction from 101 country and regional sections
- Short stories and novellas
- Rediscovered and overlooked literary gems
- Indian literary and civilizational canon
- Science fiction across historical eras
- Essays, articles, and poetry
- Individualized author guides
- Polymath learning pathways and mental models

The atlas currently contains **3,081 catalogue placements** representing **2,812 canonical work IDs**, with intentional overlap across collections. These are catalogue IDs, not independently verified bibliographic editions.

## Refinements

- Removed unreliable or edition-dependent **book page counts**. Users can still enter page/chapter references in personal notes.
- Clarified catalogue placements versus unique work IDs.
- Clarified that external reading links do not necessarily provide free access.
- Improved responsiveness, reduced-motion support, and keyboard accessibility.
- Improved privacy of clean public HTML exports.

## Personal notes and privacy

Reading progress, ratings, summaries, custom books, and notes are held in your browser's local storage—not in the GitHub repository or on a server. Export a personal JSON backup from the app to transfer your work between devices.

**Do not publish personal backups or personal-edition HTML exports.**

## Development and hosting

The current public application is self-contained in `index.html`. No backend or package installation is required.

To preview locally, open `index.html` in a modern browser.

The GitHub Actions workflow at `.github/workflows/pages.yml` publishes the site to GitHub Pages after pushes to the `main` branch. Set **Settings → Pages → Build and deployment → Source: GitHub Actions** if needed.

Once enabled, the site URL is expected to be:

https://kapil433.github.io/Alexandria/

## Source and attribution

This is a curated reading atlas, not a repository of book texts. Publication and edition details may differ; links to third-party works are informational.
## Reading Atlas editorial enrichment (November 2026)

The November 2026 Reading Atlas consolidation included a bibliography-only enrichment from Reading Atlas's 3D catalogue manifest. This changes **catalogue data only**, not Alexandria's interface or reading tools.

- World Fiction: 739 placements across 101 country/regional sections (including North Korea).
- India Canon: 173 placements, strengthening Hindi, Bengali, Urdu, Tamil, Telugu and other regional literatures.
- Short Fiction: 264 placements, including cross-listed Bandi stories.
- Used-Bookstore Gems: 364 placements.
- Science Fiction: 108 placements.
- Interdisciplinary pathways: 53 subjects, including a correctly categorized witness-literature and memoir pathway.
- Author guides: 101, unchanged.

That earlier consolidation contained **2,787 placements and 2,694 canonical work IDs** before the subsequent Knowledge Library expansion, including intentional cross-listing. Exact title/author comparisons and unresolved candidates are recorded in `docs/atlas-source-comparison-2026-11.json`. Curated additions and provenance are in `data/atlas-curation-2026-11.json`; see `docs/atlas-content-audit-2026-11.md` for editorial limitations.

## Knowledge Library — four layers (November 2026)

The original expanded four-layer curriculum contained **75 Knowledge subjects and 1,182 curated Knowledge book placements** (historical snapshot, before the subsequent ReadingAtlas-style Explore revision) grouped into four complementary layers, using the established app layout, cards, progress tracking and reading studio:

1. **Nine mastery programmes (278 placements):** Mathematics; World & Comparative Philosophy with an emphasis on non-duality; Anthropology; Computer Science & Systems Design; AI, Product Management & Building; MBA, Marketing, Branding & Management; Complexity & Network Science; Writing Craft & Storytelling; and Entrepreneurship & Venture Building.
2. **Understand the World (55 subjects, 554 placements):** twelve broad scientific and intellectual domains spanning the natural sciences, social sciences, philosophy, politics, technology, design, business and arts. Ten new introductory foundations include Physics, Chemistry, Biology, Earth Science, Engineering, Political Science, Religion, Public Health, Human Geography and Economics.
3. **Great Nonfiction Library:** 250 distinct curated nonfiction books across eight editorial shelves, including cross-disciplinary titles such as *Gödel, Escher, Bach*.
4. **Recent & Highly Recommended Nonfiction:** 100 nonfiction selections grouped as 2024 (30), 2025 (33) and 2026 (37), with a dated selection snapshot, critical-list or prize-source links, and source recognition recorded with each entry.

**At the time of that expansion: 3,330 placements, 3,038 canonical work IDs, 75 Knowledge subjects, 101 country/region sections and 101 author guides.** Placements are not unique titles. A title can appear in more than one subject using its canonical work ID; some imported records retain source-specific bibliographic ID variants and require continued manual verification.

The [Knowledge Curation Audit](docs/knowledge-library-2026.md) describes the editorial method and caveats. Source datasets are versioned under `data/`. Run `node scripts/check-knowledge-library.cjs` for the regression suite. This project contains bibliographic descriptions and recommendations, not book texts. Site design, CSS and personal reading-data storage have not been redesigned.

## Earlier Knowledge classification refinement — November 2026

At that point the Knowledge Library contained **75 subjects and 1,182 reading placements**. Nine subjects are designated Mastery pathways (278 placements), including **Writing Craft** and **Entrepreneurship**; the other 55 broad Knowledge subjects (554 placements) retain their existing content. The Great Nonfiction (250) and Recent Nonfiction (100) shelves remain unchanged. Domain and purpose filters are separate; switching layers clears incompatible selections. No book data or visual styling was changed by this taxonomy refinement.

## Current Knowledge experience — accessible ReadingAtlas-style Explore (November 2026)

The current Knowledge library contains **43 subjects and 836 reading placements**, distributed as follows:

| Collection | Subjects/shelves | Book placements | Status |
| --- | ---: | ---: | --- |
| Designated Mastery | 9 | 278 | Exactly preserved |
| Explore Knowledge | 23 | 208 | Reorganized, with 5–10 books in each subject |
| Great Nonfiction | 8 | 250 | Exactly preserved |
| Recent Nonfiction (2024–2026) | 3 | 100 | Exactly preserved |

Explore Knowledge follows the **22 subject headings and ordering of ReadingAtlas's World Nonfiction** and includes a twenty-third subject, **Taste, Comedy, Color & Everyday Aesthetics** (10 books, including short Japanese works). The **277-book ReadingAtlas source** and its original subject descriptions are retained in `data/readingatlas-explore-2026.json`. Alexandria displays a deliberately compact, numbered 208-book selection, with the source book order, explanatory notes and subject connections preserved. The previous 55 specialized Explore subjects are also retained in the application's internal `legacyExploreSubjectArchive`, but are not displayed in the simplified Explore list.

**Dr. B. R. Ambedkar is Author Guide #102**, with a three-stage reading sequence and edition/companion guidance, matching the existing Author Guide format. The original reading IDs for his already-listed books have not been changed.

Across the entire Alexandria catalogue, there are **2,984 placements and 2,789 canonical work IDs** after removing redundant Explore placements from the active navigation. This is not a count of physical titles or editions; original books and the previous Explore paths remain archived in versioned source data.

The CSS, original embedded catalogue, personal reading notes/storage, and the selected nine Mastery, Great Nonfiction, and Recent Nonfiction reading sequences have not been modified. See `docs/readingatlas-explore-2026.md` for the source-to-Alexandria crosswalk, change scope and verification notes. Run `node scripts/check-readingatlas-explore.cjs` plus the Knowledge regression scripts to verify counts and source alignment.

## December 2026 — one entry per book, two Knowledge sections, separate synthesis questions

- **Duplicate books merged.** 65 books had entered the catalogue twice, under a long and a short title (*Thinking in Systems: A Primer* / *Thinking in Systems*) or with a different author spelling (`&` vs `and`). Each is now one work with one ID, shown with its fuller title. 32 repeated copies inside a single list (for example *Middlemarch* twice under the UK, *The Silk Roads* twice on the World History shelf) were removed. Four pairs that only share a name are kept as separate works: the *Hackers and Painters* essay vs. the book, the *Mythical Man-Month* title essay vs. the book, *Maximum City* dispatches vs. the book, and *System Design Interview* Volumes 1 and 2. The merge list is `DUPLICATE_WORK_GROUPS` in `index.html`; personal notes saved under an old ID move to the kept book automatically when the app loads or a backup is imported.
- **Knowledge is split into two sections.** *Section I · Polymath Knowledge Curriculum* (9 Mastery pathways, 23 Explore subjects) and *Section II · Nonfiction Library* (Great Nonfiction, Recent Nonfiction). Old `#knowledge/all` links open the section that holds the requested subject; `#knowledge/great` and `#knowledge/recent` deep links now work.
- **Different synthesis questions.** In the reading studio, curriculum books ask what problem the ideas solve, which models you can now use, and where they transfer to other fields. Nonfiction Library books, essays and Indian nonfiction ask for the thesis and evidence, the strongest criticism, and what changed in your thinking. Fiction keeps the general prompts. Answers are stored in the same three summary fields, so saved work and backups are unaffected.
- **Start Here.** Peter Burke's *The Polymath: A Cultural History from Leonardo da Vinci to Susan Sontag* (Yale, 2020) is the curriculum's orientation read.

After the December duplicate consolidation: **2,953 placements and 2,725 unique works**; Knowledge has 43 subjects and 821 placements (Mastery 264, Explore 208, Great Nonfiction 249, Recent Nonfiction 100). Run `node scripts/check-duplicate-books.cjs` to verify that no book appears under two IDs. (`scripts/check-atlas-curation.cjs` still asserts the November 2026 snapshot and was already failing before this change.)

## December 2026 — Foundational & Eye-Opening Atlas

The **Nonfiction Library** includes a dedicated [Foundational & Eye-Opening Atlas](https://kapil433.github.io/Alexandria/#knowledge/foundational-108), based on the supplied December 21, 2026 recommendation set. All 54 subjects are grouped into seven thematic clusters, with one foundational recommendation and one engaging companion per subject. Each pair includes edition or maintenance details, access information, a source link, rationale and limitations. The Atlas is searchable by subject and book, and uses the existing reading studio, personal notes and shelf.

The source contains 108 recommendations. Comparison with the active catalogue identified 32 already-listed works; six more use IDs from the archived Explore subjects to retain any personal records. This adds 76 unique active works. The Atlas retains the source's work-specific edition details and recommendation classifications, even when an existing work is cross-listed. The unchanged source is stored in `data/foundational-atlas-2026.json`. Edition, cost and source claims reflect that recommendation snapshot.

After the initial Atlas import: **3,061 placements, 2,801 canonical work IDs**, and **97 Knowledge subjects or shelves with 929 placements** (plus the curriculum orientation read). Mastery, Explore, Great Nonfiction and Recent Nonfiction retain their previously selected reading lists.

## December 2026 — Knowledge Explorer interface

The Knowledge Explorer now uses persistent section and collection navigation, contextual breadcrumbs, a grouped subject directory, and a focused reading panel. Mastery pathways retain their five-stage sequence and completed-book progress, Explore retains its numbered reading order, Great and Recent Nonfiction are presented as editorial shelves, and Foundational Atlas recommendations remain paired. Searching can be scoped to the current collection or all Knowledge, including the curriculum orientation read. On phones the directory and selected subject have dedicated views.

Book details use Alexandria's existing fonts, theme palette and Reading Studio. Opening a work preserves its originating subject, search, filters, scroll position and focus, including browser history. Every original catalogue record, source link, canonical work ID and personal reading record format is preserved. At the time of the interface redesign, exact catalogue and registry equality was verified against commit `9387a4c`. Run `node scripts/check-knowledge-library.cjs` to check the current source alignment. Run `node scripts/check-knowledge-numbering.cjs` to exercise the new navigation, reading views and storage behavior.

## December 2026 — Foundational Atlas expansion

The Foundational & Eye-Opening Atlas now has **64 subjects and 128 recommendations**. Ten new subject pairs cover Marketing & Customer Strategy, Brand Strategy & Management, Sales & Consultative Selling, Negotiation & Persuasion, Human Nature & Social Behavior, Memory & Learning, Neuroscience of Behavior & Emotion, Non-Dual Philosophy, Media Studies, and World Culture & Global Cultural Traditions. The original Neuroscience & Brain Function pair remains part of the Life, Mind & Bio-Frontiers cluster.

Publisher and academic source links, edition details, access, rationale and limitations are recorded in `data/foundational-atlas-expansion-2026-12.json`. The original 108 recommendations remain in the original source file and maintain their work IDs and relative order. Display numbering is updated to accommodate the new subjects within the existing clusters. Nine recommendations cross-list active works (including the original and expanded Influence editions), adding 11 unique active works.

Current catalogue totals are 3,081 placements and 2,812 canonical work IDs, including 107 Knowledge subjects or shelves and 949 reading placements (plus the curriculum orientation read).

## December 2026 — Community reader feedback

All 2,812 canonical catalogue works have a Reader Feedback tab in the Reading Studio, accessible from book cards across the collections. Readers can search the free, public Open Library API for work-level ratings by title and author, or open a live list of candidate Hacker News discussion links using its public Algolia search API. Ratings display the actual count and source work. When multiple plausible source records are returned, readers can choose the matching work. Discussion links show their date and thread title and require review before they can be considered recommendations. Requests are initiated by the reader, rate-limited and cached for five minutes within the session. Availability varies by title and source.

The initial Foundational Atlas pilot covers **14 works**, including 24 manually reviewed Hacker News comments about 12 works and work-matched Open Library rating snapshots for 10 works. Each reviewed discussion includes an original editorial paraphrase, the comment date, stance, edition scope and direct source link. Readers can refresh verified ratings through the work rating endpoint. The source and methodology are versioned in `data/reader-feedback-pilot-2026-12.json`.

Goodreads book links and Reddit discussion search links open the original services for each work. Goodreads stopped issuing public API keys, and Reddit's public Data API migration limits new access. No paid API accounts or keys are required. The feature stores source-linked editorial paraphrases and transient in-session search results, and preserves the curated reading order and pair structure.

While matching feedback, the original and expanded editions of *Influence* were connected to the original canonical work ID. The expanded recommendation retains its title, edition and rationale, and saved records under the earlier alternate ID migrate through the existing alias mechanism.
