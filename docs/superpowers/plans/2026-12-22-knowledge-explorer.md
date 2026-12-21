# Knowledge Explorer Interface Implementation Plan

**Goal:** Improve browsing across Alexandria’s existing Knowledge and Nonfiction collections while preserving their hierarchy, reading intentions, and every catalogue record.

**Architecture:** Keep the single-file application. Use its established theme variables, typography, canonical work registry, Reading Studio and persistence format. Within Knowledge, consolidate navigation into section and collection controls, a grouped directory, and a responsive reading panel.

**Tech stack:** Existing HTML, CSS and JavaScript; dependency-free Node regression scripts and browser verification.

## Constraints

- Retain all five collections, 97 subjects, 929 book placements, and the curriculum orientation read. Preserve source order, book metadata, recommendations and canonical IDs.
- Retain all three themes, existing global destinations, backward-compatible URLs, and personal library, notes and backups.
- Maintain the distinct reading purpose of Mastery, Explore, Great Nonfiction, Recent Nonfiction and the Foundational Atlas.

## Implementation

1. Replace the Knowledge layout with a cohesive shell, compact section tabs and collection navigation, scoped search, breadcrumbs and an accessible grouped subject directory. Ensure phone layouts show the directory or selected subject without a long stacked list preceding the selected books.
2. Render collection overviews and purpose-specific layouts. Mastery retains its five stages, Explore its numbered sequence, Great and Recent their editorial shelves, and Atlas its paired recommendations. Book cards expose the complete original metadata and keep source, save and Studio actions.
3. Support canonical collection/subject URLs with legacy route compatibility. Preserve selection, search, filters, scrolling and focus when moving through the explorer or opening and closing the Reading Studio. Keep section-specific synthesis prompts for cross-listed works.
4. Update the existing regression tests to verify semantic behavior, all source fields and complete catalogue parity with the pre-redesign baseline. Exercise desktop and phone viewport, each theme, search and filters, browser back/forward, save and Studio restoration. Check the public export and persistence contract through the existing app mechanisms.
