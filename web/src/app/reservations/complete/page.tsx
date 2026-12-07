import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import PageHeader from '@/components/layout/page-header';

// 예매 완료 화면. 좌석 선택 화면에서 확정에 성공하면 이곳으로 이동한다
export default function ReservationCompletePage() {
  const links = [
    { title: '예매 조회하기', href: '/reservations/search' },
    { title: '공연 목록', href: '/stages/list' },
  ];

  return (
    <>
      <PageHeader title="예매 완료" />
      <div className="flex flex-col items-center gap-10 px-4 py-16">
        <h2 className="text-2xl font-bold">예매가 완료되었습니다.</h2>
        <ul className="w-full max-w-md divide-y divide-gray-200 border-y border-gray-200">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex items-center justify-between px-2 py-4 text-base font-medium hover:bg-gray-50"
              >
                {link.title}
                <ChevronRightIcon className="size-5 text-gray-400" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
