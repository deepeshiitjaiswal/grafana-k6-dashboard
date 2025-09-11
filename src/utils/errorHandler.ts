// Enhanced error handling utilities for better stability

export interface AppError extends Error {
  code?: string;
  statusCode?: number;
  isRetryable?: boolean;
}

export class NetworkError extends Error implements AppError {
  code = 'NETWORK_ERROR';
  statusCode = 0;
  isRetryable = true;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode || 0;
  }
}

export class ValidationError extends Error implements AppError {
  code = 'VALIDATION_ERROR';
  statusCode = 400;
  isRetryable = false;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class K6ExecutionError extends Error implements AppError {
  code = 'K6_EXECUTION_ERROR';
  statusCode = 500;
  isRetryable = true;

  constructor(message: string) {
    super(message);
    this.name = 'K6ExecutionError';
  }
}

// Retry mechanism with exponential backoff
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on non-retryable errors
      if (error && typeof error === 'object' && 'isRetryable' in error && !error.isRetryable) {
        throw error;
      }

      // Don't retry on the last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
      
      console.warn(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms for:`, error);
    }
  }

  throw lastError!;
}

// Safe async wrapper that catches and logs errors
export function safeAsync<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  fallback?: R,
  context?: string
) {
  return async (...args: T): Promise<R | undefined> => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(`Error in ${context || fn.name}:`, error);
      return fallback;
    }
  };
}

// Enhanced fetch with timeout and retry
export async function enhancedFetch(
  url: string,
  options: RequestInit & { timeout?: number } = {},
  maxRetries: number = 2
): Promise<Response> {
  const { timeout = 10000, ...fetchOptions } = options;

  const fetchWithTimeout = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new NetworkError(`HTTP ${response.status}: ${response.statusText}`, response.status);
      }

      return response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError(`Request timeout after ${timeout}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  return withRetry(fetchWithTimeout, maxRetries);
}

// Error boundary helper for React components
export function handleComponentError(error: Error, componentName: string): void {
  console.error(`Error in component ${componentName}:`, error);
  
  // Send to error reporting service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error, { tags: { component: componentName } });
  }
}

// Validation utilities
export function validateRequired(value: any, fieldName: string): void {
  if (value === null || value === undefined || value === '') {
    throw new ValidationError(`${fieldName} is required`);
  }
}

export function validateK6Script(script: string): void {
  if (!script.trim()) {
    throw new ValidationError('K6 script cannot be empty');
  }

  // Basic K6 script validation
  const hasImport = script.includes('import') || script.includes('require');
  const hasExport = script.includes('export') || script.includes('module.exports');
  
  if (!hasImport && !hasExport) {
    throw new ValidationError('K6 script must contain import/export statements');
  }
}