// 운세 화면용 난수 도구. (실제 뽑기는 백엔드가 하고, 여기서는 mock 뽑기·막대 번호·한국 날짜 계산에 쓴다)

/** 한국 시간 기준 YYYY-MM-DD */
export function kstDate(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
}

/** FNV-1a 32bit */
function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: 같은 시드면 같은 난수열 */
export function seededRandom(seed: string): () => number {
  let a = hashString(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 막대 번호(1~100). 백엔드 응답에는 없어서 결과 id로 정한다 → 공유 링크로 다시 열어도 같은 번호 */
export function stickNumberOf(id: string): number {
  return Math.floor(seededRandom(id)() * 100) + 1;
}

/** 가중치(weight) 비율로 하나를 고른다. 키 순서대로 구간을 나눈다. */
export function pickWeighted<K extends string>(random: () => number, weights: Record<K, number>): K {
  const entries = Object.entries(weights) as [K, number][];
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [key, weight] of entries) {
    roll -= weight;
    if (roll < 0) return key;
  }
  return entries[entries.length - 1][0];
}
