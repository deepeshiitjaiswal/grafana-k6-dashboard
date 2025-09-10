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
  // Basic GET request
  const response = http.get('https://httpbin.org/get');
  
  // Verify response
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'has correct content-type': (r) => r.headers['Content-Type'].includes('application/json'),
  });
  
  // Think time
  sleep(1);
}