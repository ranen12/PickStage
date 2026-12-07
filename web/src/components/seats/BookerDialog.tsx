'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// 서버 ConfirmReservationDto와 같은 규칙: 010-1234-5678 또는 01012345678
const PHONE_REGEX = /^01[016789]-?\d{3,4}-?\d{4}$/;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seatCodes: string[];
  remainingText: string | null; // 선점 남은 시간 (mm:ss)
  busy: boolean;
  onSubmit: (customerName: string, customerPhone: string) => void;
};

export default function BookerDialog({ open, onOpenChange, seatCodes, remainingText, busy, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    // 서버도 검사하지만, 먼저 화면에서 걸러서 불필요한 요청을 줄인다
    if (!trimmedName) {
      setError('예매자 이름을 입력해 주세요.');
      return;
    }
    if (trimmedName.length > 100) {
      setError('이름은 100자 이하로 입력해 주세요.');
      return;
    }
    if (!PHONE_REGEX.test(trimmedPhone)) {
      setError('휴대폰 번호 형식이 올바르지 않습니다. 예: 010-1234-5678');
      return;
    }

    setError(null);
    onSubmit(trimmedName, trimmedPhone);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-6">
          <DialogHeader>
            <DialogTitle>예매자 정보</DialogTitle>
            <DialogDescription>선택 좌석: {seatCodes.join(', ')}</DialogDescription>
            {remainingText && (
              <p className="text-sm font-medium text-orange-600">
                선점 남은 시간 {remainingText} · 시간이 지나면 좌석이 해제됩니다.
              </p>
            )}
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="customerName">예매자 이름</Label>
              <Input
                id="customerName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                autoComplete="name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customerPhone">전화번호</Label>
              <Input
                id="customerPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010-1234-5678"
                inputMode="tel"
                autoComplete="tel"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              예매하기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
