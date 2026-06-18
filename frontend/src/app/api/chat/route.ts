import { NextRequest } from "next/server";

/**
 * ============================================================================
 * MOCK CHAT ENDPOINT — REPLACE THIS TO CONNECT A REAL BACKEND
 * ============================================================================
 *
 * This route currently fakes a streaming AI response so the UI is fully
 * functional without any API keys. It streams back a Server-Sent-Events-style
 * stream of plain text chunks, which `src/lib/streamClient.ts` consumes.
 *
 * To connect a real backend (Claude, OpenAI, or your own server):
 *
 * 1. Keep the same request shape coming in: { messages, modelId }
 *    where messages = [{ role: "user" | "assistant", content: string }, ...]
 *
 * 2. Keep returning a `text/event-stream` Response with chunks shaped like:
 *      data: {"delta": "some text"}\n\n
 *    ...followed by a final:
 *      data: [DONE]\n\n
 *
 *    This keeps `streamClient.ts` working unchanged. Example with the
 *    Anthropic SDK:
 *
 *      const stream = await anthropic.messages.stream({
 *        model: "claude-sonnet-4-6",
 *        max_tokens: 1024,
 *        messages,
 *      });
 *      for await (const event of stream) {
 *        if (event.type === "content_block_delta") {
 *          send({ delta: event.delta.text });
 *        }
 *      }
 *
 *    Or with OpenAI's SDK, map `chunk.choices[0].delta.content` the same way.
 *
 * 3. Add your API key to `.env.local` (never commit real keys) and read it
 *    with `process.env.YOUR_KEY_NAME` server-side only.
 * ============================================================================
 */

export const runtime = "nodejs";

// interface IncomingMessage {
//   role: "user" | "assistant" | "system";
//   content: string;
// }

// function buildMockReply(messages: IncomingMessage[], modelId: string): string {
//   const lastUser = [...messages].reverse().find((m) => m.role === "user");
//   const prompt = lastUser?.content?.trim() || "";

//   const intro = modelId === "mock-thoughtful"
//     ? "Let me think through this carefully before answering.\n\n"
//     : "";

//   if (!prompt) {
//     return intro + "I didn't receive any text to respond to. Try typing a message below.";
//   }

//   // A few canned behaviors so the mock feels alive without a real model.
//   if (/```|code|function|component|bug/i.test(prompt)) {
//     return (
//       intro +
//       `Here's a small example responding to "${prompt.slice(0, 60)}":\n\n` +
//       "```javascript\n" +
//       "function greet(name) {\n" +
//       "  return `Hello, ${name}! This is a mock response.`;\n" +
//       "}\n\n" +
//       "console.log(greet(\"world\"));\n" +
//       "```\n\n" +
//       "This is placeholder output from the mock API route at `src/app/api/chat/route.ts`. " +
//       "Swap in a real model call there and responses like this will come from the actual backend instead."
//     );
//   }

//   if (/^(hi|hey|hello|yo)\b/i.test(prompt)) {
//     return intro + "Hey there! This is a mock streaming response so you can see the chat UI in action — connect a real backend in `src/app/api/chat/route.ts` whenever you're ready.";
//   }

//   return (
//     intro +
//     `You said: "${prompt}"\n\n` +
//     "This response is being streamed token-by-token from a mock endpoint so you can test the interface end-to-end — typing indicators, markdown rendering, code blocks, and message history all work the same way they will once a real model is wired in.\n\n" +
//     "A few things worth trying right now:\n\n" +
//     "- Start a new conversation from the sidebar\n" +
//     "- Attach an image or file using the paperclip icon\n" +
//     "- Switch models using the selector at the top\n" +
//     "- Ask for some code to see syntax highlighting"
//   );
// }

export async function POST(req: NextRequest) {
  const body = await req.json();

  const response = await fetch(
    "http://127.0.0.1:8000/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message:
          body.messages[
            body.messages.length - 1
          ].content,
      }),
    }
  );

  return new Response(response.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
