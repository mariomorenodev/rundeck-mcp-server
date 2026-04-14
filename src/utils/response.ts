import { RundeckApiError } from "../types/errors.js";

export function successResponse(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function errorResponse(error: unknown) {
  let message: string;

  if (error instanceof RundeckApiError) {
    message = error.toUserMessage();
  } else if (error instanceof Error) {
    message = error.message;
  } else {
    message = String(error);
  }

  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}
