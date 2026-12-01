// 백엔드 없이 화면을 확인하기 위한 mock (VITE_FORTUNE_MOCK=true).
// 응답 모양과 뽑기 규칙은 백엔드 FortuneService / FortuneDataInitializer 를 따른다.
// (등급은 가중치로 매번 새로 뽑고, 한마디는 조각 1·2·3을 이어 붙이고, 나머지 종류는 종류마다 하나씩 뽑는다)
import type { FortuneItem, FortuneResult, FortuneStats, FortuneStatsResponse, Grade } from '../types/fortune';
import { GRADES } from '../types/fortune';
import { ApiError } from './http';
import { kstDate, pickWeighted } from '../utils/fortuneSeed';

// 응답 모양이 바뀌어 예전 mock 기록은 읽지 않도록 키를 새로 쓴다
const RESULTS_KEY = 'fortuneMock.v2.results';

const GRADE_WEIGHTS: Record<Grade, number> = { 대길: 8, 길: 20, 중길: 25, 소길: 25, 말길: 15, 흉: 7 };

const OVERALL: Record<Grade, string[]> = {
  대길: ['하는 일마다 술술 풀리는 최고의 하루예요. 망설이던 일이 있다면 오늘 시작하세요.'],
  길: ['차분하게 준비한 일이 좋은 결과로 이어지는 날이에요.'],
  중길: ['무난하고 편안한 하루예요. 평소처럼만 해도 충분히 좋아요.'],
  소길: ['작지만 확실한 행운이 숨어 있는 날이에요. 사소한 것에 눈을 돌려보세요.'],
  말길: ['시작은 더디지만 끝은 좋은 하루예요. 조급해하지 마세요.'],
  흉: ['흉은 바닥이라는 뜻이에요. 이제 올라갈 일만 남았어요!'],
};

const MESSAGE_PARTS = [
  ['오늘은', '아침부터', '점심 무렵', '해 질 녘에는', '뜻밖의 순간에'],
  ['작은 친절이', '미뤄둔 일이', '오랜 친구의 연락이', '가벼운 산책이', '솔직한 한마디가'],
  ['큰 행운으로 돌아와요.', '좋은 흐름을 만들어요.', '마음을 한결 가볍게 해줘요.', '새로운 기회를 열어줘요.', '웃음을 데려와요.'],
];

// 종류 이름은 백엔드 FortunePhrase.type 과 같은 한글 이름
const LUCKY: Record<string, string[]> = {
  '행운의 색': ['하늘색', '연두색', '노란색', '보라색', '주황색'],
  '행운의 아이템': ['손수건', '볼펜', '이어폰', '텀블러', '머리끈'],
  '행운의 음식': ['떡볶이', '김밥', '라면', '아이스크림', '귤'],
  '행운의 장소': ['도서관', '카페', '공원', '편의점', '동아리방'],
  '행운의 시간': ['오전 9시', '오전 11시', '오후 1시', '오후 3시', '밤 10시'],
  '행운의 방향': ['동쪽', '서쪽', '남쪽', '북쪽', '동남쪽'],
  키워드: ['시작', '여유', '인연', '도전', '정리'],
  '조심할 것': ['늦잠', '과식', '충동구매', '급한 결정', '말실수'],
  미션: ['친구에게 먼저 안부 묻기', '물 8잔 마시기', '하늘 사진 한 장 찍기', '책상 정리하기', '10분 산책하기'],
};

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

function loadResults(): FortuneResult[] {
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    if (raw) return JSON.parse(raw) as FortuneResult[];
  } catch {
    /* 저장소를 쓸 수 없으면 빈 목록 */
  }
  return [];
}

function saveResults(results: FortuneResult[]) {
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  } catch {
    /* 무시 */
  }
}

const delay = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 250));

/** 서버처럼 10자리 영문/숫자 ID */
function generateId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => chars[n % chars.length]).join('');
}

export async function drawFortune(rawName: string): Promise<FortuneResult> {
  const name = rawName.trim();
  if (!name) throw new ApiError(400, '이름을 입력해주세요.');
  if (name.length > 20) throw new ApiError(400, '이름은 20자 이하로 입력해주세요.');

  const date = kstDate();
  const grade = pickWeighted(Math.random, GRADE_WEIGHTS);
  const results = loadResults();
  const items: FortuneItem[] = Object.entries(LUCKY).map(([type, contents]) => ({ type, content: pick(contents) }));

  const result: FortuneResult = {
    id: generateId(),
    name,
    date,
    grade,
    gradeRank: results.filter((r) => r.date === date && r.grade === grade).length + 1,
    overall: pick(OVERALL[grade]),
    message: MESSAGE_PARTS.map(pick).join(' '),
    items,
    drawnAt: new Date().toISOString(),
  };
  saveResults([...results, result]);
  return delay(result);
}

export async function getFortune(id: string): Promise<FortuneResult | null> {
  return delay(loadResults().find((r) => r.id === id) ?? null);
}

function countStats(results: FortuneResult[], date: string | null): FortuneStats {
  const counts = new Map<string, number>(GRADES.map((grade) => [grade, 0]));
  for (const r of results) counts.set(r.grade, (counts.get(r.grade) ?? 0) + 1);
  return { date, total: results.length, grades: [...counts].map(([grade, count]) => ({ grade, count })) };
}

export async function getFortuneStats(): Promise<FortuneStatsResponse> {
  const results = loadResults();
  const date = kstDate();
  return delay({ today: countStats(results.filter((r) => r.date === date), date), cumulative: countStats(results, null) });
}
