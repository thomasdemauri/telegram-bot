import type { CallToolResult } from "@modelcontextprotocol/server";

export function jsonResult(data: unknown): CallToolResult {
    return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
}

/** A failure the model should read and react to (e.g. insufficient stock), not a protocol error. */
export function errorResult(message: string): CallToolResult {
    return {
        content: [{ type: "text", text: message }],
        isError: true,
    };
}
