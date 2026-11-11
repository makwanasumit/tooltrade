import type { ToolDefinition } from "./types";

/** Ready drafts are discoverable locally; production lists only published tools. */
export function isToolDiscoverable(
  tool: ToolDefinition,
  environment = process.env.NODE_ENV,
): boolean {
  return tool.status === "published" ||
    (environment === "development" && tool.implementationStatus === "ready");
}

/** Direct local previews also explain tools whose optional assets are missing. */
export function canOpenTool(
  tool: ToolDefinition,
  environment = process.env.NODE_ENV,
  preview = process.env.TOOL_EXPANSION_PREVIEW,
): boolean {
  return tool.status === "published" || environment === "development" || preview === "true";
}
