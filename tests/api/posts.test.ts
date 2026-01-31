import { httpClient } from '../../src/utils/http-client';
import { schemas } from '../../src/helpers/validators';
import {
  assertStatusCode,
  assertSchema,
  randomString,
  randomNumber
} from '../../src/helpers/test-helpers';

describe('Posts API Tests', () => {
  describe('GET /posts', () => {
    it('should return all posts', async () => {
      const response = await httpClient.get('/posts');

      assertStatusCode(response, 200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);
    });

    it('should filter posts by userId', async () => {
      const userId = 1;
      const response = await httpClient.get('/posts', {
        params: { userId }
      });

      assertStatusCode(response, 200);
      response.data.forEach((post: any) => {
        expect(post.userId).toBe(userId);
        assertSchema(post, schemas.post);
      });
    });

    it('should handle pagination parameters', async () => {
      const response = await httpClient.get('/posts', {
        params: {
          _start: 0,
          _limit: 5
        }
      });

      assertStatusCode(response, 200);
      expect(response.data.length).toBeLessThanOrEqual(5);
    });
  });

  describe('GET /posts/:id', () => {
    it('should return a single post', async () => {
      const postId = 1;
      const response = await httpClient.get(`/posts/${postId}`);

      assertStatusCode(response, 200);
      assertSchema(response.data, schemas.post);
      expect(response.data.id).toBe(postId);
    });

    it('should return post with comments', async () => {
      const postId = 1;
      const response = await httpClient.get(`/posts/${postId}/comments`);

      assertStatusCode(response, 200);
      expect(Array.isArray(response.data)).toBe(true);
      
      response.data.forEach((comment: any) => {
        expect(comment.postId).toBe(postId);
        assertSchema(comment, schemas.comment);
      });
    });
  });

  describe('POST /posts', () => {
    it('should create a new post', async () => {
      const newPost = {
        title: `Test Post ${randomString()}`,
        body: `This is a test post body ${randomString(20)}`,
        userId: randomNumber(1, 10)
      };

      const response = await httpClient.post('/posts', newPost);

      assertStatusCode(response, 201);
      expect(response.data.title).toBe(newPost.title);
      expect(response.data.body).toBe(newPost.body);
      expect(response.data.userId).toBe(newPost.userId);
      expect(response.data.id).toBeDefined();
    });

    it('should create multiple posts', async () => {
      const posts = Array.from({ length: 3 }, () => ({
        title: `Test Post ${randomString()}`,
        body: `Body ${randomString(15)}`,
        userId: randomNumber(1, 10)
      }));

      for (const post of posts) {
        const response = await httpClient.post('/posts', post);
        assertStatusCode(response, 201);
        expect(response.data.title).toBe(post.title);
      }
    });
  });

  describe('PUT /posts/:id', () => {
    it('should update a post completely', async () => {
      const postId = 1;
      const updatedPost = {
        id: postId,
        title: 'Updated Title',
        body: 'Updated Body',
        userId: 1
      };

      const response = await httpClient.put(`/posts/${postId}`, updatedPost);

      assertStatusCode(response, 200);
      expect(response.data.title).toBe(updatedPost.title);
      expect(response.data.body).toBe(updatedPost.body);
    });
  });

  describe('DELETE /posts/:id', () => {
    it('should delete a post', async () => {
      const postId = 1;
      const response = await httpClient.delete(`/posts/${postId}`);

      assertStatusCode(response, 200);
    });
  });

  describe('Data-Driven Tests', () => {
    const testCases = [
      { userId: 1, expectedCount: 10 },
      { userId: 2, expectedCount: 10 },
      { userId: 3, expectedCount: 10 }
    ];

    testCases.forEach(({ userId, expectedCount }) => {
      it(`should return ${expectedCount} posts for user ${userId}`, async () => {
        const response = await httpClient.get('/posts', {
          params: { userId }
        });

        assertStatusCode(response, 200);
        expect(response.data.length).toBe(expectedCount);
      });
    });
  });
});
