import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://tophomedev.runasp.net';

interface ApiErrorResponse {
  message?: string;
  [key: string]: unknown;
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = localStorage.getItem('accessToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);

    return config;
  },
  (error: AxiosError): Promise<AxiosError> => {
    console.error('[API] Request Error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    console.log(`[API] Response Status: ${response.status}`, response.data);
    return response;
  },
  (error: AxiosError<ApiErrorResponse>): Promise<never> => {
    const data = error.response?.data;
    const message =
      (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string')
        ? data.message
        : error.message || 'An error occurred';

    console.error('[API] Error:', message);

    // Handle specific error codes
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;