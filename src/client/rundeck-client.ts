import { RundeckApiError } from "../types/errors.js";
import type { RundeckConfig } from "../utils/config.js";

export class RundeckClient {
  private readonly baseUrl: string;
  private readonly apiToken: string;
  private readonly apiVersion: number;
  private readonly timeout: number;

  constructor(config: RundeckConfig) {
    this.baseUrl = config.url;
    this.apiToken = config.apiToken;
    this.apiVersion = config.apiVersion;
    this.timeout = config.timeout;
  }

  private get headers(): Record<string, string> {
    return {
      "X-Rundeck-Auth-Token": this.apiToken,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  }

  private url(path: string): string {
    return `${this.baseUrl}/api/${this.apiVersion}${path}`;
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    let url = this.url(path);
    if (params) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") {
          searchParams.set(key, value);
        }
      }
      const qs = searchParams.toString();
      if (qs) url += `?${qs}`;
    }
    return this.request<T>("GET", url);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", this.url(path), body);
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", this.url(path), body);
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", this.url(path));
  }

  async postRaw<T>(
    path: string,
    body: string,
    contentType: string
  ): Promise<T> {
    return this.request<T>("POST", this.url(path), body, contentType);
  }

  private async request<T>(
    method: string,
    url: string,
    body?: unknown,
    contentType?: string
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    const headers = { ...this.headers };
    if (contentType) {
      headers["Content-Type"] = contentType;
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body !== undefined
          ? typeof body === "string"
            ? body
            : JSON.stringify(body)
          : undefined,
        signal: controller.signal,
      });

      const text = await response.text();

      if (!response.ok) {
        const endpoint = url.replace(this.baseUrl, "");
        throw new RundeckApiError(response.status, endpoint, text);
      }

      if (!text) return {} as T;

      try {
        return JSON.parse(text) as T;
      } catch {
        return text as unknown as T;
      }
    } catch (error) {
      if (error instanceof RundeckApiError) throw error;
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error(
          `Request timed out after ${this.timeout}ms. Check RUNDECK_URL or increase RUNDECK_TIMEOUT.`
        );
      }
      throw new Error(
        `Connection failed: ${error instanceof Error ? error.message : String(error)}. Verify RUNDECK_URL is reachable.`
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
