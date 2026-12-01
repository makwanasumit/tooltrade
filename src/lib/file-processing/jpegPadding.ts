/**
 * Upload portals often set a minimum file size (for example 20 KB) that a small, clean JPEG cannot reach.
 * Comment (COM, 0xFFFE) segments are ignored by decoders, so adding them raises the byte count while
 * leaving every pixel unchanged.
 */
const MAX_SEGMENT_DATA = 65533; // a segment length field is 16 bits and includes its own 2 bytes

export function padJpegToMinBytes(bytes: Uint8Array, minBytes: number): Uint8Array {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("Padding needs a JPEG file.");
  const missing = minBytes - bytes.length;
  if (missing <= 0) return bytes;
  const segments: Uint8Array[] = [];
  let remaining = missing;
  while (remaining > 0) {
    // Each segment adds 4 bytes of marker and length on top of its data; very small remainders round up to 5.
    const data = Math.min(MAX_SEGMENT_DATA, Math.max(1, remaining - 4));
    const segment = new Uint8Array(4 + data);
    segment[0] = 0xff; segment[1] = 0xfe;
    segment[2] = (data + 2) >> 8; segment[3] = (data + 2) & 0xff;
    segment.fill(0x20, 4); // spaces
    segments.push(segment);
    remaining -= segment.length;
  }
  const output = new Uint8Array(bytes.length + segments.reduce((sum, s) => sum + s.length, 0));
  output.set(bytes.subarray(0, 2), 0); // SOI
  let offset = 2;
  for (const segment of segments) { output.set(segment, offset); offset += segment.length; }
  output.set(bytes.subarray(2), offset);
  return output;
}
