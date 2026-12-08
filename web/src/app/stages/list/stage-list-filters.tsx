'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { StageCategory, StageCategoryKey } from '@/types/enums';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const SORT_OPTIONS = [
  { value: 'latest', label: '최신순' },
  { value: 'name', label: '이름순' },
];

const CATEGORY_KEYS = Object.keys(StageCategory) as StageCategoryKey[];

type Props = {
  total: number;
  sort: 'latest' | 'name';
  categories: StageCategoryKey[];
};

// 정렬/장르가 바뀌면 쿼리스트링만 갱신하고, 실제 조회는 서버 컴포넌트(page.tsx)가 한다.
export default function StageListFilters({ total, sort, categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateQuery(next: { sort?: string; categories?: string[] }) {
    const query = new URLSearchParams(searchParams.toString());

    if (next.sort) query.set('sort', next.sort);

    if (next.categories) {
      if (next.categories.length > 0) {
        query.set('category', next.categories.join(','));
      } else {
        query.delete('category');
      }
    }

    // 조건이 바뀌면 첫 페이지부터 다시 보여준다.
    query.delete('page');
    router.push(`${pathname}?${query.toString()}`);
  }

  return (
    <>
      <div className="flex gap-2 justify-between items-center">
        <p>
          공연은 총 <strong>{total}</strong>개 있습니다.
        </p>
        {/* items를 넘겨야 SelectValue에 value(latest/name) 대신 한글 라벨이 표시된다. */}
        <Select
          value={sort}
          items={SORT_OPTIONS}
          onValueChange={(value) => updateQuery({ sort: String(value) })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <ToggleGroup
          variant="outline"
          multiple
          value={categories}
          onValueChange={(value) => updateQuery({ categories: value as string[] })}
        >
          {CATEGORY_KEYS.map((key) => (
            <ToggleGroupItem key={key} value={key} aria-label={StageCategory[key]}>
              {StageCategory[key]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </>
  );
}
