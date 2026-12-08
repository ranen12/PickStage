import Link from 'next/link';
import Image from 'next/image';

import { apiFetch } from '@/lib/api';
import { formatDateToDot } from '@/lib/formatDate';
import { StageListResponse } from '@/types/api/apiStage';
import { StageCategory, StageCategoryKey } from '@/types/enums';

import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

import StageListFilters from './stage-list-filters';

type Props = {
  searchParams: Promise<{
    sort?: string;
    category?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 10;
const DEFAULT_IMAGE = 'https://placehold.co/400x600/png';

function isStageCategory(value: string): value is StageCategoryKey {
  return value in StageCategory;
}

export default async function Stages({ searchParams }: Props) {
  const params = await searchParams;
  const sort = params.sort === 'name' ? 'name' : 'latest';
  // API가 잘못된 enum 값을 400으로 거절하므로, 알 수 없는 장르는 미리 걸러낸다.
  const categories = (params.category ?? '')
    .split(',')
    .map((category) => category.trim())
    .filter(isStageCategory);
  const requestedPage = Math.max(1, Number(params.page) || 1);

  // 사용자 화면에서는 회차(스케줄)가 등록된 공연만 보여준다.
  const apiQuery = new URLSearchParams({
    sort,
    page: String(requestedPage),
    limit: String(PAGE_SIZE),
    scheduleStatus: 'registered',
  });

  if (categories.length > 0) {
    apiQuery.set('category', categories.join(','));
  }

  const stages = await apiFetch<StageListResponse>({
    path: `/stage?${apiQuery.toString()}`,
  });

  const currentPage = stages.page;
  const totalPages = stages.totalPages;

  const paginationItems: (number | 'left-ellipsis' | 'right-ellipsis')[] =
    totalPages <= 5
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : currentPage <= 3
        ? [1, 2, 3, 4, 'right-ellipsis', totalPages]
        : currentPage >= totalPages - 2
          ? [
              1,
              'left-ellipsis',
              totalPages - 3,
              totalPages - 2,
              totalPages - 1,
              totalPages,
            ]
          : [
              1,
              'left-ellipsis',
              currentPage - 1,
              currentPage,
              currentPage + 1,
              'right-ellipsis',
              totalPages,
            ];

  function makePageUrl(page: number) {
    const query = new URLSearchParams();
    query.set('sort', sort);
    if (categories.length > 0) {
      query.set('category', categories.join(','));
    }
    query.set('page', String(page));
    return `?${query.toString()}`;
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-8">
      <StageListFilters
        total={stages.total}
        sort={sort}
        categories={categories}
      />
      <Separator />
      {stages.data.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          표시할 공연이 없습니다.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {stages.data.map((stage) => (
            <Link key={stage.id} href={`/stages/${stage.id}`}>
              <Card className="overflow-hidden py-0 transition-colors hover:bg-gray-50">
                <div className="relative aspect-[3/4] bg-muted">
                  <Image
                    src={stage.posterUrl || DEFAULT_IMAGE}
                    alt={stage.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover"
                  />
                </div>
                <CardContent className="min-w-0 space-y-2 p-4">
                  <h3 className="truncate text-lg font-semibold">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDateToDot(stage.startDate)} ~{' '}
                    {formatDateToDot(stage.endDate)}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            {currentPage > 1 && (
              <PaginationItem>
                <PaginationPrevious href={makePageUrl(currentPage - 1)} />
              </PaginationItem>
            )}
            {paginationItems.map((item) =>
              typeof item === 'number' ? (
                <PaginationItem key={item}>
                  <PaginationLink
                    href={makePageUrl(item)}
                    isActive={item === currentPage}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationEllipsis />
                </PaginationItem>
              ),
            )}
            {currentPage < totalPages && (
              <PaginationItem>
                <PaginationNext href={makePageUrl(currentPage + 1)} />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
