import { Toaster } from '@/components/ui/sonner';

// 좌석 선택 화면에서 쓰는 알림(toast)을 띄우기 위해 Toaster를 둔다
// (루트 layout에는 아직 Toaster가 없어서, 공용 파일을 건드리지 않고 이 경로에만 추가했다)
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      {children}
      <Toaster position="top-center" />
    </section>
  );
}
