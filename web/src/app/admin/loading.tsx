import { Skeleton } from '@/components/ui/skeleton';

// 관리자 화면(공연 관리, 회차 등록)을 불러오는 동안 보여주는 자리 표시
export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
