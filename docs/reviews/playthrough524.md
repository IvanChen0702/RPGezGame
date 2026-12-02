# Playthrough fixes 524

## Confirmed causes and behavior

## Production data repair

`tools/planning/restore_mist_capacity524.sql` was applied successfully on 2026-11-30. It backs up the prior planning version and active-season configurations, verifies the expected publication/value preconditions, and restores only the three capacity rules to 20. Runtime revision increments invalidate concurrent world updates. No player rows or inventory items are rewritten.

Readback confirmed production version `20261130-013239-mistcapacity524` and the active season both have all three capacities at 20.

## Verification

Battle balance, rewards and saved character progress are unchanged.
