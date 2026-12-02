# v510 mobile picker layout and return viewport

Mobile equipment/gem pickers now use real backpack square tiles for grid view and the original full mobile rows for list view. Gem list rows retain base stats and a distinct special-effect frame. Rows keep their content height even with 114 entries, and filtered-out nodes remain hidden under the high-priority grid styles. Search and view switch share a row. Item IDs, direct equip/socket, long-press details, favorites and selection restrictions keep their original handlers.

The mobile picker previously used a lower stacking level than the equipment management modal. It now shares the desktop picker layer, with tooltips and confirmation layers above it. Escape closes the picker without also closing its underlying management page.

Pet management return now explicitly re-measures the mobile viewport and equipment panel after overlay removal and after the keyboard transition. Repeated plain open/close did not reproduce the reported device screenshot. Tests additionally simulate stale reduced viewport measurements and verify restored panel width and navigation position; this is a defensive correction, not proof of the exact device trigger.

No database, Apps Script or planning changes.
