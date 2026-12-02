# Release 529

Removed the retired exploration mode from all desktop/mobile navigation, preparation and battle integration, dedicated browser code/styles, backend endpoints and housekeeping, 32 dedicated art assets, obsolete one-off publishers and tests. Shared preparation providers, auction ID sanitization, equipment frame effects, normal battle states, and environmental fog remain. Shared picker filtering now explicitly hides excluded tiles even under the list view's important display rule.

Gem powder uses a new transparent, frameless q85 WebP with smooth sampling. Existing gem icons, costs and exchange behavior are unchanged. Exchange visual redesign will be reviewed separately.

## Database and source planning

`20261202083412_remove_mist529.sql` copies nine dedicated tables plus current/historical planning into the owner-only, non-exposed `retired529_backup` schema, verifies row counts, enables RLS, then removes the active objects. RESTRICT prevents deleting unknown external dependencies. The three planning trigger functions only read/write `data.MistConfig`; audited body hashes prevent removal if their scope changes. The shared legacy quest correction is retained and strips retired planning from future publishes. Main saves, claimed inventory, arena and World Boss data are untouched. Historical migrations remain immutable.

Full Apps Script: `tools/planning/maintenance482.gs` (maintenance529). Replace the old complete script, run `previewRetiredMode529`, then `applyRetiredMode529`, validate, publish and read back. It creates an independent workbook backup before removing retired source sheets/config; existing customized exchange prices survive. Source Google Sheets require this manual step because no connected sheet session is available.

Rollback: restore the pre-change tracked backend/frontend, recreate retired objects from historical migrations, then restore rows and planning from `retired529_backup` and saved function definitions in a reviewed transaction. Do not expose the backup schema or replay unrelated migrations on production.

## Validation

- PGlite: atomic cleanup, unknown-FK rollback, all 11 table backup counts, private schema privileges/RLS, old publisher protection and preserved saves/recipes/bosses.
- Full GS: syntax, read-only preview, external backup, removal, repeat safety and existing custom price preservation.
- Chromium desktop/mobile: mode absent, shared auction helper, normal preparation, equipment effects, inventory/equipment/gem filtering, small/landscape viewport, pet/config return geometry, portal planning refresh, exchange icon centering and smooth frameless powder.
- Normal/World Boss/extreme/relic/arena regeneration; five redesigned World Boss schedules; backend lease/read/cron regressions; static asset packaging and diff check.
- WebKit not run in this environment (required system library unavailable).
