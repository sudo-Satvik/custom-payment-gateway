import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { encryptPayload } from '@root/utils/crypto';

/** Methods whose bodies are encrypted before transmission. */
const ENCRYPTED_METHODS = new Set(['post', 'put', 'patch']);

class ApiClient {
  private static instance: ApiClient;
  private axiosInstance: AxiosInstance;

  private constructor() {
    this.axiosInstance = axios.create({
      baseURL: '/api',
      timeout: 6000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  private setupInterceptors() {
    // ── Request interceptor ──────────────────────────────────────────────────
    // Encrypt every POST / PUT / PATCH payload with AES-256-GCM before the
    // request leaves the browser. The server receives:
    //   { "encrypted": "<base64-encoded ciphertext envelope>" }
    // and decrypts it using the shared PAYLOAD_ENCRYPTION_KEY.
    this.axiosInstance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const method = (config.method ?? '').toLowerCase();
        if (ENCRYPTED_METHODS.has(method) && config.data !== undefined) {
          const encrypted = await encryptPayload(config.data);
          config.data = { encrypted };
          // Mark the request so the server knows to decrypt it.
          config.headers.set('X-Encrypted-Payload', '1');
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // ── Response interceptor ─────────────────────────────────────────────────
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => Promise.reject(error)
    );
  }

  public get axios(): AxiosInstance {
    return this.axiosInstance;
  }
}

export const apiClient = ApiClient.getInstance().axios;
