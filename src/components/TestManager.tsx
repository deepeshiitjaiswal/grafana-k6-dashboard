'use client';

import { useState } from 'react';
import { Plus, Play, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { K6Test, K6TestExecution } from '@/types';
import TestForm from './TestForm';
import TestExecutionModal from './TestExecutionModal';

interface TestManagerProps {
  tests: K6Test[];
  executions: K6TestExecution[];
  onTestCreated: () => void;
  onTestExecuted: () => void;
  isLoading?: boolean;
}

export default function TestManager({
  tests,
  executions,
  onTestCreated,
  onTestExecuted,
  isLoading = false,
}: TestManagerProps) {
  const [showTestForm, setShowTestForm] = useState(false);
  const [selectedTest, setSelectedTest] = useState<K6Test | null>(null);
  const [showExecutionModal, setShowExecutionModal] = useState(false);

  const getLatestExecution = (testId: string) => {
    const testExecutions = executions.filter(exec => exec.testId === testId);
    return testExecutions.sort((a, b) => 
      new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    )[0];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'running':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const handleRunTest = (test: K6Test) => {
    setSelectedTest(test);
    setShowExecutionModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Load Tests</h2>
          <p className="text-gray-600">Manage and execute your K6 load tests</p>
        </div>
        <button
          onClick={() => setShowTestForm(true)}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Test
        </button>
      </div>

      {/* Test List */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading && tests.length === 0 && (
          // Loading skeleton
          [...Array(3)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg card-shadow p-6 animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                <div className="h-5 w-5 bg-gray-200 rounded"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="flex space-x-2">
                <div className="h-8 bg-gray-200 rounded flex-1"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))
        )}
        {tests.map((test) => {
          const latestExecution = getLatestExecution(test.id);
          
          return (
            <div key={test.id} className="bg-white rounded-lg card-shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FileText className="h-5 w-5 text-gray-400 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {test.name}
                  </h3>
                </div>
                {latestExecution && getStatusIcon(latestExecution.status)}
              </div>

              {test.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {test.description}
                </p>
              )}

              {latestExecution && (
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Last Run
                  </div>
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-medium ${
                        latestExecution.status === 'completed' ? 'text-green-600' :
                        latestExecution.status === 'failed' ? 'text-red-600' :
                        latestExecution.status === 'running' ? 'text-blue-600' :
                        'text-gray-600'
                      }`}>
                        {latestExecution.status}
                      </span>
                    </div>
                    {latestExecution.duration && (
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span>{Math.round(latestExecution.duration / 1000)}s</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Started:</span>
                      <span>{new Date(latestExecution.startTime).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => handleRunTest(test)}
                  disabled={latestExecution?.status === 'running'}
                  className="flex items-center justify-center flex-1 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Play className="h-4 w-4 mr-1" />
                  Run
                </button>
                <button
                  onClick={() => {
                    // TODO: Implement test editing
                    console.log('Edit test:', test.id);
                  }}
                  className="px-3 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Edit
                </button>
              </div>
            </div>
          );
        })}

        {tests.length === 0 && (
          <div className="col-span-full text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests yet</h3>
            <p className="text-gray-600 mb-4">Create your first K6 load test to get started.</p>
            <button
              onClick={() => setShowTestForm(true)}
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Test
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showTestForm && (
        <TestForm
          onClose={() => setShowTestForm(false)}
          onTestCreated={() => {
            setShowTestForm(false);
            onTestCreated();
          }}
        />
      )}

      {showExecutionModal && selectedTest && (
        <TestExecutionModal
          test={selectedTest}
          onClose={() => {
            setShowExecutionModal(false);
            setSelectedTest(null);
          }}
          onExecuted={() => {
            setShowExecutionModal(false);
            setSelectedTest(null);
            onTestExecuted();
          }}
        />
      )}
    </div>
  );
}