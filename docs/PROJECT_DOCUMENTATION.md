# Project Documentation

## Overview

The K6 Report App is a modern web application built with Next.js that provides a graphical user interface for running K6 load tests and analyzing their results. This document provides technical details about the project structure, architecture, and implementation.

## Project Structure

```
k6-report-app/
├── src/                          # Source code
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API endpoints
│   │   │   ├── tests/           # Test management APIs
│   │   │   ├── executions/      # Test execution APIs
│   │   │   └── upload/          # File upload API
│   │   ├── globals.css          # Global styles
│   │   ├── layout.tsx           # Root layout component
│   │   └── page.tsx             # Main application page
│   ├── components/              # React components
│   │   ├── Dashboard.tsx        # Main dashboard component
│   │   ├── TestManager.tsx      # Test management interface
│   │   ├── LoginPage.tsx        # Authentication page
│   │   ├── CodeEditor.tsx       # Script editor component
│   │   ├── PerformanceCharts.tsx # Chart visualizations
│   │   ├── MetricsOverview.tsx  # Metrics display
│   │   ├── PerformanceSummary.tsx # Performance summary
│   │   ├── ExecutionHistory.tsx # Test execution history
│   │   ├── TestForm.tsx         # Test creation form
│   │   ├── TestExecutionModal.tsx # Test execution dialog
│   │   ├── Toast.tsx            # Notification component
│   │   └── LoadingScreen.tsx    # Loading component
│   ├── lib/                     # Core libraries
│   │   ├── k6-runner.ts         # K6 execution engine
│   │   └── socket.ts            # WebSocket handling
│   ├── types/                   # TypeScript type definitions
│   │   └── index.ts             # Main type definitions
│   ├── utils/                   # Utility functions
│   │   ├── useSocket.ts         # Socket.IO hook
│   │   ├── useToast.ts          # Toast notification hook
│   │   └── useAuth.tsx          # Authentication context
│   └── pages/api/               # Additional API routes
│       └── socket.ts            # Socket.IO endpoint
├── examples/                    # Sample K6 scripts
│   ├── basic-http-test.js       # Basic HTTP test
│   ├── load-test-stages.js      # Multi-stage load test
│   ├── api-test-suite.js        # API test suite
│   └── spike-test.js            # Spike test
├── docs/                        # Documentation
├── temp/                        # Temporary files (auto-created)
├── public/                      # Static assets
├── Dockerfile                   # Container configuration
├── docker-compose.yml           # Multi-service setup
├── next.config.js              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # Project dependencies
└── README.md                   # Main documentation
```

## Architecture

### Frontend Architecture

The application follows a modern React architecture with:

- **Next.js App Router**: For routing and server-side rendering
- **React Components**: Modular, reusable UI components
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Real-time Updates**: Socket.IO for live data

### Backend Architecture

- **Next.js API Routes**: RESTful API endpoints
- **Node.js**: Server runtime
- **In-memory Storage**: For demo purposes (can be replaced with database)
- **File System**: For temporary K6 script storage
- **Socket.IO**: Real-time communication

### Data Flow

1. **User Authentication**: Login system with session management
2. **Test Creation**: GUI for creating and editing K6 tests
3. **Test Execution**: Background K6 process execution
4. **Real-time Updates**: WebSocket notifications during execution
5. **Result Processing**: Parse K6 output and generate visualizations
6. **Dashboard Display**: Interactive charts and metrics

## Key Components

### 1. K6Runner (`src/lib/k6-runner.ts`)
- Core K6 execution engine
- Handles script execution and result parsing
- Provides mock data when K6 is not available
- Event-driven architecture for real-time updates

### 2. Authentication (`src/utils/useAuth.tsx`)
- User authentication context
- Session management with localStorage
- Role-based access control

### 3. Dashboard (`src/components/Dashboard.tsx`)
- Main visualization interface
- Performance metrics overview
- Execution history
- Real-time chart updates

### 4. Code Editor (`src/components/CodeEditor.tsx`)
- Advanced script editor
- Syntax highlighting for JavaScript
- Tab support and line numbers
- Copy functionality

### 5. WebSocket Integration (`src/utils/useSocket.ts`)
- Real-time communication
- Test execution status updates
- Connection management

## API Endpoints

### Test Management
- `GET /api/tests` - List all tests
- `POST /api/tests` - Create new test
- `GET /api/tests/[id]` - Get specific test
- `PUT /api/tests/[id]` - Update test
- `DELETE /api/tests/[id]` - Delete test

### Test Execution
- `GET /api/executions` - List all executions
- `POST /api/executions` - Start test execution
- `GET /api/executions/[id]` - Get execution details

### File Upload
- `POST /api/upload` - Upload K6 script files

### WebSocket
- `POST /api/socket` - Initialize Socket.IO connection

## Configuration

### Environment Variables

```env
NODE_ENV=development|production
PORT=3000
NEXT_TELEMETRY_DISABLED=1
K6_TIMEOUT=300000
K6_MAX_VUS=1000
SOCKET_IO_PATH=/api/socket
```

### Next.js Configuration

```javascript
// next.config.js
module.exports = {
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      path: false,
      os: false,
    };
    return config;
  },
};
```

### Tailwind Configuration

Custom design system with:
- Color palette based on blue/indigo theme
- Custom utilities for cards and gradients
- Responsive breakpoints
- Dark theme support for code editor

## Development Workflow

### 1. Setup Development Environment
```bash
npm install
npm run dev
```

### 2. Code Structure Guidelines
- Use TypeScript for all new code
- Follow React functional component patterns
- Implement proper error handling
- Add loading states for async operations
- Use Tailwind CSS for styling

### 3. Testing Strategy
- Manual testing with demo data
- Real K6 integration testing
- Cross-browser compatibility
- Mobile responsiveness testing

### 4. Build and Deployment
```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Docker deployment
docker-compose up --build
```

## Performance Considerations

### Frontend Optimization
- Code splitting with Next.js
- Lazy loading of components
- Optimized images and assets
- Efficient re-rendering with React

### Backend Optimization
- Efficient K6 process management
- Memory management for test results
- File system cleanup
- Connection pooling for WebSocket

### Monitoring
- Real-time execution tracking
- Error logging and reporting
- Performance metrics collection
- User activity monitoring

## Security Considerations

### Authentication
- Session-based authentication
- Secure password handling
- Role-based access control
- Session timeout management

### Data Protection
- Input validation and sanitization
- File upload restrictions
- XSS protection
- CSRF protection

### API Security
- Rate limiting
- Input validation
- Error message sanitization
- Secure headers

## Future Enhancements

### Planned Features
- Database integration (PostgreSQL/MongoDB)
- User management system
- Test scheduling and automation
- Advanced reporting and exports
- Integration with CI/CD pipelines
- Collaborative features
- Performance alerting

### Technical Improvements
- Test result persistence
- Horizontal scaling support
- Advanced caching strategies
- Microservices architecture
- Enhanced monitoring and logging

## Troubleshooting

### Common Development Issues
1. **Port conflicts**: Use `npm run dev -- -p 3001`
2. **Module resolution**: Check tsconfig.json paths
3. **Build errors**: Clear .next folder and rebuild
4. **Socket.IO issues**: Verify Socket.IO configuration

### Production Issues
1. **Memory leaks**: Monitor K6 process cleanup
2. **WebSocket connections**: Check proxy configuration
3. **File permissions**: Ensure temp directory access
4. **Performance**: Monitor resource usage

## Contributing Guidelines

### Code Standards
- Use ESLint and Prettier
- Follow TypeScript best practices
- Write meaningful commit messages
- Add documentation for new features

### Testing Requirements
- Test all new features manually
- Verify K6 integration
- Check responsive design
- Validate error handling

### Pull Request Process
1. Create feature branch
2. Implement changes with tests
3. Update documentation
4. Submit pull request
5. Code review and approval