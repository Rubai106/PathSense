import axios from "axios";

/** Extract the backend's own error message (FastAPI `detail`, or `{error:{message}}`). */
export function getApiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      if (typeof record.detail === "string") return record.detail;
      if (Array.isArray(record.detail)) {
        const messages = record.detail
          .map((item) =>
            item && typeof item === "object" && "msg" in item
              ? String((item as Record<string, unknown>).msg)
              : null,
          )
          .filter(Boolean);
        if (messages.length) return messages.join("; ");
      }
      const nested = record.error;
      if (nested && typeof nested === "object" && "message" in nested) {
        return String((nested as Record<string, unknown>).message);
      }
      if (typeof record.message === "string") return record.message;
    }
    if (!error.response) {
      return "Could not reach the PathSense backend. Check that it is running and NEXT_PUBLIC_API_URL points to it.";
    }
    return `Request failed (${error.response.status}). ${fallback}`;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function isAiNotConfigured(message: string): boolean {
  return /not configured|no ai|api key|gemini|openai|503|unavailable/i.test(message);
}
