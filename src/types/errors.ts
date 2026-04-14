export class RundeckApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly endpoint: string,
    public readonly body: string
  ) {
    super(`Rundeck API error ${statusCode} on ${endpoint}: ${body}`);
    this.name = "RundeckApiError";
  }

  toUserMessage(): string {
    switch (this.statusCode) {
      case 401:
      case 403:
        return "Authentication failed. Verify RUNDECK_API_TOKEN is valid and has sufficient permissions.";
      case 404:
        return `Resource not found: ${this.endpoint}`;
      case 409:
        return `Conflict: ${this.body}`;
      default:
        if (this.statusCode >= 500) {
          return `Rundeck server error (${this.statusCode}): ${this.body}`;
        }
        return `Rundeck API error (${this.statusCode}): ${this.body}`;
    }
  }
}
