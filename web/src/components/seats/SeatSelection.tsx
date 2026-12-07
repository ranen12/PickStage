'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import BookerDialog from '@/components/seats/BookerDialog';
import BookingPanel from '@/components/seats/BookingPanel';
import SeatGrid from '@/components/seats/SeatGrid';
import SeatLegend from '@/components/seats/SeatLegend';
import { formatRemaining } from '@/lib/formatRemaining';
import { getCategory } from '@/types/enums';
import type { ScheduleSeatItem, ScheduleSeatsResponse } from '@/types/api/apiSeat';
import {
  ApiError,
  confirmReservation,
  getScheduleSeats,
  holdSeats,
  issueGuestIdentity,
  releaseHolds,
} from '@/lib/seatApi';

const MAX_SEATS = 4; // 한 번에 고를 수 있는 최대 좌석 수 (서버 규칙과 같다)
const POLL_INTERVAL_MS = 5000; // 좌석 다시 조회 주기

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
}

export default function SeatSelection({ scheduleId }: { scheduleId: number }) {
  const router = useRouter();
  const [data, setData] = useState<ScheduleSeatsResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]); // 화면에서만 고른 좌석 (아직 선점 전)
  const [busy, setBusy] = useState(false); // 선점·해제·확정 요청 중
  const [dialogOpen, setDialogOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now()); // 남은 시간 표시용 현재 시각

  // 1초 타이머 안에서 "지금 내 선점의 만료 시각"을 읽기 위한 ref
  // (타이머는 한 번만 만들고, 만료 시각은 조회할 때마다 바뀌므로 state 대신 ref로 넘긴다)
  const myExpiresAtRef = useRef<number | null>(null);
  // 같은 만료를 두 번 처리하지 않도록, 이미 처리한 만료 시각을 기억한다
  const handledExpiryRef = useRef<number | null>(null);

  // 좌석 조회. 폴링과 409 처리, 만료 처리가 모두 이 함수 하나를 쓴다 (읽기만 하므로 몇 번 불러도 안전)
  const loadSeats = useCallback(async () => {
    try {
      const result = await getScheduleSeats(scheduleId);
      setData(result);
      setLoadError(null);
    } catch (error) {
      setLoadError(errorMessage(error));
    }
  }, [scheduleId]);

  // 진입 시: 방문자 쿠키 발급 → 좌석 조회 → 5초마다 다시 조회
  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        await issueGuestIdentity();
      } catch {
        // 쿠키 발급에 실패해도 좌석 조회는 할 수 있다 (선점할 때 401로 다시 안내된다)
      }
      if (!cancelled) await loadSeats();
    }
    start();

    const pollTimer = setInterval(loadSeats, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(pollTimer);
    };
  }, [loadSeats]);

  // 1초마다: 현재 시각 갱신(남은 시간 다시 그리기) + 내 선점이 만료됐는지 확인
  useEffect(() => {
    const clock = setInterval(() => {
      const current = Date.now();
      setNow(current);

      const expiresAt = myExpiresAtRef.current;
      if (expiresAt !== null && current >= expiresAt && handledExpiryRef.current !== expiresAt) {
        // 서버의 holdExpiresAt이 지났다: 모달을 닫고, 안내하고, 선택을 비우고, 바로 다시 조회
        handledExpiryRef.current = expiresAt;
        setDialogOpen(false);
        setSelectedIds([]);
        toast.error('선점 시간이 만료되었습니다. 좌석을 다시 선택해 주세요.');
        loadSeats();
      }
    }, 1000);
    return () => clearInterval(clock);
  }, [loadSeats]);

  const seats = data?.seats ?? [];

  // 내가 선점한 좌석 (서버가 isMine으로 알려준다)
  const mySeats = seats.filter((item) => item.isMine);

  // 내 선점의 만료 시각 (여러 좌석이면 가장 이른 시각, 같은 요청으로 잡았으니 보통 같다)
  const myExpiresAt =
    mySeats.length > 0
      ? Math.min(...mySeats.map((s) => (s.holdExpiresAt ? new Date(s.holdExpiresAt).getTime() : Infinity)))
      : null;
  const remainingText = myExpiresAt !== null && Number.isFinite(myExpiresAt) ? formatRemaining(myExpiresAt, now) : null;

  // 렌더링이 끝난 뒤 타이머가 읽을 수 있게 ref에 옮겨 둔다
  useEffect(() => {
    myExpiresAtRef.current = myExpiresAt !== null && Number.isFinite(myExpiresAt) ? myExpiresAt : null;
  }, [myExpiresAt]);

  // 폴링 사이에 다른 사람이 가져간 좌석은 선택에서 빠지도록, 지금도 고를 수 있는 좌석만 남긴다
  const validSelectedIds = selectedIds.filter((id) => {
    const item = seats.find((s) => s.id === id);
    return item !== undefined && item.seatStatus === 'AVAILABLE' && !item.isMine;
  });

  // 하단에 보여줄 좌석: 내 선점이 있으면 그 좌석, 없으면 화면에서 고른 좌석
  const shownSeats = mySeats.length > 0 ? mySeats : seats.filter((s) => validSelectedIds.includes(s.id));
  const shownCodes = shownSeats.map((s) => s.seat.seatCode);

  function handleToggle(item: ScheduleSeatItem) {
    if (mySeats.length > 0) {
      toast.info('이미 선점한 좌석이 있습니다. 예매를 진행하거나 선택 좌석을 초기화해 주세요.');
      return;
    }
    if (validSelectedIds.includes(item.id)) {
      setSelectedIds(validSelectedIds.filter((id) => id !== item.id));
      return;
    }
    if (validSelectedIds.length >= MAX_SEATS) {
      toast.error(`최대 ${MAX_SEATS}석까지 선택할 수 있습니다.`);
      return;
    }
    setSelectedIds([...validSelectedIds, item.id]);
  }

  // "좌석 선택하기" = 선점
  async function handleHold() {
    if (validSelectedIds.length === 0) return;
    setBusy(true);
    try {
      await holdSeats(scheduleId, validSelectedIds);
      setSelectedIds([]);
      await loadSeats(); // 내 좌석이 isMine으로 바뀐 상태를 받아온다
      setDialogOpen(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // 다른 사람이 먼저 잡았다: 안내하고, 선택을 비우고, 다음 폴링을 기다리지 않고 바로 다시 조회
        toast.error('이미 선택된 좌석입니다.', { description: error.message });
        setSelectedIds([]);
        await loadSeats();
      } else if (error instanceof ApiError && error.status === 401) {
        // 쿠키가 없거나 만료됨: 다시 발급받고 한 번 더 누르도록 안내
        await issueGuestIdentity().catch(() => undefined);
        toast.error('방문자 정보를 다시 발급했습니다. 다시 시도해 주세요.');
      } else {
        // 400(이미 시작된 공연 등)과 그 밖의 오류는 서버 메시지를 그대로 보여준다
        toast.error(errorMessage(error));
      }
    } finally {
      setBusy(false);
    }
  }

  // "선택 좌석 초기화" = 내 선점 해제 + 화면 선택 비우기
  async function handleReset() {
    setBusy(true);
    try {
      if (mySeats.length > 0) {
        await releaseHolds(scheduleId);
      }
      setSelectedIds([]);
      setDialogOpen(false);
      await loadSeats();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  // 예매자 정보 입력 후 "예매하기" = 확정
  async function handleConfirm(customerName: string, customerPhone: string) {
    setBusy(true);
    try {
      await confirmReservation(scheduleId, {
        scheduleSeatIds: mySeats.map((s) => s.id), // 내 선점 좌석을 전부 보낸다
        customerName,
        customerPhone,
      });
      setDialogOpen(false);
      // 확정 성공: 예매 완료 화면으로 이동한다
      router.push('/reservations/complete');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // 선점 시간이 만료됐거나 내 선점이 아닌 좌석이 섞여 있다: 서버 메시지 안내 후 바로 다시 조회
        toast.error(error.message);
        setDialogOpen(false);
        setSelectedIds([]);
        await loadSeats();
      } else {
        toast.error(errorMessage(error));
      }
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <p className="px-4 py-16 text-center text-sm text-gray-500">
        {loadError ?? '좌석 정보를 불러오는 중입니다...'}
      </p>
    );
  }

  const { schedule } = data;

  return (
    <div className="flex flex-col gap-8 px-4 py-8">
      <div className="text-center">
        <strong>[{getCategory(schedule.stage.category)}]</strong>
        <h2 className="text-2xl font-bold">{schedule.stage.title}</h2>
      </div>

      <div className="flex flex-col gap-6">
        <SeatLegend />
        <div className="mx-auto w-full max-w-md rounded-md bg-gray-800 py-2 text-center text-sm font-medium tracking-widest text-white">
          무대
        </div>
        <SeatGrid seats={seats} selectedIds={validSelectedIds} now={now} onToggle={handleToggle} />
      </div>

      {loadError && (
        <p className="text-center text-sm text-red-600">좌석 정보를 새로 받아오지 못했습니다: {loadError}</p>
      )}

      <BookingPanel
        schedule={schedule}
        seatCodes={shownCodes}
        hasMyHold={mySeats.length > 0}
        remainingText={remainingText}
        canHold={mySeats.length === 0 && validSelectedIds.length > 0}
        canReset={mySeats.length > 0 || validSelectedIds.length > 0}
        busy={busy}
        onHold={handleHold}
        onOpenBooker={() => setDialogOpen(true)}
        onReset={handleReset}
      />

      {/* 모달을 닫아도 선점은 유지된다. 하단 "예매자 정보 입력"으로 다시 열 수 있다 */}
      <BookerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        seatCodes={mySeats.map((s) => s.seat.seatCode)}
        remainingText={remainingText}
        busy={busy}
        onSubmit={handleConfirm}
      />
    </div>
  );
}
