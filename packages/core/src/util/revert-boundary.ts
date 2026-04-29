export function boundaryFromMessageResponse<T extends { info?: { id?: string } }>(input: {
  data?: T
  error?: unknown
  response?: { status: number }
}) {
  if (input.response?.status === 404) return undefined
  if (input.error) throw input.error
  if (!input.data?.info?.id) throw new Error("missing revert boundary message")
  return input.data
}

export function unsupportedServerRequest(error: unknown) {
  return (
    error instanceof Error &&
    error.message === "Request is not supported by this version of OpenCode Server (Server responded with text/html)"
  )
}

export function revertPreviewFromMessages(
  messages: readonly {
    info: { id: string; role: string }
    parts: readonly { type: string; text?: string; synthetic?: boolean; filename?: string }[]
  }[],
  revert: { messageID: string; partID?: string },
) {
  const index = messages.findIndex((message) => message.info.id === revert.messageID)
  if (index === -1) return
  const boundary = messages[index]!
  const users = messages.slice(index).filter((message) => message.info.role === "user")
  const reverted = revert.partID
    ? [boundary, ...users.filter((message) => message.info.id !== boundary.info.id)]
    : users
  const items = reverted.map((message) => ({
    id: message.info.id,
    text:
      message.parts
        .flatMap((part) => (part.type === "text" && !part.synthetic && part.text?.trim() ? [part.text.trim()] : []))
        .join("\n\n") ||
      message.parts
        .flatMap((part) => (part.type === "file" && part.filename ? [`[attachment:${part.filename}]`] : []))
        .join(" "),
  }))
  return {
    userCount: users.length,
    nextMessageID: items[1]?.id,
    partID: revert.partID,
    items,
  }
}
