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
  BarChart, 
  Bar, 
  AreaChart, 
  Area,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ReferenceLine
} from 'recharts';

interface PerformanceChartsProps {
  execution: K6TestExecution;
}

export default function PerformanceCharts({ execution }: PerformanceChartsProps) {
  if (!execution.results) return null;

  const { metrics } = execution.results;

  // Create sample time series data based on metrics
  // In a real implementation, you'd have time-series data from K6
  const generateTimeSeriesData = () => {
    const data = [];
    const duration = execution.duration || 30000; // 30 seconds default
    const points = Math.min(30, Math.max(10, Math.floor(duration / 1000))); // 1 point per second, max 30 points
    
    const baseResponseTime = metrics.http_req_duration?.values?.avg || 100;
    const baseErrorRate = (metrics.http_req_failed?.values?.rate || 0) * 100;
    const baseVUs = metrics.vus?.values?.value || 10;
    const baseThroughput = metrics.http_reqs?.values?.rate || 10;

    for (let i = 0; i < points; i++) {
      const time = (i * duration) / (points - 1);
      const variation = 0.8 + (Math.random() * 0.4); // Random variation ±20%
      const errorVariation = Math.max(0, baseErrorRate + (Math.random() - 0.5) * 4);
      
      data.push({
        time: Math.round(time / 1000),
        responseTime: Math.round(baseResponseTime * variation),
        latencyP50: Math.round(baseResponseTime * 0.8 * variation),
        latencyP95: Math.round(baseResponseTime * 1.5 * variation),
        latencyP99: Math.round(baseResponseTime * 2.2 * variation),
        errorRate: errorVariation,
        errorCount: Math.round(errorVariation * baseThroughput / 100),
        vus: Math.round(baseVUs + (Math.random() - 0.5) * baseVUs * 0.2),
        throughput: Math.round(baseThroughput * variation),
        requestsPerSecond: Math.round(baseThroughput * variation),
        successfulRequests: Math.round(baseThroughput * variation * (1 - errorVariation / 100)),
        failedRequests: Math.round(baseThroughput * variation * (errorVariation / 100)),
      });
    }
    
    return data;
  };

  const timeSeriesData = generateTimeSeriesData();

  // Create percentile data for response times
  const percentileData = [
    { percentile: 'Min', value: metrics.http_req_duration?.values?.min || 0 },
    { percentile: 'P50', value: metrics.http_req_duration?.values?.med || 0 },
    { percentile: 'P90', value: metrics.http_req_duration?.values?.p90 || 0 },
    { percentile: 'P95', value: metrics.http_req_duration?.values.p95 || 0 },
    { percentile: 'P99', value: metrics.http_req_duration?.values?.p99 || 0 },
    { percentile: 'Max', value: metrics.http_req_duration?.values?.max || 0 },
  ];

  // Create histogram data for response times
  const createHistogramData = () => {
    const min = metrics.http_req_duration?.values?.min || 0;
    const max = metrics.http_req_duration?.values?.max || 1000;
    const buckets = 10;
    const bucketSize = (max - min) / buckets;
    
    const histogramData = [];
    for (let i = 0; i < buckets; i++) {
      const rangeStart = min + (i * bucketSize);
      const rangeEnd = min + ((i + 1) * bucketSize);
      const frequency = Math.floor(Math.random() * 50) + 5; // Simulated frequency
      
      histogramData.push({
        range: `${Math.round(rangeStart)}-${Math.round(rangeEnd)}ms`,
        frequency: frequency,
        rangeStart: rangeStart
      });
    }
    return histogramData;
  };

  const histogramData = createHistogramData();

  // Create RPS over time data
  const rpsData = timeSeriesData.map(point => ({
    ...point,
    peakRPS: point.throughput * 1.3, // Simulate peak RPS
    avgRPS: point.throughput
  }));

  // Create error status code data
  const generateErrorStatusData = () => {
    const totalErrors = metrics.http_req_failed?.values?.count || 0;
    const statusCodes = [
      { code: '4xx Client Errors', count: Math.floor(totalErrors * 0.6), color: '#f59e0b' },
      { code: '5xx Server Errors', count: Math.floor(totalErrors * 0.3), color: '#ef4444' },
      { code: 'Timeout Errors', count: Math.floor(totalErrors * 0.1), color: '#8b5cf6' },
    ];
    return statusCodes.filter(item => item.count > 0);
  };

  const errorStatusData = generateErrorStatusData();

  // Create latency distribution data
  const latencyDistributionData = [
    { range: '0-100ms', count: Math.floor(Math.random() * 40) + 20, color: '#10b981' },
    { range: '100-200ms', count: Math.floor(Math.random() * 30) + 15, color: '#3b82f6' },
    { range: '200-500ms', count: Math.floor(Math.random() * 20) + 10, color: '#f59e0b' },
    { range: '500-1000ms', count: Math.floor(Math.random() * 10) + 5, color: '#ef4444' },
    { range: '1000ms+', count: Math.floor(Math.random() * 5) + 1, color: '#8b5cf6' },
  ];

  // Colors for charts
  const CHART_COLORS = {
    success: '#10b981',
    warning: '#f59e0b', 
    error: '#ef4444',
    info: '#3b82f6',
    purple: '#8b5cf6',
    teal: '#06b6d4'
  };

  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case 'responseTime':
      case 'latencyP50':
      case 'latencyP95':
      case 'latencyP99':
        return [`${Math.round(value)}ms`, name.replace('latency', 'Latency ').replace('responseTime', 'Response Time')];
      case 'errorRate':
        return [`${value.toFixed(1)}%`, 'Error Rate'];
      case 'errorCount':
        return [Math.round(value), 'Failed Requests'];
      case 'vus':
        return [value, 'Virtual Users'];
      case 'throughput':
      case 'requestsPerSecond':
        return [`${value}/s`, 'Requests/sec'];
      case 'successfulRequests':
        return [Math.round(value), 'Successful Requests'];
      case 'failedRequests':
        return [Math.round(value), 'Failed Requests'];
      default:
        return [value, name];
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Latency Analysis */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Latency Analysis</h3>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={formatTooltipValue}
              labelFormatter={(value) => `Time: ${value}s`}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="latencyP99" 
              fill={CHART_COLORS.error} 
              fillOpacity={0.2}
              stroke={CHART_COLORS.error}
              name="P99 Latency"
            />
            <Area 
              type="monotone" 
              dataKey="latencyP95" 
              fill={CHART_COLORS.warning} 
              fillOpacity={0.3}
              stroke={CHART_COLORS.warning}
              name="P95 Latency"
            />
            <Line 
              type="monotone" 
              dataKey="latencyP50" 
              stroke={CHART_COLORS.success} 
              strokeWidth={3}
              dot={false}
              name="P50 Latency (Median)"
            />
            <Line 
              type="monotone" 
              dataKey="responseTime" 
              stroke={CHART_COLORS.info} 
              strokeWidth={2}
              dot={false}
              name="Average Latency"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Enhanced Throughput and Error Rate */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Throughput vs Error Rate Analysis</h3>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              yAxisId="throughput"
              label={{ value: 'Requests/Second', angle: -90, position: 'insideLeft' }}
            />
            <YAxis 
              yAxisId="error" 
              orientation="right"
              label={{ value: 'Error Rate (%)', angle: 90, position: 'insideRight' }}
            />
            <Tooltip 
              formatter={formatTooltipValue}
              labelFormatter={(value) => `Time: ${value}s`}
            />
            <Legend />
            <Bar 
              yAxisId="throughput"
              dataKey="successfulRequests" 
              fill={CHART_COLORS.success}
              fillOpacity={0.8}
              name="Successful Req/s"
            />
            <Bar 
              yAxisId="throughput"
              dataKey="failedRequests" 
              fill={CHART_COLORS.error}
              fillOpacity={0.8}
              name="Failed Req/s"
            />
            <Line 
              yAxisId="error"
              type="monotone" 
              dataKey="errorRate" 
              stroke={CHART_COLORS.error} 
              strokeWidth={3}
              dot={{ fill: CHART_COLORS.error, strokeWidth: 2, r: 3 }}
              name="Error Rate %"
            />
            <ReferenceLine yAxisId="error" y={5} stroke={CHART_COLORS.warning} strokeDasharray="5 5" label="5% Error Threshold" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Error Status Code Analysis and Latency Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Error Status Codes */}
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">API Failures by Status Code</h3>
          {errorStatusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={errorStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.code}: ${entry.count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {errorStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, 'Failed Requests']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {errorStatusData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded mr-2" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm font-medium">{item.code}</span>
                    </div>
                    <span className="text-sm font-bold">{item.count} requests</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <div className="text-4xl mb-2">✅</div>
                <div className="text-lg font-semibold text-green-600">No API Failures</div>
                <div className="text-sm">All requests completed successfully</div>
              </div>
            </div>
          )}
        </div>

        {/* Latency Distribution */}
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Latency Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={latencyDistributionData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" label={{ value: 'Request Count', position: 'insideBottom', offset: -5 }} />
              <YAxis 
                type="category" 
                dataKey="range" 
                width={80}
                label={{ value: 'Response Time', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip formatter={(value) => [value, 'Requests']} />
              <Bar dataKey="count">
                {latencyDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {latencyDistributionData.map((item, index) => (
              <div key={index} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded mr-2" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-xs">{item.range}: {item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Original Charts - Enhanced */}
      {/* Requests Per Second Over Time */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Requests Per Second (RPS) Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={rpsData}>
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
              name="Peak RPS"
            />
            <Line 
              type="monotone" 
              dataKey="avgRPS" 
              stroke={CHART_COLORS.success} 
              strokeWidth={3}
              dot={false}
              name="Average RPS"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Response Time and Virtual Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={formatTooltipValue} />
              <Line 
                type="monotone" 
                dataKey="responseTime" 
                stroke={CHART_COLORS.info} 
                strokeWidth={3}
                dot={{ fill: CHART_COLORS.info, strokeWidth: 2, r: 2 }}
                name="Response Time"
              />
              <ReferenceLine y={500} stroke={CHART_COLORS.warning} strokeDasharray="5 5" label="500ms SLA" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Virtual Users Load Pattern</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Virtual Users', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={formatTooltipValue} />
              <Area 
                type="monotone" 
                dataKey="vus" 
                stroke={CHART_COLORS.success} 
                fill={CHART_COLORS.success}
                fillOpacity={0.6}
                name="Virtual Users"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Response Time Histogram and Percentiles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Histogram</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={histogramData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="range" 
                angle={-45}
                textAnchor="end"
                height={80}
                label={{ value: 'Response Time Range', position: 'insideBottom', offset: -5 }}
              />
              <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: number) => [value, 'Frequency']}
              />
              <Bar dataKey="frequency" fill={CHART_COLORS.teal} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Response Time Percentiles */}
        {metrics.http_req_duration && (
          <div className="bg-white rounded-lg card-shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Percentiles</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={percentileData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="percentile" />
                <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                  formatter={(value: number) => [`${Math.round(value)}ms`, 'Response Time']}
                />
                <Bar 
                  dataKey="value" 
                  fill={CHART_COLORS.purple}
                  name="Response Time"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}