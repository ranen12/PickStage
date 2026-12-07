import { Toaster } from '@/components/ui/sonner';

// 예매 조회·취소 화면에서 쓰는 알림(toast)을 띄우기 위해 Toaster를 둔다
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      {children}
      <Toaster position="top-center" />
    </section>
  );
}
