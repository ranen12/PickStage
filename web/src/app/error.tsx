'use client';

import { useEffect } from 'react';

import { Button } from '@/components/ui/button';

// 페이지를 그리다 에러가 나면(API 서버가 꺼져 있는 경우 등) 보여주는 화면
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-xl font-semibold">문제가 발생했습니다</h1>
      <p className="text-sm text-muted-foreground">
        잠시 후 다시 시도해 주세요. 계속되면 서버가 실행 중인지 확인해 주세요.
      </p>
      <Button type="button" onClick={() => reset()}>
        다시 시도
      </Button>
    </div>
  );
}
