export interface StreamCallbacks {
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (error: Error) => void;
}

interface StreamChatArgs {
  messages: { role: "user" | "assistant" | "system"; content: string }[];
  modelId: string;
  signal: AbortSignal;
}

/**
 * Sends the conversation to /api/chat and streams the response back,
 * invoking onDelta for every chunk of text received.
 *
 * This function doesn't need to change when you swap the backend in
 * src/app/api/chat/route.ts — it just expects the same SSE-style
 * `data: {"delta": "..."}` / `data: [DONE]` protocol.
 */
export async function streamChat(
  { messages, modelId, signal }: StreamChatArgs,
  callbacks: StreamCallbacks
): Promise<void> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, modelId }),
      signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      console.log(
      "READER CHUNK",
      value?.length,
      new Date().toISOString()
      );
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE messages are separated by double newlines
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();

        if (payload === "[DONE]") {
          callbacks.onDone();
          return;
        }

        try {
          const parsed = JSON.parse(payload);
          if (typeof parsed.delta === "string") {
            callbacks.onDelta(parsed.delta);
          }
        } catch {
          // ignore malformed chunk
        }
      }
    }

    callbacks.onDone();
  } catch (err) {
    if (signal.aborted) {
      // user-initiated stop; not a real error
      callbacks.onDone();
      return;
    }
    callbacks.onError(err instanceof Error ? err : new Error("Unknown streaming error"));
  }
}
