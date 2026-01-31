import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { config } from '../config/environment';
import { logger } from './logger';
import { performance } from 'perf_hooks';

export interface RequestMetrics {
  url: string;
  method: string;
  statusCode: number;
  responseTime: number;
  timestamp: string;
}

export class HttpClient {
  private client: AxiosInstance;
  private metrics: RequestMetrics[] = [];

  constructor() {
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: config.headers
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        (config as any).metadata = { startTime: performance.now() };
        logger.info(`→ ${config.method?.toUpperCase()} ${config.url}`, {
          headers: config.headers,
          data: config.data
        });
        return config;
      },
      (error) => {
        logger.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        const endTime = performance.now();
        const startTime = (response.config as any).metadata?.startTime || endTime;
        const responseTime = Math.round(endTime - startTime);

        this.metrics.push({
          url: response.config.url || '',
          method: response.config.method?.toUpperCase() || '',
          statusCode: response.status,
          responseTime,
          timestamp: new Date().toISOString()
        });

        logger.info(`← ${response.status} ${response.config.url} (${responseTime}ms)`, {
          data: response.data
        });

        return response;
      },
      (error) => {
        if (error.response) {
          const endTime = performance.now();
          const startTime = (error.config as any)?.metadata?.startTime || endTime;
          const responseTime = Math.round(endTime - startTime);

          logger.error(`← ${error.response.status} ${error.config?.url} (${responseTime}ms)`, {
            data: error.response.data
          });
        } else {
          logger.error('Network error:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.withRetry(() => this.client.get<T>(url, config));
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.withRetry(() => this.client.post<T>(url, data, config));
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.withRetry(() => this.client.put<T>(url, data, config));
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.withRetry(() => this.client.patch<T>(url, data, config));
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.withRetry(() => this.client.delete<T>(url, config));
  }

  private async withRetry<T>(
    fn: () => Promise<T>,
    retriesLeft: number = config.retries
  ): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      if (retriesLeft > 0 && this.shouldRetry(error)) {
        logger.warn(`Retrying... (${retriesLeft} attempts left)`);
        await this.delay(1000);
        return this.withRetry(fn, retriesLeft - 1);
      }
      throw error;
    }
  }

  private shouldRetry(error: any): boolean {
    // Retry on network errors or 5xx status codes
    return (
      !error.response ||
      (error.response.status >= 500 && error.response.status < 600)
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getMetrics(): RequestMetrics[] {
    return this.metrics;
  }

  clearMetrics(): void {
    this.metrics = [];
  }

  getAverageResponseTime(): number {
    if (this.metrics.length === 0) return 0;
    const total = this.metrics.reduce((sum, m) => sum + m.responseTime, 0);
    return Math.round(total / this.metrics.length);
  }
}

export const httpClient = new HttpClient();
