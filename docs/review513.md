The pending loot detail previously offered a combined “收取／丟棄” primary button that opened another chooser, alongside a separate equipment discard button. It now offers “收取” directly and a red “丟棄” button for pending equipment, gems and legacy chests. Take sends only `loot/take`; discard retains the existing confirmation and sends only `loot/discard`.

Full category capacity disables take and shows a separate full-bag notice. The mobile detail renderer now respects the same disabled state/notice as the desktop detail. The take handler rechecks current loot existence, capacity and the mode action guard before dispatching; it never discards an item to make space. Normal owned-item manager behavior is unchanged.

Frontend only. No database or Apps Script changes.
