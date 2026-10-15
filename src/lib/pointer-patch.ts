if (typeof window !== "undefined" && typeof Element !== "undefined") {
  const originalRelease = Element.prototype.releasePointerCapture;
  if (originalRelease) {
    Element.prototype.releasePointerCapture = function (pointerId: number) {
      try {
        if (this.hasPointerCapture && this.hasPointerCapture(pointerId)) {
          return originalRelease.call(this, pointerId);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "NotFoundError") {
          // Swallow harmless NotFoundError when pointer capture was already released
          return;
        }
        throw err;
      }
    };
  }
}
