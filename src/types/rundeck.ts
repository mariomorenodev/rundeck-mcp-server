export interface RundeckProject {
  name: string;
  description?: string;
  url?: string;
  label?: string;
}

export interface RundeckJob {
  id: string;
  name: string;
  project: string;
  group?: string;
  description?: string;
  href?: string;
  permalink?: string;
  scheduled?: boolean;
  scheduleEnabled?: boolean;
  enabled?: boolean;
  averageDuration?: number;
}

export interface RundeckExecution {
  id: number;
  href?: string;
  permalink?: string;
  status: string;
  project: string;
  executionType?: string;
  user?: string;
  dateStarted?: { unixtime: number; date: string };
  dateEnded?: { unixtime: number; date: string };
  job?: RundeckJob;
  description?: string;
  argstring?: string;
  successfulNodes?: string[];
  failedNodes?: string[];
}

export interface RundeckNode {
  nodename: string;
  hostname?: string;
  osFamily?: string;
  osName?: string;
  osVersion?: string;
  osArch?: string;
  tags?: string;
  username?: string;
  description?: string;
  [key: string]: unknown;
}

export interface RundeckSystemInfo {
  system: {
    timestamp?: { epoch: number; unit: string; datetime: string };
    rundeck?: {
      version: string;
      build: string;
      node: string;
      base: string;
      apiversion: number;
      serverUUID: string;
    };
    os?: { arch: string; name: string; version: string };
    jvm?: { name: string; vendor: string; version: string };
    stats?: {
      uptime?: { duration: number; unit: string; since: { epoch: number; datetime: string } };
      cpu?: { loadAverage: { average: number } };
      memory?: { max: number; free: number; total: number };
      scheduler?: { running: number; threadPoolSize: number };
      threads?: { active: number };
    };
  };
}

export interface RundeckKeyResource {
  path: string;
  type: string;
  name?: string;
  meta?: Record<string, string>;
  resources?: RundeckKeyResource[];
}

export interface RundeckWebhook {
  id: number;
  uuid?: string;
  name: string;
  project: string;
  enabled?: boolean;
  user?: string;
  roles?: string;
  authToken?: string;
  eventPlugin?: string;
  config?: Record<string, unknown>;
}

export interface RundeckExecutionOutput {
  id: number;
  offset: string;
  completed: boolean;
  execCompleted: boolean;
  hasFailedNodes: boolean;
  execState: string;
  lastModified: string;
  execDuration: number;
  percentLoaded: number;
  totalSize: number;
  retryBackoff: number;
  clusterExec: boolean;
  serverNodeUUID: string;
  compacted: boolean;
  entries: Array<{
    time?: string;
    absolute_time?: string;
    log: string;
    level: string;
    stepctx?: string;
    node?: string;
  }>;
}
