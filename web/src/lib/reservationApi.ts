// 예매 조회·취소 API 함수 (브라우저에서 호출한다)
// 이름과 전화번호가 URL에 남지 않도록 둘 다 POST + body로 보낸다

import { request } from '@/lib/seatApi';
import type {
  CancelReservationResponse,
  SearchReservationsRequest,
  SearchReservationsResponse,
} from '@/types/api/apiReservation';

// 예매 조회 (5개씩, 최신순)
export function searchReservations(body: SearchReservationsRequest) {
  return request<SearchReservationsResponse>('/reservations/search', 'POST', body);
}

// 예매 취소 (예매번호 + 조회할 때 입력한 이름·전화번호)
export function cancelReservation(reservationNo: string, customerName: string, customerPhone: string) {
  return request<CancelReservationResponse>(
    `/reservations/${encodeURIComponent(reservationNo)}/cancel`,
    'POST',
    { customerName, customerPhone },
  );
}
