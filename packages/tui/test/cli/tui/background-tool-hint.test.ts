import { expect, test } from "bun:test"
import type { SessionMessageAssistant, SessionMessageAssistantTool } from "@opencode-ai/client"
import { hasBackgroundableTool } from "../../../src/routes/session"

test("shows the hint for running foreground work", () => {
  expect(hasBackgroundableTool([assistant(tool("subagent"))])).toBeTrue()
  expect(hasBackgroundableTool([assistant(tool("shell"))])).toBeTrue()
})

test("hides the hint when all running work started in the background", () => {
  expect(hasBackgroundableTool([assistant(tool("subagent", true), tool("shell", true))])).toBeFalse()
})

test("shows the hint when foreground work remains alongside background work", () => {
  expect(hasBackgroundableTool([assistant(tool("subagent", true), tool("shell"))])).toBeTrue()
})

test("ignores running tools that cannot be backgrounded", () => {
  expect(hasBackgroundableTool([assistant(tool("read"))])).toBeFalse()
})

function assistant(...content: SessionMessageAssistantTool[]): SessionMessageAssistant {
  return {
    type: "assistant",
    id: "assistant",
    agent: "build",
    model: { id: "model", providerID: "provider" },
    content,
    time: { created: 1 },
  }
}

function tool(name: string, background = false): SessionMessageAssistantTool {
  return {
    type: "tool",
    id: name,
    name,
    state: {
      status: "running",
      input: background ? { background: true } : {},
      structured: {},
      content: [],
    },
    time: { created: 1 },
  }
}
