'use client';

import { Clock, CheckCircle, XCircle, Play } from 'lucide-react';
import { K6TestExecution } from '@/types';

interface ExecutionHistoryProps {
  executions: K6TestExecution[];
  selectedExecution: K6TestExecution | null;
  onSelectExecution: (execution: K6TestExecution) => void;
}

export default function ExecutionHistory({
  executions,
  selectedExecution,
  onSelectExecution,
}: ExecutionHistoryProps) {
  const sortedExecutions = executions.sort((a, b) => 
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return 'N/A';
    const seconds = Math.round(duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="bg-white rounded-lg card-shadow">
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold text-gray-900">Execution History</h3>
        <p className="text-sm text-gray-600">Recent test executions</p>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {sortedExecutions.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No executions yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {sortedExecutions.map((execution) => (
              <button
                key={execution.id}
                onClick={() => onSelectExecution(execution)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                  selectedExecution?.id === execution.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center">
                    {getStatusIcon(execution.status)}
                    <span className="ml-2 text-sm font-medium text-gray-900">
                      Test #{execution.id.substring(0, 8)}
                    </span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    execution.status === 'completed' ? 'bg-green-100 text-green-800' :
                    execution.status === 'failed' ? 'bg-red-100 text-red-800' :
                    execution.status === 'running' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {execution.status}
                  </span>
                </div>

                <div className="text-xs text-gray-600 space-y-1">
                  <div>Started: {formatTime(execution.startTime)}</div>
                  {execution.endTime && (
                    <div>Finished: {formatTime(execution.endTime)}</div>
                  )}
                  <div>Duration: {formatDuration(execution.duration)}</div>
                  
                  {execution.results && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {execution.results.metrics.http_req_duration && (
                          <div>
                            <div className="text-gray-500">Avg Response</div>
                            <div className="font-medium">
                              {Math.round(execution.results.metrics.http_req_duration.values.avg || 0)}ms
                            </div>
                          </div>
                        )}
                        {execution.results.metrics.http_req_failed && (
                          <div>
                            <div className="text-gray-500">Error Rate</div>
                            <div className="font-medium">
                              {((execution.results.metrics.http_req_failed.values.rate || 0) * 100).toFixed(1)}%
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}