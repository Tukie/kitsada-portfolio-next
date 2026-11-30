// Opens the AI chat from anywhere on the page, optionally sending a question right away.
// The chat lives in BottomNav; it listens for this event.
export const ASK_AI_EVENT = "ask-ai";

export const askAI = (question?: string) =>
  window.dispatchEvent(new CustomEvent<string | undefined>(ASK_AI_EVENT, { detail: question }));
