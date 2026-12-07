import { notFound } from 'next/navigation';

import PageHeader from '@/components/layout/page-header';
import SeatSelection from '@/components/seats/SeatSelection';

type Props = {
  params: Promise<{ scheduleId: string }>;
};

export default async function SeatsPage({ params }: Props) {
  const { scheduleId } = await params;
  const id = Number(scheduleId);

  // 주소의 회차 ID가 양의 정수가 아니면 404
  if (!Number.isInteger(id) || id < 1) {
    notFound();
  }

  return (
    <>
      <PageHeader title="좌석 선택" />
      {/* 좌석 조회·선점·확정은 쿠키와 폴링이 필요해서 브라우저(클라이언트 컴포넌트)에서 한다 */}
      <SeatSelection scheduleId={id} />
    </>
  );
}
