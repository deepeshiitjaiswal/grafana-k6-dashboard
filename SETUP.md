# K6 Report App Setup Guide

## Quick Setup Instructions

### 1. Install Node.js
Since Node.js is not installed on your system, you need to install it first:

**Option A: Download from Official Website**
1. Go to https://nodejs.org/
2. Download the LTS version (recommended)
3. Run the installer and follow the instructions

**Option B: Using Winget (Windows 11)**
```powershell
winget install OpenJS.NodeJS
```

**Option C: Using Chocolatey**
```powershell
choco install nodejs
```

### 2. Verify Installation
After installing Node.js, restart your PowerShell and verify:
```powershell
node --version
npm --version
```

### 3. Install K6
Install K6 for load testing:
```powershell
winget install k6
```

Or download from: https://k6.io/docs/get-started/installation/

### 4. Install Project Dependencies
Navigate to the project directory and install dependencies:
```powershell
cd "C:\Users\PALNAR\Documents\k6-report-app"
npm install
```

### 5. Start the Application
```powershell
npm run dev
```

The application will be available at: http://localhost:3000

## Project Structure

```
k6-report-app/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/            # API routes
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main page
│   ├── components/         # React components
│   │   ├── Dashboard.tsx
│   │   ├── TestManager.tsx
│   │   ├── TestForm.tsx
│   │   └── ...
│   ├── lib/               # Utility libraries
│   │   ├── k6-runner.ts   # K6 execution engine
│   │   └── socket.ts      # WebSocket setup
│   ├── types/             # TypeScript definitions
│   └── utils/             # Helper functions
├── examples/              # Sample K6 scripts
├── docs/                 # Documentation
├── package.json          # Dependencies
└── README.md            # Main documentation
```

## Features Overview

### 🚀 Test Management
- Create new K6 tests from templates or upload existing scripts
- Edit and organize your test suite
- Real-time execution status

### 📊 Dashboard & Reporting
- Comprehensive performance metrics
- Interactive charts and graphs
- Response time analysis
- Error rate monitoring
- Throughput visualization

### 📈 Real-time Monitoring
- Live test execution updates
- WebSocket-based communication
- Execution history tracking

### 🔧 Configuration Options
- Virtual Users (VUs)
- Test duration
- Load stages
- Custom thresholds

## Usage Examples

### Creating Your First Test

1. **Start the application**: `npm run dev`
2. **Open browser**: Navigate to http://localhost:3000
3. **Create test**: Click "New Test"
4. **Use template**: Click "Use Template" for a sample script
5. **Configure**: Set duration (30s) and VUs (10)
6. **Execute**: Click "Execute Test"
7. **View results**: Switch to Dashboard tab

### Sample K6 Scripts

The `examples/` directory contains:
- `basic-http-test.js` - Simple HTTP GET test
- `load-test-stages.js` - Multi-stage load test
- `api-test-suite.js` - Comprehensive API testing
- `spike-test.js` - High-load spike testing

## Troubleshooting

### Common Issues

1. **"K6 not found"**
   - Ensure K6 is installed and in your PATH
   - Restart PowerShell after installation

2. **"Port 3000 already in use"**
   ```powershell
   npm run dev -- -p 3001
   ```

3. **Permission errors**
   - Run PowerShell as Administrator
   - Check Windows execution policy

4. **Dependencies not installing**
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall

### Getting Help

- Check the README.md for detailed documentation
- Review example scripts in the `examples/` folder
- Ensure all prerequisites are installed

## Next Steps

1. Install Node.js and K6
2. Run `npm install` to install dependencies
3. Start with `npm run dev`
4. Create your first test using the template
5. Explore the dashboard features

Your K6 Report App is ready to help you with comprehensive load testing and performance analysis!