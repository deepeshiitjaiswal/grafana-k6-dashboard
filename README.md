# K6 Report App

A modern web application for running K6 load tests with a beautiful dashboard interface. Create, execute, and analyze performance tests with real-time monitoring and detailed reporting.

![K6 Report App](https://img.shields.io/badge/K6-Report%20App-blue) ![Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Docker](https://img.shields.io/badge/Docker-Ready-blue)

## Features

- 🚀 **GUI-based K6 Testing** - Run K6 tests through an intuitive web interface
- 📊 **Real-time Dashboard** - Monitor test execution with live metrics and charts
- 📝 **Script Editor** - Built-in code editor with syntax highlighting for K6 scripts
- 🔐 **User Authentication** - Secure login system with session management
- 📈 **Performance Analytics** - Detailed reports with response times, error rates, and throughput
- 🎯 **Test Management** - Create, edit, and organize your load test scenarios
- ⚡ **Real-time Updates** - Live test status updates via WebSocket connection
- 🐳 **Docker Support** - Easy deployment with Docker and Docker Compose
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Screenshots

### Dashboard Overview
- Performance metrics with real-time charts
- Test execution history and status monitoring
- Error analysis and threshold validation

### Test Management
- Create and edit K6 test scripts
- Upload existing scripts or use built-in templates
- Configure test parameters (duration, VUs, thresholds)

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- K6 (optional - app includes mock data for demo purposes)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd k6-report-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

5. **Login with demo account**
- Username: `demo`
- Password: `demo123`

## Docker Installation

### Using Docker Compose (Recommended)

1. **Clone and start services**
```bash
git clone <repository-url>
cd k6-report-app
docker-compose up -d
```

2. **Access the application**
Open [http://localhost:3000](http://localhost:3000)

### Using Docker Only

1. **Build the image**
```bash
docker build -t k6-report-app .
```

2. **Run the container**
```bash
docker run -p 3000:3000 k6-report-app
```

## K6 Installation (Optional)

The app works with or without K6 installed. If K6 is not available, it automatically generates realistic mock data for demonstration purposes.

### Installing K6

**Windows (Chocolatey):**
```bash
choco install k6
```

**Windows (Scoop):**
```bash
scoop install k6
```

**macOS (Homebrew):**
```bash
brew install k6
```

**Linux (Debian/Ubuntu):**
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

## Project Structure

```
k6-report-app/
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # React components
│   │   ├── Dashboard.tsx    # Main dashboard
│   │   ├── TestManager.tsx  # Test management
│   │   ├── CodeEditor.tsx   # Script editor
│   │   └── ...
│   ├── lib/                 # Utilities and services
│   │   ├── k6-runner.ts     # K6 execution engine
│   │   └── ...
│   ├── utils/               # Helper functions
│   └── types/               # TypeScript definitions
├── examples/                # Sample K6 scripts
├── public/                  # Static assets
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose setup
└── README.md               # This file
```

## Usage Guide

### Creating Your First Test

1. **Navigate to Tests tab**
2. **Click "New Test"**
3. **Choose an option:**
   - Use the built-in template
   - Upload an existing K6 script
   - Write your own script

4. **Configure test parameters:**
   - Duration (e.g., "30s", "5m")
   - Virtual Users (VUs)
   - Thresholds and checks

5. **Execute the test**
6. **View results** in the Dashboard tab

### Sample K6 Script

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  duration: '30s',
  vus: 10,
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.1'],
  },
};

export default function () {
  const response = http.get('https://httpbin.org/get');
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
```

## API Endpoints

### Tests Management
- `GET /api/tests` - List all tests
- `POST /api/tests` - Create a new test
- `DELETE /api/tests/:id` - Delete a test

### Test Execution
- `POST /api/execute` - Execute a K6 test
- `GET /api/executions` - List test executions
- `GET /api/executions/:id` - Get execution details

### File Upload
- `POST /api/upload` - Upload K6 script files

## Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Application Settings
NEXT_PUBLIC_APP_NAME="K6 Report App"
NEXT_PUBLIC_WEBSOCKET_URL="ws://localhost:3000"

# K6 Configuration
K6_BINARY_PATH="/usr/local/bin/k6"  # Optional: Custom K6 path
K6_OUTPUT_FORMAT="json"             # Output format for K6 results

# Development
NODE_ENV="development"
```

### Docker Environment Variables

```bash
# docker-compose.yml environment section
environment:
  - NODE_ENV=production
  - NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:3000
```

## Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint

# Type checking
npm run type-check
```

### Code Style

- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Real-time:** Socket.IO
- **Charts:** Recharts
- **Icons:** Lucide React

### Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Common Issues

**1. K6 not found error**
- Solution: Install K6 or use the app's mock data mode
- The app automatically falls back to realistic demo data

**2. Connection issues**
- Check WebSocket connection status in the header
- Refresh the page to reconnect

**3. Tests not showing results**
- Verify K6 installation with `k6 version`
- Check browser console for error messages
- Use the "Refresh" button to reload data

**4. Docker issues**
- Ensure ports 3000 and 3001 are available
- Run `docker-compose logs` to check for errors

### Performance Tips

- Use appropriate VU counts for your system
- Monitor system resources during large tests
- Consider using K6 cloud for heavy load testing

## Browser Compatibility

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Security

- Session-based authentication
- Input validation for K6 scripts
- CORS protection
- No sensitive data storage in localStorage

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- 📧 Email: support@k6-report-app.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/k6-report-app/issues)
- 📖 Docs: [Full Documentation](https://docs.k6-report-app.com)

## Acknowledgments

- [K6](https://k6.io/) for the excellent load testing framework
- [Next.js](https://nextjs.org/) for the powerful React framework
- [Recharts](https://recharts.org/) for beautiful charts
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling

---

Made with ❤️ for the performance testing community