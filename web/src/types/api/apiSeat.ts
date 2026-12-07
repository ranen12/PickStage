import { StageCategoryKey } from '@/types/enums';

// 좌석 상태 (서버의 SeatStatus enum과 같다)
// 만료된 HOLD는 서버가 응답할 때 AVAILABLE로 바꿔서 보내준다 (LAZY 만료)
export type SeatStatus = 'AVAILABLE' | 'HOLD' | 'SOLD' | 'BLOCKED';

// GET /schedules/:scheduleId/seats 응답의 좌석 하나
export type ScheduleSeatItem = {
  id: number; // ScheduleSeat.id (선점·확정 요청에 보내는 값)
  seatStatus: SeatStatus;
  isMine: boolean; // 내가 잡은 유효한 HOLD인지
  holdExpiresAt: string | null; // 내 HOLD일 때만 값이 있다
  seat: {
    seatCode: string; // 예: C1
    rowName: string; // 예: C
    seatNumber: number; // 예: 1
    grade: string;
  };
};

// GET /schedules/:scheduleId/seats 응답의 회차 정보
export type SeatScheduleInfo = {
  id: number;
  startAt: string;
  endAt: string;
  stage: {
    id: number;
    title: string;
    category: StageCategoryKey;
    price: number;
  };
};

export type ScheduleSeatsResponse = {
  schedule: SeatScheduleInfo;
  seats: ScheduleSeatItem[];
};

// POST /schedules/:scheduleId/holds 응답
export type HoldSeatsResponse = {
  message: string;
  scheduleId: number;
  scheduleSeatIds: number[];
  holdExpiresAt: string;
};

// POST /schedules/:scheduleId/reservations 요청·응답
export type ConfirmReservationRequest = {
  scheduleSeatIds: number[];
  customerName: string;
  customerPhone: string;
};

export type ConfirmReservationResponse = {
  message: string;
  reservationNo: string;
  totalAmount: number;
  scheduleSeatIds: number[];
};
