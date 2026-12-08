import Link from 'next/link';

// 없는 주소나 없는 공연에 들어왔을 때 보여주는 화면
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-5xl font-bold text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-muted-foreground">
        주소가 잘못되었거나 삭제된 공연일 수 있어요.
      </p>
      <Link
        href="/stages/list"
        className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80"
      >
        공연 목록으로 가기
      </Link>
    </div>
  );
}
