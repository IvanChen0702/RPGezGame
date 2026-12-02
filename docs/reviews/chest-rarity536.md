# Reward rarity placement v536

All active chest and pet egg result cards now put rarity in a top-left badge. Icons and names remain direct children and are centered as one vertical group. Existing artwork, reward effects and draw mechanics are retained. World BOSS receipts keep their compact layout and item inspection behavior; receipt messages are separate from rarity labels.

Pet labels and border colors resolve the highest trait quality from published PetQualities sort order, including 特殊 and 傳說. Prize tier names such as N/R/SR/SSR remain unchanged for applicable boxes.

Validation:
- `node tools/tests/chest536-ui.cjs`: 24 combinations (eight box/egg types, desktop 1280 and mobile 390/320); corner position, art/name center, bounds, single-result markup, quality labels, no duplicate rarity footer, no page errors.
- `node tools/tests/loot-town531-ui.cjs`: five viewport cases, including short mobile and landscape; world BOSS receipt visibility and item inspection remain valid.
- Inline JavaScript parsed with Acorn; public package built with `python tools/package_site.py`; `git diff --check` passed.

Screenshots are deterministic local layout simulations using published public planning fixtures, never live draws or player mutations. Fixed quest eggs show ten sample outcomes for layout review only and retain single-hatch actions. Evidence: `/workspace/outputs/chest-rarity536/applied/` (mobile/desktop screenshots and galleries).
