export interface RundeckConfig {
  url: string;
  apiToken: string;
  apiVersion: number;
  timeout: number;
}

export function loadConfig(): RundeckConfig {
  const url = process.env.RUNDECK_URL;
  if (!url) {
    throw new Error(
      "RUNDECK_URL environment variable is required. Set it to your Rundeck server URL (e.g., http://localhost:4440)"
    );
  }

  const apiToken = process.env.RUNDECK_API_TOKEN;
  if (!apiToken) {
    throw new Error(
      "RUNDECK_API_TOKEN environment variable is required. Generate one in Rundeck: User Profile > Generate API Token"
    );
  }

  const apiVersion = parseInt(process.env.RUNDECK_API_VERSION || "41", 10);
  if (isNaN(apiVersion) || apiVersion < 1) {
    throw new Error("RUNDECK_API_VERSION must be a positive integer");
  }

  const timeout = parseInt(process.env.RUNDECK_TIMEOUT || "30000", 10);
  if (isNaN(timeout) || timeout < 1) {
    throw new Error("RUNDECK_TIMEOUT must be a positive integer (milliseconds)");
  }

  return {
    url: url.replace(/\/+$/, ""),
    apiToken,
    apiVersion,
    timeout,
  };
}
