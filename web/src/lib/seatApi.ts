// 좌석 선택·예매용 API 함수 (브라우저에서 호출한다)
//
// 기존 apiFetch(lib/api.ts)를 쓰지 않은 이유
// 1. 방문자 쿠키(guestId)를 주고받으려면 credentials: 'include'가 필요하다
// 2. 409(이미 선택된 좌석)처럼 상태 코드에 따라 다르게 처리해야 해서, 에러에 status가 남아 있어야 한다

import type {
  ConfirmReservationRequest,
  ConfirmReservationResponse,
  HoldSeatsResponse,
  ScheduleSeatsResponse,
} from '@/types/api/apiSeat';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// 서버가 보낸 상태 코드와 메시지를 함께 담는 에러
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// 예매 조회·취소 API(lib/reservationApi.ts)도 같은 방식으로 요청하므로 내보낸다
export async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include', // 쿠키를 보내고 받는다
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    // Nest 에러 응답: { statusCode, message, error }
    // 검증 실패(400)일 때 message가 배열로 온다
    let message = `요청에 실패했습니다. (${response.status})`;
    try {
      const data = await response.json();
      if (Array.isArray(data?.message)) message = data.message.join('\n');
      else if (typeof data?.message === 'string') message = data.message;
    } catch {
      // JSON이 아니면 기본 메시지를 쓴다
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

// 방문자 쿠키 발급 (이미 있으면 서버가 재사용한다)
export function issueGuestIdentity() {
  return request<{ message: string }>('/guest/identity', 'POST');
}

// 좌석 조회 (폴링 대상, 읽기만 한다)
export function getScheduleSeats(scheduleId: number) {
  return request<ScheduleSeatsResponse>(`/schedules/${scheduleId}/seats`, 'GET');
}

// 좌석 선점 (1~4석)
export function holdSeats(scheduleId: number, scheduleSeatIds: number[]) {
  return request<HoldSeatsResponse>(`/schedules/${scheduleId}/holds`, 'POST', { scheduleSeatIds });
}

// 내 선점 해제
export function releaseHolds(scheduleId: number) {
  return request<{ message: string; releasedCount: number }>(`/schedules/${scheduleId}/holds`, 'DELETE');
}

// 예매 확정
export function confirmReservation(scheduleId: number, body: ConfirmReservationRequest) {
  return request<ConfirmReservationResponse>(`/schedules/${scheduleId}/reservations`, 'POST', body);
}
