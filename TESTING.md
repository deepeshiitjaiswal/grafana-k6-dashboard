# Testing the K6 Report App

## Debug Steps for Dashboard Reports

### 1. Check if tests are being stored properly
When you create a test, check the browser console for any errors.

### 2. Verify test execution
1. Create a test using the template
2. Click "Run" on the test
3. Configure parameters (Duration: 10s, VUs: 5)
4. Click "Execute Test"
5. Watch the console logs

### 3. Check execution status
1. Go to Dashboard tab
2. Look for the execution in the history panel
3. Click on the execution to see details

### 4. Troubleshooting missing reports

If reports are not showing:

**Step 1: Check K6 Installation**
```bash
k6 version
```

**Step 2: Test K6 manually**
```bash
# Navigate to project directory
cd examples
k6 run basic-http-test.js
```

**Step 3: Check if the app falls back to mock data**
- The app will generate mock results if K6 is not available
- Look for console messages about "Mock K6 execution"

**Step 4: Force refresh the data**
- Use the "Refresh" button in the header
- Or refresh the browser page

### 5. Manual Test with Mock Data

If K6 is not available, the app will automatically generate realistic test data including:
- Response time metrics (avg, p95, p99)
- Error rates
- Throughput data
- Virtual user statistics
- Checks and thresholds

### 6. Expected Dashboard Content

When working properly, you should see:
- **Metrics Overview**: Response time, error rate, requests/sec, VUs
- **Performance Charts**: Line charts showing trends over time
- **Execution History**: List of all test runs
- **Real-time Updates**: Status changes as tests run

### 7. Common Issues and Solutions

**Issue**: "No test results yet"
**Solution**: 
1. Create a test using "New Test" → "Use Template"
2. Run the test with "Execute Test"
3. Wait for completion (5-30 seconds)
4. Check Dashboard tab

**Issue**: Test shows "running" but never completes
**Solution**:
1. Check if K6 is properly installed
2. Look at browser console for errors
3. Try refreshing the page
4. App will timeout after 5 minutes and show mock results

**Issue**: Charts not displaying
**Solution**:
1. Ensure the execution has results data
2. Try selecting different executions from history
3. Refresh the dashboard

### 8. Development Mode Testing

For development without K6 installed:
1. The app automatically falls back to mock data
2. Mock results include realistic performance metrics
3. All dashboard features work with mock data
4. Real-time updates still function

### 9. Verifying Real-time Updates

1. Start a test execution
2. Watch the execution history panel
3. Status should change from "pending" → "running" → "completed"
4. Metrics should appear automatically when completed
5. Connection status shows in header (WiFi icon)

This ensures the dashboard shows detailed reports even in demo mode!