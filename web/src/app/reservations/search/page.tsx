import PageHeader from '@/components/layout/page-header';
import ReservationSearch from '@/components/reservations/ReservationSearch';

// 예매 조회 화면. 입력·목록·취소는 브라우저에서 처리한다
export default function ReservationSearchPage() {
  return (
    <>
      <PageHeader title="예매 조회하기" />
      <ReservationSearch />
    </>
  );
}
