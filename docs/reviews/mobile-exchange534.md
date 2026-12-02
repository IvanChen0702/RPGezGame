# Mobile exchange C layout (534)

The mobile exchange now groups recipes for the same reward type, ID and quantity into one selectable product. Existing artwork and published recipe prices are reused. The desktop A card layout remains in place.

Each product has an independent rectangular cost strip with a darker background and top divider. Material icons, amounts and the alternative marker stay on one line; exceptionally long published amounts scale within the strip instead of wrapping or clipping. The selected product has a fixed checkout area with explicit material options, availability, a detail button and the original confirmation flow. No transaction/backend or planning data changes are included.

The header incorporates the powder balance. Product ability details reuse inventory tooltips (mouse hover, mobile long press and the detail button). Category/search filters intersect, clear unavailable selections, and show an empty state without an exchange action. Short landscape viewports use a compact horizontal checkout.

## Verification

- `node tools/tests/exchange534-mobile.cjs`: 390×844, 320×568, 320×480 and 844×390; cost-strip bounds/nowrap, visible rows, fixed checkout, search/category intersection, empty results, stable dismantle tabs and cancellation.
- At 390×844, all 15 distinct products from the 20-recipe fixture fit. Smaller screens scroll only the product area.
- Explicit powder/gem selection, insufficient materials, protected gem exclusion, canonical RecipeID and gem IDs, and cancellation verified using local fixtures and an intercepted inventory action. No live player inventory was consumed.
- Details tested above the exchange window; touch hold does not accidentally change selection or trigger a trade.
- Maximum supported powder cost (1,000,000) checked inside the single-line strip. Mobile/desktop breakpoint redraw verified.
- `node tools/tests/exchange525-ui.cjs`: desktop A layout, filtering, prices, confirmation, dismantling and inventory powder regression at 1280×900 and 1024×600.
- All 80 inline scripts parse; static packaging includes 993 public files.

Review screenshots are in `/workspace/outputs/exchange-mobile534/` on the task workspace (not part of the public site).
