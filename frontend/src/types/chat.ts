export type Role = "user" | "assistant" | "system";

export interface Attachment {
  id: string;
  name: string;
  type: string; // mime type
  size: number;
  url: string; // object URL (client-side) or data URL
  isImage: boolean;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  attachments?: Attachment[];
  createdAt: number;
  /** true while a message is still being streamed in */
  streaming?: boolean;
  /** set if generation failed */
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  modelId: string;
  createdAt: number;
  updatedAt: number;
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: "mock-fast",
    name: "Mock Fast",
    description: "Quick mock responses for UI testing",
  },
  {
    id: "mock-thoughtful",
    name: "Mock Thoughtful",
    description: "Slower mock responses with longer output",
  },
];
