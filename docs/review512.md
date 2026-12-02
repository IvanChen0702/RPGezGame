# v512 mobile preparation viewport and orientation recovery

Saving a loadout removes a focused name input and rerenders preparation. The shared mobile shell previously used cached `visualViewport.height` and `offsetTop`; keyboard-size measurements could remain after a delayed dismissal without a subsequent resize event. The equipment fitter then correctly fitted to the wrong, short app, leaving a tiny equipment panel and raised navigation. Pet management, picker searches, and other input/modal returns share this shell; per-dialog timeout retries do not fix that dependency.

The shell now uses browser-managed `100dvh` with a `100vh` fallback and a fixed zero top. Visual viewport values remain available to the existing temporary gift overlays. Native pinch zoom is not disabled. Browser chrome/orientation can resize the layout without storing a keyboard height in the shell.

A separate WebKit rotation test found automatic equipment grid rows retaining landscape heights after portrait width returned (rows 111px vs current 68px columns). The existing mobile equipment fitter now derives four square rows from the current untransformed column width before computing scale. It clears the owned row override when leaving mobile fitting. This also covers the shared preparation room selector, without altering desktop fitting or equipment data.

No Apps Script, backend, game balance or player-save schema changes.
