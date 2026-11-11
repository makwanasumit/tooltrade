import { exportDimensions, imageFilter } from "@/components/tools/workspace/cropper/editing";
import { bitmap, canvasBlob, checkAbort, requireKind, type ToolOutput } from "./core";
export interface CropOptions {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    flipX: boolean;
    flipY: boolean;
    format: string;
    background: string;
    outputWidth?: number;
    outputHeight?: number;
    quality?: number;
    brightness?: number;
    contrast?: number;
    saturation?: number;
    grayscale?: boolean;
}
export function cropBounds(width: number, height: number, o: CropOptions) {
    if (![o.x, o.y, o.width, o.height, o.rotation].every(Number.isFinite))
        throw new Error("Enter valid numeric coordinates.");
    if (![o.x, o.y, o.width, o.height].every(Number.isInteger) || o.x < 0 || o.y < 0 || o.width < 1 || o.height < 1 || o.x + o.width > width || o.y + o.height > height)
        throw new Error(`Crop must fit inside ${width} × ${height} source pixels.`);
    const angle = o.rotation * Math.PI / 180;
    const w = Math.ceil(Math.abs(o.width * Math.cos(angle)) + Math.abs(o.height * Math.sin(angle)) - 1e-8);
    const h = Math.ceil(Math.abs(o.width * Math.sin(angle)) + Math.abs(o.height * Math.cos(angle)) - 1e-8);
    if (w * h > 16000000)
        throw new Error("Rotated output exceeds 16 million pixels.");
    return { width: w, height: h, angle };
}
export async function cropImage(file: Blob, options: CropOptions, signal?: AbortSignal): Promise<ToolOutput> {
    await requireKind(file, ["jpeg", "png", "webp"]);
    const image = await bitmap(file), canvas = document.createElement("canvas");
    try {
        checkAbort(signal);
        const bounds = cropBounds(image.width, image.height, options);
        canvas.width = bounds.width;
        canvas.height = bounds.height;
        const ctx = canvas.getContext("2d");
        if (!ctx)
            throw new Error("Canvas unavailable.");
        if (options.format === "image/jpeg") {
            ctx.fillStyle = options.background;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(bounds.angle);
        ctx.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1);
        ctx.drawImage(image, options.x, options.y, options.width, options.height, -options.width / 2, -options.height / 2, options.width, options.height);
        const blob = await canvasBlob(canvas, options.format);
        checkAbort(signal);
        return { files: [{ name: `cropped.${options.format === "image/jpeg" ? "jpg" : options.format === "image/webp" ? "webp" : "png"}`, blob }], notes: [`${canvas.width} × ${canvas.height} pixels; crop → flip → rotate. Metadata is discarded by image re-encoding.`] };
    }
    finally {
        image.close();
        canvas.width = canvas.height = 0;
    }
}

/** Rotate/flip the entire source first, then crop the displayed transformed coordinates. */
export async function cropTransformedImage(file: Blob, options: CropOptions, signal?: AbortSignal): Promise<ToolOutput> {
    await requireKind(file, ["jpeg", "png", "webp"]);
    const image = await bitmap(file), transformed = document.createElement("canvas"), output = document.createElement("canvas");
    try {
        checkAbort(signal);
        const bounds = cropBounds(image.width, image.height, { ...options, x: 0, y: 0, width: image.width, height: image.height });
        // Validate the selection in the rotated image's coordinate space.
        cropBounds(bounds.width, bounds.height, { ...options, rotation: 0 });
        const outputSize = exportDimensions(options.outputWidth ?? options.width, options.outputHeight ?? options.height);
        const quality = options.quality ?? 0.9;
        if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) throw new Error("Quality must be between 0.1 and 1.");
        transformed.width = bounds.width; transformed.height = bounds.height;
        const ctx = transformed.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.translate(bounds.width / 2, bounds.height / 2);
        ctx.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1);
        ctx.rotate(bounds.angle);
        ctx.filter = imageFilter(options);
        ctx.drawImage(image, -image.width / 2, -image.height / 2);
        output.width = outputSize.width; output.height = outputSize.height;
        const target = output.getContext("2d");
        if (!target) throw new Error("Canvas unavailable.");
        if (options.format === "image/jpeg") { target.fillStyle = options.background; target.fillRect(0, 0, output.width, output.height); }
        target.imageSmoothingEnabled = true; target.imageSmoothingQuality = "high";
        target.drawImage(transformed, options.x, options.y, options.width, options.height, 0, 0, output.width, output.height);
        const blob = await canvasBlob(output, options.format, quality); checkAbort(signal);
        return { files: [{ name: `cropped.${options.format === "image/jpeg" ? "jpg" : options.format === "image/webp" ? "webp" : "png"}`, blob }], notes: [`${output.width} × ${output.height} pixels. Export matches the crop selection after rotation and flips. Metadata is discarded; animated inputs become a still image.`] };
    } finally { image.close(); transformed.width = transformed.height = output.width = output.height = 0; }
}
