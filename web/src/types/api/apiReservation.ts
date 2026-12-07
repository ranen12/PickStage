import type { StageCategoryKey } from '@/types/enums';

// POST /reservations/search 응답의 예매 하나
export type ReservationItem = {
  reservationNo: string; // 예매번호 (취소할 때 쓴다)
  title: string; // 공연명
  category: StageCategoryKey; // 공연 종류 (MUSICAL, PLAY 등)
  posterUrl: string | null;
  startAt: string; // 관람 일시
  seatCodes: string[]; // 좌석 코드. 취소된 예매는 좌석 연결이 끊겨 빈 배열이다
  totalAmount: number;
  reservatedAt: string; // 예매일 (서버 응답 이름 그대로)
  status: 'CONFIRMED' | 'CANCELLED';
};

export type SearchReservationsRequest = {
  customerName: string;
  customerPhone: string;
  page: number;
};

export type SearchReservationsResponse = {
  items: ReservationItem[];
  page: number;
  pageSize: number; // 5
  total: number;
  hasNext: boolean;
};

export type CancelReservationResponse = {
  message: string;
  reservationNo: string;
  releasedSeatCount: number;
};
