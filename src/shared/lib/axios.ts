import axios from 'axios';
import { useAuthStore } from '@/shared/store/useAuthStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const { token, tenant } = useAuthStore.getState();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (tenant?.slug && !isPlatformRequest(config.url)) {
    config.headers['X-Tenant-Slug'] = tenant.slug;
  }

  // Com Content-Type application/json padrão, o axios serializa FormData como JSON
  // e o upload quebra. Remover deixa o browser definir multipart + boundary.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    const headers = config.headers
    if (headers && typeof headers.delete === 'function') {
      headers.delete('Content-Type')
    } else if (headers) {
      delete (headers as Record<string, unknown>)['Content-Type']
    }
  }

  return config;
});

function isPlatformRequest(url?: string): boolean {
  if (!url) {
    return false;
  }

  return url.includes('/platform/') || url.startsWith('platform/');
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
    }

    if (error.response?.status === 403 && error.response.data?.code === 'troca_senha_obrigatoria') {
      useAuthStore.getState().updateUser({ deve_trocar_senha: true });
    }

    if (
      error.response?.status === 403 &&
      error.response.data?.code === 'token_restrito' &&
      !window.location.pathname.startsWith('/regularizar')
    ) {
      window.location.href = '/regularizar';
    }

    return Promise.reject(error);
  },
);

export default api;
