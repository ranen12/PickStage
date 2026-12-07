'use client';

import Image from 'next/image';
import { format } from 'date-fns';
import { ImageIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getCategory } from '@/types/enums';
import type { ReservationItem } from '@/types/api/apiReservation';

type Props = {
  item: ReservationItem;
  started: boolean; // 이미 시작한 공연이면 취소할 수 없다 (서버도 400으로 거절한다)
  busy: boolean;
  onCancel: (item: ReservationItem) => void;
};

export default function ReservationCard({ item, started, busy, onCancel }: Props) {
  const isCancelled = item.status === 'CANCELLED';

  return (
    <article className="flex gap-4 py-5">
      <div className="w-24 shrink-0 sm:w-28">
        {item.posterUrl ? (
          <Image
            src={item.posterUrl}
            alt={`${item.title} 포스터`}
            width={240}
            height={320}
            unoptimized
            className="aspect-[3/4] w-full rounded-md object-cover"
          />
        ) : (
          // 포스터가 없을 때 회색 자리
          <div className="flex aspect-[3/4] w-full items-center justify-center rounded-md bg-gray-200 text-gray-400">
            <ImageIcon className="size-6" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h3 className="truncate text-lg font-bold">
          <span className="mr-1 text-gray-500">{getCategory(item.category)}</span>
          {item.title}
        </h3>

        <dl className="grid grid-cols-[64px_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-gray-500">관람일시</dt>
          <dd className="text-gray-900">{format(new Date(item.startAt), 'yyyy-MM-dd HH:mm')}</dd>

          <dt className="text-gray-500">좌석</dt>
          {/* 취소된 예매는 서버가 좌석 연결을 비워서 보낸다 */}
          <dd className="text-gray-900">{item.seatCodes.length > 0 ? item.seatCodes.join(', ') : '-'}</dd>

          <dt className="text-gray-500">총금액</dt>
          <dd className="text-gray-900">{item.totalAmount.toLocaleString('ko-KR')}원</dd>

          <dt className="text-gray-500">예매일</dt>
          <dd className="text-gray-900">{format(new Date(item.reservatedAt), 'yyyy.MM.dd')}</dd>
        </dl>

        <div className="flex items-center gap-3">
          {isCancelled ? (
            <span className="text-sm font-semibold text-gray-400">취소완료</span>
          ) : (
            <>
              <span className="text-sm font-semibold text-blue-600">예매완료</span>
              <Button
                variant="outline"
                size="sm"
                disabled={busy || started}
                title={started ? '이미 시작된 공연은 취소할 수 없습니다' : undefined}
                onClick={() => onCancel(item)}
              >
                예매 취소
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
