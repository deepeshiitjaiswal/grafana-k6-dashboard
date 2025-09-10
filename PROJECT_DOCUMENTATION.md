# K6 Report App - Technical Documentation

## Architecture Overview

The K6 Report App is a modern web application built with Next.js 14 that provides a graphical interface for running K6 load tests and analyzing results through interactive dashboards.

### Technology Stack

- **Frontend:** Next.js 14 with App Router, React 18, TypeScript
- **Styling:** Tailwind CSS with custom components
- **Real-time Communication:** Socket.IO for WebSocket connections
- **Charts & Visualization:** Recharts library
- **Load Testing:** K6 framework integration
- **Development:** Hot reloading, ESLint, TypeScript strict mode
- **Deployment:** Docker with multi-stage builds

### Core Components

#### 1. Authentication System
- **Component:** `src/utils/useAuth.tsx`
- **Features:** Session management, localStorage persistence, role-based access
- **Demo Account:** Username: `demo`, Password: `demo123`

#### 2. Test Management
- **Component:** `src/components/TestManager.tsx`
- **Features:** Create, edit, delete K6 test scripts
- **Script Editor:** Syntax highlighting, file upload, templates

#### 3. K6 Execution Engine
- **Component:** `src/lib/k6-runner.ts`
- **Features:** Process spawning, result parsing, mock data fallback
- **Output Formats:** JSON result parsing with metrics extraction

#### 4. Real-time Dashboard
- **Component:** `src/components/Dashboard.tsx`
- **Features:** Live metrics, performance charts, execution history
- **WebSocket:** Real-time test status updates

#### 5. Performance Analytics
- **Component:** `src/components/PerformanceCharts.tsx`
- **Metrics:** Response times, RPS, error rates, histograms
- **Visualizations:** Line charts, bar charts, trend analysis

## Installation Methods

### Method 1: Local Development

```bash
# Clone repository
git clone <repository-url>
cd k6-report-app

# Install dependencies
npm install

# Start development server
npm run dev

# Access application
open http://localhost:3000
```

### Method 2: Docker Deployment

```bash
# Using Docker Compose (Recommended)
docker-compose up -d

# Or using Docker directly
docker build -t k6-report-app .
docker run -p 3000:3000 k6-report-app
```

### Method 3: Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Docker Configuration

### Dockerfile Features

- **Multi-stage build:** Optimized image size
- **Alpine Linux:** Lightweight base image
- **K6 Installation:** Includes K6 binary in container
- **User Security:** Non-root user execution
- **Health Checks:** Application monitoring

### Docker Compose Services

- **k6-report-app:** Main application container
- **k6:** Optional dedicated K6 runner
- **redis:** Optional session storage

### Volume Mounts

- `./scripts:/app/scripts` - Persistent K6 scripts
- `./results:/app/results` - Test result storage

## API Documentation

### REST Endpoints

#### Tests Management
```
GET    /api/tests          # List all tests
POST   /api/tests          # Create new test
DELETE /api/tests/:id      # Delete test
```

#### Test Execution
```
POST   /api/execute        # Execute K6 test
GET    /api/executions     # List executions
GET    /api/executions/:id # Get execution details
```

#### File Operations
```
POST   /api/upload         # Upload K6 scripts
```

#### Health Check
```
GET    /api/health         # Application health status
```

### WebSocket Events

```javascript
// Client to Server
socket.emit('test-started', { testId, params });
socket.emit('test-stopped', { executionId });

// Server to Client
socket.on('execution-update', { executionId, status, results });
socket.on('test-progress', { executionId, progress });
```

## Data Models

### K6Test Interface
```typescript
interface K6Test {
  id: string;
  name: string;
  description?: string;
  script: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### K6TestExecution Interface
```typescript
interface K6TestExecution {
  id: string;
  testId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  results?: K6Results;
  createdAt: Date;
  completedAt?: Date;
}
```

### K6Results Interface
```typescript
interface K6Results {
  metrics: Record<string, MetricData>;
  checks: CheckResult[];
  thresholds: ThresholdResult[];
}
```

## Development Workflow

### File Structure
```
src/
├── app/                    # Next.js pages and API routes
│   ├── api/               # REST API endpoints
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main application page
├── components/            # React components
│   ├── Dashboard.tsx      # Main dashboard
│   ├── TestManager.tsx    # Test management
│   ├── CodeEditor.tsx     # Script editor
│   ├── LoginPage.tsx      # Authentication
│   └── ...               # Other UI components
├── lib/                   # Core services
│   ├── k6-runner.ts      # K6 execution engine
│   └── ...               # Utilities
├── utils/                 # Helper functions
│   ├── useAuth.tsx       # Authentication hook
│   ├── useSocket.tsx     # WebSocket hook
│   └── ...               # Other hooks
└── types/                 # TypeScript definitions
    └── index.ts          # Type definitions
```

### Code Standards

- **TypeScript:** Strict mode enabled
- **ESLint:** Code quality enforcement
- **Prettier:** Code formatting
- **Components:** Functional components with hooks
- **Styling:** Tailwind CSS utility classes

### Testing Strategy

- **Unit Tests:** Component testing with Jest
- **Integration Tests:** API endpoint testing
- **E2E Tests:** Full application flow testing
- **Load Tests:** K6 script validation

## Deployment

### Environment Variables

```bash
# Production
NODE_ENV=production
NEXT_PUBLIC_WEBSOCKET_URL=ws://your-domain.com

# Optional
K6_BINARY_PATH=/usr/local/bin/k6
REDIS_URL=redis://localhost:6379
```

### Health Monitoring

The application includes health check endpoints:

```bash
# Application health
curl http://localhost:3000/api/health

# Docker health check
docker ps  # Shows health status
```

### Scaling Considerations

- **Horizontal Scaling:** Multiple app instances behind load balancer
- **Database:** Add PostgreSQL for persistent storage
- **Caching:** Redis for session and result caching
- **K6 Clustering:** Distributed load testing setup

## Security Features

- **Authentication:** Session-based login system
- **Input Validation:** K6 script sanitization
- **CORS Protection:** Cross-origin request handling
- **CSP Headers:** Content Security Policy
- **Rate Limiting:** API request throttling

## Monitoring & Observability

### Logging
- **Application Logs:** Console and file logging
- **K6 Execution Logs:** Test run details
- **Error Tracking:** Exception monitoring

### Metrics
- **Application Metrics:** Response times, throughput
- **K6 Metrics:** Load test performance data
- **System Metrics:** CPU, memory, disk usage

### Alerting
- **Failed Tests:** Email notifications
- **System Issues:** Health check failures
- **Performance Degradation:** Threshold alerts

## Troubleshooting

### Common Issues

1. **K6 Not Found**
   - Install K6 binary
   - Set K6_BINARY_PATH environment variable
   - Use mock data mode for development

2. **WebSocket Connection Issues**
   - Check firewall settings
   - Verify NEXT_PUBLIC_WEBSOCKET_URL
   - Refresh browser connection

3. **Docker Build Failures**
   - Ensure adequate disk space
   - Check network connectivity
   - Verify Node.js version compatibility

4. **Performance Issues**
   - Monitor system resources
   - Adjust K6 VU counts
   - Optimize script execution

### Debug Mode

Enable debug logging:
```bash
DEBUG=k6-app:* npm run dev
```

### Log Analysis

```bash
# Application logs
docker logs k6-report-app

# K6 execution logs
cat results/execution.log
```

## Contributing

### Development Setup

1. Fork repository
2. Create feature branch
3. Install dependencies: `npm install`
4. Start development: `npm run dev`
5. Run tests: `npm test`
6. Submit pull request

### Code Guidelines

- Follow TypeScript best practices
- Use semantic commit messages
- Add tests for new features
- Update documentation
- Ensure mobile responsiveness

---

This documentation provides comprehensive technical details for developers working with the K6 Report App.