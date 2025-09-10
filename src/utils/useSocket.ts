'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { K6TestExecution } from '@/types';

let socket: Socket;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [executions, setExecutions] = useState<K6TestExecution[]>([]);

  useEffect(() => {
    const socketInitializer = async () => {
      // Initialize socket connection
      await fetch('/api/socket');
      
      socket = io({
        path: '/api/socket',
      });

      socket.on('connect', () => {
        console.log('Connected to Socket.IO');
        setIsConnected(true);
      });

      socket.on('disconnect', () => {
        console.log('Disconnected from Socket.IO');
        setIsConnected(false);
      });

      socket.on('execution-update', (execution: K6TestExecution) => {
        console.log('Execution update received:', execution);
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
      });
    };

    socketInitializer();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  return {
    socket,
    isConnected,
    executions,
    setExecutions,
  };
};