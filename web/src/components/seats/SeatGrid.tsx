'use client';

import { XIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { formatRemaining } from '@/lib/formatRemaining';
import type { ScheduleSeatItem } from '@/types/api/apiSeat';

type Props = {
  seats: ScheduleSeatItem[];
  selectedIds: number[]; // 아직 선점하지 않은, 화면에서만 고른 좌석
  now: number; // 남은 시간 계산용 현재 시각(ms)
  onToggle: (seat: ScheduleSeatItem) => void;
};

// 통로 위치 정하기
// 한 줄을 [왼쪽 블록 | 가운데 블록 | 오른쪽 블록] 세 덩어리로 나눈다 (실제 공연장에서 흔한 배치)
// 양쪽 블록은 한 줄의 약 28%로 같은 크기로 맞춘다
//   10석 → 3 | 4 | 3  (와이어프레임의 "3번과 4번 사이" 통로와 같다)
//   14석 → 4 | 6 | 4
//   25석 → 7 | 11 | 7 (지금 공연장: 8줄 × 25석)
// 좌석이 8석 이하로 적으면 통로를 두지 않는다
// 반환값: "이 번호 다음에 통로" 번호 목록
const SIDE_BLOCK_RATIO = 0.28;

export function getAisleAfter(seatsPerRow: number): number[] {
  if (seatsPerRow <= 8) return [];
  const side = Math.round(seatsPerRow * SIDE_BLOCK_RATIO);
  return [side, seatsPerRow - side];
}

export default function SeatGrid({ seats, selectedIds, now, onToggle }: Props) {
  // 줄(rowName)별로 묶는다: { A: [...], B: [...] }
  const rows = new Map<string, Map<number, ScheduleSeatItem>>();
  for (const item of seats) {
    const row = rows.get(item.seat.rowName) ?? new Map<number, ScheduleSeatItem>();
    row.set(item.seat.seatNumber, item);
    rows.set(item.seat.rowName, row);
  }
  const rowNames = [...rows.keys()].sort((a, b) => a.localeCompare(b));

  // 가장 큰 좌석 번호만큼 칸을 만든다 (빈 번호는 빈칸으로 두어 줄을 맞춘다)
  const maxNumber = Math.max(0, ...seats.map((item) => item.seat.seatNumber));
  const numbers = Array.from({ length: maxNumber }, (_, i) => i + 1);
  const aisleAfter = getAisleAfter(maxNumber);

  return (
    <div className="overflow-x-auto">
      <div className="mx-auto flex w-max flex-col gap-1.5">
        {rowNames.map((rowName) => (
          <div key={rowName} className="flex items-center gap-1.5">
            <span className="w-6 text-center text-sm font-medium text-gray-500">{rowName}</span>
            {numbers.map((num) => {
              const item = rows.get(rowName)?.get(num);
              return (
                <div key={num} className={cn('flex', aisleAfter.includes(num) && 'mr-6')}>
                  {item ? (
                    <SeatButton
                      item={item}
                      selected={selectedIds.includes(item.id)}
                      now={now}
                      onToggle={onToggle}
                    />
                  ) : (
                    <div className="size-10" />
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {/* 열 아래 좌석 번호 */}
        <div className="flex items-center gap-1.5">
          <span className="w-6" />
          {numbers.map((num) => (
            <span
              key={num}
              className={cn('w-10 text-center text-xs text-gray-400', aisleAfter.includes(num) && 'mr-6')}
            >
              {num}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type SeatButtonProps = {
  item: ScheduleSeatItem;
  selected: boolean;
  now: number;
  onToggle: (seat: ScheduleSeatItem) => void;
};

function SeatButton({ item, selected, now, onToggle }: SeatButtonProps) {
  // 내 선점
  if (item.isMine) {
    return (
      <div
        className="flex size-10 flex-col items-center justify-center rounded-md border-2 border-orange-500 bg-orange-50 text-orange-600"
        title={`${item.seat.seatCode} (내가 선점한 좌석)`}
      >
        <span className="text-[10px] leading-none font-semibold">{item.seat.seatCode}</span>
        {item.holdExpiresAt && (
          <span className="mt-0.5 text-[10px] leading-none">{formatRemaining(item.holdExpiresAt, now)}</span>
        )}
      </div>
    );
  }

  // 다른 사람의 HOLD, 판매 완료, 판매 중지는 고를 수 없다
  if (item.seatStatus !== 'AVAILABLE') {
    return (
      <div
        className="flex size-10 items-center justify-center rounded-md bg-gray-300 text-gray-500"
        title={`${item.seat.seatCode} (선택 불가)`}
        aria-label={`${item.seat.seatCode} 선택 불가`}
      >
        <XIcon className="size-5" />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onToggle(item)}
      aria-pressed={selected}
      aria-label={`${item.seat.seatCode} 좌석`}
      className={cn(
        'size-10 rounded-md border text-[10px] transition-colors',
        selected
          ? 'border-2 border-orange-500 bg-orange-50 font-semibold text-orange-600'
          : 'border-gray-300 bg-white text-gray-400 hover:border-gray-500',
      )}
    >
      {selected ? item.seat.seatCode : ''}
    </button>
  );
}
