import { afterEach, describe, expect, it, vi } from "vitest";
import { EXPANSION_TOOLS } from "@/lib/tools/expansion-registry";
import { canOpenTool, isToolDiscoverable } from "@/lib/tools/availability";
import { TOOLS_REGISTRY, getToolBySlug, getToolsByCategory } from "@/lib/tools/registry";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllEnvs());
const ready = EXPANSION_TOOLS.filter(t => t.implementationStatus === "ready");
const blocked = EXPANSION_TOOLS.filter(t => t.implementationStatus === "blocked");
describe("tool availability", () => {
  it("publishes the ten ready expansion tools with a dated network audit", () => {
    expect(ready).toHaveLength(10);
    for (const tool of ready) {
      expect(tool.status).toBe("published");
      expect(tool.audit?.method).toBe("network-inspection");
    }
    expect(TOOLS_REGISTRY.filter(t => isToolDiscoverable(t, "production"))).toHaveLength(26);
  });
  it("keeps asset-blocked tools as undiscoverable drafts that open only in development or preview", () => {
    expect(blocked.map(t => t.id).sort()).toEqual(["heic-to-jpg", "qr-code-reader"]);
    for (const tool of blocked) {
      expect(tool.status).toBe("draft");
      expect(isToolDiscoverable(tool, "development")).toBe(false);
      expect(isToolDiscoverable(tool, "production")).toBe(false);
      expect(canOpenTool(tool, "development", "false")).toBe(true);
      expect(canOpenTool(tool, "production", "false")).toBe(false);
      expect(canOpenTool(tool, "production", "true")).toBe(true);
    }
  });
  it("routes, categorizes and lists published tools in the sitemap, but not blocked drafts", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TOOL_EXPANSION_PREVIEW", "false");
    expect(getToolBySlug("pdf-to-text")?.id).toBe("pdf-to-text");
    expect(getToolsByCategory("pdf-tools").map(t => t.id)).toContain("pdf-to-text");
    expect(getToolBySlug("heic-to-jpg")).toBeUndefined();
    expect(getToolBySlug("nonexistent-tool")).toBeUndefined();
    const urls = sitemap().map(item => item.url);
    for (const tool of ready) expect(urls.some(url => url.endsWith(`/tools/${tool.slug}`))).toBe(true);
    for (const tool of blocked) expect(urls.some(url => url.endsWith(`/tools/${tool.slug}`))).toBe(false);
  });
});
