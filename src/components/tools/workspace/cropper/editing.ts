export interface ImageEffects { brightness?: number; contrast?: number; saturation?: number; grayscale?: boolean }
export function parseAspectRatio(width: string, height: string) {
  const w = Number(width), h = Number(height);
  if (!width.trim() || !height.trim() || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0 || w > 10000 || h > 10000 || w / h < 0.01 || w / h > 100) {
    throw new Error("Enter positive ratio values up to 10,000, with a ratio between 1:100 and 100:1.");
  }
  return w / h;
}
export function normalizeRotation(degrees: number) {
  if (!Number.isFinite(degrees)) throw new Error("Enter a valid rotation angle.");
  const value = ((degrees + 180) % 360 + 360) % 360 - 180;
  return Math.round((value === -180 && degrees > 0 ? 180 : value) * 10) / 10;
}
export function imageFilter(options: ImageEffects) {
  const values = [options.brightness ?? 100, options.contrast ?? 100, options.saturation ?? 100];
  if (values.some(value => !Number.isFinite(value) || value < 0 || value > 200)) throw new Error("Image adjustments must be between 0 and 200 percent.");
  return `brightness(${values[0]}%) contrast(${values[1]}%) saturate(${values[2]}%) grayscale(${options.grayscale ? 1 : 0})`;
}
export function exportDimensions(width: number, height: number) {
  if (![width, height].every(value => Number.isInteger(value) && value >= 1 && value <= 8000) || width * height > 16_000_000) throw new Error("Output must be 1–8000 pixels per side and at most 16 million pixels.");
  return { width, height };
}
