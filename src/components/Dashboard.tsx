'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Clock, Users, AlertTriangle, CheckCircle, RefreshCw, Zap, RotateCcw } from 'lucide-react';
import { K6TestExecution } from '@/types';
import MetricsOverview from './MetricsOverview';
import ExecutionHistory from './ExecutionHistory';
import PerformanceCharts from './PerformanceCharts';
import PerformanceSummary from './PerformanceSummary';
import ThroughputDashboard from './ThroughputDashboard';

interface DashboardProps {
  executions: K6TestExecution[];
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function Dashboard({ executions, onRefresh, isRefreshing = false }: DashboardProps) {
  const [selectedExecution, setSelectedExecution] = useState<K6TestExecution | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'throughput'>('overview');
  const [userHasManuallySelected, setUserHasManuallySelected] = useState(false);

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
    // Only auto-select if user hasn't manually selected an execution
    if (!userHasManuallySelected) {
      // Auto-select latest completed execution with results
      const latestCompletedWithResults = executions
        .filter(exec => exec.status === 'completed' && exec.results)
        .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())[0];
      
      if (latestCompletedWithResults && (!selectedExecution || selectedExecution.id !== latestCompletedWithResults.id)) {
        console.log('Auto-selecting execution with results:', latestCompletedWithResults.id);
        setSelectedExecution(latestCompletedWithResults);
      } else if (!selectedExecution && latestExecution) {
        // Fallback to latest execution even without results
        console.log('Selecting latest execution:', latestExecution.id);
        setSelectedExecution(latestExecution);
      }
    } else {
      // If user has manually selected, ensure the selected execution still exists
      // If it doesn't exist (e.g., deleted), reset to allow auto-selection
      if (selectedExecution && !executions.find(exec => exec.id === selectedExecution.id)) {
        console.log('Previously selected execution no longer exists, resetting selection');
        setSelectedExecution(null);
        setUserHasManuallySelected(false);
      }
    }
    
    // Auto-refresh for running tests
    const runningCount = runningExecutions.length;
    if (runningCount > 0) {
      console.log(`${runningCount} tests currently running, checking for updates...`);
    }
  }, [executions, selectedExecution, latestExecution, runningExecutions.length, userHasManuallySelected]);

  const formatDuration = (duration: number) => {
    const seconds = Math.round(duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const handleResetToAutoSelection = () => {
    console.log('Resetting to auto-selection mode');
    setUserHasManuallySelected(false);
    setSelectedExecution(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with Navigation */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-600">Overview of your K6 load test performance</p>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className={`
                flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ease-in-out
                ${isRefreshing 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 active:bg-blue-200'
                }
                transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500/50
              `}
              title={isRefreshing ? 'Refreshing data...' : 'Refresh dashboard data'}
            >
              <RefreshCw className={`h-4 w-4 mr-2 transition-transform duration-500 ${
                isRefreshing ? 'animate-spin' : 'hover:rotate-180'
              }`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          )}
        </div>
        
        {/* Dashboard Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Performance Overview
            </button>
            <button
              onClick={() => setActiveTab('throughput')}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'throughput'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Zap className="h-4 w-4 mr-2" />
              Throughput Analysis
            </button>
          </nav>
        </div>
      </div>

      {/* Stats Overview - Enhanced with Throughput */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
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

        <div className="metric-card info">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Throughput</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedExecution?.results?.metrics?.http_reqs?.values?.rate 
                  ? `${Math.round(selectedExecution.results.metrics.http_reqs.values.rate)}/s`
                  : 'N/A'
                }
              </p>
            </div>
            <Zap className="h-8 w-8 text-blue-500" />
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
          {/* Execution History - Always visible */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg card-shadow">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Execution History</h3>
                    <p className="text-sm text-gray-600">
                      Recent test executions
                      {userHasManuallySelected && (
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          Manual Selection
                        </span>
                      )}
                    </p>
                  </div>
                  {userHasManuallySelected && (
                    <button
                      onClick={handleResetToAutoSelection}
                      className="flex items-center px-2 py-1 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
                      title="Reset to auto-selection mode"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Auto
                    </button>
                  )}
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {executions.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p>No executions yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {executions
                      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                      .map((execution) => (
                      <button
                        key={execution.id}
                        onClick={() => {
                          console.log('User manually selected execution:', execution.id);
                          setSelectedExecution(execution);
                          setUserHasManuallySelected(true);
                        }}
                        className={`w-full p-4 text-left transition-all duration-200 ease-in-out ${
                          selectedExecution?.id === execution.id 
                            ? 'bg-blue-50 border-r-4 border-blue-500 shadow-sm transform scale-[1.02]' 
                            : 'hover:bg-gray-50 hover:shadow-sm hover:transform hover:scale-[1.01]'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center">
                            {execution.status === 'completed' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : execution.status === 'failed' ? (
                              <AlertTriangle className="h-4 w-4 text-red-500" />
                            ) : execution.status === 'running' ? (
                              <Clock className="h-4 w-4 text-blue-500 animate-spin" />
                            ) : (
                              <Clock className="h-4 w-4 text-gray-400" />
                            )}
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
                          <div>Started: {new Date(execution.startTime).toLocaleString()}</div>
                          {execution.endTime && (
                            <div>Finished: {new Date(execution.endTime).toLocaleString()}</div>
                          )}
                          <div>Duration: {execution.duration ? formatDuration(execution.duration) : 'N/A'}</div>
                          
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
          </div>

          {/* Content Area - Changes based on active tab */}
          <div className="lg:col-span-2 space-y-6">
            {selectedExecution && selectedExecution.results ? (
              <>
                {activeTab === 'overview' && (
                  <>
                    <PerformanceSummary execution={selectedExecution} />
                    <MetricsOverview execution={selectedExecution} />
                    <PerformanceCharts execution={selectedExecution} />
                  </>
                )}
                {activeTab === 'throughput' && (
                  <ThroughputDashboard execution={selectedExecution} />
                )}
              </>
            ) : selectedExecution && !selectedExecution.results ? (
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
            ) : (
              <div className="bg-white rounded-lg card-shadow p-6">
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Test Execution</h3>
                  <p className="text-gray-600">Choose a test execution from the history to view detailed {activeTab === 'throughput' ? 'throughput' : 'performance'} metrics.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}