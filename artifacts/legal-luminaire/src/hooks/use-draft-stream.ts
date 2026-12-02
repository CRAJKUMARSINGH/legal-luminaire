import { useState, useCallback } from "react";
import { apiRequest } from "@/lib/api-client";

export type StreamStage = "researcher" | "verifier" | "drafter" | "streaming" | "complete" | "error";

interface StreamState {
  stage: StreamStage;
  message?: string;
  content: string;
  isStreaming: boolean;
  draftId?: number;
  error?: string;
}

interface DraftGenerationOptions {
  sessionId: number;
  query: string;
  draftType: string;
  language: string;
}

export function useDraftStream() {
  const [state, setState] = useState<StreamState>({
    stage: "researcher",
    content: "",
    isStreaming: false,
  });

  const generateDraft = useCallback(async (options: DraftGenerationOptions) => {
    setState({ stage: "researcher", content: "", isStreaming: true, message: "Initiating research..." });

    try {
      const response = await apiRequest("/legal/draft", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(options),
      });

      if (!response.ok) {
        throw new Error("Failed to start generation");
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;

        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6)) as Partial<StreamState> & { done?: boolean };
          setState((previous) => ({
            ...previous,
            stage: event.done ? (event.stage === "error" ? "error" : "complete") : event.stage ?? previous.stage,
            message: event.message ?? previous.message,
            content: event.stage === "streaming"
              ? previous.content + (event.content ?? "")
              : event.content ?? previous.content,
            draftId: event.draftId ?? previous.draftId,
            isStreaming: !event.done,
            error: event.error ?? previous.error,
          }));
          if (event.done) return event.draftId;
        }
      }
      throw new Error("Draft generation ended before the final result arrived.");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "An error occurred";
      setState((prev) => ({
        ...prev,
        isStreaming: false,
        stage: "error",
        error: message,
      }));
      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ stage: "researcher", content: "", isStreaming: false });
  }, []);

  return { state, generateDraft, reset };
}
