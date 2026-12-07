/** Smooth visual handoff from a captured ending frame to the next live frame. */
export function frameBlend(elapsed: number, duration = 0.8) {
  const p = Math.max(0, Math.min(1, elapsed / duration));
  return p * p * (3 - 2 * p);
}

export function drawContained(ctx: CanvasRenderingContext2D, source: CanvasImageSource, width: number, height: number, alpha = 1) {
  const size = source as { videoWidth?: number; videoHeight?: number; width?: number; height?: number };
  const w = size.videoWidth || size.width || width, h = size.videoHeight || size.height || height;
  const scale = Math.min(width / w, height / h);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(source, (width - w * scale) / 2, (height - h * scale) / 2, w * scale, h * scale);
  ctx.restore();
}