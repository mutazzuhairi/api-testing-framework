import { AxiosResponse } from 'axios';
import { validateSchema } from './validators';
import Joi from 'joi';

export const assertStatusCode = (response: AxiosResponse, expectedStatus: number): void => {
  expect(response.status).toBe(expectedStatus);
};

export const assertResponseTime = (responseTime: number, maxTime: number): void => {
  expect(responseTime).toBeLessThan(maxTime);
};

export const assertSchema = (data: any, schema: Joi.ObjectSchema): void => {
  const result = validateSchema(data, schema);
  if (!result.valid) {
    throw new Error(`Schema validation failed:\n${result.errors?.join('\n')}`);
  }
};

export const assertContains = (text: string, substring: string): void => {
  expect(text).toContain(substring);
};

export const assertArrayLength = (array: any[], expectedLength: number): void => {
  expect(array).toHaveLength(expectedLength);
};

export const assertNotEmpty = (value: any): void => {
  if (Array.isArray(value)) {
    expect(value.length).toBeGreaterThan(0);
  } else if (typeof value === 'object') {
    expect(Object.keys(value).length).toBeGreaterThan(0);
  } else {
    expect(value).toBeTruthy();
  }
};

export const randomString = (length: number = 10): string => {
  return Math.random().toString(36).substring(2, length + 2);
};

export const randomEmail = (): string => {
  return `test-${randomString()}@example.com`;
};

export const randomNumber = (min: number = 1, max: number = 100): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const wait = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
