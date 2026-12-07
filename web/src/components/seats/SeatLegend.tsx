import { XIcon } from 'lucide-react';

// 좌석 색깔 안내. SeatGrid의 좌석 모양과 같은 스타일을 쓴다
export default function SeatLegend() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-600">
      <li className="flex items-center gap-2">
        <span className="size-4 rounded-sm border border-gray-300 bg-white" />
        선택 가능
      </li>
      <li className="flex items-center gap-2">
        <span className="size-4 rounded-sm border-2 border-orange-500 bg-orange-50" />
        선택한 좌석
      </li>
      <li className="flex items-center gap-2">
        <span className="flex size-4 items-center justify-center rounded-sm bg-gray-300 text-gray-500">
          <XIcon className="size-3" />
        </span>
        선택 불가
      </li>
    </ul>
  );
}
