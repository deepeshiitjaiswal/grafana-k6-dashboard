'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useToast } from './useToast';
import { handleComponentError } from './errorHandler';

interface UseRefreshOptions {
  debounceTime?: number;
  timeoutDuration?: number;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
  onWarning?: (message: string) => void;
}

interface RefreshOperation {
  (): Promise<void>;
}

export const useRefresh = (
  refreshOperations: RefreshOperation[],
  options: UseRefreshOptions = {}
) => {
  const {
    debounceTime = 1000,
    timeoutDuration = 15000,
    onSuccess,
    onError,
    onWarning
  } = options;

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [lastRefreshTime, setLastRefreshTime] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { showSuccess, showError, showWarning } = useToast();

  const handleRefresh = useCallback(async () => {
    const now = Date.now();

    // Debounce rapid clicks
    if (now - lastRefreshTime < debounceTime) {
      console.log('Refresh debounced - too frequent');
      return;
    }

    if (isRefreshing) {
      console.log('Refresh already in progress, skipping...');
      return;
    }

    // Cancel any ongoing refresh
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this refresh
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLastRefreshTime(now);
    const currentRefreshId = refreshCount + 1;
    setRefreshCount(currentRefreshId);
    setIsRefreshing(true);

    console.log('Starting refresh operation:', currentRefreshId);

    try {
      // Add a small delay to show the loading state
      await new Promise(resolve => setTimeout(resolve, 300));

      // Check if aborted
      if (abortController.signal.aborted) {
        console.log('Refresh aborted');
        return;
      }

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Refresh operation timed out')), timeoutDuration);
      });

      // Execute all refresh operations concurrently
      const refreshPromise = Promise.allSettled(
        refreshOperations.map(operation => operation())
      );

      const results = await Promise.race([refreshPromise, timeoutPromise]);

      // Check if aborted
      if (abortController.signal.aborted) {
        console.log('Refresh operation cancelled');
        return;
      }

      // Check if any requests failed
      const failures = (results as PromiseSettledResult<any>[]).filter(
        result => result.status === 'rejected'
      );

      if (failures.length === 0) {
        const successMessage = 'Data refreshed successfully';
        (onSuccess || showSuccess)(successMessage);
        console.log('Refresh completed successfully');
      } else if (failures.length < (results as PromiseSettledResult<any>[]).length) {
        const warningMessage = 'Some data refreshed successfully';
        (onWarning || showWarning)(warningMessage);
        console.log('Partial refresh success:', failures.length, 'failures');

        // Log specific failures for debugging
        failures.forEach((failure, index) => {
          console.error(`Refresh failure ${index + 1}:`, failure.reason);
        });
      } else {
        const errorMessage = 'Failed to refresh data';
        (onError || showError)(errorMessage);
        console.error('All refresh operations failed');
      }

      // Small delay for user feedback
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      if (abortController.signal.aborted) {
        console.log('Refresh was aborted');
        return;
      }

      console.error('Refresh failed with error:', error);

      if (error instanceof Error && error.message.includes('timeout')) {
        (onError || showError)('Refresh timed out. Please try again.');
      } else {
        (onError || showError)('Failed to refresh data. Please try again.');
      }

      handleComponentError(error as Error, 'useRefresh');
    } finally {
      // Clean up abort controller
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
      }

      // Always reset the refreshing state
      setTimeout(() => {
        setIsRefreshing(false);
        console.log('Refresh operation completed:', currentRefreshId);
      }, 100);
    }
  }, [
    isRefreshing,
    refreshCount,
    lastRefreshTime,
    refreshOperations,
    debounceTime,
    timeoutDuration,
    onSuccess,
    onError,
    onWarning,
    showSuccess,
    showError,
    showWarning
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  return {
    isRefreshing,
    handleRefresh,
    refreshCount
  };
};