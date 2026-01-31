# 🚀 API Testing Framework

Modern, scalable API testing framework built with TypeScript, Jest, and advanced automation features.

## ✨ Features

- **TypeScript** - Type-safe test development
- **Jest** - Powerful test runner with parallel execution
- **HTTP Client** - Smart client with retry logic and performance tracking
- **Multi-Environment** - Support for dev, staging, and production
- **Schema Validation** - Automatic response validation with Joi
- **Performance Metrics** - Built-in response time tracking
- **Logging** - Comprehensive request/response logging
- **HTML Reports** - Beautiful test reports
- **CI/CD Ready** - GitHub Actions workflow included
- **Data-Driven Testing** - JSON fixtures support
- **Concurrent Testing** - Parallel test execution
- **Retry Logic** - Automatic retry for flaky network requests

## 📁 Project Structure

```
api-testing-framework/
├── src/
│   ├── config/
│   │   └── environment.ts       # Environment configuration
│   ├── utils/
│   │   ├── http-client.ts       # HTTP client with retry & metrics
│   │   └── logger.ts            # Logging utility
│   └── helpers/
│       ├── validators.ts        # Schema validators
│       └── test-helpers.ts      # Test utilities
├── tests/
│   ├── api/
│   │   ├── users.test.ts        # User API tests
│   │   └── posts.test.ts        # Posts API tests
│   └── fixtures/
│       └── users.json           # Test data
├── .github/
│   └── workflows/
│       └── test.yml             # CI/CD pipeline
├── .env.dev                     # Dev environment
├── .env.staging                 # Staging environment
├── jest.config.js               # Jest configuration
├── tsconfig.json                # TypeScript configuration
└── README.md
```

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Run Tests

```bash
# Run all tests (default: dev environment)
npm test

# Run tests in specific environment
npm run test:dev
npm run test:staging

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch

# Verbose output
npm run test:verbose
```

## 🔧 Configuration

### Environment Variables

Create `.env.{environment}` files:

```env
API_BASE_URL=https://api.example.com
API_TIMEOUT=10000
API_RETRIES=2
LOG_LEVEL=INFO
API_KEY=your-api-key-here
```

### Supported Environments

- `dev` - Development environment (default)
- `staging` - Staging environment
- `prod` - Production environment

Set environment:
```bash
TEST_ENV=staging npm test
```

## 📝 Writing Tests

### Basic Test

```typescript
import { httpClient } from '../../src/utils/http-client';
import { assertStatusCode, assertSchema } from '../../src/helpers/test-helpers';
import { schemas } from '../../src/helpers/validators';

describe('My API Tests', () => {
  it('should get users', async () => {
    const response = await httpClient.get('/users');
    
    assertStatusCode(response, 200);
    expect(Array.isArray(response.data)).toBe(true);
    
    response.data.forEach(user => {
      assertSchema(user, schemas.user);
    });
  });
});
```

### Performance Testing

```typescript
it('should respond within 2 seconds', async () => {
  const start = performance.now();
  const response = await httpClient.get('/users');
  const responseTime = Math.round(performance.now() - start);
  
  assertStatusCode(response, 200);
  assertResponseTime(responseTime, 2000);
});
```

### Data-Driven Testing

```typescript
const testCases = [
  { userId: 1, expectedCount: 10 },
  { userId: 2, expectedCount: 10 }
];

testCases.forEach(({ userId, expectedCount }) => {
  it(`should return ${expectedCount} posts for user ${userId}`, async () => {
    const response = await httpClient.get('/posts', {
      params: { userId }
    });
    
    expect(response.data.length).toBe(expectedCount);
  });
});
```

## 📊 Reports

After running tests, check:

- **HTML Report**: `test-report.html`
- **Coverage Report**: `coverage/lcov-report/index.html`
- **Logs**: `test.log`

## 🔄 CI/CD Integration

GitHub Actions workflow included in `.github/workflows/test.yml`

Features:
- Runs on push/PR to main/develop
- Daily scheduled runs
- Matrix testing (Node 18.x & 20.x)
- Multi-environment testing
- Artifact uploads
- Code coverage reports

## 🛠️ Advanced Features

### HTTP Client

The HTTP client includes:
- **Automatic Retries** - Configurable retry logic for failed requests
- **Request/Response Logging** - Detailed logging of all HTTP traffic
- **Performance Metrics** - Track response times and statistics
- **Interceptors** - Custom request/response handling

### Schema Validation

Validate API responses against defined schemas:

```typescript
const userSchema = Joi.object({
  id: Joi.number().required(),
  name: Joi.string().required(),
  email: Joi.string().email().required()
});

assertSchema(response.data, userSchema);
```

### Test Helpers

Utility functions for common assertions:

- `assertStatusCode(response, 200)`
- `assertResponseTime(time, maxTime)`
- `assertSchema(data, schema)`
- `assertContains(text, substring)`
- `assertArrayLength(array, length)`
- `randomString()`, `randomEmail()`, `randomNumber()`

## 📦 Dependencies

- **axios** - HTTP client
- **jest** - Test framework
- **ts-jest** - TypeScript support for Jest
- **joi** - Schema validation
- **dotenv** - Environment configuration
- **jest-html-reporter** - HTML test reports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for your changes
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

MIT

## 👤 Author

Mutaz Zuhairi

---

**Happy Testing! 🎉**
