import { Skeleton } from '@/components/ui/skeleton';

// 공연 목록을 불러오는 동안 보여주는 자리 표시
export default function Loading() {
  return (
    <div className="flex flex-col gap-4 px-4 py-8">
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-2/3" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="aspect-[3/4] w-full" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
