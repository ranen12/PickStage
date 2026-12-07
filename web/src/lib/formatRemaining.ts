// 선점 만료 시각까지 남은 시간을 mm:ss로 만든다 (지났으면 00:00)
export function formatRemaining(expiresAt: string | number, now: number): string {
  const expiresMs = typeof expiresAt === 'number' ? expiresAt : new Date(expiresAt).getTime();
  const totalSec = Math.max(0, Math.floor((expiresMs - now) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
