import type { FortuneResult, FortuneStats, FortuneStatsResponse } from '../types/fortune';
import { apiUrl } from './config';
import { ApiError } from './http';
import * as mock from './fortuneMock';

// 백엔드 FortuneController (@RequestMapping("/api/fortune"))
const BASE = '/api/fortune';

// VITE_FORTUNE_MOCK=true 이면 백엔드 없이 브라우저 안에서 동작하는 mock을 사용한다.
const useMock = import.meta.env.VITE_FORTUNE_MOCK === 'true';

/** 백엔드 에러 응답(ErrorDto.Response: { code, message, errors[] })에서 사용자에게 보여줄 문구를 꺼낸다 */
async function errorMessage(response: Response, fallbackMessage: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown; errors?: { reason?: unknown }[] };
    const reason = body.errors?.find((error) => typeof error.reason === 'string')?.reason;
    if (typeof reason === 'string' && reason) return reason;
    if (typeof body.message === 'string' && body.message) return body.message;
  } catch {
    /* JSON이 아니면 기본 문구 */
  }
  return `${fallbackMessage} (${response.status})`;
}

async function request<T>(path: string, init: RequestInit = {}, fallbackMessage: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...init,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
      signal: init.signal ?? AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new Error('서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.');
  }
  if (!response.ok) throw new ApiError(response.status, await errorMessage(response, fallbackMessage));
  return response.json();
}

/** POST /api/fortune/draws  { name } → DrawResponse (201) */
export const drawFortune = (name: string): Promise<FortuneResult> =>
  useMock
    ? mock.drawFortune(name)
    : request(`${BASE}/draws`, { method: 'POST', body: JSON.stringify({ name }) }, '운세를 뽑지 못했습니다.');

/** GET /api/fortune/draws/{id} — 공유 링크용 결과 조회. 없으면(404) null */
export const getFortune = async (id: string, signal?: AbortSignal): Promise<FortuneResult | null> => {
  if (useMock) return mock.getFortune(id);
  try {
    return await request(`${BASE}/draws/${encodeURIComponent(id)}`, { signal }, '운세 결과를 불러오지 못했습니다.');
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
};

/** GET /api/fortune/stats/today + GET /api/fortune/stats/total */
export const getFortuneStats = async (signal?: AbortSignal): Promise<FortuneStatsResponse> => {
  if (useMock) return mock.getFortuneStats();
  const [today, cumulative] = await Promise.all([
    request<FortuneStats>(`${BASE}/stats/today`, { signal }, '통계를 불러오지 못했습니다.'),
    request<FortuneStats>(`${BASE}/stats/total`, { signal }, '통계를 불러오지 못했습니다.'),
  ]);
  return { today, cumulative };
};
