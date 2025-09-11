'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { K6TestExecution } from '@/types';
import { safeAsync } from './errorHandler';

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 2000;

let socket: Socket | null = null;
let reconnectAttempts = 0;
let reconnectTimer: NodeJS.Timeout | null = null;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [executions, setExecutions] = useState<K6TestExecution[]>([]);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const isInitializedRef = useRef(false);
  const isUnmountedRef = useRef(false);

  const updateExecutions = useCallback((execution: K6TestExecution) => {
    if (isUnmountedRef.current) return;
    
    setExecutions(prev => {
      const existingIndex = prev.findIndex(e => e.id === execution.id);
      if (existingIndex >= 0) {
        // Update existing execution
        const updated = [...prev];
        updated[existingIndex] = execution;
        return updated;
      } else {
        // Add new execution
        return [execution, ...prev];
      }
    });
  }, []);

  const connectSocket = useCallback(async () => {
    if (socket?.connected || isUnmountedRef.current) return;

    try {
      // Initialize socket connection
      const response = await fetch('/api/socket', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to initialize socket: ${response.status}`);
      }
      
      // Clean up existing socket
      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
      }
      
      socket = io({
        path: '/api/socket',
        timeout: 10000,
        reconnection: false, // We'll handle reconnection manually
      });

      socket.on('connect', () => {
        console.log('Connected to Socket.IO');
        if (!isUnmountedRef.current) {
          setIsConnected(true);
          setConnectionError(null);
          reconnectAttempts = 0;
        }
      });

      socket.on('disconnect', (reason) => {
        console.log('Disconnected from Socket.IO:', reason);
        if (!isUnmountedRef.current) {
          setIsConnected(false);
          
          // Attempt reconnection if not intentional
          if (reason !== 'io client disconnect' && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
            scheduleReconnect();
          }
        }
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        if (!isUnmountedRef.current) {
          setConnectionError(`Connection failed: ${error.message}`);
          setIsConnected(false);
          
          if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
            scheduleReconnect();
          }
        }
      });

      socket.on('execution-update', (execution: K6TestExecution) => {
        console.log('Execution update received:', execution.id, execution.status);
        updateExecutions(execution);
      });

    } catch (error) {
      console.error('Failed to connect socket:', error);
      if (!isUnmountedRef.current) {
        setConnectionError(`Failed to connect: ${error}`);
        scheduleReconnect();
      }
    }
  }, [updateExecutions]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimer || isUnmountedRef.current) return;
    
    reconnectAttempts++;
    const delay = RECONNECT_DELAY * Math.pow(2, reconnectAttempts - 1); // Exponential backoff
    
    console.log(`Scheduling reconnect attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS} in ${delay}ms`);
    
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (!isUnmountedRef.current) {
        connectSocket();
      }
    }, delay);
  }, [connectSocket]);

  const manualReconnect = useCallback(() => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    reconnectAttempts = 0;
    setConnectionError(null);
    connectSocket();
  }, [connectSocket]);

  useEffect(() => {
    if (isInitializedRef.current) return;
    
    isInitializedRef.current = true;
    isUnmountedRef.current = false;
    
    const safeConnect = safeAsync(connectSocket, undefined, 'useSocket initialization');
    safeConnect();

    return () => {
      isUnmountedRef.current = true;
      
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      
      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
        socket = null;
      }
    };
  }, [connectSocket]);

  return {
    socket,
    isConnected,
    executions,
    setExecutions,
    connectionError,
    reconnect: manualReconnect,
    canReconnect: reconnectAttempts < MAX_RECONNECT_ATTEMPTS,
  };
};