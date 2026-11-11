"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Crop, FlipHorizontal2, FlipVertical2, Maximize, RotateCcw, RotateCw, Undo2, Redo2, ZoomIn, ZoomOut } from "lucide-react";
import { bitmap, requireKind } from "@/features/expansion/core";
import type { CropOptions } from "@/features/expansion/imageEngine";
import { exportDimensions, imageFilter, normalizeRotation, parseAspectRatio } from "./editing";
import { drawCrop, fitCrop, moveCrop, pixelCrop, resizeCrop, transformedBounds, type CropHandle, type CropRect } from "./geometry";

const handles: { handle: CropHandle; label: string }[] = [
  { handle: "nw", label: "top left" }, { handle: "n", label: "top" }, { handle: "ne", label: "top right" }, { handle: "e", label: "right" },
  { handle: "se", label: "bottom right" }, { handle: "s", label: "bottom" }, { handle: "sw", label: "bottom left" }, { handle: "w", label: "left" },
];
const emptyCrop = { x: 0, y: 0, width: 1, height: 1 };
type EditorSnapshot = { crop: CropRect; rotation: number; flipX: boolean; flipY: boolean; aspect: string; customRatio: number; customWidth: string; customHeight: string; effects: { brightness: number; contrast: number; saturation: number; grayscale: boolean } };
type Drag = { pointer: number; mode: CropHandle | "move" | "draw"; start: { x: number; y: number }; crop: CropRect };

export function InteractiveCropper({ file, disabled = false, onEdit, onExport }: {
  file: File; disabled?: boolean; onEdit: () => void; onExport: (options: CropOptions) => void;
}) {
  const [loaded, setLoaded] = useState<{ file: File; image: ImageBitmap } | null>(null);
  const [error, setError] = useState("");
  const [crop, setCrop] = useState<CropRect>(emptyCrop);
  const [rotation, setRotation] = useState(0), [flipX, setFlipX] = useState(false), [flipY, setFlipY] = useState(false);
  const [aspect, setAspect] = useState("free"), [zoom, setZoom] = useState(1);
  const [format, setFormat] = useState("image/png"), [background, setBackground] = useState("#ffffff");
  const [customWidth, setCustomWidth] = useState("4"), [customHeight, setCustomHeight] = useState("3"), [customRatio, setCustomRatio] = useState(4 / 3), [ratioError, setRatioError] = useState("");
  const [angleInput, setAngleInput] = useState("0");
  const [effects, setEffects] = useState({ brightness: 100, contrast: 100, saturation: 100, grayscale: false });
  const [resizeOutput, setResizeOutput] = useState(false), [outputWidth, setOutputWidth] = useState(""), [outputHeight, setOutputHeight] = useState(""), [lockOutput, setLockOutput] = useState(true), [quality, setQuality] = useState(0.9);
  const past = useRef<EditorSnapshot[]>([]), future = useRef<EditorSnapshot[]>([]);
  const [historyCounts, updateHistory] = useState({ past: 0, future: 0 });
  const image = loaded?.file === file ? loaded.image : null;
  const canvas = useRef<HTMLCanvasElement>(null), plane = useRef<HTMLDivElement>(null), drag = useRef<Drag | null>(null);
  const instructions = useId();
  const bounds = useMemo(() => image ? transformedBounds(image.width, image.height, rotation) : { width: 1, height: 1 }, [image, rotation]);
  const ratio = aspect === "free" ? undefined : aspect === "custom" ? customRatio : aspect === "original" && image ? image.width / image.height : Number(aspect);
  const selection = pixelCrop(crop, bounds);
  const tooLarge = bounds.width * bounds.height > 16_000_000;

  useEffect(() => {
    let active = true, decoded: ImageBitmap | undefined;
    void (async () => {
      await requireKind(file, ["jpeg", "png", "webp"]);
      decoded = await bitmap(file);
      if (!active) { decoded.close(); return; }
      setLoaded({ file, image: decoded }); setError(""); setRotation(0); setFlipX(false); setFlipY(false); setAspect("free"); setZoom(1);
      setCrop({ x: 0, y: 0, width: decoded.width, height: decoded.height });
      setCustomWidth("4"); setCustomHeight("3"); setCustomRatio(4 / 3); setRatioError(""); setAngleInput("0");
      setEffects({ brightness: 100, contrast: 100, saturation: 100, grayscale: false }); setResizeOutput(false); setQuality(0.9);
      past.current = []; future.current = []; updateHistory({ past: past.current.length, future: future.current.length });
    })().catch(e => { if (active) setError(e instanceof Error ? e.message : "Unable to open image."); });
    return () => { active = false; decoded?.close(); };
  }, [file]);

  useEffect(() => {
    if (!image || !canvas.current) return;
    const element = canvas.current, scale = Math.min(1, 1400 / bounds.width, 1000 / bounds.height);
    element.width = Math.max(1, Math.round(bounds.width * scale)); element.height = Math.max(1, Math.round(bounds.height * scale));
    const ctx = element.getContext("2d"); if (!ctx) return;
    ctx.scale(element.width / bounds.width, element.height / bounds.height);
    ctx.translate(bounds.width / 2, bounds.height / 2); ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1); ctx.rotate(rotation * Math.PI / 180);
    ctx.filter = imageFilter(effects);
    ctx.drawImage(image, -image.width / 2, -image.height / 2);
  }, [image, bounds, rotation, flipX, flipY, effects]);

  const snapshot = (): EditorSnapshot => ({ crop, rotation, flipX, flipY, aspect, customRatio, customWidth, customHeight, effects });
  const lastGesture = useRef<string | null>(null);
  /** Continuous controls (sliders, typed angles) pass a key so one drag or typing run becomes one undo step. */
  const remember = (gesture?: string) => {
    const previous = lastGesture.current;
    lastGesture.current = gesture ?? null;
    if (gesture && previous === gesture) return;
    past.current = [...past.current.slice(-29), snapshot()]; future.current = []; updateHistory({ past: past.current.length, future: future.current.length });
  };
  const restore = (state: EditorSnapshot) => {
    setCrop(state.crop); setRotation(state.rotation); setAngleInput(String(state.rotation)); setFlipX(state.flipX); setFlipY(state.flipY); setAspect(state.aspect);
    setCustomRatio(state.customRatio); setCustomWidth(state.customWidth); setCustomHeight(state.customHeight); setEffects(state.effects); setRatioError(""); updateHistory({ past: past.current.length, future: future.current.length }); onEdit();
  };
  const change = (next: CropRect) => { remember(); setCrop(next); onEdit(); };
  const rotate = (value: number, keepInput = false, gesture?: string) => {
    if (!image || !Number.isFinite(value)) return;
    const next = normalizeRotation(value);
    if (next !== rotation) { remember(gesture); setRotation(next); setCrop(fitCrop(transformedBounds(image.width, image.height, next), ratio)); onEdit(); }
    if (!keepInput) setAngleInput(String(next));
  };
  const gestureEnds = { onPointerUp: () => { lastGesture.current = null; }, onKeyUp: () => { lastGesture.current = null; }, onBlur: () => { lastGesture.current = null; } };
  const changeEffects = (next: typeof effects, gesture?: string) => { remember(gesture); setEffects(next); onEdit(); };
  const setAspectRatio = (value: string) => {
    if (!image) return;
    remember(); setAspect(value); setRatioError("");
    setCrop(fitCrop(bounds, value === "free" ? undefined : value === "custom" ? customRatio : value === "original" ? image.width / image.height : Number(value))); onEdit();
  };
  // With proportions locked, the height always follows the current crop so a later crop change cannot distort the export.
  const lockedHeight = (width: string) => Number(width) > 0 ? String(Math.max(1, Math.round(Number(width) * selection.height / selection.width))) : "";
  const effectiveHeight = lockOutput ? lockedHeight(outputWidth) : outputHeight;
  let outputError = "";
  if (resizeOutput) { try { exportDimensions(Number(outputWidth), Number(effectiveHeight)); } catch (e) { outputError = e instanceof Error ? e.message : "Invalid output dimensions."; } }
  const point = (event: React.PointerEvent) => {
    const rect = plane.current!.getBoundingClientRect();
    return { x: Math.min(bounds.width - 0.001, Math.max(0, (event.clientX - rect.left) / rect.width * bounds.width)), y: Math.min(bounds.height - 0.001, Math.max(0, (event.clientY - rect.top) / rect.height * bounds.height)) };
  };
  const begin = (event: React.PointerEvent, mode: Drag["mode"]) => {
    if (disabled || !image || (event.pointerType === "mouse" && event.button !== 0) || drag.current) return;
    event.preventDefault(); event.stopPropagation();
    if (event.currentTarget !== plane.current) (event.currentTarget as HTMLElement).focus({ preventScroll: true });
    remember();
    drag.current = { pointer: event.pointerId, mode, start: point(event), crop };
    plane.current!.setPointerCapture(event.pointerId);
    onEdit();
  };
  const move = (event: React.PointerEvent) => {
    const current = drag.current; if (!current || current.pointer !== event.pointerId || disabled) return;
    const end = point(event), dx = end.x - current.start.x, dy = end.y - current.start.y;
    setCrop(current.mode === "move" ? moveCrop(current.crop, dx, dy, bounds) : current.mode === "draw" ? drawCrop(current.start, end, bounds, ratio) : resizeCrop(current.crop, current.mode, dx, dy, bounds, ratio));
  };
  const end = (event: React.PointerEvent) => {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    if (plane.current?.hasPointerCapture(event.pointerId)) plane.current.releasePointerCapture(event.pointerId);
  };
  const keyMove = (event: React.KeyboardEvent, handle?: CropHandle) => {
    if (disabled || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    const step = event.shiftKey ? 10 : 1;
    const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    change(handle ? resizeCrop(crop, handle, dx, dy, bounds, ratio) : moveCrop(crop, dx, dy, bounds));
  };

  if (error) return <p role="alert" className="tool-notice tool-notice--error">{error}</p>;
  if (!image) return <p role="status" className="tool-notice">Loading image editor…</p>;
  const left = crop.x / bounds.width * 100, top = crop.y / bounds.height * 100, width = crop.width / bounds.width * 100, height = crop.height / bounds.height * 100;
  return <section className="crop-editor space-y-4" aria-label="Interactive image cropper">
    <div className="crop-editor__toolbar">
      <div className="tool-actions">
        <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled} onClick={() => rotate(rotation - 90)} aria-label="Rotate left 90 degrees"><RotateCcw aria-hidden="true" />Rotate left</button>
        <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled} onClick={() => rotate(rotation + 90)} aria-label="Rotate right 90 degrees"><RotateCw aria-hidden="true" />Rotate right</button>
        <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled} aria-pressed={flipX} onClick={() => { remember(); setFlipX(!flipX); onEdit(); }}><FlipHorizontal2 aria-hidden="true" />Flip horizontal</button>
        <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled} aria-pressed={flipY} onClick={() => { remember(); setFlipY(!flipY); onEdit(); }}><FlipVertical2 aria-hidden="true" />Flip vertical</button>
      </div>
      <div className="tool-actions"><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled || !historyCounts.past} onClick={() => { const previous = past.current.pop(); if (previous) { future.current.push(snapshot()); restore(previous); } }}><Undo2 aria-hidden="true" />Undo</button><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled || !historyCounts.future} onClick={() => { const next = future.current.pop(); if (next) { past.current.push(snapshot()); restore(next); } }}><Redo2 aria-hidden="true" />Redo</button>
      <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" disabled={disabled} onClick={() => { remember(); setAngleInput("0"); setEffects({ brightness: 100, contrast: 100, saturation: 100, grayscale: false }); setResizeOutput(false); setRotation(0); setFlipX(false); setFlipY(false); setZoom(1); setAspect("free"); setCrop(fitCrop(image)); onEdit(); }}><RotateCcw aria-hidden="true" />Reset</button></div>
    </div>
    <p id={instructions} className="tool-hint">Drag inside the crop to move it. Drag the handles to resize, or drag outside to draw a new crop. Arrow keys adjust the focused crop or handle; hold Shift for 10 pixels.</p>
    <div className="crop-editor__viewport" aria-busy={disabled}>
      <div className="crop-editor__plane" ref={plane} style={{ width: `min(${zoom * 100}%, ${480 * bounds.width / bounds.height * zoom}px)`, aspectRatio: `${bounds.width} / ${bounds.height}` }}
        onPointerDown={event => begin(event, "draw")} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={() => { drag.current = null; }}>
        <canvas ref={canvas} className="crop-editor__canvas" role="img" aria-label="Original image with rotation and flip preview" />
        <div className="crop-editor__mask" style={{ left: 0, top: 0, width: "100%", height: `${top}%` }} />
        <div className="crop-editor__mask" style={{ left: 0, top: `${top + height}%`, width: "100%", bottom: 0 }} />
        <div className="crop-editor__mask" style={{ left: 0, top: `${top}%`, width: `${left}%`, height: `${height}%` }} />
        <div className="crop-editor__mask" style={{ left: `${left + width}%`, top: `${top}%`, right: 0, height: `${height}%` }} />
        <div className="crop-editor__selection" role="group" tabIndex={disabled ? -1 : 0} aria-label="Crop selection" aria-describedby={instructions}
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
          onPointerDown={event => begin(event, "move")} onKeyDown={event => { if (event.target === event.currentTarget) keyMove(event); }}>
          <div className="crop-editor__grid" aria-hidden="true" />
          {handles.map(({ handle, label }) => <button key={handle} type="button" disabled={disabled} className={`crop-editor__handle crop-editor__handle--${handle}`} aria-label={`Resize crop ${label}`} aria-describedby={instructions} onPointerDown={event => begin(event, handle)} onKeyDown={event => keyMove(event, handle)} />)}
        </div>
      </div>
    </div>
    <div className="crop-editor__status"><span className="font-mono">Crop: {selection.width} × {selection.height} px</span><span className="tool-hint">Source: {image.width} × {image.height} · Rotation: {rotation}°</span></div>
    <fieldset disabled={disabled} className="tool-options grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <legend className="tool-options__title">Crop &amp; export settings</legend>
      <label className="tool-field"><span className="tool-label">Aspect ratio</span><select className="tool-input" value={aspect} onChange={event => setAspectRatio(event.target.value)}><option value="free">Free crop</option><option value="original">Original ratio</option><option value="1">1:1 · Square</option><option value={4/3}>4:3 · Landscape</option><option value={3/4}>3:4 · Portrait</option><option value={3/2}>3:2 · Photo</option><option value={2/3}>2:3 · Portrait photo</option><option value={5/4}>5:4</option><option value={4/5}>4:5 · Social post</option><option value={16/9}>16:9 · Widescreen</option><option value={9/16}>9:16 · Story</option><option value={21/9}>21:9 · Ultrawide</option><option value="custom">Custom ratio…</option></select></label>
      {aspect === "custom" && <div className="tool-field sm:col-span-2 lg:col-span-3"><div className="grid grid-cols-2 gap-3 max-w-sm"><label className="tool-field"><span className="tool-label">Ratio width</span><input className="tool-input" type="number" min="0.01" max="10000" step="any" value={customWidth} onChange={event => setCustomWidth(event.target.value)} /></label><label className="tool-field"><span className="tool-label">Ratio height</span><input className="tool-input" type="number" min="0.01" max="10000" step="any" value={customHeight} onChange={event => setCustomHeight(event.target.value)} /></label></div><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm mt-3" onClick={() => { try { const next = parseAspectRatio(customWidth, customHeight); remember(); setCustomRatio(next); setCrop(fitCrop(bounds, next)); setRatioError(""); onEdit(); } catch (e) { setRatioError(e instanceof Error ? e.message : "Invalid ratio."); } }}>Apply ratio</button>{ratioError && <p role="alert" className="tool-hint mt-2">{ratioError}</p>}</div>}
      <label className="tool-field"><span className="tool-label">Rotation (degrees)</span><input className="tool-input" type="number" step="0.1" value={angleInput} onChange={event => { const value = event.target.value; setAngleInput(value); if (value.trim() && Number.isFinite(Number(value))) rotate(Number(value), true, "angle-input"); }} onBlur={() => { lastGesture.current = null; if (angleInput.trim() && Number.isFinite(Number(angleInput))) rotate(Number(angleInput)); else setAngleInput(String(rotation)); }} /></label>
      <label className="tool-field"><span className="tool-label">Straighten · {rotation}°</span><input aria-label="Straighten rotation" type="range" className="tool-range" min={-180} max={180} step={0.1} value={rotation} onChange={event => rotate(Number(event.target.value), false, "straighten")} {...gestureEnds} /></label>
      <label className="tool-field"><span className="tool-label">Output format</span><select className="tool-input" value={format} onChange={event => { setFormat(event.target.value); onEdit(); }}><option value="image/png">PNG · Keep transparency</option><option value="image/jpeg">JPEG · Smaller photos</option><option value="image/webp">WebP</option></select></label>
      <div className="tool-field"><span className="tool-label">Zoom · {Math.round(zoom * 100)}%</span><div className="crop-editor__zoom"><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(Math.max(1, zoom - 0.25))}><ZoomOut aria-hidden="true" /></button><input aria-label="Zoom" type="range" className="tool-range" min={1} max={3} step={0.05} value={zoom} onChange={event => setZoom(Number(event.target.value))}/><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(Math.min(3, zoom + 0.25))}><ZoomIn aria-hidden="true" /></button></div></div>
      <div className="tool-actions items-end"><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" onClick={() => setZoom(1)}><Maximize aria-hidden="true" />Fit image</button><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" onClick={() => change(fitCrop(bounds, ratio))}><Crop aria-hidden="true" />Center crop</button></div>
      {format === "image/jpeg" && <label className="tool-field"><span className="tool-label">JPEG background</span><input type="color" className="tool-input h-10" value={background} onChange={event => { setBackground(event.target.value); onEdit(); }} /></label>}
    </fieldset>
    <details className="tool-card"><summary className="tool-label cursor-pointer">Adjust image</summary><fieldset disabled={disabled} className="grid sm:grid-cols-3 gap-4 mt-4">
      {(["brightness", "contrast", "saturation"] as const).map(key => <label className="tool-field" key={key}><span className="tool-label">{key} · {effects[key]}%</span><input aria-label={key} className="tool-range" type="range" min="0" max="200" value={effects[key]} onChange={event => changeEffects({ ...effects, [key]: Number(event.target.value) }, key)} {...gestureEnds} /></label>)}
      <label className="tool-check"><input type="checkbox" checked={effects.grayscale} onChange={event => changeEffects({ ...effects, grayscale: event.target.checked })} />Grayscale</label>
      <button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" onClick={() => changeEffects({ brightness: 100, contrast: 100, saturation: 100, grayscale: false })}>Reset adjustments</button>
    </fieldset></details>
    <details className="tool-card"><summary className="tool-label cursor-pointer">Resize output &amp; quality</summary><fieldset disabled={disabled} className="space-y-4 mt-4">
      <label className="tool-check"><input type="checkbox" checked={resizeOutput} onChange={event => { setResizeOutput(event.target.checked); setOutputWidth(String(selection.width)); setOutputHeight(String(selection.height)); onEdit(); }} />Resize the cropped image</label>
      {resizeOutput && <><div className="grid sm:grid-cols-2 gap-3"><label className="tool-field"><span className="tool-label">Output width (px)</span><input className="tool-input" type="number" min="1" max="8000" value={outputWidth} onChange={event => { setOutputWidth(event.target.value); onEdit(); }} /></label><label className="tool-field"><span className="tool-label">Output height (px)</span><input className="tool-input" type="number" min="1" max="8000" value={effectiveHeight} onChange={event => { const value = event.target.value; setOutputHeight(value); if (lockOutput && Number(value) > 0) setOutputWidth(String(Math.max(1, Math.round(Number(value) * selection.width / selection.height)))); onEdit(); }} /></label></div><label className="tool-check"><input type="checkbox" checked={lockOutput} onChange={event => { setLockOutput(event.target.checked); if (!event.target.checked) setOutputHeight(effectiveHeight); onEdit(); }} />Lock output proportions</label></>}
      <label className="tool-field"><span className="tool-label">JPEG / WebP quality · {Math.round(quality * 100)}%</span><input aria-label="Export quality" className="tool-range" type="range" min="0.1" max="1" step="0.05" disabled={format === "image/png"} value={quality} onChange={event => { setQuality(Number(event.target.value)); onEdit(); }} /></label><p className="tool-hint">PNG is lossless. Resizing can reduce sharpness when upscaling. Output is limited to 8,000 pixels per side and 16 million pixels.</p>
      {outputError && <p role="alert" className="tool-notice tool-notice--error">{outputError}</p>}
    </fieldset></details>
    {tooLarge && <p role="alert" className="tool-notice tool-notice--error">This rotation creates more than 16 million pixels. Choose a smaller rotation or resize the image first.</p>}
    <div className="tool-action-rail"><p className="tool-hint">The exported image matches the selected area above.</p><button type="button" className="tool-btn" disabled={disabled || tooLarge || Boolean(outputError)} onClick={() => onExport({ ...selection, rotation, flipX, flipY, format, background, ...effects, quality, ...(resizeOutput ? { outputWidth: Number(outputWidth), outputHeight: Number(effectiveHeight) } : {}) })}><Crop aria-hidden="true" />{disabled ? "Exporting…" : "Crop and export"}</button></div>
  </section>;
}
