import http from 'k6/http';
import { check, group, sleep } from 'k6';

export let options = {
  duration: '2m',
  vus: 20,
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.1'],
    'group_duration{group:::API Tests}': ['p(95)<1000'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  group('API Tests', function () {
    // Test 1: Get all posts
    group('Get Posts', function () {
      const response = http.get(`${BASE_URL}/posts`);
      check(response, {
        'status is 200': (r) => r.status === 200,
        'response is array': (r) => Array.isArray(JSON.parse(r.body)),
        'has posts': (r) => JSON.parse(r.body).length > 0,
      });
    });

    // Test 2: Get specific post
    group('Get Single Post', function () {
      const postId = Math.floor(Math.random() * 100) + 1;
      const response = http.get(`${BASE_URL}/posts/${postId}`);
      check(response, {
        'status is 200': (r) => r.status === 200,
        'has post data': (r) => JSON.parse(r.body).id === postId,
      });
    });

    // Test 3: Create new post
    group('Create Post', function () {
      const payload = JSON.stringify({
        title: 'Load Test Post',
        body: 'This is a test post created during load testing',
        userId: 1,
      });
      
      const params = {
        headers: { 'Content-Type': 'application/json' },
      };
      
      const response = http.post(`${BASE_URL}/posts`, payload, params);
      check(response, {
        'status is 201': (r) => r.status === 201,
        'has created post': (r) => JSON.parse(r.body).id > 0,
      });
    });
  });

  sleep(1);
}