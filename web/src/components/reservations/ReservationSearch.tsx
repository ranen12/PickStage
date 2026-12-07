'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import ReservationCard from '@/components/reservations/ReservationCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { cancelReservation, searchReservations } from '@/lib/reservationApi';
import type { ReservationItem, SearchReservationsResponse } from '@/types/api/apiReservation';

// 서버 SearchReservationsDto와 같은 규칙: 010-1234-5678 또는 01012345678
const PHONE_REGEX = /^01[016789]-?\d{3,4}-?\d{4}$/;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
}

// 조회에 성공한 이름·전화번호. 페이지 이동과 취소에 그대로 다시 쓴다
type Customer = { customerName: string; customerPhone: string };

export default function ReservationSearch() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null); // 값이 있으면 목록 단계
  const [result, setResult] = useState<SearchReservationsResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0); // 목록을 받은 시각. 이미 시작한 공연인지 판단할 때 쓴다
  const [cancelTarget, setCancelTarget] = useState<ReservationItem | null>(null); // 취소 확인 창에 띄울 예매

  // 한 페이지 조회. 검색 버튼, 페이지 이동, 취소 후 새로고침이 모두 이 함수를 쓴다
  async function loadPage(target: Customer, page: number) {
    setBusy(true);
    try {
      const data = await searchReservations({ ...target, page });
      setCustomer(target);
      setResult(data);
      setLoadedAt(Date.now());
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customerName = name.trim();
    const customerPhone = phone.trim();

    if (!customerName) {
      setFormError('예매자 성함을 입력해 주세요.');
      return;
    }
    if (customerName.length > 20) {
      setFormError('성함은 20자 이하로 입력해 주세요.');
      return;
    }
    if (!PHONE_REGEX.test(customerPhone)) {
      setFormError('휴대폰 번호 형식이 올바르지 않습니다. 예: 010-1234-5678');
      return;
    }
    setFormError(null);
    loadPage({ customerName, customerPhone }, 1);
  }

  // 확인 창에서 "예매 취소"를 눌렀을 때 실제로 취소한다
  async function handleCancel(item: ReservationItem) {
    setCancelTarget(null);
    if (!customer || !result) return;
    setBusy(true);
    try {
      const response = await cancelReservation(item.reservationNo, customer.customerName, customer.customerPhone);
      toast.success(response.message);
    } catch (error) {
      // 400(이미 시작된 공연), 404(예약 정보 없음), 409(이미 취소됨)는 서버 메시지를 그대로 보여준다
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
    // 성공이든 실패든 지금 페이지를 다시 받아 최신 상태를 보여준다
    await loadPage(customer, result.page);
  }

  // 1단계: 예매자 정보 입력
  if (!customer || !result) {
    return (
      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12">
        <p className="text-center text-base text-gray-700">예매자 정보를 입력하세요.</p>
        <div className="grid gap-2">
          <Label htmlFor="searchName">예매자 성함</Label>
          <Input
            id="searchName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoComplete="name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="searchPhone">휴대폰 번호</Label>
          <Input
            id="searchPhone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-1234-5678"
            inputMode="tel"
            autoComplete="tel"
          />
        </div>
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <Button type="submit" className="h-11" disabled={busy}>
          조회하기
        </Button>
      </form>
    );
  }

  // 2단계: 조회 결과 목록
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  // 입력 단계로 돌아간다 (입력했던 이름·번호는 칸에 그대로 남는다)
  function backToForm() {
    setCustomer(null);
    setResult(null);
  }
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  function goTo(page: number) {
    if (!customer || page < 1 || page > totalPages || page === result?.page) return;
    loadPage(customer, page);
  }

  return (
    <div className="flex flex-col gap-6 px-4 py-8">
      {result.items.length === 0 ? (
        <p className="py-16 text-center text-gray-500">예매 내역이 없습니다.</p>
      ) : (
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {result.items.map((item) => (
            <ReservationCard
              key={item.reservationNo}
              item={item}
              started={new Date(item.startAt).getTime() <= loadedAt}
              busy={busy}
              onCancel={setCancelTarget}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text="이전"
                aria-disabled={result.page <= 1}
                className={result.page <= 1 ? 'pointer-events-none opacity-50' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(result.page - 1);
                }}
              />
            </PaginationItem>
            {pages.map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  href="#"
                  isActive={page === result.page}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(page);
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                text="다음"
                aria-disabled={!result.hasNext}
                className={!result.hasNext ? 'pointer-events-none opacity-50' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(result.page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <Button variant="outline" className="mx-auto h-11 w-full max-w-xs" onClick={backToForm} disabled={busy}>
        다시 조회
      </Button>

      {/* 취소 전 확인 창 */}
      <AlertDialog open={cancelTarget !== null} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>예매를 취소할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget?.title} ({cancelTarget?.seatCodes.join(', ')})
              <br />
              취소하면 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>닫기</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={() => cancelTarget && handleCancel(cancelTarget)}
            >
              예매 취소
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
