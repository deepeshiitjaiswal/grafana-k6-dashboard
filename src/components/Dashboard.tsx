'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Clock, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { K6TestExecution } from '@/types';
import MetricsOverview from './MetricsOverview';
import ExecutionHistory from './ExecutionHistory';
import PerformanceCharts from './PerformanceCharts';
import PerformanceSummary from './PerformanceSummary';

interface DashboardProps {
  executions: K6TestExecution[];
}

export default function Dashboard({ executions }: DashboardProps) {
  const [selectedExecution, setSelectedExecution] = useState<K6TestExecution | null>(null);

  const completedExecutions = executions.filter(exec => exec.status === 'completed');
  const failedExecutions = executions.filter(exec => exec.status === 'failed');
  const runningExecutions = executions.filter(exec => exec.status === 'running');

  const totalExecutions = executions.length;
  const successRate = totalExecutions > 0 ? (completedExecutions.length / totalExecutions) * 100 : 0;

  const averageDuration = completedExecutions.length > 0
    ? completedExecutions.reduce((sum, exec) => sum + (exec.duration || 0), 0) / completedExecutions.length
    : 0;

  const latestExecution = executions.sort((a, b) => 
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  )[0];

  useEffect(() => {
    if (latestExecution && !selectedExecution) {
      setSelectedExecution(latestExecution);
    }
    
    // Auto-refresh executions every 2 seconds to get updated results
    const interval = setInterval(() => {
      // Trigger a re-fetch of executions if there are running tests
      const hasRunningTests = executions.some(exec => exec.status === 'running');
      if (hasRunningTests) {
        // This would be handled by the real-time updates
        console.log('Checking for test updates...');
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [latestExecution, selectedExecution, executions]);

  const formatDuration = (duration: number) => {
    const seconds = Math.round(duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600">Overview of your K6 load test performance</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="metric-card info">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tests</p>
              <p className="text-2xl font-bold text-gray-900">{totalExecutions}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="metric-card success">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">{successRate.toFixed(1)}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="metric-card warning">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Duration</p>
              <p className="text-2xl font-bold text-gray-900">
                {averageDuration > 0 ? formatDuration(averageDuration) : 'N/A'}
              </p>
            </div>
            <Clock className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="metric-card error">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Running</p>
              <p className="text-2xl font-bold text-gray-900">{runningExecutions.length}</p>
            </div>
            <Users className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      {executions.length === 0 ? (
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No test results yet</h3>
          <p className="text-gray-600">Execute some load tests to see performance metrics and charts.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Execution History */}
          <div className="lg:col-span-1">
            <ExecutionHistory
              executions={executions}
              selectedExecution={selectedExecution}
              onSelectExecution={setSelectedExecution}
            />
          </div>

          {/* Detailed View */}
          <div className="lg:col-span-2 space-y-6">
            {selectedExecution && selectedExecution.results && (
              <>
                <PerformanceSummary execution={selectedExecution} />
                <MetricsOverview execution={selectedExecution} />
                <PerformanceCharts execution={selectedExecution} />
              </>
            )}

            {selectedExecution && !selectedExecution.results && (
              <div className="bg-white rounded-lg card-shadow p-6">
                <div className="text-center py-8">
                  {selectedExecution.status === 'running' ? (
                    <>
                      <Clock className="h-12 w-12 text-blue-500 mx-auto mb-4 animate-spin" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Test Running</h3>
                      <p className="text-gray-600">Please wait while the test is executing...</p>
                    </>
                  ) : selectedExecution.status === 'failed' ? (
                    <>
                      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Test Failed</h3>
                      <p className="text-gray-600 mb-4">The test execution failed.</p>
                      {selectedExecution.logs.length > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left">
                          <h4 className="font-medium text-red-800 mb-2">Error Logs:</h4>
                          <pre className="text-sm text-red-700 whitespace-pre-wrap overflow-x-auto">
                            {selectedExecution.logs.join('\n')}
                          </pre>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Results</h3>
                      <p className="text-gray-600">Test results are not available for this execution.</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}