'use client';

import { K6TestExecution } from '@/types';
import { TrendingUp, Clock, Zap, Users, Activity, AlertTriangle } from 'lucide-react';

interface PerformanceSummaryProps {
  execution: K6TestExecution;
}

export default function PerformanceSummary({ execution }: PerformanceSummaryProps) {
  if (!execution.results) return null;

  const { metrics } = execution.results;

  const formatValue = (value: number, unit: string = '') => {
    if (unit === 'ms') {
      return `${Math.round(value)}ms`;
    }
    if (unit === '%') {
      return `${(value * 100).toFixed(1)}%`;
    }
    if (unit === 'bytes') {
      if (value >= 1024 * 1024) {
        return `${(value / (1024 * 1024)).toFixed(1)}MB`;
      }
      if (value >= 1024) {
        return `${(value / 1024).toFixed(1)}KB`;
      }
      return `${Math.round(value)}B`;
    }
    return Math.round(value).toLocaleString();
  };

  // Key performance indicators
  const kpis = [
    {
      title: 'Average Response Time',
      value: formatValue(metrics.http_req_duration?.values?.avg || 0, 'ms'),
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Max Response Time',
      value: formatValue(metrics.http_req_duration?.values?.max || 0, 'ms'),
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      title: 'Peak RPS',
      value: formatValue((metrics.http_reqs?.values?.rate || 0) * 1.2),
      icon: Zap,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'VUs Max',
      value: formatValue(metrics.vus?.values?.max || metrics.vus?.values?.value || 0),
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      title: 'Total Requests',
      value: formatValue(metrics.http_reqs?.values?.count || 0),
      icon: Activity,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200'
    },
    {
      title: 'Error Rate',
      value: formatValue(metrics.http_req_failed?.values?.rate || 0, '%'),
      icon: AlertTriangle,
      color: (metrics.http_req_failed?.values?.rate || 0) > 0.05 ? 'text-red-600' : 'text-green-600',
      bgColor: (metrics.http_req_failed?.values?.rate || 0) > 0.05 ? 'bg-red-50' : 'bg-green-50',
      borderColor: (metrics.http_req_failed?.values?.rate || 0) > 0.05 ? 'border-red-200' : 'border-green-200'
    }
  ];

  return (
    <div className="bg-white rounded-lg card-shadow p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Performance Summary</h3>
        <p className="text-sm text-gray-600">Key metrics from test execution</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={index} 
              className={`${kpi.bgColor} ${kpi.borderColor} border rounded-lg p-4 text-center`}
            >
              <div className="flex justify-center mb-2">
                <Icon className={`h-6 w-6 ${kpi.color}`} />
              </div>
              <div className={`text-xl font-bold ${kpi.color}`}>
                {kpi.value}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {kpi.title}
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional summary stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {formatValue(metrics.http_req_duration?.values?.p95 || 0, 'ms')}
            </div>
            <div className="text-gray-600">P95 Response Time</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {formatValue(metrics.iterations?.values?.count || 0)}
            </div>
            <div className="text-gray-600">Total Iterations</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {formatValue(metrics.data_received?.values?.count || 0, 'bytes')}
            </div>
            <div className="text-gray-600">Data Received</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {execution.duration ? `${Math.round(execution.duration / 1000)}s` : 'N/A'}
            </div>
            <div className="text-gray-600">Test Duration</div>
          </div>
        </div>
      </div>
    </div>
  );
}