import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  duration: '30s',
  vus: 50,
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.1'],
    http_reqs: ['rate>100'],
  },
};

export default function () {
  // Spike to high load quickly
  const responses = http.batch([
    'https://httpbin.org/get',
    'https://httpbin.org/status/200',
    'https://httpbin.org/json',
    'https://httpbin.org/uuid',
  ]);

  responses.forEach((response, index) => {
    check(response, {
      [`request ${index + 1} status is 200`]: (r) => r.status === 200,
      [`request ${index + 1} duration < 2s`]: (r) => r.timings.duration < 2000,
    });
  });

  sleep(0.5); // Short sleep for high throughput
}