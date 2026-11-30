# Playthrough fixes 524

## Confirmed causes and behavior

- Equipment menu: earlier automation sometimes incorrectly looked for `role=button` instead of `menuitem`. Independent of that locator mistake, actual browser tests reproduced menu dismissal when `mistDecorate470_` restored the **map's** scroll while preparation remained open. The document-level scroll handler closed every equipment menu for any scroll. `finishUi206_` also unconditionally dismissed the menu on cosmetic refreshes. Menus now retain their anchor and survive unrelated scroll/decorative work; scrolling the anchor's container, outside clicks, Escape, resizing and removing the anchor still close them.
- Mist status refresh: the 20-second read used the mutation `loading` lock, disabling movement/actions for the entire network round trip. Cached reads now remain nonblocking and deduplicate themselves. Initial loading and real writes retain the lock. A state/owner/mutation epoch check discards stale read successes and failures, so a read cannot replace a completed write, clear an in-flight lock, or erase pending-operation recovery. Request IDs and expected revisions are unchanged.
- Guide: death artwork still showed energy 20 and airdrops still mentioned midnight only. Guide and detailed text now use current-season energy/resource rules with published planning fallback. Inventory descriptions use authoritative capacity values too.
- Inventory capacity: production planning `20261124-020313-cdbd5484` and active season `MIST_2026-11-30` both contained 10 for EquipmentCapacity/GemCapacity/ChestCapacity. This was a planning publication regression, not a rendering issue.

## Production data repair

`tools/planning/restore_mist_capacity524.sql` was applied successfully on 2026-11-30. It backs up the prior planning version and active-season configurations, verifies the expected publication/value preconditions, and restores only the three capacity rules to 20. Runtime revision increments invalidate concurrent world updates. No player rows or inventory items are rewritten.

Readback confirmed production version `20261130-013239-mistcapacity524` and the active season both have all three capacities at 20.

The maintained `.gs` defaults already contain 20. **The source Google Sheet still needs synchronization before its next publication**: run the existing `syncMistCapacity499()` in Apps Script (included in `tools/planning/maintenance482.gs` and separately in `tools/planning/sync_mist_capacity499.gs`). It reads the corrected published package and changes only these three sheet rows; it does not publish. There is no connected Sheets session in this workspace, so that sheet operation cannot be performed here. No new `.gs` deployment is needed if the existing helper is installed.

## Verification

- Chromium, desktop and mobile viewports: `tools/tests/mist507-sync.cjs` (definitive errors, unknown-outcome recovery, same request retry, nonblocking/deduplicated reads, stale response/error isolation, initial load, state switch and render failure).
- Chromium, desktop and mobile: `tools/tests/playthrough524-menu.cjs` (real equipment menu/picker, unrelated map scrolling/decorations, Escape, outside click, closing preparation).
- Chromium, desktop and mobile: `tools/tests/mist522-energy.cjs` (30/15 defaults, current-season overrides, 12/24-hour airdrop text, capacity, bars/countdown).
- Chromium, desktop and mobile: `tools/tests/preparation471.cjs` (normal preparation equipment/skill actions and mode isolation).
- `node supabase/tests/mist-capacity499.mjs`: 20th item accepted, 21st retained in overflow, discard/reclaim, chest overflow for all three inventory categories.
- `python3 tools/package_site.py`: 1,020 public files; `git diff --check` clean.
- WebKit could not launch: runtime lacks `libGLESv2.so.2`. Mobile checks above use Chromium viewport emulation, not an actual iPhone/Safari session.

Battle balance, rewards and saved character progress are unchanged.
