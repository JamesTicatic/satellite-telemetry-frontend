import { ApiMode } from '../types/telemetry';

declare const __APP_API_MODE__: string | undefined;
declare const __APP_API_BASE_URL__: string | undefined;

export function getDefaultApiMode(): ApiMode {
  const fromDefine = typeof __APP_API_MODE__ !== 'undefined' ? __APP_API_MODE__ : '';
  const fromProcess =
    typeof process !== 'undefined' && process.env && process.env.VITE_API_MODE
      ? process.env.VITE_API_MODE
      : '';
  const raw = (fromDefine || fromProcess || 'mock').trim().toLowerCase();
  return raw === 'live' ? 'live' : 'mock';
}

export function getApiBaseUrl(): string {
  const fromDefine = typeof __APP_API_BASE_URL__ !== 'undefined' ? __APP_API_BASE_URL__ : '';
  const fromProcess =
    typeof process !== 'undefined' && process.env && process.env.VITE_API_BASE_URL
      ? process.env.VITE_API_BASE_URL
      : '';
  const raw = (fromDefine || fromProcess || 'http://localhost:3000').trim();
  return raw.replace(/\/+$/, '');
}
