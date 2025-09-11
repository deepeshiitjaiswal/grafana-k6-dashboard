'use client';

import { useState, useCallback } from 'react';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  persistent?: boolean;
}

const DEFAULT_DURATION = 4000;
const WARNING_DURATION = 6000;
const ERROR_DURATION = 8000;

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { 
      id, 
      duration: DEFAULT_DURATION,
      ...toast 
    };
    
    setToasts(prev => {
      // Limit to 5 toasts maximum
      const filtered = prev.slice(-4);
      return [...filtered, newToast];
    });

    // Auto-remove after duration (unless persistent)
    if (!newToast.persistent && newToast.duration) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }
    
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const showSuccess = useCallback((message: string, duration?: number) => {
    return addToast({ message, type: 'success', duration });
  }, [addToast]);

  const showError = useCallback((message: string, persistent = false) => {
    return addToast({ 
      message, 
      type: 'error', 
      duration: persistent ? undefined : ERROR_DURATION,
      persistent 
    });
  }, [addToast]);

  const showWarning = useCallback((message: string, duration = WARNING_DURATION) => {
    return addToast({ message, type: 'warning', duration });
  }, [addToast]);

  const showInfo = useCallback((message: string, duration?: number) => {
    return addToast({ message, type: 'info', duration });
  }, [addToast]);

  // Legacy methods for backward compatibility
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    return addToast({ message, type });
  }, [addToast]);

  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearAllToasts,
  };
};