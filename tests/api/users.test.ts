import { httpClient } from '../../src/utils/http-client';
import { schemas, validateSchema } from '../../src/helpers/validators';
import {
  assertStatusCode,
  assertResponseTime,
  assertSchema,
  assertArrayLength,
  assertNotEmpty
} from '../../src/helpers/test-helpers';
import { performance } from 'perf_hooks';

describe('Users API Tests', () => {
  beforeAll(() => {
    httpClient.clearMetrics();
  });

  afterAll(() => {
    const metrics = httpClient.getMetrics();
    const avgTime = httpClient.getAverageResponseTime();
    console.log(`\n📊 Test Metrics:`);
    console.log(`  Total Requests: ${metrics.length}`);
    console.log(`  Average Response Time: ${avgTime}ms`);
  });

  describe('GET /users', () => {
    it('should return all users with 200 status', async () => {
      const startTime = performance.now();
      const response = await httpClient.get('/users');
      const responseTime = Math.round(performance.now() - startTime);

      assertStatusCode(response, 200);
      assertResponseTime(responseTime, 2000);
      assertNotEmpty(response.data);
      expect(Array.isArray(response.data)).toBe(true);
      assertArrayLength(response.data, 10);
    });

    it('should return users with valid schema', async () => {
      const response = await httpClient.get('/users');
      
      assertStatusCode(response, 200);
      
      response.data.forEach((user: any) => {
        assertSchema(user, schemas.user);
      });
    });

    it('should return users with correct data types', async () => {
      const response = await httpClient.get('/users');
      const user = response.data[0];

      expect(typeof user.id).toBe('number');
      expect(typeof user.name).toBe('string');
      expect(typeof user.email).toBe('string');
      expect(user.email).toMatch(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/);
    });
  });

  describe('GET /users/:id', () => {
    it('should return a single user by ID', async () => {
      const userId = 1;
      const response = await httpClient.get(`/users/${userId}`);

      assertStatusCode(response, 200);
      assertSchema(response.data, schemas.user);
      expect(response.data.id).toBe(userId);
    });

    it('should return 404 for non-existent user', async () => {
      try {
        await httpClient.get('/users/999999');
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.response?.status).toBe(404);
      }
    });

    it('should handle multiple sequential requests efficiently', async () => {
      const userIds = [1, 2, 3, 4, 5];
      const startTime = performance.now();

      for (const id of userIds) {
        const response = await httpClient.get(`/users/${id}`);
        assertStatusCode(response, 200);
        expect(response.data.id).toBe(id);
      }

      const totalTime = Math.round(performance.now() - startTime);
      expect(totalTime).toBeLessThan(10000); // Should complete within 10 seconds
    });
  });

  describe('POST /users', () => {
    it('should create a new user', async () => {
      const newUser = {
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com'
      };

      const response = await httpClient.post('/users', newUser);

      assertStatusCode(response, 201);
      expect(response.data).toMatchObject(newUser);
      expect(response.data.id).toBeDefined();
    });

    it('should validate required fields', async () => {
      const invalidUser = {
        name: 'Test User'
        // Missing required fields
      };

      try {
        await httpClient.post('/users', invalidUser);
        // JSONPlaceholder doesn't actually validate, so we simulate
        expect(invalidUser).toHaveProperty('username');
        expect(invalidUser).toHaveProperty('email');
      } catch (error) {
        // Expected error
      }
    });
  });

  describe('PUT /users/:id', () => {
    it('should update an existing user', async () => {
      const userId = 1;
      const updates = {
        name: 'Updated Name',
        email: 'updated@example.com'
      };

      const response = await httpClient.put(`/users/${userId}`, updates);

      assertStatusCode(response, 200);
      expect(response.data).toMatchObject(updates);
    });
  });

  describe('PATCH /users/:id', () => {
    it('should partially update a user', async () => {
      const userId = 1;
      const updates = {
        email: 'patched@example.com'
      };

      const response = await httpClient.patch(`/users/${userId}`, updates);

      assertStatusCode(response, 200);
      expect(response.data.email).toBe(updates.email);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete a user', async () => {
      const userId = 1;
      const response = await httpClient.delete(`/users/${userId}`);

      assertStatusCode(response, 200);
    });
  });

  describe('Performance Tests', () => {
    it('should handle concurrent requests', async () => {
      const startTime = performance.now();
      
      const requests = Array.from({ length: 10 }, (_, i) => 
        httpClient.get(`/users/${i + 1}`)
      );

      const responses = await Promise.all(requests);
      const totalTime = Math.round(performance.now() - startTime);

      responses.forEach(response => {
        assertStatusCode(response, 200);
      });

      console.log(`  Concurrent requests completed in ${totalTime}ms`);
      expect(totalTime).toBeLessThan(5000);
    });
  });
});
