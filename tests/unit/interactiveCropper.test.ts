import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { InteractiveCropper } from "@/components/tools/workspace/cropper/InteractiveCropper";

vi.mock("@/features/expansion/core", () => ({
  requireKind: vi.fn(async () => "png"),
  bitmap: vi.fn(async () => ({ width: 400, height: 300, close: vi.fn() })),
}));
let root: Root, host: HTMLDivElement;
const onExport = vi.fn(), onEdit = vi.fn();
beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ scale: vi.fn(), translate: vi.fn(), rotate: vi.fn(), drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
  host = document.createElement("div"); document.body.appendChild(host); root = createRoot(host); onExport.mockClear(); onEdit.mockClear();
  await act(async () => { root.render(React.createElement(InteractiveCropper, { file: new File(["synthetic"], "test.png", { type: "image/png" }), onExport, onEdit })); });
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); });
function button(label: string) {
  const result = Array.from(host.querySelectorAll("button")).find(el => el.getAttribute("aria-label") === label || el.textContent?.trim() === label);
  if (!result) throw new Error(`Missing control: ${label}`); return result;
}
async function click(label: string) { await act(async () => button(label).click()); }

describe("interactive cropper controls", () => {
  it("rotates live, locks square crops, resizes by keyboard and exports transformed coordinates", async () => {
    await click("Rotate right 90 degrees");
    expect(host.textContent).toContain("Crop: 300 × 400 px");
    const aspect = host.querySelector("select")!;
    await act(async () => { aspect.value = "1"; aspect.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(host.textContent).toContain("Crop: 300 × 300 px");
    await act(async () => button("Resize crop bottom right").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true })));
    await click("Flip horizontal"); await click("Crop and export");
    expect(onExport).toHaveBeenLastCalledWith(expect.objectContaining({ width: 290, height: 290, rotation: 90, flipX: true }));
    await click("Reset"); expect(host.textContent).toContain("Crop: 400 × 300 px");
  });
  it("draws a crop with captured pointer coordinates and moves it with arrow keys", async () => {
    const plane = host.querySelector(".crop-editor__plane") as HTMLElement;
    plane.setPointerCapture = vi.fn(); plane.hasPointerCapture = vi.fn(() => true); plane.releasePointerCapture = vi.fn();
    vi.spyOn(plane, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 400, height: 300 } as DOMRect);
    const pointer = (type: string, x: number, y: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 });
      Object.defineProperties(event, { pointerId: { value: 1 }, pointerType: { value: "mouse" } });
      plane.dispatchEvent(event);
    };
    await act(async () => { pointer("pointerdown", 40, 50); pointer("pointermove", 240, 200); pointer("pointerup", 240, 200); });
    expect(host.textContent).toContain("Crop: 200 × 150 px");
    await act(async () => host.querySelector('[aria-label="Crop selection"]')!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true })));
    await click("Crop and export");
    expect(onExport).toHaveBeenLastCalledWith(expect.objectContaining({ x: 50, y: 50, width: 200, height: 150 }));
  });
  it("supports undo/redo and custom ratio, exact rotation, grayscale and resized output", async () => {
    await click("Rotate right 90 degrees"); await click("Undo");
    expect(host.textContent).toContain("Crop: 400 × 300 px"); await click("Redo");
    expect(host.textContent).toContain("Crop: 300 × 400 px");
    const aspect = host.querySelector("select")!;
    await act(async () => { aspect.value = "custom"; aspect.dispatchEvent(new Event("change", { bubbles: true })); });
    const input = (name: string) => {
      const label = Array.from(host.querySelectorAll("label")).find(node => node.querySelector("span")?.textContent === name);
      const element = label?.querySelector("input"); if (!element) throw new Error(`Missing input ${name}`); return element;
    };
    const fill = async (name: string, value: string) => {
      const element = input(name);
      await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(element, value); element.dispatchEvent(new Event("input", { bubbles: true })); });
    };
    await fill("Ratio width", "5"); await fill("Ratio height", "2"); await click("Apply ratio");
    await fill("Rotation (degrees)", "32.5");
    const grayscale = Array.from(host.querySelectorAll('input[type="checkbox"]')).find(el => el.parentElement?.textContent?.includes("Grayscale")) as HTMLInputElement;
    await act(async () => grayscale.click());
    const resize = Array.from(host.querySelectorAll('input[type="checkbox"]')).find(el => el.parentElement?.textContent?.includes("Resize the cropped image")) as HTMLInputElement;
    await act(async () => resize.click());
    await fill("Output width (px)", "250"); await click("Crop and export");
    expect(onExport).toHaveBeenLastCalledWith(expect.objectContaining({ rotation: 32.5, grayscale: true, outputWidth: 250, outputHeight: 100 }));
  });

});
