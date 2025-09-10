export interface K6Test {
  id: string;
  name: string;
  description?: string;
  script: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface K6TestExecution {
  id: string;
  testId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  duration?: number;
  results?: K6Results;
  logs: string[];
}

export interface K6Results {
  metrics: {
    http_req_duration: MetricSummary;
    http_req_rate: MetricSummary;
    http_req_failed: MetricSummary;
    vus: MetricSummary;
    iterations: MetricSummary;
    data_received: MetricSummary;
    data_sent: MetricSummary;
    [key: string]: MetricSummary;
  };
  checks: CheckResult[];
  thresholds: ThresholdResult[];
}

export interface MetricSummary {
  name: string;
  type: 'counter' | 'gauge' | 'rate' | 'trend';
  contains: string;
  values: {
    count?: number;
    rate?: number;
    avg?: number;
    min?: number;
    med?: number;
    max?: number;
    p90?: number;
    p95?: number;
    p99?: number;
    value?: number;
  };
}

export interface CheckResult {
  name: string;
  passes: number;
  fails: number;
  success_rate: number;
}

export interface ThresholdResult {
  metric: string;
  threshold: string;
  specified: boolean;
  passed: boolean;
}

export interface TestConfiguration {
  duration?: string;
  vus?: number;
  iterations?: number;
  stages?: Array<{
    duration: string;
    target: number;
  }>;
  thresholds?: Record<string, string[]>;
  options?: Record<string, any>;
}