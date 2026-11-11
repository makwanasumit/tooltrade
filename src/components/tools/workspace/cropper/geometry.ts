export interface CropRect { x: number; y: number; width: number; height: number }
export interface ImageBounds { width: number; height: number }
export type CropHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
export function transformedBounds(width: number, height: number, rotation: number): ImageBounds {
  const angle = rotation * Math.PI / 180;
  return {
    width: Math.max(1, Math.ceil(Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle)) - 1e-8)),
    height: Math.max(1, Math.ceil(Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle)) - 1e-8)),
  };
}
export function fitCrop(bounds: ImageBounds, ratio?: number): CropRect {
  const width = ratio ? Math.min(bounds.width, bounds.height * ratio) : bounds.width;
  const height = ratio ? width / ratio : bounds.height;
  return { x: (bounds.width - width) / 2, y: (bounds.height - height) / 2, width, height };
}
export function moveCrop(crop: CropRect, dx: number, dy: number, bounds: ImageBounds): CropRect {
  return { ...crop, x: clamp(crop.x + dx, 0, bounds.width - crop.width), y: clamp(crop.y + dy, 0, bounds.height - crop.height) };
}
export function resizeCrop(crop: CropRect, handle: CropHandle, dx: number, dy: number, bounds: ImageBounds, ratio?: number): CropRect {
  const west = handle.includes("w"), east = handle.includes("e"), north = handle.includes("n"), south = handle.includes("s");
  if (!ratio) {
    const left = west ? clamp(crop.x + dx, 0, crop.x + crop.width - 1) : crop.x;
    const right = east ? clamp(crop.x + crop.width + dx, crop.x + 1, bounds.width) : crop.x + crop.width;
    const top = north ? clamp(crop.y + dy, 0, crop.y + crop.height - 1) : crop.y;
    const bottom = south ? clamp(crop.y + crop.height + dy, crop.y + 1, bounds.height) : crop.y + crop.height;
    return { x: left, y: top, width: right - left, height: bottom - top };
  }
  const horizontal = east || west, vertical = north || south;
  const anchorX = west ? crop.x + crop.width : east ? crop.x : crop.x + crop.width / 2;
  const anchorY = north ? crop.y + crop.height : south ? crop.y : crop.y + crop.height / 2;
  const maxWidth = horizontal ? west ? anchorX : bounds.width - anchorX : 2 * Math.min(anchorX, bounds.width - anchorX);
  const maxHeight = vertical ? north ? anchorY : bounds.height - anchorY : 2 * Math.min(anchorY, bounds.height - anchorY);
  const useWidth = horizontal && (!vertical || Math.abs(dx) / crop.width >= Math.abs(dy) / crop.height);
  const desiredWidth = useWidth ? crop.width + (west ? -dx : dx) : (crop.height + (north ? -dy : dy)) * ratio;
  const width = clamp(desiredWidth, Math.min(1, ratio), Math.min(maxWidth, maxHeight * ratio));
  const height = width / ratio;
  return { x: west ? anchorX - width : east ? anchorX : anchorX - width / 2, y: north ? anchorY - height : south ? anchorY : anchorY - height / 2, width, height };
}
export function drawCrop(start: { x: number; y: number }, end: { x: number; y: number }, bounds: ImageBounds, ratio?: number): CropRect {
  const east = end.x >= start.x, south = end.y >= start.y;
  const width = Math.min(Math.max(1, Math.abs(end.x - start.x)), east ? bounds.width - start.x : start.x);
  const height = Math.min(Math.max(1, Math.abs(end.y - start.y)), south ? bounds.height - start.y : start.y);
  const w = ratio ? Math.min(width, height * ratio) : width;
  const h = ratio ? w / ratio : height;
  return { x: east ? start.x : start.x - w, y: south ? start.y : start.y - h, width: w, height: h };
}
/** Round shared boundaries rather than sizes independently, keeping export inside the image. */
export function pixelCrop(crop: CropRect, bounds: ImageBounds): CropRect {
  const x = clamp(Math.round(crop.x), 0, bounds.width - 1), y = clamp(Math.round(crop.y), 0, bounds.height - 1);
  const right = clamp(Math.round(crop.x + crop.width), x + 1, bounds.width), bottom = clamp(Math.round(crop.y + crop.height), y + 1, bounds.height);
  return { x, y, width: right - x, height: bottom - y };
}
