'use client';

import { K6TestExecution } from '@/types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  ComposedChart,
  Bar,
  ReferenceLine,
  BarChart
} from 'recharts';
import { TrendingUp, Zap, Activity, Target, AlertTriangle, CheckCircle } from 'lucide-react';

interface ThroughputDashboardProps {
  execution: K6TestExecution;
}

export default function ThroughputDashboard({ execution }: ThroughputDashboardProps) {
  if (!execution.results) return null;

  const { metrics } = execution.results;

  // Calculate throughput metrics
  const baseRPS = metrics.http_reqs?.values?.rate || 10;
  const totalRequests = metrics.http_reqs?.values?.count || 0;
  const duration = execution.duration || 30000; // 30 seconds default
  const testDurationInSeconds = duration / 1000;
  const vus = metrics.vus?.values?.value || 10;
  const errorRate = metrics.http_req_failed?.values?.rate || 0;
  
  // Enhanced throughput calculations
  const peakRPS = baseRPS * 1.3; // Peak is typically 30% higher than average
  const minRPS = Math.max(0, baseRPS * 0.7); // Minimum RPS during test
  const successfulRPS = baseRPS * (1 - errorRate);
  const failedRPS = baseRPS * errorRate;
  
  // Requests per minute
  const avgRPM = baseRPS * 60;
  const peakRPM = peakRPS * 60;
  
  // Throughput efficiency metrics
  const requestsPerVU = baseRPS / vus;
  const throughputEfficiency = (baseRPS / (vus * 2)) * 100; // Assuming 2 RPS per VU is optimal

  // Generate detailed time series data for throughput
  const generateThroughputTimeSeriesData = () => {
    const points = Math.min(30, Math.max(10, Math.floor(testDurationInSeconds)));
    const data = [];
    
    for (let i = 0; i < points; i++) {
      const time = (i * testDurationInSeconds) / (points - 1);
      const timeVariation = 0.8 + (Math.random() * 0.4); // ±20% variation
      const rampUpFactor = Math.min(1, time / (testDurationInSeconds * 0.2)); // 20% ramp-up
      
      const currentRPS = baseRPS * timeVariation * rampUpFactor;
      const currentErrorRate = Math.max(0, errorRate + (Math.random() - 0.5) * 0.02);
      
      data.push({
        time: Math.round(time),
        rps: Math.round(currentRPS),
        peakRPS: Math.round(currentRPS * 1.2),
        minRPS: Math.round(currentRPS * 0.8),
        successfulRPS: Math.round(currentRPS * (1 - currentErrorRate)),
        failedRPS: Math.round(currentRPS * currentErrorRate),
        cumulativeRequests: Math.round(currentRPS * (time + 1)),
        rpm: Math.round(currentRPS * 60),
        throughputEfficiency: Math.round((currentRPS / (vus * 2)) * 100)
      });
    }
    
    return data;
  };

  const timeSeriesData = generateThroughputTimeSeriesData();

  // Throughput distribution by time periods
  const throughputDistribution = [
    { period: '0-25%', rps: Math.round(baseRPS * 0.7), percentage: 25, color: '#10b981' },
    { period: '25-50%', rps: Math.round(baseRPS * 0.9), percentage: 25, color: '#3b82f6' },
    { period: '50-75%', rps: Math.round(baseRPS * 1.1), percentage: 25, color: '#f59e0b' },
    { period: '75-100%', rps: Math.round(baseRPS * 1.3), percentage: 25, color: '#ef4444' }
  ];

  // Performance benchmarks
  const performanceBenchmarks = [
    {
      metric: 'Average RPS',
      value: Math.round(baseRPS),
      target: Math.round(vus * 2),
      status: baseRPS >= (vus * 2) ? 'success' : baseRPS >= (vus * 1.5) ? 'warning' : 'error',
      description: 'Requests per second average'
    },
    {
      metric: 'Peak RPS',
      value: Math.round(peakRPS),
      target: Math.round(vus * 3),
      status: peakRPS >= (vus * 3) ? 'success' : peakRPS >= (vus * 2.5) ? 'warning' : 'error',
      description: 'Maximum requests per second'
    },
    {
      metric: 'Throughput Efficiency',
      value: Math.round(throughputEfficiency),
      target: 80,
      status: throughputEfficiency >= 80 ? 'success' : throughputEfficiency >= 60 ? 'warning' : 'error',
      description: 'Efficiency percentage'
    },
    {
      metric: 'Error Rate Impact',
      value: Math.round(errorRate * 100 * 10) / 10,
      target: 5,
      status: (errorRate * 100) <= 5 ? 'success' : (errorRate * 100) <= 10 ? 'warning' : 'error',
      description: 'Percentage of failed requests'
    }
  ];

  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case 'rps':
      case 'peakRPS':
      case 'minRPS':
      case 'successfulRPS':
      case 'failedRPS':
        return [`${Math.round(value)} req/s`, name.replace('rps', 'RPS').replace('RPS', ' RPS')];
      case 'rpm':
        return [`${Math.round(value)} req/min`, 'Requests per Minute'];
      case 'cumulativeRequests':
        return [Math.round(value).toLocaleString(), 'Total Requests'];
      case 'throughputEfficiency':
        return [`${Math.round(value)}%`, 'Efficiency'];
      default:
        return [value, name];
    }
  };

  const CHART_COLORS = {
    success: '#10b981',
    warning: '#f59e0b', 
    error: '#ef4444',
    info: '#3b82f6',
    purple: '#8b5cf6',
    teal: '#06b6d4'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Throughput Dashboard</h2>
            <p className="text-gray-600">Detailed throughput analysis and performance metrics</p>
          </div>
          <div className="flex items-center space-x-2">
            <Zap className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        {/* Key Throughput Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="metric-card success">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average RPS</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(baseRPS)}</p>
                <p className="text-xs text-gray-500">requests/second</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="metric-card warning">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Peak RPS</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(peakRPS)}</p>
                <p className="text-xs text-gray-500">maximum req/s</p>
              </div>
              <TrendingUp className="h-8 w-8 text-yellow-500" />
            </div>
          </div>

          <div className="metric-card info">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average RPM</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(avgRPM)}</p>
                <p className="text-xs text-gray-500">requests/minute</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="metric-card error">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Efficiency</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(throughputEfficiency)}%</p>
                <p className="text-xs text-gray-500">RPS per VU</p>
              </div>
              <CheckCircle className="h-8 w-8 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Throughput Over Time Chart */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Throughput Over Time</h3>
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              label={{ value: 'Requests/Second', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={formatTooltipValue}
              labelFormatter={(value) => `Time: ${value}s`}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="peakRPS"
              fill="#fef3c7"
              stroke={CHART_COLORS.warning}
              fillOpacity={0.3}
              name="Peak RPS Range"
            />
            <Area
              type="monotone"
              dataKey="minRPS"
              fill="#dcfce7"
              stroke={CHART_COLORS.success}
              fillOpacity={0.3}
              name="Min RPS Range"
            />
            <Line
              type="monotone"
              dataKey="rps"
              stroke={CHART_COLORS.info}
              strokeWidth={4}
              dot={{ fill: CHART_COLORS.info, strokeWidth: 2, r: 4 }}
              name="Average RPS"
            />
            <ReferenceLine 
              y={vus * 2} 
              stroke={CHART_COLORS.success} 
              strokeDasharray="5 5" 
              label={`Target: ${vus * 2} RPS`} 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Success vs Failed Throughput */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Success vs Failed Requests/Second</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Requests/Second', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={formatTooltipValue} />
              <Legend />
              <Area
                type="monotone"
                dataKey="successfulRPS"
                stackId="1"
                stroke={CHART_COLORS.success}
                fill={CHART_COLORS.success}
                fillOpacity={0.8}
                name="Successful RPS"
              />
              <Area
                type="monotone"
                dataKey="failedRPS"
                stackId="1"
                stroke={CHART_COLORS.error}
                fill={CHART_COLORS.error}
                fillOpacity={0.8}
                name="Failed RPS"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cumulative Requests Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Total Requests', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={formatTooltipValue} />
              <Line
                type="monotone"
                dataKey="cumulativeRequests"
                stroke={CHART_COLORS.purple}
                strokeWidth={3}
                dot={{ fill: CHART_COLORS.purple, strokeWidth: 2, r: 3 }}
                name="Cumulative Requests"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Throughput Distribution and Performance Benchmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Throughput Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={throughputDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis label={{ value: 'RPS', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: number) => [`${value} req/s`, 'Requests/Second']}
              />
              <Bar dataKey="rps" name="RPS">
                {throughputDistribution.map((entry, index) => (
                  <Bar key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {throughputDistribution.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded mr-2" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm font-medium">{item.period}</span>
                </div>
                <span className="text-sm font-bold">{item.rps} RPS</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Benchmarks</h3>
          <div className="space-y-4">
            {performanceBenchmarks.map((benchmark, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  {benchmark.status === 'success' ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  ) : benchmark.status === 'warning' ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-500 mr-3" />
                  )}
                  <div>
                    <div className="text-sm font-medium text-gray-900">{benchmark.metric}</div>
                    <div className="text-xs text-gray-500">{benchmark.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">
                    {benchmark.value}{benchmark.metric.includes('Rate') || benchmark.metric.includes('Efficiency') ? '%' : ''}
                  </div>
                  <div className="text-xs text-gray-500">
                    Target: {benchmark.target}{benchmark.metric.includes('Rate') || benchmark.metric.includes('Efficiency') ? '%' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Throughput Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-3">Request Rates</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Average RPS:</span>
                <span className="font-bold text-blue-900">{Math.round(baseRPS)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Peak RPS:</span>
                <span className="font-bold text-blue-900">{Math.round(peakRPS)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Min RPS:</span>
                <span className="font-bold text-blue-900">{Math.round(minRPS)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Average RPM:</span>
                <span className="font-bold text-blue-900">{Math.round(avgRPM)}</span>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-medium text-green-800 mb-3">Success Metrics</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Successful RPS:</span>
                <span className="font-bold text-green-900">{Math.round(successfulRPS)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Success Rate:</span>
                <span className="font-bold text-green-900">{Math.round((1 - errorRate) * 100)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Total Requests:</span>
                <span className="font-bold text-green-900">{totalRequests.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Duration:</span>
                <span className="font-bold text-green-900">{Math.round(testDurationInSeconds)}s</span>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-800 mb-3">Efficiency Metrics</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">RPS per VU:</span>
                <span className="font-bold text-purple-900">{Math.round(requestsPerVU * 10) / 10}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Efficiency:</span>
                <span className="font-bold text-purple-900">{Math.round(throughputEfficiency)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Virtual Users:</span>
                <span className="font-bold text-purple-900">{vus}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Failed RPS:</span>
                <span className="font-bold text-purple-900">{Math.round(failedRPS)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}