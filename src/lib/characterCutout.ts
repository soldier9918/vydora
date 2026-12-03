/** Pixel buffer shape shared by canvas ImageData and tests. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type BackgroundKind = "transparent" | "white" | "other";

const isClear = (d: Uint8ClampedArray, i: number) => d[i + 3] < 16;
/** Near-white, opaque: allows slight off-white/JPEG noise. */
const isWhite = (d: Uint8ClampedArray, i: number, min = 235) => d[i + 3] > 200 && d[i] >= min && d[i + 1] >= min && d[i + 2] >= min;

function borderIndexes(w: number, h: number) {
  const out: number[] = [];
  for (let x = 0; x < w; x++) { out.push(x, (h - 1) * w + x); }
  for (let y = 1; y < h - 1; y++) { out.push(y * w, y * w + w - 1); }
  return out;
}

/** Classifies the background from the image's outer edge: 90% clear = transparent, 90% white = white, else other. */
export function classifyBackground({ data, width, height }: Pixels): BackgroundKind {
  const edge = borderIndexes(width, height);
  let clear = 0, white = 0;
  for (const p of edge) { const i = p * 4; if (isClear(data, i)) clear++; else if (isWhite(data, i)) white++; }
  if (clear / edge.length >= 0.9) return "transparent";
  if ((white + clear) / edge.length >= 0.9) return "white";
  return "other";
}

/** Clears white connected to the edge (so white eyes or clothing inside the character stay), then softens the fringe. */
export function removeWhiteBackground(px: Pixels): Pixels {
  const { width: w, height: h } = px;
  const d = new Uint8ClampedArray(px.data);
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (const p of borderIndexes(w, h)) if (isWhite(d, p * 4, 225) || isClear(d, p * 4)) { seen[p] = 1; stack.push(p); }
  while (stack.length) {
    const p = stack.pop()!; d[p * 4 + 3] = 0;
    const x = p % w, y = (p - x) / w;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (!seen[n] && (isWhite(d, n * 4, 225) || isClear(d, n * 4))) { seen[n] = 1; stack.push(n); }
    }
  }
  // Light pixels touching the cleared area become partly see-through, avoiding a white halo.
  for (let p = 0; p < w * h; p++) {
    if (seen[p]) continue;
    const x = p % w, y = (p - x) / w;
    const touches = (x > 0 && seen[p - 1]) || (x < w - 1 && seen[p + 1]) || (y > 0 && seen[p - w]) || (y < h - 1 && seen[p + w]);
    if (!touches) continue;
    const i = p * 4, m = Math.min(d[i], d[i + 1], d[i + 2]);
    if (m > 180) d[i + 3] = Math.round(d[i + 3] * Math.min(1, (255 - m) / 75));
  }
  return { data: d, width: w, height: h };
}

export const REJECT_MESSAGE = "This image doesn't have a plain white background. Please upload your character on a plain white (or transparent) background so we can cut them out cleanly and place them into any scene.";

/** Browser: returns a transparent PNG of the character, or throws REJECT_MESSAGE. */
export async function cutOutCharacter(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("This file isn't a readable image.")); i.src = url; });
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!; ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, c.width, c.height);
    const kind = classifyBackground(px);
    if (kind === "other") throw new Error(REJECT_MESSAGE);
    if (kind === "transparent" && file.type === "image/png") return file;
    const out = removeWhiteBackground(px);
    ctx.putImageData(new ImageData(out.data, out.width, out.height), 0, 0);
    const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't process this image."))), "image/png"));
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".png", { type: "image/png" });
  } finally { URL.revokeObjectURL(url); }
}
