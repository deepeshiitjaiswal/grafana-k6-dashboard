'use client';

import { BarChart3 } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = "Loading..." }: LoadingScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600 p-4 rounded-full animate-pulse">
            <BarChart3 className="h-12 w-12 text-white" />
          </div>
        </div>
        <div className="flex justify-center mb-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">K6 Report App</h2>
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
}