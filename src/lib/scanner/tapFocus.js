// Maps a tap on the camera viewport to a normalized (0..1) point on the sensor
// image, for MediaTrack `pointsOfInterest`. The preview is drawn with
// object-fit: cover (cropped) and may be CSS-scaled around its centre, so the
// tap position relative to the box is not the sensor position.

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * @param {object} p
 * @param {number} p.tapX tap x relative to the viewport box, in CSS px
 * @param {number} p.tapY tap y relative to the viewport box, in CSS px
 * @param {{width: number, height: number}} p.box unscaled viewport box size
 * @param {number} p.videoWidth intrinsic stream width
 * @param {number} p.videoHeight intrinsic stream height
 * @param {number} p.cssZoom CSS scale applied around the box centre (1 = none)
 * @returns {{x: number, y: number} | null}
 */
export function mapTapToVideoPoint({ tapX, tapY, box, videoWidth, videoHeight, cssZoom = 1 }) {
  const { width, height } = box;
  if (!width || !height) return null;

  const zoom = cssZoom > 0 ? cssZoom : 1;
  // Undo the CSS scale (transform-origin: center) to get the unscaled box position.
  const ux = width / 2 + (tapX - width / 2) / zoom;
  const uy = height / 2 + (tapY - height / 2) / zoom;

  if (!videoWidth || !videoHeight) {
    return { x: clamp01(ux / width), y: clamp01(uy / height) };
  }

  // object-fit: cover — scale to fill, centre, crop the overflow.
  const scale = Math.max(width / videoWidth, height / videoHeight);
  const drawnW = videoWidth * scale;
  const drawnH = videoHeight * scale;
  const offsetX = (width - drawnW) / 2;
  const offsetY = (height - drawnH) / 2;

  return {
    x: clamp01((ux - offsetX) / drawnW),
    y: clamp01((uy - offsetY) / drawnH),
  };
}
