// 오미쿠지 운세 API 계약. 백엔드 FortuneDto(com.cornerroom.back.dto.FortuneDto)와 같은 모양 (docs/fortune-api.md 참고)

/** 백엔드 기본 등급 (FortuneDataInitializer 순서). 운영진이 등급을 추가할 수 있으므로 응답의 grade는 string으로 받는다. */
export const GRADES = ['대길', '길', '중길', '소길', '말길', '흉'] as const;
export type Grade = (typeof GRADES)[number];

/** 행운 요소 한 줄. 예: { type: '행운의 색', content: '하늘색' } */
export interface FortuneItem {
  type: string;
  content: string;
}

/** FortuneDto.DrawResponse — 뽑기 직후(POST)와 공유 링크 조회(GET)에서 같은 형식 */
export interface FortuneResult {
  /** 공유 링크용 고유 ID */
  id: string;
  name: string;
  /** 한국 시간 기준 뽑은 날짜 (YYYY-MM-DD) */
  date: string;
  grade: string;
  /** 그날 같은 등급을 뽑은 사람 중 몇 번째인지 */
  gradeRank: number;
  /** 총운 문구 */
  overall: string;
  /** 한마디 (조각 1·2·3을 이어 붙인 문장) */
  message: string;
  /** 행운 요소 목록 (등록된 종류 순서) */
  items: FortuneItem[];
  /** ISO-8601 (+09:00) */
  drawnAt: string;
}

/** FortuneDto.GradeCount */
export interface GradeCount {
  grade: string;
  count: number;
}

/** FortuneDto.StatsResponse — 오늘 통계면 date가 있고, 누적 통계면 null */
export interface FortuneStats {
  date: string | null;
  total: number;
  /** 등급 순서, 0명인 등급 포함 */
  grades: GradeCount[];
}

/** 화면에서 쓰는 통계 묶음 (GET /stats/today + GET /stats/total) */
export interface FortuneStatsResponse {
  today: FortuneStats;
  cumulative: FortuneStats;
}
