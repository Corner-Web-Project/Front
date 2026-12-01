import { apiBaseUrl } from './http';

// Validate when a request starts so missing configuration appears in the page's error state.
export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  // 개발 서버에서 VITE_API_BASE_URL 을 비워 두면 현재 주소(예: http://localhost:5173)로 호출하고,
  // vite.config.ts 의 proxy 가 /api 를 http://localhost:8080 으로 넘긴다. 운영 빌드는 여전히 주소가 필수.
  if (import.meta.env.DEV && !configured?.trim()) return window.location.origin;
  return apiBaseUrl(configured, import.meta.env.PROD);
}

export function apiUrl(path: string) {
  return `${getApiBaseUrl()}${path}`;
}
