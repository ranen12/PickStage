import { redirect } from 'next/navigation';

// 루트(/)로 들어오면 공연 목록 화면으로 보낸다.
export default function Home() {
  redirect('/stages/list');
}
