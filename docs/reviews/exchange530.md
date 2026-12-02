# Exchange A layout (530)

Applies the approved A design using existing exchange/item art: a dark shell, lighter blue-gray product cards, purple special-effect blocks and separate price footers. Desktop retains two columns; mobile uses one, with a compact header and toolbar for short landscape viewports. The modal height stays fixed between exchange and dismantle tabs, and product rows scroll independently.

Adds intersecting category/search filters with dynamic result counts and an empty-results state. Prices, reward quantities, gem-payment alternatives and dismantle ranges continue to come from published planning and current eligible inventory. Material shortage and post-exchange remainder are shown separately. Existing transaction/confirmation logic is unchanged; no GS, database, backend or asset update is needed.

Styles are limited to the exchange modal; shared inventory powder styling remains intact. Explicit max-content grid rows prevent older item-card rules from collapsing cards. Native checkbox appearance keeps dismantle selection visible.

Validation: Chromium 1280×900, 1024×600, 390×844, 320×568 and 844×390. Verified card/content geometry, modal bounds, scroll, category/search intersection, no results, powder prices, fixed tab geometry, exchange/dismantle cancellation, checked state and inventory powder. Reviewed desktop, portrait and landscape captures. All inline scripts parse; static asset package and diff checks pass. Safari/WebKit was not run in this environment.
