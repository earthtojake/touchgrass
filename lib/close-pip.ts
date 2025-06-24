/**
 * Close PiP for the given HTMLVideoElement, if it is currently
 * the active PiP element in this tab / window.
 *
 * @param {HTMLVideoElement} video
 * @returns {Promise<void>}
 */
export async function closePip(video: HTMLVideoElement) {
  /* ---------- 1. Chromium, Firefox, Edge ----------- */
  if ("pictureInPictureEnabled" in document) {
    // Is *this* video the PiP window right now?
    if (document.pictureInPictureElement === video) {
      try {
        // Exits PiP and (optionally) resolves when the window disappears
        await document.exitPictureInPicture();
      } catch (err) {
        /* ignore if user/browser blocks it */
      }
    }
    // Nothing to do if some *other* element is in PiP
    return;
  }

  /* ---------- 2. Safari (macOS & iOS) -------------- */
  // webkitPresentationMode is "picture-in-picture" | "inline" | "fullscreen"
  if ((video as any).webkitPresentationMode === "picture-in-picture") {
    // Snap back to inline → PiP window closes.
    (video as any).webkitSetPresentationMode("inline");
  }
}
