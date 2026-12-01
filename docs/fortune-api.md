# 오미쿠지 운세 API (백엔드 구현 기준)

백엔드: `FortuneController`(`@RequestMapping("/api/fortune")`), `FortuneDto`, `FortuneService`
프론트: `src/api/fortune.ts`, `src/types/fortune.ts`, `src/page/Fortune.tsx`
화면 경로: `/Fortune`, `/Fortune/result/:id`(공유 링크, 프론트 라우트)

로그인 없이 쓴다 (SecurityConfig `anyRequest().permitAll()`).

## 로컬 연결

- `npm run dev` 에서 `/api/**` 는 Vite proxy(`vite.config.ts`)로 `http://localhost:8080` 에 간다.
- `.env.local` 에서 `VITE_API_BASE_URL` 을 비워 두면 proxy 를 탄다.
- 백엔드 없이 화면만 볼 때는 `VITE_FORTUNE_MOCK=true` (브라우저 localStorage 에 기록, 응답 모양은 백엔드와 같음).

## 1. 뽑기 — `POST /api/fortune/draws`

요청: `{ "name": "홍길동" }` (`@NotBlank`, 20자 이하)

- 등급은 weight 비율로 **매번 새로** 뽑는다 (같은 이름이라도 결과가 달라질 수 있음).
- 한마디는 `한마디1·2·3` 조각을 이어 붙이고, 그 외 종류는 종류마다 하나씩 뽑아 `items` 가 된다.

응답 `201 Created` (`Location: /api/fortune/draws/{id}`):

```json
{
  "id": "aB3dE5gH7j",
  "name": "홍길동",
  "date": "2026-12-01",
  "grade": "대길",
  "gradeRank": 13,
  "overall": "하는 일마다 술술 풀리는 최고의 하루예요. ...",
  "message": "오늘은 작은 친절이 큰 행운으로 돌아와요.",
  "items": [
    { "type": "행운의 색", "content": "하늘색" },
    { "type": "행운의 아이템", "content": "손수건" },
    { "type": "행운의 음식", "content": "떡볶이" },
    { "type": "행운의 장소", "content": "도서관" },
    { "type": "행운의 시간", "content": "오후 3시" },
    { "type": "행운의 방향", "content": "동쪽" },
    { "type": "키워드", "content": "여유" },
    { "type": "조심할 것", "content": "늦잠" },
    { "type": "미션", "content": "10분 산책하기" }
  ],
  "drawnAt": "2026-12-01T12:34:56+09:00"
}
```

프론트 표시 규칙 (`FortunePaper.tsx`):

- `조심할 것`, `미션` 은 아래 상자에, 나머지 `items` 는 등급 양옆 세로 칸에 순서대로 놓는다. 새 종류가 생겨도 자동으로 칸이 생긴다.
- 막대 번호는 응답에 없어서 `id` 로 정한다 (`stickNumberOf`). 공유 링크로 다시 열어도 같은 번호.

## 2. 결과 조회(공유 링크) — `GET /api/fortune/draws/{id}`

뽑기와 같은 형식. 없으면 `404` → 프론트는 "이 링크의 운세를 찾을 수 없어요"를 보여준다.

## 3. 통계 — `GET /api/fortune/stats/today`, `GET /api/fortune/stats/total`

```json
{ "date": "2026-12-01", "total": 42, "grades": [ { "grade": "대길", "count": 3 }, { "grade": "길", "count": 9 } ] }
```

- 누적(`total`)은 `date` 가 `null`.
- `grades` 는 등급 순서이며 0명인 등급도 포함한다. 프론트는 두 요청을 함께 보내 `{ today, cumulative }` 로 묶는다.

## 오류 형식

`{ "code": "INVALID_INPUT", "message": "...", "errors": [ { "field": "name", "reason": "이름을 입력해주세요." } ] }`
프론트는 `errors[].reason` → `message` 순으로 화면에 보여준다.
