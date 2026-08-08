# Changelog — Solvix

Format: date, one-line summary. Full detail/rationale in [ACTIVITY-LOG.md](ACTIVITY-LOG.md).

## 2026-08-08

- Added docs set: CLAUDE.md, PRD.md, ARCHITECTURE.md, DESIGN.md, DATABASE.md, API.md, CHANGELOG.md.

## 2026-08-03

- Initial build: animated marketing site + clickable admin dashboard on seeded data.
- Fixed chat stream buffering bug (producer ran inside `ReadableStream.start()`, delaying headers).
- Fixed confidence histogram never animating (`whileInView` on zero-height element).
- Fixed sparklines rendering as dotted lines (`pathLength` on `<polyline>`).
- Fixed braid path generator producing kinked curves.
- Fixed channel adapter connector hidden at desktop width / mispositioned label.
- Fixed ticker number formatting and pre-hydration flash.
- Fixed hardcoded "2 need attention" count on documents table.
- Rewrote site copy to plain English throughout.
