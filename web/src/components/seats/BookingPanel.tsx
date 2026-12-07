'use client';

import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getCategory } from '@/types/enums';
import type { SeatScheduleInfo } from '@/types/api/apiSeat';

type Props = {
  schedule: SeatScheduleInfo;
  seatCodes: string[]; // 화면에 보여줄 좌석 코드 (내 선점이 있으면 그 좌석, 없으면 고른 좌석)
  hasMyHold: boolean; // 내가 선점한 좌석이 있는지
  remainingText: string | null; // 선점 남은 시간 (mm:ss), 선점이 없으면 null
  canHold: boolean; // "좌석 선택하기"를 누를 수 있는지
  canReset: boolean; // "선택 좌석 초기화"를 누를 수 있는지
  busy: boolean; // 요청 중이면 버튼을 잠근다
  onHold: () => void;
  onOpenBooker: () => void; // 예매자 정보 모달 다시 열기
  onReset: () => void;
};

export default function BookingPanel({
  schedule,
  seatCodes,
  hasMyHold,
  remainingText,
  canHold,
  canReset,
  busy,
  onHold,
  onOpenBooker,
  onReset,
}: Props) {
  const count = seatCodes.length;
  // 화면 표시용 금액. 실제 결제 금액은 서버가 Stage.price × 좌석 수로 다시 계산한다
  const total = schedule.stage.price * count;

  return (
    <section className="rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between pb-3">
        <h3 className="text-lg font-bold">예매하기</h3>
        {hasMyHold && remainingText && (
          <span className="text-sm font-medium text-orange-600">선점 남은 시간 {remainingText}</span>
        )}
      </div>
      <Separator />
      <dl className="grid grid-cols-[90px_1fr] gap-x-4 gap-y-3 py-4 text-sm">
        <dt className="text-gray-500">공연</dt>
        <dd className="text-gray-900">
          [{getCategory(schedule.stage.category)}] {schedule.stage.title}
        </dd>

        {/* 스키마에 회차 번호(1회차 등) 칸이 없어 일시만 보여준다 */}
        <dt className="text-gray-500">관람 일시</dt>
        <dd className="text-gray-900">{format(new Date(schedule.startAt), 'yyyy.MM.dd HH:mm')}</dd>

        <dt className="text-gray-500">선택 좌석</dt>
        <dd className="text-gray-900">{count > 0 ? seatCodes.join(', ') : '-'}</dd>

        <dt className="text-gray-500">좌석 수</dt>
        <dd className="text-gray-900">{count} 자리</dd>
      </dl>
      <Separator />
      <p className="py-4 text-right text-base font-bold">총금액: {total.toLocaleString('ko-KR')}원</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        {hasMyHold ? (
          // 선점한 뒤 모달을 닫았을 때 다시 열 수 있게 한다 (선점은 유지된다)
          <Button className="h-11 flex-1" onClick={onOpenBooker} disabled={busy}>
            예매자 정보 입력
          </Button>
        ) : (
          <Button className="h-11 flex-1" onClick={onHold} disabled={!canHold || busy}>
            좌석 선택하기
          </Button>
        )}
        <Button variant="outline" className="h-11 flex-1" onClick={onReset} disabled={!canReset || busy}>
          선택 좌석 초기화
        </Button>
      </div>
    </section>
  );
}
