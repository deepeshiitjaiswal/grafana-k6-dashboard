'use client';

import { useState } from 'react';
import { X, Play, Settings } from 'lucide-react';
import { K6Test, TestConfiguration } from '@/types';
import CodeEditor from './CodeEditor';

interface TestExecutionModalProps {
  test: K6Test;
  onClose: () => void;
  onExecuted: () => void;
}

export default function TestExecutionModal({ test, onClose, onExecuted }: TestExecutionModalProps) {
  const [config, setConfig] = useState<TestConfiguration>({
    duration: '30s',
    vus: 10,
  });
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState('');

  const handleConfigChange = (key: keyof TestConfiguration, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    setError('');

    try {
      const response = await fetch('/api/executions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          testId: test.id,
          script: test.script,
          options: config,
        }),
      });

      if (response.ok) {
        onExecuted();
      } else {
        const result = await response.json();
        setError(result.error || 'Failed to execute test');
      }
    } catch (error) {
      setError('Failed to execute test');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Execute Test</h2>
            <p className="text-gray-600">{test.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <Settings className="h-5 w-5 text-gray-600 mr-2" />
              <h3 className="font-medium">Test Configuration</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  value={config.duration || ''}
                  onChange={(e) => handleConfigChange('duration', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="30s, 5m, 1h"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Virtual Users (VUs)
                </label>
                <input
                  type="number"
                  value={config.vus || ''}
                  onChange={(e) => handleConfigChange('vus', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="10"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Iterations
                </label>
                <input
                  type="number"
                  value={config.iterations || ''}
                  onChange={(e) => handleConfigChange('iterations', parseInt(e.target.value) || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Optional"
                  min="1"
                />
              </div>
            </div>
          </div>

          {test.description && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-600">{test.description}</p>
            </div>
          )}

          <div>
            <h4 className="font-medium text-gray-900 mb-2">Script Preview</h4>
            <div className="max-h-64 overflow-y-auto">
              <CodeEditor
                value={test.script.length > 1000 ? test.script.substring(0, 1000) + '\n\n// ... (script truncated for preview)' : test.script}
                onChange={() => {}} // Read-only preview
                rows={12}
                readOnly={true}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExecute}
            disabled={isExecuting}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="h-4 w-4 mr-2" />
            {isExecuting ? 'Executing...' : 'Execute Test'}
          </button>
        </div>
      </div>
    </div>
  );
}