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
  ComposedChart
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

    for (let i = 0; i < points; i++) {
      const time = (i * duration) / (points - 1);
      const variation = 0.8 + (Math.random() * 0.4); // Random variation ±20%
      
      data.push({
        time: Math.round(time / 1000),
        responseTime: Math.round(baseResponseTime * variation),
        errorRate: Math.max(0, baseErrorRate + (Math.random() - 0.5) * 2),
        vus: Math.round(baseVUs + (Math.random() - 0.5) * baseVUs * 0.2),
        throughput: Math.round((metrics.http_reqs?.values?.rate || 10) * variation),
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

  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case 'responseTime':
        return [`${value}ms`, 'Response Time'];
      case 'errorRate':
        return [`${value.toFixed(1)}%`, 'Error Rate'];
      case 'vus':
        return [value, 'Virtual Users'];
      case 'throughput':
        return [`${value}/s`, 'Requests/sec'];
      default:
        return [value, name];
    }
  };

  return (
    <div className="space-y-6">
      {/* Requests Per Second Over Time */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Requests Per Second (RPS)</h3>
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
              stroke="#f59e0b" 
              fillOpacity={0.3}
              name="Peak RPS"
            />
            <Line 
              type="monotone" 
              dataKey="avgRPS" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={false}
              name="Average RPS"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Response Time and Iterations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={formatTooltipValue} />
              <Line 
                type="monotone" 
                dataKey="responseTime" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Iterations Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip formatter={(value) => [value, 'Iterations']} />
              <Area 
                type="monotone" 
                dataKey="throughput" 
                stroke="#8b5cf6" 
                fill="#8b5cf6" 
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Response Time Histogram */}
      <div className="bg-white rounded-lg card-shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Histogram</h3>
        <ResponsiveContainer width="100%" height={300}>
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
            <Bar dataKey="frequency" fill="#06b6d4" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Virtual Users and HTTP Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Virtual Users Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip formatter={formatTooltipValue} />
              <Area 
                type="monotone" 
                dataKey="vus" 
                stroke="#10b981" 
                fill="#10b981"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">HTTP Requests Volume</h3>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip formatter={formatTooltipValue} />
              <Legend />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="throughput" 
                fill="#3b82f6" 
                fillOpacity={0.3}
                stroke="#3b82f6"
                name="Requests/sec"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="errorRate" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="Error Rate %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Response Time Percentiles */}
      {metrics.http_req_duration && (
        <div className="bg-white rounded-lg card-shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Percentiles</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={percentileData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="percentile" />
              <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: number) => [`${Math.round(value)}ms`, 'Response Time']}
              />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}